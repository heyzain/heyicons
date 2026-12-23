import Link from './SiteLink'
import { ArrowRightIcon, PlusIcon } from '@heyicons/react'
import catalog from '@heyicons/core'
import { component, label } from './families'
import Mascot from './Mascot'

const categories = [...new Set(catalog.map((item) => item.category))]
const questions = [
  [
    'Can I use Heyicons in commercial work?',
    'Yes. Heyicons is MIT licensed. Include the copyright and permission notice when distributing the icons or a substantial portion of the library.',
  ],
  [
    'Can I use the icons without React?',
    'Yes. Open the icon library to copy inline SVG or download SVG and PNG files. Select multiple icons to export a ZIP of SVGs.',
  ],
  [
    'How do I switch styles?',
    'Keep the component name and change the import path. For example, import HomeIcon from @heyicons/react/solid for a filled home. The default is Line.',
  ],
  [
    'Which React versions are supported?',
    'The published package supports React 18 and 19. It includes TypeScript declarations and forwards refs to the SVG element.',
  ],
  [
    'Can I use Heyicons with Codex or Claude Code?',
    <>
      Yes. The Heyicons skill helps both agents find icons and verify imports against your installed
      version of @heyicons/react. <Link href="/docs/agents">Install the skill</Link>
    </>,
  ],
  [
    'Is there a Figma library?',
    <>
      A Figma library is planned. For now, download SVGs from the{' '}
      <Link href="/icons">icon library</Link> and drag them onto your Figma canvas.
    </>,
  ],
] as const
export function Explore() {
  return (
    <section className="frame explore">
      <h2>Browse by category.</h2>
      <p>Find the right icons for the screen you are building.</p>
      <div className="groups">
        {categories.map((c) => {
          const items = catalog.filter((item) => item.style === 'line' && item.category === c)
          return (
            <Link key={c} href={'/icons?category=' + c}>
              <div>
                {items.slice(0, 3).map((item) => {
                  const Icon = component(item)
                  return <Icon key={item.slug} size={23} />
                })}
                <ArrowRightIcon size={17} />
              </div>
              <b>{label(c)}</b>
              <span>{items.length}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
export function Questions() {
  return (
    <>
      <section className="frame questions">
        <div>
          <h2>Good to know.</h2>
          <Link href="/docs">
            Read the docs <ArrowRightIcon size={16} />
          </Link>
        </div>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <PlusIcon size={20} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="frame signoff">
        <Mascot />
        <h2>Say hey to your next icon.</h2>
        <Link className="cta" href="/icons">
          Find icons <ArrowRightIcon size={18} />
        </Link>
      </section>
    </>
  )
}
