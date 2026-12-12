// Проба смены экрана (docs/worklog.md). Все экраны стоят на листах одной ширины с общим верхним краем.
// В новых режимах клон старого экрана (ghost) плавно тает прямо поверх уже отрендеренного нового экрана: нет пустого
// белого листа, нет просвета серого стола и вспышки, бумага/уголки совпадают пиксель-в-пиксель, верхняя полоса сама
// переливается в новый цвет, а новый контент мягко проявляется внутри листа.
import {reducedMotion} from './engine';

export type SwitchVariant = 'none' | 'sheet-ink' | 'sheet-ember' | 'sheet-plain' | 'sheet-ember-classic' | 'sheet-ember-heads' | 'sheet-ember-warm' | 'sheet-ember-ash';
export const SWITCH_VARIANTS: {value: SwitchVariant; label: string; short: string; note: string}[] = [
  {value: 'none', label: 'Без анимации', short: 'Нет', note: 'Мгновенная смена экрана без перехода — точка отсчёта.'},
  {value: 'sheet-ink', label: 'Контур + тушь', short: 'Тушь', note: 'Прежний вариант: все листы перетекают, текст растворяется и собирается из размытия.'},
  {value: 'sheet-ember', label: 'Тление', short: 'Тление', note: 'Текст проступает одновременно по всему листу. На тёмных буквах заголовка медленно гаснет тонкая янтарная кромка.'},
  {value: 'sheet-plain', label: 'Без жара', short: 'Без жара', note: 'Та же плавная смена листа, что в «Тлении». Заголовок сразу проступает обычными чернилами, без свечения.'},
  {value: 'sheet-ember-classic', label: 'Тление · прежнее', short: 'Прежнее', note: 'Блоки проступают с небольшой задержкой друг за другом, заголовок меняет цвет от золота до чернил.'},
  {value: 'sheet-ember-heads', label: 'Тление · заголовки', short: 'Титулы', note: 'Золотом проступают все заголовки экрана и остывают по очереди сверху вниз.'},
  {value: 'sheet-ember-warm', label: 'Тление · остывание', short: 'Тёплое', note: 'Новый экран проступает под тёплой золотистой дымкой, которая за полсекунды остывает.'},
  {value: 'sheet-ember-ash', label: 'Тление · пепел', short: 'Пепел', note: 'Старый экран, уходя, теплеет. Новый проступает с золотым заголовком.'},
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
  return v && SWITCH_VARIANTS.some(x => x.value === v) ? v : 'sheet-ember';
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

/** Гладкая S-кривая проявления: без изломов скорости, как у ступенчатых кадров. */
const EMBER_EASE = 'cubic-bezier(.42,0,.28,1)';
const SOFT_EASE = 'cubic-bezier(.33,0,.52,1)';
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
// уголки одинаковы у всех листов и остаются на месте; баннер «Сегодня» — часть экрана и проступает вместе с ним
const SHELL_DECOR = '.atlas-sheet-corners,.v8-corners,.sheet-corners,.v8-corner,.reader-sheet-corner,.rv-corners';
const T_SKIP = 'dialog,.sr-only,.character-dock,.hero-dock-host';

/* ---------- Листы: бумага экрана (для sheet-ink и поиска главного листа) ---------- */
type Paper = {el: HTMLElement; x: number; y: number; w: number; h: number; bg: string; radius: string; shadow: string;
  bw: [string, string, string, string]; bc: [string, string, string, string]; depth: number;
  decor: boolean;
  tex: {backgroundImage: string; backgroundSize: string; backgroundPosition: string; backgroundRepeat: string} | null};
const transparent = (c: string) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);

function papers(root: Element, primaryOnly = false): Paper[] {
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
        // При поиске главного листа его потомки заведомо проиграют ему по глубине.
        // Не обходим все формулы, кнопки и строки Библиотеки на первом кадре.
        if (!primaryOnly || decor) walk(c, bg, depth + 1, level + 1);
      } else walk(c, transparent(bg) ? under : bg, depth, level + 1);
    }
  };
  walk(root, getComputedStyle(root).backgroundColor, 0);
  out.sort((a, b) => a.depth - b.depth || b.w * b.h - a.w * a.h);
  return [...out.filter(p => !p.decor).slice(0, 18), ...out.filter(p => p.decor).slice(0, 40)];
}

function primarySheetEl(root: Element): HTMLElement | null {
  const all = papers(root, true);
  const top = all.filter(p => !p.decor && p.depth === 0);
  const pick = top.length
    ? top.reduce((best, p) => (p.y < best.y - 12 || (Math.abs(p.y - best.y) <= 12 && p.w * p.h > best.w * best.h)) ? p : best)
    : all.find(p => !p.decor);
  return pick?.el ?? null;
}

/** Смысловые блоки содержимого внутри главного листа (сам лист остаётся на opacity: 1) и секции ниже него. */
function contentTargets(root: HTMLElement, primary: HTMLElement | null, stagger: boolean): HTMLElement[] {
  const vh = window.innerHeight, out: HTMLElement[] = [];
  const visible = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    // картинка, которая ещё грузится, имеет нулевой размер — но проступить должна вместе со всеми, а не выскочить потом
    const sized = (r.width > 0 && r.height > 0) || el.tagName === 'IMG' || !!el.querySelector('img');
    return sized && r.bottom > 0 && r.top < vh * 1.3;
  };
  const pushInner = (host: HTMLElement) => {
    for (const c of host.children) {
      if (!(c instanceof HTMLElement) || c.matches(SHELL_DECOR) || c.closest(T_SKIP) || !visible(c)) continue;
      if (stagger && c.classList.contains('atlas-colonnade') && c.children.length > 1) {
        for (const col of c.children) if (col instanceof HTMLElement && visible(col)) out.push(col);
      } else out.push(c);
    }
  };
  const walkOutside = (node: HTMLElement) => {
    for (const c of node.children) {
      if (!(c instanceof HTMLElement) || c.closest(T_SKIP)) continue;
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

/** Неподвижная копия узла: без id, имён полей (иначе радиокнопки клона снимут выбор у оригинала), скелетов и
 * перезапуска CSS-анимаций; холсты (персонаж, графики) переносятся картинкой, иначе клон показал бы пустое место. */
function cloneStill(src: HTMLElement): HTMLElement {
  const c = src.cloneNode(true) as HTMLElement;
  c.removeAttribute('id');
  c.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  c.querySelectorAll('[name]').forEach(el => el.removeAttribute('name'));
  c.querySelectorAll('[aria-busy]').forEach(el => el.removeAttribute('aria-busy'));
  c.querySelectorAll('dialog,.hero-dock-host').forEach(el => el.remove());
  const from = src.querySelectorAll('canvas'), to = c.querySelectorAll('canvas');
  to.forEach((cv, i) => {
    try {cv.getContext('2d')?.drawImage(from[i], 0, 0);} catch { /* WebGL без буфера — останется пустым */ }
  });
  return c;
}

/* Копия живёт в закрытом shadow-root: её не находят ни querySelector приложения, ни тесты, ни скринридер, а настоящий
 * экран остаётся единственным в документе. Стили документа переносятся туда собранными листами (кэш до их изменения),
 * а предки (.shell, .body…) — пустыми обёртками с display: contents, чтобы правила вида `.shell .main` совпадали. */
let sheetCache: {key: string; sheets: CSSStyleSheet[]} | null = null;
const rulesOf = (s: CSSStyleSheet) => {try {return [...s.cssRules];} catch {return [];}};
function docSheets(): CSSStyleSheet[] {
  const list = [...document.styleSheets];
  const key = list.map(s => rulesOf(s).length + '/' + (s.ownerNode?.textContent?.length ?? 0) + (s.href ?? '')).join(',');
  if (sheetCache?.key === key) return sheetCache.sheets;
  const own = new CSSStyleSheet();
  own.replaceSync(`
    .sw-chain{display:contents!important}
    .sw-chain::before,.sw-chain::after{content:none!important}
    *,*::before,*::after{animation:none!important;transition:none!important}
  `);
  const sheets = list.map(s => {
    const c = new CSSStyleSheet();
    const css = rulesOf(s).filter(r => !(r instanceof CSSImportRule)).map(r => r.cssText).join('\n');
    try {c.replaceSync(s.media.mediaText ? `@media ${s.media.mediaText}{${css}}` : css);} catch { /* лист без правил */ }
    return c;
  });
  sheetCache = {key, sheets: [...sheets, own]};
  return sheetCache.sheets;
}

/** Фиксированный слой с неподвижной копией узла ровно в его экранных координатах; clip — видимая часть. */
function ghostOf(src: HTMLElement, clip: string) {
  const r = src.getBoundingClientRect();
  const host = document.createElement('div');
  host.className = 'sw-ghost-host';
  host.setAttribute('aria-hidden', 'true');
  host.style.clipPath = clip;
  const shadow = host.attachShadow({mode: 'closed'});
  shadow.adoptedStyleSheets = docSheets();
  // цепочка предков: классы и атрибуты без размеров — только чтобы совпадали селекторы и наследовались переменные
  let parent: Node = shadow;
  const chain: Element[] = [];
  for (let el = src.parentElement; el && el !== document.documentElement; el = el.parentElement) chain.unshift(el);
  for (const el of chain) {
    const w = document.createElement('div');
    for (const at of el.attributes) if (at.name !== 'id' && at.name !== 'style') w.setAttribute(at.name, at.value);
    w.classList.add('sw-chain');
    parent.appendChild(w);
    parent = w;
  }
  const g = cloneStill(src);
  Object.assign(g.style, {position: 'absolute', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: '0', boxSizing: 'border-box'});
  if (src.matches('header')) g.style.height = r.height + 'px';
  parent.appendChild(g);
  document.body.appendChild(host);
  return {host, copy: g};
}

/** Копия верхней панели поверх настоящей: старые крошки и счётчики тают вместе со старым экраном. */
function createHeadGhost(): HTMLElement | null {
  const head = document.querySelector<HTMLElement>('header.topbar');
  if (!head) return null;
  const r = head.getBoundingClientRect();
  return ghostOf(head, `inset(0 0 ${Math.max(0, window.innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`).host;
}

/** Копия старого main.main, обрезанная под верхнюю панель и сайдбар. */
function createGhost(main: HTMLElement) {
  const box = main.getBoundingClientRect();
  const topbar = document.querySelector<HTMLElement>('header.topbar')?.getBoundingClientRect();
  const sidebar = document.querySelector<HTMLElement>('aside.sidebar')?.getBoundingClientRect();
  const clipTop = Math.max(0, topbar ? topbar.bottom : box.top);
  const clipLeft = Math.max(0, sidebar ? sidebar.right : box.left);
  const {host, copy} = ghostOf(main, `inset(${clipTop}px 0 0 ${clipLeft}px)`);
  // Закрываем и просветы между листами, пока новый экран ещё загружается.
  host.classList.add('sw-ghost-main');
  return {host, title: copy.querySelector('h1')};
}

/** Насколько «тяжёл» уходящий экран: крупные картинки и холсты (баннер «Сегодня», персонаж) — самые контрастные пятна,
 * и их быстрое исчезновение бьёт по глазам. Для такого экрана уход растягивается (1 — обычный экран, до 1.7). */
function heaviness(root: Element): number {
  const vw = window.innerWidth, vh = window.innerHeight;
  let area = 0;
  root.querySelectorAll('img,canvas,video').forEach(el => {
    const r = el.getBoundingClientRect();
    const w = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)), h = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    area += w * h;
  });
  const share = area / (vw * vh);
  return share < .05 ? 1 : Math.min(1.7, 1 + (share - .05) * 3.5);
}

export function sheetTransition(apply: () => void, settle: () => Promise<void>, deskTab = false) {
  abort?.();
  const main = document.querySelector<HTMLElement>('main.main');
  const v = switchVariant();
  if (!main || reducedMotion() || v === 'none') {apply(); return;}
  const MORPH = switchMorphMs(), INK = switchInkMs();
  const root = document.documentElement, heavy = heaviness(main);
  // В прежних пробах сохраняем исходный темп для сравнения. В «Тлении» ускоряем только вкладки Стола.
  const softFade = v === 'sheet-ember' || v === 'sheet-plain';
  const pace = softFade && !deskTab ? 1 : NEAR_SCALE;
  swapping = true;
  const anims: Animation[] = [], timers: number[] = [];
  let applied = false, done = false, unOut = () => {}, unHead = () => {};
  let ghostHost: HTMLElement | null = null, headHost: HTMLElement | null = null, warmLayer: HTMLElement | null = null;
  let paperLayer: HTMLElement | null = null;
  const anim = (el: Element, f: Keyframe[], o: KeyframeAnimationOptions) => {const a = el.animate(f, o); anims.push(a); return a;};

  const opts = {passive: true, capture: true} as const;
  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    INPUT.forEach(ev => document.removeEventListener(ev, finish, opts));
    window.removeEventListener('resize', finish);
    if (!applied) {applied = true; apply();}
    unOut();
    unHead();
    // Возвращаем живые стили. finish() с fill:both оставлял цвет и прозрачность на экране после перехода.
    anims.forEach(a => a.cancel());
    root.classList.remove('sw-holding');
    ghostHost?.remove();
    headHost?.remove();
    warmLayer?.remove();
    paperLayer?.remove();
    swapping = false;
    if (abort === finish) abort = null;
  };
  abort = finish;
  INPUT.forEach(ev => document.addEventListener(ev, finish, opts));
  window.addEventListener('resize', finish);

  // === Режимы «тот же лист, другой контент»: клон старого экрана тает поверх уже отрисованного нового ===
  if (v !== 'sheet-ink') {
    const ghost = createGhost(main);
    ghostHost = ghost.host;
    headHost = createHeadGhost();
    applied = true;
    apply();
    // новая верхняя панель ждёт под копией старой и проступает вместе с контентом
    const heads = chrome().map(c => c.animate([{opacity: 0}, {opacity: 0}], {duration: 1e6, fill: 'both'}));
    unHead = () => heads.forEach(a => a.cancel());
    void settle().then(() => {
      if (done) return;
      requestAnimationFrame(() => {
        if (done) return;
        const now = document.querySelector<HTMLElement>('main.main') || main;
        // Видимость нового текста = (1 − плотность копии) × плотность текста.
        // В «Тлении» обе кривые идут с первого кадра. Задержка сжимала весь набор
        // контраста в несколько кадров посередине, особенно на обратном пути с «Сегодня».
        const fade = Math.round(MORPH * pace * (softFade ? .75 * Math.min(heavy, 1.2) : .6 * heavy));
        const ink = Math.round(INK * pace * (softFade ? .75 : .66));
        const start = softFade ? 0 : Math.round(fade * (heavy > 1 ? .28 : .4));
        const ease = softFade ? SOFT_EASE : EMBER_EASE;

        // только opacity: фильтры (размытие, сепия) на большом слое перерисовываются кадрами и дают вспышки
        for (const h of [ghostHost, headHost]) if (h) anim(h, [{opacity: 1}, {opacity: 0}], {duration: fade, easing: softFade ? SOFT_EASE : OUT_EASE, fill: 'forwards'});
        // Буквы уже гаснут вместе с копией. Линейно ослабляем их на всей длине ухода.
        if (softFade && ghost.title) anim(ghost.title, [{opacity: 1}, {opacity: 0}], {duration: fade, easing: 'linear', fill: 'forwards'});
        let end = Math.max(fade, start + ink);
        // тепло — отдельный полупрозрачный тёплый слой: в «Пепле» над уходящим экраном, в «Тёплом» — над новым, и остывает
        if ((v === 'sheet-ember-ash' || v === 'sheet-ember-warm') && ghostHost) {
          warmLayer = document.createElement('div');
          warmLayer.className = 'sw-warm';
          warmLayer.setAttribute('aria-hidden', 'true');
          warmLayer.style.clipPath = ghostHost.style.clipPath;
          warmLayer.style.zIndex = v === 'sheet-ember-ash' ? '26' : '24';
          document.body.appendChild(warmLayer);
          if (v === 'sheet-ember-ash') anim(warmLayer, [{opacity: 0}, {opacity: 1, offset: .55}, {opacity: 0}], {duration: fade, easing: 'linear', fill: 'both'});
          else {
            const cool = Math.round(INK * 1.3 * pace);
            end = Math.max(end, start + cool);
            anim(warmLayer, [{opacity: 0}, {opacity: 1, offset: .3}, {opacity: 0}], {duration: start + cool, easing: EMBER_EASE, fill: 'both'});
          }
        }

        const targets = contentTargets(now, primarySheetEl(now), !softFade);
        const heavyNew = softFade ? 1 : heaviness(now);
        targets.forEach((el, i) => {
          if (softFade) {
            // Бумага уже на месте. Стена и персонаж проявляются вместе, отдельно от текста.
            if (el.matches('.today-banner-paper')) return;
            const art = el.matches('.today-banner-wall,.today-hero');
            const duration = art ? Math.round(ink * 1.3) : ink;
            // Минимальная ненулевая плотность даёт браузеру отрисовать слой под непрозрачной копией.
            anim(el, [{opacity: .001}, {opacity: 1}], {duration, easing: ease, fill: 'backwards'});
            end = Math.max(end, start + duration);
            return;
          }
          // крупная картинка (даже ещё не загруженная — меряем по родителю) проступает дольше: резкая смена цвета бьёт по глазам
          const media = el.matches('img,canvas') || !!el.querySelector('img,canvas');
          const box = (el.tagName === 'IMG' && el.parentElement ? el.parentElement : el).getBoundingClientRect();
          const pic = media && (heavyNew > 1 || box.width * box.height > .1 * window.innerWidth * window.innerHeight);
          const d = Math.round(pic ? ink * Math.max(1.7, heavyNew) : ink);
          const delay = start + Math.min(i * 12, 60);
          anim(el, [{opacity: 0}, {opacity: 1}], {duration: d, delay, easing: EMBER_EASE, fill: 'both'});
          end = Math.max(end, delay + d);
        });
        // После остывания заголовок снова получает цвет и тень из своих стилей.
        const cool = (el: HTMLElement, delay: number) => {
          const ember = v === 'sheet-ember';
          const d = Math.round(INK * pace * (ember ? 1.5 : 1.2));
          const hot = ember ? {color: '#79401c', textShadow: '0 0 1px rgba(196,110,40,.5)'} : {color: '#B8892E'};
          anim(el, [hot, {}], {duration: d, delay, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'backwards'});
          end = Math.max(end, delay + d);
        };
        if (v === 'sheet-ember-heads') {
          const vh = window.innerHeight;
          [...now.querySelectorAll<HTMLElement>('h1,h2,h3')]
            .map(el => ({el, y: el.getBoundingClientRect().top}))
            .filter(x => x.y > 0 && x.y < vh).slice(0, 14)
            .sort((p, q) => p.y - q.y)
            .forEach((x, i) => cool(x.el, start + Math.min(i * 40, 240)));
        } else if (v !== 'sheet-ember-warm' && v !== 'sheet-plain') {
          const h1 = now.querySelector<HTMLElement>('h1');
          // В «Тлении» держим жар до полного проявления текста, затем даём буквам остыть.
          if (h1) cool(h1, v === 'sheet-ember' ? ink : start);
        }
        unHead();
        chrome().forEach(c => anim(c, [{opacity: 0}, {opacity: 1}], {duration: ink, delay: start, easing: ease, fill: 'backwards'}));
        timers.push(window.setTimeout(finish, end + 20));
      });
    });
    return;
  }

  // === Прежний режим «Контур + тушь» (sheet-ink) для сравнения ===
  const OUT = Math.round(MORPH * .65 * heavy);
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
      const dur = Math.round(MORPH * pace);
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

// листы для копии собираем заранее, в простое, — первый клик не платит за это задержкой
if (typeof window !== 'undefined') {
  const warm = () => {const v = switchVariant(); if (v !== 'none' && v !== 'sheet-ink') docSheets();};
  if ('requestIdleCallback' in window) window.requestIdleCallback(warm, {timeout: 3000}); else setTimeout(warm, 1500);
}
