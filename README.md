# heyicons

A private line icon library for React 18+ with a local Next.js catalog. The package name is provisional until the npm scope is secured.

[Project blueprint and contributor guidelines](AGENTS.md)

## Run the React app

Open the repository root in VS Code. Use Node 24 and npm. For a fresh checkout run `npm ci` once, then start development from the root.

```sh
npm run dev
```

Open the Local URL printed by Next.js (usually http://localhost:3000). Keep the terminal open. Press Ctrl+C to stop.

## Read the code

1. Start with `apps/web/app/page.tsx` and `Gallery.tsx` for the Next.js interface.
2. Follow `packages/icons/raw/line/interface/home.svg` through `scripts/build-icons.mjs` to `packages/react/src/components/HomeIcon.tsx`.
3. Read `packages/react/src/createIcon.tsx` for shared props and `packages/react/src/index.ts` for public exports.
4. Run `npm run build` for the production site and the offline React bundle. The HTML preview is generated and does not update live.

## Install locally

Run `npm pack -w @heyicons/react` from this root. From a separate React project run `npm install /path/to/heyicons-react-0.1.0.tgz` using the generated file's full path.

```tsx
import { HomeIcon } from '@heyicons/react'

export function HomeLink() {
  return <a href="/" aria-label="Home"><HomeIcon size={24} /></a>
}
```

The default and /line entry points export the same components. Use size, strokeWidth, color, className, native SVG props and SVG refs. Defaults are 24, 1.5 and currentColor. Icons are decorative unless labelled.

## Authoring

1. Read [the style guide](specs/style-guide.md). Add a lowercase kebab-case master to packages/icons/raw/line/<category>/. Use a unique slug across all line categories.
2. Run `npm run build:icons` to regenerate packages/core/catalog.json, packages/react/src/components, the barrel and compiled package. Never edit generated files by hand.
3. Run `npm run build` to refresh apps/web and the standalone preview. Check 16, 24 and 48 px in both themes. Check the downloaded SVG against the master.
4. Commit the master, generated source and catalog together. Repack before testing in another app.

## Workspace map

- packages/icons holds SVG masters. Line contains 24 icons. All 24 icons also support two-tone, duotone-line, solid and duotone-solid. Use the same component name with the matching subpath. The duotone alias selects duotone-line.
- packages/core holds shared geometry and metadata. The gallery derives category names from folder names.
- packages/react contains the typed factory and individually importable named exports.
- apps/web uses Next.js, React, TypeScript and Tailwind utilities with custom CSS. Gallery.tsx is shared with the offline build.
- scripts contains the generator and offline builder.

## Release checklist

Keep the workspace private until name rights, npm organization access and licensing are confirmed. Review the React tarball contents and test it in a clean app. Only the React package is intended for the first public release. Update the version, installation examples and changelog before release. Publish and deploy separately with owner approval.
Run `npm run check:families` before release to check matching exports and generate `preview/families.html` for side-by-side review.
