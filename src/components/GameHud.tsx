import React from 'react';
import {
  GAME_MODES,
  MYSTERY_CHEST_PRICE,
  countUnclaimedRewards,
  getAtmosphereDef,
  getGameModeDef,
  getPilotRankTitle,
  getXpForLevel,
} from '../game/shop';
import type {
  AtmospherePreset,
  CameraMode,
  FeedbackTone,
  GameMode,
  HudSnapshot,
  MedalTier,
  PlayerProfile,
} from '../game/types';
import { PlumeCoinIcon, type ShopTab } from './ShopDrawer';

interface GameHudProps {
  hud: HudSnapshot;
  profile: PlayerProfile;
  shopOpen: boolean;
  onStart: () => void;
  onDash: () => void;
  onAcceptRevive: () => void;
  onDeclineRevive: () => void;
  onOpenShop: (tab: ShopTab) => void;
  onSelectMode: (mode: GameMode) => void;
  onToggleHeadstart: () => void;
  onTogglePause: () => void;
  onReturnTitle: () => void;
  onSetAtmosphere: (preset: AtmospherePreset) => void;
  onCycleAtmosphere: () => void;
  onSetCameraMode: (mode: CameraMode) => void;
  onCycleCameraMode: () => void;
  onToggleMute: () => void;
}

const CAMERA_LABELS: Record<CameraMode, string> = {
  cinematic: '3/4 Cinématique',
  chase: 'Poursuite 3D',
  dynamic: 'Action Dynamique',
};

const CAMERA_MODES: CameraMode[] = ['cinematic', 'chase', 'dynamic'];

const MEDAL_META: Record<MedalTier, { label: string; fill: string; stroke: string; text: string }> = {
  none: { label: 'Apprenti', fill: '#334155', stroke: '#64748b', text: '#cbd5e1' },
  bronze: { label: 'Médaille de Bronze', fill: '#a96234', stroke: '#e6a26d', text: '#fde2c8' },
  silver: { label: 'Médaille d’Argent', fill: '#8e9cad', stroke: '#e2e8f0', text: '#f8fafc' },
  gold: { label: 'Médaille d’Or', fill: '#d69e2e', stroke: '#fde047', text: '#fef9c3' },
  platinum: { label: 'Médaille de Platine', fill: '#38bdf8', stroke: '#e0f2fe', text: '#f0f9ff' },
  diamond: { label: 'Médaille de Diamant', fill: '#67e8f9', stroke: '#ffffff', text: '#ecfeff' },
};

const FLOATING_TONE_CLASSES: Record<FeedbackTone, string> = {
  gold: 'text-amber-300 drop-shadow-[0_2px_10px_rgba(245,158,11,0.75)]',
  cyan: 'text-cyan-300 drop-shadow-[0_2px_10px_rgba(34,211,238,0.75)]',
  emerald: 'text-emerald-300 drop-shadow-[0_2px_10px_rgba(16,185,129,0.75)]',
  rose: 'text-rose-300 drop-shadow-[0_2px_10px_rgba(244,63,94,0.75)]',
  violet: 'text-violet-300 drop-shadow-[0_2px_10px_rgba(168,85,247,0.75)]',
};

function WingCrestEmblem() {
  return (
    <svg viewBox="0 0 88 54" className="w-14 h-9 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="wingGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde073" />
          <stop offset="55%" stopColor="#e59a28" />
          <stop offset="100%" stopColor="#b96314" />
        </linearGradient>
      </defs>
      <path
        d="M8 38 C16 18, 38 6, 80 8 C68 18, 56 22, 46 24 C58 24, 68 23, 74 21 C62 30, 50 33, 38 34 C48 35, 56 35, 62 33 C48 43, 30 47, 14 45 Z"
        fill="url(#wingGold)"
        stroke="#161b22"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M22 39 C34 34, 52 29, 72 23 C62 31, 46 37, 26 42 Z"
        fill="#1e627e"
        opacity="0.88"
      />
      <path
        d="M16 34 C28 22, 48 14, 72 11"
        fill="none"
        stroke="#fff6d6"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

function MedalEmblem({ tier }: { tier: MedalTier }) {
  const m = MEDAL_META[tier];
  const isDiamond = tier === 'diamond';
  return (
    <svg viewBox="0 0 44 44" className="w-12 h-12 shrink-0" aria-hidden="true">
      <polygon points="15,4 22,16 14,18 9,6" fill="#1e627e" stroke="#0d131a" strokeWidth="1.5" />
      <polygon points="29,4 22,16 30,18 35,6" fill={isDiamond ? '#7c3aed' : '#237a4e'} stroke="#0d131a" strokeWidth="1.5" />
      <circle cx="22" cy="26" r="14" fill={m.fill} stroke={m.stroke} strokeWidth="2.4" />
      <circle cx="22" cy="26" r="10.2" fill="none" stroke="rgba(10,15,22,0.42)" strokeWidth="1.4" />
      {isDiamond ? (
        <polygon points="22,17 29.5,24.5 22,34.5 14.5,24.5" fill="#ffffff" stroke="#0891b2" strokeWidth="1.2" />
      ) : (
        <polygon
          points="22,18.5 24.3,23.2 29.5,24 25.7,27.6 26.6,32.7 22,30.2 17.4,32.7 18.3,27.6 14.5,24 19.7,23.2"
          fill={m.stroke}
        />
      )}
    </svg>
  );
}

function PhoenixEmblem({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="rgba(251, 146, 60, 0.16)" stroke="rgba(253, 224, 71, 0.55)" strokeWidth="1.6" />
      <path
        d="M34 11C24 11 16 18 14 31L12 37L18 35C29 33 36 25 36 14C36 12.2 35.2 11 34 11Z"
        fill="url(#phoenixGrad)"
        stroke="#fef08a"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M12 37L31 16" stroke="#fff7ed" strokeWidth="1.8" strokeLinecap="round" />
      <defs>
        <linearGradient id="phoenixGrad" x1="12" y1="37" x2="36" y2="11" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ea580c" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function SoundIcon({ muted }: { muted: boolean }) {
  return muted ? (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <line x1="8" y1="5" x2="8" y2="19" />
      <line x1="16" y1="5" x2="16" y2="19" />
    </svg>
  );
}

function BoltIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="currentColor" aria-hidden="true">
      <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
    </svg>
  );
}

function FlameIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="currentColor" aria-hidden="true">
      <path d="M12.7 2.4c.4 3.1-1.9 4.7-2.8 6.8-.7 1.6-.4 3.4.9 4.5-.2-1.1.3-2.3 1.4-2.8.2 1.8 1.5 2.9 1.5 4.9 0 1.9-1.4 3.5-3.4 3.5-2.3 0-4.1-1.9-4.1-4.3 0-2.6 1.8-4.7 2.2-7.4-2.8 1.6-4.9 4.7-4.9 8.2 0 4.6 3.7 8.2 8.5 8.2s8.5-3.6 8.5-8.2c0-5.4-3.7-9.8-7.8-13.4z" />
    </svg>
  );
}

function RocketMiniIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
    </svg>
  );
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  profile,
  shopOpen,
  onStart,
  onDash,
  onAcceptRevive,
  onDeclineRevive,
  onOpenShop,
  onSelectMode,
  onToggleHeadstart,
  onTogglePause,
  onReturnTitle,
  onSetAtmosphere,
  onCycleAtmosphere,
  onSetCameraMode,
  onCycleCameraMode,
  onToggleMute,
}) => {
  const isPlaying = hud.phase === 'playing' || hud.phase === 'dying';
  const unclaimedCount = countUnclaimedRewards(profile);
  const canOpenChest = profile.coins >= MYSTERY_CHEST_PRICE;
  const shopBadgeCount = unclaimedCount + (canOpenChest ? 1 : 0);

  const xpNeeded = getXpForLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / Math.max(1, xpNeeded)) * 100));
  const rankTitle = getPilotRankTitle(profile.level);

  const selectedModeDef = getGameModeDef(profile.selectedMode);
  const selectedModeRecord =
    profile.selectedMode === 'daily'
      ? Math.max(profile.dailyChallengeBest, profile.bestScoreByMode.daily ?? 0)
      : (profile.bestScoreByMode[profile.selectedMode] ?? profile.bestScore);

  const activePowerUpPills: Array<{
    key: string;
    label: string;
    remaining: number | null;
    ratio: number;
    tone: string;
    bar: string;
  }> = [];

  if (hud.headstartActive) {
    activePowerUpPills.push({
      key: 'headstart',
      label: 'Départ Fusée',
      remaining: null,
      ratio: 1,
      tone: 'border-orange-400/50 text-orange-200 bg-orange-500/18',
      bar: 'bg-orange-400',
    });
  }
  if (hud.activePowerUps.slowmo > 0.05) {
    activePowerUpPills.push({
      key: 'slowmo',
      label: 'Chrono',
      remaining: hud.activePowerUps.slowmo,
      ratio: Math.min(1, hud.activePowerUps.slowmo / 5.5),
      tone: 'border-cyan-400/50 text-cyan-200 bg-cyan-500/18',
      bar: 'bg-cyan-400',
    });
  }
  if (hud.activePowerUps.magnet_burst > 0.05) {
    activePowerUpPills.push({
      key: 'magnet_burst',
      label: 'Super Aimant',
      remaining: hud.activePowerUps.magnet_burst,
      ratio: Math.min(1, hud.activePowerUps.magnet_burst / 7.5),
      tone: 'border-fuchsia-400/50 text-fuchsia-200 bg-fuchsia-500/18',
      bar: 'bg-fuchsia-400',
    });
  }
  if (hud.activePowerUps.double_coins > 0.05) {
    activePowerUpPills.push({
      key: 'double_coins',
      label: 'Plumes ×2',
      remaining: hud.activePowerUps.double_coins,
      ratio: Math.min(1, hud.activePowerUps.double_coins / 8),
      tone: 'border-amber-300/55 text-amber-200 bg-amber-400/18',
      bar: 'bg-amber-300',
    });
  }
  if (hud.activePowerUps.mini_bird > 0.05) {
    activePowerUpPills.push({
      key: 'mini_bird',
      label: 'Mini-Plume',
      remaining: hud.activePowerUps.mini_bird,
      ratio: Math.min(1, hud.activePowerUps.mini_bird / 7.5),
      tone: 'border-emerald-400/50 text-emerald-200 bg-emerald-500/18',
      bar: 'bg-emerald-400',
    });
  }

  const dashReady = hud.dashReadyRatio >= 0.999 && !hud.dashActive;
  const dashPct = Math.round(Math.max(0, Math.min(1, hud.dashReadyRatio)) * 100);
  const feverPct = Math.round(Math.max(0, Math.min(100, hud.feverGauge)));

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between">
      {/* =====================================================================
          TITLE SCREEN OVERLAY — Keeps the 3D scene breathing on the right
      ===================================================================== */}
      {hud.phase === 'title' && !shopOpen && (
        <div
          className="fixed inset-0 flex flex-col justify-between p-6 md:p-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(95deg, rgba(8, 13, 22, 0.84) 0%, rgba(8, 13, 22, 0.56) 42%, rgba(8, 13, 22, 0.04) 72%)',
          }}
        >
          {/* Top telemetry & pilot profile bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="glass-pill border border-white/14 rounded-xl px-4 py-2 flex flex-wrap items-center gap-3 text-xs text-stone-100">
              {/* Pilot Level + Rank + mini XP bar */}
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-mono-tabular font-extrabold text-[11px]">
                  Niv. {profile.level}
                </span>
                <div className="flex flex-col">
                  <span className="font-semibold text-white leading-tight">{rankTitle}</span>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <div className="w-16 h-1 rounded-full bg-white/15 overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${xpPct}%` }} />
                    </div>
                    <span className="font-mono-tabular text-[10px] text-stone-400">
                      {profile.xp}/{xpNeeded}
                    </span>
                  </div>
                </div>
              </div>

              <span aria-hidden="true" className="text-white/20">|</span>

              {/* Record of selected mode */}
              <div className="flex items-center gap-1.5">
                <span className="text-stone-400">Record ({selectedModeDef.name})</span>
                <strong className="font-mono-tabular text-white font-bold">{selectedModeRecord}</strong>
              </div>

              <span aria-hidden="true" className="text-white/20">|</span>

              {/* Plumes d'Or */}
              <span
                className="inline-flex items-center gap-1.5 font-mono-tabular text-amber-300 font-bold"
                data-testid="title-coins"
              >
                <PlumeCoinIcon className="w-4 h-4" />
                {profile.coins} Plumes
              </span>

              {/* Consumable stocks */}
              {(profile.shields > 0 || profile.headstarts > 0 || profile.revives > 0) && (
                <>
                  <span aria-hidden="true" className="text-white/20">|</span>
                  <div className="flex items-center gap-2 font-mono-tabular text-[11px]">
                    {profile.shields > 0 && (
                      <span className="text-sky-300 font-semibold">Boucliers {profile.shields}</span>
                    )}
                    {profile.headstarts > 0 && (
                      <span className="text-orange-300 font-semibold">Fusées {profile.headstarts}</span>
                    )}
                    {profile.revives > 0 && (
                      <span className="text-amber-200 font-semibold">Phénix {profile.revives}</span>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMute();
                }}
                aria-label={hud.muted ? 'Activer le son' : 'Couper le son'}
                className="w-10 h-10 rounded-xl glass-pill border border-amber-200/20 text-stone-100 hover:border-amber-300/50 transition-colors flex items-center justify-center cursor-pointer"
              >
                <SoundIcon muted={hud.muted} />
              </button>
            </div>
          </div>

          {/* Left-column Hero Lockup, 4 Modes, Primary Actions & Quick Controls */}
          <div className="max-w-xl pointer-events-auto my-auto py-3">
            <div className="flex items-center gap-3 mb-2">
              <WingCrestEmblem />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-amber-200 hud-title-shadow">
                Édition PC · Vol 3D
              </span>
            </div>

            <h1 className="font-display text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[0.98] hud-title-shadow">
              FLAPPY 3D
            </h1>
            <p className="mt-2.5 text-sm md:text-base text-stone-200/90 leading-relaxed max-w-md hud-title-shadow">
              Maîtrisez le Dash, embrasez le Mode Fièvre et explorez six mondes atmosphériques pour bâtir votre légende.
            </p>

            {/* 4 Game Modes selector */}
            <div className="mt-5 grid grid-cols-2 gap-2 max-w-lg" role="radiogroup" aria-label="Modes de jeu">
              {GAME_MODES.map((mode) => {
                const selected = profile.selectedMode === mode.id;
                const modeBest =
                  mode.id === 'daily'
                    ? Math.max(profile.dailyChallengeBest, profile.bestScoreByMode.daily ?? 0)
                    : (profile.bestScoreByMode[mode.id] ?? 0);

                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectMode(mode.id);
                    }}
                    className={`text-left rounded-xl px-3.5 py-2.5 border transition-all cursor-pointer ${
                      selected
                        ? 'glass-pill border-amber-400/80 ring-1 ring-amber-400/35 bg-amber-400/12'
                        : 'glass-pill border-white/12 hover:border-white/28'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-display text-sm font-bold ${
                          selected ? 'text-amber-200' : 'text-white'
                        }`}
                      >
                        {mode.name}
                      </span>
                      <span
                        className={`text-[10px] font-mono-tabular font-bold px-1.5 py-0.5 rounded ${
                          mode.id === 'turbo'
                            ? 'bg-orange-400/20 text-orange-200'
                            : mode.id === 'daily'
                              ? 'bg-sky-400/20 text-sky-200'
                              : 'bg-white/10 text-stone-300'
                        }`}
                      >
                        {mode.coinMultLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-stone-300/85 line-clamp-1">
                      {mode.subtitle}
                    </p>
                    <div className="mt-1 text-[10px] font-mono-tabular text-stone-400">
                      Record : <strong className="text-stone-100">{modeBest}</strong>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Primary CTA + Boutique + Missions + Optional Headstart toggle */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStart();
                }}
                className="px-8 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-display font-extrabold text-lg tracking-wide shadow-[0_12px_32px_rgba(245,158,11,0.35)] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                Jouer
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenShop(canOpenChest && unclaimedCount === 0 ? 'chest' : 'birds');
                }}
                className="px-5 py-3.5 rounded-xl glass-pill hover:border-amber-300/60 border border-amber-300/35 text-amber-200 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
              >
                <span>Boutique</span>
                {shopBadgeCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-mono-tabular text-[11px] font-extrabold leading-none">
                    {shopBadgeCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenShop('missions');
                }}
                className="px-4 py-3.5 rounded-xl glass-pill hover:border-white/30 border border-white/16 text-stone-100 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
              >
                <span>Missions & Défis</span>
                {unclaimedCount > 0 && (
                  <span className="font-mono-tabular text-xs font-bold text-amber-300">
                    +{unclaimedCount}
                  </span>
                )}
              </button>

              {profile.headstarts > 0 && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.useHeadstart}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleHeadstart();
                  }}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    profile.useHeadstart
                      ? 'bg-orange-500/25 border-orange-400/75 text-orange-100 shadow-[0_0_18px_rgba(251,146,60,0.28)]'
                      : 'glass-pill border-white/15 text-stone-300 hover:text-white'
                  }`}
                >
                  <RocketMiniIcon className="w-3.5 h-3.5 text-orange-300" />
                  <span>Départ Fusée ({profile.headstarts})</span>
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/30">
                    {profile.useHeadstart ? 'ON' : 'OFF'}
                  </span>
                </button>
              )}
            </div>

            {/* Owned Atmospheres & 3 Camera Modes quick selectors */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl glass-pill border border-white/12">
                {profile.ownedAtmospheres.map((preset) => {
                  const active = hud.atmosphere === preset;
                  const def = getAtmosphereDef(preset);
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onSetAtmosphere(preset);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                        active
                          ? 'bg-amber-400 text-slate-950 font-bold'
                          : 'text-stone-200/85 hover:text-white hover:bg-white/8'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full border border-black/30 shrink-0"
                        style={{ backgroundColor: def.swatchPrimary }}
                        aria-hidden="true"
                      />
                      <span>{def.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-pill border border-white/12">
                {CAMERA_MODES.map((camMode) => {
                  const active = hud.cameraMode === camMode;
                  return (
                    <button
                      key={camMode}
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onSetCameraMode(camMode);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-sky-400 text-slate-950 font-bold'
                          : 'text-stone-200/85 hover:text-white hover:bg-white/8'
                      }`}
                    >
                      {CAMERA_LABELS[camMode]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Discreet bottom controls hint */}
          <div className="text-xs font-medium text-stone-200/85 tracking-wide hud-title-shadow">
            Espace/Clic : Voler · Shift/Clic droit : Dash · B : Boutique · C : Caméra · T : Monde · P : Pause
          </div>
        </div>
      )}

      {/* =====================================================================
          ACTIVE PLAYING HUD — >= 85% unobstructed viewport
      ===================================================================== */}
      {isPlaying && (
        <>
          <div className="w-full px-5 pt-4 flex items-start justify-between gap-4">
            {/* Top-left compact live flight telemetry + Active Power-Up pills */}
            <div className="flex flex-col gap-2 max-w-xs">
              <div className="glass-pill border border-amber-200/18 rounded-xl px-3.5 py-2">
                <div className="flex items-center gap-2.5 text-xs text-stone-100 font-medium">
                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                    {getGameModeDef(hud.mode).name}
                  </span>
                  <span>
                    Rec. <strong className="font-mono-tabular text-amber-300">{hud.bestScore}</strong>
                  </span>
                  <span aria-hidden="true" className="text-stone-500">·</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-amber-300 font-bold">
                    <PlumeCoinIcon className="w-3.5 h-3.5" />
                    {profile.coins + hud.runCoins}
                  </span>
                  <span aria-hidden="true" className="text-stone-500">·</span>
                  <span className="font-mono-tabular text-stone-200">{hud.speedKmh} km/h</span>
                </div>
                <div className="mt-1 flex items-center gap-2.5 text-[11px] text-stone-300 font-medium">
                  <span className="font-mono-tabular">Alt. {hud.altitudeMeters} m</span>
                  {hud.shieldActive && (
                    <>
                      <span aria-hidden="true" className="text-stone-500">·</span>
                      <span className="text-sky-300 font-semibold">Bouclier actif</span>
                    </>
                  )}
                  {hud.runCoins > 0 && (
                    <>
                      <span aria-hidden="true" className="text-stone-500">·</span>
                      <span className="font-mono-tabular text-amber-200">+{hud.runCoins} vol</span>
                    </>
                  )}
                </div>
              </div>

              {/* Active Power-Up pills with duration bars */}
              {activePowerUpPills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activePowerUpPills.map((pill) => (
                    <div
                      key={pill.key}
                      className={`rounded-lg px-2.5 py-1.5 border backdrop-blur-md min-w-[112px] ${pill.tone}`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold leading-none">
                        <span>{pill.label}</span>
                        {pill.remaining !== null && (
                          <span className="font-mono-tabular text-[10px] opacity-90">
                            {pill.remaining.toFixed(1)}s
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 h-1 rounded-full bg-black/35 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width] duration-100 ${pill.bar}`}
                          style={{ width: `${Math.round(pill.ratio * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Top-center heroic score + Fever Gauge + Perfect Streak */}
            <div className="flex flex-col items-center">
              <div
                aria-label={`Score ${hud.score}`}
                data-testid="hud-score"
                className={`font-display text-6xl font-extrabold tabular-nums leading-none transition-colors ${
                  hud.feverActive
                    ? 'text-amber-200 hud-score-fever'
                    : 'text-white hud-score-stroke'
                }`}
              >
                {hud.score}
              </div>

              {/* Compact Fever Gauge */}
              <div className="mt-2">
                {hud.feverActive ? (
                  <div className="px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-orange-500 text-slate-950 font-display font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5 animate-fever-pulse">
                    <FlameIcon className="w-3.5 h-3.5" />
                    <span>FIÈVRE ×2 !</span>
                    <span className="font-mono-tabular">{hud.feverTimer.toFixed(1)}s</span>
                  </div>
                ) : (
                  <div className="w-36 glass-pill border border-white/14 rounded-full px-2.5 py-1 flex items-center gap-2">
                    <FlameIcon className={`w-3 h-3 ${feverPct >= 75 ? 'text-amber-300' : 'text-stone-400'}`} />
                    <div className="flex-1 h-1.5 rounded-full bg-white/12 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-300 transition-[width] duration-150"
                        style={{ width: `${feverPct}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-[10px] font-bold text-stone-300 w-7 text-right">
                      {feverPct}%
                    </span>
                  </div>
                )}
              </div>

              {hud.streak >= 2 && (
                <div className="mt-1.5 text-xs font-extrabold tracking-wider uppercase text-amber-300 hud-title-shadow">
                  Série parfaite ×{hud.streak}
                </div>
              )}
            </div>

            {/* Top-right compact square utility buttons */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCycleCameraMode();
                }}
                aria-label="Changer de caméra"
                title={`Caméra : ${CAMERA_LABELS[hud.cameraMode]} (C)`}
                className="w-9 h-9 rounded-xl glass-pill border border-white/16 text-stone-100 hover:border-amber-300/50 transition-colors flex items-center justify-center cursor-pointer"
              >
                <CameraIcon />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCycleAtmosphere();
                }}
                aria-label="Changer de monde"
                title="Monde (T)"
                className="w-9 h-9 rounded-xl glass-pill border border-white/16 text-stone-100 hover:border-amber-300/50 transition-colors flex items-center justify-center cursor-pointer"
              >
                <SunIcon />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMute();
                }}
                aria-label={hud.muted ? 'Activer le son' : 'Couper le son'}
                title="Son (M)"
                className="w-9 h-9 rounded-xl glass-pill border border-white/16 text-stone-100 hover:border-amber-300/50 transition-colors flex items-center justify-center cursor-pointer"
              >
                <SoundIcon muted={hud.muted} />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTogglePause();
                }}
                aria-label="Mettre en pause"
                title="Pause (P)"
                className="w-9 h-9 rounded-xl glass-pill border border-white/16 text-stone-100 hover:border-amber-300/50 transition-colors flex items-center justify-center cursor-pointer"
              >
                <PauseIcon />
              </button>
            </div>
          </div>

          {/* Center-upper animated Floating Feedback Popups */}
          {hud.floatingEvents.length > 0 && (
            <div className="fixed left-1/2 top-[24%] -translate-x-1/2 pointer-events-none flex flex-col items-center gap-1">
              {hud.floatingEvents.slice(-4).map((evt) => (
                <div
                  key={evt.id}
                  className={`font-display text-lg md:text-xl font-extrabold tracking-wide uppercase animate-float-up-fade ${
                    FLOATING_TONE_CLASSES[evt.tone]
                  }`}
                >
                  {evt.text}
                </div>
              ))}
            </div>
          )}

          {/* Bottom-center First Flap prompt + Discreet clickable Dash gauge */}
          <div className="pb-5 flex flex-col items-center gap-2.5">
            {hud.awaitingFirstFlap && (
              <div className="px-5 py-2 rounded-xl glass-pill border border-amber-300/35 text-sm font-semibold text-amber-100">
                Appuyez sur Espace ou cliquez pour battre des ailes
              </div>
            )}

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onDash();
              }}
              aria-label="Déclencher le Dash aérien"
              className={`pointer-events-auto rounded-full px-4 py-1.5 border backdrop-blur-md transition-all flex items-center gap-2.5 cursor-pointer ${
                hud.dashActive
                  ? 'bg-cyan-400/25 border-cyan-300 text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.45)]'
                  : dashReady
                    ? 'glass-pill border-cyan-300/55 text-cyan-100 hover:border-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                    : 'glass-pill border-white/12 text-stone-300 opacity-85'
              }`}
            >
              <BoltIcon className={`w-3.5 h-3.5 ${dashReady || hud.dashActive ? 'text-cyan-300' : 'text-stone-400'}`} />
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {hud.dashActive ? 'DASH !' : dashReady ? 'Dash prêt' : 'Dash'}
                </span>
                <div className="w-20 h-1.5 rounded-full bg-white/12 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-75 ${
                      hud.dashActive || dashReady ? 'bg-cyan-300' : 'bg-sky-400/65'
                    }`}
                    style={{ width: `${hud.dashActive ? 100 : dashPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono-tabular text-stone-400">
                  {dashReady ? '[Shift]' : `${dashPct}%`}
                </span>
              </div>
            </button>
          </div>
        </>
      )}

      {/* =====================================================================
          SECOND CHANCE (REVIVE PROMPT) MODAL
      ===================================================================== */}
      {hud.phase === 'revive_prompt' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="revive-title"
          className="fixed inset-0 bg-[#070b12]/72 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-auto"
        >
          <div className="w-full max-w-sm rounded-2xl glass-panel border border-amber-400/50 p-7 text-center animate-modal-enter shadow-[0_0_60px_rgba(245,158,11,0.22)]">
            <div className="flex justify-center">
              <div className="animate-revive-pulse">
                <PhoenixEmblem className="w-16 h-16" />
              </div>
            </div>

            <h2
              id="revive-title"
              className="mt-3 font-display text-3xl font-extrabold text-white tracking-tight"
            >
              Seconde Chance
            </h2>
            <p className="mt-1.5 text-sm text-stone-300">
              Utilisez une Plume de Phénix pour reprendre le vol avec un score de{' '}
              <strong className="font-mono-tabular text-amber-300">{hud.score}</strong>.
            </p>

            {/* Countdown bar */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-mono-tabular text-amber-200 mb-1.5">
                <span>Temps restant</span>
                <strong className="text-base font-extrabold">
                  {Math.max(0, hud.reviveTimeLeft).toFixed(1)} s
                </strong>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-200 transition-[width] duration-75"
                  style={{
                    width: `${Math.max(0, Math.min(100, (hud.reviveTimeLeft / 4) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onAcceptRevive();
                }}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:brightness-105 text-slate-950 font-display font-extrabold text-base shadow-[0_10px_28px_rgba(251,191,36,0.38)] transition-all cursor-pointer"
              >
                Ressusciter (Espace)
              </button>
              <div className="text-[11px] font-mono-tabular text-amber-200/85">
                Plumes de Phénix en réserve : <strong>{hud.revivesAvailable}</strong>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onDeclineRevive();
                }}
                className="mt-1 w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/12 text-stone-300 hover:text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PAUSE MODAL
      ===================================================================== */}
      {hud.phase === 'paused' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-title"
          className="fixed inset-0 bg-[#080d14]/65 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-auto"
        >
          <div className="w-full max-w-md rounded-2xl glass-panel border border-amber-200/22 p-7 animate-modal-enter">
            <div className="flex items-center justify-between">
              <h2 id="pause-title" className="font-display text-3xl font-bold text-white tracking-tight">
                Pause
              </h2>
              <span className="px-2.5 py-1 rounded-lg bg-white/8 border border-white/12 text-xs font-semibold text-amber-200">
                {getGameModeDef(hud.mode).name}
              </span>
            </div>
            <p className="mt-1 text-sm text-stone-300">
              Score : <span className="font-mono-tabular font-bold text-amber-300">{hud.score}</span> · Record :{' '}
              <span className="font-mono-tabular text-stone-100">{hud.bestScore}</span>
            </p>

            <div className="mt-5 space-y-3.5">
              <div>
                <div className="text-xs font-semibold text-stone-400 mb-1.5">Monde atmosphérique</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {profile.ownedAtmospheres.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onSetAtmosphere(preset)}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer truncate ${
                        hud.atmosphere === preset
                          ? 'bg-amber-400 text-slate-950 font-bold'
                          : 'bg-[#1a2534] text-stone-200 hover:bg-[#233145]'
                      }`}
                    >
                      {getAtmosphereDef(preset).name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-stone-400 mb-1.5">Caméra</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {CAMERA_MODES.map((camMode) => (
                    <button
                      key={camMode}
                      type="button"
                      onClick={() => onSetCameraMode(camMode)}
                      className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                        hud.cameraMode === camMode
                          ? 'bg-sky-400 text-slate-950 font-bold'
                          : 'bg-[#1a2534] text-stone-200 hover:bg-[#233145]'
                      }`}
                    >
                      {CAMERA_LABELS[camMode]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onTogglePause}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base transition-colors cursor-pointer"
              >
                Reprendre
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onStart}
                  className="py-2.5 rounded-xl bg-[#1a2534] hover:bg-[#243347] border border-white/10 text-stone-100 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Recommencer
                </button>
                <button
                  type="button"
                  onClick={onReturnTitle}
                  className="py-2.5 rounded-xl bg-[#1a2534] hover:bg-[#243347] border border-white/10 text-stone-100 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          GAME OVER MODAL — Hidden when ShopDrawer is opened from Game Over
      ===================================================================== */}
      {hud.phase === 'gameover' && hud.summary && !shopOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gameover-title"
          className="fixed inset-0 bg-[#080d14]/70 backdrop-blur-sm flex items-center justify-center p-5 pointer-events-auto"
        >
          <div className="w-full max-w-lg rounded-2xl glass-panel border border-amber-200/24 p-6 md:p-7 animate-modal-enter max-h-[92vh] overflow-y-auto shop-scroll">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-bold uppercase tracking-wider text-stone-200">
                    {getGameModeDef(hud.summary.mode).name}
                  </span>
                  {hud.summary.isNewRecord && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/50 text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
                      Nouveau Record !
                    </span>
                  )}
                </div>
                <h2
                  id="gameover-title"
                  className="mt-2 font-display text-3xl font-extrabold text-white tracking-tight"
                >
                  Fin du Vol
                </h2>
                <p className="mt-0.5 text-xs text-stone-300">
                  {hud.summary.isNewRecord
                    ? 'Record personnel battu sur ce mode.'
                    : hud.summary.cause === 'water'
                      ? 'Amerrissage dans la rivière alpine.'
                      : 'Collision avec un conduit émaillé.'}
                </p>
              </div>
              <MedalEmblem tier={hud.summary.medal} />
            </div>

            {/* Medal label & Plumes earned */}
            <div className="mt-4 flex items-center justify-between text-xs font-semibold">
              <span style={{ color: MEDAL_META[hud.summary.medal].text }}>
                {MEDAL_META[hud.summary.medal].label}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-tabular text-amber-300 font-bold">
                <PlumeCoinIcon className="w-4 h-4" />
                +{hud.summary.coinsEarned} Plumes
                {hud.summary.leveledUp && hud.summary.levelUpBonusCoins > 0 && (
                  <span className="text-emerald-300">
                    (+{hud.summary.levelUpBonusCoins} niv.)
                  </span>
                )}
              </span>
            </div>

            {/* Core Score / Record / Distance grid */}
            <div className="mt-3.5 grid grid-cols-3 gap-3 border-y border-white/10 py-3.5">
              <div>
                <div className="text-xs text-stone-400">Score</div>
                <div className="mt-0.5 font-display text-3xl font-extrabold text-white tabular-nums">
                  {hud.summary.score}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-400">Record</div>
                <div className="mt-0.5 font-display text-3xl font-extrabold text-amber-300 tabular-nums">
                  {hud.summary.bestScore}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-400">Distance</div>
                <div className="mt-0.5 font-display text-2xl font-bold text-stone-100 tabular-nums pt-1">
                  {hud.summary.distanceMeters} m
                </div>
              </div>
            </div>

            {/* Run Exploits Breakdown */}
            <div className="mt-3.5 grid grid-cols-5 gap-1.5 text-center">
              {[
                { label: 'Conduits', val: hud.summary.pipesCleared, cls: 'text-white' },
                { label: 'Anneaux', val: hud.summary.ringsCollected, cls: 'text-amber-300' },
                { label: 'Frôlements', val: hud.summary.nearMisses, cls: 'text-cyan-300' },
                { label: 'Fièvres', val: hud.summary.feversTriggered, cls: 'text-orange-300' },
                { label: 'Dashs', val: hud.summary.dashesUsed, cls: 'text-sky-300' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg bg-white/[0.04] border border-white/8 py-2 px-1"
                >
                  <div className={`font-mono-tabular text-base font-extrabold ${stat.cls}`}>
                    {stat.val}
                  </div>
                  <div className="text-[10px] text-stone-400 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* XP & Pilot Level progression */}
            <div
              className={`mt-4 rounded-xl p-3.5 border ${
                hud.summary.leveledUp
                  ? 'bg-gradient-to-r from-amber-500/20 via-amber-400/12 to-emerald-500/15 border-amber-300/55 card-shimmer'
                  : 'bg-white/[0.04] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono-tabular font-extrabold text-[11px]">
                    Niv. {profile.level}
                  </span>
                  <span className="font-bold text-white">{rankTitle}</span>
                </div>
                <span className="font-mono-tabular font-bold text-emerald-300">
                  +{hud.summary.xpEarned} XP
                </span>
              </div>

              {hud.summary.leveledUp && (
                <div className="mt-1.5 text-xs font-bold text-amber-200">
                  Montée de niveau ! Niv. {hud.summary.levelBefore} → {hud.summary.levelAfter} · Bonus +{hud.summary.levelUpBonusCoins} Plumes d’Or
                </div>
              )}

              <div className="mt-2 flex items-center gap-2.5">
                <div className="flex-1 h-2 rounded-full bg-black/35 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-200 transition-all"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
                <span className="font-mono-tabular text-[11px] text-stone-300 shrink-0">
                  {profile.xp} / {xpNeeded} XP
                </span>
              </div>
            </div>

            {/* Smart Suggestion (Rewards or Mystery Chest) */}
            {(unclaimedCount > 0 || canOpenChest) && (
              <div className="mt-3.5 rounded-xl px-3.5 py-2.5 bg-amber-400/12 border border-amber-300/35 flex items-center justify-between gap-3">
                <div className="text-xs text-amber-100">
                  {unclaimedCount > 0 ? (
                    <>
                      <strong className="font-bold">
                        {unclaimedCount} récompense{unclaimedCount > 1 ? 's' : ''} prête{unclaimedCount > 1 ? 's' : ''} !
                      </strong>{' '}
                      Récupérez vos Plumes dans Missions.
                    </>
                  ) : (
                    <>
                      <strong className="font-bold">Coffre Mystère disponible !</strong>{' '}
                      Solde : {profile.coins} Plumes.
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onOpenShop(unclaimedCount > 0 ? 'missions' : 'chest');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {unclaimedCount > 0 ? 'Réclamer' : 'Ouvrir'}
                </button>
              </div>
            )}

            {/* Primary Actions */}
            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStart();
                }}
                className="flex-1 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-base transition-colors cursor-pointer whitespace-nowrap"
              >
                Rejouer
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenShop('birds');
                }}
                className="px-4 py-3.5 rounded-xl bg-[#1a2534] hover:bg-[#243347] border border-amber-300/30 text-amber-200 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Boutique
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onReturnTitle();
                }}
                className="px-4 py-3.5 rounded-xl bg-[#1a2534] hover:bg-[#243347] border border-white/10 text-stone-100 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
