import React, { useEffect, useRef } from 'react';

interface ReactiveHeadingProps {
  text?: string;
  reducedMotion: boolean;
}

interface LetterPhysics {
  x: number;
  y: number;
  rot: number;
  targetX: number;
  targetY: number;
  targetRot: number;
}

/**
 * Single-line oversized futuristic geometric PULSENEST heading.
 * - Strictly continuous horizontal word (white-space: nowrap) across desktop, tablet, and mobile.
 * - Each letter reacts smoothly to nearby pointer proximity using spring interpolation in rAF.
 * - Automatically disabled on coarse/touch pointers and when reduced motion is enabled.
 */
export const ReactiveHeading: React.FC<ReactiveHeadingProps> = ({
  text = 'PULSENEST',
  reducedMotion,
}) => {
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const spanRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const physicsRef = useRef<LetterPhysics[]>(
    Array.from({ length: text.length }, () => ({
      x: 0,
      y: 0,
      rot: 0,
      targetX: 0,
      targetY: 0,
      targetRot: 0,
    }))
  );
  const rafRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    const isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;

    if (reducedMotion || isCoarsePointer) {
      spanRefs.current.forEach((el) => {
        if (el) el.style.transform = '';
      });
      return;
    }

    const step = () => {
      let needsNextFrame = false;
      const stiffness = 0.16;

      physicsRef.current.forEach((state, idx) => {
        const el = spanRefs.current[idx];
        if (!el) return;

        state.x += (state.targetX - state.x) * stiffness;
        state.y += (state.targetY - state.y) * stiffness;
        state.rot += (state.targetRot - state.rot) * stiffness;

        if (
          Math.abs(state.targetX - state.x) > 0.04 ||
          Math.abs(state.targetY - state.y) > 0.04 ||
          Math.abs(state.targetRot - state.rot) > 0.02 ||
          Math.abs(state.x) > 0.04 ||
          Math.abs(state.y) > 0.04
        ) {
          needsNextFrame = true;
        } else {
          state.x = state.targetX;
          state.y = state.targetY;
          state.rot = state.targetRot;
        }

        el.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(
          2
        )}px, 0) rotate(${state.rot.toFixed(2)}deg)`;
      });

      if (needsNextFrame && !document.hidden) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        isAnimatingRef.current = false;
        rafRef.current = null;
      }
    };

    const ensureLoop = () => {
      if (!isAnimatingRef.current && !document.hidden) {
        isAnimatingRef.current = true;
        rafRef.current = requestAnimationFrame(step);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const radius = 150;

      spanRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const dx = cx - e.clientX;
        const dy = cy - e.clientY;
        const dist = Math.hypot(dx, dy);

        const p = physicsRef.current[idx];
        if (!p) return;

        if (dist < radius && dist > 0.5) {
          const force = Math.pow(1 - dist / radius, 1.35);
          const maxShift = 13; // bounded 5-14px
          const push = 4.5 + force * (maxShift - 4.5);
          p.targetX = (dx / dist) * push;
          p.targetY = (dy / dist) * push;
          p.targetRot = ((dx / dist) * 4.2 + (dy / dist) * 1.6) * force;
        } else {
          p.targetX = 0;
          p.targetY = 0;
          p.targetRot = 0;
        }
      });

      ensureLoop();
    };

    const handlePointerLeave = () => {
      physicsRef.current.forEach((p) => {
        p.targetX = 0;
        p.targetY = 0;
        p.targetRot = 0;
      });
      ensureLoop();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      isAnimatingRef.current = false;
    };
  }, [reducedMotion, text.length]);

  return (
    <h1
      ref={containerRef}
      aria-label={text}
      className="font-display font-black uppercase select-none whitespace-nowrap leading-none text-[#F8FBFF] tracking-[0.12em] sm:tracking-[0.2em] lg:tracking-[0.23em] drop-shadow-[0_0_28px_rgba(226,238,255,0.36)]"
      style={{
        fontSize: 'clamp(1.25rem, 4.55vw, 4.65rem)',
      }}
    >
      {text.split('').map((char, index) => (
        <span
          key={`${char}-${index}`}
          ref={(el) => {
            spanRefs.current[index] = el;
          }}
          aria-hidden="true"
          className="inline-block will-change-transform"
        >
          {char}
        </span>
      ))}
    </h1>
  );
};
