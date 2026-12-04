import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { ShopDrawer, type ShopTab } from './components/ShopDrawer';
import {
  applyRunCompletion,
  buyOrEquipAtmosphere,
  buyOrEquipPipeTheme,
  buyOrEquipSkin,
  buyOrEquipTrail,
  buyUpgrade,
  claimDailyMission,
  claimDailyReward,
  claimMission,
  getAtmosphereDef,
  getGameModeDef,
  getPipeThemeDef,
  getSkinDef,
  getTrailFxDef,
  loadProfile,
  openMysteryChest,
  saveProfile,
  setSelectedMode,
  toggleUseHeadstart,
  type MysteryChestResult,
  type RunConsumedItems,
} from './game/shop';
import type {
  AtmospherePreset,
  BirdSkinId,
  CameraMode,
  GameMode,
  HudSnapshot,
  PipeThemeId,
  PlayerProfile,
  RunSummary,
  TrailFxId,
  UpgradeId,
} from './game/types';
import { mountFlappyScene, type FlappyController } from './three/FlappyScene';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  mode: 'classic',
  score: 0,
  bestScore: 0,
  runCoins: 0,
  streak: 0,
  ringsCollected: 0,
  speedKmh: 38,
  altitudeMeters: 15,
  shieldActive: false,
  atmosphere: 'golden',
  cameraMode: 'cinematic',
  muted: false,
  awaitingFirstFlap: false,
  feverGauge: 0,
  feverActive: false,
  feverTimer: 0,
  dashReadyRatio: 1,
  dashActive: false,
  activePowerUps: {
    slowmo: 0,
    magnet_burst: 0,
    double_coins: 0,
    mini_bird: 0,
  },
  headstartActive: false,
  reviveTimeLeft: 0,
  revivesAvailable: 0,
  nearMisses: 0,
  comboMultiplier: 1,
  floatingEvents: [],
  summary: null,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<FlappyController | null>(null);

  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const profileRef = useRef<PlayerProfile>(profile);
  profileRef.current = profile;

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    ...INITIAL_HUD,
    mode: profile.selectedMode,
    atmosphere: profile.equippedAtmosphere,
    bestScore: profile.bestScoreByMode[profile.selectedMode] ?? profile.bestScore,
    revivesAvailable: profile.revives,
  }));
  const [shopOpen, setShopOpen] = useState(false);
  const [shopTab, setShopTab] = useState<ShopTab>('birds');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [lastChestReward, setLastChestReward] = useState<MysteryChestResult | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const shopOpenRef = useRef(shopOpen);
  shopOpenRef.current = shopOpen;

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setFeedbackToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setFeedbackToast(null), 3400);
  }, []);

  const commitProfile = useCallback((next: PlayerProfile) => {
    profileRef.current = next;
    setProfile(next);
    saveProfile(next);
    controllerRef.current?.syncProfileAppearance(next);
  }, []);

  const handleSetAtmosphere = useCallback(
    (preset: AtmospherePreset) => {
      if (profileRef.current.ownedAtmospheres.includes(preset)) {
        const res = buyOrEquipAtmosphere(profileRef.current, preset);
        if (res.ok) {
          commitProfile(res.profile);
          return;
        }
      }
      controllerRef.current?.setAtmosphere(preset);
    },
    [commitProfile]
  );

  const handleCycleAtmosphere = useCallback(() => {
    const pool = profileRef.current.ownedAtmospheres;
    if (pool.length === 0) {
      controllerRef.current?.cycleAtmosphere();
      return;
    }
    const idx = pool.indexOf(profileRef.current.equippedAtmosphere);
    const next = pool[(idx + 1) % pool.length];
    handleSetAtmosphere(next);
  }, [handleSetAtmosphere]);

  const handleRunComplete = useCallback(
    (summary: RunSummary, consumed: RunConsumedItems) => {
      const updated = applyRunCompletion(profileRef.current, summary, consumed);
      commitProfile(updated);
      if (summary.leveledUp) {
        controllerRef.current?.playShopSound('levelup');
        showToast(
          `Niveau ${summary.levelAfter} atteint ! Bonus +${summary.levelUpBonusCoins} Plumes d’Or.`
        );
      }
    },
    [commitProfile, showToast]
  );

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const autostart = params.get('autostart') === '1';

    let ctrl: FlappyController | null = null;
    try {
      ctrl = mountFlappyScene(container, profileRef.current, setHud, handleRunComplete, autostart);
      controllerRef.current = ctrl;
    } catch {
      setWebglError('WebGL2 est requis pour afficher le rendu 3D ultra-réaliste.');
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const activeCtrl = controllerRef.current;
      if (!activeCtrl) return;

      const phase = activeCtrl.getPhase();

      if (shopOpenRef.current) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setShopOpen(false);
          activeCtrl.setShopPreviewMode(false);
        }
        return;
      }

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (phase === 'revive_prompt') {
          activeCtrl.acceptRevive();
        } else if (phase === 'title' || phase === 'gameover') {
          activeCtrl.start(profileRef.current);
        } else if (phase === 'playing') {
          activeCtrl.flap();
        }
        return;
      }

      if (e.code === 'Enter') {
        if (phase === 'revive_prompt') {
          e.preventDefault();
          activeCtrl.acceptRevive();
        } else if (phase === 'title' || phase === 'gameover') {
          e.preventDefault();
          activeCtrl.start(profileRef.current);
        }
        return;
      }

      if (
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight' ||
        e.code === 'KeyD' ||
        e.code === 'KeyE'
      ) {
        if (phase === 'playing') {
          e.preventDefault();
          activeCtrl.dash();
        }
        return;
      }

      if (e.code === 'KeyB') {
        if (phase === 'title' || phase === 'gameover') {
          e.preventDefault();
          setShopTab('birds');
          setShopOpen(true);
          activeCtrl.setShopPreviewMode(true);
        }
        return;
      }

      if (e.code === 'Escape') {
        if (phase === 'revive_prompt') {
          e.preventDefault();
          activeCtrl.declineRevive();
          return;
        }
        if (phase === 'playing' || phase === 'paused') {
          e.preventDefault();
          activeCtrl.togglePause();
        }
        return;
      }

      if (e.code === 'KeyP') {
        if (phase === 'playing' || phase === 'paused') {
          e.preventDefault();
          activeCtrl.togglePause();
        }
        return;
      }

      if (e.code === 'KeyR') {
        if (phase === 'playing' || phase === 'paused' || phase === 'gameover') {
          e.preventDefault();
          activeCtrl.start(profileRef.current);
        }
        return;
      }

      if (e.code === 'KeyC') {
        activeCtrl.cycleCameraMode();
        return;
      }

      if (e.code === 'KeyT') {
        handleCycleAtmosphere();
        return;
      }

      if (e.code === 'KeyM') {
        activeCtrl.toggleMute();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (shopOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, [role="dialog"], aside')) return;
      if (e.button !== 0) return;
      const activeCtrl = controllerRef.current;
      if (!activeCtrl) return;
      if (activeCtrl.getPhase() === 'playing') {
        activeCtrl.flap();
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      if (shopOpenRef.current) return;
      const activeCtrl = controllerRef.current;
      if (!activeCtrl) return;
      if (activeCtrl.getPhase() === 'playing') {
        e.preventDefault();
        activeCtrl.dash();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('contextmenu', onContextMenu);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('contextmenu', onContextMenu);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      ctrl?.dispose();
      controllerRef.current = null;
    };
  }, [handleCycleAtmosphere, handleRunComplete]);

  const handleStart = useCallback(() => {
    setShopOpen(false);
    controllerRef.current?.setShopPreviewMode(false);
    controllerRef.current?.start(profileRef.current);
  }, []);

  const handleDash = useCallback(() => {
    controllerRef.current?.dash();
  }, []);

  const handleAcceptRevive = useCallback(() => {
    controllerRef.current?.acceptRevive();
  }, []);

  const handleDeclineRevive = useCallback(() => {
    controllerRef.current?.declineRevive();
  }, []);

  const handleOpenShop = useCallback((tab: ShopTab) => {
    setShopTab(tab);
    setShopOpen(true);
    controllerRef.current?.setShopPreviewMode(true);
  }, []);

  const handleCloseShop = useCallback(() => {
    setShopOpen(false);
    controllerRef.current?.setShopPreviewMode(false);
  }, []);

  const handleSelectMode = useCallback(
    (mode: GameMode) => {
      const next = setSelectedMode(profileRef.current, mode);
      commitProfile(next);
      controllerRef.current?.playShopSound('equip');
      const modeDef = getGameModeDef(mode);
      showToast(`Mode ${modeDef.name} sélectionné (${modeDef.coinMultLabel}).`);
    },
    [commitProfile, showToast]
  );

  const handleToggleHeadstart = useCallback(() => {
    const next = toggleUseHeadstart(profileRef.current);
    commitProfile(next);
    controllerRef.current?.playShopSound('equip');
    showToast(
      next.useHeadstart
        ? 'Départ Fusée armé pour le prochain vol.'
        : 'Départ Fusée mis en veille.'
    );
  }, [commitProfile, showToast]);

  const handleBuyOrEquipSkin = useCallback(
    (id: BirdSkinId) => {
      const res = buyOrEquipSkin(profileRef.current, id);
      if (!res.ok) return;
      commitProfile(res.profile);
      const skin = getSkinDef(id);
      if (res.bought) {
        controllerRef.current?.playShopSound('purchase');
        showToast(`${skin.name} débloqué et équipé.`);
      } else {
        controllerRef.current?.playShopSound('equip');
        showToast(`${skin.name} équipé.`);
      }
    },
    [commitProfile, showToast]
  );

  const handleBuyOrEquipPipe = useCallback(
    (id: PipeThemeId) => {
      const res = buyOrEquipPipeTheme(profileRef.current, id);
      if (!res.ok) return;
      commitProfile(res.profile);
      const theme = getPipeThemeDef(id);
      if (res.bought) {
        controllerRef.current?.playShopSound('purchase');
        showToast(`Conduits ${theme.name} débloqués et appliqués.`);
      } else {
        controllerRef.current?.playShopSound('equip');
        showToast(`Conduits ${theme.name} appliqués.`);
      }
    },
    [commitProfile, showToast]
  );

  const handleBuyOrEquipTrail = useCallback(
    (id: TrailFxId) => {
      const res = buyOrEquipTrail(profileRef.current, id);
      if (!res.ok) return;
      commitProfile(res.profile);
      const fx = getTrailFxDef(id);
      if (res.bought) {
        controllerRef.current?.playShopSound('purchase');
        showToast(`Traînée ${fx.name} débloquée et activée.`);
      } else {
        controllerRef.current?.playShopSound('equip');
        showToast(`Traînée ${fx.name} activée.`);
      }
    },
    [commitProfile, showToast]
  );

  const handleBuyOrEquipAtmosphere = useCallback(
    (id: AtmospherePreset) => {
      const res = buyOrEquipAtmosphere(profileRef.current, id);
      if (!res.ok) return;
      commitProfile(res.profile);
      const world = getAtmosphereDef(id);
      if (res.bought) {
        controllerRef.current?.playShopSound('purchase');
        showToast(`Monde ${world.name} débloqué et appliqué.`);
      } else {
        controllerRef.current?.playShopSound('equip');
        showToast(`Monde ${world.name} activé.`);
      }
    },
    [commitProfile, showToast]
  );

  const handleBuyUpgrade = useCallback(
    (id: UpgradeId) => {
      const res = buyUpgrade(profileRef.current, id);
      if (!res.ok) return;
      commitProfile(res.profile);
      controllerRef.current?.playShopSound('purchase');
      if (id === 'shield') {
        showToast(`Bouclier Aérien ajouté au stock (${res.profile.shields} prêt${res.profile.shields > 1 ? 's' : ''}).`);
      } else if (id === 'headstart') {
        showToast(`Départ Fusée ajouté (${res.profile.headstarts} en réserve, activé).`);
      } else if (id === 'revive') {
        showToast(`Plume de Phénix ajoutée (${res.profile.revives} en réserve).`);
      } else {
        showToast('Amélioration permanente de vol installée.');
      }
    },
    [commitProfile, showToast]
  );

  const handleOpenMysteryChest = useCallback(() => {
    const res = openMysteryChest(profileRef.current);
    if (!res.ok) {
      showToast(res.rewardSubtitle || 'Plumes d’Or insuffisantes.');
      return;
    }
    commitProfile(res.profile);
    setLastChestReward(res);
    controllerRef.current?.playShopSound('chest');
    showToast(`Coffre Mystère : ${res.rewardTitle} !`);
  }, [commitProfile, showToast]);

  const handleClaimDaily = useCallback(() => {
    const res = claimDailyReward(profileRef.current);
    if (!res.ok) return;
    commitProfile(res.profile);
    controllerRef.current?.playShopSound('purchase');
    showToast(
      `Série Jour ${res.streakDay} validée : +${res.reward} Plumes d’Or${res.bonusShield ? ' + 1 Bouclier offert' : ''}.`
    );
  }, [commitProfile, showToast]);

  const handleClaimDailyMission = useCallback(
    (missionId: string) => {
      const res = claimDailyMission(profileRef.current, missionId);
      if (!res.ok) return;
      commitProfile(res.profile);
      controllerRef.current?.playShopSound('purchase');
      showToast(`Défi du jour validé : +${res.reward} Plumes d’Or.`);
    },
    [commitProfile, showToast]
  );

  const handleClaimMission = useCallback(
    (missionId: string) => {
      const res = claimMission(profileRef.current, missionId);
      if (!res.ok) return;
      commitProfile(res.profile);
      controllerRef.current?.playShopSound('purchase');
      showToast(`Mission validée : +${res.reward} Plumes d’Or.`);
    },
    [commitProfile, showToast]
  );

  const handleTogglePause = useCallback(() => controllerRef.current?.togglePause(), []);

  const handleReturnTitle = useCallback(() => {
    setShopOpen(false);
    controllerRef.current?.setShopPreviewMode(false);
    controllerRef.current?.goTitle();
  }, []);

  const handleSetCameraMode = useCallback(
    (mode: CameraMode) => controllerRef.current?.setCameraMode(mode),
    []
  );

  const handleCycleCameraMode = useCallback(() => {
    controllerRef.current?.cycleCameraMode();
  }, []);

  const handleToggleMute = useCallback(() => controllerRef.current?.toggleMute(), []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0d131a]">
      {/* Dedicated isolated WebGL canvas container */}
      <div
        ref={canvasMountRef}
        className="w-full h-full cursor-pointer"
        aria-label="Scène 3D Flappy Bird"
      />

      {webglError ? (
        <div className="fixed inset-0 flex items-center justify-center p-8 bg-[#0d131a] text-stone-100">
          <div className="max-w-md rounded-xl bg-[#15202e] border border-white/15 p-6 text-center">
            <h1 className="font-display text-2xl font-bold">Rendu 3D indisponible</h1>
            <p className="mt-2 text-sm text-stone-300">{webglError}</p>
          </div>
        </div>
      ) : (
        <>
          <GameHud
            hud={hud}
            profile={profile}
            shopOpen={shopOpen}
            onStart={handleStart}
            onDash={handleDash}
            onAcceptRevive={handleAcceptRevive}
            onDeclineRevive={handleDeclineRevive}
            onOpenShop={handleOpenShop}
            onSelectMode={handleSelectMode}
            onToggleHeadstart={handleToggleHeadstart}
            onTogglePause={handleTogglePause}
            onReturnTitle={handleReturnTitle}
            onSetAtmosphere={handleSetAtmosphere}
            onCycleAtmosphere={handleCycleAtmosphere}
            onSetCameraMode={handleSetCameraMode}
            onCycleCameraMode={handleCycleCameraMode}
            onToggleMute={handleToggleMute}
          />

          <ShopDrawer
            open={shopOpen}
            initialTab={shopTab}
            profile={profile}
            feedbackToast={feedbackToast}
            lastChestReward={lastChestReward}
            onClose={handleCloseShop}
            onBuyOrEquipSkin={handleBuyOrEquipSkin}
            onBuyOrEquipPipe={handleBuyOrEquipPipe}
            onBuyOrEquipTrail={handleBuyOrEquipTrail}
            onBuyOrEquipAtmosphere={handleBuyOrEquipAtmosphere}
            onBuyUpgrade={handleBuyUpgrade}
            onOpenMysteryChest={handleOpenMysteryChest}
            onClaimDaily={handleClaimDaily}
            onClaimDailyMission={handleClaimDailyMission}
            onClaimMission={handleClaimMission}
          />

          {/* Floating toast notification when ShopDrawer is closed (level-up, mode switch, etc.) */}
          {!shopOpen && feedbackToast && (
            <div
              role="status"
              className="fixed bottom-6 right-6 z-30 pointer-events-none px-4 py-2.5 rounded-xl glass-pill border border-amber-300/45 text-xs font-semibold text-amber-100 animate-modal-enter"
            >
              {feedbackToast}
            </div>
          )}
        </>
      )}
    </main>
  );
}
