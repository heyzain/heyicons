import { useId, useRef, useState, useEffect } from 'react'
import { CheckIcon, ChevronDownIcon } from '@heyicons/react'
import { label } from './families'

type Props = { name: string; options: string[]; value: string; onChange: (value: string) => void }
export default function FilterMenu({ name, options, value, onChange }: Props) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [cursor, move] = useState<number | null>(null)
  const selected = options.indexOf(value)
  const open = cursor !== null
  const display = (key: string) => (key ? label(key) : 'All categories')
  useEffect(() => {
    if (!open) return
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) move(null)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  useEffect(() => {
    if (cursor !== null) document.getElementById(id + '-' + cursor)?.scrollIntoView({ block: 'nearest' })
  }, [cursor, id])
  function choose(index: number) {
    if (index !== selected) onChange(options[index])
    move(null)
    trigger.current?.focus({ preventScroll: true })
  }
  return (
    <div
      ref={root}
      className="filter-menu"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) move(null)
      }}
    >
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={name}
        aria-controls={id}
        aria-expanded={open}
        aria-activedescendant={open ? id + '-' + cursor : undefined}
        onClick={() => move(open ? null : selected)}
        onKeyDown={(e) => {
          const current = cursor ?? selected
          switch (e.key) {
            case 'Escape':
              move(null)
              break
            case 'Enter':
            case ' ':
              if (cursor === null) move(selected)
              else choose(cursor)
              break
            case 'ArrowDown':
              move(Math.min(current + 1, options.length - 1))
              break
            case 'ArrowUp':
              move(Math.max(current - 1, 0))
              break
            case 'Home':
              move(0)
              break
            case 'End':
              move(options.length - 1)
              break
            default: {
              if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return
              for (let step = 1; step <= options.length; step++) {
                const index = (current + step) % options.length
                if (display(options[index]).toLowerCase().startsWith(e.key.toLowerCase())) {
                  move(index)
                  break
                }
              }
            }
          }
          e.preventDefault()
        }}
      >
        <span>{display(value)}</span>
        <ChevronDownIcon size={15} />
      </button>
      <div
        role="listbox"
        hidden={!open}
        aria-label={name}
        id={id}
        onMouseDown={(e) => e.preventDefault()}
      >
        {options.map((key, i) => (
          <div
            key={key}
            role="option"
            id={id + '-' + i}
            aria-selected={i === selected}
            data-current={cursor === i}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') move(i)
            }}
            onClick={() => choose(i)}
          >
            {display(key)}
            {i === selected && <CheckIcon size={16} />}
          </div>
        ))}
      </div>
    </div>
  )
}
