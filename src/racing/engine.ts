import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CarId,
  getCarSpec,
  QualitySetting,
  RaceEnvironmentId,
  RacingControlInputs,
  ResolvedQualityTier,
} from './types';
import { createRacingTextures, RacingTexturePack } from './textures';
import {
  buildPickupMesh,
  buildProceduralCar,
  buildTrackChunk,
  buildTrafficMesh,
  CarMeshRig,
  TRACK_CHUNK_LENGTH,
} from './models';
import { RaceStepEvent, RaceWorldState, ROAD_WIDTH } from './physics';

// Pre-allocated scratch helpers (zero per-frame allocations inside loop)
const _tmpColor = new THREE.Color();

export function isSoftwareGlRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return false;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const unmasked = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(String(unmasked || ''));
  } catch {
    return false;
  }
}

function probeSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  let canvas: HTMLCanvasElement | null = null;
  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  try {
    canvas = document.createElement('canvas');
    gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as
      | WebGL2RenderingContext
      | WebGLRenderingContext
      | null;
    return isSoftwareGlRenderer(gl);
  } catch {
    return false;
  } finally {
    try {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {}
    canvas = null;
    gl = null;
  }
}

export function resolveInitialQuality(setting: QualitySetting, isSoftwareGl: boolean): ResolvedQualityTier {
  if (setting !== 'auto') return setting;
  if (isSoftwareGl) return 'low';
  if (typeof navigator !== 'undefined') {
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
    const cores = navigator.hardwareConcurrency || 4;
    if ((typeof mem === 'number' && mem <= 3) || cores <= 4) {
      return 'medium';
    }
  }
  return 'high';
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
  });
}

export interface RaceEngineCallbacks {
  onHudSync: (snapshot: {
    status: RaceWorldState['status'];
    countdownWhole: number;
    speedMs: number;
    topSpeedMs: number;
    distanceMeters: number;
    targetDistanceMeters: number;
    timeRemainingSec: number;
    elapsedSec: number;
    nitroFuel: number;
    isNitroActive: boolean;
    hull: number;
    score: number;
    overtakes: number;
    nearMisses: number;
    coinsCollected: number;
    crashes: number;
    activeQuality: ResolvedQualityTier;
    fps: number;
    contextLost: boolean;
  }) => void;
  onStepEvents: (events: RaceStepEvent[]) => void;
  onQualityAutoDowngrade?: (tier: ResolvedQualityTier) => void;
  onBackgroundPause?: () => void;
}

export interface RaceEngineHandle {
  resetWorld: (world: RaceWorldState, paintHex: string, accentHex: string) => void;
  setQuality: (setting: QualitySetting) => void;
  setCarColors: (paintHex: string, accentHex: string) => void;
  stepSimulation: (world: RaceWorldState, inputs: RacingControlInputs, dt: number) => void;
  syncFromWorld: (world: RaceWorldState, dt: number) => void;
  dispose: () => void;
  getIsSoftwareGl: () => boolean;
}

export function createRaceEngine(
  container: HTMLElement,
  initialWorld: RaceWorldState,
  paintHex: string,
  accentHex: string,
  qualitySetting: QualitySetting,
  callbacks: RaceEngineCallbacks
): RaceEngineHandle {
  const isSoftwareGl = probeSoftwareWebGL();
  let activeQuality: ResolvedQualityTier = resolveInitialQuality(qualitySetting, isSoftwareGl);

  const renderer = new THREE.WebGLRenderer({
    antialias: activeQuality !== 'low',
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const applyQualityToRenderer = (tier: ResolvedQualityTier) => {
    activeQuality = tier;
    const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const dprCap = tier === 'low' ? 1 : tier === 'medium' ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(rawDpr, dprCap));
    renderer.shadowMap.enabled = tier !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  };
  applyQualityToRenderer(activeQuality);

  const width = Math.max(300, container.clientWidth || 360);
  const height = Math.max(240, container.clientHeight || 640);
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // PMREM Studio / Outdoor IBL Lighting for crisp metallic car reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.72;
  roomEnv.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(60, width / height, 0.5, 290);
  camera.position.set(initialWorld.playerX, 3.6, -7.2);
  camera.lookAt(initialWorld.playerX, 1.1, 18);

  const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.3);
  keyLight.position.set(16, 28, -10);
  keyLight.castShadow = activeQuality !== 'low';
  keyLight.shadow.mapSize.set(activeQuality === 'high' ? 1024 : 512, activeQuality === 'high' ? 1024 : 512);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 90;
  keyLight.shadow.camera.left = -22;
  keyLight.shadow.camera.right = 22;
  keyLight.shadow.camera.top = 40;
  keyLight.shadow.camera.bottom = -20;
  scene.add(keyLight);
  scene.add(keyLight.target);

  let currentEnv: RaceEnvironmentId = initialWorld.environment;
  let textures: RacingTexturePack = createRacingTextures(
    renderer.capabilities.getMaxAnisotropy(),
    currentEnv
  );

  const applyEnvironmentAtmosphere = (env: RaceEnvironmentId) => {
    const skyMap: Record<RaceEnvironmentId, { bg: number; fogDensity: number }> = {
      highway: { bg: 0x163d7a, fogDensity: 0.0052 },
      city: { bg: 0x0a1030, fogDensity: 0.0065 },
      mountain: { bg: 0x1e3a5f, fogDensity: 0.0055 },
      tunnel_bridge: { bg: 0x060b21, fogDensity: 0.0085 },
    };
    const cfg = skyMap[env];
    _tmpColor.setHex(cfg.bg);
    scene.background = _tmpColor.clone();
    scene.fog = new THREE.FogExp2(cfg.bg, cfg.fogDensity);
  };
  applyEnvironmentAtmosphere(currentEnv);

  // Reusable Track Chunk Ring Buffer (constant O(1) draw calls even in Endless mode)
  const CHUNK_COUNT = 11;
  const trackGroup = new THREE.Group();
  let trackChunks: THREE.Group[] = [];
  const rebuildTrackChunks = (env: RaceEnvironmentId) => {
    for (const c of trackChunks) {
      trackGroup.remove(c);
      disposeObject3D(c);
    }
    trackChunks = [];
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const ch = buildTrackChunk(textures, env, activeQuality);
      ch.position.z = (i - 1) * TRACK_CHUNK_LENGTH;
      trackGroup.add(ch);
      trackChunks.push(ch);
    }
  };
  scene.add(trackGroup);
  rebuildTrackChunks(currentEnv);

  // Checkered Finish Gate
  const finishGate = new THREE.Group();
  const finishMat = new THREE.MeshStandardMaterial({
    map: textures.finishMap,
    emissive: 0xffffff,
    emissiveIntensity: 0.25,
  });
  const finishStrip = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 3.2), finishMat);
  finishStrip.rotation.x = -Math.PI / 2;
  finishStrip.position.y = 0.03;
  const banner = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 1.2, 1.4, 0.4), finishMat);
  banner.position.y = 5.4;
  const postGeo = new THREE.BoxGeometry(0.45, 6.2, 0.45);
  const postMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 });
  const postL = new THREE.Mesh(postGeo, postMat);
  postL.position.set(-ROAD_WIDTH / 2 - 0.3, 3.1, 0);
  const postR = postL.clone();
  postR.position.x = ROAD_WIDTH / 2 + 0.3;
  finishGate.add(finishStrip, banner, postL, postR);
  scene.add(finishGate);

  // Player Car Rig
  let currentCarId: CarId = initialWorld.carId;
  let playerRig: CarMeshRig = buildProceduralCar(
    getCarSpec(currentCarId),
    paintHex,
    accentHex,
    activeQuality !== 'low'
  );
  scene.add(playerRig.group);

  // Traffic & Pickup Mesh Maps
  const trafficMeshes = new Map<number, THREE.Group>();
  const pickupMeshes = new Map<number, THREE.Group>();

  let contextLost = false;
  let wheelSpinAccum = 0;
  let lastHudSyncAt = 0;
  let fpsWindowStart = typeof performance !== 'undefined' ? performance.now() : 0;
  let fpsFrameCount = 0;
  let measuredFps = 60;
  let lowFpsConsecutive = 0;
  let disposed = false;

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(300, container.clientWidth || 360);
    const h = Math.max(240, container.clientHeight || 640);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
    callbacks.onBackgroundPause?.();
  };
  const onContextRestored = () => {
    contextLost = false;
  };

  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleResize);
  }

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
  }

  const syncTrafficAndPickups = (world: RaceWorldState, elapsedSec: number) => {
    const activeTrafficIds = new Set<number>();
    for (let i = 0; i < world.traffic.length; i++) {
      const t = world.traffic[i];
      activeTrafficIds.add(t.id);
      let mesh = trafficMeshes.get(t.id);
      if (!mesh) {
        mesh = buildTrafficMesh(t.kind, t.color, activeQuality === 'high');
        trafficMeshes.set(t.id, mesh);
        scene.add(mesh);
      }
      mesh.position.set(t.x, 0, t.z);
    }
    for (const [id, mesh] of trafficMeshes.entries()) {
      if (!activeTrafficIds.has(id)) {
        scene.remove(mesh);
        disposeObject3D(mesh);
        trafficMeshes.delete(id);
      }
    }

    const activePickupIds = new Set<number>();
    for (let i = 0; i < world.pickups.length; i++) {
      const p = world.pickups[i];
      if (p.collected) continue;
      activePickupIds.add(p.id);
      let mesh = pickupMeshes.get(p.id);
      if (!mesh) {
        mesh = buildPickupMesh(p.kind);
        pickupMeshes.set(p.id, mesh);
        scene.add(mesh);
      }
      mesh.position.set(p.x, Math.sin(elapsedSec * 4 + p.id) * 0.14, p.z);
      mesh.rotation.y = elapsedSec * 2.4 + p.id;
    }
    for (const [id, mesh] of pickupMeshes.entries()) {
      if (!activePickupIds.has(id)) {
        scene.remove(mesh);
        disposeObject3D(mesh);
        pickupMeshes.delete(id);
      }
    }
  };

  return {
    resetWorld(world: RaceWorldState, nextPaint: string, nextAccent: string) {
      if (disposed) return;
      for (const [, m] of trafficMeshes.entries()) {
        scene.remove(m);
        disposeObject3D(m);
      }
      trafficMeshes.clear();
      for (const [, m] of pickupMeshes.entries()) {
        scene.remove(m);
        disposeObject3D(m);
      }
      pickupMeshes.clear();

      if (world.carId !== currentCarId) {
        scene.remove(playerRig.group);
        disposeObject3D(playerRig.group);
        currentCarId = world.carId;
        playerRig = buildProceduralCar(
          getCarSpec(currentCarId),
          nextPaint,
          nextAccent,
          activeQuality !== 'low'
        );
        scene.add(playerRig.group);
      } else {
        playerRig.setBodyColor(nextPaint, nextAccent);
      }

      if (world.environment !== currentEnv) {
        currentEnv = world.environment;
        textures.dispose();
        textures = createRacingTextures(renderer.capabilities.getMaxAnisotropy(), currentEnv);
        finishMat.map = textures.finishMap;
        finishMat.needsUpdate = true;
        applyEnvironmentAtmosphere(currentEnv);
        rebuildTrackChunks(currentEnv);
      }

      this.syncFromWorld(world, 0.016);
    },

    setQuality(setting: QualitySetting) {
      const next = resolveInitialQuality(setting, isSoftwareGl);
      if (next !== activeQuality) {
        applyQualityToRenderer(next);
        keyLight.castShadow = next !== 'low';
        rebuildTrackChunks(currentEnv);
      }
    },

    setCarColors(nextPaint: string, nextAccent: string) {
      playerRig.setBodyColor(nextPaint, nextAccent);
    },

    stepSimulation(_world: RaceWorldState, _inputs: RacingControlInputs, _dt: number) {
      // Delegated cleanly by caller loop so physics step & WebGL render remain cleanly decoupled
    },

    syncFromWorld(world: RaceWorldState, dt: number) {
      if (disposed || contextLost) return;

      // Dynamic environment shift in Endless Mode
      if (world.environment !== currentEnv) {
        currentEnv = world.environment;
        textures.dispose();
        textures = createRacingTextures(renderer.capabilities.getMaxAnisotropy(), currentEnv);
        finishMat.map = textures.finishMap;
        finishMat.needsUpdate = true;
        applyEnvironmentAtmosphere(currentEnv);
        rebuildTrackChunks(currentEnv);
      }

      // Position & animate player car
      playerRig.group.position.set(world.playerX, 0, world.distanceMeters);
      playerRig.group.rotation.z = world.bodyRoll;
      playerRig.group.rotation.x = world.pitch;

      // Blink semi-visibly on collision invulnerability frames
      playerRig.group.visible =
        world.invulnSec <= 0 || Math.floor(world.invulnSec * 14) % 2 === 0;

      // Wheel rotation + front steering visual angle
      wheelSpinAccum += world.speedMs * dt * 2.75;
      for (let i = 0; i < playerRig.wheels.length; i++) {
        playerRig.wheels[i].rotation.x = wheelSpinAccum;
      }
      for (let i = 0; i < playerRig.frontWheelSteerPivots.length; i++) {
        playerRig.frontWheelSteerPivots[i].rotation.y = -world.steerAngle;
      }

      // Nitro plumes & brake glow
      for (let i = 0; i < playerRig.nitroFlames.length; i++) {
        const f = playerRig.nitroFlames[i];
        f.visible = world.isNitroActive;
        if (world.isNitroActive) {
          f.scale.set(1, 1, 0.85 + Math.sin(world.elapsedSec * 40 + i) * 0.25);
        }
      }
      playerRig.brakeLightsMat.emissiveIntensity = world.pitch > 0.025 ? 2.4 : 0.85;

      // Leapfrog reusable track chunks ahead of player
      const baseChunkIndex = Math.floor(world.distanceMeters / TRACK_CHUNK_LENGTH) - 1;
      for (let i = 0; i < trackChunks.length; i++) {
        trackChunks[i].position.z = (baseChunkIndex + i) * TRACK_CHUNK_LENGTH;
      }

      // Finish line visibility
      if (world.targetDistanceMeters > 0) {
        finishGate.visible = true;
        finishGate.position.set(0, 0, world.targetDistanceMeters);
      } else {
        finishGate.visible = false;
      }

      // Move directional key light alongside car so shadows always stay crisp
      keyLight.position.set(world.playerX + 14, 28, world.distanceMeters - 10);
      keyLight.target.position.set(world.playerX, 0, world.distanceMeters + 16);
      keyLight.target.updateMatrixWorld();

      // Smooth damped chase camera + speed-reactive FOV
      const camTargetX = world.playerX * 0.68;
      const camTargetZ = world.distanceMeters - 7.4;
      const camTargetY = world.isNitroActive ? 3.25 : 3.55;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetX, 9, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY, 7, dt);
      camera.position.z = camTargetZ;
      camera.lookAt(world.playerX * 0.8, 1.15, world.distanceMeters + 18);

      const speedFrac = Math.min(1.25, world.speedMs / Math.max(1, world.stats.maxSpeedMs));
      const targetFov = 58 + speedFrac * 11 + (world.isNitroActive ? 5 : 0);
      if (Math.abs(camera.fov - targetFov) > 0.15) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, dt);
        camera.updateProjectionMatrix();
      }

      syncTrafficAndPickups(world, world.elapsedSec);
      renderer.render(scene, camera);

      // FPS tracker & auto quality downgrade guard
      fpsFrameCount++;
      const now = typeof performance !== 'undefined' ? performance.now() : 0;
      if (now - fpsWindowStart >= 1000) {
        measuredFps = Math.round((fpsFrameCount * 1000) / Math.max(1, now - fpsWindowStart));
        fpsFrameCount = 0;
        fpsWindowStart = now;

        if (qualitySetting === 'auto' && measuredFps < 26 && world.status === 'racing') {
          lowFpsConsecutive++;
          if (lowFpsConsecutive >= 2 && activeQuality !== 'low') {
            const nextTier: ResolvedQualityTier = activeQuality === 'high' ? 'medium' : 'low';
            applyQualityToRenderer(nextTier);
            keyLight.castShadow = nextTier !== 'low';
            callbacks.onQualityAutoDowngrade?.(nextTier);
            lowFpsConsecutive = 0;
          }
        } else {
          lowFpsConsecutive = 0;
        }
      }

      if (now - lastHudSyncAt >= 65 || world.status !== 'racing') {
        lastHudSyncAt = now;
        callbacks.onHudSync({
          status: world.status,
          countdownWhole: Math.max(0, Math.ceil(world.countdownSec)),
          speedMs: world.speedMs,
          topSpeedMs: world.topSpeedMs,
          distanceMeters: world.distanceMeters,
          targetDistanceMeters: world.targetDistanceMeters,
          timeRemainingSec: world.timeRemainingSec,
          elapsedSec: world.elapsedSec,
          nitroFuel: world.nitroFuel,
          isNitroActive: world.isNitroActive,
          hull: world.hull,
          score: world.score,
          overtakes: world.overtakes,
          nearMisses: world.nearMisses,
          coinsCollected: world.coinsCollected,
          crashes: world.crashes,
          activeQuality,
          fps: measuredFps,
          contextLost,
        });
      }
    },

    getIsSoftwareGl() {
      return isSoftwareGl;
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      resizeObserver?.disconnect();
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', handleResize);
      }
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObject3D(scene);
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

export interface GarageTurntableHandle {
  setCar: (carId: CarId, paintHex: string, accentHex: string) => void;
  dispose: () => void;
}

/** Lightweight 3D Garage turntable showcase sharing RoomEnvironment + procedural cars. */
export function createGarageTurntable(
  container: HTMLElement,
  carId: CarId,
  paintHex: string,
  accentHex: string
): GarageTurntableHandle {
  const isSoft = probeSoftwareWebGL();
  const renderer = new THREE.WebGLRenderer({ antialias: !isSoft, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, isSoft ? 1 : 1.75));

  const w = Math.max(240, container.clientWidth || 320);
  const h = Math.max(150, container.clientHeight || 190);
  renderer.setSize(w, h);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.8;
  roomEnv.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 40);
  camera.position.set(4.1, 2.0, 4.7);
  camera.lookAt(0, 0.55, 0);

  const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
  const key = new THREE.DirectionalLight(0xfff4e0, 2.1);
  key.position.set(5, 8, 5);
  scene.add(hemi, key);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.9, 0.16, 36),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.28 })
  );
  plinth.position.y = -0.09;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.55, 2.68, 36),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.005;
  scene.add(plinth, ring);

  let currentId = carId;
  let rig = buildProceduralCar(getCarSpec(carId), paintHex, accentHex, false);
  scene.add(rig.group);

  let raf = 0;
  let disposed = false;
  let last = performance.now();

  const animate = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    rig.group.rotation.y += dt * 0.65;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(animate);
  };
  raf = requestAnimationFrame(animate);

  const onResize = () => {
    if (disposed) return;
    const nw = Math.max(240, container.clientWidth || 320);
    const nh = Math.max(150, container.clientHeight || 190);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  ro?.observe(container);

  return {
    setCar(nextId, nextPaint, nextAccent) {
      if (disposed) return;
      if (nextId !== currentId) {
        const prevYaw = rig.group.rotation.y;
        scene.remove(rig.group);
        disposeObject3D(rig.group);
        currentId = nextId;
        rig = buildProceduralCar(getCarSpec(nextId), nextPaint, nextAccent, false);
        rig.group.rotation.y = prevYaw;
        scene.add(rig.group);
      } else {
        rig.setBodyColor(nextPaint, nextAccent);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
