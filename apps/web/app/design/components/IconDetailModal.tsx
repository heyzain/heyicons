import { rangeProgress, UI_ICON_SIZE, UI_MOTION } from '../utils/designSystem';
import { SlidingTabs } from './SlidingTabs';
import { useCopyFeedback } from './ui/CopyAction';
import { StateIcon } from './ui/StateIcon';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { DialogFrame } from './DialogFrame';
import { ChevronLeftIcon as ChevronLeft, ChevronRightIcon as ChevronRight, CloseIcon as X } from '@heyicons/react';
import {
  HEYICONS_DATA,
  ICON_STYLES,
  type HeyIconDefinition,
  type IconStyleId,
} from '../data/heyicons';
import { heySound } from '../utils/sound';
import { getIconSvgString, HeyIcon } from './HeyIcon';
import { CornerMarks, VectorNode } from './VectorNode';

type SnippetTab = 'react' | 'svg' | 'datauri' | 'vue' | 'agent';
type StageSurface = 'surface' | 'light' | 'dark';

interface IconDetailModalProps {
  icon: HeyIconDefinition | null;
  allIcons: HeyIconDefinition[];
  globalStyle: IconStyleId;
  size: number;
  strokeWidth: number | null;
  color: string;
  isCollected: boolean;
  onClose: () => void;
  onSelectIcon: (icon: HeyIconDefinition) => void;
  onStyleChange: (style: IconStyleId) => void;
  onSizeChange: (size: number) => void;
  onStrokeChange: (stroke: number | null) => void;
  onColorChange: (color: string) => void;
  onToggleCollect: (name: string) => void;
  onSelectKeyword: (keyword: string) => void;
  onCopy: (text: string, label: string) => Promise<boolean>;
}

const COLOR_SWATCHES = [
  { label: 'Default', value: 'currentColor' },
  { label: 'Vermilion', value: '#C93E1E' },
  { label: 'Charcoal', value: '#141312' },
  { label: 'Stone', value: '#56524C' },
  { label: 'Forest', value: '#2F6F4E' },
  { label: 'Ochre', value: '#B45D09' },
];

const SIZE_PRESETS = [16, 20, 24, 32, 48, 64];

export function IconDetailModal({
  icon: requestedIcon,
  allIcons,
  globalStyle,
  size,
  strokeWidth,
  color,
  isCollected,
  onClose,
  onSelectIcon,
  onStyleChange,
  onSizeChange,
  onStrokeChange,
  onColorChange,
  onToggleCollect,
  onSelectKeyword,
  onCopy,
}: IconDetailModalProps) {
  const [lastIcon, setLastIcon] = useState<HeyIconDefinition | null>(requestedIcon);
  useEffect(() => {
    if (requestedIcon) { setLastIcon(requestedIcon); return; }
    if (!lastIcon) return;
    // Keep the actual content for the 150ms closing transition, then release
    // the expensive preview tree rather than rendering it offscreen forever.
    const timer = window.setTimeout(() => setLastIcon(null),
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : UI_MOTION.interaction + UI_MOTION.exitBuffer);
    return () => window.clearTimeout(timer);
  }, [requestedIcon, lastIcon]);
  const icon = requestedIcon ?? lastIcon;
  const [snippetTab, setSnippetTab] = useState<SnippetTab>('react');
  const [stageSurface, setStageSurface] = useState<StageSurface>('surface');
  const [showGrid, setShowGrid] = useState(true);
  const [showKeylines, setShowKeylines] = useState(true);
  const [pngScale, setPngScale] = useState<2 | 4 | 8>(4);
  const { copiedKey, copy } = useCopyFeedback<string>(onCopy);
  const copyContext = JSON.stringify([icon?.name, globalStyle, size, strokeWidth, color]);
  const recentCopyKey = copiedKey?.startsWith(copyContext + ":") ? copiedKey.slice(copyContext.length + 1) : null;

  const currentIndex = useMemo(() => {
    if (!icon) return -1;
    return allIcons.findIndex((item) => item.id === icon.id);
  }, [icon, allIcons]);

  const prevIcon =
    currentIndex > 0
      ? allIcons[currentIndex - 1]
      : allIcons[allIcons.length - 1];
  const nextIcon =
    currentIndex >= 0 && currentIndex < allIcons.length - 1
      ? allIcons[currentIndex + 1]
      : allIcons[0];

  const relatedIcons = useMemo(() => {
    if (!icon) return [];
    return HEYICONS_DATA.filter(
      (item) => item.category === icon.category && item.id !== icon.id
    ).slice(0, 6);
  }, [icon]);

  const handleInspectorKeys = (event: KeyboardEvent<HTMLDialogElement>) => {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || target.closest('input, select, textarea, [contenteditable], [role="tablist"], [role="radiogroup"]')) return;
    if (event.key === 'ArrowLeft' && prevIcon) {
      event.preventDefault();
      heySound.playTick(620);
      onSelectIcon(prevIcon);
    } else if (event.key === 'ArrowRight' && nextIcon) {
      event.preventDefault();
      heySound.playTick(700);
      onSelectIcon(nextIcon);
    }
  };

  if (!icon) return null;

  const activeStyleMeta =
    ICON_STYLES.find((s) => s.id === globalStyle) ?? ICON_STYLES[0];
  const isContour = globalStyle !== 'solid';
  const effectiveStroke = strokeWidth ?? activeStyleMeta.defaultStrokeWidth;
  const resolvedColor = color === 'currentColor' ? (stageSurface === 'dark' ? '#F4F2EE' : '#141312') : color;

  const svgMarkup = getIconSvgString(
    icon.name,
    globalStyle,
    size,
    color,
    isContour && strokeWidth !== null ? strokeWidth : undefined
  );

  const exportSvgMarkup = getIconSvgString(
    icon.name,
    globalStyle,
    size,
    color === 'currentColor' ? '#141312' : color,
    isContour && strokeWidth !== null ? strokeWidth : undefined
  );

  const reactProps: string[] = [];
  if (size !== 24) reactProps.push(`size={${size}}`);
  if (isContour && strokeWidth !== null) {
    reactProps.push(`strokeWidth={${strokeWidth}}`);
  }
  if (color !== 'currentColor') reactProps.push(`color="${color}"`);
  const reactSnippet = `import { ${icon.name} } from "${activeStyleMeta.importPath}";\n\nexport function Example() {\n  return <${icon.name}${reactProps.length ? ` ${reactProps.join(' ')}` : ''} />;\n}`;

  const dataUriSnippet = `data:image/svg+xml;utf8,${encodeURIComponent(exportSvgMarkup)}`;

  const vueSnippet = `<script setup lang="ts">\nimport { ${icon.name} } from "heyicons/vue/${globalStyle}";\n</script>\n\n<template>\n  <${icon.name} :size="${size}"${isContour && strokeWidth !== null ? ` :stroke-width="${strokeWidth}"` : ''}${color !== 'currentColor' ? ` color="${color}"` : ''} />\n</template>`;

  const agentSnippet = `Use the "${icon.name}" icon from "${activeStyleMeta.importPath}" at ${size}px${color !== 'currentColor' ? ` in ${color}` : ''}. Keep stroke caps round and pair with the ${globalStyle} Heyicons style across adjacent controls.`;

  const snippetMap: Record<SnippetTab, { label: string; code: string; copyLabel: string }> = {
    react: { label: 'React', code: reactSnippet, copyLabel: `${icon.name} React snippet` },
    svg: { label: 'SVG', code: svgMarkup, copyLabel: `${icon.name} SVG markup` },
    datauri: { label: 'Data URI', code: dataUriSnippet, copyLabel: `${icon.name} Data URI` },
    vue: { label: 'Vue', code: vueSnippet, copyLabel: `${icon.name} Vue snippet` },
    agent: { label: 'AI Prompt', code: agentSnippet, copyLabel: `${icon.name} agent prompt` },
  };

  const activeSnippet = snippetMap[snippetTab];

  const triggerCopy = (text: string, label: string, key: string) => { void copy(copyContext + ":" + key, text, label); };

  const handleDownloadSvg = () => {
    const blob = new Blob([exportSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${icon.slug}-${globalStyle}-${size}px.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerCopy(exportSvgMarkup, `${icon.slug}-${globalStyle}.svg downloaded`, 'dl-svg');
  };

  const renderPngBlob = (callback: (blob: Blob | null, pxSize: number) => void) => {
    const pxSize = Math.max(64, size * pngScale);
    const pngSvg = getIconSvgString(
      icon.name,
      globalStyle,
      pxSize,
      resolvedColor,
      isContour && strokeWidth !== null ? strokeWidth : undefined
    );
    const svgBlob = new Blob([pngSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = pxSize;
      canvas.height = pxSize;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, pxSize, pxSize);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          callback(blob, pxSize);
        }, 'image/png');
      } else {
        URL.revokeObjectURL(url);
        callback(null, pxSize);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      callback(null, pxSize);
    };
    img.src = url;
  };

  const handleDownloadPng = () => {
    renderPngBlob((blob, pxSize) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${icon.slug}-${globalStyle}-${pxSize}px.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      triggerCopy('', `${icon.slug}-${pxSize}px.png downloaded`, 'dl-png');
    });
  };

  const handleCopyPng = () => {
    renderPngBlob((blob, pxSize) => {
      if (!blob) return;
      if (
        typeof ClipboardItem !== 'undefined' &&
        navigator.clipboard &&
        navigator.clipboard.write
      ) {
        navigator.clipboard
          .write([new ClipboardItem({ 'image/png': blob })])
          .then(() => {
            triggerCopy('', `PNG (${pxSize}px) copied`, 'cp-png');
          })
          .catch(() => {
            handleDownloadPng();
          });
      } else {
        handleDownloadPng();
      }
    });
  };

  const stageBgClass =
    stageSurface === 'dark'
      ? 'bg-[#121110] text-[#F4F2EE] border-[#2B2823]'
      : stageSurface === 'light'
        ? 'bg-white text-[#141312] border-[#E5E1DA]'
        : 'bg-canvas text-ink border-line';

  const exportPx = Math.max(64, size * pngScale);

  return (
    <DialogFrame open={!!requestedIcon} onClose={onClose} labelledBy="icon-modal-title"
      onKeyDown={handleInspectorKeys} className="items-center justify-center p-3 sm:p-6">
      <div className="hey-dialog-panel relative z-10 flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-dialog border border-line-strong bg-surface shadow-dialog ">
        <CornerMarks />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line bg-canvas text-ink">
              <HeyIcon
                name={icon.name}
                variant={globalStyle}
                size={UI_ICON_SIZE.feature}
                strokeWidth={isContour && strokeWidth !== null ? strokeWidth : undefined}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="icon-modal-title"
                  className="truncate text-lg font-semibold tracking-tight text-ink"
                >
                  {icon.name}
                </h2>
                <VectorNode variant="mark" />
                <button
                  type="button"
                  onClick={() => triggerCopy(icon.slug, 'Icon slug', 'slug')}
                  className="truncate font-mono text-xs text-dim transition-colors hover:text-accent"
                  title="Copy kebab-case slug"
                >
                  {recentCopyKey === 'slug' ? 'copied!' : icon.slug}
                </button>
              </div>
              <p className="text-xs text-muted">
                {icon.category} · {activeStyleMeta.name} style · 24×24 optical grid
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Step prev/next */}
            <div className="hidden items-center rounded-control border border-line bg-canvas p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => {
                  heySound.playTick(620);
                  onSelectIcon(prevIcon);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-inner text-muted transition-colors hover:bg-surface hover:text-ink"
                aria-label={`Previous icon (${prevIcon.name})`}
                title={`Previous: ${prevIcon.name} (←)`}
              >
                <ChevronLeft size={UI_ICON_SIZE.control} />
              </button>
              <span className="px-1.5 font-mono text-meta text-dim tabular-nums">
                {currentIndex + 1}/{allIcons.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  heySound.playTick(700);
                  onSelectIcon(nextIcon);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-inner text-muted transition-colors hover:bg-surface hover:text-ink"
                aria-label={`Next icon (${nextIcon.name})`}
                title={`Next: ${nextIcon.name} (→)`}
              >
                <ChevronRight size={UI_ICON_SIZE.control} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleCollect(icon.name)}
              aria-pressed={isCollected}
              className={`flex h-9 items-center gap-1.5 rounded-control border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                isCollected
                  ? 'border-accent/40 bg-accent-soft text-accent'
                  : 'border-line bg-canvas text-ink hover:border-line-strong'
              }`}
            >
              <StateIcon active={isCollected} idleName="Bookmark" activeName="Bookmark" variant={globalStyle === 'solid' ? 'line' : globalStyle} activeVariant="solid" size={UI_ICON_SIZE.small} className="hey-bookmark-icon" />
              <span className="min-w-[8ch] text-left">{isCollected ? 'Collected' : 'Collect'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              data-dialog-initial-focus
              className="ds-button ds-button--secondary ds-button--md ds-button--icon flex w-9 items-center justify-center"
              aria-label="Close modal"
            >
              <X size={UI_ICON_SIZE.control} />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 overflow-y-auto overscroll-contain lg:grid-cols-12">
          {/* Left Column: Optical Drafting Stage & Controls */}
          <div className="border-b border-line p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
            {/* Stage Overlay Controls */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <SlidingTabs<StageSurface>
                ariaLabel="Preview surface"
                items={(['surface', 'light', 'dark'] as const).map((mode) => ({ id: mode, label: mode }))}
                value={stageSurface} onChange={(mode) => { heySound.playTick(680); setStageSurface(mode); }}
                className="rounded-control border border-line bg-subtle p-0.5"
                buttonClassName="h-7 rounded-inner px-2.5 text-meta capitalize"
              />

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowGrid((v) => {
                      heySound.playToggle(!v);
                      return !v;
                    });
                  }}
                  aria-pressed={showGrid}
                  className={`h-7 rounded-inner border px-2.5 text-meta font-medium transition-colors ${
                    showGrid
                      ? 'border-accent/40 bg-accent-soft text-accent'
                      : 'border-line bg-canvas text-dim hover:text-ink'
                  }`}
                >
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowKeylines((v) => {
                      heySound.playToggle(!v);
                      return !v;
                    });
                  }}
                  aria-pressed={showKeylines}
                  className={`h-7 rounded-inner border px-2.5 text-meta font-medium transition-colors ${
                    showKeylines
                      ? 'border-accent/40 bg-accent-soft text-accent'
                      : 'border-line bg-canvas text-dim hover:text-ink'
                  }`}
                >
                  Keylines
                </button>
              </div>
            </div>

            {/* Interactive 24x24 Optical Stage */}
            <div
              className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-panel border transition-colors duration-[var(--duration-quick)] ${stageBgClass}`}
            >
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none h-full w-full select-none"
                aria-hidden="true"
              >
                {showGrid && (
                  <g stroke="currentColor" opacity="0.08">
                    {Array.from({ length: 23 }).map((_, idx) => {
                      const pos = idx + 1;
                      const major = pos % 4 === 0;
                      return (
                        <g key={pos} strokeWidth={major ? 0.08 : 0.04}>
                          <line x1={pos} y1="0" x2={pos} y2="24" />
                          <line x1="0" y1={pos} x2="24" y2={pos} />
                        </g>
                      );
                    })}
                  </g>
                )}
                {showKeylines && (
                  <g
                    fill="none"
                    className="text-accent"
                    stroke="currentColor"
                    strokeWidth="0.08"
                    opacity="0.34"
                  >
                    <line x1="12" y1="0" x2="12" y2="24" strokeDasharray="0.4 0.35" />
                    <line x1="0" y1="12" x2="24" y2="12" strokeDasharray="0.4 0.35" />
                    <rect x="3" y="3" width="18" height="18" rx="1.5" />
                    <circle cx="12" cy="12" r="9.5" />
                  </g>
                )}
              </svg>

              <div
                key={`${icon.id}-${globalStyle}`}
                className="animate-glyph-enter pointer-events-none absolute inset-0 flex items-center justify-center p-10"
              >
                <HeyIcon
                  animateStyle
                  name={icon.name}
                  variant={globalStyle}
                  size={200}
                  strokeWidth={isContour && strokeWidth !== null ? strokeWidth : undefined}
                  color={color}
                  className="h-full w-full max-h-[220px] max-w-[220px]"
                />
              </div>

              {/* Actual pixel preview badge */}
              <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-control bg-surface/90 px-2.5 py-1.5 backdrop-blur-xs">
                <HeyIcon
                  name={icon.name}
                  variant={globalStyle}
                  size={UI_ICON_SIZE.control}
                  strokeWidth={isContour && strokeWidth !== null ? strokeWidth : undefined}
                  color={color}
                  className="text-ink"
                />
                <span className="font-mono text-meta text-dim tabular-nums">
                  16px · export {size}px
                </span>
              </div>
            </div>

            {/* Compare all 5 styles */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-meta font-medium text-dim">
                <span>Five styles</span>
                <span className="font-mono">{activeStyleMeta.importPath}</span>
              </div>
              <SlidingTabs<IconStyleId>
                ariaLabel="Compare icon styles"
                items={ICON_STYLES.map((style) => ({
                  id: style.id, label: style.name,
                  icon: <HeyIcon name={icon.name} variant={style.id} size={UI_ICON_SIZE.action} />,
                }))}
                value={globalStyle}
                onChange={(style) => { onStyleChange(style); onStrokeChange(null); }}
                className="w-full rounded-control border border-line bg-subtle p-1"
                buttonClassName="h-[52px] flex-col rounded-inner px-1 text-meta"
              />
            </div>

            {/* Size / Stroke / Color controls */}
            <div className="mt-5 space-y-4 rounded-panel border border-line bg-canvas p-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted">Size</span>
                  <span className="font-mono text-ink tabular-nums">{size}px</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={96}
                  step={2}
                  value={size}
                  onChange={(e) => onSizeChange(Number(e.target.value))}
                  aria-label="Icon export size"
                  style={{ "--range-progress": rangeProgress(size, 16, 96) } as React.CSSProperties}
                  className="hey-range hey-range-progress w-full"
                />
                <div className="mt-2 flex flex-wrap gap-1">
                  {SIZE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      aria-pressed={size === preset}
                      onClick={() => {
                        heySound.playTick(680);
                        onSizeChange(preset);
                      }}
                      className={`rounded-inner border px-2 py-0.5 font-mono text-meta tabular-nums transition-colors ${
                        size === preset
                          ? 'border-accent bg-accent-soft text-accent'
                          : 'border-line bg-surface text-muted hover:text-ink'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className={isContour ? '' : 'opacity-45'}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted">Stroke weight</span>
                  <span className="font-mono text-ink tabular-nums">
                    {isContour ? `${effectiveStroke}px` : 'solid fill'}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.25}
                  disabled={!isContour}
                  value={effectiveStroke}
                  onChange={(e) => onStrokeChange(Number(e.target.value))}
                  aria-label="Icon stroke weight"
                  style={{ "--range-progress": rangeProgress(effectiveStroke, 1, 2.5) } as React.CSSProperties}
                  className="hey-range hey-range-progress w-full disabled:cursor-not-allowed"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs text-muted">Color</span>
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
                          onColorChange(swatch.value);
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
                        title={swatch.label}
                        aria-label={`Set color to ${swatch.label}`}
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
                      onChange={(e) => onColorChange(e.target.value)}
                      className="sr-only"
                      aria-label="Pick custom icon color"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Copy Snippets, Export Actions, Keywords & Related */}
          <div className="flex flex-col justify-between gap-6 p-5 sm:p-6 lg:col-span-7">
            <div className="space-y-6">
              {/* Quick 1-click Copy Row */}
              <div>
                <p className="mb-2.5 text-xs font-medium text-muted">Quick copy</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    {
                      key: 'q-name',
                      label: 'Name',
                      sub: icon.name,
                      value: icon.name,
                      toast: 'Icon name',
                    },
                    {
                      key: 'q-import',
                      label: 'Import',
                      sub: `/${globalStyle}`,
                      value: `import { ${icon.name} } from "${activeStyleMeta.importPath}";`,
                      toast: 'React import',
                    },
                    {
                      key: 'q-jsx',
                      label: 'JSX',
                      sub: `<${icon.name} />`,
                      value: `<${icon.name}${reactProps.length ? ` ${reactProps.join(' ')}` : ''} />`,
                      toast: 'JSX snippet',
                    },
                    {
                      key: 'q-svg',
                      label: 'SVG',
                      sub: 'markup',
                      value: svgMarkup,
                      toast: 'SVG markup',
                    },
                  ].map((item) => {
                    const copied = recentCopyKey === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => triggerCopy(item.value, item.toast, item.key)}
                        className={`flex flex-col items-start rounded-control border px-3 py-2.5 text-left transition-colors ${
                          copied
                            ? 'border-accent bg-accent-soft text-accent'
                            : 'border-line bg-canvas text-ink hover:border-line-strong'
                        }`}
                      >
                        <span className="flex w-full items-center justify-between text-xs font-medium">
                          <span>{copied ? 'Copied' : item.label}</span>
                          <StateIcon active={copied} idleName="Copy" activeName="Check" variant={globalStyle} activeVariant="two-tone" size={UI_ICON_SIZE.micro} className={copied ? 'text-accent' : 'text-dim'} />
                        </span>
                        <span className="mt-0.5 max-w-full truncate font-mono text-meta text-dim">
                          {item.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tabbed Code Snippet */}
              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <SlidingTabs<SnippetTab>
                    ariaLabel="Code format"
                    items={(Object.keys(snippetMap) as SnippetTab[]).map((tab) => ({ id: tab, label: snippetMap[tab].label }))}
                    value={snippetTab} onChange={(tab) => { heySound.playTick(700); setSnippetTab(tab); }}
                    className="rounded-control border border-line bg-subtle p-0.5"
                    buttonClassName="h-7 rounded-inner px-2.5 text-meta"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      triggerCopy(
                        activeSnippet.code,
                        activeSnippet.copyLabel,
                        `code-${snippetTab}`
                      )
                    }
                    className="ds-button ds-button--secondary ds-button--sm inline-flex items-center"
                  >
                    <StateIcon active={recentCopyKey === `code-${snippetTab}`} idleName="Copy" activeName="Check" variant={globalStyle} activeVariant="two-tone" size={UI_ICON_SIZE.micro} />
                    <span>
                      Copy code
                    </span>
                  </button>
                </div>

                <pre className="max-h-48 overflow-auto rounded-panel border border-[#2B2823] bg-[#131210] p-4 font-mono text-xs leading-relaxed text-[#EAE6DE]">
                  <code>{activeSnippet.code}</code>
                </pre>
              </div>

              {/* Export Assets (SVG + Real PNG Rasterizer) */}
              <div className="rounded-panel border border-line bg-canvas p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-ink">Export vector or raster</span>
                  <SlidingTabs<2 | 4 | 8>
                    ariaLabel="PNG export scale"
                    items={([2, 4, 8] as const).map((scale) => ({ id: scale, label: scale + 'x' }))}
                    value={pngScale} onChange={(scale) => { heySound.playTick(740); setPngScale(scale); }}
                    className="rounded-inner border border-line bg-subtle p-0.5"
                    buttonClassName="h-6 rounded-md px-2 font-mono text-meta"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="ds-button ds-button--primary ds-button--lg flex items-center justify-center"
                  >
                    <HeyIcon name="Download" variant={globalStyle} size={UI_ICON_SIZE.small} color="currentColor" />
                    <span>Download SVG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="ds-button ds-button--secondary ds-button--lg flex items-center justify-center"
                  >
                    <HeyIcon name="Image" variant={globalStyle} size={UI_ICON_SIZE.small} />
                    <span className="tabular-nums">PNG ({exportPx}px)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPng}
                    className="ds-button ds-button--secondary ds-button--lg flex items-center justify-center"
                  >
                    <StateIcon active={recentCopyKey === "cp-png"} idleName="Copy" activeName="Check" variant={globalStyle} activeVariant="two-tone" size={UI_ICON_SIZE.small} />
                    <span>Copy PNG</span>
                  </button>
                </div>
              </div>

              {/* Keywords / Search tags */}
              <div>
                <p className="mb-2 text-xs font-medium text-muted">Keywords</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {icon.keywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => {
                        onSelectKeyword(kw);
                        onClose();
                      }}
                      className="rounded-inner border border-line bg-canvas px-2.5 py-1 font-mono text-meta text-muted transition-colors hover:border-accent/50 hover:text-accent"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>

              {/* Related Icons */}
              {relatedIcons.length > 0 && (
                <div>
                  <p className="mb-2.5 text-xs font-medium text-muted">
                    More in {icon.category}
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {relatedIcons.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => {
                          heySound.playTick(680);
                          onSelectIcon(rel);
                        }}
                        className="flex flex-col items-center justify-center gap-1.5 rounded-control border border-line bg-canvas px-2 py-3 text-ink transition-colors hover:border-accent hover:bg-surface"
                        title={`Inspect ${rel.name}`}
                      >
                        <HeyIcon name={rel.name} variant={globalStyle} size={UI_ICON_SIZE.action} />
                        <span className="max-w-full truncate font-mono text-meta text-dim">
                          {rel.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer hint */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-meta text-dim">
              <span>Use ← / → keys to step through icons · ESC to close</span>
              <span className="font-mono">{activeStyleMeta.specLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </DialogFrame>
  );
}
