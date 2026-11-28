import { GROUND, TURKEY_X } from './config.js';
import { createState, setEnding, spawnHideSpot, spawnObstacle, spawnPickup } from './state.js';
import { between, seededRandom } from './random.js';

export function stageShot(name, seed = 1) {
  const state = createState(seededRandom(seed));
  state.best = 4820;
  state.time = 8;
  state.turkey.x = TURKEY_X;

  if (name === 'start') {
    state.screen = 'title';
    return state;
  }

  state.screen = 'play';
  state.distance = name === 'end' ? 1000 : name === 'chase' ? 864 : 812;
  state.elapsed = 23.7;
  state.stageId = 'kitchen';
  state.stageSpeed = 355;
  state.speed = name === 'chase' ? 430 : 382;
  state.corn = name === 'end' ? 14 : 7;
  state.gobble = name === 'chase' ? 76 : 55;
  state.lives = name === 'chase' ? 1 : 3;
  state.farmer.gap = name === 'chase' ? 54 : 222;
  state.farmer.lunge = name === 'chase' ? .62 : 0;
  state.farmer.cornerWarning = name === 'chase' ? .95 : 0;
  state.turkey.y = GROUND;
  state.turkey.invulnerable = 0;
  state.stageBanner = name === 'chase' ? 2.15 : 0;
  state.scorePickupTotal = 640;
  state.score = Math.floor(state.distance * 10) + state.scorePickupTotal;

  if (name === 'play') {
    spawnObstacle(state, 'oven', 1030);
    spawnObstacle(state, 'knife', 720);
    spawnObstacle(state, 'pot', 1110);
    spawnPickup(state, 'corn', 505, 466);
    spawnPickup(state, 'feather', 630, 408);
    spawnPickup(state, 'gold', 900, 455);
    state.hideSpot = spawnHideSpot(state, 'table', TURKEY_X - 71);
    state.hidingSpots.push(state.hideSpot);
    state.hidden = true;
    state.hideElapsed = 0.4;
    state.farmer.mode = 'SEARCH';
    state.farmer.searchAnchorX = TURKEY_X;
    state.farmer.searchTime = 0.15;
  } else if (name === 'chase') {
    spawnObstacle(state, 'knife', 558);
    state.obstacles[state.obstacles.length - 1].phase = Math.PI / 2;
    spawnObstacle(state, 'oven', 955);
    spawnObstacle(state, 'rollingPin', 1120);
    spawnPickup(state, 'feather', 520, 414);
    spawnPickup(state, 'gold', 1070, 458);
    state.events.push('stage');
  } else if (name === 'end') {
    state.scorePickupTotal = 1050;
    setEnding(state, true);
    for (let index = 0; index < 17; index += 1) {
      state.particles.push({
        x: between(state.random, 120, 1160), y: between(state.random, 130, 490),
        vx: between(state.random, -30, 30), vy: between(state.random, -80, 20),
        life: between(state.random, .25, 1), maxLife: 1,
        color: index % 2 ? '#f8d16a' : '#f7e7c2', size: between(state.random, 3, 7),
      });
    }
  }
  return state;
}
