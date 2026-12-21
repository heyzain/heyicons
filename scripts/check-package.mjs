import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import catalog from '../packages/core/catalog.json' with { type: 'json' }

const temp = mkdtempSync(join(tmpdir(), 'heyicons-pack-'))
const npm = (cwd, ...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
  cwd, encoding: 'utf8'
})

try {
  const [pack] = JSON.parse(npm(process.cwd(), 'pack', '-w', '@heyicons/react',
    '--pack-destination', temp, '--ignore-scripts', '--json'))
  assert.equal(pack.name, '@heyicons/react')
  for (const { path } of pack.files) {
    assert.match(path, /^(?:dist\/.+\.(?:js|d\.ts)|package\.json|LICENSE|README\.md)$/)
  }
  const names = catalog.filter(icon => icon.style === 'line').map(icon => icon.name).sort()
  assert(names.includes('HomeIcon'))
  for (const major of [18, 19]) {
    const dir = mkdtempSync(join(temp, 'react-' + major + '-'))
    writeFileSync(join(dir, 'package.json'), '{"private":true,"type":"module"}')
    npm(dir, 'install', '--ignore-scripts', '--no-audit', '--no-fund', join(temp, pack.filename),
      'react@' + major, 'react-dom@' + major, '@types/react@' + major)
    writeFileSync(join(dir, 'test.mjs'), `
      import assert from 'node:assert/strict'
      import { createElement } from 'react'
      import { renderToStaticMarkup } from 'react-dom/server'
      import * as line from '@heyicons/react'
      for (const style of ['line','two-tone','duotone-line','solid','duotone-solid']) {
        const family = await import('@heyicons/react/' + style)
        assert.deepEqual(Object.keys(family).sort(), ${JSON.stringify(names)})
        for (const Icon of Object.values(family)) {
          const svg = renderToStaticMarkup(createElement(Icon, { size: 20, 'aria-label': 'Example' }))
          assert.match(svg, /<svg .*width="20"/)
          assert.match(svg, /role="img"/)
        }
      }
      assert.equal(line.HomeIcon, (await import('@heyicons/react/line')).HomeIcon)
      assert.equal((await import('@heyicons/react/duotone')).HomeIcon,
        (await import('@heyicons/react/duotone-line')).HomeIcon)
    `)
    execFileSync(process.execPath, ['test.mjs'], { cwd: dir, stdio: 'inherit' })
    writeFileSync(join(dir, 'types.tsx'), `
      import { createRef } from 'react'
      import { HomeIcon, type IconProps } from '@heyicons/react'
      import { SearchIcon } from '@heyicons/react/solid'
      const props: IconProps = { size: 20, strokeWidth: 2, color: 'red' }
      const icons = <><HomeIcon {...props} ref={createRef<SVGSVGElement>()}/><SearchIcon /></>
    `)
    execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '--strict',
      '--noEmit', '--module', 'NodeNext', '--target', 'ES2022', '--jsx', 'react-jsx',
      'types.tsx'], { cwd: dir, stdio: 'inherit' })
    console.log('React', major, 'verified', names.length * 5, 'packed icons and TypeScript imports')
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
