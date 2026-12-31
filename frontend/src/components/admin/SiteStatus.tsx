import { Loader2 } from 'lucide-react';
import { loadSite } from '../../lib/siteStore';

/** Estado de carga o error de los ajustes de la web en el admin. */
export default function SiteStatus({ status }: { status: 'loading' | 'error' }) {
  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-4 h-64 text-center">
      <p className="text-white/60 text-sm">No se pudo cargar la configuración del servidor.</p>
      <button
        type="button"
        onClick={loadSite}
        className="px-5 py-2.5 rounded-xl bg-[#1D9980] hover:bg-[#28b89b] text-white text-sm font-semibold transition-all"
      >
        Reintentar
      </button>
    </div>
  );
}
