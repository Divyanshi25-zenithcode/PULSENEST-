import React, { useMemo } from 'react';

interface DigitalCircuitTreeProps {
  reducedMotion: boolean;
}

interface BranchPath {
  d: string;
  tip?: [number, number];
  midNode?: [number, number];
  pulseClass: string;
  delay: string;
  isPrimary?: boolean;
}

/**
 * Reusable high-density Digital Circuit Tree SVG sculpted to closely match
 * the reference screenshot's silhouette, parallel trunk traces, microchip,
 * electronic roots, layered champagne-gold glows, and continuous upward pulses.
 */
export const DigitalCircuitTree: React.FC<DigitalCircuitTreeProps> = ({
  reducedMotion,
}) => {
  const {
    leftBranches,
    rightBranches,
    leftTips,
    rightTips,
    midNodes,
    leftRoots,
    rightRoots,
    rootTips,
  } = useMemo(() => {
    const cx = 320;

    // 32 primary left-side canopy pathways from trunk (x ~300..318) outward
    const primarySpecs: Array<{
      yStart: number;
      xStart: number;
      pts: Array<[number, number]>;
      subForks?: Array<Array<[number, number]>>;
    }> = [
      // Lowest horizontal & drooping boughs
      {
        yStart: 486,
        xStart: 300,
        pts: [[274, 464], [220, 464], [186, 444], [136, 444], [108, 428]],
        subForks: [
          [[220, 464], [194, 484], [150, 484], [126, 498]],
          [[252, 464], [226, 490], [188, 490], [168, 506]],
        ],
      },
      {
        yStart: 472,
        xStart: 298,
        pts: [[262, 444], [202, 444], [168, 418], [118, 418], [86, 396]],
        subForks: [
          [[202, 444], [176, 458], [136, 458]],
          [[168, 418], [146, 434], [112, 434]],
        ],
      },
      {
        yStart: 458,
        xStart: 296,
        pts: [[250, 422], [188, 422], [152, 392], [102, 392], [68, 366]],
        subForks: [
          [[188, 422], [164, 404], [128, 404]],
          [[152, 392], [128, 374], [90, 374]],
        ],
      },
      // Lower-mid wide canopy sweep
      {
        yStart: 442,
        xStart: 296,
        pts: [[246, 402], [182, 402], [146, 368], [94, 368], [58, 338]],
        subForks: [
          [[214, 402], [192, 384], [158, 384]],
          [[146, 368], [124, 346], [84, 346]],
        ],
      },
      {
        yStart: 426,
        xStart: 296,
        pts: [[248, 384], [190, 384], [152, 348], [98, 348], [62, 314]],
        subForks: [
          [[190, 384], [168, 364], [134, 364]],
          [[122, 348], [102, 330], [72, 330]],
        ],
      },
      {
        yStart: 410,
        xStart: 298,
        pts: [[254, 364], [198, 364], [160, 326], [104, 326], [56, 286]],
        subForks: [
          [[198, 364], [178, 344], [140, 344]],
          [[160, 326], [138, 306], [94, 306]],
        ],
      },
      // Widest middle shoulders of the tree
      {
        yStart: 392,
        xStart: 298,
        pts: [[258, 344], [204, 344], [168, 304], [112, 304], [64, 264]],
        subForks: [
          [[204, 344], [184, 322], [148, 322]],
          [[136, 304], [114, 284], [78, 284]],
        ],
      },
      {
        yStart: 374,
        xStart: 300,
        pts: [[260, 324], [210, 324], [174, 284], [118, 284], [72, 242]],
        subForks: [
          [[210, 324], [192, 302], [156, 302]],
          [[174, 284], [152, 262], [108, 262]],
        ],
      },
      {
        yStart: 356,
        xStart: 300,
        pts: [[262, 304], [214, 304], [178, 262], [122, 262], [80, 222]],
        subForks: [
          [[214, 304], [196, 280], [162, 280]],
          [[148, 262], [126, 242], [90, 242]],
        ],
      },
      {
        yStart: 338,
        xStart: 302,
        pts: [[266, 284], [220, 284], [184, 242], [130, 242], [88, 200]],
        subForks: [
          [[220, 284], [202, 260], [168, 260]],
          [[184, 242], [162, 218], [118, 218]],
        ],
      },
      // Upper-mid canopy tapering gracefully
      {
        yStart: 318,
        xStart: 302,
        pts: [[270, 264], [226, 264], [192, 222], [140, 222], [100, 180]],
        subForks: [
          [[226, 264], [210, 240], [176, 240]],
          [[166, 222], [144, 198], [110, 198]],
        ],
      },
      {
        yStart: 298,
        xStart: 304,
        pts: [[274, 242], [234, 242], [200, 200], [150, 200], [112, 160]],
        subForks: [
          [[234, 242], [218, 218], [186, 218]],
          [[200, 200], [180, 178], [138, 178]],
        ],
      },
      {
        yStart: 276,
        xStart: 306,
        pts: [[278, 220], [242, 220], [208, 178], [162, 178], [126, 140]],
        subForks: [
          [[242, 220], [226, 196], [194, 196]],
          [[184, 178], [164, 156], [136, 156]],
        ],
      },
      {
        yStart: 254,
        xStart: 306,
        pts: [[282, 198], [248, 198], [218, 156], [174, 156], [142, 120]],
        subForks: [
          [[248, 198], [234, 174], [204, 174]],
          [[218, 156], [198, 134], [160, 134]],
        ],
      },
      {
        yStart: 232,
        xStart: 308,
        pts: [[286, 176], [254, 176], [226, 134], [186, 134], [156, 100]],
        subForks: [
          [[254, 176], [240, 152], [212, 152]],
          [[226, 134], [208, 112], [172, 112]],
        ],
      },
      // Pointed-rounded upper crown
      {
        yStart: 208,
        xStart: 310,
        pts: [[290, 152], [262, 152], [236, 112], [200, 112], [174, 82]],
        subForks: [
          [[262, 152], [248, 128], [222, 128]],
          [[236, 112], [218, 92], [188, 92]],
        ],
      },
      {
        yStart: 184,
        xStart: 312,
        pts: [[294, 130], [270, 130], [246, 92], [214, 92], [192, 64]],
        subForks: [
          [[270, 130], [258, 106], [232, 106]],
          [[246, 92], [230, 72], [204, 72]],
        ],
      },
      {
        yStart: 158,
        xStart: 314,
        pts: [[298, 106], [276, 106], [256, 70], [228, 70], [210, 46]],
        subForks: [
          [[276, 106], [266, 84], [244, 84]],
          [[256, 70], [242, 52], [222, 52]],
        ],
      },
      {
        yStart: 132,
        xStart: 315,
        pts: [[302, 82], [284, 82], [268, 50], [246, 50], [232, 30]],
        subForks: [[[284, 82], [274, 62], [256, 62]]],
      },
      {
        yStart: 104,
        xStart: 316,
        pts: [[306, 58], [292, 58], [280, 34], [264, 22]],
        subForks: [[[292, 58], [284, 42], [270, 42]]],
      },
      {
        yStart: 78,
        xStart: 318,
        pts: [[310, 38], [298, 22], [292, 14]],
      },
    ];

    const buildPathString = (start: [number, number], pts: Array<[number, number]>) => {
      const all = [start, ...pts];
      return all.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
    };

    const mirrorPoint = ([x, y]: [number, number]): [number, number] => [cx * 2 - x, y];
    const mirrorPath = (d: string) =>
      d.replace(/(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)/g, (_m, xStr, yStr) => {
        return `${cx * 2 - Number(xStr)} ${yStr}`;
      });

    const leftB: BranchPath[] = [];
    const rightB: BranchPath[] = [];
    const lTips: Array<[number, number]> = [];
    const rTips: Array<[number, number]> = [];
    const mNodes: Array<[number, number]> = [];

    primarySpecs.forEach((spec, idx) => {
      const pulseClass =
        idx % 3 === 0
          ? 'animate-circuit-pulse'
          : idx % 3 === 1
          ? 'animate-circuit-pulse-slow'
          : 'animate-circuit-pulse-fast';
      const delay = `${((idx * 0.24) % 4.6).toFixed(2)}s`;

      const mainD = buildPathString([spec.xStart, spec.yStart], spec.pts);
      const tip = spec.pts[spec.pts.length - 1];
      const mid = spec.pts[1];

      leftB.push({ d: mainD, tip, midNode: mid, pulseClass, delay, isPrimary: true });
      lTips.push(tip);
      if (idx % 2 === 0 && mid) mNodes.push(mid);

      rightB.push({
        d: mirrorPath(mainD),
        tip: mirrorPoint(tip),
        midNode: mid ? mirrorPoint(mid) : undefined,
        pulseClass,
        delay: `${(((idx + 3) * 0.27) % 4.8).toFixed(2)}s`,
        isPrimary: true,
      });
      rTips.push(mirrorPoint(tip));
      if (idx % 2 === 1 && mid) mNodes.push(mirrorPoint(mid));

      spec.subForks?.forEach((forkPts, fIdx) => {
        const forkD = buildPathString(forkPts[0], forkPts.slice(1));
        const forkTip = forkPts[forkPts.length - 1];
        const fDelay = `${(((idx + fIdx + 1) * 0.33) % 5.0).toFixed(2)}s`;

        leftB.push({
          d: forkD,
          tip: forkTip,
          pulseClass: 'animate-circuit-pulse-slow',
          delay: fDelay,
        });
        lTips.push(forkTip);

        rightB.push({
          d: mirrorPath(forkD),
          tip: mirrorPoint(forkTip),
          pulseClass: 'animate-circuit-pulse-slow',
          delay: fDelay,
        });
        rTips.push(mirrorPoint(forkTip));
      });
    });

    // Subtle organic asymmetry on outer canopy edges
    const extraRightOnly: Array<Array<[number, number]>> = [
      [[424, 418], [456, 404], [496, 404]],
      [[454, 348], [488, 330], [526, 330]],
      [[448, 284], [480, 264], [520, 264]],
      [[428, 222], [460, 200], [494, 200]],
      [[398, 156], [426, 134], [456, 134]],
    ];
    extraRightOnly.forEach((pts, i) => {
      const d = buildPathString(pts[0], pts.slice(1));
      const tip = pts[pts.length - 1];
      rightB.push({
        d,
        tip,
        pulseClass: 'animate-circuit-pulse-fast',
        delay: `${(i * 0.5 + 0.6).toFixed(2)}s`,
      });
      rTips.push(tip);
    });

    // Electronic Roots beneath rectangular base microchip (chip: x=278..362, y=542..590)
    const rootSpecsLeft: Array<{ pts: Array<[number, number]> }> = [
      { pts: [[314, 590], [314, 622], [298, 646], [272, 668], [242, 682]] },
      { pts: [[308, 590], [308, 616], [282, 640], [250, 654], [214, 672]] },
      { pts: [[302, 590], [302, 610], [268, 630], [230, 642], [190, 660]] },
      { pts: [[296, 590], [290, 606], [252, 622], [210, 628], [168, 646]] },
      { pts: [[290, 590], [274, 602], [234, 612], [190, 616], [148, 634]] },
      { pts: [[284, 590], [258, 598], [214, 602], [168, 610], [128, 618]] },
      { pts: [[278, 582], [240, 590], [196, 592], [152, 600], [116, 600]] },
      { pts: [[278, 574], [234, 578], [186, 582], [140, 582], [104, 588]] },
      { pts: [[278, 566], [226, 568], [176, 570], [134, 562]] },
      { pts: [[278, 558], [238, 556], [196, 548], [156, 548]] },
      { pts: [[318, 590], [318, 644], [304, 676], [288, 694]] },
      { pts: [[311, 590], [296, 632], [280, 658], [264, 688]] },
      { pts: [[268, 630], [242, 648], [216, 656]] },
      { pts: [[252, 622], [226, 634], [198, 634]] },
      { pts: [[240, 590], [214, 602], [182, 602]] },
    ];

    const lRoots = rootSpecsLeft.map((r) => buildPathString(r.pts[0], r.pts.slice(1)));
    const rRoots = lRoots.map(mirrorPath);
    const allRootTips: Array<[number, number]> = [];
    rootSpecsLeft.forEach((r) => {
      const tip = r.pts[r.pts.length - 1];
      allRootTips.push(tip, mirrorPoint(tip));
    });

    return {
      leftBranches: leftB,
      rightBranches: rightB,
      leftTips: lTips,
      rightTips: rTips,
      midNodes: mNodes,
      leftRoots: lRoots,
      rightRoots: rRoots,
      rootTips: allRootTips,
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center w-full select-none pointer-events-none">
      {/* Layered burgundy + warm amber glow behind lower crown & trunk */}
      <div
        className="pointer-events-none absolute -inset-6 rounded-full blur-3xl opacity-90"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(235, 178, 92, 0.34) 0%, rgba(164, 62, 68, 0.22) 36%, rgba(44, 14, 34, 0.14) 56%, rgba(10, 4, 14, 0) 74%)',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 640 710"
        className="relative z-10 w-full h-auto max-h-[86vh] drop-shadow-[0_0_28px_rgba(233,180,100,0.24)]"
        fill="none"
        role="img"
        aria-label="Glowing golden digital circuit tree symbolizing connected health insights"
      >
        <defs>
          <linearGradient id="dctGold" x1="320" y1="695" x2="320" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C88A40" />
            <stop offset="48%" stopColor="#F1C472" />
            <stop offset="100%" stopColor="#FFF0BC" />
          </linearGradient>

          <filter id="dctNodeHalo" x="-140%" y="-140%" width="380%" height="380%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="dctTrunkSoftGlow" x="-40%" y="-10%" width="180%" height="120%">
            <feGaussianBlur stdDeviation="3" result="trunkBlur" />
            <feMerge>
              <feMergeNode in="trunkBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="dctChipInterior" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#4A2524" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#220E1D" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#120614" stopOpacity="0.98" />
          </radialGradient>
        </defs>

        {/* 13 Fine Parallel Trunk Traces with Soft Glow */}
        <g
          stroke="url(#dctGold)"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#dctTrunkSoftGlow)"
          opacity="0.92"
        >
          <path d="M 320 542 L 320 14" strokeWidth="1.3" />
          <path d="M 317 542 L 317 78" strokeWidth="1.05" />
          <path d="M 323 542 L 323 78" strokeWidth="1.05" />
          <path d="M 314 542 L 314 158" strokeWidth="1.05" />
          <path d="M 326 542 L 326 158" strokeWidth="1.05" />
          <path d="M 310 542 L 310 208" strokeWidth="1.0" />
          <path d="M 330 542 L 330 208" strokeWidth="1.0" />
          <path d="M 306 542 L 306 276" strokeWidth="1.0" />
          <path d="M 334 542 L 334 276" strokeWidth="1.0" />
          <path d="M 302 542 L 302 338" strokeWidth="1.0" />
          <path d="M 338 542 L 338 338" strokeWidth="1.0" />
          <path d="M 298 542 L 298 442" strokeWidth="1.0" />
          <path d="M 342 542 L 342 442" strokeWidth="1.0" />

          {/* Lower trunk fine resistor zigzag */}
          <path
            d="M 316 472 L 324 467 L 316 462 L 324 457 L 316 452 L 324 447 L 316 442 L 324 437 L 316 432"
            strokeWidth="1.1"
          />

          {/* Twin elongated pill coil structures in upper-mid trunk */}
          <rect
            x="301"
            y="246"
            width="15"
            height="72"
            rx="7"
            fill="#150817"
            fillOpacity="0.88"
            stroke="#F5D08A"
            strokeWidth="1.05"
          />
          <rect
            x="324"
            y="246"
            width="15"
            height="72"
            rx="7"
            fill="#150817"
            fillOpacity="0.88"
            stroke="#F5D08A"
            strokeWidth="1.05"
          />
          {[257, 264, 271, 278, 285, 292, 299, 306].map((yPos) => (
            <React.Fragment key={`coil-${yPos}`}>
              <line x1="304.5" y1={yPos} x2="312.5" y2={yPos} strokeWidth="0.9" />
              <line x1="327.5" y1={yPos} x2="335.5" y2={yPos} strokeWidth="0.9" />
            </React.Fragment>
          ))}
        </g>

        {/* Dense Symmetrical Golden Canopy Branches */}
        <g
          stroke="url(#dctGold)"
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.84"
        >
          {leftBranches.map((b, i) => (
            <path key={`lb-${i}`} d={b.d} strokeWidth={b.isPrimary ? '1.15' : '0.92'} />
          ))}
          {rightBranches.map((b, i) => (
            <path key={`rb-${i}`} d={b.d} strokeWidth={b.isPrimary ? '1.15' : '0.92'} />
          ))}
        </g>

        {/* Traveling Light Energy Pulses from Base Chip -> Trunk -> Branches */}
        {!reducedMotion && (
          <g stroke="#FFFDF2" strokeWidth="1.75" strokeLinecap="round" filter="url(#dctNodeHalo)">
            {leftBranches
              .filter((b) => b.isPrimary)
              .map((b, i) => (
                <path
                  key={`lp-${i}`}
                  d={b.d}
                  className={b.pulseClass}
                  style={{ animationDelay: b.delay }}
                />
              ))}
            {rightBranches
              .filter((b) => b.isPrimary)
              .map((b, i) => (
                <path
                  key={`rp-${i}`}
                  d={b.d}
                  className={b.pulseClass}
                  style={{ animationDelay: b.delay }}
                />
              ))}
            <path
              d="M 320 660 L 320 14"
              className="animate-circuit-pulse"
              style={{ animationDelay: '0.1s' }}
            />
          </g>
        )}

        {/* Dense Electronic Roots beneath Microchip */}
        <g
          stroke="url(#dctGold)"
          strokeWidth="1.08"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.82"
        >
          {leftRoots.map((d, i) => (
            <path key={`lr-${i}`} d={d} />
          ))}
          {rightRoots.map((d, i) => (
            <path key={`rr-${i}`} d={d} />
          ))}
        </g>

        {/* Detailed Rectangular Base Microchip with Pins on All 4 Sides */}
        <g transform="translate(278, 542)">
          {/* Top & Bottom Pins */}
          {Array.from({ length: 11 }, (_, i) => {
            const px = 9 + i * 6.6;
            return (
              <g key={`pin-tb-${i}`} stroke="#F2C879" strokeWidth="1.35">
                <line x1={px} y1="-9" x2={px} y2="0" />
                <line x1={px} y1="48" x2={px} y2="57" />
              </g>
            );
          })}
          {/* Left & Right Pins */}
          {Array.from({ length: 7 }, (_, i) => {
            const py = 7 + i * 5.6;
            return (
              <g key={`pin-lr-${i}`} stroke="#F2C879" strokeWidth="1.35">
                <line x1="-9" y1={py} x2="0" y2={py} />
                <line x1="84" y1={py} x2="93" y2={py} />
              </g>
            );
          })}
          <rect
            x="0"
            y="0"
            width="84"
            height="48"
            rx="6"
            fill="#140715"
            stroke="#F7D794"
            strokeWidth="1.75"
          />
          <rect
            x="7"
            y="7"
            width="70"
            height="34"
            rx="3.5"
            fill="url(#dctChipInterior)"
            stroke="#E9B464"
            strokeWidth="1"
            strokeOpacity="0.6"
          />
          {/* Subtle heartbeat pulse inside chip */}
          <path
            d="M 18 24 L 29 24 L 33 16 L 38 32 L 43 13 L 48 27 L 52 24 L 66 24"
            stroke="#FFFBEB"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.92"
          />
        </g>

        {/* Illuminated Mid-Branch Junction Nodes & Cream Endpoint Halos */}
        <g filter="url(#dctNodeHalo)">
          {midNodes.map(([cx, cy], idx) => (
            <circle key={`mn-${idx}`} cx={cx} cy={cy} r="1.9" fill="#FDE68A" opacity="0.85" />
          ))}

          {leftTips.map(([cx, cy], idx) => (
            <g
              key={`lt-${idx}`}
              className={!reducedMotion && idx % 3 === 0 ? 'animate-endpoint-twinkle' : ''}
              style={{ animationDelay: `${((idx * 0.37) % 3.4).toFixed(2)}s` }}
            >
              <circle cx={cx} cy={cy} r="2.4" fill="#FFFDF4" />
              <circle cx={cx} cy={cy} r="5.4" fill="#F59E0B" fillOpacity="0.28" />
            </g>
          ))}

          {rightTips.map(([cx, cy], idx) => (
            <g
              key={`rt-${idx}`}
              className={!reducedMotion && idx % 3 === 1 ? 'animate-endpoint-twinkle' : ''}
              style={{ animationDelay: `${((idx * 0.41) % 3.6).toFixed(2)}s` }}
            >
              <circle cx={cx} cy={cy} r="2.4" fill="#FFFDF4" />
              <circle cx={cx} cy={cy} r="5.4" fill="#F59E0B" fillOpacity="0.28" />
            </g>
          ))}

          {rootTips.map(([cx, cy], idx) => (
            <circle key={`rtp-${idx}`} cx={cx} cy={cy} r="1.9" fill="#FDE68A" opacity="0.9" />
          ))}

          {/* Apex Top Crown Light */}
          <circle cx="320" cy="12" r="3.2" fill="#FFFDF4" />
          <circle cx="320" cy="12" r="6.8" fill="#F59E0B" fillOpacity="0.34" />
        </g>
      </svg>
    </div>
  );
};
