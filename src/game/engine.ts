import { computeLevelProgression, computeRunXp } from './shop';
import type {
  ActivePowerUps,
  BirdState,
  GameEventType,
  GameMode,
  GamePhase,
  MedalTier,
  PipeData,
  PowerUpType,
  RunModifiers,
  RunSummary,
} from './types';

export const WORLD = {
  GROUND_Y: 0.25,
  CEILING_Y: 12.2,
  BIRD_X: 0,
  BIRD_START_Y: 6.4,
  BIRD_RADIUS: 0.44,
  PIPE_RADIUS: 1.05,
  PIPE_COLLAR_RADIUS: 1.24,
  PIPE_COLLAR_HEIGHT: 0.72,
  PIPE_SPACING: 10.6,
  FIRST_PIPE_X: 16.2,
  PIPE_DESPAWN_X: -18.0,
  PIPE_COUNT: 8,
  GRAVITY: -26.5,
  FLAP_VELOCITY: 9.6,
  MAX_FALL_SPEED: -14.8,
  BASE_SPEED: 7.4,
  MAX_SPEED: 11.6,
  BASE_GAP: 4.55,
  MIN_GAP: 3.35,
  GAP_MIN_Y: 3.3,
  GAP_MAX_Y: 8.8,
  UPDRAFT_GRACE_DURATION: 2.25,
  FLAP_BUFFER_WINDOW: 0.12,
  HITSTOP_DURATION: 0.058,
  DYING_DURATION: 0.62,
  DASH_DURATION: 0.28,
  DASH_SPEED_MULT: 2.15,
  DASH_INVULN_DURATION: 0.36,
  DASH_PERFECT_CD_REDUCTION: 0.7,
  FEVER_GRAVITY_MULT: 0.9,
  NEAR_MISS_MARGIN: 0.42,
  HEADSTART_DURATION: 2.6,
  HEADSTART_SPEED_MULT: 2.4,
  HEADSTART_EXIT_INVULN: 1.2,
  REVIVE_PROMPT_DURATION: 4.0,
  REVIVE_INVULN_DURATION: 2.2,
  POWERUP_SLOWMO_DURATION: 5.5,
  POWERUP_SLOWMO_SCALE: 0.66,
  POWERUP_MAGNET_DURATION: 7.5,
  POWERUP_MAGNET_RADIUS: 6.5,
  POWERUP_DOUBLE_COINS_DURATION: 8.0,
  POWERUP_MINI_DURATION: 7.5,
  MINI_BIRD_SCALE: 0.72,
} as const;

const POWERUP_TYPES: readonly PowerUpType[] = [
  'slowmo',
  'magnet_burst',
  'double_coins',
  'mini_bird',
  'shield_orb',
];

export const DEFAULT_MODIFIERS: RunModifiers = {
  magnetRadius: 0,
  coinMultiplier: 1,
  gapBonus: 0,
  hasShield: false,
  feverGainMult: 1,
  feverDuration: 6.0,
  dashCooldown: 5.0,
  luckBonus: 0,
  headstartPipes: 0,
  hasRevive: false,
  mode: 'classic',
  skinPerk: 'none',
};

export interface EngineState {
  phase: GamePhase;
  elapsed: number;
  runTime: number;
  distance: number;
  speed: number;
  score: number;
  bestScore: number;
  runCoins: number;
  pipesCleared: number;
  ringsCollected: number;
  streak: number;
  bestStreak: number;
  nearMisses: number;
  dashesUsed: number;
  feversTriggered: number;
  powerUpsCollected: number;
  hasFlapped: boolean;
  flapBufferTimer: number;
  hitstopTimer: number;
  dyingTimer: number;
  reviveTimer: number;
  trauma: number;
  fovKick: number;
  crashCause: 'pipe' | 'water' | 'none';
  shieldConsumed: boolean;
  headstartConsumed: boolean;
  reviveConsumed: boolean;
  activePowerUps: ActivePowerUps;
  playerLevel: number;
  playerXp: number;
  modifiers: RunModifiers;
  runRng: (() => number) | null;
  pendingEvents: GameEventType[];
  nextPipeId: number;
  bird: BirdState;
  pipes: PipeData[];
  summary: RunSummary | null;
}

export interface DifficultyProfile {
  speed: number;
  gapHeight: number;
  verticalSpan: number;
  movingChance: number;
  moveAmplitude: number;
}

export function createEmptyActivePowerUps(): ActivePowerUps {
  return {
    slowmo: 0,
    magnet_burst: 0,
    double_coins: 0,
    mini_bird: 0,
  };
}

export function computeDifficulty(
  pipesCleared: number,
  gapBonus = 0,
  mode: GameMode = 'classic'
): DifficultyProfile {
  const t = Math.min(1, pipesCleared / 36);
  const baseSpeed = WORLD.BASE_SPEED + (WORLD.MAX_SPEED - WORLD.BASE_SPEED) * (1 - Math.pow(1 - t, 1.45));
  const modeSpeedMult = mode === 'turbo' ? 1.32 : mode === 'zen' ? 0.88 : 1.0;
  const speed = baseSpeed * modeSpeedMult;

  const baseGap = WORLD.BASE_GAP - (WORLD.BASE_GAP - WORLD.MIN_GAP) * Math.min(1, pipesCleared / 32);
  const gapHeight = clamp(baseGap + gapBonus, 2.95, 5.85);
  const verticalSpan = 1.8 + 2.6 * Math.min(1, pipesCleared / 16);

  const movingThreshold = mode === 'turbo' ? 2 : mode === 'zen' ? 14 : 6;
  let movingChance = 0;
  let moveAmplitude = 0;
  if (pipesCleared >= movingThreshold) {
    const offset = pipesCleared - movingThreshold;
    if (mode === 'turbo') {
      movingChance = Math.min(0.65, 0.24 + offset * 0.025);
      moveAmplitude = Math.min(1.25, 0.5 + offset * 0.032);
    } else if (mode === 'zen') {
      movingChance = Math.min(0.35, 0.14 + offset * 0.015);
      moveAmplitude = Math.min(0.85, 0.35 + offset * 0.02);
    } else {
      movingChance = Math.min(0.55, 0.18 + offset * 0.022);
      moveAmplitude = Math.min(1.15, 0.45 + offset * 0.03);
    }
  }

  return { speed, gapHeight, verticalSpan, movingChance, moveAmplitude };
}

export function computeMedal(score: number): MedalTier {
  if (score >= 65) return 'diamond';
  if (score >= 40) return 'platinum';
  if (score >= 22) return 'gold';
  if (score >= 10) return 'silver';
  if (score >= 4) return 'bronze';
  return 'none';
}

export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createInitialBird(
  shieldActive = false,
  modifiers: RunModifiers = DEFAULT_MODIFIERS
): BirdState {
  return {
    x: WORLD.BIRD_X,
    y: WORLD.BIRD_START_Y,
    vy: 0,
    pitch: 0,
    roll: 0,
    wingPhase: 0,
    wingBoost: 0,
    squashX: 1,
    squashY: 1,
    hitFlash: 0,
    tumbleVel: 0,
    shieldActive,
    invulnTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashMaxCooldown: Math.max(1.5, modifiers.dashCooldown),
    feverActive: false,
    feverGauge: 0,
    feverTimer: 0,
    feverDuration: Math.max(3, modifiers.feverDuration),
    scale: 1,
    headstartTimer: 0,
  };
}

export function createPipe(
  id: number,
  x: number,
  prevGapY: number,
  pipesIndex: number,
  rng: () => number,
  gapBonus = 0,
  mode: GameMode = 'classic',
  luckBonus = 0
): PipeData {
  const diff = computeDifficulty(pipesIndex, gapBonus, mode);
  const halfGap = diff.gapHeight * 0.5;
  const minY = Math.max(WORLD.GAP_MIN_Y, WORLD.GROUND_Y + halfGap + 1.35);
  const maxY = Math.min(WORLD.GAP_MAX_Y, WORLD.CEILING_Y - halfGap - 1.25);

  const maxStep = Math.min(diff.verticalSpan, 3.3);
  const rawTarget = prevGapY + (rng() * 2 - 1) * maxStep;
  const baseGapY = clamp(rawTarget, minY, maxY);

  const movingThreshold = mode === 'turbo' ? 2 : mode === 'zen' ? 14 : 6;
  const moving = pipesIndex >= movingThreshold && rng() < diff.movingChance;
  const safeAmp = Math.min(
    diff.moveAmplitude,
    Math.max(0, baseGapY - minY - 0.15),
    Math.max(0, maxY - baseGapY - 0.15)
  );
  const actualMoving = moving && safeAmp >= 0.35;

  const goldenChance = clamp(0.12 + luckBonus, 0.12, 0.55);
  const golden = pipesIndex >= 1 && rng() < goldenChance;

  const hasRing = golden || (pipesIndex >= 1 && (pipesIndex % 2 === 1 || rng() < 0.38));
  const ringOffset = hasRing ? (rng() * 2 - 1) * Math.min(0.7, diff.gapHeight * 0.18) : 0;

  const powerupChance = clamp(0.2 + luckBonus * 0.35, 0.2, 0.48);
  const hasPowerup = pipesIndex >= 2 && rng() < powerupChance;
  const powerupType = POWERUP_TYPES[Math.floor(rng() * POWERUP_TYPES.length)] ?? 'slowmo';
  const powerupOffsetX = hasPowerup ? -WORLD.PIPE_SPACING * (0.42 + rng() * 0.12) : 0;
  const desiredOrbY = (prevGapY + baseGapY) * 0.5 + (rng() * 2 - 1) * 0.85;
  const clampedOrbY = clamp(desiredOrbY, WORLD.GROUND_Y + 1.65, WORLD.CEILING_Y - 1.5);
  const powerupOffsetY = hasPowerup ? clampedOrbY - baseGapY : 0;

  const moveSpeed = actualMoving ? 1.15 + rng() * 0.55 : 0;
  const movePhase = rng() * Math.PI * 2;
  const initialGapY = actualMoving ? baseGapY + Math.sin(movePhase) * safeAmp : baseGapY;

  return {
    id,
    x,
    gapY: initialGapY,
    baseGapY,
    gapHeight: diff.gapHeight,
    passed: false,
    moving: actualMoving,
    moveAmplitude: actualMoving ? safeAmp : 0,
    moveSpeed,
    movePhase,
    golden,
    nearMissed: false,
    ring: {
      active: hasRing,
      collected: false,
      offsetX: 0,
      offsetY: ringOffset,
      spin: rng() * Math.PI * 2,
    },
    powerup: {
      active: hasPowerup,
      collected: false,
      type: powerupType,
      offsetX: powerupOffsetX,
      offsetY: powerupOffsetY,
      spin: rng() * Math.PI * 2,
    },
  };
}

export function createInitialState(bestScore = 0, rng: () => number = Math.random): EngineState {
  const pipes: PipeData[] = [];
  let prevY: number = WORLD.BIRD_START_Y;
  for (let i = 0; i < WORLD.PIPE_COUNT; i++) {
    const pipe = createPipe(i + 1, WORLD.FIRST_PIPE_X + i * WORLD.PIPE_SPACING, prevY, i, rng);
    pipes.push(pipe);
    prevY = pipe.baseGapY;
  }

  return {
    phase: 'title',
    elapsed: 0,
    runTime: 0,
    distance: 0,
    speed: WORLD.BASE_SPEED,
    score: 0,
    bestScore,
    runCoins: 0,
    pipesCleared: 0,
    ringsCollected: 0,
    streak: 0,
    bestStreak: 0,
    nearMisses: 0,
    dashesUsed: 0,
    feversTriggered: 0,
    powerUpsCollected: 0,
    hasFlapped: false,
    flapBufferTimer: 0,
    hitstopTimer: 0,
    dyingTimer: 0,
    reviveTimer: 0,
    trauma: 0,
    fovKick: 0,
    crashCause: 'none',
    shieldConsumed: false,
    headstartConsumed: false,
    reviveConsumed: false,
    activePowerUps: createEmptyActivePowerUps(),
    playerLevel: 1,
    playerXp: 0,
    modifiers: { ...DEFAULT_MODIFIERS },
    runRng: null,
    pendingEvents: [],
    nextPipeId: WORLD.PIPE_COUNT + 1,
    bird: createInitialBird(false, DEFAULT_MODIFIERS),
    pipes,
    summary: null,
  };
}

export function startNewRun(
  state: EngineState,
  rng: () => number = Math.random,
  modifiers: Partial<RunModifiers> = DEFAULT_MODIFIERS,
  playerLevel = state.playerLevel,
  playerXp = state.playerXp
): void {
  const resolvedModifiers: RunModifiers = {
    ...DEFAULT_MODIFIERS,
    ...modifiers,
  };

  const useSeededDaily =
    resolvedModifiers.mode === 'daily' &&
    typeof resolvedModifiers.dailySeed === 'number' &&
    Number.isFinite(resolvedModifiers.dailySeed);

  const activeRng = useSeededDaily ? createSeededRng(resolvedModifiers.dailySeed!) : rng;
  state.runRng = useSeededDaily ? activeRng : null;

  const initialDiff = computeDifficulty(0, resolvedModifiers.gapBonus, resolvedModifiers.mode);

  state.phase = 'playing';
  state.runTime = 0;
  state.distance = 0;
  state.speed = initialDiff.speed;
  state.score = 0;
  state.runCoins = 0;
  state.pipesCleared = 0;
  state.ringsCollected = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.nearMisses = 0;
  state.dashesUsed = 0;
  state.feversTriggered = 0;
  state.powerUpsCollected = 0;
  state.hasFlapped = false;
  state.flapBufferTimer = 0;
  state.hitstopTimer = 0;
  state.dyingTimer = 0;
  state.reviveTimer = 0;
  state.trauma = 0;
  state.fovKick = 0;
  state.crashCause = 'none';
  state.shieldConsumed = false;
  state.headstartConsumed = false;
  state.reviveConsumed = false;
  state.activePowerUps = createEmptyActivePowerUps();
  state.playerLevel = Math.max(1, Math.floor(playerLevel));
  state.playerXp = Math.max(0, Math.floor(playerXp));
  state.modifiers = resolvedModifiers;
  state.pendingEvents = [];
  state.summary = null;
  state.bird = createInitialBird(resolvedModifiers.hasShield, resolvedModifiers);

  if (resolvedModifiers.headstartPipes > 0) {
    state.bird.headstartTimer = WORLD.HEADSTART_DURATION;
    state.bird.invulnTimer = WORLD.HEADSTART_DURATION + WORLD.HEADSTART_EXIT_INVULN;
    state.headstartConsumed = true;
    state.hasFlapped = true;
    state.fovKick = 5.5;
  }

  state.pipes = [];
  let prevY: number = WORLD.BIRD_START_Y;
  for (let i = 0; i < WORLD.PIPE_COUNT; i++) {
    const pipe = createPipe(
      state.nextPipeId++,
      WORLD.FIRST_PIPE_X + i * WORLD.PIPE_SPACING,
      prevY,
      i,
      activeRng,
      resolvedModifiers.gapBonus,
      resolvedModifiers.mode,
      resolvedModifiers.luckBonus
    );
    state.pipes.push(pipe);
    prevY = pipe.baseGapY;
  }
}

export function queueFlap(state: EngineState): void {
  if (state.phase !== 'playing') return;
  if (state.bird.headstartTimer > 0) return;
  state.flapBufferTimer = WORLD.FLAP_BUFFER_WINDOW;
}

export function triggerDash(state: EngineState): boolean {
  if (state.phase !== 'playing') return false;
  if (
    state.bird.dashCooldown > 0 ||
    state.bird.dashTimer > 0 ||
    state.bird.headstartTimer > 0
  ) {
    return false;
  }

  state.hasFlapped = true;
  state.bird.dashTimer = WORLD.DASH_DURATION;
  state.bird.dashMaxCooldown = Math.max(1.5, state.modifiers.dashCooldown);
  state.bird.dashCooldown = state.bird.dashMaxCooldown;
  state.bird.invulnTimer = Math.max(state.bird.invulnTimer, WORLD.DASH_INVULN_DURATION);
  state.bird.vy *= 0.25;
  state.bird.squashX = 1.28;
  state.bird.squashY = 0.78;
  state.fovKick = Math.min(8.5, state.fovKick + 4.8);
  state.trauma = Math.max(state.trauma, 0.22);
  state.dashesUsed += 1;
  state.pendingEvents.push({ type: 'dash', x: state.bird.x, y: state.bird.y });
  return true;
}

export function acceptRevive(state: EngineState): boolean {
  if (
    state.phase !== 'revive_prompt' ||
    state.reviveConsumed ||
    !state.modifiers.hasRevive
  ) {
    return false;
  }

  state.reviveConsumed = true;
  state.reviveTimer = 0;
  state.crashCause = 'none';

  // Find safe altitude from nearest threat/upcoming pipe
  let safeY: number = WORLD.BIRD_START_Y;
  let nearestDist = Infinity;
  for (let i = 0; i < state.pipes.length; i++) {
    const p = state.pipes[i];
    if (p.x >= state.bird.x - 1.8) {
      const dist = Math.abs(p.x - state.bird.x);
      if (dist < nearestDist) {
        nearestDist = dist;
        safeY = p.gapY;
      }
    }
    // Clear immediate collision threat on pipes right at the bird
    if (p.x > state.bird.x - 2.2 && p.x < state.bird.x + 2.6) {
      p.passed = true;
    }
  }
  safeY = clamp(safeY, WORLD.GROUND_Y + 2.2, WORLD.CEILING_Y - 2.0);

  state.bird.y = safeY;
  state.bird.vy = 4.2;
  state.bird.pitch = 0.24;
  state.bird.roll = 0;
  state.bird.tumbleVel = 0;
  state.bird.hitFlash = 0.6;
  state.bird.invulnTimer = WORLD.REVIVE_INVULN_DURATION;
  state.bird.squashX = 0.88;
  state.bird.squashY = 1.15;
  state.flapBufferTimer = 0;
  state.hitstopTimer = 0;
  state.dyingTimer = 0;
  state.trauma = 0.45;
  state.fovKick = 3.6;
  state.phase = 'playing';
  state.pendingEvents.push({ type: 'revive', x: state.bird.x, y: state.bird.y });
  return true;
}

export function declineRevive(state: EngineState): void {
  if (state.phase !== 'revive_prompt') return;
  state.reviveTimer = 0;
  finalizeGameOver(state, state.pendingEvents);
}

export function setPaused(state: EngineState, paused: boolean): void {
  if (paused && state.phase === 'playing') {
    state.phase = 'paused';
  } else if (!paused && state.phase === 'paused') {
    state.phase = 'playing';
  }
}

export function returnToTitle(state: EngineState, rng: () => number = Math.random): void {
  const best = state.bestScore;
  const level = state.playerLevel;
  const xp = state.playerXp;
  const fresh = createInitialState(best, rng);
  fresh.playerLevel = level;
  fresh.playerXp = xp;
  Object.assign(state, fresh);
}

export function checkPipeCollision(bird: BirdState, pipe: PipeData): boolean {
  const halfGap = pipe.gapHeight * 0.5;
  const topLipY = pipe.gapY + halfGap;
  const bottomLipY = pipe.gapY - halfGap;
  const dx = Math.abs(bird.x - pipe.x);
  const r = WORLD.BIRD_RADIUS * (bird.scale > 0 ? bird.scale : 1);

  if (dx > WORLD.PIPE_COLLAR_RADIUS + r) {
    return false;
  }

  const collarHalfX = WORLD.PIPE_COLLAR_RADIUS;
  const shaftHalfX = WORLD.PIPE_RADIUS;

  if (
    circleIntersectsRect(
      bird.x,
      bird.y,
      r,
      pipe.x - collarHalfX,
      bottomLipY - WORLD.PIPE_COLLAR_HEIGHT,
      pipe.x + collarHalfX,
      bottomLipY
    )
  ) {
    return true;
  }
  if (
    circleIntersectsRect(
      bird.x,
      bird.y,
      r,
      pipe.x - shaftHalfX,
      -5,
      pipe.x + shaftHalfX,
      bottomLipY - WORLD.PIPE_COLLAR_HEIGHT
    )
  ) {
    return true;
  }
  if (
    circleIntersectsRect(
      bird.x,
      bird.y,
      r,
      pipe.x - collarHalfX,
      topLipY,
      pipe.x + collarHalfX,
      topLipY + WORLD.PIPE_COLLAR_HEIGHT
    )
  ) {
    return true;
  }
  if (
    circleIntersectsRect(
      bird.x,
      bird.y,
      r,
      pipe.x - shaftHalfX,
      topLipY + WORLD.PIPE_COLLAR_HEIGHT,
      pipe.x + shaftHalfX,
      24
    )
  ) {
    return true;
  }

  return false;
}

export function stepEngine(
  state: EngineState,
  rawDt: number,
  rng: () => number = Math.random
): GameEventType[] {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  const events: GameEventType[] =
    state.pendingEvents.length > 0 ? state.pendingEvents.splice(0) : [];
  const activeRng = state.runRng ?? rng;

  state.trauma = Math.max(0, state.trauma - dt * 1.9);
  state.fovKick = damp(state.fovKick, 0, 7.5, dt);
  state.bird.hitFlash = Math.max(0, state.bird.hitFlash - dt * 6.5);
  state.bird.squashX = damp(state.bird.squashX, 1, 12, dt);
  state.bird.squashY = damp(state.bird.squashY, 1, 12, dt);

  if (state.phase === 'paused' || state.phase === 'gameover') {
    return events;
  }

  state.elapsed += dt;

  if (state.phase === 'title') {
    stepTitleAutopilot(state, dt, rng);
    return events;
  }

  if (state.phase === 'revive_prompt') {
    state.reviveTimer = Math.max(0, state.reviveTimer - dt);
    if (state.reviveTimer <= 0) {
      finalizeGameOver(state, events);
    }
    return events;
  }

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return events;
  }

  if (state.phase === 'dying') {
    state.dyingTimer -= dt;
    state.bird.vy = Math.max(WORLD.MAX_FALL_SPEED, state.bird.vy + WORLD.GRAVITY * dt);
    state.bird.y = Math.max(
      WORLD.GROUND_Y + WORLD.BIRD_RADIUS * 0.4,
      state.bird.y + state.bird.vy * dt
    );
    state.bird.pitch = damp(state.bird.pitch, -1.35, 6, dt);
    state.bird.roll += state.bird.tumbleVel * dt;
    state.bird.wingPhase += dt * 4.0;

    if (state.dyingTimer <= 0) {
      if (state.modifiers.hasRevive && !state.reviveConsumed) {
        state.phase = 'revive_prompt';
        state.reviveTimer = WORLD.REVIVE_PROMPT_DURATION;
        events.push({ type: 'revivePrompt', timeLeft: state.reviveTimer });
      } else {
        finalizeGameOver(state, events);
      }
    }
    return events;
  }

  // Active playing state
  state.runTime += dt;

  // Tick invulnerability
  if (state.bird.invulnTimer > 0) {
    state.bird.invulnTimer = Math.max(0, state.bird.invulnTimer - dt);
  }

  // Tick active power-up timers
  if (state.activePowerUps.slowmo > 0) {
    state.activePowerUps.slowmo = Math.max(0, state.activePowerUps.slowmo - dt);
  }
  if (state.activePowerUps.magnet_burst > 0) {
    state.activePowerUps.magnet_burst = Math.max(0, state.activePowerUps.magnet_burst - dt);
  }
  if (state.activePowerUps.double_coins > 0) {
    state.activePowerUps.double_coins = Math.max(0, state.activePowerUps.double_coins - dt);
  }
  if (state.activePowerUps.mini_bird > 0) {
    state.activePowerUps.mini_bird = Math.max(0, state.activePowerUps.mini_bird - dt);
    state.bird.scale = WORLD.MINI_BIRD_SCALE;
  } else {
    state.bird.scale = damp(state.bird.scale, 1, 10, dt);
    if (Math.abs(1 - state.bird.scale) < 0.005) state.bird.scale = 1;
  }

  // Tick Fever timer
  if (state.bird.feverActive) {
    state.bird.feverTimer = Math.max(0, state.bird.feverTimer - dt);
    state.bird.feverGauge =
      state.bird.feverDuration > 0
        ? (state.bird.feverTimer / state.bird.feverDuration) * 100
        : 0;
    if (state.bird.feverTimer <= 0) {
      state.bird.feverActive = false;
      state.bird.feverGauge = 0;
      events.push({ type: 'feverEnd', x: state.bird.x, y: state.bird.y });
    }
  }

  // Tick Dash timer & cooldown
  const isDashing = state.bird.dashTimer > 0;
  if (isDashing) {
    state.bird.dashTimer = Math.max(0, state.bird.dashTimer - dt);
  } else if (state.bird.dashCooldown > 0) {
    state.bird.dashCooldown = Math.max(0, state.bird.dashCooldown - dt);
  }

  // Tick Headstart timer
  const wasHeadstart = state.bird.headstartTimer > 0;
  if (wasHeadstart) {
    state.bird.headstartTimer = Math.max(0, state.bird.headstartTimer - dt);
    if (state.bird.headstartTimer <= 0) {
      state.bird.invulnTimer = Math.max(state.bird.invulnTimer, WORLD.HEADSTART_EXIT_INVULN);
      state.bird.vy = clamp(state.bird.vy, 0, 3.5);
      events.push({ type: 'headstartEnd', x: state.bird.x, y: state.bird.y });
    }
  }
  const isHeadstart = state.bird.headstartTimer > 0;

  const diff = computeDifficulty(
    state.pipesCleared,
    state.modifiers.gapBonus,
    state.modifiers.mode
  );
  state.speed = damp(state.speed, diff.speed, 3.2, dt);

  const timeScale = state.activePowerUps.slowmo > 0 ? WORLD.POWERUP_SLOWMO_SCALE : 1.0;
  const horizontalSpeed =
    state.speed *
    (isHeadstart
      ? WORLD.HEADSTART_SPEED_MULT
      : isDashing
        ? WORLD.DASH_SPEED_MULT
        : timeScale);

  state.distance += horizontalSpeed * dt;

  // Input buffer flap execution (ignored during headstart autopilot)
  if (!isHeadstart && state.flapBufferTimer > 0) {
    state.flapBufferTimer = 0;
    state.hasFlapped = true;
    state.bird.vy = WORLD.FLAP_VELOCITY;
    state.bird.wingBoost = 1.0;
    state.bird.squashX = 0.86;
    state.bird.squashY = 1.18;
    state.fovKick = Math.min(4.2, state.fovKick + 1.45);
    events.push({ type: 'flap', y: state.bird.y });
  }

  const birdRadius = WORLD.BIRD_RADIUS * state.bird.scale;

  // Vertical bird kinematics
  if (isHeadstart) {
    let targetY: number = WORLD.BIRD_START_Y;
    let nearestX = Infinity;
    for (let i = 0; i < state.pipes.length; i++) {
      const p = state.pipes[i];
      if (p.x > state.bird.x - 1.2 && p.x < nearestX) {
        nearestX = p.x;
        targetY = p.gapY;
      }
    }
    const prevY = state.bird.y;
    state.bird.y = damp(state.bird.y, targetY, 9.5, dt);
    state.bird.vy = (state.bird.y - prevY) / Math.max(dt, 0.001);
    state.bird.wingPhase += dt * 24.0;
    state.fovKick = damp(state.fovKick, 4.8, 6, dt);
  } else if (isDashing) {
    state.bird.vy = damp(state.bird.vy, 0, 18, dt);
    state.bird.y += state.bird.vy * dt;
    state.bird.wingPhase += dt * 24.0;
  } else if (!state.hasFlapped && state.runTime < WORLD.UPDRAFT_GRACE_DURATION) {
    const hoverTarget = WORLD.BIRD_START_Y + Math.sin(state.runTime * 3.1) * 0.28;
    const hoverVy = (hoverTarget - state.bird.y) * 5.5;
    state.bird.vy = damp(state.bird.vy, hoverVy, 8, dt);
    state.bird.y += state.bird.vy * dt;
    state.bird.wingPhase += dt * 11.5;
  } else {
    const effectiveGravity = state.bird.feverActive
      ? WORLD.GRAVITY * WORLD.FEVER_GRAVITY_MULT
      : WORLD.GRAVITY;
    state.bird.vy = Math.max(WORLD.MAX_FALL_SPEED, state.bird.vy + effectiveGravity * dt);
    state.bird.y += state.bird.vy * dt;
    const wingRate = state.bird.vy > 0 ? 18.5 : 8.5;
    state.bird.wingPhase += dt * (wingRate + state.bird.wingBoost * 10);
  }

  state.bird.wingBoost = Math.max(0, state.bird.wingBoost - dt * 3.6);

  if (state.bird.y > WORLD.CEILING_Y - birdRadius) {
    state.bird.y = WORLD.CEILING_Y - birdRadius;
    if (state.bird.vy > 0) state.bird.vy = 0;
  }

  const targetPitch = isDashing || isHeadstart
    ? clamp(state.bird.vy * 0.04, -0.25, 0.25)
    : clamp(state.bird.vy * 0.088, -1.18, 0.52);
  state.bird.pitch = damp(state.bird.pitch, targetPitch, state.bird.vy > 0 ? 14 : 6.5, dt);
  state.bird.roll = damp(state.bird.roll, Math.sin(state.runTime * 2.2) * 0.06, 5, dt);

  const effectiveMagnetRadius =
    state.activePowerUps.magnet_burst > 0
      ? Math.max(state.modifiers.magnetRadius, WORLD.POWERUP_MAGNET_RADIUS)
      : state.modifiers.magnetRadius;

  let rightmostX = -Infinity;
  let rightmostGapY: number = WORLD.BIRD_START_Y;
  for (let i = 0; i < state.pipes.length; i++) {
    const p = state.pipes[i];
    p.x -= horizontalSpeed * dt;
    if (p.moving) {
      p.movePhase += dt * p.moveSpeed * timeScale;
      p.gapY = p.baseGapY + Math.sin(p.movePhase) * p.moveAmplitude;
    }

    if (p.ring.active && !p.ring.collected) {
      p.ring.spin += dt * 2.6;
      if (effectiveMagnetRadius > 0) {
        const ringWorldX = p.x + p.ring.offsetX;
        const ringWorldY = p.gapY + p.ring.offsetY;
        const dx = state.bird.x - ringWorldX;
        const dy = state.bird.y - ringWorldY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.01 && dist < effectiveMagnetRadius) {
          const pull = (state.activePowerUps.magnet_burst > 0 ? 17.5 : 12.5) * dt;
          p.ring.offsetX += (dx / dist) * pull;
          p.ring.offsetY += (dy / dist) * pull;
        }
      }
    }

    if (p.powerup.active && !p.powerup.collected) {
      p.powerup.spin += dt * 3.1;
      if (effectiveMagnetRadius > 0) {
        const orbWorldX = p.x + p.powerup.offsetX;
        const orbWorldY = p.gapY + p.powerup.offsetY;
        const dx = state.bird.x - orbWorldX;
        const dy = state.bird.y - orbWorldY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.01 && dist < effectiveMagnetRadius) {
          const pull = (state.activePowerUps.magnet_burst > 0 ? 17.5 : 12.5) * dt;
          p.powerup.offsetX += (dx / dist) * pull;
          p.powerup.offsetY += (dy / dist) * pull;
        }
      }
    }

    if (p.x > rightmostX) {
      rightmostX = p.x;
      rightmostGapY = p.baseGapY;
    }
  }

  for (let i = 0; i < state.pipes.length; i++) {
    const p = state.pipes[i];
    if (p.x < WORLD.PIPE_DESPAWN_X) {
      const spawnIndex = state.pipesCleared + state.pipes.length;
      const recycled = createPipe(
        state.nextPipeId++,
        rightmostX + WORLD.PIPE_SPACING,
        rightmostGapY,
        spawnIndex,
        activeRng,
        state.modifiers.gapBonus,
        state.modifiers.mode,
        state.modifiers.luckBonus
      );
      state.pipes[i] = recycled;
      rightmostX = recycled.x;
      rightmostGapY = recycled.baseGapY;
    }
  }

  for (let i = 0; i < state.pipes.length; i++) {
    const p = state.pipes[i];

    // Power-up orb collection
    if (p.powerup.active && !p.powerup.collected) {
      const orbWorldX = p.x + p.powerup.offsetX;
      const orbWorldY = p.gapY + p.powerup.offsetY;
      const dx = state.bird.x - orbWorldX;
      const dy = state.bird.y - orbWorldY;
      if (dx * dx + dy * dy <= 1.28 * 1.28) {
        p.powerup.collected = true;
        state.powerUpsCollected += 1;
        applyPowerUp(state, p.powerup.type);
        state.fovKick = Math.min(6.0, state.fovKick + 2.0);
        events.push({ type: 'powerup', powerup: p.powerup.type, x: orbWorldX, y: orbWorldY });
      }
    }

    // Golden Wind-Ring collection
    if (p.ring.active && !p.ring.collected) {
      const ringWorldX = p.x + p.ring.offsetX;
      const ringWorldY = p.gapY + p.ring.offsetY;
      const dx = state.bird.x - ringWorldX;
      const dy = state.bird.y - ringWorldY;
      if (dx * dx + dy * dy <= 1.28 * 1.28) {
        p.ring.collected = true;
        state.ringsCollected += 1;
        const scoreBonus = state.bird.feverActive ? 4 : 2;
        state.score += scoreBonus;
        const earned = Math.round(12 * getEffectiveCoinMultiplier(state));
        state.runCoins += earned;
        if (state.score > state.bestScore) state.bestScore = state.score;
        state.fovKick = Math.min(5.0, state.fovKick + 2.2);
        events.push({ type: 'ring', x: ringWorldX, y: ringWorldY, bonus: scoreBonus, coins: earned });
        addFeverGauge(state, 14, events);
      }
    }

    // Pipe collision (with Shield absorption!)
    const hitPipe = checkPipeCollision(state.bird, p);
    if (state.bird.invulnTimer <= 0 && hitPipe) {
      if (state.bird.shieldActive) {
        state.bird.shieldActive = false;
        if (state.modifiers.hasShield) state.shieldConsumed = true;
        state.bird.invulnTimer = 1.45;
        state.bird.vy = Math.max(state.bird.vy, 5.4);
        state.bird.hitFlash = 0.85;
        state.hitstopTimer = 0.04;
        state.trauma = 0.72;
        events.push({ type: 'shieldBreak', x: state.bird.x, y: state.bird.y });
      } else {
        triggerCrash(state, 'pipe', events);
        return events;
      }
    }

    // Near-Miss detection (grazing top or bottom lip without collision)
    if (
      !p.nearMissed &&
      !hitPipe &&
      !isHeadstart &&
      Math.abs(p.x - state.bird.x) <= WORLD.PIPE_RADIUS * 0.9
    ) {
      const clearance = p.gapHeight * 0.5 - Math.abs(state.bird.y - p.gapY) - birdRadius;
      if (clearance >= 0 && clearance <= WORLD.NEAR_MISS_MARGIN) {
        triggerNearMiss(state, p, events);
      }
    }

    // Pipe pass scoring
    if (!p.passed && p.x < state.bird.x - WORLD.PIPE_RADIUS * 0.45) {
      p.passed = true;
      state.pipesCleared += 1;

      if (!p.nearMissed && !hitPipe && !isHeadstart) {
        const clearance = p.gapHeight * 0.5 - Math.abs(state.bird.y - p.gapY) - birdRadius;
        if (clearance >= 0 && clearance <= WORLD.NEAR_MISS_MARGIN) {
          triggerNearMiss(state, p, events);
        }
      }

      const centerOffset = Math.abs(state.bird.y - p.gapY);
      const perfect = centerOffset <= p.gapHeight * 0.24;
      if (perfect) {
        state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        if (state.bird.dashCooldown > 0) {
          state.bird.dashCooldown = Math.max(
            0,
            state.bird.dashCooldown - WORLD.DASH_PERFECT_CD_REDUCTION
          );
        }
      } else {
        state.streak = 0;
      }

      const basePipeScore = 1 + (perfect && state.modifiers.skinPerk === 'score' ? 1 : 0);
      const scoreGain = state.bird.feverActive ? basePipeScore * 2 : basePipeScore;
      state.score += scoreGain;

      const baseCoins = perfect ? 4 : 2;
      const goldenMult = p.golden ? 3 : 1;
      const earned = Math.round(baseCoins * goldenMult * getEffectiveCoinMultiplier(state));
      state.runCoins += earned;
      if (state.score > state.bestScore) state.bestScore = state.score;

      events.push({
        type: 'score',
        score: state.score,
        streak: state.streak,
        perfect,
        coins: earned,
        x: p.x,
        y: p.gapY,
      });

      if (p.golden) {
        events.push({
          type: 'goldenPipe',
          x: p.x,
          y: p.gapY,
          bonus: scoreGain,
          coins: earned,
        });
      }

      if (perfect) {
        addFeverGauge(state, 16, events);
      }
    }
  }

  // Water / ground collision
  if (state.bird.y <= WORLD.GROUND_Y + birdRadius) {
    state.bird.y = WORLD.GROUND_Y + birdRadius;
    if (state.bird.invulnTimer > 0) {
      state.bird.vy = Math.max(state.bird.vy, 3.2);
    } else if (state.bird.shieldActive) {
      state.bird.shieldActive = false;
      if (state.modifiers.hasShield) state.shieldConsumed = true;
      state.bird.invulnTimer = 1.45;
      state.bird.vy = WORLD.FLAP_VELOCITY * 0.95;
      state.bird.hitFlash = 0.85;
      state.trauma = 0.68;
      events.push({ type: 'shieldBreak', x: state.bird.x, y: state.bird.y });
    } else {
      triggerCrash(state, 'water', events);
    }
  }

  return events;
}

function getEffectiveCoinMultiplier(state: EngineState): number {
  const feverMult = state.bird.feverActive ? 2 : 1;
  const doubleCoinsMult = state.activePowerUps.double_coins > 0 ? 2 : 1;
  return state.modifiers.coinMultiplier * feverMult * doubleCoinsMult;
}

function addFeverGauge(state: EngineState, baseAmount: number, events: GameEventType[]): void {
  if (state.bird.feverActive) return;
  const gain = baseAmount * state.modifiers.feverGainMult;
  state.bird.feverGauge = Math.min(100, state.bird.feverGauge + gain);

  if (state.bird.feverGauge >= 100) {
    state.bird.feverActive = true;
    state.bird.feverGauge = 100;
    state.bird.feverDuration = Math.max(3, state.modifiers.feverDuration);
    state.bird.feverTimer = state.bird.feverDuration;
    state.feversTriggered += 1;
    state.fovKick = Math.min(7.5, state.fovKick + 3.2);
    state.trauma = Math.max(state.trauma, 0.3);
    events.push({
      type: 'feverStart',
      x: state.bird.x,
      y: state.bird.y,
      duration: state.bird.feverDuration,
    });
  }
}

function triggerNearMiss(state: EngineState, pipe: PipeData, events: GameEventType[]): void {
  pipe.nearMissed = true;
  state.nearMisses += 1;
  const scoreBonus = state.bird.feverActive ? 4 : 2;
  state.score += scoreBonus;
  const earned = Math.round(6 * getEffectiveCoinMultiplier(state));
  state.runCoins += earned;
  if (state.score > state.bestScore) state.bestScore = state.score;
  state.fovKick = Math.min(6.5, state.fovKick + 1.8);
  events.push({
    type: 'nearMiss',
    x: pipe.x,
    y: state.bird.y,
    bonus: scoreBonus,
    coins: earned,
  });
  addFeverGauge(state, 18, events);
}

function applyPowerUp(state: EngineState, type: PowerUpType): void {
  switch (type) {
    case 'slowmo':
      state.activePowerUps.slowmo = WORLD.POWERUP_SLOWMO_DURATION;
      break;
    case 'magnet_burst':
      state.activePowerUps.magnet_burst = WORLD.POWERUP_MAGNET_DURATION;
      break;
    case 'double_coins':
      state.activePowerUps.double_coins = WORLD.POWERUP_DOUBLE_COINS_DURATION;
      break;
    case 'mini_bird':
      state.activePowerUps.mini_bird = WORLD.POWERUP_MINI_DURATION;
      state.bird.scale = WORLD.MINI_BIRD_SCALE;
      break;
    case 'shield_orb':
      state.bird.shieldActive = true;
      break;
  }
}

function stepTitleAutopilot(state: EngineState, dt: number, rng: () => number): void {
  const cruiseSpeed = WORLD.BASE_SPEED * 0.72;
  state.distance += cruiseSpeed * dt;

  let targetY = WORLD.BIRD_START_Y + Math.sin(state.elapsed * 1.8) * 0.5;
  let nearestX = Infinity;
  for (let i = 0; i < state.pipes.length; i++) {
    const p = state.pipes[i];
    p.x -= cruiseSpeed * dt;
    if (p.ring.active) p.ring.spin += dt * 2.2;
    if (p.powerup.active) p.powerup.spin += dt * 2.8;
    if (p.x > state.bird.x - 1.5 && p.x < nearestX) {
      nearestX = p.x;
      targetY = p.gapY + Math.sin(state.elapsed * 2.4) * 0.22;
    }
  }

  let rightmostX = -Infinity;
  let rightmostGapY: number = WORLD.BIRD_START_Y;
  for (const p of state.pipes) {
    if (p.x > rightmostX) {
      rightmostX = p.x;
      rightmostGapY = p.baseGapY;
    }
  }
  for (let i = 0; i < state.pipes.length; i++) {
    if (state.pipes[i].x < WORLD.PIPE_DESPAWN_X) {
      const next = createPipe(
        state.nextPipeId++,
        rightmostX + WORLD.PIPE_SPACING,
        rightmostGapY,
        0,
        rng
      );
      state.pipes[i] = next;
      rightmostX = next.x;
      rightmostGapY = next.baseGapY;
    }
  }

  const prevY = state.bird.y;
  state.bird.y = damp(state.bird.y, targetY, 3.2, dt);
  state.bird.vy = (state.bird.y - prevY) / Math.max(dt, 0.001);
  state.bird.pitch = damp(state.bird.pitch, clamp(state.bird.vy * 0.09, -0.35, 0.35), 6, dt);
  state.bird.roll = damp(state.bird.roll, Math.sin(state.elapsed * 1.4) * 0.12, 4, dt);
  state.bird.wingPhase += dt * 11.2;
}

function triggerCrash(
  state: EngineState,
  cause: 'pipe' | 'water',
  events: GameEventType[]
): void {
  state.phase = 'dying';
  state.crashCause = cause;
  state.hitstopTimer = WORLD.HITSTOP_DURATION;
  state.dyingTimer = WORLD.DYING_DURATION;
  state.trauma = 1.0;
  state.bird.hitFlash = 1.0;
  state.bird.vy = cause === 'water' ? 4.2 : 3.4;
  state.bird.tumbleVel = cause === 'pipe' ? 7.5 : 4.2;
  state.bird.squashX = 1.24;
  state.bird.squashY = 0.76;
  state.bird.dashTimer = 0;
  events.push({ type: 'crash', x: state.bird.x, y: state.bird.y, cause });
}

function finalizeGameOver(state: EngineState, events: GameEventType[]): void {
  const isNewRecord = state.score > 0 && state.score >= state.bestScore;
  const xpEarned = computeRunXp({
    pipesCleared: state.pipesCleared,
    ringsCollected: state.ringsCollected,
    nearMisses: state.nearMisses,
    feversTriggered: state.feversTriggered,
    powerUpsCollected: state.powerUpsCollected,
    bestStreak: state.bestStreak,
    mode: state.modifiers.mode,
  });
  const levelProg = computeLevelProgression(state.playerLevel, state.playerXp, xpEarned);

  const summary: RunSummary = {
    score: state.score,
    bestScore: state.bestScore,
    mode: state.modifiers.mode,
    pipesCleared: state.pipesCleared,
    ringsCollected: state.ringsCollected,
    coinsEarned: state.runCoins,
    bestStreak: state.bestStreak,
    distanceMeters: Math.round(state.distance * 1.8),
    nearMisses: state.nearMisses,
    dashesUsed: state.dashesUsed,
    feversTriggered: state.feversTriggered,
    powerUpsCollected: state.powerUpsCollected,
    xpEarned,
    levelBefore: state.playerLevel,
    levelAfter: levelProg.level,
    leveledUp: levelProg.leveledUp,
    levelUpBonusCoins: levelProg.levelUpBonusCoins,
    medal: computeMedal(state.score),
    isNewRecord,
    cause: state.crashCause,
  };
  state.summary = summary;
  state.phase = 'gameover';
  events.push({ type: 'gameover', summary });
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function circleIntersectsRect(
  cx: number,
  cy: number,
  r: number,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): boolean {
  const nearestX = clamp(cx, minX, maxX);
  const nearestY = clamp(cy, minY, maxY);
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < r * r;
}
