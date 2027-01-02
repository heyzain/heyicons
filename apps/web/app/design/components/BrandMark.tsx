import { BRAND_MARK } from '../data/brandMark';

interface BrandMarkProps {
  size?: number;
  monochrome?: boolean;
  framed?: boolean;
  className?: string;
}

/** Official Wave Mark: a flat, expressive hand with transparent eye cutouts. */
export function BrandMark({
  size = BRAND_MARK.sizes.compact,
  monochrome = false,
  framed = false,
  className = '',
}: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={BRAND_MARK.viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      data-brand-mark="wave"
      aria-hidden="true"
      focusable="false"
    >
      {framed && <rect width="24" height="24" rx={BRAND_MARK.frame.radius} className="fill-ink" />}
      <g transform={framed ? BRAND_MARK.frame.transform : undefined}>
        <path
          d={BRAND_MARK.path}
          fillRule="evenodd"
          fill={framed ? undefined : 'currentColor'}
          className={framed ? 'fill-surface' : undefined}
        />
        <circle
          {...BRAND_MARK.node}
          fill={monochrome && !framed ? 'currentColor' : undefined}
          className={monochrome ? (framed ? 'fill-surface' : undefined) : 'hey-brand-dot fill-accent'}
        />
      </g>
    </svg>
  );
}
