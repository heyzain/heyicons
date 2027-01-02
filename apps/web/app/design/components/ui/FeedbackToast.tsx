import { type CSSProperties, useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { getActiveDialog, subscribeActiveDialog } from '../DialogFrame';
import { HeyIcon } from '../HeyIcon';
import { UI_ICON_SIZE } from '../../utils/designSystem';
import { getToastElapsed, TOAST_LIFETIME_MS, type ToastMessage } from '../../utils/toast';

function ToastCountdown({ startedAt }: { startedAt: number }) {
  // Capture elapsed time on mount only. A fresh message remounts the stroke;
  // moving into/out of a native dialog resumes the original deadline.
  const [elapsed] = useState(() => getToastElapsed(startedAt, performance.now()));
  return (
    <svg className="hey-toast-outline" aria-hidden="true" focusable="false" width="100%" height="100%">
      <rect
        className="hey-toast-progress"
        x="1" y="1" width="100%" height="100%" rx="11"
        pathLength="100"
        style={{
          '--toast-lifetime': `${TOAST_LIFETIME_MS}ms`,
          '--toast-delay': `-${elapsed}ms`,
        } as CSSProperties}
      />
    </svg>
  );
}

interface FeedbackToastProps {
  toast: ToastMessage | null;
  visible: boolean;
}

/** A persistent, passive status surface shared by every route and dialog. */
export function FeedbackToast({ toast, visible }: FeedbackToastProps) {
  const host = useSyncExternalStore(subscribeActiveDialog, getActiveDialog, () => null);
  const [trayClearance, setTrayClearance] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useLayoutEffect(() => {
    if (!visible) return; // Preserve the placement during the exit.
    if (host) {
      setTrayClearance(0);
      return;
    }
    let tray: HTMLElement | null = null;
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    function measure() {
      const next = document.querySelector<HTMLElement>('.hey-collection-tray');
      if (next !== tray) {
        if (tray) resizeObserver?.unobserve(tray);
        tray = next;
        if (tray) resizeObserver?.observe(tray);
      }
      const clearance = tray ? Math.max(0, window.innerHeight - tray.getBoundingClientRect().top + 12) : 0;
      setTrayClearance(clearance);
    }
    measure();
    // Collection controls can appear/disappear while a message is visible.
    const observer = new MutationObserver(measure);
    const page = document.getElementById('heyicons-page');
    if (page) observer.observe(page, { childList: true, subtree: true });
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [visible, host]);

  if (!mounted) return null;
  return createPortal(
    <>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {visible && toast && <span key={toast.id}>{toast.message}</span>}
      </div>
      <div
        aria-hidden="true"
        data-visible={visible && !!toast}
        data-in-dialog={!!host}
        className="hey-toast"
        style={{ '--toast-tray-clearance': `${trayClearance}px` } as CSSProperties}
      >
        {toast && (
          <div className="hey-toast-surface">
            {toast.success && (
              <HeyIcon name="Check" variant="two-tone" size={UI_ICON_SIZE.control} className="hey-toast-mark shrink-0" />
            )}
            <span>{toast.message}</span>
            <ToastCountdown key={toast.id} startedAt={toast.startedAt} />
          </div>
        )}
      </div>
    </>,
    host ?? document.body,
  );
}
