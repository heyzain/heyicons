import catalog from '@heyicons/core'
import search from '@heyicons/core/search'
import { label, type Item } from '../../families'

export type IconStyleId = Item['style']
export type IconCategory = string
export type HeyIconDefinition = Pick<Item, 'name' | 'slug'> & { id: string; category: string; keywords: string[] }
export interface IconStyleMeta {
  id: IconStyleId
  name: string
  importPath: string
  shortDesc: string
  description: string
  specLabel: string
  defaultStrokeWidth: number
  featuredIcons: string[]
}
export const ICON_STYLES: IconStyleMeta[] = [
  { id: 'line', name: 'Line', importPath: '@heyicons/react/line', shortDesc: 'Rounded outlines', description: 'Balanced outlines for navigation, controls and dense interfaces.', specLabel: '1.5px default stroke', defaultStrokeWidth: 1.5, featuredIcons: ['Home', 'Search', 'Settings', 'Layers', 'Bookmark'] },
  { id: 'two-tone', name: 'Two Tone', importPath: '@heyicons/react/two-tone', shortDesc: 'Two outline tones', description: 'A muted secondary stroke separates meaningful details.', specLabel: 'Primary and secondary strokes', defaultStrokeWidth: 1.5, featuredIcons: ['Bell', 'Terminal', 'Heart', 'Lock', 'Mail'] },
  { id: 'duotone-line', name: 'Duotone Line', importPath: '@heyicons/react/duotone-line', shortDesc: 'Outline with tonal fill', description: 'Rounded outlines and translucent fills give icons depth.', specLabel: 'Outline and tonal fill', defaultStrokeWidth: 1.5, featuredIcons: ['Globe', 'Calendar', 'Cloud', 'Database', 'CreditCard'] },
  { id: 'solid', name: 'Solid', importPath: '@heyicons/react/solid', shortDesc: 'Filled silhouettes', description: 'Defined by their silhouettes and transparent details, ideal for active controls.', specLabel: 'Filled geometry', defaultStrokeWidth: 0, featuredIcons: ['Star', 'ShoppingCart', 'Folder', 'Mail', 'Play'] },
  { id: 'duotone-solid', name: 'Duotone Solid', importPath: '@heyicons/react/duotone-solid', shortDesc: 'Layered filled silhouettes', description: 'Soft filled surfaces emphasize the details that identify each icon.', specLabel: 'Primary and secondary fills', defaultStrokeWidth: 0, featuredIcons: ['Camera', 'Clock', 'Package', 'Tag', 'User'] },
]

export const HEYICONS_DATA: HeyIconDefinition[] = catalog.filter((icon) => icon.style === 'line').map((icon) => ({
  id: icon.slug, name: icon.name, slug: icon.slug, category: label(icon.category),
  keywords: search[icon.slug as keyof typeof search]?.keywords.split(/,\s*|\s+/).filter(Boolean) ?? [],
}))
export const ICON_CATEGORIES = ['All', ...new Set(HEYICONS_DATA.map((icon) => icon.category))]
const byName = new Map(HEYICONS_DATA.flatMap((icon) => [[icon.slug, icon], [icon.name.toLowerCase(), icon], [icon.name.slice(0, -4).toLowerCase(), icon]] as const))
const byStyle = new Map(catalog.map((icon) => [icon.style + '/' + icon.slug, icon]))
export function getIconByName(name: string) { return byName.get(name.toLowerCase()) }
export function getVariant(name: string, style: IconStyleId) {
  const icon = getIconByName(name)
  return icon ? byStyle.get(style + '/' + icon.slug) : undefined
}
