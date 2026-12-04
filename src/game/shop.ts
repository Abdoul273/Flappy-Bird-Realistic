import type {
  AtmospherePreset,
  BirdSkinId,
  GameMode,
  HallOfFameEntry,
  ItemRarity,
  PipeThemeId,
  PlayerProfile,
  RunModifiers,
  RunSummary,
  TrailFxId,
  UpgradeId,
} from './types';

export const PROFILE_STORAGE_KEY = 'flappy3d_profile_v1';
export const DAILY_REWARD_COINS = 100;
export const DAILY_STREAK_REWARDS = [100, 140, 180, 220, 260, 300, 400] as const;
export const DAILY_COOLDOWN_MS = 24 * 60 * 60 * 1000;
export const MAX_SHIELD_STOCK = 5;
export const SHIELD_PRICE = 60;
export const MAX_HEADSTART_STOCK = 5;
export const HEADSTART_PRICE = 75;
export const MAX_REVIVE_STOCK = 3;
export const REVIVE_PRICE = 120;
export const MYSTERY_CHEST_PRICE = 150;
export const MAX_UPGRADE_LEVEL = 5;

const FREE_ATMOSPHERES: AtmospherePreset[] = ['golden', 'daylight', 'dusk'];

export interface BirdSkinDef {
  id: BirdSkinId;
  name: string;
  subtitle: string;
  price: number;
  rarity: ItemRarity;
  perkLabel: string;
  perkType: RunModifiers['skinPerk'];
  crownStyle?: 'normal' | 'royal' | 'cyber' | 'dragon' | 'halo';
  eyeGlowHex?: number;
  swatchPrimary: string;
  swatchAccent: string;
  dorsalTop: string;
  dorsalMid: string;
  dorsalDeep: string;
  breastHex: number;
  wingTipHex: number;
  beakHex: number;
  emissiveHex: number;
  emissiveIntensity: number;
}

export interface PipeThemeDef {
  id: PipeThemeId;
  name: string;
  subtitle: string;
  price: number;
  rarity: ItemRarity;
  emissiveHex?: number;
  pattern?: 'brushed' | 'marble' | 'crystal' | 'cyber' | 'wood';
  swatchPrimary: string;
  swatchAccent: string;
  enamelDark: string;
  enamelMid: string;
  enamelBright: string;
  flangeHex: number;
  brassHex: number;
  metalness: number;
  roughness: number;
}

export interface TrailFxDef {
  id: TrailFxId;
  name: string;
  subtitle: string;
  price: number;
  rarity: ItemRarity;
  style?: 'feather' | 'spark' | 'petal' | 'bolt' | 'prism';
  swatchPrimary: string;
  swatchAccent: string;
  colors: [number, number, number, number];
  emissiveHex: number;
  emissiveIntensity: number;
}

export interface AtmosphereItemDef {
  id: AtmospherePreset;
  name: string;
  subtitle: string;
  price: number;
  rarity: ItemRarity;
  swatchPrimary: string;
  swatchAccent: string;
}

export interface GameModeDef {
  id: GameMode;
  name: string;
  subtitle: string;
  coinMultLabel: string;
  speedLabel: string;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  description: string;
  maxLevel: number;
  prices: number[];
  effectSummary: (level: number) => string;
}

export interface MissionDef {
  id: string;
  title: string;
  description: string;
  reward: number;
  target: number;
  progress: (profile: PlayerProfile) => number;
}

export interface DailyMissionDef {
  id: string;
  title: string;
  description: string;
  reward: number;
  target: number;
  metric: 'pipes' | 'rings' | 'nearMisses' | 'score' | 'fevers';
  progress: (profile: PlayerProfile) => number;
}

export interface MysteryChestResult {
  ok: boolean;
  rewardTitle: string;
  rewardSubtitle: string;
  rarity: ItemRarity;
  profile: PlayerProfile;
}

export interface RunConsumedItems {
  shield: boolean;
  headstart: boolean;
  revive: boolean;
}

export const BIRD_SKINS: BirdSkinDef[] = [
  {
    id: 'canary',
    name: 'Canari Doré',
    subtitle: 'Plumage ambre naturel et rémiges turquoise',
    price: 0,
    rarity: 'common',
    perkLabel: 'Pilotage équilibré',
    perkType: 'none',
    crownStyle: 'normal',
    swatchPrimary: '#f2b138',
    swatchAccent: '#1c5b78',
    dorsalTop: '#f7c547',
    dorsalMid: '#e89624',
    dorsalDeep: '#9e4510',
    breastHex: 0xf6e6c2,
    wingTipHex: 0x17445e,
    beakHex: 0xd95816,
    emissiveHex: 0x000000,
    emissiveIntensity: 0,
  },
  {
    id: 'kingfisher',
    name: 'Martin-Pêcheur Azur',
    subtitle: 'Bleu saphir irisé et poitrail cuivre brûlé',
    price: 90,
    rarity: 'common',
    perkLabel: '+18 % portée d’aimant',
    perkType: 'magnet',
    crownStyle: 'normal',
    swatchPrimary: '#1d74b8',
    swatchAccent: '#d96b27',
    dorsalTop: '#2ea8e0',
    dorsalMid: '#1562a8',
    dorsalDeep: '#0a2d5c',
    breastHex: 0xe38142,
    wingTipHex: 0x0e2a47,
    beakHex: 0x1f2630,
    emissiveHex: 0x062038,
    emissiveIntensity: 0.14,
  },
  {
    id: 'cardinal',
    name: 'Cardinal Écarlate',
    subtitle: 'Plumes pourpres profondes et masque anthracite',
    price: 160,
    rarity: 'rare',
    perkLabel: '+15 % charge & durée Fièvre',
    perkType: 'fever',
    crownStyle: 'normal',
    swatchPrimary: '#d62f39',
    swatchAccent: '#22262e',
    dorsalTop: '#eb444e',
    dorsalMid: '#bf1f2c',
    dorsalDeep: '#690d16',
    breastHex: 0xf2d3c4,
    wingTipHex: 0x20232b,
    beakHex: 0xf08c2b,
    emissiveHex: 0x290406,
    emissiveIntensity: 0.1,
  },
  {
    id: 'emerald_parrot',
    name: 'Perroquet Émeraude',
    subtitle: 'Plumage tropical jade et rémiges soleil',
    price: 220,
    rarity: 'rare',
    perkLabel: '+15 % Plumes d’Or gagnées',
    perkType: 'coins',
    crownStyle: 'normal',
    swatchPrimary: '#10b981',
    swatchAccent: '#facc15',
    dorsalTop: '#34d399',
    dorsalMid: '#059669',
    dorsalDeep: '#065f46',
    breastHex: 0xfef08a,
    wingTipHex: 0x0284c7,
    beakHex: 0x27272a,
    emissiveHex: 0x064e3b,
    emissiveIntensity: 0.14,
  },
  {
    id: 'obsidian',
    name: 'Faucon d’Obsidienne',
    subtitle: 'Plumage graphite furtif et pointes or brossé',
    price: 260,
    rarity: 'rare',
    perkLabel: '-15 % recharge du Dash',
    perkType: 'dash',
    crownStyle: 'normal',
    swatchPrimary: '#2a303a',
    swatchAccent: '#eab308',
    dorsalTop: '#4a5363',
    dorsalMid: '#262c36',
    dorsalDeep: '#11151c',
    breastHex: 0x5c6473,
    wingTipHex: 0xdba42c,
    beakHex: 0xe8b235,
    emissiveHex: 0x12151c,
    emissiveIntensity: 0.12,
  },
  {
    id: 'amethyst_jay',
    name: 'Geai d’Améthyste',
    subtitle: 'Cristaux violets iridescents et plumes lavande',
    price: 320,
    rarity: 'rare',
    perkLabel: '+18 % portée d’aimant',
    perkType: 'magnet',
    crownStyle: 'normal',
    eyeGlowHex: 0xc084fc,
    swatchPrimary: '#9333ea',
    swatchAccent: '#e9d5ff',
    dorsalTop: '#c084fc',
    dorsalMid: '#7e22ce',
    dorsalDeep: '#3b0764',
    breastHex: 0xf3e8ff,
    wingTipHex: 0x4c1d95,
    beakHex: 0x1e1b4b,
    emissiveHex: 0x4c1d95,
    emissiveIntensity: 0.22,
  },
  {
    id: 'snowowl',
    name: 'Harfang des Neiges',
    subtitle: 'Blanc polaire nacré et reflets givrés',
    price: 380,
    rarity: 'epic',
    perkLabel: 'Bonus de score sur passages parfaits',
    perkType: 'score',
    crownStyle: 'normal',
    eyeGlowHex: 0x7dd3fc,
    swatchPrimary: '#edf2f7',
    swatchAccent: '#6ea8c9',
    dorsalTop: '#ffffff',
    dorsalMid: '#dce5f0',
    dorsalDeep: '#8fa4ba',
    breastHex: 0xffffff,
    wingTipHex: 0x4f7c99,
    beakHex: 0xd99b26,
    emissiveHex: 0x182633,
    emissiveIntensity: 0.12,
  },
  {
    id: 'cyber_falcon',
    name: 'Cyber-Faucon',
    subtitle: 'Carlingue titane néon et visière cyan pulsée',
    price: 460,
    rarity: 'epic',
    perkLabel: '-15 % recharge du Dash',
    perkType: 'dash',
    crownStyle: 'cyber',
    eyeGlowHex: 0x22d3ee,
    swatchPrimary: '#0f172a',
    swatchAccent: '#22d3ee',
    dorsalTop: '#334155',
    dorsalMid: '#0f172a',
    dorsalDeep: '#020617',
    breastHex: 0x1e293b,
    wingTipHex: 0x06b6d4,
    beakHex: 0x38bdf8,
    emissiveHex: 0x0891b2,
    emissiveIntensity: 0.42,
  },
  {
    id: 'phoenix',
    name: 'Phénix Solaire',
    subtitle: 'Or incandescent et rémiges de braise vive',
    price: 550,
    rarity: 'legendary',
    perkLabel: '+15 % charge & durée Fièvre',
    perkType: 'fever',
    crownStyle: 'halo',
    eyeGlowHex: 0xffd147,
    swatchPrimary: '#ff8a1f',
    swatchAccent: '#ffe066',
    dorsalTop: '#ffe36e',
    dorsalMid: '#ff771c',
    dorsalDeep: '#a61c0f',
    breastHex: 0xffe9a6,
    wingTipHex: 0xff4514,
    beakHex: 0xffd147,
    emissiveHex: 0xff6212,
    emissiveIntensity: 0.34,
  },
  {
    id: 'golden_eagle',
    name: 'Aigle Royal Doré',
    subtitle: 'Plumage or massif et couronne impériale',
    price: 640,
    rarity: 'epic',
    perkLabel: '+15 % Plumes d’Or gagnées',
    perkType: 'coins',
    crownStyle: 'royal',
    eyeGlowHex: 0xfde047,
    swatchPrimary: '#d97706',
    swatchAccent: '#fef08a',
    dorsalTop: '#fde047',
    dorsalMid: '#ca8a04',
    dorsalDeep: '#713f12',
    breastHex: 0xfef9c3,
    wingTipHex: 0x92400e,
    beakHex: 0xf59e0b,
    emissiveHex: 0xb45309,
    emissiveIntensity: 0.28,
  },
  {
    id: 'sakura_crane',
    name: 'Grue Sakura',
    subtitle: 'Soie blanche nacrée et pétales de cerisier',
    price: 720,
    rarity: 'epic',
    perkLabel: 'Bonus de score sur passages parfaits',
    perkType: 'score',
    crownStyle: 'halo',
    eyeGlowHex: 0xf9a8d4,
    swatchPrimary: '#f472b6',
    swatchAccent: '#fdf2f8',
    dorsalTop: '#fff1f2',
    dorsalMid: '#fbcfe8',
    dorsalDeep: '#be185d',
    breastHex: 0xfff5f7,
    wingTipHex: 0xec4899,
    beakHex: 0xfbbf24,
    emissiveHex: 0xbe185d,
    emissiveIntensity: 0.2,
  },
  {
    id: 'void_dragon',
    name: 'Dragon du Vide',
    subtitle: 'Écailles astrales noires et plasma violet',
    price: 950,
    rarity: 'legendary',
    perkLabel: '-15 % recharge du Dash',
    perkType: 'dash',
    crownStyle: 'dragon',
    eyeGlowHex: 0xa855f7,
    swatchPrimary: '#1e1033',
    swatchAccent: '#c084fc',
    dorsalTop: '#581c87',
    dorsalMid: '#240a42',
    dorsalDeep: '#090314',
    breastHex: 0x3b0764,
    wingTipHex: 0xa855f7,
    beakHex: 0xd8b4fe,
    emissiveHex: 0x7e22ce,
    emissiveIntensity: 0.48,
  },
];

export const PIPE_THEMES: PipeThemeDef[] = [
  {
    id: 'emerald',
    name: 'Émeraude Classique',
    subtitle: 'Acier émaillé vert profond et collerettes laiton',
    price: 0,
    rarity: 'common',
    pattern: 'brushed',
    swatchPrimary: '#237a4e',
    swatchAccent: '#d8a84e',
    enamelDark: '#165336',
    enamelMid: '#237a4e',
    enamelBright: '#2b935d',
    flangeHex: 0x1e7d4b,
    brassHex: 0xd8a84e,
    metalness: 0.34,
    roughness: 0.36,
  },
  {
    id: 'copper',
    name: 'Cuivre Industriel',
    subtitle: 'Cuivre martelé chaud et boulons bronze patiné',
    price: 140,
    rarity: 'common',
    pattern: 'brushed',
    swatchPrimary: '#b55d34',
    swatchAccent: '#e2b07e',
    enamelDark: '#692f17',
    enamelMid: '#a8512b',
    enamelBright: '#cf7446',
    flangeHex: 0x8f4322,
    brassHex: 0xe6bf8a,
    metalness: 0.72,
    roughness: 0.26,
  },
  {
    id: 'marble',
    name: 'Marbre Impérial',
    subtitle: 'Colonnes travertin ivoire et bagues dorées',
    price: 240,
    rarity: 'rare',
    pattern: 'marble',
    swatchPrimary: '#e3ddd0',
    swatchAccent: '#eab847',
    enamelDark: '#a89f91',
    enamelMid: '#d6cfc0',
    enamelBright: '#f0ebe0',
    flangeHex: 0xc9bfa9,
    brassHex: 0xf2c14e,
    metalness: 0.16,
    roughness: 0.28,
  },
  {
    id: 'titanium',
    name: 'Titane Carbone',
    subtitle: 'Alliage anthracite satiné et cerclages ambre',
    price: 360,
    rarity: 'rare',
    pattern: 'brushed',
    swatchPrimary: '#2f3845',
    swatchAccent: '#f59e0b',
    enamelDark: '#151a22',
    enamelMid: '#28313d',
    enamelBright: '#3d4a5c',
    flangeHex: 0x202733,
    brassHex: 0xf59e0b,
    metalness: 0.78,
    roughness: 0.24,
  },
  {
    id: 'sakura_wood',
    name: 'Bois de Cerisier',
    subtitle: 'Colonnes laquées vermillon et veinures sakura',
    price: 440,
    rarity: 'rare',
    pattern: 'wood',
    emissiveHex: 0x500724,
    swatchPrimary: '#9d174d',
    swatchAccent: '#fbcfe8',
    enamelDark: '#500724',
    enamelMid: '#831843',
    enamelBright: '#be185d',
    flangeHex: 0x701a3c,
    brassHex: 0xf9a8d4,
    metalness: 0.18,
    roughness: 0.42,
  },
  {
    id: 'obsidian_gold',
    name: 'Obsidienne & Or',
    subtitle: 'Basalte noir poli et anneaux d’or gravés',
    price: 480,
    rarity: 'epic',
    pattern: 'brushed',
    emissiveHex: 0x451a03,
    swatchPrimary: '#111827',
    swatchAccent: '#fbbf24',
    enamelDark: '#030712',
    enamelMid: '#111827',
    enamelBright: '#1f2937',
    flangeHex: 0x0b0f19,
    brassHex: 0xfbbf24,
    metalness: 0.84,
    roughness: 0.18,
  },
  {
    id: 'crystal_ice',
    name: 'Cristal Boréal',
    subtitle: 'Glace taillée translucide et éclats polaires',
    price: 560,
    rarity: 'epic',
    pattern: 'crystal',
    emissiveHex: 0x0ea5e9,
    swatchPrimary: '#38bdf8',
    swatchAccent: '#e0f2fe',
    enamelDark: '#0369a1',
    enamelMid: '#38bdf8',
    enamelBright: '#bae6fd',
    flangeHex: 0x0284c7,
    brassHex: 0xe0f2fe,
    metalness: 0.28,
    roughness: 0.14,
  },
  {
    id: 'neon_cyber',
    name: 'Néon Cybernétique',
    subtitle: 'Conduits sombres holographiques et circuits cyan',
    price: 680,
    rarity: 'legendary',
    pattern: 'cyber',
    emissiveHex: 0x22d3ee,
    swatchPrimary: '#0f172a',
    swatchAccent: '#22d3ee',
    enamelDark: '#020617',
    enamelMid: '#0f172a',
    enamelBright: '#1e293b',
    flangeHex: 0x164e63,
    brassHex: 0x22d3ee,
    metalness: 0.76,
    roughness: 0.2,
  },
];

export const TRAIL_FX: TrailFxDef[] = [
  {
    id: 'feathers',
    name: 'Plumes Naturelles',
    subtitle: 'Duvet doré et éclats d’air légers',
    price: 0,
    rarity: 'common',
    style: 'feather',
    swatchPrimary: '#f7c547',
    swatchAccent: '#fff3d4',
    colors: [0xf7c547, 0xfff3d4, 0xd8f1ff, 0xe89624],
    emissiveHex: 0x3a2608,
    emissiveIntensity: 0.3,
  },
  {
    id: 'stardust',
    name: 'Poussière d’Étoiles',
    subtitle: 'Étincelles cyan et éclats d’or céleste',
    price: 110,
    rarity: 'common',
    style: 'spark',
    swatchPrimary: '#38bdf8',
    swatchAccent: '#fde047',
    colors: [0x38bdf8, 0xfde047, 0xe0f2fe, 0x67e8f9],
    emissiveHex: 0x165e8a,
    emissiveIntensity: 0.75,
  },
  {
    id: 'embers',
    name: 'Braise Ardente',
    subtitle: 'Flammèches incandescentes et cendres dorées',
    price: 210,
    rarity: 'rare',
    style: 'spark',
    swatchPrimary: '#f97316',
    swatchAccent: '#fef08a',
    colors: [0xff5514, 0xff9b21, 0xffe478, 0xd92616],
    emissiveHex: 0x9c2e04,
    emissiveIntensity: 0.9,
  },
  {
    id: 'frost',
    name: 'Givre Alpin',
    subtitle: 'Cristaux de glace polaire et reflets argentés',
    price: 300,
    rarity: 'rare',
    style: 'spark',
    swatchPrimary: '#bae6fd',
    swatchAccent: '#ffffff',
    colors: [0xe0f2fe, 0x7dd3fc, 0xffffff, 0x38bdf8],
    emissiveHex: 0x296a8f,
    emissiveIntensity: 0.65,
  },
  {
    id: 'sakura',
    name: 'Pluie de Sakura',
    subtitle: 'Pétales roses tourbillonnants dans le sillage',
    price: 340,
    rarity: 'rare',
    style: 'petal',
    swatchPrimary: '#f472b6',
    swatchAccent: '#fdf2f8',
    colors: [0xf9a8d4, 0xf472b6, 0xfff1f2, 0xfbcfe8],
    emissiveHex: 0x9d174d,
    emissiveIntensity: 0.45,
  },
  {
    id: 'rainbow',
    name: 'Prisme Arc-en-Ciel',
    subtitle: 'Ruban chromatique lumineux à haute altitude',
    price: 420,
    rarity: 'epic',
    style: 'prism',
    swatchPrimary: '#ec4899',
    swatchAccent: '#22d3ee',
    colors: [0xf43f5e, 0xfacc15, 0x34d399, 0x38bdf8],
    emissiveHex: 0x6366f1,
    emissiveIntensity: 0.85,
  },
  {
    id: 'lightning',
    name: 'Arc Foudroyant',
    subtitle: 'Décharges électriques bleutées et crépitements',
    price: 480,
    rarity: 'epic',
    style: 'bolt',
    swatchPrimary: '#22d3ee',
    swatchAccent: '#e0f2fe',
    colors: [0x22d3ee, 0x60a5fa, 0xffffff, 0x818cf8],
    emissiveHex: 0x0284c7,
    emissiveIntensity: 0.95,
  },
  {
    id: 'void_sparks',
    name: 'Étincelles du Vide',
    subtitle: 'Particules nébuleuses violettes et plasma astral',
    price: 620,
    rarity: 'legendary',
    style: 'prism',
    swatchPrimary: '#a855f7',
    swatchAccent: '#f0abfc',
    colors: [0xa855f7, 0xd946ef, 0x38bdf8, 0x3b0764],
    emissiveHex: 0x6b21a8,
    emissiveIntensity: 1.0,
  },
];

export const ATMOSPHERE_ITEMS: AtmosphereItemDef[] = [
  {
    id: 'golden',
    name: 'Heure Dorée',
    subtitle: 'Soleil couchant ambré sur les pics alpins',
    price: 0,
    rarity: 'common',
    swatchPrimary: '#f59e0b',
    swatchAccent: '#fde68a',
  },
  {
    id: 'daylight',
    name: 'Zénith Alpin',
    subtitle: 'Ciel bleu limpide et reflets turquoise',
    price: 0,
    rarity: 'common',
    swatchPrimary: '#38bdf8',
    swatchAccent: '#e0f2fe',
  },
  {
    id: 'dusk',
    name: 'Crépuscule Bleu',
    subtitle: 'Horizons indigo et brume violette apaisée',
    price: 0,
    rarity: 'common',
    swatchPrimary: '#4f46e5',
    swatchAccent: '#c084fc',
  },
  {
    id: 'aurora',
    name: 'Aurore Boréale',
    subtitle: 'Voiles émeraude dans la nuit arctique étoilée',
    price: 260,
    rarity: 'rare',
    swatchPrimary: '#10b981',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'storm',
    name: 'Tempête Électrique',
    subtitle: 'Nuages chargés, pluie fine et éclairs lointains',
    price: 380,
    rarity: 'epic',
    swatchPrimary: '#334155',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'volcano',
    name: 'Canyon Volcanique',
    subtitle: 'Lueurs de magma, ciel braise et cendres incandescentes',
    price: 520,
    rarity: 'legendary',
    swatchPrimary: '#dc2626',
    swatchAccent: '#fb923c',
  },
];

export const GAME_MODES: GameModeDef[] = [
  {
    id: 'classic',
    name: 'Classique',
    subtitle: 'Vol équilibré à progression naturelle et défis variés.',
    coinMultLabel: '×1 Plumes',
    speedLabel: 'Vitesse standard',
  },
  {
    id: 'turbo',
    name: 'Turbo',
    subtitle: 'Vitesse accrue, conduits mobiles plus tôt et gains majorés.',
    coinMultLabel: '×1,5 Plumes',
    speedLabel: 'Haute vitesse',
  },
  {
    id: 'zen',
    name: 'Zen',
    subtitle: 'Brèches élargies et cadence détendue pour perfectionner sa ligne.',
    coinMultLabel: '×0,75 Plumes',
    speedLabel: 'Rythme apaisé',
  },
  {
    id: 'daily',
    name: 'Défi du Jour',
    subtitle: 'Parcours déterministe renouvelé chaque jour à minuit UTC.',
    coinMultLabel: '×1,25 Plumes',
    speedLabel: 'Graine du jour',
  },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'magnet',
    name: 'Aimant à Anneaux',
    description: 'Attire automatiquement les anneaux dorés et orbes à proximité pendant le vol.',
    maxLevel: MAX_UPGRADE_LEVEL,
    prices: [80, 160, 280, 440, 650],
    effectSummary: (lvl) => (lvl === 0 ? 'Inactif' : `Portée ${(2.2 + lvl * 1.1).toFixed(1)} m`),
  },
  {
    id: 'multiplier',
    name: 'Plumes d’Or ×',
    description: 'Augmente les Plumes d’Or gagnées à chaque conduit, anneau et frôlement.',
    maxLevel: MAX_UPGRADE_LEVEL,
    prices: [100, 200, 340, 520, 760],
    effectSummary: (lvl) => {
      const mult = [1, 1.25, 1.5, 2.0, 2.5, 3.0][lvl] ?? 1;
      return `Gain ×${mult.toFixed(2).replace(/\.00$/, '')}`;
    },
  },
  {
    id: 'wings',
    name: 'Ailes Aérodynamiques',
    description: 'Élargit les brèches entre les conduits pour un pilotage plus fluide.',
    maxLevel: MAX_UPGRADE_LEVEL,
    prices: [120, 240, 380, 560, 800],
    effectSummary: (lvl) => (lvl === 0 ? 'Standard' : `+${Math.round(lvl * 5)} % d’ouverture`),
  },
  {
    id: 'fever',
    name: 'Cœur de Fièvre',
    description: 'Charge plus vite la jauge de Fièvre et prolonge l’invincibilité solaire.',
    maxLevel: MAX_UPGRADE_LEVEL,
    prices: [110, 220, 360, 540, 780],
    effectSummary: (lvl) =>
      lvl === 0 ? 'Durée 6,0 s' : `+${lvl * 15} % charge · ${(6 + lvl * 0.8).toFixed(1)} s`,
  },
  {
    id: 'dash',
    name: 'Propulseur Dash',
    description: 'Réduit le temps de recharge du Dash aérien pour franchir les passages tendus.',
    maxLevel: MAX_UPGRADE_LEVEL,
    prices: [110, 210, 350, 520, 740],
    effectSummary: (lvl) => `Recharge ${Math.max(2.0, 5.0 - lvl * 0.5).toFixed(1)} s`,
  },
  {
    id: 'luck',
    name: 'Bonne Étoile',
    description: 'Augmente l’apparition des conduits dorés et des orbes de pouvoir rares.',
    maxLevel: MAX_UPGRADE_LEVEL,
    prices: [130, 250, 400, 580, 820],
    effectSummary: (lvl) => (lvl === 0 ? 'Standard' : `+${lvl * 12} % chance rare`),
  },
  {
    id: 'shield',
    name: 'Bouclier Aérien',
    description: 'Consommable : absorbe 1 collision avec un conduit lors du prochain vol (max 5).',
    maxLevel: MAX_SHIELD_STOCK,
    prices: [SHIELD_PRICE, SHIELD_PRICE, SHIELD_PRICE, SHIELD_PRICE, SHIELD_PRICE],
    effectSummary: (stock) => `Stock : ${stock} / ${MAX_SHIELD_STOCK}`,
  },
  {
    id: 'headstart',
    name: 'Départ Fusée',
    description: 'Consommable : traverse les 5 premiers conduits à pleine vitesse en invincible (max 5).',
    maxLevel: MAX_HEADSTART_STOCK,
    prices: [HEADSTART_PRICE, HEADSTART_PRICE, HEADSTART_PRICE, HEADSTART_PRICE, HEADSTART_PRICE],
    effectSummary: (stock) => `Stock : ${stock} / ${MAX_HEADSTART_STOCK}`,
  },
  {
    id: 'revive',
    name: 'Seconde Chance',
    description: 'Consommable : reprend le vol après un crash avec un délai de réanimation (max 3).',
    maxLevel: MAX_REVIVE_STOCK,
    prices: [REVIVE_PRICE, REVIVE_PRICE, REVIVE_PRICE],
    effectSummary: (stock) => `Stock : ${stock} / ${MAX_REVIVE_STOCK}`,
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'first_pipes',
    title: 'Premier Envol',
    description: 'Franchir 3 conduits au total',
    reward: 60,
    target: 3,
    progress: (p) => p.stats.totalPipes,
  },
  {
    id: 'first_purchase',
    title: 'Collectionneur',
    description: 'Effectuer 1 achat dans la Boutique',
    reward: 80,
    target: 1,
    progress: (p) => p.stats.totalPurchases,
  },
  {
    id: 'ring_hunter',
    title: 'Chasseur d’Anneaux',
    description: 'Collecter 3 anneaux dorés',
    reward: 95,
    target: 3,
    progress: (p) => p.stats.totalRings,
  },
  {
    id: 'alpine_explorer',
    title: 'Explorateur Alpin',
    description: 'Parcourir 250 mètres de vol cumulés',
    reward: 110,
    target: 250,
    progress: (p) => p.stats.totalDistance,
  },
  {
    id: 'perfect_streak',
    title: 'Trajectoire Parfaite',
    description: 'Réussir une série parfaite ×3',
    reward: 130,
    target: 3,
    progress: (p) => p.stats.bestStreak,
  },
  {
    id: 'canyon_ace',
    title: 'As du Canyon',
    description: 'Atteindre un score de 15 en un seul vol',
    reward: 200,
    target: 15,
    progress: (p) => p.bestScore,
  },
  {
    id: 'near_miss_novice',
    title: 'Frôleur Intrépide',
    description: 'Réussir 5 frôlements de conduit',
    reward: 120,
    target: 5,
    progress: (p) => p.stats.totalNearMisses,
  },
  {
    id: 'dash_pilot',
    title: 'Éclair des Cimes',
    description: 'Déclencher 10 Dashs aériens',
    reward: 140,
    target: 10,
    progress: (p) => p.stats.totalDashes,
  },
  {
    id: 'fever_master',
    title: 'Fièvre Solaire',
    description: 'Activer 5 fois le mode Fièvre',
    reward: 180,
    target: 5,
    progress: (p) => p.stats.totalFevers,
  },
  {
    id: 'powerup_collector',
    title: 'Maître des Orbes',
    description: 'Collecter 12 orbes de pouvoir',
    reward: 170,
    target: 12,
    progress: (p) => p.stats.totalPowerUps,
  },
  {
    id: 'chest_opener',
    title: 'Chasseur de Trésors',
    description: 'Ouvrir 3 Coffres Mystère',
    reward: 220,
    target: 3,
    progress: (p) => p.stats.totalChestsOpened,
  },
  {
    id: 'ring_master',
    title: 'Seigneur des Anneaux',
    description: 'Collecter 30 anneaux dorés au total',
    reward: 240,
    target: 30,
    progress: (p) => p.stats.totalRings,
  },
  {
    id: 'pipe_veteran',
    title: 'Vétéran des Conduits',
    description: 'Franchir 100 conduits cumulés',
    reward: 260,
    target: 100,
    progress: (p) => p.stats.totalPipes,
  },
  {
    id: 'near_miss_ace',
    title: 'Funambule du Vent',
    description: 'Réussir 25 frôlements de conduit',
    reward: 280,
    target: 25,
    progress: (p) => p.stats.totalNearMisses,
  },
  {
    id: 'elite_rank',
    title: 'Pilote d’Élite',
    description: 'Atteindre le niveau 10 de pilote',
    reward: 350,
    target: 10,
    progress: (p) => p.level,
  },
  {
    id: 'sky_legend',
    title: 'Légende des Cieux',
    description: 'Atteindre un score de 40 en un seul vol',
    reward: 420,
    target: 40,
    progress: (p) => p.bestScore,
  },
];

interface DailyMissionTemplate {
  key: string;
  title: string;
  description: string;
  reward: number;
  target: number;
  metric: DailyMissionDef['metric'];
}

const DAILY_MISSION_POOL: DailyMissionTemplate[] = [
  {
    key: 'pipes_15',
    title: 'Patrouille Matinale',
    description: 'Franchir 15 conduits aujourd’hui',
    reward: 90,
    target: 15,
    metric: 'pipes',
  },
  {
    key: 'pipes_35',
    title: 'Marathon Aérien',
    description: 'Franchir 35 conduits aujourd’hui',
    reward: 150,
    target: 35,
    metric: 'pipes',
  },
  {
    key: 'rings_5',
    title: 'Cueillette Dorée',
    description: 'Collecter 5 anneaux dorés aujourd’hui',
    reward: 110,
    target: 5,
    metric: 'rings',
  },
  {
    key: 'rings_10',
    title: 'Pluie d’Anneaux',
    description: 'Collecter 10 anneaux dorés aujourd’hui',
    reward: 170,
    target: 10,
    metric: 'rings',
  },
  {
    key: 'nearmiss_3',
    title: 'À Fleur d’Acier',
    description: 'Réussir 3 frôlements aujourd’hui',
    reward: 120,
    target: 3,
    metric: 'nearMisses',
  },
  {
    key: 'nearmiss_7',
    title: 'Nerfs d’Acier',
    description: 'Réussir 7 frôlements aujourd’hui',
    reward: 185,
    target: 7,
    metric: 'nearMisses',
  },
  {
    key: 'score_12',
    title: 'Vol Maîtrisé',
    description: 'Atteindre un score de 12 en une partie aujourd’hui',
    reward: 130,
    target: 12,
    metric: 'score',
  },
  {
    key: 'score_25',
    title: 'Record du Jour',
    description: 'Atteindre un score de 25 en une partie aujourd’hui',
    reward: 210,
    target: 25,
    metric: 'score',
  },
  {
    key: 'fever_2',
    title: 'Poussée Solaire',
    description: 'Déclencher 2 modes Fièvre aujourd’hui',
    reward: 145,
    target: 2,
    metric: 'fevers',
  },
];

export function getDayKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

function getPreviousDayKey(dayKey: string): string {
  const ts = Date.parse(`${dayKey}T00:00:00.000Z`);
  if (!Number.isFinite(ts)) return '';
  return new Date(ts - DAILY_COOLDOWN_MS).toISOString().slice(0, 10);
}

export function getDailySeed(dayKey = getDayKey()): number {
  let hash = 2166136261;
  for (let i = 0; i < dayKey.length; i += 1) {
    hash ^= dayKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const unsigned = hash >>> 0;
  return unsigned === 0 ? 1 : unsigned;
}

export function getDailyMissions(dayKey = getDayKey()): DailyMissionDef[] {
  const seed = getDailySeed(dayKey);
  const pool = [...DAILY_MISSION_POOL];
  const selected: DailyMissionTemplate[] = [];
  let state = seed;

  while (selected.length < 3 && pool.length > 0) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const idx = state % pool.length;
    const candidate = pool.splice(idx, 1)[0];
    if (selected.some((item) => item.metric === candidate.metric) && pool.length >= 3 - selected.length) {
      continue;
    }
    selected.push(candidate);
  }

  return selected.map((tpl) => ({
    id: `daily_${dayKey}_${tpl.key}`,
    title: tpl.title,
    description: tpl.description,
    reward: tpl.reward,
    target: tpl.target,
    metric: tpl.metric,
    progress: (profile: PlayerProfile) => {
      if (profile.dailyMissionProgress.dayKey !== dayKey) return 0;
      return profile.dailyMissionProgress[tpl.metric];
    },
  }));
}

export function getXpForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return Math.round(120 + (safeLevel - 1) * 75 + Math.pow(safeLevel - 1, 1.35) * 20);
}

export function getPilotRankTitle(level: number): string {
  const lvl = Math.max(1, Math.floor(level));
  if (lvl <= 2) return 'Oisillon Curieux';
  if (lvl <= 5) return 'Apprenti Planeur';
  if (lvl <= 9) return 'Éclaireur des Cimes';
  if (lvl <= 14) return 'Voltigeur Alpin';
  if (lvl <= 20) return 'As des Courants';
  if (lvl <= 29) return 'Commandant Céleste';
  if (lvl <= 44) return 'Seigneur des Vents';
  return 'Légende Solaire';
}

export function computeRunXp(
  summary: Pick<
    RunSummary,
    'pipesCleared' | 'ringsCollected' | 'nearMisses' | 'feversTriggered' | 'powerUpsCollected' | 'bestStreak' | 'mode'
  >
): number {
  const raw =
    10 +
    summary.pipesCleared * 8 +
    summary.ringsCollected * 14 +
    summary.nearMisses * 12 +
    summary.feversTriggered * 25 +
    summary.powerUpsCollected * 10 +
    summary.bestStreak * 4;
  const modeMult =
    summary.mode === 'turbo' ? 1.25 : summary.mode === 'daily' ? 1.2 : summary.mode === 'zen' ? 0.75 : 1.0;
  return Math.max(5, Math.round(raw * modeMult));
}

export function computeLevelProgression(
  currentLevel: number,
  currentXp: number,
  xpEarned: number
): { xp: number; level: number; leveledUp: boolean; levelUpBonusCoins: number } {
  let level = Math.max(1, Math.floor(currentLevel));
  let xp = Math.max(0, Math.floor(currentXp)) + Math.max(0, Math.floor(xpEarned));
  let levelUpBonusCoins = 0;
  const startLevel = level;

  while (xp >= getXpForLevel(level)) {
    xp -= getXpForLevel(level);
    level += 1;
    levelUpBonusCoins += 50 * level;
  }

  return {
    xp,
    level,
    leveledUp: level > startLevel,
    levelUpBonusCoins,
  };
}

export function createDefaultProfile(legacyBestScore = 0, nowMs = Date.now()): PlayerProfile {
  const best = Math.max(0, Math.floor(legacyBestScore));
  const todayKey = getDayKey(nowMs);
  return {
    coins: 120,
    bestScore: best,
    ownedSkins: ['canary'],
    equippedSkin: 'canary',
    ownedPipeThemes: ['emerald'],
    equippedPipeTheme: 'emerald',
    ownedTrails: ['feathers'],
    equippedTrail: 'feathers',
    ownedAtmospheres: [...FREE_ATMOSPHERES],
    equippedAtmosphere: 'golden',
    selectedMode: 'classic',
    bestScoreByMode: {
      classic: best,
      turbo: 0,
      zen: 0,
      daily: 0,
    },
    upgrades: {
      magnet: 0,
      multiplier: 0,
      wings: 0,
      fever: 0,
      dash: 0,
      luck: 0,
    },
    shields: 0,
    headstarts: 0,
    useHeadstart: false,
    revives: 0,
    xp: 0,
    level: 1,
    dailyStreak: 0,
    lastDailyDayKey: '',
    dailyChallengeDayKey: todayKey,
    dailyChallengeBest: 0,
    claimedMissions: [],
    claimedDailyMissions: [],
    dailyMissionProgress: {
      dayKey: todayKey,
      pipes: 0,
      rings: 0,
      nearMisses: 0,
      score: 0,
      fevers: 0,
    },
    lastDailyClaimMs: 0,
    hallOfFame: [],
    stats: {
      totalRuns: 0,
      totalPipes: 0,
      totalRings: 0,
      totalDistance: 0,
      bestStreak: 0,
      totalPurchases: 0,
      totalNearMisses: 0,
      totalDashes: 0,
      totalFevers: 0,
      totalPowerUps: 0,
      totalChestsOpened: 0,
    },
  };
}

export function getSkinDef(id: BirdSkinId): BirdSkinDef {
  return BIRD_SKINS.find((s) => s.id === id) ?? BIRD_SKINS[0];
}

export function getPipeThemeDef(id: PipeThemeId): PipeThemeDef {
  return PIPE_THEMES.find((t) => t.id === id) ?? PIPE_THEMES[0];
}

export function getTrailFxDef(id: TrailFxId): TrailFxDef {
  return TRAIL_FX.find((f) => f.id === id) ?? TRAIL_FX[0];
}

export function getAtmosphereDef(id: AtmospherePreset): AtmosphereItemDef {
  return ATMOSPHERE_ITEMS.find((a) => a.id === id) ?? ATMOSPHERE_ITEMS[0];
}

export function getGameModeDef(id: GameMode): GameModeDef {
  return GAME_MODES.find((m) => m.id === id) ?? GAME_MODES[0];
}

export function computeRunModifiers(
  profile: PlayerProfile,
  modeOverride?: GameMode,
  nowMs = Date.now()
): RunModifiers {
  const mode = modeOverride ?? profile.selectedMode;
  const skinDef = getSkinDef(profile.equippedSkin);
  const skinPerk = skinDef.perkType;
  const multTable = [1, 1.25, 1.5, 2.0, 2.5, 3.0];

  const baseMagnet = profile.upgrades.magnet > 0 ? 2.2 + profile.upgrades.magnet * 1.1 : 0;
  const magnetRadius =
    skinPerk === 'magnet'
      ? Number((baseMagnet > 0 ? baseMagnet * 1.18 : 2.0).toFixed(2))
      : Number(baseMagnet.toFixed(2));

  const baseCoinMult = multTable[profile.upgrades.multiplier] ?? 1;
  const skinCoinMult = skinPerk === 'coins' ? 1.15 : 1;
  const modeCoinMult = mode === 'turbo' ? 1.5 : mode === 'daily' ? 1.25 : mode === 'zen' ? 0.75 : 1;
  const coinMultiplier = Math.round(baseCoinMult * skinCoinMult * modeCoinMult * 100) / 100;

  const modeGapDelta = mode === 'zen' ? 0.55 : mode === 'turbo' ? -0.15 : 0;
  const gapBonus = Number((profile.upgrades.wings * 0.18 + modeGapDelta).toFixed(2));

  const feverGainMult = Number(
    ((1 + profile.upgrades.fever * 0.15) * (skinPerk === 'fever' ? 1.15 : 1)).toFixed(2)
  );
  const feverDuration = Number(
    (6 + profile.upgrades.fever * 0.8 + (skinPerk === 'fever' ? 1.0 : 0)).toFixed(2)
  );

  const rawDashCd = (5.0 - profile.upgrades.dash * 0.5) * (skinPerk === 'dash' ? 0.85 : 1);
  const dashCooldown = Number(Math.max(2.0, rawDashCd).toFixed(2));

  const luckBonus = Number((profile.upgrades.luck * 0.12).toFixed(2));

  const modifiers: RunModifiers = {
    magnetRadius,
    coinMultiplier,
    gapBonus,
    hasShield: profile.shields > 0,
    feverGainMult,
    feverDuration,
    dashCooldown,
    luckBonus,
    headstartPipes: profile.useHeadstart && profile.headstarts > 0 ? 5 : 0,
    hasRevive: profile.revives > 0,
    mode,
    skinPerk,
  };

  if (mode === 'daily') {
    modifiers.dailySeed = getDailySeed(getDayKey(nowMs));
  }

  return modifiers;
}

export function buyOrEquipSkin(
  profile: PlayerProfile,
  id: BirdSkinId
): { ok: boolean; bought: boolean; profile: PlayerProfile } {
  const def = BIRD_SKINS.find((s) => s.id === id);
  if (!def) return { ok: false, bought: false, profile };

  if (profile.ownedSkins.includes(id)) {
    return { ok: true, bought: false, profile: { ...profile, equippedSkin: id } };
  }
  if (profile.coins < def.price) {
    return { ok: false, bought: false, profile };
  }
  return {
    ok: true,
    bought: true,
    profile: {
      ...profile,
      coins: profile.coins - def.price,
      ownedSkins: [...profile.ownedSkins, id],
      equippedSkin: id,
      stats: { ...profile.stats, totalPurchases: profile.stats.totalPurchases + 1 },
    },
  };
}

export function buyOrEquipPipeTheme(
  profile: PlayerProfile,
  id: PipeThemeId
): { ok: boolean; bought: boolean; profile: PlayerProfile } {
  const def = PIPE_THEMES.find((t) => t.id === id);
  if (!def) return { ok: false, bought: false, profile };

  if (profile.ownedPipeThemes.includes(id)) {
    return { ok: true, bought: false, profile: { ...profile, equippedPipeTheme: id } };
  }
  if (profile.coins < def.price) {
    return { ok: false, bought: false, profile };
  }
  return {
    ok: true,
    bought: true,
    profile: {
      ...profile,
      coins: profile.coins - def.price,
      ownedPipeThemes: [...profile.ownedPipeThemes, id],
      equippedPipeTheme: id,
      stats: { ...profile.stats, totalPurchases: profile.stats.totalPurchases + 1 },
    },
  };
}

export function buyOrEquipTrail(
  profile: PlayerProfile,
  id: TrailFxId
): { ok: boolean; bought: boolean; profile: PlayerProfile } {
  const def = TRAIL_FX.find((t) => t.id === id);
  if (!def) return { ok: false, bought: false, profile };

  if (profile.ownedTrails.includes(id)) {
    return { ok: true, bought: false, profile: { ...profile, equippedTrail: id } };
  }
  if (profile.coins < def.price) {
    return { ok: false, bought: false, profile };
  }
  return {
    ok: true,
    bought: true,
    profile: {
      ...profile,
      coins: profile.coins - def.price,
      ownedTrails: [...profile.ownedTrails, id],
      equippedTrail: id,
      stats: { ...profile.stats, totalPurchases: profile.stats.totalPurchases + 1 },
    },
  };
}

export function buyOrEquipAtmosphere(
  profile: PlayerProfile,
  id: AtmospherePreset
): { ok: boolean; bought: boolean; profile: PlayerProfile } {
  const def = ATMOSPHERE_ITEMS.find((a) => a.id === id);
  if (!def) return { ok: false, bought: false, profile };

  if (profile.ownedAtmospheres.includes(id)) {
    return { ok: true, bought: false, profile: { ...profile, equippedAtmosphere: id } };
  }
  if (profile.coins < def.price) {
    return { ok: false, bought: false, profile };
  }
  return {
    ok: true,
    bought: true,
    profile: {
      ...profile,
      coins: profile.coins - def.price,
      ownedAtmospheres: [...profile.ownedAtmospheres, id],
      equippedAtmosphere: id,
      stats: { ...profile.stats, totalPurchases: profile.stats.totalPurchases + 1 },
    },
  };
}

export function setSelectedMode(profile: PlayerProfile, mode: GameMode): PlayerProfile {
  return { ...profile, selectedMode: mode };
}

export function toggleUseHeadstart(profile: PlayerProfile, enabled?: boolean): PlayerProfile {
  if (profile.headstarts <= 0) {
    return { ...profile, useHeadstart: false };
  }
  return { ...profile, useHeadstart: enabled ?? !profile.useHeadstart };
}

export function buyUpgrade(profile: PlayerProfile, id: UpgradeId): { ok: boolean; profile: PlayerProfile } {
  const def = UPGRADES.find((u) => u.id === id);
  if (!def) return { ok: false, profile };

  if (id === 'shield') {
    if (profile.shields >= MAX_SHIELD_STOCK || profile.coins < SHIELD_PRICE) {
      return { ok: false, profile };
    }
    return {
      ok: true,
      profile: {
        ...profile,
        coins: profile.coins - SHIELD_PRICE,
        shields: profile.shields + 1,
        stats: { ...profile.stats, totalPurchases: profile.stats.totalPurchases + 1 },
      },
    };
  }

  if (id === 'headstart') {
    if (profile.headstarts >= MAX_HEADSTART_STOCK || profile.coins < HEADSTART_PRICE) {
      return { ok: false, profile };
    }
    return {
      ok: true,
      profile: {
        ...profile,
        coins: profile.coins - HEADSTART_PRICE,
        headstarts: profile.headstarts + 1,
        useHeadstart: true,
        stats: { ...profile.stats, totalPurchases: profile.stats.totalPurchases + 1 },
      },
    };
  }

  if (id === 'revive') {
    if (profile.revives >= MAX_REVIVE_STOCK || profile.coins < REVIVE_PRICE) {
      return { ok: false, profile };
    }
    return {
      ok: true,
      profile: {
        ...profile,
        coins: profile.coins - REVIVE_PRICE,
        revives: profile.revives + 1,
        stats: { ...profile.stats, totalPurchases: profile.stats.totalPurchases + 1 },
      },
    };
  }

  const currentLvl = profile.upgrades[id];
  if (currentLvl >= def.maxLevel) return { ok: false, profile };
  const cost = def.prices[currentLvl];
  if (cost === undefined || profile.coins < cost) return { ok: false, profile };

  return {
    ok: true,
    profile: {
      ...profile,
      coins: profile.coins - cost,
      upgrades: {
        ...profile.upgrades,
        [id]: currentLvl + 1,
      },
      stats: { ...profile.stats, totalPurchases: profile.stats.totalPurchases + 1 },
    },
  };
}

type ChestCandidate =
  | { kind: 'skin'; id: BirdSkinId; name: string; rarity: ItemRarity }
  | { kind: 'pipe'; id: PipeThemeId; name: string; rarity: ItemRarity }
  | { kind: 'trail'; id: TrailFxId; name: string; rarity: ItemRarity }
  | { kind: 'world'; id: AtmospherePreset; name: string; rarity: ItemRarity };

const RARITY_WEIGHT: Record<ItemRarity, number> = {
  common: 48,
  rare: 30,
  epic: 16,
  legendary: 6,
};

export function openMysteryChest(profile: PlayerProfile, rng: () => number = Math.random): MysteryChestResult {
  if (profile.coins < MYSTERY_CHEST_PRICE) {
    return {
      ok: false,
      rewardTitle: '',
      rewardSubtitle: 'Plumes d’Or insuffisantes',
      rarity: 'common',
      profile,
    };
  }

  const baseProfile: PlayerProfile = {
    ...profile,
    coins: profile.coins - MYSTERY_CHEST_PRICE,
    stats: {
      ...profile.stats,
      totalPurchases: profile.stats.totalPurchases + 1,
      totalChestsOpened: profile.stats.totalChestsOpened + 1,
    },
  };

  const unowned: ChestCandidate[] = [
    ...BIRD_SKINS.filter((s) => !profile.ownedSkins.includes(s.id)).map((s) => ({
      kind: 'skin' as const,
      id: s.id,
      name: s.name,
      rarity: s.rarity,
    })),
    ...PIPE_THEMES.filter((t) => !profile.ownedPipeThemes.includes(t.id)).map((t) => ({
      kind: 'pipe' as const,
      id: t.id,
      name: t.name,
      rarity: t.rarity,
    })),
    ...TRAIL_FX.filter((f) => !profile.ownedTrails.includes(f.id)).map((f) => ({
      kind: 'trail' as const,
      id: f.id,
      name: f.name,
      rarity: f.rarity,
    })),
    ...ATMOSPHERE_ITEMS.filter((a) => !profile.ownedAtmospheres.includes(a.id)).map((a) => ({
      kind: 'world' as const,
      id: a.id,
      name: a.name,
      rarity: a.rarity,
    })),
  ];

  const triggerJackpot = unowned.length === 0 || (unowned.length <= 2 && rng() < 0.35);

  if (triggerJackpot) {
    const legendaryRoll = rng() < 0.35;
    if (legendaryRoll) {
      const bonusCoins = 340;
      const nextRevives = Math.min(MAX_REVIVE_STOCK, baseProfile.revives + 1);
      const nextShields = Math.min(MAX_SHIELD_STOCK, baseProfile.shields + 1);
      return {
        ok: true,
        rewardTitle: 'Jackpot Légendaire !',
        rewardSubtitle: `+${bonusCoins} Plumes · +1 Seconde Chance · +1 Bouclier`,
        rarity: 'legendary',
        profile: {
          ...baseProfile,
          coins: baseProfile.coins + bonusCoins,
          revives: nextRevives,
          shields: nextShields,
        },
      };
    }

    const bonusCoins = 220;
    const nextShields = Math.min(MAX_SHIELD_STOCK, baseProfile.shields + 1);
    const nextHeadstarts = Math.min(MAX_HEADSTART_STOCK, baseProfile.headstarts + 1);
    return {
      ok: true,
      rewardTitle: 'Jackpot Épique !',
      rewardSubtitle: `+${bonusCoins} Plumes · +1 Bouclier · +1 Départ Fusée`,
      rarity: 'epic',
      profile: {
        ...baseProfile,
        coins: baseProfile.coins + bonusCoins,
        shields: nextShields,
        headstarts: nextHeadstarts,
      },
    };
  }

  const totalWeight = unowned.reduce((acc, item) => acc + RARITY_WEIGHT[item.rarity], 0);
  let cursor = Math.max(0, Math.min(0.999999, rng())) * totalWeight;
  let picked = unowned[unowned.length - 1];
  for (const candidate of unowned) {
    cursor -= RARITY_WEIGHT[candidate.rarity];
    if (cursor <= 0) {
      picked = candidate;
      break;
    }
  }

  if (picked.kind === 'skin') {
    return {
      ok: true,
      rewardTitle: picked.name,
      rewardSubtitle: 'Oiseau débloqué dans votre collection !',
      rarity: picked.rarity,
      profile: {
        ...baseProfile,
        ownedSkins: [...baseProfile.ownedSkins, picked.id],
      },
    };
  }
  if (picked.kind === 'pipe') {
    return {
      ok: true,
      rewardTitle: picked.name,
      rewardSubtitle: 'Thème de conduits débloqué !',
      rarity: picked.rarity,
      profile: {
        ...baseProfile,
        ownedPipeThemes: [...baseProfile.ownedPipeThemes, picked.id],
      },
    };
  }
  if (picked.kind === 'trail') {
    return {
      ok: true,
      rewardTitle: picked.name,
      rewardSubtitle: 'Traînée aérienne débloquée !',
      rarity: picked.rarity,
      profile: {
        ...baseProfile,
        ownedTrails: [...baseProfile.ownedTrails, picked.id],
      },
    };
  }
  return {
    ok: true,
    rewardTitle: picked.name,
    rewardSubtitle: 'Nouveau monde atmosphérique débloqué !',
    rarity: picked.rarity,
    profile: {
      ...baseProfile,
      ownedAtmospheres: [...baseProfile.ownedAtmospheres, picked.id],
    },
  };
}

export function canClaimDailyReward(profile: PlayerProfile, nowMs = Date.now()): boolean {
  const todayKey = getDayKey(nowMs);
  if (profile.lastDailyDayKey) {
    return profile.lastDailyDayKey !== todayKey;
  }
  if (profile.lastDailyClaimMs > 0) {
    return nowMs - profile.lastDailyClaimMs >= DAILY_COOLDOWN_MS && getDayKey(profile.lastDailyClaimMs) !== todayKey;
  }
  return true;
}

export function claimDailyReward(
  profile: PlayerProfile,
  nowMs = Date.now()
): { ok: boolean; reward: number; streakDay: number; bonusShield: boolean; profile: PlayerProfile } {
  if (!canClaimDailyReward(profile, nowMs)) {
    return {
      ok: false,
      reward: 0,
      streakDay: profile.dailyStreak,
      bonusShield: false,
      profile,
    };
  }

  const todayKey = getDayKey(nowMs);
  const yesterdayKey = getPreviousDayKey(todayKey);
  const nextStreak =
    profile.lastDailyDayKey === yesterdayKey ? (profile.dailyStreak >= 7 ? 1 : profile.dailyStreak + 1) : 1;
  const reward = DAILY_STREAK_REWARDS[nextStreak - 1] ?? DAILY_REWARD_COINS;
  const bonusShield = nextStreak === 7;
  const nextShields = bonusShield ? Math.min(MAX_SHIELD_STOCK, profile.shields + 1) : profile.shields;

  return {
    ok: true,
    reward,
    streakDay: nextStreak,
    bonusShield,
    profile: {
      ...profile,
      coins: profile.coins + reward,
      shields: nextShields,
      dailyStreak: nextStreak,
      lastDailyDayKey: todayKey,
      lastDailyClaimMs: nowMs,
    },
  };
}

export function isMissionClaimable(profile: PlayerProfile, missionId: string): boolean {
  if (profile.claimedMissions.includes(missionId)) return false;
  const def = MISSIONS.find((m) => m.id === missionId);
  if (!def) return false;
  return def.progress(profile) >= def.target;
}

export function claimMission(
  profile: PlayerProfile,
  missionId: string
): { ok: boolean; reward: number; profile: PlayerProfile } {
  if (!isMissionClaimable(profile, missionId)) {
    return { ok: false, reward: 0, profile };
  }
  const def = MISSIONS.find((m) => m.id === missionId)!;
  return {
    ok: true,
    reward: def.reward,
    profile: {
      ...profile,
      coins: profile.coins + def.reward,
      claimedMissions: [...profile.claimedMissions, missionId],
    },
  };
}

export function isDailyMissionClaimable(
  profile: PlayerProfile,
  missionId: string,
  nowMs = Date.now()
): boolean {
  const todayKey = getDayKey(nowMs);
  if (profile.claimedDailyMissions.includes(missionId)) return false;
  const missions = getDailyMissions(todayKey);
  const def = missions.find((m) => m.id === missionId);
  if (!def) return false;
  return def.progress(profile) >= def.target;
}

export function claimDailyMission(
  profile: PlayerProfile,
  missionId: string,
  nowMs = Date.now()
): { ok: boolean; reward: number; profile: PlayerProfile } {
  const todayKey = getDayKey(nowMs);
  if (!isDailyMissionClaimable(profile, missionId, nowMs)) {
    return { ok: false, reward: 0, profile };
  }
  const def = getDailyMissions(todayKey).find((m) => m.id === missionId)!;
  return {
    ok: true,
    reward: def.reward,
    profile: {
      ...profile,
      coins: profile.coins + def.reward,
      claimedDailyMissions: [...profile.claimedDailyMissions, missionId],
    },
  };
}

export function countUnclaimedRewards(profile: PlayerProfile, nowMs = Date.now()): number {
  let count = canClaimDailyReward(profile, nowMs) ? 1 : 0;
  for (const m of MISSIONS) {
    if (isMissionClaimable(profile, m.id)) count += 1;
  }
  const todayKey = getDayKey(nowMs);
  for (const dm of getDailyMissions(todayKey)) {
    if (isDailyMissionClaimable(profile, dm.id, nowMs)) count += 1;
  }
  return count;
}

export function applyRunCompletion(
  profile: PlayerProfile,
  summary: RunSummary,
  consumed: RunConsumedItems | boolean = { shield: false, headstart: false, revive: false },
  nowMs = Date.now()
): PlayerProfile {
  const consumedObj: RunConsumedItems =
    typeof consumed === 'boolean'
      ? { shield: consumed, headstart: false, revive: false }
      : consumed;

  const todayKey = getDayKey(nowMs);
  const xpEarned = summary.xpEarned > 0 ? summary.xpEarned : computeRunXp(summary);
  const levelProg = computeLevelProgression(profile.level, profile.xp, xpEarned);

  const prevModeBest = profile.bestScoreByMode[summary.mode] ?? 0;
  const nextBestScoreByMode: Record<GameMode, number> = {
    ...profile.bestScoreByMode,
    [summary.mode]: Math.max(prevModeBest, summary.score),
  };

  const sameDailyChallengeDay = profile.dailyChallengeDayKey === todayKey;
  const nextDailyChallengeBest =
    summary.mode === 'daily'
      ? sameDailyChallengeDay
        ? Math.max(profile.dailyChallengeBest, summary.score)
        : summary.score
      : sameDailyChallengeDay
        ? profile.dailyChallengeBest
        : 0;

  const sameMissionDay = profile.dailyMissionProgress.dayKey === todayKey;
  const baseDailyProgress = sameMissionDay
    ? profile.dailyMissionProgress
    : { dayKey: todayKey, pipes: 0, rings: 0, nearMisses: 0, score: 0, fevers: 0 };

  const nextDailyMissionProgress = {
    dayKey: todayKey,
    pipes: baseDailyProgress.pipes + summary.pipesCleared,
    rings: baseDailyProgress.rings + summary.ringsCollected,
    nearMisses: baseDailyProgress.nearMisses + summary.nearMisses,
    score: Math.max(baseDailyProgress.score, summary.score),
    fevers: baseDailyProgress.fevers + summary.feversTriggered,
  };

  const nextClaimedDailyMissions = sameMissionDay
    ? profile.claimedDailyMissions
    : [];

  let nextHallOfFame: HallOfFameEntry[] = [...profile.hallOfFame];
  if (summary.score > 0) {
    nextHallOfFame.push({
      score: summary.score,
      mode: summary.mode,
      medal: summary.medal,
      dateIso: new Date(nowMs).toISOString(),
      skin: profile.equippedSkin,
    });
    nextHallOfFame = nextHallOfFame
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  const nextShields = consumedObj.shield ? Math.max(0, profile.shields - 1) : profile.shields;
  const nextHeadstarts = consumedObj.headstart ? Math.max(0, profile.headstarts - 1) : profile.headstarts;
  const nextRevives = consumedObj.revive ? Math.max(0, profile.revives - 1) : profile.revives;

  return {
    ...profile,
    coins: profile.coins + summary.coinsEarned + levelProg.levelUpBonusCoins,
    bestScore: Math.max(profile.bestScore, summary.score),
    bestScoreByMode: nextBestScoreByMode,
    shields: nextShields,
    headstarts: nextHeadstarts,
    useHeadstart: nextHeadstarts > 0 ? profile.useHeadstart : false,
    revives: nextRevives,
    xp: levelProg.xp,
    level: levelProg.level,
    dailyChallengeDayKey: todayKey,
    dailyChallengeBest: nextDailyChallengeBest,
    dailyMissionProgress: nextDailyMissionProgress,
    claimedDailyMissions: nextClaimedDailyMissions,
    hallOfFame: nextHallOfFame,
    stats: {
      ...profile.stats,
      totalRuns: profile.stats.totalRuns + 1,
      totalPipes: profile.stats.totalPipes + summary.pipesCleared,
      totalRings: profile.stats.totalRings + summary.ringsCollected,
      totalDistance: profile.stats.totalDistance + summary.distanceMeters,
      bestStreak: Math.max(profile.stats.bestStreak, summary.bestStreak),
      totalNearMisses: profile.stats.totalNearMisses + summary.nearMisses,
      totalDashes: profile.stats.totalDashes + summary.dashesUsed,
      totalFevers: profile.stats.totalFevers + summary.feversTriggered,
      totalPowerUps: profile.stats.totalPowerUps + summary.powerUpsCollected,
    },
  };
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(value)));
}

export function migrateProfile(
  parsed: Partial<PlayerProfile> | null | undefined,
  legacyBestScore = 0,
  nowMs = Date.now()
): PlayerProfile {
  const defaults = createDefaultProfile(legacyBestScore, nowMs);
  if (!parsed || typeof parsed !== 'object') return defaults;

  const validSkinIds = new Set(BIRD_SKINS.map((s) => s.id));
  const validPipeIds = new Set(PIPE_THEMES.map((p) => p.id));
  const validTrailIds = new Set(TRAIL_FX.map((t) => t.id));
  const validAtmoIds = new Set(ATMOSPHERE_ITEMS.map((a) => a.id));
  const validModes = new Set(GAME_MODES.map((m) => m.id));

  const ownedSkinsRaw = Array.isArray(parsed.ownedSkins)
    ? parsed.ownedSkins.filter((id): id is BirdSkinId => validSkinIds.has(id))
    : [];
  const ownedSkins = ownedSkinsRaw.length > 0 ? Array.from(new Set(ownedSkinsRaw)) : defaults.ownedSkins;

  const ownedPipesRaw = Array.isArray(parsed.ownedPipeThemes)
    ? parsed.ownedPipeThemes.filter((id): id is PipeThemeId => validPipeIds.has(id))
    : [];
  const ownedPipeThemes = ownedPipesRaw.length > 0 ? Array.from(new Set(ownedPipesRaw)) : defaults.ownedPipeThemes;

  const ownedTrailsRaw = Array.isArray(parsed.ownedTrails)
    ? parsed.ownedTrails.filter((id): id is TrailFxId => validTrailIds.has(id))
    : [];
  const ownedTrails = ownedTrailsRaw.length > 0 ? Array.from(new Set(ownedTrailsRaw)) : defaults.ownedTrails;

  const ownedAtmosRaw = Array.isArray(parsed.ownedAtmospheres)
    ? parsed.ownedAtmospheres.filter((id): id is AtmospherePreset => validAtmoIds.has(id))
    : [];
  const ownedAtmospheres = Array.from(new Set<AtmospherePreset>([...FREE_ATMOSPHERES, ...ownedAtmosRaw]));

  const equippedSkin =
    parsed.equippedSkin && ownedSkins.includes(parsed.equippedSkin) ? parsed.equippedSkin : ownedSkins[0];
  const equippedPipeTheme =
    parsed.equippedPipeTheme && ownedPipeThemes.includes(parsed.equippedPipeTheme)
      ? parsed.equippedPipeTheme
      : ownedPipeThemes[0];
  const equippedTrail =
    parsed.equippedTrail && ownedTrails.includes(parsed.equippedTrail) ? parsed.equippedTrail : ownedTrails[0];
  const equippedAtmosphere =
    parsed.equippedAtmosphere && ownedAtmospheres.includes(parsed.equippedAtmosphere)
      ? parsed.equippedAtmosphere
      : defaults.equippedAtmosphere;

  const selectedMode =
    parsed.selectedMode && validModes.has(parsed.selectedMode) ? parsed.selectedMode : defaults.selectedMode;

  const bestScore = Math.max(
    defaults.bestScore,
    clampInt(parsed.bestScore, 0, Number.MAX_SAFE_INTEGER, 0)
  );

  const rawByMode = parsed.bestScoreByMode;
  const hasRawByMode = Boolean(rawByMode && typeof rawByMode === 'object');
  const bestScoreByMode: Record<GameMode, number> = {
    classic: hasRawByMode
      ? clampInt(rawByMode?.classic, 0, Number.MAX_SAFE_INTEGER, 0)
      : bestScore,
    turbo: clampInt(rawByMode?.turbo, 0, Number.MAX_SAFE_INTEGER, 0),
    zen: clampInt(rawByMode?.zen, 0, Number.MAX_SAFE_INTEGER, 0),
    daily: clampInt(rawByMode?.daily, 0, Number.MAX_SAFE_INTEGER, 0),
  };

  const rawUpgrades = parsed.upgrades;
  const upgrades = {
    magnet: clampInt(rawUpgrades?.magnet, 0, MAX_UPGRADE_LEVEL, 0),
    multiplier: clampInt(rawUpgrades?.multiplier, 0, MAX_UPGRADE_LEVEL, 0),
    wings: clampInt(rawUpgrades?.wings, 0, MAX_UPGRADE_LEVEL, 0),
    fever: clampInt(rawUpgrades?.fever, 0, MAX_UPGRADE_LEVEL, 0),
    dash: clampInt(rawUpgrades?.dash, 0, MAX_UPGRADE_LEVEL, 0),
    luck: clampInt(rawUpgrades?.luck, 0, MAX_UPGRADE_LEVEL, 0),
  };

  const rawStats = parsed.stats;
  const stats = {
    totalRuns: clampInt(rawStats?.totalRuns, 0, Number.MAX_SAFE_INTEGER, 0),
    totalPipes: clampInt(rawStats?.totalPipes, 0, Number.MAX_SAFE_INTEGER, 0),
    totalRings: clampInt(rawStats?.totalRings, 0, Number.MAX_SAFE_INTEGER, 0),
    totalDistance: clampInt(rawStats?.totalDistance, 0, Number.MAX_SAFE_INTEGER, 0),
    bestStreak: clampInt(rawStats?.bestStreak, 0, Number.MAX_SAFE_INTEGER, 0),
    totalPurchases: clampInt(rawStats?.totalPurchases, 0, Number.MAX_SAFE_INTEGER, 0),
    totalNearMisses: clampInt(rawStats?.totalNearMisses, 0, Number.MAX_SAFE_INTEGER, 0),
    totalDashes: clampInt(rawStats?.totalDashes, 0, Number.MAX_SAFE_INTEGER, 0),
    totalFevers: clampInt(rawStats?.totalFevers, 0, Number.MAX_SAFE_INTEGER, 0),
    totalPowerUps: clampInt(rawStats?.totalPowerUps, 0, Number.MAX_SAFE_INTEGER, 0),
    totalChestsOpened: clampInt(rawStats?.totalChestsOpened, 0, Number.MAX_SAFE_INTEGER, 0),
  };

  const lastDailyClaimMs = clampInt(parsed.lastDailyClaimMs, 0, Number.MAX_SAFE_INTEGER, 0);
  const lastDailyDayKey =
    typeof parsed.lastDailyDayKey === 'string' && parsed.lastDailyDayKey.length > 0
      ? parsed.lastDailyDayKey
      : lastDailyClaimMs > 0
        ? getDayKey(lastDailyClaimMs)
        : '';

  const dailyStreak =
    typeof parsed.dailyStreak === 'number'
      ? clampInt(parsed.dailyStreak, 0, 7, 0)
      : lastDailyDayKey
        ? 1
        : 0;

  const todayKey = getDayKey(nowMs);
  const rawDailyProg = parsed.dailyMissionProgress;
  const dailyMissionProgress =
    rawDailyProg && typeof rawDailyProg.dayKey === 'string' && rawDailyProg.dayKey === todayKey
      ? {
          dayKey: todayKey,
          pipes: clampInt(rawDailyProg.pipes, 0, Number.MAX_SAFE_INTEGER, 0),
          rings: clampInt(rawDailyProg.rings, 0, Number.MAX_SAFE_INTEGER, 0),
          nearMisses: clampInt(rawDailyProg.nearMisses, 0, Number.MAX_SAFE_INTEGER, 0),
          score: clampInt(rawDailyProg.score, 0, Number.MAX_SAFE_INTEGER, 0),
          fevers: clampInt(rawDailyProg.fevers, 0, Number.MAX_SAFE_INTEGER, 0),
        }
      : defaults.dailyMissionProgress;

  const claimedDailyMissions =
    Array.isArray(parsed.claimedDailyMissions) && rawDailyProg?.dayKey === todayKey
      ? parsed.claimedDailyMissions.filter((id): id is string => typeof id === 'string')
      : [];

  const dailyChallengeDayKey =
    typeof parsed.dailyChallengeDayKey === 'string' && parsed.dailyChallengeDayKey === todayKey
      ? todayKey
      : todayKey;
  const dailyChallengeBest =
    parsed.dailyChallengeDayKey === todayKey
      ? clampInt(parsed.dailyChallengeBest, 0, Number.MAX_SAFE_INTEGER, 0)
      : 0;

  const hallOfFame = Array.isArray(parsed.hallOfFame)
    ? parsed.hallOfFame
        .filter(
          (entry): entry is HallOfFameEntry =>
            Boolean(entry) &&
            typeof entry.score === 'number' &&
            validModes.has(entry.mode) &&
            typeof entry.dateIso === 'string' &&
            validSkinIds.has(entry.skin)
        )
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
    : [];

  const headstarts = clampInt(parsed.headstarts, 0, MAX_HEADSTART_STOCK, 0);

  return {
    coins: clampInt(parsed.coins, 0, Number.MAX_SAFE_INTEGER, defaults.coins),
    bestScore,
    ownedSkins,
    equippedSkin,
    ownedPipeThemes,
    equippedPipeTheme,
    ownedTrails,
    equippedTrail,
    ownedAtmospheres,
    equippedAtmosphere,
    selectedMode,
    bestScoreByMode,
    upgrades,
    shields: clampInt(parsed.shields, 0, MAX_SHIELD_STOCK, 0),
    headstarts,
    useHeadstart: headstarts > 0 ? Boolean(parsed.useHeadstart) : false,
    revives: clampInt(parsed.revives, 0, MAX_REVIVE_STOCK, 0),
    xp: clampInt(parsed.xp, 0, Number.MAX_SAFE_INTEGER, 0),
    level: clampInt(parsed.level, 1, Number.MAX_SAFE_INTEGER, 1),
    dailyStreak,
    lastDailyDayKey,
    dailyChallengeDayKey,
    dailyChallengeBest,
    claimedMissions: Array.isArray(parsed.claimedMissions)
      ? parsed.claimedMissions.filter((id): id is string => typeof id === 'string')
      : [],
    claimedDailyMissions,
    dailyMissionProgress,
    lastDailyClaimMs,
    hallOfFame,
    stats,
  };
}

export function loadProfile(nowMs = Date.now()): PlayerProfile {
  const defaults = createDefaultProfile(0, nowMs);
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      const legacyBest = Number.parseInt(window.localStorage.getItem('flappy3d_best_score_v1') || '0', 10);
      return createDefaultProfile(Number.isFinite(legacyBest) ? legacyBest : 0, nowMs);
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return migrateProfile(parsed, 0, nowMs);
  } catch {
    return defaults;
  }
}

export function saveProfile(profile: PlayerProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    window.localStorage.setItem('flappy3d_best_score_v1', String(profile.bestScore));
  } catch {
    // Ignore storage errors
  }
}
