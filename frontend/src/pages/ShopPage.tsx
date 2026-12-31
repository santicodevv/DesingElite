import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { LayoutGrid, Package, Search, Store, X } from 'lucide-react';
import { useLang } from '../i18n/useLang';
import { CATEGORIES } from '../lib/categories';
import api from '../lib/axios';
import { MOCK_PRODUCTS } from '../lib/mockData';
import InteractiveBackground from '../components/InteractiveBackground';
import Navbar from '../components/Navbar';
import ProductCard, { type StoreProduct } from '../components/ProductCard';
import SiteFooter from '../components/SiteFooter';
import '../styles/store.css';

type Status = 'loading' | 'ready' | 'error';

export default function ShopPage() {
  const { t } = useLang();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [onlyFree, setOnlyFree] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number] | null>(null); // null = sin filtrar

  const loadProducts = useCallback(async () => {
    try {
      const res = await api.get('/products');
      const data = res.data?.data ?? res.data;
      setProducts(Array.isArray(data) ? data : []);
      setStatus('ready');
    } catch (err) {
      console.error('Error fetching products:', err);
      if (import.meta.env.DEV) {
        setProducts(MOCK_PRODUCTS);
        setStatus('ready');
      } else {
        setStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el estado cambia al llegar la respuesta
    loadProducts();
  }, [loadProducts]);

  const maxPrice = useMemo(
    () => Math.ceil(Math.max(0, ...products.map((p) => Number(p.price))) / 5) * 5 || 100,
    [products],
  );
  const [from, to] = priceRange ?? [0, maxPrice];

  // Primero búsqueda y precio; así cada categoría muestra cuántos resultados tiene
  const matches = useMemo(() => {
    const text = query.trim().toLowerCase();
    return products.filter((p) => {
      const price = Number(p.price);
      if (onlyFree ? price !== 0 : price < from || price > to) return false;
      return !text || `${p.name} ${p.short_description ?? ''}`.toLowerCase().includes(text);
    });
  }, [products, query, onlyFree, from, to]);

  const visible = category ? matches.filter((p) => p.category === category) : matches;
  const filtering = !!(query || category || onlyFree || priceRange);

  const clearFilters = () => {
    setQuery('');
    setCategory(null);
    setOnlyFree(false);
    setPriceRange(null);
  };

  const retry = () => {
    setStatus('loading');
    loadProducts();
  };

  return (
    <div className="store">
      <InteractiveBackground />
      <Navbar />

      <main className="shop">
        <div className="featured-head shop-head">
          <Store className="featured-head-icon" size={30} strokeWidth={1.75} aria-hidden="true" />
          <div className="featured-title-row">
            <span className="hero-line hero-line-left" aria-hidden="true" />
            <h1>{t.shop_title} <em>{t.shop_title_highlight}</em></h1>
            <span className="hero-line hero-line-right" aria-hidden="true" />
          </div>
          <p>{t.shop_subtitle}</p>
        </div>

        <div className="cats" role="group" aria-label={t.shop_categories}>
          <button type="button" aria-pressed={!category} onClick={() => setCategory(null)}>
            <LayoutGrid size={26} strokeWidth={1.75} aria-hidden="true" />
            {t.cat_all}
            <small>{matches.length}</small>
          </button>
          {CATEGORIES.map(({ value, labelKey, icon: Icon }) => (
            <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>
              <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
              {t[labelKey]}
              <small>{matches.filter((p) => p.category === value).length}</small>
            </button>
          ))}
        </div>

        <div className="filters">
          <div className="search">
            <Search size={18} aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.shop_search_placeholder}
              aria-label={t.shop_search_placeholder}
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label={t.shop_clear_filters}>
                <X size={18} />
              </button>
            )}
          </div>

          {!onlyFree && (
            <div className="price">
              <div className="price-row">
                <span>{t.shop_price}</span>
                <strong>${from} - ${to}</strong>
              </div>
              <div
                className="price-track"
                style={{ '--from': `${(from / maxPrice) * 100}%`, '--to': `${(to / maxPrice) * 100}%` } as CSSProperties}
              >
                <input
                  type="range"
                  min={0}
                  max={maxPrice}
                  value={from}
                  aria-label={t.shop_price_min}
                  onChange={(e) => setPriceRange([Math.min(Number(e.target.value), to - 1), to])}
                />
                <input
                  type="range"
                  min={0}
                  max={maxPrice}
                  value={to}
                  aria-label={t.shop_price_max}
                  onChange={(e) => setPriceRange([from, Math.max(Number(e.target.value), from + 1)])}
                />
              </div>
            </div>
          )}

          <label className="only-free">
            <input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} />
            {t.shop_only_free}
          </label>
        </div>

        {status === 'loading' && (
          <div className="products" aria-busy="true">
            {[1, 2, 3, 4].map((n) => <div key={n} className="product-wait" />)}
          </div>
        )}

        {status === 'error' && (
          <div className="empty">
            <Package size={44} strokeWidth={1.5} aria-hidden="true" />
            <h2>{t.shop_error_title}</h2>
            <p>{t.shop_error_subtitle}</p>
            <button type="button" className="btn btn-main" onClick={retry}>{t.shop_retry}</button>
          </div>
        )}

        {status === 'ready' && (
          <>
            <div className="results">
              <span aria-live="polite"><strong>{visible.length}</strong> {t.shop_products_count}</span>
              {filtering && <button type="button" onClick={clearFilters}>{t.shop_clear_all}</button>}
            </div>
            {visible.length > 0 ? (
              <div className="products">
                {visible.map((p) => (
                  <ProductCard key={`${p._isPlan ? 'plan' : 'product'}-${p.id}`} product={p} detailed shopStyle />
                ))}
              </div>
            ) : (
              <div className="empty">
                <Package size={44} strokeWidth={1.5} aria-hidden="true" />
                <h2>{t.shop_empty_title}</h2>
                <p>{t.shop_empty_subtitle}</p>
              </div>
            )}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
