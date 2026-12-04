import * as THREE from 'three';
import type { BirdSkinDef } from '../game/shop';
import type { BirdState } from '../game/types';
import type { ProceduralTextureSet } from './textures';

export interface BirdRig {
  group: THREE.Group;
  contactShadow: THREE.Mesh;
  applySkin: (skin: BirdSkinDef) => void;
  update: (
    bird: BirdState,
    elapsed: number,
    groundY: number,
    dt?: number,
    shopPreview?: boolean
  ) => void;
  dispose: () => void;
}

function createWingShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.18, 0.24, 0.56, 0.34, 0.96, 0.24);
  s.bezierCurveTo(1.06, 0.16, 1.02, 0.04, 0.88, -0.02);
  // Scalloped primary feather tips
  s.lineTo(0.92, -0.1);
  s.lineTo(0.74, -0.13);
  s.lineTo(0.76, -0.22);
  s.lineTo(0.52, -0.22);
  s.bezierCurveTo(0.32, -0.24, 0.12, -0.14, 0, 0);
  return s;
}

function createFeatherBladeShape(length: number, width: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(length * 0.32, width, length * 0.78, width * 0.75, length, 0);
  s.bezierCurveTo(length * 0.78, -width * 0.75, length * 0.32, -width, 0, 0);
  return s;
}

export function createBirdRig(textures: ProceduralTextureSet): BirdRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // Calibrated PBR materials with strong roughness/metalness contrast across adjacent parts
  const dorsalPlumageMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.featherMap,
    bumpMap: textures.featherBump,
    bumpScale: 0.036,
    roughness: 0.72,
    metalness: 0.04,
    envMapIntensity: 0.35,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  materials.push(dorsalPlumageMat);

  const breastPlumageMat = new THREE.MeshStandardMaterial({
    color: 0xf6e6c2,
    bumpMap: textures.featherBump,
    bumpScale: 0.022,
    roughness: 0.84,
    metalness: 0.01,
    envMapIntensity: 0.28,
  });
  materials.push(breastPlumageMat);

  const wingTipMat = new THREE.MeshStandardMaterial({
    color: 0x17445e,
    bumpMap: textures.featherBump,
    bumpScale: 0.028,
    roughness: 0.36,
    metalness: 0.32,
    envMapIntensity: 0.75,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  materials.push(wingTipMat);

  const beakMat = new THREE.MeshPhysicalMaterial({
    color: 0xd95816,
    roughness: 0.2,
    metalness: 0.08,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.0,
  });
  materials.push(beakMat);

  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe4,
    roughness: 0.32,
    metalness: 0.0,
    envMapIntensity: 0.45,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  materials.push(scleraMat);

  const corneaMat = new THREE.MeshPhysicalMaterial({
    color: 0x070b12,
    roughness: 0.03,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.35,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  materials.push(corneaMat);

  const eyeGlowRingMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.92,
  });
  materials.push(eyeGlowRingMat);

  const footMat = new THREE.MeshStandardMaterial({
    color: 0x7a3f1d,
    roughness: 0.78,
    metalness: 0.04,
    envMapIntensity: 0.3,
  });
  materials.push(footMat);

  // 1. Primary silhouette: Sculpted aerodynamic teardrop torso (LatheGeometry oriented along +X)
  const torsoProfile = [
    new THREE.Vector2(0.001, -0.68),
    new THREE.Vector2(0.14, -0.58),
    new THREE.Vector2(0.32, -0.34),
    new THREE.Vector2(0.45, -0.04),
    new THREE.Vector2(0.44, 0.26),
    new THREE.Vector2(0.34, 0.48),
    new THREE.Vector2(0.16, 0.6),
    new THREE.Vector2(0.001, 0.64),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 24);
  torsoGeo.rotateZ(-Math.PI / 2);
  torsoGeo.scale(1.06, 0.94, 0.88);
  geometries.push(torsoGeo);
  const torsoMesh = new THREE.Mesh(torsoGeo, dorsalPlumageMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyPivot.add(torsoMesh);

  // 2. Cream breast plumage contour shell
  const breastGeo = new THREE.SphereGeometry(0.4, 20, 16);
  breastGeo.scale(1.18, 0.76, 0.78);
  geometries.push(breastGeo);
  const breastMesh = new THREE.Mesh(breastGeo, breastPlumageMat);
  breastMesh.position.set(0.08, -0.14, 0);
  breastMesh.castShadow = true;
  bodyPivot.add(breastMesh);

  // 3. Sculpted head + cheek contour
  const headGeo = new THREE.SphereGeometry(0.3, 20, 16);
  headGeo.scale(1.08, 0.98, 0.92);
  geometries.push(headGeo);
  const headMesh = new THREE.Mesh(headGeo, dorsalPlumageMat);
  headMesh.position.set(0.44, 0.25, 0);
  headMesh.castShadow = true;
  bodyPivot.add(headMesh);

  // 4. Crown & Crest Variants (normal / royal / cyber / dragon / halo)
  const crestShape = createFeatherBladeShape(0.32, 0.065);
  const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  crestGeo.center();
  geometries.push(crestGeo);

  // 4a. Normal feathered crest
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0.34, 0.51, 0);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(crestGeo, i === 1 ? wingTipMat : dorsalPlumageMat);
    blade.position.set(-i * 0.07, -i * 0.02, 0);
    blade.rotation.z = 2.55 + i * 0.24;
    blade.scale.setScalar(1 - i * 0.14);
    blade.castShadow = true;
    crestGroup.add(blade);
  }
  bodyPivot.add(crestGroup);

  // 4b. Royal Imperial Golden Crown (Golden Eagle)
  const royalCrownMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd54a,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.52,
    roughness: 0.14,
    metalness: 0.92,
    clearcoat: 0.8,
  });
  const royalGemMat = new THREE.MeshStandardMaterial({
    color: 0xff3b5c,
    emissive: new THREE.Color(0xff204e),
    emissiveIntensity: 1.35,
    roughness: 0.12,
    metalness: 0.2,
  });
  materials.push(royalCrownMat, royalGemMat);

  const crownBandGeo = new THREE.CylinderGeometry(0.165, 0.145, 0.09, 16, 1, true);
  const crownSpireGeo = new THREE.ConeGeometry(0.036, 0.14, 6);
  const crownGemGeo = new THREE.OctahedronGeometry(0.032, 0);
  geometries.push(crownBandGeo, crownSpireGeo, crownGemGeo);

  const royalCrownGroup = new THREE.Group();
  royalCrownGroup.position.set(0.44, 0.53, 0);
  royalCrownGroup.rotation.z = -0.14;
  const crownBand = new THREE.Mesh(crownBandGeo, royalCrownMat);
  royalCrownGroup.add(crownBand);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spire = new THREE.Mesh(crownSpireGeo, royalCrownMat);
    spire.position.set(Math.cos(a) * 0.15, 0.105, Math.sin(a) * 0.15);
    spire.scale.y = i === 0 ? 1.25 : 0.92;
    royalCrownGroup.add(spire);
    if (i === 0 || i === 2 || i === 3) {
      const gem = new THREE.Mesh(crownGemGeo, royalGemMat);
      gem.position.set(Math.cos(a) * 0.168, 0.01, Math.sin(a) * 0.168);
      royalCrownGroup.add(gem);
    }
  }
  royalCrownGroup.visible = false;
  bodyPivot.add(royalCrownGroup);

  // 4c. Cyber Holographic Fin & Visor (Cyber Falcon)
  const cyberFinMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 1.85,
    roughness: 0.12,
    metalness: 0.4,
    transparent: true,
    opacity: 0.92,
  });
  const cyberFrameMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.22,
    metalness: 0.88,
  });
  materials.push(cyberFinMat, cyberFrameMat);

  const cyberFinGeo = new THREE.BoxGeometry(0.38, 0.14, 0.024);
  const cyberVisorGeo = new THREE.TorusGeometry(0.245, 0.032, 8, 20, Math.PI * 0.9);
  geometries.push(cyberFinGeo, cyberVisorGeo);

  const cyberCrownGroup = new THREE.Group();
  cyberCrownGroup.position.set(0.42, 0.49, 0);
  const cyberFinMain = new THREE.Mesh(cyberFinGeo, cyberFinMat);
  cyberFinMain.position.set(-0.04, 0.07, 0);
  cyberFinMain.rotation.z = 0.24;
  const cyberFinBase = new THREE.Mesh(cyberFinGeo, cyberFrameMat);
  cyberFinBase.position.set(-0.02, 0.01, 0);
  cyberFinBase.scale.set(0.95, 0.45, 1.8);
  cyberFinBase.rotation.z = 0.2;
  const cyberVisor = new THREE.Mesh(cyberVisorGeo, cyberFinMat);
  cyberVisor.position.set(0.06, -0.17, 0);
  cyberVisor.rotation.x = Math.PI / 2;
  cyberVisor.rotation.z = -Math.PI * 0.45;
  cyberCrownGroup.add(cyberFinMain, cyberFinBase, cyberVisor);
  cyberCrownGroup.visible = false;
  bodyPivot.add(cyberCrownGroup);

  // 4d. Draconic Swept Horns & Plasma Spines (Void Dragon)
  const dragonHornMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e1033,
    emissive: new THREE.Color(0x9333ea),
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.72,
    clearcoat: 0.6,
  });
  const dragonCoreMat = new THREE.MeshStandardMaterial({
    color: 0xe879f9,
    emissive: new THREE.Color(0xc084fc),
    emissiveIntensity: 1.8,
    roughness: 0.15,
    metalness: 0.2,
  });
  materials.push(dragonHornMat, dragonCoreMat);

  const hornGeo = new THREE.ConeGeometry(0.055, 0.44, 10);
  const spineGeo = new THREE.OctahedronGeometry(0.06, 0);
  geometries.push(hornGeo, spineGeo);

  const dragonCrownGroup = new THREE.Group();
  dragonCrownGroup.position.set(0.36, 0.48, 0);
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(hornGeo, dragonHornMat);
    horn.position.set(-0.1, 0.12, side * 0.13);
    horn.rotation.z = 1.05;
    horn.rotation.x = side * 0.28;
    dragonCrownGroup.add(horn);

    const tipGlow = new THREE.Mesh(spineGeo, dragonCoreMat);
    tipGlow.position.set(-0.22, 0.22, side * 0.19);
    tipGlow.scale.set(0.7, 1.3, 0.7);
    dragonCrownGroup.add(tipGlow);
  }
  for (let s = 0; s < 3; s++) {
    const spine = new THREE.Mesh(spineGeo, dragonCoreMat);
    spine.position.set(-0.08 - s * 0.13, 0.05 - s * 0.05, 0);
    spine.scale.set(0.65, 1.4 - s * 0.2, 0.5);
    spine.rotation.z = 0.55;
    dragonCrownGroup.add(spine);
  }
  dragonCrownGroup.visible = false;
  bodyPivot.add(dragonCrownGroup);

  // 4e. Luminous Solar / Sakura Halo (Phoenix, Sakura Crane)
  const haloRingMat = new THREE.MeshStandardMaterial({
    color: 0xffe066,
    emissive: new THREE.Color(0xffb82e),
    emissiveIntensity: 1.15,
    roughness: 0.14,
    metalness: 0.35,
  });
  const haloGlowMat = new THREE.SpriteMaterial({
    map: textures.softGlow,
    color: 0xffd147,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(haloRingMat, haloGlowMat);

  const haloTorusGeo = new THREE.TorusGeometry(0.24, 0.028, 10, 28);
  haloTorusGeo.rotateX(Math.PI / 2);
  geometries.push(haloTorusGeo);

  const haloCrownGroup = new THREE.Group();
  haloCrownGroup.position.set(0.42, 0.68, 0);
  const haloMesh = new THREE.Mesh(haloTorusGeo, haloRingMat);
  const haloGlowSprite = new THREE.Sprite(haloGlowMat);
  haloGlowSprite.scale.set(0.76, 0.34, 1);
  haloCrownGroup.add(haloMesh, haloGlowSprite);
  haloCrownGroup.visible = false;
  bodyPivot.add(haloCrownGroup);

  // 5. Two-part articulated keratin beak (curved upper + lower mandible)
  const upperBeakGeo = new THREE.ConeGeometry(0.115, 0.42, 16);
  upperBeakGeo.rotateZ(-Math.PI / 2);
  upperBeakGeo.scale(1.0, 0.72, 0.85);
  geometries.push(upperBeakGeo);
  const upperBeak = new THREE.Mesh(upperBeakGeo, beakMat);
  upperBeak.position.set(0.84, 0.22, 0);
  upperBeak.rotation.z = -0.06;
  upperBeak.castShadow = true;
  bodyPivot.add(upperBeak);

  const lowerBeakGeo = new THREE.ConeGeometry(0.088, 0.3, 14);
  lowerBeakGeo.rotateZ(-Math.PI / 2);
  lowerBeakGeo.scale(1.0, 0.55, 0.78);
  geometries.push(lowerBeakGeo);
  const lowerBeak = new THREE.Mesh(lowerBeakGeo, beakMat);
  lowerBeak.position.set(0.77, 0.145, 0);
  lowerBeak.rotation.z = 0.08;
  bodyPivot.add(lowerBeak);

  // 6. Multi-layered expressive eyes (sclera + cornea + glowing iris ring + brow ridge)
  const scleraGeo = new THREE.SphereGeometry(0.105, 16, 14);
  const corneaGeo = new THREE.SphereGeometry(0.072, 16, 14);
  const irisRingGeo = new THREE.TorusGeometry(0.068, 0.016, 8, 18);
  const browGeo = new THREE.TorusGeometry(0.102, 0.024, 8, 16, Math.PI);
  geometries.push(scleraGeo, corneaGeo, irisRingGeo, browGeo);

  const eyeGlowRings: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(0.56, 0.31, side * 0.21);

    const sclera = new THREE.Mesh(scleraGeo, scleraMat);
    sclera.scale.set(0.95, 1.0, 0.72);
    eyeGroup.add(sclera);

    const cornea = new THREE.Mesh(corneaGeo, corneaMat);
    cornea.position.set(0.036, 0.005, side * 0.042);
    eyeGroup.add(cornea);

    const irisRing = new THREE.Mesh(irisRingGeo, eyeGlowRingMat);
    irisRing.position.set(0.034, 0.005, side * 0.056);
    irisRing.rotation.y = side > 0 ? 0.35 : -0.35;
    irisRing.visible = false;
    eyeGroup.add(irisRing);
    eyeGlowRings.push(irisRing);

    const brow = new THREE.Mesh(browGeo, dorsalPlumageMat);
    brow.position.set(0.0, 0.02, side * 0.015);
    brow.rotation.y = side > 0 ? 0.28 : Math.PI - 0.28;
    brow.rotation.z = -0.18;
    eyeGroup.add(brow);

    bodyPivot.add(eyeGroup);
  }

  // 7. Articulated 2-segment Left & Right Wings with beveled primary feathers
  const wingShape = createWingShape();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  wingGeo.rotateX(Math.PI / 2);
  geometries.push(wingGeo);

  const primaryTipGeo = new THREE.ExtrudeGeometry(createFeatherBladeShape(0.62, 0.1), {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  primaryTipGeo.rotateX(Math.PI / 2);
  geometries.push(primaryTipGeo);

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(0.04, 0.14, 0.32);
  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.04, 0.14, -0.32);

  const buildWingAssembly = (side: 1 | -1): { pivot: THREE.Group; tipPivot: THREE.Group } => {
    const pivot = new THREE.Group();
    const covert = new THREE.Mesh(wingGeo, dorsalPlumageMat);
    covert.rotation.y = side > 0 ? -Math.PI / 2 - 0.15 : Math.PI / 2 + 0.15;
    covert.scale.set(1.0, 1.0, side);
    covert.castShadow = true;
    pivot.add(covert);

    const tipPivot = new THREE.Group();
    tipPivot.position.set(-0.04, 0.01, side * 0.44);
    for (let f = 0; f < 3; f++) {
      const feather = new THREE.Mesh(primaryTipGeo, wingTipMat);
      feather.position.set(-0.04 - f * 0.11, 0, side * (0.04 + f * 0.04));
      feather.rotation.y =
        side > 0 ? -Math.PI / 2 - 0.25 - f * 0.18 : Math.PI / 2 + 0.25 + f * 0.18;
      feather.castShadow = true;
      tipPivot.add(feather);
    }
    pivot.add(tipPivot);
    return { pivot, tipPivot };
  };

  const leftWing = buildWingAssembly(1);
  const rightWing = buildWingAssembly(-1);
  leftWingPivot.add(leftWing.pivot);
  rightWingPivot.add(rightWing.pivot);
  bodyPivot.add(leftWingPivot, rightWingPivot);

  // 8. Fanned multi-blade tail assembly (dynamic spread on climb/brake)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.56, 0.05, 0);
  const tailGeo = new THREE.ExtrudeGeometry(createFeatherBladeShape(0.58, 0.1), {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  tailGeo.rotateX(Math.PI / 2);
  geometries.push(tailGeo);

  const tailBlades: Array<{ mesh: THREE.Mesh; idx: number }> = [];
  for (let i = -2; i <= 2; i++) {
    const blade = new THREE.Mesh(tailGeo, Math.abs(i) === 2 ? wingTipMat : dorsalPlumageMat);
    blade.rotation.y = Math.PI + i * 0.16;
    blade.rotation.z = 0.08;
    blade.scale.set(1 - Math.abs(i) * 0.08, 1, 1);
    blade.castShadow = true;
    tailPivot.add(blade);
    tailBlades.push({ mesh: blade, idx: i });
  }
  bodyPivot.add(tailPivot);

  // 9. Tucked aerodynamic legs/feet beneath belly
  const legGeo = new THREE.CylinderGeometry(0.026, 0.022, 0.22, 8);
  geometries.push(legGeo);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(legGeo, footMat);
    leg.position.set(-0.18, -0.36, side * 0.11);
    leg.rotation.z = 0.82;
    bodyPivot.add(leg);
  }

  // 10. Dynamic radial contact shadow disc projected on river/ground surface
  const shadowGeo = new THREE.CircleGeometry(1.15, 24);
  shadowGeo.rotateX(-Math.PI / 2);
  geometries.push(shadowGeo);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  materials.push(shadowMat);
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.renderOrder = 2;

  // 11. Protective Shield Energy Aura (Bouclier Aérien)
  const shieldGeo = new THREE.IcosahedronGeometry(0.95, 2);
  geometries.push(shieldGeo);
  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 0.52,
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const shieldRingGeo = new THREE.TorusGeometry(0.98, 0.032, 8, 32);
  geometries.push(shieldRingGeo);
  const shieldRingMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  materials.push(shieldMat, shieldRingMat);

  const shieldGroup = new THREE.Group();
  const shieldSphere = new THREE.Mesh(shieldGeo, shieldMat);
  const shieldRing = new THREE.Mesh(shieldRingGeo, shieldRingMat);
  shieldGroup.add(shieldSphere, shieldRing);
  shieldGroup.visible = false;
  shieldGroup.renderOrder = 4;
  root.add(shieldGroup);

  // 12. Mode Fièvre Golden Incandescent Aura & Pulsing Energy Rings
  const feverGroup = new THREE.Group();
  const feverHaloMat = new THREE.SpriteMaterial({
    map: textures.softGlow,
    color: 0xffc83d,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const feverRingGeo = new THREE.TorusGeometry(1.12, 0.042, 10, 36);
  const feverRingMat = new THREE.MeshStandardMaterial({
    color: 0xffe484,
    emissive: new THREE.Color(0xffaa1c),
    emissiveIntensity: 1.25,
    roughness: 0.14,
    metalness: 0.3,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const feverRing2Mat = new THREE.MeshStandardMaterial({
    color: 0xffb347,
    emissive: new THREE.Color(0xff6b1a),
    emissiveIntensity: 1.15,
    roughness: 0.16,
    metalness: 0.3,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  geometries.push(feverRingGeo);
  materials.push(feverHaloMat, feverRingMat, feverRing2Mat);

  const feverHaloSprite = new THREE.Sprite(feverHaloMat);
  feverHaloSprite.scale.set(2.05, 2.05, 1);
  const feverRingA = new THREE.Mesh(feverRingGeo, feverRingMat);
  const feverRingB = new THREE.Mesh(feverRingGeo, feverRing2Mat);
  feverRingB.scale.setScalar(0.84);
  feverGroup.add(feverHaloSprite, feverRingA, feverRingB);
  feverGroup.visible = false;
  feverGroup.renderOrder = 5;
  root.add(feverGroup);

  // 13. Dash / Headstart Aerodynamic Mach Cone & Shock Rings
  const machGroup = new THREE.Group();
  const machConeGeo = new THREE.ConeGeometry(0.92, 2.15, 24, 1, true);
  machConeGeo.rotateZ(-Math.PI / 2);
  const machRingGeo = new THREE.TorusGeometry(0.76, 0.032, 8, 28);
  machRingGeo.rotateY(Math.PI / 2);
  geometries.push(machConeGeo, machRingGeo);

  const machConeMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.15,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const machRingMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(machConeMat, machRingMat);

  const machCone = new THREE.Mesh(machConeGeo, machConeMat);
  machCone.position.set(0.18, 0.05, 0);
  const machRing1 = new THREE.Mesh(machRingGeo, machRingMat);
  machRing1.position.set(-0.35, 0.05, 0);
  const machRing2 = new THREE.Mesh(machRingGeo, machRingMat);
  machRing2.position.set(-0.95, 0.05, 0);
  machRing2.scale.setScalar(1.22);
  machGroup.add(machCone, machRing1, machRing2);
  machGroup.visible = false;
  machGroup.renderOrder = 6;
  root.add(machGroup);

  let baseEmissiveHex = 0x000000;
  let baseEmissiveIntensity = 0;
  let currentScale = 1;
  let previewYaw = 0;
  let dashStretch = 0;
  let activeCrownStyle: NonNullable<BirdSkinDef['crownStyle']> = 'normal';
  let hasEyeGlow = false;

  const applySkin = (skin: BirdSkinDef) => {
    textures.repaintBirdSkin(skin);
    breastPlumageMat.color.setHex(skin.breastHex);
    wingTipMat.color.setHex(skin.wingTipHex);
    beakMat.color.setHex(skin.beakHex);
    baseEmissiveHex = skin.emissiveHex;
    baseEmissiveIntensity = skin.emissiveIntensity;
    dorsalPlumageMat.emissive.setHex(baseEmissiveHex);
    dorsalPlumageMat.emissiveIntensity = baseEmissiveIntensity;

    // Wing tips get a subtle accent glow on legendary/cyber/void skins
    if (skin.emissiveIntensity >= 0.3) {
      wingTipMat.emissive.setHex(skin.eyeGlowHex ?? skin.emissiveHex);
      wingTipMat.emissiveIntensity = skin.emissiveIntensity * 0.75;
    } else {
      wingTipMat.emissive.setHex(0x000000);
      wingTipMat.emissiveIntensity = 0;
    }

    // Luminous eyes for skins with eyeGlowHex
    if (skin.eyeGlowHex !== undefined) {
      hasEyeGlow = true;
      corneaMat.emissive.setHex(skin.eyeGlowHex);
      corneaMat.emissiveIntensity = 1.45;
      scleraMat.emissive.setHex(skin.eyeGlowHex);
      scleraMat.emissiveIntensity = 0.25;
      eyeGlowRingMat.color.setHex(skin.eyeGlowHex);
      for (let i = 0; i < eyeGlowRings.length; i++) {
        eyeGlowRings[i].visible = true;
      }
    } else {
      hasEyeGlow = false;
      corneaMat.emissive.setHex(0x000000);
      corneaMat.emissiveIntensity = 0;
      scleraMat.emissive.setHex(0x000000);
      scleraMat.emissiveIntensity = 0;
      for (let i = 0; i < eyeGlowRings.length; i++) {
        eyeGlowRings[i].visible = false;
      }
    }

    // Crown / crest style
    activeCrownStyle = skin.crownStyle ?? 'normal';
    crestGroup.visible = activeCrownStyle === 'normal' || activeCrownStyle === 'halo';
    royalCrownGroup.visible = activeCrownStyle === 'royal';
    cyberCrownGroup.visible = activeCrownStyle === 'cyber';
    dragonCrownGroup.visible = activeCrownStyle === 'dragon';
    haloCrownGroup.visible = activeCrownStyle === 'halo';

    if (activeCrownStyle === 'halo') {
      const haloColor = skin.eyeGlowHex ?? 0xffd147;
      haloRingMat.color.setHex(haloColor);
      haloRingMat.emissive.setHex(haloColor);
      haloGlowMat.color.setHex(haloColor);
    }
  };

  const update = (
    bird: BirdState,
    elapsed: number,
    groundY: number,
    dt = 0.016,
    shopPreview = false
  ) => {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.05) : 0.016;
    const dampFactor = 1 - Math.exp(-10 * safeDt);

    // Smooth dynamic scale transition (Mini-Plume power-up)
    const targetScale = Number.isFinite(bird.scale) && bird.scale > 0 ? bird.scale : 1;
    currentScale += (targetScale - currentScale) * dampFactor;
    root.scale.setScalar(currentScale);
    root.position.set(bird.x, bird.y, 0);

    // Dash / Headstart aerodynamic stretch
    const isRocket = bird.headstartTimer > 0;
    const isDashing = bird.dashTimer > 0 || isRocket;
    dashStretch += ((isDashing ? 1 : 0) - dashStretch) * (1 - Math.exp(-16 * safeDt));

    // Gentle showcase yaw rotation in Shop Preview mode
    const targetYaw = shopPreview ? Math.sin(elapsed * 0.95) * 0.48 : 0;
    previewYaw += (targetYaw - previewYaw) * (1 - Math.exp(-6 * safeDt));

    bodyPivot.rotation.set(bird.roll, previewYaw, bird.pitch);
    const sx = bird.squashX * (1 + dashStretch * 0.24);
    const sy = bird.squashY * (1 - dashStretch * 0.14);
    const sz = bird.squashX * (1 - dashStretch * 0.12);
    bodyPivot.scale.set(sx, sy, sz);

    // Rich figure-8 aerodynamic wingbeat + dive tuck + energetic flap boost
    const diveTuck = THREE.MathUtils.clamp((-bird.vy - 2.2) / 10, 0, 1);
    const flapSin = Math.sin(bird.wingPhase);
    const flapCos = Math.cos(bird.wingPhase);
    const baseAmp = (0.68 + bird.wingBoost * 0.48) * (1 - diveTuck * 0.42) * (1 - dashStretch * 0.55);
    const flapAngle = flapSin * baseAmp + 0.12 - diveTuck * 0.28;
    const sweepAngle = flapCos * 0.18 - diveTuck * 0.24 - dashStretch * 0.32;

    leftWingPivot.rotation.x = -flapAngle;
    leftWingPivot.rotation.z = sweepAngle;
    leftWingPivot.rotation.y = -diveTuck * 0.22 - dashStretch * 0.28;
    rightWingPivot.rotation.x = flapAngle;
    rightWingPivot.rotation.z = sweepAngle;
    rightWingPivot.rotation.y = diveTuck * 0.22 + dashStretch * 0.28;

    // Articulated outer primary tips flex with wing stroke & fold slightly in dive
    const tipFlex = flapCos * (0.22 + bird.wingBoost * 0.18) + diveTuck * 0.25;
    leftWing.tipPivot.rotation.x = tipFlex;
    rightWing.tipPivot.rotation.x = -tipFlex;

    // Dynamic tail fan: spreads wide during climb/braking, tightens in dive/dash
    const climbSpread = THREE.MathUtils.clamp((bird.vy + 1.0) / 8.5, 0, 1) * (1 - dashStretch * 0.8);
    const fanStep = 0.13 + climbSpread * 0.085;
    for (let i = 0; i < tailBlades.length; i++) {
      const tb = tailBlades[i];
      tb.mesh.rotation.y = Math.PI + tb.idx * fanStep;
    }
    tailPivot.rotation.z = -bird.pitch * 0.38 + Math.sin(elapsed * 4.2) * 0.04;
    crestGroup.rotation.z = -bird.vy * 0.016 - dashStretch * 0.18;

    // Crown micro-animations
    if (activeCrownStyle === 'halo') {
      haloCrownGroup.position.y = 0.68 + Math.sin(elapsed * 3.4) * 0.035;
      haloMesh.rotation.y = elapsed * 1.4;
      haloRingMat.emissiveIntensity = 1.05 + Math.sin(elapsed * 5.2) * 0.2;
    } else if (activeCrownStyle === 'cyber') {
      cyberFinMat.emissiveIntensity = 1.15 + Math.sin(elapsed * 8.0) * 0.22;
    } else if (activeCrownStyle === 'dragon') {
      dragonCoreMat.emissiveIntensity = 1.1 + Math.sin(elapsed * 6.5) * 0.24;
    }

    if (hasEyeGlow) {
      corneaMat.emissiveIntensity = 1.05 + Math.sin(elapsed * 4.8) * 0.18;
    }

    // Protective shield aura
    shieldGroup.visible = bird.shieldActive;
    if (bird.shieldActive) {
      shieldRing.rotation.y = elapsed * 2.4;
      shieldRing.rotation.x = Math.sin(elapsed * 1.6) * 0.45;
      shieldSphere.rotation.y = -elapsed * 0.8;
    }

    // Mode Fièvre incandescent golden aura
    feverGroup.visible = bird.feverActive;
    if (bird.feverActive) {
      const pulse = 1 + Math.sin(elapsed * 11) * 0.07;
      feverHaloSprite.scale.set(2.05 * pulse, 2.05 * pulse, 1);
      feverHaloMat.opacity = 0.28 + Math.sin(elapsed * 13) * 0.07;
      feverRingA.rotation.y = elapsed * 4.4;
      feverRingA.rotation.x = Math.sin(elapsed * 2.8) * 0.65;
      feverRingA.scale.setScalar(pulse);
      feverRingB.rotation.z = -elapsed * 3.6;
      feverRingB.rotation.y = Math.cos(elapsed * 2.4) * 0.7;
    }

    // Mach cone effect during Dash or Headstart
    machGroup.visible = isDashing;
    if (isDashing) {
      const coneColor = isRocket ? 0xff9a2e : 0x38bdf8;
      const ringColor = isRocket ? 0xffe082 : 0xe0f2fe;
      machConeMat.color.setHex(coneColor);
      machConeMat.emissive.setHex(coneColor);
      machRingMat.color.setHex(ringColor);
      const wave = (elapsed * 9) % 1;
      machCone.rotation.x = elapsed * 6;
      machConeMat.opacity = 0.18 + Math.sin(elapsed * 24) * 0.05;
      machRing1.position.x = -0.25 - wave * 0.75;
      machRing1.scale.setScalar(0.85 + wave * 0.55);
      const wave2 = (wave + 0.5) % 1;
      machRing2.position.x = -0.25 - wave2 * 0.75;
      machRing2.scale.setScalar(0.85 + wave2 * 0.55);
    }

    // Plumage emissive priority: hitFlash > invulnTimer > feverActive > shopPreview shimmer > base skin
    if (bird.hitFlash > 0.01) {
      dorsalPlumageMat.emissive.setRGB(0.95, 0.85, 0.7);
      dorsalPlumageMat.emissiveIntensity = bird.hitFlash * 0.85;
    } else if (bird.invulnTimer > 0 && !isDashing) {
      const pulse = 0.3 + Math.sin(elapsed * 26) * 0.25;
      dorsalPlumageMat.emissive.setHex(0x38bdf8);
      dorsalPlumageMat.emissiveIntensity = pulse;
    } else if (bird.feverActive) {
      dorsalPlumageMat.emissive.setHex(0xffb020);
      dorsalPlumageMat.emissiveIntensity = 0.45 + Math.sin(elapsed * 14) * 0.15;
    } else if (shopPreview) {
      const glowBoost = Math.max(baseEmissiveIntensity, 0.14) + Math.sin(elapsed * 3.2) * 0.06;
      dorsalPlumageMat.emissive.setHex(baseEmissiveHex || 0xffd27a);
      dorsalPlumageMat.emissiveIntensity = glowBoost;
    } else {
      dorsalPlumageMat.emissive.setHex(baseEmissiveHex);
      dorsalPlumageMat.emissiveIntensity = baseEmissiveIntensity;
    }

    const altitude = Math.max(0, bird.y - groundY);
    const shadowFactor = Math.max(0.18, 1 - altitude / 13.5);
    contactShadow.position.set(bird.x, groundY + 0.04, 0);
    contactShadow.scale.setScalar((0.65 + (1 - shadowFactor) * 1.15) * currentScale);
    shadowMat.opacity = 0.44 * shadowFactor;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return { group: root, contactShadow, applySkin, update, dispose };
}
