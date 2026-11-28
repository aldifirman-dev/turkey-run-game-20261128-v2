import { OBSTACLE_TABLE } from './config.js';

const byKind = (kind) => OBSTACLE_TABLE.find((obstacle) => obstacle.kind === kind);

export const STAGES = Object.freeze([
  Object.freeze({
    id: 'farmyard',
    number: 1,
    name: 'THE FARMYARD',
    start: 0,
    end: 350,
    backdrop: 'farm',
    palette: Object.freeze({
      skyTop: '#80516f', skyBottom: '#f0a365', far: '#987b69', near: '#68784c',
      ground: '#687347', dirt: '#b58d57', accent: '#eec675', building: '#ad4d48',
    }),
    speed: 260,
    spawnInterval: 430,
    knifeChance: 0.16,
    obstacles: Object.freeze([
      { kind: 'fence', weight: 28 }, { kind: 'hay', weight: 21 }, { kind: 'line', weight: 12 },
      { kind: 'scarecrow', weight: 12 }, { kind: 'mud', weight: 15 }, { kind: 'knife', weight: 12 },
    ]),
    hidingSpots: Object.freeze(['haystack']),
    flavor: 'The gate is close. The farmer is closer.',
  }),
  Object.freeze({
    id: 'barn',
    number: 2,
    name: 'THE BARN',
    start: 350,
    end: 700,
    backdrop: 'barn',
    palette: Object.freeze({
      skyTop: '#342d45', skyBottom: '#785147', far: '#654740', near: '#493b36',
      ground: '#524139', dirt: '#796047', accent: '#e3ad60', building: '#9e4541',
    }),
    speed: 305,
    spawnInterval: 350,
    knifeChance: 0.21,
    obstacles: Object.freeze([
      { kind: 'hay', weight: 17 }, { kind: 'rollingPin', weight: 25 }, { kind: 'line', weight: 14 },
      { kind: 'scarecrow', weight: 9 }, { kind: 'mud', weight: 12 }, { kind: 'knife', weight: 14 },
      { kind: 'flyknife', weight: 9 },
    ]),
    hidingSpots: Object.freeze(['haystack']),
    flavor: 'Dark, dusty, full of rolling pins.',
  }),
  Object.freeze({
    id: 'kitchen',
    number: 3,
    name: 'THE KITCHEN',
    start: 700,
    end: 1000,
    backdrop: 'kitchen',
    palette: Object.freeze({
      skyTop: '#343448', skyBottom: '#62505a', far: '#595762', near: '#51474d',
      ground: '#54433e', dirt: '#79604d', accent: '#f5bc63', building: '#9b5146',
    }),
    speed: 355,
    spawnInterval: 285,
    knifeChance: 0.28,
    obstacles: Object.freeze([
      { kind: 'rollingPin', weight: 17 }, { kind: 'oven', weight: 16 }, { kind: 'knife', weight: 26 },
      { kind: 'flyknife', weight: 14 }, { kind: 'pot', weight: 13 }, { kind: 'line', weight: 14 },
    ]),
    hidingSpots: Object.freeze(['table']),
    flavor: 'The oven is on. The knife is out. Run.',
  }),
]);

export function stageAt(distance) {
  return STAGES.find((stage) => distance >= stage.start && distance < stage.end) ?? STAGES[2];
}

export function chooseObstacle(stage, random) {
  if (random() < stage.knifeChance) return byKind('knife');
  const rows = stage.obstacles.filter((row) => row.kind !== 'knife' && byKind(row.kind));
  const table = rows.reduce((sum, row) => sum + row.weight, 0);
  let roll = random() * table;
  for (const row of rows) {
    roll -= row.weight;
    if (roll <= 0) return byKind(row.kind);
  }
  return byKind(rows[rows.length - 1].kind);
}

export function stageBannerText(stage) {
  return `${stage.number} - ${stage.name}`;
}
