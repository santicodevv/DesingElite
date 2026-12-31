import { useState } from 'react';
import { Volume2, VolumeX, Crown, Sparkles, ShieldCheck } from 'lucide-react';
import { playIntroSound, setSoundEnabled } from '../lib/sounds';
import { setMusicPlaying, setMusicVolume } from '../lib/musicStore';
import InteractiveBackground from './InteractiveBackground';

const ENTERED_KEY = 'disenos_elite_entered';

export default function IntroGate() {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      if (window.location.pathname.startsWith('/auth/discord/callback')) {
        return false;
      }
      return sessionStorage.getItem(ENTERED_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [leaving, setLeaving] = useState(false);

  if (!visible) return null;

  const enterSite = (withSound: boolean) => {
    if (leaving) return;
    if (withSound) {
      playIntroSound();
      setMusicVolume(50);
      setMusicPlaying(true);
    } else {
      setSoundEnabled(false);
      setMusicPlaying(false);
    }
    try {
      sessionStorage.setItem(ENTERED_KEY, '1');
    } catch {
      // ignore
    }
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 550);
  };

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-hidden select-none transition-all duration-500 ease-out ${
        leaving ? 'opacity-0 scale-[1.04] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        @keyframes introKenBurns {
          0% { transform: scale(1.06) translate3d(0, 0, 0); }
          50% { transform: scale(1.13) translate3d(-1%, -0.8%, 0); }
          100% { transform: scale(1.06) translate3d(0, 0, 0); }
        }
        @keyframes introAuroraA {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.2; }
          50% { transform: translate3d(6%, -5%, 0) scale(1.18); opacity: 0.34; }
        }
        @keyframes introAuroraB {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1.05); opacity: 0.16; }
          50% { transform: translate3d(-6%, 5%, 0) scale(0.92); opacity: 0.28; }
        }
        @keyframes introFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes introShimmer {
          0% { transform: translateX(-140%) skewX(-20deg); }
          100% { transform: translateX(240%) skewX(-20deg); }
        }
        @keyframes introEq {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
      `}</style>

      {/* Fondo animado: imagen con Ken Burns + blur + viñeta */}
      <div
        className="absolute inset-0 bg-cover bg-center blur-[6px]"
        style={{
          backgroundImage: "url('https://i.imgur.com/z4iuzOO.png')",
          animation: 'introKenBurns 22s ease-in-out infinite',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(29,153,128,0.18) 0%, rgba(5,10,9,0.84) 50%, rgba(2,4,5,0.97) 100%)',
        }}
      />

      {/* Auroras esmeralda suaves */}
      <div
        className="absolute -top-24 left-[12%] w-[520px] h-[520px] rounded-full bg-[#1D9980] blur-[170px] pointer-events-none"
        style={{ animation: 'introAuroraA 11s ease-in-out infinite' }}
      />
      <div
        className="absolute -bottom-24 right-[10%] w-[480px] h-[480px] rounded-full bg-[#28b89b] blur-[180px] pointer-events-none"
        style={{ animation: 'introAuroraB 14s ease-in-out infinite' }}
      />

      {/* Red de partículas interactiva en vivo */}
      <div className="absolute inset-0 pointer-events-none opacity-80">
        <InteractiveBackground />
      </div>

      {/* HUD superior e inferior */}
      <div className="hidden sm:flex items-center justify-between absolute top-6 inset-x-8 text-[11px] font-bold tracking-[0.22em] uppercase text-white/45 font-['Oxanium',sans-serif]">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#1D9980] shadow-[0_0_12px_#1D9980] animate-pulse" />
          DE // SYSTEM READY
        </span>
        <span className="text-[#28b89b]/85">SCRIPTS · MOTOS · CARROS · MODELOS</span>
      </div>

      <div className="hidden sm:flex items-center justify-between absolute bottom-6 inset-x-8 text-[10px] font-semibold tracking-[0.2em] uppercase text-white/35 font-['Oxanium',sans-serif]">
        <span>EST. 2026 · DISEÑOS ELITE</span>
        <span>EXPERIENCE GATE v2.0</span>
      </div>

      {/* Card central más dura con esquinas tácticas y glow */}
      <div className="relative w-full max-w-[460px]">
        {/* Glow exterior detrás de la card */}
        <div className="absolute -inset-1 rounded-[28px] bg-gradient-to-b from-[#1D9980]/40 via-[#1D9980]/10 to-[#28b89b]/35 blur-xl opacity-70 pointer-events-none" />

        <div className="relative rounded-3xl bg-[rgba(7,12,11,0.78)] backdrop-blur-2xl border border-[#1D9980]/40 shadow-[0_30px_100px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] p-8 sm:p-10 text-center overflow-hidden">
          {/* Esquinas tácticas HUD */}
          <span className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#28b89b] rounded-tl-md pointer-events-none" />
          <span className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#28b89b] rounded-tr-md pointer-events-none" />
          <span className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-[#28b89b] rounded-bl-md pointer-events-none" />
          <span className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-[#28b89b] rounded-br-md pointer-events-none" />

          {/* Barra superior de energía */}
          <div className="absolute top-0 inset-x-12 h-[2px] bg-gradient-to-r from-transparent via-[#28b89b] to-transparent shadow-[0_0_16px_#1D9980]" />

          {/* Badge superior */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#1D9980]/15 border border-[#1D9980]/40 text-[#28b89b] text-[10px] font-bold tracking-[0.22em] uppercase mb-5 font-['Oxanium',sans-serif]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Acceso Oficial · Store
          </div>

          {/* Emblema con 3 aros HUD y flotación */}
          <div
            className="relative w-32 h-32 mx-auto mb-5 flex items-center justify-center"
            style={{ animation: 'introFloat 4.2s ease-in-out infinite' }}
          >
            <div className="absolute inset-0 rounded-full border border-dashed border-[#1D9980]/55 animate-[spin_20s_linear_infinite]" />
            <div className="absolute inset-2 rounded-full border-2 border-t-[#28b89b] border-r-transparent border-b-[#1D9980]/40 border-l-transparent animate-[spin_8s_linear_infinite_reverse]" />
            <div className="absolute inset-4 rounded-full border border-[#1D9980]/30" />
            <div className="absolute inset-5 rounded-full bg-[#1D9980]/25 blur-xl" />
            <img
              src="/logo.png"
              alt="Diseños Elite"
              className="relative w-24 h-24 object-contain drop-shadow-[0_0_28px_rgba(29,153,128,0.8)]"
            />
          </div>

          {/* Marca */}
          <h1 className="flex items-center justify-center gap-2 text-3xl sm:text-[2.5rem] leading-none font-black italic tracking-wide font-['Chakra_Petch',sans-serif]">
            <Crown className="w-6 h-6 text-[#28b89b] -mt-1 shrink-0 drop-shadow-[0_0_10px_rgba(29,153,128,0.7)]" fill="currentColor" />
            <span className="text-white drop-shadow-[0_2px_12px_rgba(255,255,255,0.2)]">
              DISEÑOS
            </span>
            <span className="text-[#1D9980] drop-shadow-[0_0_22px_rgba(29,153,128,0.7)]">
              Elite
            </span>
          </h1>

          {/* Línea divisora + ecualizador animado */}
          <div className="flex items-center justify-center gap-3 my-5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#1D9980]/50" />
            <div className="flex items-end gap-1 h-4" aria-hidden="true">
              {[0, 140, 280, 90, 220].map((delay, i) => (
                <span
                  key={i}
                  className="w-1 h-4 rounded-full bg-gradient-to-t from-[#1D9980] to-[#28b89b] origin-bottom"
                  style={{ animation: `introEq 0.9s ease-in-out infinite ${delay}ms` }}
                />
              ))}
            </div>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#1D9980]/50" />
          </div>

          <p className="text-white/70 text-sm mb-7 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#28b89b] shrink-0" />
            La experiencia suena mejor con audio.
          </p>

          {/* Botones */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => enterSite(true)}
              className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-gradient-to-r from-[#1D9980] to-[#28b89b] hover:from-[#22ad91] hover:to-[#32cbb0] text-white font-bold text-sm tracking-wider uppercase transition-all duration-200 shadow-[0_12px_36px_rgba(29,153,128,0.45)] hover:shadow-[0_16px_44px_rgba(40,184,155,0.6)] hover:-translate-y-0.5 cursor-pointer font-['Oxanium',sans-serif]"
            >
              <span
                className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none"
                style={{ animation: 'introShimmer 2.8s ease-in-out infinite' }}
              />
              <Volume2 className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Entrar con sonido</span>
            </button>

            <button
              type="button"
              onClick={() => enterSite(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] hover:border-white/[0.2] text-white/60 hover:text-white text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer font-['Oxanium',sans-serif]"
            >
              <VolumeX className="w-3.5 h-3.5" />
              Entrar sin sonido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
