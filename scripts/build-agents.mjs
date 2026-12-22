import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import rows from '../packages/core/catalog.json' with { type: 'json' }
import search from '../packages/core/search.json' with { type: 'json' }
import pkg from '../packages/react/package.json' with { type: 'json' }

const imports = {}
const icons = rows
  .filter((row) => row.style === 'line')
  .map(({ slug, name, category }) => {
    const entry = search[slug]
    assert(
      entry?.keywords?.trim() && /^\d+\.\d+\.\d+$/.test(entry.since),
      'Check search metadata for ' + slug,
    )
    return { slug, name, category, keywords: entry.keywords.split(/\s+/), since: entry.since }
  })
assert.deepEqual(Object.keys(search).sort(), icons.map((icon) => icon.slug).sort())
const names = icons.map((icon) => icon.name).sort()
for (const style of new Set(rows.map((row) => row.style))) {
  const path = pkg.name + '/' + style
  assert.deepEqual(Object.keys(await import(path)).sort(), names, path)
  imports[style] = path
}
assert.deepEqual(Object.keys(await import(pkg.name)).sort(), names)
assert(names.includes('HomeIcon') && !names.includes('Home'))

const catalog = { package: pkg.name, version: pkg.version, imports, icons }
const write = (file, text) => writeFileSync('apps/web/public/' + file, text)
write('icons.json', JSON.stringify(catalog, null, 2) + '\n')
const skill = readFileSync('skills/heyicons/SKILL.md', 'utf8').replaceAll('\r\n', '\n')
write('SKILL.md', skill)
assert(skill.startsWith('---\n') && skill.includes('HomeIcon'))
console.log('Verified', names.length, 'agent catalog names against all style exports')
