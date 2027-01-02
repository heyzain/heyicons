import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { UI_ICON_SIZE } from '../../utils/designSystem';
import { COPY_FEEDBACK_MS } from '../../utils/toast';
import type { IconStyleId } from '../../data/heyicons';
import { StateIcon } from './StateIcon';
import { HeyIcon } from '../HeyIcon';

export type CopyHandler = (text: string, label: string) => Promise<boolean>;

/** Async, interruptible feedback: never show a successful check before the write resolves. */
export function useCopyFeedback<T extends string>(onCopy: CopyHandler) {
  const [copiedKey, setCopiedKey] = useState<T | null>(null);
  const request = useRef(0);
  const timer = useRef<number | null>(null);
  const reset = useCallback(() => {
    request.current += 1;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => reset, [reset]);

  const copy = useCallback(async (key: T, text: string, label: string) => {
    reset();
    const id = request.current;
    setCopiedKey(null);
    let success = false;
    try { success = await onCopy(text, label); } catch { success = false; }
    if (id !== request.current || !success) return false;
    setCopiedKey(key);
    timer.current = window.setTimeout(() => {
      setCopiedKey(null);
      timer.current = null;
    }, COPY_FEEDBACK_MS);
    return true;
  }, [onCopy, reset]);
  return { copiedKey, copy };
}

interface CopyActionProps {
  onCopy: CopyHandler;
  value: string | (() => string);
  label: string;
  children: ReactNode;
  className?: string;
  variant?: IconStyleId;
  iconSize?: number;
  compact?: boolean;
  contextKey?: string;
  copiedLabel?: string;
}

/** Compact labels crossfade to a check without changing width. Larger controls retain their label. */
export function CopyAction({ onCopy, value, label, children, className = '', variant = 'line', iconSize = UI_ICON_SIZE.small, compact = false, contextKey = '', copiedLabel }: CopyActionProps) {
  const { copiedKey, copy } = useCopyFeedback(onCopy);
  const feedbackKey = JSON.stringify([label, typeof value === "string" ? value : contextKey, variant]);
  const copied = copiedKey === feedbackKey;
  return (
    <button type="button" aria-label={copied && copiedLabel ? `${copiedLabel} ${label}` : `Copy ${label}`} title={copied ? 'Copied' : `Copy ${label}`} data-copied={copied}
      className={`hey-copy-action pressable ${className}`}
      onClick={() => { void copy(feedbackKey, typeof value === 'function' ? value() : value, label); }}>
      {compact ? (
        <span className="hey-copy-compact">
          <span className="hey-copy-label">{children}</span>
          <span aria-hidden="true" className="hey-copy-check"><HeyIcon name="Check" variant="two-tone" size={iconSize} /></span>
        </span>
      ) : (
        <><StateIcon active={copied} idleName="Copy" activeName="Check" activeVariant="two-tone" variant={variant} size={iconSize} />{copied && copiedLabel ? copiedLabel : children}</>
      )}
    </button>
  );
}
