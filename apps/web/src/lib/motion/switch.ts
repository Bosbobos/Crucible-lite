// Проба смены экрана (раунд 5, docs/worklog.md). Все экраны стоят на листах одной ширины, но разной высоты и раскладки,
// поэтому смена идёт в три шага: 1) старый текст растворяется, и листы становятся чистой бумагой; 2) контуры листов
// перетекают в листы нового экрана (каждый новый вырастает из ближайшего старого, лишние сливаются); 3) проявляется текст.
// Своя последовательность без View Transitions: контур — это живые слои бумаги поверх стола, а не снимок.
// Вариант и темп — в Настройках («Интерфейс → Смена экрана · проба»), localStorage; «волна» — прежнее поведение.
import {reducedMotion} from './engine';

export type SwitchVariant = 'wave' | 'sheet-ink' | 'sheet-blocks' | 'sheet-outer' | 'sheet-edge' | 'sheet-lite';
// Раунды 4–4б отклонены: «Разом», «По блокам», «Тёплым», «Тлеющие блоки», «Тушь» и её вариации без контура («кривовато»).
export const SWITCH_VARIANTS: {value: SwitchVariant; label: string; short: string; note: string}[] = [
  {value: 'wave', label: 'Волна', short: 'Волна', note: 'Как сейчас: новый лист проступает мягкой волной сверху вниз.'},
  {value: 'sheet-ink', label: 'Контур + тушь', short: 'Тушь', note: 'Текст растворяется, листы перетекают в форму нового экрана, затем весь текст разом собирается из лёгкого размытия.'},
  {value: 'sheet-blocks', label: 'Контур + по блокам', short: 'Блоки', note: 'То же перетекание листов, затем текст проявляется блоками сверху вниз.'},
  {value: 'sheet-outer', label: 'Один лист', short: '1 лист', note: 'Перетекают только грани главного листа (без вложенных карточек), без размытия и паузы пустой бумаги — один короткий такт.'},
  {value: 'sheet-edge', label: 'Тонкая грань', short: 'Грань', note: 'По контуру главного листа скользит тонкая золотистая грань с лёгкой тенью, а содержимое делает быстрый чистый кросс-фейд.'},
  {value: 'sheet-lite', label: 'Лёгкий контур', short: 'Лёгкий', note: 'Перетекание крупных листов до 1-го уровня вложенности, без размытия и почти вдвое быстрее.'},
];
/** Длительности, мс: перетекание листа (растворение старого текста — его доля) и проявление нового текста. Настраиваются ползунками. */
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
  return v && SWITCH_VARIANTS.some(x => x.value === v) ? v : 'wave';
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

/** Мягкость для глаза («бьёт по глазам и по мозгу»): 1) лист без пикового разгона — кривая близка к синусоиде, скорость
 * распределена ровно и пик ниже; 2) пустой лист — короткий миг: новый текст начинает проступать рано; 3) текст проступает
 * на месте, без всплытия — лишнего движения нет, размытие небольшое. Ступени прозрачности — ровные для глаза
 * (линейная прозрачность в начале воспринимается скачком). */
const MORPH_EASE = 'cubic-bezier(.4,0,.3,1)', INK_EASE = 'linear', OUT_EASE = 'cubic-bezier(.37,0,.63,1)';
const INK_FRAMES: Keyframe[] = [
  {opacity: 0, filter: 'blur(1.6px)'},
  {opacity: .1, filter: 'blur(1.35px)', offset: .2},
  {opacity: .32, filter: 'blur(1px)', offset: .4},
  {opacity: .62, filter: 'blur(.55px)', offset: .62},
  {opacity: .88, filter: 'blur(.2px)', offset: .82},
  {opacity: 1, filter: 'none'},
];
const INK_BLOCK: Keyframe[] = INK_FRAMES.map(({filter: _f, ...k}) => k);
// «передний фронт» (почти читаем за треть времени) владелец счёл резким — проявление ровное; начало — на трети
// перетекания: первые ступени почти прозрачны, лист к их концу уже на месте
const TEXT_START = .35;
/** Длительность по расстоянию: вкладки одного экрана (Стол «Задача ↔ Теория» — сдвиг одной границы, адрес тот же) — короче;
 * смена экрана («Сегодня» ↔ Стол) — полная. Мерить по геометрии не вышло: доля совпавшей бумаги у них одинаковая. */
const NEAR_SCALE = .8;

/* ---------- Текст: что растворяется и проявляется ---------- */
const UNITS = '.katex-display,.katex,img,canvas,svg,.cm-scroller,.cm-placeholder';
const SKIP = 'dialog,.sr-only,.character-dock,.hero-dock-host,.dk-svg,.burnlay,.today-banner-blueprint,.today-banner-cut,.today-banner-wall';
/** Блок — смысловая единица, по которой считается задержка: заголовок, абзац, карточка, панель. */
const BLOCK = 'h1,h2,h3,h4,p,li,dt,dd,figure,table,blockquote,label,button,a,.katex-display,.sheet-head-brow,.sheet-head-sub,[class*="card"],[class*="plate"],.hud-cell,.timer,.notebook-header,.editor-toolbar,.cm-editor,.paper-heading,.resource-heading';
const ownText = (el: Element) => [...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());

/** Носители «чернил»: элементы со своим текстом (и текст вперемешку с формулами), картинки, формулы, значки, редактор. */
function units(root: Element): HTMLElement[] {
  const vh = window.innerHeight;
  const picked = [...root.querySelectorAll<HTMLElement>('*')].filter(el => {
    if (el.closest(SKIP) || !(el.matches(UNITS) || ownText(el))) return false;
    const r = el.getBoundingClientRect();
    // с запасом ниже окна: пока досчитывается раскладка (формулы, картинки), нижние блоки ещё могут въехать в окно
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh * 2;
  });
  const set = new Set(picked);
  return picked.filter(el => {
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (set.has(p)) return false;
    return true;
  });
}
const blockTop = (el: HTMLElement) => ((el.closest(BLOCK) as HTMLElement | null) || el).getBoundingClientRect().top;

/* ---------- Листы: бумага экрана ---------- */
type Paper = {x: number; y: number; w: number; h: number; bg: string; radius: string; shadow: string;
  bw: [string, string, string, string]; bc: [string, string, string, string]; depth: number;
  /** убранство: узкие полосы (шапки, панели, корешок) и глубокое оформление листа — не перетекают, а гаснут и проступают на месте */
  decor: boolean;
  /** фактура и тон листа (фоновая картинка, градиент) — без неё чистая бумага светлее настоящей, и тон проступал вспышкой */
  tex: {backgroundImage: string; backgroundSize: string; backgroundPosition: string; backgroundRepeat: string} | null};
const transparent = (c: string) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);

/** Листы экрана: элементы с собственной бумагой (фон, отличный от подложки, или рамка/тень), крупные и в окне. Вложенные — тоже: колонка, лист трактата. */
function papers(root: Element): Paper[] {
  const vh = window.innerHeight, out: Paper[] = [];
  // листы лежат неглубоко: дальше 9 уровней разметки не спускаемся — на тяжёлых экранах обход всего дерева со стилями стоит десятки мс
  const walk = (el: Element, under: string, depth: number, level = 0) => {
    if (level > 9) return;
    for (const c of el.children) {
      if (!(c instanceof HTMLElement) || c.closest(SKIP)) continue;
      const r = c.getBoundingClientRect(), cs = getComputedStyle(c);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed' || r.bottom <= 0 || r.top >= vh) continue;
      const bg = cs.backgroundColor;
      const area = r.width * r.height, side = Math.min(r.width, r.height);
      if (!transparent(bg) && bg !== under && area >= 3000 && side >= 16) {
        // узкие полосы (корешок книги, шапки, панели действий) и глубокое убранство листа: перетекание в них выглядит как
        // «лист уехал в корешок», а без них чистая бумага светлее готового экрана, и полосы проступают вспышкой
        const decor = area < 15000 || side < 120 || depth >= 3;
        out.push({x: r.left, y: r.top, w: r.width, h: r.height, bg, radius: cs.borderRadius, shadow: cs.boxShadow,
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

const overlap = (a: Paper, b: Paper) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? (w * h) / (a.w * a.h + b.w * b.h - w * h) : 0;
};
const dist = (a: Paper, b: Paper) => Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2);
/** Ближайший лист: по перекрытию и расстоянию, с той же глубиной вложенности — предпочтительнее. */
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

/** Фактура листа — отдельным слоем внутри бумаги, чтобы её можно было плавно сменить. */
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

/** Отбор листов по режиму: спокойные варианты не трогают вложенные карточки и 40 кусков убранства. */
function selectPapers(all: Paper[], v: SwitchVariant): Paper[] {
  if (v === 'sheet-ink' || v === 'sheet-blocks') return all;
  const main = all.filter(p => !p.decor);
  if (!main.length) return [];
  if (v === 'sheet-outer' || v === 'sheet-edge') {
    const minDepth = main[0].depth;
    return main.filter(p => p.depth === minDepth).slice(0, 3);
  }
  // sheet-lite: крупные листы до 1-го уровня вложенности, без мелких карточек и убранства
  return main.filter(p => p.depth <= 1).slice(0, 5);
}

/** Параметры режима перехода: доля растворения, перетекания, задержка текста, доля проявления, размытие. */
function switchProfile(v: SwitchVariant) {
  if (v === 'sheet-outer') return {out: .32, morph: .78, textStart: .18, ink: .42, blur: false, edge: false};
  if (v === 'sheet-edge') return {out: .28, morph: .72, textStart: .05, ink: .38, blur: false, edge: true};
  if (v === 'sheet-lite') return {out: .35, morph: .68, textStart: .22, ink: .48, blur: false, edge: false};
  return {out: .65, morph: 1, textStart: TEXT_START, ink: 1, blur: true, edge: false};
}

/**
 * Смена экрана с перетеканием листов. apply — синхронно отрисовать новый экран (маршрут, прокрутка, очередь);
 * settle — дождаться данных нового экрана. Любой ввод сразу показывает готовый новый экран.
 * 1) Сразу по клику поверх листов проступает чистая бумага в их форме — старый текст растворяется в ней (отклик мгновенный:
 *    раньше снимок старого экрана стоял неподвижно, пока рисовался новый, — в Библиотеке это 170 мс «тормоза»).
 * 2) Под чистой бумагой рисуется новый экран (скрыт), бумага перетекает в его листы. 3) Проявляется текст.
 */
export function sheetTransition(apply: () => void, settle: () => Promise<void>) {
  abort?.();
  const main = document.querySelector<HTMLElement>('main.main');
  if (!main || reducedMotion()) {apply(); return;}
  const v = switchVariant(), MORPH = switchMorphMs(), INK = switchInkMs();
  const prof = switchProfile(v);
  // растворение длиннее перетекания по доле в полном режиме, а в спокойных — короткое и без размытия
  const OUT = Math.round(MORPH * prof.out), INK_DUR = Math.round(INK * prof.ink), STAGGER = Math.round(INK_DUR * .5);
  const root = document.documentElement, path0 = location.pathname;
  swapping = true;
  const anims: Animation[] = [], timers: number[] = [];
  let applied = false, done = false, unOut = () => {}, unHead = () => {};
  const anim = (el: Element, f: Keyframe[], o: KeyframeAnimationOptions) => {const a = el.animate(f, o); anims.push(a); return a;};

  // слой бумаги — над листами, под рамкой приложения: обрезан по области листа
  const box = main.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'sw-sheets';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.clipPath = `inset(${Math.max(0, box.top)}px 0 0 ${Math.max(0, box.left)}px)`;
  const sheet = (p: Paper) => {
    const d = document.createElement('div');
    d.className = prof.edge ? 'sw-sheet sw-sheet-edge' : 'sw-sheet';
    Object.assign(d.style, frame(p) as Record<string, string>);
    if (!prof.edge) texture(d, p);
    else d.style.opacity = '0';
    layer.appendChild(d);
    return d;
  };
  const olds = selectPapers(papers(main), v);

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
    layer.remove();
    swapping = false;
    if (abort === finish) abort = null;
  };
  abort = finish;
  INPUT.forEach(ev => document.addEventListener(ev, finish, opts));
  if (!olds.length) {finish(); return;}

  const oldSheets = olds.map(sheet), t0 = performance.now();
  document.body.appendChild(layer);
  // 1. в бумажных режимах чистая бумага лежит ПОД содержимым, а в режиме «Тонкая грань» контур скользит ПОВЕРХ кросс-фейда
  if (!prof.edge) layer.style.zIndex = '-1';
  // не в anims: React может оставить те же элементы на новом экране — их гашение снимаем, а не доигрываем
  const outFrames: Keyframe[] = prof.blur ? [{opacity: 1, filter: 'none'}, {opacity: 0, filter: 'blur(1.6px)'}] : [{opacity: 1}, {opacity: 0}];
  const outs = [...main.children, ...chrome()].map(c => c.animate(outFrames, {duration: OUT, easing: OUT_EASE, fill: 'forwards'}));
  unOut = () => outs.forEach(a => a.cancel());
  // новый экран рисуем на 85 % растворения: старый текст виден на ~5 %, его исчезновение не заметно
  timers.push(window.setTimeout(async () => {
    if (done) return;
    applied = true;
    root.classList.add('sw-holding');
    apply();
    unOut();
    // новая верхняя панель ждёт проявления скрытой, как и лист
    const heads = chrome().map(c => c.animate([{opacity: 0}, {opacity: 0}], {duration: 1e6, fill: 'both'}));
    unHead = () => heads.forEach(a => a.cancel());
    await settle();
    if (done) return;
    // кадр, чтобы раскладка нового экрана досчиталась
    requestAnimationFrame(() => {
      if (done) return;
      // React мог заменить сам элемент листа — берём текущий
      const cur = () => document.querySelector<HTMLElement>('main.main') || main;
      const allNews = selectPapers(papers(cur()), v), news = allNews.filter(p => !p.decor), oldMain = olds.filter(p => !p.decor);
      if (!news.length) {finish(); return;}
      const dur = Math.round(MORPH * prof.morph * (location.pathname === path0 ? NEAR_SCALE : 1));
      // бумага, которая ещё не закрыла текст до конца, дотягивает к началу перетекания
      const at = Math.max(0, OUT - (performance.now() - t0));
      // перетекание — только transform (и прозрачность у тающих): его ведёт видеокарта, и оно не спотыкается, пока основной
      // поток занят новым экраном. Лист сразу ставится в новую рамку и «растягивается» из старой; цвет, рамка и тень
      // доплывают отдельной анимацией — она в основном потоке, но рывок цвета не заметен
      const morph = (d: HTMLElement, from: Paper, to: Paper, fadeOut = false) => {
        Object.assign(d.style, frame(to) as Record<string, string>);
        const sx = from.w / Math.max(1, to.w), sy = from.h / Math.max(1, to.h);
        const fromT = `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${sx},${sy})`;
        const o = {duration: dur, delay: at, easing: MORPH_EASE, fill: 'both'} as const;
        if (prof.edge) {
          const t: Keyframe[] = fadeOut
            ? [{transform: fromT, opacity: .55}, {transform: 'none', opacity: 0}]
            : [{transform: fromT, opacity: 0}, {opacity: 1, offset: .22}, {opacity: .82, offset: .72}, {transform: 'none', opacity: 0}];
          anim(d, t, o);
          return;
        }
        // фактура старого листа гаснет, нового — проступает за время перетекания
        const o0 = {duration: dur, delay: at, easing: OUT_EASE, fill: 'both'} as const;
        d.querySelectorAll('.sw-tex').forEach(t => anim(t, [{opacity: 1}, {opacity: 0}], o0));
        const tex = texture(d, to);
        if (tex && !fadeOut) anim(tex, [{opacity: 0}, {opacity: 1}], o0);
        const t: Keyframe[] = [{transform: fromT}, {transform: 'none'}];
        if (fadeOut) {t[0].opacity = 1; t[1].opacity = 0;}
        anim(d, t, o);
        const {left: _l, top: _t, width: _w, height: _h, ...paint0} = frame(from), {left: _l2, top: _t2, width: _w2, height: _h2, ...paint1} = frame(to);
        anim(d, [paint0, paint1], o);
      };
      const targeted = new Set<Paper>(), order = new Map<Element, number>();
      if (!oldMain.length) {finish(); return;}
      olds.forEach((o, i) => {
        if (o.decor) {
          // убранство старого экрана гаснет на месте в первой половине перетекания
          anim(oldSheets[i], [{opacity: 1}, {opacity: 0}], {duration: Math.round(dur * .5), delay: at, easing: OUT_EASE, fill: 'both'});
          order.set(oldSheets[i], 20 + o.depth);
          return;
        }
        const n = nearest(o, news);
        // старый лист сливается с ближайшим новым; если тот вырастает из другого старого — тает по дороге
        const merge = targeted.has(n) || nearest(n, oldMain) !== o;
        if (!merge) targeted.add(n);
        morph(oldSheets[i], o, n, merge);
        order.set(oldSheets[i], merge ? -1 : n.depth);
      });
      news.filter(n => !targeted.has(n)).forEach(n => {const o = nearest(n, oldMain), d = sheet(o); morph(d, o, n); order.set(d, n.depth);});
      // убранство нового экрана проступает на своём месте во второй половине — к началу текста лист уже в полном виде
      allNews.filter(n => n.decor).forEach(n => {
        const d = sheet(n);
        anim(d, [{opacity: 0}, {opacity: 1}], {duration: Math.round(dur * .5), delay: at + Math.round(dur * .3), easing: OUT_EASE, fill: 'both'});
        order.set(d, 40 + n.depth);
      });
      // внешние листы снизу, вложенные сверху, тающие — под всеми
      [...layer.children].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0)).forEach(d => layer.appendChild(d));

      // замеры для проявления — сейчас, пока бумага перетекает на видеокарте: к началу текста основной поток свободен
      const now = cur();
      const blocks = v === 'sheet-blocks' ? (() => {
        const top = now.getBoundingClientRect().top, span = Math.max(300, window.innerHeight - top);
        return units(now).map(el => ({el, rel: Math.min(1, Math.max(0, (blockTop(el) - top) / span))}));
      })() : [];

      const textDelay = Math.round(dur * prof.textStart);
      timers.push(window.setTimeout(() => {
        if (done) return;
        // 3. лист нового экрана на месте контуров; проявляется текст
        root.classList.remove('sw-holding');
        unHead();
        // новый лист проступает поверх такой же бумаги (слой под содержимым). Раньше слой гас поверх, пока лист проступал
        // снизу: на полпути оба были полупрозрачны, сквозь них просвечивал серый стол — вспышка
        // тушь — целым листом (несколько слоёв вместо сотен размытых строк); спокойные и по блокам — без размытия
        const inFrames = prof.blur ? INK_FRAMES : INK_BLOCK;
        if (v === 'sheet-blocks') blocks.forEach(({el, rel}) => anim(el, INK_BLOCK, {duration: INK_DUR, delay: rel * STAGGER, easing: INK_EASE, fill: 'backwards'}));
        else [...cur().children].forEach(c => anim(c, inFrames, {duration: INK_DUR, easing: INK_EASE, fill: 'backwards'}));
        // верхняя панель экрана (заголовок, путь, ползунок ширины) проступает вместе с листом, а не меняется одним кадром
        chrome().forEach(c => anim(c, INK_BLOCK, {duration: INK_DUR, easing: INK_EASE, fill: 'backwards'}));
        const wait = Math.max(INK_DUR + (v === 'sheet-blocks' ? STAGGER : 0), dur - textDelay + 16);
        timers.push(window.setTimeout(finish, wait));
      }, at + textDelay));
    });
  }, Math.round(OUT * .85)));
}
