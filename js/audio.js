(function (global) {
  'use strict';

  /**
   * Procedural Web Audio API synthesizer for BOUNCE — Arcade Engine.
   * Requires zero external audio assets and respects global SFX mute state.
   */
  class BounceAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.lastBounceAt = 0;
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.12, gain = 0.18, delay = 0 }) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    uiClick() {
      this.playTone({ freq: 620, endFreq: 860, type: 'triangle', duration: 0.055, gain: 0.09 });
    }

    jump(isBeach) {
      if (isBeach) {
        this.playTone({ freq: 240, endFreq: 560, type: 'sine', duration: 0.16, gain: 0.16 });
      } else {
        this.playTone({ freq: 190, endFreq: 460, type: 'triangle', duration: 0.13, gain: 0.16 });
      }
    }

    bounce(impactSpeed, isBeach) {
      const now = performance.now();
      if (now - this.lastBounceAt < 65) return;
      this.lastBounceAt = now;

      const intensity = Math.min(1, Math.max(0.2, impactSpeed / 550));
      if (isBeach) {
        this.playTone({
          freq: 170 + intensity * 70,
          endFreq: 95,
          type: 'sine',
          duration: 0.1,
          gain: 0.13 * intensity,
        });
      } else {
        this.playTone({
          freq: 140 + intensity * 60,
          endFreq: 72,
          type: 'triangle',
          duration: 0.075,
          gain: 0.14 * intensity,
        });
      }
    }

    spring() {
      this.playTone({ freq: 260, endFreq: 780, type: 'sine', duration: 0.22, gain: 0.2 });
      this.playTone({ freq: 390, endFreq: 980, type: 'triangle', duration: 0.18, gain: 0.1, delay: 0.04 });
    }

    ring() {
      this.playTone({ freq: 880, endFreq: 920, type: 'sine', duration: 0.09, gain: 0.16 });
      this.playTone({ freq: 1318.5, endFreq: 1350, type: 'sine', duration: 0.18, gain: 0.18, delay: 0.06 });
    }

    checkpoint() {
      this.playTone({ freq: 523.25, type: 'triangle', duration: 0.09, gain: 0.14, delay: 0 });
      this.playTone({ freq: 659.25, type: 'triangle', duration: 0.09, gain: 0.14, delay: 0.07 });
      this.playTone({ freq: 783.99, type: 'triangle', duration: 0.15, gain: 0.16, delay: 0.14 });
    }

    formChange(toBeach) {
      if (toBeach) {
        this.playTone({ freq: 220, endFreq: 660, type: 'sine', duration: 0.18, gain: 0.14 });
      } else {
        this.playTone({ freq: 540, endFreq: 180, type: 'sine', duration: 0.16, gain: 0.14 });
      }
    }

    portalUnlock() {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        this.playTone({ freq, type: 'sine', duration: 0.22, gain: 0.13, delay: i * 0.065 });
      });
    }

    pop() {
      this.playTone({ freq: 280, endFreq: 65, type: 'sawtooth', duration: 0.18, gain: 0.18 });
      this.playTone({ freq: 180, endFreq: 55, type: 'square', duration: 0.15, gain: 0.1, delay: 0.03 });
    }

    splash() {
      this.playTone({ freq: 340, endFreq: 140, type: 'sine', duration: 0.14, gain: 0.11 });
    }

    stageClear() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, i) => {
        this.playTone({
          freq,
          type: 'triangle',
          duration: i === notes.length - 1 ? 0.36 : 0.12,
          gain: 0.18,
          delay: i * 0.085,
        });
      });
    }

    gameOver() {
      const notes = [392.0, 349.23, 311.13, 261.63];
      notes.forEach((freq, i) => {
        this.playTone({
          freq,
          type: 'sawtooth',
          duration: i === notes.length - 1 ? 0.38 : 0.16,
          gain: 0.13,
          delay: i * 0.14,
        });
      });
    }
  }

  global.BounceAudio = BounceAudio;
})(window);
