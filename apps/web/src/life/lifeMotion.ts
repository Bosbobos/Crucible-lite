// Сцена движения для личного слоя Жизни (Покои, Лист дня, Ретроспектива) — лунный вариант «Тления»:
// контуры и искры серебристо-синие (html.motion-moon в motion.css), «Надпись» и тление — лунные, без янтаря и красного.
// Уровни — как у остальных экранов (useScreenMotion): полная сцена — пока экран грузится (поверх чертежа), иначе —
// короткая смена листа (switch.ts) или лёгкая сцена внутри экрана (соседний день).
import {
  edgePaths,
  fadeIn,
  inscribe,
  later,
  outline,
  pageOverlay,
  play,
  reducedMotion,
  removeOverlay,
  smolder,
  spark,
  EASE,
  SMOOTH,
  type Outline,
} from '../lib/motion/engine';
import type {Scene} from '../lib/motion/scenes';

export type LifeMotionView = 'sanctuary' | 'day' | 'retro';

const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const qa = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

const moonSmolder = (el: Element | null | undefined, delay: number, ember: number, dur: number) =>
  smolder(el, {delay, ember, dur, moon: true});

/** Проступание в лунном свете: элемент проявляется на месте контура, контур гаснет. */
function moonMaterialize(el: Element | null | undefined, at: number, o?: Outline | null) {
  if (!el) return;
  // только прозрачность: filter на стекле с backdrop-filter на время анимации снимает дымку стекла
  play(el, [
    {opacity: 0},
    {opacity: .8, offset: .35},
    {opacity: 1},
  ], {duration: 480, delay: at, fill: 'backwards', easing: SMOOTH});
  o?.lines.forEach(ln => play(ln, [{opacity: 1}, {opacity: 0}], {duration: 420, delay: at + 60, fill: 'forwards', easing: 'ease-in'})
    .addEventListener('finish', () => ln.remove()));
}

/** Герой выходит из силуэта на лунный свет. */
function moonDawn(img: Element | null | undefined, d: number, ms = 1200) {
  if (!img) return;
  play(img, [
    {opacity: 0, filter: 'brightness(0)'},
    {opacity: .9, filter: 'brightness(.12) saturate(.4)', offset: .22},
    {opacity: 1, filter: 'brightness(1.04) saturate(.9) drop-shadow(0 0 8px rgba(170,186,240,.32))', offset: .7},
    {opacity: 1, filter: 'none'},
  ], {duration: ms, delay: d, fill: 'backwards', easing: SMOOTH});
}

const currentView = (): LifeMotionView => {
  const v = q('.life-stage')?.dataset.lifeView;
  return v === 'day' || v === 'retro' ? v : 'sanctuary';
};

/** Сцена экрана Жизни для useScreenMotion: вид берётся из data-life-view у .life-stage. */
export const lifeScene: Scene = level => {
  const container = q('.life-stage');
  if (!container || reducedMotion()) return;
  if (level === 'light') {
    lightLife(container);
    return;
  }
  lastView = currentView();
  runLifeMotion(lastView, container);
};
lifeScene.root = '.life-sheet';

/** Содержимое стеклянного листа без его рамки: при смене вида меняется оно, а сама плашка остаётся на месте.
 *  keepHead — шапка Покоев общая у старого и нового вида: «Покои», вкладки и кнопки стоят, меняется только дата. */
export const sheetContent = (sheet: Element, keepHead = false) =>
  ([...sheet.children] as HTMLElement[])
    .filter(el => !el.matches('.life-inlay-frame, .life-corner, .life-prod-stripe, input[type="file"]'))
    .flatMap(el => keepHead && el.matches('.life-head-3') ? qa('.life-head-c', el) : [el]);

/** Шапка переживает смену вида, только если и старый, и новый вид — Покои (Обзор, Неделя, Месяц). */
export const keepsSanctHead = (from: LifeMotionView | string, to: LifeMotionView | string) => from !== 'day' && to !== 'day';
/** Вид, сыгранный прошлой сценой: от него зависит, стоит ли шапка на месте при лёгкой сцене. */
let lastView: LifeMotionView | null = null;

/** Лёгкая сцена — смена вида внутри Жизни и соседний день: плашка стоит, содержимое проступает и чуть поднимается,
 *  по кромке шапки бежит одна серебряная искра. */
function lightLife(container: HTMLElement) {
  const sheet = q('.life-sheet', container);
  if (!sheet) return;
  const view = currentView(), keepHead = lastView !== null && keepsSanctHead(lastView, view);
  lastView = view;
  sheetContent(sheet, keepHead).forEach((el, i) => play(el, [
    {opacity: 0, transform: 'translateY(8px)'},
    {opacity: 1, transform: 'none'},
  ], {duration: 340, delay: Math.min(i, 3) * 40, easing: EASE, fill: 'backwards'}));
  const head = q('.life-head', sheet);
  if (head) {
    const svg = pageOverlay();
    edgePaths(head, document.documentElement, 'b').forEach(p => spark(svg, p, 120, 320));
    later(600, () => removeOverlay(svg));
  }
}

/** Полная сцена: контуры выжигаются лунным серебром, лист проступает из полутьмы. */
function runLifeMotion(view: LifeMotionView, container: HTMLElement) {

  const root = document.documentElement;
  const sheet = q('.life-sheet', container);
  if (!sheet) return;

  const svg = pageOverlay();
  let ready = 0;
  const add = (o: Outline) => {
    ready = Math.max(ready, o.end);
    return o;
  };

  // Общий фон оранжереи мягко просыпается из полутьмы
  const bgWrap = q('.life-bg-wrap', container);
  if (bgWrap) {
    play(
      bgWrap,
      [
        {filter: 'brightness(.45) saturate(.6)'},
        {filter: 'brightness(.88) saturate(.95)', offset: 0.55},
        {filter: 'brightness(1) saturate(1)'},
      ],
      {duration: 1100, fill: 'backwards', easing: SMOOTH},
    );
  }

  // 1. Выжигание внешнего контура основного стеклянного листа
  const sheetOut = add(outline(sheet, 'rect', 0, root, svg));

  if (view === 'sanctuary') {
    const cards = [
      ...qa('.life-mem-card', sheet),
      ...qa('.life-welcome-card', sheet),
      ...qa('.life-day-card', sheet).slice(0, 6),
    ];
    const cardOuts = cards.map((card, i) => ({
      card,
      out: add(outline(card, 'rect', 70 + i * 55, root, svg)),
      idx: i,
    }));

    const weekCells = qa('.life-week-cell', sheet);
    const retroStrip = q('.life-retro-strip', sheet);
    const retroOut = retroStrip ? add(outline(retroStrip, 'rect', 180, root, svg)) : null;

    const A = Math.min(ready + 40, 420);
    moonMaterialize(sheet, A, sheetOut);

    // Шапка: заголовок прописывается, по золотому разделителю бежит искра
    const head = q('.life-head', sheet);
    const h1 = q('.life-h1', sheet);
    if (h1) inscribe(h1, {delay: A + 40, moon: true});
    if (head) {
      edgePaths(head, root, 'b').forEach(p => spark(svg, p, A + 110, 380));
    }
    const portals = q('.life-portals', sheet);
    if (portals) fadeIn(portals, A + 120, 320);
    const headR = q('.life-head-r', sheet);
    if (headR) {
      fadeIn(headR, A + 150, 360);
      moonSmolder(headR, A + 170, 0.55, 460);
    }

    // Свободный рыцарь в оранжерее мягко проявляется светом
    const heroImg = q('.life-hero-img', sheet);
    if (heroImg) {
      moonDawn(heroImg, A + 90, 1200);
    }

    // Карточки памяти и недавних дней
    cardOuts.forEach(({card, out, idx}) => {
      const d = A + 90 + idx * 60;
      moonMaterialize(card, d, out);
      moonSmolder(card, d + 40, 0.45, 420);
    });

    // Полоса текущей недели (когда архив ещё молодой)
    weekCells.forEach((cell, i) => {
      const d = A + 180 + i * 45;
      fadeIn(cell, d, 320);
      moonSmolder(cell, d + 20, 0.4, 380);
    });

    if (retroStrip && retroOut) {
      moonMaterialize(retroStrip, A + 280, retroOut);
    }

    later(A + 1500, () => removeOverlay(svg));
  } else if (view === 'day') {
    const panel = q('.life-morph-panel', sheet);
    const photo = q('.life-photo-frame', sheet);
    const panelOut = panel ? add(outline(panel, 'rect', 80, root, svg)) : null;
    const photoOut = photo ? add(outline(photo, 'rect', 130, root, svg)) : null;

    const A = Math.min(ready + 35, 360);
    moonMaterialize(sheet, A, sheetOut);

    const head = q('.life-head', sheet);
    const h1 = q('.life-h1', sheet);
    if (h1) inscribe(h1, {delay: A + 30, moon: true});
    if (head) {
      edgePaths(head, root, 'b').forEach(p => spark(svg, p, A + 90, 360));
    }

    const mainCol = q('.life-main-col', sheet);
    if (mainCol) fadeIn(mainCol, A + 100, 360);
    if (panel && panelOut) moonMaterialize(panel, A + 130, panelOut);
    if (photo && photoOut) {
      moonMaterialize(photo, A + 170, photoOut);
      const img = q('img', photo);
      if (img) moonDawn(img, A + 190, 950);
    }

    const footer = q('.life-footer', sheet);
    if (footer) {
      fadeIn(footer, A + 220, 360);
      const promptTxt = q('.life-prompt-txt', footer);
      if (promptTxt) moonSmolder(promptTxt, A + 250, 0.65, 520);
    }

    later(A + 1350, () => removeOverlay(svg));
  } else {
    // Ретроспектива
    const rows = [...qa('.life-rw-row', sheet), ...qa('.life-rm-cell:not(.pad)', sheet)];
    const A = Math.min(ready + 35, 340);
    moonMaterialize(sheet, A, sheetOut);

    const head = q('.life-head', sheet);
    const h1 = q('.life-h1', sheet);
    if (h1) inscribe(h1, {delay: A + 30, moon: true});
    if (head) edgePaths(head, root, 'b').forEach(p => spark(svg, p, A + 90, 360));

    rows.slice(0, 31).forEach((row, i) => {
      fadeIn(row, A + 80 + Math.min(i, 12) * 32, 300);
    });

    later(A + 1200, () => removeOverlay(svg));
  }
}
