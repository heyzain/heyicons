import { strToU8, zipSync } from 'fflate';
import { variantCount } from '../../catalogCounts';
import { rangeProgress, UI_ICON_SIZE } from '../utils/designSystem';
import { SlidingTabs } from './SlidingTabs';
import { CopyAction } from './ui/CopyAction';
import { StateIcon } from './ui/StateIcon';
import { IconSearch } from './ui/IconSearch';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftIcon as ArrowLeft, GridIcon as LayoutGrid, GridIcon as Grid3x3, ListIcon as List } from '@heyicons/react';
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
import { IconDetailModal } from './IconDetailModal';
import { CornerMarks, VectorNode } from './VectorNode';

type ViewDensity = 'grid' | 'compact' | 'list';
type SortMode = 'featured' | 'name' | 'category';
type CanvasMode = 'surface' | 'light' | 'dark' | 'grid';

interface IconsPageProps {
  initialCategory: string;
  globalStyle: IconStyleId;
  onStyleChange: (style: IconStyleId) => void;
  onCopy: (text: string, label: string) => Promise<boolean>;
  onOpenPalette: () => void;
  onBackHome: () => void;
}

const COLOR_SWATCHES = [
  { label: 'Default', value: 'currentColor' },
  { label: 'Vermilion', value: '#C93E1E' },
  { label: 'Stone', value: '#56524C' },
  { label: 'Forest', value: '#2F6F4E' },
  { label: 'Ochre', value: '#B45D09' },
];

const COLLECTION_KEY = 'heyicons-collection';

function getInitialCollection(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COLLECTION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((v): v is string => typeof v === 'string');
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export function IconsPage({
  initialCategory,
  globalStyle,
  onStyleChange,
  onCopy,
  onOpenPalette,
  onBackHome,
}: IconsPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<IconCategory | 'Saved'>(() => ICON_CATEGORIES.find((item) => item.toLowerCase() === initialCategory.toLowerCase()) ?? 'All');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [density, setDensity] = useState<ViewDensity>('grid');
  const [size, setSize] = useState(24);
  const [strokeOverride, setStrokeOverride] = useState<number | null>(null);
  const [color, setColor] = useState('currentColor');
  const [canvasMode, setCanvasMode] = useState<CanvasMode>('surface');
  const [showLabels, setShowLabels] = useState(true);
  const [collection, setCollection] = useState<string[]>([]);
  const [modalIcon, setModalIcon] = useState<HeyIconDefinition | null>(null);

  const [collectionReady, setCollectionReady] = useState(false);
  useEffect(() => {
    const exports = new Set(HEYICONS_DATA.map((icon) => icon.name));
    setCollection([...new Set(getInitialCollection().map((name) => exports.has(name) ? name : name + 'Icon').filter((name) => exports.has(name)))]);
    setCollectionReady(true);
  }, []);
  useEffect(() => {
    if (!collectionReady) return;
    try { window.localStorage.setItem(COLLECTION_KEY, JSON.stringify(collection)); } catch {}
  }, [collection, collectionReady]);

  const activeStyleMeta =
    ICON_STYLES.find((s) => s.id === globalStyle) ?? ICON_STYLES[0];
  const isContour = globalStyle !== 'solid' && globalStyle !== 'duotone-solid';
  const effectiveStroke = strokeOverride ?? activeStyleMeta.defaultStrokeWidth;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: HEYICONS_DATA.length,
      Saved: collection.length,
    };
    for (const icon of HEYICONS_DATA) {
      counts[icon.category] = (counts[icon.category] ?? 0) + 1;
    }
    return counts;
  }, [collection.length]);

  const filteredIcons = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = HEYICONS_DATA.filter((icon) => {
      if (category === 'Saved') {
        if (!collection.includes(icon.name)) return false;
      } else if (category !== 'All' && icon.category !== category) {
        return false;
      }

      if (!q) return true;
      return (
        icon.name.toLowerCase().includes(q) ||
        icon.slug.includes(q) ||
        icon.category.toLowerCase().includes(q) ||
        icon.keywords.some((k) => k.includes(q))
      );
    });

    if (sortMode === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortMode === 'category') {
      return [...list].sort(
        (a, b) =>
          a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
      );
    }
    return list;
  }, [query, category, sortMode, collection]);

  const toggleCollection = (name: string) => {
    setCollection((prev) => {
      const exists = prev.includes(name);
      heySound.playToggle(!exists);
      return exists ? prev.filter((item) => item !== name) : [...prev, name];
    });
  };

  const resetAll = () => {
    heySound.playTick(600);
    setQuery('');
    setCategory('All');
    setSortMode('featured');
    setSize(24);
    setStrokeOverride(null);
    setColor('currentColor');
    setCanvasMode('surface');
  };

  const batchImport = `import { ${collection.join(', ')} } from "${activeStyleMeta.importPath}";`;

  const getBatchSprite = () => {
    const symbols = collection
      .map((name) => {
        const icon = HEYICONS_DATA.find((i) => i.name === name);
        if (!icon) return '';
        const strokeWidth = isContour ? strokeOverride ?? 1.5 : 1.5;
        const raw = getIconSvgString(name, globalStyle, 24, 'currentColor', strokeWidth);
        const inner = raw
          .replace(/^<svg[^>]*>/, '')
          .replace(/<\/svg>$/, '')
          .trim();
        return `  <symbol id="hey-${icon.slug}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">\n    ${inner}\n  </symbol>`;
      })
      .filter(Boolean)
      .join('\n');
    const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols}\n</svg>`;
    return sprite;
  };

  const handleBatchDownloadZip = () => {
    const items = HEYICONS_DATA.filter(({ name }) => collection.includes(name));
    const files = Object.fromEntries(items.map(({ name, slug }) => [
      slug + '.svg', strToU8(getIconSvgString(name, globalStyle, size, color,
        isContour ? strokeOverride ?? undefined : undefined)),
    ]));
    const url = URL.createObjectURL(new Blob([Uint8Array.from(zipSync(files))], { type: 'application/zip' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'heyicons-' + globalStyle + '.zip';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    void onCopy('', 'ZIP downloaded');
  };

  const handleBatchDownloadJson = () => {
    const payload = {
      library: 'heyicons',
      style: globalStyle,
      importPath: activeStyleMeta.importPath,
      icons: collection.map((name) => {
        const def = HEYICONS_DATA.find((i) => i.name === name);
        return {
          name,
          slug: def?.slug ?? name.toLowerCase(),
          category: def?.category ?? 'Interface',
        };
      }),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `heyicons-${globalStyle}-collection.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onCopy('', `collection.json downloaded`);
  };

  const stageSurfaceClass =
    canvasMode === 'light'
      ? 'bg-white text-[#141312]'
      : canvasMode === 'dark'
        ? 'bg-[#121110] text-[#F4F2EE]'
        : canvasMode === 'grid'
          ? 'bg-canvas bg-optical-grid text-ink'
          : 'bg-canvas text-ink';

  const tileSurfaceClass =
    canvasMode === 'light'
      ? 'border-[#E5E1DA] bg-white hover:border-[#141312]/35'
      : canvasMode === 'dark'
        ? 'border-[#2B2823] bg-[#191715] hover:border-[#F4F2EE]/35'
        : 'border-line bg-surface hover:border-line-strong';

  const hasActiveFilters =
    query.trim() !== '' ||
    category !== 'All' ||
    size !== 24 ||
    strokeOverride !== null ||
    color !== 'currentColor' ||
    canvasMode !== 'surface';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-canvas pb-28">
      {/* Page Hero Header */}
      <section className="border-b border-line bg-surface/60">
        <div className="ds-shell py-10 lg:py-12">
          <button
            type="button"
            onClick={onBackHome}
            className="ds-button ds-button--quiet ds-button--sm mb-4 -ml-2.5"
          >
            <ArrowLeft size={UI_ICON_SIZE.small} />
            <span>Back to overview</span>
          </button>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="ds-page-title">
                Icon library
                <VectorNode variant="display" />
              </h1>
              <p className="mt-3 max-w-xl text-body leading-relaxed text-muted">
                Search, customize, inspect geometry, and copy React, SVG, PNG,
                or Data URI snippets across all five optical styles.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
              <span className="tabular-nums">
                <strong className="font-semibold text-ink">
                  {HEYICONS_DATA.length}
                </strong>{' '}
                preview glyphs
              </span>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <span>{variantCount} SVG variants</span>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <CopyAction onCopy={onCopy} value="npm install @heyicons/react" label="Install command" variant={globalStyle} iconSize={UI_ICON_SIZE.micro} className="inline-flex items-center gap-2 rounded-control border border-line bg-canvas px-3 py-1.5 font-mono text-meta text-ink transition-colors hover:border-line-strong">npm i @heyicons/react</CopyAction>
            </div>
          </div>
        </div>
      </section>

      {/* Main Browser Workspace */}
      <div className="ds-shell pt-8">
        {/* Top Toolbar: Search + Style Switcher + Density & Sort */}
        <div className="hey-icons-toolbar relative rounded-dialog border border-line bg-surface">
          <CornerMarks />

          {/* Row 1: Search + 5-Style Switcher */}
          <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
            <IconSearch value={query} onChange={setQuery} variant={globalStyle} placeholder="Search by name, keyword, or category..." onOpenPalette={onOpenPalette} className="flex-1 lg:max-w-md" />

            <SlidingTabs<IconStyleId>
              ariaLabel="Icon style"
              items={ICON_STYLES.map((style) => ({
                id: style.id, label: style.name,
                icon: <HeyIcon name="Layers" variant={style.id} size={UI_ICON_SIZE.small} />,
              }))}
              value={globalStyle}
              onChange={(style) => { onStyleChange(style); setStrokeOverride(null); }}
              className="hey-optical-tabs w-full rounded-card border border-line bg-subtle p-1 lg:w-auto"
              buttonClassName="h-8 rounded-control px-3 text-xs"
            />
          </div>

          {/* Row 2: Customization Sliders, Swatches, Canvas, Sort & View Density */}
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {/* Size */}
              <div className="flex items-center gap-2">
                <label htmlFor="page-size-range" className="text-muted">
                  Size
                </label>
                <input
                  id="page-size-range"
                  type="range"
                  min={16}
                  max={48}
                  step={2}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  style={{ "--range-progress": rangeProgress(size, 16, 48) } as React.CSSProperties}
                  className="hey-range hey-range-progress w-20"
                />
                <span className="w-8 font-mono text-ink tabular-nums">
                  {size}px
                </span>
              </div>

              {/* Stroke */}
              <div
                className={`flex items-center gap-2 ${
                  isContour ? '' : 'opacity-45'
                }`}
              >
                <label htmlFor="page-stroke-range" className="text-muted">
                  Stroke
                </label>
                <input
                  id="page-stroke-range"
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.25}
                  disabled={!isContour}
                  value={effectiveStroke}
                  onChange={(e) => setStrokeOverride(Number(e.target.value))}
                  style={{ "--range-progress": rangeProgress(effectiveStroke, 1, 2.5) } as React.CSSProperties}
                  className="hey-range hey-range-progress w-20 disabled:cursor-not-allowed"
                />
                <span className="w-10 font-mono text-ink tabular-nums">
                  {isContour ? `${effectiveStroke}px` : 'solid'}
                </span>
              </div>

              {/* Color */}
              <div className="flex items-center gap-1.5">
                {COLOR_SWATCHES.map((swatch) => {
                  const active = color === swatch.value;
                  return (
                    <button
                      key={swatch.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        heySound.playTick(760);
                        setColor(swatch.value);
                      }}
                      className={`h-5 w-5 rounded-full border transition-colors ${
                        active
                          ? 'border-accent ring-2 ring-accent/30'
                          : 'border-line-strong hover:border-ink'
                      }`}
                      style={{
                        backgroundColor:
                          swatch.value === 'currentColor'
                            ? 'var(--text-ink)'
                            : swatch.value,
                      }}
                      title={`Color: ${swatch.label}`}
                      aria-label={`Set icon color to ${swatch.label}`}
                    />
                  );
                })}
                <label
                  className="relative flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-line-strong text-meta font-medium text-muted hover:border-ink"
                  title="Custom color"
                >
                  +
                  <input
                    type="color"
                    value={color === 'currentColor' ? '#141312' : color}
                    onChange={(e) => setColor(e.target.value)}
                    className="sr-only"
                    aria-label="Pick custom icon color"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Surface switcher */}
              <SlidingTabs<CanvasMode>
                ariaLabel="Canvas"
                items={(['surface', 'light', 'dark', 'grid'] as const).map((mode) => ({ id: mode, label: mode }))}
                value={canvasMode} onChange={(mode) => { heySound.playTick(680); setCanvasMode(mode); }}
                className="rounded-control border border-line bg-subtle p-0.5"
                buttonClassName="h-7 rounded-inner px-2 text-meta capitalize"
              />

              {/* Sort */}
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort icons"
                className="h-8 rounded-control border border-line bg-canvas px-2.5 text-meta font-medium text-ink focus:border-accent focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name">Sort: A–Z</option>
                <option value="category">Sort: Category</option>
              </select>

              {/* Density Toggle */}
              <SlidingTabs<ViewDensity>
                ariaLabel="View density"
                items={[
                  { id: 'grid', label: 'Grid view', iconOnly: true, icon: <LayoutGrid size={UI_ICON_SIZE.small} /> },
                  { id: 'compact', label: 'Compact view', iconOnly: true, icon: <Grid3x3 size={UI_ICON_SIZE.small} /> },
                  { id: 'list', label: 'List view', iconOnly: true, icon: <List size={UI_ICON_SIZE.small} /> },
                ]}
                value={density} onChange={(id) => { heySound.playTick(720); setDensity(id); }}
                className="rounded-control border border-line bg-subtle p-0.5"
                buttonClassName="h-7 w-7 rounded-inner"
              />
            </div>
          </div>
        </div>

        {/* Workspace Split: Category Sidebar + Icon Results */}
        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Sidebar Categories */}
          <aside className="min-w-0 lg:col-span-3">
            <div className="hey-mobile-nav flex gap-1.5 overflow-x-auto p-1 pb-2 lg:sticky lg:top-24 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
              {(['All', 'Saved', ...ICON_CATEGORIES.filter((c) => c !== 'All')] as (IconCategory | 'Saved')[]).map(
                (cat) => {
                  const active = category === cat;
                  const count = categoryCounts[cat] ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        heySound.playTick(700);
                        setCategory(cat);
                      }}
                      className={`flex h-9 shrink-0 items-center justify-between gap-3 rounded-control px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-accent-soft text-accent'
                          : 'text-muted hover:bg-surface hover:text-ink'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {cat === 'Saved' && (
                          <HeyIcon name="Bookmark" variant={globalStyle} size={UI_ICON_SIZE.small} />
                        )}
                        <span>{cat === 'Saved' ? 'Collection' : cat}</span>
                      </span>
                      <span
                        className={`font-mono text-meta tabular-nums ${
                          active ? 'text-accent' : 'text-dim'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                }
              )}

              {/* Desktop Sidebar Utility Options */}
              <div className="mt-4 hidden border-t border-line pt-4 lg:block">
                <label className="flex cursor-pointer items-center justify-between rounded-control px-3 py-2 text-xs text-muted hover:bg-surface hover:text-ink">
                  <span>Show labels</span>
                  <input
                    type="checkbox"
                    checked={showLabels}
                    onChange={(e) => setShowLabels(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent)]"
                  />
                </label>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="ds-button ds-button--secondary ds-button--md mt-2 flex w-full items-center justify-center"
                  >
                    Reset filters
                  </button>
                )}

                <div className="mt-5 rounded-card border border-line bg-surface p-3.5">
                  <p className="text-meta font-medium text-ink">
                    Active import path
                  </p>
                  <CopyAction onCopy={onCopy} value={activeStyleMeta.importPath} label={`${activeStyleMeta.name} path`} variant={globalStyle} iconSize={UI_ICON_SIZE.micro} className="mt-1.5 flex w-full items-center justify-between rounded-inner border border-line bg-canvas px-2.5 py-2 font-mono text-meta text-muted transition-colors hover:border-accent hover:text-accent"><span className="truncate">{activeStyleMeta.importPath}</span></CopyAction>
                  <p className="mt-2.5 text-meta leading-relaxed text-dim">
                    Click any icon to open its inspector modal with SVG, PNG,
                    React, Vue, and Data URI copy tools.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Results Area */}
          <div className="min-w-0 lg:col-span-9">
            {/* Result Status Header */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <div className="flex items-center gap-2">
                <VectorNode variant="mark" />
                <span className="tabular-nums">
                  {filteredIcons.length}{' '}
                  {filteredIcons.length === 1 ? 'icon' : 'icons'}
                  {category !== 'All' && (
                    <>
                      {' '}
                      in <strong className="font-medium text-ink">{category === 'Saved' ? 'Collection' : category}</strong>
                    </>
                  )}
                  {query.trim() && (
                    <>
                      {' '}
                      matching <strong className="font-medium text-ink">“{query.trim()}”</strong>
                    </>
                  )}
                </span>
              </div>

              <span className="font-mono text-meta text-dim">
                Click to inspect · Hover for quick copy
              </span>
            </div>

            {/* Canvas Container */}
            <div
              className={`rounded-dialog border border-line p-4 transition-colors duration-[var(--duration-quick)] sm:p-5 ${stageSurfaceClass}`}
            >
              {filteredIcons.length === 0 ? (
                <div className="flex min-h-[320px] flex-col items-center justify-center rounded-panel border border-dashed border-line-strong px-6 py-14 text-center">
                  <HeyIcon
                    name={category === 'Saved' ? 'Bookmark' : 'Search'}
                    variant={globalStyle}
                    size={30}
                    className="text-dim"
                  />
                  <h2 className="mt-4 text-sm font-semibold text-ink">
                    {category === 'Saved'
                      ? 'Your collection is empty'
                      : `No icons matched “${query}”`}
                  </h2>
                  <p className="mt-1 max-w-xs text-xs text-muted">
                    {category === 'Saved'
                      ? 'Click the bookmark icon on any tile or inside the inspector modal to save icons for batch export.'
                      : 'Try another keyword like arrow, chart, lock, or reset your active filters.'}
                  </p>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="mt-5 rounded-control border border-line bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-line-strong"
                  >
                    Browse all icons
                  </button>
                </div>
              ) : density === 'list' ? (
                <div className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
                  {filteredIcons.map((icon) => {
                    const collected = collection.includes(icon.name);
                    return (
                      <div
                        key={icon.id}
                        className="group flex flex-wrap items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-canvas/70"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            heySound.playTick(680);
                            setModalIcon(icon);
                          }}
                          className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line bg-canvas text-ink">
                            <HeyIcon animateStyle name={icon.name} variant={globalStyle} size={Math.min(28, size)}
                              strokeWidth={
                                isContour && strokeOverride !== null
                                  ? strokeOverride
                                  : undefined
                              }
                              color={color}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink group-hover:text-accent">
                              {icon.name}
                            </p>
                            <p className="truncate font-mono text-meta text-dim">
                              {icon.slug} · {icon.category}
                            </p>
                          </div>
                        </button>

                        {/* 5-style mini comparison */}
                        <div className="hidden items-center gap-2 sm:flex">
                          {ICON_STYLES.map((st) => (
                            <span
                              key={st.id}
                              title={st.name}
                              className={`flex h-7 w-7 items-center justify-center rounded-inner border ${
                                st.id === globalStyle
                                  ? 'border-accent/40 bg-accent-soft text-accent'
                                  : 'border-line bg-canvas text-muted'
                              }`}
                            >
                              <HeyIcon name={icon.name} variant={st.id} size={UI_ICON_SIZE.small} />
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <CopyAction compact onCopy={onCopy} contextKey={`${size}:${color}:${strokeOverride}`} value={() => getIconSvgString(
                                  icon.name,
                                  globalStyle,
                                  size,
                                  color,
                                  isContour && strokeOverride !== null
                                    ? strokeOverride
                                    : undefined
                                )} label={`${icon.name} SVG`} variant={globalStyle} className="ds-button ds-button--secondary ds-button--sm">SVG</CopyAction>
                          <CopyAction compact onCopy={onCopy} value={`import { ${icon.name} } from "${activeStyleMeta.importPath}";`} label={`${icon.name} import`} variant={globalStyle} className="ds-button ds-button--secondary ds-button--sm">Import</CopyAction>
                          <button
                            type="button"
                            onClick={() => toggleCollection(icon.name)}
                            aria-pressed={collected}
                            aria-label={
                              collected
                                ? `Remove ${icon.name} from collection`
                                : `Add ${icon.name} to collection`
                            }
                            className={`flex h-8 w-8 items-center justify-center rounded-inner border transition-colors ${
                              collected
                                ? 'border-accent/40 bg-accent-soft text-accent'
                                : 'border-line bg-canvas text-dim hover:text-ink'
                            }`}
                          >
                            <StateIcon active={collected} idleName="Bookmark" activeName="Bookmark" variant={globalStyle === "solid" ? "line" : globalStyle} activeVariant="solid" size={UI_ICON_SIZE.small} className="hey-bookmark-icon" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  className={
                    density === 'compact'
                      ? 'grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8'
                      : 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
                  }
                >
                  {filteredIcons.map((icon) => {
                    const collected = collection.includes(icon.name);
                    if (density === 'compact') {
                      return (
                        <button
                          key={icon.id}
                          type="button"
                          onClick={() => {
                            heySound.playTick(650 + (icon.name.length % 5) * 35);
                            setModalIcon(icon);
                          }}
                          title={`${icon.name} (${icon.category}) — click to inspect`}
                          aria-label={`Inspect ${icon.name}`}
                          className={`hey-compact-icon group relative flex aspect-square items-center justify-center rounded-card border pressable transition-[background-color,border-color,transform] duration-[var(--duration-quick)] ${tileSurfaceClass} ${
                            collected ? 'border-accent/60 ring-1 ring-accent/30' : ''
                          }`}
                        >
                          <HeyIcon animateStyle name={icon.name} variant={globalStyle} size={Math.min(28, size)}
                            strokeWidth={
                              isContour && strokeOverride !== null
                                ? strokeOverride
                                : undefined
                            }
                            color={color}
                            className="transition-colors duration-[var(--duration-quick)]"
                          />
                        </button>
                      );
                    }

                    return (
                      <div
                        key={icon.id}
                        className={`icon-card group relative flex h-32 flex-col items-center justify-center rounded-card border ${tileSurfaceClass} ${
                          collected ? 'border-accent/60 ring-1 ring-accent/30' : ''
                        }`}
                      >
                        {/* Quick bookmark button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCollection(icon.name);
                          }}
                          aria-label={
                            collected
                              ? `Remove ${icon.name} from collection`
                              : `Save ${icon.name} to collection`
                          }
                          title={collected ? 'Remove from collection' : 'Add to collection'}
                          aria-pressed={collected}
                          className={`icon-card-bookmark absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-inner ${
                            collected
                              ? 'bg-accent-soft text-accent'
                              : 'bg-canvas/90 text-muted hover:text-ink'
                          }`}
                        >
                          <StateIcon active={collected} idleName="Bookmark" activeName="Bookmark" variant={globalStyle === "solid" ? "line" : globalStyle} activeVariant="solid" size={UI_ICON_SIZE.micro} className="hey-bookmark-icon" />
                        </button>

                        {/* Main click opens Detail Modal */}
                        <button
                          type="button"
                          onClick={() => {
                            heySound.playTick(640 + (icon.name.length % 5) * 40);
                            setModalIcon(icon);
                          }}
                          className="icon-card-main flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-card px-3 pb-9 pt-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                          aria-label={`Inspect ${icon.name} icon`}
                        >
                          <span className="flex h-12 items-center justify-center">
                            <HeyIcon animateStyle name={icon.name} variant={globalStyle} size={size}
                              strokeWidth={
                                isContour && strokeOverride !== null
                                  ? strokeOverride
                                  : undefined
                              }
                              color={color}
                            />
                          </span>
                          {showLabels && (
                            <span
                              className={`max-w-full truncate font-mono text-meta ${
                                canvasMode === 'dark'
                                  ? 'text-[#A6A096]'
                                  : canvasMode === 'light'
                                    ? 'text-[#56524C]'
                                    : 'text-dim'
                              }`}
                            >
                              {icon.name}
                            </span>
                          )}
                        </button>

                        {/* Hover Quick Copy Strip */}
                        <div className="icon-card-actions absolute inset-x-2 bottom-2 flex items-center gap-1">
                          <CopyAction compact onCopy={onCopy} contextKey={`${size}:${color}:${strokeOverride}`} value={() => getIconSvgString(
                                  icon.name,
                                  globalStyle,
                                  size,
                                  color,
                                  isContour && strokeOverride !== null
                                    ? strokeOverride
                                    : undefined
                                )} label={`${icon.name} SVG`} variant={globalStyle} className="ds-button ds-button--secondary ds-button--xs flex flex-1 items-center justify-center">SVG</CopyAction>
                          <CopyAction compact onCopy={onCopy} value={`import { ${icon.name} } from "${activeStyleMeta.importPath}";`} label={`${icon.name} import`} variant={globalStyle} className="ds-button ds-button--secondary ds-button--xs flex flex-1 items-center justify-center">Import</CopyAction>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Floating Batch Collection Tray */}
      {collection.length > 0 && (
        <div className="hey-collection-tray fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2">
          <div className="flex flex-col gap-3 rounded-panel border border-line-strong bg-surface/95 p-3 shadow-overlay backdrop-blur-md sm:flex-row sm:items-center sm:justify-between ">
            <div className="flex min-w-0 items-center gap-2.5 overflow-x-auto">
              <span className="flex shrink-0 items-center gap-1.5 pl-1 text-xs font-semibold text-ink whitespace-nowrap">
                <VectorNode variant="mark" />
                <span className="tabular-nums">{collection.length} selected</span>
              </span>
              <div className="flex items-center gap-1">
                {collection.slice(0, 7).map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleCollection(name)}
                    title={`Remove ${name}`}
                    aria-label={`Remove ${name} from collection`}
                    className="ds-button ds-button--secondary ds-button--sm ds-button--icon flex w-8 shrink-0 items-center justify-center"
                  >
                    <HeyIcon name={name} variant={globalStyle} size={UI_ICON_SIZE.control} />
                  </button>
                ))}
                {collection.length > 7 && (
                  <span className="pl-1 font-mono text-meta text-dim tabular-nums">
                    +{collection.length - 7}
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  heySound.playTick(580);
                  setCollection([]);
                }}
                className="h-8 px-2 text-xs text-dim transition-colors hover:text-ink"
              >
                Clear
              </button>
              <button type="button" onClick={handleBatchDownloadZip} className="ds-button ds-button--secondary ds-button--sm">Download ZIP</button>
              <button
                type="button"
                onClick={handleBatchDownloadJson}
                className="ds-button ds-button--secondary ds-button--sm"
              >
                JSON
              </button>
              <CopyAction compact onCopy={onCopy} value={getBatchSprite} contextKey={collection.join(",")} label={`SVG sprite (${collection.length} icons)`} variant={globalStyle} className="ds-button ds-button--secondary ds-button--sm">Copy sprite</CopyAction>
              <CopyAction onCopy={onCopy} value={batchImport} label={`${collection.length} icon imports`} variant={globalStyle} iconSize={UI_ICON_SIZE.micro} className="ds-button ds-button--primary ds-button--sm flex items-center">Copy imports</CopyAction>
            </div>
          </div>
        </div>
      )}

      {/* Icon Inspector Modal */}
      <IconDetailModal
        icon={modalIcon}
        allIcons={filteredIcons.length > 0 ? filteredIcons : HEYICONS_DATA}
        globalStyle={globalStyle}
        size={size}
        strokeWidth={strokeOverride}
        color={color}
        isCollected={modalIcon ? collection.includes(modalIcon.name) : false}
        onClose={() => setModalIcon(null)}
        onSelectIcon={(next) => setModalIcon(next)}
        onStyleChange={onStyleChange}
        onSizeChange={setSize}
        onStrokeChange={setStrokeOverride}
        onColorChange={setColor}
        onToggleCollect={toggleCollection}
        onSelectKeyword={(kw) => {
          setQuery(kw);
          setCategory('All');
        }}
        onCopy={onCopy}
      />
    </div>
  );
}
