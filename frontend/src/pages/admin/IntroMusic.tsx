import { useEffect, useState } from 'react';
import {
  Music,
  Link2,
  Upload,
  Save,
  Trash2,
  Play,
  Pause,
  Volume2,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  extractYouTubeId,
  getMusicPlayback,
  setMusicPlaying,
  setMusicVolume,
  type MusicPlaybackState,
} from '../../lib/musicStore';
import { errorMessage, MAX_MUSIC_MB, saveSite, uploadMusic, useSiteStore } from '../../lib/siteStore';
import { playDeleteSound, playErrorSound, playSuccessSound } from '../../lib/sounds';
import SiteStatus from '../../components/admin/SiteStatus';

export default function AdminIntroMusic() {
  const config = useSiteStore((s) => s.music);
  const status = useSiteStore((s) => s.status);
  const [playback, setPlayback] = useState<MusicPlaybackState>(() => getMusicPlayback());
  const [chosenMode, setMode] = useState<'url' | 'file' | null>(null);
  const [draft, setDraft] = useState<string | null>(null); // null = sin tocar
  const [saving, setSaving] = useState(false);

  const mode = chosenMode ?? (config.type === 'file' ? 'file' : 'url');
  const urlInput = draft ?? (config.type === 'file' ? '' : config.url);

  useEffect(() => {
    const onState = () => setPlayback(getMusicPlayback());
    window.addEventListener('intro-music-state', onState);
    return () => window.removeEventListener('intro-music-state', onState);
  }, []);

  const run = async (action: () => Promise<void>, message: string, sound: () => void) => {
    setSaving(true);
    try {
      await action();
      setDraft(null);
      sound();
      toast.success(message);
    } catch (err) {
      playErrorSound();
      toast.error(errorMessage(err, 'No se pudo guardar la música. Inténtalo de nuevo.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const url = urlInput.trim();
    if (!url) {
      toast.error('Pega un enlace de YouTube o de un audio');
      return;
    }
    run(() => saveSite({ music_url: url }), 'Música de inicio guardada', playSuccessSound);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite volver a elegir el mismo archivo
    if (!file) return;
    if (file.size > MAX_MUSIC_MB * 1024 * 1024) {
      playErrorSound();
      toast.error(`El archivo pesa más de ${MAX_MUSIC_MB} MB. Usa un MP3 o un enlace de YouTube.`);
      return;
    }
    run(() => uploadMusic(file), `"${file.name}" es la nueva música de inicio`, playSuccessSound);
  };

  const handleClear = () =>
    run(
      async () => {
        await saveSite({ music_url: '' });
        setMusicPlaying(false);
      },
      'Música de inicio eliminada',
      playDeleteSound,
    );

  if (status !== 'ready') return <SiteStatus status={status} />;

  const ytId = config.type === 'youtube' ? extractYouTubeId(config.url) : null;

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Music className="w-5 h-5 text-[#1D9980]" />
            Música de inicio
          </h1>
          <p className="text-white/40 text-sm mt-0.5">
            Configura la música que sonará cuando el usuario elija "Entrar con sonido"
          </p>
        </div>

        {config.type !== 'none' && (
          <button
            type="button"
            onClick={handleClear}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-400 text-xs font-medium transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Quitar música
          </button>
        )}
      </div>

      {/* Card principal */}
      <div className="bg-[rgba(255,255,255,0.03)] backdrop-blur-md border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
        {/* Selector de modo */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
              mode === 'url'
                ? 'bg-[#1D9980]/15 border-[#1D9980]/50 text-white'
                : 'bg-white/[0.02] border-white/[0.07] text-white/50 hover:text-white'
            }`}
          >
            <Link2 className="w-4 h-4 text-[#28b89b]" />
            Link de YouTube / URL
          </button>

          <button
            type="button"
            onClick={() => setMode('file')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
              mode === 'file'
                ? 'bg-[#1D9980]/15 border-[#1D9980]/50 text-white'
                : 'bg-white/[0.02] border-white/[0.07] text-white/50 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4 text-[#28b89b]" />
            Subir MP4 / MP3
          </button>
        </div>

        {mode === 'url' ? (
          <form onSubmit={handleSaveUrl} className="space-y-3">
            <label className="text-white/65 text-xs font-medium block">
              Pega el enlace de YouTube o URL directa (.mp3 / .mp4)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... o enlace .mp3/.mp4"
                className="flex-1 bg-[#0a0a0f] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white/90 placeholder-white/25 focus:outline-none focus:border-[#1D9980]/60 transition-all"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1D9980] hover:bg-[#28b89b] text-white font-semibold text-sm transition-all shadow-lg shadow-[#1D9980]/25 shrink-0"
              >
                <Save className="w-4 h-4" />
                Guardar música
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <label className="text-white/65 text-xs font-medium block">
              Sube un archivo desde tu PC (.mp4, .mp3, .wav, .ogg)
            </label>
            <label className="flex flex-col items-center justify-center gap-2 py-8 px-4 rounded-xl border border-dashed border-[#1D9980]/40 bg-[#1D9980]/5 hover:bg-[#1D9980]/10 transition-all cursor-pointer text-center">
              <Upload className="w-7 h-7 text-[#28b89b]" />
              <span className="text-sm font-medium text-white/85">
                {saving
                  ? 'Subiendo archivo...'
                  : 'Haz clic para seleccionar tu archivo MP4 o MP3'}
              </span>
              <span className="text-xs text-white/40">
                Máximo {MAX_MUSIC_MB} MB. Sonará a los visitantes que elijan entrar con sonido.
              </span>
              <input
                type="file"
                disabled={saving}
                accept="audio/*,video/mp4,video/webm,.mp3,.mp4,.wav,.ogg,.m4a"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        )}

        {/* Estado actual y control de prueba */}
        <div className="pt-4 border-t border-white/[0.06] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className={`w-4 h-4 ${
                  config.type !== 'none' ? 'text-[#28b89b]' : 'text-white/25'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-white">
                  {config.type !== 'none'
                    ? config.fileName || 'Música configurada'
                    : 'No hay música configurada'}
                </p>
                <p className="text-xs text-white/40">
                  {config.type === 'youtube'
                    ? 'Fuente: YouTube'
                    : config.type === 'file'
                    ? 'Fuente: Archivo subido'
                    : config.type === 'url'
                    ? 'Fuente: Enlace directo'
                    : 'Sube un MP4/MP3 o pega un link de YouTube arriba'}
                </p>
              </div>
            </div>

            {config.type !== 'none' && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#28b89b]" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={playback.muted ? 0 : playback.volume}
                    onChange={(e) => setMusicVolume(Number(e.target.value))}
                    className="w-24 accent-[#1D9980] cursor-pointer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setMusicPlaying(!playback.playing)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1D9980]/15 hover:bg-[#1D9980]/25 border border-[#1D9980]/40 text-[#28b89b] text-xs font-bold uppercase tracking-wider transition-all"
                >
                  {playback.playing ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> Pausar
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Probar
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {ytId && (
            <div className="rounded-xl overflow-hidden border border-white/10 bg-black/50 aspect-video max-h-56">
              <iframe
                src={`https://www.youtube.com/embed/${ytId}?rel=0`}
                title="Vista previa música"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                className="w-full h-full border-0"
              />
            </div>
          )}


          {config.type === 'url' && config.url && (
            <audio src={config.url} controls className="w-full" />
          )}
        </div>
      </div>
    </div>
  );
}
