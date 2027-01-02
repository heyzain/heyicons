/** A single feedback message, including its original lifetime across portals. */
export const TOAST_LIFETIME_MS = 5000;
export const COPY_FEEDBACK_MS = 1600;

export interface ToastMessage {
  id: number;
  message: string;
  success: boolean;
  startedAt: number;
}

/** Resuming in another portal must not restart the countdown. */
export function getToastElapsed(startedAt: number, now: number) {
  return Math.min(TOAST_LIFETIME_MS, Math.max(0, now - startedAt));
}
