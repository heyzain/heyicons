import { useCallback, useEffect, useRef, useState } from 'react';
import { ICON_STYLES, type IconStyleId } from '../data/heyicons';
import { heySound } from '../utils/sound';
import { HeyIcon } from './HeyIcon';
import { HeyMascot, type MascotMood } from './HeyMascot';

interface RoamingMascotProps {
  globalStyle: IconStyleId;
  copyReactionId: number | null;
  onComboStyleShift: (nextStyle: IconStyleId) => void;
}

interface PerchTarget {
  id: string;
  selector: string;
  align: 'right' | 'left';
  offsetX: number;
  offsetY: number;
  greeting: string;
}

interface IconParticle {
  id: number;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  scale: number;
  life: number;
  accent: boolean;
}

const BURST_ICONS = ['Star', 'Star', 'TrendingUp', 'Heart', 'Layers', 'Check', 'Code'];

type AnchorMode = 'hero' | 'perch' | 'footer';

const PERCHES: PerchTarget[] = [
  { id: 'playground', selector: '#playground', align: 'right', offsetX: -28, offsetY: 64, greeting: 'Pick an icon!' },
  { id: 'styles', selector: '#styles', align: 'right', offsetX: -28, offsetY: 68, greeting: '5 styles, 1 grid' },
  { id: 'categories', selector: '#categories', align: 'left', offsetX: 28, offsetY: 64, greeting: 'Find your icons here!' },
  { id: 'interfaces', selector: '#interfaces', align: 'left', offsetX: 28, offsetY: 64, greeting: 'Real UIs!' },
  { id: 'developers', selector: '#developers', align: 'right', offsetX: -28, offsetY: 68, greeting: 'Tree-shakeable' },
  { id: 'ecosystem', selector: '#ecosystem', align: 'right', offsetX: -28, offsetY: 64, greeting: 'Figma + Agents' },
  { id: 'open-source', selector: '#open-source', align: 'right', offsetX: -28, offsetY: 64, greeting: 'Built in open!' },
  { id: 'faqs', selector: '#faqs', align: 'left', offsetX: 28, offsetY: 64, greeting: 'Got questions?' },
];

const TAP_LINES = ['Hey!', 'Boop!', 'Drag & fling me!', 'Double-tap to bonk'];
const BONK_LINES = ['Whoa!', 'Bonk!', 'Rolling down!', 'Oof!'];

const MASCOT_SIZE = 56;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Single Unified Traveling Heyicons Mascot:
 * - Docks centered inside `#mascot-hero-slot` at the top of the page.
 * - Glides smoothly across mid-page section perches as you scroll.
 * - Lands centered inside `#mascot-footer-slot` when reaching the closing CTA.
 * - Retains tap-to-wave, double-tap bonk, grab/drag/slingshot throw physics,
 *   real HeyIcon particle bursts, and 4-bonk combo global style shift jackpot!
 */
export function RoamingMascot({
  globalStyle,
  copyReactionId,
  onComboStyleShift,
}: RoamingMascotProps) {
  const [ready, setReady] = useState(false);
  const [rewardWink, setRewardWink] = useState(false);
  const [anchorMode, setAnchorMode] = useState<AnchorMode>('hero');
  const [isGliding, setIsGliding] = useState(false);
  const [mood, setMood] = useState<MascotMood>('happy');
  const [waving, setWaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [freePhysics, setFreePhysics] = useState(false);
  const [speech, setSpeech] = useState<string | null>(null);
  const [ringKey, setRingKey] = useState(0);
  const [particles, setParticles] = useState<IconParticle[]>([]);
  const [combo, setCombo] = useState(0);

  const mascotWrapRef = useRef<HTMLDivElement | null>(null);
  const particleElsRef = useRef<Map<number, HTMLSpanElement>>(new Map());
  const particlesRef = useRef<IconParticle[]>([]);
  const scaleXYRef = useRef({ sx: 1, sy: 1 });
  const posRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ vx: 0, vy: 0 });
  const rotRef = useRef(0);
  const perchIdxRef = useRef(0);
  const anchorModeRef = useRef<AnchorMode>('hero');
  const glideTimerRef = useRef<number | null>(null);
  const busyRef = useRef(false);
  const draggingRef = useRef(false);
  const movedDuringDragRef = useRef(false);
  const dragOffsetRef = useRef({ ox: 0, oy: 0 });
  const pointerHistoryRef = useRef<{ x: number; y: number; t: number }[]>([]);
  const clickTimerRef = useRef<number | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const comboTimerRef = useRef<number | null>(null);
  const returnTimerRef = useRef<number | null>(null);
  const physicsRafRef = useRef<number | null>(null);
  const particleRafRef = useRef<number | null>(null);
  const particleIdRef = useRef(1);
  const comboRef = useRef(0);
  const seenCopy = useRef(copyReactionId);
  const lastReward = useRef(-Infinity);
  const rewardTimer = useRef<number | null>(null);

  useEffect(() => {
    if (copyReactionId === seenCopy.current) return;
    seenCopy.current = copyReactionId;
    if (copyReactionId === null || !ready || draggingRef.current || freePhysics || busyRef.current || reducedMotion()) return;
    if (document.documentElement.dataset.inputMode === 'keyboard' || document.querySelector('dialog[open]')) return;
    const bounds = mascotWrapRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width === 0 || bounds.top < 64 || bounds.bottom > window.innerHeight) return;
    if (performance.now() - lastReward.current < 12000) return;
    lastReward.current = performance.now();
    setRewardWink(true);
    if (rewardTimer.current !== null) window.clearTimeout(rewardTimer.current);
    rewardTimer.current = window.setTimeout(() => { setRewardWink(false); rewardTimer.current = null; }, 650);
  }, [copyReactionId, ready, freePhysics]);
  useEffect(() => () => { if (rewardTimer.current !== null) window.clearTimeout(rewardTimer.current); }, []);

  // Direct-DOM transform writer — zero React re-renders during scroll, drag, or bounce physics
  const applyMascotTransform = useCallback(
    (
      nextPos = posRef.current,
      nextRot = rotRef.current,
      nextScale = scaleXYRef.current
    ) => {
      posRef.current = nextPos;
      rotRef.current = nextRot;
      scaleXYRef.current = nextScale;
      const el = mascotWrapRef.current;
      if (el) {
        el.style.transform = `translate3d(${nextPos.x.toFixed(1)}px, ${nextPos.y.toFixed(1)}px, 0) rotate(${nextRot.toFixed(1)}deg) scale(${nextScale.sx}, ${nextScale.sy})`;
      }
    },
    []
  );

  const say = useCallback((text: string, ms = 1650) => {
    setSpeech(text);
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
    }
    speechTimerRef.current = window.setTimeout(() => setSpeech(null), ms);
  }, []);

  // Spawn real HeyIcon glyph particles in the current active style
  const spawnIconBurst = useCallback((cx: number, cy: number, count = 4, power = 1) => {
    if (reducedMotion()) return;
    count = Math.min(count, 6);
    const newItems: IconParticle[] = Array.from({ length: count }).map((_, idx) => {
      const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.45;
      const speed = (3.2 + Math.random() * 3.8) * power;
      return {
        id: particleIdRef.current++,
        name: BURST_ICONS[Math.floor(Math.random() * BURST_ICONS.length)],
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6 * power,
        rot: (Math.random() - 0.5) * 40,
        vr: (Math.random() - 0.5) * 14,
        scale: 0.78 + Math.random() * 0.45,
        life: 1,
        accent: idx % 2 === 0,
      };
    });
    const merged = [...particlesRef.current, ...newItems].slice(-12);
    particlesRef.current = merged;
    setParticles(merged);
  }, []);

  // Animate real icon particles via direct DOM writes (zero React re-render per frame)
  useEffect(() => {
    if (particles.length === 0) return;
    if (particleRafRef.current !== null) return;

    const step = () => {
      const alive: IconParticle[] = [];
      let pruned = false;

      for (const p of particlesRef.current) {
        const next: IconParticle = {
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 0.22,
          vx: p.vx * 0.985,
          rot: p.rot + p.vr,
          life: p.life - 0.024,
        };
        if (next.life > 0.02) {
          alive.push(next);
          const el = particleElsRef.current.get(next.id);
          if (el) {
            el.style.transform = `translate3d(${(next.x - 10).toFixed(1)}px, ${(next.y - 10).toFixed(1)}px, 0) rotate(${next.rot.toFixed(1)}deg) scale(${next.scale})`;
            el.style.opacity = Math.max(0, next.life).toFixed(2);
          }
        } else {
          pruned = true;
          particleElsRef.current.delete(next.id);
        }
      }

      particlesRef.current = alive;
      if (alive.length === 0) {
        particleRafRef.current = null;
        setParticles([]);
        return;
      }
      if (pruned) {
        setParticles(alive);
      }
      particleRafRef.current = window.requestAnimationFrame(step);
    };

    particleRafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (particleRafRef.current !== null) {
        window.cancelAnimationFrame(particleRafRef.current);
        particleRafRef.current = null;
      }
    };
  }, [particles.length > 0]);

  const triggerGlide = useCallback((ms = 250) => {
    if (reducedMotion()) return;
    setIsGliding(true);
    if (glideTimerRef.current !== null) {
      window.clearTimeout(glideTimerRef.current);
    }
    glideTimerRef.current = window.setTimeout(() => {
      setIsGliding(false);
    }, ms);
  }, []);

  const getSlotCenter = useCallback((slotId: string) => {
    const el = document.getElementById(slotId);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      rect,
      x: rect.left + (rect.width - MASCOT_SIZE) / 2,
      y: rect.top + (rect.height - MASCOT_SIZE) / 2,
    };
  }, []);

  const computePerchCoords = useCallback((idx: number) => {
    const target = PERCHES[idx];
    if (!target) return null;
    const el = document.querySelector(target.selector);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      return {
        x: window.innerWidth - MASCOT_SIZE - 14,
        y: Math.max(76, Math.min(window.innerHeight - 136, rect.top + 56)),
      };
    }
    const shell = el.querySelector<HTMLElement>('.home-shell');
    const shellRect = shell?.getBoundingClientRect();
    const padding = shell ? getComputedStyle(shell) : null;
    const contentLeft = shellRect ? shellRect.left + parseFloat(padding?.paddingLeft || '0') : (window.innerWidth - Math.min(1152, window.innerWidth)) / 2 + 24;
    const contentRight = shellRect ? shellRect.right - parseFloat(padding?.paddingRight || '0') : window.innerWidth - contentLeft;
    const leftPerch = contentLeft - MASCOT_SIZE - 14;
    const rightPerch = contentRight + 14;
    const maxRight = window.innerWidth - MASCOT_SIZE - 46; // Leave the Style Lens clear.
    const x = target.align === 'right' && rightPerch <= maxRight
      ? rightPerch
      : leftPerch >= 8
        ? leftPerch
        : Math.max(8, Math.min(maxRight, rightPerch));
    const y = Math.max(82, Math.min(window.innerHeight - 138, rect.top + target.offsetY));
    return { x, y };
  }, []);

  const computeActiveHomeCoords = useCallback(() => {
    if (anchorModeRef.current === 'hero') {
      const hero = getSlotCenter('mascot-hero-slot');
      if (hero) return { x: hero.x, y: hero.y };
    }
    if (anchorModeRef.current === 'footer') {
      const footer = getSlotCenter('mascot-footer-slot');
      if (footer) return { x: footer.x, y: footer.y };
    }
    return computePerchCoords(perchIdxRef.current);
  }, [computePerchCoords, getSlotCenter]);

  const stopPhysics = useCallback(() => {
    if (physicsRafRef.current !== null) {
      window.cancelAnimationFrame(physicsRafRef.current);
      physicsRafRef.current = null;
    }
    if (returnTimerRef.current !== null) {
      window.clearTimeout(returnTimerRef.current);
      returnTimerRef.current = null;
    }
  }, []);

  // Increment bonk combo & trigger global style shift jackpot at combo 4!
  const registerCombo = useCallback(
    (cx: number, cy: number) => {
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      if (comboTimerRef.current !== null) {
        window.clearTimeout(comboTimerRef.current);
      }
      comboTimerRef.current = window.setTimeout(() => {
        comboRef.current = 0;
        setCombo(0);
      }, 3600);

      if (nextCombo >= 4) {
        // JACKPOT: Shift the entire site's global icon style!
        const idx = ICON_STYLES.findIndex((s) => s.id === globalStyle);
        const nextStyle = ICON_STYLES[(idx + 1) % ICON_STYLES.length];
        comboRef.current = 0;
        setCombo(0);
        heySound.playStyleJackpot();
        spawnIconBurst(cx, cy, 12, 1.35);
        setRingKey((k) => k + 1);
        say(`Style shift → ${nextStyle.name}!`, 2100);
        onComboStyleShift(nextStyle.id);
        return true;
      }

      heySound.playComboBonk(nextCombo);
      spawnIconBurst(cx, cy, 6 + nextCombo, 0.95 + nextCombo * 0.1);
      if (nextCombo >= 2) {
        say(`Bonk ×${nextCombo}!`, 1300);
      } else {
        say(BONK_LINES[Math.floor(Math.random() * BONK_LINES.length)], 1200);
      }
      return false;
    },
    [globalStyle, onComboStyleShift, say, spawnIconBurst]
  );

  // Continuously dock inside Hero slot, hop across mid-page perches, and land inside Footer slot
  useEffect(() => {
    let rafId = 0;

    const updateAnchor = () => {
      if (busyRef.current || draggingRef.current || freePhysics) return;

      const heroSlot = getSlotCenter('mascot-hero-slot');
      const footerSlot = getSlotCenter('mascot-footer-slot');

      let nextMode: AnchorMode = 'perch';
      let nextCoords: { x: number; y: number } | null = null;
      let nextPerchIdx = perchIdxRef.current;

      if (
        heroSlot &&
        heroSlot.rect.bottom > 96 &&
        heroSlot.rect.top > -40 &&
        heroSlot.rect.top < window.innerHeight * 0.78
      ) {
        nextMode = 'hero';
        nextCoords = { x: heroSlot.x, y: heroSlot.y };
      } else if (
        footerSlot &&
        footerSlot.rect.top < window.innerHeight - 54 &&
        footerSlot.rect.bottom > 48
      ) {
        nextMode = 'footer';
        nextCoords = { x: footerSlot.x, y: footerSlot.y };
      } else {
        const viewportAnchor = window.innerHeight * 0.34;
        let bestIdx = 0;
        let bestDist = Infinity;
        PERCHES.forEach((p, i) => {
          const el = document.querySelector(p.selector);
          if (!el) return;
          const r = el.getBoundingClientRect();
          const dist = Math.abs(r.top - viewportAnchor);
          if (r.top < window.innerHeight * 0.78 && r.bottom > 100 && dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        });
        nextPerchIdx = bestIdx;
        nextCoords = computePerchCoords(bestIdx);
      }

      const modeChanged = nextMode !== anchorModeRef.current;
      const perchChanged = nextMode === 'perch' && nextPerchIdx !== perchIdxRef.current;

      if (ready && (modeChanged || perchChanged)) {
        triggerGlide(250);
      }

      if (modeChanged) {
        anchorModeRef.current = nextMode;
        setAnchorMode(nextMode);
      }
      perchIdxRef.current = nextPerchIdx;

      if (nextCoords) {
        applyMascotTransform(nextCoords);
        if (!ready) {
          setReady(true);
        }
      }
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateAnchor();
      });
    };

    updateAnchor();
    const settleId = window.setTimeout(updateAnchor, 140);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [applyMascotTransform, computePerchCoords, freePhysics, getSlotCenter, ready, triggerGlide]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      stopPhysics();
      if (glideTimerRef.current !== null) window.clearTimeout(glideTimerRef.current);
      if (clickTimerRef.current !== null) window.clearTimeout(clickTimerRef.current);
      if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
      if (comboTimerRef.current !== null) window.clearTimeout(comboTimerRef.current);
    };
  }, [stopPhysics]);

  // Launch free-fall + wall-ricochet + floor-bounce physics after throwing!
  const runThrowPhysics = useCallback(() => {
    stopPhysics();
    if (reducedMotion()) {
      const home = computeActiveHomeCoords();
      if (home) applyMascotTransform(home, 0, { sx: 1, sy: 1 });
      setFreePhysics(false);
      setMood('happy');
      return;
    }
    setFreePhysics(true);
    setMood('surprised');
    let bounces = 0;
    const startedAt = performance.now();

    const tick = () => {
      const maxX = window.innerWidth - MASCOT_SIZE - 10;
      const maxY = window.innerHeight - MASCOT_SIZE - 18;
      const minX = 10;
      const minY = 72;

      let { x, y } = posRef.current;
      let { vx, vy } = velRef.current;

      vy += 0.68; // gravity
      vx *= 0.992; // air drag
      x += vx;
      y += vy;
      rotRef.current += vx * 1.45;

      let hitWall = false;
      let impactSpeed = 0;

      if (x < minX) {
        x = minX;
        impactSpeed = Math.abs(vx);
        vx = Math.abs(vx) * 0.72;
        hitWall = true;
      } else if (x > maxX) {
        x = maxX;
        impactSpeed = Math.abs(vx);
        vx = -Math.abs(vx) * 0.72;
        hitWall = true;
      }

      if (y < minY) {
        y = minY;
        impactSpeed = Math.max(impactSpeed, Math.abs(vy));
        vy = Math.abs(vy) * 0.65;
        hitWall = true;
      } else if (y > maxY) {
        y = maxY;
        impactSpeed = Math.max(impactSpeed, Math.abs(vy));
        vy = -Math.abs(vy) * 0.62;
        vx *= 0.88;
        hitWall = true;
      }

      velRef.current = { vx, vy };
      applyMascotTransform({ x, y }, rotRef.current);

      if (hitWall && impactSpeed > 3.2) {
        bounces += 1;
        const intensity = Math.min(1, impactSpeed / 22);
        heySound.playLand(intensity);
        setRingKey((k) => k + 1);
        applyMascotTransform(
          { x, y },
          rotRef.current,
          Math.abs(vx) > Math.abs(vy)
            ? { sx: 0.78, sy: 1.24 }
            : { sx: 1.26, sy: 0.76 }
        );
        window.setTimeout(() => applyMascotTransform(posRef.current, rotRef.current, { sx: 1, sy: 1 }), 130);
        if (impactSpeed > 8.5 && bounces === 1) {
          spawnIconBurst(x + MASCOT_SIZE / 2, y + MASCOT_SIZE / 2, 3, intensity);
          setMood('dizzy');
        }
      }

      const settled =
        y >= maxY - 1 && Math.abs(vy) < 1.3 && Math.abs(vx) < 0.7;

      if (settled || bounces > 5 || performance.now() - startedAt > 1800) {
        applyMascotTransform({ x, y }, 0, { sx: 1, sy: 1 });
        setMood(bounces >= 2 ? 'dizzy' : 'wink');
        if (bounces >= 2) {
          say('Whoa, what a throw!', 1400);
        }

        // Smoothly glide back home to the active socket/perch after resting
        returnTimerRef.current = window.setTimeout(() => {
          triggerGlide(350);
          const home = computeActiveHomeCoords();
          setFreePhysics(false);
          setMood('happy');
          if (home) {
            applyMascotTransform(home, 0, { sx: 1, sy: 1 });
          }
          setWaving(true);
          window.setTimeout(() => setWaving(false), 580);
        }, 1150);
        return;
      }

      physicsRafRef.current = window.requestAnimationFrame(tick);
    };

    physicsRafRef.current = window.requestAnimationFrame(tick);
  }, [applyMascotTransform, computeActiveHomeCoords, say, spawnIconBurst, stopPhysics, triggerGlide]);

  const handleSingleTap = () => {
    if (busyRef.current) return;
    heySound.playWave();
    setWaving(false);
    const line = TAP_LINES[Math.floor(Math.random() * TAP_LINES.length)];
    window.requestAnimationFrame(() => {
      setWaving(true);
      setMood('happy');
      say(line);
      window.setTimeout(() => setWaving(false), 620);
    });
  };

  const handleDoubleTap = () => {
    if (busyRef.current) return;
    stopPhysics();
    setFreePhysics(false);
    const cx = posRef.current.x + MASCOT_SIZE / 2;
    const cy = posRef.current.y + MASCOT_SIZE / 2;
    registerCombo(cx, cy);
    setMood('wink');
    if (!reducedMotion()) {
      applyMascotTransform(posRef.current, 0, { sx: 1.05, sy: .94 });
      setRingKey((k) => k + 1);
    }
    if (returnTimerRef.current !== null) window.clearTimeout(returnTimerRef.current);
    returnTimerRef.current = window.setTimeout(() => {
      applyMascotTransform(posRef.current, 0, { sx: 1, sy: 1 });
      setMood('happy');
      returnTimerRef.current = null;
    }, 220);
  };

  // Pointer drag / fling handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    stopPhysics();
    busyRef.current = false;
    draggingRef.current = true;
    movedDuringDragRef.current = false;
    setDragging(true);
    setFreePhysics(true);
    dragOffsetRef.current = {
      ox: e.clientX - posRef.current.x,
      oy: e.clientY - posRef.current.y,
    };
    pointerHistoryRef.current = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    const now = performance.now();
    const nx = Math.max(4, Math.min(window.innerWidth - MASCOT_SIZE - 4, e.clientX - dragOffsetRef.current.ox));
    const ny = Math.max(66, Math.min(window.innerHeight - MASCOT_SIZE - 8, e.clientY - dragOffsetRef.current.oy));

    if (
      !movedDuringDragRef.current &&
      Math.hypot(nx - posRef.current.x, ny - posRef.current.y) > 8
    ) {
      movedDuringDragRef.current = true;
      heySound.playGrab();
      setMood('surprised');
      say('Fling me!', 1100);
    }

    const tilt = reducedMotion() ? 0 : Math.max(-12, Math.min(12, (nx - posRef.current.x) * .7));
    applyMascotTransform({ x: nx, y: ny }, tilt);

    pointerHistoryRef.current.push({ x: e.clientX, y: e.clientY, t: now });
    if (pointerHistoryRef.current.length > 6) {
      pointerHistoryRef.current.shift();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }

    if (movedDuringDragRef.current) {
      // Compute throw velocity from recent pointer trail
      const hist = pointerHistoryRef.current;
      if (hist.length >= 2) {
        const first = hist[0];
        const last = hist[hist.length - 1];
        const dt = Math.max(16, last.t - first.t);
        velRef.current = {
          vx: Math.max(-28, Math.min(28, ((last.x - first.x) / dt) * 16)),
          vy: Math.max(-28, Math.min(28, ((last.y - first.y) / dt) * 16)),
        };
      } else {
        velRef.current = { vx: 0, vy: -4 };
      }
      runThrowPhysics();
      return;
    }

    // Not dragged — treat as tap / double-tap!
    setFreePhysics(false);
    applyMascotTransform(posRef.current, 0);
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
      handleDoubleTap();
      return;
    }
    clickTimerRef.current = window.setTimeout(() => {
      clickTimerRef.current = null;
      handleSingleTap();
    }, 230);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSingleTap();
    }
  };

  if (!ready || (posRef.current.x === 0 && posRef.current.y === 0)) return null;

  const isDockedInSocket =
    (anchorMode === 'hero' || anchorMode === 'footer') &&
    !freePhysics &&
    !dragging;

  return (
    <>
      {/* Real HeyIcon Particle Burst Layer (DOM ref animated, zero re-render per frame) */}
      {particles.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        >
          {particles.map((p) => (
            <span
              key={p.id}
              ref={(el) => {
                if (el) {
                  particleElsRef.current.set(p.id, el);
                } else {
                  particleElsRef.current.delete(p.id);
                }
              }}
              className={`absolute left-0 top-0 ${
                p.accent ? 'text-accent' : 'text-ink'
              }`}
              style={{
                transform: `translate3d(${p.x - 10}px, ${p.y - 10}px, 0) rotate(${p.rot}deg) scale(${p.scale})`,
                opacity: Math.max(0, p.life),
              }}
            >
              <HeyIcon name={p.name} variant={globalStyle} size={18} />
            </span>
          ))}
        </div>
      )}

      {/* The Single Traveling Interactive Mascot (DOM ref transform, zero scroll/drag stutter) */}
      <div
        ref={mascotWrapRef}
        data-anchor={anchorMode}
        data-free={freePhysics || dragging}
        className={`home-roaming-mascot pointer-events-none fixed left-0 top-0 z-30 ${
          freePhysics
            ? ''
            : isGliding
              ? 'transition-transform duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)]'
              : ''
        }`}
        style={{
          transform: `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) rotate(${rotRef.current}deg) scale(${scaleXYRef.current.sx}, ${scaleXYRef.current.sy})`,
        }}
      >
        {/* Vermilion impact ring */}
        {ringKey > 0 && (
          <span
            key={ringKey}
            aria-hidden="true"
            className="animate-impact-ring pointer-events-none absolute -inset-2 rounded-full border-2 border-accent"
          />
        )}

        {/* Brief combo indicator dot counter */}
        {combo >= 2 && (
          <div
            aria-hidden="true"
            className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 font-mono text-meta font-semibold text-white shadow-micro"
          >
            {combo}
          </div>
        )}

        {/* Speech reaction chip */}
        {speech && (
          <div
            aria-live="polite"
            className="animate-glyph-enter pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-control border border-line-strong bg-surface px-2.5 py-1 font-mono text-meta font-medium text-ink shadow-raised"
          >
            {speech}
          </div>
        )}

        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            draggingRef.current = false;
            setDragging(false);
            setFreePhysics(false);
            const home = computeActiveHomeCoords();
            if (home) applyMascotTransform(home, 0, { sx: 1, sy: 1 });
          }}
          onKeyDown={handleKeyDown}
          className={`pointer-events-auto flex h-14 w-14 touch-none select-none items-center justify-center rounded-panel border bg-surface text-ink backdrop-blur-md transition-[border-color,background-color] duration-150 hover:border-accent ${
            isDockedInSocket
              ? 'border-line-strong/90 shadow-raised '
              : 'dark-elevate border-line-strong bg-surface/94'
          } ${
            dragging
              ? 'cursor-grabbing border-accent'
              : freePhysics
                ? 'cursor-grab'
                : isDockedInSocket
                  ? 'cursor-grab'
                  : 'cursor-grab'
          }`}
          title="Tap to wave · Double-tap to bonk · Four bonks switch style"
          aria-label="Interactive Heyicons mascot — tap to wave, double-tap to bonk, or drag and fling"
        >
          <HeyMascot
            variant={globalStyle}
            size={36}
            mood={mood}
            wink={rewardWink && !dragging && !freePhysics && mood === "happy"}
            waving={waving}
            trackCursor={anchorMode === 'hero' && !dragging && !freePhysics}
          />
        </button>
      </div>
    </>
  );
}
