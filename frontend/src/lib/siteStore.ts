import { create } from 'zustand';
import api from './axios';
import { extractYouTubeId } from './musicStore';

/** Contenido de la web que edita el admin. Vive en el servidor para que lo vean todos los visitantes. */
export interface SponsorItem {
  id: number;
  tag: string;
  name: string;
  sub: string;
  href: string;
}

export interface IntroMusicConfig {
  type: 'none' | 'youtube' | 'url' | 'file';
  url: string;
  fileName?: string;
}

interface SiteResponse {
  sponsors: SponsorItem[];
  promos: SponsorItem[];
  activation_video: string;
  music: { type: 'none' | 'url' | 'file'; url: string; file_name: string };
}

type SitePatch = Partial<{
  sponsors: SponsorItem[];
  promos: SponsorItem[];
  activation_video: string;
  music_url: string;
}>;

interface SiteState {
  status: 'loading' | 'ready' | 'error';
  sponsors: SponsorItem[];
  promos: SponsorItem[];
  /** Vacío = video predeterminado */
  activationVideo: string;
  music: IntroMusicConfig;
}

export const MAX_MUSIC_MB = 15;

export const useSiteStore = create<SiteState>()(() => ({
  status: 'loading',
  sponsors: [],
  promos: [],
  activationVideo: '',
  music: { type: 'none', url: '' },
}));

function toMusic(music: SiteResponse['music']): IntroMusicConfig {
  if (music.type === 'file') return { type: 'file', url: music.url, fileName: music.file_name };
  if (music.type === 'none' || !music.url) return { type: 'none', url: '' };
  if (extractYouTubeId(music.url)) return { type: 'youtube', url: music.url, fileName: 'YouTube' };
  return { type: 'url', url: music.url, fileName: music.url.split('/').pop()?.split('?')[0] || 'Audio' };
}

function apply(site: SiteResponse) {
  useSiteStore.setState({
    status: 'ready',
    sponsors: site.sponsors,
    promos: site.promos,
    activationVideo: site.activation_video,
    music: toMusic(site.music),
  });
}

export async function loadSite(): Promise<void> {
  try {
    const res = await api.get('/settings/site');
    apply(res.data.data);
  } catch (err) {
    console.error('Error fetching /settings/site:', err);
    useSiteStore.setState({ status: 'error' });
  }
}

export async function saveSite(patch: SitePatch): Promise<void> {
  const res = await api.patch('/admin/settings/site', patch);
  apply(res.data.data);
}

export async function uploadMusic(file: File): Promise<void> {
  const body = new FormData();
  body.append('file', file);
  const res = await api.post('/admin/settings/music-file', body);
  apply(res.data.data);
}

/** Mensaje del servidor (texto o lista de errores de validación) o uno propio. */
export function errorMessage(err: unknown, fallback: string): string {
  const message = (err as { response?: { data?: { message?: string | string[] } } }).response?.data?.message;
  const text = Array.isArray(message) ? message[0] : message;
  // Nest antepone la ruta del campo: "sponsors.0.El enlace..."
  return text?.replace(/^\w+\.\d+\./, '') || fallback;
}
