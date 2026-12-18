# heyicons

A private line icon library for React 18+ with a local Next.js catalog. The package name is provisional until the npm scope is secured.

## Install locally

Run `npm pack -w @heyicons/react` from this root. From a separate React project run `npm install /path/to/heyicons-react-0.1.0.tgz` using the generated file's full path.

```tsx
import { HomeIcon } from '@heyicons/react'

export function HomeLink() {
  return <a href="/" aria-label="Home"><HomeIcon size={24} /></a>
}
```

The default and /line entry points export the same components. Use size, strokeWidth, color, className, native SVG props and SVG refs. Defaults are 24, 1.5 and currentColor. Icons are decorative unless labelled.

Use the same HomeIcon, BellIcon, CameraIcon or BagIcon name with /two-tone, /duotone-line, /solid or /duotone-solid.
