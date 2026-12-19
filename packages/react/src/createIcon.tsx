import { forwardRef, type ComponentPropsWithoutRef, type ReactElement } from 'react'

export type IconProps = Omit<ComponentPropsWithoutRef<'svg'>, 'children'> & {
  size?: number | string
}

export function createIcon(name: string, shapes: ReactElement) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
    { size = 24, color = 'currentColor', strokeWidth = 1.5, ...props }, ref
  ) {
    const labelled = props['aria-label'] || props['aria-labelledby']
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
        width={size} height={size} fill="none" color={color} stroke="currentColor"
        strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
        role={labelled ? 'img' : undefined} aria-hidden={labelled ? undefined : true}
        {...props} ref={ref}>
        {shapes}
      </svg>
    )
  })
  Icon.displayName = name
  return Icon
}
