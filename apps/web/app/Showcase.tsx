'use client'
import { useState } from 'react'
import Link from './SiteLink'
import { ArrowRightIcon } from '@heyicons/react'
import { families, label } from './families'
import { Snippet } from './Copy'
const list = [
  'Home',
  'Search',
  'Folder',
  'Bell',
  'Heart',
  'Calendar',
  'Camera',
  'User',
  'Star',
  'Settings',
  'Mail',
  'Bookmark',
  'ShoppingCart',
  'Clock',
  'Send',
  'Image',
  'Lock',
  'Edit',
  'Sun',
  'Bag',
  'Play',
  'Location',
  'Message',
  'Microphone',
  'MapPin',
  'Filter',
  'Eye',
  'Moon',
  'CreditCard',
  'Trash',
].map((n) => n + 'Icon')
export default function Showcase({ variantCount }: { variantCount: number }) {
  const [style, set] = useState('line')
  const [color, paint] = useState('currentColor')
  const [active, choose] = useState('HomeIcon')
  const [size, resize] = useState(36)
  const [weight, stroke] = useState(1.5)
  const Selected = families[style][active]
  const filled = style.endsWith('solid')
  const path = '@heyicons/react' + (style === 'line' ? '' : '/' + style)
  return (
    <section aria-label="Interactive icon preview" className="frame showcase">
      <div className="switches">
        <div className="styles">
          {Object.keys(families).map((s) => (
            <button key={s} aria-pressed={s === style} onClick={() => set(s)}>
              {label(s)}
            </button>
          ))}
        </div>
        <div className="swatches">
          {Object.entries({
            Default: 'currentColor',
            Orange: '#ed5425',
            Green: '#16a579',
            Blue: '#4983ff',
            Pink: '#e84d88',
          }).map(([name, c]) => (
            <button
              key={c}
              style={{ backgroundColor: c }}
              aria-label={name}
              aria-pressed={color === c}
              onClick={() => paint(c)}
            />
          ))}
        </div>
      </div>
      <div className="tray">
        {list.map((n) => {
          const Icon = families[style][n]
          return (
            <button
              key={n}
              title={n}
              aria-label={n}
              aria-pressed={active === n}
              onClick={() => choose(n)}
            >
              <Icon color={color} size={32} />
            </button>
          )
        })}
      </div>
      <div className="tune">
        <div className="chosen">
          <Selected size={size} color={color} strokeWidth={weight} />
        </div>
        <div>
          <b>{active}</b>
          <label>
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
          {!filled && (
            <label>
              Stroke
              <input
                type="range"
                min="1"
                max="2.5"
                step=".25"
                value={weight}
                onChange={(e) => stroke(+e.target.value)}
              />
              <output>{weight}</output>
            </label>
          )}
        </div>
        <div className="selection">
          <Snippet
            key={[active, style, color, size, weight].join()}
            text={`import { ${active} } from '${path}'\n<${active} size={${size}}${filled ? '' : ' strokeWidth={' + weight + '}'}${color === 'currentColor' ? '' : ' color="' + color + '"'} />`}
          />
          <Link href="/icons">
            All {variantCount} variants <ArrowRightIcon size={17} />
          </Link>
        </div>
      </div>
    </section>
  )
}
