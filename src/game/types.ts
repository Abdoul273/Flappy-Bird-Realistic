export type GamePhase = 'title' | 'playing' | 'paused' | 'revive_prompt' | 'dying' | 'gameover';

export type GameMode = 'classic' | 'turbo' | 'zen' | 'daily';

export type AtmospherePreset = 'golden' | 'daylight' | 'dusk' | 'aurora' | 'storm' | 'volcano';

export type CameraMode = 'cinematic' | 'chase' | 'dynamic';

export type MedalTier = 'none' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type PowerUpType = 'slowmo' | 'magnet_burst' | 'double_coins' | 'mini_bird' | 'shield_orb';

export type BirdSkinId =
  | 'canary'
  | 'kingfisher'
  | 'cardinal'
  | 'obsidian'
  | 'snowowl'
  | 'phoenix'
  | 'emerald_parrot'
  | 'amethyst_jay'
  | 'cyber_falcon'
  | 'golden_eagle'
  | 'sakura_crane'
  | 'void_dragon';

export type PipeThemeId =
  | 'emerald'
  | 'copper'
  | 'marble'
  | 'titanium'
  | 'obsidian_gold'
  | 'crystal_ice'
  | 'sakura_wood'
  | 'neon_cyber';

export type TrailFxId =
  | 'feathers'
  | 'stardust'
  | 'embers'
  | 'frost'
  | 'rainbow'
  | 'sakura'
  | 'lightning'
  | 'void_sparks';

export type UpgradeId =
  | 'magnet'
  | 'multiplier'
  | 'wings'
  | 'fever'
  | 'dash'
  | 'luck'
  | 'shield'
  | 'headstart'
  | 'revive';

export interface UpgradeLevels {
  magnet: number;     // 0..5
  multiplier: number; // 0..5
  wings: number;      // 0..5
  fever: number;      // 0..5
  dash: number;       // 0..5
  luck: number;       // 0..5
}

export interface HallOfFameEntry {
  score: number;
  mode: GameMode;
  medal: MedalTier;
  dateIso: string;
  skin: BirdSkinId;
}

export interface DailyMissionProgress {
  dayKey: string;
  pipes: number;
  rings: number;
  nearMisses: number;
  score: number;
  fevers: number;
}

export interface PlayerStats {
  totalRuns: number;
  totalPipes: number;
  totalRings: number;
  totalDistance: number;
  bestStreak: number;
  totalPurchases: number;
  totalNearMisses: number;
  totalDashes: number;
  totalFevers: number;
  totalPowerUps: number;
  totalChestsOpened: number;
}

export interface PlayerProfile {
  coins: number;
  bestScore: number;
  ownedSkins: BirdSkinId[];
  equippedSkin: BirdSkinId;
  ownedPipeThemes: PipeThemeId[];
  equippedPipeTheme: PipeThemeId;
  ownedTrails: TrailFxId[];
  equippedTrail: TrailFxId;
  ownedAtmospheres: AtmospherePreset[];
  equippedAtmosphere: AtmospherePreset;
  selectedMode: GameMode;
  bestScoreByMode: Record<GameMode, number>;
  upgrades: UpgradeLevels;
  shields: number;    // consumable stock 0..5
  headstarts: number; // consumable stock 0..5
  useHeadstart: boolean;
  revives: number;    // consumable stock 0..3
  xp: number;
  level: number;
  dailyStreak: number; // 0..7
  lastDailyDayKey: string;
  dailyChallengeDayKey: string;
  dailyChallengeBest: number;
  claimedMissions: string[];
  claimedDailyMissions: string[];
  dailyMissionProgress: DailyMissionProgress;
  lastDailyClaimMs: number;
  hallOfFame: HallOfFameEntry[]; // top 5
  stats: PlayerStats;
}

export type SkinPerkType = 'none' | 'coins' | 'fever' | 'magnet' | 'dash' | 'score';

export interface RunModifiers {
  magnetRadius: number;
  coinMultiplier: number;
  gapBonus: number;
  hasShield: boolean;
  feverGainMult: number;
  feverDuration: number;
  dashCooldown: number;
  luckBonus: number;
  headstartPipes: number;
  hasRevive: boolean;
  mode: GameMode;
  skinPerk: SkinPerkType;
  dailySeed?: number;
}

export interface RingData {
  active: boolean;
  collected: boolean;
  offsetX: number;
  offsetY: number;
  spin: number;
}

export interface PowerUpOrbData {
  active: boolean;
  collected: boolean;
  type: PowerUpType;
  offsetX: number;
  offsetY: number;
  spin: number;
}

export interface ActivePowerUps {
  slowmo: number;
  magnet_burst: number;
  double_coins: number;
  mini_bird: number;
}

export interface PipeData {
  id: number;
  x: number;
  gapY: number;
  baseGapY: number;
  gapHeight: number;
  passed: boolean;
  moving: boolean;
  moveAmplitude: number;
  moveSpeed: number;
  movePhase: number;
  golden: boolean;
  nearMissed: boolean;
  ring: RingData;
  powerup: PowerUpOrbData;
}

export interface BirdState {
  x: number;
  y: number;
  vy: number;
  pitch: number;
  roll: number;
  wingPhase: number;
  wingBoost: number;
  squashX: number;
  squashY: number;
  hitFlash: number;
  tumbleVel: number;
  shieldActive: boolean;
  invulnTimer: number;
  dashTimer: number;
  dashCooldown: number;
  dashMaxCooldown: number;
  feverActive: boolean;
  feverGauge: number; // 0..100
  feverTimer: number;
  feverDuration: number;
  scale: number; // 1 normal, 0.72 mini_bird
  headstartTimer: number;
}

export type FeedbackTone = 'gold' | 'cyan' | 'emerald' | 'rose' | 'violet';

export interface FloatingFeedback {
  id: number;
  text: string;
  tone: FeedbackTone;
  worldX: number;
  worldY: number;
  createdAt: number;
}

export interface RunSummary {
  score: number;
  bestScore: number;
  mode: GameMode;
  pipesCleared: number;
  ringsCollected: number;
  coinsEarned: number;
  bestStreak: number;
  distanceMeters: number;
  nearMisses: number;
  dashesUsed: number;
  feversTriggered: number;
  powerUpsCollected: number;
  xpEarned: number;
  levelBefore: number;
  levelAfter: number;
  leveledUp: boolean;
  levelUpBonusCoins: number;
  medal: MedalTier;
  isNewRecord: boolean;
  cause: 'pipe' | 'water' | 'none';
}

export interface HudSnapshot {
  phase: GamePhase;
  mode: GameMode;
  score: number;
  bestScore: number;
  runCoins: number;
  streak: number;
  ringsCollected: number;
  speedKmh: number;
  altitudeMeters: number;
  shieldActive: boolean;
  atmosphere: AtmospherePreset;
  cameraMode: CameraMode;
  muted: boolean;
  awaitingFirstFlap: boolean;
  feverGauge: number;
  feverActive: boolean;
  feverTimer: number;
  dashReadyRatio: number; // 0..1
  dashActive: boolean;
  activePowerUps: ActivePowerUps;
  headstartActive: boolean;
  reviveTimeLeft: number;
  revivesAvailable: number;
  nearMisses: number;
  comboMultiplier: number;
  floatingEvents: Array<{ id: number; text: string; tone: FeedbackTone }>;
  summary: RunSummary | null;
}

export type GameEventType =
  | { type: 'flap'; y: number }
  | { type: 'score'; score: number; streak: number; perfect: boolean; coins: number; x: number; y: number }
  | { type: 'ring'; x: number; y: number; bonus: number; coins: number }
  | { type: 'shieldBreak'; x: number; y: number }
  | { type: 'crash'; x: number; y: number; cause: 'pipe' | 'water' }
  | { type: 'gameover'; summary: RunSummary }
  | { type: 'nearMiss'; x: number; y: number; bonus: number; coins: number }
  | { type: 'dash'; x: number; y: number }
  | { type: 'feverStart'; x: number; y: number; duration: number }
  | { type: 'feverEnd'; x: number; y: number }
  | { type: 'powerup'; powerup: PowerUpType; x: number; y: number }
  | { type: 'revivePrompt'; timeLeft: number }
  | { type: 'revive'; x: number; y: number }
  | { type: 'headstartEnd'; x: number; y: number }
  | { type: 'goldenPipe'; x: number; y: number; bonus: number; coins: number };
