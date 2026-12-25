import { ExternalLinkIcon } from '@heyicons/react'
import ReleaseIcons from './ReleaseIcons'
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
    <main className="frame changelog">
      <div className="changelog-intro">
        <h1>Changelog<em>.</em></h1>
        <p>New icons and updates to the Heyicons React package.</p>
      </div>
      <div className="changelog-layout">
        <nav aria-label="Release history" className="changelog-index">
          {releases.map(({ version }) => (
            <a key={version} href={`#v${version}`}>v{version}</a>
          ))}
        </nav>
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
    </main>
  )
}
