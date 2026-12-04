import * as THREE from 'three';
import type { TrailFxDef } from '../game/shop';
import type { AtmospherePreset } from '../game/types';

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  spin: number;
  size: number;
  aspectX: number;
  aspectY: number;
  aspectZ: number;
  life: number;
  maxLife: number;
  gravity: number;
}

export interface ParticleSystem {
  applyTrailFx: (fx: TrailFxDef) => void;
  setWeatherMood: (preset: AtmospherePreset) => void;
  spawnFlapFeathers: (x: number, y: number) => void;
  spawnTrailStep: (x: number, y: number, fever: boolean, dashing: boolean) => void;
  spawnDashBurst: (x: number, y: number) => void;
  spawnNearMissSparks: (x: number, y: number) => void;
  spawnFeverExplosion: (x: number, y: number) => void;
  spawnPowerUpBurst: (x: number, y: number, hexColor: number) => void;
  spawnReviveBurst: (x: number, y: number) => void;
  spawnWaterSplash: (x: number, y: number) => void;
  spawnScoreSparkles: (x: number, y: number, golden: boolean) => void;
  spawnShieldShatter: (x: number, y: number) => void;
  spawnCrashBurst: (x: number, y: number) => void;
  update: (dt: number, scrollDelta: number, speedIntensity?: number, feverActive?: boolean) => void;
  dispose: () => void;
}

const POOL_SIZE = 320;
const AMBIENT_COUNT = 72;
const SPEEDLINE_COUNT = 32;

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function createParticleSystem(scene: THREE.Scene): ParticleSystem {
  const slots: ParticleSlot[] = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    slots.push({
      active: false,
      x: 0,
      y: -999,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
      spin: 0,
      size: 0.1,
      aspectX: 1.6,
      aspectY: 0.38,
      aspectZ: 0.75,
      life: 0,
      maxLife: 1,
      gravity: 0,
    });
  }

  let cursor = 0;
  let colorDirty = false;

  // Dynamic gameplay particle pool (320 instances: feathers, sparks, petals, bolts, bursts)
  const pGeo = new THREE.OctahedronGeometry(0.14, 0);
  const pMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.38,
    metalness: 0.25,
    emissive: new THREE.Color(0x3a2608),
    emissiveIntensity: 0.35,
  });
  const inst = new THREE.InstancedMesh(pGeo, pMat, POOL_SIZE);
  inst.frustumCulled = false;
  scene.add(inst);

  // Ambient weather particles (pollen / aurora snow / storm rain / volcano embers)
  const moteGeo = new THREE.OctahedronGeometry(0.055, 0);
  const moteMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a3,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, AMBIENT_COUNT);
  motes.frustumCulled = false;
  scene.add(motes);

  const motePositions: Array<{ x: number; y: number; z: number; phase: number; speed: number }> = [];
  for (let i = 0; i < AMBIENT_COUNT; i++) {
    motePositions.push({
      x: -16 + ((i * 19.7) % 48),
      y: 0.8 + ((i * 7.3) % 12.2),
      z: -8 + ((i * 4.9) % 16),
      phase: i * 1.7,
      speed: 0.75 + ((i * 13) % 10) * 0.06,
    });
  }

  // 3D Speed-lines for high speed / Dash / Fever
  const speedLineGeo = new THREE.BoxGeometry(2.6, 0.028, 0.028);
  const speedLineMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const speedLines = new THREE.InstancedMesh(speedLineGeo, speedLineMat, SPEEDLINE_COUNT);
  speedLines.frustumCulled = false;
  scene.add(speedLines);

  const speedLineSlots: Array<{ x: number; y: number; z: number; len: number; spd: number }> = [];
  for (let i = 0; i < SPEEDLINE_COUNT; i++) {
    const ringAngle = (i / SPEEDLINE_COUNT) * Math.PI * 2;
    const radialDist = 3.2 + ((i * 17) % 10) * 0.48;
    speedLineSlots.push({
      x: -14 + ((i * 11.3) % 42),
      y: 6.2 + Math.sin(ringAngle) * radialDist * 0.85,
      z: Math.cos(ringAngle) * radialDist,
      len: 0.7 + ((i * 7) % 6) * 0.25,
      spd: 24 + ((i * 13) % 14),
    });
  }

  // Hide all dynamic & speedline slots initially
  _dummy.scale.setScalar(0);
  _dummy.updateMatrix();
  for (let i = 0; i < POOL_SIZE; i++) {
    inst.setMatrixAt(i, _dummy.matrix);
    inst.setColorAt(i, _color.setHex(0xf6c453));
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

  for (let i = 0; i < SPEEDLINE_COUNT; i++) {
    speedLines.setMatrixAt(i, _dummy.matrix);
  }
  speedLines.instanceMatrix.needsUpdate = true;

  const emitOne = (
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number,
    maxLife: number,
    gravity: number,
    hexColor: number,
    aspectX = 1.6,
    aspectY = 0.38,
    aspectZ = 0.75
  ) => {
    const idx = cursor;
    cursor = (cursor + 1) % POOL_SIZE;
    const s = slots[idx];
    s.active = true;
    s.x = x;
    s.y = y;
    s.z = z;
    s.vx = vx;
    s.vy = vy;
    s.vz = vz;
    s.rotX = Math.random() * Math.PI * 2;
    s.rotY = Math.random() * Math.PI * 2;
    s.rotZ = Math.random() * Math.PI * 2;
    s.spin = (Math.random() - 0.5) * 9;
    s.size = size;
    s.aspectX = aspectX;
    s.aspectY = aspectY;
    s.aspectZ = aspectZ;
    s.life = maxLife;
    s.maxLife = maxLife;
    s.gravity = gravity;

    inst.setColorAt(idx, _color.setHex(hexColor));
    colorDirty = true;
  };

  let activeTrailId = 'feathers';
  let activeTrailStyle: NonNullable<TrailFxDef['style']> = 'feather';
  let activeTrailColors: [number, number, number, number] = [0xf7c547, 0xfff3d4, 0xd8f1ff, 0xe89624];
  let rainbowHue = 0;
  let weatherMood: AtmospherePreset = 'golden';

  const getTrailAspect = (): [number, number, number] => {
    switch (activeTrailStyle) {
      case 'petal':
        return [1.35, 0.16, 1.15];
      case 'bolt':
        return [3.0, 0.24, 0.24];
      case 'spark':
        return [1.0, 1.0, 1.0];
      case 'prism':
        return [1.45, 0.75, 0.75];
      default:
        return [1.65, 0.36, 0.78];
    }
  };

  const pickTrailColor = (index: number): number => {
    if (activeTrailId === 'rainbow') {
      rainbowHue = (rainbowHue + 0.045) % 1;
      _color.setHSL(rainbowHue, 0.92, 0.6);
      return _color.getHex();
    }
    return activeTrailColors[index % activeTrailColors.length];
  };

  const applyTrailFx = (fx: TrailFxDef) => {
    activeTrailId = fx.id;
    activeTrailStyle = fx.style ?? 'feather';
    activeTrailColors = fx.colors;
    pMat.emissive.setHex(fx.emissiveHex);
    pMat.emissiveIntensity = Math.max(0.28, fx.emissiveIntensity);
  };

  const setWeatherMood = (preset: AtmospherePreset) => {
    weatherMood = preset;
    switch (preset) {
      case 'golden':
        moteMat.color.setHex(0xffe8a3);
        moteMat.opacity = 0.56;
        break;
      case 'daylight':
        moteMat.color.setHex(0xf0f9ff);
        moteMat.opacity = 0.44;
        break;
      case 'dusk':
        moteMat.color.setHex(0xe9d5ff);
        moteMat.opacity = 0.55;
        break;
      case 'aurora':
        moteMat.color.setHex(0xa7f3d0);
        moteMat.opacity = 0.72;
        break;
      case 'storm':
        moteMat.color.setHex(0x93c5fd);
        moteMat.opacity = 0.62;
        break;
      case 'volcano':
        moteMat.color.setHex(0xff8c2b);
        moteMat.opacity = 0.85;
        break;
    }
  };

  const spawnFlapFeathers = (x: number, y: number) => {
    const [ax, ay, az] = getTrailAspect();
    const isPetal = activeTrailStyle === 'petal';
    const isBolt = activeTrailStyle === 'bolt';
    const count = isBolt ? 9 : 8;
    for (let i = 0; i < count; i++) {
      emitOne(
        x - 0.25 + (Math.random() - 0.5) * 0.35,
        y - 0.08 + (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 0.55,
        -2.6 - Math.random() * (isBolt ? 4.2 : 2.4),
        isPetal ? -0.4 - Math.random() * 0.9 : -1.2 - Math.random() * 1.8,
        (Math.random() - 0.5) * 1.6,
        (isBolt ? 0.52 : 0.62) + Math.random() * 0.42,
        isPetal ? 0.85 + Math.random() * 0.45 : 0.48 + Math.random() * 0.34,
        isPetal ? -0.65 : isBolt ? 0 : -1.8,
        pickTrailColor(i),
        ax,
        ay,
        az
      );
    }
  };

  const spawnTrailStep = (x: number, y: number, fever: boolean, dashing: boolean) => {
    const [ax, ay, az] = getTrailAspect();
    const count = dashing ? 4 : fever ? 3 : 1;
    for (let i = 0; i < count; i++) {
      let hex = pickTrailColor(i);
      if (fever && i % 2 === 0) {
        hex = i === 0 ? 0xffe066 : 0xff9a22;
      } else if (dashing && i === 0) {
        hex = 0x7dd3fc;
      }

      const spreadY = dashing ? 0.42 : fever ? 0.34 : 0.2;
      const vx = dashing ? -9.5 - Math.random() * 4.5 : -3.4 - Math.random() * 1.8;
      const vy = (Math.random() - 0.5) * (dashing ? 1.8 : 1.1) + (fever ? 0.55 : 0);
      const vz = (Math.random() - 0.5) * (dashing ? 1.6 : 0.9);
      const size = dashing
        ? 0.55 + Math.random() * 0.35
        : fever
          ? 0.58 + Math.random() * 0.34
          : 0.38 + Math.random() * 0.22;
      const life = dashing ? 0.34 + Math.random() * 0.16 : fever ? 0.52 + Math.random() * 0.24 : 0.42;

      emitOne(
        x - 0.42 - Math.random() * 0.25,
        y + (Math.random() - 0.5) * spreadY,
        (Math.random() - 0.5) * 0.36,
        vx,
        vy,
        vz,
        size,
        life,
        activeTrailStyle === 'petal' ? -0.55 : fever ? 0.8 : -0.4,
        hex,
        dashing ? 3.2 : ax,
        dashing ? 0.26 : ay,
        dashing ? 0.26 : az
      );
    }
  };

  const spawnDashBurst = (x: number, y: number) => {
    const palette = [0x38bdf8, 0x7dd3fc, 0xe0f2fe, 0xffffff];
    // Radial sonic ring behind bird
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      emitOne(
        x - 0.35,
        y + Math.sin(a) * 0.35,
        Math.cos(a) * 0.35,
        -8.5 - Math.random() * 3.5,
        Math.sin(a) * 3.4,
        Math.cos(a) * 3.4,
        0.72 + Math.random() * 0.32,
        0.42 + Math.random() * 0.18,
        0,
        palette[i % palette.length],
        2.9,
        0.28,
        0.28
      );
    }
    // Trailing shockwave sparks
    for (let i = 0; i < 10; i++) {
      emitOne(
        x - 0.2,
        y + (Math.random() - 0.5) * 0.6,
        (Math.random() - 0.5) * 0.6,
        -11.5 - Math.random() * 5.0,
        (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.5) * 2.2,
        0.65,
        0.35,
        0,
        0xe0f2fe,
        3.6,
        0.2,
        0.2
      );
    }
  };

  const spawnNearMissSparks = (x: number, y: number) => {
    const palette = [0xffffff, 0x67e8f9, 0x38bdf8, 0xe0f2fe];
    for (let i = 0; i < 20; i++) {
      const angle = (Math.random() - 0.5) * 1.4 + Math.PI;
      const spd = 4.2 + Math.random() * 5.4;
      emitOne(
        x + (Math.random() - 0.5) * 0.3,
        y + (Math.random() - 0.5) * 0.55,
        (Math.random() - 0.5) * 0.45,
        Math.cos(angle) * spd,
        Math.sin(angle) * spd + (Math.random() - 0.5) * 2.6,
        (Math.random() - 0.5) * 3.2,
        0.62 + Math.random() * 0.35,
        0.38 + Math.random() * 0.26,
        -2.2,
        palette[i % palette.length],
        2.5,
        0.26,
        0.26
      );
    }
  };

  const spawnFeverExplosion = (x: number, y: number) => {
    const palette = [0xffe478, 0xffb82e, 0xff7b1c, 0xffffff, 0xfde047];
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2 + Math.random() * 0.12;
      const spd = 4.0 + Math.random() * 6.5;
      emitOne(
        x,
        y,
        (Math.random() - 0.5) * 0.7,
        Math.cos(a) * spd,
        Math.sin(a) * spd,
        (Math.random() - 0.5) * 5.2,
        0.85 + Math.random() * 0.58,
        0.65 + Math.random() * 0.45,
        -1.5,
        palette[i % palette.length],
        1.5,
        0.85,
        0.85
      );
    }
  };

  const spawnPowerUpBurst = (x: number, y: number, hexColor: number) => {
    const palette = [hexColor, 0xffffff, hexColor, 0xe0f2fe];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const spd = 3.2 + Math.random() * 4.2;
      emitOne(
        x,
        y,
        (Math.random() - 0.5) * 0.5,
        Math.cos(a) * spd,
        Math.sin(a) * spd + 0.8,
        (Math.random() - 0.5) * 3.8,
        0.78 + Math.random() * 0.45,
        0.55 + Math.random() * 0.35,
        -1.2,
        palette[i % palette.length],
        1.15,
        1.15,
        1.15
      );
    }
  };

  const spawnReviveBurst = (x: number, y: number) => {
    const palette = [0xff4514, 0xff8c1a, 0xffe066, 0xffffff, 0xf97316];
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2;
      const spd = 3.4 + Math.random() * 6.2;
      emitOne(
        x + (Math.random() - 0.5) * 0.4,
        y + (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.7,
        Math.cos(a) * spd,
        Math.sin(a) * spd + 2.4,
        (Math.random() - 0.5) * 4.6,
        0.92 + Math.random() * 0.6,
        0.75 + Math.random() * 0.5,
        -1.0,
        palette[i % palette.length],
        1.8,
        0.55,
        0.75
      );
    }
  };

  const spawnWaterSplash = (x: number, y: number) => {
    const palette = [0xe0f2fe, 0x7dd3fc, 0x38bdf8, 0xffffff];
    for (let i = 0; i < 36; i++) {
      const spread = (Math.random() - 0.5) * 6.8;
      const up = 3.6 + Math.random() * 6.5;
      emitOne(
        x + (Math.random() - 0.5) * 0.9,
        y + 0.15,
        (Math.random() - 0.5) * 0.9,
        spread - 1.2,
        up,
        (Math.random() - 0.5) * 5.2,
        0.7 + Math.random() * 0.65,
        0.65 + Math.random() * 0.45,
        -12.5,
        palette[i % palette.length],
        0.9,
        1.15,
        0.9
      );
    }
  };

  const spawnShieldShatter = (x: number, y: number) => {
    const palette = [0x38bdf8, 0x7dd3fc, 0xe0f2fe, 0xfde047];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + Math.random() * 0.2;
      const spd = 3.2 + Math.random() * 4.8;
      emitOne(
        x,
        y,
        (Math.random() - 0.5) * 0.6,
        Math.cos(a) * spd,
        Math.sin(a) * spd,
        (Math.random() - 0.5) * 3.8,
        0.85 + Math.random() * 0.5,
        0.55 + Math.random() * 0.35,
        -2.4,
        palette[i % palette.length],
        1.2,
        0.9,
        0.4
      );
    }
  };

  const spawnScoreSparkles = (x: number, y: number, golden: boolean) => {
    const count = golden ? 22 : 12;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const spd = (golden ? 3.8 : 2.5) + Math.random() * 2.4;
      emitOne(
        x,
        y,
        (Math.random() - 0.5) * 0.6,
        Math.cos(angle) * spd,
        Math.sin(angle) * spd,
        (Math.random() - 0.5) * 2.6,
        golden ? 0.92 : 0.65,
        0.55 + Math.random() * 0.35,
        -3.2,
        golden ? (i % 2 === 0 ? 0xffdf6b : 0xffaa2b) : 0x7ef2c2,
        1.25,
        0.75,
        0.75
      );
    }
  };

  const spawnCrashBurst = (x: number, y: number) => {
    const palette = [...activeTrailColors, 0xfff3d4];
    for (let i = 0; i < 32; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 5.8;
      emitOne(
        x + (Math.random() - 0.5) * 0.4,
        y + (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.5,
        Math.cos(a) * spd,
        Math.sin(a) * spd + 1.8,
        (Math.random() - 0.5) * 4.5,
        0.75 + Math.random() * 0.65,
        0.75 + Math.random() * 0.55,
        -7.2,
        palette[i % palette.length]
      );
    }
  };

  let moteClock = 0;
  let smoothSpeedIntensity = 0;

  const update = (dt: number, scrollDelta: number, speedIntensity = 0, feverActive = false) => {
    moteClock += dt;

    for (let i = 0; i < POOL_SIZE; i++) {
      const s = slots[i];
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        _dummy.scale.setScalar(0);
        _dummy.updateMatrix();
        inst.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      s.vy += s.gravity * dt;
      s.x += s.vx * dt - scrollDelta * 0.35;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      s.rotX += s.spin * dt;
      s.rotZ += s.spin * 0.7 * dt;

      const t = s.life / s.maxLife;
      const scale = s.size * Math.min(1, t * 2.2);
      _dummy.position.set(s.x, s.y, s.z);
      _dummy.rotation.set(s.rotX, s.rotY, s.rotZ);
      _dummy.scale.set(scale * s.aspectX, scale * s.aspectY, scale * s.aspectZ);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (colorDirty && inst.instanceColor) {
      inst.instanceColor.needsUpdate = true;
      colorDirty = false;
    }

    // Weather-adaptive ambient particles
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const m = motePositions[i];
      if (weatherMood === 'storm') {
        // Diagonal falling rain
        m.x -= scrollDelta * 0.65 + dt * 7.8 * m.speed;
        m.y -= dt * 14.5 * m.speed;
        if (m.y < 0.2) {
          m.y += 13.5;
          m.x = -10 + ((i * 19.7 + moteClock * 11) % 46);
        }
        if (m.x < -18) m.x += 48;
        _dummy.position.set(m.x, m.y, m.z);
        _dummy.rotation.set(0, 0, 0.42);
        _dummy.scale.set(0.32, 6.2, 0.32);
      } else if (weatherMood === 'volcano') {
        // Rising incandescent embers
        m.x -= scrollDelta * 0.42 + dt * 0.9;
        m.y += dt * (1.8 + m.speed * 1.3);
        if (m.y > 13.8) {
          m.y = 0.5;
          m.x = -12 + ((i * 21.1 + moteClock * 5) % 44);
        }
        if (m.x < -18) m.x += 48;
        const swayX = Math.sin(moteClock * 2.6 + m.phase) * 0.35;
        const flicker = 0.75 + Math.sin(moteClock * 9.5 + m.phase) * 0.45;
        _dummy.position.set(m.x + swayX, m.y, m.z);
        _dummy.rotation.set(moteClock * 2 + m.phase, moteClock * 1.5, 0);
        _dummy.scale.setScalar(flicker * 1.15);
      } else if (weatherMood === 'aurora') {
        // Gently drifting crystal snow/aurora flakes
        m.x -= scrollDelta * 0.48 + dt * 0.75;
        m.y -= dt * (0.75 * m.speed);
        if (m.y < 0.6) m.y += 12.6;
        if (m.x < -18) m.x += 48;
        const driftY = Math.sin(moteClock * 1.8 + m.phase) * 0.22;
        const s = 0.8 + Math.sin(moteClock * 3.1 + m.phase) * 0.3;
        _dummy.position.set(m.x, m.y + driftY, m.z);
        _dummy.rotation.set(moteClock + m.phase, moteClock * 0.7, 0);
        _dummy.scale.setScalar(s);
      } else {
        // Golden / Daylight / Dusk floating pollen & fireflies
        m.x -= scrollDelta * 0.45 + dt * 0.42;
        if (m.x < -18) m.x += 48;
        const floatY = m.y + Math.sin(moteClock * 1.4 + m.phase) * 0.35;
        _dummy.position.set(m.x, floatY, m.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(0.85 + Math.sin(moteClock * 2.6 + m.phase) * 0.28);
      }
      _dummy.updateMatrix();
      motes.setMatrixAt(i, _dummy.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;

    // 3D Speed-lines for Dash / Fever / high velocity
    const targetSpeed = THREE.MathUtils.clamp(speedIntensity, 0, 1);
    smoothSpeedIntensity += (targetSpeed - smoothSpeedIntensity) * (1 - Math.exp(-10 * dt));

    if (smoothSpeedIntensity > 0.03) {
      speedLines.visible = true;
      speedLineMat.opacity = smoothSpeedIntensity * 0.58;
      speedLineMat.color.setHex(feverActive ? 0xffe066 : 0xbae6fd);
      for (let i = 0; i < SPEEDLINE_COUNT; i++) {
        const sl = speedLineSlots[i];
        sl.x -= dt * sl.spd * (0.65 + smoothSpeedIntensity * 1.25) + scrollDelta * 1.4;
        if (sl.x < -16) sl.x += 42;
        _dummy.position.set(sl.x, sl.y, sl.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(sl.len * (0.7 + smoothSpeedIntensity * 1.2), 1, 1);
        _dummy.updateMatrix();
        speedLines.setMatrixAt(i, _dummy.matrix);
      }
      speedLines.instanceMatrix.needsUpdate = true;
    } else if (speedLines.visible) {
      speedLines.visible = false;
    }
  };

  const dispose = () => {
    pGeo.dispose();
    pMat.dispose();
    inst.dispose();
    moteGeo.dispose();
    moteMat.dispose();
    motes.dispose();
    speedLineGeo.dispose();
    speedLineMat.dispose();
    speedLines.dispose();
  };

  return {
    applyTrailFx,
    setWeatherMood,
    spawnFlapFeathers,
    spawnTrailStep,
    spawnDashBurst,
    spawnNearMissSparks,
    spawnFeverExplosion,
    spawnPowerUpBurst,
    spawnReviveBurst,
    spawnWaterSplash,
    spawnScoreSparkles,
    spawnShieldShatter,
    spawnCrashBurst,
    update,
    dispose,
  };
}
