import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../lib/axios';
import { useSiteStore } from '../lib/siteStore';
import {
  extractYouTubeId,
  getMusicPlayback,
  type MusicPlaybackState,
} from '../lib/musicStore';

export default function BackgroundMusicPlayer() {
  const config = useSiteStore((s) => s.music);
  const [playback, setPlayback] = useState<MusicPlaybackState>(() => getMusicPlayback());
  const [blob, setBlob] = useState<{ from: string; url: string } | null>(null);
  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const ytRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const onState = () => setPlayback(getMusicPlayback());
    window.addEventListener('intro-music-state', onState);
    return () => window.removeEventListener('intro-music-state', onState);
  }, []);

  // El archivo subido se descarga solo si el visitante quiere música
  const fileUrl = config.type === 'file' ? config.url : null;
  const [wanted, setWanted] = useState(playback.playing);
  if (playback.playing && !wanted) setWanted(true);

  useEffect(() => {
    if (!fileUrl || !wanted) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    api
      .get(fileUrl, { responseType: 'blob' })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setBlob({ from: fileUrl, url: objectUrl });
      })
      .catch((err) => console.error('Error al cargar la música:', err));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fileUrl, wanted]);

  const ytId = config.type === 'youtube' ? extractYouTubeId(config.url) : null;
  const mediaSrc =
    config.type === 'url' ? config.url : fileUrl && blob?.from === fileUrl ? blob.url : null;

  const syncYouTube = useCallback((state: MusicPlaybackState) => {
    const win = ytRef.current?.contentWindow;
    if (!win) return;
    const send = (func: string, args: unknown[] = []) => {
      win.postMessage(JSON.stringify({ event: 'command', func, args }), 'https://www.youtube.com');
    };
    send('setVolume', [state.muted ? 0 : state.volume]);
    send(state.muted ? 'mute' : 'unMute');
    send(state.playing ? 'playVideo' : 'pauseVideo');
  }, []);

  // Sync HTML5 media (<video> supports both .mp4 and .mp3/.wav/.ogg)
  useEffect(() => {
    const el = mediaRef.current;
    if (!el || !mediaSrc) return;
    el.volume = playback.muted ? 0 : playback.volume / 100;
    el.muted = playback.muted;

    if (!playback.playing) {
      el.pause();
      return;
    }

    el.play().catch(() => {});
  }, [mediaSrc, playback]);

  // Sync YouTube IFrame via postMessage
  useEffect(() => {
    if (!ytId) return;
    syncYouTube(playback);
  }, [ytId, playback, syncYouTube]);

  // Tras recargar (F5), el navegador bloquea autoplay con audio hasta el primer clic o tecla:
  // reintentar automáticamente tanto HTML5 como YouTube en la primera interacción.
  useEffect(() => {
    if (!playback.playing) return;

    const unlock = () => {
      const current = getMusicPlayback();
      if (!current.playing) return;

      const el = mediaRef.current;
      if (el && mediaSrc && el.paused) {
        el.volume = current.muted ? 0 : current.volume / 100;
        el.muted = current.muted;
        el.play().catch(() => {});
      }

      if (ytId) {
        syncYouTube(current);
      }
    };

    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [playback.playing, mediaSrc, ytId, syncYouTube]);

  if (ytId && wanted) {
    // La dirección no depende de si suena o está en pausa: si cambiara, el video se recargaría desde cero
    return (
      <iframe
        ref={ytRef}
        key={ytId}
        title="Música de inicio"
        src={`https://www.youtube.com/embed/${ytId}?enablejsapi=1&autoplay=1&loop=1&playlist=${ytId}&controls=0`}
        allow="autoplay; encrypted-media"
        tabIndex={-1}
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none"
        onLoad={() => syncYouTube(getMusicPlayback())}
      />
    );
  }

  if (mediaSrc) {
    return (
      <video
        ref={mediaRef}
        key={mediaSrc}
        src={mediaSrc}
        preload="none"
        loop
        playsInline
        className="fixed -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none"
      />
    );
  }

  return null;
}
