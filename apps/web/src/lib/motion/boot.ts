// Проба: загрузка под чертежом. Пока идут данные первого входа, на пустом листе «Сегодня» выжигаются
// контуры каркаса (баннер, правая колонка). Когда данные, шрифты и картинки на месте, сцена «Сегодня»
// подхватывает уже нарисованные контуры, дорисовывает то, что зависит от данных, и экран проступает.
// До JS ту же роль играет заставка с выжиганием сигила в index.html (#boot-splash).
import {outlinePaths, edgePaths, reducedMotion, type Outline} from './engine';
import {fullWouldPlay} from './levels';

/* ---------- Настройка пробы ---------- */
export type BootProbe = 'every' | 'rule' | 'off';
const PROBE_KEY = 'crucible-boot-probe';
export const BOOT_PROBES: {value: BootProbe; label: string; note: string}[] = [
  {value: 'every', label: 'Каждая загрузка', note: 'Проба: чертёж «Сегодня» рисуется при каждом открытии сайта, пока идут данные.'},
  {value: 'rule', label: 'Первый вход за день', note: 'Как полная сцена «Сегодня»: чертёж только при первом за день входе, дальше — обычная загрузка.'},
  {value: 'off', label: 'Без чертежа', note: 'Прежняя загрузка: экран с сигилом, затем «Сегодня» с заглушками.'},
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
type Box = {x: number; y: number; w: number; h: number};
export type Drawn = {box: Box; outline: Outline};
type Blueprint = {key: string; wrap: HTMLElement; svg: SVGSVGElement; drawn: Map<string, Drawn>; pulse: Animation | null; timers: number[]; stopInput: () => void};

const TODAY_POLICY = {kind: 'daily', storageKey: 'crucible-motion-today'} as const;
/** Дольше чертёж не держит экран: показываем обычные заглушки. */
const ABORT_MS = 5000;
/** Сколько сцена ждёт шрифты и картинки после данных. */
const ASSETS_MS = 1200;

let tried = false;
let bp: Blueprint | null = null;
const html = () => document.documentElement;

export function boxOf(el: Element): Box {
  const a = el.getBoundingClientRect(), b = html().getBoundingClientRect();
  return {x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height};
}
export const sameBox = (a: Box, b: Box) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2 && Math.abs(a.w - b.w) < 2 && Math.abs(a.h - b.h) < 2;

/** Косой разделитель баннера «Сегодня» — та же линия, что в сцене. */
export function bannerCut(banner: Element): string {
  const b = boxOf(banner);
  return `M${b.x + b.w * .6} ${b.y + .75}L${b.x + b.w * .54} ${b.y + b.h - .75}`;
}
const visible = (el: Element | null): el is HTMLElement => !!el && (el as HTMLElement).offsetParent !== null;

/**
 * Первый вход в приложение на «Сегодня», данные ещё в пути: прячет содержимое листа и выжигает каркас.
 * Срабатывает один раз за загрузку страницы.
 */
export function startTodayBlueprint(): boolean {
  if (tried) return false;
  tried = true;
  const probe = bootProbe();
  if (probe === 'off' || reducedMotion()) return false;
  if (probe === 'rule' && !fullWouldPlay(TODAY_POLICY)) return false;
  const banner = document.querySelector('.today-banner');
  if (!banner) return false;

  html().classList.add('boot-blueprint');
  const wrap = document.createElement('div');
  wrap.className = 'dk-page-wrap';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = `position:absolute;left:0;top:0;right:0;height:${html().scrollHeight}px;overflow:hidden;pointer-events:none;z-index:50`;
  document.body.appendChild(wrap);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'dk-svg');
  svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
  wrap.appendChild(svg);

  const drawn = new Map<string, Drawn>();
  const root = html();
  let end = 0;
  const draw = (key: string, el: Element | null, paths: (el: Element) => string[], delay: number, durFix = 0) => {
    if (!visible(el)) return;
    const o = outlinePaths(paths(el), delay, svg, durFix, 'dk-scorch-hold');
    drawn.set(key, {box: boxOf(el), outline: o});
    end = Math.max(end, o.end);
  };
  draw('banner', banner, el => edgePaths(el, root, 'rect'), 120);
  const cut = document.querySelector('.today-banner-cut');
  if (visible(cut)) {
    const o = outlinePaths([bannerCut(banner)], 340, svg, 280, 'dk-scorch-hold');
    drawn.get('banner')?.outline.lines.push(...o.lines);
    end = Math.max(end, o.end);
  }
  // рамки контрактов — по числу и высоте с прошлого визита (TodayPlan рисует пустые заготовки .boot-ghost)
  document.querySelectorAll('.boot-ghost').forEach((el, i) => draw('contract-' + i, el, e => edgePaths(e, root, 'rect'), 260 + i * 85));
  draw('rhythm', document.querySelector('.today-rhythm'), el => edgePaths(el, root, 'rect'), 240);
  draw('recent', document.querySelector('.recent-attempts-card'), el => edgePaths(el, root, 'rect'), 340);

  const timers: number[] = [];
  // чертёж готов, данных нет — контуры тлеют, медленно и тихо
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
  bp = {key: 'today', wrap, svg, drawn, pulse: null, timers, stopInput};
  return true;
}

/** Идёт ли чертёж экрана key: сцена этого экрана должна сыграть полностью и подхватить его. */
export const blueprintActive = (key: string | null) => !!bp && bp.key === key;

function release(b: Blueprint) {
  b.timers.forEach(clearTimeout);
  b.stopInput();
  bp = null;
}

/** Чертёж не дождался сцены (ушли с экрана, ввод, долгие данные): содержимое — сразу, контуры гаснут. */
export function abortBlueprint() {
  const b = bp;
  if (!b) return;
  release(b);
  html().classList.remove('boot-blueprint');
  b.pulse?.cancel();
  b.svg.animate([{opacity: getComputedStyle(b.svg).opacity}, {opacity: 0}], {duration: 260, fill: 'forwards', easing: 'ease-in'})
    .addEventListener('finish', () => b.wrap.remove());
}

/**
 * Сцена «Сегодня» забирает чертёж: слой с контурами и их коробки на момент рисования.
 * Содержимое листа возвращается в этом же кадре — сцена уже спрятала его своими анимациями.
 */
export function takeBlueprint(key: string): {svg: SVGSVGElement; drawn: Map<string, Drawn>} | null {
  const b = bp;
  if (!b || b.key !== key) return null;
  release(b);
  html().classList.remove('boot-blueprint');
  if (b.pulse) {
    const from = getComputedStyle(b.svg).opacity;
    b.pulse.cancel();
    b.svg.animate([{opacity: from}, {opacity: 1}], {duration: 200, easing: 'ease-out'});
  }
  // дальше слоем владеет сцена; finishAll уберёт его вместе с остальными временными линиями
  b.wrap.classList.add('dk-svg-temp');
  b.wrap.style.height = html().scrollHeight + 'px';
  b.drawn.forEach(d => d.outline.lines.forEach(ln => ln.setAttribute('class', 'dk-scorch')));
  return {svg: b.svg, drawn: b.drawn};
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
