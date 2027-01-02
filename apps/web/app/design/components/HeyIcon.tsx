import type { IconProps } from '@heyicons/react'
import { component } from '../../families'
import { getVariant, type IconStyleId } from '../data/heyicons'

interface HeyIconProps extends IconProps {
  name: string
  variant?: IconStyleId
  animateStyle?: boolean
}

export function HeyIcon({ name, variant = 'line', size = 20, animateStyle = false, className, ...props }: HeyIconProps) {
  const item = getVariant(name, variant)
  if (!item) return null
  const Icon = component(item)
  return <Icon key={animateStyle ? variant : undefined} {...props} size={size}
    focusable="false" className={['hey-icon', animateStyle && 'hey-glyph-change', className].filter(Boolean).join(' ')} />
}

export function getIconSvgString(name: string, variant: IconStyleId = 'line', size = 24, color = 'currentColor', strokeWidth = 1.5) {
  const item = getVariant(name, variant)
  if (!item) return ''
  const safeColor = /^(?:#[a-f\d]{3,8}|[a-z]+)$/i.test(color) ? color : 'currentColor'
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" color="' + safeColor + '" fill="none" stroke="currentColor" stroke-width="' + strokeWidth + '" stroke-linecap="round" stroke-linejoin="round">' + item.geometry + '</svg>'
}
