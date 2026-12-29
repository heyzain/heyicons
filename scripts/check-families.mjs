import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { mkdirSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import catalog from '@heyicons/core' with { type: 'json' }

const styles = ['line', 'two-tone', 'duotone-line', 'solid', 'duotone-solid']
const families = await Promise.all(styles.map(s => import('@heyicons/react/' + s)))
const names = Object.keys(families[0])
// Interior regions exclude the shell, including its inner stroke.
const detailRegions = {
  CheckCircleIcon: [7, 8, 17, 16],
  CheckboxIcon: [7, 8, 17, 16],
  CloseCircleIcon: [8, 8, 16, 16],
  HelpCircleIcon: [8, 6, 16, 18],
  InfoIcon: [9, 6, 15, 18],
  WarningIcon: [11, 8, 13, 18]
}

function checkStateGeometry(name, icons) {
  const scale = 32
  const masks = icons.map(icon => new Resvg(icon, {
    fitTo: { mode: 'zoom', value: scale }, font: { loadSystemFonts: false }
  }).render().pixels)
  const width = 24 * scale
  const alpha = (mask, x, y) => mask[4 * (y * width + x) + 3]
  // These shells are convex. Compare the outer edges of every painted row.
  function silhouette(mask, opacity) {
    return Array.from({ length: width }, (_, y) => {
      const painted = x => alpha(mask, x, y) >= 128 * opacity
      let left = 0, right = width - 1
      while (left < width && !painted(left)) left++
      while (right >= left && !painted(right)) right--
      return [left, right]
    })
  }
  const outline = silhouette(masks[0], 1)
  if (name === 'InfoIcon') {
    assert.deepEqual(outline[width / 2], [2.25 * scale, 21.75 * scale - 1])
  }
  const tones = [1, 0.4, 1, 1, 0.4]
  masks.forEach((mask, i) => {
    const edges = silhouette(mask, tones[i])
    // Allow one raster pixel in either direction near tangent edges.
    function contained(inner, outer) {
      return inner.every(([left, right], y) => left > right ||
        outer.slice(Math.max(0, y - 1), y + 2).some(([a, b]) => left >= a - 1 && right <= b + 1))
    }
    assert(contained(edges, outline) && contained(outline, edges),
      `${name} outer edge differs from Line in ${styles[i]}`)
  })
  const [x0, y0, x1, y1] = detailRegions[name].map(v => v * scale)
  // Compare each mark to Line after removing its background tone.
  const differences = styles.map(() => 0)
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const [line, twoTone, duo, solid, bulk] = masks.map(mask => alpha(mask, x, y))
      const marks = [line, twoTone, (duo - 102) / 0.6, 255 - solid, (bulk - 102) / 0.6]
      marks.forEach((mark, i) => { differences[i] += Math.abs(mark - line) })
    }
  }
  // Allow 0.1 square grid unit for antialiasing along curved edges.
  differences.forEach((diff, i) => {
    assert(diff / (255 * scale * scale) < 0.1, `${name} mark differs from Line in ${styles[i]}`)
  })
}
function checkMediumGlyph(name, icons) {
  const scale = 32
  const axis = Math.hypot(12.6, 3.5)
  const bounds = icons.map((icon, i) => {
    const { pixels, width } = new Resvg(icon, {
      fitTo: { mode: 'zoom', value: scale }, font: { loadSystemFonts: false }
    }).render()
    let left = width, right = 0, top = width, bottom = 0
    let muted = 0, primary = 0
    const radius = i < 3 ? 0.75 : 1.125
    if (i >= 3) {
      const paths = icon.match(/<path [^>]+>/g)
      assert(paths?.every(path => path.includes('stroke-width="2.25"')), `${name} weight in ${styles[i]}`)
    }
    for (let p = 0; p < width * width; p++) {
      const alpha = pixels[4 * p + 3]
      if (alpha < 51) continue
      if (alpha === 102) muted++
      if (alpha === 255) primary++
      const x = p % width, y = Math.floor(p / width)
      if (name.startsWith('Chevron') && (i === 1 || i === 4)) {
        const pos = /Up|Down/.test(name) ? x : y
        if (pos < width / 2) assert(alpha <= 103, `${name} primary arm crosses center in ${styles[i]}`)
      }
      if (name === 'CodeIcon') {
        // Reserve one unit on either side of the slash, measured perpendicular to it.
        const distance = Math.abs(12.6 * (x + 0.5 - width / 2) + 3.5 * (y + 0.5 - width / 2)) / (axis * scale)
        assert(distance <= radius + 1 / scale || distance >= radius + 1 - 1 / scale,
          `CodeIcon slash clearance in ${styles[i]}`)
      }
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
    if ([1, 4].includes(i) || (i === 2 && /^(Arrow|Chevron)/.test(name))) {
      assert(muted > scale ** 2 && primary > scale ** 2, `${name} missing tones in ${styles[i]}`)
    }
    return [left, right, top, bottom]
  })
  bounds.forEach((box, i) => assert(box.every((v, j) => Math.abs(v - bounds[0][j]) <= 1),
    `${name} bounds differ from Line in ${styles[i]}`))
}
assert(names.length > 0)
for (const family of families) assert.deepEqual(Object.keys(family), names)
assert.equal(catalog.length, names.length * styles.length)
const rows = names.map(name => {
  if (/^(Close|Check|Code|(?:Chevron|Arrow)(Left|Right|Up|Down))Icon$/.test(name)) {
    checkMediumGlyph(name, families.map(f => renderToStaticMarkup(createElement(f[name]))))
  }
  if (Object.hasOwn(detailRegions, name)) {
    checkStateGeometry(name, families.map(f => renderToStaticMarkup(createElement(f[name]))))
  }
  const cells = families.map((family, i) => {
    const item = catalog.find(x => x.name === name && x.style === styles[i])
    assert(item, name)
    const icon = renderToStaticMarkup(createElement(family[name]))
    if (['FolderIcon', 'FolderOpenIcon', 'FolderPlusIcon'].includes(name) &&
        ['two-tone', 'duotone-solid'].includes(styles[i])) {
      const { pixels } = new Resvg(icon, { font: { loadSystemFonts: false },
        fitTo: { mode: 'zoom', value: 10 } }).render()
      const alpha = (x, y) => pixels[4 * (y * 240 + x) + 3]
      assert.equal(alpha(75, 40), 255, `${name} tab in ${styles[i]}`)
      assert.equal(alpha(120, 200), 102, `${name} front panel in ${styles[i]}`)
      if (name === 'FolderPlusIcon') assert.equal(alpha(120, 151), 255, 'Folder plus mark')
    }
    const colored = renderToStaticMarkup(createElement(family[name], {color:'#6253ef'}))
    assert(colored.includes('color="#6253ef"'))
    const {pixels} = new Resvg(colored, { font: { loadSystemFonts: false } }).render()
    assert(pixels.some((v,k) => k%4 === 3 && v > 100), name)
    return '<td>' + icon + '</td>'
  })
  // Open symbols intentionally share one stroke with Duotone.
  const monochrome = ['AttachmentIcon', 'MinusIcon'].includes(name)
  const singleStroke = monochrome || [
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
