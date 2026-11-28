export function createAudio() {
  let context = null;
  let muted = false;
  let musicTimer = 0;
  let note = 0;

  function getContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, duration, waveform = 'sine', volume = .06, slideTo = frequency, delay = 0) {
    const audio = getContext();
    if (!audio || muted) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + delay;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), start + duration);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .018);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(start); oscillator.stop(start + duration + .02);
  }

  function play(name) {
    if (muted) return;
    if (name === 'jump') { tone(270, .19, 'triangle', .08, 620); tone(420, .12, 'sine', .035, 780, .05); }
    else if (name === 'slide') tone(210, .22, 'sawtooth', .035, 110);
    else if (name === 'land') tone(125, .1, 'triangle', .045, 82);
    else if (name === 'hide') tone(250, .19, 'triangle', .04, 130);
    else if (name === 'unhide') { tone(340, .15, 'triangle', .05, 620); tone(520, .2, 'sine', .03, 820, .08); }
    else if (name === 'corn') { tone(670, .12, 'sine', .055, 900); tone(940, .18, 'triangle', .04, 1180, .08); }
    else if (name === 'feather') { tone(880, .18, 'sine', .035, 1240); tone(1170, .21, 'sine', .03, 1470, .08); }
    else if (name === 'gobble') { tone(430, .32, 'sawtooth', .09, 155); tone(360, .27, 'triangle', .07, 125, .24); tone(520, .36, 'sawtooth', .07, 185, .5); }
    else if (name === 'thud') tone(115, .18, 'triangle', .07, 55);
    else if (name === 'mud') tone(170, .24, 'sine', .025, 92);
    else if (name === 'oven-hit' || name === 'knife-hit' || name === 'hurt') {
      tone(280, .25, 'square', .08, 65); tone(170, .28, 'sawtooth', .055, 48, .1);
    } else if (name === 'farmer') { tone(95, .3, 'triangle', .1, 52); tone(170, .16, 'sawtooth', .055, 75, .12); }
    else if (name === 'stage') { tone(390, .18, 'triangle', .055, 560); tone(570, .25, 'triangle', .05, 740, .12); }
    else if (name === 'escaped') {
      tone(523, .35, 'triangle', .06); tone(659, .35, 'triangle', .06, 659, .15);
      tone(784, .55, 'triangle', .07, 784, .3); tone(1046, .7, 'sine', .055, 1046, .52);
    } else if (name === 'caught') { tone(240, .45, 'triangle', .07, 130); tone(180, .6, 'sine', .055, 65, .25); }
    else if (name === 'start') { tone(440, .12, 'triangle', .06, 590); tone(660, .18, 'triangle', .05, 780, .12); }
  }

  function tick(playing) {
    if (muted || !playing) {
      if (musicTimer) window.clearInterval(musicTimer);
      musicTimer = 0;
      return;
    }
    getContext();
    if (!musicTimer) {
      const notes = [196, 247, 294, 247, 220, 262, 330, 262];
      musicTimer = window.setInterval(() => {
        tone(notes[note % notes.length], .46, 'triangle', .014, notes[note % notes.length] * 1.01);
        note += 1;
      }, 520);
    }
  }

  return {
    play,
    tick,
    toggle() {
      muted = !muted;
      if (muted) tick(false);
      return muted;
    },
  };
}
