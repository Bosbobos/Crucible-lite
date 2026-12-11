// Проба смены экрана (раунд 5, docs/worklog.md). Все экраны стоят на листах одной ширины с общим верхним краем.
// Своя последовательность без View Transitions: бумага главного листа остаётся на месте под содержимым (без просвета серого стола),
// а поверх перетекают меняющиеся грани и верхняя цветная полоса. Вариант и темп — в сайдбаре и Настройках, localStorage.
import {reducedMotion} from './engine';

export type SwitchVariant = 'none' | 'sheet-ink' | 'sheet-edge' | 'sheet-same' | 'sheet-corners';
export const SWITCH_VARIANTS: {value: SwitchVariant; label: string; short: string; note: string}[] = [
  {value: 'none', label: 'Без анимации', short: 'Нет', note: 'Мгновенная смена экрана без перехода — точка отсчёта.'},
  {value: 'sheet-ink', label: 'Контур + тушь', short: 'Тушь', note: 'Текст растворяется с размытием, все листы перетекают в новую раскладку, затем текст собирается из размытия.'},
  {value: 'sheet-edge', label: 'Тонкая грань', short: 'Грань', note: 'Бумага главного листа держится под содержимым без мигания, а поверх быстрого кросс-фейда перетекают золотые грани главных блоков.'},
  {value: 'sheet-same', label: 'На одном листе', short: 'На листе', note: 'Лист остаётся на месте, верхняя цветная полоса плавно меняет тон, а перетекают только реально изменившиеся грани раскладки.'},
  {value: 'sheet-corners', label: 'Золотые уголки', short: 'Уголки', note: 'На неподвижном листе с перетекающей верхней полосой по углам главных блоков разъезжаются фирменные золотые уголки и тонкая нить.'},
];
/** Длительности, мс: перетекание и проявление текста. Настраиваются ползунками в Настройках. */
export const SWITCH_MORPH = {min: 100, max: 400, step: 20, defaultValue: 280};
export const SWITCH_INK = {min: 100, max: 600, step: 20, defaultValue: 400};

const VARIANT_KEY = 'crucible-switch-variant', MORPH_KEY = 'crucible-switch-morph', INK_KEY = 'crucible-switch-ink';
const read = (k: string) => {try {return localStorage.getItem(k);} catch {return null;}};
const write = (k: string, v: string) => {try {localStorage.setItem(k, v);} catch { /* только на эту вкладку */ }};
const ranged = (k: string, r: {min: number; max: number; defaultValue: number}) => {
  const n = Number(read(k));
  return read(k) !== null && Number.isFinite(n) ? Math.min(r.max, Math.max(r.min, n)) : r.defaultValue;
};

export function switchVariant(): SwitchVariant {
  const v = read(VARIANT_KEY) as SwitchVariant | null;
  return v && SWITCH_VARIANTS.some(x => x.value === v) ? v : 'sheet-same';
}
export const switchMorphMs = () => ranged(MORPH_KEY, SWITCH_MORPH);
export const switchInkMs = () => ranged(INK_KEY, SWITCH_INK);
const variantListeners = new Set<() => void>();
export function subscribeSwitchVariant(fn: () => void) {
  variantListeners.add(fn);
  return () => {variantListeners.delete(fn);};
}
export function setSwitchVariant(v: SwitchVariant) {write(VARIANT_KEY, v); variantListeners.forEach(fn => fn());}
export function setSwitchMorphMs(ms: number) {write(MORPH_KEY, String(ms));}
export function setSwitchInkMs(ms: number) {write(INK_KEY, String(ms));}

const MORPH_EASE = 'cubic-bezier(.4,0,.3,1)', INK_EASE = 'linear', OUT_EASE = 'cubic-bezier(.37,0,.63,1)';
const INK_FRAMES: Keyframe[] = [
  {opacity: 0, filter: 'blur(1.6px)'},
  {opacity: .1, filter: 'blur(1.35px)', offset: .2},
  {opacity: .32, filter: 'blur(1px)', offset: .4},
  {opacity: .62, filter: 'blur(.55px)', offset: .62},
  {opacity: .88, filter: 'blur(.2px)', offset: .82},
  {opacity: 1, filter: 'none'},
];
const INK_CLEAN: Keyframe[] = INK_FRAMES.map(({filter: _f, ...k}) => k);
const TEXT_START = .35;
const NEAR_SCALE = .8;
const SKIP = 'dialog,.sr-only,.character-dock,.hero-dock-host,.dk-svg,.burnlay,.today-banner-blueprint,.today-banner-cut,.today-banner-wall';

/* ---------- Листы: бумага экрана ---------- */
type Stripe = {h: string; bg: string; bgImg: string};
type Paper = {x: number; y: number; w: number; h: number; bg: string; radius: string; shadow: string;
  bw: [string, string, string, string]; bc: [string, string, string, string]; depth: number;
  decor: boolean;
  tex: {backgroundImage: string; backgroundSize: string; backgroundPosition: string; backgroundRepeat: string} | null;
  stripe: Stripe | null};
const transparent = (c: string) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);

/** Верхняя цветная полоса листа (::before высотой 2–8 px или фоновый градиент у верхнего края). */
function readStripe(el: HTMLElement, cs: CSSStyleDeclaration): Stripe | null {
  const b = getComputedStyle(el, '::before');
  const bh = parseFloat(b.height);
  if (b.content !== 'none' && bh >= 2 && bh <= 8 && (b.backgroundImage !== 'none' || !transparent(b.backgroundColor))) {
    return {h: b.height, bg: b.backgroundColor, bgImg: b.backgroundImage};
  }
  if (cs.backgroundImage !== 'none' && /\b[2-6]px\b/.test(cs.backgroundSize)) {
    return {h: '4px', bg: 'transparent', bgImg: cs.backgroundImage};
  }
  return null;
}

/** Листы экрана: элементы с собственной бумагой, крупные и в окне. */
function papers(root: Element): Paper[] {
  const vh = window.innerHeight, out: Paper[] = [];
  const walk = (el: Element, under: string, depth: number, level = 0) => {
    if (level > 9) return;
    for (const c of el.children) {
      if (!(c instanceof HTMLElement) || c.closest(SKIP)) continue;
      const r = c.getBoundingClientRect(), cs = getComputedStyle(c);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed' || r.bottom <= 0 || r.top >= vh) continue;
      const bg = cs.backgroundColor;
      const area = r.width * r.height, side = Math.min(r.width, r.height);
      if (!transparent(bg) && bg !== under && area >= 3000 && side >= 16) {
        const decor = area < 15000 || side < 120 || depth >= 3;
        out.push({x: r.left, y: r.top, w: r.width, h: r.height, bg, radius: cs.borderRadius, shadow: cs.boxShadow,
          bw: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
          bc: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor], depth, decor,
          tex: cs.backgroundImage && cs.backgroundImage !== 'none' ? {backgroundImage: cs.backgroundImage, backgroundSize: cs.backgroundSize, backgroundPosition: cs.backgroundPosition, backgroundRepeat: cs.backgroundRepeat} : null,
          stripe: depth === 0 ? readStripe(c, cs) : null});
        walk(c, bg, depth + 1, level + 1);
      } else walk(c, transparent(bg) ? under : bg, depth, level + 1);
    }
  };
  walk(root, getComputedStyle(root).backgroundColor, 0);
  out.sort((a, b) => a.depth - b.depth || b.w * b.h - a.w * a.h);
  return [...out.filter(p => !p.decor).slice(0, 18), ...out.filter(p => p.decor).slice(0, 40)];
}

/** Обрезает прямоугольник по видимой части окна, чтобы нижняя грань и уголки длинных листов были видны в кадре. */
const clipViewport = (p: Paper, vh: number): Paper => {
  const top = Math.max(0, p.y), bottom = Math.min(vh - 8, p.y + p.h);
  return {...p, y: top, h: Math.max(28, bottom - top)};
};
/** Изменилась ли геометрия блока заметно (больше 6 px по любой грани). */
const moved = (a: Paper, b: Paper) =>
  Math.abs(a.x - b.x) > 6 || Math.abs(a.y - b.y) > 6 || Math.abs(a.w - b.w) > 6 || Math.abs(a.h - b.h) > 6;

const overlap = (a: Paper, b: Paper) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? (w * h) / (a.w * a.h + b.w * b.h - w * h) : 0;
};
const dist = (a: Paper, b: Paper) => Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2);
function nearest(p: Paper, list: Paper[]): Paper {
  let best = list[0], score = -Infinity;
  for (const q of list) {
    const s = overlap(p, q) * 2 - dist(p, q) / 2000 - Math.abs(p.depth - q.depth) * .3;
    if (s > score) {score = s; best = q;}
  }
  return best;
}
const frame = (p: Paper): Keyframe => ({left: p.x + 'px', top: p.y + 'px', width: p.w + 'px', height: p.h + 'px', backgroundColor: p.bg,
  borderRadius: p.radius, boxShadow: p.shadow === 'none' ? '0 0 0 0 transparent' : p.shadow,
  borderTopWidth: p.bw[0], borderRightWidth: p.bw[1], borderBottomWidth: p.bw[2], borderLeftWidth: p.bw[3],
  borderTopColor: p.bc[0], borderRightColor: p.bc[1], borderBottomColor: p.bc[2], borderLeftColor: p.bc[3]});

function texture(d: HTMLElement, p: Paper): HTMLElement | null {
  if (!p.tex) return null;
  const t = document.createElement('div');
  t.className = 'sw-tex';
  Object.assign(t.style, p.tex);
  d.appendChild(t);
  return t;
}

/** Части верхней панели, которые меняются вместе с экраном. Поиск и герой остаются на месте — их не трогаем. */
const chrome = () => [...document.querySelectorAll<HTMLElement>('header.topbar > :not(.topbar-actions), header.topbar > .topbar-actions > :not(.topbar-search-btn):not(.hero-launcher):not(.demo-profile)')];

/* ---------- Переход ---------- */
let swapping = false;
let abort: (() => void) | null = null;
export const sheetSwapping = () => swapping;
const INPUT = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

function topLevel(all: Paper[]): Paper[] {
  const main = all.filter(p => !p.decor);
  if (!main.length) return [];
  const d0 = main[0].depth;
  return main.filter(p => p.depth === d0).slice(0, 3);
}

function sectionBlocks(all: Paper[], vh: number): Paper[] {
  return all.filter(p => !p.decor && p.depth <= 1).slice(0, 5).map(p => clipViewport(p, vh));
}

/**
 * Смена экрана с перетеканием листов или граней.
 * - `sheet-ink`: прежний режим (все листы и убранство + размытие).
 * - `sheet-edge`, `sheet-same`, `sheet-corners`: под содержимым держится бумага главного листа (без просвета серого стола),
 *   контент быстро сменяется чистым opacity без размытия, а поверх перетекают грани/уголки главных блоков и верхняя полоса.
 */
export function sheetTransition(apply: () => void, settle: () => Promise<void>) {
  abort?.();
  const main = document.querySelector<HTMLElement>('main.main');
  const v = switchVariant();
  if (!main || reducedMotion() || v === 'none') {apply(); return;}
  const MORPH = switchMorphMs(), INK = switchInkMs();
  const isInk = v === 'sheet-ink';
  const OUT = Math.round(MORPH * (isInk ? .65 : .28));
  const INK_DUR = Math.round(INK * (isInk ? 1 : .38));
  const MORPH_SCALE = isInk ? 1 : .76;
  const TEXT_AT = isInk ? TEXT_START : .08;
  const root = document.documentElement, path0 = location.pathname;
  swapping = true;
  const anims: Animation[] = [], timers: number[] = [];
  let applied = false, done = false, unOut = () => {}, unHead = () => {};
  const anim = (el: Element, f: Keyframe[], o: KeyframeAnimationOptions) => {const a = el.animate(f, o); anims.push(a); return a;};

  const box = main.getBoundingClientRect();
  const clip = `inset(${Math.max(0, box.top)}px 0 0 ${Math.max(0, box.left)}px)`;
  const mkLayer = (z: string) => {
    const l = document.createElement('div');
    l.className = 'sw-sheets';
    l.setAttribute('aria-hidden', 'true');
    l.style.clipPath = clip;
    l.style.zIndex = z;
    return l;
  };
  const paperLayer = mkLayer('-1');
  const accentLayer = isInk ? null : mkLayer('30');
  const mkSheet = (layer: HTMLElement, p: Paper, cls = 'sw-sheet', withTex = true) => {
    const d = document.createElement('div');
    d.className = cls;
    Object.assign(d.style, frame(p) as Record<string, string>);
    if (withTex) texture(d, p);
    layer.appendChild(d);
    return d;
  };

  const allOlds = papers(main);
  const oldBase = isInk ? allOlds : topLevel(allOlds);
  const oldSections = isInk ? [] : sectionBlocks(allOlds, window.innerHeight);

  const opts = {passive: true, capture: true} as const;
  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    INPUT.forEach(ev => document.removeEventListener(ev, finish, opts));
    if (!applied) {applied = true; apply();}
    unOut();
    unHead();
    anims.forEach(a => {try {a.finish();} catch {a.cancel();}});
    root.classList.remove('sw-holding');
    paperLayer.remove();
    accentLayer?.remove();
    swapping = false;
    if (abort === finish) abort = null;
  };
  abort = finish;
  INPUT.forEach(ev => document.addEventListener(ev, finish, opts));
  if (!oldBase.length) {finish(); return;}

  const oldBaseEls = oldBase.map(p => mkSheet(paperLayer, p)), t0 = performance.now();
  document.body.appendChild(paperLayer);
  if (accentLayer) document.body.appendChild(accentLayer);

  const outFrames: Keyframe[] = isInk ? [{opacity: 1, filter: 'none'}, {opacity: 0, filter: 'blur(1.6px)'}] : [{opacity: 1}, {opacity: 0}];
  const outs = [...main.children, ...chrome()].map(c => c.animate(outFrames, {duration: OUT, easing: OUT_EASE, fill: 'forwards'}));
  unOut = () => outs.forEach(a => a.cancel());

  timers.push(window.setTimeout(async () => {
    if (done) return;
    applied = true;
    root.classList.add('sw-holding');
    apply();
    unOut();
    const heads = chrome().map(c => c.animate([{opacity: 0}, {opacity: 0}], {duration: 1e6, fill: 'both'}));
    unHead = () => heads.forEach(a => a.cancel());
    await settle();
    if (done) return;
    requestAnimationFrame(() => {
      if (done) return;
      const cur = () => document.querySelector<HTMLElement>('main.main') || main;
      const allNews = papers(cur());
      const newBase = isInk ? allNews : topLevel(allNews);
      const news = newBase.filter(p => !p.decor), oldMain = oldBase.filter(p => !p.decor);
      if (!news.length || !oldMain.length) {finish(); return;}
      const dur = Math.round(MORPH * MORPH_SCALE * (location.pathname === path0 ? NEAR_SCALE : 1));
      const at = Math.max(0, OUT - (performance.now() - t0));

      // Подложка бумаги: в sheet-ink — все листы; в спокойных режимах — только главный лист (чтобы бумага не мигала в серый фон).
      const morphPaper = (d: HTMLElement, from: Paper, to: Paper, fadeOut = false) => {
        Object.assign(d.style, frame(to) as Record<string, string>);
        const o0 = {duration: dur, delay: at, easing: OUT_EASE, fill: 'both'} as const;
        d.querySelectorAll('.sw-tex').forEach(t => anim(t, [{opacity: 1}, {opacity: 0}], o0));
        const tex = texture(d, to);
        if (tex && !fadeOut) anim(tex, [{opacity: 0}, {opacity: 1}], o0);
        const sx = from.w / Math.max(1, to.w), sy = from.h / Math.max(1, to.h);
        const t: Keyframe[] = [{transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${sx},${sy})`}, {transform: 'none'}];
        if (fadeOut) {t[0].opacity = 1; t[1].opacity = 0;}
        const o = {duration: dur, delay: at, easing: MORPH_EASE, fill: 'both'} as const;
        anim(d, t, o);
        const {left: _l, top: _t, width: _w, height: _h, ...paint0} = frame(from), {left: _l2, top: _t2, width: _w2, height: _h2, ...paint1} = frame(to);
        anim(d, [paint0, paint1], o);
      };

      const targeted = new Set<Paper>(), order = new Map<Element, number>();
      oldBase.forEach((o, i) => {
        if (o.decor) {
          anim(oldBaseEls[i], [{opacity: 1}, {opacity: 0}], {duration: Math.round(dur * .5), delay: at, easing: OUT_EASE, fill: 'both'});
          order.set(oldBaseEls[i], 20 + o.depth);
          return;
        }
        const n = nearest(o, news);
        const merge = targeted.has(n) || nearest(n, oldMain) !== o;
        if (!merge) targeted.add(n);
        morphPaper(oldBaseEls[i], o, n, merge);
        order.set(oldBaseEls[i], merge ? -1 : n.depth);
      });
      news.filter(n => !targeted.has(n)).forEach(n => {const o = nearest(n, oldMain), d = mkSheet(paperLayer, o); morphPaper(d, o, n); order.set(d, n.depth);});
      newBase.filter(n => n.decor).forEach(n => {
        const d = mkSheet(paperLayer, n);
        anim(d, [{opacity: 0}, {opacity: 1}], {duration: Math.round(dur * .5), delay: at + Math.round(dur * .3), easing: OUT_EASE, fill: 'both'});
        order.set(d, 40 + n.depth);
      });
      [...paperLayer.children].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0)).forEach(d => paperLayer.appendChild(d));

      // Верхний акцентный слой для спокойных режимов: полоса листа + перетекающие грани / золотые уголки главных блоков.
      if (accentLayer) {
        const oEdge = {duration: dur, delay: at, easing: MORPH_EASE, fill: 'both'} as const;
        // 1) Плавное перетекание верхней цветной полосы листа («На одном листе» и «Золотые уголки»)
        if ((v === 'sheet-same' || v === 'sheet-corners') && (oldMain[0].stripe || news[0].stripe)) {
          const host = news[0];
          const addStripe = (s: Stripe, fromOp: number, toOp: number) => {
            const el = document.createElement('div');
            el.className = 'sw-stripe';
            Object.assign(el.style, {left: host.x + 'px', top: host.y + 'px', width: host.w + 'px', height: s.h, backgroundColor: s.bg, backgroundImage: s.bgImg});
            accentLayer.appendChild(el);
            anim(el, [{opacity: fromOp}, {opacity: toOp}], {duration: dur, delay: at, easing: OUT_EASE, fill: 'both'});
          };
          if (oldMain[0].stripe) addStripe(oldMain[0].stripe, 1, 0);
          if (news[0].stripe) addStripe(news[0].stripe, 0, 1);
        }

        // 2) Перетекание граней или золотых уголков главных блоков раскладки (depth <= 1, в пределах окна)
        const newSections = sectionBlocks(allNews, window.innerHeight);
        if (oldSections.length && newSections.length) {
          const addAccent = (from: Paper, to: Paper, fadeOut = false) => {
            // В «На одном листе» не рисуем лишнюю вспыхивающую рамку для блока, который стоит на том же месте
            if (v === 'sheet-same' && !fadeOut && !moved(from, to)) return;
            const sx = from.w / Math.max(1, to.w), sy = from.h / Math.max(1, to.h);
            const fromT = `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${sx},${sy})`;
            const opFrames: Keyframe[] = fadeOut
              ? [{transform: fromT, opacity: .6}, {transform: 'none', opacity: 0}]
              : [{transform: fromT, opacity: 0}, {opacity: 1, offset: .2}, {opacity: .85, offset: .72}, {transform: 'none', opacity: 0}];
            const wire = mkSheet(accentLayer, to, v === 'sheet-corners' ? 'sw-sheet sw-sheet-wire' : 'sw-sheet sw-sheet-edge', false);
            wire.style.opacity = '0';
            anim(wire, opFrames, oEdge);

            if (v === 'sheet-corners') {
              // 4 отдельных золотых уголка едут строго по translate — не растягиваются при смене пропорций
              const S = 14;
              const corners: [string, number, number, number, number][] = [
                ['tl', from.x, from.y, to.x, to.y],
                ['tr', from.x + from.w - S, from.y, to.x + to.w - S, to.y],
                ['bl', from.x, from.y + from.h - S, to.x, to.y + to.h - S],
                ['br', from.x + from.w - S, from.y + from.h - S, to.x + to.w - S, to.y + to.h - S],
              ];
              for (const [pos, fx, fy, tx, ty] of corners) {
                const c = document.createElement('div');
                c.className = `sw-corner sw-corner-${pos}`;
                c.style.left = tx + 'px';
                c.style.top = ty + 'px';
                c.style.opacity = '0';
                accentLayer.appendChild(c);
                const cf: Keyframe[] = fadeOut
                  ? [{transform: `translate(${fx - tx}px,${fy - ty}px)`, opacity: .75}, {transform: 'none', opacity: 0}]
                  : [{transform: `translate(${fx - tx}px,${fy - ty}px)`, opacity: 0}, {opacity: 1, offset: .18}, {opacity: .9, offset: .75}, {transform: 'none', opacity: 0}];
                anim(c, cf, oEdge);
              }
            }
          };

          const secTargeted = new Set<Paper>();
          oldSections.forEach(o => {
            const n = nearest(o, newSections);
            const merge = secTargeted.has(n) || nearest(n, oldSections) !== o;
            if (!merge) secTargeted.add(n);
            addAccent(o, n, merge);
          });
          newSections.filter(n => !secTargeted.has(n)).forEach(n => addAccent(nearest(n, oldSections), n));
        }
      }

      const textDelay = Math.round(dur * TEXT_AT);
      timers.push(window.setTimeout(() => {
        if (done) return;
        root.classList.remove('sw-holding');
        unHead();
        const inFrames = isInk ? INK_FRAMES : INK_CLEAN;
        [...cur().children].forEach(c => anim(c, inFrames, {duration: INK_DUR, easing: INK_EASE, fill: 'backwards'}));
        chrome().forEach(c => anim(c, INK_CLEAN, {duration: INK_DUR, easing: INK_EASE, fill: 'backwards'}));
        const wait = Math.max(INK_DUR, dur - textDelay + 16);
        timers.push(window.setTimeout(finish, wait));
      }, at + textDelay));
    });
  }, Math.round(OUT * .85)));
}
