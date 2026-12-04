import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ATMOSPHERE_ITEMS,
  BIRD_SKINS,
  DAILY_STREAK_REWARDS,
  GAME_MODES,
  HEADSTART_PRICE,
  MAX_HEADSTART_STOCK,
  MAX_REVIVE_STOCK,
  MAX_SHIELD_STOCK,
  MISSIONS,
  MYSTERY_CHEST_PRICE,
  PIPE_THEMES,
  REVIVE_PRICE,
  SHIELD_PRICE,
  TRAIL_FX,
  UPGRADES,
  applyRunCompletion,
  buyOrEquipAtmosphere,
  buyOrEquipPipeTheme,
  buyOrEquipSkin,
  buyOrEquipTrail,
  buyUpgrade,
  canClaimDailyReward,
  claimDailyMission,
  claimDailyReward,
  claimMission,
  computeLevelProgression,
  computeRunModifiers,
  computeRunXp,
  countUnclaimedRewards,
  createDefaultProfile,
  getDailyMissions,
  getDailySeed,
  getDayKey,
  getPilotRankTitle,
  getXpForLevel,
  isDailyMissionClaimable,
  isMissionClaimable,
  migrateProfile,
  openMysteryChest,
  setSelectedMode,
  toggleUseHeadstart,
} from './shop';
import type { RunSummary } from './types';

function makeSummary(overrides: Partial<RunSummary> = {}): RunSummary {
  return {
    score: 10,
    bestScore: 10,
    mode: 'classic',
    pipesCleared: 8,
    ringsCollected: 2,
    coinsEarned: 40,
    bestStreak: 3,
    distanceMeters: 180,
    nearMisses: 2,
    dashesUsed: 3,
    feversTriggered: 1,
    powerUpsCollected: 2,
    xpEarned: 0,
    levelBefore: 1,
    levelAfter: 1,
    leveledUp: false,
    levelUpBonusCoins: 0,
    medal: 'bronze',
    isNewRecord: true,
    cause: 'pipe',
    ...overrides,
  };
}

test('catalog exposes expected counts for skins, pipes, trails, worlds, upgrades, modes, and missions', () => {
  assert.equal(BIRD_SKINS.length, 12);
  assert.equal(PIPE_THEMES.length, 8);
  assert.equal(TRAIL_FX.length, 8);
  assert.equal(ATMOSPHERE_ITEMS.length, 6);
  assert.equal(UPGRADES.length, 9);
  assert.equal(GAME_MODES.length, 4);
  assert.equal(MISSIONS.length, 16);
});

test('daily 7-day streak grants escalating coins and bonus shield on day 7, resetting if a day is missed', () => {
  let profile = createDefaultProfile(0);
  const dayMs = 24 * 60 * 60 * 1000;
  const baseDay = Date.parse('2026-12-01T10:00:00.000Z');

  for (let i = 0; i < 7; i += 1) {
    const now = baseDay + i * dayMs;
    assert.equal(canClaimDailyReward(profile, now), true);
    const res = claimDailyReward(profile, now);
    assert.equal(res.ok, true);
    assert.equal(res.streakDay, i + 1);
    assert.equal(res.reward, DAILY_STREAK_REWARDS[i]);
    assert.equal(res.bonusShield, i === 6);
    profile = res.profile;

    // Duplicate claim on the same day must be rejected
    const dup = claimDailyReward(profile, now + 60_000);
    assert.equal(dup.ok, false);
  }

  assert.equal(profile.dailyStreak, 7);
  assert.equal(profile.shields, 1);

  // Day 8 wraps back to day 1 cleanly
  const wrapRes = claimDailyReward(profile, baseDay + 7 * dayMs);
  assert.equal(wrapRes.ok, true);
  assert.equal(wrapRes.streakDay, 1);
  assert.equal(wrapRes.reward, DAILY_STREAK_REWARDS[0]);

  // Missing a day resets streak to day 1
  const missedRes = claimDailyReward(wrapRes.profile, baseDay + 10 * dayMs);
  assert.equal(missedRes.ok, true);
  assert.equal(missedRes.streakDay, 1);
});

test('buying and equipping bird skins, pipe themes, trails, and atmospheres deducts coins accurately', () => {
  let profile = { ...createDefaultProfile(0), coins: 1200 };

  const skinRes = buyOrEquipSkin(profile, 'kingfisher');
  assert.equal(skinRes.ok, true);
  assert.equal(skinRes.bought, true);
  assert.equal(skinRes.profile.coins, 1110);
  assert.equal(skinRes.profile.equippedSkin, 'kingfisher');
  profile = skinRes.profile;

  // Re-equipping owned canary is free
  const equipFree = buyOrEquipSkin(profile, 'canary');
  assert.equal(equipFree.ok, true);
  assert.equal(equipFree.bought, false);
  assert.equal(equipFree.profile.coins, 1110);

  // Buy pipe theme, trail, and premium atmosphere (aurora = 260)
  const pipeRes = buyOrEquipPipeTheme(profile, 'copper');
  assert.equal(pipeRes.ok, true);
  assert.equal(pipeRes.profile.equippedPipeTheme, 'copper');

  const trailRes = buyOrEquipTrail(pipeRes.profile, 'sakura');
  assert.equal(trailRes.ok, true);
  assert.equal(trailRes.profile.equippedTrail, 'sakura');

  const worldRes = buyOrEquipAtmosphere(trailRes.profile, 'aurora');
  assert.equal(worldRes.ok, true);
  assert.equal(worldRes.bought, true);
  assert.equal(worldRes.profile.equippedAtmosphere, 'aurora');
  assert.ok(worldRes.profile.ownedAtmospheres.includes('aurora'));

  // Equipping a free world costs nothing
  const freeWorld = buyOrEquipAtmosphere(worldRes.profile, 'dusk');
  assert.equal(freeWorld.ok, true);
  assert.equal(freeWorld.bought, false);
  assert.equal(freeWorld.profile.equippedAtmosphere, 'dusk');

  // Unaffordable legendary skin fails cleanly
  const lowCoins = { ...freeWorld.profile, coins: 100 };
  const failSkin = buyOrEquipSkin(lowCoins, 'void_dragon');
  assert.equal(failSkin.ok, false);
  assert.equal(failSkin.profile.coins, 100);
});

test('all 9 upgrades scale up to max level/stock and affect computeRunModifiers + skin perks + daily seed', () => {
  let profile = { ...createDefaultProfile(0), coins: 25_000 };

  for (const upg of ['magnet', 'multiplier', 'wings', 'fever', 'dash', 'luck'] as const) {
    for (let lvl = 1; lvl <= 5; lvl += 1) {
      const res = buyUpgrade(profile, upg);
      assert.equal(res.ok, true);
      assert.equal(res.profile.upgrades[upg], lvl);
      profile = res.profile;
    }
    // Level 6 must be rejected
    assert.equal(buyUpgrade(profile, upg).ok, false);
  }

  // Consumables
  for (let i = 0; i < MAX_SHIELD_STOCK; i += 1) {
    const res = buyUpgrade(profile, 'shield');
    assert.equal(res.ok, true);
    profile = res.profile;
  }
  assert.equal(buyUpgrade(profile, 'shield').ok, false);

  for (let i = 0; i < MAX_HEADSTART_STOCK; i += 1) {
    const res = buyUpgrade(profile, 'headstart');
    assert.equal(res.ok, true);
    profile = res.profile;
  }
  assert.equal(buyUpgrade(profile, 'headstart').ok, false);

  for (let i = 0; i < MAX_REVIVE_STOCK; i += 1) {
    const res = buyUpgrade(profile, 'revive');
    assert.equal(res.ok, true);
    profile = res.profile;
  }
  assert.equal(buyUpgrade(profile, 'revive').ok, false);

  // Equip skin with coins perk (emerald_parrot)
  profile = buyOrEquipSkin(profile, 'emerald_parrot').profile;
  profile = setSelectedMode(profile, 'daily');
  profile = toggleUseHeadstart(profile, true);

  const dayTs = Date.parse('2026-12-03T12:00:00.000Z');
  const mods = computeRunModifiers(profile, undefined, dayTs);
  assert.equal(mods.mode, 'daily');
  assert.equal(mods.skinPerk, 'coins');
  assert.equal(mods.hasShield, true);
  assert.equal(mods.headstartPipes, 5);
  assert.equal(mods.hasRevive, true);
  assert.ok(mods.magnetRadius >= 7.5);
  assert.ok(mods.coinMultiplier > 3.0);
  assert.ok(mods.feverGainMult > 1.5);
  assert.ok(mods.feverDuration >= 10);
  assert.ok(mods.dashCooldown <= 2.5);
  assert.ok(mods.luckBonus >= 0.55);
  assert.equal(mods.dailySeed, getDailySeed('2026-12-03'));

  // Prices sanity check
  assert.equal(SHIELD_PRICE, 60);
  assert.equal(HEADSTART_PRICE, 75);
  assert.equal(REVIVE_PRICE, 120);
});

test('mystery chest unlocks unowned items and grants jackpots when collection is complete', () => {
  const poor = { ...createDefaultProfile(0), coins: MYSTERY_CHEST_PRICE - 1 };
  assert.equal(openMysteryChest(poor, () => 0.5).ok, false);

  // Unlock an unowned item
  const rich = { ...createDefaultProfile(0), coins: 500 };
  const open1 = openMysteryChest(rich, () => 0.01);
  assert.equal(open1.ok, true);
  assert.equal(open1.profile.coins, 500 - MYSTERY_CHEST_PRICE);
  assert.equal(open1.profile.stats.totalChestsOpened, 1);
  assert.ok(open1.profile.ownedSkins.length > rich.ownedSkins.length);

  // Full collection triggers jackpot with coins and consumables
  const fullCollection = {
    ...createDefaultProfile(0),
    coins: 500,
    ownedSkins: BIRD_SKINS.map((s) => s.id),
    ownedPipeThemes: PIPE_THEMES.map((p) => p.id),
    ownedTrails: TRAIL_FX.map((t) => t.id),
    ownedAtmospheres: ATMOSPHERE_ITEMS.map((a) => a.id),
  };
  const jackpot = openMysteryChest(fullCollection, () => 0.1);
  assert.equal(jackpot.ok, true);
  assert.equal(jackpot.rarity, 'legendary');
  assert.ok(jackpot.profile.coins > fullCollection.coins);
  assert.equal(jackpot.profile.revives, 1);
  assert.equal(jackpot.profile.shields, 1);
});

test('XP, pilot ranks, level-up coin bonus, Hall of Fame, daily missions, and consumables work in applyRunCompletion', () => {
  const now = Date.parse('2026-12-03T15:00:00.000Z');
  const dayKey = getDayKey(now);
  let profile = {
    ...createDefaultProfile(0, now),
    coins: 100,
    shields: 2,
    headstarts: 1,
    useHeadstart: true,
    revives: 1,
  };

  assert.equal(getPilotRankTitle(1), 'Oisillon Curieux');
  assert.equal(getPilotRankTitle(50), 'Légende Solaire');
  assert.ok(getXpForLevel(2) > getXpForLevel(1));

  // Big run that guarantees level-up from level 1 -> >= 2
  const bigSummary = makeSummary({
    score: 28,
    mode: 'daily',
    pipesCleared: 28,
    ringsCollected: 12,
    nearMisses: 8,
    dashesUsed: 6,
    feversTriggered: 3,
    powerUpsCollected: 4,
    coinsEarned: 150,
    medal: 'gold',
  });
  const expectedXp = computeRunXp(bigSummary);
  const expectedProg = computeLevelProgression(1, 0, expectedXp);
  assert.equal(expectedProg.leveledUp, true);
  assert.ok(expectedProg.levelUpBonusCoins >= 100);

  profile = applyRunCompletion(
    profile,
    bigSummary,
    { shield: true, headstart: true, revive: true },
    now
  );

  assert.equal(profile.level, expectedProg.level);
  assert.equal(profile.xp, expectedProg.xp);
  assert.equal(profile.coins, 100 + 150 + expectedProg.levelUpBonusCoins);
  assert.equal(profile.shields, 1);
  assert.equal(profile.headstarts, 0);
  assert.equal(profile.useHeadstart, false);
  assert.equal(profile.revives, 0);
  assert.equal(profile.bestScore, 28);
  assert.equal(profile.bestScoreByMode.daily, 28);
  assert.equal(profile.dailyChallengeBest, 28);
  assert.equal(profile.hallOfFame.length, 1);
  assert.equal(profile.hallOfFame[0].score, 28);
  assert.equal(profile.stats.totalNearMisses, 8);
  assert.equal(profile.stats.totalFevers, 3);

  // Career mission claimable & claim-once
  assert.equal(isMissionClaimable(profile, 'first_pipes'), true);
  const c1 = claimMission(profile, 'first_pipes');
  assert.equal(c1.ok, true);
  assert.equal(claimMission(c1.profile, 'first_pipes').ok, false);
  profile = c1.profile;

  // Daily missions rotate deterministically (3 per day) and track progress
  const dailies = getDailyMissions(dayKey);
  assert.equal(dailies.length, 3);
  const claimableDaily = dailies.find((m) => isDailyMissionClaimable(profile, m.id, now));
  assert.ok(claimableDaily, 'Expected at least one daily mission to be claimable after a big run');
  if (!claimableDaily) throw new Error('No claimable daily mission');
  const dClaim = claimDailyMission(profile, claimableDaily.id, now);
  assert.equal(dClaim.ok, true);
  assert.equal(claimDailyMission(dClaim.profile, claimableDaily.id, now).ok, false);
  assert.ok(countUnclaimedRewards(dClaim.profile, now) >= 1);

  // Hall of fame keeps only top 5 sorted descending
  for (const score of [5, 42, 19, 31, 12, 55]) {
    profile = applyRunCompletion(
      profile,
      makeSummary({ score, pipesCleared: score, mode: 'turbo' }),
      { shield: false, headstart: false, revive: false },
      now
    );
  }
  assert.equal(profile.hallOfFame.length, 5);
  assert.deepEqual(
    profile.hallOfFame.map((e) => e.score),
    [55, 42, 31, 28, 19]
  );
});

test('migrateProfile upgrades legacy v1 localStorage profiles cleanly without data loss', () => {
  const now = Date.parse('2026-12-03T18:00:00.000Z');
  const legacyV1 = {
    coins: 345,
    bestScore: 22,
    ownedSkins: ['canary', 'obsidian'],
    equippedSkin: 'obsidian',
    ownedPipeThemes: ['emerald', 'copper'],
    equippedPipeTheme: 'copper',
    ownedTrails: ['feathers'],
    equippedTrail: 'feathers',
    upgrades: {
      magnet: 2,
      multiplier: 1,
      wings: 3,
    },
    shields: 2,
    claimedMissions: ['first_pipes'],
    lastDailyClaimMs: Date.parse('2026-12-02T09:00:00.000Z'),
    stats: {
      totalRuns: 14,
      totalPipes: 88,
      totalRings: 11,
      totalDistance: 1200,
      bestStreak: 4,
      totalPurchases: 5,
    },
  };

  const migrated = migrateProfile(legacyV1 as unknown as Partial<ReturnType<typeof createDefaultProfile>>, 0, now);
  assert.equal(migrated.coins, 345);
  assert.equal(migrated.bestScore, 22);
  assert.equal(migrated.bestScoreByMode.classic, 22);
  assert.equal(migrated.bestScoreByMode.turbo, 0);
  assert.deepEqual(migrated.ownedAtmospheres, ['golden', 'daylight', 'dusk']);
  assert.equal(migrated.equippedAtmosphere, 'golden');
  assert.equal(migrated.selectedMode, 'classic');
  assert.equal(migrated.upgrades.magnet, 2);
  assert.equal(migrated.upgrades.fever, 0);
  assert.equal(migrated.upgrades.dash, 0);
  assert.equal(migrated.upgrades.luck, 0);
  assert.equal(migrated.headstarts, 0);
  assert.equal(migrated.revives, 0);
  assert.equal(migrated.level, 1);
  assert.equal(migrated.xp, 0);
  assert.equal(migrated.lastDailyDayKey, '2026-12-02');
  assert.equal(migrated.dailyStreak, 1);
  assert.equal(migrated.stats.totalPipes, 88);
  assert.equal(migrated.stats.totalNearMisses, 0);
  assert.equal(migrated.stats.totalChestsOpened, 0);
  assert.deepEqual(migrated.hallOfFame, []);

  // Existing v2 profile whose bestScore came from turbo must NOT overwrite classic bestScore
  const v2Profile = {
    ...migrated,
    bestScore: 45,
    bestScoreByMode: { classic: 12, turbo: 45, zen: 8, daily: 19 },
  };
  const reloadedV2 = migrateProfile(v2Profile, 0, now);
  assert.equal(reloadedV2.bestScore, 45);
  assert.equal(reloadedV2.bestScoreByMode.classic, 12);
  assert.equal(reloadedV2.bestScoreByMode.turbo, 45);
  assert.equal(reloadedV2.bestScoreByMode.zen, 8);
  assert.equal(reloadedV2.bestScoreByMode.daily, 19);
});
