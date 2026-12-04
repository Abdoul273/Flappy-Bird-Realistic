import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD,
  acceptRevive,
  checkPipeCollision,
  computeDifficulty,
  computeMedal,
  createInitialState,
  createSeededRng,
  declineRevive,
  queueFlap,
  returnToTitle,
  setPaused,
  startNewRun,
  stepEngine,
  triggerDash,
} from './engine';
import { computeRunModifiers, createDefaultProfile } from './shop';

test('opening grace period survives >2s without input and eventually hits water when idle', () => {
  const rng = createSeededRng(42);
  const state = createInitialState(0, rng);
  startNewRun(state, rng);

  // Simulate 2.05 seconds with zero input
  for (let i = 0; i < 41; i++) {
    stepEngine(state, 0.05, rng);
  }
  assert.equal(state.phase, 'playing', 'Bird should survive first 2s without input');
  assert.ok(state.bird.y > WORLD.GROUND_Y + 2, 'Bird stays aloft during opening updraft');

  // Continue without input for another 3.5 seconds — gravity must bring bird down to water
  let crashed = false;
  for (let i = 0; i < 80; i++) {
    const events = stepEngine(state, 0.05, rng);
    if (events.some((e) => e.type === 'crash')) crashed = true;
    if ((state.phase as string) === 'gameover') break;
  }
  assert.equal(crashed, true, 'Idle player must eventually crash after grace period');
  assert.equal(state.phase as string, 'gameover', 'Dying transition must settle into gameover');
  assert.ok(state.summary !== null, 'Frozen run summary must be populated on gameover');
});

test('flap impulse launches bird upward and sets squash/stretch', () => {
  const rng = createSeededRng(7);
  const state = createInitialState(0, rng);
  startNewRun(state, rng);

  queueFlap(state);
  const events = stepEngine(state, 0.016, rng);

  assert.equal(events.some((e) => e.type === 'flap'), true);
  assert.equal(state.hasFlapped, true);
  assert.ok(state.bird.vy > WORLD.FLAP_VELOCITY * 0.85);
  assert.ok(state.bird.squashY > 1.0);
});

test('pipe collision detects collar and shaft hits accurately while leaving gap clear', () => {
  const rng = createSeededRng(99);
  const state = createInitialState(0, rng);
  startNewRun(state, rng);

  const pipe = state.pipes[0];
  pipe.x = WORLD.BIRD_X;
  pipe.gapY = 6.0;
  pipe.gapHeight = 4.2;

  // Center of gap: safe
  state.bird.y = 6.0;
  assert.equal(checkPipeCollision(state.bird, pipe), false);

  // Touching top collar lip: collision
  state.bird.y = 6.0 + 2.1 - WORLD.BIRD_RADIUS * 0.5;
  assert.equal(checkPipeCollision(state.bird, pipe), true);

  // Touching bottom shaft: collision
  state.bird.y = 1.5;
  assert.equal(checkPipeCollision(state.bird, pipe), true);
});

test('passing a pipe awards score, updates bestScore, and collects golden ring bonus', () => {
  const rng = createSeededRng(123);
  const state = createInitialState(0, rng);
  startNewRun(state, rng);

  const pipe = state.pipes[0];
  pipe.x = 0.2;
  pipe.gapY = 6.4;
  pipe.ring.active = true;
  pipe.ring.collected = false;
  pipe.ring.offsetY = 0;

  state.bird.y = 6.4;
  state.hasFlapped = true;
  state.bird.vy = 0;

  let scored = false;
  let ringPicked = false;
  for (let i = 0; i < 12; i++) {
    state.bird.vy = 0;
    state.bird.y = 6.4;
    const events = stepEngine(state, 0.03, rng);
    if (events.some((e) => e.type === 'score')) scored = true;
    if (events.some((e) => e.type === 'ring')) ringPicked = true;
  }

  assert.equal(ringPicked, true, 'Golden ring inside gap should be collected');
  assert.equal(scored, true, 'Passing pipe center should award score');
  assert.equal(state.score, 3, '1 point for pipe + 2 bonus for golden ring');
  assert.equal(state.bestScore, 3);
  assert.equal(state.pipesCleared, 1);
});

test('difficulty ramp scales speed up and gap down monotonically', () => {
  const early = computeDifficulty(0);
  const mid = computeDifficulty(12);
  const late = computeDifficulty(36);

  assert.ok(mid.speed > early.speed);
  assert.ok(late.speed > mid.speed);
  assert.ok(mid.gapHeight < early.gapHeight);
  assert.ok(late.gapHeight < mid.gapHeight);
  assert.equal(early.movingChance, 0);
  assert.ok(mid.movingChance > 0);
});

test('pause freezes simulation and medal tiers match thresholds', () => {
  const rng = createSeededRng(55);
  const state = createInitialState(0, rng);
  startNewRun(state, rng);

  setPaused(state, true);
  assert.equal(state.phase, 'paused');
  const distBefore = state.distance;
  stepEngine(state, 0.05, rng);
  assert.equal(state.distance, distBefore, 'Paused engine must not advance distance');

  setPaused(state, false);
  assert.equal(state.phase, 'playing');

  returnToTitle(state, rng);
  assert.equal(state.phase, 'title');

  assert.equal(computeMedal(0), 'none');
  assert.equal(computeMedal(4), 'bronze');
  assert.equal(computeMedal(12), 'silver');
  assert.equal(computeMedal(24), 'gold');
  assert.equal(computeMedal(42), 'platinum');
});

test('active shield absorbs a pipe hit and grants brief invulnerability', () => {
  const rng = createSeededRng(33);
  const state = createInitialState(0, rng);
  startNewRun(state, rng, {
    magnetRadius: 0,
    coinMultiplier: 1,
    gapBonus: 0,
    hasShield: true,
  });

  assert.equal(state.bird.shieldActive, true);
  const pipe = state.pipes[0];
  pipe.x = WORLD.BIRD_X;
  pipe.gapY = 6.0;
  pipe.gapHeight = 4.0;
  state.hasFlapped = true;
  state.bird.y = 1.6; // Directly inside bottom pipe shaft

  const events = stepEngine(state, 0.016, rng);
  assert.equal(events.some((e) => e.type === 'shieldBreak'), true);
  assert.equal(state.phase, 'playing', 'Shield must save bird from crashing');
  assert.equal(state.bird.shieldActive, false);
  assert.equal(state.shieldConsumed, true);
  assert.ok(state.bird.invulnTimer > 1.0);
});

test('magnet upgrade pulls nearby golden ring and coin multiplier boosts earnings', () => {
  const rng = createSeededRng(17);
  const state = createInitialState(0, rng);
  startNewRun(state, rng, {
    magnetRadius: 4.4,
    coinMultiplier: 2,
    gapBonus: 0.36,
    hasShield: false,
  });

  const pipe = state.pipes[0];
  pipe.x = 2.6;
  pipe.gapY = 6.4;
  pipe.ring.active = true;
  pipe.ring.collected = false;
  pipe.ring.offsetX = 0;
  pipe.ring.offsetY = 1.4; // Above bird, out of normal touch range without magnet

  state.hasFlapped = true;
  state.bird.y = 6.4;

  let collected = false;
  for (let i = 0; i < 14; i++) {
    state.bird.y = 6.4;
    state.bird.vy = 0;
    const events = stepEngine(state, 0.03, rng);
    if (events.some((e) => e.type === 'ring')) collected = true;
  }

  assert.equal(collected, true, 'Magnet should pull ring into bird capture radius');
  assert.ok(state.runCoins >= 24, '2x coin multiplier should award at least 24 coins for ring');
});

test('diamond medal triggers at score >= 65', () => {
  assert.equal(computeMedal(64), 'platinum');
  assert.equal(computeMedal(65), 'diamond');
  assert.equal(computeMedal(120), 'diamond');
});

test('aerial dash boosts speed, cancels gravity, grants invulnerability, and perfect pass reduces cooldown', () => {
  const rng = createSeededRng(201);
  const state = createInitialState(0, rng);
  startNewRun(state, rng, { dashCooldown: 4.5 });

  state.hasFlapped = true;
  state.bird.vy = -8.0;
  const distBefore = state.distance;

  assert.equal(triggerDash(state), true, 'Dash should succeed when ready');
  assert.equal(triggerDash(state), false, 'Dash cannot retrigger while active');
  assert.equal(state.dashesUsed, 1);
  assert.ok(state.bird.dashTimer > 0.25);
  assert.ok(state.bird.invulnTimer >= WORLD.DASH_INVULN_DURATION);
  assert.equal(state.bird.dashCooldown, 4.5);

  const events = stepEngine(state, 0.05, rng);
  assert.equal(events.some((e) => e.type === 'dash'), true, 'Dash event must be emitted');
  const distDelta = state.distance - distBefore;
  assert.ok(
    distDelta > WORLD.BASE_SPEED * 0.05 * 1.9,
    'Dash should significantly accelerate horizontal travel'
  );
  assert.ok(Math.abs(state.bird.vy) < 2.0, 'Dash must damp vertical velocity toward 0');

  // Let dash finish
  for (let i = 0; i < 8; i++) {
    stepEngine(state, 0.05, rng);
  }
  assert.equal(state.bird.dashTimer, 0);
  const cdBeforePerfect = state.bird.dashCooldown;
  assert.ok(cdBeforePerfect > 1.0);

  // Trigger a perfect pipe pass and verify cooldown drops by ~0.7s
  const pipe = state.pipes[0];
  pipe.x = -0.35;
  pipe.gapY = 6.4;
  pipe.passed = false;
  pipe.ring.active = false;
  pipe.powerup.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;

  stepEngine(state, 0.02, rng);
  assert.equal(pipe.passed, true);
  assert.ok(
    cdBeforePerfect - state.bird.dashCooldown >= 0.68,
    'Perfect pipe pass should reduce remaining dash cooldown by 0.7s'
  );
});

test('fever mode activates at 100 gauge, doubles score/coins, reduces gravity, and ends cleanly', () => {
  const rng = createSeededRng(303);
  const state = createInitialState(0, rng);
  startNewRun(state, rng, { feverGainMult: 1.5, feverDuration: 3.5 });

  state.hasFlapped = true;
  state.bird.feverGauge = 80;

  // Pass a pipe perfectly (+16 * 1.5 = +24 -> 100 -> Fever!)
  const p0 = state.pipes[0];
  p0.x = -0.35;
  p0.gapY = 6.4;
  p0.passed = false;
  p0.golden = false;
  p0.ring.active = false;
  p0.powerup.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;

  const startEvents = stepEngine(state, 0.02, rng);
  assert.equal(state.bird.feverActive, true, 'Fever should trigger at 100 gauge');
  assert.equal(state.feversTriggered, 1);
  assert.equal(startEvents.some((e) => e.type === 'feverStart'), true);

  // During Fever, pipe score & coins are doubled
  const scoreBefore = state.score;
  const coinsBefore = state.runCoins;
  const p1 = state.pipes[1];
  p1.x = -0.35;
  p1.gapY = 6.4;
  p1.passed = false;
  p1.golden = false;
  p1.ring.active = false;
  p1.powerup.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;

  stepEngine(state, 0.02, rng);
  assert.equal(state.score - scoreBefore, 2, 'Fever doubles pipe score (1 -> 2)');
  assert.equal(state.runCoins - coinsBefore, 8, 'Fever doubles perfect pipe coins (4 -> 8)');

  // Gravity check: during Fever vy drops by 0.9 * GRAVITY * dt
  state.bird.vy = 0;
  state.bird.y = 7.0;
  // Move pipes away so no collision
  for (const p of state.pipes) p.x = 50;
  stepEngine(state, 0.05, rng);
  const expectedVy = WORLD.GRAVITY * WORLD.FEVER_GRAVITY_MULT * 0.05;
  assert.ok(Math.abs(state.bird.vy - expectedVy) < 0.01, 'Fever reduces gravity by 10%');

  // Drain remaining fever timer
  let ended = false;
  for (let i = 0; i < 90; i++) {
    state.bird.y = 7.0;
    state.bird.vy = 0;
    const evs = stepEngine(state, 0.05, rng);
    if (evs.some((e) => e.type === 'feverEnd')) {
      ended = true;
      break;
    }
  }
  assert.equal(ended, true, 'Fever must emit feverEnd when timer expires');
  assert.equal(state.bird.feverActive, false);
  assert.equal(state.bird.feverGauge, 0);
});

test('near-miss awards bonus score, coins, and fever gauge without triggering collision', () => {
  const rng = createSeededRng(404);
  const state = createInitialState(0, rng);
  startNewRun(state, rng);

  const pipe = state.pipes[0];
  pipe.x = 0.05;
  pipe.gapY = 6.0;
  pipe.gapHeight = 4.4;
  pipe.passed = false;
  pipe.nearMissed = false;
  pipe.ring.active = false;
  pipe.powerup.active = false;

  // Clearance = halfGap (2.2) - offset - BIRD_RADIUS (0.44) = 0.20 (<= 0.42, > 0)
  const offset = 2.2 - WORLD.BIRD_RADIUS - 0.2;
  state.hasFlapped = true;
  state.bird.y = pipe.gapY + offset;
  state.bird.vy = 0;

  assert.equal(checkPipeCollision(state.bird, pipe), false);
  const events = stepEngine(state, 0.016, rng);

  assert.equal(events.some((e) => e.type === 'nearMiss'), true);
  assert.equal(state.nearMisses, 1);
  assert.equal(state.score, 2);
  assert.equal(state.runCoins, 6);
  assert.equal(state.bird.feverGauge, 18);
});

test('in-flight power-ups apply slowmo, magnet_burst, double_coins, mini_bird, and shield_orb', () => {
  const rng = createSeededRng(505);
  const state = createInitialState(0, rng);
  startNewRun(state, rng, { magnetRadius: 0, hasShield: false });
  state.hasFlapped = true;

  // Test mini_bird + reduced hitbox
  const p0 = state.pipes[0];
  p0.x = 0.2;
  p0.gapY = 6.4;
  p0.gapHeight = 4.2;
  p0.powerup = { active: true, collected: false, type: 'mini_bird', offsetX: 0, offsetY: 0, spin: 0 };
  p0.ring.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;

  const evMini = stepEngine(state, 0.016, rng);
  assert.equal(evMini.some((e) => e.type === 'powerup' && e.powerup === 'mini_bird'), true);
  assert.equal(state.bird.scale, WORLD.MINI_BIRD_SCALE);
  assert.equal(state.powerUpsCollected, 1);

  // Verify hitbox shrunk: position that would clip at scale=1 is clear at scale=0.72
  const testPipe = { ...p0, x: WORLD.BIRD_X, gapY: 6.0, gapHeight: 4.0 };
  const edgeY = 6.0 + 2.0 - WORLD.BIRD_RADIUS * 0.85; // inside normal radius, outside 0.72 radius
  const normalBird = { ...state.bird, y: edgeY, scale: 1 };
  const miniBird = { ...state.bird, y: edgeY, scale: WORLD.MINI_BIRD_SCALE };
  assert.equal(checkPipeCollision(normalBird, testPipe), true);
  assert.equal(checkPipeCollision(miniBird, testPipe), false);

  // Test slowmo reduces distance per tick
  const p1 = state.pipes[1];
  p1.x = 0.2;
  p1.gapY = 6.4;
  p1.powerup = { active: true, collected: false, type: 'slowmo', offsetX: 0, offsetY: 0, spin: 0 };
  p1.ring.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;
  stepEngine(state, 0.016, rng);
  assert.ok(state.activePowerUps.slowmo > 5.0);
  const dBefore = state.distance;
  stepEngine(state, 0.05, rng);
  assert.ok(state.distance - dBefore < WORLD.BASE_SPEED * 0.05 * 0.8);

  // Test shield_orb activates shield without consuming inventory shield
  const p2 = state.pipes[2];
  p2.x = 0.2;
  p2.gapY = 6.4;
  p2.powerup = { active: true, collected: false, type: 'shield_orb', offsetX: 0, offsetY: 0, spin: 0 };
  p2.ring.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;
  stepEngine(state, 0.016, rng);
  assert.equal(state.bird.shieldActive, true);
  assert.equal(state.shieldConsumed, false);

  // Test double_coins & magnet_burst
  const p3 = state.pipes[3];
  p3.x = 0.2;
  p3.gapY = 6.4;
  p3.powerup = { active: true, collected: false, type: 'double_coins', offsetX: 0, offsetY: 0, spin: 0 };
  p3.ring.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;
  stepEngine(state, 0.016, rng);
  assert.ok(state.activePowerUps.double_coins > 7.0);

  const p4 = state.pipes[4];
  p4.x = 0.2;
  p4.gapY = 6.4;
  p4.powerup = { active: true, collected: false, type: 'magnet_burst', offsetX: 0, offsetY: 0, spin: 0 };
  p4.ring.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;
  stepEngine(state, 0.016, rng);
  assert.ok(state.activePowerUps.magnet_burst > 7.0);
});

test('golden pipe awards 3x coins and emits goldenPipe event', () => {
  const rng = createSeededRng(606);
  const state = createInitialState(0, rng);
  startNewRun(state, rng);
  state.hasFlapped = true;

  const pipe = state.pipes[0];
  pipe.x = -0.35;
  pipe.gapY = 6.4;
  pipe.golden = true;
  pipe.passed = false;
  pipe.ring.active = false;
  pipe.powerup.active = false;
  state.bird.y = 6.4;
  state.bird.vy = 0;

  const events = stepEngine(state, 0.02, rng);
  assert.equal(events.some((e) => e.type === 'goldenPipe'), true);
  assert.equal(state.runCoins, 12, 'Perfect golden pipe = 4 * 3 = 12 coins');
});

test('headstart autopilots invincibly at high speed, scores pipes, and exits cleanly', () => {
  const rng = createSeededRng(707);
  const state = createInitialState(0, rng);
  startNewRun(state, rng, { headstartPipes: 5 });

  assert.equal(state.headstartConsumed, true);
  assert.equal(state.bird.headstartTimer, WORLD.HEADSTART_DURATION);
  assert.equal(triggerDash(state), false, 'Dash is disabled during headstart');

  let ended = false;
  for (let i = 0; i < 65; i++) {
    const events = stepEngine(state, 0.05, rng);
    if (events.some((e) => e.type === 'headstartEnd')) {
      ended = true;
      break;
    }
  }

  assert.equal(ended, true, 'Headstart must emit headstartEnd after 2.6s');
  assert.equal(state.phase, 'playing');
  assert.ok(state.pipesCleared >= 2, 'Headstart should safely clear pipes on autopilot');
  assert.ok(state.bird.invulnTimer >= 1.0, 'Headstart exit grants grace invulnerability');
});

test('revive_prompt triggers on fatal crash when revive available, supports accept and decline', () => {
  const rng = createSeededRng(808);
  const state = createInitialState(0, rng);
  startNewRun(state, rng, { hasRevive: true }, 2, 10);

  // Force fatal pipe collision
  state.hasFlapped = true;
  const pipe = state.pipes[0];
  pipe.x = WORLD.BIRD_X;
  pipe.gapY = 7.0;
  pipe.gapHeight = 4.0;
  state.bird.y = 1.5;

  let prompted = false;
  for (let i = 0; i < 30; i++) {
    const evs = stepEngine(state, 0.05, rng);
    if (evs.some((e) => e.type === 'revivePrompt')) {
      prompted = true;
      break;
    }
  }
  assert.equal(prompted, true, 'Fatal crash with revive enters revive_prompt');
  assert.equal(state.phase, 'revive_prompt');
  assert.ok(state.reviveTimer > 3.5);

  // Accept revive
  assert.equal(acceptRevive(state), true);
  assert.equal(state.phase, 'playing');
  assert.equal(state.reviveConsumed, true);
  assert.equal(state.bird.invulnTimer, WORLD.REVIVE_INVULN_DURATION);
  assert.equal(state.bird.vy, 4.2);

  const afterAccept = stepEngine(state, 0.016, rng);
  assert.equal(afterAccept.some((e) => e.type === 'revive'), true);

  // Second fatal crash cannot revive again -> goes to gameover
  state.bird.invulnTimer = 0;
  state.bird.y = WORLD.GROUND_Y;
  for (let i = 0; i < 30; i++) {
    stepEngine(state, 0.05, rng);
    if (state.phase === 'gameover') break;
  }
  assert.equal(state.phase, 'gameover');
  assert.ok(state.summary !== null);
  assert.equal(state.summary!.levelBefore, 2);

  // Test declineRevive flow
  const state2 = createInitialState(0, createSeededRng(809));
  startNewRun(state2, createSeededRng(809), { hasRevive: true });
  state2.hasFlapped = true;
  state2.bird.y = WORLD.GROUND_Y;
  for (let i = 0; i < 30; i++) {
    stepEngine(state2, 0.05);
    if (state2.phase === 'revive_prompt') break;
  }
  assert.equal(state2.phase, 'revive_prompt');
  declineRevive(state2);
  assert.equal(state2.phase, 'gameover');
  assert.ok(state2.summary !== null);
  const drainEvents = stepEngine(state2, 0.016);
  assert.equal(drainEvents.some((e) => e.type === 'gameover'), true);
});

test('game modes adjust speed, moving thresholds, gaps, and daily determinism', () => {
  const classicEarly = computeDifficulty(2, 0, 'classic');
  const turboEarly = computeDifficulty(2, 0, 'turbo');
  const zenMid = computeDifficulty(10, 0.55, 'zen');

  assert.ok(turboEarly.speed > classicEarly.speed * 1.3, 'Turbo is +32% faster');
  assert.ok(turboEarly.movingChance > 0, 'Turbo allows moving pipes from 3rd conduit (index 2)');
  assert.equal(classicEarly.movingChance, 0, 'Classic has no moving pipes at index 2');
  assert.equal(zenMid.movingChance, 0, 'Zen has no moving pipes before 14th conduit');
  assert.ok(zenMid.speed < computeDifficulty(10, 0, 'classic').speed, 'Zen is slower');
  assert.ok(zenMid.gapHeight > computeDifficulty(10, 0, 'classic').gapHeight, 'Zen gap is wider');

  // Daily mode determinism via dailySeed
  const profile = createDefaultProfile();
  const dailyMods = computeRunModifiers(profile, 'daily', Date.UTC(2026, 11, 3));
  const sA = createInitialState(0);
  const sB = createInitialState(0);
  startNewRun(sA, Math.random, dailyMods);
  startNewRun(sB, Math.random, dailyMods);

  assert.deepEqual(
    sA.pipes.map((p) => ({ gapY: p.baseGapY, golden: p.golden, pu: p.powerup.type })),
    sB.pipes.map((p) => ({ gapY: p.baseGapY, golden: p.golden, pu: p.powerup.type })),
    'Daily mode must produce identical pipe sequence for the same dailySeed'
  );
});

test('slowmo transitions do not cause phase jumps on moving pipes', () => {
  const rng = createSeededRng(909);
  const state = createInitialState(0, rng);
  startNewRun(state, rng);
  state.hasFlapped = true;
  state.elapsed = 120; // Large elapsed time where multiplying elapsed by timeScale would cause a huge jump

  const pipe = state.pipes[0];
  pipe.x = 20;
  pipe.moving = true;
  pipe.baseGapY = 6.0;
  pipe.moveAmplitude = 1.0;
  pipe.moveSpeed = 1.6;
  pipe.movePhase = 0.5;
  pipe.gapY = pipe.baseGapY + Math.sin(pipe.movePhase) * pipe.moveAmplitude;

  const yBefore = pipe.gapY;
  state.activePowerUps.slowmo = WORLD.POWERUP_SLOWMO_DURATION;
  state.bird.y = 6.4;
  state.bird.vy = 0;
  stepEngine(state, 0.016, rng);
  const yAfterSlowmoOn = pipe.gapY;
  assert.ok(
    Math.abs(yAfterSlowmoOn - yBefore) < 0.05,
    'Activating slowmo must not teleport moving pipes vertically'
  );

  // Deactivate slowmo and verify continuity again
  state.activePowerUps.slowmo = 0;
  state.bird.y = 6.4;
  state.bird.vy = 0;
  stepEngine(state, 0.016, rng);
  assert.ok(
    Math.abs(pipe.gapY - yAfterSlowmoOn) < 0.05,
    'Expiring slowmo must not teleport moving pipes vertically'
  );
});
