export interface RailMetrics {
  maximum: number;
  progress: number;
  thumbHeight: number;
  travel: number;
  offset: number;
}

const MIN_THUMB_HEIGHT = 82;
const STATIC_THUMB_HEIGHT = 30;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** Scroll and thumb coordinates share the same linear range, including short pages. */
export function getRailMetrics(
  viewportHeight: number,
  documentHeight: number,
  scrollTop: number,
  trackHeight: number,
): RailMetrics {
  const maximum = Math.max(0, documentHeight - viewportHeight);
  const progress = maximum > 0 ? clamp(scrollTop / maximum, 0, 1) : 0;
  const naturalHeight = documentHeight > 0 ? trackHeight * viewportHeight / documentHeight : trackHeight;
  const height = maximum > 0 ? Math.max(MIN_THUMB_HEIGHT, naturalHeight) : STATIC_THUMB_HEIGHT;
  const thumbHeight = Math.min(trackHeight, height);
  const travel = Math.max(0, trackHeight - thumbHeight);
  return { maximum, progress, thumbHeight, travel, offset: maximum > 0 ? travel * progress : travel / 2 };
}

export function getStylePanelTop(center: number, panelHeight: number, viewportHeight: number) {
  const upper = Math.max(12, viewportHeight - panelHeight - 12);
  return clamp(center - panelHeight / 2, Math.min(76, upper), upper);
}

/** Preserve the exact point where the thumb was grabbed; track clicks center it. */
export function getThumbGrabOffset(local: number, metrics: RailMetrics) {
  return local >= metrics.offset && local <= metrics.offset + metrics.thumbHeight
    ? local - metrics.offset
    : metrics.thumbHeight / 2;
}

export function getScrollTopForOffset(offset: number, metrics: RailMetrics): number | null {
  if (metrics.travel <= 0 || metrics.maximum <= 0) return null;
  return clamp(offset / metrics.travel, 0, 1) * metrics.maximum;
}
