// Offline Web Audio gentle sound effects for children's learning feedback

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType, gainPeak: number, delay = 0): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 'sine', 0.16, 0);
  playTone(659.25, 0.16, 'sine', 0.16, 0.09);
  playTone(783.99, 0.24, 'triangle', 0.15, 0.18);
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(280, 0.18, 'sine', 0.12, 0);
  playTone(230, 0.24, 'sine', 0.11, 0.12);
}

export function playCelebrationSound(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.24, 'triangle', 0.16, idx * 0.1);
  });
}

export function playTapSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 0.06, 'sine', 0.07, 0);
}
