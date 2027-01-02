import { UI_MOTION } from '../../utils/designSystem';
import {
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { getTooltipPosition, VIEWPORT_INSET, TOOLTIP_WIDTH } from '../../utils/tooltipPosition';
import type { TooltipPosition } from '../../utils/tooltipPosition';
export { getTooltipPosition } from '../../utils/tooltipPosition';

export interface AnimatedTooltipItem {
  id: string;
  name: string;
  designation: string;
  onPreview?: () => void;
  feedback?: 'copied' | 'failed';
}

interface TooltipTriggerProps {
  ref: (element: HTMLButtonElement | null) => void;
  onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLButtonElement>) => void;
  onPointerLeave: () => void;
  onFocus: (event: FocusEvent<HTMLButtonElement>) => void;
  onBlur: () => void;
  'aria-describedby'?: string;
}

interface AnimatedTooltipProps {
  items: AnimatedTooltipItem[];
  className?: string;
  children: (getTriggerProps: (id: string) => TooltipTriggerProps) => ReactNode;
}

/**
 * Adaptation of the supplied Animated Tooltip interaction for React/Vite.
 * SVG buttons stay native; a single portaled tooltip works across the gallery.
 * CSS supplies the entrance and cursor-following movement without a runtime
 * animation dependency, and the portal avoids card/section overflow clipping.
 */
export function AnimatedTooltip({ items, className, children }: AnimatedTooltipProps) {
  const tooltipId = useId();
  const anchors = useRef(new Map<string, HTMLButtonElement>());
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const openTimer = useRef<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<string | null>(null);
  const [lastIndex, setLastIndex] = useState<string | null>(null);
  const [position, setPosition] = useState<TooltipPosition | null>(null);

  const activeIndex = hoveredIndex ?? focusedIndex;
  const displayedIndex = activeIndex ?? lastIndex;
  const displayedItem = items.find((item) => item.id === displayedIndex);
  const open = activeIndex !== null && displayedItem !== undefined;

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const cancelOpen = () => {
    if (openTimer.current !== null) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  };

  const scheduleClose = (id?: string) => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      setHoveredIndex((current) => id === undefined || current === id ? null : current);
      closeTimer.current = null;
    }, 100);
  };

  const setTilt = (offset = 0) => {
    const panel = panelRef.current;
    if (!panel) return;
    panel.style.setProperty('--tooltip-shift', `${offset * 3}px`);
    panel.style.setProperty('--tooltip-tilt', `${offset * 1.5}deg`);
  };

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
  }, []);

  useLayoutEffect(() => {
    if (activeIndex === null) return;
    setLastIndex(activeIndex);

    const updatePosition = () => {
      const anchor = anchors.current.get(activeIndex);
      const panel = panelRef.current;
      if (!anchor || !panel) return;

      const bounds = anchor.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      if (bounds.bottom <= 0 || bounds.top >= viewportHeight || bounds.right <= 0 || bounds.left >= viewportWidth) {
        setHoveredIndex(null);
        setFocusedIndex(null);
        return;
      }
      const next = getTooltipPosition(bounds, viewportWidth, viewportHeight, panel.offsetHeight);

      setPosition((previous) =>
        previous && previous.left === next.left && previous.top === next.top
          && previous.width === next.width && previous.side === next.side
          ? previous
          : next
      );
    };

    updatePosition();
    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updatePosition)
      : null;
    if (panelRef.current) resizeObserver?.observe(panelRef.current);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancelOpen();
        cancelClose();
        setHoveredIndex(null);
        setFocusedIndex(null);
        setTilt();
      }
    };
    window.addEventListener('keydown', dismiss);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('keydown', dismiss);
    };
  }, [activeIndex]);

  const getTriggerProps = (id: string): TooltipTriggerProps => {
    const item = items.find((candidate) => candidate.id === id);
    return {
      ref: (element) => {
        if (element) anchors.current.set(id, element);
        else anchors.current.delete(id);
      },
      onPointerEnter: (event) => {
        if (event.pointerType === 'touch') return;
        cancelOpen();
        cancelClose();
        const reveal = () => {
          setHoveredIndex(id);
          setTilt();
          item?.onPreview?.();
          openTimer.current = null;
        };
        // Filter incidental cursor passes. Moving within an open tooltip
        // group stays immediate; keyboard focus never waits.
        if (activeIndex !== null) reveal();
        else openTimer.current = window.setTimeout(reveal, UI_MOTION.micro);
      },
      onPointerMove: (event) => {
        if (event.pointerType !== 'mouse' || hoveredIndex !== id || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const offset = (event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2);
        setTilt(Math.max(-1, Math.min(1, offset)));
      },
      onPointerLeave: () => {
        cancelOpen();
        setTilt();
        scheduleClose(id);
      },
      onFocus: (event) => {
        if (!event.currentTarget.matches(':focus-visible')) return;
        cancelOpen();
        cancelClose();
        setFocusedIndex(id);
        setHoveredIndex(null);
        setTilt();
        item?.onPreview?.();
      },
      onBlur: () => setFocusedIndex((current) => current === id ? null : current),
      'aria-describedby': open && activeIndex === id ? tooltipId : undefined,
    };
  };

  return (
    <>
      <div className={className}>{children(getTriggerProps)}</div>
      {displayedItem && typeof document !== 'undefined' && createPortal(
        <div
          id={tooltipId}
          role="tooltip"
          aria-hidden={!open}
          data-open={open && position !== null}
          data-side={position?.side ?? 'top'}
          data-keyboard={focusedIndex !== null && hoveredIndex === null}
          className="hey-animated-tooltip"
          style={{
            left: position?.left ?? VIEWPORT_INSET,
            top: position?.top ?? 0,
            width: position?.width ?? `min(${TOOLTIP_WIDTH}px, calc(100vw - ${VIEWPORT_INSET * 2}px))`,
          }}
          onPointerEnter={cancelClose}
          onPointerLeave={() => scheduleClose()}
        >
          <div ref={panelRef} className="hey-animated-tooltip-panel">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold tracking-tight">{displayedItem.name}</span>
              <span aria-live="polite" className="hey-animated-tooltip-hint text-meta font-medium">
                {displayedItem.feedback === 'copied' ? 'Copied!' : displayedItem.feedback === 'failed' ? 'Try again' : 'Click to copy'}
              </span>
            </div>
            <code className="hey-animated-tooltip-code mt-2 block rounded-inner px-2.5 py-2 font-mono text-meta leading-[1.55] [overflow-wrap:anywhere] sm:text-xs">
              {displayedItem.designation}
            </code>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
