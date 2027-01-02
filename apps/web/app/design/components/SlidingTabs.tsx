import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface SlidingTabItem<T extends string | number> {
  id: T;
  label: string;
  icon?: ReactNode;
  iconOnly?: boolean;
}
interface SlidingTabsProps<T extends string | number> {
  items: readonly SlidingTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  buttonClassName?: string;
  appearance?: 'neutral' | 'contrast' | 'editor';
  equalWidth?: boolean;
}
interface TabGeometry { clip: string; columns: string; animate: boolean }

/** Clip a synchronized active copy instead of animating the tab layout. */
export function SlidingTabs<T extends string | number>({
  items, value, onChange, ariaLabel, className = '',
  buttonClassName = 'h-8 rounded-inner px-2.5 text-xs',
  appearance = 'neutral', equalWidth = true,
}: SlidingTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<T, HTMLButtonElement>());
  const lastValue = useRef<T | null>(null);
  const instant = useRef(false);
  const [geometry, setGeometry] = useState<TabGeometry | null>(null);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const button = buttons.current.get(value);
    if (!track || !button) return;
    const bounds = track.getBoundingClientRect();
    const active = button.getBoundingClientRect();
    if (!bounds.width || !active.width) return;
    const left = Math.max(0, active.left - bounds.left);
    const right = Math.max(0, bounds.right - active.right);
    const radius = getComputedStyle(button).borderTopLeftRadius;
    const clip = `inset(0px ${right}px 0px ${left}px round ${radius})`;
    const columns = getComputedStyle(track).gridTemplateColumns;
    const changed = lastValue.current !== value;
    const animate = lastValue.current !== null && changed && !instant.current;
    lastValue.current = value;
    instant.current = false;
    setGeometry((previous) => {
      if (previous?.clip === clip && previous.columns === columns) return previous;
      return { clip, columns, animate: !!previous && animate };
    });
    // Reveal the active segment on initial render and subsequent selections.
    const container = containerRef.current;
    if (container && (changed || document.activeElement === button)) {
      const viewport = container.getBoundingClientRect();
      if (active.left < viewport.left) container.scrollLeft -= viewport.left - active.left + 4;
      else if (active.right > viewport.right) container.scrollLeft += active.right - viewport.right + 4;
    }
  }, [value]);

  useLayoutEffect(measure, [measure, items.length, equalWidth, buttonClassName]);
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    if (trackRef.current) observer.observe(trackRef.current);
    buttons.current.forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [measure, items.length]);

  function handleKeyboard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % items.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else return;
    event.preventDefault();
    const id = items[next].id;
    buttons.current.get(id)?.focus({ preventScroll: true });
    if (id !== value) { instant.current = true; onChange(id); }
  }

  const itemContent = (item: SlidingTabItem<T>) => (
    <>{item.icon}{!item.iconOnly && <span>{item.label}</span>}</>
  );

  return (
    <div ref={containerRef} role="radiogroup" aria-label={ariaLabel}
      data-appearance={appearance} data-equal={equalWidth} data-ready={!!geometry}
      className={`hey-sliding-tabs ${className}`}>
      <div ref={trackRef} className="hey-tabs-track">
        {items.map((item, index) => (
          <button key={item.id}
            ref={(el) => { if (el) buttons.current.set(item.id, el); else buttons.current.delete(item.id); }}
            type="button" role="radio" aria-checked={item.id === value} aria-label={item.label}
            title={item.iconOnly ? item.label : undefined} tabIndex={item.id === value ? 0 : -1}
            onKeyDown={(event) => handleKeyboard(event, index)}
            onClick={(event) => {
              if (item.id === value) return;
              instant.current = event.detail === 0;
              onChange(item.id);
            }}
            className={`hey-tab-item hey-tab-button ${buttonClassName}`}>
            {itemContent(item)}
          </button>
        ))}
        {geometry && (
          <div aria-hidden="true" inert className="hey-tab-active-copy" data-animate={geometry.animate}
            style={{ clipPath: geometry.clip, gridTemplateColumns: geometry.columns }}>
            {items.map((item) => (
              <span key={item.id} className={`hey-tab-item ${buttonClassName}`}>{itemContent(item)}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
