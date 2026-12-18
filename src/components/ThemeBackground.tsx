import React from 'react';
import type { ThemeMode } from '../types/health';

interface ThemeBackgroundProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

/**
 * Workspace atmospheric background:
 * - Light mode: soft off-white / ivory with subtle animated heartbeat ECG lines.
 * - Dark mode: deep navy with subtle floating pastel particles.
 */
export const ThemeBackground: React.FC<ThemeBackgroundProps> = ({ theme, reducedMotion }) => {
  if (theme === 'light') {
    return (
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#FAF9F6]"
        aria-hidden="true"
      >
        <div
          className="absolute -top-40 -left-40 h-96 w-96 rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, #A7F3D0 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-1/3 -right-32 h-96 w-96 rounded-full opacity-35 blur-3xl"
          style={{ background: 'radial-gradient(circle, #DDD6FE 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, #BAE6FD 0%, transparent 70%)' }}
        />

        {/* Subtle animated heartbeat ECG lines */}
        <div className="absolute inset-x-0 top-28 opacity-[0.14]">
          <div className={`flex w-[200%] ${reducedMotion ? '' : 'animate-ecg-slide'}`}>
            {[0, 1].map((idx) => (
              <svg
                key={idx}
                viewBox="0 0 1200 120"
                className="w-1/2 h-24 shrink-0"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 60 H220 L245 60 L260 26 L280 96 L300 14 L322 76 L338 60 H580 L605 60 L620 32 L638 88 L658 22 L678 72 L695 60 H940 L965 60 L980 28 L1000 94 L1020 18 L1042 74 L1058 60 H1200"
                  stroke="#0EA5E9"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ))}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-20 opacity-[0.11]">
          <div className={`flex w-[200%] ${reducedMotion ? '' : 'animate-ecg-slide'}`} style={{ animationDuration: '24s' }}>
            {[0, 1].map((idx) => (
              <svg
                key={idx}
                viewBox="0 0 1200 120"
                className="w-1/2 h-20 shrink-0"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 60 H310 L330 34 L348 88 L368 20 L388 74 L404 60 H780 L802 28 L820 92 L840 16 L860 72 L878 60 H1200"
                  stroke="#10B981"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#0B1120]"
      aria-hidden="true"
    >
      <div
        className="absolute -top-32 left-1/4 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/2 -right-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #A78BFA 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-24 left-12 h-80 w-80 rounded-full opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, #34D399 0%, transparent 70%)' }}
      />

      {/* Subtle pastel ambient particles + soft golden digital lines in dark navy workspace */}
      <svg className="h-full w-full opacity-45" viewBox="0 0 1440 900" fill="none" preserveAspectRatio="none">
        <g stroke="#E9B464" strokeOpacity="0.14" strokeWidth="1">
          <path d="M 0 180 L 220 180 L 270 230 L 540 230" />
          <path d="M 920 120 L 1140 120 L 1200 175 L 1440 175" />
          <path d="M 0 680 L 190 680 L 250 740 L 620 740" />
          <path d="M 880 720 L 1080 720 L 1140 660 L 1440 660" />
        </g>
        {[
          { cx: 140, cy: 180, r: 2, fill: '#A7F3D0' },
          { cx: 340, cy: 90, r: 1.5, fill: '#DDD6FE' },
          { cx: 610, cy: 220, r: 2.2, fill: '#BAE6FD' },
          { cx: 880, cy: 140, r: 1.8, fill: '#FED7AA' },
          { cx: 1180, cy: 260, r: 2.1, fill: '#A7F3D0' },
          { cx: 1320, cy: 480, r: 1.7, fill: '#DDD6FE' },
          { cx: 990, cy: 650, r: 2.3, fill: '#BAE6FD' },
          { cx: 520, cy: 740, r: 1.9, fill: '#FED7AA' },
          { cx: 210, cy: 610, r: 2, fill: '#DDD6FE' },
          { cx: 740, cy: 490, r: 1.6, fill: '#A7F3D0' },
        ].map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill={dot.fill}
            className={reducedMotion ? '' : 'animate-pulse-slow'}
            style={{ animationDelay: `${idx * 0.5}s` }}
          />
        ))}
      </svg>
    </div>
  );
};
