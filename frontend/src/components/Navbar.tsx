import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, ChevronDown, Menu, ShoppingCart, X } from 'lucide-react';
import { useLang, LANGUAGES } from '../i18n/useLang';
import { useAuthStore } from '../store/authStore';
import { CartManager } from '../lib/cart';
import { playSuccessSound } from '../lib/sounds';
import { DiscordIcon } from './BrandIcons';
import UserMenu from './UserMenu';
import MusicControl from './MusicControl';
import '../styles/navbar.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const DISCORD_URL = import.meta.env.VITE_DISCORD_LINK || 'https://discord.gg/NQ79pWHJmP';

export default function Navbar() {
  const { lang, setLang, t } = useLang();
  const isLogged = useAuthStore((s) => !!s.token);
  const setAuth = useAuthStore((s) => s.setAuth);
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(() => CartManager.count());
  const headerRef = useRef<HTMLElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setCartCount(CartManager.count());
    window.addEventListener('cart-updated', update);
    return () => window.removeEventListener('cart-updated', update);
  }, []);

  // Al entrar por un enlace la página empieza arriba; con "atrás" se respeta la posición
  useEffect(() => {
    if (navigationType !== 'POP' && !hash) window.scrollTo(0, 0);
  }, [key, hash, navigationType]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cerrar los desplegables con Escape o al pulsar fuera
  useEffect(() => {
    if (!menuOpen && !langOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      setLangOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!langRef.current?.contains(target)) setLangOpen(false);
      if (!headerRef.current?.contains(target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [menuOpen, langOpen]);

  const currentLang = LANGUAGES.find((l) => l.code === lang);
  const closeMenu = () => setMenuOpen(false);

  const links = (
    <>
      <Link to="/" onClick={closeMenu} className="nav-tab" aria-current={pathname === '/' ? 'page' : undefined}>
        {t.nav_home}
      </Link>
      <Link to="/shop" onClick={closeMenu} className="nav-tab" aria-current={pathname.startsWith('/shop') ? 'page' : undefined}>
        {t.nav_products}
      </Link>
      <Link to="/#faq" onClick={closeMenu} className="nav-tab">
        {t.nav_faq}
      </Link>
      <a href={DISCORD_URL} target="_blank" rel="noreferrer" onClick={closeMenu} className="nav-tab">
        {t.nav_discord}
      </a>
    </>
  );

  return (
    <header className={`nav${scrolled || menuOpen ? ' nav-solid' : ''}`} ref={headerRef}>
      <div className="nav-dock">
      <div className="nav-bar">
        <Link to="/" className="nav-brand" onClick={closeMenu}>
          <img src="/logo.png" alt="" width="38" height="38" />
          <span className="nav-brand-text">
            <em className="brand-main">DISEÑOS</em>
            <span className="brand-dot" aria-hidden="true">·</span>
            <span className="brand-sub">ELITE</span>
          </span>
        </Link>

        <span className="nav-sep" aria-hidden="true" />

        <nav className="nav-tabs" aria-label="Principal">{links}</nav>

        <span className="nav-sep" aria-hidden="true" />

        <div className="nav-actions">
          <div className="nav-lang" ref={langRef}>
            <button
              type="button"
              className="nav-tool"
              aria-label={t.nav_language}
              aria-expanded={langOpen}
              onClick={() => setLangOpen((v) => !v)}
            >
              <img src={currentLang?.flagUrl} alt="" />
              <span>{lang}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            {langOpen && (
              <div className="nav-lang-list">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    aria-pressed={lang === l.code}
                    onClick={() => {
                      setLang(l.code);
                      setLangOpen(false);
                    }}
                  >
                    <span className="nav-lang-item">
                      <img src={l.flagUrl} alt="" />
                      <span>{l.label}</span>
                    </span>
                    {lang === l.code && <Check size={15} className="nav-lang-check" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/cart"
            className="nav-tool"
            aria-label={`${t.nav_cart} (${cartCount})`}
            aria-current={pathname === '/cart' ? 'page' : undefined}
          >
            <ShoppingCart size={20} aria-hidden="true" />
            {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
          </Link>

          {isLogged ? (
            <div className="nav-user">
              <UserMenu />
            </div>
          ) : (
            <a
              href={`${API_URL}/auth/discord`}
              className="nav-login"
              onClick={(e) => {
                if (import.meta.env.DEV && !import.meta.env.VITE_API_URL) {
                  e.preventDefault();
                  setAuth('dev-admin-token', {
                    id: 1,
                    username: 'AdminElite',
                    avatar: '/logo.png',
                    role: 'admin',
                    discord_id: '000000000000000000',
                  });
                  playSuccessSound();
                  toast.success('Sesión dev iniciada como Admin');
                }
              }}
            >
              <DiscordIcon size={18} />
              <span>{t.nav_login}</span>
            </a>
          )}

          <button
            type="button"
            className="nav-tool nav-toggle"
            aria-label={menuOpen ? t.nav_menu_close : t.nav_menu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <MusicControl />
      </div>

      {menuOpen && (
        <nav className="nav-sheet" aria-label="Principal">
          {links}
        </nav>
      )}
    </header>
  );
}
