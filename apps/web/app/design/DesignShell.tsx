'use client'

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext, useContext, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { DocsTabId, PageId } from './routes';
import { ICON_STYLES, type IconStyleId } from './data/heyicons';
import { heySound } from './utils/sound';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { GlobalStyleRail } from './components/GlobalStyleRail';
import { Header } from './components/Header';
import { FeedbackToast } from './components/ui/FeedbackToast';
import { TOAST_LIFETIME_MS, type ToastMessage } from './utils/toast';

type Theme = 'light' | 'dark';
const DOCS = { react: '/docs', skills: '/docs/agents', figma: '/docs/svg', contributing: 'https://github.com/heyzain/heyicons/blob/main/CONTRIBUTING.md' } satisfies Record<DocsTabId, string>;

type DesignControls = {
  theme: Theme;
  globalStyle: IconStyleId;
  handleStyleChange: (style: IconStyleId) => void;
  handleCopy: (text: string, label: string) => Promise<boolean>;
  handleOpenDocs: (tab: DocsTabId) => void;
  handleNavigate: (page: PageId, anchor?: string) => void;
  openPalette: () => void;
  copyReactionId: number | null;
};
const DesignContext = createContext<DesignControls | null>(null);
export function useDesign() {
  const value = useContext(DesignContext);
  if (!value) throw new Error('Missing Heyicons design layout');
  return value;
}

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('heyicons-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors in restricted sandboxes
  }
  return 'light';
}

export default function DesignShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const activePage: PageId | null = path === "/" ? "home" : path === "/icons" ? "icons" : path.startsWith("/docs") ? "docs" : path === "/changelog" ? "changeset" : null;
  const [theme, setTheme] = useState<Theme>('light');
  // Single global style source of truth that transforms every icon across the site
  const [globalStyle, setGlobalStyle] = useState<IconStyleId>('line');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const copyRequestRef = useRef(0);

  useEffect(() => {
    setTheme(getInitialTheme());
    setSoundEnabled(heySound.isEnabled());
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0E0D0C' : '#FAF9F7');
    try {
      window.localStorage.setItem('heyicons-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => { if (!event.metaKey && !event.altKey && event.key !== 'Shift' && event.key !== 'Control') document.documentElement.dataset.inputMode = 'keyboard'; };
    const pointer = () => { document.documentElement.dataset.inputMode = 'pointer'; };
    window.addEventListener('keydown', keyboard, true);
    window.addEventListener('pointerdown', pointer, true);
    return () => { window.removeEventListener('keydown', keyboard, true); window.removeEventListener('pointerdown', pointer, true); delete document.documentElement.dataset.inputMode; };
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for search & 1-5 keys to switch styles anywhere
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey || paletteOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      const idx = Number(e.key) - 1;
      if (e.key.length === 1 && idx >= 0 && idx < ICON_STYLES.length) {
        const nextStyle = ICON_STYLES[idx].id;
        setGlobalStyle(nextStyle);

        heySound.playStyleShift(nextStyle);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paletteOpen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      heySound.playToggle(next === 'dark');
      return next;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      heySound.setEnabled(next);
      return next;
    });
  }, []);

  const handleStyleChange = useCallback((style: IconStyleId) => {
    setGlobalStyle(style);

    heySound.playStyleShift(style);
  }, []);

  const handleOpenDocs = useCallback((tab: DocsTabId) => {
    heySound.playTick(700);
    setPaletteOpen(false);
    const href = DOCS[tab];
    if (href.startsWith('https:')) window.open(href, '_blank', 'noopener,noreferrer');
    else router.push(href);
  }, [router]);

  const handleNavigate = useCallback((page: PageId, anchor?: string) => {
    heySound.playTick(680);
    setPaletteOpen(false);
    const href = { home: '/', icons: '/icons', docs: '/docs', changeset: '/changelog' }[page];
    if (page === 'home' && anchor) router.push('/#' + anchor);
    else if (page === 'icons' && anchor) router.push('/icons?category=' + encodeURIComponent(anchor));
    else if (href !== path) router.push(href);
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [path, router]);

  const handleCopy = useCallback((text: string, label: string) => {
    const requestId = ++copyRequestRef.current;

    const showFeedback = (succeeded = true) => {
      // Ignore stale asynchronous clipboard results after another copy.
      if (requestId !== copyRequestRef.current) return succeeded;
      if (succeeded) heySound.playCopy();
      const lower = label.toLowerCase();
      const message = !succeeded
        ? 'Unable to copy. Please try again.'
        : lower.includes('downloaded') || lower.includes('copied')
          ? label
          : `Copied ${label}`;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: requestId, message, success: succeeded, startedAt: performance.now() });
      setToastVisible(true);
      toastTimerRef.current = window.setTimeout(() => {
        toastTimerRef.current = null;
        setToastVisible(false);
      }, TOAST_LIFETIME_MS);
      return succeeded;
    };

    if (!text || label.toLowerCase().includes('downloaded')) {
      return Promise.resolve(showFeedback());
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => showFeedback()).catch(() => showFeedback(false));
    } else {
      return Promise.resolve(showFeedback(false));
    }
  }, []);

  const openPalette = useCallback(() => { heySound.playTick(720); setPaletteOpen(true); }, []);
  const copyReactionId = toast?.success ? toast.id : null;
  return (
    <DesignContext.Provider value={{ theme, globalStyle, handleStyleChange, handleCopy, handleOpenDocs, handleNavigate, openPalette, copyReactionId }}>
    <div id="heyicons-page" className="min-h-screen bg-canvas text-ink transition-colors duration-[var(--duration-fast)]">
      {/* Subtle tactile paper grain overlay */}
      <div className="hey-grain" aria-hidden="true" />

      <a href="#main-content" className="hey-skip-link" onClick={(event) => {
        event.preventDefault();
        const main = document.getElementById('main-content');
        main?.focus({ preventScroll: true });
        main?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }}>Skip to main content</a>
      <Header
        theme={theme}
        globalStyle={globalStyle}
        soundEnabled={soundEnabled}
        activePage={activePage ?? "home"}
        onNavigate={handleNavigate}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
      />

      {children}
      <Footer showClosingCta={activePage !== 'docs' && activePage !== 'changeset'} globalStyle={globalStyle} onOpenDocs={handleOpenDocs}
        onOpenIcons={() => handleNavigate('icons')} onOpenChangeset={() => handleNavigate('changeset')} />

      {/* A single persistent Style Lens belongs to the shared app layout. */}
      <GlobalStyleRail
        routeKey={path}
        globalStyle={globalStyle}
        onStyleChange={handleStyleChange}
      />

      {/* Keyboard-first command palette (Cmd+K / Ctrl+K) */}
      <CommandPalette
        open={paletteOpen}
        globalStyle={globalStyle}
        theme={theme}
        onClose={() => setPaletteOpen(false)}
        onStyleChange={handleStyleChange}
        onToggleTheme={handleToggleTheme}
        onCopy={handleCopy}
        onOpenDocs={handleOpenDocs}
        onOpenIcons={() => handleNavigate('icons')}
        onOpenChangeset={() => handleNavigate('changeset')}
      />

      <FeedbackToast toast={toast} visible={toastVisible} />
    </div>
    </DesignContext.Provider>
  );
}
