export const WIDTH = 1280;
export const HEIGHT = 720;
export const GROUND = 570;
export const TURKEY_X = 330;
export const GOAL_METRES = 1000;
export const STEP = 1 / 60;

export const TUNING = Object.freeze({
  baseSpeed: 260,
  topSpeed: 470,
  acceleration: 90,
  braking: 125,
  gravity: 1850,
  jumpVelocity: -760,
  slideTime: 0.62,
  invulnerability: 1.45,
  farmerStartGap: 255,
  farmerCatchGap: 54,
  burstTime: 2.4,
  gobbleFull: 100,
  pixelsPerMetre: 16,
});

export const OBSTACLE_TABLE = Object.freeze([
  { kind: 'fence', width: 84, height: 88, clearance: 'jump' },
  { kind: 'hay', width: 78, height: 66, clearance: 'jump' },
  { kind: 'line', width: 124, height: 58, clearance: 'slide' },
  { kind: 'scarecrow', width: 92, height: 102, clearance: 'jump' },
  { kind: 'mud', width: 150, height: 24, clearance: 'any' },
  { kind: 'rollingPin', width: 110, height: 35, clearance: 'jump' },
  { kind: 'oven', width: 118, height: 128, clearance: 'jump' },
  { kind: 'knife', width: 58, height: 105, clearance: 'slide' },
  { kind: 'flyknife', width: 84, height: 38, clearance: 'slide' },
  { kind: 'pot', width: 74, height: 90, clearance: 'slide' },
]);

export const PICKUP_TABLE = Object.freeze([
  { kind: 'corn', value: 50, gobble: 0 },
  { kind: 'feather', value: 10, gobble: 25 },
  { kind: 'gold', value: 150, gobble: 8 },
]);

export const HIDE_TABLE = Object.freeze([
  { kind: 'haystack', width: 112, height: 78 },
  { kind: 'table', width: 142, height: 76 },
]);
