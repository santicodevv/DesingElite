/** Video que se muestra mientras el admin no configure otro. */
export const DEFAULT_ACTIVATION_VIDEO = 'https://www.youtube.com/watch?v=zgNCOiVULLk';

export function isDirectVideoFile(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url.trim());
}

/** Convierte links comunes (YouTube, youtu.be, Shorts, Vimeo, Google Drive) a URL embebible. */
export function toEmbedVideoUrl(rawUrl: string): string {
  const url = rawUrl.trim();

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id) return `https://www.youtube.com/embed/${id}?rel=0`;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        return url;
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.replace('/shorts/', '').split('/')[0];
        if (id) return `https://www.youtube.com/embed/${id}?rel=0`;
      }
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}?rel=0`;
    }

    if (host === 'vimeo.com') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }

    if (host === 'drive.google.com' && parsed.pathname.includes('/file/d/')) {
      const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
      if (match?.[1]) return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
  } catch {
    // keep raw url if not a standard URL
  }

  return url;
}
