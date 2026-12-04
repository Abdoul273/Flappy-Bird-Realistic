import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import type { AtmospherePreset } from '../game/types';
import type { ProceduralTextureSet } from './textures';

export interface EnvironmentRig {
  applyAtmosphere: (preset: AtmospherePreset) => void;
  update: (dt: number, elapsed: number, scrollDelta: number) => void;
  setFeverMood: (intensity: number) => void;
  dispose: () => void;
}

interface PresetConfig {
  turbidity: number;
  rayleigh: number;
  mieCoefficient: number;
  mieDirectionalG: number;
  elevation: number;
  azimuth: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  fogColor: number;
  fogDensity: number;
  waterColor: number;
  waterEmissive: number;
  waterEmissiveIntensity: number;
  waterRoughness: number;
  glintColor: number;
  glintOpacity: number;
  foamColor: number;
  foamOpacity: number;
  bankColor: number;
  mountainTint: number;
  mountainEmissive: number;
  mountainEmissiveIntensity: number;
  farMountainTint: number;
  foliageTint: number;
  rockTint: number;
  cloudColor: number;
  cloudEmissive: number;
  cloudEmissiveIntensity: number;
  cloudOpacity: number;
  celestialColor: number;
  celestialHaloColor: number;
  celestialScale: number;
  celestialOpacity: number;
  celestialElevationOverride?: number;
  chaletWindowGlow: number;
  birdSilhouetteColor: number;
  exposure: number;
  beaconGlow: number;
  starOpacity: number;
  auroraOpacity: number;
  stormLightning: boolean;
  volcanoMode: boolean;
}

const PRESETS: Record<AtmospherePreset, PresetConfig> = {
  golden: {
    turbidity: 4.2,
    rayleigh: 1.75,
    mieCoefficient: 0.0022,
    mieDirectionalG: 0.72,
    elevation: 16.5,
    azimuth: 145,
    sunColor: 0xffc982,
    sunIntensity: 2.4,
    hemiSky: 0x6292c4,
    hemiGround: 0x26351f,
    hemiIntensity: 0.7,
    rimColor: 0xff9a44,
    rimIntensity: 0.76,
    fogColor: 0xc29876,
    fogDensity: 0.005,
    waterColor: 0x0d3d4f,
    waterEmissive: 0x08151d,
    waterEmissiveIntensity: 0.06,
    waterRoughness: 0.15,
    glintColor: 0xffdea6,
    glintOpacity: 0.32,
    foamColor: 0xf7e6cf,
    foamOpacity: 0.22,
    bankColor: 0xdbe5d2,
    mountainTint: 0xffffff,
    mountainEmissive: 0x000000,
    mountainEmissiveIntensity: 0,
    farMountainTint: 0xd8c8ba,
    foliageTint: 0xffffff,
    rockTint: 0xffffff,
    cloudColor: 0xf4dcc2,
    cloudEmissive: 0x3b2314,
    cloudEmissiveIntensity: 0.06,
    cloudOpacity: 0.84,
    celestialColor: 0xfff1cf,
    celestialHaloColor: 0xffb35c,
    celestialScale: 13,
    celestialOpacity: 0.42,
    chaletWindowGlow: 0.85,
    birdSilhouetteColor: 0x1e222a,
    exposure: 0.82,
    beaconGlow: 1.25,
    starOpacity: 0,
    auroraOpacity: 0,
    stormLightning: false,
    volcanoMode: false,
  },
  daylight: {
    turbidity: 2.1,
    rayleigh: 0.98,
    mieCoefficient: 0.0018,
    mieDirectionalG: 0.7,
    elevation: 33,
    azimuth: 138,
    sunColor: 0xfff2d8,
    sunIntensity: 2.6,
    hemiSky: 0x70b4ec,
    hemiGround: 0x2b4423,
    hemiIntensity: 0.76,
    rimColor: 0xaad8ff,
    rimIntensity: 0.58,
    fogColor: 0x99c4e2,
    fogDensity: 0.0046,
    waterColor: 0x0a4d66,
    waterEmissive: 0x000000,
    waterEmissiveIntensity: 0,
    waterRoughness: 0.13,
    glintColor: 0xfff9e6,
    glintOpacity: 0.34,
    foamColor: 0xf0f8ff,
    foamOpacity: 0.24,
    bankColor: 0xe2edd8,
    mountainTint: 0xffffff,
    mountainEmissive: 0x000000,
    mountainEmissiveIntensity: 0,
    farMountainTint: 0xc2d8ea,
    foliageTint: 0xffffff,
    rockTint: 0xffffff,
    cloudColor: 0xf6faff,
    cloudEmissive: 0x000000,
    cloudEmissiveIntensity: 0,
    cloudOpacity: 0.86,
    celestialColor: 0xffffff,
    celestialHaloColor: 0xdff2ff,
    celestialScale: 11,
    celestialOpacity: 0.35,
    chaletWindowGlow: 0.06,
    birdSilhouetteColor: 0x24313d,
    exposure: 0.82,
    beaconGlow: 0.6,
    starOpacity: 0,
    auroraOpacity: 0,
    stormLightning: false,
    volcanoMode: false,
  },
  dusk: {
    turbidity: 7.2,
    rayleigh: 2.85,
    mieCoefficient: 0.0036,
    mieDirectionalG: 0.76,
    elevation: 14.5,
    azimuth: 148,
    sunColor: 0xff8247,
    sunIntensity: 2.05,
    hemiSky: 0x474a7e,
    hemiGround: 0x1a1e2b,
    hemiIntensity: 0.66,
    rimColor: 0xff7038,
    rimIntensity: 1.02,
    fogColor: 0x5c475c,
    fogDensity: 0.0068,
    waterColor: 0x11243d,
    waterEmissive: 0x191224,
    waterEmissiveIntensity: 0.14,
    waterRoughness: 0.16,
    glintColor: 0xff9a66,
    glintOpacity: 0.34,
    foamColor: 0xd8aeb8,
    foamOpacity: 0.18,
    bankColor: 0x9ca49c,
    mountainTint: 0xc4b0c0,
    mountainEmissive: 0x140a16,
    mountainEmissiveIntensity: 0.1,
    farMountainTint: 0x8b7594,
    foliageTint: 0xb0b8ba,
    rockTint: 0xa6a0ae,
    cloudColor: 0xde9e8e,
    cloudEmissive: 0x54222b,
    cloudEmissiveIntensity: 0.18,
    cloudOpacity: 0.82,
    celestialColor: 0xffb37a,
    celestialHaloColor: 0xff6230,
    celestialScale: 14,
    celestialOpacity: 0.48,
    chaletWindowGlow: 2.55,
    birdSilhouetteColor: 0x12121c,
    exposure: 0.88,
    beaconGlow: 2.5,
    starOpacity: 0.28,
    auroraOpacity: 0,
    stormLightning: false,
    volcanoMode: false,
  },
  aurora: {
    turbidity: 1.8,
    rayleigh: 0.65,
    mieCoefficient: 0.0015,
    mieDirectionalG: 0.68,
    elevation: -2.6,
    azimuth: 148,
    sunColor: 0x9ee7ff,
    sunIntensity: 1.4,
    hemiSky: 0x24486b,
    hemiGround: 0x0b1724,
    hemiIntensity: 0.72,
    rimColor: 0x3ef5bd,
    rimIntensity: 1.18,
    fogColor: 0x0c192d,
    fogDensity: 0.0068,
    waterColor: 0x071d30,
    waterEmissive: 0x0b3a3a,
    waterEmissiveIntensity: 0.3,
    waterRoughness: 0.12,
    glintColor: 0x62ffd0,
    glintOpacity: 0.36,
    foamColor: 0xa4e6ee,
    foamOpacity: 0.2,
    bankColor: 0x7b98aa,
    mountainTint: 0x8bb6cc,
    mountainEmissive: 0x082430,
    mountainEmissiveIntensity: 0.2,
    farMountainTint: 0x4b708f,
    foliageTint: 0x7da3b0,
    rockTint: 0x809eb0,
    cloudColor: 0x26445e,
    cloudEmissive: 0x114542,
    cloudEmissiveIntensity: 0.24,
    cloudOpacity: 0.52,
    celestialColor: 0xeef8ff,
    celestialHaloColor: 0x7ce6ff,
    celestialScale: 15,
    celestialOpacity: 0.6,
    celestialElevationOverride: 22,
    chaletWindowGlow: 3.3,
    birdSilhouetteColor: 0x0b1726,
    exposure: 0.92,
    beaconGlow: 2.75,
    starOpacity: 0.96,
    auroraOpacity: 1.0,
    stormLightning: false,
    volcanoMode: false,
  },
  storm: {
    turbidity: 11.5,
    rayleigh: 0.55,
    mieCoefficient: 0.0045,
    mieDirectionalG: 0.74,
    elevation: 4.5,
    azimuth: 156,
    sunColor: 0x9ab8d4,
    sunIntensity: 1.25,
    hemiSky: 0x3a4d66,
    hemiGround: 0x141a22,
    hemiIntensity: 0.72,
    rimColor: 0x7cc8ff,
    rimIntensity: 0.96,
    fogColor: 0x1d2736,
    fogDensity: 0.0086,
    waterColor: 0x0b1c29,
    waterEmissive: 0x0a1c2e,
    waterEmissiveIntensity: 0.18,
    waterRoughness: 0.22,
    glintColor: 0xb2dcff,
    glintOpacity: 0.28,
    foamColor: 0xc2d5e6,
    foamOpacity: 0.32,
    bankColor: 0x748582,
    mountainTint: 0x768599,
    mountainEmissive: 0x08101c,
    mountainEmissiveIntensity: 0.12,
    farMountainTint: 0x455366,
    foliageTint: 0x7b8c94,
    rockTint: 0x72808f,
    cloudColor: 0x364254,
    cloudEmissive: 0x101c2e,
    cloudEmissiveIntensity: 0.16,
    cloudOpacity: 0.9,
    celestialColor: 0xbcd4ea,
    celestialHaloColor: 0x6c8cb0,
    celestialScale: 10,
    celestialOpacity: 0.22,
    celestialElevationOverride: 18,
    chaletWindowGlow: 2.35,
    birdSilhouetteColor: 0x0f1620,
    exposure: 0.88,
    beaconGlow: 2.6,
    starOpacity: 0,
    auroraOpacity: 0,
    stormLightning: true,
    volcanoMode: false,
  },
  volcano: {
    turbidity: 9.8,
    rayleigh: 3.1,
    mieCoefficient: 0.0042,
    mieDirectionalG: 0.77,
    elevation: 15.5,
    azimuth: 146,
    sunColor: 0xff6e30,
    sunIntensity: 2.1,
    hemiSky: 0x5c241b,
    hemiGround: 0x260c07,
    hemiIntensity: 0.7,
    rimColor: 0xff4514,
    rimIntensity: 1.25,
    fogColor: 0x3b1610,
    fogDensity: 0.0074,
    waterColor: 0x2b0804,
    waterEmissive: 0xff3b08,
    waterEmissiveIntensity: 0.74,
    waterRoughness: 0.26,
    glintColor: 0xff8a2b,
    glintOpacity: 0.38,
    foamColor: 0xff6a24,
    foamOpacity: 0.38,
    bankColor: 0x59413b,
    mountainTint: 0x82655d,
    mountainEmissive: 0x4a1204,
    mountainEmissiveIntensity: 0.3,
    farMountainTint: 0x6b3a2c,
    foliageTint: 0x6e4e44,
    rockTint: 0x5e4640,
    cloudColor: 0x4a2924,
    cloudEmissive: 0x7d210b,
    cloudEmissiveIntensity: 0.4,
    cloudOpacity: 0.86,
    celestialColor: 0xffa65c,
    celestialHaloColor: 0xff3c12,
    celestialScale: 14,
    celestialOpacity: 0.5,
    chaletWindowGlow: 2.4,
    birdSilhouetteColor: 0x1a0b08,
    exposure: 0.9,
    beaconGlow: 2.8,
    starOpacity: 0.14,
    auroraOpacity: 0,
    stormLightning: false,
    volcanoMode: true,
  },
};

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _feverRimTarget = new THREE.Color(0xffb833);
const _feverSunTarget = new THREE.Color(0xffe09c);
const _lightningFogTarget = new THREE.Color(0x7ca6d8);
const _lightningCloudTarget = new THREE.Color(0x88b8f0);
const _baseRimColor = new THREE.Color();
const _baseSunColor = new THREE.Color();
const _baseFogColor = new THREE.Color();
const _baseCloudEmissive = new THREE.Color();

function ridgedNoise(x: number, z: number): number {
  const n1 = 1 - Math.abs(Math.sin(x * 0.042 + z * 0.021) * Math.cos(x * 0.029 - z * 0.037));
  const n2 = 1 - Math.abs(Math.sin(x * 0.095 - z * 0.068 + 1.4));
  const n3 = Math.sin(x * 0.19 + z * 0.15) * 0.5 + 0.5;
  return n1 * n1 * 0.62 + n2 * n2 * 0.28 + n3 * 0.1;
}

function createAuroraMaterial(auroraTex: THREE.CanvasTexture, phaseOffset: number, speed: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    uniforms: {
      uMap: { value: auroraTex },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPhase: { value: phaseOffset },
      uSpeed: { value: speed },
      uColorA: { value: new THREE.Color(0x28ffae) },
      uColorB: { value: new THREE.Color(0x24d5ff) },
      uColorC: { value: new THREE.Color(0x9b5cff) },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uPhase;
      uniform float uSpeed;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float sway = sin(pos.x * 0.042 + uTime * uSpeed + uPhase) * 4.5
                   + cos(pos.x * 0.095 - uTime * (uSpeed * 0.7) + uPhase * 1.6) * 2.1;
        pos.z += sway * (0.35 + uv.y * 0.85);
        pos.y += sin(pos.x * 0.06 + uTime * (uSpeed * 0.5) + uPhase) * 1.4 * uv.y;
        vWave = sin(pos.x * 0.075 + uTime * (uSpeed * 1.15) + uPhase) * 0.5 + 0.5;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uPhase;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vec2 uv1 = vec2(fract(vUv.x + uTime * 0.012 + uPhase * 0.1), vUv.y);
        vec2 uv2 = vec2(fract(vUv.x * 1.35 - uTime * 0.008 + uPhase * 0.2), vUv.y);
        vec4 s1 = texture2D(uMap, uv1);
        vec4 s2 = texture2D(uMap, uv2);
        float mask = (s1.a * 0.72 + s2.a * 0.45);
        float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
        float edgeY = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.62, vUv.y);
        float shimmer = 0.72 + 0.28 * sin(vUv.x * 26.0 + uTime * 1.6 + uPhase);
        vec3 col = mix(uColorA, uColorB, smoothstep(0.18, 0.58, vUv.y + vWave * 0.16));
        col = mix(col, uColorC, smoothstep(0.55, 0.94, vUv.y));
        float alpha = mask * edgeX * edgeY * shimmer * uOpacity;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col * 1.35, alpha);
      }
    `,
  });
}

function createStarfield(
  starTex: THREE.CanvasTexture,
  count: number,
  pixelRatio: number
): { points: THREE.Points; geo: THREE.BufferGeometry; mat: THREE.ShaderMaterial } {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    // Arc de voûte céleste bien visible au-dessus des montagnes
    const u = ((i * 73.17) % 1000) / 1000;
    const v = ((i * 197.31 + 31) % 1000) / 1000;
    const azimuth = THREE.MathUtils.lerp(-Math.PI * 0.86, Math.PI * 0.86, u);
    const elev = THREE.MathUtils.lerp(0.14, 1.05, Math.pow(v, 0.82));
    const radius = 250 + (i % 7) * 8;

    positions[i * 3] = Math.sin(azimuth) * Math.cos(elev) * radius + 10;
    positions[i * 3 + 1] = Math.sin(elev) * radius + 6;
    positions[i * 3 + 2] = -Math.abs(Math.cos(azimuth) * Math.cos(elev) * radius) - 35;

    sizes[i] = 3.2 + ((i * 29) % 10) * 0.65;
    phases[i] = (i * 1.73) % (Math.PI * 2);

    // Teintes stellaires naturelles (blanc-bleu, blanc pur, or pâle)
    const tint = i % 5;
    if (tint === 0) {
      colors[i * 3] = 0.78;
      colors[i * 3 + 1] = 0.9;
      colors[i * 3 + 2] = 1.0;
    } else if (tint === 1) {
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.93;
      colors[i * 3 + 2] = 0.8;
    } else {
      colors[i * 3] = 0.94;
      colors[i * 3 + 1] = 0.97;
      colors[i * 3 + 2] = 1.0;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: {
      uMap: { value: starTex },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vColor = aColor;
        vTwinkle = 0.52 + 0.48 * sin(uTime * (1.8 + mod(aPhase, 2.2)) + aPhase * 3.0);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = aSize * uPixelRatio * (1.0 + vTwinkle * 0.35);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        float alpha = tex.a * vTwinkle * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(vColor * tex.rgb * 1.25, alpha);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, geo, mat };
}

interface MountainRangeBuild {
  geo: THREE.BufferGeometry;
  alpineColors: Float32Array;
  volcanoColors: Float32Array;
}

function buildMountainRangeGeo(
  width: number,
  depth: number,
  segX: number,
  segZ: number,
  heightScale: number,
  phaseSeed: number,
  farLayer: boolean
): MountainRangeBuild {
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const alpineColors = new Float32Array(pos.count * 3);
  const volcanoColors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const periodX = (x / width) * Math.PI * 2;
    const zNorm = 1 - Math.abs(z) / (depth * 0.5);
    const ridgeEnvelope = Math.pow(Math.max(0, zNorm), 1.15);

    const macro =
      Math.sin(periodX * 2 + 0.5 + phaseSeed) * 0.35 +
      Math.cos(periodX * 3 - 0.9 + phaseSeed * 1.4) * 0.35 +
      Math.sin(periodX * 5 + 1.3 - phaseSeed) * 0.22 +
      0.55;
    const crag = ridgedNoise(
      Math.cos(periodX + phaseSeed) * 35 + Math.sin(periodX + phaseSeed) * 28,
      z * 0.85
    );
    const h = Math.max(0, (macro * 18 + crag * 28) * ridgeEnvelope * heightScale - 2.2);
    pos.setY(i, h);

    // Palette alpine (forêt -> ardoise -> sommets enneigés)
    const snowLine = (25.5 + Math.sin(periodX * 7 + phaseSeed) * 2.5) * heightScale;
    const midLine = 14.5 * heightScale;
    if (h > snowLine) {
      alpineColors[i * 3] = farLayer ? 0.78 : 0.86;
      alpineColors[i * 3 + 1] = farLayer ? 0.83 : 0.88;
      alpineColors[i * 3 + 2] = farLayer ? 0.92 : 0.92;
    } else if (h > midLine) {
      const t = (h - midLine) / Math.max(1, snowLine - midLine);
      alpineColors[i * 3] = (farLayer ? 0.24 : 0.27) + t * 0.16;
      alpineColors[i * 3 + 1] = (farLayer ? 0.29 : 0.31) + t * 0.15;
      alpineColors[i * 3 + 2] = (farLayer ? 0.38 : 0.35) + t * 0.17;
    } else {
      const t = Math.min(1, h / Math.max(1, midLine));
      alpineColors[i * 3] = (farLayer ? 0.16 : 0.16) + t * 0.1;
      alpineColors[i * 3 + 1] = (farLayer ? 0.22 : 0.24) + t * 0.07;
      alpineColors[i * 3 + 2] = (farLayer ? 0.26 : 0.18) + t * 0.14;
    }

    // Palette volcanique (basalte charbon + crêtes/veines de lave rougeoyantes)
    const ridgeGlowLine = (23.5 + Math.sin(periodX * 6 + phaseSeed) * 2.8) * heightScale;
    const lavaStreak = Math.sin(periodX * 11 + z * 0.14 + phaseSeed);
    if (h > ridgeGlowLine) {
      const t = Math.min(1, (h - ridgeGlowLine) / (8 * heightScale));
      volcanoColors[i * 3] = 0.78 + t * 0.22;
      volcanoColors[i * 3 + 1] = 0.22 + t * 0.32;
      volcanoColors[i * 3 + 2] = 0.05 + t * 0.05;
    } else if (h > midLine * 0.7 && lavaStreak > 0.86) {
      volcanoColors[i * 3] = 0.68;
      volcanoColors[i * 3 + 1] = 0.18;
      volcanoColors[i * 3 + 2] = 0.04;
    } else {
      const t = Math.min(1, h / Math.max(1, ridgeGlowLine));
      volcanoColors[i * 3] = 0.1 + t * 0.11;
      volcanoColors[i * 3 + 1] = 0.08 + t * 0.05;
      volcanoColors[i * 3 + 2] = 0.08 + t * 0.04;
    }
  }

  const activeColors = new Float32Array(alpineColors);
  geo.setAttribute('color', new THREE.BufferAttribute(activeColors, 3));
  geo.computeVertexNormals();
  return { geo, alpineColors, volcanoColors };
}

export function createEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
  onBeaconGlow: (glow: number) => void
): EnvironmentRig {
  const disposables: Array<{ dispose: () => void }> = [];

  // 1. Dôme céleste atmosphérique (Sky.js)
  const sky = new Sky();
  sky.scale.setScalar(440);
  scene.add(sky);
  disposables.push(sky.geometry, sky.material);

  const fog = new THREE.FogExp2(PRESETS.golden.fogColor, PRESETS.golden.fogDensity);
  scene.fog = fog;

  // 2. Éclairage 3 points + lumière d'éclairs dédiée à l'orage
  const sunLight = new THREE.DirectionalLight(PRESETS.golden.sunColor, PRESETS.golden.sunIntensity);
  sunLight.position.set(18, 22, 16);
  sunLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 28;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(
    PRESETS.golden.hemiSky,
    PRESETS.golden.hemiGround,
    PRESETS.golden.hemiIntensity
  );
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(PRESETS.golden.rimColor, PRESETS.golden.rimIntensity);
  rimLight.position.set(-22, 14, -20);
  scene.add(rimLight);

  const lightningLight = new THREE.DirectionalLight(0xcde6ff, 0);
  lightningLight.position.set(-14, 34, -26);
  scene.add(lightningLight);

  // 3. Soleil / Lune avec double halo discret derrière les montagnes
  const celestialCoreMat = new THREE.SpriteMaterial({
    map: textures.sunHalo,
    color: PRESETS.golden.celestialColor,
    transparent: true,
    opacity: PRESETS.golden.celestialOpacity,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    fog: false,
  });
  const celestialCore = new THREE.Sprite(celestialCoreMat);
  celestialCore.renderOrder = -2;
  scene.add(celestialCore);

  const celestialHaloMat = new THREE.SpriteMaterial({
    map: textures.softGlow,
    color: PRESETS.golden.celestialHaloColor,
    transparent: true,
    opacity: 0.1,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    fog: false,
  });
  const celestialHalo = new THREE.Sprite(celestialHaloMat);
  celestialHalo.renderOrder = -3;
  scene.add(celestialHalo);
  disposables.push(celestialCoreMat, celestialHaloMat);

  // Flash de nuage lointain pour les éclairs en mode Orage
  const stormFlashMat = new THREE.SpriteMaterial({
    map: textures.softGlow,
    color: 0xbce2ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const stormFlashSprite = new THREE.Sprite(stormFlashMat);
  stormFlashSprite.position.set(18, 34, -95);
  stormFlashSprite.scale.set(68, 42, 1);
  stormFlashSprite.visible = false;
  scene.add(stormFlashSprite);
  disposables.push(stormFlashMat);

  // 4. Champ d'étoiles scintillantes (Aurore / Crépuscule / Volcan)
  const starCount = isSoftwareGl ? 110 : 250;
  const starfield = createStarfield(textures.starSprite, starCount, renderer.getPixelRatio());
  starfield.points.visible = false;
  scene.add(starfield.points);
  disposables.push(starfield.geo, starfield.mat);

  // 5. Rideaux d'aurores boréales 3D animés (3 nappes courbes)
  const auroraGroup = new THREE.Group();
  auroraGroup.visible = false;
  const auroraMats: THREE.ShaderMaterial[] = [];
  const auroraSpecs = [
    { x: 14, y: 31, z: -96, w: 148, h: 32, rotY: 0.08, phase: 0.0, speed: 0.55 },
    { x: 26, y: 36, z: -128, w: 185, h: 38, rotY: -0.06, phase: 2.1, speed: 0.42 },
    { x: -4, y: 29, z: -156, w: 210, h: 42, rotY: 0.04, phase: 4.3, speed: 0.36 },
  ];
  for (const spec of auroraSpecs) {
    const geo = new THREE.PlaneGeometry(spec.w, spec.h, isSoftwareGl ? 24 : 44, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      // Courbure en ruban sinueux 3D
      pos.setZ(i, Math.sin(px * 0.032 + spec.phase) * 9.5);
    }
    const mat = createAuroraMaterial(textures.auroraCurtain, spec.phase, spec.speed);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(spec.x, spec.y, spec.z);
    mesh.rotation.y = spec.rotY;
    auroraGroup.add(mesh);
    auroraMats.push(mat);
    disposables.push(geo, mat);
  }
  scene.add(auroraGroup);

  // 6. Rivière alpine profonde (Normal Map + Bump + Clearcoat)
  const waterGeo = new THREE.PlaneGeometry(260, 26, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: PRESETS.golden.waterColor,
    emissive: PRESETS.golden.waterEmissive,
    emissiveIntensity: PRESETS.golden.waterEmissiveIntensity,
    normalMap: textures.waterNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    bumpMap: textures.waterBump,
    bumpScale: 0.12,
    roughness: PRESETS.golden.waterRoughness,
    metalness: 0.26,
    clearcoat: 0.94,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.76,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(22, 0.25, 0);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);
  disposables.push(waterGeo, waterMat);

  // Scintillement spéculaire animé à la surface de la rivière (InstancedMesh léger)
  const GLINT_COUNT = isSoftwareGl ? 24 : 64;
  const GLINT_SPAN = 148;
  const glintGeo = new THREE.PlaneGeometry(1.0, 0.26);
  glintGeo.rotateX(-Math.PI / 2);
  const glintMat = new THREE.MeshBasicMaterial({
    map: textures.softGlow,
    color: PRESETS.golden.glintColor,
    transparent: true,
    opacity: PRESETS.golden.glintOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glintInst = new THREE.InstancedMesh(glintGeo, glintMat, GLINT_COUNT);
  glintInst.frustumCulled = false;
  scene.add(glintInst);
  disposables.push(glintGeo, glintMat);

  interface GlintItem {
    x: number;
    z: number;
    baseScaleX: number;
    baseScaleZ: number;
    phase: number;
    speed: number;
  }
  const glints: GlintItem[] = [];
  for (let i = 0; i < GLINT_COUNT; i++) {
    glints.push({
      x: -48 + (i / GLINT_COUNT) * GLINT_SPAN + Math.sin(i * 11.3) * 1.9,
      z: -8.6 + ((i * 3.71) % 17.2),
      baseScaleX: 1.1 + ((i * 19) % 10) * 0.22,
      baseScaleZ: 0.7 + ((i * 13) % 7) * 0.14,
      phase: (i * 1.47) % (Math.PI * 2),
      speed: 2.2 + (i % 5) * 0.55,
    });
  }

  // Écume légère animée le long des deux berges
  const foamGeo = new THREE.PlaneGeometry(260, 2.3, 1, 1);
  foamGeo.rotateX(-Math.PI / 2);
  const foamMat = new THREE.MeshBasicMaterial({
    color: PRESETS.golden.foamColor,
    alphaMap: textures.waterBump,
    transparent: true,
    opacity: PRESETS.golden.foamOpacity,
    depthWrite: false,
  });
  const farFoam = new THREE.Mesh(foamGeo, foamMat);
  farFoam.position.set(22, 0.29, -10.35);
  const nearFoam = new THREE.Mesh(foamGeo, foamMat);
  nearFoam.position.set(22, 0.29, 10.35);
  scene.add(farFoam, nearFoam);
  disposables.push(foamGeo, foamMat);

  // 7. Berges sculptées & collines verdoyantes
  const bankMat = new THREE.MeshStandardMaterial({
    color: PRESETS.golden.bankColor,
    map: textures.terrainAlbedo,
    bumpMap: textures.terrainBump,
    bumpScale: 0.16,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.2,
  });
  disposables.push(bankMat);

  const buildBankGeometry = (width: number, depth: number, slopeDir: 1 | -1): THREE.BufferGeometry => {
    const geo = new THREE.PlaneGeometry(width, depth, 36, 10);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromShore = slopeDir < 0 ? Math.max(0, -z + depth * 0.5) : Math.max(0, z + depth * 0.5);
      const normalized = distFromShore / depth;
      const rolling =
        Math.sin(x * 0.075) * 1.25 +
        Math.cos(x * 0.17 + z * 0.11) * 0.65 +
        Math.sin(x * 0.036) * 2.1;
      const elevation = Math.pow(normalized, 1.32) * 10.5 + rolling * Math.min(1, normalized * 2.2) - 0.18;
      pos.setY(i, elevation);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const farBankGeo = buildBankGeometry(260, 56, -1);
  const farBank = new THREE.Mesh(farBankGeo, bankMat);
  farBank.position.set(22, 0.28, -38);
  farBank.receiveShadow = true;
  scene.add(farBank);
  disposables.push(farBankGeo);

  const nearBankGeo = buildBankGeometry(260, 32, 1);
  const nearBank = new THREE.Mesh(nearBankGeo, bankMat);
  nearBank.position.set(22, 0.28, 26);
  scene.add(nearBank);
  disposables.push(nearBankGeo);

  // 8. Parallaxe multicouche : 1re chaîne alpine + 2e chaîne de montagnes très lointaine
  const RANGE_WIDTH = 220;
  const RANGE_DEPTH = 64;
  const nearRange = buildMountainRangeGeo(RANGE_WIDTH, RANGE_DEPTH, 44, 12, 1.0, 0, false);
  const rangeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    emissive: 0x000000,
    emissiveIntensity: 0,
    bumpMap: textures.terrainBump,
    bumpScale: 0.25,
    roughness: 0.94,
    metalness: 0.03,
    envMapIntensity: 0.16,
  });
  const rangeA = new THREE.Mesh(nearRange.geo, rangeMat);
  rangeA.position.set(0, -0.5, -88);
  const rangeB = new THREE.Mesh(nearRange.geo, rangeMat);
  rangeB.position.set(RANGE_WIDTH, -0.5, -88);
  scene.add(rangeA, rangeB);
  disposables.push(nearRange.geo, rangeMat);

  const FAR_RANGE_WIDTH = 300;
  const FAR_RANGE_DEPTH = 86;
  const farRange = buildMountainRangeGeo(FAR_RANGE_WIDTH, FAR_RANGE_DEPTH, 40, 10, 1.48, 1.9, true);
  const farRangeMat = new THREE.MeshStandardMaterial({
    color: PRESETS.golden.farMountainTint,
    vertexColors: true,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.96,
    metalness: 0.02,
    envMapIntensity: 0.12,
  });
  const farRangeA = new THREE.Mesh(farRange.geo, farRangeMat);
  farRangeA.position.set(-20, -1.5, -152);
  const farRangeB = new THREE.Mesh(farRange.geo, farRangeMat);
  farRangeB.position.set(FAR_RANGE_WIDTH - 20, -1.5, -152);
  scene.add(farRangeA, farRangeB);
  disposables.push(farRange.geo, farRangeMat);

  let mountainsInVolcanoMode = false;
  const setMountainVertexMode = (volcano: boolean) => {
    if (volcano === mountainsInVolcanoMode) return;
    mountainsInVolcanoMode = volcano;
    const nearAttr = nearRange.geo.attributes.color as THREE.BufferAttribute;
    (nearAttr.array as Float32Array).set(volcano ? nearRange.volcanoColors : nearRange.alpineColors);
    nearAttr.needsUpdate = true;

    const farAttr = farRange.geo.attributes.color as THREE.BufferAttribute;
    (farAttr.array as Float32Array).set(volcano ? farRange.volcanoColors : farRange.alpineColors);
    farAttr.needsUpdate = true;
  };

  // 9. Forêt alpine multi-niveaux (InstancedMesh)
  const TREE_COUNT = 104;
  const TREE_SPAN = 186;
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.26, 1.55, 8);
  trunkGeo.translate(0, 0.78, 0);
  const tier1Geo = new THREE.ConeGeometry(1.22, 2.55, 9);
  tier1Geo.translate(0, 2.15, 0);
  const tier2Geo = new THREE.ConeGeometry(0.94, 2.25, 9);
  tier2Geo.translate(0, 3.35, 0);
  const tier3Geo = new THREE.ConeGeometry(0.66, 1.95, 9);
  tier3Geo.translate(0, 4.45, 0);
  const tier4Geo = new THREE.ConeGeometry(0.38, 1.45, 8);
  tier4Geo.translate(0, 5.42, 0);

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2718,
    roughness: 0.95,
    metalness: 0.02,
    envMapIntensity: 0.15,
  });
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.02,
    envMapIntensity: 0.18,
  });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, TREE_COUNT);
  const tier1Inst = new THREE.InstancedMesh(tier1Geo, foliageMat, TREE_COUNT);
  const tier2Inst = new THREE.InstancedMesh(tier2Geo, foliageMat, TREE_COUNT);
  const tier3Inst = new THREE.InstancedMesh(tier3Geo, foliageMat, TREE_COUNT);
  const tier4Inst = new THREE.InstancedMesh(tier4Geo, foliageMat, TREE_COUNT);
  [trunkInst, tier1Inst, tier2Inst, tier3Inst, tier4Inst].forEach((inst) => {
    inst.frustumCulled = false;
    scene.add(inst);
  });
  disposables.push(trunkGeo, tier1Geo, tier2Geo, tier3Geo, tier4Geo, trunkMat, foliageMat);

  interface TreeData {
    x: number;
    y: number;
    z: number;
    scale: number;
    rotY: number;
  }
  const trees: TreeData[] = [];
  for (let i = 0; i < TREE_COUNT; i++) {
    const isFar = i < 86;
    const x = -56 + (i / TREE_COUNT) * TREE_SPAN + Math.sin(i * 13.7) * 3.1;
    const z = isFar ? -12.2 - ((i * 7.3) % 30) : 13.8 + ((i * 4.7) % 10);
    const bankDist = isFar ? Math.max(0, -z - 10) : Math.max(0, z - 10);
    const y = 0.25 + Math.pow(bankDist / 56, 1.3) * 9.2;
    const scale = 0.82 + ((i * 29) % 100) / 140;
    const rotY = (i * 2.13) % (Math.PI * 2);
    trees.push({ x, y, z, scale, rotY });

    const hue = 0.3 + ((i * 17) % 10) * 0.007;
    const sat = 0.38 + ((i * 7) % 8) * 0.025;
    const lit = 0.12 + ((i * 11) % 8) * 0.011;
    _color.setHSL(hue, sat, lit);
    tier1Inst.setColorAt(i, _color);
    _color.setHSL(hue + 0.008, sat + 0.02, lit + 0.025);
    tier2Inst.setColorAt(i, _color);
    _color.setHSL(hue + 0.014, sat + 0.03, lit + 0.045);
    tier3Inst.setColorAt(i, _color);
    _color.setHSL(hue + 0.018, sat + 0.03, lit + 0.062);
    tier4Inst.setColorAt(i, _color);
  }
  [tier1Inst, tier2Inst, tier3Inst, tier4Inst].forEach((inst) => {
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  });

  // 10. Chalets alpins & tours de guet sur les collines avec fenêtres chaudes
  const CHALET_COUNT = 8;
  const chaletWallMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c23,
    roughness: 0.9,
    metalness: 0.04,
    envMapIntensity: 0.18,
  });
  const chaletRoofMat = new THREE.MeshStandardMaterial({
    color: 0x262932,
    roughness: 0.85,
    metalness: 0.08,
    envMapIntensity: 0.2,
  });
  const chaletWindowMat = new THREE.MeshStandardMaterial({
    color: 0xffd27a,
    emissive: 0xffa838,
    emissiveIntensity: PRESETS.golden.chaletWindowGlow,
    roughness: 0.3,
    metalness: 0.1,
  });

  const cabinBodyGeo = new THREE.BoxGeometry(2.6, 1.75, 2.0);
  const cabinRoofGeo = new THREE.ConeGeometry(2.2, 1.45, 4);
  cabinRoofGeo.rotateY(Math.PI / 4);
  const towerBodyGeo = new THREE.BoxGeometry(1.55, 3.6, 1.55);
  const towerRoofGeo = new THREE.ConeGeometry(1.45, 1.55, 4);
  towerRoofGeo.rotateY(Math.PI / 4);
  const windowGeo = new THREE.PlaneGeometry(0.42, 0.5);
  disposables.push(
    chaletWallMat,
    chaletRoofMat,
    chaletWindowMat,
    cabinBodyGeo,
    cabinRoofGeo,
    towerBodyGeo,
    towerRoofGeo,
    windowGeo
  );

  interface ChaletItem {
    group: THREE.Group;
    x: number;
    y: number;
    z: number;
  }
  const chalets: ChaletItem[] = [];
  for (let i = 0; i < CHALET_COUNT; i++) {
    const isTower = i % 3 === 1;
    const g = new THREE.Group();

    if (isTower) {
      const body = new THREE.Mesh(towerBodyGeo, chaletWallMat);
      body.position.y = 1.8;
      const roof = new THREE.Mesh(towerRoofGeo, chaletRoofMat);
      roof.position.y = 4.35;
      const winTop = new THREE.Mesh(windowGeo, chaletWindowMat);
      winTop.position.set(0, 2.95, 0.79);
      const winMid = new THREE.Mesh(windowGeo, chaletWindowMat);
      winMid.position.set(0, 1.65, 0.79);
      g.add(body, roof, winTop, winMid);
    } else {
      const body = new THREE.Mesh(cabinBodyGeo, chaletWallMat);
      body.position.y = 0.88;
      const roof = new THREE.Mesh(cabinRoofGeo, chaletRoofMat);
      roof.position.y = 2.42;
      const winL = new THREE.Mesh(windowGeo, chaletWindowMat);
      winL.position.set(-0.62, 0.95, 1.02);
      const winR = new THREE.Mesh(windowGeo, chaletWindowMat);
      winR.position.set(0.62, 0.95, 1.02);
      g.add(body, roof, winL, winR);
    }

    const x = -48 + (i / CHALET_COUNT) * TREE_SPAN + Math.sin(i * 9.1) * 5.2;
    const z = -18.5 - ((i * 5.7) % 17);
    const bankDist = Math.max(0, -z - 10);
    const y = 0.22 + Math.pow(bankDist / 56, 1.3) * 9.2;
    const scale = 0.88 + (i % 3) * 0.14;
    g.position.set(x, y, z);
    g.rotation.y = ((i % 5) - 2) * 0.14;
    g.scale.setScalar(scale);
    scene.add(g);
    chalets.push({ group: g, x, y, z });
  }

  // 11. Rochers de granit humide sur les berges (InstancedMesh)
  const ROCK_COUNT = 56;
  const rockGeo = new THREE.DodecahedronGeometry(0.95, 1);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    bumpMap: textures.terrainBump,
    bumpScale: 0.12,
    roughness: 0.76,
    metalness: 0.08,
    envMapIntensity: 0.24,
    flatShading: true,
  });
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, ROCK_COUNT);
  rockInst.frustumCulled = false;
  scene.add(rockInst);
  disposables.push(rockGeo, rockMat);

  interface RockData {
    x: number;
    y: number;
    z: number;
    sx: number;
    sy: number;
    sz: number;
    rot: number;
  }
  const rocks: RockData[] = [];
  for (let i = 0; i < ROCK_COUNT; i++) {
    const side = i % 3 === 0 ? 1 : -1;
    const x = -56 + (i / ROCK_COUNT) * TREE_SPAN;
    const z = side * (9.2 + ((i * 3.1) % 6.2));
    const sx = 0.68 + ((i * 19) % 10) * 0.12;
    const sy = 0.38 + ((i * 13) % 7) * 0.09;
    const sz = 0.74 + ((i * 23) % 9) * 0.11;
    rocks.push({ x, y: 0.22, z, sx, sy, sz, rot: i * 1.1 });

    const shade = 0.16 + ((i * 11) % 9) * 0.018;
    _color.setRGB(shade * 0.96, shade * 1.02, shade * 0.98);
    rockInst.setColorAt(i, _color);
  }
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;

  // 12. Cumulus doux éclairés par le ciel
  const cloudMat = new THREE.MeshStandardMaterial({
    color: PRESETS.golden.cloudColor,
    emissive: PRESETS.golden.cloudEmissive,
    emissiveIntensity: PRESETS.golden.cloudEmissiveIntensity,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.18,
    transparent: true,
    opacity: PRESETS.golden.cloudOpacity,
  });
  const cloudPuffGeo = new THREE.IcosahedronGeometry(1, 2);
  disposables.push(cloudMat, cloudPuffGeo);

  interface CloudCluster {
    group: THREE.Group;
    speedFactor: number;
  }
  const clouds: CloudCluster[] = [];
  const CLOUD_SPAN = 210;
  for (let i = 0; i < 15; i++) {
    const cg = new THREE.Group();
    const puffs = 4 + (i % 3);
    for (let p = 0; p < puffs; p++) {
      const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
      const px = (p - (puffs - 1) * 0.5) * 2.2;
      const py = Math.sin((p / Math.max(1, puffs - 1)) * Math.PI) * 0.85;
      const pz = (((p * 7) % 3) - 1) * 0.65;
      const s = 1.4 + Math.sin((p / Math.max(1, puffs - 1)) * Math.PI) * 1.1;
      puff.position.set(px, py, pz);
      puff.scale.set(s * 1.42, s * 0.62, s * 0.88);
      cg.add(puff);
    }
    cg.position.set(
      -65 + (i / 15) * CLOUD_SPAN,
      16.2 + ((i * 5.3) % 9.0),
      -30 - ((i * 11.7) % 46)
    );
    scene.add(cg);
    clouds.push({ group: cg, speedFactor: 0.14 + (i % 4) * 0.04 });
  }

  // 13. Vol d'oiseaux lointains animés en arrière-plan
  const FLOCK_COUNT = 9;
  const FLOCK_SPAN = 175;
  const wingGeoL = new THREE.PlaneGeometry(0.68, 0.19);
  wingGeoL.translate(-0.34, 0, 0);
  const wingGeoR = new THREE.PlaneGeometry(0.68, 0.19);
  wingGeoR.translate(0.34, 0, 0);
  const distantBirdMat = new THREE.MeshBasicMaterial({
    color: PRESETS.golden.birdSilhouetteColor,
    side: THREE.DoubleSide,
  });
  disposables.push(wingGeoL, wingGeoR, distantBirdMat);

  interface DistantBird {
    group: THREE.Group;
    leftWing: THREE.Mesh;
    rightWing: THREE.Mesh;
    baseY: number;
    speed: number;
    flapSpeed: number;
    phase: number;
  }
  const distantBirds: DistantBird[] = [];
  for (let i = 0; i < FLOCK_COUNT; i++) {
    const g = new THREE.Group();
    const lw = new THREE.Mesh(wingGeoL, distantBirdMat);
    const rw = new THREE.Mesh(wingGeoR, distantBirdMat);
    lw.rotation.x = Math.PI * 0.32;
    rw.rotation.x = Math.PI * 0.32;
    g.add(lw, rw);

    const cluster = Math.floor(i / 3);
    const inCluster = i % 3;
    const x = -55 + cluster * 58 + inCluster * 3.4;
    const baseY = 14.5 + cluster * 2.6 + (inCluster - 1) * 1.1;
    const z = -42 - cluster * 11 - inCluster * 2.2;
    const s = 0.85 + (i % 3) * 0.18;
    g.position.set(x, baseY, z);
    g.scale.setScalar(s);
    scene.add(g);
    distantBirds.push({
      group: g,
      leftWing: lw,
      rightWing: rw,
      baseY,
      speed: 2.1 + cluster * 0.38,
      flapSpeed: 6.4 + (i % 4) * 0.7,
      phase: i * 1.15,
    });
  }

  const syncInstances = () => {
    for (let i = 0; i < TREE_COUNT; i++) {
      const t = trees[i];
      _dummy.position.set(t.x, t.y, t.z);
      _dummy.rotation.set(0, t.rotY, 0);
      _dummy.scale.setScalar(t.scale);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(i, _dummy.matrix);
      tier1Inst.setMatrixAt(i, _dummy.matrix);
      tier2Inst.setMatrixAt(i, _dummy.matrix);
      tier3Inst.setMatrixAt(i, _dummy.matrix);
      tier4Inst.setMatrixAt(i, _dummy.matrix);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    tier1Inst.instanceMatrix.needsUpdate = true;
    tier2Inst.instanceMatrix.needsUpdate = true;
    tier3Inst.instanceMatrix.needsUpdate = true;
    tier4Inst.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < ROCK_COUNT; i++) {
      const r = rocks[i];
      _dummy.position.set(r.x, r.y, r.z);
      _dummy.rotation.set(0.1, r.rot, 0.05);
      _dummy.scale.set(r.sx, r.sy, r.sz);
      _dummy.updateMatrix();
      rockInst.setMatrixAt(i, _dummy.matrix);
    }
    rockInst.instanceMatrix.needsUpdate = true;
  };
  syncInstances();

  const syncGlints = (dt: number, elapsed: number, scrollDelta: number, intensityMult: number) => {
    for (let i = 0; i < GLINT_COUNT; i++) {
      const g = glints[i];
      g.x -= scrollDelta * 0.72 + dt * 0.9;
      if (g.x < -54) g.x += GLINT_SPAN;

      const pulse = Math.max(0, Math.sin(elapsed * g.speed + g.phase));
      const spark = pulse * pulse * pulse * intensityMult;
      _dummy.position.set(g.x, 0.285, g.z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(
        g.baseScaleX * (0.4 + spark * 1.15),
        1,
        g.baseScaleZ * (0.35 + spark * 0.95)
      );
      _dummy.updateMatrix();
      glintInst.setMatrixAt(i, _dummy.matrix);
    }
    glintInst.instanceMatrix.needsUpdate = true;
  };

  // État dynamique (ambiance courante, Fièvre, Orage)
  const sunVec = new THREE.Vector3();
  const celestialVec = new THREE.Vector3();
  let activePreset: AtmospherePreset = 'golden';
  let activeCfg: PresetConfig = PRESETS.golden;
  let targetFever = 0;
  let smoothFever = 0;

  // État des éclairs en mode Orage
  let nextLightningTimer = 2.4;
  let lightningPhase = -1;
  let lightningDuration = 0.45;
  let lightningSeed = 1;
  let prevLightningPower = 0;

  const applyDynamicMoodLighting = (lightningPower: number) => {
    const cfg = activeCfg;
    const f = smoothFever;

    // Rim & Sun réchauffés dynamiquement en mode Fièvre (dosage maîtrisé sans surexposition)
    _baseRimColor.setHex(cfg.rimColor);
    rimLight.color.copy(_baseRimColor).lerp(_feverRimTarget, f * 0.65);
    rimLight.intensity = cfg.rimIntensity + f * 0.55 + lightningPower * 0.85;

    _baseSunColor.setHex(cfg.sunColor);
    sunLight.color.copy(_baseSunColor).lerp(_feverSunTarget, f * 0.24);
    sunLight.intensity = cfg.sunIntensity + f * 0.26;

    // Éclair dynamique d'orage
    lightningLight.intensity = lightningPower * 6.2;

    _baseFogColor.setHex(cfg.fogColor);
    if (lightningPower > 0.01) {
      fog.color.copy(_baseFogColor).lerp(_lightningFogTarget, Math.min(0.62, lightningPower * 0.58));
    } else {
      fog.color.copy(_baseFogColor);
    }

    _baseCloudEmissive.setHex(cfg.cloudEmissive);
    if (lightningPower > 0.01) {
      cloudMat.emissive.copy(_baseCloudEmissive).lerp(_lightningCloudTarget, Math.min(0.85, lightningPower * 0.8));
      cloudMat.emissiveIntensity = cfg.cloudEmissiveIntensity + lightningPower * 1.45;
    } else {
      cloudMat.emissive.copy(_baseCloudEmissive);
      cloudMat.emissiveIntensity = cfg.cloudEmissiveIntensity + f * 0.08;
    }

    renderer.toneMappingExposure = cfg.exposure + f * 0.05 + lightningPower * 0.2;
  };

  const applyAtmosphere = (preset: AtmospherePreset) => {
    activePreset = preset in PRESETS ? preset : 'golden';
    const cfg = PRESETS[activePreset];
    activeCfg = cfg;

    const uniforms = sky.material.uniforms;
    uniforms['turbidity'].value = cfg.turbidity;
    uniforms['rayleigh'].value = cfg.rayleigh;
    uniforms['mieCoefficient'].value = cfg.mieCoefficient;
    uniforms['mieDirectionalG'].value = cfg.mieDirectionalG;

    const phi = THREE.MathUtils.degToRad(90 - cfg.elevation);
    const theta = THREE.MathUtils.degToRad(cfg.azimuth);
    sunVec.setFromSphericalCoords(1, phi, theta);
    uniforms['sunPosition'].value.copy(sunVec);

    // Positionnement de l'astre (Soleil ou Lune) derrière les montagnes, haut dans le ciel
    const celestialElev = cfg.celestialElevationOverride ?? cfg.elevation;
    const cPhi = THREE.MathUtils.degToRad(90 - celestialElev);
    celestialVec.setFromSphericalCoords(270, cPhi, theta);
    celestialCore.position.copy(celestialVec);
    celestialHalo.position.copy(celestialVec);
    celestialCore.scale.set(cfg.celestialScale, cfg.celestialScale, 1);
    celestialHalo.scale.set(cfg.celestialScale * 1.45, cfg.celestialScale * 1.45, 1);
    celestialCoreMat.color.setHex(cfg.celestialColor);
    celestialCoreMat.opacity = cfg.celestialOpacity;
    celestialHaloMat.color.setHex(cfg.celestialHaloColor);
    celestialHaloMat.opacity = Math.min(0.12, cfg.celestialOpacity * 0.2);

    sunLight.position.copy(sunVec).multiplyScalar(36);
    sunLight.position.y = Math.max(sunLight.position.y, 9);

    hemiLight.color.setHex(cfg.hemiSky);
    hemiLight.groundColor.setHex(cfg.hemiGround);
    hemiLight.intensity = cfg.hemiIntensity;

    fog.density = cfg.fogDensity;

    // Rivière, écume et scintillements
    waterMat.color.setHex(cfg.waterColor);
    waterMat.emissive.setHex(cfg.waterEmissive);
    waterMat.emissiveIntensity = cfg.waterEmissiveIntensity;
    waterMat.roughness = cfg.waterRoughness;
    glintMat.color.setHex(cfg.glintColor);
    glintMat.opacity = cfg.glintOpacity;
    foamMat.color.setHex(cfg.foamColor);
    foamMat.opacity = cfg.foamOpacity;

    // Terrain, chaînes de montagnes, forêt, rochers, chalets & oiseaux lointains
    bankMat.color.setHex(cfg.bankColor);
    setMountainVertexMode(cfg.volcanoMode);
    rangeMat.color.setHex(cfg.mountainTint);
    rangeMat.emissive.setHex(cfg.mountainEmissive);
    rangeMat.emissiveIntensity = cfg.mountainEmissiveIntensity;
    farRangeMat.color.setHex(cfg.farMountainTint);
    farRangeMat.emissive.setHex(cfg.mountainEmissive);
    farRangeMat.emissiveIntensity = cfg.mountainEmissiveIntensity * 0.9;
    foliageMat.color.setHex(cfg.foliageTint);
    rockMat.color.setHex(cfg.rockTint);
    chaletWindowMat.emissiveIntensity = cfg.chaletWindowGlow;
    distantBirdMat.color.setHex(cfg.birdSilhouetteColor);

    // Nuages
    cloudMat.color.setHex(cfg.cloudColor);
    cloudMat.opacity = cfg.cloudOpacity;

    // Étoiles & Aurores boréales
    starfield.mat.uniforms['uOpacity'].value = cfg.starOpacity;
    starfield.points.visible = cfg.starOpacity > 0.01;

    auroraGroup.visible = cfg.auroraOpacity > 0.01;
    for (let i = 0; i < auroraMats.length; i++) {
      auroraMats[i].uniforms['uOpacity'].value = cfg.auroraOpacity * (i === 0 ? 0.9 : i === 1 ? 0.72 : 0.56);
    }

    // Réinitialisation propre des éclairs hors Orage
    if (!cfg.stormLightning) {
      lightningPhase = -1;
      stormFlashSprite.visible = false;
      stormFlashMat.opacity = 0;
    } else {
      nextLightningTimer = 1.6;
    }

    applyDynamicMoodLighting(0);
    onBeaconGlow(cfg.beaconGlow);
  };

  applyAtmosphere('golden');
  syncGlints(0, 0, 0, 1);

  const setFeverMood = (intensity: number) => {
    const clamped = Number.isFinite(intensity) ? THREE.MathUtils.clamp(intensity, 0, 1) : 0;
    targetFever = clamped;
  };

  const update = (dt: number, elapsed: number, scrollDelta: number) => {
    // 1. Animation de la rivière (bump + normal map + écume + scintillement)
    const waterDriftX = scrollDelta * 0.09 + dt * (activeCfg.stormLightning ? 0.36 : 0.22);
    textures.waterBump.offset.x += waterDriftX;
    textures.waterBump.offset.y = Math.sin(elapsed * 0.55) * 0.08;
    textures.waterNormal.offset.x += waterDriftX * 0.92;
    textures.waterNormal.offset.y = Math.cos(elapsed * 0.48) * 0.07;

    // Ressac subtil de l'écume le long des berges
    const foamWave = Math.sin(elapsed * 1.45) * 0.22;
    farFoam.position.z = -10.35 + foamWave;
    nearFoam.position.z = 10.35 - foamWave;

    // Pulsation organique du magma en mode Volcan
    if (activeCfg.volcanoMode) {
      const magmaPulse = 0.78 + Math.sin(elapsed * 2.1) * 0.16 + Math.cos(elapsed * 3.7) * 0.06;
      waterMat.emissiveIntensity = magmaPulse;
      rangeMat.emissiveIntensity = activeCfg.mountainEmissiveIntensity + Math.sin(elapsed * 1.6) * 0.08;
    }

    // 2. Défilement terrain, arbres, rochers, chalets et 2 chaînes de montagnes
    textures.terrainAlbedo.offset.x += scrollDelta * 0.03;
    textures.terrainBump.offset.x += scrollDelta * 0.03;

    if (scrollDelta > 0) {
      for (let i = 0; i < TREE_COUNT; i++) {
        trees[i].x -= scrollDelta;
        if (trees[i].x < -64) trees[i].x += TREE_SPAN;
      }
      for (let i = 0; i < ROCK_COUNT; i++) {
        rocks[i].x -= scrollDelta;
        if (rocks[i].x < -64) rocks[i].x += TREE_SPAN;
      }
      syncInstances();

      for (let i = 0; i < CHALET_COUNT; i++) {
        const ch = chalets[i];
        ch.x -= scrollDelta;
        if (ch.x < -64) ch.x += TREE_SPAN;
        ch.group.position.x = ch.x;
      }

      // Parallaxe 1re chaîne alpine
      const mShift = scrollDelta * 0.14;
      rangeA.position.x -= mShift;
      rangeB.position.x -= mShift;
      if (rangeA.position.x <= -RANGE_WIDTH) rangeA.position.x += RANGE_WIDTH * 2;
      if (rangeB.position.x <= -RANGE_WIDTH) rangeB.position.x += RANGE_WIDTH * 2;

      // Parallaxe 2e chaîne de montagnes plus lointaine
      const farShift = scrollDelta * 0.062;
      farRangeA.position.x -= farShift;
      farRangeB.position.x -= farShift;
      if (farRangeA.position.x <= -FAR_RANGE_WIDTH) farRangeA.position.x += FAR_RANGE_WIDTH * 2;
      if (farRangeB.position.x <= -FAR_RANGE_WIDTH) farRangeB.position.x += FAR_RANGE_WIDTH * 2;
    }

    // 3. Nuages (plus rapides en Orage)
    const cloudDrift = activeCfg.stormLightning ? 1.15 : 0.45;
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      c.group.position.x -= scrollDelta * c.speedFactor + dt * cloudDrift;
      if (c.group.position.x < -82) c.group.position.x += CLOUD_SPAN;
    }

    // 4. Vol d'oiseaux lointains animés
    for (let i = 0; i < FLOCK_COUNT; i++) {
      const b = distantBirds[i];
      b.group.position.x -= scrollDelta * 0.12 + dt * b.speed;
      if (b.group.position.x < -84) {
        b.group.position.x += FLOCK_SPAN;
      }
      const flap = Math.sin(elapsed * b.flapSpeed + b.phase);
      b.group.position.y = b.baseY + Math.sin(elapsed * 0.9 + b.phase) * 0.55;
      b.leftWing.rotation.z = flap * 0.58;
      b.rightWing.rotation.z = -flap * 0.58;
    }

    // 5. Étoiles & Aurores boréales
    if (starfield.points.visible) {
      starfield.mat.uniforms['uTime'].value = elapsed;
    }
    if (auroraGroup.visible) {
      for (let i = 0; i < auroraMats.length; i++) {
        auroraMats[i].uniforms['uTime'].value = elapsed;
      }
    }

    // 6. Éclairs dynamiques en mode Orage
    let lightningPower = 0;
    if (activeCfg.stormLightning && dt > 0) {
      if (lightningPhase < 0) {
        nextLightningTimer -= dt;
        if (nextLightningTimer <= 0) {
          lightningPhase = 0;
          lightningSeed = (lightningSeed * 16807) % 2147483647;
          const rand01 = (lightningSeed % 1000) / 1000;
          lightningDuration = 0.36 + rand01 * 0.18;
          nextLightningTimer = 3.2 + rand01 * 4.4;
          stormFlashSprite.position.set(-25 + rand01 * 88, 28 + (rand01 * 12), -92);
          lightningLight.position.set(-20 + rand01 * 64, 34, -22);
        }
      } else {
        lightningPhase += dt;
        const t = lightningPhase / lightningDuration;
        if (t >= 1) {
          lightningPhase = -1;
          lightningPower = 0;
        } else {
          // Double impulsion d'éclair réaliste (flash principal + rebond secondaire)
          const pulse1 = Math.exp(-Math.pow((t - 0.12) / 0.085, 2));
          const pulse2 = 0.72 * Math.exp(-Math.pow((t - 0.44) / 0.11, 2));
          lightningPower = Math.min(1, pulse1 + pulse2);
        }
      }
      stormFlashSprite.visible = lightningPower > 0.03;
      stormFlashMat.opacity = lightningPower * 0.78;
    }

    // 7. Lissage du Mode Fièvre & application de l'éclairage dynamique
    const prevFever = smoothFever;
    const blend = dt > 0 ? 1 - Math.exp(-6.5 * dt) : 0;
    smoothFever += (targetFever - smoothFever) * blend;
    if (Math.abs(smoothFever - targetFever) < 0.001) {
      smoothFever = targetFever;
    }

    if (
      smoothFever !== prevFever ||
      smoothFever > 0 ||
      lightningPower > 0 ||
      prevLightningPower > 0
    ) {
      applyDynamicMoodLighting(lightningPower);
    }
    prevLightningPower = lightningPower;

    // 8. Scintillements sur la rivière (accentués en Fièvre et lors d'un éclair)
    syncGlints(dt, elapsed, scrollDelta, 1 + smoothFever * 0.45 + lightningPower * 0.85);
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    trunkInst.dispose();
    tier1Inst.dispose();
    tier2Inst.dispose();
    tier3Inst.dispose();
    tier4Inst.dispose();
    rockInst.dispose();
    glintInst.dispose();
  };

  return { applyAtmosphere, update, setFeverMood, dispose };
}
