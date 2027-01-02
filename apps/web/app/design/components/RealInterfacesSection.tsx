import { useState } from 'react';
import { ICON_STYLES, type IconStyleId } from '../data/heyicons';
import { heySound } from '../utils/sound';
import { HeyIcon } from './HeyIcon';
import { SlidingTabs } from './SlidingTabs';

interface RealInterfacesSectionProps {
  globalStyle: IconStyleId;
  onStyleChange: (style: IconStyleId) => void;
}

interface TodoItem {
  id: string;
  label: string;
  done: boolean;
}

const INITIAL_TODOS: TodoItem[] = [
  { id: 'audit', label: 'Review 24px optical grid', done: true },
  { id: 'tokens', label: 'Sync dark-mode stroke tokens', done: false },
  { id: 'release', label: 'Publish tree-shakeable ESM', done: false },
];

function StatusBar() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between px-5 pb-1.5 pt-2.5 text-[10px] font-semibold tracking-tight text-ink"
    >
      <span className="tabular-nums">9:41</span>
      {/* Dynamic Island pill */}
      <span className="h-[18px] w-[62px] rounded-full bg-[#141312] dark:bg-[#0A0908]" />
      <span className="flex items-center gap-1 text-ink">
        {/* Signal bars */}
        <svg width="11" height="8" viewBox="0 0 11 8" fill="currentColor">
          <rect x="0" y="5" width="2" height="3" rx="0.6" />
          <rect x="3" y="3.5" width="2" height="4.5" rx="0.6" />
          <rect x="6" y="1.8" width="2" height="6.2" rx="0.6" />
          <rect x="9" y="0" width="2" height="8" rx="0.6" />
        </svg>
        {/* Battery */}
        <span className="flex h-[8px] w-[15px] items-center rounded-[2.5px] border border-current p-[1px]">
          <span className="h-full w-full rounded-[1px] bg-current" />
        </span>
      </span>
    </div>
  );
}

export function RealInterfacesSection({
  globalStyle,
  onStyleChange,
}: RealInterfacesSectionProps) {
  const uiStyle = globalStyle;
  const [balance, setBalance] = useState(500);
  const [todos, setTodos] = useState<TodoItem[]>(INITIAL_TODOS);
  const [goalBoost, setGoalBoost] = useState(0);

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextDone = !item.done;
        heySound.playToggle(nextDone);
        return { ...item, done: nextDone };
      })
    );
  };

  const completedCount = todos.filter((t) => t.done).length;
  const growthPct = 24 + completedCount * 4;
  const displayEarnings = 100000 + goalBoost * 12500;

  return (
    <section
      id="interfaces"
      aria-labelledby="interfaces-heading"
      className="home-section bg-surface"
    >
      <div className="home-shell">
        <div className="home-section-head">
          <div className="home-section-copy" data-scroll-reveal="rise">
            <h2 id="interfaces-heading" className="home-heading max-w-lg">
              A consistent visual language
            </h2>
          </div>
          <div className="home-section-side">
            <p className="home-lead home-lead-flush">
              See the same icons across mobile apps, dashboards, and controls. Switch styles to compare them live.
            </p>
            <SlidingTabs<IconStyleId>
              ariaLabel="Global interface icon style"
              items={ICON_STYLES.map((s) => ({ id: s.id, label: s.name }))}
              value={uiStyle}
              onChange={onStyleChange}
              className="w-fit rounded-control border border-line bg-subtle p-1"
              buttonClassName="h-8 rounded-inner px-3 text-xs"
            />
          </div>
        </div>

        {/* Asymmetric 4-Card Premium Bento Grid */}
        <div className="home-content-gap grid grid-cols-1 gap-4 lg:grid-cols-12 lg:grid-rows-[minmax(290px,auto)_minmax(290px,auto)]">
          {/* 1. TALL LEFT — Mobile Interface */}
          <article data-scroll-reveal="rise" className="bento-card relative flex flex-col justify-between overflow-hidden rounded-panel lg:col-span-4 lg:row-span-2">
            {/* Phone Visual Stage */}
            <div className="relative flex flex-1 justify-center overflow-hidden px-6 pt-8">
              <div className="bento-phone relative w-full max-w-[272px] overflow-hidden rounded-t-[40px] border-x-[6px] border-t-[6px] border-[#1A1918] bg-surface pb-16 dark:border-[#34302B]">
                <StatusBar />

                {/* App Header */}
                <div className="flex items-center justify-between px-4 pb-3 pt-2">
                  <span className="text-[13px] font-semibold tracking-tight text-ink">
                    SmartHome
                  </span>
                  <div className="flex items-center gap-2 text-ink">
                    <HeyIcon name="Search" variant={uiStyle} size={15} />
                    <HeyIcon name="Bell" variant={uiStyle} size={15} />
                  </div>
                </div>

                {/* Account Balance Card */}
                <div className="mx-3.5 rounded-[18px] bg-canvas p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface text-accent shadow-xs">
                        <HeyIcon name="User" variant={uiStyle} size={11} />
                      </span>
                      <span>Nadia&apos;s Account</span>
                    </span>
                    <span className="flex items-center gap-0.5 text-dim" aria-hidden="true">
                      <span className="h-0.5 w-0.5 rounded-full bg-current" />
                      <span className="h-0.5 w-0.5 rounded-full bg-current" />
                      <span className="h-0.5 w-0.5 rounded-full bg-current" />
                    </span>
                  </div>

                  <p className="mt-3 text-[10px] text-dim">Available balance</p>
                  <p className="mt-0.5 text-[24px] font-semibold tracking-[-0.03em] text-ink tabular-nums">
                    $ {balance.toLocaleString('en-US')},00
                  </p>

                  {/* Interactive Action Pills */}
                  <div className="mt-3.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        heySound.playTick(720);
                        setBalance((b) => b + 250);
                      }}
                      className="pressable inline-flex h-7 items-center gap-1 rounded-full bg-surface px-2.5 text-[10px] font-medium text-ink shadow-xs transition-colors hover:text-accent whitespace-nowrap"
                    >
                      <HeyIcon name="TrendingUp" variant={uiStyle} size={11} />
                      <span>Top up</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        heySound.playTick(620);
                        setBalance((b) => Math.max(0, b - 100));
                      }}
                      className="pressable inline-flex h-7 items-center gap-1 rounded-full bg-surface px-2.5 text-[10px] font-medium text-ink shadow-xs transition-colors hover:text-accent whitespace-nowrap"
                    >
                      <HeyIcon name="ArrowRight" variant={uiStyle} size={11} />
                      <span>Send</span>
                    </button>
                    <span className="inline-flex h-7 items-center gap-1 rounded-full bg-surface px-2 text-[10px] font-medium text-muted shadow-xs whitespace-nowrap">
                      <HeyIcon name="Layers" variant={uiStyle} size={11} />
                      <span>Swap</span>
                    </span>
                  </div>
                </div>

                {/* Transactions Preview */}
                <div className="px-4 pt-4">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-semibold text-ink">Transactions</span>
                    <span className="font-medium text-accent">See all</span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between rounded-[14px] bg-canvas/80 px-2.5 py-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-accent">
                        <HeyIcon name="ShoppingCart" variant={uiStyle} size={13} />
                      </span>
                      <div>
                        <p className="text-[10.5px] font-semibold text-ink">
                          Studio Goods
                        </p>
                        <p className="text-[9px] text-dim">Today, 3:30 PM</p>
                      </div>
                    </div>
                    <span className="font-mono text-[10.5px] font-medium text-ink tabular-nums">
                      -$148
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between rounded-[14px] bg-canvas/60 px-2.5 py-2 opacity-70">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-subtle text-muted">
                        <HeyIcon name="Cloud" variant={uiStyle} size={13} />
                      </span>
                      <div>
                        <p className="text-[10.5px] font-semibold text-ink">
                          Cloud Hosting
                        </p>
                        <p className="text-[9px] text-dim">Yesterday</p>
                      </div>
                    </div>
                    <span className="font-mono text-[10.5px] font-medium text-muted tabular-nums">
                      -$42
                    </span>
                  </div>
                </div>
              </div>

              {/* Seamless Soft Fade Mask merging phone into card floor */}
              <div
                aria-hidden="true"
                className="bento-fade-bottom pointer-events-none absolute inset-x-0 bottom-0 h-32"
              />
            </div>

            {/* Bottom Copy */}
            <div className="relative z-10 px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
                Mobile interfaces
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                Crisp navigation, wallet actions, and status icons tuned to stay
                sharp down to 16px on compact screens.
              </p>
            </div>
          </article>

          {/* 2. WIDE TOP RIGHT — Dashboard + Overlapping Sparkline Card */}
          <article data-scroll-reveal="rise" className="bento-card relative flex flex-col justify-between overflow-hidden rounded-panel md:flex-row lg:col-span-8">
            {/* Left Copy */}
            <div className="relative z-20 flex max-w-[290px] flex-col justify-start p-5 sm:p-6">
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
                Product dashboards
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                Clean, balanced glyphs for analytics, tables, and live feeds —
                effortless to scan across light and dark modes.
              </p>
              <div className="mt-5 flex items-center gap-2 text-[11.5px] font-medium text-dim">
                <HeyIcon name="ChartBar" variant={uiStyle} size={14} className="text-accent" />
                <span className="font-mono">@heyicons/react/{uiStyle}</span>
              </div>
            </div>

            {/* Right Layered Phone + Floating Chart Composition */}
            <div className="relative flex min-h-[250px] flex-1 items-end justify-end overflow-hidden pt-4 md:min-h-[310px] md:pt-7">
              {/* Cropped Peeking iPhone Frame behind floating card */}
              <div className="bento-phone relative -mb-14 mr-[-28px] w-[250px] shrink-0 overflow-hidden rounded-t-[36px] border-x-[6px] border-t-[6px] border-[#1A1918] bg-surface pb-16 sm:mr-4 dark:border-[#34302B]">
                <StatusBar />
                <div className="flex items-center justify-between px-4 pb-2 pt-2">
                  <span className="text-[11px] font-semibold text-ink">Overview</span>
                  <div className="flex items-center gap-1.5 text-muted">
                    <HeyIcon name="Search" variant={uiStyle} size={13} />
                    <HeyIcon name="Settings" variant={uiStyle} size={13} />
                  </div>
                </div>
                <div className="mx-3 rounded-[14px] bg-canvas p-3">
                  <p className="text-[9.5px] text-dim">Active users</p>
                  <p className="mt-0.5 text-[20px] font-semibold tracking-tight text-ink tabular-nums">
                    24,800
                  </p>
                  <div className="mt-2.5 flex gap-1.5">
                    <span className="h-5 w-14 rounded-full bg-surface" />
                    <span className="h-5 w-12 rounded-full bg-surface" />
                  </div>
                </div>
              </div>

              {/* Floating Elevated Sparkline Card overlapping phone */}
              <div className="bento-float absolute bottom-8 left-6 z-20 w-[228px] rounded-[20px] border border-line/80 bg-surface p-4 sm:left-auto sm:right-[156px]">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold text-ink">
                    Trending usage
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <HeyIcon name="Star" variant={uiStyle} size={12} />
                  </span>
                </div>

                {/* Soft Vermilion Sparkline SVG */}
                <div className="mt-2.5 h-[62px] w-full">
                  <svg
                    viewBox="0 0 200 62"
                    fill="none"
                    className="h-full w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="heySparkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 44 L22 36 L40 48 L64 26 L88 34 L112 18 L138 24 L164 14 L200 20 L200 62 L0 62 Z"
                      fill="url(#heySparkGrad)"
                    />
                    <path
                      d="M0 44 L22 36 L40 48 L64 26 L88 34 L112 18 L138 24 L164 14 L200 20"
                      stroke="var(--brand-accent)"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-line pt-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <HeyIcon name="Layers" variant={uiStyle} size={12} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold leading-tight text-ink">
                        Heyicons UI
                      </p>
                      <p className="font-mono text-[9px] text-dim">NPM</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[11px] font-semibold leading-tight text-ink tabular-nums">
                      24.8k
                    </p>
                    <p className="font-mono text-[9.5px] font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                      +14.2%
                    </p>
                  </div>
                </div>
              </div>

              {/* Soft bottom fade to integrate phone gracefully */}
              <div
                aria-hidden="true"
                className="bento-fade-bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16"
              />
            </div>
          </article>

          {/* 3. BOTTOM MIDDLE — Overlapping Control & To-do Cards */}
          <article data-scroll-reveal="rise" className="bento-card relative flex flex-col justify-between overflow-hidden rounded-panel p-5 sm:p-6 lg:col-span-4">
            <div className="relative z-20">
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
                Feel in control
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                A clean, consistent interface that turns complex controls into
                calm, readable steps.
              </p>
            </div>

            {/* Overlapping Floating Cards Stage */}
            <div className="relative mt-6 h-[168px] w-full">
              {/* Back-left Metric Card */}
              <div className="bento-float absolute bottom-0 left-0 w-[62%] rounded-[20px] border border-line/80 bg-surface p-4 pb-8">
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <HeyIcon name="Grid" variant={uiStyle} size={15} />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    +{growthPct}%
                  </span>
                </div>
                <p className="mt-5 text-[10.5px] text-dim">Active icons</p>
                <p className="mt-0.5 text-[22px] font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  728
                </p>
              </div>

              {/* Front-right Interactive To-do Card */}
              <div className="bento-float absolute bottom-1 right-0 z-10 w-[56%] rounded-[18px] border border-line/80 bg-surface p-3.5">
                <div className="flex items-center justify-between gap-2 pb-2">
                  <span className="text-[11px] font-semibold text-ink">
                    To do list
                  </span>
                  <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[9px] font-semibold text-accent">
                    {completedCount}/{todos.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {todos.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleTodo(item.id)}
                      className="pressable flex w-full cursor-pointer items-start gap-1.5 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-150 ${
                          item.done
                            ? 'border-accent bg-accent text-white'
                            : 'border-line-strong bg-canvas'
                        }`}
                      >
                        {item.done && (
                          <span className="animate-glyph-enter flex items-center justify-center">
                            <HeyIcon name="Check" variant="two-tone" size={9} color="currentColor" />
                          </span>
                        )}
                      </span>
                      <span
                        className={`text-[9.5px] leading-snug transition-opacity duration-150 ${
                          item.done ? 'text-dim line-through opacity-70' : 'text-muted'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div
                aria-hidden="true"
                className="bento-fade-bottom pointer-events-none absolute inset-x-[-28px] bottom-[-28px] z-20 h-14"
              />
            </div>
          </article>

          {/* 4. BOTTOM RIGHT — Cropped Phone Top + Floating Goals Card */}
          <article data-scroll-reveal="rise" className="bento-card relative flex flex-col justify-between overflow-hidden rounded-panel p-5 pb-0 sm:p-6 sm:pb-0 lg:col-span-4">
            <div className="relative z-20">
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
                Ship faster
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                Track installs, releases, and milestones with unified icons
                straight from your React imports.
              </p>
            </div>

            {/* Cropped Phone Top + Overlapping Metric Card */}
            <div className="relative mt-6 flex h-[176px] items-end justify-center overflow-hidden">
              {/* Top of iPhone peeking up from bottom */}
              <div className="bento-phone relative w-[240px] rounded-t-[36px] border-x-[6px] border-t-[6px] border-[#1A1918] bg-surface pb-28 dark:border-[#34302B]">
                <StatusBar />
                <div className="flex items-center justify-end gap-2 px-4 pt-3 text-muted">
                  <HeyIcon name="Search" variant={uiStyle} size={14} />
                  <HeyIcon name="Bell" variant={uiStyle} size={14} />
                </div>
              </div>

              {/* Floating Total Installs Card overlapping phone top */}
              <button
                type="button"
                onClick={() => {
                  heySound.playTick(760);
                  setGoalBoost((g) => g + 1);
                }}
                title="Click to simulate new installs"
                className="bento-float pressable absolute bottom-7 left-0 z-20 w-[72%] max-w-[218px] cursor-pointer rounded-[18px] border border-line/80 bg-surface p-4 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] text-dim">Total installs</span>
                  <span className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    +{200 + goalBoost * 25}%
                  </span>
                </div>
                <p className="mt-1.5 text-[24px] font-semibold tracking-[-0.035em] text-ink tabular-nums">
                  {displayEarnings.toLocaleString('en-US')}
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[9.5px] text-muted">
                  <HeyIcon name="Download" variant={uiStyle} size={11} className="text-accent" />
                  <span>ESM · Tree-shakeable</span>
                </div>
              </button>

              {/* Soft seamless bottom fade */}
              <div
                aria-hidden="true"
                className="bento-fade-bottom pointer-events-none absolute inset-x-[-28px] bottom-0 z-30 h-16"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
