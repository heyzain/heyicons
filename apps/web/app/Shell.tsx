'use client'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from './SiteLink'
import { MoonIcon, SunIcon, ExternalLinkIcon } from '@heyicons/react'
import { Install } from './Copy'
import Mascot from './Mascot'
import { Theme } from './theme'
const repo = 'https://github.com/heyzain/heyicons'
function Brand() {
  return (
    <Link className="wordmark" href="/" aria-label="Heyicons home">
      <Mascot />
      heyicons
    </Link>
  )
}
export default function Shell({ children }: { children: React.ReactNode }) {
  const route = usePathname()
  const [dark, set] = useState(false)
  useEffect(() => {
    set(localStorage.getItem('hey-theme') === 'dark')
  }, [])
  return (
    <Theme.Provider value={dark}>
      <div className={'site' + (dark ? ' dark' : '')}>
        <header className="mast">
          <div className="frame">
            <Brand />
            <nav aria-label="Primary">
              {[
                ['/', 'Home'],
                ['/icons', 'Icons'],
                ['/docs', 'Docs'],
              ].map(([href, title]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={
                    route === href || (href === '/docs' && route.startsWith('/docs/'))
                      ? 'page'
                      : undefined
                  }
                >
                  {title}
                </Link>
              ))}
              <a href={repo}>
                GitHub <ExternalLinkIcon size={14} />
              </a>
            </nav>
            <button
              className="mode"
              aria-label="Toggle dark mode"
              aria-pressed={dark}
              onClick={() => {
                set(!dark)
                localStorage.setItem('hey-theme', dark ? 'light' : 'dark')
              }}
            >
              {dark ? <SunIcon size={20} /> : <MoonIcon size={20} />}
            </button>
            <Install key={route} compact />
          </div>
        </header>
        {children}
        <footer className="frame bottom">
          <Brand />
          <a href={repo + '/blob/main/LICENSE'}>MIT License</a>
          <Link href="/changelog" aria-current={route === '/changelog' ? 'page' : undefined}>Changelog</Link>
          <a href="https://www.npmjs.com/package/@heyicons/react">npm</a>
          <Link href="/docs">Documentation</Link>
        </footer>
      </div>
    </Theme.Provider>
  )
}
