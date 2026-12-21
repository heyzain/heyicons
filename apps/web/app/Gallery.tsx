'use client'
import FilterMenu from './FilterMenu'
import { useState } from 'react'
import { zipSync, strToU8 } from 'fflate'
import * as icons from '@heyicons/react'
import catalog from '@heyicons/core'
import { families, component, label, type Item } from './families'
import { useContext } from 'react'
import { Theme } from './theme'
const tags: Record<string, string> = {
  home: 'house dashboard',
  user: 'profile account',
  bell: 'notification alert',
  clock: 'time history',
  plus: 'add new',
  settings: 'gear preferences',
  edit: 'pencil write',
  search: 'find zoom',
  folder: 'files directory',
  'arrow-right': 'next forward',
  'log-in': 'login sign in enter',
  'log-out': 'logout sign out exit',
  users: 'team people group',
  'user-plus': 'invite add member',
  lock: 'secure private password',
  unlock: 'open access',
  play: 'start resume',
  pause: 'stop playback',
  volume: 'audio speaker sound',
  'volume-off': 'mute silent speaker',
  sun: 'light mode brightness',
  moon: 'dark mode night',
  calendar: 'date schedule',
  'calendar-plus': 'add event schedule',
  'map-pin': 'marker address place',
  location: 'gps current position target',
  'shopping-cart': 'basket checkout',
  'credit-card': 'debit payment bank',
  receipt: 'invoice bill order',
  tag: 'label price discount',
  image: 'photo picture landscape',
  attachment: 'paperclip attach file',
  'folder-plus': 'new folder create directory',
  list: 'rows bullets',
  grid: 'tiles layout gallery',
  mail: 'email envelope inbox',
  message: 'chat bubble conversation',
  send: 'submit paper plane',
  phone: 'call dial telephone',
  video: 'camera recording meeting',
  microphone: 'mic audio voice record',
  'bell-off': 'mute silent notifications disabled',
  'external-link': 'open new tab launch',
  maximize: 'expand fullscreen full screen',
  save: 'disk store floppy',
  share: 'send distribute',
  link: 'chain url hyperlink',
  paste: 'clipboard insert',
  undo: 'revert back',
  redo: 'repeat forward',
  info: 'information details',
  warning: 'alert caution error',
  file: 'document page',
  'file-text': 'text document notes',
  'arrow-up': 'top ascending',
  'arrow-down': 'bottom descending',
  refresh: 'reload sync retry',
  'chevron-left': 'back previous',
  'chevron-right': 'next forward',
  'chevron-up': 'collapse less',
  'arrow-left': 'back previous',
  'chevron-down': 'dropdown expand',
  menu: 'hamburger navigation',
  'more-horizontal': 'ellipsis options',
  'more-vertical': 'kebab options',
  filter: 'refine funnel',
  minus: 'subtract remove',
  check: 'confirm done',
  close: 'cancel dismiss',
  copy: 'duplicate clipboard',
  trash: 'delete remove bin discard',
  upload: 'send import',
  download: 'save export',
  camera: 'photo capture',
  eye: 'show visible',
  'eye-off': 'hide hidden password',
  heart: 'love like',
  star: 'rating favorite',
  bookmark: 'save favorite',
  bag: 'shopping checkout',
}
const categories = [...new Set(catalog.map((i) => i.category))]
function save(url: string, name: string) {
  const link = document.createElement('a')
  link.download = name
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
export default function Gallery({
  offline = false,
  initialCategory = '',
  setupLink,
}: {
  offline?: boolean
  initialCategory?: string
  setupLink?: React.ReactNode
}) {
  const [q, search] = useState('')
  const [category, filter] = useState(categories.includes(initialCategory) ? initialCategory : '')
  const [night, theme] = useState(false)
  const shared = useContext(Theme)
  const dark = offline ? night : shared
  const [size, resize] = useState(32)
  const [weight, stroke] = useState(1.5)
  const [custom, paint] = useState('')
  const [style, setStyle] = useState('line')
  const data = catalog.filter((i) => i.style === style)
  const [slug, setSlug] = useState(data.find((i) => i.category === category)?.slug || 'home')
  const active = data.find((i) => i.slug === slug) || data[0]
  const [batch, select] = useState<string[] | null>(null)
  const [message, notify] = useState('')
  const [page, open] = useState('Icons')
  const color = custom || (dark ? '#faf9f6' : '#23221e')
  const results = data.filter(
    (i) =>
      (!category || category === i.category) &&
      [i.slug, label(i.slug), i.name, tags[i.slug]]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  )
  const Icon = component(active)
  const props = { size, color, strokeWidth: weight }
  const code = `import { ${active.name} } from '@heyicons/react${style === 'line' ? '' : '/' + style}'\n\n<${active.name} size={${size}} strokeWidth={${weight}} color="${color}" />`
  function svg(item: Item) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" color="${color}" stroke="currentColor" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" fill="none">${item.geometry}</svg>`
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      notify('Copied to clipboard')
    } catch {
      window.prompt('Copy this text', text)
    }
    setTimeout(() => notify(''), 2000)
  }
  function download(format: 'svg' | 'png') {
    const url = URL.createObjectURL(new Blob([svg(active)], { type: 'image/svg+xml' }))
    if (format === 'svg') return save(url, active.slug + '.svg')
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      canvas.getContext('2d')!.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      save(canvas.toDataURL(), active.slug + '.png')
    }
    img.src = url
  }
  function bundle() {
    const entries = data
      .filter((i) => batch?.includes(i.slug))
      .map((i) => [i.slug + '.svg', strToU8(svg(i))])
    const bytes = zipSync(Object.fromEntries(entries))
    save(
      URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/zip' })),
      'heyicons-' + style + '.zip',
    )
  }
  return (
    <main className={dark ? 'gallery dark' : 'gallery'}>
      {offline && (
        <header>
          <div className="bar">
            <button className="brand" onClick={() => open('Icons')}>
              <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
                {[0, 90, 180, 270].map((a) => (
                  <path
                    key={a}
                    transform={'rotate(' + a + ' 18 18)'}
                    fill="currentColor"
                    d="M18 16C4 16 1 12 4 6S18 2 18 16Z"
                  />
                ))}
              </svg>
              heyicons
            </button>
            <nav>
              {['Icons', 'Docs', 'Changelog'].map((p) => (
                <button key={p} aria-current={page === p} onClick={() => open(p)}>
                  {p}
                </button>
              ))}
            </nav>
            <button className="theme" onClick={() => theme(!dark)} aria-label="Toggle dark mode">
              {dark ? <icons.SunIcon /> : <icons.MoonIcon />}
            </button>
          </div>
        </header>
      )}
      <div className="wrap">
        {page === 'Icons' ? (
          <>
            <div className="intro">
              <div>
                <h1>
                  Icon library<span>.</span>
                </h1>
              </div>
              {offline ? (
                <button className="install" onClick={() => open('Docs')}>
                  Install for React <icons.ArrowRightIcon size={17} />
                </button>
              ) : (
                setupLink
              )}
            </div>
            <div className="layout">
              <div>
                <div id="filters" className="tools">
                  <label className="search">
                    <icons.SearchIcon size={21} />
                    <input
                      type="search"
                      aria-label="Search icons"
                      value={q}
                      onChange={(e) => search(e.target.value)}
                      placeholder="Search by name or keyword"
                    />
                  </label>
                  <FilterMenu
                    name="Category"
                    value={category}
                    options={['', ...categories]}
                    onChange={filter}
                  />
                  <FilterMenu
                    name="Style"
                    value={style}
                    options={Object.keys(families)}
                    onChange={(next) => {
                      setStyle(next)
                      select(null)
                    }}
                  />
                </div>
                <div className="row count">
                  <b>
                    {results.length} {results.length === 1 ? 'icon' : 'icons'}
                  </b>
                  {batch && (
                    <button disabled={!batch.length} onClick={bundle}>
                      Download ZIP ({batch.length})
                    </button>
                  )}
                  <button onClick={() => select(batch ? null : [])}>
                    {batch ? 'Done' : 'Select multiple'}
                  </button>
                </div>
                <section className="tiles">
                  {results.map((i) => {
                    const Shape = component(i)
                    const marked = batch ? batch.includes(i.slug) : active.slug === i.slug
                    return (
                      <button
                        className="tile"
                        key={i.slug}
                        aria-pressed={marked}
                        onClick={() => {
                          setSlug(i.slug)
                          if (!batch && window.innerWidth <= 900)
                            document.getElementById('inspector')?.scrollIntoView({ block: 'center' })
                          if (batch)
                            select(marked ? batch.filter((x) => x !== i.slug) : [...batch, i.slug])
                        }}
                      >
                        <Shape {...props} />
                        {label(i.slug)}
                        {marked && (
                          <em>
                            <icons.CheckIcon size={13} />
                          </em>
                        )}
                      </button>
                    )
                  })}
                </section>
                {!results.length && (
                  <p>
                    No matching icons.{' '}
                    <button
                      onClick={() => {
                        search('')
                        filter('')
                      }}
                    >
                      Clear filters
                    </button>
                  </p>
                )}
              </div>
              <aside id="inspector">
                {!offline && (
                  <a href="#filters" className="return">
                    <icons.ArrowUpIcon size={16} />
                    Back to icons
                  </a>
                )}
                <div className="row">
                  <strong>{label(active.slug)}</strong>
                  <button
                    onClick={() => {
                      resize(32)
                      stroke(1.5)
                      paint('')
                    }}
                  >
                    Reset
                  </button>
                </div>
                <div className="canvas">
                  <Icon {...props} size={88} />
                </div>
                <label className="control">
                  Size
                  <input
                    type="range"
                    min="16"
                    max="64"
                    value={size}
                    onChange={(e) => resize(+e.target.value)}
                  />
                  <output>{size}px</output>
                </label>
                <label className="control">
                  Stroke
                  <input
                    type="range"
                    min=".75"
                    max="3"
                    step=".25"
                    value={weight}
                    onChange={(e) => stroke(+e.target.value)}
                  />
                  <output>{weight}</output>
                </label>
                <label className="control">
                  Color
                  <input type="color" value={color} onChange={(e) => paint(e.target.value)} />
                  <output>{color}</output>
                </label>
                <button className="primary" onClick={() => copy(svg(active))}>
                  Copy SVG
                </button>
                <button className="secondary" onClick={() => copy(code)}>
                  Copy React code
                </button>
                <div className="downloads">
                  <button onClick={() => download('svg')}>
                    <icons.DownloadIcon size={16} /> SVG
                  </button>
                  <button onClick={() => download('png')}>
                    <icons.DownloadIcon size={16} /> PNG
                  </button>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <article>
            <small>HEYICONS / {page.toUpperCase()}</small>
            {page === 'Docs' ? (
              <>
                <h1>React setup</h1>
                <p>Install the package in a React 18 or 19 project.</p>
                <pre>npm install @heyicons/react</pre>
                <h2>Use {active.name}</h2>
                <pre>{code}</pre>
                <button className="install" onClick={() => copy(code)}>
                  Copy example
                </button>
                <p>
                  Line is the default. Icons inherit color and start at 24px with a 1.5 stroke. Add
                  aria-label for standalone graphics or label the enclosing button for decorative icons.
                </p>
              </>
            ) : (
              <>
                <h1>Changelog</h1>
                <h2>1.0.0</h2>
                <p>All 80 icons are available in five styles.</p>
              </>
            )}
          </article>
        )}
        {offline && <footer>Heyicons v1.0.0</footer>}
      </div>
      {message && <div role="status">{message}</div>}
    </main>
  )
}
