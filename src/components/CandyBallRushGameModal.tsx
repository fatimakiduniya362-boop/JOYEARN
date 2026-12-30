import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Gift, Pause, Play, Plus, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import {
  buildCandyLevelData,
  TRACK_HALF_WIDTH,
  TRACK_WIDTH,
} from '../game/candyBallRush/levelGenerator';
import { CandyBallRushAudio } from '../game/candyBallRush/audio';
import {
  buildFloatingIsland,
  buildNumberGate,
  buildSinglePlayerCharacter,
  buildTreasureChest,
  type ChestRig,
  type PlayerRig,
} from '../game/candyBallRush/models';
import {
  createContactShadowTexture,
  createPurpleTrackTexture,
  createSkyBackdropTexture,
  createSunburstTexture,
} from '../game/candyBallRush/textures';
import {
  loadCandyRushSave,
  saveCandyRushSave,
  type CandyLevelData,
  type CandyRushHudSnapshot,
  type CandyRushPhase,
  type CandyRushSaveData,
} from '../game/candyBallRush/types';

interface CandyBallRushGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string | null;
  reducedMotion?: boolean;
}

interface FloatingPopup {
  id: number;
  label: string;
  color: string;
  leftPct: number;
  topPct: number;
}

interface ParticleState {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  colorHex: number;
}

// Pre-allocated module-scope helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _projVec = new THREE.Vector3();
const MAX_PARTICLES = 140;

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const CandyBallRushGameModal: React.FC<CandyBallRushGameModalProps> = ({
  isOpen,
  onClose,
  userUid = null,
  reducedMotion = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<CandyBallRushAudio | null>(null);
  const saveRef = useRef<CandyRushSaveData>(loadCandyRushSave(userUid));
  const controllerRef = useRef<{
    pause: () => void;
    resume: () => void;
    restartLevel: () => void;
    claimAndNextLevel: () => void;
    toggleSound: () => void;
    startIfReady: () => void;
  } | null>(null);

  const [hud, setHud] = useState<CandyRushHudSnapshot>(() => {
    const save = loadCandyRushSave(userUid);
    return {
      phase: 'playing',
      level: save.level,
      coins: 0,
      totalCoins: save.totalCoins,
      diamonds: save.totalDiamonds,
      ballsCollected: 0,
      gatesPassed: 0,
      progress: 0,
      soundEnabled: save.soundEnabled,
      levelBonusCoins: 250 + save.level * 50,
      levelDiamondsEarned: 4 + Math.min(12, Math.floor(save.level * 1.5)),
      hasMoved: false,
    };
  });

  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const popupIdRef = useRef(0);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const mount = mountRef.current;
    if (!mount) return;

    setWebglError(null);
    const save = loadCandyRushSave(userUid);
    saveRef.current = save;

    const audio = new CandyBallRushAudio();
    audio.setEnabled(save.soundEnabled);
    audioRef.current = audio;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('3D graphics could not be started on this device.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // --- SCENE, SKY & HORIZON FOG ---
    const scene = new THREE.Scene();
    const skyTex = createSkyBackdropTexture();
    scene.background = skyTex;
    scene.fog = new THREE.Fog(0xbae9ff, 44, 145);

    // Mandatory studio environment map for glossy candy balls, gold chest & diamonds
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // --- CAMERA (exact over-the-shoulder perspective matching reference) ---
    const camera = new THREE.PerspectiveCamera(
      50,
      Math.max(1, mount.clientWidth || window.innerWidth) /
        Math.max(1, mount.clientHeight || window.innerHeight),
      0.2,
      200
    );

    // --- BALANCED 3-POINT LIGHTING ---
    const hemiLight = new THREE.HemisphereLight(0xc8ecff, 0x9b72f2, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5dc, 1.55);
    keyLight.position.set(10, 22, 14);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 70;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.DirectionalLight(0xd9b8ff, 0.65);
    rimLight.position.set(-10, 12, -20);
    scene.add(rimLight);

    // --- SHARED PROCEDURAL TEXTURES & MATERIALS ---
    const trackTex = createPurpleTrackTexture(maxAniso);
    const sunburstTex = createSunburstTexture();
    const shadowTex = createContactShadowTexture();

    const railTopMat = new THREE.MeshStandardMaterial({
      color: 0x8b4fe8,
      roughness: 0.28,
      metalness: 0.14,
    });
    const railSideMat = new THREE.MeshStandardMaterial({
      color: 0x622bc2,
      roughness: 0.42,
      metalness: 0.1,
    });
    const ballGeo = new THREE.SphereGeometry(0.24, 16, 12);
    const ballMat = new THREE.MeshPhysicalMaterial({
      color: 0xef1b24,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    // Particle burst InstancedMesh
    const particleGeo = new THREE.OctahedronGeometry(0.11, 0);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const particleMesh = new THREE.InstancedMesh(particleGeo, particleMat, MAX_PARTICLES);
    particleMesh.frustumCulled = false;
    particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const particles: ParticleState[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: -50,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.6,
      scale: 1,
      colorHex: 0xffffff,
    }));
    let particleCursor = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      _dummy.position.set(0, -50, 0);
      _dummy.scale.set(0.001, 0.001, 0.001);
      _dummy.updateMatrix();
      particleMesh.setMatrixAt(i, _dummy.matrix);
      _color.setHex(0xffffff);
      particleMesh.setColorAt(i, _color);
    }
    particleMesh.instanceMatrix.needsUpdate = true;
    scene.add(particleMesh);

    const spawnBurst = (x: number, y: number, z: number, count: number, palette: number[]) => {
      for (let i = 0; i < count; i++) {
        const p = particles[particleCursor];
        particleCursor = (particleCursor + 1) % MAX_PARTICLES;
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 4.2;
        p.active = true;
        p.x = x;
        p.y = y;
        p.z = z;
        p.vx = Math.cos(angle) * speed;
        p.vy = 2.4 + Math.random() * 4.6;
        p.vz = Math.sin(angle) * speed;
        p.life = 0;
        p.maxLife = 0.42 + Math.random() * 0.45;
        p.scale = 0.7 + Math.random() * 0.85;
        p.colorHex = palette[i % palette.length];
      }
    };

    const pushPopup = (label: string, color: string, worldX: number, worldY: number, worldZ: number) => {
      const projected = _projVec.set(worldX, worldY, worldZ).project(camera);
      const leftPct = THREE.MathUtils.clamp((projected.x * 0.5 + 0.5) * 100, 14, 86);
      const topPct = THREE.MathUtils.clamp((-projected.y * 0.5 + 0.5) * 100, 18, 72);
      const id = ++popupIdRef.current;
      setPopups((prev) => [...prev.slice(-5), { id, label, color, leftPct, topPct }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((item) => item.id !== id));
      }, 650);
    };

    // --- SINGLE PLAYER CHARACTER ONLY (ZERO EXTRA CHARACTERS!) ---
    const player: PlayerRig = buildSinglePlayerCharacter();
    scene.add(player.group);

    // Soft contact shadow grounded right beneath the runner
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.8),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.62 })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.025;
    scene.add(contactShadow);

    // --- LEVEL CONTAINER (rebuilt cleanly on restart / next level) ---
    const levelGroup = new THREE.Group();
    scene.add(levelGroup);

    let levelData: CandyLevelData = buildCandyLevelData(save.level);
    let ballMesh: THREE.InstancedMesh | null = null;
    let gateMeshes: Array<{ group: THREE.Group; baseScaleY: number; bounce: number }> = [];
    let islandMeshes: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];
    let chestRig: ChestRig | null = null;

    // Gameplay mutable state
    let phase: CandyRushPhase = 'playing';
    let playerX = 0;
    let targetX = 0;
    let playerZ = 0;
    let runCycle = 0;
    let runCoins = 0;
    let ballsCollected = 0;
    let gatesPassed = 0;
    let hasMoved = false;
    let victoryTimer = 0;
    let chestCelebrationBurstDone = false;
    let fovPunch = 0;
    let lastHudPushAt = 0;

    const clearLevelGroup = () => {
      if (ballMesh) {
        levelGroup.remove(ballMesh);
        ballMesh = null;
      }
      while (levelGroup.children.length > 0) {
        const child = levelGroup.children[0];
        levelGroup.remove(child);
      }
      gateMeshes = [];
      islandMeshes = [];
      chestRig = null;
    };

    const pushHud = (force = false) => {
      const now = performance.now();
      if (!force && now - lastHudPushAt < 75) return;
      lastHudPushAt = now;
      const progress = THREE.MathUtils.clamp(-playerZ / Math.max(1, levelData.trackLength), 0, 1);
      setHud({
        phase,
        level: levelData.level,
        coins: runCoins,
        totalCoins: saveRef.current.totalCoins + runCoins,
        diamonds: saveRef.current.totalDiamonds,
        ballsCollected,
        gatesPassed,
        progress,
        soundEnabled: saveRef.current.soundEnabled,
        levelBonusCoins: levelData.chestBonusCoins,
        levelDiamondsEarned: levelData.chestDiamonds,
        hasMoved,
      });
    };

    const loadLevel = (levelNum: number) => {
      clearLevelGroup();
      levelData = buildCandyLevelData(levelNum);
      phase = 'playing';
      playerX = 0;
      targetX = 0;
      playerZ = 0;
      runCycle = 0;
      runCoins = 0;
      ballsCollected = 0;
      gatesPassed = 0;
      hasMoved = false;
      victoryTimer = 0;
      chestCelebrationBurstDone = false;
      fovPunch = 0;
      setPopups([]);

      // Update runway texture repeat proportional to track length
      trackTex.repeat.set(1, Math.round(levelData.trackLength / 5));

      // Elevated Purple Track slab (+4 units behind start, +8 units finish pad)
      const fullLen = levelData.trackLength + 14;
      const deckCenterZ = -(levelData.trackLength / 2) + 1;
      const deckGeo = new THREE.BoxGeometry(TRACK_WIDTH, 0.8, fullLen);
      const deckMat = new THREE.MeshStandardMaterial({
        map: trackTex,
        roughness: 0.28,
        metalness: 0.08,
      });
      const deck = new THREE.Mesh(deckGeo, deckMat);
      deck.position.set(0, -0.4, deckCenterZ);
      deck.receiveShadow = !isSoftwareGl;
      levelGroup.add(deck);

      // Finish platform apron under the treasure chest
      const finishPad = new THREE.Mesh(
        new THREE.BoxGeometry(TRACK_WIDTH + 2.4, 0.82, 7.6),
        new THREE.MeshStandardMaterial({ color: 0xa274f5, roughness: 0.26, metalness: 0.14 })
      );
      finishPad.position.set(0, -0.4, -(levelData.trackLength + 1.8));
      finishPad.receiveShadow = !isSoftwareGl;
      levelGroup.add(finishPad);

      // Raised Royal Purple Guard Rails on both left & right sides
      for (const side of [-1, 1]) {
        const railWall = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, fullLen), railSideMat);
        railWall.position.set(side * (TRACK_HALF_WIDTH + 0.22), 0.18, deckCenterZ);
        levelGroup.add(railWall);

        const railTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, fullLen, 12), railTopMat);
        railTop.rotation.x = Math.PI / 2;
        railTop.position.set(side * (TRACK_HALF_WIDTH + 0.22), 0.56, deckCenterZ);
        levelGroup.add(railTop);
      }

      // Red Candy Ball Carpet (single efficient InstancedMesh)
      const count = levelData.balls.length;
      ballMesh = new THREE.InstancedMesh(ballGeo, ballMat, count);
      ballMesh.castShadow = !isSoftwareGl;
      ballMesh.receiveShadow = !isSoftwareGl;
      ballMesh.frustumCulled = false;
      ballMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (let i = 0; i < count; i++) {
        const b = levelData.balls[i];
        _dummy.position.set(b.x, b.y, b.z);
        const s = b.radius / 0.24;
        _dummy.scale.set(s, s, s);
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        ballMesh.setMatrixAt(i, _dummy.matrix);
      }
      ballMesh.instanceMatrix.needsUpdate = true;
      levelGroup.add(ballMesh);

      // Side Number Gates (+1 blue left, +10 green & +50 gold right)
      for (const gate of levelData.gates) {
        const gMesh = buildNumberGate(gate.kind, gate.value, gate.width, maxAniso);
        gMesh.position.set(gate.x, 0, gate.z);
        levelGroup.add(gMesh);
        gateMeshes.push({ group: gMesh, baseScaleY: 1, bounce: 0 });
      }

      // Finish-Line Purple & Gold Treasure Chest + Floating Pink Diamonds + Rotating Sunbeams
      chestRig = buildTreasureChest(sunburstTex);
      chestRig.group.position.set(0, 0, -(levelData.trackLength + 1.2));
      levelGroup.add(chestRig.group);

      // Floating Grassy Sky Islands with Cartoon Trees
      for (const isl of levelData.islands) {
        const islGroup = buildFloatingIsland(isl.hasTree);
        islGroup.position.set(isl.x, isl.y, isl.z);
        islGroup.scale.setScalar(isl.scale);
        levelGroup.add(islGroup);
        islandMeshes.push({ group: islGroup, baseY: isl.y, phase: isl.bobPhase });
      }

      // Place runner and camera immediately at start frame
      player.group.position.set(0, 0, 0);
      player.group.rotation.set(0, 0, 0);
      contactShadow.position.set(0, 0.025, 0);
      camera.position.set(0, 4.9, 6.2);
      camera.lookAt(0, 1.5, -14);
      pushHud(true);
    };

    loadLevel(save.level);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // --- INPUT: RESPONSIVE LEFT/RIGHT SWIPE + KEYBOARD ARROWS ---
    let pointerActive = false;
    let lastPointerX = 0;
    const keys = { left: false, right: false };
    const laneLimit = TRACK_HALF_WIDTH - 0.65;

    const handlePointerDown = (e: PointerEvent) => {
      if (phase !== 'playing') return;
      audio.unlock();
      pointerActive = true;
      lastPointerX = e.clientX;
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {}
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!pointerActive || phase !== 'playing') return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      if (Math.abs(dx) > 1.5) {
        hasMoved = true;
      }
      const widthScale = Math.max(260, renderer.domElement.clientWidth || 380);
      targetX = THREE.MathUtils.clamp(targetX + (dx / widthScale) * (TRACK_WIDTH * 1.55), -laneLimit, laneLimit);
    };

    const handlePointerUp = () => {
      pointerActive = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
        hasMoved = true;
        audio.unlock();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
        hasMoved = true;
        audio.unlock();
      } else if (e.key === 'Escape' || e.key === ' ') {
        if (phase === 'playing') {
          e.preventDefault();
          controllerRef.current?.pause();
        } else if (phase === 'paused') {
          e.preventDefault();
          controllerRef.current?.resume();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Expose safe controls to React HUD buttons
    controllerRef.current = {
      pause: () => {
        if (phase === 'playing') {
          phase = 'paused';
          audio.playClick();
          pushHud(true);
        }
      },
      resume: () => {
        if (phase === 'paused') {
          phase = 'playing';
          audio.unlock();
          audio.playClick();
          lastTime = performance.now();
          pushHud(true);
        }
      },
      restartLevel: () => {
        audio.unlock();
        audio.playClick();
        loadLevel(levelData.level);
        lastTime = performance.now();
      },
      claimAndNextLevel: () => {
        audio.unlock();
        audio.playGateBonus(50);
        const earnedCoins = runCoins + levelData.chestBonusCoins;
        const nextSave: CandyRushSaveData = {
          level: levelData.level + 1,
          totalCoins: saveRef.current.totalCoins + earnedCoins,
          totalDiamonds: saveRef.current.totalDiamonds + levelData.chestDiamonds,
          bestRunCoins: Math.max(saveRef.current.bestRunCoins, earnedCoins),
          soundEnabled: saveRef.current.soundEnabled,
        };
        saveRef.current = nextSave;
        saveCandyRushSave(nextSave, userUid);
        loadLevel(nextSave.level);
        lastTime = performance.now();
      },
      toggleSound: () => {
        const nextSound = !saveRef.current.soundEnabled;
        saveRef.current = { ...saveRef.current, soundEnabled: nextSound };
        audio.setEnabled(nextSound);
        saveCandyRushSave(saveRef.current, userUid);
        if (nextSound) audio.playClick();
        pushHud(true);
      },
      startIfReady: () => {
        audio.unlock();
      },
    };

    // --- RESIZE OBSERVER ---
    const handleResize = () => {
      if (!mount) return;
      const w = Math.max(1, mount.clientWidth || window.innerWidth);
      const h = Math.max(1, mount.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // --- MAIN ANIMATION & GAME LOOP ---
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const animate = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (phase === 'playing' || phase === 'victory') {
        elapsed += dt;

        if (phase === 'playing') {
          // Keyboard lateral steering
          const keySpeed = 9.2;
          if (keys.left) targetX = Math.max(-laneLimit, targetX - keySpeed * dt);
          if (keys.right) targetX = Math.min(laneLimit, targetX + keySpeed * dt);

          const prevX = playerX;
          playerX = THREE.MathUtils.damp(playerX, targetX, 14, dt);
          const lateralVel = (playerX - prevX) / dt;

          // Forward running motion
          playerZ -= levelData.runSpeed * dt;
          runCycle += dt * (levelData.runSpeed * 1.18);

          // Runner position, gentle vertical bounce, subtle banking lean on swipe
          const bob = Math.abs(Math.sin(runCycle)) * 0.14;
          player.group.position.set(playerX, bob, playerZ);
          player.bodyRoot.rotation.z = THREE.MathUtils.damp(
            player.bodyRoot.rotation.z,
            THREE.MathUtils.clamp(-lateralVel * 0.032, -0.22, 0.22),
            12,
            dt
          );
          player.bodyRoot.rotation.x = 0.08;

          // Articulated continuous running animation
          const stride = Math.sin(runCycle);
          player.leftLeg.rotation.x = stride * 0.85;
          player.rightLeg.rotation.x = -stride * 0.85;
          player.leftShin.rotation.x = Math.max(0, -stride) * 0.95;
          player.rightShin.rotation.x = Math.max(0, stride) * 0.95;
          player.leftArm.rotation.x = -stride * 0.72;
          player.rightArm.rotation.x = stride * 0.72;
          player.hairGroup.rotation.x = 0.08 + Math.abs(Math.cos(runCycle)) * 0.12;
          player.hairGroup.rotation.z = -lateralVel * 0.025 + Math.sin(runCycle) * 0.06;

          contactShadow.position.set(playerX, 0.025, playerZ);
          const shadowScale = 1.0 - bob * 0.7;
          contactShadow.scale.set(shadowScale, shadowScale, 1);

          // --- RED BALL COLLECTION & ANIMATED MAGNET PULL ---
          if (ballMesh) {
            let dirty = false;
            const collectRadiusSq = 1.28 * 1.28;
            for (let i = 0; i < levelData.balls.length; i++) {
              const b = levelData.balls[i];
              if (!b.collected) {
                const dz = b.z - playerZ;
                if (dz > -0.95 && dz < 0.7) {
                  const dx = b.x - playerX;
                  if (dx * dx + dz * dz <= collectRadiusSq) {
                    b.collected = true;
                    b.collectAnim = 0.01;
                    ballsCollected += 1;
                    runCoins += 1;
                    audio.playBallPop();
                    spawnBurst(b.x, 0.45, b.z, 4, [0xff2a38, 0xffd84d, 0xffffff]);
                    dirty = true;
                  }
                }
              } else if (b.collectAnim > 0 && b.collectAnim < 1) {
                b.collectAnim = Math.min(1, b.collectAnim + dt * 5.2);
                const t = b.collectAnim;
                const bx = THREE.MathUtils.lerp(b.originX, playerX, t);
                const bz = THREE.MathUtils.lerp(b.originZ, playerZ, t);
                const by = 0.24 + Math.sin(t * Math.PI) * 1.45;
                const s = (1 - t * 0.85) * (b.radius / 0.24);
                _dummy.position.set(bx, by, bz);
                _dummy.scale.set(s, s, s);
                _dummy.updateMatrix();
                ballMesh.setMatrixAt(i, _dummy.matrix);
                if (b.collectAnim >= 1) {
                  _dummy.position.set(0, -40, 0);
                  _dummy.scale.set(0.001, 0.001, 0.001);
                  _dummy.updateMatrix();
                  ballMesh.setMatrixAt(i, _dummy.matrix);
                }
                dirty = true;
              }
            }
            if (dirty) ballMesh.instanceMatrix.needsUpdate = true;
          }

          // --- NUMBER GATE COLLISIONS (+1 blue, +10 green, +50 yellow) ---
          for (let i = 0; i < levelData.gates.length; i++) {
            const gate = levelData.gates[i];
            const gm = gateMeshes[i];
            if (!gate.triggered) {
              const dz = Math.abs(gate.z - playerZ);
              const dx = Math.abs(gate.x - playerX);
              if (dz < 0.85 && dx < gate.width * 0.56 + 0.35) {
                gate.triggered = true;
                gatesPassed += 1;
                runCoins += gate.value;
                gm.bounce = 1;
                fovPunch = gate.value >= 50 ? 4.2 : gate.value >= 10 ? 2.4 : 1.0;
                audio.playGateBonus(gate.value);
                const burstPalette =
                  gate.kind === 'gold_50'
                    ? [0xffe042, 0xffaa00, 0xffffff]
                    : gate.kind === 'green_10'
                      ? [0x4cff45, 0xc8ff88, 0xffffff]
                      : [0x38b6ff, 0xa8e2ff, 0xffffff];
                spawnBurst(gate.x, 1.0, gate.z, gate.value >= 50 ? 22 : 12, burstPalette);
                pushPopup(
                  `+${gate.value}`,
                  gate.kind === 'gold_50' ? '#ffe038' : gate.kind === 'green_10' ? '#58ff4d' : '#4ec3ff',
                  gate.x,
                  2.1,
                  gate.z
                );
              }
            }
            if (gm.bounce > 0) {
              gm.bounce = Math.max(0, gm.bounce - dt * 3.8);
              const sy = gate.triggered
                ? THREE.MathUtils.lerp(0.18, 1.25, gm.bounce)
                : 1;
              gm.group.scale.set(1 + gm.bounce * 0.14, sy, 1);
            }
          }

          // Smooth chase camera following player & showing horizon chest
          fovPunch = THREE.MathUtils.damp(fovPunch, 0, 6.5, dt);
          camera.fov = 50 + fovPunch;
          camera.updateProjectionMatrix();
          camera.position.x = THREE.MathUtils.damp(camera.position.x, playerX * 0.42, 8, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 4.95, 6, dt);
          camera.position.z = playerZ + 6.35;
          camera.lookAt(playerX * 0.25, 1.65, playerZ - 16);

          // Keep directional key light following player so shadows stay razor-sharp
          keyLight.position.set(playerX + 10, 22, playerZ + 12);
          keyLight.target.position.set(playerX, 0, playerZ - 6);

          // Check finish line reached (Treasure Chest!)
          if (playerZ <= -(levelData.trackLength - 1.3)) {
            phase = 'victory';
            victoryTimer = 0;
            chestCelebrationBurstDone = false;
            audio.playChestOpen();
            pushHud(true);
          } else {
            pushHud(false);
          }
        } else if (phase === 'victory') {
          // Animated chest opening & celebratory jump!
          victoryTimer += dt;
          const jump = Math.abs(Math.sin(victoryTimer * 6.5)) * 0.36;
          player.group.position.set(THREE.MathUtils.damp(player.group.position.x, 0, 6, dt), jump, playerZ);
          player.bodyRoot.rotation.x = 0;
          player.bodyRoot.rotation.z = Math.sin(victoryTimer * 6) * 0.06;
          player.leftArm.rotation.x = -2.4 + Math.sin(victoryTimer * 10) * 0.25;
          player.rightArm.rotation.x = -2.4 - Math.sin(victoryTimer * 10) * 0.25;
          player.leftLeg.rotation.x = -0.15;
          player.rightLeg.rotation.x = 0.15;
          player.leftShin.rotation.x = 0.15;
          player.rightShin.rotation.x = 0.15;

          if (chestRig) {
            chestRig.lidPivot.rotation.x = THREE.MathUtils.damp(chestRig.lidPivot.rotation.x, -1.65, 5, dt);
            const coreMat = chestRig.glowCore.material as THREE.MeshBasicMaterial;
            coreMat.opacity = THREE.MathUtils.damp(coreMat.opacity, 0.9, 4, dt);
            chestRig.glowCore.scale.setScalar(1 + Math.sin(victoryTimer * 5) * 0.08);
          }

          if (!chestCelebrationBurstDone && victoryTimer > 0.12) {
            chestCelebrationBurstDone = true;
            spawnBurst(0, 1.8, -(levelData.trackLength + 1.0), 48, [
              0xffe033, 0xff2ec9, 0xef1b24, 0xffffff,
            ]);
          }

          camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 4, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 4.1, 4, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, playerZ + 7.2, 4, dt);
          camera.lookAt(0, 1.9, -(levelData.trackLength + 1.2));
        }

        // Ambient animations: floating islands bobbing, chest sunbeams & diamonds rotating
        for (const isl of islandMeshes) {
          isl.group.position.y = isl.baseY + Math.sin(elapsed * 1.1 + isl.phase) * 0.26;
        }
        if (chestRig) {
          chestRig.sunburst.rotation.z += dt * 0.28;
          chestRig.diamonds.forEach((gem, idx) => {
            gem.rotation.y += dt * (1.2 + idx * 0.12);
            gem.position.y = (idx % 2 === 0 ? 2.75 : 1.85) + Math.sin(elapsed * 2.2 + idx * 1.4) * 0.24;
          });
        }

        // Update burst particles
        let pDirty = false;
        for (let i = 0; i < MAX_PARTICLES; i++) {
          const p = particles[i];
          if (!p.active) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.active = false;
            _dummy.position.set(0, -50, 0);
            _dummy.scale.set(0.001, 0.001, 0.001);
            _dummy.updateMatrix();
            particleMesh.setMatrixAt(i, _dummy.matrix);
            pDirty = true;
            continue;
          }
          p.vy -= 11.5 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          const s = p.scale * (1 - p.life / p.maxLife);
          _dummy.position.set(p.x, p.y, p.z);
          _dummy.scale.set(s, s, s);
          _dummy.rotation.set(p.life * 6, p.life * 4, 0);
          _dummy.updateMatrix();
          particleMesh.setMatrixAt(i, _dummy.matrix);
          _color.setHex(p.colorHex);
          particleMesh.setColorAt(i, _color);
          pDirty = true;
        }
        if (pDirty) {
          particleMesh.instanceMatrix.needsUpdate = true;
          if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        frameId = requestAnimationFrame(animate);
      }
    };

    if (isSoftwareGl) {
      afterDraw(animate);
    } else {
      frameId = requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      clearLevelGroup();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      trackTex.dispose();
      sunburstTex.dispose();
      shadowTex.dispose();
      skyTex.dispose();
      envTarget.dispose();
      audio.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      controllerRef.current = null;
      audioRef.current = null;
    };
  }, [isOpen, userUid]);

  if (!isOpen) return null;

  const earnedOnWin = hud.coins + hud.levelBonusCoins;

  return (
    <div
      className="fixed inset-0 z-[120] overflow-hidden select-none bg-[#239dff]"
      role="dialog"
      aria-modal="true"
      aria-label="Candy Ball Rush 3D"
    >
      {/* Isolated WebGL 3D Canvas Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {webglError && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#0f172a]/90 p-6">
          <div className="w-full max-w-xs rounded-3xl border-2 border-amber-300 bg-[#2b1066] p-5 text-center text-white shadow-2xl">
            <p className="font-bold text-sm">{webglError}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full rounded-full bg-gradient-to-b from-[#6ef57d] to-[#16a34a] py-2.5 text-sm font-black text-white shadow"
            >
              Back to Games
            </button>
          </div>
        </div>
      )}

      {/* Floating +1 / +10 / +50 Score Popups */}
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
        {popups.map((p) => (
          <div
            key={p.id}
            style={{
              left: `${p.leftPct}%`,
              top: `${p.topPct}%`,
              color: p.color,
              textShadow: '0 2px 0 #1f084d, 0 0 10px rgba(0,0,0,0.65)',
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl font-black tracking-tight transition-all duration-500"
          >
            {p.label}
          </div>
        ))}
      </div>

      {/* EXACT REFERENCE TOP HUD: Pause (||) | Level N pill | Coin Counter ($) + Green (+) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-3 pt-[max(12px,env(safe-area-inset-top))] max-w-md mx-auto">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() =>
              hud.phase === 'paused'
                ? controllerRef.current?.resume()
                : controllerRef.current?.pause()
            }
            aria-label={hud.phase === 'paused' ? 'Resume game' : 'Pause game'}
            className="w-11 h-11 rounded-full bg-gradient-to-b from-[#9c4dff] via-[#7422ec] to-[#4c10ad] border-2 border-[#f3e8ff] shadow-[0_4px_12px_rgba(25,0,70,0.45)] flex items-center justify-center active:scale-95 transition-transform"
          >
            {hud.phase === 'paused' ? (
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            ) : (
              <Pause className="w-5 h-5 text-white fill-white" />
            )}
          </button>

          <div className="h-9 px-4 rounded-full bg-gradient-to-b from-[#441199] to-[#280866] border border-[#b983ff]/60 shadow-[0_3px_10px_rgba(20,0,60,0.4)] flex items-center">
            <span className="text-[16px] font-black text-white tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
              Level {hud.level}
            </span>
          </div>
        </div>

        {/* Top-Right Coin Counter Pill matching exact reference */}
        <div className="pointer-events-auto h-10 rounded-full bg-gradient-to-b from-[#3d118b] to-[#23075a] border-2 border-[#ffd84f] shadow-[0_4px_12px_rgba(20,0,60,0.5)] px-1 flex items-center gap-1.5 min-w-[126px] justify-between">
          <span className="w-7 h-7 rounded-full bg-gradient-to-b from-[#fff282] via-[#ffb700] to-[#db7c00] border border-[#fff8c9] flex items-center justify-center text-[#874200] font-black text-sm shadow-sm shrink-0">
            $
          </span>
          <span className="text-[16px] font-black text-white tabular-nums tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
            {hud.totalCoins.toLocaleString()}
          </span>
          <button
            type="button"
            onClick={() => controllerRef.current?.toggleSound()}
            aria-label={hud.soundEnabled ? 'Mute game sound' : 'Enable game sound'}
            className="w-7 h-7 rounded-full bg-gradient-to-b from-[#6ef57d] to-[#16a34a] border border-[#bbf7d0] flex items-center justify-center active:scale-90 transition-transform shrink-0"
          >
            {hud.soundEnabled ? (
              <Plus className="w-4 h-4 text-white stroke-[3.2]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-white stroke-[2.8]" />
            )}
          </button>
        </div>
      </header>

      {/* Subtle swipe hint until first lateral drag/keypress */}
      {hud.phase === 'playing' && !hud.hasMoved && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[max(24px,env(safe-area-inset-bottom))] z-20 flex justify-center">
          <div className="rounded-full bg-[#2b0c6e]/85 border border-white/35 px-4 py-1.5 text-xs font-black tracking-wide text-white shadow-lg">
            ◀ Swipe Left / Right ▶
          </div>
        </div>
      )}

      {/* Compact bottom progress track bar */}
      {hud.phase === 'playing' && (
        <div className="pointer-events-none fixed inset-x-0 top-[max(62px,calc(env(safe-area-inset-top)+50px))] z-20 flex justify-center px-6">
          <div className="w-full max-w-[210px] h-2 rounded-full bg-[#1f064d]/70 border border-white/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ff4fa1] via-[#ffd93d] to-[#4dff5c]"
              style={{ width: `${Math.round(hud.progress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* PAUSE OVERLAY (solid rgba surface — no backdrop-blur over WebGL) */}
      {hud.phase === 'paused' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d0528]/78 p-5">
          <div className="w-full max-w-[320px] rounded-[28px] border-[3px] border-[#ffd84f] bg-gradient-to-b from-[#4f1cb5] via-[#34107d] to-[#1e074d] p-5 text-white shadow-[0_18px_40px_rgba(0,0,0,0.65)] space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black tracking-tight">Game Paused</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Exit to Games"
                className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-purple-100/90">
              Level {hud.level} • Run Coins: +{hud.coins.toLocaleString()} • Balls: {hud.ballsCollected}
            </p>
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => controllerRef.current?.resume()}
                className="w-full h-12 rounded-full bg-gradient-to-b from-[#7dff66] via-[#2cd82c] to-[#139c1f] border-2 border-[#dcffe0] text-base font-black shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <Play className="w-4 h-4 fill-white" /> Resume
              </button>
              <button
                type="button"
                onClick={() => controllerRef.current?.restartLevel()}
                className="w-full h-11 rounded-full bg-gradient-to-b from-[#ffe96e] to-[#e08900] border-2 border-[#fff7c7] text-sm font-black text-[#4a2200] shadow flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <RotateCcw className="w-4 h-4" /> Restart Level
              </button>
              <button
                type="button"
                onClick={() => controllerRef.current?.toggleSound()}
                className="w-full h-10 rounded-full bg-white/15 border border-white/25 text-xs font-black flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                {hud.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                Sound: {hud.soundEnabled ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full h-10 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-purple-100 active:scale-95 transition-transform"
              >
                Exit to Games
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COLLECT REWARDS VICTORY CARD (styled after reference ribbon — NO extra characters!) */}
      {hud.phase === 'victory' && (
        <div
          className={`fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#0d0528]/55 p-4 pb-[max(24px,env(safe-area-inset-bottom))] ${
            !reducedMotion ? 'transition-opacity duration-300' : ''
          }`}
        >
          <div className="relative w-full max-w-[350px] pt-6">
            {/* Purple & Gold Collect Rewards Banner Ribbon */}
            <div className="relative z-10 mx-auto w-[92%] -mb-5 rounded-2xl bg-gradient-to-b from-[#9c3dff] via-[#7619df] to-[#4c0da6] border-[3px] border-[#ffd84f] py-2.5 px-4 shadow-[0_6px_16px_rgba(0,0,0,0.45)] text-center">
              <h2
                className="text-2xl font-black tracking-tight text-white"
                style={{ textShadow: '0 2px 0 #31076b' }}
              >
                Collect <span className="text-[#ffe24a]">Rewards</span>
              </h2>
            </div>

            {/* Cream Card Body */}
            <div className="rounded-[26px] border-[3.5px] border-[#ffb824] bg-gradient-to-b from-[#fffaf0] to-[#fff1d6] px-4 pt-9 pb-5 shadow-[0_18px_40px_rgba(0,0,0,0.5)]">
              <div className="grid grid-cols-3 gap-2 items-center text-center">
                {/* Gold Coins */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center shadow-inner">
                    <span className="w-10 h-10 rounded-full bg-gradient-to-b from-[#fff07a] via-[#ffbd12] to-[#d97706] border-2 border-[#fff9cc] flex items-center justify-center text-[#7c3700] font-black text-xl shadow">
                      $
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ffe66d] text-[#542800] text-xs font-black tabular-nums">
                    +{earnedOnWin.toLocaleString()}
                  </span>
                </div>

                {/* Pink Diamonds */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-14 h-14 rounded-2xl bg-fuchsia-100 border-2 border-fuchsia-300 flex items-center justify-center shadow-inner">
                    <svg viewBox="0 0 36 36" className="w-10 h-10 drop-shadow" aria-hidden="true">
                      <polygon points="18,3 33,13 18,33 3,13" fill="#e81fd4" stroke="#ffb8f7" strokeWidth="1.5" />
                      <polygon points="18,3 25,13 18,33 11,13" fill="#ff5ee8" opacity="0.65" />
                      <polygon points="3,13 33,13 25,6 11,6" fill="#ff9bf0" opacity="0.55" />
                    </svg>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ffe66d] text-[#542800] text-xs font-black tabular-nums">
                    +{hud.levelDiamondsEarned}
                  </span>
                </div>

                {/* Gift Box */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-14 h-14 rounded-2xl bg-pink-100 border-2 border-pink-300 flex items-center justify-center shadow-inner">
                    <Gift className="w-9 h-9 text-[#ec2f8b]" strokeWidth={2.4} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ffe66d] text-[#542800] text-xs font-black">
                    +1
                  </span>
                </div>
              </div>

              <div className="mt-3 text-center text-[11px] font-bold text-[#6b3fa0]">
                Level {hud.level} Complete • Balls: {hud.ballsCollected} • Gates: {hud.gatesPassed}
              </div>

              {/* Glossy Green Claim Now Button */}
              <button
                type="button"
                onClick={() => controllerRef.current?.claimAndNextLevel()}
                className="mt-4 w-full h-13 rounded-full bg-gradient-to-b from-[#7dff66] via-[#2ed62e] to-[#139c1f] border-[3px] border-[#e2ffe4] shadow-[0_6px_16px_rgba(14,120,25,0.45)] flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <span
                  className="text-xl font-black text-white tracking-tight"
                  style={{ textShadow: '0 2px 0 #0a6312' }}
                >
                  Claim Now
                </span>
                <Play className="w-5 h-5 text-white fill-white" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
