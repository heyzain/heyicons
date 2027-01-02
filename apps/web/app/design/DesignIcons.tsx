'use client'

import { useSearchParams } from 'next/navigation'
import { useDesign } from './DesignShell'
import { IconsPage } from './components/IconsPage'

export function DesignIcons() {
  const { globalStyle, handleStyleChange, handleCopy, handleNavigate, openPalette } = useDesign()
  const category = useSearchParams().get('category') ?? ''

  return (
    <main id="main-content" tabIndex={-1} className="min-w-0 animate-page-enter">
      <IconsPage
        key={category}
        initialCategory={category}
        globalStyle={globalStyle}
        onStyleChange={handleStyleChange}
        onCopy={handleCopy}
        onOpenPalette={openPalette}
        onBackHome={() => handleNavigate('home')}
      />
    </main>
  )
}
