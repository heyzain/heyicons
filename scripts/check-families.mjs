import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { mkdirSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import catalog from '@heyicons/core' with { type: 'json' }

const styles = ['line', 'two-tone', 'duotone-line', 'solid', 'duotone-solid']
const families = await Promise.all(styles.map(s => import('@heyicons/react/' + s)))
const names = Object.keys(families[0])
assert(names.length > 0)
for (const family of families) assert.deepEqual(Object.keys(family), names)
assert.equal(catalog.length, names.length * styles.length)
const rows = names.map(name => {
  const cells = families.map((family, i) => {
    const item = catalog.find(x => x.name === name && x.style === styles[i])
    assert(item, name)
    const icon = renderToStaticMarkup(createElement(family[name]))
    const colored = renderToStaticMarkup(createElement(family[name], {color:'#6253ef'}))
    assert(colored.includes('color="#6253ef"'))
    const {pixels} = new Resvg(colored, { font: { loadSystemFonts: false } }).render()
    assert(pixels.some((v,k) => k%4 === 3 && v > 100), name)
    return '<td>' + icon + '</td>'
  })
  // Open symbols intentionally share one stroke with Duotone.
  const monochrome = ['AttachmentIcon', 'MinusIcon', 'ChevronDownIcon', 'ChevronUpIcon', 'ChevronLeftIcon', 'ChevronRightIcon'].includes(name)
  const singleStroke = monochrome || [
    'ArrowLeftIcon', 'ArrowRightIcon', 'ArrowUpIcon', 'ArrowDownIcon',
    'CheckIcon', 'CloseIcon', 'MenuIcon', 'PlusIcon', 'RefreshIcon',
    'ExternalLinkIcon', 'MaximizeIcon', 'MinimizeIcon', 'SortIcon', 'WifiIcon', 'CodeIcon', 'CropIcon', 'FingerprintIcon', 'LinkOffIcon', 'BarcodeIcon', 'ChartBarIcon', 'TrendingUpIcon', 'LinkIcon', 'UndoIcon', 'RedoIcon', 'ListIcon'
  ].includes(name)
  if (singleStroke) assert.equal(cells[0], cells[styles.indexOf('duotone-line')], name)
  const singleShape = ['MoonIcon', 'PlayIcon'].includes(name)
  const sharedTones = monochrome || singleShape
  const sharedOutline = sharedTones || ['ReplyIcon', 'ForwardIcon'].includes(name)
  if (sharedOutline) {
    assert.equal(cells[0], cells[styles.indexOf('two-tone')], name)
  }
  if (sharedTones) {
    assert.equal(cells[styles.indexOf('solid')], cells[styles.indexOf('duotone-solid')], name)
  }
  const expected = styles.length - Number(singleStroke) - Number(sharedOutline) - Number(sharedTones)
  assert.equal(new Set(cells).size, expected, name)
  return '<tr><th>' + name.slice(0,-4) + '</th>' + cells.join('') + '</tr>'
})
mkdirSync('preview', { recursive:true })
writeFileSync('preview/families.html', `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Heyicons | Families</title>
<style>
body{--paper:#fff;--ink:#232138;--size:32px;background:var(--paper);color:var(--ink);max-width:960px;margin:auto;font:14px system-ui;padding:16px}
.dark{--paper:#191829;--ink:#faf9ff}
header{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
h1{font-size:24px;margin-right:auto;letter-spacing:-1px}
button,select{background:var(--paper);color:inherit;font:inherit;padding:8px;border:1px solid #8887;border-radius:8px}
table{width:100%;border-spacing:0;text-align:center}
td,th{border-bottom:1px solid #8891ac40;padding:10px 2px}
th:first-child{text-align:left}
thead{position:sticky;top:0;background:var(--paper);text-transform:capitalize}
svg{width:var(--size);height:var(--size);vertical-align:middle;color:var(--tint,inherit)}
tr:hover{background:#8975ed14}
@media(max-width:640px){body{font-size:11px;padding:6px}svg{max-width:11vw}th{max-width:65px;overflow-wrap:anywhere}}
</style>
<header><h1>heyicons / ${names.length} families</h1>
<select aria-label="Size" onchange="document.body.style.setProperty('--size',this.value)"><option>16px</option><option>24px</option><option selected>32px</option><option>48px</option><option>64px</option></select>
<input aria-label="Icon color" type="color" value="#232138" oninput="document.body.style.setProperty('--tint',this.value)">
<button onclick="document.body.classList.toggle('dark');document.body.style.removeProperty('--tint')">Light / Dark</button></header>
<table><thead><tr><th>Icon</th>${styles.map(s=>'<th>'+s.replace('-',' ')+'</th>').join('')}</tr></thead>
<tbody>${rows.join('')}</tbody></table></html>`)
console.log('Verified', catalog.length, 'icons in', names.length, 'families')
