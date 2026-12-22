---
name: heyicons
description: Find, import, style and troubleshoot @heyicons/react icons in React and TypeScript apps. Use for Heyicons UI work, missing exports, style changes and accessible icon buttons.
---

# Use Heyicons in a React app

Work in the consuming app directory. Check its package.json and lockfile for @heyicons/react. If absent, follow the project's dependency policy and package manager. Never silently upgrade or switch libraries.

## Resolve the exact export

1. Search https://heyicons.vercel.app/icons.json by slug, name, category or keywords. Resolve the style through the top-level imports map. Compare version and since with the installed version. The web catalog can differ from the app.
2. Confirm the exact export in the installed package before editing. In a trusted app run this from the workspace that imports the library. Change the query and import path as needed. An empty query lists all names.

```sh
node --input-type=module -e "import * as icons from '@heyicons/react'; console.log(Object.keys(icons).filter(name => name.toLowerCase().includes('home')))"
```

If offline or unable to run Node, inspect the installed package's exports map and the matching dist/*.d.ts file. If neither is available, disclose that the import is unverified. For a missing name, look up synonyms and suggest confirmed alternatives. Never construct an export from a guessed label.

## Write the component

Use named imports ending in Icon. The house symbol is HomeIcon. Home is not an export. Use the same component name across styles. Alias only to resolve local naming conflicts.

```tsx
import { HomeIcon } from '@heyicons/react'
import { HomeIcon as ActiveHomeIcon } from '@heyicons/react/solid'

export function HomeLink({ active }: { active: boolean }) {
  const Icon = active ? ActiveHomeIcon : HomeIcon
  return <a href="/" aria-current={active ? 'page' : undefined}><Icon size={20} /> Home</a>
}
```

Use the root or /line for Line, /two-tone for Two Tone, /duotone-line for Duotone Line, /solid for Solid and /duotone-solid for Duotone Solid. Use full package paths with these suffixes. Avoid deep imports and wildcard imports in application code.

Use size, color (defaults to currentColor), className and strokeWidth for stroked details. Leave decorative SVGs hidden. Give an icon-only button an accessible name on the button. Give a meaningful standalone SVG an aria-label. Run the app's typecheck or build and report any unverified imports.
