import { useRef } from 'react';
import { CloseIcon as X } from '@heyicons/react';
import { UI_ICON_SIZE } from '../../utils/designSystem';
import type { IconStyleId } from '../../data/heyicons';
import { HeyIcon } from '../HeyIcon';

export function IconSearch({ value, onChange, variant, placeholder = 'Search icons', onOpenPalette, shortcut = 'Ctrl K', className = '' }: {
  value: string; onChange: (value: string) => void; variant: IconStyleId; placeholder?: string;
  onOpenPalette: () => void; shortcut?: string; className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const hasQuery = value.length > 0;
  return (
    <div className={`hey-search-field relative min-w-0 ${className}`}>
      <HeyIcon name="Search" variant={variant} size={UI_ICON_SIZE.action} className="hey-search-glyph pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input ref={input} type="search" value={value} onChange={event => onChange(event.target.value)}
        placeholder={placeholder} aria-label="Search icons" className="hey-icon-search h-11 w-full rounded-control border border-line bg-canvas pl-10 pr-28 text-sm text-ink placeholder:text-dim focus:border-accent focus:outline-none" />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
        <button type="button" aria-label="Clear search" title="Clear search" data-visible={hasQuery}
          aria-hidden={!hasQuery} disabled={!hasQuery} tabIndex={hasQuery ? 0 : -1}
          onClick={() => { onChange(''); input.current?.focus({ preventScroll: true }); }}
          className="hey-clear-search flex h-8 w-8 items-center justify-center rounded-inner text-muted hover:bg-subtle hover:text-ink">
          <X aria-hidden="true" size={UI_ICON_SIZE.control} />
        </button>
        <button type="button" onClick={onOpenPalette} title="Open command palette" aria-label="Open command palette"
          className="hey-command-trigger rounded-inner border border-line bg-surface px-2 py-1 font-mono text-meta font-medium text-muted hover:border-line-strong hover:text-ink">{shortcut}</button>
      </div>
    </div>
  );
}
