# Heyicons — Project Blueprint & Guidelines

Follow this blueprint across the monorepo. Heyicons is a free, open-source React + TypeScript icon library inspired by Hugeicons. Create original artwork and use automated SVG-to-component generation. Focus on line icons first.

## 1. Golden Set and pipeline

1. Preserve the visual language of the ten Golden Set icons — `home`, `search`, `user`, `settings`, `folder`, `bell`, `plus`, `arrow-right`, `edit`, `clock`. Use them to check straight lines, curves, diagonals and organic forms.
2. Keep the shared wrapper, generator and preview website aligned with the same ten masters.
3. Add masters under `packages/icons/raw/<variant>/<category>/`. Line is primary. Study 02 also provides two-tone, duotone-line, solid and duotone-solid for home, bell, camera and bag. Run `npm run build:icons` to regenerate typed components, exports and metadata. Run `npm run build` to refresh the website and offline preview. Edit masters and generators directly and leave generated files to the build.

## 2. Package and imports

Use one tree-shakable install, `@heyicons/react`. The unscoped fallback is `heyicons-react`. Keep line as the default. Use separate subpath exports so consumers can avoid unused styles. Keep component names identical across variants. Switching styles should require changing only the import path.

Each line below is an independent usage example.

```tsx
import { HomeIcon, SearchIcon } from '@heyicons/react'
import { HomeIcon } from '@heyicons/react/line'

// Variant entry points
import { HomeIcon } from '@heyicons/react/duotone'
import { HomeIcon } from '@heyicons/react/solid'
```

## 3. Naming and geometry

- Use kebab-case SVG names such as `home.svg`, `arrow-right.svg` and `bell-notification.svg`.
- Use PascalCase with the Icon suffix, such as `HomeIcon`, `ArrowRightIcon` and `BellNotificationIcon`.
- Follow [the style guide](specs/style-guide.md) for optical padding, geometry and stroke. Use `viewBox="0 0 24 24"`, 2px safe padding and `currentColor` without hardcoded colors. Line icons use no fill, 1.5 stroke and round caps and joins.

## 4. Technical and npm standards

- Set `"files": ["dist"]` and `"sideEffects": false` in the React package. Ship compiled JavaScript and TypeScript declarations (`.d.ts`). Exclude raw SVGs and development sources.
- Declare `react` and `react-dom` as peer dependencies in the library. Keep them out of runtime dependencies.
- Keep `packages/react/src/createIcon.tsx` strictly typed with `size`, `color`, `strokeWidth`, `className` and a forwarded SVG `ref`.
- Prioritize the standalone npm package as the canonical distribution. A shadcn JSON registry is optional later.

## 5. Versioning and maintenance

- `0.1.0` is for internal seed testing. Target `1.0.0` for the first public release once 80–120 core UI icons are complete.
- Patch (`1.0.x`) for visual refinements, stroke corrections and bug fixes.
- Minor (`1.x.0`) for new icons and other backward-compatible additions.
- Major (`x.0.0`) for icon renames, removals and breaking prop changes.
- Use Changesets (`@changesets/cli`) for automated monorepo versioning and `CHANGELOG.md` updates.

## 6. Repository and licensing

Target a public GitHub repository and the MIT License for free personal and commercial use. Include the MIT copyright and permission notices with distributions. If brand logos are added, include a separate README section explaining that trademarks remain with their respective owners.
