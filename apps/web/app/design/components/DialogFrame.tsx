import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEventHandler, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type DialogMotion = 'modal' | 'drawer' | 'instant';
interface DialogFrameProps {
  open: boolean;
  onClose: () => void;
  motion?: DialogMotion;
  className?: string;
  label?: string;
  labelledBy?: string;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  children: ReactNode;
}

const dialogStack: HTMLDialogElement[] = [];
const dialogListeners = new Set<() => void>();
export const getActiveDialog = () => dialogStack[dialogStack.length - 1] ?? null;
export function subscribeActiveDialog(listener: () => void) {
  dialogListeners.add(listener);
  return () => { dialogListeners.delete(listener); };
}
function publishDialogStack() { dialogListeners.forEach((listener) => listener()); }

let scrollLocks = 0;
let previousOverflow = '';
function lockScroll() {
  if (scrollLocks++ === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  return () => {
    if (--scrollLocks === 0) document.body.style.overflow = previousOverflow;
  };
}

/** Native top-layer dialogs provide focus containment, Escape and restoration.
 * The shell stays mounted so a discrete display/overlay transition can finish. */
export function DialogFrame({
  open, onClose, motion = 'modal', className = '', label, labelledBy, onKeyDown, children,
}: DialogFrameProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const backdropPressed = useRef(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    if (!dialog.open) dialog.showModal();
    dialogStack.push(dialog);
    publishDialogStack();
    const releaseScroll = lockScroll();
    dialog.querySelector<HTMLElement>('[data-dialog-initial-focus]')?.focus({ preventScroll: true });
    return () => {
      if (dialog.open) dialog.close();
      const index = dialogStack.lastIndexOf(dialog);
      if (index >= 0) dialogStack.splice(index, 1);
      publishDialogStack();
      releaseScroll();
      backdropPressed.current = false;
    };
  }, [mounted, open]);

  // Portaling prevents page animations or sticky containers from creating a
  // containing block or stacking context above the modal.
  if (!mounted) return null;
  return createPortal(
    <dialog
      ref={ref}
      role="dialog"
      aria-modal={open || undefined}
      aria-label={label}
      aria-labelledby={labelledBy}
      inert={!open}
      data-motion={motion}
      className={`hey-dialog ${className}`}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onPointerDown={(event) => {
        backdropPressed.current = event.target === event.currentTarget && event.button === 0;
      }}
      onClick={(event) => {
        if (backdropPressed.current && event.target === event.currentTarget) onClose();
        backdropPressed.current = false;
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault();
          onClose();
          return;
        }
        onKeyDown?.(event);
      }}
    >
      {children}
    </dialog>,
    document.body,
  );
}
