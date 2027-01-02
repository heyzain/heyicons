import { CopyAction } from './ui/CopyAction';
import { UI_ICON_SIZE } from '../utils/designSystem';
import { useState } from 'react';
import { type IconStyleId } from '../data/heyicons';
import { HeyIcon } from './HeyIcon';

import { type DocsTabId } from '../routes';

interface EcosystemSectionProps {
  globalStyle: IconStyleId;
  onCopy: (text: string, label: string) => Promise<boolean>;
  onOpenDocs: (tab: DocsTabId) => void;
}

const FIGMA_NODES = [
  { name: 'Home', size: 24 },
  { name: 'Search', size: 24 },
  { name: 'Layers', size: 24 },
  { name: 'Bell', size: 24 },
];

export function EcosystemSection({
  globalStyle,
  onCopy,
  onOpenDocs,
}: EcosystemSectionProps) {
  const [selectedNode, setSelectedNode] = useState('Layers');

  return (
    <section
      id="ecosystem"
      aria-labelledby="ecosystem-heading"
      className="home-section bg-surface"
    >
      <div className="home-shell">
        <div className="home-section-copy" data-scroll-reveal="rise">
          <h2 id="ecosystem-heading" className="home-heading">
            One ecosystem, multiple workflows
          </h2>
          <p className="home-lead">
            Keep design files, production React code, and AI-assisted
            development aligned around the same icon taxonomy and naming rules.
          </p>
        </div>

        <div className="home-content-gap grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* 1. React / npm */}
          <article data-scroll-reveal="rise" className="flex min-w-0 flex-col justify-between rounded-panel bg-subtle p-4 sm:p-5">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold tracking-tight text-ink">
                  React / npm
                </h3>
                <HeyIcon name="Package" variant={globalStyle} size={UI_ICON_SIZE.action} className="text-dim" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Install the package and import icons directly into your React
                projects with clean subpath exports.
              </p>

              {/* Package card preview */}
              <div className="mt-4 space-y-2.5 rounded-control bg-surface p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-xs text-ink">
                    npm install @heyicons/react
                  </code>
                  <CopyAction compact onCopy={onCopy} value={'npm install @heyicons/react'} label={'Install command'} className="text-meta font-medium text-accent hover:opacity-80">Copy</CopyAction>
                </div>
                <div className="border-t border-line pt-2.5 font-mono text-meta leading-relaxed text-muted">
                  <p>import &#123; HomeIcon &#125; from</p>
                  <p className="text-ink">&quot;@heyicons/react/line&quot;;</p>
                </div>
                <div className="flex items-center gap-3 pt-1 font-mono text-meta text-dim">
                  <span>ESM</span>
                  <span aria-hidden="true">·</span>
                  <span>TypeScript</span>
                  <span aria-hidden="true">·</span>
                  <span>5 style paths</span>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-line/70 pt-3">
              <button
                type="button"
                onClick={() => onOpenDocs('react')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink transition-colors hover:text-accent"
              >
                <span>View React package guide</span>
                <HeyIcon name="ArrowRight" variant={globalStyle} size={UI_ICON_SIZE.small} />
              </button>
            </div>
          </article>

          {/* 2. Figma */}
          <article data-scroll-reveal="rise" className="flex min-w-0 flex-col justify-between rounded-panel bg-subtle p-4 sm:p-5">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold tracking-tight text-ink">
                  Figma
                </h3>
                <HeyIcon name="Layers" variant={globalStyle} size={UI_ICON_SIZE.action} className="text-dim" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Download an SVG and import it into Figma on the original 24 × 24 grid.
              </p>

              {/* Design canvas preview */}
              <div className="mt-4 rounded-control bg-surface bg-optical-grid p-3.5">
                <div className="flex items-center justify-between pb-3 font-mono text-meta text-dim">
                  <span>Frame / {selectedNode}</span>
                  <span>24 × 24</span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {FIGMA_NODES.map((node) => {
                    const active = selectedNode === node.name;
                    return (
                      <button
                        key={node.name}
                        type="button"
                        onClick={() => setSelectedNode(node.name)}
                        className={`relative flex aspect-square items-center justify-center rounded-control bg-surface transition-colors ${
                          active
                            ? 'ring-2 ring-accent text-ink'
                            : 'border border-line text-muted hover:text-ink'
                        }`}
                        title={`Select ${node.name} frame`}
                      >
                        {active && (
                          <>
                            <span className="absolute -left-1 -top-1 h-2 w-2 border border-accent bg-surface" />
                            <span className="absolute -right-1 -top-1 h-2 w-2 border border-accent bg-surface" />
                            <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-accent bg-surface" />
                            <span className="absolute -bottom-1 -right-1 h-2 w-2 border border-accent bg-surface" />
                          </>
                        )}
                        <HeyIcon name={node.name} variant={globalStyle} size={UI_ICON_SIZE.action} />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-start gap-2 text-meta text-dim">
                  <span>SVG export</span>
                  <span aria-hidden="true">·</span>
                  <span>24 × 24 grid</span>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-line/70 pt-3">
              <button
                type="button"
                onClick={() => onOpenDocs('figma')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink transition-colors hover:text-accent"
              >
                <span>SVG export guide</span>
                <HeyIcon name="ArrowRight" variant={globalStyle} size={UI_ICON_SIZE.small} />
              </button>
            </div>
          </article>

          {/* 3. AI Agent Skills */}
          <article data-scroll-reveal="rise" className="flex min-w-0 flex-col justify-between rounded-panel bg-subtle p-4 sm:col-span-2 sm:p-5 lg:col-span-1">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold tracking-tight text-ink">
                  AI Agent Skills
                </h3>
                <HeyIcon name="Terminal" variant={globalStyle} size={UI_ICON_SIZE.action} className="text-dim" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Provide coding agents with structured Heyicons skill metadata so
                generated interfaces use consistent icon names and imports.
              </p>

              {/* Realistic sober coding-agent transcript */}
              <div className="mt-4 space-y-3 rounded-control bg-surface p-3.5 font-mono text-meta leading-relaxed">
                <div>
                  <p className="text-dim">Request</p>
                  <p className="mt-0.5 text-ink">
                    Add account settings and bell icons to the toolbar.
                  </p>
                </div>
                <div className="border-t border-line pt-2.5">
                  <p className="text-dim">Skill lookup</p>
                  <p className="mt-0.5 text-muted">
                    Resolved: <span className="text-ink">SettingsIcon, BellIcon</span> ·
                    style: <span className="text-ink">line</span>
                  </p>
                </div>
                <div className="rounded border border-line bg-surface px-2.5 py-2 text-ink">
                  import &#123; SettingsIcon, BellIcon &#125; from &quot;@heyicons/react/line&quot;;
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-line/70 pt-3">
              <button
                type="button"
                onClick={() => onOpenDocs('skills')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink transition-colors hover:text-accent"
              >
                <span>Explore Agent Skills</span>
                <HeyIcon name="ArrowRight" variant={globalStyle} size={UI_ICON_SIZE.small} />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
