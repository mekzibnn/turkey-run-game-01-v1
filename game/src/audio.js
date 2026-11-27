// audio.js — all sound is synthesized with WebAudio. No audio files.
// One clear job: beeps, chimes, stings and a light music loop.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    // A cheerful little original tune (C major pentatonic-ish walk).
    this.melody = [523, 587, 659, 784, 659, 587, 523, 440, 523, 659, 784, 880, 784, 659, 587, 523];
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  jump() {
    this.tone(320, 0.16, "square", 0.07, 0, 640);
  }

  doubleJump() {
    this.tone(420, 0.14, "square", 0.06, 0, 840);
  }

  pickup(kind) {
    if (kind === "feather") {
      this.tone(880, 0.12, "sine", 0.12);
      this.tone(1318, 0.18, "sine", 0.1, 0.07);
    } else if (kind === "pumpkin") {
      this.tone(659, 0.12, "triangle", 0.11);
      this.tone(988, 0.16, "triangle", 0.09, 0.06);
    } else {
      this.tone(784, 0.1, "sine", 0.11);
      this.tone(1046, 0.14, "sine", 0.09, 0.05);
    }
  }

  hit() {
    this.tone(160, 0.28, "sawtooth", 0.16, 0, 60);
    this.tone(90, 0.22, "square", 0.1, 0.02, 45);
  }

  stageUp() {
    this.tone(523, 0.12, "triangle", 0.11);
    this.tone(659, 0.12, "triangle", 0.11, 0.1);
    this.tone(784, 0.22, "triangle", 0.12, 0.2);
  }

  caught() {
    const notes = [392, 370, 349, 311];
    notes.forEach((n, i) => this.tone(n, 0.3, "sawtooth", 0.11, i * 0.16));
  }

  escaped() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => this.tone(n, 0.22, "triangle", 0.12, i * 0.13));
  }

  startMusic() {
    if (this.musicTimer) return;
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const note = this.melody[this.musicStep % this.melody.length];
      this.tone(note, 0.22, "triangle", 0.045);
      if (this.musicStep % 4 === 0) this.tone(note / 2, 0.3, "sine", 0.05);
      this.musicStep++;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sounds = new SoundEngine();
