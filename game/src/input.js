// input.js — keyboard, mouse and touch input for Turkey Run.
// One clear job: turn raw events into game actions. No game logic here.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.jumpQueued = false;
    this.slideHeld = false;
    this.onStart = null;
    this.onRestart = null;
    this.onPause = null;
    this.onMute = null;
    this.onJump = null;
    this.onAnyKey = null;
    this.clickZones = [];
    this._bind();
  }

  _bind() {
    window.addEventListener("keydown", (e) => {
      const k = e.key;
      if (["Space", "ArrowUp", "ArrowDown"].includes(k)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(k);
      if (this.onAnyKey) this.onAnyKey();
      if (k === " " || k === "ArrowUp" || k === "w" || k === "W") {
        this.jumpQueued = true;
        if (this.onJump) this.onJump();
      }
      if (k === "ArrowDown" || k === "s" || k === "S") this.slideHeld = true;
      if (k === "Enter") {
        if (this.onStart) this.onStart();
      }
      if (k === "r" || k === "R") {
        if (this.onRestart) this.onRestart();
      }
      if (k === "p" || k === "P") {
        if (this.onPause) this.onPause();
      }
      if (k === "m" || k === "M") {
        if (this.onMute) this.onMute();
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key);
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") this.slideHeld = false;
    });
    this.canvas.addEventListener("pointerdown", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
      if (this.onAnyKey) this.onAnyKey();
      for (const z of this.clickZones) {
        if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
          z.action();
          return;
        }
      }
      // A tap anywhere else during play jumps.
      this.jumpQueued = true;
      if (this.onJump) this.onJump();
    });
  }

  // Main registers the clickable rectangles for the current screen.
  setClickZones(zones) {
    this.clickZones = zones;
  }

  consumeJump() {
    const q = this.jumpQueued;
    this.jumpQueued = false;
    return q;
  }

  isSliding() {
    return this.slideHeld;
  }
}
