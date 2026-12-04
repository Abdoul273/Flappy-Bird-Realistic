import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';
import { ProceduralAudio } from '../game/audio';
import {
  WORLD,
  acceptRevive as acceptReviveEngine,
  clamp,
  createInitialState,
  damp,
  declineRevive as declineReviveEngine,
  queueFlap,
  returnToTitle,
  setPaused,
  startNewRun,
  stepEngine,
  triggerDash as triggerDashEngine,
  type EngineState,
} from '../game/engine';
import {
  computeRunModifiers,
  getPipeThemeDef,
  getSkinDef,
  getTrailFxDef,
  type RunConsumedItems,
} from '../game/shop';
import type {
  AtmospherePreset,
  BirdSkinId,
  CameraMode,
  FeedbackTone,
  GameMode,
  HudSnapshot,
  PipeThemeId,
  PlayerProfile,
  PowerUpType,
  RunSummary,
  TrailFxId,
} from '../game/types';
import { createBirdRig } from './birdModel';
import { createEnvironment } from './environment';
import { createParticleSystem } from './particles';
import { createPipePool } from './pipeModel';
import { createProceduralTextures } from './textures';

function detectSoftwareWebGL(): boolean {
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

export interface PreviewItemOptions {
  skin?: BirdSkinId;
  pipeTheme?: PipeThemeId;
  trail?: TrailFxId;
  atmosphere?: AtmospherePreset;
}

export interface FlappyController {
  start: (profile: PlayerProfile, modeOverride?: GameMode) => void;
  flap: () => void;
  dash: () => boolean;
  acceptRevive: () => boolean;
  declineRevive: () => void;
  togglePause: () => void;
  setPaused: (paused: boolean) => void;
  goTitle: () => void;
  setAtmosphere: (preset: AtmospherePreset) => void;
  cycleAtmosphere: (allowed?: AtmospherePreset[]) => void;
  setCameraMode: (mode: CameraMode) => void;
  cycleCameraMode: () => void;
  toggleCameraMode: () => void;
  toggleMute: () => void;
  syncProfileAppearance: (profile: PlayerProfile) => void;
  previewItem: (opts: PreviewItemOptions) => void;
  setShopPreviewMode: (active: boolean) => void;
  playShopSound: (kind: 'purchase' | 'equip' | 'chest' | 'levelup') => void;
  getPhase: () => EngineState['phase'];
  dispose: () => void;
}

const POWERUP_META: Record<PowerUpType, { label: string; hex: number; tone: FeedbackTone }> = {
  slowmo: { label: 'CHRONO RALENTI', hex: 0x38bdf8, tone: 'cyan' },
  magnet_burst: { label: 'SUPER AIMANT', hex: 0xe879f9, tone: 'violet' },
  double_coins: { label: 'PLUMES ×2', hex: 0xfacc15, tone: 'gold' },
  mini_bird: { label: 'MINI-PLUME', hex: 0x34d399, tone: 'emerald' },
  shield_orb: { label: 'BOUCLIER ACTIF', hex: 0x60a5fa, tone: 'cyan' },
};

const ALL_ATMOSPHERES: AtmospherePreset[] = [
  'golden',
  'daylight',
  'dusk',
  'aurora',
  'storm',
  'volcano',
];
const CAMERA_ORDER: CameraMode[] = ['cinematic', 'chase', 'dynamic'];

const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(2.4, 6.2, 0);

export function mountFlappyScene(
  container: HTMLElement,
  initialProfile: PlayerProfile,
  onHudUpdate: (snapshot: HudSnapshot) => void,
  onRunComplete: (summary: RunSummary, consumed: RunConsumedItems) => void,
  initialAutostart: boolean
): FlappyController {
  const isSoftwareGl = detectSoftwareWebGL();
  const audio = new ProceduralAudio();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.86;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.setAttribute('data-testid', 'flappy-webgl-canvas');

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // Studio Environment Reflection (RoomEnvironment + PMREMGenerator)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();

  const initW = Math.max(1, container.clientWidth || window.innerWidth);
  const initH = Math.max(1, container.clientHeight || window.innerHeight);

  const camera = new THREE.PerspectiveCamera(46, initW / initH, 0.2, 460);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures = createProceduralTextures(maxAniso);
  const birdRig = createBirdRig(textures);
  scene.add(birdRig.group);
  scene.add(birdRig.contactShadow);

  const pipePool = createPipePool(WORLD.PIPE_COUNT, textures);
  scene.add(pipePool.group);

  const envRig = createEnvironment(scene, renderer, textures, isSoftwareGl, (glow) => {
    pipePool.setDuskGlow(glow);
  });
  const particles = createParticleSystem(scene);

  // Selective Cinematic Bloom Post-Processing (hardware WebGL only, clean fallback)
  // Order: RenderPass -> OutputPass (ACESFilmic + sRGB in [0..1], prevents HDR Sky blowout) -> UnrealBloomPass -> CopyShader blit (no double tone-mapping)
  let composer: EffectComposer | null = null;
  let renderPass: RenderPass | null = null;
  let outputPass: OutputPass | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  let presentPass: ShaderPass | null = null;

  if (!isSoftwareGl) {
    try {
      composer = new EffectComposer(renderer);
      renderPass = new RenderPass(scene, camera);
      outputPass = new OutputPass();
      bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.14, 0.22, 0.93);
      presentPass = new ShaderPass(CopyShader);
      composer.addPass(renderPass);
      composer.addPass(outputPass);
      composer.addPass(bloomPass);
      composer.addPass(presentPass);
    } catch {
      composer?.dispose();
      renderPass?.dispose();
      outputPass?.dispose();
      bloomPass?.dispose();
      presentPass?.dispose();
      composer = null;
      renderPass = null;
      outputPass = null;
      bloomPass = null;
      presentPass = null;
    }
  }

  let atmosphere: AtmospherePreset = initialProfile.equippedAtmosphere ?? 'golden';
  let ownedAtmospheres: AtmospherePreset[] =
    initialProfile.ownedAtmospheres && initialProfile.ownedAtmospheres.length > 0
      ? [...initialProfile.ownedAtmospheres]
      : ['golden', 'daylight', 'dusk'];
  let currentRevivesStock = initialProfile.revives ?? 0;
  let currentShieldsStock = initialProfile.shields ?? 0;
  let lastSelectedMode: GameMode = initialProfile.selectedMode ?? 'classic';
  let cameraMode: CameraMode = 'cinematic';
  let shopPreviewActive = false;

  const getModeBest = (profile: PlayerProfile, mode: GameMode): number => {
    const byMode = profile.bestScoreByMode?.[mode];
    if (typeof byMode === 'number' && Number.isFinite(byMode)) return byMode;
    return mode === 'classic' ? profile.bestScore : 0;
  };

  const initialModeBest = getModeBest(initialProfile, lastSelectedMode);

  const engineState = createInitialState(initialModeBest);
  engineState.playerLevel = initialProfile.level ?? 1;
  engineState.playerXp = initialProfile.xp ?? 0;
  engineState.modifiers.mode = lastSelectedMode;

  birdRig.applySkin(getSkinDef(initialProfile.equippedSkin));
  pipePool.applyTheme(getPipeThemeDef(initialProfile.equippedPipeTheme));
  particles.applyTrailFx(getTrailFxDef(initialProfile.equippedTrail));
  envRig.applyAtmosphere(atmosphere);
  particles.setWeatherMood(atmosphere);

  if (initialAutostart) {
    startNewRun(
      engineState,
      Math.random,
      computeRunModifiers(initialProfile),
      initialProfile.level,
      initialProfile.xp
    );
  } else {
    engineState.bird.shieldActive = initialProfile.shields > 0;
  }

  birdRig.update(engineState.bird, engineState.elapsed, WORLD.GROUND_Y, 0.016, false);
  pipePool.syncAll(engineState.pipes, engineState.elapsed);
  if (engineState.phase === 'title') {
    camera.position.set(1.2, 7.2, 13.2);
    _currentLookAt.set(2.4, 6.2, 0);
    camera.lookAt(_currentLookAt);
  } else {
    camera.position.set(2.35, 7.0, 15.2);
    _currentLookAt.set(3.45, 6.2, 0);
    camera.lookAt(_currentLookAt);
  }

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let contextLost = false;
  let pendingResize = false;
  const applyViewportSize = () => {
    const w = Math.max(1, container.clientWidth || window.innerWidth);
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(w, h);
    }
    if (bloomPass) {
      bloomPass.setSize(w, h);
    }
    pendingResize = false;
  };
  applyViewportSize();

  const resizeObserver = new ResizeObserver(() => {
    pendingResize = true;
  });
  resizeObserver.observe(container);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

  // Rolling live HUD floating feedback events
  let nextFloatingId = 1;
  const floatingQueue: Array<{ id: number; text: string; tone: FeedbackTone; expiresAt: number }> =
    [];
  let floatingDirty = false;

  const pushFloating = (text: string, tone: FeedbackTone) => {
    floatingQueue.push({
      id: nextFloatingId++,
      text,
      tone,
      expiresAt: performance.now() + 1500,
    });
    if (floatingQueue.length > 5) {
      floatingQueue.splice(0, floatingQueue.length - 5);
    }
    floatingDirty = true;
  };

  const pruneFloating = (now: number): boolean => {
    let removed = false;
    while (floatingQueue.length > 0 && floatingQueue[0].expiresAt <= now) {
      floatingQueue.shift();
      removed = true;
    }
    return removed;
  };

  let lastHudEmit = 0;
  let lastPhase = '';
  let lastScore = -1;
  let lastRunCoins = -1;
  let lastMuted = false;
  let lastShield = false;
  let lastAtmo: AtmospherePreset = atmosphere;
  let lastCam: CameraMode = cameraMode;
  let lastAwaiting = true;
  let lastFeverActive = false;
  let lastDashActive = false;
  let lastHeadstartActive = false;

  const emitHud = (force = false) => {
    const now = performance.now();
    if (pruneFloating(now)) {
      floatingDirty = true;
    }

    const b = engineState.bird;
    const awaiting = engineState.phase === 'playing' && !engineState.hasFlapped;
    const dashActive = b.dashTimer > 0;
    const headstartActive = b.headstartTimer > 0;

    const changed =
      force ||
      floatingDirty ||
      engineState.phase !== lastPhase ||
      engineState.score !== lastScore ||
      engineState.runCoins !== lastRunCoins ||
      b.shieldActive !== lastShield ||
      b.feverActive !== lastFeverActive ||
      dashActive !== lastDashActive ||
      headstartActive !== lastHeadstartActive ||
      audio.isMuted() !== lastMuted ||
      atmosphere !== lastAtmo ||
      cameraMode !== lastCam ||
      awaiting !== lastAwaiting;

    const fastTickNeeded =
      engineState.phase === 'revive_prompt' ||
      b.feverActive ||
      b.dashCooldown > 0 ||
      headstartActive ||
      engineState.activePowerUps.slowmo > 0 ||
      engineState.activePowerUps.magnet_burst > 0 ||
      engineState.activePowerUps.double_coins > 0 ||
      engineState.activePowerUps.mini_bird > 0;
    const throttleMs = fastTickNeeded ? 85 : 140;

    if (!changed && now - lastHudEmit < throttleMs) return;

    lastHudEmit = now;
    floatingDirty = false;
    lastPhase = engineState.phase;
    lastScore = engineState.score;
    lastRunCoins = engineState.runCoins;
    lastShield = b.shieldActive;
    lastFeverActive = b.feverActive;
    lastDashActive = dashActive;
    lastHeadstartActive = headstartActive;
    lastMuted = audio.isMuted();
    lastAtmo = atmosphere;
    lastCam = cameraMode;
    lastAwaiting = awaiting;

    const bodyState =
      engineState.phase === 'dying' || engineState.phase === 'revive_prompt'
        ? 'playing'
        : engineState.phase;
    document.body.dataset.state = bodyState;

    const dashReadyRatio =
      b.dashMaxCooldown > 0 ? clamp(1 - b.dashCooldown / b.dashMaxCooldown, 0, 1) : 1;
    const comboMultiplier =
      (b.feverActive ? 2 : 1) * (engineState.activePowerUps.double_coins > 0 ? 2 : 1);
    const revivesAvailable =
      engineState.modifiers.hasRevive && !engineState.reviveConsumed
        ? Math.max(1, currentRevivesStock)
        : 0;

    onHudUpdate({
      phase: engineState.phase,
      mode: engineState.modifiers.mode,
      score: engineState.score,
      bestScore: engineState.bestScore,
      runCoins: engineState.runCoins,
      streak: engineState.streak,
      ringsCollected: engineState.ringsCollected,
      speedKmh: Math.round(engineState.speed * 5.2),
      altitudeMeters: Math.max(0, Math.round((b.y - WORLD.GROUND_Y) * 2.4)),
      shieldActive: b.shieldActive,
      atmosphere,
      cameraMode,
      muted: audio.isMuted(),
      awaitingFirstFlap: awaiting,
      feverGauge: Math.round(b.feverGauge),
      feverActive: b.feverActive,
      feverTimer: Number(b.feverTimer.toFixed(1)),
      dashReadyRatio: Number(dashReadyRatio.toFixed(3)),
      dashActive,
      activePowerUps: {
        slowmo: Number(engineState.activePowerUps.slowmo.toFixed(1)),
        magnet_burst: Number(engineState.activePowerUps.magnet_burst.toFixed(1)),
        double_coins: Number(engineState.activePowerUps.double_coins.toFixed(1)),
        mini_bird: Number(engineState.activePowerUps.mini_bird.toFixed(1)),
      },
      headstartActive,
      reviveTimeLeft: Number(engineState.reviveTimer.toFixed(1)),
      revivesAvailable,
      nearMisses: engineState.nearMisses,
      comboMultiplier,
      floatingEvents: floatingQueue.map(({ id, text, tone }) => ({ id, text, tone })),
      summary: engineState.summary,
    });
  };

  emitHud(true);

  let frameId = 0;
  let disposed = false;
  let lastTime = performance.now();
  let trailPreviewTimer = 0;
  let trailStepTimer = 0;
  let feverVisualIntensity = 0;
  let camRoll = 0;

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 8);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 90);
      }
    };
    frameId = window.setTimeout(poll, 8);
  };

  const updateCamera = (dt: number) => {
    const b = engineState.bird;
    const isDashing = b.dashTimer > 0 || b.headstartTimer > 0;
    const shakeMag = engineState.trauma * engineState.trauma * 0.48;
    const shakeX =
      shakeMag > 0.001
        ? (Math.sin(engineState.elapsed * 57) * 0.7 + Math.cos(engineState.elapsed * 43) * 0.3) *
          shakeMag
        : 0;
    const shakeY =
      shakeMag > 0.001
        ? (Math.cos(engineState.elapsed * 61) * 0.7 + Math.sin(engineState.elapsed * 37) * 0.3) *
          shakeMag
        : 0;

    let targetRoll = 0;

    if (engineState.phase === 'title') {
      if (shopPreviewActive) {
        // Heroic close-up framing bird cleanly on left third while Shop Drawer sits on right
        _camTargetPos.set(1.6, b.y + 0.42, 7.2);
        _camLookAt.set(2.15, b.y - 0.06, 0);
        camera.fov = damp(camera.fov, 39, 5, dt);
      } else {
        const orbitAngle = Math.sin(engineState.elapsed * 0.28) * 0.16;
        _camTargetPos.set(
          0.9 + Math.sin(orbitAngle) * 2.2,
          b.y + 0.85 + Math.cos(engineState.elapsed * 0.35) * 0.35,
          12.4 + Math.cos(orbitAngle) * 1.1
        );
        _camLookAt.set(2.3, b.y - 0.15, 0);
        camera.fov = damp(camera.fov, 46, 4, dt);
      }
    } else if (cameraMode === 'chase') {
      const boostPull = isDashing ? -1.1 : b.feverActive ? -0.45 : 0;
      _camTargetPos.set(
        b.x - 5.8 + boostPull + shakeX * 0.5,
        THREE.MathUtils.clamp(b.y + 1.35, 2.3, 12.4) + shakeY * 0.5,
        1.25
      );
      _camLookAt.set(b.x + 14.5, THREE.MathUtils.clamp(b.y - 0.25, 1.8, 11.0), 0);
      camera.fov = damp(
        camera.fov,
        54 + engineState.fovKick + (b.feverActive ? 3.5 : 0) + (isDashing ? 6 : 0),
        7.5,
        dt
      );
      targetRoll = clamp(-b.vy * 0.008, -0.09, 0.09);
    } else if (cameraMode === 'dynamic') {
      // Dynamic living angle: shifts closer & forward with expressive bank/zoom on Dash & Fever
      const lookY = THREE.MathUtils.clamp(b.y * 0.58 + 2.65, 3.4, 9.2);
      const speedLead = isDashing ? 1.45 : b.feverActive ? 0.85 : 0.35;
      const zoomZ = isDashing ? 12.6 : b.feverActive ? 13.4 : 14.2;
      const angleX = 1.6 + speedLead + Math.sin(engineState.elapsed * 0.65) * 0.32;
      _camTargetPos.set(angleX + shakeX, lookY + 0.85 + shakeY, zoomZ);
      _camLookAt.set(4.5 + speedLead * 1.15 + shakeX * 0.5, lookY - 0.15 + shakeY * 0.5, 0);

      const targetFov =
        48 +
        engineState.fovKick * 0.95 +
        (isDashing ? 7.5 : 0) +
        (b.feverActive ? 4.2 : 0) +
        (engineState.activePowerUps.slowmo > 0 ? -3.2 : 0);
      camera.fov = damp(camera.fov, targetFov, 8.5, dt);

      const dashBank = isDashing ? -0.075 : 0;
      const feverSway = b.feverActive ? Math.sin(engineState.elapsed * 3.8) * 0.032 : 0;
      targetRoll = clamp(b.vy * 0.0075 + dashBank + feverSway, -0.11, 0.11);
    } else {
      // Classic 3/4 Cinematic
      const lookY = THREE.MathUtils.clamp(b.y * 0.45 + 3.45, 3.8, 8.6);
      _camTargetPos.set(2.35 + shakeX, lookY + 0.7 + shakeY, 15.2);
      _camLookAt.set(3.85 + shakeX * 0.5, lookY - 0.1 + shakeY * 0.5, 0);
      camera.fov = damp(
        camera.fov,
        46 + engineState.fovKick * 0.65 + (b.feverActive ? 2.5 : 0),
        7,
        dt
      );
    }

    const dampK = engineState.phase === 'title' ? 4.8 : cameraMode === 'dynamic' ? 10.8 : 9.5;
    camera.position.x = damp(camera.position.x, _camTargetPos.x, dampK, dt);
    camera.position.y = damp(camera.position.y, _camTargetPos.y, dampK, dt);
    camera.position.z = damp(camera.position.z, _camTargetPos.z, dampK, dt);

    _currentLookAt.x = damp(_currentLookAt.x, _camLookAt.x, dampK + 2.0, dt);
    _currentLookAt.y = damp(_currentLookAt.y, _camLookAt.y, dampK + 2.0, dt);
    _currentLookAt.z = damp(_currentLookAt.z, _camLookAt.z, dampK + 2.0, dt);

    camRoll = damp(camRoll, targetRoll, 8.5, dt);
    camera.up.set(Math.sin(camRoll), Math.cos(camRoll), 0);
    camera.lookAt(_currentLookAt);
    camera.updateProjectionMatrix();
  };

  const tick = () => {
    if (disposed) return;

    const now = performance.now();
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    const prevDist = engineState.distance;
    const events = stepEngine(engineState, dt);
    const scrollDelta = Math.max(0, engineState.distance - prevDist);
    const b = engineState.bird;
    const isDashing = b.dashTimer > 0 || b.headstartTimer > 0;

    // Subtle trail preview emissions while inspecting items in Shop on Title Screen
    if (engineState.phase === 'title' && shopPreviewActive) {
      trailPreviewTimer += dt;
      if (trailPreviewTimer >= 0.36) {
        trailPreviewTimer = 0;
        particles.spawnFlapFeathers(b.x, b.y);
      }
    }

    // Continuous aerodynamic trail behind bird in flight
    if (engineState.phase === 'playing' && (engineState.hasFlapped || isDashing)) {
      trailStepTimer += dt;
      const interval = isDashing ? 0.026 : b.feverActive ? 0.038 : 0.072;
      if (trailStepTimer >= interval) {
        trailStepTimer = 0;
        particles.spawnTrailStep(b.x, b.y, b.feverActive, isDashing);
      }
    }

    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (ev.type === 'flap') {
        audio.playFlap();
        particles.spawnFlapFeathers(WORLD.BIRD_X, ev.y);
      } else if (ev.type === 'score') {
        audio.playScore(ev.streak, ev.perfect);
        particles.spawnScoreSparkles(ev.x, ev.y, ev.perfect);
        if (ev.streak > 0 && ev.streak % 5 === 0) {
          audio.playComboMilestone(ev.streak);
          pushFloating(`SÉRIE ×${ev.streak} !`, 'gold');
        } else if (ev.perfect) {
          pushFloating('PARFAIT !', 'emerald');
        }
      } else if (ev.type === 'goldenPipe') {
        particles.spawnScoreSparkles(ev.x, ev.y, true);
        pushFloating(`CONDUIT DORÉ +${ev.coins}`, 'gold');
      } else if (ev.type === 'ring') {
        audio.playRingPickup();
        particles.spawnScoreSparkles(ev.x, ev.y, true);
        pushFloating(`ANNEAU +${ev.coins}`, 'gold');
      } else if (ev.type === 'nearMiss') {
        audio.playNearMiss();
        particles.spawnNearMissSparks(ev.x, ev.y);
        pushFloating(`FRÔLEMENT +${ev.bonus} !`, 'cyan');
      } else if (ev.type === 'dash') {
        audio.playDash();
        particles.spawnDashBurst(ev.x, ev.y);
        pushFloating('DASH !', 'cyan');
      } else if (ev.type === 'feverStart') {
        audio.playFeverStart();
        particles.spawnFeverExplosion(ev.x, ev.y);
        pushFloating('FIÈVRE ×2 !', 'gold');
      } else if (ev.type === 'feverEnd') {
        audio.playFeverEnd();
        pushFloating('Fin de Fièvre', 'violet');
      } else if (ev.type === 'powerup') {
        const meta = POWERUP_META[ev.powerup];
        audio.playPowerUp(ev.powerup);
        particles.spawnPowerUpBurst(ev.x, ev.y, meta.hex);
        pushFloating(meta.label, meta.tone);
      } else if (ev.type === 'shieldBreak') {
        audio.playShieldBreak();
        particles.spawnShieldShatter(ev.x, ev.y);
        pushFloating('BOUCLIER !', 'cyan');
      } else if (ev.type === 'headstartEnd') {
        particles.spawnDashBurst(ev.x, ev.y);
        pushFloating('PILOTAGE LIBRE', 'cyan');
      } else if (ev.type === 'revivePrompt') {
        pushFloating('SECONDE CHANCE !', 'rose');
      } else if (ev.type === 'revive') {
        audio.playRevive();
        particles.spawnReviveBurst(ev.x, ev.y);
        pushFloating('PHÉNIX !', 'gold');
      } else if (ev.type === 'crash') {
        audio.playCrash(ev.cause);
        if (ev.cause === 'water') {
          particles.spawnWaterSplash(ev.x, WORLD.GROUND_Y);
        }
        particles.spawnCrashBurst(ev.x, ev.y);
      } else if (ev.type === 'gameover') {
        onRunComplete(ev.summary, {
          shield: engineState.shieldConsumed,
          headstart: engineState.headstartConsumed,
          revive: engineState.reviveConsumed,
        });
      }
    }

    const paused = engineState.phase === 'paused';
    const stepDt = paused ? 0 : dt;
    const stepScroll = paused ? 0 : scrollDelta;

    // Smooth environment & bloom reaction to Fever Mode (capped at 0.22 to prevent washout)
    feverVisualIntensity = damp(feverVisualIntensity, b.feverActive ? 1 : 0, 5.5, dt);
    envRig.setFeverMood?.(feverVisualIntensity);
    if (bloomPass) {
      bloomPass.strength = Math.min(0.22, 0.14 + feverVisualIntensity * 0.06 + (isDashing ? 0.02 : 0));
    }

    const speedIntensity =
      engineState.phase !== 'playing'
        ? 0
        : isDashing
          ? 1.0
          : b.feverActive
            ? 0.78
            : clamp((engineState.speed - 9.2) / 5.0, 0, 0.55);

    birdRig.update(
      b,
      engineState.elapsed,
      WORLD.GROUND_Y,
      stepDt,
      engineState.phase === 'title' && shopPreviewActive
    );
    pipePool.syncAll(engineState.pipes, engineState.elapsed);
    envRig.update(stepDt, engineState.elapsed, stepScroll);
    particles.update(stepDt, stepScroll, speedIntensity, b.feverActive);
    updateCamera(dt);

    if (!contextLost) {
      if (pendingResize) {
        applyViewportSize();
      }
      if (composer) {
        try {
          composer.render();
        } catch {
          composer.dispose();
          renderPass?.dispose();
          outputPass?.dispose();
          bloomPass?.dispose();
          presentPass?.dispose();
          composer = null;
          renderPass = null;
          outputPass = null;
          bloomPass = null;
          presentPass = null;
          renderer.render(scene, camera);
        }
      } else {
        renderer.render(scene, camera);
      }
    }

    emitHud(events.length > 0);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  };

  if (isSoftwareGl) {
    tick();
  } else {
    frameId = window.requestAnimationFrame(tick);
  }

  const applyAtmosphereInternal = (preset: AtmospherePreset) => {
    atmosphere = preset;
    envRig.applyAtmosphere(preset);
    particles.setWeatherMood(preset);
  };

  const start = (profile: PlayerProfile, modeOverride?: GameMode) => {
    shopPreviewActive = false;
    floatingQueue.length = 0;
    floatingDirty = true;

    const activeMode = modeOverride ?? profile.selectedMode ?? 'classic';
    lastSelectedMode = activeMode;
    engineState.bestScore = getModeBest(profile, activeMode);
    ownedAtmospheres =
      profile.ownedAtmospheres && profile.ownedAtmospheres.length > 0
        ? [...profile.ownedAtmospheres]
        : ['golden', 'daylight', 'dusk'];
    currentRevivesStock = profile.revives ?? 0;
    currentShieldsStock = profile.shields ?? 0;

    birdRig.applySkin(getSkinDef(profile.equippedSkin));
    pipePool.applyTheme(getPipeThemeDef(profile.equippedPipeTheme));
    particles.applyTrailFx(getTrailFxDef(profile.equippedTrail));
    if (profile.equippedAtmosphere && profile.equippedAtmosphere !== atmosphere) {
      applyAtmosphereInternal(profile.equippedAtmosphere);
    }

    startNewRun(
      engineState,
      Math.random,
      computeRunModifiers(profile, modeOverride),
      profile.level,
      profile.xp
    );

    if (engineState.bird.headstartTimer > 0) {
      audio.playDash();
      particles.spawnDashBurst(engineState.bird.x, engineState.bird.y);
      pushFloating('DÉPART FUSÉE !', 'gold');
    }

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    emitHud(true);
  };

  const flap = () => {
    if (engineState.phase === 'playing') {
      queueFlap(engineState);
    }
  };

  const dash = (): boolean => {
    const ok = triggerDashEngine(engineState);
    if (ok) {
      emitHud(true);
    }
    return ok;
  };

  const acceptRevive = (): boolean => {
    const ok = acceptReviveEngine(engineState);
    if (ok) {
      emitHud(true);
    }
    return ok;
  };

  const declineRevive = () => {
    declineReviveEngine(engineState);
    emitHud(true);
  };

  const togglePause = () => {
    if (engineState.phase === 'playing') {
      setPaused(engineState, true);
      emitHud(true);
    } else if (engineState.phase === 'paused') {
      setPaused(engineState, false);
      emitHud(true);
    }
  };

  const setPausedFn = (paused: boolean) => {
    setPaused(engineState, paused);
    emitHud(true);
  };

  const goTitle = () => {
    floatingQueue.length = 0;
    floatingDirty = true;
    returnToTitle(engineState);
    engineState.modifiers.mode = lastSelectedMode;
    engineState.bird.shieldActive = currentShieldsStock > 0;
    emitHud(true);
  };

  const setAtmosphere = (preset: AtmospherePreset) => {
    applyAtmosphereInternal(preset);
    emitHud(true);
  };

  const cycleAtmosphere = (allowed?: AtmospherePreset[]) => {
    const pool =
      allowed && allowed.length > 0
        ? allowed
        : ownedAtmospheres.length > 0
          ? ownedAtmospheres
          : ALL_ATMOSPHERES;
    const idx = pool.indexOf(atmosphere);
    const next = pool[(idx + 1) % pool.length];
    setAtmosphere(next);
  };

  const setCameraMode = (mode: CameraMode) => {
    cameraMode = mode;
    emitHud(true);
  };

  const cycleCameraMode = () => {
    const next = CAMERA_ORDER[(CAMERA_ORDER.indexOf(cameraMode) + 1) % CAMERA_ORDER.length];
    setCameraMode(next);
  };

  const toggleMute = () => {
    audio.toggleMute();
    emitHud(true);
  };

  const syncProfileAppearance = (profile: PlayerProfile) => {
    const activeMode = profile.selectedMode ?? 'classic';
    lastSelectedMode = activeMode;
    const modeBest = getModeBest(profile, activeMode);

    engineState.playerLevel = profile.level ?? 1;
    engineState.playerXp = profile.xp ?? 0;
    if (engineState.phase === 'title') {
      engineState.bestScore = modeBest;
      engineState.modifiers.mode = activeMode;
    }

    ownedAtmospheres =
      profile.ownedAtmospheres && profile.ownedAtmospheres.length > 0
        ? [...profile.ownedAtmospheres]
        : ['golden', 'daylight', 'dusk'];
    currentRevivesStock = profile.revives ?? 0;
    currentShieldsStock = profile.shields ?? 0;

    birdRig.applySkin(getSkinDef(profile.equippedSkin));
    pipePool.applyTheme(getPipeThemeDef(profile.equippedPipeTheme));
    particles.applyTrailFx(getTrailFxDef(profile.equippedTrail));
    if (profile.equippedAtmosphere && profile.equippedAtmosphere !== atmosphere) {
      applyAtmosphereInternal(profile.equippedAtmosphere);
    }

    if (engineState.phase === 'title') {
      engineState.bird.shieldActive = profile.shields > 0;
      particles.spawnFlapFeathers(engineState.bird.x, engineState.bird.y);
    }
    emitHud(true);
  };

  const previewItem = (opts: PreviewItemOptions) => {
    if (opts.skin) {
      birdRig.applySkin(getSkinDef(opts.skin));
      particles.spawnScoreSparkles(engineState.bird.x, engineState.bird.y, true);
    }
    if (opts.pipeTheme) {
      pipePool.applyTheme(getPipeThemeDef(opts.pipeTheme));
    }
    if (opts.trail) {
      particles.applyTrailFx(getTrailFxDef(opts.trail));
      particles.spawnFlapFeathers(engineState.bird.x, engineState.bird.y);
    }
    if (opts.atmosphere) {
      applyAtmosphereInternal(opts.atmosphere);
      emitHud(true);
    }
  };

  const setShopPreviewMode = (active: boolean) => {
    shopPreviewActive = active;
  };

  const playShopSound = (kind: 'purchase' | 'equip' | 'chest' | 'levelup') => {
    if (kind === 'purchase') audio.playPurchase();
    else if (kind === 'equip') audio.playEquip();
    else if (kind === 'chest') audio.playChestOpen();
    else if (kind === 'levelup') audio.playLevelUp();
  };

  const dispose = () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    resizeObserver.disconnect();
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
    composer?.dispose();
    renderPass?.dispose();
    outputPass?.dispose();
    bloomPass?.dispose();
    presentPass?.dispose();
    renderPass = null;
    birdRig.dispose();
    pipePool.dispose();
    envRig.dispose();
    particles.dispose();
    textures.dispose();
    envTarget.dispose();
    audio.dispose();
    renderer.dispose();
  };

  return {
    start,
    flap,
    dash,
    acceptRevive,
    declineRevive,
    togglePause,
    setPaused: setPausedFn,
    goTitle,
    setAtmosphere,
    cycleAtmosphere,
    setCameraMode,
    cycleCameraMode,
    toggleCameraMode: cycleCameraMode,
    toggleMute,
    syncProfileAppearance,
    previewItem,
    setShopPreviewMode,
    playShopSound,
    getPhase: () => engineState.phase,
    dispose,
  };
}
