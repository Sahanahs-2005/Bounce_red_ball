(function (global) {
  'use strict';

  const STORAGE_KEY = 'bounce_arcade_engine_save_v1';

  const DIFFICULTY_CLASSES = {
    EASY: 'bg-success-soft text-on-success-soft',
    MEDIUM: 'bg-secondary-soft text-on-secondary-soft',
    HARD: 'bg-primary-soft text-on-primary-soft',
    EXPERT: 'bg-primary-soft text-on-primary-soft',
    MASTER: 'bg-accent text-on-accent',
  };

  function loadSave() {
    const fallback = {
      currentStageId: 1,
      sfxEnabled: true,
      allTimeBest: 0,
      stages: {},
    };
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        currentStageId: Number(parsed.currentStageId) || 1,
        sfxEnabled: parsed.sfxEnabled !== undefined ? Boolean(parsed.sfxEnabled) : true,
        allTimeBest: Number(parsed.allTimeBest) || 0,
        stages: parsed.stages && typeof parsed.stages === 'object' ? parsed.stages : {},
      };
    } catch {
      return fallback;
    }
  }

  function persistSave(save) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function formatScore(num) {
    return String(Math.max(0, Math.floor(num))).padStart(5, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function formatScore6(num) {
    return String(Math.max(0, Math.floor(num))).padStart(6, '0');
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${pad2(m)}:${pad2(s)}`;
  }

  function isMobileOrTouchDevice() {
    const coarsePointer =
      typeof global.matchMedia === 'function' && global.matchMedia('(pointer: coarse)').matches;
    const hasTouch =
      'ontouchstart' in global || (global.navigator && global.navigator.maxTouchPoints > 0);
    return global.innerWidth < 768 || coarsePointer || hasTouch;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const levels = global.BOUNCE_LEVELS || [];
    const audio = new global.BounceAudio();
    const save = loadSave();
    audio.setEnabled(save.sfxEnabled);

    let activeView = 'title'; // 'title' | 'levels' | 'play'
    let activeStageId = Math.min(levels.length || 1, Math.max(1, save.currentStageId));
    let touchHudUserOverride = null;

    const bodyEl = document.getElementById('app-body');
    const viewTitle = document.getElementById('view-title');
    const viewPlay = document.getElementById('view-play');
    const viewLevels = document.getElementById('view-levels');

    const tabBtns = document.querySelectorAll('[data-view-tab]');
    const navLives = document.getElementById('nav-lives');
    const navRings = document.getElementById('nav-rings');
    const navScore = document.getElementById('nav-score');
    const navSfxBtn = document.getElementById('nav-sfx-btn');

    const titleBestBadge = document.getElementById('title-best-badge');
    const titleReadyLabel = document.getElementById('title-ready-label');
    const titleSfxIcon = document.getElementById('title-sfx-icon');
    const titleSfxLabel = document.getElementById('title-sfx-label');

    const playStageHeading = document.getElementById('play-stage-heading');
    const engineStatusPill = document.getElementById('engine-status-pill');
    const engineStatusDot = document.getElementById('engine-status-dot');
    const engineStatusText = document.getElementById('engine-status-text');
    const ballFormBadge = document.getElementById('ball-form-badge');

    const hudLivesDots = document.getElementById('hud-lives-dots');
    const hudRings = document.getElementById('hud-rings');
    const hudScoreTime = document.getElementById('hud-score-time');
    const hudPauseBtn = document.getElementById('hud-pause-btn');
    const canvasPauseOverlay = document.getElementById('canvas-pause-overlay');
    const touchControls = document.getElementById('touch-controls');
    const mobileFormBtn = document.getElementById('mobile-form-toggle');

    const telemetryLine = document.getElementById('telemetry-line');
    const portalStatusPill = document.getElementById('portal-status-pill');

    const sidebarSectorCode = document.getElementById('sidebar-sector-code');
    const sidebarDiffBadge = document.getElementById('sidebar-difficulty-badge');
    const sidebarStageTitle = document.getElementById('sidebar-stage-title');
    const sidebarStageDesc = document.getElementById('sidebar-stage-desc');
    const sidebarProgressPct = document.getElementById('sidebar-progress-pct');
    const sectorProgressBar = document.getElementById('sector-progress-bar');

    const rubberBtn = document.getElementById('state-rubber-btn');
    const rubberPill = document.getElementById('state-rubber-pill');
    const rubberDesc = document.getElementById('state-rubber-desc');
    const beachBtn = document.getElementById('state-beach-btn');
    const beachPill = document.getElementById('state-beach-pill');
    const beachDesc = document.getElementById('state-beach-desc');

    const quickPauseBtn = document.getElementById('quick-pause-btn');
    const quickSfxIcon = document.getElementById('quick-sfx-icon');
    const quickSfxLabel = document.getElementById('quick-sfx-label');

    const levelsGrid = document.getElementById('levels-grid');
    const campaignSummaryText = document.getElementById('campaign-summary-text');

    const guideDialog = document.getElementById('guide-dialog');
    const guideActionLabel = document.getElementById('guide-action-label');
    const clearedDialog = document.getElementById('stage-cleared-dialog');
    const gameOverDialog = document.getElementById('game-over-dialog');

    const titleRenderer = new global.TitleSceneRenderer(document.getElementById('title-world-canvas'));
    const gameEngine = new global.BounceGameEngine(
      document.getElementById('game-canvas'),
      audio,
      {
        onStateUpdate: (st) => syncPlayUI(st),
        onTelemetryUpdate: (tel) => syncTelemetry(tel),
        onStageCleared: (res) => handleStageCleared(res),
        onGameOver: (res) => handleGameOver(res),
      }
    );

    function getStageById(id) {
      return levels.find((l) => l.id === id) || levels[0];
    }

    function openDialogSafe(dialogEl) {
      if (!dialogEl) return;
      if (typeof dialogEl.showModal === 'function') {
        if (!dialogEl.open) dialogEl.showModal();
      } else {
        dialogEl.setAttribute('open', '');
      }
    }

    function closeDialogSafe(dialogEl) {
      if (!dialogEl) return;
      if (typeof dialogEl.close === 'function' && dialogEl.open) {
        dialogEl.close();
      } else {
        dialogEl.removeAttribute('open');
      }
    }

    function syncTouchControlsVisibility() {
      if (!touchControls) return;
      const shouldShow =
        touchHudUserOverride !== null ? touchHudUserOverride : isMobileOrTouchDevice();
      touchControls.classList.toggle('hidden', !shouldShow);
    }

    function syncSfxUI() {
      const icon = save.sfxEnabled ? 'volume_up' : 'volume_off';
      const label = save.sfxEnabled ? 'SFX: ON' : 'SFX: OFF';

      navSfxBtn.querySelector('span').textContent = icon;
      titleSfxIcon.textContent = icon;
      titleSfxLabel.textContent = label;
      quickSfxIcon.textContent = icon;
      quickSfxLabel.textContent = label;
    }

    function toggleSfx() {
      save.sfxEnabled = !save.sfxEnabled;
      audio.setEnabled(save.sfxEnabled);
      persistSave(save);
      syncSfxUI();
      if (save.sfxEnabled) audio.uiClick();
    }

    function syncTitleScreenMeta() {
      const stage = getStageById(activeStageId);
      if (!stage) return;
      titleBestBadge.textContent = `ALL-TIME BEST: ${save.allTimeBest.toLocaleString('en-US')} PTS • NOKIA LEGEND HALL`;
      titleReadyLabel.textContent = `READY: STAGE ${pad2(stage.id)} — ${stage.name.toUpperCase()}`;
    }

    function syncBallFormCards(form) {
      if (mobileFormBtn) {
        mobileFormBtn.textContent = form === 'rubber' ? 'FORM: RUBBER' : 'FORM: BEACH';
      }

      if (form === 'rubber') {
        ballFormBadge.textContent = 'BALL FORM: STANDARD RUBBER';
        rubberBtn.className = 'text-left p-gutter-md rounded-md bg-primary-soft border border-primary flex flex-col gap-gutter-xs transition-colors duration-state-change';
        rubberBtn.querySelector('.font-title').className = 'font-title text-title-md text-on-primary-soft';
        rubberPill.className = 'font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-primary text-on-primary uppercase';
        rubberPill.textContent = 'ACTIVE';
        rubberDesc.className = 'font-body text-body-sm text-on-primary-soft';

        beachBtn.className = 'text-left p-gutter-md rounded-md bg-workspace-bg border border-workspace-border flex flex-col gap-gutter-xs hover:border-secondary transition-colors duration-state-change';
        beachBtn.querySelector('.font-title').className = 'font-title text-title-md text-on-workspace-card';
        beachPill.className = 'font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-workspace-border text-workspace-muted uppercase';
        beachPill.textContent = 'STANDBY';
        beachDesc.className = 'font-body text-body-sm text-workspace-muted';
      } else {
        ballFormBadge.textContent = 'BALL FORM: BEACH BALL (INFLATED)';
        beachBtn.className = 'text-left p-gutter-md rounded-md bg-secondary-soft border border-secondary flex flex-col gap-gutter-xs transition-colors duration-state-change';
        beachBtn.querySelector('.font-title').className = 'font-title text-title-md text-on-secondary-soft';
        beachPill.className = 'font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-secondary text-on-secondary uppercase';
        beachPill.textContent = 'ACTIVE';
        beachDesc.className = 'font-body text-body-sm text-on-secondary-soft';

        rubberBtn.className = 'text-left p-gutter-md rounded-md bg-workspace-bg border border-workspace-border flex flex-col gap-gutter-xs hover:border-primary transition-colors duration-state-change';
        rubberBtn.querySelector('.font-title').className = 'font-title text-title-md text-on-workspace-card';
        rubberPill.className = 'font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-workspace-border text-workspace-muted uppercase';
        rubberPill.textContent = 'STANDBY';
        rubberDesc.className = 'font-body text-body-sm text-workspace-muted';
      }
    }

    function syncPlayUI(st) {
      navLives.textContent = pad2(st.lives);
      navRings.textContent = `${pad2(st.ringsCollected)}/${pad2(st.ringsTotal)}`;
      navScore.textContent = formatScore(st.score);

      let dotsHtml = '';
      for (let i = 0; i < 3; i++) {
        dotsHtml += i < st.lives
          ? '<span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>'
          : '<span class="w-2.5 h-2.5 rounded-full bg-slate-border inline-block"></span>';
      }
      hudLivesDots.innerHTML = dotsHtml;

      hudRings.textContent = `${st.ringsCollected} / ${st.ringsTotal} RINGS`;
      hudScoreTime.textContent = `SCORE: ${formatScore6(st.score)} | TIME: ${formatTime(st.elapsed)}`;

      const isPaused = st.state === 'paused';
      canvasPauseOverlay.classList.toggle('hidden', !isPaused);
      hudPauseBtn.querySelector('span').textContent = isPaused ? 'play_arrow' : 'pause';
      quickPauseBtn.querySelector('span:first-child').textContent = isPaused ? 'play_arrow' : 'pause';
      quickPauseBtn.querySelector('span:last-child').textContent = isPaused ? 'RESUME' : 'PAUSE';

      if (isPaused) {
        engineStatusPill.className = 'inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft';
        engineStatusDot.className = 'w-2 h-2 rounded-full bg-primary inline-block';
        engineStatusText.textContent = 'ENGINE PAUSED';
      } else {
        engineStatusPill.className = 'inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-success-soft text-on-success-soft';
        engineStatusDot.className = 'w-2 h-2 rounded-full bg-success inline-block';
        engineStatusText.textContent = `LIVE ENGINE // ${st.fps} FPS`;
      }

      const remaining = st.ringsTotal - st.ringsCollected;
      if (st.portalUnlocked) {
        portalStatusPill.className = 'font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft uppercase tabular-nums';
        portalStatusPill.textContent = 'PORTAL UNLOCKED';
      } else {
        portalStatusPill.className = 'font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft uppercase tabular-nums';
        portalStatusPill.textContent = `${pad2(remaining)} RINGS REMAINING`;
      }

      telemetryLine.textContent = `• ARCADE TELEMETRY Physics: 120Hz substep • Delta-time ${st.fps}fps • ${
        st.portalUnlocked ? 'Portal Unlocked' : 'Portal Locked'
      }`;

      sectorProgressBar.style.width = `${st.progressPct}%`;
      sidebarProgressPct.textContent = `${st.progressPct}%`;
      syncBallFormCards(st.ballForm);
    }

    function syncTelemetry(tel) {
      if (tel.state === 'playing') {
        engineStatusText.textContent = `LIVE ENGINE // ${tel.fps} FPS`;
        telemetryLine.textContent = `• ARCADE TELEMETRY Physics: 120Hz substep • Delta-time ${tel.fps}fps • ${
          tel.portalUnlocked ? 'Portal Unlocked' : 'Portal Locked'
        }`;
      }
    }

    function renderLevelSelectGrid() {
      let clearedCount = 0;
      let totalBestRings = 0;
      let totalRingsAll = 0;

      levels.forEach((lv) => {
        totalRingsAll += lv.rings.length;
        const st = save.stages[lv.id];
        if (st && st.cleared) clearedCount++;
        if (st && st.bestRings) totalBestRings += Math.min(lv.rings.length, st.bestRings);
      });

      campaignSummaryText.textContent = `${clearedCount} stages cleared • ${totalBestRings} / ${totalRingsAll} golden rings collected across Nokia Legend Hall`;

      levelsGrid.innerHTML = levels
        .map((lv) => {
          const st = save.stages[lv.id] || {};
          const isCleared = Boolean(st.cleared);
          const isCurrent = lv.id === activeStageId;
          const diffCls = DIFFICULTY_CLASSES[lv.difficulty] || DIFFICULTY_CLASSES.EASY;
          const bestRings = st.bestRings ? pad2(st.bestRings) : '00';
          const totalRings = pad2(lv.rings.length);

          let cardClass =
            'h-full text-left bg-workspace-card border border-workspace-border hover:border-secondary rounded-lg p-gutter-xl shadow-sm flex flex-col justify-between gap-gutter-md transition-all duration-state-change cursor-pointer';
          let topLabel = lv.code;
          let topLabelCls = 'font-mono text-mono-sm text-workspace-muted uppercase';
          let topIcon =
            '<span class="material-symbols-outlined text-secondary" aria-hidden="true">play_circle</span>';
          let footerRight = `<span class="font-label text-label-sm text-secondary uppercase">PLAY STAGE</span>`;

          if (isCurrent) {
            cardClass =
              'h-full text-left bg-workspace-card border-2 border-primary rounded-lg p-gutter-xl shadow-md flex flex-col justify-between gap-gutter-md transition-all duration-state-change hover:-translate-y-0.5 cursor-pointer';
            topLabel = `STAGE ${pad2(lv.id)} • CURRENT`;
            topLabelCls = 'font-mono text-mono-sm text-primary uppercase';
            topIcon =
              '<span class="material-symbols-outlined text-primary" style="font-variation-settings: \'FILL\' 1;" aria-hidden="true">play_circle</span>';
            footerRight = `<span class="font-label text-label-sm text-primary uppercase">PLAY NOW</span>`;
          } else if (isCleared) {
            cardClass =
              'h-full text-left bg-workspace-card border border-workspace-border hover:border-success rounded-lg p-gutter-xl shadow-sm flex flex-col justify-between gap-gutter-md transition-all duration-state-change cursor-pointer';
            topLabel = `STAGE ${pad2(lv.id)}`;
            topLabelCls = 'font-mono text-mono-sm text-success uppercase';
            topIcon =
              '<span class="material-symbols-outlined text-success" style="font-variation-settings: \'FILL\' 1;" aria-label="Completed">check_circle</span>';
            footerRight = `<span class="font-mono text-mono-sm text-on-workspace-card tabular-nums">BEST: ${formatScore(st.bestScore || 0)}</span>`;
          }

          return `
            <button type="button" data-select-stage="${lv.id}" class="${cardClass}">
              <div class="flex flex-col gap-gutter-sm w-full">
                <div class="flex items-center justify-between gap-gutter-sm">
                  <span class="${topLabelCls}">${topLabel}</span>
                  ${topIcon}
                </div>
                <h2 class="font-headline text-title-lg text-on-workspace-card">${lv.name}</h2>
                <div class="flex items-center gap-gutter-xs">
                  <span class="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${diffCls} uppercase">${lv.difficulty}</span>
                </div>
              </div>
              <div class="pt-gutter-md border-t border-workspace-border flex items-center justify-between w-full">
                <span class="font-mono text-mono-sm text-workspace-muted tabular-nums">${bestRings}/${totalRings} RINGS</span>
                ${footerRight}
              </div>
            </button>
          `;
        })
        .join('');
    }

    function launchStage(stageId) {
      const stage = getStageById(stageId);
      if (!stage) return;
      activeStageId = stage.id;
      save.currentStageId = stage.id;
      persistSave(save);

      playStageHeading.textContent = `STAGE ${pad2(stage.id)} / ${stage.name.toUpperCase()}`;
      sidebarSectorCode.textContent = stage.sector;
      sidebarDiffBadge.className = `font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${
        DIFFICULTY_CLASSES[stage.difficulty] || DIFFICULTY_CLASSES.EASY
      } uppercase`;
      sidebarDiffBadge.textContent = stage.difficulty;
      sidebarStageTitle.textContent = stage.name;
      sidebarStageDesc.textContent = stage.description;

      switchView('play');
      gameEngine.loadLevel(stage, true);
      gameEngine.start();
    }

    function switchView(view) {
      activeView = view;

      viewTitle.classList.toggle('hidden', view !== 'title');
      viewLevels.classList.toggle('hidden', view !== 'levels');
      viewPlay.classList.toggle('hidden', view !== 'play');

      if (view === 'title') {
        bodyEl.className = 'bg-slate-nav text-on-slate-nav font-body min-h-screen flex flex-col';
        syncTitleScreenMeta();
        titleRenderer.start();
        gameEngine.stop();
        const st = getStageById(activeStageId);
        if (st) {
          navLives.textContent = '03';
          navRings.textContent = `00/${pad2(st.rings.length)}`;
          navScore.textContent = formatScore(save.allTimeBest);
        }
      } else {
        bodyEl.className = 'bg-workspace-bg text-on-workspace-card font-body min-h-screen flex flex-col';
        titleRenderer.stop();
      }

      if (view === 'play') {
        syncTouchControlsVisibility();
      }

      if (view === 'levels') {
        gameEngine.stop();
        renderLevelSelectGrid();
      }

      tabBtns.forEach((btn) => {
        const isActive = btn.dataset.viewTab === view;
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.className = isActive
          ? 'px-gutter-lg py-gutter-sm rounded-sm bg-primary text-on-primary font-label uppercase transition-colors duration-state-change ease-state-change'
          : 'px-gutter-lg py-gutter-sm rounded-sm text-slate-muted hover:text-on-slate-card font-label uppercase transition-colors duration-state-change ease-state-change';
      });
    }

    function handleStageCleared(res) {
      const prev = save.stages[res.level.id] || {};
      save.stages[res.level.id] = {
        cleared: true,
        bestScore: Math.max(prev.bestScore || 0, res.totalScore),
        bestRings: Math.max(prev.bestRings || 0, res.ringsCollected),
      };
      if (res.totalScore > save.allTimeBest) {
        save.allTimeBest = res.totalScore;
      }
      if (res.level.id < levels.length) {
        save.currentStageId = res.level.id + 1;
      }
      persistSave(save);

      document.getElementById('cleared-stage-subtitle').textContent = `Stage ${pad2(res.level.id)} — ${res.level.name}`;
      document.getElementById('cleared-rings-val').textContent = `${pad2(res.ringsCollected)} / ${pad2(res.ringsTotal)}`;
      document.getElementById('cleared-bonus-val').textContent = `+${res.timeBonus.toLocaleString('en-US')} PTS`;
      document.getElementById('cleared-total-val').textContent = `${res.totalScore.toLocaleString('en-US')} PTS`;
      document.getElementById('cleared-next-label').textContent =
        res.level.id < levels.length ? 'NEXT STAGE' : 'ALL STAGES';

      openDialogSafe(clearedDialog);
    }

    function handleGameOver(res) {
      document.getElementById('gameover-stage-subtitle').textContent = `Out of lives in Stage ${pad2(res.level.id)} — ${res.level.name}`;
      document.getElementById('gameover-score-val').textContent = `${res.score.toLocaleString('en-US')} PTS`;
      document.getElementById('gameover-rings-val').textContent = `${pad2(res.ringsCollected)} / ${pad2(res.ringsTotal)}`;
      openDialogSafe(gameOverDialog);
    }

    function openGuideModal() {
      if (activeView === 'play' && gameEngine.state === 'playing') {
        gameEngine.setPaused(true);
      }
      guideActionLabel.textContent = activeView === 'play' ? 'RESUME PLAY' : `START STAGE ${pad2(activeStageId)}`;
      openDialogSafe(guideDialog);
    }

    document.getElementById('nav-brand-btn').addEventListener('click', () => {
      audio.uiClick();
      switchView('title');
    });

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.uiClick();
        const target = btn.dataset.viewTab;
        if (target === 'play') {
          if (gameEngine.level && gameEngine.level.id === activeStageId && (gameEngine.state === 'playing' || gameEngine.state === 'paused')) {
            switchView('play');
            gameEngine.start();
          } else {
            launchStage(activeStageId);
          }
        } else {
          switchView(target);
        }
      });
    });

    document.getElementById('title-play-btn').addEventListener('click', () => {
      audio.uiClick();
      launchStage(activeStageId);
    });
    document.getElementById('title-levels-btn').addEventListener('click', () => {
      audio.uiClick();
      switchView('levels');
    });
    document.getElementById('title-how-btn').addEventListener('click', () => {
      audio.uiClick();
      openGuideModal();
    });
    document.getElementById('title-sfx-btn').addEventListener('click', toggleSfx);

    navSfxBtn.addEventListener('click', toggleSfx);
    navSfxBtn.addEventListener('keydown', (e) => e.stopPropagation());
    document.getElementById('nav-help-btn').addEventListener('click', () => {
      audio.uiClick();
      openGuideModal();
    });
    document.getElementById('nav-fullscreen-btn').addEventListener('click', () => {
      audio.uiClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    document.getElementById('play-stages-btn').addEventListener('click', () => {
      audio.uiClick();
      switchView('levels');
    });
    document.getElementById('touch-hud-toggle').addEventListener('click', () => {
      audio.uiClick();
      if (!touchControls) return;
      const currentlyHidden = touchControls.classList.contains('hidden');
      touchHudUserOverride = currentlyHidden;
      touchControls.classList.toggle('hidden', !currentlyHidden);
    });

    hudPauseBtn.addEventListener('click', () => {
      audio.uiClick();
      gameEngine.togglePause();
    });
    quickPauseBtn.addEventListener('click', () => {
      audio.uiClick();
      gameEngine.togglePause();
    });
    document.getElementById('overlay-resume-btn').addEventListener('click', () => {
      audio.uiClick();
      gameEngine.setPaused(false);
    });

    const restartCurrent = () => {
      audio.uiClick();
      gameEngine.loadLevel(getStageById(activeStageId), true);
      gameEngine.start();
    };
    document.getElementById('hud-restart-btn').addEventListener('click', restartCurrent);
    document.getElementById('quick-restart-btn').addEventListener('click', restartCurrent);
    document.getElementById('quick-sfx-btn').addEventListener('click', toggleSfx);
    document.getElementById('quick-guide-btn').addEventListener('click', () => {
      audio.uiClick();
      openGuideModal();
    });

    rubberBtn.addEventListener('click', () => gameEngine.setBallForm('rubber', true));
    beachBtn.addEventListener('click', () => gameEngine.setBallForm('beach', true));

    if (mobileFormBtn) {
      mobileFormBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        audio.uiClick();
        gameEngine.toggleBallForm();
      });
    }

    levelsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-select-stage]');
      if (!btn) return;
      audio.uiClick();
      launchStage(Number(btn.dataset.selectStage));
    });

    document.getElementById('levels-resume-btn').addEventListener('click', () => {
      audio.uiClick();
      launchStage(activeStageId);
    });

    document.getElementById('levels-reset-save-btn').addEventListener('click', () => {
      audio.uiClick();
      save.currentStageId = 1;
      save.allTimeBest = 0;
      save.stages = {};
      activeStageId = 1;
      persistSave(save);
      renderLevelSelectGrid();
      syncTitleScreenMeta();
    });

    document.getElementById('close-guide-btn').addEventListener('click', () => {
      closeDialogSafe(guideDialog);
      if (activeView === 'play' && gameEngine.state === 'paused') gameEngine.setPaused(false);
    });
    document.getElementById('guide-action-btn').addEventListener('click', () => {
      audio.uiClick();
      closeDialogSafe(guideDialog);
      if (activeView === 'play') {
        gameEngine.setPaused(false);
      } else {
        launchStage(activeStageId);
      }
    });

    document.getElementById('cleared-replay-btn').addEventListener('click', () => {
      audio.uiClick();
      closeDialogSafe(clearedDialog);
      restartCurrent();
    });
    document.getElementById('cleared-next-btn').addEventListener('click', () => {
      audio.uiClick();
      closeDialogSafe(clearedDialog);
      const currentId = gameEngine.level ? gameEngine.level.id : activeStageId;
      if (currentId < levels.length) {
        const nextId = currentId + 1;
        activeStageId = nextId;
        launchStage(nextId);
      } else {
        switchView('levels');
      }
    });

    document.getElementById('gameover-levels-btn').addEventListener('click', () => {
      audio.uiClick();
      closeDialogSafe(gameOverDialog);
      switchView('levels');
    });
    document.getElementById('gameover-retry-btn').addEventListener('click', () => {
      audio.uiClick();
      closeDialogSafe(gameOverDialog);
      restartCurrent();
    });

    // Touch Controls (multi-touch friendly pointer events)
    function bindHoldButton(el, keyName, triggerJumpOnDown) {
      if (!el) return;
      const release = (e) => {
        if (el.hasPointerCapture?.(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
        gameEngine.keys[keyName] = false;
      };
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.setPointerCapture?.(e.pointerId);
        gameEngine.keys[keyName] = true;
        if (triggerJumpOnDown) gameEngine.triggerJump();
      });
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', () => {
        gameEngine.keys[keyName] = false;
      });
    }
    bindHoldButton(document.getElementById('touch-left'), 'left', false);
    bindHoldButton(document.getElementById('touch-right'), 'right', false);
    bindHoldButton(document.getElementById('touch-jump'), 'jump', true);

    global.addEventListener('resize', () => {
      if (activeView === 'play') {
        syncTouchControlsVisibility();
      }
    });

    // Keyboard Controls (laptop & desktop)
    global.addEventListener('keydown', (e) => {
      const modalOpen = guideDialog.open || clearedDialog.open || gameOverDialog.open;

      if (activeView === 'title' && !modalOpen && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        audio.uiClick();
        launchStage(activeStageId);
        return;
      }

      if (activeView !== 'play' || modalOpen) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameEngine.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameEngine.keys.right = true;
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        if (!e.repeat) gameEngine.triggerJump();
        gameEngine.keys.jump = true;
      } else if ((e.key === 'b' || e.key === 'B') && !e.repeat) {
        gameEngine.toggleBallForm();
      } else if ((e.key === 'p' || e.key === 'P') && !e.repeat) {
        gameEngine.togglePause();
      } else if ((e.key === 'r' || e.key === 'R') && !e.repeat) {
        restartCurrent();
      }
    });

    global.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameEngine.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameEngine.keys.right = false;
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        gameEngine.keys.jump = false;
      }
    });

    syncSfxUI();
    switchView('title');
  });
})(window);