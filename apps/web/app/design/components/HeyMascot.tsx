import { useEffect, useId, useRef, useState } from 'react';
import { type IconStyleId } from '../data/heyicons';
import { BRAND_MARK } from '../data/brandMark';

export type MascotMood = 'happy' | 'idle' | 'surprised' | 'dizzy' | 'wink';

interface HeyMascotProps {
  variant?: IconStyleId;
  size?: number;
  mood?: MascotMood;
  waving?: boolean;
  wink?: boolean;
  trackCursor?: boolean;
  showNode?: boolean;
  className?: string;
}

/** The living Wave Mark: one optical master, five renderings, expressive eyes. */
export function HeyMascot({
  variant = 'line',
  size = 240,
  mood = 'happy',
  waving = false,
  wink = false,
  trackCursor = true,
  showNode = true,
  className = '',
}: HeyMascotProps) {
  const eyeMaskId = 'wave-eyes-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const eyeGroupRef = useRef<SVGGElement | null>(null);
  const [blinking, setBlinking] = useState(false);

  const effectiveMood: MascotMood = wink ? 'wink' : mood;

  // Natural subtle blink when in idle mood
  useEffect(() => {
    if (effectiveMood !== 'idle') return;
    let timeoutId: number;
    let blinkEndId: number;
    const scheduleBlink = () => {
      const wait = 3000 + Math.random() * 2600;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        blinkEndId = window.setTimeout(() => setBlinking(false), 125);
        scheduleBlink();
      }, wait);
    };
    scheduleBlink();
    return () => {
      window.clearTimeout(timeoutId);
      window.clearTimeout(blinkEndId);
    };
  }, [effectiveMood]);

  // Direct-DOM cursor eye-tracking — zero React re-renders per pointermove frame
  useEffect(() => {
    if (!trackCursor) return;
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    let rafId = 0;
    let latestX = 0;
    let latestY = 0;
    let hasEvent = false;

    const applyShift = () => {
      rafId = 0;
      if (!hasEvent) return;
      const el = svgRef.current;
      const eyes = eyeGroupRef.current;
      if (!el || !eyes) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = latestX - cx;
      const dy = latestY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxShift = 0.52 * 0.85;
      const factor = Math.min(dist / 240, 1) * maxShift;
      const tx = (dx / dist) * factor;
      const ty = (dy / dist) * factor;
      eyes.style.transform = `translate3d(${tx.toFixed(3)}px, ${ty.toFixed(3)}px, 0)`;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      latestX = e.clientX;
      latestY = e.clientY;
      hasEvent = true;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyShift);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [trackCursor]);

  const isFilled = variant === 'solid';
  const isDuotone = variant === 'duotone-line';
  const isBroken = variant === 'duotone-solid';
  const strokeWidth = variant === 'two-tone' ? 2.25 : 1.5;
  const [eyeX1, eyeX2] = BRAND_MARK.eyes.centers;
  const eyeY = BRAND_MARK.eyes.centerY;
  const eyeColor = isFilled ? 'black' : 'currentColor';

  // Filled uses a transparent mask rather than painting over the eyes with
  // a surface color, so the same mark works on any theme or background.
  const eyes = (
    <g
      ref={eyeGroupRef}
      fill={eyeColor}
      stroke="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-wave-eyes=""
    >
      {effectiveMood === 'surprised' ? (
        <>
          <circle cx={eyeX1} cy={eyeY} r="0.88" />
          <circle cx={eyeX2} cy={eyeY} r="0.88" />
        </>
      ) : effectiveMood === 'dizzy' ? (
        <>
          <path d={`M${eyeX1 - 0.72} ${eyeY - 0.72}l1.44 1.44M${eyeX1 + 0.72} ${eyeY - 0.72}l-1.44 1.44`} fill="none" stroke={eyeColor} strokeWidth="1.05" />
          <path d={`M${eyeX2 - 0.72} ${eyeY - 0.72}l1.44 1.44M${eyeX2 + 0.72} ${eyeY - 0.72}l-1.44 1.44`} fill="none" stroke={eyeColor} strokeWidth="1.05" />
        </>
      ) : effectiveMood === 'wink' ? (
        <>
          <path d={BRAND_MARK.eyes.paths[0]} />
          <line x1={eyeX2 - 0.85} y1={eyeY + 0.1} x2={eyeX2 + 0.85} y2={eyeY + 0.1} stroke={eyeColor} strokeWidth="1.25" />
        </>
      ) : effectiveMood === 'idle' && !blinking ? (
        <>
          <ellipse cx={eyeX1} cy={eyeY} rx="0.68" ry="0.9" />
          <ellipse cx={eyeX2} cy={eyeY} rx="0.68" ry="0.9" />
        </>
      ) : (
        BRAND_MARK.eyes.paths.map((d) => <path key={d} d={d} />)
      )}
    </g>
  );

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox={BRAND_MARK.viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${waving ? 'hey-wave' : ''}`}
      style={{ transformOrigin: '12px 19.5px' }}
      data-mascot-style={variant}
      data-brand-geometry="wave"
      aria-hidden="true"
      focusable="false"
    >
      {isFilled && (
        <defs>
          <mask id={eyeMaskId} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
            <rect width="24" height="24" fill="white" />
            {eyes}
          </mask>
        </defs>
      )}

      {isDuotone && (
        <path d={BRAND_MARK.silhouette} fill="currentColor" fillOpacity={0.18} />
      )}

      <path
        data-wave-silhouette=""
        d={BRAND_MARK.silhouette}
        fill={isFilled ? 'currentColor' : 'none'}
        mask={isFilled ? `url(#${eyeMaskId})` : undefined}
        stroke={isFilled ? undefined : 'currentColor'}
        strokeWidth={isFilled ? undefined : strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={isBroken ? 100 : undefined}
        strokeDasharray={isBroken ? '48 5 42 5' : undefined}
      />

      {!isFilled && eyes}

      {showNode && <circle {...BRAND_MARK.node} className="fill-accent" data-wave-node="" />}
    </svg>
  );
}
