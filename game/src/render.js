// render.js — every pixel of Turkey Run is drawn here, procedurally.
// One clear job: draw the world, the characters, the HUD and the screens.
import { CONFIG, stageFor } from "./config.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = "left", weight = "800") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

function outlineText(ctx, s, x, y, size, color, stroke, align = "center") {
  ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.lineWidth = Math.max(3, size / 9);
  ctx.strokeStyle = stroke;
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// --- backgrounds -----------------------------------------------------------
export function drawBackground(ctx, stage, scrollX, distance) {
  const W = CONFIG.canvasWidth;
  const H = CONFIG.canvasHeight;
  const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, CONFIG.groundY);

  // Sun and drifting autumn leaves.
  ctx.fillStyle = "rgba(255, 244, 200, 0.95)";
  ctx.beginPath();
  ctx.arc(1120, 96, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8912d";
  ctx.beginPath();
  ctx.arc(1120, 96, 34, 0, Math.PI * 2);
  ctx.fill();

  // Far hills — skipped in the kitchen, where dirt mounds would read wrong
  // against the tiled wall; the kitchen keeps a plain wall instead.
  if (stage.name !== "KITCHEN") {
    ctx.fillStyle = stage.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.groundY);
    for (let x = 0; x <= W; x += 40) {
      const y = CONFIG.groundY - 120 - Math.sin((x + scrollX * 0.3) / 260) * 46;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, CONFIG.groundY);
    ctx.closePath();
    ctx.fill();
  }

  if (stage.name === "FARMYARD") {
    // Red barn on the horizon.
    const bx = 900 - ((scrollX * 0.5) % 1400);
    ctx.fillStyle = "#a83226";
    ctx.fillRect(bx, 330, 150, 130);
    ctx.fillStyle = "#7c241a";
    ctx.beginPath();
    ctx.moveTo(bx - 12, 332);
    ctx.lineTo(bx + 75, 268);
    ctx.lineTo(bx + 162, 332);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fdeec2";
    ctx.fillRect(bx + 58, 380, 34, 80);
    ctx.strokeStyle = "#fdeec2";
    ctx.lineWidth = 4;
    ctx.strokeRect(bx + 58, 380, 34, 80);
  } else if (stage.name === "BARN") {
    // Barn beams across the top.
    ctx.fillStyle = "rgba(60, 30, 12, 0.85)";
    ctx.fillRect(0, 0, W, 46);
    for (let x = 60; x < W; x += 220) {
      ctx.fillRect(x - ((scrollX * 0.6) % 220), 46, 26, 120);
    }
    // Hanging lanterns.
    for (let x = 120; x < W; x += 320) {
      const lx = x - ((scrollX * 0.6) % 320);
      ctx.strokeStyle = "#3a1e0c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, 46);
      ctx.lineTo(lx, 92);
      ctx.stroke();
      ctx.fillStyle = "#f7b731";
      ctx.beginPath();
      ctx.arc(lx, 106, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Kitchen: checkered tile wall, hanging pots, window.
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = (ty % 2) * 40; tx < W; tx += 80) {
        ctx.fillRect(tx, 60 + ty * 60, 76, 56);
      }
    }
    ctx.fillStyle = "#8a5a24";
    ctx.fillRect(0, 330, W, 14);
    ctx.fillStyle = "#e8c88a";
    ctx.fillRect(60, 150, 180, 130);
    ctx.fillStyle = "#bfe3f0";
    ctx.fillRect(74, 164, 152, 102);
  }

  // Near hills / bushes — also skipped in the kitchen.
  if (stage.name !== "KITCHEN") {
    ctx.fillStyle = stage.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.groundY);
    for (let x = 0; x <= W; x += 40) {
      const y = CONFIG.groundY - 46 - Math.sin((x + scrollX * 0.7) / 190 + 2) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, CONFIG.groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Ground.
  if (stage.name === "KITCHEN") {
    // Kitchen floor: checkerboard tiles with a dark baseboard, no dirt.
    ctx.fillStyle = "#d9b380";
    ctx.fillRect(0, CONFIG.groundY, W, H - CONFIG.groundY);
    ctx.fillStyle = "#c09054";
    const ts = 40;
    for (let ty = 0; ty * ts < H - CONFIG.groundY; ty++) {
      for (let tx = (ty % 2) * ts; tx < W; tx += ts * 2) {
        ctx.fillRect(tx, CONFIG.groundY + ty * ts, ts, ts);
      }
    }
    ctx.fillStyle = "#8a5a24";
    ctx.fillRect(0, CONFIG.groundY, W, 10);
  } else {
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, CONFIG.groundY, W, 14);
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, CONFIG.groundY + 14, W, H - CONFIG.groundY - 14);
  }
  // Speed lines on the ground.
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  for (let i = 0; i < 10; i++) {
    const gx = ((i * 173 - scrollX * 2) % (W + 200) + W + 200) % (W + 200) - 100;
    ctx.fillRect(gx, CONFIG.groundY + 46 + (i % 3) * 34, 70, 5);
  }
}

// --- characters ------------------------------------------------------------
export function drawTurkey(ctx, x, y, opts = {}) {
  // y = feet position. opts: sliding, runPhase, scared
  const sliding = !!opts.sliding;
  const ph = opts.runPhase || 0;
  const legSwing = Math.sin(ph) * 10;
  ctx.save();
  ctx.translate(x, y);
  if (sliding) ctx.scale(1.25, 0.62);
  // Legs.
  ctx.strokeStyle = "#e8912d";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body — big brown oval.
  ctx.fillStyle = "#8a5a24";
  ctx.beginPath();
  ctx.ellipse(0, -58, 46, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = "#6e4519";
  ctx.beginPath();
  ctx.ellipse(-8, -56, 26, 20, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Tail feathers — fanned, red/orange/brown.
  const tailColors = ["#c0392b", "#e67e22", "#a34d1f", "#d9a441", "#8a5a24"];
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(-34, -72);
    ctx.rotate(-0.7 + i * 0.35);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(-26, 0, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Neck + head.
  ctx.fillStyle = "#a34d1f";
  ctx.fillRect(28, -108, 14, 52);
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.arc(38, -112, 17, 0, Math.PI * 2);
  ctx.fill();
  // Beak + wattle + eye.
  ctx.fillStyle = "#f7b731";
  ctx.beginPath();
  ctx.moveTo(52, -116);
  ctx.lineTo(70, -108);
  ctx.lineTo(52, -102);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e74c3c";
  ctx.beginPath();
  ctx.ellipse(44, -96, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(42, -118, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.arc(44, -118, 3, 0, Math.PI * 2);
  ctx.fill();
  if (opts.scared) {
    text(ctx, "!", 66, -138, 30, "#fff", "center");
  }
  ctx.restore();
}

export function drawFarmer(ctx, x, y, gap, runPhase) {
  // y = feet. The farmer lumbers in from the left, arm outstretched.
  const legSwing = Math.sin(runPhase) * 12;
  ctx.save();
  ctx.translate(x, y);
  // Legs — blue overalls.
  ctx.strokeStyle = "#2c4a7c";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(10, -52);
  ctx.lineTo(10 - legSwing, 0);
  ctx.stroke();
  // Body — red plaid shirt.
  ctx.fillStyle = "#b03a2e";
  rr(ctx, -16, -108, 46, 60, 10);
  ctx.fill();
  ctx.strokeStyle = "#7c241a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -88);
  ctx.lineTo(30, -88);
  ctx.moveTo(-16, -68);
  ctx.lineTo(30, -68);
  ctx.stroke();
  // Reaching arm toward the turkey.
  ctx.strokeStyle = "#e8b88a";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(26, -96);
  ctx.lineTo(58 + Math.sin(runPhase * 2) * 4, -104);
  ctx.stroke();
  ctx.fillStyle = "#e8b88a";
  ctx.beginPath();
  ctx.arc(60 + Math.sin(runPhase * 2) * 4, -104, 7, 0, Math.PI * 2);
  ctx.fill();
  // Head + straw hat + beard.
  ctx.fillStyle = "#e8b88a";
  ctx.beginPath();
  ctx.arc(8, -126, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7d774";
  ctx.beginPath();
  ctx.ellipse(8, -140, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -164, 32, 12);
  ctx.fillStyle = "#8a5a24";
  ctx.beginPath();
  ctx.arc(8, -112, 11, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.arc(14, -130, 3, 0, Math.PI * 2);
  ctx.fill();
  if (gap < 90) outlineText(ctx, "GOTCHA!", 10, -184, 24, "#fff", "#7c241a", "center");
  ctx.restore();
}

// --- obstacles & pickups ----------------------------------------------------
export function drawObstacle(ctx, o) {
  if (o.kind === "fence") {
    ctx.fillStyle = "#7a4a1f";
    ctx.fillRect(o.x, o.y - o.h, 8, o.h);
    ctx.fillRect(o.x + o.w - 8, o.y - o.h, 8, o.h);
    ctx.fillStyle = "#a9743f";
    ctx.fillRect(o.x - 6, o.y - o.h + 12, o.w + 12, 12);
    ctx.fillRect(o.x - 6, o.y - o.h + 46, o.w + 12, 12);
  } else if (o.kind === "hay") {
    ctx.fillStyle = "#d9a441";
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y - o.h / 2, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b97f2e";
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2, o.y - o.h / 2, 26 + Math.abs(i) * 6, 0.4 * i, 0.4 * i + 1.1);
      ctx.stroke();
    }
  } else if (o.kind === "oven") {
    ctx.fillStyle = "#3d3d3d";
    rr(ctx, o.x, o.y - o.h, o.w, o.h, 8);
    ctx.fill();
    ctx.fillStyle = "#ff7b2f";
    rr(ctx, o.x + 14, o.y - o.h + 26, o.w - 28, 62, 6);
    ctx.fill();
    ctx.fillStyle = "#ffd23f";
    rr(ctx, o.x + 22, o.y - o.h + 34, o.w - 44, 46, 4);
    ctx.fill();
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(o.x + 10, o.y - 22, o.w - 20, 10);
    ctx.fillStyle = "#ff9d5c";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(o.x + 22 + i * 26, o.y - o.h - 10 - (i % 2) * 8, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    outlineText(ctx, "HOT!", o.x + o.w / 2, o.y - o.h - 26, 20, "#fff", "#7c241a", "center");
  } else if (o.kind === "knife") {
    const sway = Math.sin(o.swing) * 46;
    const bx = o.x + sway;
    ctx.strokeStyle = "#5d3a1e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x, 0);
    ctx.lineTo(bx, o.ropeY + 40);
    ctx.stroke();
    ctx.save();
    ctx.translate(bx, o.ropeY + 40);
    ctx.rotate(Math.sin(o.swing) * 0.45);
    ctx.fillStyle = "#6e4519";
    ctx.fillRect(-8, 0, 16, 34);
    ctx.fillStyle = "#dfe6ea";
    ctx.beginPath();
    ctx.moveTo(-16, 34);
    ctx.lineTo(16, 34);
    ctx.lineTo(0, 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#b2bec3";
    ctx.beginPath();
    ctx.moveTo(-16, 34);
    ctx.lineTo(0, 150);
    ctx.lineTo(0, 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (o.kind === "pan") {
    // Hanging pan at head height — slide under it!
    ctx.strokeStyle = "#5d3a1e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2, 0);
    ctx.lineTo(o.x + o.w / 2, 356);
    ctx.stroke();
    ctx.fillStyle = "#2f3640";
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, 392, 58, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#57606f";
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, 382, 58, 26, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    outlineText(ctx, "SLIDE!", o.x + o.w / 2, 340, 20, "#fff", "#7c241a", "center");
  }
}

export function drawPickup(ctx, p, t) {
  const bobY = Math.sin(p.bob) * 5;
  ctx.save();
  ctx.translate(p.x, p.y + bobY);
  if (p.kind === "corn") {
    ctx.fillStyle = "#f7b731";
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 22, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#27ae60";
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.lineTo(0, 30);
    ctx.lineTo(10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e8912d";
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * 7 - 2, -14, 4, 26);
    }
  } else if (p.kind === "feather") {
    ctx.fillStyle = "#f7d774";
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 26, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(-6, 24);
    ctx.stroke();
  } else if (p.kind === "pumpkin") {
    ctx.fillStyle = "#e67e22";
    ctx.beginPath();
    ctx.ellipse(0, 6, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#27ae60";
    ctx.fillRect(-3, -18, 6, 12);
  }
  ctx.restore();
}

// --- HUD & screens ----------------------------------------------------------
export function drawHUD(ctx, g) {
  const W = CONFIG.canvasWidth;
  ctx.fillStyle = "rgba(30, 18, 6, 0.72)";
  rr(ctx, 16, 14, W - 32, 64, 12);
  ctx.fill();
  text(ctx, `SCORE ${g.score}`, 36, 44, 26, "#fff");
  text(ctx, `DISTANCE ${Math.floor(g.distance)} m / ${CONFIG.goalDistance} m`, 330, 44, 26, "#ffe9a8");
  // Progress bar.
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  rr(ctx, 700, 26, 220, 16, 8);
  ctx.fill();
  ctx.fillStyle = "#f7b731";
  rr(ctx, 700, 26, Math.max(8, 220 * Math.min(1, g.distance / CONFIG.goalDistance)), 16, 8);
  ctx.fill();
  // Lives as hearts.
  for (let i = 0; i < CONFIG.startLives; i++) {
    const hx = 960 + i * 40;
    const hy = 34;
    ctx.fillStyle = i < g.lives ? "#e74c3c" : "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.arc(hx, hy, 10, 0, Math.PI * 2);
    ctx.arc(hx + 16, hy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 7, hy + 4);
    ctx.lineTo(hx + 8, hy + 20);
    ctx.lineTo(hx + 23, hy + 4);
    ctx.closePath();
    ctx.fill();
  }
  const stage = stageFor(g.distance);
  text(ctx, stage.name, 1150, 44, 24, "#fff", "center");
  // Farmer closeness meter.
  const closeness = 1 - g.farmerGap / CONFIG.farmerGapMax;
  ctx.fillStyle = "rgba(30, 18, 6, 0.72)";
  rr(ctx, 16, 86, 250, 30, 10);
  ctx.fill();
  text(ctx, "FARMER", 28, 107, 16, "#fff");
  ctx.fillStyle = closeness > 0.7 ? "#e74c3c" : "#f7b731";
  rr(ctx, 110, 92, Math.max(6, 130 * closeness), 16, 8);
  ctx.fill();
  if (g.banner) {
    outlineText(ctx, g.banner, W / 2, 190, 54, "#fff", "#7c241a");
    text(ctx, "DANGER GROWS — RUN FASTER!", W / 2, 226, 22, "#fff", "center");
  }
  if (g.flash > 0) {
    ctx.fillStyle = `rgba(231, 76, 60, ${Math.min(0.45, g.flash)})`;
    ctx.fillRect(0, 0, W, CONFIG.canvasHeight);
    outlineText(ctx, "SPOTTED!", W / 2, 320, 64, "#fff", "#c0392b");
  }
}

export function drawTitle(ctx, g) {
  const W = CONFIG.canvasWidth;
  outlineText(ctx, "TURKEY RUN", W / 2, 150, 96, "#ffe9a8", "#7c241a");
  outlineText(ctx, "Escape Thanksgiving Dinner!", W / 2, 205, 34, "#fff", "#7c241a");
  text(ctx, "The farmer is coming. The oven is hot. The knife is sharp.", W / 2, 250, 22, "#6b3410", "center");
  text(ctx, "RUN, JUMP, SLIDE — AND DON'T BECOME DINNER.", W / 2, 282, 22, "#6b3410", "center");
  // Start button.
  ctx.fillStyle = "#c0392b";
  rr(ctx, W / 2 - 160, 480, 320, 72, 16);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  rr(ctx, W / 2 - 160, 480, 320, 12, 8);
  ctx.fill();
  outlineText(ctx, "▶  START RUN", W / 2, 530, 36, "#fff", "#7c241a");
  text(ctx, "SPACE / ↑ / W — Jump (twice for double jump)      ↓ / S — Slide", W / 2, 596, 20, "#fff", "center");
  text(ctx, "P — Pause      M — Mute      R — Restart", W / 2, 626, 20, "#fff", "center");
  text(ctx, "Collect corn +50, pumpkin +100, golden feather +150. Reach 1000 m to escape!", W / 2, 660, 20, "#ffe9a8", "center");
  if (g.best > 0) text(ctx, `BEST SCORE: ${g.best}`, W / 2, 694, 18, "#fff", "center");
}

export function drawEnd(ctx, g) {
  const W = CONFIG.canvasWidth;
  // Dark panel so the end text reads on any stage background.
  ctx.fillStyle = "rgba(30, 18, 6, 0.72)";
  rr(ctx, W / 2 - 400, 150, 800, 250, 16);
  ctx.fill();
  if (g.endKind === "escaped") {
    outlineText(ctx, "YOU ESCAPED!", W / 2, 210, 84, "#ffe9a8", "#1e6b34");
    text(ctx, "Free turkey! The woods are yours — no oven, no knife, no farmer.", W / 2, 262, 22, "#fff", "center");
  } else {
    outlineText(ctx, "CAUGHT!", W / 2, 210, 84, "#ffb3a7", "#7c241a");
    text(ctx, "The farmer got you… Thanksgiving dinner is served. Run again!", W / 2, 262, 22, "#fff", "center");
  }
  text(ctx, `SCORE ${g.score}      DISTANCE ${Math.floor(g.distance)} m`, W / 2, 330, 30, "#fff", "center");
  text(ctx, `BEST ${g.best}`, W / 2, 372, 22, "#ffe9a8", "center");
  ctx.fillStyle = "#c0392b";
  rr(ctx, W / 2 - 170, 430, 340, 72, 16);
  ctx.fill();
  outlineText(ctx, "↻  RUN AGAIN", W / 2, 480, 34, "#fff", "#7c241a");
  outlineText(ctx, "Press R or click the button to run again", W / 2, 556, 20, "#fff", "#7c241a", "center");
}

export function drawPaused(ctx) {
  const W = CONFIG.canvasWidth;
  ctx.fillStyle = "rgba(20, 10, 4, 0.6)";
  ctx.fillRect(0, 0, W, CONFIG.canvasHeight);
  outlineText(ctx, "PAUSED", W / 2, 340, 72, "#fff", "#7c241a");
  text(ctx, "Press P to keep running", W / 2, 390, 22, "#fff", "center");
}
