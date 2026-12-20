import React from 'react';
import { OFFICIAL_DROZ_LOGO_SRC } from './DrozLogo.tsx';

interface DrozSplashLoaderProps {
  label?: string;
  compact?: boolean;
}

export const DrozSplashLoader: React.FC<DrozSplashLoaderProps> = ({
  label = 'Preparing your digital campus...',
  compact = false,
}) => {
  return (
    <div
      className={`${
        compact
          ? 'py-16 px-6 rounded-3xl bg-slate-950/95 border border-slate-800'
          : 'fixed inset-0 z-50 bg-gradient-to-br from-[#06132E] via-[#0B2256] to-[#1342A3]'
      } flex flex-col items-center justify-center text-white select-none`}
      role="status"
      aria-live="polite"
    >
      {/* Ambient layered blue aura */}
      <div className="relative flex items-center justify-center mb-7">
        <div className="absolute w-40 h-40 rounded-full bg-sky-400/25 blur-2xl animate-droz-glow pointer-events-none" />
        <div className="relative w-28 h-28 rounded-3xl bg-white shadow-2xl shadow-blue-950/60 p-3 flex items-center justify-center overflow-hidden ring-1 ring-white/40">
          {/* Exact official three-part logo segmented seamlessly along horizontal bands */}
          <img
            src={OFFICIAL_DROZ_LOGO_SRC}
            alt="Droz Learning Official Logo"
            className="absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)] object-contain animate-droz-bar-1"
            style={{ clipPath: 'inset(0% 0% 65% 0%)' }}
          />
          <img
            src={OFFICIAL_DROZ_LOGO_SRC}
            alt=""
            aria-hidden="true"
            className="absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)] object-contain animate-droz-bar-2"
            style={{ clipPath: 'inset(35% 0% 35% 0%)' }}
          />
          <img
            src={OFFICIAL_DROZ_LOGO_SRC}
            alt=""
            aria-hidden="true"
            className="absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)] object-contain animate-droz-bar-3"
            style={{ clipPath: 'inset(65% 0% 0% 0%)' }}
          />
        </div>
      </div>

      {/* Typography lockup */}
      <div className="text-center space-y-1.5">
        <h2
          className="text-2xl sm:text-3xl font-black tracking-[0.14em] text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          DROZ LEARNING
        </h2>
        <p className="text-xs sm:text-sm font-bold tracking-[0.26em] text-sky-300">
          STUDY WITHOUT LIMITS
        </p>
      </div>

      {/* Sleek progress rail */}
      <div className="mt-7 w-56 sm:w-64 h-1.5 rounded-full bg-white/15 overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-[#29B6F6] via-[#60A5FA] to-white animate-droz-sweep" />
      </div>

      <p className="mt-3 text-xs text-sky-100/80 font-medium">{label}</p>
    </div>
  );
};
