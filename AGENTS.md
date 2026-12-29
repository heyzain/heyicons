# Heyicons — Project Blueprint & Guidelines

Follow this blueprint across the monorepo. Heyicons is a free, open-source React + TypeScript icon library inspired by Hugeicons. Create original artwork and use automated SVG-to-component generation. Focus on line icons first.

## Before editing

Read the [maintenance guide](CONTRIBUTING.md) and check the [roadmap](specs/roadmap.md) for scope. Follow the [release checklist](specs/release-process.md) for package releases. Report checks run, skipped checks and outstanding approvals. Keep changes local until authorized to push or publish.

## 1. Golden Set and pipeline

1. Preserve the visual language of the ten Golden Set icons — `home`, `search`, `user`, `settings`, `folder`, `bell`, `plus`, `arrow-right`, `edit`, `clock`. Use them to check straight lines, curves, diagonals and organic forms.
2. Keep the shared wrapper, generator and preview website aligned with the same ten masters.
3. Add masters under `packages/icons/raw/<variant>/<category>/`. Line is primary. After line approval, finish two-tone, duotone-line, solid and duotone-solid for every slug. Verify all five families with npm run check:families before release. Run `npm run build:icons` to regenerate typed components, exports and metadata. Run `npm run build` to refresh the website and offline preview. Edit masters and generators directly and leave generated files to the build.

### Maintain functional categories

- Prioritize everyday application icons. Give each slug one primary category based on its main use. Reuse an existing folder first.
- Use `interface` for UI controls, `actions` for commands, `arrows` for directions, `files` for storage and transfers, `communication` for alerts and messages, `users` for accounts, `media` for imagery, `security` for privacy and visibility, `favorites` for saved items and ratings, `time` for dates and clocks, `maps` for places and positioning and `commerce` for shopping.
- Add a new lowercase kebab-case category with its first icon only when a distinct reusable group is needed. Document its scope here. Avoid catch-all folders such as core or misc and avoid nested categories.
- Start with `packages/icons/raw/line/<category>/<slug>.svg`. Mirror that category and slug across all approved styles. Move all styles together on reclassification. Preserve names, imports and geometry.
- Add search synonyms once per slug in `packages/core/search.json`. Use tags for secondary meanings instead of duplicating files. Regenerate the catalog, check the gallery filter and run `npm run check:families` before committing.

## 2. Package and imports

Use one tree-shakable install, `@heyicons/react`. Keep line as the default. Use separate subpath exports so consumers can avoid unused styles. Keep component names identical across variants. Switching styles should require changing only the import path.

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

- React 1.0.0 shipped with 80 families and 400 variants. Preserve public imports and document migrations.
- Patch (`1.0.x`) for visual refinements, stroke corrections and bug fixes.
- Minor (`1.x.0`) for new icons and other backward-compatible additions.
- Major (`x.0.0`) for icon renames, removals and breaking prop changes.
- Use Changesets (`@changesets/cli`) for automated monorepo versioning and `CHANGELOG.md` updates.

## 6. Repository and licensing

Target a public GitHub repository and the MIT License for free personal and commercial use. Include the MIT copyright and permission notices with distributions. If brand logos are added, include a separate README section explaining that trademarks remain with their respective owners.
## Consumer agent support

- Keep this file for contributors. Consumer instructions live in `skills/heyicons/SKILL.md`. Keep the first TSX example self-contained so the packed-package check can compile it.
- Record keywords and the first planned npm version for each slug in `packages/core/search.json`. Confirm the version during release prep.
- Run `npm run check:families` after completing all styles or changing the skill or package version. Commit regenerated `apps/web/public/icons.json` and `apps/web/public/SKILL.md` with their sources. Keep the docs and llms.txt links current.
- Keep one install command in sync across both READMEs and the agent docs. Test installer changes in a clean project with the local repository path, then verify the GitHub source after merge. Check both installed copies against the source.

## 7. Git commit rules

- Use Conventional Commits in English. Keep the imperative subject within 72 characters. Use feat(icons) for new families or styles, fix(icons) for refinements, docs for guidelines and chore for maintenance. Flag breaking changes with ! and explain migration in the body.
- For icon batches, include counts in the subject, e.g. `feat(icons): add 6 icons and 30 variants across 5 styles`. For fixes, use the count of affected variants, e.g. `fix(icons): refine 5 duotone variants`. Omit icon counts for unrelated work.
- Compare HEAD with the staged catalog using `git show HEAD:packages/core/catalog.json` and `git show :packages/core/catalog.json`. Count distinct slugs as icons and distinct (slug, style) pairs as variants, including line. Count new pairs once, even if refined during the batch. Report modified existing pairs, removals and renames separately. Exclude generated component counts and import aliases.
- In the body list new slugs, the variant breakdown, before/after totals, relevant fixes and tests actually run. For large batches group names by category.
- Run `npm run check:families`, review the staged diff and run `git diff --cached --check`. Stage SVG masters, matching generated sources, catalog and relevant scripts/docs together. Keep previews, QA reports, temporary backups and build artifacts local. Push only after review and approval.

Follow the Small-size optical review in [the style guide](specs/style-guide.md) for each batch. Compare all five variants at 16, 24 and 32px on light and dark backgrounds before approval.

During development, mark a family **Passed** only after it meets the [development acceptance criteria](specs/style-guide.md#development-acceptance-criteria) and receives visual approval. Apply this to every new or revised family. Keep unresolved and unreviewed families pending even when the build succeeds.
