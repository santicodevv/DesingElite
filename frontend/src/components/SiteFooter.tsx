import { Link } from 'react-router-dom';
import { useLang } from '../i18n/useLang';
import { useAuthStore } from '../store/authStore';
import SocialLinks from './SocialLinks';

export default function SiteFooter() {
  const { t } = useLang();
  const isLogged = useAuthStore((s) => !!s.token);

  return (
    <footer className="foot">
      <span className="foot-watermark" aria-hidden="true">DISEÑOS ELITE</span>
      <div className="foot-grid">
        <div className="foot-brand">
          <img src="/logo.png" alt="" width="76" height="76" loading="lazy" />
          <div>
            <strong className="foot-brand-title">
              <em>DISEÑOS</em> <span aria-hidden="true">·</span> <span>ELITE</span>
            </strong>
            <p>{t.footer_tagline}</p>
            <span className="foot-status">
              <span className="foot-status-dot" aria-hidden="true" />
              ONLINE · SCRIPTS &amp; MODS
            </span>
          </div>
        </div>
        <nav aria-label={t.foot_links}>
          <h3>{t.foot_links}</h3>
          <Link to="/">{t.nav_home}</Link>
          <Link to="/shop">{t.nav_products}</Link>
          <Link to="/#faq">{t.nav_faq}</Link>
          {isLogged && <Link to="/dashboard">Dashboard</Link>}
        </nav>
        <div>
          <h3>{t.foot_community}</h3>
          <SocialLinks />
        </div>
      </div>
      <div className="foot-legal">
        <p>© {new Date().getFullYear()} Diseños Elite. {t.footer_rights}</p>
      </div>
    </footer>
  );
}
