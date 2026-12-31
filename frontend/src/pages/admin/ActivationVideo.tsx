import { useState } from 'react';
import { Video, Save, RotateCcw, ExternalLink, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import { DEFAULT_ACTIVATION_VIDEO, isDirectVideoFile, toEmbedVideoUrl } from '../../lib/videoStore';
import { errorMessage, saveSite, useSiteStore } from '../../lib/siteStore';
import { playDeleteSound, playErrorSound, playSuccessSound } from '../../lib/sounds';
import SiteStatus from '../../components/admin/SiteStatus';

export default function AdminActivationVideo() {
  const savedUrl = useSiteStore((s) => s.activationVideo);
  const status = useSiteStore((s) => s.status);
  const [draft, setDraft] = useState<string | null>(null); // null = sin tocar
  const [saving, setSaving] = useState(false);

  const inputUrl = draft ?? savedUrl;
  const previewSource = inputUrl.trim() || savedUrl || DEFAULT_ACTIVATION_VIDEO;
  const isDirect = isDirectVideoFile(previewSource);
  const embedUrl = toEmbedVideoUrl(previewSource);

  const save = async (url: string, message: string, sound: () => void) => {
    setSaving(true);
    try {
      await saveSite({ activation_video: url });
      setDraft(null);
      sound();
      toast.success(message);
    } catch (err) {
      playErrorSound();
      toast.error(errorMessage(err, 'No se pudo guardar el video. Inténtalo de nuevo.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputUrl.trim();
    if (!trimmed) {
      toast.error('Pega el enlace del video');
      return;
    }
    save(trimmed, 'Video de activación actualizado', playSuccessSound);
  };

  const handleReset = () => save('', 'Se muestra el video predeterminado', playDeleteSound);

  if (status !== 'ready') return <SiteStatus status={status} />;

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Video className="w-5 h-5 text-[#1D9980]" />
            Cómo activar tu script
          </h1>
          <p className="text-white/40 text-sm mt-0.5">
            Cambia el video tutorial que se muestra en el panel de usuario
          </p>
        </div>

        {savedUrl && (
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/75 text-xs font-medium transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#1D9980]" />
            Usar video predeterminado
          </button>
        )}
      </div>

      {/* Card principal */}
      <div className="bg-[rgba(255,255,255,0.03)] backdrop-blur-md border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-white/70 text-xs font-medium mb-2 block">
              Enlace del video (YouTube, Vimeo, Google Drive, MP4 u otro navegador)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="url"
                value={inputUrl}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... o enlace de video"
                className="flex-1 bg-[#0a0a0f] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white/90 placeholder-white/25 focus:outline-none focus:border-[#1D9980]/60 transition-all"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1D9980] hover:bg-[#28b89b] text-white font-semibold text-sm transition-all shadow-lg shadow-[#1D9980]/25 shrink-0"
              >
                <Save className="w-4 h-4" />
                Guardar video
              </button>
            </div>
            <p className="text-white/35 text-xs mt-2">
              Acepta enlaces normales de YouTube (<span className="text-white/55">watch?v=</span>, <span className="text-white/55">youtu.be/</span>, <span className="text-white/55">shorts/</span>), Vimeo, Google Drive, enlaces embebidos o archivos directos (.mp4 / .webm).
            </p>
          </div>
        </form>

        {/* Vista previa del video */}
        <div className="pt-4 border-t border-white/[0.06] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Play className="w-4 h-4 text-[#1D9980]" />
              <h2 className="text-base font-extrabold italic text-white font-['Chakra_Petch',sans-serif]">
                ¿Cómo activar mi script?
              </h2>
            </div>
            <div className="flex items-center gap-2">
                              <a
                  href={previewSource}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-[#28b89b] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Abrir enlace
                </a>
              <span className="px-2.5 py-0.5 rounded-full bg-[#1D9980]/15 border border-[#1D9980]/35 text-[0.62rem] font-bold uppercase tracking-widest text-[#28b89b] font-['Oxanium',sans-serif]">
                Vista previa
              </span>
            </div>
          </div>

          <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10 bg-black/70">
            {isDirect ? (
              <video
                key={previewSource}
                src={previewSource}
                controls
                className="w-full h-full object-contain"
              />
            ) : (
              <iframe
                key={embedUrl}
                src={embedUrl}
                title="¿Cómo activar mi script?"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
