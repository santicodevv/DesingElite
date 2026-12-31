export interface MusicPlaybackState {
  playing: boolean;
  volume: number; // 0..100
  muted: boolean;
}

const VOLUME_KEY = 'disenos_elite_music_volume';
const PLAYING_KEY = 'disenos_elite_music_playing';

let playbackState: MusicPlaybackState = {
  playing: (() => {
    try {
      return sessionStorage.getItem(PLAYING_KEY) === '1';
    } catch {
      return false;
    }
  })(),
  volume: (() => {
    try {
      const raw = localStorage.getItem(VOLUME_KEY);
      if (raw === null) return 50;
      const saved = Number(raw);
      return Number.isFinite(saved) && saved >= 0 && saved <= 100 ? saved : 50;
    } catch {
      return 50;
    }
  })(),
  muted: false,
};

function emitPlayback() {
  window.dispatchEvent(new Event('intro-music-state'));
}

export function extractYouTubeId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      return parsed.pathname.slice(1).split('/')[0] || null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.pathname.replace('/embed/', '').split('/')[0] || null;
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        return parsed.pathname.replace('/shorts/', '').split('/')[0] || null;
      }
      return parsed.searchParams.get('v');
    }
  } catch {
    // ignore
  }
  return null;
}

export function getMusicPlayback(): MusicPlaybackState {
  return playbackState;
}

export function setMusicPlaying(playing: boolean): void {
  playbackState = { ...playbackState, playing };
  try {
    sessionStorage.setItem(PLAYING_KEY, playing ? '1' : '0');
  } catch {
    // ignore
  }
  emitPlayback();
}

export function setMusicVolume(volume: number): void {
  const clamped = Math.max(0, Math.min(100, Math.round(volume)));
  playbackState = { ...playbackState, volume: clamped, muted: clamped === 0 ? true : false };
  try {
    localStorage.setItem(VOLUME_KEY, String(clamped));
  } catch {
    // ignore
  }
  emitPlayback();
}

export function toggleMusicMute(): void {
  playbackState = { ...playbackState, muted: !playbackState.muted };
  emitPlayback();
}
