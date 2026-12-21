import { copyFileSync, globSync } from 'node:fs'
import { join, sep } from 'node:path'

// Next.js 16.5 on Windows sometimes exports route segments under __next.docs/
// while the browser requests __next.docs.__PAGE__.txt. Keep both paths.
if (process.platform === 'win32') {
  for (const file of globSync('out/**/*.txt')) {
    const parts = file.split(sep)
    const start = parts.findIndex((part) => part.startsWith('__next.'))
    if (start < 0 || start === parts.length - 1) continue
    const target = join(...parts.slice(0, start), parts.slice(start).join('.'))
    copyFileSync(file, target)
  }
}
