import catalog from '@heyicons/core'

export const iconCount = new Set(catalog.map((item) => item.slug)).size
export const variantCount = catalog.length
export const categoryCount = new Set(catalog.map((item) => item.category)).size
