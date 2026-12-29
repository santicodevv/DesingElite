import { Link } from 'react-router-dom';
import { useLang } from '../i18n/useLang';
import { useAuthStore } from '../store/authStore';
import SocialLinks from './SocialLinks';

export default function SiteFooter() {
  const { t } = useLang();
  const isLogged = useAuthStore((s) => !!s.token);

  return (
    <footer className="foot">
      <div className="foot-grid">
        <div className="foot-brand">
          <img src="/logo.png" alt="" width="84" height="84" loading="lazy" />
          <div>
            <strong>Diseños Elite</strong>
            <p>{t.footer_tagline}</p>
          </div>
        </div>
        <nav aria-label={t.foot_links}>
          <h3>{t.foot_links}</h3>
          <Link to="/shop">{t.nav_products}</Link>
          <Link to="/#faq">{t.nav_faq}</Link>
          {isLogged && <Link to="/dashboard">Dashboard</Link>}
        </nav>
        <div>
          <h3>{t.foot_community}</h3>
          <SocialLinks />
        </div>
      </div>
      <p className="foot-legal">© {new Date().getFullYear()} Diseños Elite. {t.footer_rights}</p>
    </footer>
  );
}
