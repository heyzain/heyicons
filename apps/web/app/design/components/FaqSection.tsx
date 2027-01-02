import { UI_ICON_SIZE } from '../utils/designSystem';
import { useState } from 'react';
import { PlusIcon as Plus } from '@heyicons/react';
import { type IconStyleId } from '../data/heyicons';
import { type DocsTabId } from '../routes';
import { heySound } from '../utils/sound';
import { HeyIcon } from './HeyIcon';

interface FaqItem {
  q: string;
  a: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Is Heyicons free for personal and commercial projects?',
    a: 'Yes. You can use and modify Heyicons in personal and commercial projects under the MIT License. Include the copyright and license notice when you redistribute the icons.',
  },
  {
    q: 'How are the five icon styles structured?',
    a: 'Every glyph shares the exact same 24×24 optical grid and PascalCase component name across Line, Two Tone, Duotone Line, Solid, and Duotone Solid. To swap styles, you only change the subpath import (for example, @heyicons/react/line to @heyicons/react/two-tone).',
  },
  {
    q: 'Does the React package support tree-shaking?',
    a: 'Yes. Each style exposes dedicated ESM subpath exports with sideEffects set to false, so Vite, Next.js, and esbuild only bundle the exact icons you import.',
  },
  {
    q: 'Can I adjust stroke width, size, and color?',
    a: 'All contour styles (Line, Two Tone and Duotone Line) accept standard size, color, strokeWidth, and className props. Icons default to currentColor so light and dark themes work automatically.',
  },
  {
    q: 'How do I use Heyicons with Codex or Claude Code?',
    a: 'Install the Heyicons skill for Codex and Claude Code from the agent setup guide. Coding agents then select consistent Heyicons names, import paths, and sizing instead of mixing libraries or inventing raw SVGs.',
  },
  {
    q: 'Can I use Heyicons inside Figma?',
    a: 'Yes. Download an SVG from the icon explorer and import it into Figma.',
  },
  {
    q: 'Can I copy raw SVGs or PNGs without installing npm?',
    a: 'Definitely. Open the dedicated Icons page to search, customize size/color/stroke, inspect keylines in the modal, and copy or download SVG markup, Data URIs, or high-DPI PNG files directly.',
  },
  {
    q: 'How do I request a new icon or contribute changes?',
    a: 'Open an issue or pull request on GitHub following our 24×24 integer grid checklist in the Contributing docs, and attach a short changeset entry via npx changeset so release notes stay up to date.',
  },
];

interface FaqSectionProps {
  globalStyle: IconStyleId;
  onOpenDocs: (tab: DocsTabId) => void;
  onOpenChangeset: () => void;
}

export function FaqSection({
  globalStyle,
  onOpenDocs,
  onOpenChangeset,
}: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => {
      const next = prev === idx ? null : idx;
      heySound.playTick(next !== null ? 720 : 600);
      return next;
    });
  };

  return (
    <section
      id="faqs"
      aria-labelledby="faqs-heading"
      className="home-section bg-surface"
    >
      <div className="home-shell">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Editorial Intro */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24" data-scroll-reveal="rise" data-reveal-quiet="">
              <h2 id="faqs-heading" className="home-heading">
                Frequently asked questions
              </h2>
              <p className="home-lead">
                Quick answers about licensing, five optical styles, React
                imports, Figma handoff, and AI agent workflows.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenDocs('react')}
                  className="ds-button ds-button--secondary ds-button--md inline-flex items-center"
                >
                  <span>Read docs</span>
                  <HeyIcon name="ArrowRight" variant={globalStyle} size={UI_ICON_SIZE.small} />
                </button>
                <button
                  type="button"
                  onClick={onOpenChangeset}
                  className="ds-button ds-button--secondary ds-button--md inline-flex items-center"
                >
                  View changelog
                </button>
              </div>
            </div>
          </div>

          {/* Right Smooth CSS-Grid Animated Accordion */}
          <div data-scroll-reveal="rise" className="divide-y divide-line overflow-hidden rounded-card bg-subtle lg:col-span-8">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="transition-colors hover:bg-canvas/40">
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    aria-expanded={isOpen}
                    aria-controls={`hey-faq-answer-${idx}`}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left sm:px-5 sm:py-4"
                  >
                    <span
                      className={`text-body font-medium leading-snug transition-colors ${
                        isOpen ? 'text-accent' : 'text-ink'
                      }`}
                    >
                      {item.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-inner border transition-[transform,border-color,background-color,color] duration-[var(--duration-fast)] ease-interface ${
                        isOpen
                          ? 'rotate-45 border-accent/40 bg-accent-soft text-accent'
                          : 'border-line bg-surface text-muted'
                      }`}
                      aria-hidden="true"
                    >
                      <Plus size={UI_ICON_SIZE.control} />
                    </span>
                  </button>

                  {/* Buttery smooth symmetric CSS grid-row expansion (250ms) */}
                  <div
                    id={`hey-faq-answer-${idx}`}
                    aria-hidden={!isOpen}
                    inert={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-[var(--duration-fast)] ease-interface ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl px-4 pb-4 text-sm leading-relaxed text-muted sm:px-5 sm:pb-5">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
