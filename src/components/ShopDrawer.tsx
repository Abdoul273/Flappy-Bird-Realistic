import React, { useMemo, useState } from 'react';
import {
  ATMOSPHERE_ITEMS,
  BIRD_SKINS,
  DAILY_STREAK_REWARDS,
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
  canClaimDailyReward,
  getDailyMissions,
  getDayKey,
  getGameModeDef,
  getPilotRankTitle,
  getSkinDef,
  getXpForLevel,
  isDailyMissionClaimable,
  isMissionClaimable,
  type MysteryChestResult,
} from '../game/shop';
import type {
  AtmospherePreset,
  BirdSkinId,
  ItemRarity,
  MedalTier,
  PipeThemeId,
  PlayerProfile,
  TrailFxId,
  UpgradeId,
} from '../game/types';

export type ShopTab = 'birds' | 'pipes' | 'trails' | 'worlds' | 'upgrades' | 'chest' | 'missions';

interface ShopDrawerProps {
  open: boolean;
  initialTab: ShopTab;
  profile: PlayerProfile;
  feedbackToast: string | null;
  lastChestReward: MysteryChestResult | null;
  onClose: () => void;
  onBuyOrEquipSkin: (id: BirdSkinId) => void;
  onBuyOrEquipPipe: (id: PipeThemeId) => void;
  onBuyOrEquipTrail: (id: TrailFxId) => void;
  onBuyOrEquipAtmosphere: (id: AtmospherePreset) => void;
  onBuyUpgrade: (id: UpgradeId) => void;
  onOpenMysteryChest: () => void;
  onClaimDaily: () => void;
  onClaimDailyMission: (missionId: string) => void;
  onClaimMission: (missionId: string) => void;
}

export function PlumeCoinIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#eab308" stroke="#713f12" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="7.2" fill="none" stroke="#fef08a" strokeWidth="1.1" opacity="0.7" />
      <path
        d="M8.2 15.8 C9.2 11.4, 12.2 8.2, 16.5 7.6 C15.2 11.2, 13 13.8, 9.6 15.2 Z"
        fill="#713f12"
      />
    </svg>
  );
}

function ShieldBadgeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function RocketIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

function PhoenixFeatherIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
      <line x1="16" y1="8" x2="2" y2="22" />
      <line x1="17.5" y1="15" x2="9" y2="15" />
    </svg>
  );
}

function ChestIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="M3 12h18" />
      <path d="M5 8V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2" />
      <rect x="10" y="10.5" width="4" height="3.5" rx="0.8" fill="currentColor" />
    </svg>
  );
}

function SparkleIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
    </svg>
  );
}

const RARITY_STYLES: Record<
  ItemRarity,
  { label: string; badge: string; border: string; glow: string }
> = {
  common: {
    label: 'Commun',
    badge: 'bg-slate-500/20 text-slate-200 border-slate-400/30',
    border: 'border-white/10 hover:border-white/22',
    glow: '',
  },
  rare: {
    label: 'Rare',
    badge: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    border: 'border-sky-400/25 hover:border-sky-300/45',
    glow: '',
  },
  epic: {
    label: 'Épique',
    badge: 'bg-violet-500/22 text-violet-200 border-violet-400/45',
    border: 'border-violet-400/30 hover:border-violet-300/55',
    glow: 'shadow-[0_0_20px_rgba(139,92,246,0.12)]',
  },
  legendary: {
    label: 'Légendaire',
    badge: 'bg-amber-400/22 text-amber-200 border-amber-300/55',
    border: 'border-amber-400/45 hover:border-amber-300/75',
    glow: 'card-shimmer shadow-[0_0_24px_rgba(251,191,36,0.16)]',
  },
};

const MEDAL_SHORT: Record<MedalTier, { label: string; color: string }> = {
  none: { label: '—', color: 'text-stone-400' },
  bronze: { label: 'Bronze', color: 'text-orange-300' },
  silver: { label: 'Argent', color: 'text-slate-200' },
  gold: { label: 'Or', color: 'text-amber-300' },
  platinum: { label: 'Platine', color: 'text-sky-300' },
  diamond: { label: 'Diamant', color: 'text-cyan-200' },
};

const TABS: Array<{ id: ShopTab; label: string }> = [
  { id: 'birds', label: 'Oiseaux' },
  { id: 'pipes', label: 'Conduits' },
  { id: 'trails', label: 'Traînées' },
  { id: 'worlds', label: 'Mondes' },
  { id: 'upgrades', label: 'Améliorations' },
  { id: 'chest', label: 'Coffre' },
  { id: 'missions', label: 'Missions' },
];

const PERMANENT_UPGRADE_IDS: ReadonlySet<UpgradeId> = new Set([
  'magnet',
  'multiplier',
  'wings',
  'fever',
  'dash',
  'luck',
]);

function formatShortDateFr(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  try {
    return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(ts));
  } catch {
    return iso.slice(0, 10);
  }
}

export const ShopDrawer: React.FC<ShopDrawerProps> = ({
  open,
  initialTab,
  profile,
  feedbackToast,
  lastChestReward,
  onClose,
  onBuyOrEquipSkin,
  onBuyOrEquipPipe,
  onBuyOrEquipTrail,
  onBuyOrEquipAtmosphere,
  onBuyUpgrade,
  onOpenMysteryChest,
  onClaimDaily,
  onClaimDailyMission,
  onClaimMission,
}) => {
  const [activeTab, setActiveTab] = useState<ShopTab>(initialTab);

  React.useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  const nowMs = Date.now();
  const todayKey = getDayKey(nowMs);
  const yesterdayKey = getDayKey(nowMs - 24 * 60 * 60 * 1000);
  const dailyMissions = useMemo(() => getDailyMissions(todayKey), [todayKey]);

  const sortedCareerMissions = useMemo(() => {
    return [...MISSIONS].sort((a, b) => {
      const aClaimed = profile.claimedMissions.includes(a.id);
      const bClaimed = profile.claimedMissions.includes(b.id);
      const aReady = !aClaimed && a.progress(profile) >= a.target;
      const bReady = !bClaimed && b.progress(profile) >= b.target;
      const aOrder = aReady ? 0 : aClaimed ? 2 : 1;
      const bOrder = bReady ? 0 : bClaimed ? 2 : 1;
      return aOrder - bOrder;
    });
  }, [profile]);

  if (!open) return null;

  const dailyReady = canClaimDailyReward(profile);
  const claimableCareerCount = MISSIONS.filter((m) => isMissionClaimable(profile, m.id)).length;
  const claimableDailyCount = dailyMissions.filter((m) => isDailyMissionClaimable(profile, m.id)).length;
  const totalMissionBadges = (dailyReady ? 1 : 0) + claimableCareerCount + claimableDailyCount;
  const canAffordChest = profile.coins >= MYSTERY_CHEST_PRICE;

  const totalCatalogItems =
    BIRD_SKINS.length + PIPE_THEMES.length + TRAIL_FX.length + ATMOSPHERE_ITEMS.length;
  const ownedCatalogItems =
    profile.ownedSkins.length +
    profile.ownedPipeThemes.length +
    profile.ownedTrails.length +
    profile.ownedAtmospheres.length;
  const unownedCatalogCount = Math.max(0, totalCatalogItems - ownedCatalogItems);

  const permanentUpgrades = UPGRADES.filter((u) => PERMANENT_UPGRADE_IDS.has(u.id));
  const consumableUpgrades = UPGRADES.filter((u) => !PERMANENT_UPGRADE_IDS.has(u.id));

  const xpNeeded = getXpForLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / Math.max(1, xpNeeded)) * 100));
  const rankTitle = getPilotRankTitle(profile.level);

  const effectiveStreak =
    dailyReady && profile.lastDailyDayKey !== yesterdayKey ? 0 : profile.dailyStreak;
  const nextStreakIndex = dailyReady
    ? Math.min(6, effectiveStreak >= 7 ? 0 : effectiveStreak)
    : Math.max(0, effectiveStreak - 1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-drawer-title"
      className="fixed inset-0 z-20 pointer-events-none flex justify-end"
    >
      {/* Subtle click-outside backdrop on the left 3D preview area */}
      <div
        className="flex-1 pointer-events-auto"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Right-anchored Atelier & Boutique panel leaving the live 3D bird unobstructed on the left */}
      <aside className="pointer-events-auto w-full max-w-[590px] h-full glass-panel border-l border-amber-200/20 flex flex-col animate-drawer-enter">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2 id="shop-drawer-title" className="font-display text-2xl font-extrabold text-white tracking-tight">
                Atelier & Boutique
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/15 border border-amber-300/35 text-amber-200 whitespace-nowrap">
                Niv. {profile.level} · {rankTitle}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-xs text-stone-400">
              <span>Aperçu 3D en direct</span>
              <span aria-hidden="true">·</span>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${xpPct}%` }} />
                </div>
                <span className="font-mono-tabular text-[11px] text-stone-300">
                  {profile.xp}/{xpNeeded} XP
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              data-testid="shop-coins-balance"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#162233]/90 border border-amber-300/30"
            >
              <PlumeCoinIcon className="w-4 h-4" />
              <span className="font-mono-tabular text-sm font-bold text-amber-300">
                {profile.coins}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la boutique"
              className="px-3.5 py-2 rounded-lg bg-[#192536] hover:bg-[#24344b] border border-white/14 text-stone-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Fermer
            </button>
          </div>
        </div>

        {/* Daily Reward Quick Banner (visible outside missions tab when ready) */}
        {dailyReady && activeTab !== 'missions' && (
          <div className="mx-6 mt-3.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/16 via-[#1a2637] to-[#162030] border border-amber-400/40 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-amber-200 uppercase tracking-wide">
                Série Quotidienne — Jour {nextStreakIndex + 1} disponible
              </div>
              <div className="text-xs text-stone-200 mt-0.5">
                Récupérez <strong className="font-mono-tabular text-amber-300">+{DAILY_STREAK_REWARDS[nextStreakIndex]} Plumes</strong>
                {nextStreakIndex === 6 ? ' + 1 Bouclier offert' : ''}
              </div>
            </div>
            <button
              type="button"
              onClick={onClaimDaily}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Réclamer
            </button>
          </div>
        )}

        {/* Inline action feedback bar */}
        {feedbackToast && (
          <div
            role="status"
            className="mx-6 mt-3 px-3.5 py-2 rounded-lg bg-emerald-950/85 border border-emerald-400/40 text-xs font-medium text-emerald-200"
          >
            {feedbackToast}
          </div>
        )}

        {/* 7-Tab Navigation Bar */}
        <div
          role="tablist"
          aria-label="Catégories de la boutique"
          className="px-6 pt-3.5 pb-3 border-b border-white/10 flex items-center gap-1 overflow-x-auto shop-scroll"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const showMissionsCount = tab.id === 'missions' && totalMissionBadges > 0;
            const showChestReady = tab.id === 'chest' && canAffordChest;

            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  active
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-[0_4px_14px_rgba(251,191,36,0.28)]'
                    : 'text-stone-300 hover:text-white hover:bg-white/8'
                }`}
              >
                <span>{tab.label}</span>
                {showMissionsCount && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full font-mono-tabular text-[10px] font-bold ${
                      active ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-400/20 text-amber-300'
                    }`}
                  >
                    {totalMissionBadges}
                  </span>
                )}
                {showChestReady && !active && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-300" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Catalog Content */}
        <div className="flex-1 overflow-y-auto shop-scroll px-6 py-5 space-y-4">
          {/* TAB 1: 12 3D BIRD SKINS */}
          {activeTab === 'birds' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BIRD_SKINS.map((skin) => {
                const owned = profile.ownedSkins.includes(skin.id);
                const equipped = profile.equippedSkin === skin.id;
                const affordable = profile.coins >= skin.price;
                const rarity = RARITY_STYLES[skin.rarity];

                return (
                  <div
                    key={skin.id}
                    className={`rounded-xl p-4 border glass-card transition-all flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'border-amber-400/75 ring-1 ring-amber-400/35 bg-[#182538]/95'
                        : `${rarity.border} ${rarity.glow}`
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center">
                          <span
                            className="w-6 h-6 rounded-full border border-white/30 shadow-inner shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${skin.swatchPrimary} 0%, ${skin.swatchAccent} 100%)`,
                            }}
                            aria-hidden="true"
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0 -ml-2"
                            style={{ backgroundColor: skin.swatchAccent }}
                            aria-hidden="true"
                          />
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${rarity.badge}`}
                        >
                          {rarity.label}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-display text-base font-bold text-white leading-snug">
                        {skin.name}
                      </h3>
                      <p className="mt-1 text-xs text-stone-400 leading-relaxed">
                        {skin.subtitle}
                      </p>

                      {/* Bird passive perk pill */}
                      <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/10 text-[11px] font-semibold text-amber-200/95">
                        <SparkleIcon className="w-3 h-3 text-amber-300" />
                        <span>{skin.perkLabel}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !affordable}
                      onClick={() => onBuyOrEquipSkin(skin.id)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        equipped
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 cursor-default'
                          : owned
                            ? 'bg-[#1f3047] hover:bg-[#2a405e] text-white cursor-pointer'
                            : affordable
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer'
                              : 'bg-[#17202d] text-stone-500 border border-white/8 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        'Équipé'
                      ) : owned ? (
                        'Équiper'
                      ) : (
                        <>
                          <span>Acheter</span>
                          <span aria-hidden="true">·</span>
                          <PlumeCoinIcon className="w-3.5 h-3.5" />
                          <span className="font-mono-tabular">{skin.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: 8 3D PIPE THEMES */}
          {activeTab === 'pipes' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PIPE_THEMES.map((theme) => {
                const owned = profile.ownedPipeThemes.includes(theme.id);
                const equipped = profile.equippedPipeTheme === theme.id;
                const affordable = profile.coins >= theme.price;
                const rarity = RARITY_STYLES[theme.rarity];

                return (
                  <div
                    key={theme.id}
                    className={`rounded-xl p-4 border glass-card transition-all flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'border-amber-400/75 ring-1 ring-amber-400/35 bg-[#182538]/95'
                        : `${rarity.border} ${rarity.glow}`
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-7 h-4 rounded-sm border border-white/25"
                            style={{ backgroundColor: theme.swatchPrimary }}
                            aria-hidden="true"
                          />
                          <span
                            className="w-3 h-4 rounded-sm border border-white/25"
                            style={{ backgroundColor: theme.swatchAccent }}
                            aria-hidden="true"
                          />
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${rarity.badge}`}
                        >
                          {rarity.label}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-display text-base font-bold text-white">
                        {theme.name}
                      </h3>
                      <p className="mt-1 text-xs text-stone-400 leading-relaxed">
                        {theme.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !affordable}
                      onClick={() => onBuyOrEquipPipe(theme.id)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        equipped
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 cursor-default'
                          : owned
                            ? 'bg-[#1f3047] hover:bg-[#2a405e] text-white cursor-pointer'
                            : affordable
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer'
                              : 'bg-[#17202d] text-stone-500 border border-white/8 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        'Équipé'
                      ) : owned ? (
                        'Équiper'
                      ) : (
                        <>
                          <span>Acheter</span>
                          <span aria-hidden="true">·</span>
                          <PlumeCoinIcon className="w-3.5 h-3.5" />
                          <span className="font-mono-tabular">{theme.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: 8 PARTICLE TRAILS */}
          {activeTab === 'trails' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TRAIL_FX.map((fx) => {
                const owned = profile.ownedTrails.includes(fx.id);
                const equipped = profile.equippedTrail === fx.id;
                const affordable = profile.coins >= fx.price;
                const rarity = RARITY_STYLES[fx.rarity];

                return (
                  <div
                    key={fx.id}
                    className={`rounded-xl p-4 border glass-card transition-all flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'border-amber-400/75 ring-1 ring-amber-400/35 bg-[#182538]/95'
                        : `${rarity.border} ${rarity.glow}`
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-8 h-3.5 rounded-full border border-white/25"
                            style={{
                              background: `linear-gradient(90deg, ${fx.swatchPrimary} 0%, ${fx.swatchAccent} 100%)`,
                            }}
                            aria-hidden="true"
                          />
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${rarity.badge}`}
                        >
                          {rarity.label}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-display text-base font-bold text-white">
                        {fx.name}
                      </h3>
                      <p className="mt-1 text-xs text-stone-400 leading-relaxed">
                        {fx.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !affordable}
                      onClick={() => onBuyOrEquipTrail(fx.id)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        equipped
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 cursor-default'
                          : owned
                            ? 'bg-[#1f3047] hover:bg-[#2a405e] text-white cursor-pointer'
                            : affordable
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer'
                              : 'bg-[#17202d] text-stone-500 border border-white/8 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        'Équipé'
                      ) : owned ? (
                        'Équiper'
                      ) : (
                        <>
                          <span>Acheter</span>
                          <span aria-hidden="true">·</span>
                          <PlumeCoinIcon className="w-3.5 h-3.5" />
                          <span className="font-mono-tabular">{fx.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: 6 ATMOSPHERE WORLDS */}
          {activeTab === 'worlds' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ATMOSPHERE_ITEMS.map((world) => {
                const owned = profile.ownedAtmospheres.includes(world.id);
                const equipped = profile.equippedAtmosphere === world.id;
                const affordable = profile.coins >= world.price;
                const rarity = RARITY_STYLES[world.rarity];

                return (
                  <div
                    key={world.id}
                    className={`rounded-xl p-4 border glass-card transition-all flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'border-amber-400/75 ring-1 ring-amber-400/35 bg-[#182538]/95'
                        : `${rarity.border} ${rarity.glow}`
                    }`}
                  >
                    <div>
                      {/* Mini sky preview bar */}
                      <div
                        className="h-9 rounded-lg border border-white/15 mb-3 flex items-center justify-end px-2.5"
                        style={{
                          background: `linear-gradient(125deg, ${world.swatchPrimary} 0%, ${world.swatchAccent} 100%)`,
                        }}
                      >
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-950/75 text-white border border-white/20">
                          {rarity.label}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-bold text-white">
                        {world.name}
                      </h3>
                      <p className="mt-1 text-xs text-stone-400 leading-relaxed">
                        {world.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !affordable}
                      onClick={() => onBuyOrEquipAtmosphere(world.id)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        equipped
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 cursor-default'
                          : owned
                            ? 'bg-[#1f3047] hover:bg-[#2a405e] text-white cursor-pointer'
                            : affordable
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer'
                              : 'bg-[#17202d] text-stone-500 border border-white/8 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        'Monde actif'
                      ) : owned ? (
                        'Appliquer'
                      ) : (
                        <>
                          <span>Débloquer</span>
                          <span aria-hidden="true">·</span>
                          <PlumeCoinIcon className="w-3.5 h-3.5" />
                          <span className="font-mono-tabular">{world.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 5: 9 UPGRADES (6 PERMANENT + 3 CONSUMABLES) */}
          {activeTab === 'upgrades' && (
            <div className="space-y-5">
              {/* Section 1: Permanent Upgrades */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200/90">
                    Améliorations Permanentes (Niv. 1–5)
                  </h3>
                  <span className="text-[11px] text-stone-400">Actives sur tous les vols</span>
                </div>

                <div className="space-y-2.5">
                  {permanentUpgrades.map((up) => {
                    const key = up.id as keyof PlayerProfile['upgrades'];
                    const currentLevel = profile.upgrades[key];
                    const isMax = currentLevel >= up.maxLevel;
                    const price = isMax ? 0 : up.prices[currentLevel];
                    const affordable = !isMax && profile.coins >= price;

                    return (
                      <div
                        key={up.id}
                        className="rounded-xl p-4 glass-card border border-white/10 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-display text-base font-bold text-white">
                                {up.name}
                              </h4>
                              <span className="text-[11px] font-mono-tabular text-amber-300/90 font-semibold">
                                Niv. {currentLevel}/{up.maxLevel}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-stone-400 leading-relaxed">
                              {up.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={!affordable}
                            onClick={() => onBuyUpgrade(up.id)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                              isMax
                                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 cursor-default'
                                : affordable
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer'
                                  : 'bg-[#17202d] text-stone-500 border border-white/8 cursor-not-allowed'
                            }`}
                          >
                            {isMax ? (
                              'Niveau max'
                            ) : (
                              <>
                                <span>Améliorer</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">{price}</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-4 pt-0.5">
                          <div className="flex items-center gap-1.5 flex-1">
                            {Array.from({ length: up.maxLevel }).map((_, idx) => (
                              <div
                                key={idx}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                  idx < currentLevel ? 'bg-amber-400' : 'bg-white/12'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-mono-tabular text-stone-200 shrink-0">
                            {up.effectSummary(currentLevel)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Flight Consumables */}
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    Consommables de Vol
                  </h3>
                  <span className="text-[11px] text-stone-400">Réserve tactique</span>
                </div>

                <div className="space-y-2.5">
                  {consumableUpgrades.map((up) => {
                    const isShield = up.id === 'shield';
                    const isHeadstart = up.id === 'headstart';
                    const currentStock = isShield
                      ? profile.shields
                      : isHeadstart
                        ? profile.headstarts
                        : profile.revives;
                    const maxStock = isShield
                      ? MAX_SHIELD_STOCK
                      : isHeadstart
                        ? MAX_HEADSTART_STOCK
                        : MAX_REVIVE_STOCK;
                    const price = isShield
                      ? SHIELD_PRICE
                      : isHeadstart
                        ? HEADSTART_PRICE
                        : REVIVE_PRICE;
                    const isMax = currentStock >= maxStock;
                    const affordable = !isMax && profile.coins >= price;

                    const barColor = isShield
                      ? 'bg-sky-400'
                      : isHeadstart
                        ? 'bg-orange-400'
                        : 'bg-rose-400';

                    return (
                      <div
                        key={up.id}
                        className="rounded-xl p-4 glass-card border border-white/12 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              {isShield && <ShieldBadgeIcon className="w-4 h-4 text-sky-400" />}
                              {isHeadstart && <RocketIcon className="w-4 h-4 text-orange-400" />}
                              {!isShield && !isHeadstart && (
                                <PhoenixFeatherIcon className="w-4 h-4 text-amber-300" />
                              )}
                              <h4 className="font-display text-base font-bold text-white">
                                {up.id === 'revive' ? 'Plume de Phénix' : up.name}
                              </h4>
                            </div>
                            <p className="mt-1 text-xs text-stone-400 leading-relaxed">
                              {up.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={!affordable}
                            onClick={() => onBuyUpgrade(up.id)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                              isMax
                                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 cursor-default'
                                : affordable
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer'
                                  : 'bg-[#17202d] text-stone-500 border border-white/8 cursor-not-allowed'
                            }`}
                          >
                            {isMax ? (
                              'Stock max'
                            ) : (
                              <>
                                <span>Acheter</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">{price}</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-4 pt-0.5">
                          <div className="flex items-center gap-1.5 flex-1">
                            {Array.from({ length: maxStock }).map((_, idx) => (
                              <div
                                key={idx}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                  idx < currentStock ? barColor : 'bg-white/12'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-mono-tabular text-stone-200 shrink-0">
                            {up.effectSummary(currentStock)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: MYSTERY CHEST */}
          {activeTab === 'chest' && (
            <div className="space-y-4">
              {/* Showcase card */}
              <div className="rounded-2xl p-6 border border-amber-400/45 card-shimmer bg-gradient-to-br from-[#1d283b] via-[#131d2d] to-[#1d1729] shadow-[0_18px_48px_rgba(0,0,0,0.45)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-400/20 border border-amber-300/45 text-amber-200">
                      <SparkleIcon className="w-3 h-3" />
                      Tirage garanti sans doublon
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-extrabold text-white tracking-tight">
                      Coffre Mystère Royal
                    </h3>
                    <p className="mt-1.5 text-xs text-stone-300 leading-relaxed max-w-md">
                      Débloque aléatoirement un Oiseau, un thème de Conduits, une Traînée ou un Monde que vous ne possédez pas encore — ou un Jackpot de Plumes et consommables si votre collection est complète.
                    </p>
                  </div>

                  <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center text-amber-300 shrink-0 shadow-[0_0_24px_rgba(251,191,36,0.22)]">
                    <ChestIcon className="w-7 h-7" />
                  </div>
                </div>

                {/* Transparent drop rates */}
                <div className="mt-5 grid grid-cols-4 gap-2">
                  {[
                    { label: 'Commun', pct: '48 %', cls: 'border-slate-400/30 text-slate-200 bg-slate-500/15' },
                    { label: 'Rare', pct: '30 %', cls: 'border-sky-400/35 text-sky-200 bg-sky-500/15' },
                    { label: 'Épique', pct: '16 %', cls: 'border-violet-400/40 text-violet-200 bg-violet-500/15' },
                    { label: 'Légendaire', pct: '6 %', cls: 'border-amber-300/50 text-amber-200 bg-amber-400/18' },
                  ].map((rate) => (
                    <div
                      key={rate.label}
                      className={`rounded-lg px-2.5 py-2 border text-center ${rate.cls}`}
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wider opacity-90">
                        {rate.label}
                      </div>
                      <div className="mt-0.5 font-mono-tabular text-sm font-extrabold">
                        {rate.pct}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-stone-300">
                    Objets à découvrir :{' '}
                    <strong className="font-mono-tabular text-white">{unownedCatalogCount}</strong>
                    <span className="text-stone-500"> / {totalCatalogItems}</span>
                  </div>
                  <div className="text-xs text-stone-400">
                    Coffres ouverts :{' '}
                    <strong className="font-mono-tabular text-amber-200">
                      {profile.stats.totalChestsOpened}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAffordChest}
                  onClick={onOpenMysteryChest}
                  className={`mt-5 w-full py-3.5 px-5 rounded-xl font-display font-extrabold text-sm tracking-wide transition-all flex items-center justify-center gap-2 ${
                    canAffordChest
                      ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:brightness-105 active:scale-[0.99] text-slate-950 shadow-[0_10px_28px_rgba(251,191,36,0.3)] cursor-pointer'
                      : 'bg-[#17202d] text-stone-500 border border-white/10 cursor-not-allowed'
                  }`}
                >
                  <ChestIcon className="w-4 h-4" />
                  <span>Ouvrir un Coffre ({MYSTERY_CHEST_PRICE} Plumes)</span>
                </button>
              </div>

              {/* Animated Last Reward Reveal */}
              {lastChestReward && lastChestReward.ok && (
                <div
                  key={`${lastChestReward.rewardTitle}-${profile.stats.totalChestsOpened}`}
                  className={`rounded-xl p-5 border animate-chest-reveal glass-card ${
                    RARITY_STYLES[lastChestReward.rarity].border
                  } ${RARITY_STYLES[lastChestReward.rarity].glow}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Dernier lot remporté
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        RARITY_STYLES[lastChestReward.rarity].badge
                      }`}
                    >
                      {RARITY_STYLES[lastChestReward.rarity].label}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-xl font-extrabold text-white">
                    {lastChestReward.rewardTitle}
                  </div>
                  <div className="mt-1 text-xs text-amber-200/90">
                    {lastChestReward.rewardSubtitle}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: MISSIONS, DAILY STREAK, HALL OF FAME & STATS */}
          {activeTab === 'missions' && (
            <div className="space-y-5">
              {/* 7-Day Daily Streak Banner */}
              <div className="rounded-xl p-4 glass-card border border-amber-400/35">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Série Quotidienne (7 jours)
                    </h3>
                    <p className="text-xs text-stone-400 mt-0.5">
                      Connectez-vous chaque jour pour grimper jusqu’à +400 Plumes et 1 Bouclier offert.
                    </p>
                  </div>

                  {dailyReady ? (
                    <button
                      type="button"
                      onClick={onClaimDaily}
                      className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Réclamer J{nextStreakIndex + 1}
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-semibold text-emerald-200 whitespace-nowrap shrink-0">
                      Jour {Math.max(1, profile.dailyStreak)} validé
                    </span>
                  )}
                </div>

                <div className="mt-3.5 grid grid-cols-7 gap-1.5">
                  {DAILY_STREAK_REWARDS.map((amount, idx) => {
                    const dayNum = idx + 1;
                    const claimed = dailyReady
                      ? effectiveStreak < 7 && dayNum <= effectiveStreak
                      : dayNum <= effectiveStreak;
                    const isCurrent = dailyReady && idx === nextStreakIndex;

                    return (
                      <div
                        key={dayNum}
                        className={`rounded-lg py-2 px-1 text-center border transition-colors ${
                          isCurrent
                            ? 'bg-amber-400/20 border-amber-300/75 text-amber-100'
                            : claimed
                              ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                              : 'bg-white/[0.03] border-white/10 text-stone-400'
                        }`}
                      >
                        <div className="text-[10px] font-bold">J{dayNum}</div>
                        <div className="mt-0.5 font-mono-tabular text-[11px] font-extrabold">
                          +{amount}
                        </div>
                        {dayNum === 7 && (
                          <div className="text-[9px] text-sky-300 font-semibold mt-0.5">+Boucl.</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3 Daily Missions */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    Défis du Jour (3)
                  </h3>
                  <span className="text-[11px] text-stone-400">Renouvelés à minuit UTC</span>
                </div>

                <div className="space-y-2.5">
                  {dailyMissions.map((dm) => {
                    const raw = dm.progress(profile);
                    const current = Math.min(raw, dm.target);
                    const pct = Math.min(100, Math.round((current / Math.max(1, dm.target)) * 100));
                    const claimed = profile.claimedDailyMissions.includes(dm.id);
                    const ready = !claimed && current >= dm.target;

                    return (
                      <div
                        key={dm.id}
                        className={`rounded-xl p-3.5 border glass-card ${
                          ready ? 'border-sky-400/60 bg-[#16273a]/90' : 'border-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className="font-display text-sm font-bold text-white">{dm.title}</h4>
                            <p className="text-xs text-stone-400 mt-0.5">{dm.description}</p>
                          </div>

                          {claimed ? (
                            <span className="text-xs font-semibold text-emerald-300 whitespace-nowrap">
                              Récupéré
                            </span>
                          ) : ready ? (
                            <button
                              type="button"
                              onClick={() => onClaimDailyMission(dm.id)}
                              className="px-3 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-display font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Réclamer +{dm.reward}
                            </button>
                          ) : (
                            <span className="text-xs font-mono-tabular text-amber-300/90 whitespace-nowrap">
                              +{dm.reward} Plumes
                            </span>
                          )}
                        </div>

                        <div className="mt-2.5 flex items-center gap-3">
                          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                claimed || ready ? 'bg-emerald-400' : 'bg-sky-400/85'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono-tabular text-stone-300 shrink-0">
                            {current} / {dm.target}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 16 Career Missions (Claimable first) */}
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200/90">
                    Missions de Carrière ({profile.claimedMissions.length}/{MISSIONS.length})
                  </h3>
                  {claimableCareerCount > 0 && (
                    <span className="text-[11px] font-bold text-amber-300">
                      {claimableCareerCount} prête{claimableCareerCount > 1 ? 's' : ''} à réclamer
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  {sortedCareerMissions.map((m) => {
                    const raw = m.progress(profile);
                    const current = Math.min(raw, m.target);
                    const pct = Math.min(100, Math.round((current / Math.max(1, m.target)) * 100));
                    const claimed = profile.claimedMissions.includes(m.id);
                    const ready = !claimed && current >= m.target;

                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl p-3.5 border glass-card ${
                          ready
                            ? 'border-amber-400/60 bg-[#1a283b]/95'
                            : claimed
                              ? 'border-white/6 opacity-75'
                              : 'border-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className="font-display text-sm font-bold text-white">
                              {m.title}
                            </h4>
                            <p className="text-xs text-stone-400 mt-0.5">{m.description}</p>
                          </div>

                          {claimed ? (
                            <span className="text-xs font-semibold text-emerald-300 whitespace-nowrap">
                              Récupérée
                            </span>
                          ) : ready ? (
                            <button
                              type="button"
                              onClick={() => onClaimMission(m.id)}
                              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Réclamer +{m.reward}
                            </button>
                          ) : (
                            <span className="text-xs font-mono-tabular text-amber-300/90 whitespace-nowrap">
                              +{m.reward} Plumes
                            </span>
                          )}
                        </div>

                        <div className="mt-2.5 flex items-center gap-3">
                          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                claimed || ready ? 'bg-emerald-400' : 'bg-amber-400/80'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono-tabular text-stone-300 shrink-0">
                            {current} / {m.target}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hall of Fame (Top 5) */}
              <div className="pt-3 border-t border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300 mb-2.5">
                  Hall of Fame — Top 5 Vols
                </h3>

                {profile.hallOfFame.length === 0 ? (
                  <div className="rounded-xl p-4 glass-card border border-white/8 text-xs text-stone-400 text-center">
                    Terminez un vol avec au moins 1 point pour inaugurer votre Hall of Fame.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {profile.hallOfFame.map((entry, idx) => {
                      const skin = getSkinDef(entry.skin);
                      const modeDef = getGameModeDef(entry.mode);
                      const medal = MEDAL_SHORT[entry.medal];
                      return (
                        <div
                          key={`${entry.dateIso}-${idx}`}
                          className="rounded-lg px-3.5 py-2.5 glass-card border border-white/8 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center font-mono-tabular font-bold text-[11px] shrink-0 ${
                                idx === 0
                                  ? 'bg-amber-400 text-slate-950'
                                  : idx === 1
                                    ? 'bg-slate-300 text-slate-950'
                                    : idx === 2
                                      ? 'bg-orange-400/80 text-slate-950'
                                      : 'bg-white/10 text-stone-300'
                              }`}
                            >
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-white truncate">
                                {skin.name}
                                <span className="ml-1.5 text-[11px] font-normal text-stone-400">
                                  · {modeDef.name}
                                </span>
                              </div>
                              <div className="text-[11px] text-stone-400">
                                <span className={medal.color}>{medal.label}</span>
                                {entry.dateIso ? ` · ${formatShortDateFr(entry.dateIso)}` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="font-display text-lg font-extrabold text-amber-300 tabular-nums shrink-0">
                            {entry.score}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Complete Career Statistics */}
              <div className="pt-3 border-t border-white/10">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300 mb-3">
                  Statistiques Complètes
                </h3>
                <div className="grid grid-cols-3 gap-2.5 text-left">
                  {[
                    { label: 'Vols', value: String(profile.stats.totalRuns) },
                    { label: 'Conduits', value: String(profile.stats.totalPipes) },
                    { label: 'Anneaux', value: String(profile.stats.totalRings) },
                    { label: 'Frôlements', value: String(profile.stats.totalNearMisses) },
                    { label: 'Modes Fièvre', value: String(profile.stats.totalFevers) },
                    { label: 'Dashs', value: String(profile.stats.totalDashes) },
                    { label: 'Orbes', value: String(profile.stats.totalPowerUps) },
                    { label: 'Distance', value: `${profile.stats.totalDistance} m` },
                    { label: 'Collection', value: `${ownedCatalogItems}/${totalCatalogItems}` },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-lg glass-card border border-white/8 p-3"
                    >
                      <div className="text-[11px] text-stone-400">{stat.label}</div>
                      <div className="mt-0.5 font-display text-lg font-bold text-white tabular-nums">
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
                  <span>
                    Meilleure série :{' '}
                    <strong className="font-mono-tabular text-amber-200">
                      ×{profile.stats.bestStreak}
                    </strong>
                  </span>
                  <span>
                    Stocks :{' '}
                    <strong className="font-mono-tabular text-sky-300">
                      {profile.shields} Boucl.
                    </strong>{' '}
                    ·{' '}
                    <strong className="font-mono-tabular text-orange-300">
                      {profile.headstarts} Fus.
                    </strong>{' '}
                    ·{' '}
                    <strong className="font-mono-tabular text-rose-300">
                      {profile.revives} Phénix
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
