// Проба смены экрана (раунд 5, docs/worklog.md). Все экраны стоят на листах одной ширины с общим верхним краем.
// В новых режимах клон старого экрана (ghost) плавно тает прямо поверх уже отрендеренного нового экрана: нет пустого
// белого листа, нет просвета серого стола и вспышки, бумага/уголки совпадают пиксель-в-пиксель, верхняя полоса сама
// переливается в новый цвет, а новый контент мягко проявляется внутри листа.
import {reducedMotion} from './engine';

export type SwitchVariant = 'none' | 'sheet-ink' | 'sheet-cascade' | 'sheet-curtain' | 'sheet-ember';
export const SWITCH_VARIANTS: {value: SwitchVariant; label: string; short: string; note: string}[] = [
  {value: 'none', label: 'Без анимации', short: 'Нет', note: 'Мгновенная смена экрана без перехода — точка отсчёта.'},
  {value: 'sheet-ink', label: 'Контур + тушь', short: 'Тушь', note: 'Прежний вариант: все листы перетекают, текст растворяется и собирается из размытия.'},
  {value: 'sheet-cascade', label: 'Тот же лист · каскад', short: 'Каскад', note: 'Без вспышки и пустой бумаги: старый экран мягко тает прямо поверх нового листа, а свежий контент раскладывается коротким каскадом сверху вниз.'},
  {value: 'sheet-curtain', label: 'Тот же лист · проявка', short: 'Проявка', note: 'Без вспышки и сдвига текста: старый экран мягко тает поверх нового листа, а контент проявляется мягкой волной сверху вниз.'},
  {value: 'sheet-ember', label: 'Тот же лист · тление', short: 'Тление', note: 'Без вспышки: старый экран тает поверх нового листа, заголовок ловит короткое золотое тление, а тело мягко проступает каскадом.'},
];
/** Длительности, мс: перетекание/уход и проявление текста. Настраиваются ползунками в Настройках. */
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
  return v && SWITCH_VARIANTS.some(x => x.value === v) ? v : 'sheet-cascade';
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

const MORPH_EASE = 'cubic-bezier(.4,0,.3,1)', REVEAL_EASE = 'cubic-bezier(.22,1,.36,1)', INK_EASE = 'linear', OUT_EASE = 'cubic-bezier(.37,0,.63,1)';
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
const SHELL_DECOR = '.atlas-sheet-corners,.v8-corners,.sheet-corners,.today-banner-paper,.today-banner-blueprint,.today-banner-cut';

/* ---------- Листы: бумага экрана (для sheet-ink и поиска главного листа) ---------- */
type Paper = {el: HTMLElement; x: number; y: number; w: number; h: number; bg: string; radius: string; shadow: string;
  bw: [string, string, string, string]; bc: [string, string, string, string]; depth: number;
  decor: boolean;
  tex: {backgroundImage: string; backgroundSize: string; backgroundPosition: string; backgroundRepeat: string} | null};
const transparent = (c: string) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);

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
        out.push({el: c, x: r.left, y: r.top, w: r.width, h: r.height, bg, radius: cs.borderRadius, shadow: cs.boxShadow,
          bw: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
          bc: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor], depth, decor,
          tex: cs.backgroundImage && cs.backgroundImage !== 'none' ? {backgroundImage: cs.backgroundImage, backgroundSize: cs.backgroundSize, backgroundPosition: cs.backgroundPosition, backgroundRepeat: cs.backgroundRepeat} : null});
        walk(c, bg, depth + 1, level + 1);
      } else walk(c, transparent(bg) ? under : bg, depth, level + 1);
    }
  };
  walk(root, getComputedStyle(root).backgroundColor, 0);
  out.sort((a, b) => a.depth - b.depth || b.w * b.h - a.w * a.h);
  return [...out.filter(p => !p.decor).slice(0, 18), ...out.filter(p => p.decor).slice(0, 40)];
}

function primarySheetEl(root: Element): HTMLElement | null {
  const all = papers(root);
  const top = all.filter(p => !p.decor && p.depth === 0);
  const pick = top.length
    ? top.reduce((best, p) => (p.y < best.y - 12 || (Math.abs(p.y - best.y) <= 12 && p.w * p.h > best.w * best.h)) ? p : best)
    : all.find(p => !p.decor);
  return pick?.el ?? null;
}

/** Смысловые блоки содержимого внутри главного листа (сам лист остаётся на opacity: 1) и секции ниже него. */
function contentTargets(root: HTMLElement, primary: HTMLElement | null): HTMLElement[] {
  const vh = window.innerHeight, out: HTMLElement[] = [];
  const visible = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh * 1.3;
  };
  const pushInner = (host: HTMLElement) => {
    for (const c of host.children) {
      if (!(c instanceof HTMLElement) || c.matches(SHELL_DECOR) || c.closest(SKIP) || !visible(c)) continue;
      if (c.classList.contains('atlas-colonnade') && c.children.length > 1) {
        for (const col of c.children) if (col instanceof HTMLElement && visible(col)) out.push(col);
      } else out.push(c);
    }
  };
  const walkOutside = (node: HTMLElement) => {
    for (const c of node.children) {
      if (!(c instanceof HTMLElement) || c.closest(SKIP)) continue;
      if (c === primary) {pushInner(c); continue;}
      if (primary && c.contains(primary)) {walkOutside(c); continue;}
      if (visible(c)) out.push(c);
    }
  };
  walkOutside(root);
  return out.length ? out : [...root.children].filter((c): c is HTMLElement => c instanceof HTMLElement);
}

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

/** Создаёт фиксированный клон старого main.main ровно в его экранных координатах (обрезанный под topbar и sidebar). */
function createGhost(main: HTMLElement): HTMLElement {
  const box = main.getBoundingClientRect();
  const topbar = document.querySelector<HTMLElement>('header.topbar')?.getBoundingClientRect();
  const sidebar = document.querySelector<HTMLElement>('aside.sidebar')?.getBoundingClientRect();
  const clipTop = Math.max(0, topbar ? topbar.bottom : box.top);
  const clipLeft = Math.max(0, sidebar ? sidebar.right : box.left);

  const host = document.createElement('div');
  host.className = 'sw-ghost-host';
  host.setAttribute('aria-hidden', 'true');
  host.style.clipPath = `inset(${clipTop}px 0 0 ${clipLeft}px)`;

  const ghost = main.cloneNode(true) as HTMLElement;
  ghost.dataset.swGhost = '1';
  ghost.removeAttribute('id');
  ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  ghost.querySelectorAll('dialog,.character-dock,.hero-dock-host').forEach(el => el.remove());
  Object.assign(ghost.style, {
    position: 'absolute',
    left: box.left + 'px',
    top: box.top + 'px',
    width: box.width + 'px',
    margin: '0',
    boxSizing: 'border-box',
  });
  host.appendChild(ghost);
  // Вставляем в родителя main (.body), чтобы наследовались [data-ui="v4"] и CSS-переменные .shell
  (main.parentElement || document.body).appendChild(host);
  return host;
}

export function sheetTransition(apply: () => void, settle: () => Promise<void>) {
  abort?.();
  const main = document.querySelector<HTMLElement>('main.main');
  const v = switchVariant();
  if (!main || reducedMotion() || v === 'none') {apply(); return;}
  const MORPH = switchMorphMs(), INK = switchInkMs();
  const root = document.documentElement, path0 = location.pathname;
  swapping = true;
  const anims: Animation[] = [], timers: number[] = [], curtained: HTMLElement[] = [];
  let applied = false, done = false, unOut = () => {}, unHead = () => {};
  let ghostHost: HTMLElement | null = null;
  let paperLayer: HTMLElement | null = null;
  const anim = (el: Element, f: Keyframe[], o: KeyframeAnimationOptions) => {const a = el.animate(f, o); anims.push(a); return a;};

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
    curtained.forEach(el => el.classList.remove('sw-curtain'));
    root.classList.remove('sw-holding');
    ghostHost?.remove();
    paperLayer?.remove();
    swapping = false;
    if (abort === finish) abort = null;
  };
  abort = finish;
  INPUT.forEach(ev => document.addEventListener(ev, finish, opts));

  // === Новые спокойные режимы «Тот же лист, другой контент» (без вспышки и пустой бумаги) ===
  if (v !== 'sheet-ink') {
    ghostHost = createGhost(main);
    applied = true;
    apply();
    // Ждём данные и кадр раскладки под живым клоном старого экрана — ни одного пустого кадра
    void settle().then(() => {
      if (done) return;
      requestAnimationFrame(() => {
        if (done) return;
        const now = document.querySelector<HTMLElement>('main.main:not([data-sw-ghost])') || main;
        const scale = location.pathname === path0 ? NEAR_SCALE : 1;
        const ghostFade = Math.round(MORPH * .52 * scale); // ~145 мс
        const contentDelay = Math.round(ghostFade * .22);  // ~32 мс — перекрытие, никакой белой вспышки!
        const baseInk = Math.round(INK * .52 * scale);     // ~208 мс

        // 1. Старый экран мягко растворяется прямо поверх нового листа (бумага и уголки совпадают 1-в-1)
        if (ghostHost) anim(ghostHost, [{opacity: 1}, {opacity: 0}], {duration: ghostFade, easing: OUT_EASE, fill: 'forwards'});

        // 2. Новый контент приятно проявляется внутри уже лежащего на месте листа
        const primary = primarySheetEl(now);
        const targets = contentTargets(now, primary);
        let totalWait = ghostFade;

        if (v === 'sheet-curtain') {
          const revealDur = Math.round(INK * .62 * scale);
          targets.forEach((el, i) => {
            el.classList.add('sw-curtain');
            curtained.push(el);
            const delay = contentDelay + Math.min(i * 16, 64);
            anim(el, [{'--sw-reveal': '0%', opacity: .45}, {'--sw-reveal': '135%', opacity: 1}], {duration: revealDur, delay, easing: REVEAL_EASE, fill: 'both'});
          });
          totalWait = Math.max(totalWait, contentDelay + Math.min(targets.length * 16, 64) + revealDur);
        } else {
          const lift = v === 'sheet-ember' ? 4 : 5;
          const step = v === 'sheet-ember' ? 18 : 22;
          targets.forEach((el, i) => {
            const delay = contentDelay + Math.min(i * step, 120);
            anim(el, [{opacity: 0, transform: `translateY(${lift}px)`}, {opacity: 1, transform: 'none'}], {duration: baseInk, delay, easing: REVEAL_EASE, fill: 'both'});
          });
          totalWait = Math.max(totalWait, contentDelay + Math.min(targets.length * step, 120) + baseInk);

          if (v === 'sheet-ember') {
            const h1 = now.querySelector<HTMLElement>('h1');
            if (h1) {
              const emberDur = Math.round(INK * .68 * scale);
              anim(h1, [
                {textShadow: '0 0 12px rgba(212,150,42,.55), 0 0 3px rgba(184,137,46,.7)'},
                {textShadow: '0 0 7px rgba(212,150,42,.3), 0 0 2px rgba(184,137,46,.4)', offset: .5},
                {textShadow: '0 0 0 transparent'},
              ], {duration: emberDur, delay: contentDelay, easing: REVEAL_EASE, fill: 'both'});
              totalWait = Math.max(totalWait, contentDelay + emberDur);
            }
          }
        }

        chrome().forEach(c => anim(c, INK_CLEAN, {duration: Math.round(baseInk * .8), easing: INK_EASE, fill: 'both'}));
        timers.push(window.setTimeout(finish, totalWait + 20));
      });
    });
    return;
  }

  // === Прежний режим «Контур + тушь» (sheet-ink) для сравнения ===
  const OUT = Math.round(MORPH * .65);
  const box = main.getBoundingClientRect();
  paperLayer = document.createElement('div');
  paperLayer.className = 'sw-sheets';
  paperLayer.setAttribute('aria-hidden', 'true');
  paperLayer.style.clipPath = `inset(${Math.max(0, box.top)}px 0 0 ${Math.max(0, box.left)}px)`;
  paperLayer.style.zIndex = '-1';
  const mkSheet = (p: Paper) => {
    const d = document.createElement('div');
    d.className = 'sw-sheet';
    Object.assign(d.style, frame(p) as Record<string, string>);
    texture(d, p);
    paperLayer!.appendChild(d);
    return d;
  };
  const allOlds = papers(main);
  if (!allOlds.length) {finish(); return;}
  const oldBaseEls = allOlds.map(mkSheet), t0 = performance.now();
  document.body.appendChild(paperLayer);

  const outs = [...main.children, ...chrome()].map(c => c.animate([{opacity: 1, filter: 'none'}, {opacity: 0, filter: 'blur(1.6px)'}], {duration: OUT, easing: OUT_EASE, fill: 'forwards'}));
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
      const allNews = papers(cur()), news = allNews.filter(p => !p.decor), oldMain = allOlds.filter(p => !p.decor);
      if (!news.length || !oldMain.length) {finish(); return;}
      const dur = Math.round(MORPH * (location.pathname === path0 ? NEAR_SCALE : 1));
      const at = Math.max(0, OUT - (performance.now() - t0));
      const morph = (d: HTMLElement, from: Paper, to: Paper, fadeOut = false) => {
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
      allOlds.forEach((o, i) => {
        if (o.decor) {
          anim(oldBaseEls[i], [{opacity: 1}, {opacity: 0}], {duration: Math.round(dur * .5), delay: at, easing: OUT_EASE, fill: 'both'});
          order.set(oldBaseEls[i], 20 + o.depth);
          return;
        }
        const n = nearest(o, news);
        const merge = targeted.has(n) || nearest(n, oldMain) !== o;
        if (!merge) targeted.add(n);
        morph(oldBaseEls[i], o, n, merge);
        order.set(oldBaseEls[i], merge ? -1 : n.depth);
      });
      news.filter(n => !targeted.has(n)).forEach(n => {const o = nearest(n, oldMain), d = mkSheet(o); morph(d, o, n); order.set(d, n.depth);});
      allNews.filter(n => n.decor).forEach(n => {
        const d = mkSheet(n);
        anim(d, [{opacity: 0}, {opacity: 1}], {duration: Math.round(dur * .5), delay: at + Math.round(dur * .3), easing: OUT_EASE, fill: 'both'});
        order.set(d, 40 + n.depth);
      });
      [...paperLayer!.children].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0)).forEach(d => paperLayer!.appendChild(d));

      timers.push(window.setTimeout(() => {
        if (done) return;
        root.classList.remove('sw-holding');
        unHead();
        [...cur().children].forEach(c => anim(c, INK_FRAMES, {duration: INK, easing: INK_EASE, fill: 'backwards'}));
        chrome().forEach(c => anim(c, INK_CLEAN, {duration: INK, easing: INK_EASE, fill: 'backwards'}));
        timers.push(window.setTimeout(finish, INK));
      }, at + Math.round(dur * TEXT_START)));
    });
  }, Math.round(OUT * .85)));
}
