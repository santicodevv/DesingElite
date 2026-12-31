/**
 * Sintetizador ligero de efectos de sonido UI usando Web Audio API (sin archivos externos).
 */
let audioCtx: AudioContext | null = null;
const SOUND_KEY = 'disenos_elite_sound';

export function isSoundEnabled(): boolean {
  try {
    return sessionStorage.getItem(SOUND_KEY) !== 'muted';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    sessionStorage.setItem(SOUND_KEY, enabled ? 'on' : 'muted');
  } catch {
    // ignore
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.12,
  delay = 0,
) {
  if (!isSoundEnabled()) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Sonido al comprar, obtener o agregar al carrito. */
export function playSuccessSound() {
  tone(587.33, 659.25, 0.11, 'triangle', 0.12, 0);
  tone(880, 1046.5, 0.18, 'sine', 0.13, 0.08);
}

/** Sonido al eliminar un producto o vaciar el carrito. */
export function playDeleteSound() {
  tone(380, 165, 0.15, 'triangle', 0.13, 0);
}

/** Sonido de notificación general. */
export function playNotifySound() {
  tone(740, 880, 0.14, 'sine', 0.1, 0);
}

/** Sonido suave de alerta o error. */
export function playErrorSound() {
  tone(240, 180, 0.12, 'sawtooth', 0.06, 0);
  tone(190, 140, 0.14, 'sawtooth', 0.05, 0.11);
}

/** Acorde futurista de entrada al activar el sonido. */
export function playIntroSound() {
  setSoundEnabled(true);
  tone(220, 330, 0.35, 'sine', 0.1, 0);
  tone(440, 554.37, 0.4, 'triangle', 0.09, 0.06);
  tone(659.25, 880, 0.55, 'sine', 0.1, 0.14);
}
