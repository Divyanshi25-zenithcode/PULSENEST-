import React from 'react';

interface PulseNestLogoProps {
  compact?: boolean;
  onClick?: () => void;
  variant?: 'hero' | 'workspace';
}

/**
 * Distinctive PulseNest emblem combining a protective circular nest arc
 * and a crisp heartbeat ECG waveform.
 */
export const PulseNestLogo: React.FC<PulseNestLogoProps> = ({
  compact = false,
  onClick,
  variant = 'workspace',
}) => {
  const isHero = variant === 'hero';
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2 sm:gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 rounded-xl p-1 -m-1 transition shrink-0"
      aria-label="PulseNest — Return to top hero"
    >
      <div className="relative flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300/15 via-emerald-300/10 to-sky-300/15 border border-amber-300/30 shadow-[0_0_20px_rgba(233,180,100,0.18)] group-hover:border-amber-300/60 transition">
        <svg
          viewBox="0 0 40 40"
          className="h-5 w-5 sm:h-7 sm:w-7"
          fill="none"
          aria-hidden="true"
        >
          {/* Protective circular nest arcs */}
          <path
            d="M8.5 23.5C7 17.5 10.5 10.5 17.5 8.5C24.5 6.5 31.5 10.5 33 17.5"
            stroke="url(#nestGold)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M31.5 23C29.8 28.8 24.4 32.5 18.2 31.8C13.8 31.3 10.4 28.6 8.8 25"
            stroke="url(#nestMint)"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M12.5 27.2C16.2 29.8 23.5 29.8 27.5 27.2"
            stroke="url(#nestGold)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Heartbeat ECG waveform */}
          <path
            d="M6.5 20.5H13L15.8 14L19.4 26.8L22.8 11.5L25.8 22.8L27.8 20.5H33.5"
            stroke="#F8FAFC"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="nestGold" x1="8" y1="8" x2="32" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE68A" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id="nestMint" x1="8" y1="22" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A7F3D0" />
              <stop offset="1" stopColor="#7DD3FC" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="leading-none">
        <div
          className={`font-display font-extrabold tracking-[0.09em] sm:tracking-[0.16em] uppercase ${
            compact ? 'text-sm sm:text-base' : 'text-[13px] sm:text-[20px]'
          } ${isHero ? 'text-slate-50 drop-shadow-[0_0_12px_rgba(255,255,255,0.22)]' : 'text-slate-900 dark:text-slate-50'}`}
        >
          PULSENEST
        </div>
        {/* Subtitle in ~1/3 size of PULSENEST directly below */}
        <div
          className={`mt-1 text-[5.5px] sm:text-[7.5px] font-semibold tracking-[0.14em] sm:tracking-[0.26em] uppercase ${
            isHero ? 'text-amber-200/75' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          personal health tracker
        </div>
      </div>
    </button>
  );
};
