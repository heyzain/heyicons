import Link from '../../SiteLink'
import { pageMetadata } from '../../seo'
export const metadata = pageMetadata('/docs/svg')
export default function Svg() {
  return (
    <>
      <h1>SVG &amp; downloads</h1>
      <p>You can use the icons without React or npm.</p>
      <h2>Export an icon</h2>
      <ol>
        <li>
          Open the <Link href="/icons">icon library</Link> and choose a style.
        </li>
        <li>Pick an icon, then adjust its size, stroke and color.</li>
        <li>
          Choose Copy SVG for inline markup, SVG for an editable vector or PNG for a raster image at the
          selected size.
        </li>
      </ol>
      <h2>Download multiple SVGs</h2>
      <p>
        Choose Select multiple and pick icons. Download ZIP exports your selection in the current style.
        Changing styles clears your selection.
      </p>
      <h2>License</h2>
      <p>
        Personal and commercial use are allowed. Include the{' '}
        <a href="https://github.com/heyzain/heyicons/blob/main/LICENSE">MIT license notice</a> with
        distributions.
      </p>
    </>
  )
}
