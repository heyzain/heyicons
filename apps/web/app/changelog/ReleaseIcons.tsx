import type { Item } from '../families'
import { component, label } from '../families'
import Link from '../SiteLink'

function IconTiles({ items }: { items: Item[] }) {
  return (
    <ul className="changelog-icons">
      {items.map((item) => {
        const Icon = component(item)
        return (
          <li key={item.slug} title={item.name}>
            <Icon size={26} aria-hidden="true" />
            <span>{label(item.slug)}</span>
          </li>
        )
      })}
    </ul>
  )
}

export default function ReleaseIcons({
  version,
  groups,
}: {
  version: string
  groups: Map<string, Item[]>
}) {
  const categories = [...groups].sort(([a], [b]) => a.localeCompare(b))
  const all = categories.flatMap(([, items]) => items)
  // Show a cross-section of categories before filling any remaining preview slots.
  const firstByCategory = categories.map(([, items]) => items[0])
  const featured = [...new Set([...firstByCategory, ...all])].slice(0, 6)
  const remainingCount = all.length - featured.length

  return (
    <section className="changelog-preview" aria-labelledby={`icons-${version}`}>
      <div className="changelog-preview-heading">
        <h3 id={`icons-${version}`}>New icons <span>· {all.length}</span></h3>
        <Link href="/icons">Explore all styles</Link>
      </div>
      <IconTiles items={featured} />
      {remainingCount > 0 && (
        <details>
          <summary>Show {remainingCount} more icons</summary>
          {categories.map(([category, items]) => {
            const remaining = items.filter((item) => !featured.includes(item))
            if (remaining.length === 0) return null
            return (
              <section key={category}>
                <h4>{label(category)}</h4>
                <IconTiles items={remaining} />
              </section>
            )
          })}
        </details>
      )}
    </section>
  )
}
