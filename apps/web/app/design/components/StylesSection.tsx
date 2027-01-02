import { getIconByName } from '../data/heyicons';
import { UI_ICON_SIZE } from '../utils/designSystem';
import { useEffect, useRef, useState } from 'react';
import { ICON_STYLES, type IconStyleId } from '../data/heyicons';
import { HeyIcon } from './HeyIcon';
import { AnimatedTooltip, type AnimatedTooltipItem } from './ui/animated-tooltip';

interface StylesSectionProps {
  onExploreStyle: (style: IconStyleId) => void;
  onCopy?: (text: string, label: string) => Promise<boolean>;
}

// A shared specimen set makes stroke weight, silhouette and tonal differences
// directly comparable instead of letting different glyph choices bias each style.
const SPECIMEN_ICONS = ['Home', 'Bell', 'Heart', 'Bookmark'] as const;

const STYLE_DESCRIPTIONS: Record<IconStyleId, string> = {
  line: 'Fine 1.5px outlines.',
  'two-tone': 'Two outline tones.',
  solid: 'Solid silhouettes.',
  'duotone-line': 'Tonal fill and outline.',
  'duotone-solid': 'Two layers of fill.',
};

type CopyStatus = {
  styleId: IconStyleId;
  iconName: string;
  succeeded: boolean;
};

export function StylesSection({ onExploreStyle, onCopy }: StylesSectionProps) {
  const [activeIcons, setActiveIcons] = useState<Partial<Record<IconStyleId, string>>>({});
  const [copyStatus, setCopyStatus] = useState<CopyStatus | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const copyRequestRef = useRef(0);

  useEffect(() => () => {
    copyRequestRef.current += 1;
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
  }, []);

  const previewIcon = (styleId: IconStyleId, iconName: string) => {
    if ((activeIcons[styleId] ?? SPECIMEN_ICONS[0]) === iconName) return;
    setActiveIcons((previous) => ({ ...previous, [styleId]: iconName }));
  };

  const copyIcon = async (styleId: IconStyleId, styleName: string, importPath: string, iconName: string) => {
    setActiveIcons((previous) => ({ ...previous, [styleId]: iconName }));
    const request = ++copyRequestRef.current;
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopyStatus(null);

    const statement = `import { ${getIconByName(iconName)?.name ?? iconName} } from "${importPath}";`;
    let succeeded = false;
    try {
      if (onCopy) {
        succeeded = await onCopy(statement, `${iconName} (${styleName}) import`);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(statement);
        succeeded = true;
      }
    } catch {
      succeeded = false;
    }

    if (request !== copyRequestRef.current) return;
    setCopyStatus({ styleId, iconName, succeeded });
    copyTimerRef.current = window.setTimeout(() => setCopyStatus(null), 1800);
  };

  const exploreStyle = (id: IconStyleId) => {
    onExploreStyle(id);
    document.getElementById('playground')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  const tooltipItems: AnimatedTooltipItem[] = ICON_STYLES.flatMap((style) =>
    SPECIMEN_ICONS.map((name) => {
      const isCurrentCopy = copyStatus?.styleId === style.id && copyStatus.iconName === name;
      return {
        id: `${style.id}:${name}`,
        name: `${name} · ${style.name}`,
        designation: `import { ${getIconByName(name)?.name ?? name} } from "${style.importPath}";`,
        onPreview: () => previewIcon(style.id, name),
        feedback: isCurrentCopy ? (copyStatus.succeeded ? 'copied' : 'failed') : undefined,
      };
    })
  );

  return (
    <section id="styles" aria-labelledby="styles-heading" className="home-section bg-surface">
      <div className="home-shell">
        <header className="home-section-copy home-center" data-scroll-reveal="rise">
          <h2 id="styles-heading" className="home-heading">
            Five styles. One icon system.
          </h2>
          <p className="home-lead">
            Same 24×24 grid. Same icon names. Different character.
          </p>
        </header>

        <AnimatedTooltip
          items={tooltipItems}
          className="style-specimens home-content-gap"
        >
          {(getTriggerProps) => ICON_STYLES.map((style) => {
            const activeIcon = activeIcons[style.id] ?? SPECIMEN_ICONS[0];

            return (
              <article
                key={style.id}
                data-style={style.id}
                data-scroll-reveal="stagger"
                aria-labelledby={`style-${style.id}-heading`}
                className="style-specimen-card flex min-w-0 flex-col gap-3 rounded-panel border p-2.5 sm:p-3"
              >
                <div role="group" aria-label={`${style.name} icon previews`} aria-describedby="styles-instructions" className="style-specimen-stage grid grid-cols-2 gap-1 rounded-control p-1.5 sm:gap-1.5 sm:p-2">
                  {SPECIMEN_ICONS.map((name) => (
                    <button
                      key={name}
                      type="button"
                      {...getTriggerProps(`${style.id}:${name}`)}
                      onClick={() => void copyIcon(style.id, style.name, style.importPath, name)}
                      aria-label={`Preview and copy ${name} in ${style.name} style`}
                      data-selected={activeIcon === name}
                      className="style-specimen-icon flex h-13 min-w-0 cursor-pointer items-center justify-center rounded-inner border border-transparent transition-colors duration-[var(--duration-quick)] motion-reduce:transition-none sm:h-14"
                    >
                      <HeyIcon name={name} variant={style.id} size={30} className="max-w-full shrink-0" />
                    </button>
                  ))}
                </div>

                <div className="flex flex-1 flex-col px-0.5 pb-0.5">
                  <h3 id={`style-${style.id}-heading`}>
                    <button
                      type="button"
                      onClick={() => exploreStyle(style.id)}
                      aria-label={`Explore ${style.name} icons`}
                      className="group flex w-full cursor-pointer items-center justify-between gap-1 rounded-sm text-left text-card-title font-semibold tracking-[-0.025em] text-ink transition-colors hover:text-accent motion-reduce:transition-none"
                    >
                      {style.name}
                      <HeyIcon name="ArrowRight" size={UI_ICON_SIZE.control} className="shrink-0 text-muted group-hover:text-accent" />
                    </button>
                  </h3>
                  <p className="mt-1 text-xs leading-normal text-muted sm:text-sm">
                    {STYLE_DESCRIPTIONS[style.id]}
                  </p>
                </div>
              </article>
            );
          })}
        </AnimatedTooltip>

        <p id="styles-instructions" className="mt-3 text-center text-xs leading-relaxed text-muted sm:text-sm">
          Hover or focus an icon to preview its import. Click or tap to copy.
        </p>
      </div>
    </section>
  );
}
