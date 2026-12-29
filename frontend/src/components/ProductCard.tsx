import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, ShoppingCart } from 'lucide-react';
import { useLang } from '../i18n/useLang';
import { useAuthStore } from '../store/authStore';
import { CartManager, kindOf } from '../lib/cart';
import { categoryLabel } from '../lib/categories';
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

export default function ProductCard({ product, detailed = false }: { product: StoreProduct; detailed?: boolean }) {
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
      toast.error(t.free_login);
      return;
    }
    setClaiming(true);
    try {
      await api.post('/checkout/claim-free', { productId: product.id });
      toast.success(`${product.name} ${t.free_claimed}`);
    } catch (err) {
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
    if (result === 'duplicate') toast.error(`${product.name} ${t.cart_already}`);
    else if (result === 'plan-limit') toast.error(t.cart_one_plan);
    else toast.success(`${product.name} ${t.home_added}`);
  };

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
      {detailed && <span className="product-tag">{categoryLabel(product.category, t)}</span>}
    </>
  );

  return (
    <article className="product">
      {url ? (
        <Link to={url} className="product-image" tabIndex={-1} aria-hidden="true">
          {picture}
          <span className="btn btn-main">{t.home_view}</span>
        </Link>
      ) : (
        <div className="product-image">{picture}</div>
      )}
      <div className="product-info">
        <h3>{url ? <Link to={url}>{product.name}</Link> : product.name}</h3>
        {detailed && <p className="product-text">{product.short_description}</p>}
        <p className="product-price">{isFree ? t.home_free : `$${price.toFixed(2)}`}</p>
        <button
          type="button"
          onClick={isFree ? claim : addToCart}
          disabled={claiming}
          aria-label={`${isFree ? t.prod_claim_free : t.home_add}: ${product.name}`}
        >
          {isFree ? <Plus size={18} /> : <ShoppingCart size={18} />}
        </button>
      </div>
    </article>
  );
}
