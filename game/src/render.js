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

// Game font: Luckiest Guy for display sizes, system sans for tiny text.
function displayFont(size, weight) {
  return size >= 24
    ? `${weight} ${size}px "Luckiest Guy", "Trebuchet MS", Verdana, sans-serif`
    : `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
}

function text(ctx, s, x, y, size, color, align = "left", weight = "800") {
  ctx.fillStyle = color;
  ctx.font = displayFont(size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

function outlineText(ctx, s, x, y, size, color, stroke, align = "center") {
  ctx.font = displayFont(size, "900");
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
  // Redrawn from the running-turkey references: fanned banded tail,
  // big expressive eye, open smiling beak with tongue, red snood +
  // wattle, plump body with tan belly, orange legs in red sneakers.
  const sliding = !!opts.sliding;
  const ph = opts.runPhase || 0;
  const legSwing = Math.sin(ph) * 10;
  ctx.save();
  ctx.translate(x, y);
  if (sliding) ctx.scale(1.25, 0.62);
  // Legs with red sneakers (white soles, lace dots).
  const feet = [
    { fx: -6 + legSwing, fy: 0 },
    { fx: 8 - legSwing, fy: 0 },
  ];
  ctx.strokeStyle = "#e8912d";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (const f of feet) {
    ctx.beginPath();
    ctx.moveTo(f.fx - 2, -34);
    ctx.lineTo(f.fx, -8);
    ctx.stroke();
  }
  for (const f of feet) {
    ctx.fillStyle = "#c0392b";
    rr(ctx, f.fx - 8, -10, 22, 10, 5);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(f.fx - 8, -3, 22, 3);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(f.fx + 2, -7, 1.6, 0, Math.PI * 2);
    ctx.arc(f.fx + 8, -7, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tail feathers — fanned, 7 feathers, each banded brown / red / tan.
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(-32, -70);
    ctx.rotate(-1.05 + i * 0.26);
    ctx.fillStyle = "#8a5a24";
    ctx.beginPath();
    ctx.ellipse(-28, 0, 32, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c0392b";
    ctx.beginPath();
    ctx.ellipse(-40, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8c88a";
    ctx.beginPath();
    ctx.ellipse(-52, 0, 9, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body — plump brown oval with dark outline and tan belly.
  ctx.fillStyle = "#8a5a24";
  ctx.beginPath();
  ctx.ellipse(0, -58, 46, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5d3410";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.ellipse(6, -44, 30, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly scallops.
  ctx.strokeStyle = "#b97f2e";
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(6 + i * 14, -44, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Wing — layered, pumping with the run phase.
  ctx.save();
  ctx.translate(-6, -62);
  ctx.rotate(Math.sin(ph) * 0.14 - 0.3);
  ctx.fillStyle = "#6e4519";
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5d3410";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#d9a441";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(-14 + i * 10, 8, 7, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Neck with feather scallops.
  ctx.fillStyle = "#a34d1f";
  ctx.fillRect(28, -108, 14, 52);
  ctx.strokeStyle = "#7c3410";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(35, -88, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Head.
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.arc(38, -112, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7c241a";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Snood — red droop from the beak down the neck.
  ctx.fillStyle = "#e74c3c";
  ctx.beginPath();
  ctx.moveTo(50, -122);
  ctx.quadraticCurveTo(58, -104, 48, -92);
  ctx.quadraticCurveTo(44, -104, 46, -120);
  ctx.closePath();
  ctx.fill();
  // Open smiling beak: yellow upper, orange lower, pink tongue.
  ctx.fillStyle = "#7c241a";
  ctx.beginPath();
  ctx.ellipse(58, -108, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7b731";
  ctx.beginPath();
  ctx.moveTo(50, -120);
  ctx.lineTo(72, -110);
  ctx.lineTo(50, -104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8912d";
  ctx.beginPath();
  ctx.moveTo(52, -104);
  ctx.lineTo(68, -104);
  ctx.lineTo(54, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ff8fa3";
  ctx.beginPath();
  ctx.ellipse(59, -104, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wattle under the beak.
  ctx.fillStyle = "#e74c3c";
  ctx.beginPath();
  ctx.ellipse(46, -94, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Big expressive eye with highlight.
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(42, -118, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.arc(44, -118, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(45.5, -119.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  if (opts.scared) {
    text(ctx, "!", 66, -138, 30, "#fff", "center");
  }
  ctx.restore();
}

export function drawFarmer(ctx, x, y, gap, runPhase) {
  // y = feet. The farmer lumbers in from the left, arm outstretched.
  // Redrawn from the farmer references: frayed straw hat with red band,
  // handlebar mustache + goatee, green plaid shirt, blue denim overalls
  // with straps, buttons and a stitched pocket, gray work boots, big grin.
  const legSwing = Math.sin(runPhase) * 12;
  ctx.save();
  ctx.translate(x, y);
  // Work boots.
  ctx.fillStyle = "#6b7280";
  rr(ctx, -14 + legSwing, -10, 24, 10, 4);
  ctx.fill();
  rr(ctx, 2 - legSwing, -10, 24, 10, 4);
  ctx.fill();
  // Legs — blue overalls with a red knee patch.
  ctx.fillStyle = "#2c4a7c";
  ctx.fillRect(-12, -56, 14, 48);
  ctx.fillRect(4, -56, 14, 48);
  ctx.strokeStyle = "#1e3357";
  ctx.lineWidth = 2;
  ctx.strokeRect(-12, -56, 14, 48);
  ctx.strokeRect(4, -56, 14, 48);
  ctx.fillStyle = "#c0392b";
  rr(ctx, 6, -38, 12, 10, 2);
  ctx.fill();
  ctx.strokeStyle = "#7c241a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(8, -36);
  ctx.lineTo(16, -36);
  ctx.moveTo(8, -31);
  ctx.lineTo(16, -31);
  ctx.stroke();
  // Body — green plaid shirt.
  ctx.fillStyle = "#2e7d32";
  rr(ctx, -18, -110, 50, 58, 10);
  ctx.fill();
  ctx.strokeStyle = "#1b5e20";
  ctx.lineWidth = 2;
  for (const px of [-4, 10, 24]) {
    ctx.beginPath();
    ctx.moveTo(px, -108);
    ctx.lineTo(px, -54);
    ctx.stroke();
  }
  for (const py of [-92, -72]) {
    ctx.beginPath();
    ctx.moveTo(-16, py);
    ctx.lineTo(30, py);
    ctx.stroke();
  }
  // Overalls bib: straps, red buttons, stitched chest pocket.
  ctx.fillStyle = "#2c4a7c";
  ctx.fillRect(-8, -128, 8, 22);
  ctx.fillRect(16, -128, 8, 22);
  rr(ctx, -12, -110, 38, 34, 6);
  ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.arc(-3, -102, 3.5, 0, Math.PI * 2);
  ctx.arc(21, -102, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#dfe6ea";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 3]);
  ctx.strokeRect(-5, -92, 24, 14);
  ctx.setLineDash([]);
  // Reaching arm toward the turkey — green sleeve, skin forearm, open hand.
  ctx.strokeStyle = "#2e7d32";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(26, -96);
  ctx.lineTo(40, -100);
  ctx.stroke();
  ctx.strokeStyle = "#e8b88a";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(40, -100);
  ctx.lineTo(58 + Math.sin(runPhase * 2) * 4, -104);
  ctx.stroke();
  ctx.fillStyle = "#e8b88a";
  ctx.beginPath();
  ctx.arc(60 + Math.sin(runPhase * 2) * 4, -104, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c98d5f";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64 + Math.sin(runPhase * 2) * 4, -108);
  ctx.lineTo(70 + Math.sin(runPhase * 2) * 4, -106);
  ctx.moveTo(64 + Math.sin(runPhase * 2) * 4, -104);
  ctx.lineTo(70 + Math.sin(runPhase * 2) * 4, -102);
  ctx.stroke();
  // Head.
  ctx.fillStyle = "#e8b88a";
  ctx.beginPath();
  ctx.arc(8, -126, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c98d5f";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Ears.
  ctx.fillStyle = "#e8b88a";
  ctx.beginPath();
  ctx.arc(-8, -126, 4, 0, Math.PI * 2);
  ctx.arc(24, -126, 4, 0, Math.PI * 2);
  ctx.fill();
  // Big eyes with highlights + eyebrows.
  for (const ex of [1, 15]) {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(ex, -131, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(ex + 1, -131, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(ex + 2, -132, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#6e4519";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-3, -140);
  ctx.quadraticCurveTo(1, -143, 5, -140);
  ctx.moveTo(11, -140);
  ctx.quadraticCurveTo(15, -143, 19, -140);
  ctx.stroke();
  // Handlebar mustache + broad grin + goatee.
  ctx.strokeStyle = "#6e4519";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(8, -118);
  ctx.quadraticCurveTo(2, -114, -2, -118);
  ctx.moveTo(8, -118);
  ctx.quadraticCurveTo(14, -114, 18, -118);
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(8, -112, 8, 4.5, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = "#7c241a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(8, -112, 8, 4.5, 0, 0, Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#6e4519";
  ctx.beginPath();
  ctx.ellipse(8, -106, 6, 4, 0, 0, Math.PI);
  ctx.fill();
  // Straw hat: wide frayed brim, crown with red band, straw texture.
  ctx.fillStyle = "#f7d774";
  ctx.beginPath();
  ctx.ellipse(8, -140, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c99a2e";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f7d774";
  for (const fx of [-24, -18, 34, 40]) {
    ctx.beginPath();
    ctx.moveTo(fx, -140);
    ctx.lineTo(fx + 4, -134);
    ctx.lineTo(fx + 8, -140);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#e8c04a";
  rr(ctx, -10, -166, 36, 18, 7);
  ctx.fill();
  ctx.strokeStyle = "#c99a2e";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#c0392b";
  ctx.fillRect(-10, -154, 36, 7);
  ctx.strokeStyle = "#c99a2e";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(8, -162, 10, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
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
    // Cob: yellow kernels in visible rows, golden husks fanning at the
    // base, a few silk strands at the top.
    ctx.fillStyle = "#f7b731";
    ctx.beginPath();
    ctx.ellipse(0, -4, 14, 24, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c98d1e";
    ctx.lineWidth = 1.5;
    const kernelColors = ["#ffd23f", "#f7b731", "#e8a020"];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = kernelColors[(r + c) % 3];
        ctx.beginPath();
        ctx.arc(-7 + c * 7, -22 + r * 8, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Husks fanning at the base.
    ctx.fillStyle = "#27ae60";
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.quadraticCurveTo(-22, 26, -8, 30);
    ctx.quadraticCurveTo(-6, 18, -12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f7d774";
    ctx.beginPath();
    ctx.moveTo(12, 12);
    ctx.quadraticCurveTo(24, 24, 10, 30);
    ctx.quadraticCurveTo(8, 18, 12, 12);
    ctx.closePath();
    ctx.fill();
    // Silk strands.
    ctx.strokeStyle = "#f7d774";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -26);
    ctx.quadraticCurveTo(-8, -34, -4, -38);
    ctx.moveTo(4, -26);
    ctx.quadraticCurveTo(8, -34, 4, -38);
    ctx.stroke();
  } else if (p.kind === "feather") {
    ctx.fillStyle = "#f7d774";
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 26, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Shine along the vane.
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.ellipse(-3, -6, 3, 16, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(-6, 24);
    ctx.stroke();
    // Sparkle.
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(8, -18, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === "pumpkin") {
    // Ribbed orange pumpkin: curved stem, small leaf, highlight.
    ctx.fillStyle = "#e67e22";
    ctx.beginPath();
    ctx.ellipse(0, 6, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c85a10";
    ctx.lineWidth = 2.5;
    for (const rx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(rx, 6, 7, 17, 0, -0.5 * Math.PI, 0.5 * Math.PI);
      ctx.stroke();
    }
    ctx.strokeStyle = "#27ae60";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(4, -18, 10, -18);
    ctx.stroke();
    ctx.fillStyle = "#27ae60";
    ctx.beginPath();
    ctx.ellipse(14, -14, 8, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.ellipse(-10, -2, 5, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();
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
