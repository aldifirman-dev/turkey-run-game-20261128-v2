import { GROUND, HEIGHT, TURKEY_X, WIDTH } from './config.js';
import { farmerScreenX } from './farmer.js';
import { stageAt, stageBannerText } from './stages.js';

const C = {
  ink: '#342631', cream: '#fff3d4', gold: '#ffcf66', red: '#d95249',
  brown: '#8b4e36', darkBrown: '#53342f', green: '#63865a',
};

function box(ctx, x, y, w, h, radius, fill, stroke = null) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function text(ctx, value, x, y, size, color = C.cream, weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale = 1) {
  ctx.fillStyle = 'rgba(255,235,205,.27)';
  ctx.beginPath();
  ctx.ellipse(x, y, 44 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 20 * scale, y - 7 * scale, 20 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 7 * scale, y - 12 * scale, 25 * scale, 20 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 31 * scale, y - 3 * scale, 20 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function farmhouse(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#e7ca94';
  ctx.fillRect(0, 0, 155, 110);
  ctx.fillStyle = '#954744';
  ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(76, -57); ctx.lineTo(169, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#61483c'; ctx.fillRect(22, 50, 37, 60);
  ctx.fillStyle = '#8fa5a0'; ctx.fillRect(93, 30, 39, 38);
  ctx.strokeStyle = '#fff0c7'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(112, 30); ctx.lineTo(112, 68); ctx.moveTo(93, 49); ctx.lineTo(132, 49); ctx.stroke();
  ctx.restore();
}

function barn(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a84743'; ctx.fillRect(0, 5, 194, 139);
  ctx.fillStyle = '#713a3a';
  ctx.beginPath(); ctx.moveTo(-10, 9); ctx.lineTo(97, -62); ctx.lineTo(207, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ead3a6';
  ctx.beginPath(); ctx.moveTo(57, 144); ctx.lineTo(57, 67); ctx.lineTo(97, 40); ctx.lineTo(137, 67); ctx.lineTo(137, 144); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#a84743'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(64, 140); ctx.lineTo(130, 69); ctx.moveTo(130, 140); ctx.lineTo(64, 69); ctx.stroke();
  ctx.restore();
}

function drawFarmBackdrop(ctx, state, palette) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, palette.skyTop); sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ellipse(ctx, 142, 218, 48, 48, 'rgba(255,221,146,.78)');
  ellipse(ctx, 142, 218, 66, 66, 'rgba(255,238,189,.16)');
  drawCloud(ctx, 345, 208, .86); drawCloud(ctx, 824, 246, .66);
  const offset = (state.distance * 2.3) % 600;
  ctx.fillStyle = palette.far;
  ctx.beginPath(); ctx.moveTo(0, 430);
  for (let x = 0; x <= WIDTH; x += 38) ctx.lineTo(x, 424 + Math.sin((x + offset) / 160) * 24);
  ctx.lineTo(WIDTH, GROUND); ctx.lineTo(0, GROUND); ctx.closePath(); ctx.fill();
  ctx.fillStyle = palette.near;
  ctx.beginPath(); ctx.moveTo(0, 466);
  for (let x = 0; x <= WIDTH; x += 34) ctx.lineTo(x, 455 + Math.sin((x + offset * .7) / 119) * 17);
  ctx.lineTo(WIDTH, GROUND); ctx.lineTo(0, GROUND); ctx.closePath(); ctx.fill();
  farmhouse(ctx, 775 - (offset % 1000), 354, .9);
  barn(ctx, ((330 - offset * .63 + 1900) % 1900) - 190, 362, .78);
  for (let index = 0; index < 6; index += 1) {
    const x = ((index * 250 + 70 - offset * .8 + 2400) % 2400) - 100;
    ctx.fillStyle = '#57453b'; ctx.fillRect(x - 5, 405, 10, 62);
    ellipse(ctx, x, 397, 31, 31, index % 2 ? '#536449' : '#68734e');
  }
}

function drawBarnBackdrop(ctx, state, palette) {
  ctx.fillStyle = '#342d38'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = ctx.createLinearGradient(0, 130, 0, GROUND);
  glow.addColorStop(0, palette.skyBottom); glow.addColorStop(1, '#372d2d');
  ctx.fillStyle = glow; ctx.fillRect(0, 170, WIDTH, GROUND - 170);
  const beamShift = (state.distance * 2.6) % 260;
  ctx.fillStyle = '#563b35';
  for (let x = -beamShift - 100; x < WIDTH + 200; x += 260) {
    ctx.save(); ctx.translate(x, 0); ctx.rotate(-.08);
    ctx.fillRect(0, 170, 34, 400);
    ctx.fillStyle = '#79523c'; ctx.fillRect(-65, 212, 150, 18);
    ctx.restore();
  }
  ctx.fillStyle = '#76543d';
  ctx.beginPath(); ctx.moveTo(0, 248); ctx.lineTo(0, 203); ctx.lineTo(180, 328); ctx.lineTo(180, 354); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(WIDTH, 248); ctx.lineTo(WIDTH, 203); ctx.lineTo(WIDTH - 180, 328); ctx.lineTo(WIDTH - 180, 354); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9b6c42'; ctx.fillRect(190, 334, 300, 20);
  ctx.fillRect(193, 354, 10, 112); ctx.fillRect(474, 354, 10, 112);
  for (const x of [214, 1095]) {
    ctx.strokeStyle = '#3e332f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, 180); ctx.lineTo(x, 220); ctx.stroke();
    ellipse(ctx, x, 236, 22, 27, '#dc9b47');
    ellipse(ctx, x, 238, 11, 16, 'rgba(255,219,120,.72)');
  }
  ctx.fillStyle = 'rgba(236,205,158,.12)';
  for (let i = 0; i < 30; i += 1) ellipse(ctx, (i * 127 + state.time * 3) % WIDTH, 265 + (i * 67) % 250, 2, 2, '#f3d9a8');
}

function drawKitchenBackdrop(ctx, state, palette) {
  const wall = ctx.createLinearGradient(0, 180, 0, GROUND);
  wall.addColorStop(0, '#c0a99b'); wall.addColorStop(1, '#907d78');
  ctx.fillStyle = '#373443'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = wall; ctx.fillRect(0, 188, WIDTH, GROUND - 188);
  ctx.strokeStyle = 'rgba(76,67,71,.34)'; ctx.lineWidth = 2;
  for (let x = -10; x < WIDTH; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 188); ctx.lineTo(x, GROUND); ctx.stroke();
  }
  for (let y = 235; y < GROUND; y += 65) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
  }
  box(ctx, 72, 231, 210, 142, 8, '#5e5960', '#e1cba9');
  box(ctx, 84, 243, 186, 118, 4, '#a7c0bd', '#f4e3c4');
  ctx.fillStyle = '#e8d9ba'; ctx.fillRect(173, 243, 6, 118); ctx.fillRect(84, 299, 186, 5);
  ellipse(ctx, 225, 264, 21, 21, '#f7d17c');
  ctx.fillStyle = '#69564c'; ctx.fillRect(0, 488, WIDTH, 32);
  ctx.fillStyle = '#bd8d62'; ctx.fillRect(0, 520, WIDTH, 13);
  for (let x = 0; x < WIDTH; x += 70) {
    ctx.strokeStyle = 'rgba(75,49,42,.35)'; ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x + 28, 488); ctx.stroke();
  }
  for (const x of [400, 570, 740]) {
    ctx.strokeStyle = '#514644'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 188); ctx.lineTo(x, 220); ctx.stroke();
    ctx.fillStyle = '#a4a8a4'; ctx.beginPath(); ctx.arc(x, 238, 27, Math.PI, 0); ctx.lineTo(x + 27, 249);
    ctx.quadraticCurveTo(x, 260, x - 27, 249); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#eff0d7'; ctx.lineWidth = 2; ctx.stroke();
  }
  drawOven(ctx, { x: 1030, y: 270, width: 170, height: 190 }, state.time, true);
  ctx.fillStyle = palette.accent;
}

function drawBackdrop(ctx, state) {
  const stage = stageAt(state.distance);
  if (stage.backdrop === 'farm') drawFarmBackdrop(ctx, state, stage.palette);
  else if (stage.backdrop === 'barn') drawBarnBackdrop(ctx, state, stage.palette);
  else drawKitchenBackdrop(ctx, state, stage.palette);
  ctx.fillStyle = stage.palette.ground; ctx.fillRect(0, GROUND - 4, WIDTH, HEIGHT - GROUND + 4);
  ctx.fillStyle = stage.palette.accent; ctx.fillRect(0, GROUND - 5, WIDTH, 8);
  ctx.fillStyle = stage.palette.dirt; ctx.fillRect(0, GROUND + 3, WIDTH, HEIGHT - GROUND);
  ctx.strokeStyle = 'rgba(244,214,158,.38)'; ctx.lineWidth = 3;
  for (let x = -((state.distance * 16) % 96); x < WIDTH; x += 96) {
    ctx.beginPath(); ctx.moveTo(x, 604); ctx.lineTo(x - 27, 638); ctx.stroke();
  }
  if (stage.backdrop === 'farm') {
    const fence = (state.distance * 4) % 390;
    for (let x = -fence; x < WIDTH + 170; x += 390) {
      ctx.fillStyle = '#795842'; ctx.fillRect(x, 521, 14, 52); ctx.fillRect(x + 148, 521, 14, 52);
      ctx.fillRect(x - 8, 532, 174, 8); ctx.fillRect(x - 8, 551, 174, 8);
    }
  }
}

function drawTurkey(ctx, state, x = state.turkey.x, y = state.turkey.y, scale = 1, miniature = false) {
  const sliding = !miniature && state.turkey.slide > 0;
  const running = Math.sin(state.time * 17);
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (sliding) { ctx.rotate(-.16); ctx.translate(4, 25); }
  if (!miniature && state.turkey.invulnerable > 0 && Math.floor(state.time * 18) % 2 === 0) ctx.globalAlpha = .45;
  for (let index = 0; index < 7; index += 1) {
    const angle = -2.72 + index * .29;
    const tx = -24 + Math.cos(angle) * 37; const ty = -30 + Math.sin(angle) * 43;
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(angle + 1.5);
    ctx.fillStyle = '#673c34'; ctx.strokeStyle = '#432a2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ['#d58a48', '#bd6843', '#e7b257'][index % 3];
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#8d5138'; ctx.strokeStyle = '#432b2b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, -42, sliding ? 41 : 42, sliding ? 31 : 39, -.13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ellipse(ctx, 7, -47, 21, 17, '#b66b43', -.22);
  ctx.fillStyle = '#a85b3d'; ctx.beginPath(); ctx.ellipse(30, -84, 23, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e5b268'; ctx.beginPath(); ctx.moveTo(45, -85); ctx.lineTo(72, -78); ctx.lineTo(46, -70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e45753'; ctx.beginPath(); ctx.moveTo(25, -67); ctx.bezierCurveTo(10, -58, 21, -48, 31, -54);
  ctx.bezierCurveTo(39, -44, 49, -55, 38, -68); ctx.closePath(); ctx.fill();
  ellipse(ctx, 37, -91, 6, 6, '#fff4d8'); ellipse(ctx, 39, -91, 2.5, 2.5, '#27232d');
  ctx.strokeStyle = '#603630'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-13, -16); ctx.lineTo(-16 + running * 8, 0); ctx.lineTo(-29 + running * 10, 0);
  ctx.moveTo(13, -16); ctx.lineTo(14 - running * 8, 0); ctx.lineTo(27 - running * 10, 0); ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, state) {
  const x = farmerScreenX(state.farmer, state.turkey.x);
  const y = GROUND + Math.sin(state.time * 12) * 2;
  const step = Math.sin(state.time * 15) * 8;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#56362f'; ctx.beginPath(); ctx.ellipse(-4, -45, 28, 29, -.14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#426b70'; ctx.beginPath(); ctx.roundRect(-21, -67, 41, 55, 9); ctx.fill();
  ctx.fillStyle = '#e2a353'; ctx.fillRect(-18, -62, 8, 25); ctx.fillRect(7, -62, 8, 25);
  ctx.fillStyle = '#3a5557'; ctx.beginPath(); ctx.roundRect(-26, -26, 22, 27 + step, 6);
  ctx.roundRect(2, -26, 22, 27 - step, 6); ctx.fill();
  ctx.fillStyle = '#594032'; ctx.fillRect(-31, -2 + step, 29, 7); ctx.fillRect(3, -2 - step, 29, 7);
  ellipse(ctx, 0, -84, 21, 21, '#d7a26e');
  ctx.fillStyle = '#44362f'; ctx.beginPath(); ctx.arc(0, -92, 22, Math.PI, Math.PI * 2); ctx.fill();
  ellipse(ctx, 0, -94, 37, 8, '#c28e49'); ctx.fillStyle = '#c28e49'; ctx.fillRect(-20, -109, 40, 11);
  ellipse(ctx, 7, -84, 2.5, 2.5, '#4d302a');
  ctx.strokeStyle = '#624033'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-16, -58); ctx.lineTo(-32, -40 - step); ctx.moveTo(15, -58); ctx.lineTo(28, -40 + step); ctx.stroke();
  if (state.farmer.mode === 'SEARCH') {
    ellipse(ctx, 0, -139, 16, 16, '#fff0cb');
    text(ctx, '?', 0, -139, 23, '#49323b', 950, 'center');
  } else if (state.farmer.lunge > 0) {
    text(ctx, '!', 27, -128, 24, '#ffe28a', 1000, 'center');
  }
  ctx.restore();
}

function drawHay(ctx, x, y, width, height) {
  box(ctx, x, y, width, height, 12, '#d6a64f', '#9c713e');
  ctx.strokeStyle = '#f3cf75'; ctx.lineWidth = 4;
  for (let stripe = 15; stripe < width; stripe += 20) {
    ctx.beginPath(); ctx.moveTo(x + stripe, y + 8); ctx.lineTo(x + stripe - 4, y + height - 8); ctx.stroke();
  }
  ctx.strokeStyle = '#9b713e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 8, y + height - 11); ctx.lineTo(x + width - 10, y + 12); ctx.stroke();
}

function drawOven(ctx, obstacle, time, background = false) {
  const x = obstacle.x; const y = background ? obstacle.y : GROUND - obstacle.height;
  const width = obstacle.width; const height = obstacle.height;
  ctx.fillStyle = 'rgba(255,91,47,.18)';
  ctx.beginPath(); ctx.ellipse(x + width / 2, y + height - 4, width * .8 + Math.sin(time * 5) * 5, 20, 0, 0, Math.PI * 2); ctx.fill();
  box(ctx, x, y + 10, width, height - 10, 11, '#633e43', '#e8b872');
  box(ctx, x + 8, y + 18, width - 16, height - 25, 8, '#aa5848');
  const openingY = y + height * .42;
  box(ctx, x + width * .19, openingY, width * .62, height * .43, 19, '#421f2d', '#d07c52');
  const flame = ctx.createLinearGradient(0, openingY, 0, openingY + height * .42);
  flame.addColorStop(0, '#ffe188'); flame.addColorStop(.55, '#ff7042'); flame.addColorStop(1, '#ae382f');
  ctx.fillStyle = flame;
  ctx.beginPath(); ctx.moveTo(x + width * .28, openingY + height * .39);
  ctx.quadraticCurveTo(x + width * .18, openingY + height * .18, x + width * .42, openingY + height * .18);
  ctx.quadraticCurveTo(x + width * .57, openingY - 5, x + width * .72, openingY + height * .39); ctx.closePath(); ctx.fill();
  if (!background) text(ctx, 'HOT!', x + width / 2, y + 29, 12, '#ffe2a0', 900, 'center');
}

function drawKnife(ctx, obstacle, state) {
  const x = obstacle.x + obstacle.width / 2;
  const swing = Math.sin(state.time * 4 + obstacle.phase) * .47;
  ctx.save(); ctx.translate(x, obstacle.y); ctx.rotate(swing);
  ctx.strokeStyle = '#5c3c39'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 5); ctx.stroke();
  box(ctx, -6, 0, 12, 31, 5, '#8a573e');
  ctx.fillStyle = '#bcc5bf'; ctx.beginPath(); ctx.moveTo(-7, 27); ctx.lineTo(7, 27); ctx.lineTo(9, 62);
  ctx.quadraticCurveTo(0, 75, -9, 62); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#eef1df'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, 34); ctx.lineTo(-4, 58); ctx.stroke();
  ctx.restore();
}

function drawObstacle(ctx, obstacle, state) {
  const y = obstacle.kind === 'line' ? GROUND - 113 : GROUND - obstacle.height;
  if (obstacle.kind === 'hay') drawHay(ctx, obstacle.x, y, obstacle.width, obstacle.height);
  else if (obstacle.kind === 'fence') {
    ctx.fillStyle = '#806044';
    ctx.fillRect(obstacle.x + 5, GROUND - 83, 14, 83); ctx.fillRect(obstacle.x + obstacle.width - 20, GROUND - 83, 14, 83);
    ctx.fillRect(obstacle.x, GROUND - 67, obstacle.width, 12); ctx.fillRect(obstacle.x, GROUND - 36, obstacle.width, 12);
  } else if (obstacle.kind === 'line') {
    ctx.strokeStyle = '#f6e5c1'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(obstacle.x, y); ctx.lineTo(obstacle.x + obstacle.width, y); ctx.stroke();
    for (let index = 0; index < 3; index += 1) {
      ctx.fillStyle = ['#d96f64', '#668ca0', '#e1c66c'][index]; ctx.fillRect(obstacle.x + 14 + index * 36, y + 3, 21, 23);
    }
    text(ctx, 'SLIDE', obstacle.x + obstacle.width / 2, y - 15, 11, '#fff0d0', 900, 'center');
  } else if (obstacle.kind === 'scarecrow') {
    const x = obstacle.x + obstacle.width / 2;
    ctx.strokeStyle = '#76543a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x, GROUND - 70);
    ctx.moveTo(x - 46, GROUND - 57); ctx.lineTo(x + 46, GROUND - 57); ctx.stroke();
    ellipse(ctx, x, GROUND - 83, 18, 18, '#bd7045'); ellipse(ctx, x, GROUND - 103, 27, 7, '#8b6038');
    ctx.fillStyle = '#8b6038'; ctx.fillRect(x - 9, GROUND - 116, 18, 14);
  } else if (obstacle.kind === 'mud') {
    ellipse(ctx, obstacle.x + obstacle.width / 2, GROUND - 4, obstacle.width / 2, 14, '#574534');
    ellipse(ctx, obstacle.x + obstacle.width / 2, GROUND - 8, obstacle.width / 2 - 15, 6, '#826b4b');
    text(ctx, 'MUD', obstacle.x + obstacle.width / 2, GROUND - 26, 12, '#fff1cf', 900, 'center');
  } else if (obstacle.kind === 'oven') drawOven(ctx, obstacle, state.time);
  else if (obstacle.kind === 'knife') drawKnife(ctx, obstacle, state);
  else if (obstacle.kind === 'rollingPin') {
    ctx.save(); ctx.translate(obstacle.x + obstacle.width / 2, GROUND - 17);
    ctx.rotate(Math.sin(state.time * 7 + obstacle.phase) * .22);
    box(ctx, -47, -13, 94, 26, 13, '#d7a76e', '#805839');
    ctx.fillStyle = '#91633f'; ctx.fillRect(-56, -5, 13, 10); ctx.fillRect(43, -5, 13, 10);
    ctx.restore();
  } else if (obstacle.kind === 'pot') {
    const ypot = obstacle.y + Math.sin(state.time * 3 + obstacle.phase) * 10;
    ctx.strokeStyle = '#514644'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(obstacle.x + obstacle.width / 2, ypot - 50);
    ctx.lineTo(obstacle.x + obstacle.width / 2, ypot - 19); ctx.stroke();
    ctx.fillStyle = '#a4a8a4'; ctx.beginPath(); ctx.arc(obstacle.x + obstacle.width / 2, ypot, 27, Math.PI, 0);
    ctx.lineTo(obstacle.x + obstacle.width / 2 + 27, ypot + 12); ctx.quadraticCurveTo(obstacle.x + obstacle.width / 2, ypot + 24, obstacle.x + obstacle.width / 2 - 27, ypot + 12); ctx.closePath(); ctx.fill();
  } else if (obstacle.kind === 'flyknife') {
    ctx.save(); ctx.translate(obstacle.x + obstacle.width / 2, obstacle.y + Math.sin(state.time * 2.5 + obstacle.phase) * 8);
    ctx.rotate(-.23); ctx.fillStyle = '#bfcbc6'; ctx.beginPath(); ctx.moveTo(-30, -5); ctx.lineTo(20, -5);
    ctx.lineTo(38, 0); ctx.lineTo(20, 6); ctx.lineTo(-30, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#76503a'; ctx.fillRect(-40, -7, 13, 15); ctx.restore();
  }
}

function drawHideSpot(ctx, spot) {
  if (spot.kind === 'haystack') {
    drawHay(ctx, spot.x, GROUND - spot.height, spot.width, spot.height);
    ellipse(ctx, spot.x + 30, GROUND - spot.height, 30, 20, '#e3b857');
    ellipse(ctx, spot.x + 81, GROUND - spot.height + 5, 27, 20, '#d4a348');
  } else {
    ctx.fillStyle = '#704632'; ctx.fillRect(spot.x + 9, GROUND - 48, 12, 48); ctx.fillRect(spot.x + spot.width - 21, GROUND - 48, 12, 48);
    box(ctx, spot.x, GROUND - spot.height, spot.width, 19, 5, '#9d6243', '#e0b173');
    ctx.fillStyle = '#d7a773'; ctx.fillRect(spot.x + 8, GROUND - spot.height + 5, spot.width - 16, 4);
  }
}

function drawPickup(ctx, pickup) {
  const y = pickup.y + Math.sin(pickup.phase) * 6;
  ctx.save(); ctx.translate(pickup.x, y);
  ctx.shadowColor = pickup.kind === 'gold' ? '#fff27a' : '#ffda72';
  ctx.shadowBlur = pickup.kind === 'gold' ? 22 : 10;
  if (pickup.kind === 'feather') {
    ctx.rotate(-.6); ctx.fillStyle = '#fff1c8'; ctx.beginPath(); ctx.moveTo(0, -19);
    ctx.quadraticCurveTo(20, -2, 0, 18); ctx.quadraticCurveTo(-13, 2, 0, -19); ctx.fill();
  } else {
    ctx.rotate(.55); box(ctx, -8, -17, 16, 34, 8, pickup.kind === 'gold' ? '#ffd84e' : '#e8b447');
    ctx.fillStyle = '#6e9a57'; ctx.beginPath(); ctx.ellipse(0, -20, 6, 3, -.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (pickup.kind === 'gold') text(ctx, '+150', pickup.x, y - 28, 12, '#fff2a1', 900, 'center');
}

function drawParticles(ctx, state) {
  for (const particle of state.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife); ellipse(ctx, particle.x, particle.y, particle.size, particle.size, particle.color);
  }
  ctx.globalAlpha = 1;
}

function drawHeart(ctx, x, y, filled) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1.05, 1.05);
  ctx.fillStyle = filled ? '#ef6254' : 'rgba(255,235,215,.27)';
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-25, -8, -14, -23, 0, -12);
  ctx.bezierCurveTo(14, -23, 25, -8, 0, 8); ctx.fill();
  if (filled) { ctx.strokeStyle = '#ffb080'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}

function drawHud(ctx, state) {
  box(ctx, 20, 18, 1240, 110, 20, 'rgba(47,35,48,.91)', 'rgba(255,223,174,.34)');
  text(ctx, 'WATTLE RUN', 46, 43, 17, C.gold, 950);
  text(ctx, `SCORE  ${Math.floor(state.score).toLocaleString()}`, 46, 79, 22, C.cream, 900);
  text(ctx, `BEST ${Math.floor(state.best).toLocaleString()}`, 248, 82, 13, '#d7c6bb', 700);
  text(ctx, 'FOREST GATE', 490, 38, 11, '#e9c9b0', 850, 'center');
  text(ctx, `${Math.ceil(Math.max(0, 1000 - state.distance))} m`, 490, 68, 23, C.cream, 950, 'center');
  box(ctx, 400, 99, 180, 8, 4, 'rgba(255,255,255,.2)');
  box(ctx, 400, 99, 180 * state.distance / 1000, 8, 4, '#f6c55f');
  for (let index = 0; index < 3; index += 1) drawHeart(ctx, 672 + index * 32, 54, index < state.lives);
  text(ctx, `${Math.round(state.speed * .055 * 3.6)} km/h`, 800, 52, 15, C.cream, 850);
  text(ctx, `CORN ${state.corn}`, 800, 88, 14, '#f5d477', 800);
  const stage = stageAt(state.distance);
  text(ctx, `${stage.number}  ${stage.name}`, 967, 39, 13, '#ffe0a2', 900);
  text(ctx, `${Math.floor(state.distance)} / 1000 m`, 967, 61, 11, '#e9d8c6', 750);
  text(ctx, 'GOBBLE', 1107, 43, 10, '#e7d2c0', 850);
  box(ctx, 1090, 55, 145, 17, 8, 'rgba(255,255,255,.16)');
  box(ctx, 1090, 55, 145 * state.gobble / 100, 8, 8, state.gobble >= 75 ? '#ffe277' : '#f2a854');
  text(ctx, state.gobble >= 100 ? 'BURST!' : `${Math.floor(state.gobble)}%`, 1162, 64, 10, '#493548', 900, 'center');

  const danger = Math.max(0, Math.min(1, 1 - (state.farmer.gap - 54) / 300));
  text(ctx, 'FARMER', 46, 153, 11, C.cream, 850);
  box(ctx, 108, 144, 210, 16, 8, 'rgba(45,32,37,.62)');
  box(ctx, 108, 144, 210 * danger, 16, 8, danger > .72 ? '#ed5c4d' : danger > .42 ? '#f2a253' : '#8db477');
  const mode = state.farmer.mode === 'SEARCH' ? 'SEARCHING...' : state.farmer.cornerWarning > 0 || state.farmer.gap < 82 ? 'TOO CLOSE!' : 'CHASE';
  text(ctx, mode, 332, 152, 12, state.farmer.mode === 'SEARCH' ? '#ffe38c' : '#fff0d4', 900);
  text(ctx, 'DANGER METER', 420, 152, 11, '#e4ccb9', 750);
  text(ctx, `STAGE ${stage.number}: ${stage.name}`, 1235, 152, 12, '#f8dfbe', 850, 'right');
  if (state.burst > 0) {
    ctx.save(); ctx.globalAlpha = .72 + Math.sin(state.time * 16) * .2;
    text(ctx, 'GOBBLE BURST!', 640, 191, 16, '#ffe982', 950, 'center'); ctx.restore();
  }
}

function drawHelp(ctx, state) {
  box(ctx, 232, 670, 816, 32, 15, 'rgba(46,34,46,.86)');
  const hiding = state.hidden ? 'JUMP / DOWN = SLIP AWAY' : state.hideSpot ? 'DOWN NEAR SPOT = HIDE' : 'DOWN NEAR HAYSTACK / TABLE = HIDE';
  text(ctx, `A SLOW   D SPRINT   SPACE / W JUMP   S / DOWN SLIDE   ${hiding}   P PAUSE  M MUTE`,
    640, 686, 11, '#fff0d7', 750, 'center');
}

function drawStageBanner(ctx, state) {
  if (state.stageBanner <= 0) return;
  const stage = stageAt(state.distance);
  const alpha = Math.min(1, state.stageBanner * 2);
  ctx.save(); ctx.globalAlpha = alpha;
  box(ctx, 360, 248, 560, 113, 24, 'rgba(42,29,43,.9)', 'rgba(255,224,160,.8)');
  text(ctx, stageBannerText(stage), 640, 285, 32, '#ffe08a', 1000, 'center');
  text(ctx, stage.flavor, 640, 326, 16, '#fff0d5', 700, 'center');
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(42,29,45,.28)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  box(ctx, 250, 96, 780, 535, 31, 'rgba(53,38,53,.9)', 'rgba(255,221,168,.62)');
  text(ctx, 'THE THANKSGIVING BREAKOUT', 640, 150, 20, '#f5c46b', 900, 'center');
  text(ctx, 'WATTLE RUN', 640, 207, 64, '#fff0d2', 1000, 'center');
  text(ctx, 'THE FARM IS NOT READY TO LET YOU GO', 640, 270, 17, '#e9c8b3', 750, 'center');
  box(ctx, 450, 337, 380, 58, 17, '#dc6952');
  text(ctx, 'SPACE  OR  CLICK TO ESCAPE', 640, 366, 18, '#fff3d4', 950, 'center');
  drawFarmer(ctx, { ...state, turkey: { x: 716, slide: 0 }, farmer: { ...state.farmer, mode: 'CHASE', gap: 190 } });
  drawTurkey(ctx, state, 640 + Math.sin(state.time * 1.6) * 6, 558 + Math.sin(state.time * 3) * 3, .72, true);
  text(ctx, 'A / D SET THE PACE     W / SPACE JUMP     S / DOWN SLIDE OR HIDE', 640, 586, 12, '#f5dfc9', 650, 'center');
  text(ctx, `BEST SCORE  ${Math.floor(state.best).toLocaleString()}     P PAUSE     M MUTE     R RESTART`, 640, 610, 12, '#f5cb6b', 800, 'center');
}

function drawGate(ctx) {
  ctx.fillStyle = '#4b6348'; ctx.fillRect(72, 300, 28, 270); ctx.fillRect(1180, 300, 28, 270); ctx.fillRect(72, 290, 1136, 32);
  ctx.fillStyle = '#f2d292'; ctx.fillRect(90, 317, 10, 238); ctx.fillRect(1180, 317, 10, 238);
  text(ctx, 'THE WOODS', 640, 282, 17, '#f6e2b4', 950, 'center');
  for (let index = 0; index < 7; index += 1) {
    const x = 150 + index * 165; ctx.fillStyle = '#385447'; ctx.beginPath();
    ctx.moveTo(x - 75, GROUND); ctx.lineTo(x, 316); ctx.lineTo(x + 75, GROUND); ctx.closePath(); ctx.fill();
  }
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(36,26,41,.75)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  box(ctx, 338, 83, 604, 572, 30, 'rgba(57,41,53,.96)', 'rgba(255,219,160,.56)');
  const escaped = state.screen === 'escaped';
  text(ctx, escaped ? 'YOU MADE IT!' : 'CAUGHT!', 640, 140, 45, escaped ? '#ffe08a' : '#ff8b70', 1000, 'center');
  if (escaped) {
    ctx.save(); ctx.translate(640, 208); ctx.rotate(-.08); box(ctx, -108, -29, 216, 58, 11, '#d75048');
    text(ctx, 'PARDON!', 0, 0, 31, '#fff1d2', 1000, 'center'); ctx.restore();
    text(ctx, 'A feathered blur disappears into the pines.', 640, 258, 15, '#e8d0bc', 650, 'center');
  } else {
    text(ctx, 'Thanksgiving dinner was almost ready...', 640, 246, 17, '#e8cbbb', 650, 'center');
    drawFarmer(ctx, { ...state, turkey: { x: 665, slide: 0 }, farmer: { ...state.farmer, mode: 'CHASE', gap: 24 } });
  }
  const elapsed = Math.floor(state.elapsed);
  const runTime = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
  text(ctx, `FINAL SCORE   ${Math.floor(state.score).toLocaleString()}`, 640, 321, 25, '#fff1d4', 950, 'center');
  text(ctx, `DISTANCE   ${Math.floor(state.distance)} m`, 640, 359, 16, '#e9d2bc', 750, 'center');
  text(ctx, `CORN COLLECTED   ${state.corn}`, 640, 391, 16, '#e9d2bc', 750, 'center');
  text(ctx, `TIME   ${runTime}`, 640, 423, 16, '#e9d2bc', 750, 'center');
  text(ctx, `BEST   ${Math.floor(state.best).toLocaleString()}`, 640, 455, 16, '#f4cd76', 800, 'center');
  box(ctx, 484, 492, 312, 61, 18, '#dd6852');
  text(ctx, 'PLAY AGAIN', 640, 522, 21, '#fff3d4', 950, 'center');
  text(ctx, 'CLICK OR PRESS R', 640, 591, 12, '#d8c5b8', 800, 'center');
}

export function render(ctx, state, width = WIDTH, height = HEIGHT) {
  ctx.save();
  ctx.setTransform(width / WIDTH, 0, 0, height / HEIGHT, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  if (state.shake > 0) ctx.translate(Math.sin(state.time * 51) * state.shake, Math.cos(state.time * 43) * state.shake * .5);
  drawBackdrop(ctx, state);
  if (state.distance >= 998 && (state.screen === 'play' || state.screen === 'escaped')) drawGate(ctx);
  for (const spot of state.hidingSpots) if (spot.active) drawHideSpot(ctx, spot);
  for (const obstacle of state.obstacles) if (obstacle.active) drawObstacle(ctx, obstacle, state);
  for (const pickup of state.pickups) if (pickup.active) drawPickup(ctx, pickup);
  drawFarmer(ctx, state);
  if (!state.hidden) drawTurkey(ctx, state);
  else if (state.hideSpot) {
    ctx.save(); ctx.globalAlpha = .9;
    for (let feather = 0; feather < 3; feather += 1) {
      ctx.fillStyle = ['#d58a48', '#bd6843', '#e7b257'][feather];
      ctx.beginPath(); ctx.ellipse(state.hideSpot.x + state.hideSpot.width / 2 + feather * 8, GROUND - state.hideSpot.height + 4,
        5, 15, -.5 + feather * .25, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  drawParticles(ctx, state);
  if (state.flash > 0) { ctx.fillStyle = `rgba(255,242,220,${state.flash * .55})`; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
  if (state.screen === 'play') {
    drawHud(ctx, state);
    drawHelp(ctx, state);
    if (state.hideSpot && !state.hidden) {
      box(ctx, TURKEY_X - 62, 445, 174, 31, 13, 'rgba(47,35,48,.85)');
      text(ctx, 'DOWN TO HIDE', TURKEY_X + 25, 461, 13, '#ffe38c', 900, 'center');
    } else if (state.hidden) {
      box(ctx, 420, 438, 440, 34, 15, 'rgba(47,35,48,.9)');
      text(ctx, 'FARMER SEARCHING - JUMP / DOWN TO SLIP OUT!', 640, 455, 13, '#ffe38c', 900, 'center');
    }
    drawStageBanner(ctx, state);
    if (state.paused) {
      ctx.fillStyle = 'rgba(39,28,41,.66)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
      text(ctx, 'PAUSED', WIDTH / 2, HEIGHT / 2 - 8, 54, '#fff0d3', 950, 'center');
      text(ctx, 'PRESS P TO KEEP RUNNING', WIDTH / 2, HEIGHT / 2 + 44, 15, '#f4d0a9', 750, 'center');
    }
  } else if (state.screen === 'title') drawTitle(ctx, state);
  else drawEnd(ctx, state);
  if (state.muted) text(ctx, 'MUTED', 1225, 191, 11, '#fff0d3', 800, 'right');
  ctx.restore();
}

export function statusMessage(state) {
  if (state.screen === 'title') return 'Wattle Run. Press space or click to start.';
  if (state.screen === 'escaped') return `Escaped! Final score ${Math.floor(state.score)}.`;
  if (state.screen === 'caught') return `Caught. Final score ${Math.floor(state.score)}.`;
  const mode = state.farmer.mode === 'SEARCH' ? 'Farmer searching.' : 'Farmer chasing.';
  return `${Math.floor(state.distance)} metres. ${state.lives} lives. ${mode}`;
}

export function isRestartButton(x, y) {
  return x >= 484 && x <= 796 && y >= 492 && y <= 553;
}

export function isTitleButton(x, y) {
  return x >= 430 && x <= 850 && y >= 337 && y <= 395;
}
