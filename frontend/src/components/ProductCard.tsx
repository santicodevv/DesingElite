import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Download, Eye, ShoppingCart } from 'lucide-react';
import { useLang } from '../i18n/useLang';
import { useAuthStore } from '../store/authStore';
import { CartManager, kindOf } from '../lib/cart';
import { categoryLabel } from '../lib/categories';
import { playErrorSound, playSuccessSound } from '../lib/sounds';
import api from '../lib/axios';

export interface StoreProduct {
  id: number;
  name: string;
  short_description?: string;
  price: number;
  category?: string;
  image?: string;
  /** El backend mezcla los planes en /products; su id es el del plan, no el de un producto. */
  _isPlan?: boolean;
}

export default function ProductCard({
  product,
  detailed = false,
  index = 0,
  shopStyle = false,
}: {
  product: StoreProduct;
  detailed?: boolean;
  index?: number;
  shopStyle?: boolean;
}) {
  const { t } = useLang();
  const isLogged = useAuthStore((s) => !!s.token);
  const [broken, setBroken] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const price = Number(product.price || 0);
  const isFree = price === 0;
  // Los planes no tienen página de detalle: /shop/:id abriría un producto distinto
  const url = product._isPlan ? null : `/shop/${product.id}`;

  const claim = async () => {
    if (!isLogged) {
      playErrorSound();
      toast.error(t.free_login);
      return;
    }
    setClaiming(true);
    try {
      await api.post('/checkout/claim-free', { productId: product.id });
      playSuccessSound();
      toast.success(`${product.name} ${t.free_claimed}`);
    } catch (err) {
      playErrorSound();
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(message || t.free_error);
    } finally {
      setClaiming(false);
    }
  };

  const addToCart = () => {
    const result = CartManager.add({
      kind: kindOf(product), id: product.id, name: product.name, price, image: product.image || '',
    });
    if (result === 'duplicate') {
      playErrorSound();
      toast.error(`${product.name} ${t.cart_already}`);
    } else if (result === 'plan-limit') {
      playErrorSound();
      toast.error(t.cart_one_plan);
    } else {
      playSuccessSound();
      toast.success(`${product.name} ${t.home_added}`);
    }
  };

  const badgeText = isFree ? t.home_free : categoryLabel(product.category, t);

  const picture = (
    <>
      {product.image && !broken ? (
        <>
          {/* La copia difuminada rellena el marco para no recortar la imagen */}
          <img src={product.image} alt="" loading="lazy" className="product-fill" />
          <img src={product.image} alt="" loading="lazy" onError={() => setBroken(true)} />
        </>
      ) : (
        <img src="/logo.png" alt="" className="product-fallback" />
      )}
    </>
  );

  if (shopStyle) {
    return (
      <article className="shop-card">
        <span className="shop-card-corner" aria-hidden="true" />
        <span className="shop-card-glint" aria-hidden="true" />

        <div className="shop-card-brand">
          <img src="/logo.png" alt="" />
          <span>
            <em>DISEÑOS</em> ELITE
          </span>
        </div>

        {url ? (
          <Link to={url} className="shop-card-media" aria-label={product.name}>
            {product.image && !broken ? (
              <img src={product.image} alt="" loading="lazy" onError={() => setBroken(true)} />
            ) : (
              <img src="/logo.png" alt="" className="shop-card-fallback" />
            )}
          </Link>
        ) : (
          <div className="shop-card-media">
            {product.image && !broken ? (
              <img src={product.image} alt="" loading="lazy" onError={() => setBroken(true)} />
            ) : (
              <img src="/logo.png" alt="" className="shop-card-fallback" />
            )}
          </div>
        )}

        <div className="shop-card-body">
          <h3>{url ? <Link to={url}>{product.name}</Link> : product.name}</h3>
          <p className={`shop-card-price${isFree ? ' is-free' : ''}`}>
            {isFree ? t.home_free : `$${price.toFixed(2)}`}
          </p>
          <div className="shop-card-actions">
            <button
              type="button"
              className="shop-card-btn"
              onClick={isFree ? claim : addToCart}
              disabled={claiming}
            >
              {isFree ? <Download size={14} aria-hidden="true" /> : <ShoppingCart size={14} aria-hidden="true" />}
              <span>{isFree ? 'OBTENER' : 'COMPRAR'}</span>
            </button>
            {url && (
              <Link
                to={url}
                className="shop-card-eye"
                aria-label={`${t.home_view}: ${product.name}`}
              >
                <Eye size={14} aria-hidden="true" />
                <span>VER</span>
              </Link>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="product-shell"
      style={{ '--card-delay': `${index * 0.45}s` } as React.CSSProperties}
    >
      <div className="product">
        <div className="product-top">
          <span className="product-badge">
            <span className="product-badge-dot" aria-hidden="true" />
            {badgeText}
          </span>
        </div>

        {url ? (
          <Link to={url} className="product-image" tabIndex={-1} aria-hidden="true">
            {picture}
            <span className="btn btn-main">{t.home_view}</span>
          </Link>
        ) : (
          <div className="product-image">{picture}</div>
        )}

        <div className="product-info">
          <div className="product-title-row">
            <h3>{url ? <Link to={url}>{product.name}</Link> : product.name}</h3>
            <span className="product-ver">v1.0</span>
          </div>
          {detailed && <p className="product-text">{product.short_description}</p>}
          <div className="product-foot">
            <p className={`product-price${isFree ? ' is-free' : ''}`}>
              {isFree ? t.home_free : `$${price.toFixed(2)}`}
            </p>
            <button
              type="button"
              className="product-action"
              onClick={isFree ? claim : addToCart}
              disabled={claiming}
              aria-label={`${isFree ? t.prod_claim_free : t.home_add}: ${product.name}`}
            >
              {isFree ? <Download size={14} /> : <ShoppingCart size={14} />}
              <span>{isFree ? 'Obtener' : 'Añadir'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
