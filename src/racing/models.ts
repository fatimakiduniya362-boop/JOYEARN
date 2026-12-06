import * as THREE from 'three';
import { CarSpec, RaceEnvironmentId } from './types';
import { ROAD_WIDTH } from './physics';
import { RacingTexturePack } from './textures';

export interface CarMeshRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  frontWheelSteerPivots: THREE.Group[];
  brakeLightsMat: THREE.MeshStandardMaterial;
  nitroFlames: THREE.Mesh[];
  bodyMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  setBodyColor: (hex: string, accentHex: string) => void;
}

export function buildProceduralCar(
  spec: CarSpec,
  paintHex: string,
  accentHex: string,
  castShadow: boolean
): CarMeshRig {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(paintHex || spec.defaultColor),
    metalness: 0.72,
    roughness: 0.24,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex || spec.accentColor),
    emissive: new THREE.Color(accentHex || spec.accentColor),
    emissiveIntensity: 0.25,
    metalness: 0.5,
    roughness: 0.35,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.35,
    roughness: 0.65,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0b162c,
    metalness: 0.9,
    roughness: 0.08,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.14,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });

  const brakeLightsMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });

  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.75,
    metalness: 0.2,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.88,
    roughness: 0.2,
  });

  // 1. Lower aerodynamic floor skirt / diffuser
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.16, 4.05), darkTrimMat);
  skirt.position.set(0, 0.24, 0);
  skirt.castShadow = castShadow;
  group.add(skirt);

  // 2. Main sculpted body shell
  const bodyH = spec.bodyStyle === 'hyper' || spec.bodyStyle === 'proto' ? 0.44 : 0.52;
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, bodyH, 3.92), bodyMat);
  mainBody.position.set(0, 0.52, 0);
  mainBody.castShadow = castShadow;
  mainBody.receiveShadow = true;
  group.add(mainBody);

  // 3. Tapered Nose Hood Wedge
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.26, 1.3), bodyMat);
  nose.position.set(0, 0.58, 1.25);
  nose.rotation.x = 0.09;
  nose.castShadow = castShadow;
  group.add(nose);

  // 4. Center Racing Stripe / Accent Trim
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 3.88), accentMat);
  stripe.position.set(0, 0.52 + bodyH * 0.5 + 0.01, -0.02);
  group.add(stripe);

  // 5. Cockpit Glass Cabin
  const cabinW = spec.bodyStyle === 'muscle' ? 1.42 : 1.36;
  const cabinL = spec.bodyStyle === 'hyper' ? 1.85 : 1.72;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(cabinW, 0.42, cabinL), glassMat);
  cabin.position.set(0, 0.92, -0.18);
  cabin.castShadow = castShadow;
  group.add(cabin);

  // 6. Roof Cap matching paint
  const roof = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.9, 0.08, cabinL * 0.65), bodyMat);
  roof.position.set(0, 1.14, -0.22);
  group.add(roof);

  // 7. Rear GT Spoiler Wing
  const pylonGeo = new THREE.BoxGeometry(0.08, 0.26, 0.18);
  const pylonL = new THREE.Mesh(pylonGeo, darkTrimMat);
  pylonL.position.set(-0.56, 0.88, -1.78);
  const pylonR = new THREE.Mesh(pylonGeo, darkTrimMat);
  pylonR.position.set(0.56, 0.88, -1.78);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.07, 0.36), accentMat);
  wing.position.set(0, 1.02, -1.82);
  wing.rotation.x = -0.1;
  wing.castShadow = castShadow;
  group.add(pylonL, pylonR, wing);

  // 8. Front Headlights (+Z is forward!)
  const hlGeo = new THREE.BoxGeometry(0.38, 0.11, 0.08);
  const hlL = new THREE.Mesh(hlGeo, headlightMat);
  hlL.position.set(-0.58, 0.54, 1.96);
  const hlR = new THREE.Mesh(hlGeo, headlightMat);
  hlR.position.set(0.58, 0.54, 1.96);
  group.add(hlL, hlR);

  // 9. Rear Brake Lights (-Z faces chase camera!)
  const tailGeo = new THREE.BoxGeometry(0.46, 0.11, 0.08);
  const tailL = new THREE.Mesh(tailGeo, brakeLightsMat);
  tailL.position.set(-0.55, 0.58, -1.97);
  const tailR = new THREE.Mesh(tailGeo, brakeLightsMat);
  tailR.position.set(0.55, 0.58, -1.97);
  group.add(tailL, tailR);

  // 10. Nitro Twin Exhaust Plumes (visible when nitro active)
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
  });
  const flameGeo = new THREE.ConeGeometry(0.14, 0.85, 8);
  flameGeo.rotateX(-Math.PI / 2);
  const flameL = new THREE.Mesh(flameGeo, flameMat);
  flameL.position.set(-0.42, 0.28, -2.38);
  flameL.visible = false;
  const flameR = new THREE.Mesh(flameGeo, flameMat);
  flameR.position.set(0.42, 0.28, -2.38);
  flameR.visible = false;
  group.add(flameL, flameR);

  // 11. 4 Wheels touching ground plane (radius = 0.36 -> center y = 0.36)
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.295, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const wheels: THREE.Mesh[] = [];
  const frontWheelSteerPivots: THREE.Group[] = [];
  const wheelPositions: Array<[number, number, boolean]> = [
    [-0.9, 1.22, true],
    [0.9, 1.22, true],
    [-0.92, -1.2, false],
    [0.92, -1.2, false],
  ];

  for (const [wx, wz, isFront] of wheelPositions) {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.36, wz);

    const tire = new THREE.Mesh(wheelGeo, wheelMat);
    tire.castShadow = castShadow;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    tire.add(rim);
    pivot.add(tire);

    group.add(pivot);
    wheels.push(tire);
    if (isFront) frontWheelSteerPivots.push(pivot);
  }

  // 12. Ground Contact Shadow Plane (strictly >= 0.025 above road to prevent Z-fighting)
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.25, 4.45),
    new THREE.MeshBasicMaterial({
      color: 0x020617,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  group.add(contactShadow);

  return {
    group,
    wheels,
    frontWheelSteerPivots,
    brakeLightsMat,
    nitroFlames: [flameL, flameR],
    bodyMat,
    accentMat,
    setBodyColor(hex: string, accent: string) {
      bodyMat.color.set(hex);
      accentMat.color.set(accent);
      accentMat.emissive.set(accent);
    },
  };
}

export function buildTrafficMesh(
  kind: 'sedan' | 'suv' | 'truck' | 'rival' | 'barrier',
  colorHex: string,
  castShadow: boolean
): THREE.Group {
  const group = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });

  if (kind === 'barrier') {
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xfef08a,
      emissiveIntensity: 0.25,
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 0.55), orangeMat);
    bar.position.y = 0.45;
    bar.castShadow = castShadow;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.18, 0.58), whiteMat);
    strip.position.y = 0.55;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.25, 0.52), darkMat);
    legL.position.set(-0.72, 0.12, 0);
    const legR = legL.clone();
    legR.position.x = 0.72;
    group.add(bar, strip, legL, legR);
    return group;
  }

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    metalness: 0.55,
    roughness: 0.32,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.85,
    roughness: 0.12,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.8,
  });

  if (kind === 'truck') {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.5, 1.65), bodyMat);
    cab.position.set(0, 1.05, 2.05);
    cab.castShadow = castShadow;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.55, 0.1), glassMat);
    windshield.position.set(0, 1.32, 2.86);
    const trailerMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5, metalness: 0.2 });
    const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.95, 4.3), trailerMat);
    trailer.position.set(0, 1.32, -0.95);
    trailer.castShadow = castShadow;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.08), tailMat);
    tail.position.set(0, 0.56, -3.12);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 6.0), darkMat);
    chassis.position.set(0, 0.34, -0.05);
    group.add(cab, windshield, trailer, tail, chassis);
    return group;
  }

  const isSuv = kind === 'suv';
  const length = isSuv ? 4.25 : 3.85;
  const width = isSuv ? 1.88 : 1.76;
  const bodyH = isSuv ? 0.68 : 0.52;

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, bodyH, length), bodyMat);
  base.position.set(0, 0.52, 0);
  base.castShadow = castShadow;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.82, isSuv ? 0.54 : 0.42, length * 0.52),
    glassMat
  );
  cabin.position.set(0, isSuv ? 1.06 : 0.94, -0.12);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.12, 0.08), tailMat);
  tail.position.set(0, 0.58, -length / 2 - 0.01);

  const wGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 10);
  wGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-width / 2, length * 0.31],
    [width / 2, length * 0.31],
    [-width / 2, -length * 0.31],
    [width / 2, -length * 0.31],
  ]) {
    const wheel = new THREE.Mesh(wGeo, darkMat);
    wheel.position.set(wx, 0.34, wz);
    group.add(wheel);
  }

  group.add(base, cabin, tail);
  return group;
}

export function buildPickupMesh(kind: 'nitro' | 'coin' | 'repair'): THREE.Group {
  const group = new THREE.Group();
  const color = kind === 'nitro' ? 0x38bdf8 : kind === 'coin' ? 0xfacc15 : 0x34d399;
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.75,
    metalness: 0.5,
    roughness: 0.2,
  });

  if (kind === 'coin') {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 16), mat);
    coin.rotation.x = Math.PI / 2;
    coin.position.y = 0.92;
    group.add(coin);
  } else if (kind === 'nitro') {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.95, 12), mat);
    tank.position.y = 0.95;
    tank.rotation.z = 0.22;
    group.add(tank);
  } else {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.28, 0.28), mat);
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.85, 0.28), mat);
    hBar.position.y = 0.95;
    vBar.position.y = 0.95;
    group.add(hBar, vBar);
  }
  return group;
}

export const TRACK_CHUNK_LENGTH = 28;

export function buildTrackChunk(
  textures: RacingTexturePack,
  env: RaceEnvironmentId,
  detailLevel: 'low' | 'medium' | 'high'
): THREE.Group {
  const chunk = new THREE.Group();

  // Road deck (center y=0)
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.roadMap,
    roughness: 0.82,
    metalness: 0.08,
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, TRACK_CHUNK_LENGTH), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = detailLevel !== 'low';
  chunk.add(road);

  // Outer ground verge (left & right)
  const groundColor =
    env === 'mountain'
      ? 0x1e3a2f
      : env === 'city'
      ? 0x0b1022
      : env === 'tunnel_bridge'
      ? 0x071a33
      : 0x16382b;
  const vergeMat = new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.95 });
  const leftVerge = new THREE.Mesh(new THREE.PlaneGeometry(34, TRACK_CHUNK_LENGTH), vergeMat);
  leftVerge.rotation.x = -Math.PI / 2;
  leftVerge.position.set(-ROAD_WIDTH / 2 - 17, -0.02, 0);
  const rightVerge = leftVerge.clone();
  rightVerge.position.x = ROAD_WIDTH / 2 + 17;
  chunk.add(leftVerge, rightVerge);

  // Left & right guardrails / curbs
  const railMat = new THREE.MeshStandardMaterial({
    map: textures.curbMap,
    roughness: 0.6,
  });
  const railGeo = new THREE.BoxGeometry(0.45, 0.65, TRACK_CHUNK_LENGTH);
  const railL = new THREE.Mesh(railGeo, railMat);
  railL.position.set(-ROAD_WIDTH / 2 - 0.25, 0.32, 0);
  const railR = railL.clone();
  railR.position.x = ROAD_WIDTH / 2 + 0.25;
  chunk.add(railL, railR);

  // Streetlamp poles
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.35 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: env === 'city' ? 0x38bdf8 : 0xfef08a,
    emissiveIntensity: 1.2,
  });
  const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.8, 6), poleMat);
  poleL.position.set(-ROAD_WIDTH / 2 - 0.8, 2.4, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.12), poleMat);
  armL.position.set(-ROAD_WIDTH / 2 - 0.25, 4.75, 0);
  const bulbL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.18), bulbMat);
  bulbL.position.set(-ROAD_WIDTH / 2 + 0.15, 4.68, 0);

  const poleR = poleL.clone();
  poleR.position.x = ROAD_WIDTH / 2 + 0.8;
  const armR = armL.clone();
  armR.position.x = ROAD_WIDTH / 2 + 0.25;
  const bulbR = bulbL.clone();
  bulbR.position.x = ROAD_WIDTH / 2 - 0.15;
  chunk.add(poleL, armL, bulbL, poleR, armR, bulbR);

  // Environment-distinctive roadside props
  if (env === 'city') {
    const bMat = new THREE.MeshStandardMaterial({
      map: textures.buildingMap,
      roughness: 0.4,
      metalness: 0.3,
    });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(6.5, 16, 9), bMat);
    b1.position.set(-ROAD_WIDTH / 2 - 6.8, 8, -4);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 22, 10), bMat);
    b2.position.set(ROAD_WIDTH / 2 + 7.2, 11, 5);
    chunk.add(b1, b2);
  } else if (env === 'mountain') {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92, flatShading: true });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 });
    const peakL = new THREE.Mesh(new THREE.ConeGeometry(8.5, 18, 6), rockMat);
    peakL.position.set(-ROAD_WIDTH / 2 - 10, 9, 0);
    const peakR = new THREE.Mesh(new THREE.ConeGeometry(9.5, 20, 6), rockMat);
    peakR.position.set(ROAD_WIDTH / 2 + 11, 10, -2);
    if (detailLevel !== 'low') {
      const capL = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5.8, 6), snowMat);
      capL.position.set(-ROAD_WIDTH / 2 - 10, 15.1, 0);
      chunk.add(capL);
    }
    chunk.add(peakL, peakR);
  } else if (env === 'tunnel_bridge') {
    const archMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.1,
    });
    const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.2, 1.2), archMat);
    ribL.position.set(-ROAD_WIDTH / 2 - 0.5, 3.6, 0);
    const ribR = ribL.clone();
    ribR.position.x = ROAD_WIDTH / 2 + 0.5;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 1.5, 0.55, 1.2), archMat);
    beam.position.set(0, 7.1, 0);
    const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH - 1.2, 0.14, 0.3), glowMat);
    neonStrip.position.set(0, 6.78, 0);
    chunk.add(ribL, ribR, beam, neonStrip);
  } else {
    // Coastal Highway: stylized palms & hillside pylons
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
    for (const side of [-1, 1]) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 4.4, 6), trunkMat);
      trunk.position.set(side * (ROAD_WIDTH / 2 + 3.6), 2.2, side * 4);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.6, 7), leafMat);
      crown.position.set(side * (ROAD_WIDTH / 2 + 3.6), 4.8, side * 4);
      chunk.add(trunk, crown);
    }
  }

  return chunk;
}
