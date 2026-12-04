import * as THREE from 'three';
import { WORLD } from '../game/engine';
import type { PipeThemeDef } from '../game/shop';
import type { PipeData, PowerUpType } from '../game/types';
import type { ProceduralTextureSet } from './textures';

export interface PipeVisual {
  group: THREE.Group;
  sync: (pipe: PipeData, elapsed: number, dt: number) => void;
}

export interface PipePool {
  group: THREE.Group;
  syncAll: (pipes: PipeData[], elapsed: number) => void;
  applyTheme: (theme: PipeThemeDef) => void;
  setDuskGlow: (intensity: number) => void;
  dispose: () => void;
}

const POWERUP_PALETTE: Record<
  PowerUpType,
  { core: number; emissive: number; ring: number; glow: number }
> = {
  slowmo: { core: 0x7dd3fc, emissive: 0x0ea5e9, ring: 0xbae6fd, glow: 0x38bdf8 },
  magnet_burst: { core: 0xf472b6, emissive: 0xd946ef, ring: 0xfbcfe8, glow: 0xe879f9 },
  double_coins: { core: 0xfde047, emissive: 0xf59e0b, ring: 0xfef08a, glow: 0xfbbf24 },
  mini_bird: { core: 0x6ee7b7, emissive: 0x10b981, ring: 0xa7f3d0, glow: 0x34d399 },
  shield_orb: { core: 0x60a5fa, emissive: 0x2563eb, ring: 0xbfdbfe, glow: 0x3b82f6 },
};

export function createPipePool(count: number, textures: ProceduralTextureSet): PipePool {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // Shared high-craft PBR materials (distinct roughness/metalness contrast)
  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.pipeAlbedo,
    bumpMap: textures.pipeBump,
    bumpScale: 0.032,
    roughnessMap: textures.pipeRoughness,
    roughness: 0.36,
    metalness: 0.34,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });

  const flangeMat = new THREE.MeshStandardMaterial({
    color: 0x1e7d4b,
    bumpMap: textures.pipeBump,
    bumpScale: 0.025,
    roughness: 0.22,
    metalness: 0.58,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8a84e,
    bumpMap: textures.brassBump,
    bumpScale: 0.015,
    roughness: 0.2,
    metalness: 0.88,
    clearcoat: 0.35,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });

  // Dedicated Royal Golden Pipe materials (instantly recognizable!)
  const goldenShaftMat = new THREE.MeshPhysicalMaterial({
    color: 0xffc838,
    bumpMap: textures.pipeBump,
    bumpScale: 0.024,
    roughness: 0.18,
    metalness: 0.9,
    clearcoat: 0.65,
    clearcoatRoughness: 0.12,
    emissive: new THREE.Color(0x9e5800),
    emissiveIntensity: 0.32,
  });

  const goldenFlangeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe066,
    bumpMap: textures.brassBump,
    bumpScale: 0.018,
    roughness: 0.14,
    metalness: 0.94,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    emissive: new THREE.Color(0xc27700),
    emissiveIntensity: 0.46,
  });

  const interiorBoreMat = new THREE.MeshStandardMaterial({
    color: 0x06120c,
    roughness: 0.92,
    metalness: 0.05,
  });

  const basePlinthMat = new THREE.MeshStandardMaterial({
    color: 0x3b4844,
    bumpMap: textures.terrainBump,
    bumpScale: 0.05,
    roughness: 0.84,
    metalness: 0.14,
  });

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xffc456,
    emissive: new THREE.Color(0xff9a28),
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.1,
  });

  const movingBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x72f0ff,
    emissive: new THREE.Color(0x28d7ff),
    emissiveIntensity: 1.55,
    roughness: 0.15,
    metalness: 0.15,
  });

  const goldenBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xfff5b8,
    emissive: new THREE.Color(0xffcc33),
    emissiveIntensity: 2.1,
    roughness: 0.12,
    metalness: 0.18,
  });

  const passedBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x86efac,
    emissive: new THREE.Color(0x34d399),
    emissiveIntensity: 2.35,
    roughness: 0.12,
    metalness: 0.12,
  });

  const goldRingMat = new THREE.MeshPhysicalMaterial({
    color: 0xffce45,
    emissive: new THREE.Color(0xd98400),
    emissiveIntensity: 0.65,
    roughness: 0.14,
    metalness: 0.92,
    clearcoat: 0.8,
  });

  const goldRingGlowMat = new THREE.SpriteMaterial({
    map: textures.softGlow,
    color: 0xffd54f,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  materials.push(
    shaftMat,
    flangeMat,
    brassMat,
    goldenShaftMat,
    goldenFlangeMat,
    interiorBoreMat,
    basePlinthMat,
    beaconMat,
    movingBeaconMat,
    goldenBeaconMat,
    passedBeaconMat,
    goldRingMat,
    goldRingGlowMat
  );

  // Shared Power-Up Orb materials per PowerUpType
  const powerupMats = {} as Record<
    PowerUpType,
    {
      core: THREE.MeshPhysicalMaterial;
      ring: THREE.MeshStandardMaterial;
      glow: THREE.SpriteMaterial;
    }
  >;
  (Object.keys(POWERUP_PALETTE) as PowerUpType[]).forEach((type) => {
    const pal = POWERUP_PALETTE[type];
    const core = new THREE.MeshPhysicalMaterial({
      color: pal.core,
      emissive: new THREE.Color(pal.emissive),
      emissiveIntensity: 1.55,
      roughness: 0.12,
      metalness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const ring = new THREE.MeshStandardMaterial({
      color: pal.ring,
      emissive: new THREE.Color(pal.emissive),
      emissiveIntensity: 1.3,
      roughness: 0.2,
      metalness: 0.5,
    });
    const glow = new THREE.SpriteMaterial({
      map: textures.softGlow,
      color: pal.glow,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    powerupMats[type] = { core, ring, glow };
    materials.push(core, ring, glow);
  });

  // Shared procedural geometries
  const SHAFT_HEIGHT = 16;
  const shaftGeo = new THREE.CylinderGeometry(
    WORLD.PIPE_RADIUS,
    WORLD.PIPE_RADIUS,
    SHAFT_HEIGHT,
    28,
    1,
    false
  );

  // Sculpted beveled hydraulic flange collar via LatheGeometry
  const collarPoints = [
    new THREE.Vector2(WORLD.PIPE_RADIUS * 0.96, 0),
    new THREE.Vector2(WORLD.PIPE_COLLAR_RADIUS * 0.94, 0.04),
    new THREE.Vector2(WORLD.PIPE_COLLAR_RADIUS, 0.14),
    new THREE.Vector2(WORLD.PIPE_COLLAR_RADIUS, 0.56),
    new THREE.Vector2(WORLD.PIPE_COLLAR_RADIUS * 0.95, 0.68),
    new THREE.Vector2(WORLD.PIPE_RADIUS * 0.86, 0.72),
    new THREE.Vector2(WORLD.PIPE_RADIUS * 0.82, 0.48),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPoints, 28);

  const brassBandGeo = new THREE.TorusGeometry(WORLD.PIPE_COLLAR_RADIUS + 0.015, 0.045, 10, 28);
  brassBandGeo.rotateX(Math.PI / 2);

  const boltGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.12, 6);
  boltGeo.rotateZ(Math.PI / 2);

  const boreGeo = new THREE.CylinderGeometry(
    WORLD.PIPE_RADIUS * 0.82,
    WORLD.PIPE_RADIUS * 0.82,
    0.4,
    24
  );
  const beaconGeo = new THREE.SphereGeometry(0.085, 12, 10);
  const plinthGeo = new THREE.CylinderGeometry(
    WORLD.PIPE_RADIUS * 1.18,
    WORLD.PIPE_RADIUS * 1.38,
    0.9,
    24
  );

  const ringTorusGeo = new THREE.TorusGeometry(0.68, 0.075, 12, 28);
  const ringGemGeo = new THREE.OctahedronGeometry(0.22, 0);

  // Power-Up Orb geometries
  const orbCoreGeo = new THREE.IcosahedronGeometry(0.32, 0);
  const orbRingGeo = new THREE.TorusGeometry(0.5, 0.042, 8, 24);

  // Passage confirmation light ring geometry
  const passRingGeo = new THREE.TorusGeometry(1.05, 0.05, 10, 32);
  passRingGeo.rotateY(Math.PI / 2);

  geometries.push(
    shaftGeo,
    collarGeo,
    brassBandGeo,
    boltGeo,
    boreGeo,
    beaconGeo,
    plinthGeo,
    ringTorusGeo,
    ringGemGeo,
    orbCoreGeo,
    orbRingGeo,
    passRingGeo
  );

  const buildPipeHalf = (
    isTop: boolean
  ): { group: THREE.Group; shaft: THREE.Mesh; collar: THREE.Mesh; beacons: THREE.Mesh[] } => {
    const g = new THREE.Group();
    const dir = isTop ? 1 : -1;

    // 1. Main enameled shaft
    const shaft = new THREE.Mesh(shaftGeo, shaftMat);
    shaft.position.y = dir * (WORLD.PIPE_COLLAR_HEIGHT + SHAFT_HEIGHT * 0.5 - 0.05);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    g.add(shaft);

    // 2. Sculpted flared collar at opening lip
    const collar = new THREE.Mesh(collarGeo, flangeMat);
    if (isTop) {
      collar.rotation.x = Math.PI;
      collar.position.y = WORLD.PIPE_COLLAR_HEIGHT;
    } else {
      collar.position.y = -WORLD.PIPE_COLLAR_HEIGHT;
    }
    collar.castShadow = true;
    collar.receiveShadow = true;
    g.add(collar);

    // 3. Machined brass accent trim ring
    const brassBand = new THREE.Mesh(brassBandGeo, brassMat);
    brassBand.position.y = dir * 0.34;
    g.add(brassBand);

    // 4. Recessed dark hollow bore
    const bore = new THREE.Mesh(boreGeo, interiorBoreMat);
    bore.position.y = dir * 0.22;
    g.add(bore);

    // 5. Ring of 8 hex bolts around collar
    for (let b = 0; b < 8; b++) {
      const angle = (b / 8) * Math.PI * 2;
      const bolt = new THREE.Mesh(boltGeo, brassMat);
      bolt.position.set(
        Math.cos(angle) * (WORLD.PIPE_COLLAR_RADIUS + 0.01),
        dir * 0.52,
        Math.sin(angle) * (WORLD.PIPE_COLLAR_RADIUS + 0.01)
      );
      bolt.rotation.y = -angle;
      g.add(bolt);
    }

    // 6. Twin aviation warning beacon diodes on front & back lip
    const beacons: THREE.Mesh[] = [];
    for (const zSign of [-1, 1]) {
      const diode = new THREE.Mesh(beaconGeo, beaconMat);
      diode.position.set(0, dir * 0.16, zSign * (WORLD.PIPE_COLLAR_RADIUS + 0.02));
      g.add(diode);
      beacons.push(diode);
    }

    return { group: g, shaft, collar, beacons };
  };

  const visuals: PipeVisual[] = [];

  for (let i = 0; i < count; i++) {
    const pairGroup = new THREE.Group();
    const bottom = buildPipeHalf(false);
    const top = buildPipeHalf(true);
    pairGroup.add(bottom.group, top.group);

    // River-level stone/iron foundation plinth for grounding
    const plinth = new THREE.Mesh(plinthGeo, basePlinthMat);
    plinth.position.y = WORLD.GROUND_Y + 0.12;
    plinth.receiveShadow = true;
    pairGroup.add(plinth);

    // Sublimated Golden Wind-Ring collectible with softGlow halo
    const ringGroup = new THREE.Group();
    const ringTorus = new THREE.Mesh(ringTorusGeo, goldRingMat);
    const ringGem = new THREE.Mesh(ringGemGeo, goldRingMat);
    const ringGlow = new THREE.Sprite(goldRingGlowMat);
    ringGlow.scale.set(2.25, 2.25, 1);
    ringGroup.add(ringGlow, ringTorus, ringGem);
    pairGroup.add(ringGroup);

    // 3D Power-Up Orb suspended in gap or between pipes
    const orbGroup = new THREE.Group();
    const orbCore = new THREE.Mesh(orbCoreGeo, powerupMats.slowmo.core);
    const orbRing = new THREE.Mesh(orbRingGeo, powerupMats.slowmo.ring);
    const orbRing2 = new THREE.Mesh(orbRingGeo, powerupMats.slowmo.ring);
    orbRing2.scale.setScalar(0.78);
    const orbGlow = new THREE.Sprite(powerupMats.slowmo.glow);
    orbGlow.scale.set(1.95, 1.95, 1);
    orbGroup.add(orbGlow, orbCore, orbRing, orbRing2);
    orbGroup.visible = false;
    pairGroup.add(orbGroup);

    // Subtle passage confirmation light ring
    const passRingMat = new THREE.MeshBasicMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(passRingMat);
    const passRing = new THREE.Mesh(passRingGeo, passRingMat);
    passRing.visible = false;
    pairGroup.add(passRing);

    root.add(pairGroup);

    const allBeacons = [...bottom.beacons, ...top.beacons];
    let trackedPipeId = -1;
    let wasPassed = false;
    let passFlash = 0;

    visuals.push({
      group: pairGroup,
      sync: (pipe: PipeData, elapsed: number, dt: number) => {
        // Track pipe recycling & passage flash trigger
        if (pipe.id !== trackedPipeId) {
          trackedPipeId = pipe.id;
          wasPassed = pipe.passed;
          passFlash = 0;
        } else if (pipe.passed && !wasPassed) {
          wasPassed = true;
          passFlash = 1.0;
          passRingMat.color.setHex(pipe.golden ? 0xffe066 : 0x6ee7b7);
        } else if (!pipe.passed) {
          wasPassed = false;
          passFlash = 0;
        }

        if (passFlash > 0) {
          passFlash = Math.max(0, passFlash - dt * 2.4);
        }

        pairGroup.position.x = pipe.x;
        const halfGap = pipe.gapHeight * 0.5;
        top.group.position.y = pipe.gapY + halfGap;
        bottom.group.position.y = pipe.gapY - halfGap;

        // Swap royal gold materials on golden pipes
        const targetShaftMat = pipe.golden ? goldenShaftMat : shaftMat;
        const targetFlangeMat = pipe.golden ? goldenFlangeMat : flangeMat;
        if (top.shaft.material !== targetShaftMat) top.shaft.material = targetShaftMat;
        if (bottom.shaft.material !== targetShaftMat) bottom.shaft.material = targetShaftMat;
        if (top.collar.material !== targetFlangeMat) top.collar.material = targetFlangeMat;
        if (bottom.collar.material !== targetFlangeMat) bottom.collar.material = targetFlangeMat;

        // Beacon diode color: passage flash > golden > moving > standard
        const targetBeaconMat =
          passFlash > 0.15
            ? passedBeaconMat
            : pipe.golden
              ? goldenBeaconMat
              : pipe.moving
                ? movingBeaconMat
                : beaconMat;
        for (let b = 0; b < allBeacons.length; b++) {
          if (allBeacons[b].material !== targetBeaconMat) {
            allBeacons[b].material = targetBeaconMat;
          }
        }

        // Passage light ring animation
        if (passFlash > 0.01) {
          passRing.visible = true;
          passRing.position.set(0, pipe.gapY, 0);
          const expand = 1 + (1 - passFlash) * 1.15;
          passRing.scale.set(1, expand, expand);
          passRingMat.opacity = passFlash * 0.72;
        } else if (passRing.visible) {
          passRing.visible = false;
        }

        // Golden Wind-Ring collectible
        const showRing = pipe.ring.active && !pipe.ring.collected;
        ringGroup.visible = showRing;
        if (showRing) {
          ringGroup.position.x = pipe.ring.offsetX;
          ringGroup.position.y =
            pipe.gapY + pipe.ring.offsetY + Math.sin(elapsed * 3.5 + pipe.id) * 0.12;
          ringTorus.rotation.y = pipe.ring.spin;
          ringGem.rotation.y = -pipe.ring.spin * 1.4;
          ringGem.rotation.x = elapsed * 1.8;
          const glowPulse = 2.15 + Math.sin(elapsed * 5.2 + pipe.id) * 0.28;
          ringGlow.scale.set(glowPulse, glowPulse, 1);
        }

        // 3D Power-Up Orb
        const pu = pipe.powerup;
        const showOrb = Boolean(pu && pu.active && !pu.collected);
        orbGroup.visible = showOrb;
        if (showOrb) {
          const matSet = powerupMats[pu.type] ?? powerupMats.slowmo;
          if (orbCore.material !== matSet.core) orbCore.material = matSet.core;
          if (orbRing.material !== matSet.ring) orbRing.material = matSet.ring;
          if (orbRing2.material !== matSet.ring) orbRing2.material = matSet.ring;
          if (orbGlow.material !== matSet.glow) orbGlow.material = matSet.glow;

          orbGroup.position.x = pu.offsetX;
          orbGroup.position.y = pipe.gapY + pu.offsetY + Math.sin(elapsed * 4.4 + pipe.id * 1.3) * 0.16;
          orbCore.rotation.y = pu.spin + elapsed * 1.8;
          orbCore.rotation.x = elapsed * 1.35;
          orbRing.rotation.x = elapsed * 2.6 + pipe.id;
          orbRing.rotation.y = elapsed * 1.9;
          orbRing2.rotation.y = -elapsed * 3.1;
          orbRing2.rotation.z = elapsed * 2.2;
          const orbPulse = 1.85 + Math.sin(elapsed * 6.5 + pipe.id) * 0.25;
          orbGlow.scale.set(orbPulse, orbPulse, 1);
        }
      },
    });
  }

  let lastElapsed = 0;

  return {
    group: root,
    syncAll: (pipes: PipeData[], elapsed: number) => {
      const dt = Math.min(Math.max(elapsed - lastElapsed, 0), 0.05);
      lastElapsed = elapsed;
      const len = Math.min(visuals.length, pipes.length);
      for (let i = 0; i < len; i++) {
        visuals[i].sync(pipes[i], elapsed, dt);
      }
    },
    applyTheme: (theme: PipeThemeDef) => {
      textures.repaintPipeTheme(theme);
      shaftMat.metalness = theme.metalness;
      shaftMat.roughness = theme.roughness;
      flangeMat.color.setHex(theme.flangeHex);
      flangeMat.metalness = Math.min(0.92, theme.metalness + 0.18);
      brassMat.color.setHex(theme.brassHex);

      if (theme.emissiveHex !== undefined) {
        const isCyber = theme.pattern === 'cyber';
        const isCrystal = theme.pattern === 'crystal';
        shaftMat.emissive.setHex(theme.emissiveHex);
        shaftMat.emissiveIntensity = isCyber ? 0.34 : isCrystal ? 0.24 : 0.12;
        flangeMat.emissive.setHex(theme.emissiveHex);
        flangeMat.emissiveIntensity = isCyber ? 0.55 : isCrystal ? 0.34 : 0.16;
        if (isCyber) {
          brassMat.emissive.setHex(theme.emissiveHex);
          brassMat.emissiveIntensity = 1.15;
        } else {
          brassMat.emissive.setHex(0x000000);
          brassMat.emissiveIntensity = 0;
        }
      } else {
        shaftMat.emissive.setHex(0x000000);
        shaftMat.emissiveIntensity = 0;
        flangeMat.emissive.setHex(0x000000);
        flangeMat.emissiveIntensity = 0;
        brassMat.emissive.setHex(0x000000);
        brassMat.emissiveIntensity = 0;
      }
    },
    setDuskGlow: (intensity: number) => {
      beaconMat.emissiveIntensity = intensity;
      movingBeaconMat.emissiveIntensity = intensity * 1.5;
      goldenBeaconMat.emissiveIntensity = Math.max(1.8, intensity * 1.6);
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
