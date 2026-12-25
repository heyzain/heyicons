import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import catalog from '@heyicons/core'
import search from '@heyicons/core/search'
import published from './published.json'

type Version = `${number}.${number}.${number}`
const compare = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true })
const dates: Partial<Record<Version, string>> = published
const releaseHeading = /^## (\d+\.\d+\.\d+)\s*$/m
const since = (slug: string) => search[slug as keyof typeof search].since

export function getReleases() {
  const changelog = readFileSync(resolve(process.cwd(), '../../packages/react/CHANGELOG.md'), 'utf8')
  const sections = changelog.split(releaseHeading)
  const releases = []

  for (let i = 1; i < sections.length; i += 2) {
    const version = sections[i] as Version
    const date = dates[version]
    if (!date) continue

    const notes = [...sections[i + 1].matchAll(/^- (.+(?:\r?\n[ \t]+[^\r\n]+)*)/gm)].map(
      ([, note]) => note.replace(/^(?:[0-9a-f]{7,40}): /, '').replace(/\r?\n\s+/g, ' '),
    )
    const variants = catalog.filter((item) => compare(since(item.slug), version) <= 0)
    const icons = variants.filter((item) => item.style === 'line')
    const added = icons.filter((item) => since(item.slug) === version)
    const groups = new Map<string, typeof added>()
    for (const item of added) {
      const group = groups.get(item.category) ?? []
      group.push(item)
      groups.set(item.category, group)
    }
    releases.push({ version, date, notes, icons, variants, added, groups })
  }

  return releases.sort((a, b) => compare(b.version, a.version))
}
