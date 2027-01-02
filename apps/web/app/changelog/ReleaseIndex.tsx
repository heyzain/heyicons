'use client'

import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getHash() {
  return window.location.hash.slice(1)
}

export default function ReleaseIndex({ versions }: { versions: string[] }) {
  const hash = useSyncExternalStore(subscribe, getHash, () => '')
  const active = versions.find((version) => `v${version}` === hash) ?? versions[0]

  return (
    <nav aria-label="Release history" className="changelog-index">
      {versions.map((version) => (
        <a key={version} href={`#v${version}`} aria-current={version === active ? 'location' : undefined}>
          v{version}
        </a>
      ))}
    </nav>
  )
}
