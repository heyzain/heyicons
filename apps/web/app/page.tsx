import Link from './SiteLink'
import { iconCount, variantCount } from './catalogCounts'
import { catalogVersion, releaseUrl } from './catalogVersion'
import {
  ArrowRightIcon,
  ArrowDownIcon,
  StarIcon,
  HeartIcon,
  SendIcon,
  CameraIcon,
  BellIcon,
  BookmarkIcon,
} from '@heyicons/react'
import { Install, SkillInstall, Snippet } from './Copy'
import Examples from './Examples'
import { Explore, Questions } from './Explore'
import Showcase from './Showcase'
import { pageMetadata, site } from './seo'
export const metadata = {
  ...pageMetadata('/'),
  verification: { google: 'PGAK_ncQ7EvPBszqYD5YNNVVLRr4uRnqMaJ30gUU0gc' },
}
export default function Home() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Heyicons',
            url: site + '/',
            inLanguage: 'en',
            description: metadata.description,
          }),
        }}
      />
      <div className="hero">
        <div className="frame">
          <div aria-hidden="true" className="floaters">
            {[StarIcon, CameraIcon, HeartIcon, SendIcon, BellIcon, BookmarkIcon].map((Icon, i) => (
              <div key={i}>
                <Icon size="51%" strokeWidth={1.65} />
              </div>
            ))}
          </div>
          <a className="release" href={releaseUrl}>
            <i />
            v{catalogVersion} <span /> MIT licensed <ArrowRightIcon size={14} />
          </a>
          <h1>
            Icons with character<em>.</em>
          </h1>
          <p>
            {iconCount} rounded icons in five matching styles.
            <br />
            Made for React. Ready to use as SVG.
          </p>
          <div className="actions">
            <Install />
            <Link className="cta" href="/icons">
              Browse icons <ArrowRightIcon size={18} />
            </Link>
          </div>
          <a className="skill-jump" href="#agent-skill">
            New skill for Codex and Claude Code <ArrowDownIcon size={15} />
          </a>
        </div>
      </div>
      <Showcase variantCount={variantCount} />
      <section id="agent-skill" className="frame agent-panel" aria-labelledby="agent-title">
        <div>
          <h2 id="agent-title">
            Heyicons for Codex
            <br />
            and Claude Code<em>.</em>
          </h2>
          <p>
            Give your agent the Heyicons skill to find icons by name, switch styles and check imports
            against your installed version.
          </p>
          <Link href="/docs/agents">
            Read the setup guide <ArrowRightIcon size={16} />
          </Link>
        </div>
        <SkillInstall />
      </section>
      <Examples />
      <Explore />
      <div className="frame example">
        <div>
          <h2>From icon to interface.</h2>
          <p>Import a single component. It inherits your text color and accepts standard SVG props.</p>
          <Link href="/docs">
            Read the docs <ArrowRightIcon size={17} />
          </Link>
        </div>
        <div className="sample">
          <div>
            <span>
              <ArrowDownIcon size={19} /> Download
            </span>
          </div>
          <Snippet
            text={`import { ArrowDownIcon } from '@heyicons/react'

<button>
  <ArrowDownIcon size={19} /> Download
</button>`}
          />
        </div>
      </div>
      <Questions />
    </main>
  )
}
