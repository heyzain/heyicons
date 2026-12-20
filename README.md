# Heyicons

80 icons in five matching styles, with 400 SVG components for React 18 and 19. Each style uses the same component names, so you can switch styles by changing the import path.

## Install

```sh
npm install @heyicons/react
```

Use named imports in an ESM project. TypeScript declarations are included.

```tsx
import { HomeIcon, SearchIcon } from '@heyicons/react'
import { HomeIcon as ActiveHomeIcon } from '@heyicons/react/solid'

export function Toolbar({ active }: { active: boolean }) {
  const Home = active ? ActiveHomeIcon : HomeIcon
  return (
    <nav>
      <a href="/" aria-current={active ? 'page' : undefined}>
        <Home size={20} /> Home
      </a>
      <button type="button" aria-label="Search">
        <SearchIcon size={20} strokeWidth={1.75} />
      </button>
    </nav>
  )
}
```

## Styles

| Style | Import path |
| --- | --- |
| Line | `@heyicons/react` or `@heyicons/react/line` |
| Two Tone | `@heyicons/react/two-tone` |
| Duotone Line | `@heyicons/react/duotone-line` or `@heyicons/react/duotone` |
| Solid | `@heyicons/react/solid` |
| Duotone Solid | `@heyicons/react/duotone-solid` |

## Props and accessibility

- `size` sets width and height. It defaults to 24 and accepts numbers or CSS lengths such as `"1em"`.
- `color` defaults to `currentColor`, so icons follow the surrounding text color. The default `strokeWidth` is 1.5 for stroked paths.
- Pass SVG props such as `className`, `style` and a forwarded `ref` to the SVG element. Import `IconProps` as a type from `@heyicons/react`.
- Decorative icons are hidden from screen readers by default. Label the button when using an icon as its only content. For a standalone image, use `<HomeIcon aria-label="Home" />`.

## Develop locally

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js, usually http://localhost:3000. The React gallery lives in [apps/web](apps/web/app). Run `npm run build` to build the production site and refresh the offline preview.

## Add an icon

1. Read the [contributor rules](AGENTS.md) and [style guide](specs/style-guide.md). Start with a unique kebab-case SVG in `packages/icons/raw/line/<category>/`.
2. After line approval, add the same filename and category to the other four styles. Add search synonyms in `apps/web/app/Gallery.tsx`.
3. Run `npm run check:families` to generate the catalog, components and declarations, check matching exports and render the families. Review `preview/families.html` at small and large sizes in both themes.
4. Commit masters, generated sources and catalog together. Keep generated previews and tarballs local.

See the [generator](scripts/build-icons.mjs) and [shared SVG wrapper](packages/react/src/createIcon.tsx) for implementation details.

## Releases

Only `@heyicons/react` is distributed. Run `npm run changeset` for each user-facing change. Choose patch for visual fixes, minor for new icons and major for breaking changes. Commit the generated changeset with the change.

When preparing a release, run `npm run version-packages` once to consume pending changesets. Review the [changelog](packages/react/CHANGELOG.md), manifest and lockfile. Run `npm run build`, then `npm pack -w @heyicons/react`. Install the resulting tarball in a clean React app and verify imports. Check `npm publish -w @heyicons/react --dry-run --access public` before requesting owner approval for publication.

## License

[MIT](LICENSE) for personal and commercial use. Include the license notice with distributions.
