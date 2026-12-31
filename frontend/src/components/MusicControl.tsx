import { useEffect, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useSiteStore } from '../lib/siteStore';
import {
  getMusicPlayback,
  setMusicPlaying,
  setMusicVolume,
  toggleMusicMute,
  type MusicPlaybackState,
} from '../lib/musicStore';

export default function MusicControl() {
  const [playback, setPlayback] = useState<MusicPlaybackState>(() => getMusicPlayback());

  useEffect(() => {
    const onState = () => setPlayback(getMusicPlayback());
    window.addEventListener('intro-music-state', onState);
    return () => {
      window.removeEventListener('intro-music-state', onState);
    };
  }, []);

  const hasMusic = useSiteStore((s) => s.music.type !== 'none');
  if (!hasMusic) return null;

  const effectiveVol = playback.muted ? 0 : playback.volume;

  return (
    <div className="music-control relative pointer-events-auto shrink-0">
      <div
        className="h-[54px] px-2 sm:px-3 flex items-center gap-2 rounded-[14px] border border-white/10 bg-[rgba(7,12,9,0.86)] backdrop-blur-md shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
        style={{ outline: '1px dashed rgba(29, 153, 128, 0.22)', outlineOffset: '4px' }}
      >
        <button
          type="button"
          onClick={() => setMusicPlaying(!playback.playing)}
          title={playback.playing ? 'Pausar música' : 'Reproducir música'}
          className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all cursor-pointer shrink-0 ${
            playback.playing
              ? 'bg-[#1D9980]/20 text-[#28b89b] border border-[#1D9980]/40 shadow-[0_0_12px_rgba(29,153,128,0.3)]'
              : 'bg-white/[0.04] hover:bg-white/[0.09] text-white/70 hover:text-white border border-white/[0.08]'
          }`}
        >
          {playback.playing ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleMusicMute}
          title={playback.muted || effectiveVol === 0 ? 'Activar sonido' : 'Silenciar'}
          className="w-9 h-9 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-white/70 hover:text-white hidden sm:flex items-center justify-center transition-all cursor-pointer shrink-0"
        >
          {effectiveVol === 0 ? (
            <VolumeX className="w-4 h-4 text-white/50" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#28b89b]" />
          )}
        </button>

        <div className="hidden sm:flex items-center gap-2 pl-0.5 pr-1">
          <input
            type="range"
            min={0}
            max={100}
            value={effectiveVol}
            onChange={(e) => setMusicVolume(Number(e.target.value))}
            aria-label="Volumen de música"
            className="w-20 accent-[#1D9980] cursor-pointer h-1.5 bg-white/10 rounded-lg"
          />
          <span className="text-[11px] font-bold text-[#28b89b] w-8 text-right font-['Oxanium',sans-serif]">
            {effectiveVol}%
          </span>
        </div>
      </div>
    </div>
  );
}
