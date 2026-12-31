import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Box, Check, ChevronLeft, ChevronRight, Copy, Crown, Gem, Handshake, Headset, LayoutGrid, Package, Plus, RefreshCw, ShieldCheck, ShoppingCart, Star, Store, Tag, User, X, Zap, type LucideIcon } from 'lucide-react';
import { useLang } from '../i18n/useLang';
import api from '../lib/axios';
import {
  MOCK_BUYERS,
  MOCK_COUPONS,
  MOCK_FEEDBACK,
  MOCK_PRODUCTS,
  MOCK_STATS,
} from '../lib/mockData';
import InteractiveBackground from '../components/InteractiveBackground';
import Navbar from '../components/Navbar';
import { DiscordIcon } from '../components/BrandIcons';
import { categoryLabel } from '../lib/categories';
import ProductCard, { type StoreProduct } from '../components/ProductCard';
import SiteFooter from '../components/SiteFooter';
import SocialLinks from '../components/SocialLinks';
import { useSiteStore, type SponsorItem } from '../lib/siteStore';
import '../styles/store.css';

const DISCORD_URL = import.meta.env.VITE_DISCORD_LINK || 'https://discord.gg/NQ79pWHJmP';
const FEATURED_COUNT = 4;
const REVIEWS_STEP = 6;

const WHY_ITEMS: { icon: LucideIcon; title: string; desc: string }[] = [
  {
    icon: ShieldCheck,
    title: 'Productos Premium',
    desc: 'Scripts y diseños de alta calidad para tus servidores MTA y FiveM.',
  },
  {
    icon: Zap,
    title: 'Rendimiento Superior',
    desc: 'Optimización garantizada para un servidor más estable y fluido.',
  },
  {
    icon: Headset,
    title: 'Soporte 24/7',
    desc: 'Estamos siempre contigo para ayudarte.',
  },
  {
    icon: Gem,
    title: 'Diseños Exclusivos',
    desc: 'Estilos únicos y modernos para destacar tu comunidad.',
  },
  {
    icon: RefreshCw,
    title: 'Actualizaciones Constantes',
    desc: 'Mejoras y nuevos recursos siempre gratis.',
  },
  {
    icon: Handshake,
    title: 'Comunidad Activa',
    desc: 'Únete a nuestra comunidad y crece junto a nosotros.',
  },
];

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
async function load<T>(url: string, onData: (data: T) => void, fallback?: T) {
  try {
    const res = await api.get(url);
    const data = res.data?.data ?? res.data;
    if (data) onData(data);
  } catch (err) {
    console.error(`Error fetching ${url}:`, err);
    if (import.meta.env.DEV && fallback !== undefined) {
      onData(fallback);
    }
  }
}

export default function HomePage() {
  const { t } = useLang();
  const { hash, key } = useLocation();
  const [ready, setReady] = useState(false);
  const [stats, setStats] = useState({ total_users: 0, total_products: 0 });
  const [buyers, setBuyers] = useState<TopBuyer[]>([]);
  const [activeBuyer, setActiveBuyer] = useState(0);
  const [buyersPaused, setBuyersPaused] = useState(false);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const sponsors = useSiteStore((s) => s.sponsors);
  const promos = useSiteStore((s) => s.promos);

  useEffect(() => {
    if (buyers.length <= 1 || buyersPaused) return;
    const timer = window.setInterval(() => {
      setActiveBuyer((i) => (i + 1) % buyers.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [buyers.length, buyersPaused]);
  const [coupon, setCoupon] = useState<AvailableCoupon | null>(null);

  useEffect(() => {
    Promise.all([
      load('/stats', setStats, MOCK_STATS),
      load('/stats/top-buyers', setBuyers, MOCK_BUYERS),
      load('/feedback', setFeedbacks, MOCK_FEEDBACK),
      // Los planes tienen su categoría en la tienda; aquí solo van productos
      load<StoreProduct[]>('/products', (list) => setProducts(list.filter((p) => !p._isPlan)), MOCK_PRODUCTS),
      load<AvailableCoupon[]>('/coupons/available', (list) => setCoupon(list[0] ?? null), MOCK_COUPONS),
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
          <div className="hero-emblem-stage" aria-hidden="true">
            <span className="hero-emblem-glow" />
            <span className="hero-emblem-ring hero-emblem-ring--outer" />
            <span className="hero-emblem-ring hero-emblem-ring--inner" />
            <img src="/logo.png" alt="" className="hero-emblem-img" />
          </div>

          <div className="hero-content">
            <div className="hero-title-wrap">
              <span className="hero-line hero-line-left" aria-hidden="true" />
              <h1 className="hero-wordmark">
                <span className="hero-brand-left">
                  <Crown className="hero-crown" size={28} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
                  <span className="hero-disenos">DISEÑOS</span>
                </span>
                <span className="hero-elite">Elite</span>
              </h1>
              <span className="hero-line hero-line-right" aria-hidden="true" />
            </div>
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
          </div>
        </section>

        {products.length > 0 && (
          <section className="block featured-section">
            <div className="featured-head">
              <Box className="featured-head-icon" size={32} strokeWidth={1.75} aria-hidden="true" />
              <div className="featured-title-row">
                <span className="hero-line hero-line-left" aria-hidden="true" />
                <h2>{t.featured_title_1} <em>{t.featured_title_2}</em></h2>
                <span className="hero-line hero-line-right" aria-hidden="true" />
              </div>
              <p>{t.featured_desc}</p>
            </div>
            <div className="products">
              {products.slice(0, FEATURED_COUNT).map((p, idx) => (
                <ProductCard key={p.id} product={p} detailed index={idx} />
              ))}
            </div>
            <Link to="/shop" className="btn-elite-cta">
              <LayoutGrid size={17} aria-hidden="true" />
              <span>{t.featured_all}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        )}

        {buyers.length > 0 && (
          <section className="block feat-showcase">
            <div className="buyers-copy">
              <span className="buyers-pill">{t.buyers_label}</span>
              <h2>
                <em>{t.buyers_title_1}</em>
                <span>{t.buyers_title_2}</span>
              </h2>
              <p>{t.buyers_desc}</p>
              <div className="buyers-controls">
                <button
                  type="button"
                  className="buyers-nav-btn"
                  aria-label="Anterior"
                  onClick={() => setActiveBuyer((i) => (i - 1 + buyers.length) % buyers.length)}
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="buyers-counter">
                  {String(activeBuyer + 1).padStart(2, '0')} / {String(buyers.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  className="buyers-nav-btn"
                  aria-label="Siguiente"
                  onClick={() => setActiveBuyer((i) => (i + 1) % buyers.length)}
                >
                  <ChevronRight size={18} />
                </button>
                <Link to="/shop" className="btn btn-outline buyers-cta">
                  {t.buyers_cta}
                </Link>
              </div>
            </div>

            <div
              className="feat-stage"
              onMouseEnter={() => setBuyersPaused(true)}
              onMouseLeave={() => setBuyersPaused(false)}
            >
              <span className="feat-orb" aria-hidden="true" />
              <span className="buyers-laser feat-laser" aria-hidden="true" />
              <div className="feat-deck">
                {buyers.map((b, i) => {
                  const pos = (i - activeBuyer + buyers.length) % buyers.length;
                  const isFront = pos === 0;
                  const isHidden = pos >= 3;
                  return (
                    <div
                      key={b.rank}
                      role="button"
                      tabIndex={isHidden ? -1 : 0}
                      aria-hidden={isHidden || undefined}
                      onClick={() => !isHidden && setActiveBuyer(i)}
                      onKeyDown={(e) => {
                        if (!isHidden && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          setActiveBuyer(i);
                        }
                      }}
                      className={`feat-card${isFront ? ' is-front' : ''}${isHidden ? ' is-hidden' : ''}`}
                      style={
                        {
                          '--pos': pos,
                          zIndex: buyers.length - pos,
                        } as React.CSSProperties
                      }
                    >
                      <div className="feat-card-media buyer-card-media">
                        <img src={b.avatar} alt="" loading="lazy" className="buyer-card-avatar" />
                      </div>
                      <div className="feat-card-body">
                        <div className="feat-tags">
                          <span className="feat-tag feat-tag--accent">
                            {b.rank === 1 && <Crown size={12} fill="currentColor" aria-hidden="true" />}
                            #{b.rank} TOP
                          </span>
                          <span className="feat-tag">ELITE</span>
                        </div>
                        <h3>{b.username}</h3>
                        <p>{t.buyers_badge_desc}</p>
                        <div className="feat-card-foot">
                          <span className="feat-price">
                            {b.products_count} {t.buyers_purchases}
                          </span>
                          <Link
                            to="/shop"
                            className="feat-btn"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ShoppingCart size={14} aria-hidden="true" /> Tienda
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <section className="block sponsors-section">
          <div className="why-head">
            <span className="why-eyebrow">PATROCINADORES</span>
            <h2>
              Nuestros <em>Patrocinadores</em>
            </h2>
            <p>Gracias a nuestros patrocinadores por ser parte de nuestra comunidad.</p>
          </div>
          {sponsors.length > 0 ? (
            <MarqueeBar items={sponsors} />
          ) : (
            <div className="sponsors-bar flex items-center justify-center py-6">
              <div className="sponsor-item pointer-events-none">
                <img
                  src="/logo.png"
                  alt="Diseños Elite"
                  className="h-14 w-auto object-contain drop-shadow-[0_0_18px_rgba(29,153,128,0.45)]"
                />
              </div>
            </div>
          )}
        </section>

        {feedbacks.length > 0 && <Reviews feedbacks={feedbacks} t={t} />}

        <section className="block why-section">
          <div className="why-head">
            <span className="why-eyebrow">DIFERENCIALES</span>
            <h2>
              ¿Por qué elegir <em>Diseños Elite</em>?
            </h2>
            <p>Calidad, soporte y compromiso en cada producto que ofrecemos.</p>
          </div>
          <div className="why-grid">
            {WHY_ITEMS.map(({ icon: Icon, title, desc }) => (
              <article key={title} className="why-card">
                <div className="why-icon">
                  <Icon size={34} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="why-body">
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="block sponsors-section">
          <div className="why-head">
            <span className="why-eyebrow">PROMOCION</span>
            <h2>
              <em>Promoción</em>
            </h2>
          </div>
          {promos.length > 0 ? (
            <MarqueeBar items={promos} />
          ) : (
            <div className="sponsors-bar flex items-center justify-center py-6">
              <div className="sponsor-item pointer-events-none">
                <img
                  src="/logo.png"
                  alt="Diseños Elite"
                  className="h-14 w-auto object-contain drop-shadow-[0_0_18px_rgba(29,153,128,0.45)]"
                />
              </div>
            </div>
          )}
        </section>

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

function MarqueeBar({
  items,
}: {
  items: SponsorItem[];
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const shouldScroll = items.length > 4;

  useEffect(() => {
    if (!shouldScroll) return;
    const el = barRef.current;
    if (!el) return;
    let raf = 0;
    const step = () => {
      if (!pausedRef.current && !dragRef.current.active) {
        el.scrollLeft += 0.7;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [shouldScroll]);

  return (
    <div
      ref={barRef}
      className="sponsors-bar"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
        dragRef.current.active = false;
      }}
      onPointerDown={(e) => {
        const el = barRef.current;
        if (!el) return;
        dragRef.current = {
          active: true,
          startX: e.clientX,
          startScroll: el.scrollLeft,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        const el = barRef.current;
        const drag = dragRef.current;
        if (!el || !drag.active) return;
        const dx = e.clientX - drag.startX;
        // Se captura al arrastrar, no al pulsar: capturar antes anulaba el clic en los enlaces
        if (!drag.moved && Math.abs(dx) > 4) {
          drag.moved = true;
          el.setPointerCapture(e.pointerId);
        }
        if (!drag.moved) return;
        const half = el.scrollWidth / 2;
        let next = drag.startScroll - dx;
        if (half > 0) {
          if (next < 0) next += half;
          else if (next >= half) next -= half;
        }
        el.scrollLeft = next;
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
    >
      <div className={`sponsors-track${shouldScroll ? '' : ' sponsors-track--static'}`}>
        {(shouldScroll ? [...items, ...items] : items).map((item, idx) => (
          <a
            key={`${item.name}-${idx}`}
            href={item.href}
            {...(/^https?:/i.test(item.href) && { target: '_blank', rel: 'noreferrer' })}
            draggable={false}
            className="sponsor-item"
            onClick={(e) => {
              if (item.href === '#' || dragRef.current.moved) e.preventDefault();
            }}
          >
            <span className="sponsor-tag">{item.tag}</span>
            <span className="sponsor-brand">
              <span className="sponsor-main">{item.name}</span>
              <span className="sponsor-sub">{item.sub}</span>
            </span>
          </a>
        ))}
      </div>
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
    <section className="block reviews-section">
      <div className="reviews-hero">
        <div className="reviews-hero-copy">
          <span className="reviews-eyebrow">DISEÑOS ELITE</span>
          <div className="reviews-title-wrap">
            <span className="reviews-bar" aria-hidden="true" />
            <h2>
              <span className="reviews-line-1">
                {t.reviews_title_1}
                <Crown className="reviews-crown" size={24} fill="currentColor" aria-hidden="true" />
              </span>
              <em>{t.reviews_title_2}</em>
            </h2>
          </div>
          <p>{t.reviews_desc}</p>
        </div>

        <div className="reviews-bubble-stage" aria-hidden="true">
          <img
            src="/reviews-badge.jpg"
            alt=""
            className="reviews-bubble-img"
            loading="lazy"
          />
        </div>
      </div>

      <div className="reviews-wall">
        {feedbacks.slice(0, visible).map((f) => {
          const name = f.user?.username || t.reviews_user;
          return (
            <div key={f.id} className="review-shell">
              <figure>
                <span className="review-watermark" aria-hidden="true">”</span>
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
            </div>
          );
        })}
      </div>

      {visible < feedbacks.length && (
        <button
          type="button"
          className="btn-elite-cta"
          onClick={() => setVisible((v) => v + REVIEWS_STEP)}
        >
          <Star size={16} aria-hidden="true" />
          <span>{t.reviews_more}</span>
          <ArrowRight size={16} aria-hidden="true" />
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
