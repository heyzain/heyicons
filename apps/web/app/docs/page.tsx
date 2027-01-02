import Link from '../SiteLink'
import { DocsCode, DocsInstall } from './DocsExamples'
import { pageMetadata } from '../seo'
export const metadata = pageMetadata('/docs')
export default function Docs() {
  return (
    <>
      <h1>Getting started</h1>
      <p>
        Heyicons works with React 18 and 19. The package includes TypeScript declarations for all five
        styles.
      </p>
      <h2>Install the package</h2>
      <p>Run this in your React project directory.</p>
      <DocsInstall />
      <h2>Render your first icon</h2>
      <DocsCode
        label="HomeLink.tsx"
        code={`import { HomeIcon } from '@heyicons/react'

export function HomeLink() {
  return <a href="/"><HomeIcon size={20} /> Home</a>
}`}
      />
      <p>Line is the default. Use named imports so your bundler can remove unused icons.</p>
      <Link href="/docs/styles">Explore the five styles &rarr;</Link>
    </>
  )
}
