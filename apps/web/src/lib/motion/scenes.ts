// Сцены экранов для системы «Тление»: «Сегодня» (вариант «всё разом») и Стол (появление по глубине).
// Перенесены из макетов docs/crucible/design/mockups/snap/today.html и motion.html («Стол: появление по глубине»).
import {
  countUp, cornerSpark, drawLine, edgeIn, edgePaths, fadeIn, heroDawn, inscribe, later, leaves, materialize, outline, outlinePaths,
  pageOverlay, play, reducedMotion, removeOverlay, segsIn, smolder, spark, SMOOTH, type Outline,
} from './engine';
import type {MotionLevel} from './levels';
import {bannerCut, boxOf, sameBox, takeBlueprint} from './boot';

/** Сцена экрана; root — лист, без которого сцене нечего рисовать (ждём его, если модуль или данные ещё в пути). */
export type Scene = ((level: Exclude<MotionLevel, 'none'>) => void) & {root?: string};

const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const qa = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const emb = (el: Element | null | undefined, d: number, k: number, ms = 600) => smolder(el, {delay: d, ember: k, dur: ms});
const visible = (el: Element | null | undefined): el is HTMLElement => !!el && (el as HTMLElement).offsetParent !== null;

/* ---------- «Сегодня» ---------- */
export const todayScene: Scene = level => {
  const root = document.documentElement;
  const banner = q('.today-banner'), h1 = q('.today-banner h1');
  if (level === 'light') {
    // лёгкий вариант: заголовок тлеет заметнее, остальное — едва, одна быстрая искра по косому разделителю
    emb(h1, 0, 1.1, 440);
    leaves(q('main.main'), [h1]).forEach(el => emb(el, 0, .35, 360));
    const cut = q('.today-banner-cut');
    if (banner && visible(cut)) {
      const svg = pageOverlay(), b = banner.getBoundingClientRect(), r = root.getBoundingClientRect();
      const x = b.left - r.left, y = b.top - r.top;
      spark(svg, `M${x + b.width * .6} ${y + .75}L${x + b.width * .54} ${y + b.height - .75}`, 0, 260);
      later(500, () => removeOverlay(svg));
    }
    return;
  }

  // первый вход: часть контуров уже выжжена чертежом загрузки (boot.ts) — берём их, если раскладка не сдвинулась
  const bp = takeBlueprint('today');
  const svg = bp?.svg ?? pageOverlay();
  const reuse = (key: string, el: Element | null): Outline | null => {
    const d = bp?.drawn.get(key);
    if (!d) return null;
    bp!.drawn.delete(key);
    if (el && sameBox(d.box, boxOf(el))) return {end: 0, lines: d.outline.lines};
    d.outline.lines.forEach(ln => play(ln, [{opacity: 1}, {opacity: 0}], {duration: 220, fill: 'forwards', easing: 'ease-in'}).addEventListener('finish', () => ln.remove()));
    return null;
  };
  const plate = q('.today-task-plate'), pl = q('.today-hero-plaque'), hud = q('.today-hud');
  const cards = qa('.v8-contract'), deck = q('.v8-deck'), deckCard = q('.v8-deck-card');
  const rh = q('.today-rhythm'), ra = q('.recent-attempts-card');

  // 1. Единый чертёж всего экрана: контуры баннера (с косым разделителем), плашек, контрактов, колоды и правой колонки.
  let ready = 0;
  const add = (o: Outline) => {ready = Math.max(ready, o.end); return o;};
  const cut = q('.today-banner-cut');
  let bo = reuse('banner', banner);
  if (!bo) {
    bo = add(outline(banner, 'rect', 0, root, svg));
    if (banner && visible(cut)) bo.lines.push(...add(outlinePaths([bannerCut(banner)], 220, svg, 280)).lines);
  }
  const po = add(outline(plate, 'rect', 110, root, svg));
  const plSigEl = pl ? q('.v8-level-sigil', pl) : null;
  const plo = add(outline(pl, 'rect', 160, root, svg)), plSig = add(outline(plSigEl, 'dia', 220, root, svg));
  const plan = cards.map((card, i) => {
    const sig = q('.v8-sigil', card), d = 80 + i * 85;
    return {card, sig, co: reuse('contract-' + i, card) ?? add(outline(card, 'rect', d, root, svg)), so: add(outline(sig, 'dia', d + 90, root, svg)), i};
  });
  const deckSigEl = deckCard ? q('.v8-sigil', deckCard) : null;
  const dko = add(outline(deckCard, 'rect', 260, root, svg)), dkSig = add(outline(deckSigEl, 'dia', 330, root, svg));
  const rho = reuse('rhythm', rh) ?? add(outline(rh, 'rect', 120, root, svg)), rao = reuse('recent', ra) ?? add(outline(ra, 'rect', 220, root, svg));
  // остатки чертежа, которым на готовом экране нет места, гаснут
  bp?.drawn.forEach((_, key) => reuse(key, null));

  // 2. Чертёж готов — верх и низ проступают согласованно.
  const A = ready + 60, O = A - 80;
  materialize(banner, A, bo);
  const wall = q('.today-banner-wall');
  if (wall) play(wall, [
    {filter: 'brightness(.3) saturate(.4) sepia(0) hue-rotate(-14deg)'},
    {filter: 'brightness(.78) saturate(.85) sepia(.35) hue-rotate(0deg)', offset: .45},
    {filter: 'brightness(1) saturate(1) sepia(0) hue-rotate(0deg)'},
  ], {duration: 1650, delay: A, fill: 'backwards', easing: SMOOTH});
  heroDawn(q('.today-hero-figure img'), O + 180, 1500);
  fadeIn(q('.today-hero-shadow'), O + 420, 560);
  const dt = q('.today-banner-date');
  fadeIn(dt, O + 120, 200);
  emb(dt, O + 140, .9, 600);
  inscribe(h1, {delay: O + 220});
  emb(q('.today-banner-sub p'), O + 480, .6, 560);

  // показатели: верхняя черта и разделители — искрами, числа набегают, сегменты заполняются
  if (hud) {
    const ho = outline(hud, 't', O + 420, root, svg);
    fadeIn(hud, O + 520, 180);
    ho.lines.forEach(ln => play(ln, [{opacity: 1}, {opacity: 0}], {duration: 360, delay: O + 620, fill: 'forwards', easing: 'ease-in'}).addEventListener('finish', () => ln.remove()));
  }
  qa('.hud-cell').forEach((cell, i) => {
    const d = O + 540 + i * 95;
    if (i > 0) edgePaths(cell, root, 'l').forEach(p => spark(svg, p, d - 60, 260));
    fadeIn(cell, d, 160);
    leaves(q('.hud-head', cell)).forEach(el => emb(el, d, .6, 500));
    countUp(q('.hud-value', cell), d + 50, 580);
    segsIn(q('.hud-segs', cell), d + 70, 520);
    emb(q('.hud-note', cell), d + 110, .4, 480);
  });
  qa('.today-banner > .v8-corner').forEach((g, i) => {fadeIn(g, O + 1180, 60); later(O + 1200 + i * 70, () => cornerSpark(g));});

  if (plate) {
    const a = A + 260;
    materialize(plate, a, po);
    leaves(plate).forEach(el => emb(el, a + 60, .8, 580));
    const sm = q('.v8-corner-sm', plate);
    if (sm) later(a + 160, () => cornerSpark(sm));
    const bt = q('.v8-primary', plate);
    if (bt) edgePaths(bt, root, 'b').forEach(p => spark(svg, p, a + 160, 320));
  }
  if (pl) {
    const a = A + 320;
    materialize(pl, a, plo);
    materialize(plSigEl, A + 350, plSig);
    leaves(pl).forEach((el, i) => emb(el, a + 60 + i * 35, .8, 560));
    const xb = q('.today-hero-xpbar i');
    if (xb) play(xb, [{transform: 'scaleX(0)', transformOrigin: 'left'}, {transform: 'scaleX(1)', transformOrigin: 'left'}], {duration: 650, delay: a + 120, fill: 'backwards', easing: SMOOTH});
  }

  qa('.v8-section-head').forEach((h, i) => {
    const at = A + 60 + i * 140;
    fadeIn(h, at, 220);
    leaves(h).forEach(el => emb(el, at + 30, .7, 540));
  });
  const animateCard = (card: HTMLElement, a: number) => {
    const band = q('.v8-band', card);
    if (band) play(band, [{clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0 0 0)'}], {duration: 380, delay: a, fill: 'backwards', easing: SMOOTH});
    leaves(card).forEach(el => emb(el, a + 80, .75, 580));
  };
  plan.forEach(({card, sig, co, so, i}) => {
    const a = A + 100 + i * 70;
    materialize(card, a, co);
    materialize(sig, a + 30, so);
    animateCard(card, a);
  });
  if (deckCard && deck) {
    const a = A + 280;
    materialize(deckCard, a, dko);
    materialize(deckSigEl, a + 30, dkSig);
    animateCard(deckCard, a);
    qa('.v8-deck-sheet', deck).forEach((sh, i) => fadeIn(sh, a + 160 + i * 60, 220));
  }
  fadeIn(q('.v8-marginalia'), A + 440, 240);

  if (rh) {
    const a = A + 140;
    materialize(rh, a, rho);
    leaves(q('.v8-panel-head', rh)).forEach(el => emb(el, a + 60, .8, 560));
    fadeIn(q('.rhythm-head', rh), a + 80, 200);
    qa('.heatmap-col', rh).forEach((col, ci) => [...col.children].forEach((cell, ri) => {
      const d = a + 120 + ci * 24 + ri * 8, hot = /heat-[34]/.test(cell.className);
      play(cell, hot
        ? [{opacity: 0, filter: 'brightness(1.8) sepia(.6)', boxShadow: '0 0 6px 1px rgba(255,150,50,.85)'}, {opacity: 1, filter: 'brightness(1.8) sepia(.6)', boxShadow: '0 0 6px 1px rgba(255,150,50,.85)', offset: .25}, {filter: 'none', boxShadow: '0 0 0 0 transparent'}]
        : [{opacity: 0}, {opacity: 1}], {duration: hot ? 600 : 200, delay: d, fill: 'backwards', easing: 'ease-out'});
    }));
    fadeIn(q('.heatmap-months', rh), a + 120, 280);
    fadeIn(q('.heatmap-weekdays', rh), a + 120, 280);
  }
  if (ra) {
    const a = A + 240;
    materialize(ra, a, rao);
    leaves(q('.v8-panel-head', ra)).forEach(el => emb(el, a + 60, .8, 560));
    qa('.fdot', ra).forEach((dot, i) => fadeIn(dot, a + 100 + i * 35, 160));
    qa('.recent-item', ra).forEach((it, i) => {fadeIn(it, a + 130 + i * 65, 180); leaves(it).forEach(el => emb(el, a + 130 + i * 65, .5, 520));});
  }
  later(A + 2400, () => removeOverlay(svg));
};

/* ---------- Стол ---------- */
export const deskScene: Scene = level => {
  const root = document.documentElement;
  const frame = q('.study-workspace:not(.desk-reading) .desk-frame');
  if (!frame) return;
  const h1 = q('.workspace-heading h1', frame);
  if (level === 'light') {
    // лёгкий вариант: лист проступает, по его кромке один раз бежит искра, название тлеет заметно, остальное — едва
    const svg = pageOverlay();
    fadeIn(frame, 0, 180);
    edgePaths(frame, root, 'rect').forEach(d => spark(svg, d, 0));
    emb(h1, 40, 1.4, 600);
    leaves(frame, [h1]).forEach(el => emb(el, 40, .4, 380));
    later(700, () => removeOverlay(svg));
    return;
  }

  // Первое открытие: контуры слоёв выжигаются от дальнего к ближнему, затем слои проступают в том же порядке.
  // Внутри слоя — одна волна сверху вниз; текст тлеет в тот же момент, что и его слой, без перескоков между колонками.
  const svg = pageOverlay();
  const heading = q('.workspace-heading', frame), problem = q('.problem-column', frame), solution = q('.solution-column', frame);
  const actions = q('.attempt-actions', frame) || q('.attempt-actions');
  const primary = actions ? q('.primary', actions) : null;
  // 2 — лист; 3 — шапка и колонки (с условием и полем); 4 — то, что лежит на них: кнопки, ссылки, полоса действий; 5 — золото и главная кнопка
  const controls = qa('.problem-column button, .problem-column summary, .solution-column button, .solution-column summary', frame)
    .filter(el => !el.closest('.cm-editor') && el.parentElement?.closest('button,summary') == null);
  const layers: {L: number; el: HTMLElement | null; edge: 'rect' | 'b' | 'r' | 't' | null; lag?: number}[] = [
    {L: 2, el: frame, edge: 'rect'},
    {L: 3, el: heading, edge: 'b'},
    {L: 3, el: problem, edge: 'r', lag: 90},
    {L: 3, el: solution, edge: null},
    ...controls.map(el => ({L: 4, el, edge: null as null})),
    {L: 4, el: actions, edge: 't'},
    {L: 5, el: q('.desk-joint', frame), edge: null},
    {L: 5, el: primary, edge: 'rect'},
  ];
  const STEP = 120, UP = 140, SWEEP = 180;
  const fr = frame.getBoundingClientRect();
  const sweep = (el: Element) => Math.round(Math.min(1, Math.max(0, (el.getBoundingClientRect().top - fr.top) / Math.max(fr.height, 1))) * SWEEP);
  let ready = 0;
  const planned = layers.filter(x => visible(x.el)).map(x => {
    const o = x.edge ? outline(x.el, x.edge, (x.L - 2) * STEP + (x.lag || 0), root, svg) : null;
    if (o) ready = Math.max(ready, o.end);
    return {...x, o};
  });
  const up = (L: number) => ready + 60 + (L - 2) * UP;
  const appear = new Map<Element, number>();
  planned.forEach(({L, el, o}) => {
    const t = up(L) + (L >= 3 && el !== heading ? sweep(el!) : 0);
    appear.set(el!, t);
    materialize(el, t, o && o.lines.length ? o : null);
  });
  const layerTime = (el: Element) => {
    for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
      const t = appear.get(n);
      if (t !== undefined) return n === frame ? up(3) : t;
    }
    return up(3);
  };

  // название задачи — «Надписью» вместе с шапкой; остальной текст — тлением в момент появления своего слоя
  inscribe(h1, {delay: (appear.get(heading!) ?? up(3)) + 60});
  leaves(frame, [h1]).forEach(el => emb(el, layerTime(el) + 40, .8, 620));
  later(up(5) + SWEEP + 1200, () => removeOverlay(svg));
};

/* ---------- Библиотека: обзор (лист трека с колоннадой, архив) и свод дисциплины ---------- */
export const libraryScene: Scene = level => {
  const root = document.documentElement, lib = q('.library-atlas');
  if (!lib) return;
  const h1 = q('.atlas-heading h1', lib);
  const sheet = q('.atlas-track-sheet', lib) || q('.atlas-chapters', lib);
  if (level === 'light') {
    // лёгкий вариант: заголовок тлеет заметнее, остальное — едва, одна быстрая искра по верхней кромке листа
    emb(h1, 0, 1.1, 440);
    leaves(lib, [h1]).forEach(el => emb(el, 0, .35, 360));
    if (visible(sheet)) {
      const svg = pageOverlay();
      edgePaths(sheet, root, 't').forEach(p => spark(svg, p, 0, 260));
      later(500, () => removeOverlay(svg));
    }
    return;
  }

  const svg = pageOverlay();
  emb(q('.atlas-heading .sheet-head-brow', lib), 0, .8, 600);
  emb(q('.atlas-heading .sheet-head-sub', lib), 140, .6, 560);
  // заголовок загорается «Надписью» на готовом листе, как у «Сегодня»
  let titleAt = 300;
  const nt = q('.atlas-notes-trigger', lib);
  if (visible(nt)) {const a = edgeIn(nt, 'rect', 120, root, svg); emb(nt, a + 40, .7, 520);}
  let end = 0;

  const track = q('.atlas-track-sheet', lib);
  if (track) {
    // лист трека: контур, уголки, шапка и показатели; затем колонны зала за залом
    const S = edgeIn(track, 'rect', 120, root, svg);
    titleAt = S + 140;
    fadeIn(q('.atlas-sheet-corners', track), S, 120);
    leaves(q('.atlas-sheet-heading', track), [h1, q('.sheet-head-brow', track), q('.sheet-head-sub', track)]).forEach((el, i) => emb(el, S + 40 + i * 40, .7, 640));
    qa('.atlas-hud b', track).forEach((b, i) => countUp(b, S + 120 + i * 90, 560));
    qa('.atlas-column', track).forEach((col, k) => {
      const d = S - 140 + k * 120, a = edgeIn(col, 'rect', d, root, svg);
      qa<SVGGeometryElement>('.atlas-vault path', col).forEach((p, i) => drawLine(p, a + 40 + i * 80, 640, i === 0));
      const sig = q('.atlas-sigil', col);
      if (visible(sig)) edgeIn(sig, 'dia', d + 90, root, svg, a + 30);
      fadeIn(q('.atlas-column-motif', col), a + 160, 420);
      leaves(col).forEach((el, i) => emb(el, a + 80 + Math.min(i, 24) * 18, el.closest('h3') ? 1.1 : .55, 600));
      qa('.atlas-column-meter', col).forEach((m, i) => segsIn(m.lastElementChild, a + 220 + i * 90, 480));
      end = Math.max(end, a + 600);
    });
  }

  const chapters = q('.atlas-chapters', lib);
  if (chapters) {
    // свод дисциплины: рейка дисциплин, затем главы по очереди со сводом над каждой
    qa('.atlas-discipline-rail a', lib).forEach((a, i) => {fadeIn(a, 120 + i * 40, 200); emb(a, 140 + i * 40, .5, 480);});
    qa('.atlas-chapter', chapters).forEach((ch, k) => {
      const d = 160 + k * 110, a = edgeIn(ch, 'rect', d, root, svg);
      if (k === 0) titleAt = a + 140;
      qa<SVGGeometryElement>('.atlas-vault path', ch).forEach((p, i) => drawLine(p, a + 40 + i * 80, 640, i === 0));
      emb(q('.atlas-chapter-number', ch), a + 60, 1.2, 640);
      leaves(ch).forEach((el, i) => emb(el, a + 80 + Math.min(i, 24) * 16, el.closest('h2') ? 1.1 : .55, 600));
      end = Math.max(end, a + 600);
    });
  }

  // архив: шапка секции с ромбом, группы и карточки с сигилами
  const archive = q('.atlas-archive', lib);
  if (archive) {
    const o = Math.max(end - 500, 600);
    const head = q('.atlas-section-heading', archive);
    fadeIn(head, o, 240);
    leaves(head).forEach(el => emb(el, o + 40, .8, 600));
    qa('.atlas-archive-group-label', archive).forEach((g, i) => {fadeIn(g, o + 80 + i * 110, 200); leaves(g).forEach(el => emb(el, o + 100 + i * 110, .6, 560));});
    qa('.atlas-archive-card', archive).forEach((card, i) => {
      const d = o + 60 + i * 85, a = edgeIn(card, 'rect', d, root, svg);
      const sig = q('.atlas-sigil', card);
      if (visible(sig)) edgeIn(sig, 'dia', d + 90, root, svg, a + 30);
      leaves(card).forEach(el => emb(el, a + 80, el.classList.contains('atlas-archive-card-title') ? 1 : .55, 600));
      segsIn(q('.atlas-segments', card), a + 120, 420);
      end = Math.max(end, a + 600);
    });
  }
  inscribe(h1, {delay: titleAt});
  qa('.path-seals,.atlas-footer-rooms', lib).forEach(el => fadeIn(el, Math.max(end - 200, 400), 300));
  later(end + 1600, () => removeOverlay(svg));
};

/* ---------- Трактат (читалка): лист, черта шапки, видимые блоки; текст — «Тлением» ---------- */
// Перенесено из макета docs/crucible/design/mockups/motion.html, «Вход в трактат». Тлеет только первый экран: при прокрутке ничего не движется.
const inView = (el: Element) => {const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight;};
const BLOCKS = 'h2,h3,p,ul,ol,table,figure,.source-callout,.vault-exercise,.katex-display';

/** Верхние блоки главы на первом экране: абзацы, заголовки, рамки определений (без вложенных друг в друга). */
function chapterBlocks(chapter: Element | null, limit = 16): HTMLElement[] {
  if (!chapter) return [];
  const all = qa(BLOCKS, chapter).filter(visible);
  return all.filter(el => !all.some(o => o !== el && o.contains(el))).filter(inView).slice(0, limit);
}

export const treatiseScene: Scene = level => {
  const root = document.documentElement, paper = q('.reading-paper');
  if (!paper) return;
  const head = q('.reading-heading', paper), h1 = head ? q('h1', head) : null;
  const brow = head ? q('.eyebrow', head) : null, badge = head ? q('.reader-section-badge', head) : null;
  const blocks = chapterBlocks(q('.reader-chapter:not([hidden])', paper));
  const isHead = (el: Element) => /^H[23]$/.test(el.tagName);
  if (level === 'light') {
    // лёгкое — листание глав и повторный заход: лист уже на экране, всё одним тактом;
    // заголовок тлеет заметно, подзаголовки слабее, абзацы — едва
    emb(h1, 0, 1.1, 440);
    emb(brow, 0, .5, 360);
    emb(badge, 0, .4, 360);
    blocks.forEach(el => emb(el, 0, isHead(el) ? .75 : .35, isHead(el) ? 400 : 360));
    return;
  }

  // полное — первое открытие трактата: по бумаге выжигается контур листа и черта шапки, лист проступает, текст тлеет сверху вниз
  // на листе «Поля книги» выжигается и проступает весь лист — поле вместе со страницей
  const sheet = q('.theory-sheet .reader-layout');
  const body = sheet || paper;
  const svg = pageOverlay();
  const so = outline(body, 'rect', 0, root, svg), ho = outline(head, 'b', 80, root, svg);
  const A = Math.max(so.end, ho.end) + 60;
  materialize(body, A, so);
  // полосы читалки под листом (О материале, конец трактата) не опережают лист
  if (!sheet) [...(paper.parentElement?.children || [])].filter(el => el !== paper && visible(el) && inView(el)).forEach(el => fadeIn(el, A + 120, 300));
  ho.lines.forEach(ln => play(ln, [{opacity: 1}, {opacity: 0}], {duration: 380, delay: A + 80, fill: 'forwards', easing: 'ease-in'}).addEventListener('finish', () => ln.remove()));
  if (head) qa<SVGGeometryElement>('svg path', head).forEach((p, i) => drawLine(p, A + 40 + i * 80, 640, i === 0));
  emb(brow, A + 60, .8, 600);
  inscribe(h1, {delay: A + 140});
  emb(badge, A + 80, .8, 600);
  let end = A + 600;
  blocks.forEach((el, i) => {
    const d = A + 140 + i * 45;
    if (el.classList.contains('source-callout') || el.classList.contains('vault-exercise')) {
      // рамка определения: полоса выжигается искрой, затем блок проступает и тлеет
      const a = edgeIn(el, el.classList.contains('vault-exercise') ? 't' : 'l', d - 120, root, svg, d + 60);
      emb(el, a + 40, .7, 600);
    } else emb(el, d, isHead(el) ? 1.1 : .7, isHead(el) ? 650 : 600);
    end = Math.max(end, d + 650);
  });
  later(end + 800, () => removeOverlay(svg));
};
treatiseScene.root = '.reading-paper';

/* ---------- Экраны-листы: Контест и Пробник, Разбор, Сайд-квесты, Банк задач, Пометы ---------- */
// Хореография «Сегодня» («всё разом»): сначала единый чертёж всех контуров экрана, затем согласованное проступание
// листов, карточек и ромбов; заголовок — «Надписью» на готовом листе, числа набегают, шкалы заполняются, текст тлеет со своим слоем.
export type SheetSpec = {
  /** Контейнер экрана. */
  root: string;
  /** Листы и панели: контур + проступание. Сам контейнер тоже может быть листом. */
  sheets: string;
  /** Карточки на листах. */
  cards?: string;
  /** Ромбы-сигилы. */
  sigils?: string;
  /** Числа показателей. */
  counts?: string;
  /** Шкалы из сегментов. */
  segs?: string;
  /** Уголки листов. */
  corners?: string;
  /** Полосы вне листов (фильтры, подписи секций): проступают без контура, в такт своему месту на экране. */
  plain?: string;
  /** Заголовок экрана; по умолчанию первый h1. Загорается «Надписью» после чертежа, как «Сегодня». */
  title?: string;
};

export function sheetScene(spec: SheetSpec): Scene {
  const scene: Scene = level => {
    const root = document.documentElement, scr = q(spec.root);
    if (!scr) return;
    const h1 = q(spec.title || 'h1', scr);
    const pick = (sel: string) => [...(scr.matches(sel) ? [scr] : []), ...qa(sel, scr)].filter(el => visible(el) && inView(el));
    const sheets = pick(spec.sheets);
    if (level === 'light') {
      // лёгкое: заголовок тлеет заметнее, остальное — едва, одна быстрая искра по верхней кромке первого листа
      emb(h1, 0, 1.1, 440);
      leaves(scr, [h1]).filter(inView).forEach(el => emb(el, 0, .35, 360));
      if (sheets[0]) {
        const svg = pageOverlay();
        edgePaths(sheets[0], root, 't').forEach(p => spark(svg, p, 0, 260));
        later(500, () => removeOverlay(svg));
      }
      return;
    }

    // 1. Единый чертёж всего экрана, как у «Сегодня»: контуры листов, карточек и ромбов выжигаются вместе, волной сверху вниз.
    const svg = pageOverlay();
    const top0 = scr.getBoundingClientRect().top, H = Math.max(window.innerHeight, 1);
    const wave = (el: Element) => Math.round(Math.min(1, Math.max(0, (el.getBoundingClientRect().top - top0) / H)) * 260);
    const cards = spec.cards ? pick(spec.cards).filter(el => !sheets.includes(el)).slice(0, 24) : [];
    const sigils = spec.sigils ? pick(spec.sigils) : [];
    let ready = 0;
    const plan = (els: HTMLElement[], e: 'rect' | 'dia', lag: number) => els.map(el => {
      const o = outline(el, e, wave(el) + lag, root, svg);
      ready = Math.max(ready, o.end);
      return {el, o};
    });
    const sheetPlan = plan(sheets, 'rect', 0), cardPlan = plan(cards, 'rect', 110), sigilPlan = plan(sigils, 'dia', 200);

    // 2. Чертёж готов — экран проступает согласованно: листы, затем карточки и ромбы, в том же порядке сверху вниз.
    const A = ready + 60;
    const appear = new Map<Element, number>();
    sheetPlan.forEach(({el, o}) => {const t = A + Math.round(wave(el) * .4); materialize(el, t, o); appear.set(el, t);});
    cardPlan.forEach(({el, o}) => {const t = A + 100 + Math.round(wave(el) * .5); materialize(el, t, o); appear.set(el, t);});
    sigilPlan.forEach(({el, o}) => materialize(el, A + 130 + Math.round(wave(el) * .5), o));
    const layer = (el: Element): number => {
      for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
        const t = appear.get(n);
        if (t !== undefined) return t;
      }
      return A;
    };
    if (spec.plain) pick(spec.plain).forEach(el => {const t = A + 80 + Math.round(wave(el) * .4); fadeIn(el, t, 260); appear.set(el, t);});

    // заголовок экрана загорается «Надписью» на готовом листе; остальной текст тлеет вместе со своим слоем
    inscribe(h1, {delay: A + 140});
    leaves(scr, [h1]).filter(inView).forEach(el => emb(el, layer(el) + 60 + Math.round(wave(el) * .3), el.closest('h2,h3') ? 1.1 : .55, 600));
    if (spec.counts) pick(spec.counts).forEach((b, i) => countUp(b, A + 420 + i * 95, 580));
    if (spec.segs) pick(spec.segs).forEach((g, i) => segsIn(g, A + 440 + i * 95, 520));
    // уголки листов (у Разбора — псевдоэлементы во весь лист) проступают после листа, без искры
    if (spec.corners) qa(spec.corners, scr).filter(visible).forEach(c => fadeIn(c, layer(c) + 220, 160));
    later(A + 2400, () => removeOverlay(svg));
  };
  scene.root = spec.root;
  return scene;
}

/** Ромб печати экрана в шапке листа (ScreenSeal) — выжигается вместе с сигилами. */
const SEAL = '.screen-seal-d';

/** Контест: конструктор пробника и история. */
export const contestScene = sheetScene({root: '.contest-workspace', sheets: '.contest-builder', cards: '.contest-result-row', sigils: SEAL, plain: '.contest-history > h2'});
/** Идущий контест и его итоги: лист условий, таймер, карточки заданий. */
export const contestRunScene = sheetScene({
  root: '.contest-workspace', sheets: '.desk-frame', cards: '.contest-timer-box, .contest-problem-strip > *, .problem-paper, .contest-answer-pane',
});
/** Разбор: шапка с показателями, журнал ошибок, вопросы, летопись. */
export const reviewScene = sheetScene({
  root: '.rv', sheets: '.rv-sheet:not(.rv-card)', cards: '.rv-card', sigils: '.rv-sigil:not(.is-small), ' + SEAL,
  counts: '.rv-hud-value', segs: '.rv-hud .rv-seg', corners: '.rv-corners, .rv-corner', plain: '.rv-filters',
});
/** Сайд-квесты: шапка флигеля, карточки направлений и модулей, дорожная карта ветки. */
export const sideQuestsScene = sheetScene({
  root: '.side-quests-page', sheets: '.sq-head-sheet, .sq-quest-detail', sigils: SEAL, cards: '.sq-quest-card, .sq-topic-card, .sq-step',
});
/** Банк задач: лист и карточки задач. */
export const bankScene = sheetScene({root: '.problem-bank', sheets: '.problem-bank', cards: '.bank-task-card', sigils: SEAL});
/** Пометы на полях: лист помет и группы. */
export const notesScene = sheetScene({root: '.library-atlas[data-scale="notes"]', sheets: '.atlas-notes-folio', cards: '.atlas-notes-group', sigils: SEAL});
/** Настройки: шапка и панели настроек. */
export const settingsScene = sheetScene({root: '.settings-page', sheets: '.settings-head, .settings-sheet', sigils: SEAL});

/* ---------- Вспышка темы в Библиотеке (переход из открытой теории) ---------- */
/**
 * Строка трактата, из которого пришли, разгорается углём: по её кромкам слева направо бежит искра,
 * от левого края расходится тёплый жар, название тлеет янтарём — и всё спокойно остывает до бумаги.
 * Если строки нет, тлеет название главы.
 */
export function atlasTopicBeacon(chapter: HTMLElement, item?: HTMLElement | null, delay = 0) {
  if (reducedMotion()) return;
  if (!item) {
    smolder(q('.atlas-chapter-heading h2', chapter), {delay, ember: 1.4, dur: 1800, shown: true});
    return;
  }
  const root = document.documentElement, svg = pageOverlay();
  edgePaths(item, root, 't').concat(edgePaths(item, root, 'b')).forEach(d => spark(svg, d, delay, 620));
  later(delay + 900, () => removeOverlay(svg));
  const glow = document.createElement('span');
  glow.className = 'atlas-leaf-beacon';
  glow.setAttribute('aria-hidden', 'true');
  item.appendChild(glow);
  const fade = play(glow, [
    {opacity: 0},
    {opacity: 1, offset: .14},
    {opacity: 1, offset: .5},
    {opacity: 0},
  ], {duration: 3800, delay: delay + 120, easing: SMOOTH, fill: 'both'});
  const drop = () => glow.remove();
  fade.addEventListener('finish', drop);
  fade.addEventListener('cancel', drop);
  smolder(q(':scope>span', item) || item, {delay: delay + 160, ember: 1.25, dur: 2200, shown: true});
}
