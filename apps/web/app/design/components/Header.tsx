import { UI_ICON_SIZE } from '../utils/designSystem';
import { useEffect, useId, useRef, useState } from 'react';
import { type IconStyleId } from '../data/heyicons';
import { BrandMark } from './BrandMark';
import { BRAND_MARK } from '../data/brandMark';
import { VectorNode } from './VectorNode';
import { StateIcon } from './ui/StateIcon';

type HeaderPageId = 'home' | 'icons' | 'docs' | 'changeset';

interface HeaderProps {
  theme: 'light' | 'dark';
  globalStyle: IconStyleId;
  soundEnabled: boolean;
  activePage: HeaderPageId;
  onNavigate: (page: HeaderPageId, anchor?: string) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
}

const NAV_LINKS = [
  { label: 'Docs', page: 'docs' },
  { label: 'Changelog', page: 'changeset' },
] as const;

export function Header({
  theme,
  globalStyle,
  soundEnabled,
  activePage,
  onNavigate,
  onToggleTheme,
  onToggleSound,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [keyboardMenu, setKeyboardMenu] = useState(false);
  const mobileMenuId = useId();
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setKeyboardMenu(true);
      setMobileOpen(false);
      menuTrigger.current?.focus({ preventScroll: true });
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setMobileOpen(false);
    };
    window.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
    };
  }, [mobileOpen]);

  return (
    <header ref={headerRef} className="hey-glass-header sticky top-0 z-40 w-full">
      <div className="ds-shell flex h-16 items-center justify-between gap-2 lg:gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hey-brand-home flex shrink-0 items-center gap-2 text-ink whitespace-nowrap"
          aria-label="Heyicons home"
        >
          <BrandMark size={BRAND_MARK.sizes.header} />
          <span className="text-card-title font-semibold tracking-tight">Heyicons</span>
        </button>

        {/* Primary nav with signature VectorNode marking the active page */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-4 xl:gap-7 text-sm font-medium text-muted"
        >
          {NAV_LINKS.map((link) => {
            const active = activePage === link.page;
            return (
              <button
                key={link.label}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(link.page)}
                className={`relative flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-[var(--duration-quick)] ${
                  active ? 'text-ink' : 'hover:text-ink'
                }`}
              >
                {active && <VectorNode variant="mark" />}
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden lg:flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className={`ds-button ds-button--md ds-button--icon w-9 border ${
              soundEnabled
                ? 'border-line bg-surface text-ink hover:border-line-strong'
                : 'border-line bg-canvas text-dim hover:border-line-strong hover:text-ink'
            }`}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Sound on' : 'Sound muted'}
          >
            <StateIcon active={soundEnabled} idleName="VolumeOff" activeName="Volume" variant={globalStyle} size={UI_ICON_SIZE.control} />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="ds-button ds-button--secondary ds-button--md ds-button--icon flex w-9 shrink-0 items-center justify-center"
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Dark theme' : 'Light theme'}
          >
            <StateIcon active={theme === 'dark'} idleName="Moon" activeName="Sun" variant={globalStyle} size={UI_ICON_SIZE.control} className="hey-theme-icon" />
          </button>

          <a href="https://github.com/heyzain/heyicons" className="ds-button ds-button--secondary ds-button--md flex shrink-0 items-center" aria-label="GitHub repository">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span>GitHub</span>
          </a>

          <button
            type="button"
            onClick={() => onNavigate('icons')}
            aria-current={activePage === 'icons' ? 'page' : undefined}
            className="ds-button ds-button--primary ds-button--md flex shrink-0 items-center justify-center"
          >
            Explore Icons
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={onToggleSound}
            className="ds-button ds-button--secondary ds-button--xl ds-button--icon flex w-11 shrink-0 items-center justify-center"
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-pressed={soundEnabled}
          >
            <StateIcon active={soundEnabled} idleName="VolumeOff" activeName="Volume" variant={globalStyle} size={UI_ICON_SIZE.control} />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="ds-button ds-button--secondary ds-button--xl ds-button--icon flex w-11 shrink-0 items-center justify-center"
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          >
            <StateIcon active={theme === 'dark'} idleName="Moon" activeName="Sun" variant={globalStyle} size={UI_ICON_SIZE.control} className="hey-theme-icon" />
          </button>
          <button
            type="button"
            ref={menuTrigger}
            aria-controls={mobileMenuId}
            onClick={(event) => { setKeyboardMenu(event.detail === 0); setMobileOpen((prev) => !prev); }}
            className="ds-button ds-button--secondary ds-button--xl ds-button--icon flex w-11 shrink-0 items-center justify-center"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            <StateIcon active={mobileOpen} idleName="Menu" activeName="Close" variant={globalStyle} size={UI_ICON_SIZE.action} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer — asymmetric open (250ms) / close (150ms), visibility-gated */}
      <div
        id={mobileMenuId}
        data-keyboard={keyboardMenu}
        data-open={mobileOpen ? 'true' : 'false'}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className="mobile-drawer max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain absolute left-0 right-0 top-full border-b border-line bg-surface px-6 py-4 shadow-overlay  lg:hidden"
      >
        <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => {
            const active = activePage === link.page;
            return (
              <button
                key={link.label}
                type="button"
                aria-current={active ? 'page' : undefined}
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate(link.page);
                }}
                className="flex h-11 items-center gap-2 text-left text-sm font-medium text-muted transition-colors hover:text-ink"
              >
                {active && <VectorNode variant="mark" />}
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4">
          <button
            type="button"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => {
              setMobileOpen(false);
              onNavigate('icons');
            }}
            aria-current={activePage === 'icons' ? 'page' : undefined}
            className="ds-button ds-button--primary ds-button--xl flex items-center justify-center"
          >
            Explore Icons
          </button>
          <a
            href="https://github.com/heyzain/heyicons"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => setMobileOpen(false)}
            className="pressable flex h-11 items-center justify-center rounded-control border border-line text-sm font-medium text-ink"
          >
            GitHub
          </a>
        </div>
      </div>
    </header>
  );
}
