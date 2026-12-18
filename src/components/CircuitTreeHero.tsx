import React, { useMemo } from 'react';

interface CircuitTreeHeroProps {
  reducedMotion: boolean;
}

interface BranchDef {
  d: string;
  tip?: [number, number];
  pulseClass?: string;
  delay?: string;
}

/**
 * High-density Digital Circuit Tree SVG closely modeled on the reference screenshot:
 * - Pointed-yet-rounded golden circuit crown reaching near the top of the hero
 * - 11 thin parallel circuit traces forming the trunk, with internal twin pill coils + resistor zigzag
 * - ~140 fine angular 45° & 90° circuit branches (symmetrical mirrored pairs + subtle organic asymmetry)
 * - Tiny glowing golden endpoint lights with staggered gentle twinkle
 * - Detailed microchip IC at the base with pins + dense spreading electronic roots beneath
 * - Continuous upward light pulses from roots through trunk into branches
 */
export const CircuitTreeHero: React.FC<CircuitTreeHeroProps> = ({ reducedMotion }) => {
  const { leftBranches, rightBranches, leftTips, rightTips, leftRoots, rightRoots, rootTips } =
    useMemo(() => {
      // Base left-side primary & secondary canopy branches (x center = 300, y 0..700)
      const primaryLeft: BranchDef[] = [
        // Lowest sweeping branches
        { d: 'M 284 480 L 245 452 L 195 452 L 165 426 L 118 426', tip: [118, 426] },
        { d: 'M 280 468 L 234 432 L 178 432 L 146 404 L 96 404', tip: [96, 404] },
        { d: 'M 276 456 L 224 414 L 168 414 L 134 382 L 82 382', tip: [82, 382] },
        { d: 'M 262 452 L 224 470 L 175 470 L 148 486 L 116 486', tip: [116, 486] },
        { d: 'M 245 452 L 210 486 L 162 486 L 138 504', tip: [138, 504] },

        // Lower-mid dense fan
        { d: 'M 282 438 L 240 398 L 190 398 L 154 364 L 104 364 L 74 344', tip: [74, 344] },
        { d: 'M 278 424 L 232 378 L 178 378 L 142 344 L 88 344 L 58 320', tip: [58, 320] },
        { d: 'M 274 412 L 222 362 L 170 362 L 136 326 L 84 326 L 52 296', tip: [52, 296] },
        { d: 'M 278 398 L 236 350 L 188 350 L 154 312 L 102 312 L 72 282', tip: [72, 282] },
        { d: 'M 284 384 L 246 338 L 198 338 L 166 298 L 116 298 L 86 268', tip: [86, 268] },

        // Mid canopy layered circuits
        { d: 'M 280 368 L 242 322 L 196 322 L 164 282 L 112 282 L 80 250', tip: [80, 250] },
        { d: 'M 276 352 L 236 306 L 186 306 L 152 266 L 100 266 L 68 236', tip: [68, 236] },
        { d: 'M 282 336 L 246 290 L 198 290 L 168 250 L 122 250 L 92 218', tip: [92, 218] },
        { d: 'M 286 320 L 254 274 L 210 274 L 180 234 L 136 234 L 106 202', tip: [106, 202] },
        { d: 'M 284 304 L 252 256 L 208 256 L 178 216 L 132 216 L 102 184', tip: [102, 184] },

        // Upper-mid canopy
        { d: 'M 286 286 L 256 238 L 218 238 L 188 198 L 146 198 L 116 168', tip: [116, 168] },
        { d: 'M 288 268 L 260 220 L 226 220 L 196 180 L 156 180 L 126 150', tip: [126, 150] },
        { d: 'M 290 250 L 264 202 L 234 202 L 206 162 L 168 162 L 138 134', tip: [138, 134] },
        { d: 'M 292 232 L 268 182 L 242 182 L 214 142 L 178 142 L 150 116', tip: [150, 116] },
        { d: 'M 294 214 L 274 164 L 250 164 L 226 124 L 192 124 L 166 96', tip: [166, 96] },

        // Crown & pointed apex branches
        { d: 'M 292 194 L 276 144 L 256 144 L 234 104 L 206 104 L 182 78', tip: [182, 78] },
        { d: 'M 294 174 L 280 124 L 262 124 L 242 86 L 218 86 L 198 60', tip: [198, 60] },
        { d: 'M 296 154 L 284 106 L 268 106 L 252 68 L 230 68 L 214 44', tip: [214, 44] },
        { d: 'M 297 132 L 288 86 L 274 86 L 262 52 L 244 52 L 232 32', tip: [232, 32] },
        { d: 'M 298 112 L 292 68 L 280 68 L 270 38 L 256 24', tip: [256, 24] },
        { d: 'M 299 96 L 294 50 L 284 36 L 276 18', tip: [276, 18] },

        // Sub-branches & PCB cross-twigs for lush density
        { d: 'M 218 414 L 200 434 L 166 434', tip: [166, 434] },
        { d: 'M 190 398 L 170 412 L 138 412', tip: [138, 412] },
        { d: 'M 178 378 L 156 392 L 122 392', tip: [122, 392] },
        { d: 'M 222 362 L 202 346 L 174 346', tip: [174, 346] },
        { d: 'M 188 350 L 168 332 L 136 332', tip: [136, 332] },
        { d: 'M 198 338 L 176 318 L 142 318', tip: [142, 318] },
        { d: 'M 196 322 L 176 300 L 144 300', tip: [144, 300] },
        { d: 'M 186 306 L 164 286 L 128 286', tip: [128, 286] },
        { d: 'M 198 290 L 180 268 L 146 268', tip: [146, 268] },
        { d: 'M 210 274 L 194 252 L 158 252', tip: [158, 252] },
        { d: 'M 208 256 L 192 232 L 156 232', tip: [156, 232] },
        { d: 'M 218 238 L 204 214 L 168 214', tip: [168, 214] },
        { d: 'M 226 220 L 212 196 L 176 196', tip: [176, 196] },
        { d: 'M 234 202 L 222 176 L 188 176', tip: [188, 176] },
        { d: 'M 242 182 L 230 156 L 196 156', tip: [196, 156] },
        { d: 'M 250 164 L 240 138 L 208 138', tip: [208, 138] },
        { d: 'M 256 144 L 246 118 L 218 118', tip: [218, 118] },
        { d: 'M 262 124 L 254 98 L 228 98', tip: [228, 98] },
        { d: 'M 268 106 L 260 80 L 238 80', tip: [238, 80] },
        // Extra outer tips
        { d: 'M 154 364 L 142 364 L 116 352 L 88 352', tip: [88, 352] },
        { d: 'M 142 344 L 128 320 L 98 308', tip: [98, 308] },
        { d: 'M 164 282 L 148 258 L 118 244', tip: [118, 244] },
        { d: 'M 188 198 L 172 172 L 144 158', tip: [144, 158] },
        { d: 'M 206 162 L 190 136 L 164 122', tip: [164, 122] },
        { d: 'M 226 124 L 212 96 L 188 86', tip: [188, 86] },
      ];

      // Subtle asymmetric right-side extra twigs so it feels organic yet structured
      const asymmetricRightExtras: BranchDef[] = [
        { d: 'M 332 452 L 368 468 L 418 468 L 444 484', tip: [444, 484] },
        { d: 'M 412 378 L 434 390 L 468 390', tip: [468, 390] },
        { d: 'M 418 322 L 444 304 L 478 304', tip: [478, 304] },
        { d: 'M 382 238 L 406 218 L 438 218', tip: [438, 218] },
        { d: 'M 358 164 L 378 140 L 412 140', tip: [412, 140] },
      ];

      // Mirror x around center axis x = 300
      const mirrorPath = (d: string): string =>
        d.replace(/(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)/g, (_m, xStr, yStr) => {
          const mx = 600 - Number(xStr);
          return `${mx} ${yStr}`;
        });

      const leftB = primaryLeft.map((b, i) => ({
        ...b,
        pulseClass:
          i % 3 === 0
            ? 'animate-circuit-pulse'
            : i % 3 === 1
            ? 'animate-circuit-pulse-slow'
            : 'animate-circuit-pulse-fast',
        delay: `${((i * 0.27) % 4.5).toFixed(2)}s`,
      }));

      const rightB: BranchDef[] = [
        ...primaryLeft.map((b, i) => ({
          d: mirrorPath(b.d),
          tip: b.tip ? ([600 - b.tip[0], b.tip[1]] as [number, number]) : undefined,
          pulseClass:
            i % 3 === 0
              ? 'animate-circuit-pulse-slow'
              : i % 3 === 1
              ? 'animate-circuit-pulse-fast'
              : 'animate-circuit-pulse',
          delay: `${(((i + 2) * 0.31) % 4.8).toFixed(2)}s`,
        })),
        ...asymmetricRightExtras,
      ];

      // Roots spreading outward beneath base microchip (chip spans x: 266..334, y: 540..586)
      const baseLeftRoots: Array<{ d: string; tip: [number, number] }> = [
        { d: 'M 294 586 L 294 614 L 278 634 L 252 652 L 222 662', tip: [222, 662] },
        { d: 'M 288 586 L 288 608 L 260 628 L 228 638 L 194 654', tip: [194, 654] },
        { d: 'M 282 586 L 282 602 L 246 618 L 210 622 L 176 638', tip: [176, 638] },
        { d: 'M 276 586 L 268 598 L 232 606 L 192 610 L 158 626', tip: [158, 626] },
        { d: 'M 266 578 L 234 590 L 196 594 L 160 606 L 132 606', tip: [132, 606] },
        { d: 'M 266 570 L 226 576 L 186 582 L 146 582 L 118 592', tip: [118, 592] },
        { d: 'M 266 562 L 218 564 L 176 568 L 144 556', tip: [144, 556] },
        { d: 'M 266 554 L 230 552 L 198 544 L 168 544', tip: [168, 544] },
        { d: 'M 298 586 L 298 632 L 286 664 L 274 678', tip: [274, 678] },
        { d: 'M 291 586 L 276 624 L 262 648 L 248 672', tip: [248, 672] },
        { d: 'M 246 618 L 224 632 L 204 644', tip: [204, 644] },
        { d: 'M 234 590 L 214 602 L 186 602', tip: [186, 602] },
      ];

      const lRoots = baseLeftRoots.map((r) => r.d);
      const rRoots = baseLeftRoots.map((r) => mirrorPath(r.d));
      const allRootTips: Array<[number, number]> = [
        ...baseLeftRoots.map((r) => r.tip),
        ...baseLeftRoots.map((r) => [600 - r.tip[0], r.tip[1]] as [number, number]),
      ];

      const lTips = leftB.map((b) => b.tip).filter(Boolean) as Array<[number, number]>;
      const rTips = rightB.map((b) => b.tip).filter(Boolean) as Array<[number, number]>;

      return {
        leftBranches: leftB,
        rightBranches: rightB,
        leftTips: lTips,
        rightTips: rTips,
        leftRoots: lRoots,
        rightRoots: rRoots,
        rootTips: allRootTips,
      };
    }, []);

  return (
    <div className="relative flex items-center justify-center w-full select-none pointer-events-none">
      {/* Warm amber & burgundy ambient glow behind the tree */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-full blur-3xl opacity-85"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(235, 178, 92, 0.30) 0%, rgba(168, 72, 68, 0.18) 38%, rgba(24, 9, 24, 0) 72%)',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 600 700"
        className="relative z-10 w-full h-auto max-h-[85vh] drop-shadow-[0_0_26px_rgba(233,180,100,0.24)]"
        fill="none"
        role="img"
        aria-label="Glowing golden digital circuit tree symbolizing connected health insights"
      >
        <defs>
          <linearGradient id="treeGoldMain" x1="300" y1="680" x2="300" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CE8E42" />
            <stop offset="45%" stopColor="#F2C675" />
            <stop offset="100%" stopColor="#FEF0B8" />
          </linearGradient>

          <filter id="circuitNodeGlow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="baseChipCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#E9B464" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#16081A" stopOpacity="0.96" />
          </radialGradient>
        </defs>

        {/* 11 Thin Parallel Trunk Circuit Traces */}
        <g stroke="url(#treeGoldMain)" strokeLinecap="round" strokeLinejoin="round" opacity="0.9">
          <path d="M 300 540 L 300 16" strokeWidth="1.4" />
          <path d="M 296 540 L 296 96" strokeWidth="1.2" />
          <path d="M 304 540 L 304 96" strokeWidth="1.2" />
          <path d="M 292 540 L 292 194" strokeWidth="1.2" />
          <path d="M 308 540 L 308 194" strokeWidth="1.2" />
          <path d="M 288 540 L 288 268" strokeWidth="1.15" />
          <path d="M 312 540 L 312 268" strokeWidth="1.15" />
          <path d="M 284 540 L 284 384" strokeWidth="1.15" />
          <path d="M 316 540 L 316 384" strokeWidth="1.15" />
          <path d="M 280 540 L 280 468" strokeWidth="1.1" />
          <path d="M 320 540 L 320 468" strokeWidth="1.1" />

          {/* Lower trunk resistor / zigzag trace like reference */}
          <path
            d="M 296 484 L 304 479 L 296 474 L 304 469 L 296 464 L 304 459 L 296 454"
            strokeWidth="1.15"
          />

          {/* Twin internal vertical IC/coil pills in upper trunk matching screenshot */}
          <rect
            x="284"
            y="246"
            width="13"
            height="62"
            rx="6"
            fill="#140818"
            fillOpacity="0.82"
            stroke="#F5D08A"
            strokeWidth="1.1"
          />
          <rect
            x="303"
            y="246"
            width="13"
            height="62"
            rx="6"
            fill="#140818"
            fillOpacity="0.82"
            stroke="#F5D08A"
            strokeWidth="1.1"
          />
          {[256, 263, 270, 277, 284, 291, 298].map((yPos) => (
            <React.Fragment key={`coil-${yPos}`}>
              <line x1="287" y1={yPos} x2="294" y2={yPos} strokeWidth="0.95" />
              <line x1="306" y1={yPos} x2="313" y2={yPos} strokeWidth="0.95" />
            </React.Fragment>
          ))}
        </g>

        {/* Left & Right Dense Canopy Branches */}
        <g stroke="url(#treeGoldMain)" strokeWidth="1.18" strokeLinecap="round" strokeLinejoin="round" opacity="0.82">
          {leftBranches.map((b, i) => (
            <path key={`lb-${i}`} d={b.d} />
          ))}
          {rightBranches.map((b, i) => (
            <path key={`rb-${i}`} d={b.d} />
          ))}
        </g>

        {/* Continuous Upward Light Pulses from Roots -> Trunk -> Branches */}
        {!reducedMotion && (
          <g stroke="#FFFDF0" strokeWidth="1.9" strokeLinecap="round" filter="url(#circuitNodeGlow)">
            {leftBranches.slice(0, 20).map((b, i) => (
              <path
                key={`lp-${i}`}
                d={b.d}
                className={b.pulseClass}
                style={{ animationDelay: b.delay }}
              />
            ))}
            {rightBranches.slice(0, 20).map((b, i) => (
              <path
                key={`rp-${i}`}
                d={b.d}
                className={b.pulseClass}
                style={{ animationDelay: b.delay }}
              />
            ))}
            <path
              d="M 300 660 L 300 16"
              className="animate-circuit-pulse"
              style={{ animationDelay: '0.15s' }}
            />
          </g>
        )}

        {/* Dense Root Circuit Traces beneath Chip */}
        <g stroke="url(#treeGoldMain)" strokeWidth="1.18" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
          {leftRoots.map((d, i) => (
            <path key={`lr-${i}`} d={d} />
          ))}
          {rightRoots.map((d, i) => (
            <path key={`rr-${i}`} d={d} />
          ))}
        </g>

        {/* Glowing Base Microchip IC with Visible Pins */}
        <g transform="translate(266, 540)">
          {Array.from({ length: 9 }, (_, i) => {
            const px = 8 + i * 6.5;
            return (
              <g key={`tb-${i}`} stroke="#F2C879" strokeWidth="1.4">
                <line x1={px} y1="-8" x2={px} y2="0" />
                <line x1={px} y1="46" x2={px} y2="54" />
              </g>
            );
          })}
          {Array.from({ length: 6 }, (_, i) => {
            const py = 7 + i * 6.4;
            return (
              <g key={`lrp-${i}`} stroke="#F2C879" strokeWidth="1.4">
                <line x1="-8" y1={py} x2="0" y2={py} />
                <line x1="68" y1={py} x2="76" y2={py} />
              </g>
            );
          })}
          <rect
            x="0"
            y="0"
            width="68"
            height="46"
            rx="6"
            fill="#140818"
            stroke="#F7D794"
            strokeWidth="1.8"
          />
          <rect
            x="8"
            y="7"
            width="52"
            height="32"
            rx="3.5"
            fill="url(#baseChipCore)"
            stroke="#E9B464"
            strokeWidth="1"
            strokeOpacity="0.65"
          />
          {/* Heartbeat ECG inside IC core */}
          <path
            d="M 15 23 L 24 23 L 27.5 15 L 31.5 31 L 35.5 13 L 39.5 26 L 42.5 23 L 53 23"
            stroke="#FFFBEB"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Tiny Glowing Golden Endpoints across Canopy & Roots */}
        <g filter="url(#circuitNodeGlow)">
          {leftTips.map(([cx, cy], idx) => (
            <g
              key={`ltip-${idx}`}
              className={!reducedMotion && idx % 3 === 0 ? 'animate-endpoint-twinkle' : ''}
              style={{ animationDelay: `${((idx * 0.43) % 3.2).toFixed(2)}s` }}
            >
              <circle cx={cx} cy={cy} r="2.7" fill="#FFFBEB" />
              <circle cx={cx} cy={cy} r="5.6" fill="#F59E0B" fillOpacity="0.28" />
            </g>
          ))}
          {rightTips.map(([cx, cy], idx) => (
            <g
              key={`rtip-${idx}`}
              className={!reducedMotion && idx % 3 === 1 ? 'animate-endpoint-twinkle' : ''}
              style={{ animationDelay: `${((idx * 0.39) % 3.4).toFixed(2)}s` }}
            >
              <circle cx={cx} cy={cy} r="2.7" fill="#FFFBEB" />
              <circle cx={cx} cy={cy} r="5.6" fill="#F59E0B" fillOpacity="0.28" />
            </g>
          ))}
          {rootTips.map(([cx, cy], idx) => (
            <circle key={`roottip-${idx}`} cx={cx} cy={cy} r="2" fill="#FDE68A" opacity="0.88" />
          ))}
          {/* Apex node */}
          <circle cx="300" cy="14" r="3.4" fill="#FFFBEB" />
          <circle cx="300" cy="14" r="7" fill="#F59E0B" fillOpacity="0.35" />
        </g>
      </svg>
    </div>
  );
};
