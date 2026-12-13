// Загрузка под чертежом. Пока экран ждёт данные или модуль — при первом входе на сайт или при переходе —
// его лист пуст, а на нём выжигаются контуры каркаса: у «Сегодня» — баннер, контракты прошлого визита и правая
// колонка, у остальных экранов — листы, которые уже стоят на месте. Когда всё пришло, полная сцена экрана
// подхватывает совпавшие контуры (engine.ts, takeover), дорисовывает остальное, и экран проступает.
// Так ожидание выглядит началом анимации, а не застывшим экраном. До JS ту же роль играет заставка с сигилом
// в index.html (#boot-splash).
import {beginTakeover, boxOf, edgePaths, endTakeover, outlinePaths, reducedMotion, type Box, type Drawn, type Takeover} from './engine';

/* ---------- Настройка пробы ---------- */
export type BootProbe = 'every' | 'rule' | 'off';
const PROBE_KEY = 'crucible-boot-probe';
export const BOOT_PROBES: {value: BootProbe; label: string; note: string}[] = [
  {value: 'every', label: 'Каждая загрузка', note: 'Проба: пока экран грузится — при открытии сайта или при переходе, — на пустом листе выжигается его чертёж, затем экран проступает полной сценой.'},
  {value: 'rule', label: 'По правилу частоты', note: 'При открытии сайта чертёж — только если экрану положена полная сцена (у «Сегодня» — первый вход за день). При переходах — как в «Каждая загрузка».'},
  {value: 'off', label: 'Без чертежа', note: 'Прежняя загрузка: заставка с сигилом, затем экран с заглушками; переход ждёт новый экран.'},
];
const probeListeners = new Set<() => void>();
export function bootProbe(): BootProbe {
  try {const v = localStorage.getItem(PROBE_KEY); if (v === 'rule' || v === 'off') return v;} catch { /* по умолчанию */ }
  return 'every';
}
export function setBootProbe(v: BootProbe) {
  try {localStorage.setItem(PROBE_KEY, v);} catch { /* только на эту вкладку не сохраняем */ }
  probeListeners.forEach(fn => fn());
}
export function subscribeBootProbe(fn: () => void) {probeListeners.add(fn); return () => {probeListeners.delete(fn);};}

/* ---------- Заставка до JS ---------- */
/** Убирает заставку index.html: она гаснет поверх уже отрисованного экрана (входа или чертежа). */
export function dismissBootSplash() {
  const el = document.getElementById('boot-splash');
  if (!el || el.classList.contains('gone')) return;
  el.classList.add('gone');
  window.setTimeout(() => el.remove(), 320);
}

/* ---------- Контракты прошлого визита ---------- */
// Сколько контрактов было на «Сегодня» и какой они высоты: чертёж выжигает их рамки до данных.
const CONTRACTS_KEY = 'crucible-boot-contracts';
export function lastContracts(): {n: number; h: number} {
  try {
    const v = JSON.parse(localStorage.getItem(CONTRACTS_KEY) || 'null');
    if (v && v.n >= 1 && v.n <= 8 && v.h >= 80 && v.h <= 600) return v;
  } catch { /* по умолчанию */ }
  return {n: 3, h: 220};
}
/** Запоминает число и высоту контрактов «Сегодня», когда план на экране. */
export function rememberContracts() {
  const cards = [...document.querySelectorAll<HTMLElement>('.v8-contract-grid > .v8-contract:not(.boot-ghost)')];
  if (!cards.length) return;
  const h = Math.round(Math.max(...cards.map(c => c.getBoundingClientRect().height)));
  try {localStorage.setItem(CONTRACTS_KEY, JSON.stringify({n: cards.length, h}));} catch { /* не критично */ }
}

/* ---------- Чертёж ---------- */
type Blueprint = {owner: object; mode: 'boot' | 'nav'; wrap: HTMLElement; svg: SVGSVGElement; drawn: Map<string, Drawn>; pulse: Animation | null; timers: number[]; stopInput: () => void};

/** Дольше чертёж не держит экран: показываем обычные заглушки. */
const ABORT_MS = 5000;
/** Сколько сцена ждёт шрифты и картинки после данных. */
const ASSETS_MS = 1200;

let booted = false;
let bp: Blueprint | null = null;
const html = () => document.documentElement;
const visible = (el: Element | null): el is HTMLElement => !!el && (el as HTMLElement).offsetParent !== null;

/** Первый экран после загрузки страницы: true ровно один раз. */
export function consumeBoot(): boolean {
  if (booted) return false;
  booted = true;
  return true;
}

/** Косой разделитель баннера «Сегодня» — та же линия, что в сцене. */
export function bannerCut(banner: Element): string {
  const b = boxOf(banner);
  return `M${b.x + b.w * .6} ${b.y + .75}L${b.x + b.w * .54} ${b.y + b.h - .75}`;
}

const opaque = (c: string) => !(c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c));
/** Листы экрана, которые уже стоят на месте: непрозрачная бумага заметного размера в пределах окна (и крупные листы в ней). */
function framePapers(main: Element, fallback = true): HTMLElement[] {
  const vh = window.innerHeight, out: HTMLElement[] = [];
  const walk = (el: Element, under: string, depth: number, level: number) => {
    if (level > 8 || out.length >= 12) return;
    for (const c of el.children) {
      if (!(c instanceof HTMLElement) || c.matches('svg,dialog,.sr-only,.character-dock,.hero-dock-host,.boot-ghosts')) continue;
      const cs = getComputedStyle(c);
      if (cs.display === 'none' || cs.position === 'fixed') continue;
      const r = c.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= vh * 1.15) continue;
      const bg = cs.backgroundColor;
      if (opaque(bg) && bg !== under && r.width >= 120 && r.height >= 80 && r.width * r.height >= 20000) {
        out.push(c);
        if (depth < 1) walk(c, bg, depth + 1, level + 1);
      } else walk(c, opaque(bg) ? bg : under, depth, level + 1);
    }
  };
  walk(main, getComputedStyle(document.body).backgroundColor, 0, 0);
  if (!out.length && fallback) {
    // листов нет (заглушка ленивого модуля и т. п.) — обводим сам блок содержимого
    const first = [...main.children].find((c): c is HTMLElement => c instanceof HTMLElement && c.getBoundingClientRect().height >= 80);
    if (first) out.push(first);
  }
  return out;
}

/* ---------- Раскладка прошлого визита ---------- */
// Каждый экран запоминает, где стояли его листы, когда был готов; чертёж рисует эту раскладку, пока экран грузится.
// Экраны одного вида (любая статья в читалке, любой раздел Библиотеки) делят одну запись.
const FRAMES_KEY = 'crucible-boot-frames';
type Frame = {w: number; boxes: Box[]};
export function familyOf(key: string): string {
  const [a, b] = key.split(':');
  if (a === 'library') return b === 'overview' || b === 'notes' ? key : 'library:discipline';
  if (a === 'contest') return b === 'builder' ? 'contest:builder' : 'contest:run';
  if (a === 'side-quests') return b === 'index' ? key : 'side-quests:quest';
  return a;
}
function readFrames(): Record<string, Frame> {
  try {return JSON.parse(localStorage.getItem(FRAMES_KEY) || '{}') || {};} catch {return {};}
}
/** Запоминает листы готового экрана (относительно main.main). */
export function rememberFrame(key: string) {
  const main = document.querySelector('main.main');
  if (!main || document.documentElement.classList.contains('boot-blueprint')) return;
  const m = main.getBoundingClientRect();
  const boxes = framePapers(main, false).map(el => {
    const r = el.getBoundingClientRect();
    return {x: Math.round(r.left - m.left), y: Math.round(r.top - m.top), w: Math.round(r.width), h: Math.round(r.height)};
  });
  if (!boxes.length) return;
  const all = readFrames();
  all[familyOf(key)] = {w: Math.round(m.width), boxes};
  try {localStorage.setItem(FRAMES_KEY, JSON.stringify(all));} catch { /* не критично */ }
}
/** Запомненные листы экрана в координатах документа, если ширина листа та же. */
function rememberedBoxes(key: string, main: Element): Box[] | null {
  const f = readFrames()[familyOf(key)];
  const m = boxOf(main);
  if (!f || Math.abs(f.w - m.w) > 4 || !f.boxes?.length) return null;
  return f.boxes.map(b => ({x: m.x + b.x, y: m.y + b.y, w: b.w, h: b.h}));
}
const rectPaths = (b: Box) => {
  const x = b.x + .75, y = b.y + .75, w = b.w - 1.5, h = b.h - 1.5;
  return [`M${x} ${y}H${x + w}V${y + h}`, `M${x} ${y}V${y + h}H${x + w}`];
};

/**
 * Экран owner ещё грузится (данные, модуль): прячет содержимое листа и выжигает каркас.
 * mode: 'boot' — первый экран после загрузки страницы, 'nav' — переход между экранами.
 * fullDue — положена ли экрану полная сцена по правилу частоты (для режима «По правилу частоты» при загрузке).
 */
export function startBlueprint(owner: object, key: string, mode: 'boot' | 'nav', fullDue: boolean): boolean {
  if (bp) return bp.owner === owner;
  const probe = bootProbe();
  if (probe === 'off' || reducedMotion()) return false;
  if (mode === 'boot' && probe === 'rule' && !fullDue) return false;
  const main = document.querySelector('main.main');
  if (!main) return false;

  html().classList.add('boot-blueprint');
  const wrap = document.createElement('div');
  wrap.className = 'dk-page-wrap';
  wrap.setAttribute('aria-hidden', 'true');
  // при переходе копия старого экрана (z 25) тает поверх чертежа
  wrap.style.cssText = `position:absolute;left:0;top:0;right:0;height:${html().scrollHeight}px;overflow:hidden;pointer-events:none;z-index:${mode === 'nav' ? 20 : 50}`;
  document.body.appendChild(wrap);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'dk-svg');
  svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
  wrap.appendChild(svg);

  const drawn = new Map<string, Drawn>();
  const root = html();
  let end = 0;
  const draw = (key: string, el: Element | null, delay: number) => {
    if (!visible(el)) return;
    const o = outlinePaths(edgePaths(el, root, 'rect'), delay, svg, 0, 'dk-scorch-hold');
    drawn.set(key, {box: boxOf(el), outline: o});
    end = Math.max(end, o.end);
  };
  const banner = key === 'today' ? document.querySelector('.today-banner') : null;
  if (banner) {
    draw('banner', banner, 120);
    const cut = document.querySelector('.today-banner-cut');
    if (visible(cut)) {
      const o = outlinePaths([bannerCut(banner)], 340, svg, 280, 'dk-scorch-hold');
      drawn.get('banner')?.outline.lines.push(...o.lines);
      end = Math.max(end, o.end);
    }
    // рамки контрактов — по числу и высоте с прошлого визита (TodayPlan рисует пустые заготовки .boot-ghost)
    document.querySelectorAll('.boot-ghost').forEach((el, i) => draw('contract-' + i, el, 260 + i * 85));
    draw('rhythm', document.querySelector('.today-rhythm'), 240);
    draw('recent', document.querySelector('.recent-attempts-card'), 340);
  } else {
    // листы — сверху вниз, как в сценах: каждый следующий чуть позже. Раскладка прошлого визита точнее заглушек загрузки.
    const m = boxOf(main), base = mode === 'nav' ? 60 : 120;
    const boxes = rememberedBoxes(key, main) ?? framePapers(main).map(el => boxOf(el));
    boxes.forEach((b, i) => {
      const o = outlinePaths(rectPaths(b), base + Math.round(Math.max(0, b.y - m.y) * .25) + i * 40, svg, 0, 'dk-scorch-hold');
      drawn.set('paper-' + i, {box: b, outline: o});
      end = Math.max(end, o.end);
    });
  }
  if (!drawn.size) {
    html().classList.remove('boot-blueprint');
    wrap.remove();
    return false;
  }

  const timers: number[] = [];
  // чертёж готов, а экран ещё нет — контуры тлеют, медленно и тихо
  timers.push(window.setTimeout(() => {
    if (bp?.svg !== svg) return;
    bp.pulse = svg.animate([{opacity: 1}, {opacity: .5}, {opacity: 1}], {duration: 2400, iterations: Infinity, easing: 'ease-in-out'});
  }, end + 120));
  timers.push(window.setTimeout(() => abortBlueprint(), ABORT_MS));
  // ввод во время чертежа: экран нужен сейчас — показываем как есть
  const onInput = () => abortBlueprint();
  const INPUT = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
  INPUT.forEach(ev => document.addEventListener(ev, onInput, {capture: true, passive: true}));
  const stopInput = () => INPUT.forEach(ev => document.removeEventListener(ev, onInput, {capture: true}));
  bp = {owner, mode, wrap, svg, drawn, pulse: null, timers, stopInput};
  return true;
}

/** Идёт ли чертёж; с owner — именно этого экрана (его сцена должна сыграть полностью и подхватить чертёж). */
export const blueprintActive = (owner?: object) => !!bp && (owner === undefined || bp.owner === owner);
/** Режим идущего чертежа: при открытии сайта ('boot') проба «Каждая загрузка» играет полную сцену, при переходе ('nav') — уровень по правилу частоты. */
export const blueprintMode = () => bp?.mode ?? null;

function release(b: Blueprint) {
  b.timers.forEach(clearTimeout);
  b.stopInput();
  bp = null;
}

/** Чертёж не дождался сцены (ушли с экрана, ввод, долгие данные): содержимое — сразу, контуры гаснут. owner — снять только свой. */
export function abortBlueprint(owner?: object) {
  const b = bp;
  if (!b || (owner !== undefined && b.owner !== owner)) return;
  release(b);
  html().classList.remove('boot-blueprint');
  b.pulse?.cancel();
  b.svg.animate([{opacity: getComputedStyle(b.svg).opacity}, {opacity: 0}], {duration: 260, fill: 'forwards', easing: 'ease-in'})
    .addEventListener('finish', () => b.wrap.remove());
}

/**
 * Сцена экрана забирает чертёж: слой с контурами и их коробки на момент рисования.
 * Содержимое листа возвращается в этом же кадре — сцена сразу прячет его своими анимациями.
 */
function takeBlueprint(owner: object): Takeover | null {
  const b = bp;
  if (!b || b.owner !== owner) return null;
  release(b);
  html().classList.remove('boot-blueprint');
  if (b.pulse) {
    const from = getComputedStyle(b.svg).opacity;
    b.pulse.cancel();
    b.svg.animate([{opacity: from}, {opacity: 1}], {duration: 200, easing: 'ease-out'});
  }
  // дальше слоем владеет сцена; finishAll уберёт его вместе с остальными временными линиями
  b.wrap.classList.add('dk-svg-temp');
  b.wrap.style.zIndex = '50';
  b.wrap.style.height = html().scrollHeight + 'px';
  b.drawn.forEach(d => d.outline.lines.forEach(ln => ln.setAttribute('class', 'dk-scorch')));
  return {svg: b.svg, drawn: b.drawn};
}

/** Играет сцену поверх чертежа owner: совпавшие контуры берутся готовыми, лишние гаснут. */
export function playOverBlueprint(owner: object, run: () => void) {
  const t = takeBlueprint(owner);
  if (t) beginTakeover(t);
  try {run();} finally {endTakeover();}
}

/** Ждёт шрифты и картинки листа (не дольше ASSETS_MS): иначе текст перескочит под уже выжженными контурами. */
export function whenAssetsReady(fn: () => void): () => void {
  let live = true;
  const imgs = [...document.querySelectorAll<HTMLImageElement>('main.main img')].map(img => img.decode().catch(() => {}));
  const timer = window.setTimeout(go, ASSETS_MS);
  Promise.all([document.fonts?.ready, ...imgs]).then(go, go);
  function go() {if (!live) return; live = false; window.clearTimeout(timer); fn();}
  return () => {live = false; window.clearTimeout(timer);};
}
