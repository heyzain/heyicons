import reactPackage from '../../../packages/react/package.json'
import search from '@heyicons/core/search'

const { version } = reactPackage

// New icons can appear in the gallery before their React release.
const versions = new Intl.Collator('en', { numeric: true })
const latest = Object.values(search).reduce(
  (current, { since }) => (versions.compare(since, current) > 0 ? since : current),
  version,
)
const preview = latest !== version
const releases = 'https://github.com/heyzain/heyicons/releases'

export const catalogVersion = preview ? latest + ' preview' : version
export const releaseUrl = preview ? releases : releases + '/tag/v' + version
