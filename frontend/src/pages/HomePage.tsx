import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, Copy, Crown, Package, Plus, Star, Store, Tag, User, X, type LucideIcon } from 'lucide-react';
import { useLang } from '../i18n/useLang';
import api from '../lib/axios';
import InteractiveBackground from '../components/InteractiveBackground';
import Navbar from '../components/Navbar';
import { DiscordIcon } from '../components/BrandIcons';
import ProductCard, { type StoreProduct } from '../components/ProductCard';
import SiteFooter from '../components/SiteFooter';
import SocialLinks from '../components/SocialLinks';
import '../styles/store.css';

const DISCORD_URL = import.meta.env.VITE_DISCORD_LINK || 'https://discord.gg/NQ79pWHJmP';
const FEATURED_COUNT = 4;
const REVIEWS_STEP = 6;

interface TopBuyer {
  rank: number;
  username: string;
  avatar: string;
  products_count: number;
}

interface Feedback {
  id: number;
  user?: { username?: string; avatar?: string };
  rating: number;
  comment: string;
}

interface AvailableCoupon {
  code: string;
  description?: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_purchase: number;
}

type Texts = ReturnType<typeof useLang>['t'];

/** Cada bloque carga por separado: si un endpoint falla, el resto del home sigue funcionando. */
async function load<T>(url: string, onData: (data: T) => void) {
  try {
    const res = await api.get(url);
    const data = res.data?.data ?? res.data;
    if (data) onData(data);
  } catch (err) {
    console.error(`Error fetching ${url}:`, err);
  }
}

export default function HomePage() {
  const { t } = useLang();
  const { hash, key } = useLocation();
  const [ready, setReady] = useState(false);
  const [stats, setStats] = useState({ total_users: 0, total_products: 0 });
  const [buyers, setBuyers] = useState<TopBuyer[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [coupon, setCoupon] = useState<AvailableCoupon | null>(null);

  useEffect(() => {
    Promise.all([
      load('/stats', setStats),
      load('/stats/top-buyers', setBuyers),
      load('/feedback', setFeedbacks),
      // Los planes tienen su categoría en la tienda; aquí solo van productos
      load<StoreProduct[]>('/products', (list) => setProducts(list.filter((p) => !p._isPlan))),
      load<AvailableCoupon[]>('/coupons/available', (list) => setCoupon(list[0] ?? null)),
    ]).then(() => setReady(true));
  }, []);

  // Enlaces a secciones (/#faq). Se repite al terminar la carga porque el contenido mueve la página.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key, ready]);

  return (
    <div className="store">
      <InteractiveBackground />
      <Navbar />

      <main>
        <section className="hero">
          <h1>Diseños <em>Elite</em></h1>
          <p>{t.hero_desc}</p>
          <SocialLinks />
          <Link to="/shop" className="btn btn-main">
            <Store size={20} aria-hidden="true" /> {t.hero_btn_shop}
          </Link>
          <dl className="stats">
            <Stat icon={User} value={stats.total_users} label={t.hero_stat_clients} />
            <Stat icon={Package} value={stats.total_products} label={t.hero_stat_products} />
            <Stat icon={Star} value={feedbacks.length} label={t.reviews_count} />
          </dl>
        </section>

        {buyers.length > 0 && (
          <section className="block">
            <Heading first={t.buyers_title_1} second={t.buyers_title_2} text={t.buyers_desc} />
            <ol className="buyers">
              {buyers.map((b) => (
                <li key={b.rank}>
                  <div className="buyer-photo">
                    {b.rank === 1 && <Crown size={26} fill="currentColor" aria-hidden="true" />}
                    <img src={b.avatar} alt="" loading="lazy" />
                    <span>{b.rank}</span>
                  </div>
                  <strong>{b.username}</strong>
                  <small>{b.products_count} {t.buyers_purchases}</small>
                </li>
              ))}
            </ol>
          </section>
        )}

        {products.length > 0 && (
          <section className="block">
            <Heading first={t.featured_title_1} second={t.featured_title_2} text={t.featured_desc} />
            <div className="products">
              {products.slice(0, FEATURED_COUNT).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <Link to="/shop" className="btn btn-outline">
              <Store size={18} aria-hidden="true" /> {t.featured_all}
            </Link>
          </section>
        )}

        {feedbacks.length > 0 && <Reviews feedbacks={feedbacks} t={t} />}

        <section className="block" id="faq">
          <Heading first={t.faq_title_1} second={t.faq_title_2} text={t.faq_desc} />
          <div className="faq">
            <div>
              {t.faq_items.map((item, i) => (
                <details key={i} name="faq" open={i === 0}>
                  <summary>
                    {item.q}
                    <Plus size={20} aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <aside className="help">
              <h3>{t.help_title}</h3>
              <p>{t.help_desc}</p>
              <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn btn-discord">
                <DiscordIcon size={20} /> {t.reviews_cta}
              </a>
              <ul>
                {[t.help_1, t.help_2, t.help_3].map((line) => (
                  <li key={line}><Check size={16} aria-hidden="true" /> {line}</li>
                ))}
              </ul>
            </aside>
          </div>
        </section>
      </main>

      <SiteFooter />

      {coupon && <CouponTicket coupon={coupon} t={t} />}
    </div>
  );
}

function Heading({ first, second, text }: { first: string; second: string; text: string }) {
  return (
    <div className="heading">
      <h2>{first} <em>{second}</em></h2>
      <p>{text}</p>
    </div>
  );
}

function Stat({ icon: Icon, value, label }: { icon: LucideIcon; value: number; label: string }) {
  if (!value) return null;
  return (
    <div>
      <Icon size={40} strokeWidth={1.75} aria-hidden="true" />
      <dt>{label}</dt>
      <dd>+{value}</dd>
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" role="img" aria-label={`${rating}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={15} fill={n <= rating ? 'currentColor' : 'none'} aria-hidden="true" />
      ))}
    </span>
  );
}

function Reviews({ feedbacks, t }: { feedbacks: Feedback[]; t: Texts }) {
  const [visible, setVisible] = useState(REVIEWS_STEP);

  return (
    <section className="block">
      <Heading first={t.reviews_title_1} second={t.reviews_title_2} text={t.reviews_desc} />
      <div className="reviews-wall">
        {feedbacks.slice(0, visible).map((f) => {
          const name = f.user?.username || t.reviews_user;
          return (
            <figure key={f.id}>
              <figcaption>
                {f.user?.avatar ? (
                  <img src={f.user.avatar} alt="" loading="lazy" />
                ) : (
                  <span className="initial" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
                )}
                <strong>{name}</strong>
                <Stars rating={f.rating} />
              </figcaption>
              <blockquote>{f.comment}</blockquote>
            </figure>
          );
        })}
      </div>
      {visible < feedbacks.length && (
        <button type="button" className="btn btn-outline" onClick={() => setVisible((v) => v + REVIEWS_STEP)}>
          {t.reviews_more}
        </button>
      )}
    </section>
  );
}

function CouponTicket({ coupon, t }: { coupon: AvailableCoupon; t: Texts }) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  if (dismissed) return null;

  const amount =
    coupon.discount_type === 'percentage'
      ? `${Number(coupon.discount_value)}%`
      : `$${Number(coupon.discount_value)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      toast.success(t.coupon_copied);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t.coupon_copy_fail);
    }
  };

  if (!open) {
    return (
      <button type="button" className="coupon-pill" onClick={() => setOpen(true)}>
        <Tag size={18} aria-hidden="true" />
        <span>{t.coupon_open}</span>
        <strong>-{amount}</strong>
      </button>
    );
  }

  return (
    <aside className="coupon" aria-label={t.coupon_open}>
      <button type="button" className="coupon-close" aria-label={t.coupon_close} onClick={() => setDismissed(true)}>
        <X size={20} />
      </button>
      <p className="coupon-amount">{amount} <span>{t.coupon_off}</span></p>
      {coupon.description && <p>{coupon.description}</p>}
      {Number(coupon.min_purchase) > 0 && <p>{t.coupon_min}: ${Number(coupon.min_purchase)}</p>}
      <div className="coupon-code">
        <code>{coupon.code}</code>
        <button type="button" onClick={copy} aria-label={t.coupon_copy}>
          {copied ? <Check size={20} /> : <Copy size={20} />}
        </button>
      </div>
    </aside>
  );
}
