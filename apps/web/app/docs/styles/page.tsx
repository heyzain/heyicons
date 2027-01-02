import { families, label } from '../../families'
import { DocsCode } from '../DocsExamples'
import { pageMetadata } from '../../seo'
export const metadata = pageMetadata('/docs/styles')
export default function Styles() {
  return (
    <>
      <h1>Icon styles</h1>
      <p>
        Keep the same component name and change the import path. The default export path also works as
        /line. The /duotone alias selects Duotone Line.
      </p>
      {Object.entries(families).map(([style, { HomeIcon }]) => (
        <div key={style}>
          <h2>
            <HomeIcon size={29} /> {label(style)}
          </h2>
          <DocsCode
            label={label(style) + ' import'}
            code={"import { HomeIcon } from '@heyicons/react/" + style + "'"}
          />
        </div>
      ))}
    </>
  )
}
