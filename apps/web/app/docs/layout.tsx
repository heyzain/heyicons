'use client'

import { usePathname } from 'next/navigation'
import Link from '../SiteLink'
import { ArrowLeftIcon, ArrowRightIcon, CodeIcon, LayersIcon, SettingsIcon, FileIcon, TerminalIcon } from '@heyicons/react'
import { catalogVersion } from '../catalogVersion'
import { VectorNode } from '../design/components/VectorNode'

const links = [
  { href: '/docs', label: 'Getting started', Icon: CodeIcon },
  { href: '/docs/styles', label: 'Icon styles', Icon: LayersIcon },
  { href: '/docs/customization', label: 'Props and accessibility', Icon: SettingsIcon },
  { href: '/docs/svg', label: 'SVG and downloads', Icon: FileIcon },
  { href: '/docs/agents', label: 'AI agents', Icon: TerminalIcon },
]

export default function Docs({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  return (
    <main id="main-content" tabIndex={-1} className="pb-20">
      <section className="border-b border-line bg-surface/60">
        <div className="ds-shell py-10 lg:py-12">
          <Link href="/" className="ds-button ds-button--quiet ds-button--sm mb-4 -ml-2.5"><ArrowLeftIcon size={16} /> Back to overview</Link>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div><p className="ds-page-title">Documentation<VectorNode variant="display" /></p>
            <p className="mt-3 max-w-xl text-body leading-relaxed text-muted">Set up Heyicons, find the right style, and use it in React, SVG or with your coding agent.</p></div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/icons" className="ds-button ds-button--primary ds-button--md">Browse icons <ArrowRightIcon size={16} /></Link>
              <Link href="/changelog" className="ds-button ds-button--secondary ds-button--md">Changelog</Link>
            </div>
          </div>
        </div>
      </section>
      <div className="ds-shell grid min-w-0 grid-cols-1 gap-8 pt-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <aside><nav aria-label="Documentation sections" className="flex gap-1.5 overflow-x-auto p-1 lg:sticky lg:top-24 lg:flex-col">
          {links.map(({ href, label, Icon }) => (
            <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}
              className={'flex shrink-0 items-center gap-2.5 rounded-control border px-3 py-2 text-sm ' + (path === href ? 'border-accent/45 bg-accent-soft text-accent' : 'border-transparent text-muted hover:bg-surface hover:text-ink')}>
              <Icon size={16} />{label}
            </Link>
          ))}
          <Link href="/changelog" className="mt-4 hidden rounded-panel border border-line bg-surface p-4 text-sm text-muted lg:block">Release history <span className="block font-mono text-ink">v{catalogVersion}</span></Link>
        </nav></aside>
        <article className="site design-reference guide design-docs min-w-0 rounded-dialog border border-line bg-surface p-6 sm:p-8">{children}</article>
      </div>
    </main>
  )
}
