import { UI_ICON_SIZE } from '../utils/designSystem';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ICON_STYLES, type IconStyleId } from '../data/heyicons';
import { HeyIcon } from './HeyIcon';
import { clamp, getRailMetrics, getStylePanelTop, getThumbGrabOffset, getScrollTopForOffset, type RailMetrics } from '../utils/styleRail';
export { getRailMetrics, getStylePanelTop } from '../utils/styleRail';

interface GlobalStyleRailProps {
  routeKey: string;
  globalStyle: IconStyleId;
  onStyleChange: (style: IconStyleId) => void;
}

const DESKTOP_QUERY = '(min-width: 768px) and (hover: hover) and (pointer: fine)';
const SCROLL_IDLE_MS = 650;
const DISCOVERY_KEY = 'heyicons-style-lens-seen';
type OpenMode = 'hover' | 'manual' | null;

interface DragState {
  pointerId: number;
  grabOffset: number;
}

/**
 * The Style Lens doubles as a real page scrollbar on fine-pointer desktops.
 * It expands during scrolling and reveals the global style picker on hover.
 * Touch devices keep their native scrollbar and receive a dedicated dot button.
 */
export function GlobalStyleRail({ routeKey, globalStyle, onStyleChange }: GlobalStyleRailProps) {
  const panelId = useId();
  const [desktop, setDesktop] = useState(false);
  const [mode, setMode] = useState<OpenMode>(null);
  const [keyboardMode, setKeyboardMode] = useState(false);
  const open = mode !== null;
  const [showDiscovery, setShowDiscovery] = useState(false);
  const discoveryDismissed = useRef(false);
  const previousRoute = useRef(routeKey);

  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const metricsRef = useRef<RailMetrics>(getRailMetrics(0, 0, 0, 0));
  const modeRef = useRef<OpenMode>(null);
  const dragRef = useRef<DragState | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearOpenTimer = () => {
    if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    openTimerRef.current = null;
  };
  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  };

  const rememberDiscovery = () => {
    try { window.localStorage.setItem(DISCOVERY_KEY, '1'); } catch { /* Storage is optional. */ }
  };

  const dismissDiscovery = (remember = false) => {
    if (!discoveryDismissed.current) {
      discoveryDismissed.current = true;
      setShowDiscovery(false);
    }
    if (remember) rememberDiscovery();
  };

  const changeMode = (next: OpenMode) => {
    clearOpenTimer();
    clearCloseTimer();
    modeRef.current = next;
    setMode(next);
    if (next !== null) dismissDiscovery(true);
    if (next === 'hover') setKeyboardMode(false);
  };

  const positionPanel = () => {
    const panel = panelRef.current;
    const track = trackRef.current;
    if (!panel || !track) return;
    const trackTop = track.getBoundingClientRect().top;
    const { offset, thumbHeight } = metricsRef.current;
    const center = trackTop + offset + thumbHeight / 2;
    panel.style.setProperty('--style-panel-top', `${getStylePanelTop(center, panel.offsetHeight, window.innerHeight)}px`);
  };

  useEffect(() => {
    try {
      if (window.localStorage.getItem(DISCOVERY_KEY)) return;
    } catch { /* The hint is still available without storage. */ }
    const showTimer = window.setTimeout(() => {
      if (discoveryDismissed.current) return;
      setShowDiscovery(true);
      rememberDiscovery();
    }, 900);
    const hideTimer = window.setTimeout(() => dismissDiscovery(), 5000);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useLayoutEffect(() => {
    if (previousRoute.current === routeKey) return;
    previousRoute.current = routeKey;
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag && trackRef.current?.hasPointerCapture(drag.pointerId)) {
      trackRef.current.releasePointerCapture(drag.pointerId);
    }
    if (railRef.current) {
      railRef.current.dataset.dragging = 'false';
      railRef.current.dataset.scrolling = 'false';
    }
    changeMode(null);
    dismissDiscovery();
  }, [routeKey]);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const sync = () => {
      dragRef.current = null;
      if (railRef.current) {
        railRef.current.dataset.dragging = 'false';
        railRef.current.dataset.scrolling = 'false';
      }
      setDesktop(media.matches);
      changeMode(null);
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('hey-style-scrollbar', desktop);
    return () => root.classList.remove('hey-style-scrollbar');
  }, [desktop]);

  useLayoutEffect(() => {
    if (!desktop) return;
    const rail = railRef.current;
    const track = trackRef.current;
    if (!rail || !track) return;

    let frame: number | null = null;
    let idleTimer: number | null = null;

    const root = document.documentElement;
    let viewportHeight = 0;
    let documentHeight = 0;
    let trackHeight = 0;
    let needsMeasurement = true;
    let rendered: ReturnType<typeof getRailMetrics> | undefined;

    const update = () => {
      frame = null;
      if (needsMeasurement) {
        viewportHeight = root.clientHeight || window.innerHeight;
        documentHeight = root.scrollHeight;
        trackHeight = track.clientHeight;
        needsMeasurement = false;
      }

      const metrics = getRailMetrics(viewportHeight, documentHeight, window.scrollY, trackHeight);
      metricsRef.current = metrics;
      if (metrics.offset !== rendered?.offset) rail.style.setProperty('--style-thumb-y', `${metrics.offset}px`);
      if (metrics.thumbHeight !== rendered?.thumbHeight) rail.style.setProperty('--style-thumb-height', `${metrics.thumbHeight}px`);
      if (!rendered) rail.dataset.ready = 'true';

      const scrollable = metrics.maximum > 0 && metrics.travel > 0;
      if (!rendered || String(scrollable) !== rail.dataset.scrollable) {
        rail.dataset.scrollable = String(scrollable);
        track.setAttribute('aria-disabled', String(!scrollable));
        track.tabIndex = scrollable ? 0 : -1;
      }

      const percentage = Math.round(metrics.progress * 100);
      if (!rendered || percentage !== Math.round(rendered.progress * 100)) {
        track.setAttribute('aria-valuenow', String(percentage));
        track.setAttribute('aria-valuetext', `${percentage}% of page`);
        if (progressRef.current) progressRef.current.textContent = `${percentage}%`;
      }
      rendered = metrics;
      if (modeRef.current !== null) positionPanel();
    };

    const schedule = () => {
      if (frame === null) frame = window.requestAnimationFrame(update);
    };

    const onScroll = () => {
      dismissDiscovery();
      if (rail.dataset.scrolling !== 'true') rail.dataset.scrolling = 'true';
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => { rail.dataset.scrolling = 'false'; }, SCROLL_IDLE_MS);
      schedule();
    };

    const onResize = () => {
      needsMeasurement = true;
      schedule();
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    observer?.observe(document.body);
    observer?.observe(track);
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
    };
  }, [desktop, routeKey]);

  useLayoutEffect(() => {
    if (open && desktop) positionPanel();
  }, [open, desktop]);

  useEffect(() => () => {
    clearOpenTimer();
    clearCloseTimer();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !railRef.current?.contains(event.target)) changeMode(null);
    };
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const wasInPanel = panelRef.current?.contains(document.activeElement);
      setKeyboardMode(true);
      changeMode(null);
      if (wasInPanel) triggerRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  const openOnHover = (event: PointerEvent<HTMLElement>) => {
    if (!desktop || event.pointerType === 'touch' || dragRef.current) return;
    clearCloseTimer();
    if (modeRef.current !== null || openTimerRef.current !== null) return;
    openTimerRef.current = window.setTimeout(() => changeMode('hover'), 100);
  };

  const closeOnLeave = () => {
    clearOpenTimer();
    if (modeRef.current !== 'hover') return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      if (!panelRef.current?.contains(document.activeElement)) changeMode(null);
    }, 180);
  };

  const scrollToOffset = (offset: number) => {
    const metrics = metricsRef.current;
    const scrollTop = getScrollTopForOffset(offset, metrics);
    if (scrollTop === null) return;
    window.scrollTo({ top: scrollTop, behavior: 'instant' });
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || metricsRef.current.maximum <= 0 || metricsRef.current.travel <= 0) return;
    const track = event.currentTarget;
    const local = event.clientY - track.getBoundingClientRect().top;
    const metrics = metricsRef.current;
    const grabOffset = getThumbGrabOffset(local, metrics);
    dismissDiscovery();
    dragRef.current = { pointerId: event.pointerId, grabOffset };
    if (railRef.current) railRef.current.dataset.dragging = 'true';
    changeMode(null);
    track.setPointerCapture(event.pointerId);
    scrollToOffset(local - grabOffset);
    event.preventDefault();
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const local = event.clientY - event.currentTarget.getBoundingClientRect().top;
    scrollToOffset(local - drag.grabOffset);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (railRef.current) railRef.current.dataset.dragging = 'false';
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const scrollByKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = window.scrollY;
    const page = window.innerHeight * .85;
    const maximum = metricsRef.current.maximum;
    const positions: Record<string, number> = {
      ArrowUp: current - 48, ArrowDown: current + 48,
      PageUp: current - page, PageDown: current + page,
      Home: 0, End: maximum,
    };
    if (!(event.key in positions) || maximum <= 0) return;
    dismissDiscovery();
    event.preventDefault();
    window.scrollTo({ top: clamp(positions[event.key], 0, maximum), behavior: 'instant' });
  };

  const navigateOptions = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-selected]'));
    if (!options.length) return;
    const current = options.indexOf(document.activeElement as HTMLButtonElement);
    let next: number;
    if (event.key === 'ArrowDown') next = (current + 1) % options.length;
    else if (event.key === 'ArrowUp') next = (current - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    options[next]?.focus();
  };

  return (
    <div
      ref={railRef}
      className="hey-style-lens"
      data-desktop={desktop}
      data-open={open}
      data-keyboard={keyboardMode}
      data-discovery={showDiscovery && !open}
      onPointerLeave={closeOnLeave}
      onBlurCapture={(event) => {
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
        if (modeRef.current !== null) changeMode(null);
      }}
    >
      {desktop && (
        <div
          ref={trackRef}
          role="scrollbar"
          tabIndex={0}
          aria-label="Page scroll"
          aria-controls="heyicons-page"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          className="hey-style-lens-track"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onKeyDown={scrollByKeyboard}
        >
          <div ref={thumbRef} aria-hidden="true" className="hey-style-lens-thumb" onPointerEnter={openOnHover} onPointerLeave={closeOnLeave}>
            <span ref={progressRef} className="hey-style-lens-progress">0%</span>
          </div>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        className="hey-style-lens-trigger"
        aria-label={open ? 'Close icon style picker' : `Change icon style (current: ${ICON_STYLES.find((style) => style.id === globalStyle)?.name ?? globalStyle})`}
        title={open ? 'Close icon styles' : 'Change icon style'}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onPointerEnter={openOnHover}
        onPointerLeave={closeOnLeave}
        onClick={(event) => {
          const next = modeRef.current === 'manual' ? null : 'manual';
          setKeyboardMode(event.detail === 0);
          changeMode(next);
          if (next === 'manual' && event.detail === 0) {
            window.requestAnimationFrame(() => panelRef.current?.querySelector<HTMLButtonElement>('[data-selected="true"]')?.focus({ preventScroll: true }));
          }
        }}
      >
        <span aria-hidden="true" className="hey-style-lens-dot" />
      </button>

      {showDiscovery && (
        <span aria-hidden="true" className="hey-style-lens-discovery">Change icon style</span>
      )}

      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-label="Global icon style"
        aria-modal={false}
        aria-hidden={!open}
        inert={!open}
        className="hey-style-lens-panel"
        onPointerEnter={clearCloseTimer}
        onPointerLeave={closeOnLeave}
      >
        <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5 pt-1">
          <span className="text-xs font-semibold tracking-tight">Icon style</span>
          <span className="hey-style-lens-hint font-mono text-meta">1–5</span>
        </div>
        <div role="group" aria-label="Choose a style" className="grid gap-0.5" onKeyDown={navigateOptions}>
          {ICON_STYLES.map((style) => {
            const active = globalStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                aria-pressed={active}
                data-selected={active}
                className="hey-style-lens-option flex min-h-[34px] w-full cursor-pointer items-center gap-2 rounded-inner px-1.5 text-left text-xs font-medium"
                onClick={() => {
                  if (style.id !== globalStyle) onStyleChange(style.id);
                  if (!desktop) {
                    changeMode(null);
                    triggerRef.current?.focus({ preventScroll: true });
                  }
                }}
              >
                <span className="hey-style-lens-glyph flex h-6 w-6 shrink-0 items-center justify-center rounded-md">
                  <HeyIcon name="Home" variant={style.id} size={UI_ICON_SIZE.control} />
                </span>
                <span className="min-w-0 flex-1">{style.name}</span>
                <HeyIcon name="Check" variant="two-tone" size={UI_ICON_SIZE.micro} className="hey-style-lens-selected-mark shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
