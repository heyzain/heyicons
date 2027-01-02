/** Installs a single progressively-enhanced, one-shot observer for a page visit. */
type RevealEnvironment = Pick<Window & typeof globalThis,
  'document' | 'matchMedia' | 'IntersectionObserver' | 'innerHeight' | 'Element'>;

export function installScrollReveal(env: RevealEnvironment = window) {
  const document = env.document;
  const preference = env.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || typeof env.IntersectionObserver === 'undefined') return;

  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-reveal]'));
  const active = new Set<HTMLElement>();
  const pending = new Set<HTMLElement>();
  const settle = (element: HTMLElement) => {
    element.removeAttribute('data-reveal-active');
    active.delete(element);
  };
  const observer = new env.IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target as HTMLElement;
      if (!pending.delete(element)) continue;
      observer.unobserve(element);
      if (!element.isConnected || preference.matches || element.contains(document.activeElement)) continue;
      // A large jump or an anchor link may have already passed this target.
      if (entry.boundingClientRect.bottom <= 0) continue;
      active.add(element);
      element.setAttribute('data-reveal-active', '');
    }
  }, { rootMargin: '0px 0px 48px 0px', threshold: 0 });

  // Already visible content (e.g. a restored scroll position) never flashes.
  targets.forEach((element) => {
    if (element.getBoundingClientRect().top >= env.innerHeight) {
      pending.add(element);
      observer.observe(element);
    }
  });

  const finishAnimation = (event: AnimationEvent) => {
    const element = event.target as HTMLElement;
    if (event.animationName.startsWith('hey-reveal-') && active.has(element)) settle(element);
  };
  const finishInteraction = (event: Event) => {
    if (!(event.target instanceof env.Element)) return;
    const element = event.target.closest<HTMLElement>('[data-scroll-reveal]');
    if (!element) return;
    pending.delete(element);
    observer.unobserve(element);
    settle(element);
  };
  const stopForReducedMotion = () => {
    if (!preference.matches) return;
    observer.disconnect();
    pending.clear();
    active.forEach(settle);
  };
  document.addEventListener('animationend', finishAnimation);
  document.addEventListener('focusin', finishInteraction);
  document.addEventListener('pointerdown', finishInteraction, true);
  preference.addEventListener('change', stopForReducedMotion);
  return () => {
    observer.disconnect();
    pending.clear();
    active.forEach(settle);
    document.removeEventListener('animationend', finishAnimation);
    document.removeEventListener('focusin', finishInteraction);
    document.removeEventListener('pointerdown', finishInteraction, true);
    preference.removeEventListener('change', stopForReducedMotion);
  };
}
