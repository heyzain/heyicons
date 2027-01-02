import { UI_ICON_SIZE } from '../utils/designSystem';
import { useState } from 'react';
import { type IconStyleId } from '../data/heyicons';
import { heySound } from '../utils/sound';
import { HeyIcon } from './HeyIcon';
import { SlidingTabs } from './SlidingTabs';
import { useCopyFeedback } from './ui/CopyAction';
import { StateIcon } from './ui/StateIcon';
import { InstallCommand } from './InstallCommand';
import { EditorCode } from './EditorCode';

interface DeveloperExperienceSectionProps {
  globalStyle: IconStyleId;
  onCopy: (text: string, label: string) => Promise<boolean>;
}

type CodeTab = 'nav' | 'styles' | 'props';

const CODE_TABS: { id: CodeTab; label: string; caption: string }[] = [
  {
    id: 'nav',
    label: 'Navigation.tsx',
    caption: 'Tree-shakeable subpath import synced to active style',
  },
  {
    id: 'styles',
    label: 'SaveButton.tsx',
    caption: 'Swap styles seamlessly using identical icon names',
  },
  {
    id: 'props',
    label: 'ContinueLink.tsx',
    caption: 'Full TypeScript SVGProps support with zero runtime cost',
  },
];

function getPlainCode(tab: CodeTab, style: IconStyleId): string {
  switch (tab) {
    case 'nav':
      return `import { HomeIcon, SearchIcon, SettingsIcon } from "@heyicons/react/${style}";

export function Navigation() {
  return (
    <nav className="flex items-center gap-4">
      <HomeIcon size={20} />
      <SearchIcon size={20} />
      <SettingsIcon size={20} />
    </nav>
  );
}`;
    case 'styles':
      return `import { BookmarkIcon as LineIcon } from "@heyicons/react/line";
import { BookmarkIcon as FilledIcon } from "@heyicons/react/solid";

export function SaveButton({ saved }: { saved: boolean }) {
  const Icon = saved ? FilledIcon : LineIcon;
  return (
    <button aria-pressed={saved}>
      <Icon size={20} />
      <span>{saved ? "Saved" : "Save"}</span>
    </button>
  );
}`;
    case 'props':
      return `import type { IconProps } from "@heyicons/react";
import { ArrowRightIcon } from "@heyicons/react/${style}";

export function ContinueLink(props: IconProps) {
  return (
    <a href="/docs" className="inline-flex items-center gap-2">
      <span>Read documentation</span>
      <ArrowRightIcon size={16} {...props} />
    </a>
  );
}`;
  }
}

const FEATURES = [
  {
    title: 'Tree-shakeable',
    description:
      'Import only the exact glyphs you render. Unused icons stay out of your bundle.',
    meta: 'sideEffects: false',
    icon: 'TrendingUp',
  },
  {
    title: 'React Ready',
    description:
      'Clean subpath exports built for Vite, Next.js, Remix, and React 19.',
    meta: 'React 18 · 19',
    icon: 'Code',
  },
  {
    title: 'Consistent API',
    description:
      'Every style shares identical names, optical sizing, and standard SVG props.',
    meta: 'size · color · stroke',
    icon: 'Layers',
  },
  {
    title: 'Zero Runtime',
    description:
      'Pure ESM SVG components with full TypeScript types and no context wrappers.',
    meta: 'ESM · TypeScript',
    icon: 'ShieldCheck',
  },
];

export function DeveloperExperienceSection({
  globalStyle,
  onCopy,
}: DeveloperExperienceSectionProps) {
  const [tab, setTab] = useState<CodeTab>('nav');
  const { copiedKey, copy } = useCopyFeedback<string>(onCopy);
  const [previewSaved, setPreviewSaved] = useState(false);
  const [previewNav, setPreviewNav] = useState<'Home' | 'Search' | 'Settings'>('Home');

  const activeMeta = CODE_TABS.find((t) => t.id === tab) ?? CODE_TABS[0];
  const plainCode = getPlainCode(tab, globalStyle);

  const codeCopied = copiedKey === plainCode;

  return (
    <section
      id="developers"
      aria-labelledby="developers-heading"
      className="home-section bg-canvas"
    >
      <div className="home-shell">
        <div className="home-section-head">
          <div className="home-section-copy" data-scroll-reveal="rise">
            <h2 id="developers-heading" className="home-heading">
              Designed for developers.<br className="hidden lg:block" /> Ready for production.
            </h2>
            <p className="home-lead">
              Predictable subpath imports, full TypeScript types, and zero runtime overhead — built for modern React apps.
            </p>
          </div>

          <div className="home-header-actions">
            <InstallCommand globalStyle={globalStyle} onCopy={onCopy} />
          </div>
        </div>

        {/* Main Code + Live Interactive Preview Bento Stage */}
        <div className="home-content-gap overflow-hidden rounded-panel shadow-card border border-editor-border bg-editor-canvas text-editor-ink">
          {/* Unified Window Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-editor-line bg-editor-surface px-4 py-2.5 sm:px-5">
            <div className="flex items-center gap-3 overflow-x-auto">
              {/* Quiet window dots */}
              <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-white/12" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/12" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/12" />
              </div>

              <span className="hidden h-4 w-px bg-white/10 sm:block" aria-hidden="true" />

              <SlidingTabs<CodeTab>
                ariaLabel="Code example" equalWidth={false}
                items={CODE_TABS.map((t) => ({ id: t.id, label: t.label }))}
                value={tab}
                onChange={(nextTab) => {
                  heySound.playTick(680);
                  setTab(nextTab);
                }}
                className="rounded-inner bg-white/[0.04] p-0.5"
                buttonClassName="h-7 rounded-inner px-2.5 font-mono text-meta"
                appearance="editor"
              />
            </div>

            <button
              type="button"
              onClick={() => { void copy(plainCode, plainCode, activeMeta.label); }}
              className={`pressable inline-flex h-7 min-w-[74px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-inner border px-2.5 text-meta font-medium transition-colors whitespace-nowrap ${
                codeCopied
                  ? 'border-accent/55 bg-editor-accent-soft text-editor-accent'
                  : 'border-white/10 bg-white/[0.05] text-[#DFDAD2] hover:bg-white/10 hover:text-white'
              }`}
            >
              <StateIcon active={codeCopied} idleName="Copy" activeName="Check" variant={globalStyle} activeVariant="two-tone" size={UI_ICON_SIZE.micro} />
              <span>Copy</span>
            </button>
          </div>

          {/* Split Body: Syntax-Highlighted Code + Live Rendered Output */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Code Column */}
            <div data-scroll-reveal="split" data-reveal-side="left" className="min-w-0 overflow-x-auto p-5 sm:p-7 lg:col-span-8 lg:border-r lg:border-editor-line">
              <EditorCode key={tab + globalStyle} code={plainCode} />
            </div>

            {/* Live Preview Output Column */}
            <div data-scroll-reveal="split" data-reveal-side="right" className="min-w-0 flex flex-col justify-between border-t border-editor-line bg-editor-preview p-5 sm:p-6 lg:col-span-4 lg:border-t-0">
              <div className="flex items-center justify-between font-mono text-meta text-editor-meta">
                <span>Live output</span>
                <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-editor-accent">
                  {globalStyle}
                </span>
              </div>

              <div
                key={`preview-${tab}`}
                className="my-8 flex flex-1 items-center justify-center rounded-card border border-white/[0.07] bg-editor-inset px-5 py-8"
              >
                {tab === 'nav' ? (
                  <nav
                    aria-label="Preview navigation bar"
                    className="flex items-center gap-2 rounded-control border border-white/10 bg-editor-control p-1.5"
                  >
                    {(['Home', 'Search', 'Settings'] as const).map((item) => {
                      const active = previewNav === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            heySound.playTick(700);
                            setPreviewNav(item);
                          }}
                          title={item}
                          aria-label={`Preview ${item} tab`}
                          className={`pressable flex h-10 w-10 cursor-pointer items-center justify-center rounded-inner transition-colors ${
                            active
                              ? 'bg-editor-accent-soft text-editor-accent'
                              : 'text-editor-muted hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          <HeyIcon name={item} variant={globalStyle} size={UI_ICON_SIZE.action} color="currentColor" />
                        </button>
                      );
                    })}
                  </nav>
                ) : tab === 'styles' ? (
                  <button
                    type="button"
                    aria-pressed={previewSaved}
                    onClick={() => {
                      const next = !previewSaved;
                      heySound.playToggle(next);
                      setPreviewSaved(next);
                    }}
                    className={`pressable inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-control border px-5 text-sm font-medium transition-colors ${
                      previewSaved
                        ? 'border-accent/55 bg-editor-accent-soft text-editor-accent'
                        : 'border-white/14 bg-editor-control text-[#F4F2EE] hover:border-white/25'
                    }`}
                  >
                    <HeyIcon
                      name="Bookmark"
                      variant={previewSaved ? 'solid' : 'line'}
                      size={UI_ICON_SIZE.action}
                      color="currentColor"
                    />
                    <span>{previewSaved ? 'Saved' : 'Save'}</span>
                  </button>
                ) : (
                  <a
                    href="/docs"
                    onClick={(e) => {
                      e.preventDefault();
                      heySound.playTick(680);
                    }}
                    className="pressable group inline-flex items-center gap-2 rounded-control border border-white/12 bg-editor-control px-4 py-2.5 text-sm font-medium text-[#F4F2EE] transition-colors hover:border-accent/50 hover:text-white"
                  >
                    <span>Read documentation</span>
                    <span className="transition-transform duration-[var(--duration-quick)] group-hover:translate-x-0.5 text-editor-accent">
                      <HeyIcon name="ArrowRight" variant={globalStyle} size={UI_ICON_SIZE.control} color="currentColor" />
                    </span>
                  </a>
                )}
              </div>

              <div className="flex items-center justify-between font-mono text-meta text-editor-meta">
                <span className="truncate">{activeMeta.caption}</span>
              </div>
            </div>
          </div>

          {/* Quiet Editor Status Bar */}
          <div className="flex items-center justify-between border-t border-editor-line bg-editor-surface px-5 py-2.5 font-mono text-meta text-editor-meta">
            <span>@heyicons/react/{globalStyle}</span>
            <span className="hidden sm:inline">TSX · ESM · UTF-8</span>
          </div>
        </div>

        {/* 4 Clean Bento Feature Cards — matching RealInterfacesSection rhythm */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat) => (
            <article
              key={feat.title}
              data-scroll-reveal="rise"
              className="flex flex-col justify-between rounded-card bg-subtle p-4 sm:p-5"
            >
              <div>
                <span className="flex h-8 w-8 items-center justify-center rounded-inner bg-surface text-ink">
                  <HeyIcon name={feat.icon} variant={globalStyle} size={UI_ICON_SIZE.action} />
                </span>
                <h3 className="mt-3 text-body font-semibold tracking-[-0.015em] text-ink">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {feat.description}
                </p>
              </div>
              <p className="mt-3 font-mono text-meta text-muted">
                {feat.meta}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
