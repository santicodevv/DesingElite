import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ChevronRight, LayoutDashboard, LogOut, Shield } from 'lucide-react';

export default function UserMenu() {
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const avatarUrl = user.avatar;
  const isAdmin = user.role === 'admin';

  const isLogoFallback = avatarUrl === '/logo.png';

  return (
    <div ref={menuRef} className="relative z-50 flex items-center">
      {/* Avatar button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative flex items-center justify-center w-[36px] h-[36px] rounded-full overflow-hidden border-[1.5px] border-[#1D9980]/60 bg-[#08120f] hover:border-[#28b89b] transition-all duration-200 cursor-pointer hover:scale-105 focus:outline-none shadow-[0_0_14px_rgba(29,153,128,0.28)]"
      >
        <img
          src={avatarUrl}
          alt={user.username}
          className={isLogoFallback ? 'w-full h-full object-contain p-1' : 'w-full h-full object-cover'}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-[calc(100%+14px)] w-[258px] bg-gradient-to-b from-[#0e1714]/98 to-[#070b0a]/98 border border-[#1D9980]/40 rounded-2xl backdrop-blur-xl shadow-[0_22px_54px_rgba(0,0,0,0.82),0_0_30px_rgba(29,153,128,0.16)] overflow-hidden animate-fadeInDown">
          {/* Top laser accent */}
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#1D9980] to-transparent shadow-[0_0_14px_#1D9980]" />

          {/* User info header */}
          <div className="relative px-4 py-4 border-b border-white/10 bg-[radial-gradient(ellipse_80%_60%_at_20%_0%,rgba(29,153,128,0.16),transparent_70%)] flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full border border-[#1D9980]/55 bg-[#08120f] overflow-hidden shrink-0 flex items-center justify-center shadow-[0_0_16px_rgba(29,153,128,0.28)]">
              <img
                src={avatarUrl}
                alt="avatar"
                className={isLogoFallback ? 'w-full h-full object-contain p-1.5' : 'w-full h-full object-cover'}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[1rem] font-extrabold italic text-white truncate leading-tight font-['Chakra_Petch',sans-serif]">
                {user.username}
              </p>
              <span className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full bg-[#1D9980]/15 border border-[#1D9980]/35 text-[0.62rem] text-[#28b89b] uppercase tracking-[1.5px] font-bold font-['Oxanium',sans-serif]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1D9980] shadow-[0_0_6px_#1D9980]" />
                {user.role}
              </span>
            </div>
          </div>

          {/* Menu items */}
          <div className="p-2 flex flex-col gap-1">
            {/* Dashboard del cliente */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/dashboard');
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-[#cbd8d2] hover:text-white hover:bg-[#1D9980]/12 border border-transparent hover:border-[#1D9980]/30 transition-all duration-150 cursor-pointer bg-transparent text-left group font-['Oxanium',sans-serif]"
            >
              <span className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 group-hover:border-[#1D9980]/45 group-hover:bg-[#1D9980]/15 flex items-center justify-center transition-colors">
                  <LayoutDashboard size={15} className="text-[#28b89b]" />
                </span>
                Mi Dashboard
              </span>
              <ChevronRight size={14} className="text-white/25 group-hover:text-[#28b89b] group-hover:translate-x-0.5 transition-all" />
            </button>

            {/* Panel Admin */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/admin/dashboard');
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-[#cbd8d2] hover:text-white hover:bg-[#1D9980]/12 border border-transparent hover:border-[#1D9980]/30 transition-all duration-150 cursor-pointer bg-transparent text-left group font-['Oxanium',sans-serif]"
              >
                <span className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 group-hover:border-[#1D9980]/45 group-hover:bg-[#1D9980]/15 flex items-center justify-center transition-colors">
                    <Shield size={15} className="text-[#28b89b]" />
                  </span>
                  Panel Admin
                </span>
                <ChevronRight size={14} className="text-white/25 group-hover:text-[#28b89b] group-hover:translate-x-0.5 transition-all" />
              </button>
            )}

            <div className="h-px bg-white/8 mx-2 my-1" />

            {/* Logout */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-[#e09999] hover:text-[#ff5c5c] hover:bg-[#ff4b4b]/10 border border-transparent hover:border-[#ff4b4b]/30 transition-all duration-150 cursor-pointer bg-transparent text-left group font-['Oxanium',sans-serif]"
            >
              <span className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 group-hover:border-[#ff4b4b]/40 group-hover:bg-[#ff4b4b]/15 flex items-center justify-center transition-colors">
                <LogOut size={15} className="text-[#ff5c5c]" />
              </span>
              Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
