import { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import Navbar from '../components/Navbar';
import SiteFooter from '../components/SiteFooter';
import { playErrorSound, playSuccessSound } from '../lib/sounds';
import {
  DEFAULT_ACTIVATION_VIDEO,
  isDirectVideoFile,
  toEmbedVideoUrl,
} from '../lib/videoStore';
import { useSiteStore } from '../lib/siteStore';
import {
  Home,
  Layers,
  Package,
  Download,
  ShoppingCart,
  LogOut,
  Copy,
  Check,
  ShoppingBag,
  CalendarPlus,
  CalendarX,
  GitBranch,
  Fingerprint,
  Save,
  Loader2,
  X,
  Star,
  MessageSquare,
  Trash2,
  Send,
  LayoutDashboard,
  Zap,
  ChevronRight,
} from 'lucide-react';

/* ══════════════════════════════════════════════════
   INTERFACES
   ══════════════════════════════════════════════════ */
interface ProductDetail {
  id: number;
  name: string;
  image: string | null;
  download_link: string | null;
}
interface PlanProduct {
  id: number;
  name: string;
  image: string | null;
  download_link: string | null;
}
interface DashboardData {
  license: {
    key: string;
    status: string;
    authorized_ip: string | null;
    authorized_port: number | null;
    last_used: string | null;
  } | null;
  products: { individual: number[]; via_plans: number[]; details: ProductDetail[] };
  active_plans: {
    id: number;
    plan_id: number;
    plan_name: string;
    plan_image: string | null;
    expires_at: string;
    days_remaining: number;
    products: PlanProduct[];
  }[];
  purchases_count: number;
}
interface PlanItem {
  id: number;
  name: string;
  banner: string;
  purchaseDate: string;
  expiryDate: string;
  daysRemaining: number;
  products: PlanProduct[];
}
interface ProductItem {
  id: number;
  name: string;
  banner: string;
  purchaseDate: string;
  version: string;
  downloadUrl: string | null;
}
interface FeedbackItem {
  id: number;
  rating: number;
  comment: string;
  product_id: number | null;
  product?: { id: number; name: string } | null;
  is_visible: boolean;
  created_at: string;
}

type Section = 'dashboard' | 'planes' | 'productos' | 'resenas';

/* ══════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════ */
export default function UserDashboardPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<Section>('dashboard');

  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [userPlanes, setUserPlanes] = useState<PlanItem[]>([]);
  const [userProductos, setUserProductos] = useState<ProductItem[]>([]);

  const [mtaIP, setMtaIP] = useState('');
  const [mtaPort, setMtaPort] = useState('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);
  const activationVideoUrl = useSiteStore((s) => s.activationVideo) || DEFAULT_ACTIVATION_VIDEO;

  const [userFeedbacks, setUserFeedbacks] = useState<FeedbackItem[]>([]);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackProductId, setFeedbackProductId] = useState<number | ''>('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [deletingFeedbackId, setDeletingFeedbackId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await api.get('/dashboard');
        const apiData = res.data?.data || {};
        setDashboardData(apiData);
        if (apiData.license) {
          setMtaIP(apiData.license.authorized_ip || '');
          setMtaPort(apiData.license.authorized_port?.toString() || '');
        }
        const activePlans = apiData.active_plans || [];
        setUserPlanes(
          activePlans.map((p: any) => ({
            id: p.id,
            name: p.plan_name || 'Plan',
            banner: p.plan_image || '/logo.png',
            purchaseDate: new Date().toLocaleDateString('es-ES'),
            expiryDate: p.expires_at ? new Date(p.expires_at).toLocaleDateString('es-ES') : '-',
            daysRemaining: p.days_remaining || 0,
            products: p.products || [],
          })),
        );
        const details = (apiData.products?.details || []) as ProductDetail[];
        setUserProductos(
          details.map((p) => ({
            id: p.id,
            name: p.name || `Producto #${p.id}`,
            banner: p.image || '/logo.png',
            purchaseDate: new Date().toLocaleDateString('es-ES'),
            version: 'v1.0.0',
            downloadUrl: p.download_link || null,
          })),
        );
        try {
          const fbRes = await api.get('/feedback');
          const allFb = fbRes.data?.data || fbRes.data || [];
          const userId = Number(user?.id);
          setUserFeedbacks(
            Array.isArray(allFb)
              ? allFb.filter((f: any) => Number(f.user?.id) === userId || Number(f.user_id) === userId)
              : [],
          );
        } catch {}
      } catch {
        if (import.meta.env.DEV) {
          setDashboardData({
            license: {
              key: 'DE-ELITE-9F4A-882C',
              status: 'active',
              authorized_ip: '149.56.102.45',
              authorized_port: 22003,
              last_used: new Date().toISOString(),
            },
            products: { individual: [1, 2], via_plans: [3], details: [] },
            active_plans: [],
            purchases_count: 4,
          });
          setMtaIP('149.56.102.45');
          setMtaPort('22003');
          setUserProductos([
            { id: 1, name: 'Sistema de Inventario Elite', banner: '/logo.png', purchaseDate: 'Hoy', version: 'v1.0', downloadUrl: '#' },
            { id: 2, name: 'HUD Minimalista Pro', banner: '/logo.png', purchaseDate: 'Hoy', version: 'v1.2', downloadUrl: '#' },
            { id: 3, name: 'Garaje Avanzado + Impound', banner: '/logo.png', purchaseDate: 'Ayer', version: 'v2.0', downloadUrl: '#' },
          ]);
          setUserPlanes([
            {
              id: 7,
              name: 'Plan VIP Mensual',
              banner: '/logo.png',
              purchaseDate: 'Hace 5 días',
              expiryDate: 'En 25 días',
              daysRemaining: 25,
              products: [{ id: 3, name: 'Garaje Avanzado + Impound', image: '/logo.png', download_link: '#' }],
            },
          ]);
        } else {
          toast.error('Error al cargar el dashboard');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSave = useCallback(async () => {
    if (!mtaIP || !mtaPort) {
      playErrorSound();
      toast.error('Ingresa la IP y el puerto');
      return;
    }
    try {
      setSaving(true);
      await api.patch('/dashboard/license/network', { authorized_ip: mtaIP, authorized_port: parseInt(mtaPort) });
      playSuccessSound();
      toast.success('Configuración guardada');
    } catch (err: any) {
      if (import.meta.env.DEV) {
        playSuccessSound();
        toast.success('Configuración guardada (modo local)');
      } else {
        playErrorSound();
        toast.error(err.response?.data?.message || 'Error al guardar');
      }
    } finally { setSaving(false); }
  }, [mtaIP, mtaPort]);

  const handleCopy = useCallback(() => {
    const key = dashboardData?.license?.key || '';
    navigator.clipboard.writeText(`ConfigLicense = {\n    license = '${key}'\n}`).then(() => {
      setCopied(true);
      playSuccessSound();
      toast.success('Configuración copiada');
      setTimeout(() => setCopied(false), 1800);
    });
  }, [dashboardData]);

  const handleLogout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch {}
    logout();
    toast.success('Sesión cerrada');
    navigate('/');
  }, [logout, navigate]);

  const handleSubmitFeedback = useCallback(async () => {
    if (feedbackComment.trim().length < 10) { toast.error('El comentario debe tener al menos 10 caracteres'); return; }
    try {
      setSubmittingFeedback(true);
      const res = await api.post('/feedback', { rating: feedbackRating, comment: feedbackComment.trim(), product_id: feedbackProductId || undefined });
      setUserFeedbacks((prev) => [res.data?.data || res.data, ...prev]);
      setFeedbackComment(''); setFeedbackRating(5); setFeedbackProductId('');
      toast.success('¡Reseña enviada! Gracias por tu opinión');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al enviar la reseña');
    } finally { setSubmittingFeedback(false); }
  }, [feedbackRating, feedbackComment, feedbackProductId]);

  const handleDeleteFeedback = useCallback(async (id: number) => {
    try {
      setDeletingFeedbackId(id);
      await api.delete(`/feedback/${id}`);
      setUserFeedbacks((prev) => prev.filter((f) => f.id !== id));
      toast.success('Reseña eliminada');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al eliminar');
    } finally { setDeletingFeedbackId(null); }
  }, []);

  const username = user?.username || 'Usuario';
  const avatarUrl = user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=00ea00&color=0b0c10&size=80&bold=true`;
  const licenseKey = dashboardData?.license?.key || '— sin clave —';

  /* ─── Loading screen ─── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0f]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-[#1D9980] border-t-transparent rounded-full animate-spin" />
            <div className="absolute inset-0 w-12 h-12 border-2 border-[rgba(29,153,128,0.1)] rounded-full" />
          </div>
          <p className="text-[#555] text-sm font-medium">Cargando tu panel…</p>
        </div>
      </div>
    );
  }

  const navItems: { id: Section; icon: React.ElementType; label: string; badge?: number }[] = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'planes',    icon: Layers,          label: 'Mis Planes',   badge: userPlanes.length },
    { id: 'productos', icon: Package,          label: 'Mis Productos', badge: userProductos.length },
    { id: 'resenas',   icon: MessageSquare,   label: 'Mis Reseñas',  badge: userFeedbacks.length },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-['Inter'] relative overflow-x-clip flex flex-col">
      {/* Frosted glass blur background (igual que el carrito) */}
      <div className="fixed inset-0 bg-[url('https://i.imgur.com/z4iuzOO.png')] bg-cover bg-center blur-[6px] scale-105 z-0 pointer-events-none" />
      <div className="fixed inset-0 bg-[rgba(5,5,10,0.75)] z-0 pointer-events-none" />
      <div className="fixed top-[-180px] left-1/2 -translate-x-1/2 w-[720px] h-[400px] bg-[#1D9980] rounded-full blur-[220px] opacity-[0.05] pointer-events-none z-0" />

      <Navbar />

      <div className="relative z-10 flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 pt-8 pb-16 flex flex-col gap-6">
        {/* ══════════════════ TOP PROFILE BANNER ══════════════════ */}
        <section className="rounded-2xl p-5 sm:p-6 border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl border border-[#1D9980]/45 bg-[#08120f]/80 overflow-hidden shrink-0 flex items-center justify-center shadow-[0_0_20px_rgba(29,153,128,0.2)]">
              <img
                src={avatarUrl}
                alt={username}
                className={avatarUrl === '/logo.png' ? 'w-full h-full object-contain p-2' : 'w-full h-full object-cover'}
              />
            </div>
            <div>
              <span className="text-[0.65rem] font-bold uppercase tracking-[2.5px] text-[#28b89b] font-['Oxanium',sans-serif]">
                Área Cliente
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold italic text-white leading-tight font-['Chakra_Petch',sans-serif]">
                Hola, <span className="text-[#1D9980]">{username}</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-5 px-4 py-2.5 rounded-xl border border-white/8 bg-black/25">
              <div className="text-center">
                <p className="text-lg font-black text-white leading-none font-['Oxanium',sans-serif]">{userProductos.length}</p>
                <p className="text-[0.62rem] text-[#8ca098] uppercase tracking-wider mt-1">Productos</p>
              </div>
              <div className="w-px h-7 bg-white/10" />
              <div className="text-center">
                <p className="text-lg font-black text-white leading-none font-['Oxanium',sans-serif]">{userPlanes.length}</p>
                <p className="text-[0.62rem] text-[#8ca098] uppercase tracking-wider mt-1">Planes</p>
              </div>
              <div className="w-px h-7 bg-white/10" />
              <div className="text-center">
                <p className="text-lg font-black text-[#28b89b] leading-none font-['Oxanium',sans-serif]">{dashboardData?.purchases_count || 0}</p>
                <p className="text-[0.62rem] text-[#8ca098] uppercase tracking-wider mt-1">Compras</p>
              </div>
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#1D9980]/45 bg-[#1D9980]/15 text-[#28b89b] text-xs font-extrabold uppercase tracking-wider no-underline hover:bg-[#1D9980] hover:text-white transition-all font-['Oxanium',sans-serif]"
            >
              <ShoppingCart size={14} /> Tienda
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-white/10 bg-white/5 text-[#e09999] hover:border-[#ff4b4b]/45 hover:bg-[#ff4b4b]/10 hover:text-[#ff5c5c] cursor-pointer transition-all"
            >
              <LogOut size={15} />
            </button>
          </div>
        </section>

        {/* ══════════════════ HORIZONTAL TABS ══════════════════ */}
        <nav className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.025)] backdrop-blur-md w-fit">
          {navItems.map(({ id, icon: Icon, label, badge }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-all font-['Oxanium',sans-serif] border-0 ${
                  isActive
                    ? 'bg-[#1D9980] text-white shadow-[0_6px_20px_rgba(29,153,128,0.38)]'
                    : 'bg-transparent text-[#9cb0a7] hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
                {badge !== undefined && badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[0.65rem] ${isActive ? 'bg-white/20 text-white' : 'bg-white/10 text-[#28b89b]'}`}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ══════════════════ MAIN CONTENT ══════════════════ */}
        <main className="flex flex-col gap-6 min-w-0">

          {/* ──────────── SECTION: Dashboard ──────────── */}
          {activeSection === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6 items-start">
              {/* LEFT: Mis Productos + Tu última compra */}
              <div className="flex flex-col gap-6">
                <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.025)] backdrop-blur-md overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
                    <span className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2 font-['Oxanium',sans-serif]">
                      <Package size={15} className="text-[#1D9980]" /> Mis Productos
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveSection('productos')}
                      className="text-xs font-bold text-[#28b89b] bg-transparent border-0 cursor-pointer hover:underline flex items-center gap-1"
                    >
                      Ver todos <ChevronRight size={13} />
                    </button>
                  </div>
                  <div className="p-5">
                    {userProductos.length > 0 ? (
                      <div className="flex flex-col gap-3">
                        {userProductos.slice(0, 4).map((item) => (
                          <div key={item.id} className="flex items-center gap-4 p-3.5 rounded-xl border border-white/8 bg-black/25 hover:border-[#1D9980]/45 transition-all">
                            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#08120f] border border-white/10 flex items-center justify-center">
                              <img src={item.banner} alt={item.name} className="w-full h-full object-contain p-1" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-white truncate">{item.name}</p>
                              <p className="text-xs text-[#8ca098] mt-0.5">{item.version} · {item.purchaseDate}</p>
                            </div>
                            <button
                              type="button"
                              disabled={!item.downloadUrl}
                              onClick={() => item.downloadUrl && window.open(item.downloadUrl, '_blank')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D9980]/15 border border-[#1D9980]/35 text-[#28b89b] text-xs font-bold cursor-pointer shrink-0 hover:bg-[#1D9980] hover:text-white transition-all disabled:opacity-30"
                            >
                              <Download size={13} /> Descargar
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                        <Package size={30} className="text-white/15" />
                        <p className="text-sm text-[#8ca098]">No tienes productos activos aún.</p>
                        <Link to="/shop" className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#1D9980] text-white rounded-xl no-underline text-xs font-bold hover:bg-[#28b89b] transition-all">
                          Ir a la tienda
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tu última compra */}
                <div className="mt-10 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.025)] backdrop-blur-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-xl border border-[#1D9980]/35 bg-[#08120f]/80 overflow-hidden shrink-0 flex items-center justify-center">
                      <img
                        src={userProductos[0]?.banner || '/logo.png'}
                        alt={userProductos[0]?.name || 'Última compra'}
                        className="w-full h-full object-contain p-1.5"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1D9980]/15 border border-[#1D9980]/35 text-[0.62rem] font-bold uppercase tracking-widest text-[#28b89b] font-['Oxanium',sans-serif]">
                        Tu última compra
                      </span>
                      <h2 className="mt-1.5 text-lg font-extrabold italic text-white truncate font-['Chakra_Petch',sans-serif]">
                        {userProductos[0]?.name || 'Aún sin compras recientes'}
                      </h2>
                      <p className="text-xs text-[#8ca098] mt-0.5">
                        {userProductos[0]
                          ? `${userProductos[0].version} · Adquirido: ${userProductos[0].purchaseDate}`
                          : 'Explora la tienda y equipa tu servidor MTA.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {userProductos[0] ? (
                      <button
                        type="button"
                        disabled={!userProductos[0].downloadUrl}
                        onClick={() => userProductos[0].downloadUrl && window.open(userProductos[0].downloadUrl, '_blank')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D9980] hover:bg-[#28b89b] text-white text-xs font-extrabold uppercase tracking-wider border-0 cursor-pointer shadow-[0_6px_20px_rgba(29,153,128,0.35)] transition-all font-['Oxanium',sans-serif]"
                      >
                        <Download size={14} /> Descargar
                      </button>
                    ) : (
                      <Link
                        to="/shop"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D9980] hover:bg-[#28b89b] text-white text-xs font-extrabold uppercase tracking-wider no-underline shadow-[0_6px_20px_rgba(29,153,128,0.35)] font-['Oxanium',sans-serif]"
                      >
                        <ShoppingCart size={14} /> Ir a la tienda
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/12 bg-white/5 hover:border-[#1D9980]/45 text-xs font-bold uppercase tracking-wider text-white cursor-pointer transition-all font-['Oxanium',sans-serif]"
                    >
                      {copied ? <Check size={14} className="text-[#28b89b]" /> : <Copy size={14} className="text-[#28b89b]" />}
                      {copied ? 'Copiado' : 'Licencia'}
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT: Video "¿Cómo activar mi script?" + Licencia & Servidor */}
              <div className="flex flex-col gap-6">
                {/* Video tutorial */}
                <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.025)] backdrop-blur-md p-5 flex flex-col gap-3 shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-base font-extrabold italic text-white font-['Chakra_Petch',sans-serif]">
                      ¿Cómo activar mi script?
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1D9980]/15 border border-[#1D9980]/35 text-[0.62rem] font-bold uppercase tracking-widest text-[#28b89b] font-['Oxanium',sans-serif]">
                      Video
                    </span>
                  </div>
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10 bg-black/60">
                    {isDirectVideoFile(activationVideoUrl) ? (
                      <video
                        key={activationVideoUrl}
                        src={activationVideoUrl}
                        controls
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <iframe
                        key={toEmbedVideoUrl(activationVideoUrl)}
                        src={toEmbedVideoUrl(activationVideoUrl)}
                        title="¿Cómo activar mi script?"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    )}
                  </div>
                </div>

                {/* Configuración MTA & Licencia */}
                <div className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] backdrop-blur-md p-6 flex flex-col gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                <div className="flex items-center justify-between pb-3 border-b border-white/8">
                  <span className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2 font-['Oxanium',sans-serif]">
                    <Fingerprint size={16} className="text-[#1D9980]" /> Licencia &amp; Servidor
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[0.65rem] font-bold text-[#28b89b]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D9980] shadow-[0_0_8px_#1D9980]" />
                    Activa
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[0.68rem] font-bold text-[#8ca098] uppercase tracking-wider">IP del Servidor</label>
                    <input
                      type="text"
                      value={mtaIP}
                      onChange={(e) => setMtaIP(e.target.value)}
                      placeholder="0.0.0.0"
                      className="bg-black/35 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#1D9980] transition-all placeholder:text-white/25 w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[0.68rem] font-bold text-[#8ca098] uppercase tracking-wider">Puerto</label>
                    <input
                      type="text"
                      value={mtaPort}
                      onChange={(e) => setMtaPort(e.target.value)}
                      placeholder="22003"
                      className="bg-black/35 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm outline-none focus:border-[#1D9980] transition-all placeholder:text-white/25 w-full"
                    />
                  </div>
                </div>

                <div className="rounded-xl overflow-hidden bg-black/45 border border-white/8">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-white/6">
                    <span className="text-[0.62rem] font-bold tracking-[1.5px] text-[#8ca098] uppercase">lua config</span>
                    <span className="text-[0.62rem] text-[#e06c75]">No compartir</span>
                  </div>
                  <pre className="p-4 font-mono text-[0.78rem] leading-[1.75] text-white/75 whitespace-pre m-0 overflow-x-auto">
                    <span className="text-[#79b8ff]">ConfigLicense</span>{' = {\n    '}
                    <span className="text-[#b392f0]">license</span>{' = '}
                    <span className="text-[#28b89b]">'{licenseKey}'</span>{'\n}'}
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1D9980] hover:bg-[#28b89b] text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer transition-all shadow-[0_6px_20px_rgba(29,153,128,0.35)] border-0 disabled:opacity-40 font-['Oxanium',sans-serif]"
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Guardar
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider cursor-pointer transition-all border font-['Oxanium',sans-serif] ${
                      copied
                        ? 'bg-[#1D9980]/15 border-[#1D9980]/45 text-[#28b89b]'
                        : 'bg-white/5 border-white/12 text-white hover:border-[#1D9980]/45'
                    }`}
                  >
                    {copied ? <><Check size={14} /> Copiado</> : <><Copy size={14} /> Copiar</>}
                  </button>
                </div>
              </div>
              </div>
            </div>
          )}

          {/* ──────────── SECTION: Planes ──────────── */}
          {activeSection === 'planes' && (
            <div className="flex flex-col gap-5">
              <SectionHeader icon={Layers} title="Mis Planes" count={userPlanes.length} unit="plan" />
              {userPlanes.length > 0 ? (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
                  {userPlanes.map((p) => (
                    <ItemCard key={p.id} item={p} type="planes" onPlanClick={() => setSelectedPlan(p)} />
                  ))}
                </div>
              ) : (
                <EmptyState icon={Layers} title="No tienes planes activos" desc="Adquiere un plan para acceder a todos los beneficios." btnLabel="Ver planes" />
              )}
            </div>
          )}

          {/* ──────────── SECTION: Productos ──────────── */}
          {activeSection === 'productos' && (
            <div className="flex flex-col gap-5">
              <SectionHeader icon={Package} title="Mis Productos" count={userProductos.length} unit="producto" />
              {userProductos.length > 0 ? (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
                  {userProductos.map((p) => (
                    <ItemCard key={p.id} item={p} type="productos" />
                  ))}
                </div>
              ) : (
                <EmptyState icon={Package} title="No tienes productos activos" desc="Compra scripts y recursos para tu servidor MTA." btnLabel="Ir a la tienda" />
              )}
            </div>
          )}

          {/* ──────────── SECTION: Reseñas ──────────── */}
          {activeSection === 'resenas' && (
            <div className="flex flex-col gap-5">
              <SectionHeader icon={MessageSquare} title="Mis Reseñas" count={userFeedbacks.length} unit="reseña" />

              {/* New review form */}
              <div className="bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-4 border-b border-[rgba(255,255,255,0.04)]">
                  <Star size={14} className="text-[#1D9980]" />
                  <span className="text-sm font-bold text-white">Nueva Reseña</span>
                </div>
                <div className="p-5 flex flex-col gap-4">
                  {userProductos.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[0.68rem] font-bold text-[rgba(255,255,255,0.35)] uppercase tracking-[1px]">Producto (opcional)</label>
                      <select
                        value={feedbackProductId}
                        onChange={(e) => setFeedbackProductId(e.target.value ? Number(e.target.value) : '')}
                        className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)] rounded-xl px-3.5 py-2.5 text-white text-sm outline-none focus:border-[rgba(29,153,128,0.35)] transition-all appearance-none cursor-pointer w-full"
                      >
                        <option value="" className="bg-[#0d0d18]">Reseña general</option>
                        {userProductos.map((p) => (
                          <option key={p.id} value={p.id} className="bg-[#0d0d18]">{p.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[0.68rem] font-bold text-[rgba(255,255,255,0.35)] uppercase tracking-[1px]">Calificación</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFeedbackRating(star)}
                          className="p-1 transition-transform hover:scale-110 bg-transparent border-none cursor-pointer"
                        >
                          <Star size={22} className={`transition-colors ${star <= feedbackRating ? 'text-yellow-400 fill-yellow-400' : 'text-[rgba(255,255,255,0.12)]'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[0.68rem] font-bold text-[rgba(255,255,255,0.35)] uppercase tracking-[1px]">Comentario <span className="text-[rgba(255,255,255,0.2)] normal-case tracking-normal">(mín. 10 caracteres)</span></label>
                    <textarea
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder="Comparte tu experiencia con nosotros…"
                      rows={3}
                      maxLength={1000}
                      className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)] rounded-xl px-3.5 py-2.5 text-white text-sm outline-none focus:border-[rgba(29,153,128,0.35)] focus:bg-[rgba(29,153,128,0.02)] transition-all w-full placeholder:text-[rgba(255,255,255,0.2)] resize-none"
                    />
                    <span className="text-[0.65rem] text-[rgba(255,255,255,0.25)] text-right">{feedbackComment.length}/1000</span>
                  </div>

                  <button
                    onClick={handleSubmitFeedback}
                    disabled={submittingFeedback || feedbackComment.trim().length < 10}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#1D9980] text-[#0b0c10] font-bold text-sm cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(29,153,128,0.4)] shadow-[0_3px_12px_rgba(29,153,128,0.2)] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none border-none"
                  >
                    {submittingFeedback ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    Enviar Reseña
                  </button>
                </div>
              </div>

              {/* Reviews list */}
              {userFeedbacks.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {userFeedbacks.map((fb) => (
                    <div
                      key={fb.id}
                      className="bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] rounded-2xl p-5 hover:border-[rgba(29,153,128,0.12)] transition-all duration-300"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <div className="flex gap-0.5">
                              {[1,2,3,4,5].map((s) => (
                                <Star key={s} size={13} className={s <= fb.rating ? 'text-yellow-400 fill-yellow-400' : 'text-[rgba(255,255,255,0.12)]'} />
                              ))}
                            </div>
                            {fb.product && (
                              <span className="text-xs text-[rgba(29,153,128,0.7)] bg-[rgba(29,153,128,0.07)] border border-[rgba(29,153,128,0.15)] px-2 py-0.5 rounded-full">{fb.product.name}</span>
                            )}
                            {!fb.is_visible && (
                              <span className="text-xs text-yellow-500/60 bg-yellow-500/08 border border-yellow-500/20 px-2 py-0.5 rounded-full">Pendiente revisión</span>
                            )}
                          </div>
                          <p className="text-sm text-[rgba(255,255,255,0.65)] leading-relaxed">{fb.comment}</p>
                          <span className="text-[0.65rem] text-[rgba(255,255,255,0.25)] mt-2 block">
                            {new Date(fb.created_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteFeedback(fb.id)}
                          disabled={deletingFeedbackId === fb.id}
                          className="p-2 rounded-lg text-[rgba(255,255,255,0.2)] hover:text-[rgba(255,100,100,0.7)] hover:bg-[rgba(255,80,80,0.08)] transition-all disabled:opacity-50 cursor-pointer bg-transparent border-none"
                          title="Eliminar reseña"
                        >
                          {deletingFeedbackId === fb.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 py-14 text-center bg-[rgba(255,255,255,0.01)] border border-[rgba(255,255,255,0.04)] rounded-2xl">
                  <div className="w-14 h-14 rounded-full bg-[rgba(29,153,128,0.05)] border border-[rgba(29,153,128,0.1)] flex items-center justify-center">
                    <MessageSquare size={24} className="text-[rgba(29,153,128,0.3)]" />
                  </div>
                  <p className="text-sm font-bold text-[rgba(255,255,255,0.3)]">No tienes reseñas aún</p>
                  <p className="text-xs text-[rgba(255,255,255,0.2)] max-w-[240px]">¡Tu opinión nos ayuda a mejorar! Comparte tu experiencia.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <SiteFooter />

      {/* ══════════════════ PLAN MODAL ══════════════════ */}
      {selectedPlan && <PlanProductsModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} />}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   SUB-COMPONENTS
   ══════════════════════════════════════════════════ */

function SectionHeader({ icon: Icon, title, count, unit }: { icon: React.ElementType; title: string; count: number; unit: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-[rgba(29,153,128,0.08)] border border-[rgba(29,153,128,0.2)] rounded-lg flex items-center justify-center">
        <Icon size={15} className="text-[#1D9980]" />
      </div>
      <h2 className="text-lg font-extrabold text-white">{title}</h2>
      <span className="text-xs font-bold text-[rgba(255,255,255,0.35)] bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.07)] rounded-full px-3 py-0.5">
        {count} {unit}{count !== 1 ? (unit === 'plan' ? 'es' : unit === 'reseña' ? 's' : 's') : ''}
      </span>
    </div>
  );
}

function ItemCard({ item, type, onPlanClick }: { item: PlanItem | ProductItem; type: 'planes' | 'productos'; onPlanClick?: () => void }) {
  const isPlan = type === 'planes';
  const planItem = item as PlanItem;
  const prodItem = item as ProductItem;
  const isActive = isPlan ? planItem.daysRemaining > 0 : true;
  const hasProducts = isPlan && planItem.products?.length > 0;

  return (
    <div className="bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-[rgba(29,153,128,0.2)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.4),0_0_0_1px_rgba(29,153,128,0.05)] group">
      {/* Thumbnail */}
      <div className="relative w-full h-36 overflow-hidden bg-gradient-to-br from-[#0a0a12] to-[#0d120d]">
        <img src={item.banner} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,8,16,0.8)] to-transparent" />
        <span className={`absolute top-2.5 right-2.5 text-[0.6rem] font-bold uppercase tracking-[1px] px-2.5 py-1 rounded-full ${
          isActive ? 'bg-[rgba(29,153,128,0.15)] border border-[rgba(29,153,128,0.3)] text-[#1D9980]' : 'bg-[rgba(255,80,80,0.12)] border border-[rgba(255,80,80,0.3)] text-[rgba(255,100,100,0.8)]'
        }`}>
          {isActive ? 'Activo' : 'Expirado'}
        </span>
        {isPlan && (
          <span className="absolute top-2.5 left-2.5 text-[0.6rem] font-bold px-2.5 py-1 rounded-full bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.6)]">
            {planItem.products?.length || 0} productos
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3">
        <h3 className="text-sm font-bold text-white leading-tight">{item.name}</h3>
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-1.5 text-xs text-[rgba(255,255,255,0.3)]">
            <CalendarPlus size={10} /> {item.purchaseDate}
          </span>
          {isPlan ? (
            <span className="flex items-center gap-1.5 text-xs text-[rgba(255,255,255,0.3)]">
              <CalendarX size={10} /> Vence: {planItem.expiryDate}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-[rgba(255,255,255,0.3)]">
              <GitBranch size={10} /> {prodItem.version || 'v1.0.0'}
            </span>
          )}
        </div>
        <button
          disabled={isPlan ? !hasProducts : !prodItem.downloadUrl}
          onClick={() => { if (isPlan && onPlanClick) onPlanClick(); else if (!isPlan && prodItem.downloadUrl) window.open(prodItem.downloadUrl, '_blank'); }}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#1D9980] text-[#0b0c10] font-bold text-xs cursor-pointer transition-all shadow-[0_3px_12px_rgba(29,153,128,0.2)] hover:shadow-[0_6px_20px_rgba(29,153,128,0.4)] hover:-translate-y-0.5 disabled:opacity-25 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-y-0 border-none"
        >
          <Download size={13} /> {isPlan ? 'Ver Productos' : 'Descargar'}
        </button>
      </div>
    </div>
  );
}

function PlanProductsModal({ plan, onClose }: { plan: PlanItem; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-[rgba(0,0,0,0.75)] backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0d0d18] border border-[rgba(29,153,128,0.15)] rounded-2xl w-full max-w-md mx-4 shadow-[0_30px_80px_rgba(0,0,0,0.8),0_0_0_1px_rgba(29,153,128,0.05)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(255,255,255,0.05)]">
          <div>
            <h3 className="text-white font-bold text-sm">{plan.name}</h3>
            <p className="text-[rgba(29,153,128,0.5)] text-xs mt-0.5">
              {plan.products.length} producto{plan.products.length !== 1 ? 's' : ''} incluido{plan.products.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[rgba(255,255,255,0.25)] hover:text-white hover:bg-[rgba(255,255,255,0.05)] transition-all bg-transparent border-none cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Products */}
        <div className="p-4 max-h-[400px] overflow-y-auto flex flex-col gap-2">
          {plan.products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <Package size={28} className="text-[rgba(255,255,255,0.1)]" />
              <p className="text-[rgba(255,255,255,0.25)] text-sm">Este plan no tiene productos</p>
            </div>
          ) : (
            plan.products.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] hover:border-[rgba(29,153,128,0.15)] transition-all"
              >
                <div className="w-11 h-11 rounded-lg overflow-hidden bg-[rgba(255,255,255,0.04)] shrink-0 border border-[rgba(255,255,255,0.05)]">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Package size={16} className="text-[rgba(255,255,255,0.15)]" /></div>
                  )}
                </div>
                <p className="flex-1 text-white/75 text-sm font-medium truncate">{product.name}</p>
                <button
                  disabled={!product.download_link}
                  onClick={() => product.download_link && window.open(product.download_link, '_blank')}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1D9980] text-[#0b0c10] text-xs font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(29,153,128,0.4)] shadow-[0_2px_8px_rgba(29,153,128,0.2)] disabled:opacity-25 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 border-none cursor-pointer"
                >
                  <Download size={12} /> Descargar
                </button>
              </div>
            ))
          )}
        </div>

        <div className="px-6 py-4 border-t border-[rgba(255,255,255,0.05)]">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl border border-[rgba(255,255,255,0.07)] text-[rgba(255,255,255,0.4)] hover:text-white hover:bg-[rgba(255,255,255,0.03)] text-sm font-medium transition-all bg-transparent cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, desc, btnLabel }: { icon: React.ElementType; title: string; desc: string; btnLabel: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 px-5 text-center">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 bg-[#1D9980] blur-[30px] opacity-[0.08] rounded-full" />
        <div className="relative w-full h-full bg-[rgba(29,153,128,0.05)] border border-[rgba(29,153,128,0.12)] rounded-full flex items-center justify-center">
          <Icon size={28} className="text-[rgba(29,153,128,0.3)]" />
        </div>
      </div>
      <div>
        <h3 className="text-base font-bold text-[rgba(255,255,255,0.4)] mb-1">{title}</h3>
        <p className="text-sm text-[rgba(255,255,255,0.25)] max-w-[260px] leading-relaxed">{desc}</p>
      </div>
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 px-6 py-3 bg-[rgba(29,153,128,0.08)] border border-[rgba(29,153,128,0.25)] text-[#1D9980] rounded-full no-underline text-sm font-bold hover:bg-[#1D9980] hover:text-[#0b0c10] hover:shadow-[0_0_20px_rgba(29,153,128,0.4)] transition-all duration-300 mt-1"
      >
        <ShoppingBag size={14} /> {btnLabel}
      </Link>
    </div>
  );
}
