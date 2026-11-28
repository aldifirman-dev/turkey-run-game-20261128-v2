import { HEIGHT, STEP, WIDTH } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { isRestartButton, isTitleButton, render, statusMessage } from './render.js';
import { stageShot } from './shots.js';
import { enterHide, createState, jumpTurkey, slideTurkey, startRun, updateState } from './state.js';
import { seededRandom } from './random.js';

const canvas = document.querySelector('#game');
const status = document.querySelector('#status');
const context = canvas.getContext('2d', { alpha: false });
const input = createInput(canvas);
const audio = createAudio();
const query = new URLSearchParams(location.search);
const shot = query.get('shot');
const screenshotMode = ['start', 'play', 'chase', 'end'].includes(shot);
const shotSeed = Number.parseInt(query.get('seed') || '1', 10) || 1;
const state = screenshotMode ? stageShot(shot, shotSeed) : createState(seededRandom(Date.now()));
let previousTime = 0;
let accumulator = 0;
let frameCount = 0;

function resize() {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}

function handleEvents() {
  for (const event of state.events) audio.play(event);
}

function begin() {
  startRun(state);
  audio.play('start');
  accumulator = 0;
}

function frame(timestamp) {
  if (!previousTime) previousTime = timestamp;
  const delta = Math.min(.05, (timestamp - previousTime) / 1000);
  previousTime = timestamp;
  if (screenshotMode) {
    render(context, state, canvas.width, canvas.height);
    requestAnimationFrame(frame);
    return;
  }

  if (input.take('m')) {
    state.muted = audio.toggle();
  }
  if (input.take('p') && state.screen === 'play') state.paused = !state.paused;
  const click = input.takeClick();

  if (state.screen === 'title' && (input.take('space', 'arrowup', 'w', 'enter') || click && isTitleButton(click.x, click.y))) {
    begin();
  } else if ((state.screen === 'escaped' || state.screen === 'caught') &&
    (input.take('r', 'space', 'enter') || click && isRestartButton(click.x, click.y))) {
    begin();
  } else if (state.screen === 'play') {
    if (input.take('r')) {
      begin();
    } else if (!state.paused) {
      if (click && jumpTurkey(state)) audio.play(state.events[state.events.length - 1]);
      if (input.take('space', 'arrowup', 'w') && jumpTurkey(state)) audio.play(state.events[state.events.length - 1]);
      if (input.take('arrowdown', 's')) {
        const acted = state.hidden ? jumpTurkey(state) : state.hideSpot ? enterHide(state) : slideTurkey(state);
        if (acted) audio.play(state.events[state.events.length - 1]);
      }
    }
  }

  accumulator += delta;
  while (accumulator >= STEP) {
    updateState(state, STEP, {
      left: input.held('arrowleft', 'a'),
      right: input.held('arrowright', 'd'),
    });
    handleEvents();
    accumulator -= STEP;
  }
  audio.tick(state.screen === 'play' && !state.paused);
  render(context, state, canvas.width, canvas.height);
  frameCount += 1;
  if (frameCount % 20 === 0) status.textContent = statusMessage(state);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
status.textContent = statusMessage(state);
requestAnimationFrame(frame);
