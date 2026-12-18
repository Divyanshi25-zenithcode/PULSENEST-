import React, { useEffect, useRef } from 'react';

interface HeroNetworkBackgroundProps {
  reducedMotion: boolean;
}

interface NetworkRunner {
  path: Array<[number, number]>;
  progress: number;
  speed: number;
  delay: number;
}

/**
 * Reusable full-hero animated futuristic background:
 * - Deep near-black & dark plum radial base + subtle burgundy glow behind the right tree
 * - Fine dotted grid across the hero
 * - Thin horizontal & diagonal digital circuit pathways + floating IC chip
 * - Drifting golden particles & animated light pulses traveling along circuit pathways
 * - Pauses automatically when tab is hidden and respects prefers-reduced-motion
 */
export const HeroNetworkBackground: React.FC<HeroNetworkBackgroundProps> = ({
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerOffsetRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const resize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', resize);

    const isMobile = width < 768;
    const particleCount = isMobile ? 28 : 68;

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.75 + Math.random() * 2.0,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.09 - Math.random() * 0.24,
      alpha: 0.2 + Math.random() * 0.65,
      twinkleSpeed: 0.012 + Math.random() * 0.022,
      phase: Math.random() * Math.PI * 2,
    }));

    // Normalized pathway runners (0..1 coordinates mapped to canvas size)
    const runners: NetworkRunner[] = [
      {
        path: [
          [0, 0.7],
          [0.12, 0.7],
          [0.17, 0.76],
          [0.29, 0.76],
          [0.33, 0.71],
          [0.44, 0.71],
        ],
        progress: 0.1,
        speed: 0.0032,
        delay: 0,
      },
      {
        path: [
          [0, 0.76],
          [0.09, 0.76],
          [0.14, 0.82],
          [0.31, 0.82],
          [0.37, 0.77],
          [0.48, 0.77],
        ],
        progress: 0.55,
        speed: 0.0026,
        delay: 0,
      },
      {
        path: [
          [0.46, 0.14],
          [0.62, 0.14],
          [0.67, 0.2],
          [0.84, 0.2],
          [0.9, 0.14],
          [1.0, 0.14],
        ],
        progress: 0.3,
        speed: 0.0029,
        delay: 0,
      },
      {
        path: [
          [0.04, 0.18],
          [0.16, 0.18],
          [0.21, 0.24],
          [0.34, 0.24],
        ],
        progress: 0.7,
        speed: 0.0024,
        delay: 0,
      },
    ];

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || reducedMotion) return;
      pointerOffsetRef.current.targetX = (e.clientX / window.innerWidth - 0.5) * 16;
      pointerOffsetRef.current.targetY = (e.clientY / window.innerHeight - 0.5) * 12;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let rafId = 0;

    const getPointOnPolyline = (
      pts: Array<[number, number]>,
      t: number
    ): [number, number] => {
      const segs = pts.length - 1;
      const scaled = Math.min(segs - 0.0001, Math.max(0, t * segs));
      const idx = Math.floor(scaled);
      const localT = scaled - idx;
      const [x1, y1] = pts[idx];
      const [x2, y2] = pts[idx + 1];
      return [(x1 + (x2 - x1) * localT) * width, (y1 + (y2 - y1) * localT) * height];
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const pOff = pointerOffsetRef.current;
      pOff.x += (pOff.targetX - pOff.x) * 0.06;
      pOff.y += (pOff.targetY - pOff.y) * 0.06;

      // Softly drifting golden particles
      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.twinkleSpeed;
          if (p.y < -10) p.y = height + 10;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        const glowAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.phase));
        const px = p.x + pOff.x * (p.r * 0.35);
        const py = p.y + pOff.y * (p.r * 0.35);

        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249, 214, 140, ${glowAlpha.toFixed(3)})`;
        ctx.fill();

        if (p.r > 1.7) {
          ctx.beginPath();
          ctx.arc(px, py, p.r * 3.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(233, 180, 100, ${(glowAlpha * 0.14).toFixed(3)})`;
          ctx.fill();
        }
      }

      // Glowing dots moving smoothly along background circuit pathways
      if (!reducedMotion && !isMobile) {
        for (const r of runners) {
          r.progress = (r.progress + r.speed) % 1;
          const [rx, ry] = getPointOnPolyline(r.path, r.progress);
          ctx.beginPath();
          ctx.arc(rx, ry, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 250, 224, 0.95)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(rx, ry, 7.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(242, 200, 121, 0.28)';
          ctx.fill();
        }
      }

      if (!reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Near-black & dark plum gradient + burgundy glow behind right tree */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 73% 50%, rgba(102, 34, 58, 0.42) 0%, rgba(36, 12, 34, 0.88) 38%, rgba(12, 5, 16, 0.98) 68%, #050307 100%)',
        }}
      />

      {/* Fine dotted grid across entire hero */}
      <div className="hero-dot-grid absolute inset-0 opacity-60" />

      {/* Horizontal and diagonal digital pathways matching reference screenshot */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-75"
        fill="none"
      >
        {/* Lower-left & upper digital traces */}
        <g stroke="#B98442" strokeWidth="1.15" strokeOpacity="0.45">
          <path d="M 0 630 L 173 630 L 245 684 L 418 684 L 475 639 L 634 639" />
          <path d="M 0 684 L 130 684 L 202 738 L 446 738 L 533 693 L 691 693" />
          <path d="M 28 756 L 230 756 L 288 796 L 510 796" />
          <path d="M 662 126 L 892 126 L 964 180 L 1210 180 L 1296 126 L 1440 126" />
          <path d="M 58 162 L 230 162 L 302 216 L 490 216" />
          <path d="M 1050 790 L 1230 790 L 1280 755 L 1440 755" />
        </g>

        {/* Illuminated pathway intersection dots */}
        <g fill="#FDE68A">
          <circle cx="173" cy="630" r="2.8" />
          <circle cx="418" cy="684" r="2.4" />
          <circle cx="634" cy="639" r="2.5" />
          <circle cx="202" cy="738" r="3" />
          <circle cx="446" cy="738" r="2.5" />
          <circle cx="510" cy="796" r="2.4" />
          <circle cx="964" cy="180" r="2.3" />
          <circle cx="302" cy="216" r="2.3" />
        </g>

        {/* Slow moving light pulses along background horizontal/diagonal lines */}
        {!reducedMotion && (
          <g stroke="#FFFBEB" strokeWidth="1.9" strokeLinecap="round">
            <path
              d="M 0 630 L 173 630 L 245 684 L 418 684 L 475 639 L 634 639"
              className="animate-trace-slide"
              style={{ animationDelay: '0.4s' }}
            />
            <path
              d="M 0 684 L 130 684 L 202 738 L 446 738 L 533 693 L 691 693"
              className="animate-trace-slide"
              style={{ animationDelay: '2.6s' }}
            />
            <path
              d="M 662 126 L 892 126 L 964 180 L 1210 180 L 1296 126 L 1440 126"
              className="animate-trace-slide"
              style={{ animationDelay: '1.4s' }}
            />
          </g>
        )}

        {/* Mid-left floating microchip echoing the reference, positioned cleanly in open space */}
        <g transform="translate(602, 558)" className="hidden lg:block">
          {[9, 17, 25, 33].map((pos) => (
            <g key={`v-${pos}`} stroke="#E9B464" strokeWidth="1.35">
              <line x1={pos} y1="-6" x2={pos} y2="0" />
              <line x1={pos} y1="36" x2={pos} y2="42" />
            </g>
          ))}
          {[9, 18, 27].map((pos) => (
            <g key={`h-${pos}`} stroke="#E9B464" strokeWidth="1.35">
              <line x1="-6" y1={pos} x2="0" y2={pos} />
              <line x1="42" y1={pos} x2="48" y2={pos} />
            </g>
          ))}
          <rect
            x="0"
            y="0"
            width="42"
            height="36"
            rx="5"
            fill="#120715"
            stroke="#F2C879"
            strokeWidth="1.7"
          />
          <rect
            x="8"
            y="8"
            width="26"
            height="20"
            rx="3"
            stroke="#E9B464"
            strokeOpacity="0.7"
          />
        </g>
      </svg>

      {/* Canvas layer for drifting golden particles & traveling dots */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
