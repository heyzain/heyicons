import { CloseIcon as X } from '@heyicons/react';
import { UI_ICON_SIZE } from '../utils/designSystem';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { DialogFrame } from './DialogFrame';
import {
  HEYICONS_DATA,
  ICON_STYLES,
  type IconStyleId,
} from '../data/heyicons';
import { HeyIcon } from './HeyIcon';
import { type DocsTabId } from '../routes';
import { VectorNode } from './VectorNode';

interface CommandPaletteProps {
  open: boolean;
  globalStyle: IconStyleId;
  theme: 'light' | 'dark';
  onClose: () => void;
  onStyleChange: (style: IconStyleId) => void;
  onToggleTheme: () => void;
  onCopy: (text: string, label: string) => Promise<boolean>;
  onOpenDocs: (tab: DocsTabId) => void;
  onOpenIcons: () => void;
  onOpenChangeset: () => void;
}

export function CommandPalette({
  open,
  globalStyle,
  theme,
  onClose,
  onStyleChange,
  onToggleTheme,
  onCopy,
  onOpenDocs,
  onOpenIcons,
  onOpenChangeset,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  function navigateResults(event: KeyboardEvent<HTMLDialogElement>) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const options = Array.from(resultsRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    if (!options.length) return;
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1 && document.activeElement !== inputRef.current) return;
    if (index === -1 && (event.key === 'Home' || event.key === 'End')) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : event.key === 'ArrowDown' ? (index + 1) % options.length : index <= 0 ? options.length - 1 : index - 1;
    options[next]?.focus();
  }

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const matchingIcons = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? HEYICONS_DATA.filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.slug.includes(q) ||
            i.category.toLowerCase().includes(q) ||
            i.keywords.some((k) => k.includes(q))
        )
      : HEYICONS_DATA.slice(0, 8);
    return list.slice(0, 12);
  }, [query]);

  const matchingStyles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ICON_STYLES;
    return ICON_STYLES.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        'style'.includes(q) ||
        s.id.includes(q)
    );
  }, [query]);

  return (
    <DialogFrame open={open} onClose={onClose} motion="instant" label="Command palette" onKeyDown={navigateResults}
      className="items-start justify-center px-4 pt-[12vh]">
      <div className="hey-dialog-panel relative z-10 w-full max-w-lg overflow-hidden rounded-dialog border border-line-strong bg-surface shadow-dialog">
        {/* Search bar */}
        <div className="hey-palette-search flex items-center gap-3 border-b border-line px-4 py-3">
          <HeyIcon
            name="Search"
            variant={globalStyle}
            size={UI_ICON_SIZE.control}
            className="shrink-0 text-dim"
          />
          <input
            ref={inputRef}
            data-dialog-initial-focus
            aria-label="Search commands"
            type="search"
            name="command-search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search icons, switch styles, or open docs..."
            className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-dim focus:outline-none"
          />
          <button type="button" aria-label="Clear command search" data-visible={query.length > 0} disabled={!query} tabIndex={query ? 0 : -1} aria-hidden={!query}
            className="hey-clear-search flex h-8 w-8 shrink-0 items-center justify-center rounded-inner text-muted hover:bg-subtle hover:text-ink"
            onClick={() => { setQuery(''); inputRef.current?.focus(); }}><X aria-hidden="true" size={UI_ICON_SIZE.control} /></button>
          <button type="button" onClick={onClose} aria-label="Close command palette"
            className="pressable rounded border border-line bg-canvas px-2 py-1 font-mono text-meta text-muted hover:bg-subtle hover:text-ink">
            ESC
          </button>
        </div>

        <div ref={resultsRef} className="hey-palette-results max-h-[60dvh] overflow-y-auto overscroll-contain p-2">
          {/* Icons group */}
          {matchingIcons.length > 0 && (
            <div className="mb-2">
              <p className="px-2.5 pb-1.5 pt-1 text-meta font-medium text-dim">
                Icons · click to copy React import
              </p>
              <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                {matchingIcons.map((icon) => (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => {
                      onCopy(
                        `import { ${icon.name} } from "@heyicons/react/${globalStyle}";`,
                        `${icon.name} import`
                      );
                      onClose();
                    }}
                    className="flex items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-subtle"
                  >
                    <HeyIcon
                      name={icon.name}
                      variant={globalStyle}
                      size={UI_ICON_SIZE.control}
                      className="shrink-0 text-ink"
                    />
                    <span className="truncate font-mono">{icon.name}</span>
                    <span className="ml-auto shrink-0 text-meta text-dim">
                      {icon.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Style switch group */}
          {matchingStyles.length > 0 && (
            <div className="mb-2 border-t border-line pt-2">
              <p className="px-2.5 pb-1.5 pt-1 text-meta font-medium text-dim">
                Global icon style
              </p>
              <div className="flex flex-wrap gap-1 px-2">
                {matchingStyles.map((style) => {
                  const active = globalStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => {
                        onStyleChange(style.id);
                        onClose();
                      }}
                      className={`flex h-8 items-center gap-1.5 rounded-control border px-2.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-accent'
                          : 'border-line bg-canvas text-ink hover:border-line-strong'
                      }`}
                    >
                      <HeyIcon name="Layers" variant={style.id} size={UI_ICON_SIZE.small} />
                      <span>{style.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick actions */}
          <div className="border-t border-line pt-2">
            <p className="px-2.5 pb-1.5 pt-1 text-meta font-medium text-dim">
              Actions
            </p>
            <button
              type="button"
              onClick={() => {
                onOpenIcons();
                onClose();
              }}
              className="flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-subtle"
            >
              <HeyIcon name="Grid" variant={globalStyle} size={UI_ICON_SIZE.control} />
              <span>Open full icons page</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleTheme();
                onClose();
              }}
              className="flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-subtle"
            >
              <HeyIcon
                name={theme === 'light' ? 'Moon' : 'Sun'}
                variant={globalStyle}
                size={UI_ICON_SIZE.control}
              />
              <span>Switch to {theme === 'light' ? 'dark' : 'light'} theme</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenDocs('react');
                onClose();
              }}
              className="flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-subtle"
            >
              <HeyIcon name="Code" variant={globalStyle} size={UI_ICON_SIZE.control} />
              <span>Open React documentation</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenDocs('skills');
                onClose();
              }}
              className="flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-subtle"
            >
              <HeyIcon name="Terminal" variant={globalStyle} size={UI_ICON_SIZE.control} />
              <span>Open AI Agent guide</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenChangeset();
                onClose();
              }}
              className="flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-subtle"
            >
              <HeyIcon name="Clock" variant={globalStyle} size={UI_ICON_SIZE.control} />
              <span>Open changelog</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-line bg-canvas px-4 py-2 text-meta text-dim">
          <span className="flex items-center gap-1.5">
            <VectorNode variant="mark" />
            <span>Heyicons quick palette</span>
          </span>
          <span className="font-mono">↑ ↓ · Enter</span>
        </div>
      </div>
    </DialogFrame>
  );
}
