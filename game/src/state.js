import {
  GROUND, GOAL_METRES, HIDE_TABLE, OBSTACLE_TABLE, PICKUP_TABLE, TUNING, TURKEY_X,
} from './config.js';
import { createFarmer, endSearch, updateFarmer } from './farmer.js';
import { chooseObstacle, stageAt } from './stages.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const find = (rows, kind) => rows.find((row) => row.kind === kind);

function readBest() {
  try {
    return typeof localStorage === 'undefined' ? 0 : Number(localStorage.getItem('wattle-run-best') || 0);
  } catch {
    return 0;
  }
}

function writeBest(value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem('wattle-run-best', String(value));
  } catch {
    // Storage can be disabled by the browser; the run remains playable.
  }
}

export function createState(random = Math.random) {
  const stage = stageAt(0);
  return {
    screen: 'title',
    time: 0,
    elapsed: 0,
    distance: 0,
    speed: stage.speed,
    stageSpeed: stage.speed,
    stageId: stage.id,
    stageBanner: 0,
    score: 0,
    best: readBest(),
    lives: 3,
    corn: 0,
    scorePickupTotal: 0,
    gobble: 0,
    burst: 0,
    turkey: { x: TURKEY_X, y: GROUND, vy: 0, jumping: false, slide: 0, invulnerable: 0 },
    farmer: createFarmer(),
    obstacles: [],
    pickups: [],
    hidingSpots: [],
    hideSpot: null,
    hidden: false,
    hideElapsed: 0,
    particles: [],
    nextObstacle: 1320,
    nextPickup: 1490,
    nextHideSpot: 1770,
    slowed: false,
    shake: 0,
    flash: 0,
    random,
    events: [],
    paused: false,
    muted: false,
    endingTime: 0,
  };
}

export function startRun(state) {
  const best = state.best;
  const muted = state.muted;
  const random = state.random;
  Object.assign(state, createState(random));
  state.best = best;
  state.muted = muted;
  state.screen = 'play';
  state.events.push('start');
}

export function jumpTurkey(state) {
  if (state.hidden) return leaveHide(state);
  const turkey = state.turkey;
  if (state.screen !== 'play' || state.paused || state.hidden || turkey.jumping || turkey.slide > 0) return false;
  turkey.vy = TUNING.jumpVelocity;
  turkey.jumping = true;
  state.events.push('jump');
  return true;
}

export function slideTurkey(state) {
  if (state.hidden) return leaveHide(state);
  const turkey = state.turkey;
  if (state.screen !== 'play' || state.paused || turkey.jumping || turkey.slide > 0) return false;
  turkey.slide = TUNING.slideTime;
  state.events.push('slide');
  return true;
}

export function enterHide(state) {
  if (state.screen !== 'play' || state.paused || state.hidden || !state.hideSpot) return false;
  state.hidden = true;
  state.hideElapsed = 0;
  state.turkey.slide = 0;
  state.turkey.jumping = false;
  state.turkey.y = GROUND;
  state.events.push('hide');
  return true;
}

export function leaveHide(state) {
  if (!state.hidden) return false;
  state.hidden = false;
  state.hideSpot = null;
  state.hideElapsed = 0;
  endSearch(state.farmer);
  state.burst = Math.max(state.burst, 0.8);
  state.speed = Math.min(TUNING.topSpeed + 30, state.speed + 65);
  state.farmer.gap = Math.max(state.farmer.gap, 190);
  state.events.push('unhide');
  return true;
}

export function spawnObstacle(state, kind, x = 1320) {
  const definition = find(OBSTACLE_TABLE, kind);
  if (!definition) return null;
  const stage = stageAt(state.distance);
  if (kind === 'oven' && stage.id !== 'kitchen') return null;
  if (kind === 'rollingPin' && stage.id === 'farmyard') return null;
  const obstacle = {
    ...definition,
    kind,
    x,
    y: kind === 'knife' ? 455 : kind === 'flyknife' ? 464 : kind === 'pot' ? 442 : GROUND - definition.height,
    phase: state.random() * Math.PI * 2,
    active: true,
  };
  state.obstacles.push(obstacle);
  return obstacle;
}

export function spawnPickup(state, kind, x = 1320, y = 480) {
  const definition = find(PICKUP_TABLE, kind);
  if (!definition) return null;
  const pickup = { ...definition, kind, x, y, phase: state.random() * Math.PI * 2, active: true };
  state.pickups.push(pickup);
  return pickup;
}

export function spawnHideSpot(state, kind, x = 1260) {
  const definition = find(HIDE_TABLE, kind);
  if (!definition) return null;
  const spot = { ...definition, kind, x, y: GROUND - definition.height, active: true };
  state.hidingSpots.push(spot);
  return spot;
}

function emitBurst(state, x, y, color, count = 8) {
  for (let index = 0; index < count; index += 1) {
    const angle = state.random() * Math.PI * 2;
    const force = 50 + state.random() * 210;
    state.particles.push({
      x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force - 60,
      life: 0.55 + state.random() * 0.55, maxLife: 1.1, color, size: 3 + state.random() * 5,
    });
  }
}

export function collectPickup(state, pickup) {
  if (!pickup.active) return;
  pickup.active = false;
  state.scorePickupTotal += pickup.value;
  state.score = Math.floor(state.distance * 10) + state.scorePickupTotal;
  if (pickup.kind !== 'feather') state.corn += 1;
  state.gobble = Math.min(TUNING.gobbleFull, state.gobble + pickup.gobble);
  emitBurst(state, pickup.x, pickup.y, pickup.kind === 'gold' ? '#ffe57a' : '#f8d36a', 9);
  state.events.push(pickup.kind === 'feather' ? 'feather' : 'corn');
  if (state.gobble >= TUNING.gobbleFull) {
    state.gobble = 0;
    state.burst = TUNING.burstTime;
    state.farmer.gap = Math.min(390, state.farmer.gap + 150);
    state.events.push('gobble');
  }
}

function finishRun(state, escaped) {
  state.screen = escaped ? 'escaped' : 'caught';
  state.endingTime = 0;
  state.score = Math.floor(state.distance * 10) + state.scorePickupTotal + (escaped ? 1000 : 0);
  state.best = Math.max(state.best, state.score);
  writeBest(state.best);
  state.events.push(escaped ? 'escaped' : 'caught');
}

function loseLife(state, reason) {
  if (state.turkey.invulnerable > 0 || state.screen !== 'play') return;
  state.lives = Math.max(0, state.lives - 1);
  state.turkey.invulnerable = TUNING.invulnerability;
  state.shake = 13;
  state.flash = 0.25;
  state.events.push(reason === 'oven' ? 'oven-hit' : reason === 'knife' ? 'knife-hit' : reason === 'farmer' ? 'farmer' : 'hurt');
  emitBurst(state, state.turkey.x, state.turkey.y - 36, '#ffd9a1', 12);
  if (state.lives <= 0) finishRun(state, false);
  else state.farmer.gap = Math.max(state.farmer.gap, 230);
}

function turkeyBox(state) {
  const sliding = state.turkey.slide > 0;
  return {
    x: state.turkey.x - (sliding ? 40 : 30),
    y: state.turkey.y - (sliding ? 43 : 82),
    w: sliding ? 82 : 62,
    h: sliding ? 39 : 75,
  };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function obstacleBox(obstacle, time) {
  let y = obstacle.y;
  if (obstacle.kind === 'knife') y += Math.sin(time * 4 + obstacle.phase) * 21;
  if (obstacle.kind === 'flyknife') y += Math.sin(time * 2.5 + obstacle.phase) * 8;
  if (obstacle.kind === 'pot') y += Math.sin(time * 3 + obstacle.phase) * 10;
  return { x: obstacle.x + 8, y: y + 8, w: obstacle.width - 16, h: obstacle.height - 14 };
}

function spawnSchedule(state, movementPx) {
  const stage = stageAt(state.distance);
  const worldPx = state.distance * TUNING.pixelsPerMetre;
  while (worldPx + 1280 >= state.nextObstacle) {
    spawnObstacle(state, chooseObstacle(stage, state.random).kind);
    const ramp = state.distance / GOAL_METRES;
    state.nextObstacle += stage.spawnInterval * (0.95 - ramp * 0.08) + state.random() * 95;
  }
  while (worldPx + 1280 >= state.nextPickup) {
    const roll = state.random();
    spawnPickup(state, roll > 0.94 ? 'gold' : roll > 0.58 ? 'feather' : 'corn', 1320,
      roll > 0.58 && roll <= 0.94 ? 408 : 462 + state.random() * 28);
    state.nextPickup += 260 + state.random() * 230;
  }
  while (worldPx + 1280 >= state.nextHideSpot) {
    const kind = stage.hidingSpots[Math.floor(state.random() * stage.hidingSpots.length)];
    spawnHideSpot(state, kind);
    state.nextHideSpot += 820 + state.random() * 390;
  }
  for (const obstacle of state.obstacles) obstacle.x -= movementPx;
  for (const pickup of state.pickups) pickup.x -= movementPx;
  for (const spot of state.hidingSpots) spot.x -= movementPx;
}

function updateStage(state) {
  const stage = stageAt(state.distance);
  if (stage.id !== state.stageId) {
    state.stageId = stage.id;
    state.stageSpeed = stage.speed;
    state.stageBanner = 2.15;
    state.events.push('stage');
  }
}

export function updateState(state, dt, controls = {}) {
  if (state.screen === 'title' || state.screen === 'escaped' || state.screen === 'caught') {
    state.time += dt;
    state.endingTime += state.screen === 'title' ? 0 : dt;
    updateParticles(state, dt);
    return;
  }
  if (state.paused || state.screen !== 'play') return;
  state.time += dt;
  state.elapsed += dt;
  state.events.length = 0;
  state.stageBanner = Math.max(0, state.stageBanner - dt);
  const turkey = state.turkey;
  turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
  turkey.slide = Math.max(0, turkey.slide - dt);
  state.burst = Math.max(0, state.burst - dt);
  state.shake = Math.max(0, state.shake - dt * 30);
  state.flash = Math.max(0, state.flash - dt);

  const stage = stageAt(state.distance);
  const targetBase = stage.speed + Math.min(70, state.distance * 0.07);
  const target = clamp(targetBase + (controls.right ? 70 : 0) - (controls.left ? 76 : 0), 160, TUNING.topSpeed);
  state.speed += clamp(target - state.speed, -TUNING.braking * dt, TUNING.acceleration * dt);
  if (state.burst > 0) state.speed = Math.min(TUNING.topSpeed + 40, state.speed + 160 * dt);

  if (turkey.jumping) {
    turkey.vy += TUNING.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND) {
      turkey.y = GROUND;
      turkey.vy = 0;
      turkey.jumping = false;
      state.events.push('land');
    }
  }

  const movementPx = state.speed * dt * (state.hidden ? 0.08 : 1);
  state.distance = Math.min(GOAL_METRES, state.distance + movementPx / TUNING.pixelsPerMetre);
  state.score = Math.floor(state.distance * 10) + state.scorePickupTotal;
  updateStage(state);
  spawnSchedule(state, movementPx);

  state.slowed = state.obstacles.some((item) => item.kind === 'mud' && item.active &&
    item.x < turkey.x + 54 && item.x + item.width > turkey.x - 42);
  const body = turkeyBox(state);
  for (const obstacle of state.obstacles) {
    if (!obstacle.active) continue;
    if (overlaps(body, obstacleBox(obstacle, state.time))) {
      if (obstacle.kind === 'mud') continue;
      const cleared = obstacle.clearance === 'jump' ? turkey.jumping
        : obstacle.clearance === 'slide' ? turkey.slide > 0 : false;
      if (cleared) continue;
      obstacle.active = false;
      if (obstacle.kind === 'oven') loseLife(state, 'oven');
      else if (obstacle.kind === 'knife' || obstacle.kind === 'flyknife' || obstacle.kind === 'pot') loseLife(state, 'knife');
      else {
        state.speed = Math.max(170, state.speed - 75);
        state.farmer.gap -= 30;
        state.events.push('thud');
      }
    }
    if (obstacle.x + obstacle.width < -80) obstacle.active = false;
  }

  for (const pickup of state.pickups) {
    pickup.phase += dt * 3;
    if (pickup.active && overlaps(body, {
      x: pickup.x - 14, y: pickup.y - 14 + Math.sin(pickup.phase) * 5, w: 29, h: 29,
    })) collectPickup(state, pickup);
    if (pickup.x < -50) pickup.active = false;
  }

  state.hidingSpots = state.hidingSpots.filter((spot) => spot.x + spot.width > -100);
  if (!state.hidden) {
    state.hideSpot = state.hidingSpots.find((spot) => spot.active &&
      Math.abs(spot.x + spot.width / 2 - turkey.x) < 104) ?? null;
  } else {
    state.hideElapsed += dt;
    if (state.hideSpot && state.hideSpot.x + state.hideSpot.width < turkey.x - 34) {
      leaveHide(state);
    }
  }

  const farmerEvent = updateFarmer(state.farmer, state, dt, controls, movementPx);
  if (farmerEvent === 'caught') {
    state.hidden = false;
    state.hideSpot = null;
    loseLife(state, 'farmer');
    state.farmer.mode = 'CHASE';
    state.farmer.gap = 245;
    state.farmer.catchFlash = 0.4;
  } else if (state.farmer.mode === 'CHASE' && state.farmer.gap <= TUNING.farmerCatchGap) {
    loseLife(state, 'farmer');
    state.farmer.gap = 245;
  }

  if (state.screen !== 'play') return;
  if (state.distance >= GOAL_METRES) {
    state.distance = GOAL_METRES;
    finishRun(state, true);
  }
  updateParticles(state, dt);
}

function updateParticles(state, dt) {
  for (const particle of state.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 360 * dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
}

export function scoreTotal(state) {
  return Math.floor(state.distance * 10) + (state.scorePickupTotal || 0) + (state.screen === 'escaped' ? 1000 : 0);
}

export function setEnding(state, escaped = true) {
  state.screen = escaped ? 'escaped' : 'caught';
  state.distance = escaped ? GOAL_METRES : state.distance;
  state.lives = escaped ? state.lives : 0;
  state.score = Math.floor(state.distance * 10) + (state.scorePickupTotal || 0) + (escaped ? 1000 : 0);
  state.best = Math.max(state.best, state.score);
}

export function addScore(state, amount) {
  state.scorePickupTotal = (state.scorePickupTotal || 0) + amount;
  state.score = Math.floor(state.distance * 10) + state.scorePickupTotal;
}
