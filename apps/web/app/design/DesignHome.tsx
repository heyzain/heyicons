'use client'

import { useDesign } from './DesignShell'
import { CategoriesSection } from './components/CategoriesSection'
import { DeveloperExperienceSection } from './components/DeveloperExperienceSection'
import { EcosystemSection } from './components/EcosystemSection'
import { FaqSection } from './components/FaqSection'
import { HeroSection } from './components/HeroSection'
import { IconPlayground } from './components/IconPlayground'
import { OpenSourceSection } from './components/OpenSourceSection'
import { RealInterfacesSection } from './components/RealInterfacesSection'
import { RoamingMascot } from './components/RoamingMascot'
import { StylesSection } from './components/StylesSection'
import { ScrollReveal } from './components/ScrollReveal'

export function DesignHome() {
  const { theme, globalStyle, handleStyleChange, handleCopy, handleOpenDocs, handleNavigate, openPalette, copyReactionId } = useDesign();
  return (
    <>
      <main id="main-content" tabIndex={-1} className="min-w-0">
        <HeroSection
          globalStyle={globalStyle}
          onStyleChange={handleStyleChange}
          onOpenIcons={() => handleNavigate('icons')}
          onCopy={handleCopy}
        />

        <IconPlayground
          selectedStyle={globalStyle}
          theme={theme}
          onStyleChange={handleStyleChange}
          onCopy={handleCopy}
          onOpenIcons={() => handleNavigate('icons')}
          onOpenPalette={openPalette}
        />

        <StylesSection
          onExploreStyle={handleStyleChange}
          onCopy={handleCopy}
        />

        <CategoriesSection
          globalStyle={globalStyle}
          onOpenIcons={(category) => handleNavigate('icons', category)}
        />

        <RealInterfacesSection
          globalStyle={globalStyle}
          onStyleChange={handleStyleChange}
        />

        <DeveloperExperienceSection
          globalStyle={globalStyle}
          onCopy={handleCopy}
        />

        <EcosystemSection
          globalStyle={globalStyle}
          onCopy={handleCopy}
          onOpenDocs={handleOpenDocs}
        />

        <OpenSourceSection
          globalStyle={globalStyle}
          onOpenDocs={handleOpenDocs}
        />

        <FaqSection
          globalStyle={globalStyle}
          onOpenDocs={handleOpenDocs}
          onOpenChangeset={() => handleNavigate('changeset')}
        />
      </main>

      <ScrollReveal />

      {/* Single traveling interactive mascot docked across Hero, perches, and Footer */}
      <RoamingMascot
        globalStyle={globalStyle}
        onComboStyleShift={handleStyleChange}
        copyReactionId={copyReactionId}
      />
    </>
  )
}
