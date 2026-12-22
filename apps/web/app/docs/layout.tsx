'use client'
import { usePathname } from 'next/navigation'
import Link from '../SiteLink'
export default function Docs({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  return (
    <main className="frame guide">
      <nav aria-label="Documentation">
        <strong>Documentation</strong>
        <Link aria-current={path === '/docs' ? 'page' : undefined} href="/docs">
          Getting started
        </Link>
        <Link aria-current={path === '/docs/styles' ? 'page' : undefined} href="/docs/styles">
          Icon styles
        </Link>
        <Link
          aria-current={path === '/docs/customization' ? 'page' : undefined}
          href="/docs/customization"
        >
          Props & accessibility
        </Link>
        <Link aria-current={path === '/docs/svg' ? 'page' : undefined} href="/docs/svg">
          SVG & downloads
        </Link>
        <Link aria-current={path === '/docs/agents' ? 'page' : undefined} href="/docs/agents">
          AI agents
        </Link>
      </nav>
      <article>{children}</article>
    </main>
  )
}
