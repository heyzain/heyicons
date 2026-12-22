'use client'
import { useEffect, useState } from 'react'
import Link from './SiteLink'
import { CheckIcon, CopyIcon, ArrowRightIcon } from '@heyicons/react'
function useCopy(value: string, duration: number) {
  const [left, set] = useState(0)
  useEffect(() => {
    if (!left) return
    const timer = setTimeout(() => set(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return {
    left,
    copy: async () => {
      try {
        await navigator.clipboard.writeText(value)
        set(duration)
      } catch {
        window.prompt('Copy this text', value)
      }
    },
  }
}
export function Install({ compact = false }: { compact?: boolean }) {
  const cmd = 'npm install @heyicons/react'
  const { left, copy } = useCopy(cmd, 8)
  return (
    <div className={'command' + (compact ? ' compact' : '')}>
      <span className="sr" role="status">
        {left ? 'Command copied. Find icons link available.' : ''}
      </span>
      {left ? (
        <Link href="/icons" className="success">
          <CheckIcon size={17} />
          <span className="copied">Copied!</span> <b>Find icons</b>
          <ArrowRightIcon size={16} />
          <small>{left}s</small>
        </Link>
      ) : (
        <button aria-label={'Copy ' + cmd} onClick={copy}>
          <code>{cmd}</code>
          {compact && <span>Install</span>}
          <CopyIcon size={17} />
        </button>
      )}
    </div>
  )
}
export const skillCommand =
  'npx --yes skills@1.12.2 add heyzain/heyicons --skill heyicons -a codex claude-code --copy -y'

export function SkillInstall() {
  const { left, copy } = useCopy(skillCommand, 3)
  return (
    <div className="skill-terminal">
      <div>
        <span>Install skill</span>
        <button onClick={copy} aria-live="polite">
          {left ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
          {left ? 'Copied!' : 'Copy command'}
        </button>
      </div>
      <code>{skillCommand}</code>
      <small>Run in your project root. Install @heyicons/react separately.</small>
    </div>
  )
}

export function Snippet({ text }: { text: string }) {
  const { left, copy } = useCopy(text, 2)
  return (
    <div className="snippet">
      <pre>
        <code>{text}</code>
      </pre>
      <button onClick={copy} aria-label={left ? 'Copied' : 'Copy example'}>
        {left ? <CheckIcon size={17} /> : <CopyIcon size={17} />}
      </button>
    </div>
  )
}
