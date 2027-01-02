'use client'

import { useDesign } from '../design/DesignShell'
import { EditorCode } from '../design/components/EditorCode'
import { InstallCommand } from '../design/components/InstallCommand'
import { CopyAction } from '../design/components/ui/CopyAction'

export function DocsInstall() {
  const { globalStyle, handleCopy } = useDesign()

  return <InstallCommand globalStyle={globalStyle} onCopy={handleCopy} />
}

export function DocsCode({ code, label, plain = false }: { code: string; label: string; plain?: boolean }) {
  const { globalStyle, handleCopy } = useDesign()

  return (
    <div className="overflow-hidden rounded-panel border border-editor-border bg-editor-canvas text-editor-ink">
      <div className="flex items-center justify-between gap-3 border-b border-editor-line bg-editor-surface px-4 py-2.5">
        <span className="font-mono text-meta text-editor-muted">{label}</span>
        <CopyAction
          onCopy={handleCopy}
          value={code}
          label={label}
          copiedLabel="Copied"
          variant={globalStyle}
          className="inline-flex min-w-[5.5rem] shrink-0 items-center justify-center gap-1.5 rounded-inner border border-white/10 bg-white/5 px-2.5 py-1 text-meta text-editor-ink hover:bg-white/10"
        >
          Copy
        </CopyAction>
      </div>
      <div className="overflow-x-auto p-4 sm:p-5">
        {plain ? (
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed sm:text-sm">
            <code>{code}</code>
          </pre>
        ) : (
          <EditorCode code={code} />
        )}
      </div>
    </div>
  )
}
