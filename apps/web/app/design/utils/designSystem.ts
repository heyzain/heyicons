/** Fixed UI icon sizes; artwork previews and exported user sizes remain independent. */
export const UI_ICON_SIZE = {
  micro: 12,
  small: 14,
  control: 16,
  action: 20,
  feature: 24,
  display: 32,
} as const;

/** JS lifecycles mirror CSS primitive durations; tested against index.css. */
export const UI_MOTION = {
  micro: 80,
  press: 100,
  feedback: 200,
  modal: 300,
  interaction: 150,
  overlay: 250,
  medium: 350,
  exitBuffer: 20,
} as const;

/** Filled portion of a native range; keep in sync with actual numeric values. */
export function rangeProgress(value: number, min: number, max: number) {
  return `${max > min ? Math.min(100, Math.max(0, (value - min) / (max - min) * 100)) : 0}%`;
}
