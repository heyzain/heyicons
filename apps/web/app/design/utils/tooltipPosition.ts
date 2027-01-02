export interface TooltipPosition {
  left: number;
  top: number;
  width: number;
  side: 'top' | 'bottom';
}

export const VIEWPORT_INSET = 18;
const TOOLTIP_GAP = 10;
export const TOOLTIP_WIDTH = 320;

export function getTooltipPosition(
  bounds: Pick<DOMRect, 'left' | 'top' | 'bottom' | 'width'>,
  viewportWidth: number,
  viewportHeight: number,
  height: number,
): TooltipPosition {
  const width = Math.min(TOOLTIP_WIDTH, Math.max(0, viewportWidth - VIEWPORT_INSET * 2));
  const center = bounds.left + bounds.width / 2;
  const topSpace = bounds.top;
  const bottomSpace = viewportHeight - bounds.bottom;
  const side = topSpace >= height + TOOLTIP_GAP + VIEWPORT_INSET || topSpace >= bottomSpace
    ? 'top'
    : 'bottom';
  const preferredTop = side === 'top'
    ? bounds.top - height - TOOLTIP_GAP
    : bounds.bottom + TOOLTIP_GAP;

  return {
    left: Math.max(VIEWPORT_INSET, Math.min(center - width / 2, viewportWidth - VIEWPORT_INSET - width)),
    top: Math.max(VIEWPORT_INSET, Math.min(preferredTop, viewportHeight - height - VIEWPORT_INSET)),
    width,
    side,
  };
}
