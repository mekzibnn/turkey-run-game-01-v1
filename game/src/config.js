// config.js — every tunable number for Turkey Run lives here.
// One clear job: constants. No drawing, no input, no state.
export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  groundY: 560,
  turkeyX: 260,
  gravity: 2600,
  jumpVelocity: -980,
  doubleJumpVelocity: -880,
  slideTime: 0.55,
  baseSpeed: 330,
  maxSpeed: 640,
  speedPerMetre: 0.32,
  goalDistance: 1000,
  startLives: 3,
  invulnerableTime: 1.3,
  cornScore: 50,
  pumpkinScore: 100,
  featherScore: 150,
  farmerGapMax: 230,
  farmerGapStart: 190,
  farmerGapHit: 78,
  farmerGapPickup: 9,
  farmerGapRecover: 7,
  spawnGapMin: 330,
  spawnGapMax: 620,
};

// Stages the turkey runs through, farmyard -> barn -> kitchen.
// Each stage has its own palette, name and difficulty bump.
export const STAGES = [
  {
    name: "FARMYARD",
    from: 0,
    skyTop: "#f7c873",
    skyBottom: "#fdeec2",
    hillFar: "#d9a441",
    hillNear: "#b97f2e",
    ground: "#8a5a24",
    groundTop: "#c98f3d",
    accent: "#a34d1f",
    speedBonus: 0,
    spawnScale: 1.0,
  },
  {
    name: "BARN",
    from: 300,
    skyTop: "#7a4a2b",
    skyBottom: "#c98a4b",
    hillFar: "#5e3a22",
    hillNear: "#4a2c18",
    ground: "#5d3a1e",
    groundTop: "#8a5a2e",
    accent: "#e8b23a",
    speedBonus: 55,
    spawnScale: 0.88,
  },
  {
    name: "KITCHEN",
    from: 600,
    skyTop: "#f2d8a7",
    skyBottom: "#fbf3dd",
    hillFar: "#d8b078",
    hillNear: "#c08a52",
    ground: "#7a4a28",
    groundTop: "#a9743f",
    accent: "#c0392b",
    speedBonus: 110,
    spawnScale: 0.76,
  },
];

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) {
    if (distance >= s.from) stage = s;
  }
  return stage;
}

export function stageIndexFor(distance) {
  let idx = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (distance >= STAGES[i].from) idx = i;
  }
  return idx;
}

// Points for each collectible kind.
export const PICKUP_SCORES = {
  corn: CONFIG.cornScore,
  pumpkin: CONFIG.pumpkinScore,
  feather: CONFIG.featherScore,
};
