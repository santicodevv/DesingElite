import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Check,
  type LucideIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { errorMessage, saveSite, useSiteStore, type SponsorItem } from '../../lib/siteStore';
import SiteStatus from './SiteStatus';
import { playDeleteSound, playErrorSound, playSuccessSound } from '../../lib/sounds';

interface MarqueeManagerProps {
  title: string;
  singular: string;
  plural: string;
  icon: LucideIcon;
  presets: string[];
  defaultTag: string;
  defaultHref?: string;
  namePlaceholder: string;
  subPlaceholder: string;
  field: 'sponsors' | 'promos';
}

const inputClass =
  'w-full bg-[#0a0a0f] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white/90 placeholder-white/25 focus:outline-none focus:border-[#1D9980]/60 transition-all';

export default function MarqueeManager({
  title,
  singular,
  plural,
  icon: Icon,
  presets,
  defaultTag,
  defaultHref = '#',
  namePlaceholder,
  subPlaceholder,
  field,
}: MarqueeManagerProps) {
  const items = useSiteStore((s) => s[field]);
  const status = useSiteStore((s) => s.status);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [tag, setTag] = useState(defaultTag);
  const [name, setName] = useState('');
  const [sub, setSub] = useState('');
  const [href, setHref] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTag(defaultTag);
    setName('');
    setSub('');
    setHref('');
  };

  const save = async (next: SponsorItem[], message: string) => {
    setSaving(true);
    try {
      await saveSite({ [field]: next });
      toast.success(message);
      return true;
    } catch (err) {
      playErrorSound();
      toast.error(errorMessage(err, 'No se pudo guardar. Inténtalo de nuevo.'));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTag = tag.trim().toUpperCase();
    const cleanName = name.trim();
    const cleanSub = sub.trim();
    const cleanHref = href.trim() || defaultHref;

    if (!cleanTag || !cleanName) {
      toast.error('Completa la categoría y el nombre');
      return;
    }

    let next: SponsorItem[];
    if (editingId !== null) {
      next = items.map((s) =>
        s.id === editingId
          ? { ...s, tag: cleanTag, name: cleanName, sub: cleanSub, href: cleanHref }
          : s
      );
    } else {
      const newItem: SponsorItem = {
        id: Date.now(),
        tag: cleanTag,
        name: cleanName,
        sub: cleanSub,
        href: cleanHref,
      };
      next = [...items, newItem];
    }

    if (await save(next, editingId !== null ? 'Cambios guardados' : 'Agregado a la web')) {
      playSuccessSound();
      resetForm();
    }
  };

  const startEdit = (item: SponsorItem) => {
    setEditingId(item.id);
    setTag(item.tag);
    setName(item.name);
    setSub(item.sub);
    setHref(item.href === '#' ? '' : item.href);
  };

  const handleDelete = async (id: number) => {
    if (!(await save(items.filter((s) => s.id !== id), 'Eliminado de la web'))) return;
    playDeleteSound();
    if (editingId === id) resetForm();
  };

  // Sin la lista del servidor, guardar borraría lo que ya hay
  if (status !== 'ready') return <SiteStatus status={status} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Icon className="w-5 h-5 text-[#1D9980]" />
            {title}
          </h1>
          <p className="text-white/40 text-sm mt-0.5">
            {items.length > 0
              ? `${items.length} ${items.length === 1 ? singular.toLowerCase() : plural.toLowerCase()} activo${items.length === 1 ? '' : 's'} en la web`
              : `Sin ${plural.toLowerCase()} — se mostrará el logo de la web`}
          </p>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Formulario */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[rgba(255,255,255,0.03)] backdrop-blur-md border border-white/[0.06] rounded-2xl p-5 space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <p className="text-white/50 text-xs uppercase tracking-wider font-semibold">
              {editingId !== null
                ? `Editar ${singular.toLowerCase()}`
                : `Nuevo ${singular.toLowerCase()}`}
            </p>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-white/40 hover:text-white flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Cancelar
              </button>
            )}
          </div>

          {/* Categoría */}
          <div>
            <label className="text-white/60 text-xs mb-1.5 block">
              Categoría (etiqueta superior) *
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTag(preset)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border transition-all ${
                    tag.toUpperCase() === preset
                      ? 'bg-[#1D9980]/20 border-[#1D9980]/50 text-[#28b89b]'
                      : 'bg-white/[0.03] border-white/[0.08] text-white/45 hover:text-white/80'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder={`Ej: ${presets.slice(0, 3).join(', ')}...`}
              className={inputClass + ' uppercase'}
            />
          </div>

          {/* Nombre (blanco) & Segundo nombre (esmeralda) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-white/60 text-xs mb-1.5 block">
                Nombre (blanco) *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={namePlaceholder}
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-white/60 text-xs mb-1.5 block">
                Apellido / Destacado (esmeralda)
              </label>
              <input
                type="text"
                value={sub}
                onChange={(e) => setSub(e.target.value)}
                placeholder={subPlaceholder}
                className={inputClass}
              />
            </div>
          </div>

          {/* Enlace */}
          <div>
            <label className="text-white/60 text-xs mb-1.5 block">
              Enlace <span className="text-white/25">(opcional)</span>
            </label>
            <input
              type="text"
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder={defaultHref === '#' ? 'https://...' : defaultHref}
              className={inputClass}
            />
          </div>

          {/* Vista previa */}
          <div className="pt-2 border-t border-white/[0.06]">
            <p className="text-white/35 text-[11px] uppercase tracking-wider mb-2">
              Vista previa en inicio
            </p>
            <div className="flex flex-col items-center justify-center gap-2 py-4 px-5 rounded-xl bg-[#070a09]/90 border border-[#1D9980]/25">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase text-[#28b89b] bg-[#1D9980]/10 border border-[#1D9980]/30 font-['Oxanium',sans-serif]">
                {tag.trim().toUpperCase() || 'CATEGORÍA'}
              </span>
              <span className="text-lg font-extrabold italic tracking-wide font-['Chakra_Petch',sans-serif]">
                <span className="text-white">{name.trim() || 'Nombre'}</span>{' '}
                {sub.trim() && (
                  <span className="text-[#1D9980] font-bold">
                    {sub.trim()}
                  </span>
                )}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-[#1D9980] hover:bg-[#28b89b] text-white font-semibold text-sm py-3 rounded-xl transition-all shadow-lg shadow-[#1D9980]/25 disabled:opacity-50"
          >
            {editingId !== null ? (
              <>
                <Check className="w-4 h-4" />
                Guardar cambios
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Agregar {singular.toLowerCase()}
              </>
            )}
          </button>
        </form>

        {/* Lista */}
        <div className="lg:col-span-7 bg-[rgba(255,255,255,0.03)] backdrop-blur-md border border-white/[0.06] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-white/50 text-xs uppercase tracking-wider font-semibold">
              Lista de {plural.toLowerCase()} ({items.length})
            </p>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center border border-dashed border-white/[0.08] rounded-xl bg-black/20">
              <img
                src="/logo.png"
                alt="Diseños Elite"
                className="w-16 h-16 object-contain mb-3 drop-shadow-[0_0_16px_rgba(29,153,128,0.45)]"
              />
              <p className="text-white/70 text-sm font-medium">
                No hay {plural.toLowerCase()} puestos
              </p>
              <p className="text-white/35 text-xs mt-1 max-w-xs">
                Mientras la lista esté vacía, en la sección de {title} de la web se mostrará el logo de Diseños Elite.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-3 p-4 rounded-xl border transition-all ${
                    editingId === item.id
                      ? 'bg-[#1D9980]/10 border-[#1D9980]/45'
                      : 'bg-black/25 border-white/[0.06] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold tracking-widest uppercase text-[#28b89b] bg-[#1D9980]/15 border border-[#1D9980]/30 mb-1.5 font-['Oxanium',sans-serif]">
                      {item.tag}
                    </span>
                    <p className="text-base font-extrabold italic truncate font-['Chakra_Petch',sans-serif]">
                      <span className="text-white">{item.name}</span>{' '}
                      {item.sub && (
                        <span className="text-[#1D9980]">{item.sub}</span>
                      )}
                    </p>
                    {item.href && item.href !== '#' && (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-white/35 hover:text-[#28b89b] mt-0.5 truncate max-w-full"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.href}</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      title="Editar"
                      className="p-2 rounded-lg bg-white/[0.04] hover:bg-[#1D9980]/20 text-white/50 hover:text-[#28b89b] transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      title="Eliminar"
                      className="p-2 rounded-lg bg-white/[0.04] hover:bg-red-500/20 text-white/50 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
