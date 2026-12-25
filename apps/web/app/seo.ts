import type { Metadata } from 'next'
import { categoryCount, iconCount, variantCount } from './catalogCounts'

export const site = 'https://heyicons.vercel.app'

export const pages = {
  '/': [
    'Heyicons | Free React Icons and SVG Downloads',
    `Explore ${iconCount} open-source icons in five matching styles. Customize colors, sizes and strokes, copy React code or download SVGs for your next interface.`,
  ],
  '/icons': [
    'Icon Library | Heyicons',
    `Search ${variantCount} icon variants across ${categoryCount} categories. Preview all five styles, copy React or SVG code and download individual icons or a ZIP.`,
  ],
  '/changelog': [
    'Changelog | Heyicons',
    'See Heyicons release dates, new icons, and updates to the React package.',
  ],
  '/docs': [
    'Getting Started with React Icons | Heyicons',
    'Install @heyicons/react and render your first icon in React 18 or 19. Learn how named imports work with TypeScript and tree-shaking.',
  ],
  '/docs/styles': [
    'Five Icon Styles and React Imports | Heyicons',
    'Compare Line, Two Tone, Duotone Line, Solid and Duotone Solid icons. Switch styles using the matching React import path.',
  ],
  '/docs/customization': [
    'Icon Props and Accessibility | Heyicons',
    'Set icon size, stroke width and color with React props. Learn when to label a standalone SVG or an icon button for screen readers.',
  ],
  '/docs/agents': [
    'Use Heyicons with Codex and Claude Code | Heyicons',
    'Download agent instructions, find React icons by keyword and verify component names against the installed Heyicons package.',
  ],
  '/docs/svg': [
    'Download SVG and PNG Icons | Heyicons',
    'Use Heyicons without React. Copy inline SVGs, export PNG files, download multiple icons as a ZIP and review the MIT license terms.',
  ],
} as const

export function pageMetadata(path: keyof typeof pages): Metadata {
  const [title, description] = pages[path]
  const url = new URL(path, site).href
  const image = {
    url: site + '/heyicons-social.png',
    width: 1200,
    height: 630,
    alt: 'Heyicons mascot and a selection of rounded React and SVG icons',
  }
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: 'Heyicons',
      locale: 'en_US',
      url,
      title,
      description,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
