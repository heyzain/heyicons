import { iconCount } from '../../catalogCounts';
import { UI_ICON_SIZE } from '../utils/designSystem';
import { type IconStyleId } from '../data/heyicons';
import { BrandMark } from './BrandMark';
import { BRAND_MARK } from '../data/brandMark';
import { HeyIcon } from './HeyIcon';

import { type DocsTabId } from '../routes';

interface FooterProps {
  globalStyle: IconStyleId;
  showClosingCta: boolean;
  onOpenDocs: (tab: DocsTabId) => void;
  onOpenIcons: () => void;
  onOpenChangeset: () => void;
}

export function Footer({
  globalStyle,
  showClosingCta,
  onOpenDocs,
  onOpenIcons,
  onOpenChangeset,
}: FooterProps) {
  return (
    <>
      {showClosingCta && (
        <section className="home-section home-closing bg-canvas">
          <div className="home-shell text-center">
            {/* Framed Docking Socket for the single traveling Heyicons mascot */}
            <div
              id="mascot-footer-slot"
              aria-hidden="true"
              className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-card border border-line bg-surface transition-colors"
            />

            <h2 className="home-heading mx-auto mt-5 max-w-2xl" data-scroll-reveal="rise" data-reveal-quiet="">
              Give your interfaces a consistent visual language
              </h2>
            <p className="home-lead mx-auto max-w-md">
              Explore {iconCount} icons and build something great with Heyicons.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenIcons}
                className="ds-button ds-button--primary ds-button--xl inline-flex items-center"
              >
                <span>Explore Icons</span>
                <HeyIcon name="ArrowRight" variant={globalStyle} size={UI_ICON_SIZE.control} />
              </button>
              <a
                href="https://github.com/heyzain/heyicons"
                className="ds-button ds-button--secondary ds-button--xl inline-flex items-center"
              >
                View on GitHub
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Compact Footer */}
      <footer className="bg-surface pb-10 pt-9 sm:pb-12 sm:pt-11">
        <div className="home-shell" data-scroll-reveal="rise" data-reveal-quiet="">
          <div className="grid grid-cols-2 gap-7 md:grid-cols-12">
            {/* Brand column */}
            <div className="col-span-2 md:col-span-5">
              <a
                href="/"
                className="inline-flex items-center gap-2 text-ink"
              >
                <BrandMark size={BRAND_MARK.sizes.compact} />
                <span className="text-body font-semibold tracking-tight">
                  Heyicons
                </span>
              </a>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
                An open-source icon ecosystem crafted for developers, designers,
                and AI-powered workflows.
              </p>
            </div>

            {/* Explore */}
            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold text-ink">Explore</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li>
                  <button
                    type="button"
                    onClick={onOpenIcons}
                    className="transition-colors hover:text-ink"
                  >
                    Icons
                  </button>
                </li>
                <li>
                  <a href="/#styles" className="transition-colors hover:text-ink">
                    Styles
                  </a>
                </li>
                <li>
                  <a href="/#interfaces" className="transition-colors hover:text-ink">
                    Interfaces
                  </a>
                </li>
              </ul>
            </div>

            {/* Resources */}
            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold text-ink">Resources</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDocs('react')}
                    className="transition-colors hover:text-ink"
                  >
                    Documentation
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDocs('react')}
                    className="transition-colors hover:text-ink"
                  >
                    React
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDocs('skills')}
                    className="transition-colors hover:text-ink"
                  >
                    Agent Guide
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDocs('figma')}
                    className="transition-colors hover:text-ink"
                  >
                    SVG downloads
                  </button>
                </li>
              </ul>
            </div>

            {/* Community */}
            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold text-ink">Community</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li>
                  <button
                    type="button"
                    onClick={onOpenChangeset}
                    className="transition-colors hover:text-ink"
                  >
                    Changelog
                  </button>
                </li>
                <li>
                  <a href="https://github.com/heyzain/heyicons" className="transition-colors hover:text-ink">
                    GitHub
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDocs('contributing')}
                    className="transition-colors hover:text-ink"
                  >
                    Contributing
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-7 flex flex-col items-start justify-between gap-3 border-t border-line pt-5 text-xs text-dim sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Heyicons. All rights reserved.</p>
            <p>Open-source license: MIT</p>
          </div>
        </div>
      </footer>
    </>
  );
}
