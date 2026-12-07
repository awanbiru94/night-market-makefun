// Sound, synthesized only: no audio file is loaded, every note is a
// WebAudio oscillator, so the game stays silent on disk and still hums.
// The context starts on the first gesture, as browsers require.

let context = null;

function audio() {
  try {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function tone(freq, start, length, type, gainValue) {
  const ctx = audio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ctx.currentTime + start;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.05);
  } catch {
    // A browser that refuses sound still plays the game.
  }
}

/** A soft footstep tick while Mira walks. */
export function playStep() {
  tone(180 + Math.random() * 40, 0, 0.07, 'triangle', 0.04);
}

/** A bright coin chime when something is found. */
export function playPickup() {
  tone(880, 0, 0.16, 'sine', 0.12);
  tone(1318, 0.07, 0.22, 'sine', 0.1);
}

/** A warm two-note murmur for a trade. */
export function playTrade() {
  tone(523, 0, 0.2, 'triangle', 0.1);
  tone(659, 0.1, 0.24, 'triangle', 0.1);
  tone(784, 0.2, 0.3, 'sine', 0.08);
}

/** A low wooden knock when a door stays shut. */
export function playDenied() {
  tone(140, 0, 0.18, 'square', 0.05);
}

/** The midnight-bell melody when the recipe comes home. */
export function playWin() {
  const notes = [523, 659, 784, 1046, 784, 1046];
  notes.forEach((freq, index) => tone(freq, index * 0.16, 0.34, 'sine', 0.12));
  tone(261, 0, 1.4, 'triangle', 0.05);
}
