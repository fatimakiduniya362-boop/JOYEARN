import * as THREE from 'three';
import { createCrownEmblemTexture, createGatePlaqueTexture } from './textures';
import type { GateKind } from './types';

export interface PlayerRig {
  group: THREE.Group;
  bodyRoot: THREE.Group;
  headGroup: THREE.Group;
  hairGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
}

/**
 * Builds the exact single player character from the attached reference image:
 * pink baseball cap with rear cutout strap, long wavy chestnut-brown hair,
 * pink hoodie with folded hood, purple leggings, and pink-and-white sneakers.
 * Strictly grounded at y = 0 (sole bottoms touch track).
 */
export function buildSinglePlayerCharacter(): PlayerRig {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  // Materials — varied roughness & sheen for rich stylized 3D toy look
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd0b5, roughness: 0.56, metalness: 0.0 });
  const pinkHoodieMat = new THREE.MeshStandardMaterial({ color: 0xff4fa1, roughness: 0.68, metalness: 0.02 });
  const pinkDarkMat = new THREE.MeshStandardMaterial({ color: 0xe63588, roughness: 0.62, metalness: 0.04 });
  const capPinkMat = new THREE.MeshStandardMaterial({ color: 0xff62ad, roughness: 0.48, metalness: 0.05 });
  const capWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfff5fa, roughness: 0.55, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x733517, roughness: 0.34, metalness: 0.08 });
  const hairHighlightMat = new THREE.MeshStandardMaterial({ color: 0x944b23, roughness: 0.3, metalness: 0.1 });
  const purplePantsMat = new THREE.MeshStandardMaterial({ color: 0x6731d4, roughness: 0.66, metalness: 0.04 });
  const shoeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f5ff, roughness: 0.42, metalness: 0.04 });
  const shoePinkMat = new THREE.MeshStandardMaterial({ color: 0xff52a5, roughness: 0.46, metalness: 0.06 });
  const shoeSoleMat = new THREE.MeshStandardMaterial({ color: 0xd9cde0, roughness: 0.85, metalness: 0.0 });

  // Helper for sneakers (white rubber sole + pink upper + white heel collar)
  const makeSneaker = (): THREE.Group => {
    const shoe = new THREE.Group();
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.42), shoeSoleMat);
    sole.position.set(0, 0.035, -0.05);
    sole.castShadow = true;
    shoe.add(sole);

    const midsole = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.055, 0.4), shoeWhiteMat);
    midsole.position.set(0, 0.085, -0.05);
    shoe.add(midsole);

    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), shoePinkMat);
    upper.scale.set(0.95, 0.72, 1.55);
    upper.position.set(0, 0.13, -0.06);
    upper.castShadow = true;
    shoe.add(upper);

    const heelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.12, 14), shoeWhiteMat);
    heelCap.position.set(0, 0.15, 0.05);
    shoe.add(heelCap);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.028, 10, 18), shoeWhiteMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.21, 0.02);
    shoe.add(collar);

    // Subtle white stripe accents on sides
    const stripeGeo = new THREE.BoxGeometry(0.245, 0.032, 0.14);
    const stripe = new THREE.Mesh(stripeGeo, shoeWhiteMat);
    stripe.position.set(0, 0.13, -0.03);
    shoe.add(stripe);

    return shoe;
  };

  // --- LEGS (purple leggings + knees + pink/white sneakers) ---
  const buildLeg = (sideX: number) => {
    const hip = new THREE.Group();
    hip.position.set(sideX, 0.92, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.26, 8, 14), purplePantsMat);
    thigh.position.set(0, -0.2, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.4, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.25, 8, 14), purplePantsMat);
    shin.position.set(0, -0.2, 0);
    shin.castShadow = true;
    knee.add(shin);

    const sockTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.06, 14), shoeWhiteMat);
    sockTrim.position.set(0, -0.34, 0);
    knee.add(sockTrim);

    const sneaker = makeSneaker();
    sneaker.position.set(0, -0.52, 0.01);
    knee.add(sneaker);

    bodyRoot.add(hip);
    return { hip, knee };
  };

  const lLeg = buildLeg(-0.165);
  const rLeg = buildLeg(0.165);

  // --- PELVIS / SHORTS BASE ---
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.295, 18, 14), purplePantsMat);
  pelvis.scale.set(1.06, 0.72, 0.88);
  pelvis.position.set(0, 0.96, 0);
  pelvis.castShadow = true;
  bodyRoot.add(pelvis);

  // --- PINK HOODIE TORSO ---
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.3, 10, 18), pinkHoodieMat);
  torso.scale.set(1.06, 1.0, 0.82);
  torso.position.set(0, 1.28, 0);
  torso.castShadow = true;
  bodyRoot.add(torso);

  // Ribbed bottom hoodie hem band
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.055, 12, 22), pinkDarkMat);
  hem.scale.set(1.04, 0.84, 1);
  hem.rotation.x = Math.PI / 2;
  hem.position.set(0, 1.06, 0);
  bodyRoot.add(hem);

  // Folded plush hood resting cleanly behind shoulders/neck (visible from rear!)
  const hoodBack = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), pinkDarkMat);
  hoodBack.scale.set(1.22, 0.62, 0.72);
  hoodBack.position.set(0, 1.56, 0.14);
  hoodBack.rotation.x = 0.25;
  hoodBack.castShadow = true;
  bodyRoot.add(hoodBack);

  const hoodNeckRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.068, 12, 22), pinkHoodieMat);
  hoodNeckRing.rotation.x = Math.PI / 2 - 0.15;
  hoodNeckRing.position.set(0, 1.58, 0.02);
  bodyRoot.add(hoodNeckRing);

  // Subtle white crown badge on hoodie chest (faces forward -Z)
  const chestCrownTex = createCrownEmblemTexture('#fff5fa');
  const chestCrown = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 0.2),
    new THREE.MeshBasicMaterial({ map: chestCrownTex, transparent: true })
  );
  chestCrown.position.set(0, 1.3, -0.245);
  chestCrown.rotation.y = Math.PI;
  bodyRoot.add(chestCrown);

  // --- ARMS (pink hoodie sleeves + ribbed cuffs + peach hands) ---
  const buildArm = (sideX: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideX, 1.46, 0);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.24, 8, 12), pinkHoodieMat);
    upperArm.position.set(0, -0.17, 0);
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.22, 8, 12), pinkHoodieMat);
    forearm.position.set(0, -0.37, -0.05);
    forearm.rotation.x = 0.45;
    forearm.castShadow = true;
    shoulder.add(forearm);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.024, 8, 16), pinkDarkMat);
    cuff.position.set(0, -0.45, -0.1);
    cuff.rotation.x = Math.PI / 2 + 0.45;
    shoulder.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), skinMat);
    hand.position.set(0, -0.5, -0.13);
    hand.castShadow = true;
    shoulder.add(hand);

    bodyRoot.add(shoulder);
    return shoulder;
  };

  const leftArm = buildArm(-0.36);
  const rightArm = buildArm(0.36);

  // --- HEAD GROUP (chibi stylized proportions matching reference) ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.66, 0);
  bodyRoot.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.14, 12), skinMat);
  neck.position.set(0, 0.02, 0);
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), skinMat);
  head.position.set(0, 0.3, 0);
  head.scale.set(1.03, 0.96, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Small cute ears peeking beside hair
  const earGeo = new THREE.SphereGeometry(0.075, 12, 10);
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(-0.33, 0.27, 0.02);
  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(0.33, 0.27, 0.02);
  headGroup.add(leftEar, rightEar);

  // --- LONG WAVY CHESTNUT-BROWN HAIR (hero rear silhouette from reference!) ---
  const hairGroup = new THREE.Group();
  hairGroup.position.set(0, 0.3, 0.05);
  headGroup.add(hairGroup);

  // Upper hair shell wrapping back & sides of head
  const hairShell = new THREE.Mesh(new THREE.SphereGeometry(0.355, 22, 18), hairMat);
  hairShell.position.set(0, 0.02, 0.04);
  hairShell.scale.set(1.04, 0.94, 0.96);
  hairShell.castShadow = true;
  hairGroup.add(hairShell);

  // Sculpted flowing wavy hair strands cascading down past shoulders
  const waveDefs: Array<{ x: number; z: number; radius: number; ampX: number; len: number; highlight?: boolean }> = [
    { x: 0, z: 0.28, radius: 0.145, ampX: 0.06, len: 0.72 },
    { x: -0.16, z: 0.25, radius: 0.13, ampX: -0.09, len: 0.74, highlight: true },
    { x: 0.16, z: 0.25, radius: 0.13, ampX: 0.09, len: 0.74, highlight: true },
    { x: -0.28, z: 0.16, radius: 0.11, ampX: -0.11, len: 0.68 },
    { x: 0.28, z: 0.16, radius: 0.11, ampX: 0.11, len: 0.68 },
    { x: -0.09, z: 0.32, radius: 0.1, ampX: 0.05, len: 0.65, highlight: true },
    { x: 0.09, z: 0.32, radius: 0.1, ampX: -0.05, len: 0.65, highlight: true },
  ];

  for (const w of waveDefs) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(w.x * 0.85, 0.1, w.z * 0.65),
      new THREE.Vector3(w.x + w.ampX * 0.9, -w.len * 0.28, w.z + 0.05),
      new THREE.Vector3(w.x - w.ampX * 0.75, -w.len * 0.58, w.z + 0.08),
      new THREE.Vector3(w.x + w.ampX * 1.15, -w.len * 0.84, w.z + 0.02),
      new THREE.Vector3(w.x + w.ampX * 0.5, -w.len, w.z + 0.1),
    ]);
    const strandGeo = new THREE.TubeGeometry(curve, 14, w.radius, 10, false);
    const strand = new THREE.Mesh(strandGeo, w.highlight ? hairHighlightMat : hairMat);
    strand.castShadow = true;
    hairGroup.add(strand);

    // Rounded curl tip cap
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(w.radius * 0.86, 10, 10),
      w.highlight ? hairHighlightMat : hairMat
    );
    tip.position.set(w.x + w.ampX * 0.5, -w.len, w.z + 0.1);
    hairGroup.add(tip);
  }

  // --- PINK BASEBALL CAP (exact rear cutout & button facing camera + brim forward!) ---
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.44, 0.01);
  capGroup.rotation.x = -0.08;
  headGroup.add(capGroup);

  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    capPinkMat
  );
  capDome.scale.set(1.03, 0.92, 1.05);
  capDome.castShadow = true;
  capGroup.add(capDome);

  // Subtle curved white rim seam & top button
  const capButton = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), pinkDarkMat);
  capButton.position.set(0, 0.33, 0);
  capGroup.add(capButton);

  // Panel seam lines
  for (let i = 0; i < 4; i++) {
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.358, 0.008, 6, 20, Math.PI * 0.52), pinkDarkMat);
    seam.rotation.y = (i * Math.PI) / 2;
    seam.scale.set(1.02, 0.92, 1.04);
    capGroup.add(seam);
  }

  // Rear adjustable strap & cutout arch visible from the chase camera!
  const strapBand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.048, 0.04), pinkDarkMat);
  strapBand.position.set(0, 0.02, 0.355);
  capGroup.add(strapBand);

  const cutoutShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.11, 16, 0, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x5c2610, side: THREE.DoubleSide })
  );
  cutoutShadow.position.set(0, 0.025, 0.35);
  capGroup.add(cutoutShadow);

  // Brim facing forward (-Z)
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.335, 0.036, 22, 1, false, Math.PI * 0.12, Math.PI * 0.76), capPinkMat);
  brim.scale.set(1.0, 1, 1.35);
  brim.position.set(0, -0.02, -0.2);
  brim.rotation.x = 0.14;
  brim.rotation.y = Math.PI / 2;
  brim.castShadow = true;
  capGroup.add(brim);

  // Small white front panel & pink crown emblem facing forward
  const capFrontLogo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.16),
    new THREE.MeshBasicMaterial({ map: createCrownEmblemTexture('#e63588'), transparent: true })
  );
  capFrontLogo.position.set(0, 0.16, -0.355);
  capFrontLogo.rotation.y = Math.PI;
  capGroup.add(capFrontLogo);

  const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.362, 0.026, 8, 24), capWhiteMat);
  capBand.rotation.x = Math.PI / 2;
  capBand.scale.set(1.01, 1.03, 1);
  capBand.position.set(0, -0.015, 0);
  // Subtle accent rim just around the lower cap edge
  capGroup.add(capBand);

  return {
    group,
    bodyRoot,
    headGroup,
    hairGroup,
    leftArm,
    rightArm,
    leftLeg: lLeg.hip,
    rightLeg: rLeg.hip,
    leftShin: lLeg.knee,
    rightShin: rLeg.knee,
  };
}

/**
 * Scroll-framed 3D Number Gate matching the exact reference design:
 * rounded glossy vertical posts + end caps + crisp white +1 / +10 / +50 plaque.
 */
export function buildNumberGate(kind: GateKind, value: number, width: number, maxAniso: number): THREE.Group {
  const group = new THREE.Group();

  const postColor = kind === 'blue_1' ? 0x168dff : kind === 'green_10' ? 0x26d11f : 0xffbe14;
  const capColor = kind === 'blue_1' ? 0x5cc5ff : kind === 'green_10' ? 0x7bff5c : 0xfff070;

  const postMat = new THREE.MeshStandardMaterial({
    color: postColor,
    roughness: 0.24,
    metalness: 0.14,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: capColor,
    roughness: 0.2,
    metalness: 0.22,
  });

  const height = 1.28;
  const postRadius = 0.095;
  const halfW = width / 2;

  // Left & right cylindrical posts with rounded scroll caps
  for (const side of [-1, 1]) {
    const px = side * halfW;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(postRadius, postRadius, height, 14), postMat);
    post.position.set(px, height / 2 + 0.04, 0);
    post.castShadow = true;
    group.add(post);

    const topCap = new THREE.Mesh(new THREE.SphereGeometry(postRadius * 1.22, 12, 10), capMat);
    topCap.position.set(px, height + 0.06, 0);
    group.add(topCap);

    const botCap = new THREE.Mesh(new THREE.CylinderGeometry(postRadius * 1.32, postRadius * 1.45, 0.09, 14), capMat);
    botCap.position.set(px, 0.045, 0);
    group.add(botCap);
  }

  // Top & bottom glossy frame rails
  const railGeo = new THREE.CylinderGeometry(0.055, 0.055, width, 12);
  const topRail = new THREE.Mesh(railGeo, capMat);
  topRail.rotation.z = Math.PI / 2;
  topRail.position.set(0, height - 0.04, 0);
  group.add(topRail);

  const botRail = new THREE.Mesh(railGeo, postMat);
  botRail.rotation.z = Math.PI / 2;
  botRail.position.set(0, 0.26, 0);
  group.add(botRail);

  // Double-sided crisp +1 / +10 / +50 plaque
  const plaqueTex = createGatePlaqueTexture(kind, value, maxAniso);
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: plaqueTex,
    roughness: 0.28,
    metalness: 0.06,
    emissive: new THREE.Color(postColor),
    emissiveIntensity: 0.14,
  });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, height - 0.34, 0.09), plaqueMat);
  plaque.position.set(0, 0.26 + (height - 0.3) / 2, 0);
  plaque.castShadow = true;
  group.add(plaque);

  return group;
}

export interface ChestRig {
  group: THREE.Group;
  lidPivot: THREE.Group;
  sunburst: THREE.Mesh;
  diamonds: THREE.Mesh[];
  glowCore: THREE.Mesh;
}

/**
 * Iconic Purple & Gold Royal Treasure Chest at the finish line
 * with rotating golden sunbeam rays and 4 floating pink diamonds.
 */
export function buildTreasureChest(sunburstTex: THREE.CanvasTexture): ChestRig {
  const group = new THREE.Group();

  const purpleWoodMat = new THREE.MeshStandardMaterial({
    color: 0x7e22ce,
    roughness: 0.32,
    metalness: 0.12,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.2,
    metalness: 0.88,
  });
  const diamondMat = new THREE.MeshPhysicalMaterial({
    color: 0xe920d8,
    emissive: 0xa21caf,
    emissiveIntensity: 0.32,
    roughness: 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  // Base chest box (purple + beveled gold frame)
  const baseBox = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.35, 1.7), purpleWoodMat);
  baseBox.position.set(0, 0.675, 0);
  baseBox.castShadow = true;
  group.add(baseBox);

  // Gold horizontal lower & upper bands
  const lowBand = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.22, 1.84), goldMat);
  lowBand.position.set(0, 0.12, 0);
  group.add(lowBand);

  const rimBand = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.16, 1.88), goldMat);
  rimBand.position.set(0, 1.34, 0);
  group.add(rimBand);

  // Vertical gold corner pillars
  for (const sx of [-1.24, 1.24]) {
    for (const sz of [-0.84, 0.84]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.38, 0.24), goldMat);
      col.position.set(sx, 0.69, sz);
      group.add(col);
    }
  }

  // Front golden lock plate & keyhole accent
  const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.64, 0.18), goldMat);
  lockPlate.position.set(0, 1.18, 0.92);
  group.add(lockPlate);

  const lockGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), diamondMat);
  lockGem.position.set(0, 1.18, 1.01);
  group.add(lockGem);

  // Glowing golden treasure light core inside the chest
  const glowCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff3a1, transparent: true, opacity: 0.0 })
  );
  glowCore.position.set(0, 1.35, 0);
  group.add(glowCore);

  // Hinged arched purple & gold lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 1.38, -0.82);
  group.add(lidPivot);

  const lidBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.88, 2.52, 20, 1, false, 0, Math.PI),
    purpleWoodMat
  );
  lidBody.rotation.z = Math.PI / 2;
  lidBody.rotation.y = Math.PI / 2;
  lidBody.position.set(0, 0, 0.82);
  lidBody.castShadow = true;
  lidPivot.add(lidBody);

  // Gold arch trim straps on lid
  for (const sx of [-1.22, 0, 1.22]) {
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.095, 10, 22, Math.PI),
      goldMat
    );
    strap.rotation.y = Math.PI / 2;
    strap.position.set(sx, 0, 0.82);
    lidPivot.add(strap);
  }

  // Sculpted golden crown emblem mounted on the front face of the lid
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 0.48, 1.62);
  crownGroup.rotation.x = -0.35;
  const crownBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.1), goldMat);
  crownGroup.add(crownBase);
  for (const [px, h] of [
    [-0.24, 0.3],
    [0, 0.42],
    [0.24, 0.3],
  ]) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, h, 4), goldMat);
    spike.position.set(px, 0.08 + h / 2, 0);
    crownGroup.add(spike);
  }
  lidPivot.add(crownGroup);

  // Radiant golden sunburst rays rotating behind the chest
  const sunburst = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 11.5),
    new THREE.MeshBasicMaterial({
      map: sunburstTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sunburst.position.set(0, 2.35, -1.6);
  group.add(sunburst);

  // 4 Floating faceted pink/magenta diamonds flanking the chest (exact reference!)
  const diamondGeo = new THREE.OctahedronGeometry(0.46, 0);
  const diamondPositions: Array<[number, number, number]> = [
    [-2.15, 2.75, 0.2],
    [-3.15, 1.85, 0.45],
    [2.15, 2.75, 0.2],
    [3.15, 1.85, 0.45],
  ];
  const diamonds: THREE.Mesh[] = diamondPositions.map(([dx, dy, dz]) => {
    const gem = new THREE.Mesh(diamondGeo, diamondMat);
    gem.scale.set(0.95, 1.15, 0.88);
    gem.position.set(dx, dy, dz);
    group.add(gem);
    return gem;
  });

  return { group, lidPivot, sunburst, diamonds, glowCore };
}

/**
 * Floating grassy sky island with rocky underside cone & composite cartoon tree
 * matching the exact background islands in the reference image.
 */
export function buildFloatingIsland(hasTree: boolean): THREE.Group {
  const group = new THREE.Group();

  const rockMat = new THREE.MeshStandardMaterial({ color: 0xa49ec2, roughness: 0.9, metalness: 0.0 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x4cd638, roughness: 0.78, metalness: 0.0 });
  const grassTopMat = new THREE.MeshStandardMaterial({ color: 0x62e848, roughness: 0.72, metalness: 0.0 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9c5a2c, roughness: 0.86, metalness: 0.0 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x35b82e, roughness: 0.7, metalness: 0.0 });

  // Inverted faceted rock cone
  const rock = new THREE.Mesh(new THREE.ConeGeometry(2.3, 3.0, 7), rockMat);
  rock.rotation.x = Math.PI;
  rock.position.y = -1.65;
  group.add(rock);

  // Secondary side rock jut
  const rock2 = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 6), rockMat);
  rock2.rotation.x = Math.PI;
  rock2.position.set(1.0, -1.2, 0.4);
  group.add(rock2);

  // Lush rounded grassy cap
  const grassCap = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.25, 0.58, 9), grassMat);
  grassCap.position.y = 0.05;
  group.add(grassCap);

  const grassCrown = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), grassTopMat);
  grassCrown.scale.set(1.12, 0.24, 1.05);
  grassCrown.position.y = 0.34;
  group.add(grassCrown);

  if (hasTree) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.35, 8), trunkMat);
    trunk.position.set(-0.2, 1.1, 0);
    group.add(trunk);

    const canopyPuffs: Array<[number, number, number, number]> = [
      [-0.2, 2.05, 0, 0.92],
      [-0.78, 1.82, 0.28, 0.62],
      [0.42, 1.85, -0.18, 0.66],
      [-0.1, 2.38, -0.25, 0.56],
    ];
    for (const [cx, cy, cz, r] of canopyPuffs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), leafMat);
      puff.position.set(cx, cy, cz);
      group.add(puff);
    }

    // Small decorative shrubs
    const bush1 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), leafMat);
    bush1.position.set(1.1, 0.65, 0.4);
    const bush2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), grassMat);
    bush2.position.set(-1.25, 0.62, -0.35);
    group.add(bush1, bush2);
  }

  return group;
}
