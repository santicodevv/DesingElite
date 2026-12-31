import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import Navbar from '../components/Navbar';
import SiteFooter from '../components/SiteFooter';
import { CartManager, cartKey, hasTooManyPlans, toOrderPayload, type CartItem } from '../lib/cart';
import { playDeleteSound, playErrorSound, playSuccessSound } from '../lib/sounds';
import { useLang } from '../i18n/useLang';
import {
  ShoppingCart,
  Trash2,
  Tag,
  Receipt,
  Lock,
  Shield,
  Zap,
  ArrowLeft,
  Check,
  XCircle,
  ChevronDown,
  Package,
  User,
} from 'lucide-react';

/* ══════════════════════════════════════════════════
   BRAND ICONS
   ══════════════════════════════════════════════════ */
function DiscordIcon({ className = '', size = 16 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.033.053a19.953 19.953 0 0 0 5.993 3.03.077.077 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════
   TYPES
   ══════════════════════════════════════════════════ */
interface CouponResponse {
  valid: boolean;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  discount_amount: number;
  final_price: number;
}

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ══════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════ */
export default function CartPage() {
  const { token } = useAuthStore();
  const isLogged = !!token;
  const { t } = useLang();
  const navigate = useNavigate();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState('');
  const [couponStatus, setCouponStatus] = useState<'idle' | 'loading' | 'valid' | 'invalid'>('idle');
  const [couponMessage, setCouponMessage] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutSuccess] = useState<{ transactionId: string; message: string } | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  /* Fetch cart items */
  const refreshCartItems = async () => {
    const cartItems = CartManager.get();
    if (cartItems.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(`${API}/products`);
      const products = res.data.data || res.data || [];
      setItems(CartManager.sync(products));
    } catch {
      setItems(cartItems);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCartItems();
    const handler = () => refreshCartItems();
    window.addEventListener('cart-updated', handler);
    return () => window.removeEventListener('cart-updated', handler);
  }, []);

  /* Calculations */
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + Number(i.price), 0), [items]);
  // Importe calculado por el servidor: el cupón puede aplicarse solo a parte del carrito
  const discount = Math.min(appliedDiscount, subtotal);
  const subtotalAfterDiscount = subtotal - discount;
  const paypalFee = useMemo(() => {
    if (paymentMethod !== 'paypal' || subtotalAfterDiscount <= 0) return 0;
    return subtotalAfterDiscount * 0.054 + 0.3;
  }, [paymentMethod, subtotalAfterDiscount]);
  const total = subtotalAfterDiscount + paypalFee;

  /* Handlers */
  const handleRemoveItem = (item: CartItem) => {
    playDeleteSound();
    setRemovingKey(cartKey(item));
    setTimeout(() => {
      CartManager.remove(item);
      setItems(CartManager.get());
      setRemovingKey(null);
      resetCoupon();
      toast.success(`${item.name} eliminado del carrito`);
    }, 300);
  };

  const handleClearCart = () => {
    if (!confirm('¿Vaciar el carrito?')) return;
    playDeleteSound();
    CartManager.clear();
    setItems([]);
    resetCoupon();
    toast.success('Carrito vaciado');
  };

  const resetCoupon = () => {
    setCouponCode('');
    setCouponStatus('idle');
    setCouponMessage('');
    setAppliedDiscount(0);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponStatus('loading');
    try {
      const res = await axios.get(`${API}/coupons/validate`, {
        params: {
          code: couponCode.trim().toUpperCase(),
          product_ids: items.filter((i) => i.kind === 'product').map((i) => i.id).join(','),
          plan_ids: items.filter((i) => i.kind === 'plan').map((i) => i.id).join(','),
        },
      });
      const couponData: CouponResponse = res.data.data || res.data;
      if (couponData.valid) {
        setCouponStatus('valid');
        setAppliedDiscount(couponData.discount_amount);
        if (couponData.discount_type === 'percentage') {
          setCouponMessage(`Cupón aplicado: ${couponData.discount_value}% de descuento`);
          playSuccessSound();
          toast.success(`¡Cupón aplicado! ${couponData.discount_value}% de descuento`);
        } else {
          setCouponMessage(`Cupón aplicado: -$${couponData.discount_value.toFixed(2)}`);
          playSuccessSound();
          toast.success(`¡Cupón aplicado! -$${couponData.discount_value.toFixed(2)}`);
        }
      }
    } catch (err: any) {
      playErrorSound();
      setCouponStatus('invalid');
      const msg = err.response?.data?.message || err.response?.data?.data?.message || 'Código inválido o expirado';
      setCouponMessage(msg);
      setAppliedDiscount(0);
      toast.error(msg);
    }
  };

  const handleCouponInputChange = (value: string) => {
    setCouponCode(value);
    if (couponStatus !== 'idle') { resetCoupon(); setCouponCode(value); }
  };

  const tooManyPlans = hasTooManyPlans(items);
  const canCheckout = items.length > 0 && !tooManyPlans && paymentMethod !== '' && termsAccepted && isLogged;

  const handleCheckout = async () => {
    if (!canCheckout) return;
    setCheckoutLoading(true);
    setCheckoutError(null);
    try {
      const res = await axios.post(
        `${API}/payments/create-order`,
        {
          ...toOrderPayload(items),
          coupon_code: couponStatus === 'valid' ? couponCode.trim().toUpperCase() : undefined,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const data = res.data.data || res.data;
      if (data.approval_url) {
        localStorage.setItem('welin_cart_backup', JSON.stringify(items));
        playSuccessSound();
        toast.success('Redirigiendo a PayPal...');
        window.location.href = data.approval_url;
      } else {
        playErrorSound();
        setCheckoutError('No se pudo crear la orden de PayPal');
        toast.error('No se pudo crear la orden de PayPal');
      }
    } catch (err: any) {
      playErrorSound();
      const msg = err.response?.data?.message || err.response?.data?.data?.message || 'Error al procesar la orden';
      setCheckoutError(msg);
      toast.error(msg);
      setCheckoutLoading(false);
    }
  };

  /* ══════════════════════════════════════════════════
     RENDER
     ══════════════════════════════════════════════════ */
  return (
    <div className="bg-[#0a0a0f] text-white min-h-screen relative overflow-x-clip font-['Inter']">
      {/* Background */}
      <div className="fixed inset-0 bg-[url('https://i.imgur.com/z4iuzOO.png')] bg-cover bg-center blur-[6px] scale-105 z-0" />
      <div className="fixed inset-0 bg-[rgba(5,5,10,0.75)] z-0" />
      <div className="fixed top-[-200px] left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-[#1D9980] rounded-full blur-[200px] opacity-[0.04] pointer-events-none z-0" />

      <Navbar />

      {/* ════════════════════ PAGE TITLE ════════════════════ */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-5 pt-8 pb-7">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-11 h-11 bg-[#1D9980]/15 border border-[#1D9980]/40 rounded-xl flex items-center justify-center shadow-[0_0_18px_rgba(29,153,128,0.22)]">
            <ShoppingCart size={20} className="text-[#28b89b]" />
          </div>
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[3px] text-[#28b89b] mb-0.5 font-['Oxanium',sans-serif]">Checkout</p>
            <h1 className="text-3xl font-extrabold italic text-white leading-none tracking-tight font-['Chakra_Petch',sans-serif]">
              Tu <span className="text-[#1D9980]">Carrito</span>
            </h1>
          </div>
          {items.length > 0 && (
            <span className="ml-2 bg-[#1D9980]/15 border border-[#1D9980]/35 text-[#28b89b] text-xs font-bold px-3.5 py-1 rounded-full font-['Oxanium',sans-serif]">
              {items.length} {items.length === 1 ? 'producto' : 'productos'}
            </span>
          )}
        </div>
        <div className="mt-5 h-[2px] bg-gradient-to-r from-[#1D9980]/60 via-[#1D9980]/15 to-transparent" />
      </div>

      {/* ════════════════════ MAIN CONTENT ════════════════════ */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-5 pb-20 grid grid-cols-1 lg:grid-cols-[1fr_390px] gap-8 items-start">

        {/* ─── LEFT: Product list ─── */}
        <div className="flex flex-col gap-5">

          {/* List header */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[rgba(255,255,255,0.5)] uppercase tracking-[1.5px]">
              Productos seleccionados
            </span>
            {items.length > 0 && (
              <button
                onClick={handleClearCart}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#666] hover:text-[rgba(255,255,255,0.7)] transition-colors bg-transparent border-none cursor-pointer"
              >
                <Trash2 size={13} /> Vaciar carrito
              </button>
            )}
          </div>

          {/* Items */}
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-[#1D9980] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : items.length > 0 ? (
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <div
                  key={cartKey(item)}
                  className={`relative flex items-center gap-5 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-2xl p-4 backdrop-blur-sm
                    hover:border-[rgba(29,153,128,0.2)] hover:bg-[rgba(29,153,128,0.02)] transition-all duration-300 group overflow-hidden
                    ${removingKey === cartKey(item) ? 'translate-x-8 opacity-0' : ''}`}
                  style={{ transition: 'transform 0.3s ease, opacity 0.3s ease, border-color 0.25s, background 0.25s' }}
                >
                  {/* Left accent bar */}
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-[#1D9980] to-[rgba(29,153,128,0.2)] rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Thumbnail */}
                  <div className="w-[84px] h-[64px] flex-shrink-0 rounded-xl overflow-hidden bg-[#0a1310] border border-[#1D9980]/25 flex items-center justify-center">
                    <img
                      src={item.image || '/logo.png'}
                      alt={item.name}
                      className={item.image ? 'w-full h-full object-cover transition-transform duration-300 group-hover:scale-105' : 'w-12 h-auto object-contain'}
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <span className="text-[0.68rem] font-bold uppercase tracking-[2px] text-[#555]">
                      {Number(item.price) === 0 ? 'Gratis' : item.kind === 'plan' ? 'Plan' : 'Producto'}
                    </span>
                    <h3 className="text-sm font-bold text-white truncate">{item.name}</h3>
                    <span
                      className={`text-xl font-black tracking-tight leading-none ${Number(item.price) === 0 ? 'text-[#1D9980]' : 'text-white'}`}
                    >
                      {Number(item.price) === 0 ? 'Gratis' : `$${Number(item.price).toFixed(2)}`}
                    </span>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => handleRemoveItem(item)}
                    title="Eliminar"
                    className="w-9 h-9 flex-shrink-0 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] text-[#555] flex items-center justify-center cursor-pointer hover:bg-[rgba(255,80,80,0.1)] hover:border-[rgba(255,80,80,0.25)] hover:text-[rgba(255,100,100,0.8)] transition-all duration-200"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            /* Empty state */
            <div className="flex flex-col items-center gap-5 py-20 px-6 text-center rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-md">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 bg-[#1D9980] blur-[28px] opacity-20 rounded-full" />
                <div className="relative w-full h-full bg-[#1D9980]/12 border border-[#1D9980]/30 rounded-full flex items-center justify-center">
                  <ShoppingCart size={30} className="text-[#28b89b]" />
                </div>
              </div>
              <div>
                <p className="text-xl font-extrabold italic text-white mb-1.5 font-['Chakra_Petch',sans-serif]">
                  Tu carrito está vacío
                </p>
                <p className="text-sm text-[#8ca098]">Aún no has agregado ningún producto.</p>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2.5 px-7 py-3 bg-[#1D9980] hover:bg-[#28b89b] text-white text-xs font-extrabold uppercase tracking-widest rounded-xl no-underline shadow-[0_8px_24px_rgba(29,153,128,0.38)] hover:-translate-y-0.5 transition-all duration-200 font-['Oxanium',sans-serif]"
              >
                <Package size={15} /> Explorar productos
              </Link>
            </div>
          )}

          {/* Back link */}
          {items.length > 0 && (
            <button
              onClick={() => navigate('/shop')}
              className="flex items-center gap-2 text-sm text-[#666] hover:text-[rgba(255,255,255,0.7)] transition-colors bg-transparent border-none cursor-pointer w-fit mt-1"
            >
              <ArrowLeft size={14} /> Seguir comprando
            </button>
          )}
        </div>

        {/* ─── RIGHT: Order summary ─── */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl p-6 border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.025)] backdrop-blur-md flex flex-col gap-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">

            {/* Summary header */}
            <div className="flex items-center gap-3 pb-4 border-b border-[rgba(255,255,255,0.05)]">
              <div className="w-8 h-8 bg-[rgba(29,153,128,0.08)] border border-[rgba(29,153,128,0.2)] rounded-lg flex items-center justify-center">
                <Receipt size={15} className="text-[#1D9980]" />
              </div>
              <h2 className="text-sm font-bold text-white">Resumen del pedido</h2>
            </div>

            {/* Coupon input */}
            <div className="flex flex-col gap-2">
              <label className="text-[0.72rem] font-bold text-[#666] uppercase tracking-[1.5px]">
                ¿Tienes un cupón?
              </label>
              <div className="flex gap-2">
                <div className="flex-1 relative flex items-center">
                  <Tag size={13} className="absolute left-3 text-[#555] pointer-events-none" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => handleCouponInputChange(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                    placeholder="CÓDIGO"
                    autoComplete="off"
                    className="w-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)] rounded-xl py-2.5 pl-9 pr-3 text-white text-xs outline-none focus:border-[rgba(29,153,128,0.4)] focus:bg-[rgba(29,153,128,0.03)] transition-all placeholder:text-[#444] font-mono tracking-widest"
                  />
                </div>
                <button
                  onClick={handleApplyCoupon}
                  disabled={couponStatus === 'loading'}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                    couponStatus === 'valid'
                      ? 'bg-[rgba(29,153,128,0.1)] border-[rgba(29,153,128,0.3)] text-[#1D9980]'
                      : 'bg-[rgba(255,255,255,0.04)] border-[rgba(255,255,255,0.08)] text-white hover:bg-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)]'
                  }`}
                >
                  {couponStatus === 'loading' ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : couponStatus === 'valid' ? (
                    <span className="flex items-center gap-1"><Check size={13} /> Aplicado</span>
                  ) : 'Aplicar'}
                </button>
              </div>
              {couponMessage && (
                <div className={`text-[0.72rem] font-semibold flex items-center gap-1.5 ${couponStatus === 'valid' ? 'text-[#1D9980]' : 'text-[rgba(255,100,100,0.8)]'}`}>
                  {couponStatus === 'valid' ? <Check size={12} /> : <XCircle size={12} />}
                  {couponMessage}
                </div>
              )}
            </div>

            {/* Price breakdown */}
            <div className="flex flex-col gap-3 py-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#888]">Subtotal</span>
                <span className="font-bold text-white">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#888]">Descuento aplicado</span>
                  <span className="font-bold text-[#1D9980]">-${discount.toFixed(2)}</span>
                </div>
              )}
              {paymentMethod === 'paypal' && subtotalAfterDiscount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#888] flex items-center gap-1">
                    Comisión PayPal
                    <span className="text-[0.68rem] text-[#555]">(5.4% + $0.30)</span>
                  </span>
                  <span className="font-bold text-[rgba(255,200,50,0.9)]">+${paypalFee.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Payment method */}
            <div className="flex flex-col gap-2">
              <label className="text-[0.72rem] font-bold text-[#666] uppercase tracking-[1.5px]">
                Método de Pago
              </label>
              <div className="relative">
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)] rounded-xl py-3 px-4 text-sm text-white appearance-none outline-none cursor-pointer focus:border-[rgba(29,153,128,0.4)] transition-all"
                >
                  <option value="" className="bg-[#0b0c10]">Seleccionar método</option>
                  <option value="paypal" className="bg-[#0b0c10]">PayPal</option>
                </select>
                <ChevronDown size={13} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#555] pointer-events-none" />
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-[rgba(255,255,255,0.05)]" />

            {/* Terms checkbox */}
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="hidden"
              />
              <span
                className={`w-5 h-5 rounded-md border flex-shrink-0 flex items-center justify-center mt-[1px] transition-all duration-200 ${
                  termsAccepted
                    ? 'bg-[#1D9980] border-[#1D9980] shadow-[0_0_12px_rgba(29,153,128,0.4)]'
                    : 'border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.03)]'
                }`}
              >
                {termsAccepted && <Check size={12} className="text-[#0b0c10]" />}
              </span>
              <span className="text-xs text-[#777] leading-relaxed">
                Acepto los{' '}
                <a href="#" className="text-[rgba(29,153,128,0.7)] no-underline hover:text-[#1D9980] transition-colors">Términos de Uso</a>
                {' '}y la{' '}
                <a href="#" className="text-[rgba(29,153,128,0.7)] no-underline hover:text-[#1D9980] transition-colors">Política de Privacidad</a>
              </span>
            </label>

            {/* Total */}
            <div className="flex justify-between items-center pt-1 border-t border-[rgba(255,255,255,0.06)]">
              <span className="text-sm font-bold text-[#aaa]">Total</span>
              <div className="text-right">
                <span className="text-3xl font-black text-white tracking-tight">
                  ${total.toFixed(2)}
                </span>
                {paypalFee > 0 && (
                  <p className="text-[0.65rem] text-[#555] mt-0.5">incl. comisión PayPal</p>
                )}
              </div>
            </div>

            {/* Login warning */}
            {!isLogged && items.length > 0 && (
              <div className="bg-[rgba(255,200,50,0.05)] border border-[rgba(255,200,50,0.2)] rounded-xl p-3 flex items-start gap-2.5">
                <User size={15} className="text-[rgba(255,200,50,0.8)] flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="text-[rgba(255,200,50,0.9)] font-bold mb-0.5">Sesión requerida</p>
                  <p className="text-[rgba(255,200,50,0.55)]">Inicia sesión para completar tu compra.</p>
                </div>
              </div>
            )}

            {/* Checkout error */}
            {tooManyPlans && (
              <div role="alert" className="bg-[rgba(255,200,50,0.05)] border border-[rgba(255,200,50,0.2)] rounded-xl p-3 text-xs text-[rgba(255,200,50,0.9)]">
                {t.cart_one_plan}
              </div>
            )}

            {checkoutError && (
              <div className="bg-[rgba(255,80,80,0.06)] border border-[rgba(255,80,80,0.2)] rounded-xl p-3 flex items-start gap-2">
                <XCircle size={15} className="text-[rgba(255,100,100,0.8)] flex-shrink-0 mt-0.5" />
                <span className="text-xs text-[rgba(255,100,100,0.8)]">{checkoutError}</span>
              </div>
            )}

            {/* Checkout success */}
            {checkoutSuccess && (
              <div className="bg-[rgba(29,153,128,0.06)] border border-[rgba(29,153,128,0.2)] rounded-xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Check size={16} className="text-[#1D9980]" />
                  <span className="text-[#1D9980] font-bold text-sm">¡Orden creada!</span>
                </div>
                <p className="text-[rgba(29,153,128,0.65)] text-xs">{checkoutSuccess.message}</p>
                <div className="bg-[rgba(255,255,255,0.04)] rounded-lg px-3 py-2 mt-1">
                  <span className="text-[0.68rem] text-[#666]">ID de transacción</span>
                  <p className="text-white font-mono text-xs mt-0.5">{checkoutSuccess.transactionId}</p>
                </div>
                <Link to="/dashboard" className="mt-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1D9980] text-[#0b0c10] text-xs font-bold no-underline hover:shadow-[0_0_20px_rgba(29,153,128,0.4)] transition-all">
                  Ver mis compras
                </Link>
              </div>
            )}

            {/* CTA button */}
            {!checkoutSuccess && (
              <button
                onClick={handleCheckout}
                disabled={!canCheckout || checkoutLoading}
                className="relative w-full py-4 rounded-xl bg-[#1D9980] text-[#0b0c10] font-extrabold text-sm cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(29,153,128,0.45)] shadow-[0_4px_20px_rgba(29,153,128,0.25)] disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-y-0 group flex items-center justify-center gap-2.5"
              >
                {/* Shine sweep */}
                <span className="absolute top-0 -left-full w-[60%] h-full bg-white/20 skew-x-[-20deg] transition-all duration-500 group-hover:left-[160%]" />
                {checkoutLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#0b0c10]/30 border-t-[#0b0c10] rounded-full animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Lock size={15} />
                    Proceder al Checkout
                  </>
                )}
              </button>
            )}

            {/* Trust badges */}
            <div className="flex justify-between pt-1">
              {[
                { icon: <Shield size={16} />, label: 'Pago seguro' },
                { icon: <Zap size={16} />, label: 'Instantáneo' },
                { icon: <DiscordIcon size={16} />, label: 'Soporte 24/7' },
              ].map((badge) => (
                <div key={badge.label} className="flex flex-col items-center gap-1.5 text-[0.66rem] font-semibold text-[#555] text-center">
                  <span className="text-[rgba(29,153,128,0.25)]">{badge.icon}</span>
                  {badge.label}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <SiteFooter />
    </div>
  );
}
