import { HEYICONS_DATA, ICON_CATEGORIES } from '../data/heyicons';
import { label } from '../../families';
import { UI_ICON_SIZE } from '../utils/designSystem';
import { useMemo, useState } from 'react';
import { type IconStyleId } from '../data/heyicons';
import { heySound } from '../utils/sound';
import { HeyIcon } from './HeyIcon';
import { SlidingTabs } from './SlidingTabs';

type CategoryGroup = 'all' | 'product' | 'dev' | 'content';

interface CategoryItem {
  name: string;
  count: number;
  icon: string;
  group: Exclude<CategoryGroup, 'all'>;
  sample: string;
}

const groups: Record<string, Exclude<CategoryGroup, 'all'>> = {
  Arrows: 'product', Commerce: 'product', Favorites: 'product', Interface: 'product', Users: 'product',
  Actions: 'dev', Files: 'dev', Security: 'dev',
  Communication: 'content', Maps: 'content', Media: 'content', Time: 'content',
};
const categories: CategoryItem[] = ICON_CATEGORIES.filter((name) => name !== 'All').map((name) => {
  const items = HEYICONS_DATA.filter((icon) => icon.category === name);
  return { name, count: items.length, icon: items[0].name, group: groups[name] ?? 'product', sample: items.slice(0, 3).map((icon) => label(icon.slug)).join(', ') };
});
const GROUP_TABS: { id: CategoryGroup; label: string }[] = [
  { id: 'all', label: 'All categories' },
  { id: 'product', label: 'Product UI' },
  { id: 'dev', label: 'System & Dev' },
  { id: 'content', label: 'Media & Content' },
];

interface CategoriesSectionProps {
  globalStyle: IconStyleId;
  onOpenIcons: (category?: string) => void;
}

export function CategoriesSection({
  globalStyle,
  onOpenIcons,
}: CategoriesSectionProps) {
  const [group, setGroup] = useState<CategoryGroup>('all');

  const visible = useMemo(() => {
    if (group === 'all') return categories;
    return categories.filter((c) => c.group === group);
  }, [group]);

  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="home-section bg-canvas"
    >
      <div className="home-shell">
        <div className="home-section-head">
          <div className="home-section-copy" data-scroll-reveal="rise">
            <h2 id="categories-heading" className="home-heading">
              Browse {categories.length} categories
            </h2>
            <p className="home-lead">
              Find the right icon by product domain, from interface controls to developer tools.
            </p>
          </div>
          <div className="home-header-actions">
            <SlidingTabs<CategoryGroup>
              ariaLabel="Filter icon categories" equalWidth={false}
              items={GROUP_TABS}
              value={group}
              onChange={(nextGroup) => {
                heySound.playTick(700);
                setGroup(nextGroup);
              }}
              className="w-fit rounded-control border border-line bg-subtle p-1"
              buttonClassName="h-8 rounded-inner px-3 text-xs"
            />
          </div>
        </div>

        <div
          key={group}
          data-reveal-grid="categories"
          className="home-content-gap grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
        >
          {visible.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                heySound.playTick(680);
                onOpenIcons(cat.name.toLowerCase());
              }}
              data-category-icon={cat.icon}
              data-scroll-reveal="stagger"
              className="home-category-tile group cursor-pointer text-left"
              title={cat.sample}
            >
              <span className="home-category-icon flex h-8 w-8 items-center justify-center rounded-inner bg-surface text-ink transition-colors group-hover:text-accent">
                <HeyIcon name={cat.icon} variant={globalStyle} size={UI_ICON_SIZE.action} />
              </span>
              <span className="home-category-count font-mono text-meta text-muted tabular-nums">
                {cat.count}
              </span>
              <span className="home-category-copy min-w-0">
                <span className="block text-sm font-semibold leading-tight tracking-[-0.01em] text-ink">
                  {cat.name}
                </span>
                <span className="mt-1 block truncate text-meta leading-tight text-muted">
                  {cat.sample}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-4">
          <p className="text-xs text-muted tabular-nums" aria-live="polite">
            Showing {visible.length} of {categories.length} categories
          </p>
          <button
            type="button"
            onClick={() => onOpenIcons()}
            className="pressable inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-inner px-2 text-xs font-semibold text-ink transition-colors hover:bg-subtle hover:text-accent whitespace-nowrap"
          >
            <span>Explore full icon library</span>
            <HeyIcon name="ArrowRight" variant={globalStyle} size={UI_ICON_SIZE.small} />
          </button>
        </div>
      </div>
    </section>
  );
}
