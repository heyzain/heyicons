import { UI_ICON_SIZE, rangeProgress } from '../utils/designSystem';
import { useEffect, useMemo, useState } from 'react';
import {
  HEYICONS_DATA,
  ICON_CATEGORIES,
  ICON_STYLES,
  type HeyIconDefinition,
  type IconCategory,
  type IconStyleId,
} from '../data/heyicons';
import { heySound } from '../utils/sound';
import { getIconSvgString, HeyIcon } from './HeyIcon';
import { SlidingTabs } from './SlidingTabs';
import { CopyAction } from './ui/CopyAction';
import { StateIcon } from './ui/StateIcon';
import { IconSearch } from './ui/IconSearch';

interface IconPlaygroundProps {
  selectedStyle: IconStyleId;
  theme: 'light' | 'dark';
  onStyleChange: (style: IconStyleId) => void;
  onCopy: (text: string, label: string) => Promise<boolean>;
  onOpenIcons: () => void;
  onOpenPalette: () => void;
}

type CanvasMode = 'surface' | 'light' | 'dark' | 'grid';
type CodeTab = 'import' | 'jsx';
type PreviewTone = 'light' | 'dark';

const PREVIEW_LIMIT = 18;
const COLOR_SWATCHES = [
  { label: 'Default', value: 'currentColor' },
  { label: 'Vermilion', value: '#C93E1E' },
  { label: 'Stone', value: '#56524C' },
  { label: 'Forest', value: '#2F6F4E' },
  { label: 'Ochre', value: '#B45D09' },
] as const;

const CANVAS_OPTIONS: { id: CanvasMode; label: string }[] = [
  { id: 'surface', label: 'Theme' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'grid', label: 'Grid' },
];

const STYLE_ITEMS = ICON_STYLES.map((style) => ({ id: style.id, label: style.name, icon: <HeyIcon name="Layers" variant={style.id} size={UI_ICON_SIZE.small} /> }));
const CODE_ITEMS: { id: CodeTab; label: string }[] = [
  { id: 'import', label: 'Import' },
  { id: 'jsx', label: 'JSX' },
];

export function resolvePreviewTone(canvas: CanvasMode, theme: PreviewTone): PreviewTone {
  return canvas === 'light' || canvas === 'dark' ? canvas : theme;
}

function relativeLuminance(hex: string) {
  const value = hex.replace('#', '');
  const rgb = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255);
  const linear = rgb.map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
}

export function previewContrast(color: string, tone: PreviewTone): number {
  const backgrounds = tone === 'light' ? ['#F5F3F0', '#FFFFFF', '#FCF0EC'] : ['#191817', '#23211F', '#30231F'];
  const foreground = color === 'currentColor' ? (tone === 'light' ? '#141312' : '#F4F2EE') : color;
  const first = relativeLuminance(foreground);
  return Math.min(...backgrounds.map((background) => {
    const second = relativeLuminance(background);
    return (Math.max(first, second) + .05) / (Math.min(first, second) + .05);
  }));
}

interface AppearanceControlsProps {
  size: number;
  onSize: (value: number) => void;
  stroke: number;
  onStroke: (value: number) => void;
  contour: boolean;
  color: string;
  onColor: (value: string) => void;
  tone: PreviewTone;
  canvas: CanvasMode;
  onCanvas: (value: CanvasMode) => void;
  onReset: () => void;
  customized: boolean;
}

function AppearanceControls({
  size, onSize, stroke, onStroke, contour, color, onColor, tone, canvas, onCanvas, onReset, customized,
}: AppearanceControlsProps) {
  return (
    <div id="playground-appearance" className="border-b border-line bg-canvas/70 px-4 pb-4 pt-3.5 sm:px-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink">Appearance</span>
        <button
          type="button"
          onClick={onReset}
          disabled={!customized}
          className="rounded-md px-1.5 py-1 text-xs font-medium text-muted hover:text-accent disabled:cursor-default disabled:opacity-50"
        >
          Reset appearance
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1.2fr_1.25fr] xl:gap-6">
        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="icon-size-range" className="text-xs font-medium text-muted">Size</label>
            <output htmlFor="icon-size-range" className="font-mono text-xs font-medium text-ink tabular-nums">{size}px</output>
          </div>
          <input
            id="icon-size-range"
            type="range"
            min={16} max={40} step={2}
            value={size}
            onChange={(event) => onSize(Number(event.target.value))}
            style={{ "--range-progress": rangeProgress(size, 16, 40) } as React.CSSProperties}
            className="hey-range hey-range-progress w-full"
          />
        </div>
        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="icon-stroke-range" className="text-xs font-medium text-muted">Stroke</label>
            <output htmlFor="icon-stroke-range" className="font-mono text-xs font-medium text-ink tabular-nums">
              {contour ? `${stroke}px` : 'Solid'}
            </output>
          </div>
          <input
            id="icon-stroke-range"
            type="range"
            min={1} max={2.5} step={.25}
            disabled={!contour}
            value={contour ? stroke : 1.5}
            onChange={(event) => onStroke(Number(event.target.value))}
            style={{ "--range-progress": rangeProgress(contour ? stroke : 1.5, 1, 2.5) } as React.CSSProperties}
            className="hey-range hey-range-progress w-full disabled:cursor-not-allowed disabled:opacity-45"
          />
        </div>
        <div className="min-w-0">
          <div className="mb-1.5 text-xs font-medium text-muted">Color</div>
          <div role="group" aria-label="Icon color" className="flex flex-wrap items-center gap-1.5">
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch.label}
                type="button"
                onClick={() => { heySound.playTick(760); onColor(swatch.value); }}
                title={swatch.label}
                aria-label={`Set icon color to ${swatch.label}`}
                aria-pressed={color === swatch.value}
                className={`grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors motion-reduce:transition-none ${
                  color === swatch.value ? 'border-accent bg-accent-soft' : 'border-transparent hover:border-line-strong'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-[19px] w-[19px] rounded-full border border-line-strong"
                  style={{ background: swatch.value === 'currentColor' ? 'linear-gradient(135deg, #141312 50%, #F4F2EE 50%)' : swatch.value }}
                />
              </button>
            ))}
            <label className="relative grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-line-strong bg-surface text-sm text-muted focus-within:outline-2 focus-within:outline-accent" title="Custom color">
              <span aria-hidden="true">+</span>
              <input
                type="color"
                aria-label="Pick custom icon color"
                value={color === 'currentColor' ? (tone === 'light' ? '#141312' : '#F4F2EE') : color}
                onChange={(event) => onColor(event.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>
          </div>
        </div>
        <div className="min-w-0">
          <div className="mb-1.5 text-xs font-medium text-muted">Canvas</div>
          <SlidingTabs<CanvasMode>
            ariaLabel="Preview canvas" items={CANVAS_OPTIONS} value={canvas}
            onChange={(mode) => { heySound.playTick(680); onCanvas(mode); }}
            className="w-full rounded-control border border-line bg-subtle p-0.5"
            buttonClassName="h-8 rounded-inner px-1.5 text-meta"
          />
        </div>
      </div>
    </div>
  );
}

export function IconPlayground({
  selectedStyle,
  theme,
  onStyleChange,
  onCopy,
  onOpenIcons,
  onOpenPalette,
}: IconPlaygroundProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<IconCategory>('All');
  const [controlsOpen, setControlsOpen] = useState(false);
  const [controlsKeyboard, setControlsKeyboard] = useState(false);
  const [codeTab, setCodeTab] = useState<CodeTab>('import');
  const [size, setSize] = useState(24);
  const [strokeSetting, setStrokeSetting] = useState<{ style: IconStyleId; value: number } | null>(null);
  const [color, setColor] = useState('currentColor');
  const [canvasMode, setCanvasMode] = useState<CanvasMode>('surface');
  const [collection, setCollection] = useState<string[]>([]);
  const [selectedIcon, setSelectedIcon] = useState<HeyIconDefinition>(HEYICONS_DATA[0]);

  const activeStyleMeta = ICON_STYLES.find((style) => style.id === selectedStyle) ?? ICON_STYLES[0];
  const isContourStyle = (selectedStyle !== 'solid' && selectedStyle !== 'duotone-solid');
  const strokeOverride = strokeSetting?.style === selectedStyle ? strokeSetting.value : null;
  const effectiveStroke = strokeOverride ?? activeStyleMeta.defaultStrokeWidth;
  const tone = resolvePreviewTone(canvasMode, theme);
  const lowContrast = previewContrast(color, tone) < 3;
  const hasCustomAppearance = size !== 24 || strokeOverride !== null || color !== 'currentColor' || canvasMode !== 'surface';

  useEffect(() => {
    setStrokeSetting((previous) => previous?.style === selectedStyle ? previous : null);
  }, [selectedStyle]);

  const filteredIcons = useMemo(() => {
    const search = query.trim().toLowerCase();
    return HEYICONS_DATA.filter((icon) => {
      if (category !== 'All' && icon.category !== category) return false;
      return !search || icon.name.toLowerCase().includes(search)
        || icon.slug.includes(search) || icon.category.toLowerCase().includes(search)
        || icon.keywords.some((keyword) => keyword.includes(search));
    });
  }, [query, category]);

  const visibleIcons = filteredIcons.slice(0, PREVIEW_LIMIT);
  const inspectedIcon = visibleIcons.some((icon) => icon.id === selectedIcon.id)
    ? selectedIcon
    : visibleIcons[0] ?? selectedIcon;

  const importStatement = `import { ${inspectedIcon.name} } from "${activeStyleMeta.importPath}";`;
  const batchedImport = `import { ${collection.join(', ')} } from "${activeStyleMeta.importPath}";`;
  const jsxProps = [`size={${size}}`];
  if (isContourStyle && strokeOverride !== null) jsxProps.push(`strokeWidth={${strokeOverride}}`);
  if (color !== 'currentColor') jsxProps.push(`color="${color}"`);
  const jsxSnippet = `<${inspectedIcon.name} ${jsxProps.join(' ')} />`;
  const activeCode = codeTab === 'import' ? importStatement : jsxSnippet;
  const isInCollection = collection.includes(inspectedIcon.name);

  const selectStyle = (style: IconStyleId) => {
    if (style === selectedStyle) return;
    setStrokeSetting(null);
    onStyleChange(style);
  };

  const toggleCollection = (name: string) => {
    heySound.playToggle(!collection.includes(name));
    setCollection((previous) => previous.includes(name) ? previous.filter((item) => item !== name) : [...previous, name]);
  };

  const getSVG = (exportColor = color) => getIconSvgString(
    inspectedIcon.name, selectedStyle, size, exportColor,
    isContourStyle && strokeOverride !== null ? strokeOverride : undefined
  );

  const handleDownloadSvg = () => {
    const svg = getSVG(color === 'currentColor' ? '#141312' : color);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${inspectedIcon.slug}-${selectedStyle}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    onCopy(svg, `${inspectedIcon.slug}-${selectedStyle}.svg downloaded`);
  };

  const resetAppearance = () => {
    setSize(24);
    setStrokeSetting(null);
    setColor('currentColor');
    setCanvasMode('surface');
  };

  const clearFilters = () => { setQuery(''); setCategory('All'); };
  const [shortcut, setShortcut] = useState('Ctrl K');
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut(String.fromCharCode(8984) + ' K');
  }, []);

  return (
    <section id="playground" aria-labelledby="playground-heading" className="home-section bg-canvas">
      <div className="home-shell">
        <div className="home-section-head">
          <div className="home-section-copy" data-scroll-reveal="rise">
            <h2 id="playground-heading" className="home-heading">
              Interactive icon playground
            </h2>
            <p className="home-lead">
              Find an icon, make it yours, and take the code with you.
            </p>
          </div>
          <button type="button" onClick={onOpenIcons} className="ds-button ds-button--secondary ds-button--lg home-header-cta inline-flex w-fit shrink-0 items-center">
            Browse all icons <HeyIcon name="ArrowRight" variant={selectedStyle} size={UI_ICON_SIZE.control} />
          </button>
        </div>

        <div data-scroll-reveal="rise" className="home-content-gap overflow-hidden rounded-dialog border border-line bg-surface shadow-card ">
          <div className="flex flex-col gap-3 border-b border-line px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center">
            <IconSearch value={query} onChange={setQuery} variant={selectedStyle} onOpenPalette={onOpenPalette} shortcut={shortcut} className="flex-1" />

            <div className="flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap">
              <SlidingTabs<IconStyleId>
                ariaLabel="Icon style" items={STYLE_ITEMS} value={selectedStyle} onChange={selectStyle}
                className="hey-optical-tabs max-w-full rounded-control border border-line bg-subtle p-1"
                buttonClassName="h-8 rounded-inner px-2 text-meta sm:px-3 sm:text-xs"
              />
              <button
                type="button"
                onClick={(event) => { setControlsKeyboard(event.detail === 0); heySound.playToggle(!controlsOpen); setControlsOpen(!controlsOpen); }}
                aria-expanded={controlsOpen} aria-controls="playground-appearance"
                className={`pressable inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-control border px-3 text-xs font-semibold transition-colors ${
                  controlsOpen || hasCustomAppearance ? 'border-accent/45 bg-accent-soft text-accent-hover' : 'border-line bg-surface text-ink hover:border-line-strong'
                }`}
              >
                <HeyIcon name="Filter" variant={selectedStyle} size={UI_ICON_SIZE.control} />
                Customize
                {hasCustomAppearance && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />}
              </button>
            </div>
          </div>

          <div data-open={controlsOpen} data-keyboard={controlsKeyboard} className="hey-appearance-reveal" inert={!controlsOpen} aria-hidden={!controlsOpen}><div className="hey-appearance-inner"><AppearanceControls
            size={size} onSize={setSize} stroke={effectiveStroke} onStroke={(value) => setStrokeSetting({ style: selectedStyle, value })}
            contour={isContourStyle} color={color} onColor={setColor} tone={tone} canvas={canvasMode} onCanvas={setCanvasMode}
            onReset={resetAppearance} customized={hasCustomAppearance}
          /></div></div>

          <div className="grid min-w-0 lg:grid-cols-[minmax(0,1.72fr)_minmax(0,1fr)]">
            {/* Gallery chrome stays in the page theme; only the specimens use forced canvases. */}
            <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-5 lg:border-r lg:border-line">
              <SlidingTabs
                ariaLabel="Icon category" items={ICON_CATEGORIES.map((cat) => ({ id: cat, label: cat }))}
                value={category} onChange={(cat) => { heySound.playTick(720); setCategory(cat); }}
                equalWidth={false}
                className="w-fit rounded-control border border-line bg-subtle p-1"
                buttonClassName="h-8 rounded-inner px-2.5 text-xs"
              />

              <div data-preview-tone={tone} data-preview-grid={canvasMode === 'grid'} className="playground-canvas min-w-0 flex-1 rounded-card border p-2.5 sm:p-3">
                {visibleIcons.length === 0 ? (
                  <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 px-5 text-center">
                    <HeyIcon name="Search" variant={selectedStyle} size={30} className="playground-preview-muted" />
                    <div>
                      <p className="text-sm font-semibold">No icons found</p>
                      <p className="playground-preview-muted mt-1 text-xs [overflow-wrap:anywhere]">
                        {query.trim() ? `No results for “${query.trim()}”.` : 'Try another category.'}
                      </p>
                    </div>
                    <button type="button" onClick={clearFilters} className="playground-empty-action cursor-pointer rounded-inner border px-3 py-2 text-xs font-medium">Clear filters</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {visibleIcons.map((icon) => {
                      const isInspected = inspectedIcon.id === icon.id;
                      const isSaved = collection.includes(icon.name);
                      return (
                        <button
                          key={icon.id} type="button"
                          onClick={() => { heySound.playTick(640 + (icon.name.length % 5) * 40); setSelectedIcon(icon); }}
                          aria-label={`Inspect ${icon.name} icon${isSaved ? ', saved' : ''}`}
                          aria-pressed={isInspected} data-selected={isInspected}
                          title={icon.name}
                          className="playground-tile group relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-control border px-1.5 py-3 transition-colors duration-[var(--duration-quick)] motion-reduce:transition-none"
                        >
                          {isSaved && <HeyIcon name="Bookmark" variant="solid" size={UI_ICON_SIZE.micro} className="playground-saved-mark absolute right-1.5 top-1.5" />}
                          {isInspected && <span aria-hidden="true" className="playground-selected-dot absolute left-2 top-2 h-1.5 w-1.5 rounded-full" />}
                          <div className="flex h-10 items-center justify-center">
                            <HeyIcon animateStyle name={icon.name} variant={selectedStyle} size={size} strokeWidth={isContourStyle ? strokeOverride ?? undefined : undefined} color={color} className="max-w-full" />
                          </div>
                          <span className="playground-preview-muted w-full truncate text-center text-meta font-medium">{icon.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted tabular-nums" aria-live="polite">
                  Showing {visibleIcons.length} of {filteredIcons.length} preview icons
                </span>
                {collection.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-ink">{collection.length} saved</span>
                    <div className="flex items-center gap-1">
                      {collection.slice(0, 4).map((name) => (
                        <button type="button" key={name} onClick={() => toggleCollection(name)} title={`Remove ${name}`} aria-label={`Remove ${name} from saved icons`} className="ds-button ds-button--secondary ds-button--xs ds-button--icon grid w-7 place-items-center">
                          <HeyIcon name={name} variant={selectedStyle} size={UI_ICON_SIZE.control} />
                        </button>
                      ))}
                    </div>
                    <button type="button" onClick={() => setCollection([])} className="cursor-pointer px-1 text-xs text-muted hover:text-ink">Clear</button>
                    <CopyAction onCopy={onCopy} value={batchedImport} label="Batched import" variant={selectedStyle} className="ds-button ds-button--primary ds-button--sm inline-flex items-center">Copy imports</CopyAction>
                  </div>
                )}
              </div>
            </div>

            {/* Inspector shares the same appearance settings and export values. */}
            <aside aria-label="Icon inspector" className="flex min-w-0 flex-col gap-4 border-t border-line bg-surface p-4 sm:p-5 lg:border-t-0">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 title={inspectedIcon.name} className="truncate text-xl font-semibold leading-tight tracking-tight text-ink">{inspectedIcon.name}</h3>
                  <p className="mt-1 text-xs text-muted">{inspectedIcon.category} · {activeStyleMeta.name}</p>
                </div>
                <button type="button" onClick={() => toggleCollection(inspectedIcon.name)} aria-pressed={isInCollection}
                  className={`pressable inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-control border px-3 text-xs font-semibold transition-colors ${
                    isInCollection ? 'border-accent/45 bg-accent-soft text-accent-hover' : 'border-line bg-surface text-ink hover:border-line-strong'
                  }`}>
                  <StateIcon active={isInCollection} idleName="Bookmark" activeName="Bookmark" variant="line" activeVariant="solid" size={UI_ICON_SIZE.control} className="hey-bookmark-icon" />
                  <span className="min-w-[4ch] text-left">{isInCollection ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <div data-preview-tone={tone} data-preview-grid={true} className="playground-canvas relative grid min-h-[132px] place-items-center overflow-hidden rounded-card border px-4 pb-7 pt-4">
                <HeyIcon animateStyle name={inspectedIcon.name} variant={selectedStyle} size={Math.round(size * 2.5)} strokeWidth={isContourStyle ? strokeOverride ?? undefined : undefined} color={color} />
                <div className="playground-preview-muted absolute inset-x-3 bottom-2 flex justify-between gap-2 font-mono text-meta tabular-nums">
                  <span>{size}px</span>
                  <span>{isContourStyle ? `${effectiveStroke}px stroke` : 'Solid'}</span>
                </div>
              </div>

              {lowContrast && <p role="status" className="rounded-inner border border-line bg-canvas px-2.5 py-2 text-xs leading-relaxed text-muted">Low contrast on this canvas. Choose another color or canvas to improve visibility.</p>}

              <SlidingTabs<IconStyleId>
                ariaLabel="Compare icon styles"
                items={ICON_STYLES.map((style) => ({ id: style.id, label: style.name, icon: <HeyIcon name={inspectedIcon.name} variant={style.id} size={UI_ICON_SIZE.action} /> }))}
                value={selectedStyle} onChange={selectStyle}
                className="w-full rounded-control border border-line bg-subtle p-1"
                buttonClassName="h-[58px] flex-col rounded-inner px-1 text-meta"
              />

              <div className="min-w-0">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <SlidingTabs<CodeTab>
                    ariaLabel="Snippet format" items={CODE_ITEMS} value={codeTab}
                    onChange={(tab) => { heySound.playTick(700); setCodeTab(tab); }}
                    className="rounded-inner border border-line bg-subtle p-0.5"
                    buttonClassName="h-7 rounded-inner px-3 text-xs"
                  />
                  <CopyAction onCopy={onCopy} value={activeCode} label={codeTab === 'import' ? 'React import' : 'JSX snippet'} variant={selectedStyle} iconSize={UI_ICON_SIZE.control} className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-inner px-2 text-xs font-semibold text-accent hover:bg-accent-soft hover:text-accent-hover">Copy</CopyAction>
                </div>
                <pre className="min-h-[55px] min-w-0 whitespace-pre-wrap rounded-control border border-line bg-canvas p-3 font-mono text-meta leading-relaxed text-ink [overflow-wrap:anywhere]"><code>{activeCode}</code></pre>
              </div>

              <div className="mt-auto grid grid-cols-2 gap-2">
                <button type="button" onClick={handleDownloadSvg} className="ds-button ds-button--primary ds-button--lg inline-flex items-center justify-center">
                  <HeyIcon name="Download" variant={selectedStyle} size={UI_ICON_SIZE.control} /> Download SVG
                </button>
                <CopyAction onCopy={onCopy} value={() => getSVG()} contextKey={`${inspectedIcon.name}:${size}:${effectiveStroke}:${color}`} label="SVG markup" variant={selectedStyle} iconSize={UI_ICON_SIZE.control} className="ds-button ds-button--secondary ds-button--lg inline-flex items-center">Copy SVG</CopyAction>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
