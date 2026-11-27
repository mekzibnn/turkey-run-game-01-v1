// world.js — the running world: obstacles, pickups, stages, collisions.
// One clear job: spawn things, move them, and say what the turkey hit.
// The turkey itself (physics, lives) lives in main.js.
import { CONFIG, stageFor, stageIndexFor, PICKUP_SCORES } from "./config.js";

// Deterministic tiny RNG so staged screenshots (seed=1) look the same.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  constructor(seed) {
    this.rng = mulberry32(seed || 1);
    this.obstacles = [];
    this.pickups = [];
    this.scrollX = 0;
    this.spawnIn = 420;
    this.banner = null;
    this.bannerTime = 0;
    this.lastStageIndex = 0;
  }

  reset() {
    this.obstacles = [];
    this.pickups = [];
    this.scrollX = 0;
    this.spawnIn = 420;
    this.banner = null;
    this.bannerTime = 0;
    this.lastStageIndex = 0;
  }

  // What speed the world scrolls at for this distance.
  speedFor(distance) {
    const stage = stageFor(distance);
    return Math.min(
      CONFIG.maxSpeed,
      CONFIG.baseSpeed + distance * CONFIG.speedPerMetre + stage.speedBonus
    );
  }

  update(dt, distance, speed) {
    this.scrollX += speed * dt;
    this.spawnIn -= speed * dt;
    if (this.spawnIn <= 0) this._spawn(distance);
    for (const o of this.obstacles) {
      o.x -= speed * dt;
      if (o.kind === "knife") o.swing += dt * 3.2;
    }
    for (const p of this.pickups) {
      p.x -= speed * dt;
      p.bob += dt * 4;
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -220);
    this.pickups = this.pickups.filter((p) => p.x > -120);
    const idx = stageIndexFor(distance);
    if (idx !== this.lastStageIndex) {
      this.lastStageIndex = idx;
      this.banner = stageFor(distance).name;
      this.bannerTime = 2.2;
      return "stage";
    }
    if (this.bannerTime > 0) this.bannerTime -= dt;
    return null;
  }

  _spawn(distance) {
    const stage = stageFor(distance);
    const gap =
      (CONFIG.spawnGapMin + this.rng() * (CONFIG.spawnGapMax - CONFIG.spawnGapMin)) *
      stage.spawnScale;
    this.spawnIn = gap;
    const x = CONFIG.canvasWidth + 60;
    const roll = this.rng();
    const kitchen = stageIndexFor(distance) >= 2;
    if (roll < 0.34) {
      // Fence or hay bale — jump over it.
      const hay = this.rng() < 0.5;
      this.obstacles.push({
        kind: hay ? "hay" : "fence",
        x,
        w: hay ? 84 : 56,
        h: hay ? 74 : 96,
        y: CONFIG.groundY,
        swing: 0,
      });
    } else if (roll < 0.62) {
      // Oven — tall and hot, jump it cleanly.
      this.obstacles.push({
        kind: "oven",
        x,
        w: 96,
        h: 148,
        y: CONFIG.groundY,
        swing: 0,
      });
    } else if (roll < 0.86) {
      // Carving knife — swings from a rope above; time your run.
      this.obstacles.push({
        kind: "knife",
        x,
        w: 54,
        h: 150,
        y: 0,
        swing: this.rng() * Math.PI * 2,
        ropeY: 150,
      });
    } else {
      // A low pumpkin patch — slide under the hanging pan instead.
      this.obstacles.push({
        kind: "pan",
        x,
        w: 110,
        h: 64,
        y: 210,
        swing: 0,
      });
    }
    // Sometimes trail corn behind the obstacle, or float a feather high.
    const pr = this.rng();
    if (pr < 0.45) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        this.pickups.push({
          kind: "corn",
          x: x + 130 + i * 52,
          y: CONFIG.groundY - 150 - (i === 1 ? 42 : 0),
          bob: this.rng() * 6,
        });
      }
    } else if (pr < 0.6) {
      this.pickups.push({
        kind: "feather",
        x: x + 170,
        y: CONFIG.groundY - 260,
        bob: this.rng() * 6,
      });
    } else if (pr < 0.75) {
      this.pickups.push({
        kind: "pumpkin",
        x: x + 180,
        y: CONFIG.groundY - 34,
        bob: 0,
      });
    }
    if (kitchen && this.rng() < 0.3) {
      this.pickups.push({
        kind: "corn",
        x: x + 260,
        y: CONFIG.groundY - 150,
        bob: this.rng() * 6,
      });
    }
  }

  // AABB overlap, shrunk a little so near-misses feel fair.
  static overlaps(a, b, shrink = 10) {
    return (
      a.x + shrink < b.x + b.w - shrink &&
      a.x + a.w - shrink > b.x + shrink &&
      a.y + shrink < b.y + b.h - shrink &&
      a.y + a.h - shrink > b.y + shrink
    );
  }

  // Hit box for each obstacle kind, in world coordinates.
  hitBox(o) {
    if (o.kind === "knife") {
      const sway = Math.sin(o.swing) * 46;
      const bx = o.x + sway;
      return { x: bx - 8, y: o.ropeY + 40, w: 34, h: 120 };
    }
    if (o.kind === "pan") {
      return { x: o.x, y: o.y + 150, w: o.w, h: 150 };
    }
    return { x: o.x, y: o.y - o.h, w: o.w, h: o.h };
  }

  // Check the turkey rect against obstacles and pickups.
  // Returns { hit: obstacle|null, picked: pickup[] }.
  collide(turkeyRect) {
    let hit = null;
    for (const o of this.obstacles) {
      if (!o.counted && World.overlaps(turkeyRect, this.hitBox(o), 12)) {
        o.counted = true;
        hit = o;
        break;
      }
    }
    const picked = [];
    for (const p of this.pickups) {
      const box = { x: p.x - 22, y: p.y - 22, w: 44, h: 44 };
      if (World.overlaps(turkeyRect, box, 4)) {
        p.taken = true;
        picked.push(p);
      }
    }
    this.pickups = this.pickups.filter((p) => !p.taken);
    return { hit, picked };
  }

  scoreForPickup(p) {
    return PICKUP_SCORES[p.kind] || 0;
  }
}
