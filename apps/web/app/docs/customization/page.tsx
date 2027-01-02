import { DocsCode } from '../DocsExamples'
import { pageMetadata } from '../../seo'
export const metadata = pageMetadata('/docs/customization')
export default function Props() {
  return (
    <>
      <h1>Props &amp; accessibility</h1>
      <p>
        All components forward refs to the SVG element. Import the IconProps type from @heyicons/react to
        type your own wrappers.
      </p>
      <dl>
        {[
          ['size', 'Defaults to 24. Pass a number or CSS length such as 1em.'],
          ['color', 'Defaults to currentColor and follows the surrounding text.'],
          [
            'strokeWidth',
            'Defaults to 1.5. This affects stroked paths. Filled shapes keep their geometry.',
          ],
          ['className', 'Apply your own CSS classes to the SVG.'],
        ].map(([p, t]) => (
          <div key={p}>
            <dt>
              <code>{p}</code>
            </dt>
            <dd>{t}</dd>
          </div>
        ))}
      </dl>
      <h2>Accessible labels</h2>
      <p>
        Decorative icons are hidden from screen readers. Label the button for an icon-only action. Label
        the icon itself when it conveys meaning on its own.
      </p>
      <DocsCode
        label="Accessible labels example"
        code={`import { SearchIcon, WarningIcon } from '@heyicons/react'

<button aria-label="Search">
  <SearchIcon size={18} />
</button>

<WarningIcon aria-label="Warning" color="#ed5425" />`}
      />
    </>
  )
}
