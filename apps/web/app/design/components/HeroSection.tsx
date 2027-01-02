import { iconCount, variantCount } from '../../catalogCounts';
import { getIconByName } from '../data/heyicons';
import { Fragment, type CSSProperties, useEffect, useRef, useState } from 'react';
import { ICON_STYLES, type IconStyleId } from '../data/heyicons';
import { heySound } from '../utils/sound';
import { HeyIcon } from './HeyIcon';
import { SlidingTabs } from './SlidingTabs';
import { CornerMarks, VectorNode } from './VectorNode';
import { UI_ICON_SIZE } from '../utils/designSystem';
import { COPY_FEEDBACK_MS } from '../utils/toast';

interface HeroSectionProps {
  globalStyle: IconStyleId;
  onStyleChange: (style: IconStyleId) => void;
  onOpenIcons: () => void;
  onCopy: (text: string, label: string) => Promise<boolean>;
}

interface OrbitIcon {
  name: string;
  /** CSS position relative to the hero container (kept well outside center text pocket) */
  positionClass: string;
  /** Tile visual tier controlling size, elevation, and opacity */
  tier: 'near' | 'mid' | 'far';
  /** Pointer parallax multiplier (positive moves with cursor, negative counters) */
  depthX: number;
  depthY: number;
  /** Scroll parallax multiplier (px per 100px scroll) */
  scrollRate: number;
  /** Slight static editorial rotation for tactile depth */
  rotate: number;
  /** Subtle accent highlight on select hero nodes */
  accent?: boolean;
}

const ORBIT_ICONS: OrbitIcon[] = [
  // Left field
  {
    name: 'Home',
    positionClass: 'left-[3%] top-[12%] xl:left-[5%]',
    tier: 'near',
    depthX: 28,
    depthY: 22,
    scrollRate: -18,
    rotate: -6,
  },
  {
    name: 'Search',
    positionClass: 'left-[14%] top-[24%] xl:left-[15%]',
    tier: 'far',
    depthX: -12,
    depthY: -10,
    scrollRate: 12,
    rotate: 4,
  },
  {
    name: 'Layers',
    positionClass: 'left-[5%] top-[44%] xl:left-[8%]',
    tier: 'mid',
    depthX: 20,
    depthY: 16,
    scrollRate: -12,
    rotate: 5,
    accent: true,
  },
  {
    name: 'Code',
    positionClass: 'left-[13%] bottom-[26%] xl:left-[14%]',
    tier: 'near',
    depthX: 30,
    depthY: 20,
    scrollRate: -22,
    rotate: -4,
  },
  {
    name: 'Location',
    positionClass: 'left-[3%] bottom-[14%] xl:left-[6%]',
    tier: 'far',
    depthX: -14,
    depthY: 10,
    scrollRate: 15,
    rotate: 8,
  },
  {
    name: 'Bookmark',
    positionClass: 'left-[22%] top-[10%] hidden xl:flex',
    tier: 'mid',
    depthX: 14,
    depthY: -12,
    scrollRate: -8,
    rotate: -3,
  },

  // Right field
  {
    name: 'Star',
    positionClass: 'right-[4%] top-[13%] xl:right-[6%]',
    tier: 'near',
    depthX: -28,
    depthY: 20,
    scrollRate: -20,
    rotate: 6,
    accent: true,
  },
  {
    name: 'Bell',
    positionClass: 'right-[15%] top-[26%] xl:right-[16%]',
    tier: 'far',
    depthX: 12,
    depthY: -10,
    scrollRate: 14,
    rotate: -5,
  },
  {
    name: 'TrendingUp',
    positionClass: 'right-[5%] top-[46%] xl:right-[8%]',
    tier: 'mid',
    depthX: -22,
    depthY: 18,
    scrollRate: -14,
    rotate: -6,
  },
  {
    name: 'Terminal',
    positionClass: 'right-[13%] bottom-[25%] xl:right-[15%]',
    tier: 'near',
    depthX: -32,
    depthY: 22,
    scrollRate: -24,
    rotate: 5,
  },
  {
    name: 'ShieldCheck',
    positionClass: 'right-[4%] bottom-[14%] xl:right-[6%]',
    tier: 'far',
    depthX: 14,
    depthY: 12,
    scrollRate: 10,
    rotate: -7,
  },
  {
    name: 'Star',
    positionClass: 'right-[23%] top-[11%] hidden xl:flex',
    tier: 'mid',
    depthX: -15,
    depthY: -14,
    scrollRate: -9,
    rotate: 4,
  },
];

const MOBILE_STRIP_ICONS = ['Home', 'Search', 'Layers', 'TrendingUp', 'Terminal', 'Star'];

export function HeroSection({
  globalStyle,
  onStyleChange,
  onOpenIcons,
  onCopy,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const orbitRefs = useRef<(HTMLDivElement | null)[]>([]);
  const targetPointerRef = useRef({ x: 0, y: 0 });
  const currentPointerRef = useRef({ x: 0, y: 0 });
  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);
  const parallaxRafRef = useRef<number | null>(null);
  const [sweepKey, setSweepKey] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [installCopied, setInstallCopied] = useState(false);
  const installTimerRef = useRef<number | null>(null);
  const installRequestRef = useRef(0);

  useEffect(() => () => {
    ++installRequestRef.current;
    if (installTimerRef.current !== null) window.clearTimeout(installTimerRef.current);
  }, []);

  async function copyInstall() {
    const request = ++installRequestRef.current;
    if (installTimerRef.current !== null) window.clearTimeout(installTimerRef.current);
    const succeeded = await onCopy('npm install @heyicons/react', 'Install command').catch(() => false);
    if (request !== installRequestRef.current) return;
    setInstallCopied(succeeded);
    if (succeeded) {
      installTimerRef.current = window.setTimeout(() => {
        setInstallCopied(false);
        installTimerRef.current = null;
      }, COPY_FEEDBACK_MS);
    }
  }

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Direct-DOM lerped parallax loop — zero React re-renders on scroll or pointermove!
  // Only runs while moving toward target; stops cleanly once settled (0% idle CPU).
  useEffect(() => {
    if (reducedMotion) {
      ORBIT_ICONS.forEach((node, idx) => {
        const el = orbitRefs.current[idx];
        if (el) {
          el.style.transform = `translate3d(0px, 0px, 0) rotate(${node.rotate}deg)`;
        }
      });
      return;
    }

    const canHover =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

    const tick = () => {
      const tp = targetPointerRef.current;
      const cp = currentPointerRef.current;
      const ts = targetScrollRef.current;
      const cs = currentScrollRef.current;

      const lerp = 0.14;
      cp.x += (tp.x - cp.x) * lerp;
      cp.y += (tp.y - cp.y) * lerp;
      const nextScroll = cs + (ts - cs) * 0.2;
      currentScrollRef.current = nextScroll;

      const scrollFactor = nextScroll / 100;

      for (let i = 0; i < ORBIT_ICONS.length; i++) {
        const el = orbitRefs.current[i];
        if (!el) continue;
        const node = ORBIT_ICONS[i];
        const tx = cp.x * node.depthX;
        const ty = cp.y * node.depthY + scrollFactor * node.scrollRate;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${node.rotate}deg)`;
      }

      const settled =
        Math.abs(tp.x - cp.x) < 0.001 &&
        Math.abs(tp.y - cp.y) < 0.001 &&
        Math.abs(ts - nextScroll) < 0.25;

      if (settled) {
        cp.x = tp.x;
        cp.y = tp.y;
        currentScrollRef.current = ts;
        parallaxRafRef.current = null;
      } else {
        parallaxRafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const kickLoop = () => {
      if (parallaxRafRef.current === null) {
        parallaxRafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      const nextScroll = Math.min(600, Math.max(0, window.scrollY));
      if (nextScroll === targetScrollRef.current) return;
      targetScrollRef.current = nextScroll;
      kickLoop();
    };

    const sectionEl = sectionRef.current;
    const onPointerMove = (e: PointerEvent) => {
      if (!canHover || e.pointerType === 'touch' || !sectionEl) return;
      const rect = sectionEl.getBoundingClientRect();
      targetPointerRef.current = {
        x: (e.clientX - rect.left) / rect.width - 0.5,
        y: (e.clientY - rect.top) / rect.height - 0.5,
      };
      kickLoop();
    };

    const onPointerLeave = () => {
      targetPointerRef.current = { x: 0, y: 0 };
      kickLoop();
    };

    // Sync initial scroll position
    targetScrollRef.current = Math.min(600, window.scrollY);
    currentScrollRef.current = targetScrollRef.current;

    window.addEventListener('scroll', onScroll, { passive: true });
    sectionEl?.addEventListener('pointermove', onPointerMove, { passive: true });
    sectionEl?.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      if (parallaxRafRef.current !== null) {
        window.cancelAnimationFrame(parallaxRafRef.current);
        parallaxRafRef.current = null;
      }
      window.removeEventListener('scroll', onScroll);
      sectionEl?.removeEventListener('pointermove', onPointerMove);
      sectionEl?.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [reducedMotion]);

  useEffect(() => {
    setSweepKey((k) => k + 1);
  }, [globalStyle]);

  const handleCopyIcon = (name: string) => {
    onCopy(
      `import { ${getIconByName(name)?.name ?? name} } from "@heyicons/react/${globalStyle}";`,
      `${name} import`
    );
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden border-b border-line bg-canvas"
    >
      {/* Subtle radial-faded optical drafting grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-optical-grid opacity-75"
        style={{
          maskImage:
            'radial-gradient(ellipse 68% 64% at 50% 48%, #000 18%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 64% at 50% 48%, #000 18%, transparent 100%)',
        }}
      />

      {/* Subtle warm radial ambient glow behind center headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[38%] h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl dark:opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(201, 62, 30, 0.14) 0%, rgba(201, 62, 30, 0) 70%)',
        }}
      />

      {/* Optical sweep flash when global style changes */}
      {sweepKey > 0 && (
        <span
          key={sweepKey}
          aria-hidden="true"
          className="animate-optical-sweep pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-accent/8 to-transparent"
        />
      )}

      {/* Multi-depth Interactive Parallax Icon Constellation (desktop lg+) */}
      <div className="pointer-events-none absolute inset-0 mx-auto hidden max-w-[1440px] lg:block">
        {ORBIT_ICONS.map((node, idx) => {
          const tierStyles =
            node.tier === 'near'
              ? 'h-16 w-16 rounded-panel border border-line-strong bg-surface shadow-raised '
              : node.tier === 'mid'
                ? 'h-13 w-13 rounded-card border border-line bg-surface/94 shadow-micro'
                : 'h-11 w-11 rounded-control border border-line/70 bg-canvas/85 opacity-60';

          const iconSize =
            node.tier === 'near' ? 28 : node.tier === 'mid' ? 22 : 18;

          // Non-uniform settle delays by tier so near icons lead and far icons whisper in
          const orbitDelay =
            node.tier === 'near'
              ? 60 + (idx % 3) * 35
              : node.tier === 'mid'
                ? 110 + (idx % 3) * 30
                : 150 + (idx % 3) * 25;

          return (
            <div
              key={node.name}
              ref={(el) => {
                orbitRefs.current[idx] = el;
              }}
              className={`absolute ${node.positionClass}`}
              style={{
                transform: `translate3d(0px, 0px, 0) rotate(${node.rotate}deg)`,
              }}
            >
              <button
                type="button"
                onClick={() => handleCopyIcon(node.name)}
                title={`Copy ${node.name} import`}
                aria-label={`Copy ${node.name} React import`}
                style={{ '--hero-delay': `${Math.min(orbitDelay, 160)}ms`, '--hero-dur': '250ms' } as CSSProperties}
                className={`hero-fade hover-scale-lg pressable group pointer-events-auto relative flex cursor-pointer items-center justify-center transition-[border-color,color,opacity,transform] duration-[var(--duration-quick)] ease-[cubic-bezier(0.23,1,0.32,1)] hover:opacity-100 ${tierStyles} ${
                  node.accent
                    ? 'border-accent/35 text-accent hover:border-accent'
                    : 'text-ink hover:border-accent/70 hover:text-accent'
                }`}
              >
                {node.tier === 'near' && <CornerMarks className="opacity-40 transition-opacity group-hover:opacity-100" />}
                <span key={`${node.name}-${globalStyle}`} className="animate-glyph-enter flex items-center justify-center">
                  <HeyIcon
                    animateStyle
                    name={node.name}
                    variant={globalStyle}
                    size={iconSize}
                  />
                </span>
                <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-inner border border-line bg-surface px-2 py-0.5 font-mono text-meta text-ink opacity-0 shadow-micro transition-opacity duration-[var(--duration-quick)] group-hover:opacity-100 whitespace-nowrap">
                  {node.name}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Centered Editorial Content — choreographed one-shot wave (Lead → Support → Decoration) */}
      <div className="relative z-10 mx-auto flex min-h-[600px] max-w-4xl flex-col items-center justify-center px-6 pb-16 pt-14 text-center lg:min-h-[680px] lg:px-8 lg:pb-20 lg:pt-20">
        {/* Framed Docking Socket for the single traveling Heyicons mascot (Decoration: fade together with lead) */}
        <div
          className="hero-fade relative mb-7"
          style={{ '--hero-delay': '0ms', '--hero-dur': '250ms' } as CSSProperties}
        >
          <div
            id="mascot-hero-slot"
            aria-hidden="true"
            className="relative flex h-16 w-16 items-center justify-center rounded-panel border border-dashed border-line-strong/75 bg-surface/65 transition-colors"
          >
            <CornerMarks className="opacity-70" />
          </div>
        </div>

        {/* Word masks enter in reading order without changing the heading's flow. */}
        <h1 className="max-w-3xl ds-display-title">
          {['Icons', 'that', 'fit', 'your', 'workflow'].map((word, index) => (
            <Fragment key={word}>
              {index > 0 ? ' ' : null}
              <span className="hey-reveal-mask-word">
                <span>{word}{index === 4 && <VectorNode variant="display" />}</span>
              </span>
            </Fragment>
          ))}
        </h1>

        {/* Concise Lead (Support: 70ms, 460ms, 8px rise) */}
        <p
          className="hero-enter mt-6 max-w-xl text-balance text-base leading-[1.65] text-muted"
          style={{ '--hero-delay': '40ms', '--hero-dist': '8px', '--hero-dur': '250ms' } as CSSProperties}
        >
          {iconCount} open-source icon families crafted across five matching styles on a
          single 24×24 optical grid. Built for developers, designers, and
          AI-powered workflows.
        </p>

        {/* Centered Primary & Secondary CTAs (Support: 130ms, 440ms, 6px rise) */}
        <div
          className="hero-enter mt-9 flex flex-wrap items-center justify-center gap-3 max-[400px]:flex-col"
          style={{ '--hero-delay': '80ms', '--hero-dist': '6px', '--hero-dur': '250ms' } as CSSProperties}
        >
          <button
            type="button"
            onClick={onOpenIcons}
            className="ds-button ds-button--primary ds-button--xl inline-flex items-center shrink-0"
          >
            <span>Explore {iconCount} Icons</span>
            <HeyIcon name="ArrowRight" variant={globalStyle} size={16} color="currentColor" />
          </button>

          <a
            href="https://github.com/heyzain/heyicons"
            onClick={() => heySound.playTick(620)}
            className="ds-button ds-button--secondary ds-button--xl inline-flex items-center shrink-0"
          >
            <span>View on GitHub</span>
          </a>
        </div>

        {/* Quiet Install Command (Support: 180ms, 400ms, 4px rise) */}
        <div
          className="hero-enter mt-5"
          style={{ '--hero-delay': '120ms', '--hero-dist': '4px', '--hero-dur': '250ms' } as CSSProperties}
        >
          <button
            type="button"
            onClick={() => void copyInstall()}
            className="hey-install-command pressable group inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-control border border-line bg-surface/90 px-3.5 font-mono text-xs text-muted backdrop-blur-xs"
            aria-label="Copy install command: npm install @heyicons/react"
            data-copied={installCopied}
            title={installCopied ? 'Copied' : 'Copy install command'}
          >
            <VectorNode variant="mark" />
            <span>npm install @heyicons/react</span>
            <span className="hey-install-copy-mark" aria-hidden="true">
              <HeyIcon name="Copy" variant={globalStyle} size={UI_ICON_SIZE.small} className="hey-install-copy-icon" />
              <HeyIcon name="Check" variant="two-tone" size={UI_ICON_SIZE.small} className="hey-install-check-icon" />
            </span>
          </button>
        </div>

        {/* First-visit style selector; the side lens remains available while scrolling. */}
        <div
          className="hero-fade mt-10 flex w-full flex-col items-center gap-2.5"
          style={{ '--hero-delay': '120ms', '--hero-dur': '250ms' } as CSSProperties}
        >
          <SlidingTabs
            items={ICON_STYLES.map((style) => ({
              id: style.id,
              label: style.name,
              icon: <HeyIcon name="Layers" variant={style.id} size={13} />,
            }))}
            value={globalStyle}
            onChange={onStyleChange}
            ariaLabel="Preview icon styles"
            className="hey-optical-tabs h-11 rounded-card border border-line bg-surface/95 p-1 shadow-micro"
            buttonClassName="h-8 rounded-control px-2.5 text-xs sm:px-3"
            appearance="contrast"
          />
          <p className="font-mono text-meta text-dim">
            @heyicons/react/{globalStyle} · press 1–5 to switch styles anywhere
          </p>
        </div>

        {/* Mobile / Tablet Icon Peek Row (replaces side orbit constellation) */}
        <div
          className="hero-fade mt-9 grid w-full max-w-sm grid-cols-6 gap-2 lg:hidden"
          style={{ '--hero-delay': '120ms', '--hero-dur': '250ms' } as CSSProperties}
        >
          {MOBILE_STRIP_ICONS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => handleCopyIcon(name)}
              aria-label={`Copy ${name} import`}
              className="pressable flex aspect-square items-center justify-center rounded-control border border-line bg-surface text-ink transition-[border-color,color,transform] duration-[var(--duration-quick)] hover:border-accent hover:text-accent"
            >
              <HeyIcon animateStyle name={name} variant={globalStyle} size={20} />
            </button>
          ))}
        </div>

        {/* Centered Unboxed Key Specs Strip (Decoration: fade only) */}
        <div
          className="hero-fade mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-line/80 pt-6 text-xs text-muted sm:text-sm"
          style={{ '--hero-delay': '160ms', '--hero-dur': '250ms' } as CSSProperties}
        >
          <span className="font-medium text-ink tabular-nums">{variantCount} SVG Variants</span>
          <VectorNode variant="mark" />
          <span className="font-medium text-ink">5 Styles</span>
          <VectorNode variant="mark" />
          <span className="font-medium text-ink">Tree-shakeable</span>
          <VectorNode variant="mark" />
          <span className="font-medium text-ink">Open Source</span>
        </div>
      </div>
    </section>
  );
}
