import { UI_ICON_SIZE } from '../utils/designSystem';
import { type IconStyleId } from '../data/heyicons';
import { BrandMark } from './BrandMark';
import { BRAND_MARK } from '../data/brandMark';
import { HeyIcon } from './HeyIcon';

import { type DocsTabId } from '../routes';

interface OpenSourceSectionProps {
  globalStyle: IconStyleId;
  onOpenDocs: (tab: DocsTabId) => void;
}

const REPO_TREE = [
  { path: 'packages/icons/raw/line/', note: 'Source SVGs · 1.5px stroke' },
  { path: 'packages/icons/raw/two-tone/', note: 'Primary and secondary strokes' },
  { path: 'packages/icons/raw/solid/', note: 'Solid negative-space glyphs' },
  { path: 'packages/icons/raw/duotone-line/', note: 'Two-layer tonal compositions' },
  { path: 'packages/icons/raw/duotone-solid/', note: 'Layered filled silhouettes' },
  { path: 'packages/react/', note: 'Tree-shakeable ESM React exports' },
  { path: 'skills/heyicons/', note: 'Structured metadata for coding agents' },
  { path: 'LICENSE', note: 'MIT license' },
];

export function OpenSourceSection({
  globalStyle,
  onOpenDocs,
}: OpenSourceSectionProps) {
  return (
    <section
      id="open-source"
      aria-labelledby="open-source-heading"
      className="home-section bg-canvas"
    >
      <div className="home-shell">
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial statement */}
          <div data-scroll-reveal="split" data-reveal-side="left" className="lg:col-span-6">
            <h2 id="open-source-heading" className="home-heading">
              Built in the open. Made for everyone
            </h2>
            <p className="home-lead">
              Heyicons is developed transparently with contributors across
              design and engineering. Inspect every SVG grid, suggest new glyphs,
              or adapt the icon system to fit your own product standards.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="https://github.com/heyzain/heyicons"
                className="ds-button ds-button--primary ds-button--lg inline-flex items-center"
              >
                <HeyIcon name="Star" variant={globalStyle} size={UI_ICON_SIZE.control} />
                <span>View GitHub Repository</span>
              </a>
              <button
                type="button"
                onClick={() => onOpenDocs('contributing')}
                className="ds-button ds-button--secondary ds-button--lg inline-flex items-center"
              >
                <HeyIcon name="Code" variant={globalStyle} size={UI_ICON_SIZE.control} />
                <span>Read Contributing Guide</span>
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5 text-xs text-dim">
              <span>License: MIT</span>
              <span aria-hidden="true">·</span>
              <span>Open SVG source</span>
              <span aria-hidden="true">·</span>
              <span>Community PRs welcome</span>
            </div>
          </div>

          {/* Right GitHub-inspired repository structure visual */}
          <div data-scroll-reveal="split" data-reveal-side="right" className="lg:col-span-6">
            <div className="overflow-hidden rounded-panel border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <BrandMark size={BRAND_MARK.sizes.inline} />
                  <span className="font-mono text-xs font-medium text-ink">
                    heyzain / heyicons
                  </span>
                </div>
                <span className="font-mono text-meta text-dim tabular-nums">
                  main
                </span>
              </div>

              <ul className="divide-y divide-line">
                {REPO_TREE.map((entry) => {
                  const isDir = entry.path.endsWith('/');
                  return (
                    <li
                      key={entry.path}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                    >
                      <span className="flex min-w-0 items-center gap-2.5 font-mono text-ink">
                        <HeyIcon
                          name={isDir ? 'Folder' : 'File'}
                          variant={globalStyle}
                          size={UI_ICON_SIZE.small}
                          className="shrink-0 text-dim"
                        />
                        <span className="truncate">{entry.path}</span>
                      </span>
                      <span className="hidden shrink-0 text-meta text-dim sm:inline">
                        {entry.note}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
