// main.js — Turkey Run: game loop, states, turkey physics, scoring.
// One clear job: run the game. Drawing lives in render.js, the world in
// world.js, sound in audio.js, input in input.js, numbers in config.js.
import { CONFIG, stageFor } from "./config.js";
import { World } from "./world.js";
import { Input } from "./input.js";
import { sounds } from "./audio.js";
import { stageShot } from "./shots.js";
import * as R from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(window.location.search);
const shotMode = params.get("shot");
const seed = parseInt(params.get("seed") || "1", 10) || 1;

// The whole game state in one object, so render functions can read it.
const g = {
  state: "title", // title | play | paused | caught | escaped
  score: 0,
  distance: 0,
  lives: CONFIG.startLives,
  best: 0,
  farmerGap: CONFIG.farmerGapStart,
  flash: 0,
  shake: 0,
  banner: null,
  endKind: "caught",
  muted: false,
  runPhase: 0,
  turkey: { y: CONFIG.groundY, vy: 0, jumps: 0, sliding: 0, onGround: true },
};

try {
  g.best = parseInt(window.localStorage.getItem("turkey-run-best") || "0", 10) || 0;
} catch (e) {
  g.best = 0;
}

const world = new World(seed);
const input = new Input(canvas);

function saveBest() {
  if (g.score > g.best) {
    g.best = g.score;
    try {
      window.localStorage.setItem("turkey-run-best", String(g.best));
    } catch (e) {
      // Hosted pages may block storage; the in-memory best still shows.
    }
  }
}

function startRun() {
  world.reset();
  g.state = "play";
  g.score = 0;
  g.distance = 0;
  g.lives = CONFIG.startLives;
  g.farmerGap = CONFIG.farmerGapStart;
  g.flash = 0;
  g.shake = 0;
  g.banner = null;
  g.turkey = { y: CONFIG.groundY, vy: 0, jumps: 0, sliding: 0, onGround: true };
  sounds.ensure();
  sounds.startMusic();
  input.setClickZones([]);
}

function endRun(kind) {
  g.endKind = kind;
  g.state = kind === "escaped" ? "escaped" : "caught";
  saveBest();
  sounds.stopMusic();
  if (kind === "escaped") sounds.escaped();
  else sounds.caught();
  input.setClickZones([
    { x: 470, y: 430, w: 340, h: 72, action: () => startRun() },
  ]);
}

function doJump() {
  if (g.state !== "play") return;
  const t = g.turkey;
  if (t.onGround) {
    t.vy = CONFIG.jumpVelocity;
    t.onGround = false;
    t.jumps = 1;
    sounds.jump();
  } else if (t.jumps < 2) {
    t.vy = CONFIG.doubleJumpVelocity;
    t.jumps = 2;
    sounds.doubleJump();
  }
}

input.onJump = doJump;
input.onStart = () => {
  if (g.state === "title" || g.state === "caught" || g.state === "escaped") startRun();
};
input.onRestart = () => {
  if (g.state !== "title") startRun();
};
input.onPause = () => {
  if (g.state === "play") {
    g.state = "paused";
    sounds.stopMusic();
  } else if (g.state === "paused") {
    g.state = "play";
    sounds.startMusic();
  }
};
input.onMute = () => {
  g.muted = sounds.toggleMute();
};
input.onAnyKey = () => sounds.ensure();

function turkeyRect() {
  const t = g.turkey;
  const h = t.sliding > 0 ? 46 : 92;
  const w = t.sliding > 0 ? 118 : 78;
  return { x: CONFIG.turkeyX - 30, y: t.y - h, w, h };
}

function update(dt) {
  if (g.state !== "play") return;
  const speed = world.speedFor(g.distance);
  g.distance += (speed * dt) / 28;
  g.score += Math.floor(speed * dt * 0.045);
  g.runPhase += dt * (6 + speed / 90);
  g.farmerGap = Math.min(CONFIG.farmerGapMax, g.farmerGap + CONFIG.farmerGapRecover * dt);

  // Turkey physics.
  const t = g.turkey;
  if (input.consumeJump()) doJump();
  if (input.isSliding() && t.onGround && t.sliding <= 0) t.sliding = CONFIG.slideTime;
  if (t.sliding > 0) t.sliding -= dt;
  t.vy += CONFIG.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= CONFIG.groundY) {
    t.y = CONFIG.groundY;
    t.vy = 0;
    t.onGround = true;
    t.jumps = 0;
  } else {
    t.onGround = false;
  }

  const stageEvent = world.update(dt, g.distance, speed);
  if (stageEvent === "stage") {
    g.banner = world.banner;
    sounds.stageUp();
  } else if (world.bannerTime > 0) {
    g.banner = world.banner;
  } else {
    g.banner = null;
  }

  // Collisions.
  const { hit, picked } = world.collide(turkeyRect());
  for (const p of picked) {
    g.score += world.scoreForPickup(p);
    g.farmerGap = Math.min(CONFIG.farmerGapMax, g.farmerGap + CONFIG.farmerGapPickup);
    sounds.pickup(p.kind);
  }
  if (hit) {
    g.lives -= 1;
    g.flash = 1;
    g.shake = 14;
    g.farmerGap = Math.max(0, g.farmerGap - CONFIG.farmerGapHit);
    sounds.hit();
    if (g.lives <= 0) {
      endRun("caught");
      return;
    }
  }
  if (g.flash > 0) g.flash -= dt * 1.6;
  if (g.shake > 0) g.shake -= dt * 30;
  if (g.distance >= CONFIG.goalDistance) {
    g.distance = CONFIG.goalDistance;
    endRun("escaped");
  }
}

function render() {
  const stage = stageFor(g.distance);
  ctx.save();
  if (g.shake > 0) {
    ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  }
  R.drawBackground(ctx, stage, world.scrollX, g.distance);

  if (g.state === "title") {
    // Title scene: turkey front and centre, farmer behind, oven + knife.
    // (world.scrollX is set by shots.js so the horizon barn stays off-frame.)
    R.drawTurkey(ctx, 330, CONFIG.groundY, { runPhase: 0.6 });
    R.drawFarmer(ctx, 150, CONFIG.groundY, 60, 0.6);
    R.drawObstacle(ctx, { kind: "oven", x: 1010, y: CONFIG.groundY, w: 96, h: 148 });
    R.drawObstacle(ctx, { kind: "knife", x: 1150, y: 0, w: 54, h: 150, swing: 0.4, ropeY: 150 });
    R.drawTitle(ctx, g);
    input.setClickZones([{ x: 480, y: 480, w: 320, h: 72, action: () => startRun() }]);
  } else {
    // Play / paused / end: the running world.
    const farmerX = CONFIG.turkeyX - 150 - g.farmerGap;
    R.drawFarmer(ctx, farmerX, CONFIG.groundY, g.farmerGap, g.runPhase);
    for (const o of world.obstacles) R.drawObstacle(ctx, o);
    for (const p of world.pickups) R.drawPickup(ctx, p, g.runPhase);
    R.drawTurkey(ctx, CONFIG.turkeyX, g.turkey.y, {
      sliding: g.turkey.sliding > 0,
      runPhase: g.runPhase,
      scared: g.flash > 0.4,
    });
    R.drawHUD(ctx, g);
    if (g.state === "paused") R.drawPaused(ctx);
    if (g.state === "caught" || g.state === "escaped") R.drawEnd(ctx, g);
  }
  ctx.restore();
}

// --- boot -------------------------------------------------------------------
// Wait for the vendored Luckiest Guy font before the first draw, so the
// title, HUD and buttons render in the game font — including the staged
// screenshots, which render once and never re-draw.
// Staged screenshots are built by shots.js; a staged frame renders once
// and no game loop runs, so the screenshot is deterministic.
async function boot() {
  try {
    await Promise.all([
      document.fonts.load('96px "Luckiest Guy"'),
      document.fonts.load('32px "Luckiest Guy"'),
      document.fonts.load('20px "Luckiest Guy"'),
    ]);
    await document.fonts.ready;
  } catch (e) {
    // Fall back to system sans; the game still plays.
  }
  if (stageShot(shotMode, g, world)) {
    render();
  } else {
    input.setClickZones([{ x: 480, y: 480, w: 320, h: 72, action: () => startRun() }]);
    let last = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      render();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }
}
boot();
