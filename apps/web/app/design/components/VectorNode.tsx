interface VectorNodeProps {
  /** Use inline sizing for headline end-marks or fixed px size for UI anchors */
  variant?: 'display' | 'heading' | 'mark';
  className?: string;
}

/**
 * The signature Heyicons circular vector anchor node, extracted directly
 * from the upper-right dot of the Heyicons geometric glyph.
 * Used deliberately as a quiet brand thread across headlines, active links,
 * and icon selection anchors.
 */
export function VectorNode({ variant = 'heading', className = '' }: VectorNodeProps) {
  if (variant === 'display') {
    return (
      <span
        aria-hidden="true"
        className={`ml-1.5 inline-block h-[0.2em] w-[0.2em] translate-y-[-0.04em] rounded-full bg-accent align-baseline ${className}`}
      />
    );
  }

  if (variant === 'mark') {
    return (
      <span
        aria-hidden="true"
        className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`ml-1 inline-block h-[0.22em] w-[0.22em] translate-y-[-0.02em] rounded-full bg-accent align-baseline ${className}`}
    />
  );
}

/**
 * Subtle precision crop-mark crosshair rendered at drafting canvas corners.
 */
export function CornerMarks({ className = '' }: { className?: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -left-2 -top-2 h-2.5 w-2.5 rounded-tl-[4px] border-l border-t border-line-strong/80 ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-2 -top-2 h-2.5 w-2.5 rounded-tr-[4px] border-r border-t border-line-strong/80 ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-2 -left-2 h-2.5 w-2.5 rounded-bl-[4px] border-b border-l border-line-strong/80 ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-2 -right-2 h-2.5 w-2.5 rounded-br-[4px] border-b border-r border-line-strong/80 ${className}`}
      />
    </>
  );
}
