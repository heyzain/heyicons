interface OpticalDividerProps {
  /** Subtle architectural label printed quietly beside the left crosshair */
  index?: string;
}

/**
 * Swiss drafting-manual horizontal divider carrying tiny crosshair
 * registration marks aligned to the page container edges.
 */
export function OpticalDivider({ index }: OpticalDividerProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-10 h-0 w-full select-none"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 lg:px-8">
        {/* Left registration crosshair */}
        <span className="relative -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5">
          <svg
            width="11"
            height="11"
            viewBox="0 0 11 11"
            fill="none"
            className="text-line-strong"
          >
            <path
              d="M5.5 0.5V10.5M0.5 5.5H10.5"
              stroke="currentColor"
              strokeWidth="1"
            />
          </svg>
          {index && (
            <span className="hidden bg-canvas px-1 font-mono text-meta tracking-wider text-dim/75 sm:inline">
              {index}
            </span>
          )}
        </span>

        {/* Center vermilion micro-node */}
        <span className="h-1 w-1 -translate-y-1/2 rounded-full bg-accent/45" />

        {/* Right registration crosshair */}
        <span className="relative translate-x-1/2 -translate-y-1/2">
          <svg
            width="11"
            height="11"
            viewBox="0 0 11 11"
            fill="none"
            className="text-line-strong"
          >
            <path
              d="M5.5 0.5V10.5M0.5 5.5H10.5"
              stroke="currentColor"
              strokeWidth="1"
            />
          </svg>
        </span>
      </div>
    </div>
  );
}
