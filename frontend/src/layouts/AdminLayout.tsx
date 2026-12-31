import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  BookOpen,
  MessageSquare,
  Users,
  Tag,
  ShoppingBag,
  Award,
  Sparkles,
  Video,
  Music,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Home,
  Settings,
  Store,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import api from '../lib/axios';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
  { label: 'Productos', icon: Package, path: '/admin/products' },
  { label: 'Planes', icon: BookOpen, path: '/admin/plans' },
  { label: 'Usuarios', icon: Users, path: '/admin/users' },
  { label: 'Compras', icon: ShoppingBag, path: '/admin/purchases' },
  { label: 'Cupones', icon: Tag, path: '/admin/coupons' },
  { label: 'Feedback', icon: MessageSquare, path: '/admin/feedback' },
  { label: 'Música de inicio', icon: Music, path: '/admin/intro-music' },
  { label: 'Cómo activar tu script', icon: Video, path: '/admin/activation-video' },
  { label: 'Patrocinadores', icon: Award, path: '/admin/sponsors' },
  { label: 'Promoción', icon: Sparkles, path: '/admin/promos' },
  { label: 'Configuracion', icon: Settings, path: '/admin/settings' },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    logout();
    toast.success('Sesión cerrada');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex relative overflow-x-clip">
      {/* Frosted glass blur background */}
      <div className="fixed inset-0 bg-[url('https://i.imgur.com/z4iuzOO.png')] bg-cover bg-center blur-[6px] scale-105 z-0 pointer-events-none" />
      <div className="fixed inset-0 bg-[rgba(5,5,10,0.8)] z-0 pointer-events-none" />
      <div className="fixed top-[-160px] left-1/2 -translate-x-1/2 w-[720px] h-[380px] bg-[#1D9980] rounded-full blur-[220px] opacity-[0.06] z-0 pointer-events-none" />

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── SIDEBAR ── */}
      <aside
        className={`
        fixed top-0 left-0 h-screen z-30 w-64 flex flex-col
        bg-[rgba(10,14,13,0.9)] border-r border-white/[0.08] backdrop-blur-xl
        transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto lg:h-screen lg:sticky lg:top-0
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/[0.08]">
          <div className="w-10 h-10 rounded-xl bg-[#1D9980]/15 border border-[#1D9980]/35 flex items-center justify-center flex-shrink-0 p-1.5 shadow-[0_0_16px_rgba(29,153,128,0.22)]">
            <img src="/logo.png" alt="Diseños Elite" className="w-full h-full object-contain" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-white font-extrabold italic text-sm tracking-wide font-['Chakra_Petch',sans-serif]">
              <span className="text-[#1D9980]">DISEÑOS</span> · ELITE
            </span>
            <span className="text-[#28b89b] text-[10px] font-bold uppercase tracking-widest mt-1 font-['Oxanium',sans-serif]">
              Admin Panel
            </span>
          </div>
          {/* Close btn mobile */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden text-white/30 hover:text-white/70 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest px-3 pb-2 font-['Oxanium',sans-serif]">
            Menú
          </p>
          {NAV_ITEMS.map(({ label, icon: Icon, path }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm
                transition-all duration-150 group relative
                ${
                  isActive
                    ? 'bg-[#1D9980]/15 text-[#28b89b] border border-[#1D9980]/35 shadow-[0_0_18px_rgba(29,153,128,0.12)]'
                    : 'text-white/50 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-[#1D9980] rounded-full shadow-[0_0_10px_#1D9980]" />
                  )}
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#28b89b]' : 'text-white/35 group-hover:text-white/75'}`}
                  />
                  <span className="font-semibold">{label}</span>
                  {isActive && (
                    <ChevronRight className="w-3.5 h-3.5 ml-auto text-[#28b89b]/70" />
                  )}
                </>
              )}
            </NavLink>
          ))}

          <div className="h-px bg-white/[0.06] my-3" />
          <button
            type="button"
            onClick={() => {
              navigate('/shop');
              setSidebarOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-white/45 hover:text-[#28b89b] hover:bg-[#1D9980]/10 border border-transparent hover:border-[#1D9980]/25 transition-all cursor-pointer bg-transparent"
          >
            <Store className="w-4 h-4" />
            <span>Ver Tienda</span>
          </button>
        </nav>

        {/* User / Logout */}
        <div className="p-3 border-t border-white/[0.08] relative">
          {/* UserMenu popup */}
          {userMenuOpen && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-[#0d1412]/95 border border-[#1D9980]/30 rounded-xl overflow-hidden shadow-xl shadow-black/60 backdrop-blur-xl">
              <button
                onClick={() => {
                  navigate('/');
                  setUserMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/60 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer bg-transparent border-0"
              >
                <Home className="w-4 h-4 text-[#28b89b]" />
                <span>Ir al inicio</span>
              </button>
              <div className="h-px bg-white/[0.06] mx-3" />
              <button
                onClick={() => {
                  handleLogout();
                  setUserMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer bg-transparent border-0"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          )}

          {/* User card */}
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.03] hover:bg-[#1D9980]/10 border border-white/[0.07] hover:border-[#1D9980]/35 transition-all duration-150 group cursor-pointer"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className={user.avatar === '/logo.png' ? 'w-8 h-8 rounded-full object-contain p-1 bg-[#08120f] border border-[#1D9980]/40 flex-shrink-0' : 'w-8 h-8 rounded-full object-cover flex-shrink-0'}
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#1D9980]/20 flex items-center justify-center flex-shrink-0">
                <span className="text-[#28b89b] text-xs font-bold">
                  {user?.username?.[0]?.toUpperCase()}
                </span>
              </div>
            )}
            <div className="flex flex-col leading-none min-w-0 text-left">
              <span className="text-white/90 text-xs font-bold truncate">
                {user?.username}
              </span>
              <span className="text-[#28b89b] text-[10px] font-semibold mt-0.5">
                Administrador
              </span>
            </div>
            <ChevronRight
              className={`w-3.5 h-3.5 ml-auto text-white/30 transition-transform duration-200 ${userMenuOpen ? '-rotate-90' : 'rotate-90'}`}
            />
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Topbar mobile */}
        <header className="lg:hidden flex items-center gap-4 px-4 py-3.5 border-b border-white/[0.08] bg-[rgba(10,14,13,0.92)] backdrop-blur-md">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white/50 hover:text-white transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="" className="w-6 h-6 object-contain" />
            <span className="text-white font-extrabold italic text-sm font-['Chakra_Petch',sans-serif]">
              <span className="text-[#1D9980]">DISEÑOS</span> · ELITE
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-5 lg:p-7 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
