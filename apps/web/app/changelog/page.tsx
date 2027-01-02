import Link from '../SiteLink'
import { VectorNode } from '../design/components/VectorNode'
import { ArrowLeftIcon, ArrowRightIcon, ExternalLinkIcon } from '@heyicons/react'
import ReleaseIcons from './ReleaseIcons'
import ReleaseIndex from './ReleaseIndex'
import { pageMetadata } from '../seo'
import { getReleases } from './releases'
import './changelog.css'

export const metadata = pageMetadata('/changelog')

const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

export default function Changelog() {
  const releases = getReleases()

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="border-b border-line bg-surface/60">
        <div className="ds-shell py-10 lg:py-12">
          <Link href="/" className="ds-button ds-button--quiet ds-button--sm mb-4 -ml-2.5">
            <ArrowLeftIcon size={16} /> Back to overview
          </Link>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="ds-page-title">Changelog<VectorNode variant="display" /></h1>
              <p className="mt-3 max-w-xl text-body leading-relaxed text-muted">
                New icons and updates to the Heyicons React package.
              </p>
            </div>
            <Link href="/icons" className="ds-button ds-button--primary ds-button--md self-start lg:self-auto">
              Browse icons <ArrowRightIcon size={16} />
            </Link>
          </div>
        </div>
      </section>
      <div className="ds-shell changelog-content">
        <div className="changelog-layout">
          <ReleaseIndex versions={releases.map(({ version }) => version)} />
          <div className="changelog-releases">
            {releases.map(({ version, date, notes, icons, variants, added, groups }, index) => (
              <article key={version} id={`v${version}`} aria-labelledby={`release-${version}`}>
                <div className="changelog-heading">
                  <h2 id={`release-${version}`}>v{version}</h2>
                  {index === 0 && <span className="changelog-latest">Latest</span>}
                  <time dateTime={date} title="Published on npm">{dateFormat.format(new Date(date))}</time>
                </div>
                <p className="changelog-counts">{icons.length} icons · {variants.length} variants</p>
                <ul className="changelog-notes">
                  {notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
                {added.length > 0 && <ReleaseIcons version={version} groups={groups} />}
                <div className="changelog-links">
                  <a href={`https://github.com/heyzain/heyicons/releases/tag/v${version}`} aria-label={`GitHub release v${version}`}>
                    GitHub release <ExternalLinkIcon size={14} aria-hidden="true" />
                  </a>
                  <a href={`https://www.npmjs.com/package/@heyicons/react/v/${version}`} aria-label={`npm package v${version}`}>
                    npm package <ExternalLinkIcon size={14} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
