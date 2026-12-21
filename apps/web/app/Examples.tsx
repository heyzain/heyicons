'use client'
import { useState } from 'react'
import {
  HomeIcon,
  HeartIcon,
  BookmarkIcon,
  UserIcon,
  FolderIcon,
  SearchIcon,
  BellIcon,
  MessageIcon,
  SettingsIcon,
  CheckIcon,
} from '@heyicons/react'
import * as filled from '@heyicons/react/solid'

const navigation = [
  ['Home', HomeIcon, filled.HomeIcon],
  ['Files', FolderIcon, filled.FolderIcon],
  ['Search', SearchIcon, filled.SearchIcon],
  ['Profile', UserIcon, filled.UserIcon],
] as const
const resources = [
  ['Rose palette', '12 colors', HeartIcon, filled.HeartIcon],
  ['Interface kit', '36 components', BookmarkIcon, filled.BookmarkIcon],
] as const
const preferences = [
  ['Messages', MessageIcon],
  ['Reminders', BellIcon],
  ['Product updates', SettingsIcon],
] as const

export default function Examples() {
  const [tab, select] = useState('Home')
  const [saved, save] = useState([true, false])
  const [enabled, toggle] = useState([true, false, true])
  function flip(list: boolean[], i: number) {
    return list.map((v, j) => (i === j ? !v : v))
  }
  return (
    <section className="frame scenes">
      <h2>Icons in action.</h2>
      <p>
        Switch tabs, save a favorite or change a setting. See how the same shapes carry through each
        state.
      </p>
      <div className="scene-grid">
        <div>
          <div className="stage">
            <div className="dock">
              {navigation.map(([name, Line, Solid]) => {
                const selected = name === tab
                const Icon = selected ? Solid : Line
                return (
                  <button key={name} aria-pressed={selected} onClick={() => select(name)}>
                    <Icon size={25} />
                    {name}
                  </button>
                )
              })}
            </div>
          </div>
          <h3>Navigation</h3>
          <p>Line to Solid</p>
        </div>
        <div>
          <div className="stage">
            <div className="favorites">
              {resources.map(([name, caption, Line, Solid], i) => {
                const Icon = saved[i] ? Solid : Line
                return (
                  <button key={name} aria-pressed={saved[i]} onClick={() => save(flip(saved, i))}>
                    <i />
                    <span>
                      {name}
                      <small>{caption}</small>
                    </span>
                    <Icon size={22} />
                  </button>
                )
              })}
            </div>
          </div>
          <h3>Favorites</h3>
          <p>Like and save</p>
        </div>
        <div>
          <div className="stage">
            <div className="prefs">
              {preferences.map(([name, Icon], i) => (
                <button
                  key={name}
                  role="switch"
                  aria-checked={enabled[i]}
                  onClick={() => toggle(flip(enabled, i))}
                >
                  <Icon size={19} />
                  {name}
                  <span>{enabled[i] && <CheckIcon size={11} />}</span>
                </button>
              ))}
            </div>
          </div>
          <h3>Settings</h3>
          <p>Labels and controls</p>
        </div>
      </div>
    </section>
  )
}
