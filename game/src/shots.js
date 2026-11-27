// shots.js — deterministic staged scenes for the entry screenshots.
// One clear job: build the exact frame each ?shot= value shows, so the
// screenshots are real renders of the game's own code, with a fixed seed.
// main.js calls stageShot() at boot; when it returns true, no game loop
// runs and the staged frame is rendered once.
import { CONFIG } from "./config.js";

export function stageShot(shotMode, g, world) {
  if (shotMode === "start") {
    // Title screen: best score shown, turkey centre stage.
    g.state = "title";
    g.best = 1840;
    g.distance = 0;
    world.scrollX = 2600; // pushes the horizon barn off-frame
    return true;
  }
  if (shotMode === "play") {
    // Mid-run in the KITCHEN stage: turkey mid-jump over a hot oven, a
    // carving knife swinging overhead, the farmer right behind, corn and a
    // golden feather in reach, HUD full of score, distance and lives.
    g.state = "play";
    g.distance = 742;
    g.score = 1840;
    g.lives = 2;
    g.farmerGap = 42;
    g.runPhase = 1.2;
    g.turkey = { y: CONFIG.groundY - 180, vy: 0, jumps: 1, sliding: 0, onGround: false };
    world.reset();
    world.scrollX = 900;
    world.obstacles = [
      // Oven just left of the turkey (turkeyX 260, oven w 96 -> x 182):
      // the turkey is visibly clearing its right half, and the oven's
      // HOT! label stays clear of the turkey's sneakers.
      { kind: "oven", x: 182, y: CONFIG.groundY, w: 96, h: 148, swing: 0 },
      { kind: "knife", x: 760, y: 0, w: 54, h: 150, swing: 0.5, ropeY: 150 },
      { kind: "fence", x: 1060, y: CONFIG.groundY, w: 56, h: 96, swing: 0 },
    ];
    world.pickups = [
      { kind: "corn", x: 620, y: CONFIG.groundY - 190, bob: 0.4 },
      { kind: "corn", x: 672, y: CONFIG.groundY - 230, bob: 1.1 },
      { kind: "feather", x: 980, y: CONFIG.groundY - 280, bob: 0.8 },
    ];
    return true;
  }
  if (shotMode === "end") {
    // Escaped! The turkey made 1000 m; the farmer is far behind, off-screen.
    g.state = "escaped";
    g.endKind = "escaped";
    g.distance = CONFIG.goalDistance;
    g.score = 3250;
    g.lives = 2;
    g.best = 3250;
    g.farmerGap = CONFIG.farmerGapMax;
    world.reset();
    world.scrollX = 400;
    return true;
  }
  return false;
}
