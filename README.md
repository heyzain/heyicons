# Heyicons

120 icons in five matching styles, with 600 SVG components for React 18 and 19. Each style uses the same component names, so you can switch styles by changing the import path.

[Website](https://heyicons.vercel.app/) | [Browse icons](https://heyicons.vercel.app/icons) | [React setup](https://heyicons.vercel.app/docs) | [Style guide](https://heyicons.vercel.app/docs/styles)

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

## Codex and Claude Code

Run this optional command in your app to install the [Heyicons skill](https://heyicons.vercel.app/docs/agents) for both assistants. It helps them find [icon names](https://heyicons.vercel.app/icons.json) and verify imports against your installed package.

```sh
npx --yes skills@1.12.2 add heyzain/heyicons --skill heyicons -a codex claude-code --copy -y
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

## Project guides

[Roadmap](specs/roadmap.md) | [Contributing](CONTRIBUTING.md) | [Release checklist](specs/release-process.md)

## Develop locally

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js, usually http://localhost:3000. The React gallery lives in [apps/web](apps/web/app). Run `npm run build` to build the production site and refresh the offline preview.

## Add an icon

1. Read the [contributor rules](AGENTS.md) and [style guide](specs/style-guide.md). Start with a unique kebab-case SVG in `packages/icons/raw/line/<category>/`.
2. After line approval, add the same filename and category to the other four styles. Add search synonyms in `packages/core/search.json`.
3. Run `npm run check:families` to generate the catalog, components and declarations, check matching exports and render the families. Review `preview/families.html` at small and large sizes in both themes.
4. Commit masters, generated sources and catalog together. Keep generated previews and tarballs local.

See the [generator](scripts/build-icons.mjs) and [shared SVG wrapper](packages/react/src/createIcon.tsx) for implementation details.

## Releases

See the [release checklist](specs/release-process.md) and [React changelog](packages/react/CHANGELOG.md).

## License

[MIT](LICENSE) for personal and commercial use. Include the license notice with distributions.
