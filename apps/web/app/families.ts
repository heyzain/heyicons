import * as icons from '@heyicons/react'
import * as twoTone from '@heyicons/react/two-tone'
import * as duo from '@heyicons/react/duotone-line'
import * as solid from '@heyicons/react/solid'
import * as duoSolid from '@heyicons/react/duotone-solid'
import type catalog from '@heyicons/core'

export const families: Record<string, Record<string, typeof icons.HomeIcon>> = {
  line: icons,
  'two-tone': twoTone,
  'duotone-line': duo,
  solid,
  'duotone-solid': duoSolid,
}

export type Item = (typeof catalog)[number]
export const component = (item: Item) => families[item.style][item.name]
export const label = (s: string) =>
  s
    .split('-')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ')
