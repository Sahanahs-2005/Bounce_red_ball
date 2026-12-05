(function (global) {
  'use strict';

  const VIEW_W = 960;
  const VIEW_H = 540;
  const TILE = 36;
  const FIXED_DT = 1 / 120; // 120Hz physics substep

  const FORM_CONFIG = {
    rubber: {
      label: 'STANDARD RUBBER',
      radius: 18,
      accel: 1650,
      airAccel: 1150,
      maxVx: 310,
      gravity: 1200,
      jumpVel: -580,
      restitution: 0.36,
      springVel: -820,
      waterGravity: 380,
      waterDrag: 0.94,
    },
    beach: {
      label: 'BEACH BALL (INFLATED)',
      radius: 25,
      accel: 1200,
      airAccel: 950,
      maxVx: 260,
      gravity: 820,
      jumpVel: -530,
      restitution: 0.56,
      springVel: -760,
      waterBuoyancy: -1250,
      waterDrag: 0.91,
    },
  };

  /**
   * Animated background renderer for the Title Screen.
   */
  class TitleSceneRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.running = false;
      this.rafId = null;
      this.time = 0;
      this.lastTs = 0;
      this.demoBall = { x: 160, y: 200, vx: 135, vy: 0, r: 22, rot: 0 };
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTs = performance.now();
      const loop = (ts) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
        this.lastTs = ts;
        this.time += dt;
        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    update(dt) {
      const vw = this.canvas.offsetWidth || 1280;
      const vh = this.canvas.offsetHeight || 720;
      const floorY = vh - TILE * 2;
      const b = this.demoBall;

      b.vy += 980 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += (b.vx * dt) / b.r;

      if (b.x - b.r < 0) {
        b.x = b.r;
        b.vx = Math.abs(b.vx);
      } else if (b.x + b.r > vw) {
        b.x = vw - b.r;
        b.vx = -Math.abs(b.vx);
      }

      if (b.y + b.r >= floorY) {
        b.y = floorY - b.r;
        b.vy = -520;
      }
    }

    render() {
      const dpr = global.devicePixelRatio || 1;
      const vw = this.canvas.offsetWidth || 1280;
      const vh = this.canvas.offsetHeight || 720;
      if (this.canvas.width !== Math.round(vw * dpr) || this.canvas.height !== Math.round(vh * dpr)) {
        this.canvas.width = Math.round(vw * dpr);
        this.canvas.height = Math.round(vh * dpr);
      }

      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = '#63B3ED';
      ctx.fillRect(0, 0, vw, vh);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      const clouds = [
        { x: vw * 0.12, y: vh * 0.18, r: 28, speed: 12 },
        { x: vw * 0.78, y: vh * 0.15, r: 34, speed: 9 },
        { x: vw * 0.25, y: vh * 0.34, r: 22, speed: 15 },
        { x: vw * 0.86, y: vh * 0.36, r: 24, speed: 11 },
      ];
      clouds.forEach((c) => {
        const cx = ((c.x + this.time * c.speed) % (vw + 160)) - 80;
        ctx.beginPath();
        ctx.arc(cx, c.y, c.r, 0, Math.PI * 2);
        ctx.arc(cx + c.r * 0.9, c.y + 4, c.r * 0.78, 0, Math.PI * 2);
        ctx.arc(cx - c.r * 0.85, c.y + 6, c.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#3EA456';
      ctx.beginPath();
      ctx.moveTo(0, vh * 0.74);
      ctx.quadraticCurveTo(vw * 0.25, vh * 0.6, vw * 0.55, vh * 0.72);
      ctx.quadraticCurveTo(vw * 0.82, vh * 0.82, vw, vh * 0.66);
      ctx.lineTo(vw, vh);
      ctx.lineTo(0, vh);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#2B9348';
      ctx.beginPath();
      ctx.moveTo(0, vh * 0.82);
      ctx.quadraticCurveTo(vw * 0.3, vh * 0.7, vw * 0.65, vh * 0.82);
      ctx.quadraticCurveTo(vw * 0.85, vh * 0.88, vw, vh * 0.76);
      ctx.lineTo(vw, vh);
      ctx.lineTo(0, vh);
      ctx.closePath();
      ctx.fill();

      const drawCheckered = (px, py, cols, rows) => {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#D90429' : '#FFFFFF';
            ctx.fillRect(px + c * TILE, py + r * TILE, TILE, TILE);
            ctx.strokeStyle = 'rgba(26, 34, 45, 0.15)';
            ctx.lineWidth = 1;
            ctx.strokeRect(px + c * TILE, py + r * TILE, TILE, TILE);
          }
        }
      };

      const groundCols = Math.ceil(vw / TILE) + 1;
      drawCheckered(0, vh - TILE * 2, groundCols, 2);
      drawCheckered(vw * 0.08, vh * 0.58, 4, 1);
      drawCheckered(vw * 0.74, vh * 0.52, 4, 1);

      const drawRing = (rx, ry, phase) => {
        const yOff = Math.sin(this.time * 3 + phase) * 5;
        ctx.save();
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(rx, ry + yOff, 14, 24, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      };
      drawRing(vw * 0.14, vh * 0.48, 0);
      drawRing(vw * 0.82, vh * 0.42, 1.5);
      drawRing(vw * 0.18, vh * 0.84, 3);

      const b = this.demoBall;
      const grad = ctx.createRadialGradient(b.x - 6, b.y - 6, 3, b.x, b.y, b.r);
      grad.addColorStop(0, '#FF8984');
      grad.addColorStop(0.45, '#D90429');
      grad.addColorStop(1, '#68000E');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  /**
   * 120Hz Fixed-Timestep 2D Platformer Engine for BOUNCE.
   */
  class BounceGameEngine {
    constructor(canvas, audio, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.audio = audio;
      this.cb = callbacks || {};

      this.canvas.width = VIEW_W;
      this.canvas.height = VIEW_H;

      this.keys = { left: false, right: false, jump: false };
      this.jumpBuffered = false;

      this.level = null;
      this.state = 'idle'; // 'idle' | 'playing' | 'paused' | 'clearing' | 'cleared' | 'gameover'
      this.clearTimer = 0;
      this.pendingClearPayload = null;
      this.running = false;
      this.rafId = null;
      this.lastTs = 0;
      this.accumulator = 0;
      this.simTime = 0;
      this.elapsed = 0;
      this.fps = 60;
      this.fpsFrames = 0;
      this.fpsTimer = 0;

      this.lives = 3;
      this.score = 0;
      this.ballForm = 'rubber';
      this.respawnPoint = { x: 90, y: 300, form: 'rubber' };
      this.invulnTimer = 0;
      this.portalUnlockedNotified = false;

      this.ball = { x: 90, y: 300, vx: 0, vy: 0, r: 18, rot: 0, onGround: false, inWater: false };
      this.camera = { x: 0, y: 0 };
      this.movingStates = [];
      this.ringStates = [];
      this.checkpointStates = [];
      this.particles = [];
      this.springTimers = [];
    }

    playSafe(fnName, ...args) {
      try {
        if (this.audio && typeof this.audio[fnName] === 'function') {
          this.audio[fnName](...args);
        }
      } catch {
        // Ignore audio errors locally so gameplay never stalls
      }
    }

    loadLevel(levelData, resetLives = true) {
      this.level = levelData;
      this.simTime = 0;
      this.elapsed = 0;
      this.accumulator = 0;
      this.clearTimer = 0;
      this.pendingClearPayload = null;
      this.invulnTimer = 0;
      this.portalUnlockedNotified = false;
      this.particles = [];

      if (resetLives) {
        this.lives = 3;
        this.score = 0;
      }

      this.ballForm = levelData.spawn.form || 'rubber';
      this.respawnPoint = {
        x: levelData.spawn.x,
        y: levelData.spawn.y,
        form: this.ballForm,
      };

      const cfg = FORM_CONFIG[this.ballForm];
      this.ball = {
        x: levelData.spawn.x,
        y: levelData.spawn.y,
        vx: 0,
        vy: 0,
        r: cfg.radius,
        rot: 0,
        onGround: false,
        inWater: false,
      };

      this.movingStates = (levelData.movingPlatforms || []).map((mp) => ({
        ...mp,
        curX: mp.x,
        curY: mp.y,
        prevX: mp.x,
        prevY: mp.y,
      }));

      this.ringStates = levelData.rings.map((r) => ({ x: r.x, y: r.y, collected: false }));
      this.checkpointStates = (levelData.checkpoints || []).map((cp) => ({ x: cp.x, y: cp.y, active: false }));
      this.springTimers = (levelData.springs || []).map(() => 0);

      this.centerCamera(true);
      this.state = 'playing';
      this.emitState();
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTs = performance.now();
      this.fpsTimer = this.lastTs;
      this.fpsFrames = 0;

      const loop = (ts) => {
        if (!this.running) return;
        const frameDt = Math.min(0.05, (ts - this.lastTs) / 1000);
        this.lastTs = ts;

        this.fpsFrames++;
        if (ts - this.fpsTimer >= 500) {
          this.fps = Math.round((this.fpsFrames * 1000) / (ts - this.fpsTimer));
          this.fpsFrames = 0;
          this.fpsTimer = ts;
          this.emitTelemetry();
        }

        if (this.state === 'playing') {
          this.accumulator += frameDt;
          while (this.accumulator >= FIXED_DT) {
            this.stepPhysics(FIXED_DT);
            this.accumulator -= FIXED_DT;
            if (this.state !== 'playing') break;
          }
        } else if (this.state === 'clearing') {
          this.stepClearing(frameDt);
        }

        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    setPaused(paused) {
      if (this.state !== 'playing' && this.state !== 'paused') return;
      this.state = paused ? 'paused' : 'playing';
      this.accumulator = 0;
      this.emitState();
    }

    togglePause() {
      if (this.state === 'playing') this.setPaused(true);
      else if (this.state === 'paused') this.setPaused(false);
    }

    setBallForm(form, playSound = true) {
      if (!FORM_CONFIG[form] || this.ballForm === form) return;
      const oldR = this.ball.r;
      const newR = FORM_CONFIG[form].radius;
      this.ballForm = form;
      this.ball.r = newR;
      if (newR > oldR) {
        this.ball.y -= (newR - oldR);
      }
      this.spawnBurst(this.ball.x, this.ball.y, form === 'beach' ? '#FFD166' : '#D90429', 10);
      if (playSound) this.playSafe('formChange', form === 'beach');
      this.emitState();
    }

    toggleBallForm() {
      this.setBallForm(this.ballForm === 'rubber' ? 'beach' : 'rubber', true);
    }

    triggerJump() {
      this.jumpBuffered = true;
    }

    stepClearing(dt) {
      this.simTime += dt;
      this.clearTimer -= dt;

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 420 * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      if (this.clearTimer <= 0 && this.pendingClearPayload) {
        const payload = this.pendingClearPayload;
        this.pendingClearPayload = null;
        this.state = 'cleared';
        this.emitState();
        if (typeof this.cb.onStageCleared === 'function') {
          this.cb.onStageCleared(payload);
        }
      }
    }

    stepPhysics(dt) {
      this.simTime += dt;
      this.elapsed += dt;
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

      for (let i = 0; i < this.springTimers.length; i++) {
        if (this.springTimers[i] > 0) this.springTimers[i] = Math.max(0, this.springTimers[i] - dt);
      }

      this.movingStates.forEach((mp) => {
        mp.prevX = mp.curX;
        mp.prevY = mp.curY;
        const s = 0.5 - 0.5 * Math.cos(this.simTime * mp.speed + (mp.phase || 0));
        mp.curX = mp.x + mp.dx * s;
        mp.curY = mp.y + mp.dy * s;
      });

      const cfg = FORM_CONFIG[this.ballForm];
      const b = this.ball;

      let wasInWater = b.inWater;
      b.inWater = false;
      let activeWater = null;
      for (const w of this.level.water || []) {
        if (b.x + b.r * 0.6 > w.x && b.x - b.r * 0.6 < w.x + w.w && b.y + b.r * 0.5 > w.y && b.y - b.r * 0.5 < w.y + w.h) {
          b.inWater = true;
          activeWater = w;
          break;
        }
      }
      if (b.inWater && !wasInWater) {
        this.playSafe('splash');
        this.spawnBurst(b.x, activeWater.y, '#FFFFFF', 8);
      }

      const accel = b.onGround ? cfg.accel : cfg.airAccel;
      if (this.keys.left) {
        b.vx = Math.max(b.vx - accel * dt, -cfg.maxVx);
      } else if (this.keys.right) {
        b.vx = Math.min(b.vx + accel * dt, cfg.maxVx);
      } else {
        const friction = b.onGround ? Math.pow(0.0012, dt) : Math.pow(0.18, dt);
        b.vx *= friction;
        if (Math.abs(b.vx) < 4) b.vx = 0;
      }

      if (b.inWater) {
        if (this.ballForm === 'beach') {
          const depth = b.y - activeWater.y;
          if (depth > 0) {
            b.vy += cfg.waterBuoyancy * Math.min(1.2, depth / 24) * dt;
          } else {
            b.vy += cfg.gravity * 0.45 * dt;
          }
          b.vy *= Math.pow(0.04, dt);
        } else {
          b.vy += cfg.waterGravity * dt;
          b.vy *= Math.pow(0.16, dt);
        }
        b.vx *= Math.pow(0.25, dt);
      } else {
        b.vy += cfg.gravity * dt;
      }

      const wantJump = this.keys.jump || this.jumpBuffered;
      if (wantJump) {
        if (b.onGround) {
          b.vy = cfg.jumpVel;
          b.onGround = false;
          this.jumpBuffered = false;
          this.playSafe('jump', this.ballForm === 'beach');
        } else if (b.inWater && this.ballForm === 'beach' && b.y < activeWater.y + 30) {
          b.vy = cfg.jumpVel;
          this.jumpBuffered = false;
          this.playSafe('jump', true);
        } else if (b.inWater && this.ballForm === 'rubber' && Math.abs(b.vy) < 90) {
          b.vy = -420;
          this.jumpBuffered = false;
          this.playSafe('jump', false);
        }
      }
      this.jumpBuffered = false;

      b.vy = Math.max(-960, Math.min(920, b.vy));

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += (b.vx * dt) / b.r;

      if (b.x - b.r < 0) {
        b.x = b.r;
        b.vx = Math.abs(b.vx) * 0.25;
      } else if (b.x + b.r > this.level.worldWidth) {
        b.x = this.level.worldWidth - b.r;
        b.vx = -Math.abs(b.vx) * 0.25;
      }
      if (b.y - b.r < 0) {
        b.y = b.r;
        b.vy = Math.max(0, b.vy);
      }

      b.onGround = false;
      const allRects = [...this.level.platforms, ...this.movingStates.map((mp) => ({
        x: mp.curX,
        y: mp.curY,
        w: mp.w,
        h: mp.h,
        dx: mp.curX - mp.prevX,
        dy: mp.curY - mp.prevY,
      }))];

      for (const p of allRects) {
        const closestX = Math.max(p.x, Math.min(b.x, p.x + p.w));
        const closestY = Math.max(p.y, Math.min(b.y, p.y + p.h));
        const distX = b.x - closestX;
        const distY = b.y - closestY;
        const distSq = distX * distX + distY * distY;

        if (distSq < b.r * b.r) {
          const dist = Math.sqrt(distSq) || 0.0001;
          const overlap = b.r - dist;
          const nx = distX / dist;
          const ny = distY / dist;

          b.x += nx * overlap;
          b.y += ny * overlap;

          if (ny < -0.55 && p.dx !== undefined) {
            b.x += p.dx;
            b.y += p.dy;
          }

          const velAlongNormal = b.vx * nx + b.vy * ny;
          if (velAlongNormal < 0) {
            if (ny < -0.55) {
              const impact = Math.abs(b.vy);
              if (impact > 155 && !b.inWater) {
                this.playSafe('bounce', impact, this.ballForm === 'beach');
                b.vy = -b.vy * cfg.restitution;
              } else {
                b.vy = 0;
              }
              b.onGround = true;
            } else if (ny > 0.55) {
              b.vy = Math.abs(b.vy) * 0.2;
            } else {
              b.vx = -b.vx * 0.25;
            }
          }
        }
      }

      (this.level.springs || []).forEach((sp, idx) => {
        if (
          b.x + b.r * 0.7 > sp.x &&
          b.x - b.r * 0.7 < sp.x + sp.w &&
          b.y + b.r >= sp.y - 4 &&
          b.y + b.r <= sp.y + sp.h + 12 &&
          b.vy >= -40
        ) {
          b.y = sp.y - b.r;
          b.vy = cfg.springVel * (sp.power || 1);
          b.onGround = false;
          this.springTimers[idx] = 0.22;
          this.playSafe('spring');
          this.spawnBurst(sp.x + sp.w / 2, sp.y, '#FFD166', 10);
        }
      });

      (this.level.formPads || []).forEach((fp) => {
        if (Math.abs(b.x - fp.x) < 28 && Math.abs((b.y + b.r) - fp.y) < 28) {
          if (this.ballForm !== fp.form) {
            this.setBallForm(fp.form, true);
          }
        }
      });

      this.checkpointStates.forEach((cp) => {
        if (!cp.active && Math.abs(b.x - cp.x) < 34 && Math.abs(b.y - (cp.y - 28)) < 48) {
          cp.active = true;
          this.respawnPoint = { x: cp.x, y: cp.y - b.r - 4, form: this.ballForm };
          this.playSafe('checkpoint');
          this.spawnBurst(cp.x, cp.y - 26, '#15803D', 12);
        }
      });

      let collectedCount = 0;
      this.ringStates.forEach((r) => {
        if (!r.collected && Math.hypot(b.x - r.x, b.y - r.y) < b.r + 18) {
          r.collected = true;
          this.score += 500;
          this.playSafe('ring');
          this.spawnBurst(r.x, r.y, '#FFD166', 14);
        }
        if (r.collected) collectedCount++;
      });

      const allRingsCollected =
        this.ringStates.length === 0 || collectedCount === this.ringStates.length;

      if (allRingsCollected && !this.portalUnlockedNotified) {
        this.portalUnlockedNotified = true;
        this.playSafe('portalUnlock');
        const pt = this.level.portal;
        this.spawnBurst(pt.x + pt.w / 2, pt.y + pt.h / 2, '#FFD166', 24);
      }

      if (this.invulnTimer <= 0) {
        let hitHazard = b.y - b.r > this.level.worldHeight + 24;

        if (!hitHazard) {
          for (const s of this.level.spikes || []) {
            const totalW = s.count * 27;
            const hitBoxX = s.x + 5;
            const hitBoxW = totalW - 10;
            const hitBoxY = s.dir === 'down' ? s.y : s.y + 8;
            const hitBoxH = 24;

            const cx = Math.max(hitBoxX, Math.min(b.x, hitBoxX + hitBoxW));
            const cy = Math.max(hitBoxY, Math.min(b.y, hitBoxY + hitBoxH));
            if (Math.hypot(b.x - cx, b.y - cy) < b.r * 0.82) {
              hitHazard = true;
              break;
            }
          }
        }

        if (!hitHazard) {
          for (const pat of this.level.patrols || []) {
            const s = 0.5 - 0.5 * Math.cos(this.simTime * pat.speed + (pat.phase || 0));
            const px = pat.x + pat.dx * s;
            const py = pat.y + pat.dy * s;
            if (Math.hypot(b.x - px, b.y - py) < b.r + pat.r - 4) {
              hitHazard = true;
              break;
            }
          }
        }

        if (hitHazard) {
          this.handleHazardHit();
          return;
        }
      }

      // Exit Portal Check
      const pt = this.level.portal;
      if (
        allRingsCollected &&
        b.x + b.r * 0.45 > pt.x + 10 &&
        b.x - b.r * 0.45 < pt.x + pt.w - 10 &&
        b.y + b.r > pt.y + 50 &&
        b.y - b.r < pt.y + pt.h + 4
      ) {
        this.handleStageCleared();
        return;
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 420 * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      this.centerCamera(false);
      this.emitState();
    }

    handleHazardHit() {
      this.playSafe('pop');
      this.spawnBurst(this.ball.x, this.ball.y, '#D90429', 22);
      this.lives -= 1;

      if (this.lives <= 0) {
        this.lives = 0;
        this.state = 'gameover';
        this.playSafe('gameOver');
        this.emitState();
        if (typeof this.cb.onGameOver === 'function') {
          this.cb.onGameOver({
            level: this.level,
            score: this.score,
            ringsCollected: this.ringStates.filter((r) => r.collected).length,
            ringsTotal: this.ringStates.length,
          });
        }
        return;
      }

      this.ballForm = this.respawnPoint.form || 'rubber';
      const cfg = FORM_CONFIG[this.ballForm];
      this.ball.x = this.respawnPoint.x;
      this.ball.y = this.respawnPoint.y;
      this.ball.vx = 0;
      this.ball.vy = 0;
      this.ball.r = cfg.radius;
      this.invulnTimer = 1.4;
      this.centerCamera(true);
      this.emitState();
    }

    handleStageCleared() {
      if (this.state === 'clearing' || this.state === 'cleared') return;
      this.state = 'clearing';
      this.clearTimer = 0.42;
      this.playSafe('stageClear');

      const pt = this.level.portal;
      this.spawnBurst(pt.x + pt.w / 2, pt.y + 95, '#FFD166', 28);
      this.spawnBurst(pt.x + pt.w / 2, pt.y + 95, '#15803D', 14);

      const ringsCollected = this.ringStates.filter((r) => r.collected).length;
      const ringsTotal = this.ringStates.length;
      const elapsedSec = Math.floor(this.elapsed);
      const parTime = Number(this.level.parTime) || 60;
      const timeBonus = Math.max(200, Math.round((parTime - elapsedSec) * 35 + 500));
      const totalScore = this.score + timeBonus + this.lives * 250;
      this.score = totalScore;
      this.emitState();

      this.pendingClearPayload = {
        level: this.level,
        ringsCollected,
        ringsTotal,
        timeBonus,
        totalScore,
        elapsedSec,
      };
    }

    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 70 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          r: 2.5 + Math.random() * 3,
          color,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7,
        });
      }
    }

    centerCamera(instant) {
      const targetX = Math.max(0, Math.min(this.level.worldWidth - VIEW_W, this.ball.x - VIEW_W * 0.42));
      const targetY = Math.max(0, Math.min(this.level.worldHeight - VIEW_H, this.ball.y - VIEW_H * 0.55));
      if (instant) {
        this.camera.x = targetX;
        this.camera.y = targetY;
      } else {
        this.camera.x += (targetX - this.camera.x) * 0.14;
        this.camera.y += (targetY - this.camera.y) * 0.14;
      }
    }

    emitState() {
      if (typeof this.cb.onStateUpdate !== 'function' || !this.level) return;
      const ringsCollected = this.ringStates.filter((r) => r.collected).length;
      const progressPct = Math.min(
        100,
        Math.max(5, Math.round((this.ball.x / Math.max(1, this.level.portal.x)) * 100))
      );

      this.cb.onStateUpdate({
        state: this.state,
        lives: this.lives,
        score: this.score,
        elapsed: Math.floor(this.elapsed),
        ringsCollected,
        ringsTotal: this.ringStates.length,
        portalUnlocked: ringsCollected === this.ringStates.length,
        ballForm: this.ballForm,
        ballFormLabel: FORM_CONFIG[this.ballForm].label,
        progressPct,
        fps: this.fps,
      });
    }

    emitTelemetry() {
      if (typeof this.cb.onTelemetryUpdate === 'function') {
        this.cb.onTelemetryUpdate({
          fps: this.fps,
          state: this.state,
          portalUnlocked: this.ringStates.every((r) => r.collected),
        });
      }
    }

    render() {
      if (!this.level) return;
      const ctx = this.ctx;
      const camX = this.camera.x;
      const camY = this.camera.y;

      ctx.fillStyle = '#63B3ED';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      const cloudDefs = [
        [140, 95, 28],
        [460, 72, 34],
        [780, 105, 26],
        [1140, 82, 30],
        [1520, 110, 28],
      ];
      cloudDefs.forEach(([cx, cy, r]) => {
        const px = ((cx - camX * 0.25) % (VIEW_W + 220) + (VIEW_W + 220)) % (VIEW_W + 220) - 110;
        const py = cy - camY * 0.1;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.arc(px + r * 0.9, py + 4, r * 0.75, 0, Math.PI * 2);
        ctx.arc(px - r * 0.85, py + 6, r * 0.68, 0, Math.PI * 2);
        ctx.fill();
      });

      const hillShift = -(camX * 0.35) % VIEW_W;
      ctx.fillStyle = '#3EA456';
      for (let i = -1; i <= 1; i++) {
        const ox = hillShift + i * VIEW_W;
        ctx.beginPath();
        ctx.moveTo(ox, 420);
        ctx.quadraticCurveTo(ox + 220, 325, ox + 480, 395);
        ctx.quadraticCurveTo(ox + 740, 445, ox + VIEW_W, 360);
        ctx.lineTo(ox + VIEW_W, VIEW_H);
        ctx.lineTo(ox, VIEW_H);
        ctx.closePath();
        ctx.fill();
      }

      const hillShiftFront = -(camX * 0.5) % VIEW_W;
      ctx.fillStyle = '#2B9348';
      for (let i = -1; i <= 1; i++) {
        const ox = hillShiftFront + i * VIEW_W;
        ctx.beginPath();
        ctx.moveTo(ox, 450);
        ctx.quadraticCurveTo(ox + 290, 375, ox + 580, 445);
        ctx.quadraticCurveTo(ox + 800, 480, ox + VIEW_W, 415);
        ctx.lineTo(ox + VIEW_W, VIEW_H);
        ctx.lineTo(ox, VIEW_H);
        ctx.closePath();
        ctx.fill();
      }

      ctx.save();
      ctx.translate(-Math.round(camX), -Math.round(camY));

      (this.level.water || []).forEach((w) => {
        ctx.fillStyle = 'rgba(0, 119, 182, 0.48)';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#E7F2FF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let wx = w.x; wx <= w.x + w.w; wx += 12) {
          const wy = w.y + Math.sin(this.simTime * 4 + wx * 0.06) * 2.5;
          if (wx === w.x) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      });

      const drawPlatformRect = (p, isMoving) => {
        const cols = Math.max(1, Math.round(p.w / TILE));
        const rows = Math.max(1, Math.round(p.h / TILE));
        const tileW = p.w / cols;
        const tileH = p.h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isPrimary = (r + c) % 2 === 0;
            ctx.fillStyle = isMoving
              ? isPrimary ? '#0077B6' : '#E7F2FF'
              : isPrimary ? '#D90429' : '#FFFFFF';
            ctx.fillRect(p.x + c * tileW, p.y + r * tileH, tileW, tileH);
            ctx.strokeStyle = 'rgba(26, 34, 45, 0.14)';
            ctx.lineWidth = 1;
            ctx.strokeRect(p.x + c * tileW, p.y + r * tileH, tileW, tileH);
          }
        }
      };

      this.level.platforms.forEach((p) => drawPlatformRect(p, false));
      this.movingStates.forEach((mp) =>
        drawPlatformRect({ x: mp.curX, y: mp.curY, w: mp.w, h: mp.h }, true)
      );

      (this.level.springs || []).forEach((sp, idx) => {
        const squash = this.springTimers[idx] > 0 ? 5 : 0;
        ctx.fillStyle = '#1A222D';
        ctx.fillRect(sp.x + 6, sp.y + 8, sp.w - 12, 6);
        ctx.fillStyle = '#FFD166';
        ctx.beginPath();
        ctx.roundRect(sp.x, sp.y + squash, sp.w, 8, 4);
        ctx.fill();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      (this.level.formPads || []).forEach((fp) => {
        const isBeach = fp.form === 'beach';
        ctx.save();
        ctx.fillStyle = isBeach ? '#0077B6' : '#D90429';
        ctx.beginPath();
        ctx.roundRect(fp.x - 16, fp.y - 10, 32, 10, [6, 6, 0, 0]);
        ctx.fill();
        const bob = Math.sin(this.simTime * 4) * 3;
        ctx.fillStyle = isBeach ? '#FFD166' : '#FF8984';
        ctx.beginPath();
        ctx.arc(fp.x, fp.y - 24 + bob, isBeach ? 10 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1A222D';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      });

      this.checkpointStates.forEach((cp) => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(cp.x - 2, cp.y - 44, 4, 44);
        ctx.fillStyle = cp.active ? '#15803D' : '#94A3B8';
        ctx.beginPath();
        ctx.moveTo(cp.x + 2, cp.y - 44);
        ctx.lineTo(cp.x + 26, cp.y - 34);
        ctx.lineTo(cp.x + 2, cp.y - 24);
        ctx.closePath();
        ctx.fill();
      });

      (this.level.spikes || []).forEach((s) => {
        for (let i = 0; i < s.count; i++) {
          const sx = s.x + i * 27;
          ctx.fillStyle = '#94A3B8';
          ctx.beginPath();
          if (s.dir === 'down') {
            ctx.moveTo(sx, s.y);
            ctx.lineTo(sx + 13.5, s.y + 32);
            ctx.lineTo(sx + 27, s.y);
          } else {
            ctx.moveTo(sx, s.y + 32);
            ctx.lineTo(sx + 13.5, s.y);
            ctx.lineTo(sx + 27, s.y + 32);
          }
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      (this.level.patrols || []).forEach((pat) => {
        const s = 0.5 - 0.5 * Math.cos(this.simTime * pat.speed + (pat.phase || 0));
        const px = pat.x + pat.dx * s;
        const py = pat.y + pat.dy * s;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(this.simTime * 3);
        ctx.fillStyle = '#1A222D';
        ctx.beginPath();
        ctx.arc(0, 0, pat.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 2.5;
        for (let a = 0; a < 4; a++) {
          const ang = (a * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * (pat.r - 4), Math.sin(ang) * (pat.r - 4));
          ctx.lineTo(Math.cos(ang) * (pat.r + 5), Math.sin(ang) * (pat.r + 5));
          ctx.stroke();
        }
        ctx.restore();
      });

      // Red-Roofed Exit Portal Tower + Attractive Unlocked Beacon
      const pt = this.level.portal;
      const collectedCount = this.ringStates.filter((r) => r.collected).length;
      const remainingCount = this.ringStates.length - collectedCount;
      const unlocked = remainingCount === 0;

      if (unlocked) {
        const pulse = 0.25 + 0.2 * Math.sin(this.simTime * 7);
        ctx.save();
        ctx.fillStyle = `rgba(255, 209, 102, ${pulse})`;
        ctx.beginPath();
        ctx.roundRect(pt.x - 10, pt.y + 56, pt.w + 20, pt.h - 52, 16);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(pt.x, pt.y + 36, pt.w, pt.h - 36);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pt.x, pt.y + 36, pt.w, pt.h - 36);

      ctx.fillStyle = '#D90429';
      ctx.beginPath();
      ctx.moveTo(pt.x - 8, pt.y + 36);
      ctx.lineTo(pt.x + pt.w / 2, pt.y);
      ctx.lineTo(pt.x + pt.w + 8, pt.y + 36);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = unlocked ? '#FFD166' : '#1A222D';
      ctx.beginPath();
      ctx.roundRect(pt.x + 16, pt.y + 66, 36, 70, [18, 18, 0, 0]);
      ctx.fill();

      if (unlocked) {
        const bob = Math.sin(this.simTime * 5) * 4;
        ctx.save();
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1A222D';
        ctx.fillRect(pt.x + pt.w / 2 - 22, pt.y - 24 + bob, 44, 16);
        ctx.fillStyle = '#FFD166';
        ctx.fillText('EXIT', pt.x + pt.w / 2, pt.y - 12 + bob);
        ctx.restore();
      } else if (Math.abs(this.ball.x - (pt.x + pt.w / 2)) < 220) {
        ctx.save();
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(26, 34, 45, 0.85)';
        ctx.fillRect(pt.x + pt.w / 2 - 36, pt.y - 22, 72, 15);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`${remainingCount} RING${remainingCount === 1 ? '' : 'S'} LEFT`, pt.x + pt.w / 2, pt.y - 11);
        ctx.restore();
      }

      this.ringStates.forEach((r, idx) => {
        if (r.collected) return;
        const bob = Math.sin(this.simTime * 3.5 + idx) * 3;
        ctx.save();
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y + bob, 11, 20, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      });

      const blinkHide = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0;
      if (!blinkHide) {
        const b = this.ball;
        ctx.save();
        ctx.translate(b.x, b.y);
        const grad = ctx.createRadialGradient(-b.r * 0.32, -b.r * 0.32, 3, 0, 0, b.r);
        if (this.ballForm === 'rubber') {
          grad.addColorStop(0, '#FF8984');
          grad.addColorStop(0.45, '#D90429');
          grad.addColorStop(1, '#68000E');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, b.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.48, '#FFD166');
          grad.addColorStop(1, '#D90429');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.rotate(b.rot);
          ctx.strokeStyle = 'rgba(0, 119, 182, 0.55)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, b.r * 0.72, -0.7, 0.7);
          ctx.stroke();
        }
        ctx.restore();
      }

      this.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.restore();
    }
  }

  global.TitleSceneRenderer = TitleSceneRenderer;
  global.BounceGameEngine = BounceGameEngine;
})(window);