import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import InteractiveBackground from '../components/InteractiveBackground';
import Navbar from '../components/Navbar';
import SiteFooter from '../components/SiteFooter';
import { CartManager } from '../lib/cart';
import { playErrorSound, playSuccessSound } from '../lib/sounds';
import { categoryLabel } from '../lib/categories';
import { useLang } from '../i18n/useLang';
import { MOCK_PRODUCTS } from '../lib/mockData';
import {
  Package,
  ShoppingCart,
  ChevronRight,
  ChevronLeft,
  Play,
  Video,
  Images,
  ShoppingBag,
  ArrowLeft,
  Check,
  X,
  ZoomIn,
  Sparkles,
  ShieldCheck,
  Zap,
  Headset,
} from 'lucide-react';

// Brand icons (Lucide doesn't have these)
function DiscordIcon({
  className = '',
  size = 16,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.033.053a19.953 19.953 0 0 0 5.993 3.03.077.077 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function YoutubeIcon({
  className = '',
  size = 16,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

interface Product {
  id: number;
  name: string;
  description: string;
  short_description: string;
  price: number;
  category: string;
  image: string;
  gallery_images: string[];
  video_url: string;
  visible: boolean;
}

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function extractYoutubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : url;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const isLogged = !!token;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeMedia, setActiveMedia] = useState<'image' | 'video'>('image');
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const { t } = useLang();

  useEffect(() => {
    setCartCount(CartManager.count());
    const handler = () => setCartCount(CartManager.count());
    window.addEventListener('cart-updated', handler);
    return () => window.removeEventListener('cart-updated', handler);
  }, []);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    axios
      .get(`${API}/products/${id}`)
      .then((res) => {
        const productData = res.data.data || res.data;
        setProduct(productData);
        setSelectedImage(productData.image || '');
        setLoading(false);
      })
      .catch(() => {
        const mock = import.meta.env.DEV ? MOCK_PRODUCTS.find((p) => p.id === Number(id)) : undefined;
        if (mock) {
          setProduct(mock);
          setSelectedImage(mock.image || '');
        } else {
          setError('Producto no encontrado');
        }
        setLoading(false);
      });
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;

    if (Number(product.price) === 0) {
      if (!isLogged) {
        playErrorSound();
        toast.error('Debes iniciar sesión para obtener este producto gratis');
        return;
      }
      axios
        .post(`${API}/checkout/claim-free`, { productId: product.id }, {
          headers: { Authorization: `Bearer ${token}` }
        })
        .then(() => {
          playSuccessSound();
          toast.success(`¡${product.name} ha sido agregado a tu cuenta!`);
        })
        .catch((err) => {
          playErrorSound();
          toast.error(err.response?.data?.message || 'Error al obtener el producto');
        });
      return;
    }

    const result = CartManager.add({
      kind: 'product',
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
    });
    if (result === 'duplicate') {
      playErrorSound();
      toast.error(`${product.name} ${t.cart_already}`);
      return;
    }
    setAddedToCart(true);
    playSuccessSound();
    toast.success(`${product.name} agregado al carrito`);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const allImages = product
    ? [product.image, ...(product.gallery_images || [])].filter(Boolean)
    : [];

  // Media array includes images + video (if exists)
  const videoEmbedUrlForGallery = product ? extractYoutubeEmbedUrl(product.video_url) : null;
  const allMedia: Array<{ type: 'image' | 'video'; src: string }> = [
    ...allImages.map((img) => ({ type: 'image' as const, src: img })),
    ...(videoEmbedUrlForGallery ? [{ type: 'video' as const, src: videoEmbedUrlForGallery }] : []),
  ];

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    document.body.style.overflow = '';
  };

  const goToPrevMedia = () => {
    setLightboxIndex((prev) => (prev === 0 ? allMedia.length - 1 : prev - 1));
  };

  const goToNextMedia = () => {
    setLightboxIndex((prev) => (prev === allMedia.length - 1 ? 0 : prev + 1));
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goToPrevMedia();
      if (e.key === 'ArrowRight') goToNextMedia();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, allMedia.length]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#1D9980]/30 border-t-[#1D9980] rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center gap-4">
        <Package size={60} className="text-gray-600" />
        <p className="text-gray-400 text-lg">{error || 'Producto no encontrado'}</p>
        <Link
          to="/shop"
          className="px-6 py-3 bg-[#1D9980] hover:bg-[#00cc00] rounded-xl text-[#0b0c10] font-semibold transition-colors flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Volver a la Tienda
        </Link>
      </div>
    );
  }

  const videoEmbedUrl = extractYoutubeEmbedUrl(product.video_url);
  const hasImage = Boolean(selectedImage || product.image);
  const price = Number(product.price || 0);
  const isFree = price === 0;

  return (
    <div className="min-h-screen bg-[#070b0a] text-white font-sans antialiased relative overflow-x-clip">
      <InteractiveBackground />
      <Navbar />

      <main className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#1D9980]/35 bg-[#0d1613]/90 text-xs font-bold uppercase tracking-wider text-[#28b89b] hover:bg-[#1D9980] hover:text-white transition-all cursor-pointer"
          >
            <ArrowLeft size={14} /> {t.prod_back_to_shop}
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8ca098]">
            <Link to="/shop" className="hover:text-[#1D9980] transition-colors">Tienda</Link>
            <span>/</span>
            <span className="text-[#1D9980]">{categoryLabel(product.category, t)}</span>
            <span>/</span>
            <span className="text-white/80 truncate max-w-[200px]">{product.name}</span>
          </div>
        </div>

        {/* 2-Column Tactical Layout: Left = Sticky Purchase Dock, Right = Media + Description */}
        <div className="grid lg:grid-cols-[440px_1fr] gap-8 items-start">
          {/* LEFT: Sticky Purchase Dock */}
          <aside className="lg:sticky lg:top-24 flex flex-col gap-5 p-6 sm:p-7 rounded-2xl border border-[#1D9980]/35 bg-gradient-to-b from-[#101a16]/95 to-[#080d0b]/98 shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_32px_rgba(29,153,128,0.12)] backdrop-blur-md">
            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[0.68rem] font-bold tracking-widest uppercase rounded-full bg-[#1D9980]/15 border border-[#1D9980]/40 text-[#28b89b]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1D9980] shadow-[0_0_8px_#1D9980]" />
                {categoryLabel(product.category, t)}
              </span>
              <span className="px-3 py-1 text-[0.68rem] font-bold tracking-widest uppercase rounded-full bg-white/5 border border-white/15 text-gray-300">
                {t.prod_instant_delivery}
              </span>
              <span className="ml-auto text-xs font-mono text-[#7c9088]">v1.0</span>
            </div>

            {/* Title & short summary */}
            <div>
              <h1 className="text-3xl font-extrabold italic tracking-tight text-white font-['Chakra_Petch',sans-serif]">
                {product.name}
              </h1>
              {product.short_description && (
                <p className="mt-2.5 text-sm text-[#9cb0a7] leading-relaxed">
                  {product.short_description}
                </p>
              )}
            </div>

            {/* Price box */}
            <div
              className="rounded-xl border border-[#1D9980]/30 bg-gradient-to-r from-[#1D9980]/12 via-[#1D9980]/5 to-transparent"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                padding: '18px 20px',
                height: 'auto',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="text-[0.65rem] uppercase tracking-widest text-[#28b89b] font-bold">
                  {isFree ? t.prod_free_access : 'Precio'}
                </span>
                <span className={`text-4xl font-black tracking-tight leading-none font-['Oxanium',sans-serif] ${isFree ? 'text-[#28b89b]' : 'text-white'}`}>
                  {isFree ? t.home_free : `$${price.toFixed(2)}`}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'right' }}>
                <span className="text-xs font-semibold text-white/85">
                  {isFree ? t.prod_free_access : t.prod_lifetime}
                </span>
                {!isFree && (
                  <span className="text-[0.72rem] text-[#8ca098]">
                    (+ ${(price * 0.054 + 0.3).toFixed(2)} {t.prod_paypal_fee})
                  </span>
                )}
              </div>
            </div>

            {/* Primary CTA */}
            <button
              onClick={handleAddToCart}
              disabled={addedToCart}
              className={`relative flex items-center justify-center gap-2.5 py-4 px-6 rounded-xl font-bold uppercase tracking-wider text-sm transition-all duration-300 overflow-hidden group cursor-pointer ${
                addedToCart
                  ? 'bg-[#1D9980]/30 border border-[#1D9980] text-[#28b89b] cursor-default'
                  : 'bg-[#1D9980] hover:bg-[#28b89b] text-white shadow-[0_8px_28px_rgba(29,153,128,0.38)] hover:-translate-y-0.5'
              }`}
            >
              <span className="absolute inset-0 w-1/2 h-full bg-white/15 -skew-x-12 -left-full group-hover:left-[160%] transition-all duration-700" />
              {isFree ? (
                addedToCart ? (
                  <>
                    <Check size={18} />
                    {t.prod_claimed_free}
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    {t.prod_claim_free}
                  </>
                )
              ) : addedToCart ? (
                <>
                  <Check size={18} />
                  {t.prod_added_to_cart}
                </>
              ) : (
                <>
                  <ShoppingBag size={18} />
                  {t.prod_add_to_cart}
                </>
              )}
            </button>

            {/* Secondary actions row */}
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-white/12 bg-white/5 hover:bg-[#1D9980]/15 hover:border-[#1D9980]/45 text-xs font-bold uppercase tracking-wider text-gray-200 hover:text-white transition-all no-underline"
              >
                <ShoppingCart size={15} className="text-[#1D9980]" />
                {t.prod_view_cart}
              </Link>
              <a
                href={import.meta.env.VITE_DISCORD_LINK || 'https://discord.gg/NQ79pWHJmP'}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-white/12 bg-white/5 hover:bg-[#5865F2]/20 hover:border-[#5865F2]/50 text-xs font-bold uppercase tracking-wider text-gray-200 hover:text-white transition-all no-underline"
              >
                <DiscordIcon size={15} className="text-[#7289da]" />
                Soporte
              </a>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/8 text-center">
              <div className="flex flex-col items-center gap-1.5 p-2 rounded-lg bg-white/[0.02]">
                <Zap size={16} className="text-[#1D9980]" />
                <span className="text-[0.68rem] font-semibold text-[#9cb0a7]">Entrega Instantánea</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 p-2 rounded-lg bg-white/[0.02]">
                <ShieldCheck size={16} className="text-[#1D9980]" />
                <span className="text-[0.68rem] font-semibold text-[#9cb0a7]">Pago Seguro</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 p-2 rounded-lg bg-white/[0.02]">
                <Headset size={16} className="text-[#1D9980]" />
                <span className="text-[0.68rem] font-semibold text-[#9cb0a7]">Soporte 24/7</span>
              </div>
            </div>
          </aside>

          {/* RIGHT: Media Stage + Description */}
          <div className="flex flex-col gap-6">
            {/* Media frame */}
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-[#1D9980]/30 bg-[radial-gradient(circle_at_50%_45%,rgba(29,153,128,0.2),#080e0c_72%)] shadow-[0_24px_60px_rgba(0,0,0,0.6)] group">
              {activeMedia === 'image' ? (
                hasImage ? (
                  <>
                    <img
                      src={selectedImage || product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <button
                      onClick={() => openLightbox(allImages.indexOf(selectedImage || product.image) >= 0 ? allImages.indexOf(selectedImage || product.image) : 0)}
                      className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/40 transition-all duration-300 cursor-zoom-in opacity-0 group-hover:opacity-100"
                    >
                      <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transform scale-75 group-hover:scale-100 transition-all duration-300">
                        <ZoomIn size={24} />
                      </div>
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8">
                    <img
                      src="/logo.png"
                      alt={product.name}
                      className="w-44 h-auto object-contain drop-shadow-[0_0_28px_rgba(29,153,128,0.5)]"
                    />
                    <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#28b89b]/80">
                      Diseños Elite · Vista Previa
                    </span>
                  </div>
                )
              ) : (
                <>
                  <iframe
                    src={videoEmbedUrl + '?autoplay=1'}
                    title={product.name}
                    frameBorder="0"
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    className="w-full h-full"
                  />
                  <button
                    onClick={() => setActiveMedia('image')}
                    className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white text-sm font-semibold backdrop-blur-sm transition-all duration-300 hover:scale-105"
                  >
                    <Images size={16} /> {t.prod_view_images}
                  </button>
                </>
              )}

              {activeMedia === 'image' && videoEmbedUrl && (
                <button
                  onClick={() => setActiveMedia('video')}
                  className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-[#1D9980]/90 hover:bg-[#28b89b] border border-[#1D9980] rounded-lg text-white text-sm font-semibold backdrop-blur-sm transition-all duration-300 hover:scale-105 shadow-lg"
                >
                  <Play size={16} className="ml-0.5" /> {t.prod_watch_video}
                </button>
              )}
            </div>

            {/* Image gallery */}
            {allImages.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-[#9cb0a7] mb-3 flex items-center gap-2">
                  <Images size={16} className="text-[#1D9980]" /> {t.prod_gallery}
                  <span className="text-[#6b7f77] font-normal">({allImages.length} {allImages.length === 1 ? t.prod_image : t.prod_images})</span>
                </h4>
                <div className="flex gap-2.5 flex-wrap">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => openLightbox(idx)}
                      className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-300 group/thumb cursor-zoom-in ${
                        selectedImage === img || (!selectedImage && idx === 0)
                          ? 'border-[#1D9980] ring-2 ring-[#1D9980]/30 scale-105'
                          : 'border-white/10 hover:border-white/30 hover:scale-105'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} ${idx + 1}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover/thumb:scale-110"
                      />
                    </button>
                  ))}
                  {videoEmbedUrl && (
                    <button
                      onClick={() => openLightbox(allImages.length)}
                      className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-300 group/thumb cursor-pointer ${
                        activeMedia === 'video'
                          ? 'border-[#1D9980] ring-2 ring-[#1D9980]/30 scale-105'
                          : 'border-white/10 hover:border-white/30 hover:scale-105'
                      }`}
                    >
                      <div className="w-full h-full bg-gradient-to-br from-[#1D9980]/20 to-[#1D9980]/10 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-[#1D9980]/80 flex items-center justify-center">
                          <Play size={14} className="ml-0.5 text-white" />
                        </div>
                      </div>
                      <span className="absolute bottom-1 left-1 right-1 text-[10px] text-white font-semibold text-center">Video</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Description & Features card */}
            <section className="p-6 sm:p-7 rounded-2xl border border-white/10 bg-gradient-to-b from-[#101815]/90 to-[#080c0b]/95 shadow-xl">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-2 h-2 rounded-sm bg-[#1D9980] shadow-[0_0_10px_#1D9980]" />
                <h2 className="text-lg font-extrabold uppercase tracking-wider text-white font-['Oxanium',sans-serif]">
                  {t.prod_description}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#b7c7c0] leading-relaxed whitespace-pre-line">
                {product.description || product.short_description}
              </p>

              <div className="mt-6 pt-5 border-t border-white/8 grid sm:grid-cols-2 gap-3 text-sm text-[#cbd8d2]">
                <div className="flex items-center gap-2.5">
                  <Check size={16} className="text-[#1D9980] shrink-0" />
                  <span>Optimización garantizada (0.01ms)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check size={16} className="text-[#1D9980] shrink-0" />
                  <span>Actualizaciones gratuitas incluidas</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check size={16} className="text-[#1D9980] shrink-0" />
                  <span>Licencia vinculada y protegida</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check size={16} className="text-[#1D9980] shrink-0" />
                  <span>Soporte directo por Discord</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center animate-fadeIn"
          onClick={closeLightbox}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" />

          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 hover:rotate-90"
          >
            <X size={24} />
          </button>

          {/* Media counter */}
          <div className="absolute top-4 left-4 z-10 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-sm font-medium border border-white/20 flex items-center gap-2">
            {allMedia[lightboxIndex]?.type === 'video' ? <Video size={16} /> : <Images size={16} />}
            {lightboxIndex + 1} / {allMedia.length}
          </div>

          {/* Navigation arrows */}
          {allMedia.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); goToPrevMedia(); }}
                className="absolute left-4 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 hover:-translate-x-1"
              >
                <ChevronLeft size={28} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); goToNextMedia(); }}
                className="absolute right-4 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 hover:translate-x-1"
              >
                <ChevronRight size={28} />
              </button>
            </>
          )}

          {/* Main content (image or video) */}
          <div
            className="relative max-w-[90vw] max-h-[85vh] animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            {allMedia[lightboxIndex]?.type === 'video' ? (
              <div className="w-[85vw] max-w-[1200px] aspect-video rounded-lg overflow-hidden shadow-2xl bg-black">
                <iframe
                  src={allMedia[lightboxIndex].src + '?autoplay=1'}
                  title={product.name}
                  frameBorder="0"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  className="w-full h-full"
                />
              </div>
            ) : (
              <img
                src={allMedia[lightboxIndex]?.src}
                alt={`${product.name} - Imagen ${lightboxIndex + 1}`}
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
              />
            )}
          </div>

          {/* Thumbnails at bottom */}
          {allMedia.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
              {allMedia.map((media, idx) => (
                <button
                  key={idx}
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex(idx); }}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                    lightboxIndex === idx
                      ? 'border-[#1D9980] ring-2 ring-[#1D9980]/50 scale-110'
                      : 'border-white/20 hover:border-white/50 opacity-60 hover:opacity-100'
                  }`}
                >
                  {media.type === 'video' ? (
                    <div className="w-full h-full bg-gradient-to-br from-red-900/80 to-red-600/60 flex items-center justify-center">
                      <Play size={18} className="text-white ml-0.5" />
                    </div>
                  ) : (
                    <img
                      src={media.src}
                      alt={`Miniatura ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Lightbox animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out forwards;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out forwards;
        }
      `}</style>

      {/* Floating Cart Button */}
      <button
        onClick={() => {
          if (!isLogged) {
            toast.error(t.cart_login_toast);
          } else {
            navigate('/cart');
          }
        }}
        className="fixed bottom-8 right-8 z-50 bg-[#1D9980] text-[#0b0c10] w-[60px] h-[60px] rounded-full shadow-[0_10px_30px_rgba(29,153,128,0.4)] flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:shadow-[0_15px_40px_rgba(29,153,128,0.6)] border-none outline-none group"
      >
        <ShoppingCart size={24} className="relative z-10 transition-transform duration-300 group-hover:-rotate-12" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-white text-[#0b0c10] text-[0.7rem] font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.3)] z-20 border-2 border-[#1D9980]">
            {cartCount}
          </span>
        )}
      </button>
    </div>
  );
}
