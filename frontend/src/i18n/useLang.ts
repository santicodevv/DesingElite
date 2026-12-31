import { create } from 'zustand';
import { translations, type Lang, LANGUAGES } from './translations';

export { LANGUAGES };
export type { Lang };

const STORAGE_KEY = 'desing_elite_lang';

function readSavedLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
    return saved && LANGUAGES.some((l) => l.code === saved) ? saved : 'ES';
  } catch {
    return 'ES';
  }
}

// Estado compartido: al cambiar el idioma en el navbar se actualiza toda la página.
const useLangStore = create<{ lang: Lang; setLang: (l: Lang) => void }>()((set) => ({
  lang: readSavedLang(),
  setLang: (lang) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Sin almacenamiento disponible, el idioma dura solo esta visita.
    }
    set({ lang });
  },
}));

export function useLang() {
  const { lang, setLang } = useLangStore();
  return { lang, setLang, t: translations[lang] };
}
