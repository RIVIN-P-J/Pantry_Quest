let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.1, type = 'sine', delay = 0, volume = 0.08) {
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playGameSound(kind = 'pop', enabled = true) {
  if (!enabled) return;
  try {
    if (kind === 'pop') {
      playTone(520, 0.07, 'triangle', 0, 0.07);
    } else if (kind === 'door') {
      playTone(300, 0.09, 'sine', 0, 0.06);
      playTone(420, 0.1, 'sine', 0.06, 0.05);
    } else if (kind === 'freeze') {
      playTone(680, 0.08, 'sine', 0, 0.06);
      playTone(960, 0.14, 'triangle', 0.07, 0.06);
    } else if (kind === 'rescue') {
      playTone(523.25, 0.09, 'triangle', 0, 0.08);
      playTone(659.25, 0.09, 'triangle', 0.07, 0.08);
      playTone(783.99, 0.16, 'triangle', 0.14, 0.09);
    } else if (kind === 'levelup') {
      playTone(523.25, 0.1, 'triangle', 0, 0.09);
      playTone(659.25, 0.1, 'triangle', 0.08, 0.09);
      playTone(783.99, 0.1, 'triangle', 0.16, 0.09);
      playTone(1046.5, 0.25, 'triangle', 0.24, 0.1);
    } else if (kind === 'error') {
      playTone(240, 0.12, 'sawtooth', 0, 0.04);
    }
  } catch {
    // Ignore audio context restriction errors
  }
}
