// Сцены движения «Тление» для личного слоя Жизни (Покои, Лист дня, Ретроспектива).
// Переиспользует примитивы apps/web/src/lib/motion/engine.ts (outline, materialize, heroDawn, inscribe, smolder, spark)
// без вмешательства в общие учебные сцены и boot-последовательность.
import {
  edgePaths,
  fadeIn,
  finishAll,
  heroDawn,
  inscribe,
  later,
  materialize,
  outline,
  pageOverlay,
  play,
  reducedMotion,
  removeOverlay,
  smolder,
  spark,
  SMOOTH,
  type Outline,
} from '../lib/motion/engine';

export type LifeMotionView = 'sanctuary' | 'day' | 'retro';

const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const qa = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

/** Запускает сцену «Тления» для активного экрана Жизни. Возвращает функцию очистки при размонтировании. */
export function runLifeMotion(view: LifeMotionView, container: HTMLElement | null): () => void {
  if (!container || reducedMotion()) return () => {};
  finishAll();

  const root = document.documentElement;
  const sheet = q('.life-sheet', container);
  if (!sheet) return () => {};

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
    materialize(sheet, A, sheetOut);

    // Шапка: заголовок прописывается, по золотому разделителю бежит искра
    const head = q('.life-head', sheet);
    const h1 = q('.life-h1', sheet);
    if (h1) inscribe(h1, {delay: A + 40});
    if (head) {
      edgePaths(head, root, 'b').forEach(p => spark(svg, p, A + 110, 380));
    }
    const portals = q('.life-portals', sheet);
    if (portals) fadeIn(portals, A + 120, 320);
    const headR = q('.life-head-r', sheet);
    if (headR) {
      fadeIn(headR, A + 150, 360);
      smolder(headR, {delay: A + 170, ember: 0.55, dur: 460});
    }

    // Свободный рыцарь в оранжерее мягко проявляется светом
    const heroImg = q('.life-hero-img', sheet);
    if (heroImg) {
      heroDawn(heroImg, A + 90, 1200);
    }

    // Карточки памяти и недавних дней
    cardOuts.forEach(({card, out, idx}) => {
      const d = A + 90 + idx * 60;
      materialize(card, d, out);
      smolder(card, {delay: d + 40, ember: 0.45, dur: 420});
    });

    // Полоса текущей недели (когда архив ещё молодой)
    weekCells.forEach((cell, i) => {
      const d = A + 180 + i * 45;
      fadeIn(cell, d, 320);
      smolder(cell, {delay: d + 20, ember: 0.4, dur: 380});
    });

    if (retroStrip && retroOut) {
      materialize(retroStrip, A + 280, retroOut);
    }

    later(A + 1500, () => removeOverlay(svg));
  } else if (view === 'day') {
    const panel = q('.life-morph-panel', sheet);
    const photo = q('.life-photo-frame', sheet);
    const panelOut = panel ? add(outline(panel, 'rect', 80, root, svg)) : null;
    const photoOut = photo ? add(outline(photo, 'rect', 130, root, svg)) : null;

    const A = Math.min(ready + 35, 360);
    materialize(sheet, A, sheetOut);

    const head = q('.life-head', sheet);
    const h1 = q('.life-h1', sheet);
    if (h1) inscribe(h1, {delay: A + 30});
    if (head) {
      edgePaths(head, root, 'b').forEach(p => spark(svg, p, A + 90, 360));
    }

    const mainCol = q('.life-main-col', sheet);
    if (mainCol) fadeIn(mainCol, A + 100, 360);
    if (panel && panelOut) materialize(panel, A + 130, panelOut);
    if (photo && photoOut) {
      materialize(photo, A + 170, photoOut);
      const img = q('img', photo);
      if (img) heroDawn(img, A + 190, 950);
    }

    const footer = q('.life-footer', sheet);
    if (footer) {
      fadeIn(footer, A + 220, 360);
      const promptTxt = q('.life-prompt-txt', footer);
      if (promptTxt) smolder(promptTxt, {delay: A + 250, ember: 0.65, dur: 520});
    }

    later(A + 1350, () => removeOverlay(svg));
  } else {
    // Ретроспектива
    const rows = [...qa('.life-rw-row', sheet), ...qa('.life-rm-cell:not(.pad)', sheet)];
    const A = Math.min(ready + 35, 340);
    materialize(sheet, A, sheetOut);

    const head = q('.life-head', sheet);
    const h1 = q('.life-h1', sheet);
    if (h1) inscribe(h1, {delay: A + 30});
    if (head) edgePaths(head, root, 'b').forEach(p => spark(svg, p, A + 90, 360));

    rows.slice(0, 31).forEach((row, i) => {
      fadeIn(row, A + 80 + Math.min(i, 12) * 32, 300);
    });

    later(A + 1200, () => removeOverlay(svg));
  }

  return () => {
    finishAll();
  };
}
