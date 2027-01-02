'use client';

import { useState } from 'react';
import type { IconStyleId } from '../data/heyicons';
import { heySound } from '../utils/sound';
import { UI_ICON_SIZE } from '../utils/designSystem';
import { SlidingTabs } from './SlidingTabs';
import { useCopyFeedback, type CopyHandler } from './ui/CopyAction';
import { StateIcon } from './ui/StateIcon';

type PackageManager = 'npm' | 'pnpm' | 'bun';

const INSTALL_COMMANDS: Record<PackageManager, string> = {
  npm: 'npm install @heyicons/react',
  pnpm: 'pnpm add @heyicons/react',
  bun: 'bun add @heyicons/react',
};

export function InstallCommand({ globalStyle, onCopy }: { globalStyle: IconStyleId; onCopy: CopyHandler }) {
  const [pm, setPm] = useState<PackageManager>('npm');
  const { copiedKey, copy } = useCopyFeedback(onCopy);
  const installCmd = INSTALL_COMMANDS[pm];
  const copied = copiedKey === installCmd;

  return (
    <div className="inline-flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-control border border-line bg-surface p-1.5">
      <SlidingTabs<PackageManager>
        ariaLabel="Package manager"
        items={(['npm', 'pnpm', 'bun'] as PackageManager[]).map((key) => ({
          id: key,
          label: key,
        }))}
        value={pm}
        onChange={(nextPm) => {
          heySound.playTick(700);
          setPm(nextPm);
        }}
        className="rounded-inner bg-subtle p-0.5"
        buttonClassName="h-7 rounded-inner px-2.5 font-mono text-meta"
      />

      <button
        type="button"
        onClick={() => { void copy(installCmd, installCmd, 'Install command'); }}
        aria-label={`Copy install command: ${installCmd}`}
        title="Click to copy install command"
        className="pressable group flex min-h-8 min-w-0 max-w-full cursor-pointer items-center gap-2.5 rounded-inner px-3 font-mono text-xs text-ink transition-colors hover:bg-subtle"
      >
        <span className="text-dim select-none">$</span>
        <code className="block text-left break-all sm:min-w-[27ch]">
          {installCmd}
        </code>
        <span
          className={`inline-flex w-[14px] items-center justify-center transition-colors ${
            copied
              ? 'text-accent'
              : 'text-dim group-hover:text-ink'
          }`}
        >
          <StateIcon active={copied} idleName="Copy" activeName="Check" variant={globalStyle} activeVariant="two-tone" size={UI_ICON_SIZE.small} />
        </span>
      </button>
    </div>
  );
}
