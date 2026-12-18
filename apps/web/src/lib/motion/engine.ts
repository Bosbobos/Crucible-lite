// Примитивы системы движения «Тление» (docs/crucible/design/PRINCIPLES.md, «Движение»).
// Перенесены из макета docs/crucible/design/mockups/motion-engine.js: Тление, Надпись, искра, выжигание контура,
// проступание, уголки, набегание чисел, наведение и прожиг кнопок. Все анимации регистрируются,
// чтобы любое действие пользователя могло мгновенно их завершить (finishAll).
import './motion.css';

type Burnable = HTMLElement & {_mAnims?: Animation[]; _mLay?: HTMLElement | null; _mSavedColor?: string; _mSetPos?: boolean; _mSp?: number; _mRo?: ResizeObserver; _mHold?: Animation};

const NS = 'http://www.w3.org/2000/svg';
export const SMOOTH = 'cubic-bezier(.3,.4,.3,1)';
export const EASE = 'cubic-bezier(.22,1,.36,1)';
const SPARK_EASE = 'cubic-bezier(.45,.05,.55,1)';

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Учёт анимаций, таймеров и временных слоёв ---------- */
const running = new Set<Animation>();
const timers = new Set<number>();
const restorers = new Set<() => void>();

export function play(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions): Animation {
  const a = el.animate(frames, options);
  running.add(a);
  const done = () => running.delete(a);
  a.addEventListener('finish', done);
  a.addEventListener('cancel', done);
  return a;
}

export function later(ms: number, fn: () => void) {
  const id = window.setTimeout(() => {timers.delete(id); fn();}, ms);
  timers.add(id);
}

/** Мгновенно доводит все анимации «Тления» до финального состояния и убирает временные линии. */
export function finishAll() {
  timers.forEach(clearTimeout);
  timers.clear();
  [...running].forEach(a => {
    try {a.finish();} catch {a.cancel();}
  });
  restorers.forEach(fn => fn());
  restorers.clear();
  document.querySelectorAll('.dk-scorch,.dk-spark,.dk-trail,.dk-svg-temp').forEach(x => x.remove());
}

export const hasRunning = () => running.size > 0 || timers.size > 0;

/* ---------- Геометрия ---------- */
/** r — скругление углов (border-radius), чтобы контур совпадал с формой элемента. */
export type Box = {x: number; y: number; w: number; h: number; r?: number};

/** Радиус скругления элемента (верхний левый угол), ограниченный половиной меньшей стороны. */
export function radiusOf(el: Element, w = Infinity, h = Infinity): number {
  const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  return Math.max(0, Math.min(r, w / 2, h / 2));
}

/** Две половины контура из левого верхнего угла навстречу друг другу; со скруглением — по дугам углов. */
export function roundRectPaths(x: number, y: number, w: number, h: number, r = 0): string[] {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (r < .5) return [`M${x} ${y}H${x + w}V${y + h}`, `M${x} ${y}V${y + h}H${x + w}`];
  const a = (ex: number, ey: number, sweep: 0 | 1) => `A${r} ${r} 0 0 ${sweep} ${ex} ${ey}`;
  return [
    `M${x} ${y + r}${a(x + r, y, 1)}H${x + w - r}${a(x + w, y + r, 1)}V${y + h - r}`,
    `M${x} ${y + r}V${y + h - r}${a(x + r, y + h, 0)}H${x + w - r}${a(x + w, y + h - r, 0)}`,
  ];
}
function box(el: Element, ref: Element): Box {
  const a = el.getBoundingClientRect(), b = ref.getBoundingClientRect();
  return {x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height};
}

export function overlay(parent: Element, css = '', temp = true): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('class', 'dk-svg' + (temp ? ' dk-svg-temp' : ''));
  s.setAttribute('aria-hidden', 'true');
  if (css) s.style.cssText = css;
  parent.appendChild(s);
  return s;
}

/** Слой на весь документ: в нём выжигаются контуры элементов экрана. Обрезан по ширине окна, чтобы свечение у края не давало горизонтальный скролл. */
export function pageOverlay(): SVGSVGElement {
  if (takeover && !takeover.claimed) {takeover.claimed = true; return takeover.svg;}
  const d = document.documentElement, wrap = document.createElement('div');
  wrap.className = 'dk-page-wrap dk-svg-temp';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = `position:absolute;left:0;top:0;right:0;height:${d.scrollHeight}px;overflow:hidden;pointer-events:none;z-index:50`;
  document.body.appendChild(wrap);
  return overlay(wrap, 'position:absolute;left:0;top:0;width:100%;height:100%', false);
}

/* ---------- Подхват чертежа загрузки (boot.ts) ---------- */
// Пока идёт сцена экрана, на который уже выжжен чертёж: pageOverlay отдаёт слой чертежа, а outline с совпавшей
// коробкой возвращает готовые линии вместо новых. Остальные линии чертежа гаснут в endTakeover.
export type Drawn = {box: Box; outline: Outline};
export type Takeover = {svg: SVGSVGElement; drawn: Map<string, Drawn>};
let takeover: (Takeover & {claimed: boolean}) | null = null;
export function boxOf(el: Element): Box {
  const a = el.getBoundingClientRect(), b = document.documentElement.getBoundingClientRect();
  return {x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height};
}
export const sameBox = (a: Box, b: Box) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2 && Math.abs(a.w - b.w) < 2 && Math.abs(a.h - b.h) < 2;
export const currentTakeover = (): Takeover | null => takeover;
export function beginTakeover(t: Takeover) {takeover = {...t, claimed: false};}
/** Линии ключа key: готовые, если коробка совпала с el; иначе гаснут, и сцена рисует свои. */
export function takeDrawn(key: string, el: Element | null): Outline | null {
  const d = takeover?.drawn.get(key);
  if (!d) return null;
  takeover!.drawn.delete(key);
  if (el && sameBox(d.box, boxOf(el))) return {end: 0, lines: d.outline.lines};
  fadeLines(d.outline.lines);
  return null;
}
function fadeLines(lines: SVGPathElement[]) {
  lines.forEach(ln => play(ln, [{opacity: 1}, {opacity: 0}], {duration: 220, fill: 'forwards', easing: 'ease-in'}).addEventListener('finish', () => ln.remove()));
}
function takeByBox(el: Element): Outline | null {
  if (!takeover) return null;
  const b = boxOf(el);
  for (const [key, d] of takeover.drawn) if (sameBox(d.box, b)) {takeover.drawn.delete(key); return {end: 0, lines: d.outline.lines};}
  return null;
}
export function endTakeover() {
  const t = takeover;
  takeover = null;
  if (!t) return;
  t.drawn.forEach(d => fadeLines(d.outline.lines));
  t.drawn.clear();
  // сцена не взяла слой себе — уберём его, когда линии погаснут
  if (!t.claimed) later(400, () => removeOverlay(t.svg));
}

/** Убирает слой выжигания вместе с его обёрткой. */
export function removeOverlay(svg: SVGSVGElement) {
  const p = svg.parentElement;
  (p?.classList.contains('dk-page-wrap') ? p : svg).remove();
}

/* ---------- Тление и Надпись ---------- */
function unburn(el: Burnable | null | undefined) {
  if (!el) return;
  el._mAnims?.forEach(a => a.cancel());
  el._mAnims = [];
  if (!el._mLay) return;
  el._mLay.remove();
  el._mLay = null;
  el._mRo?.disconnect();
  el._mRo = undefined;
  el.style.color = el._mSavedColor || '';
  if (el._mSetPos) el.style.position = '';
  el._mSetPos = false;
}

function textRange(el: Element) {
  const r = document.createRange();
  const tns = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent?.trim());
  if (tns.length) {r.setStartBefore(tns[0]); r.setEndAfter(tns[tns.length - 1]);} else r.selectNodeContents(el);
  return r;
}

/** shown — текст уже на экране (наведение, нажатие): не гасить его прозрачностью, только тлеть цветом. */
type BurnOptions = {delay?: number; dur?: number; moon?: boolean; ember?: number; shown?: boolean};

/**
 * Тление: текст сразу на месте и тёмный, затем остывает до чернил.
 * Иерархия жара: тонкая тёмно-янтарная кромка — только у акцентов (ember > 1: заголовки, подпись нажатой кнопки);
 * основной текст, подписи и кнопки (ember ≤ 1) проступают из обугленного цвета в чернила без свечения.
 */
export function smolder(el: Element | null | undefined, {delay = 0, dur = 600, moon = false, ember = .7, shown = false}: BurnOptions = {}) {
  if (!el || reducedMotion()) return;
  const b = el as Burnable;
  unburn(b);
  const o0 = shown ? 1 : 0;
  const base = getComputedStyle(b).color;
  const lum = (base.match(/[\d.]+/g) || ['0', '0', '0']).slice(0, 3).reduce((acc, v, i) => acc + Number(v) * [.299, .587, .114][i], 0) / 255;
  const light = lum > .6, accent = ember > 1, k = Math.min(ember, 1.6);
  const ch = light ? base : moon ? '#2b3360' : '#3b2618';
  const off = '0 0 0 transparent';
  if (shown && !light) {
    // текст уже виден: обугленный цвет неотличим от чернил, поэтому тлеет тёмным янтарём с тонкой кромкой
    const hot = moon ? '#46559a' : '#8a4318';
    const rim = moon ? `0 0 ${.9 + .6 * k}px rgba(120,140,210,.5)` : `0 0 ${.9 + .6 * k}px rgba(196,110,40,.5)`;
    b._mAnims = [play(b, [
      {color: base, textShadow: off},
      {color: hot, textShadow: rim, offset: .2},
      {color: base, textShadow: off},
    ], {duration: dur, delay, easing: SMOOTH})];
    return;
  }
  if (!accent) {
    b._mAnims = [play(b, [
      {opacity: o0, color: ch},
      {opacity: 1, color: ch, offset: .15},
      {opacity: 1, color: base},
    ], {duration: Math.min(dur, 480), delay, easing: SMOOTH, fill: 'backwards'})];
    return;
  }
  const edge = moon ? `0 0 ${.7 * k}px rgba(120,140,210,.55)` : `0 0 ${.7 * k}px rgba(176,96,34,.55)`;
  b._mAnims = [play(b, [
    {opacity: o0, color: ch, textShadow: edge},
    {opacity: 1, color: ch, textShadow: edge, offset: .15},
    {opacity: 1, color: base, textShadow: off},
  ], {duration: dur, delay, easing: SMOOTH, fill: 'backwards'})];
}

/** Надпись: вся надпись проступает огнём изнутри, разгорается и гаснет до чернил; у неудачи — лунное серебро. */
export function inscribe(el: Element | null | undefined, {delay = 0, moon = false}: {delay?: number; moon?: boolean} = {}) {
  if (!el || reducedMotion()) return;
  const b = el as Burnable;
  unburn(b);
  const cs = getComputedStyle(b), base = cs.color;
  // светлый текст (тёмное стекло Жизни): надпись не проходит через тёмные тона — проступает полупрозрачным светом,
  // разгорается до белого и остывает в свой цвет, без провала в темноту и резкого побеления
  const lum = (base.match(/[\d.]+/g) || ['0', '0', '0']).slice(0, 3).reduce((acc, v, i) => acc + Number(v) * [.299, .587, .114][i], 0) / 255;
  const light = lum > .6;
  const H = moon
    ? {white: '#f1f4ff', mid: light ? '#c9d3fa' : '#8fa0e6', deep: light ? 'rgba(170,186,240,.35)' : '#2b3360', g1: 'rgba(200,214,255,.9)', g2: 'rgba(150,170,240,.55)'}
    : {white: '#fff2c8', mid: light ? '#ffd79a' : '#f0952f', deep: light ? 'rgba(255,200,130,.35)' : '#6e2408', g1: 'rgba(255,190,90,.95)', g2: 'rgba(255,120,30,.55)'};
  b._mSavedColor = b.style.color;
  if (cs.position === 'static') {b.style.position = 'relative'; b._mSetPos = true;}
  const lay = document.createElement('span');
  lay.className = 'burnlay burn-ring';
  lay.setAttribute('aria-hidden', 'true');
  b._mLay = lay;
  const tr = textRange(b).getBoundingClientRect(), fs = parseFloat(cs.fontSize), pv = fs * .35, ph = fs * .15;
  const lh = parseFloat(cs.lineHeight) || fs * 1.25, oneLine = tr.height < lh * 1.5;
  lay.textContent = b.textContent;
  const er = b.getBoundingClientRect(), inline = cs.display === 'inline';
  const cw = inline ? tr.width : b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const lx = oneLine || inline ? tr.left - er.left - b.clientLeft : parseFloat(cs.paddingLeft), ty = tr.top - er.top - b.clientTop;
  lay.style.cssText = `left:${lx - ph}px;top:${ty - pv}px;width:${(oneLine ? tr.width + 4 : cw + 1) + 2 * ph}px;padding:${pv}px ${ph}px;white-space:normal;max-width:calc(100% - ${lx}px + ${2 * ph}px);text-align:${oneLine ? 'left' : 'inherit'}`;
  b.appendChild(lay);
  // компенсация half-leading и метрик шрифта: слой ложится пиксель в пиксель поверх оригинала
  const lr = textRange(lay).getBoundingClientRect();
  lay.style.left = (lx - ph + (tr.left - lr.left)) + 'px';
  lay.style.top = (ty - pv + (tr.top - lr.top)) + 'px';
  b.style.color = 'transparent';
  const g = (a: number, c: string) => `drop-shadow(0 0 ${a}px ${c})`;
  const a = play(lay, [
    {'--c': 'transparent', '--h': 'transparent', '--p': '-40%', filter: g(0, 'transparent')},
    {'--c': H.deep, '--h': H.mid, offset: .2, filter: g(4, H.g2)},
    {'--c': H.mid, '--h': H.white, offset: .42, filter: g(5, H.g2)},
    {'--c': H.white, '--h': H.white, offset: .55, filter: g(7, H.g2)},
    {'--c': H.mid, '--h': H.white, offset: .72, filter: g(3, H.g2)},
    {'--c': base, '--h': base, '--p': '140%', filter: g(0, 'transparent')},
  ] as Keyframe[], {duration: 1800, delay, easing: 'ease-in-out', fill: 'backwards'});
  b._mAnims = [a];
  // при смене размеров заголовка (zoom, перенос строк) «Надпись» сразу завершается
  let first = true;
  b._mRo = new ResizeObserver(() => {if (first) {first = false; return;} if (b._mLay === lay) a.finish();});
  b._mRo.observe(b);
  a.addEventListener('finish', () => {if (b._mLay === lay) unburn(b);});
  a.addEventListener('cancel', () => {if (b._mLay === lay) unburn(b);});
}

/* ---------- Искра и выжигание ---------- */
/** Мягкий почерк искры: тоньше и с коротким свечением. */
function softSpark(trail: SVGElement | null, head: SVGElement | null) {
  if (trail) {trail.style.strokeWidth = '1.2'; trail.style.strokeOpacity = '.7'; trail.style.filter = 'drop-shadow(0 0 1px rgba(232,134,46,.45))';}
  if (head) {head.style.strokeWidth = '1.6'; head.style.filter = 'drop-shadow(0 0 2px rgba(255,190,110,.75))';}
}

/** Искра бежит по линии, за ней короткий тлеющий хвост; постоянной линии не остаётся. */
export function spark(svg: SVGSVGElement, d: string, delay = 0, durFix = 0): number {
  const tr = document.createElementNS(NS, 'path'), hd = document.createElementNS(NS, 'path');
  tr.setAttribute('d', d); hd.setAttribute('d', d);
  tr.setAttribute('class', 'dk-trail'); hd.setAttribute('class', 'dk-spark');
  softSpark(tr, hd);
  svg.append(tr, hd);
  const L = tr.getTotalLength(), dur = durFix || Math.min(340, 90 + L * .2), hl = Math.min(26, L * .25), tl = Math.min(90, L * .6);
  tr.style.strokeDasharray = `${tl} ${L + tl}`;
  hd.style.strokeDasharray = `${hl} ${L + hl}`;
  play(tr, [{strokeDashoffset: tl * .2, opacity: 0}, {opacity: 1, offset: .04}, {strokeDashoffset: -L + tl * .5, opacity: 1, offset: .85}, {strokeDashoffset: -L - tl * .2, opacity: 0}], {duration: dur + 90, delay, fill: 'both', easing: SPARK_EASE})
    .addEventListener('finish', () => tr.remove());
  play(hd, [{strokeDashoffset: hl, opacity: 0}, {opacity: 1, offset: .04}, {strokeDashoffset: -L + hl * .4, opacity: 1, offset: .92}, {strokeDashoffset: -L, opacity: 0}], {duration: dur, delay, fill: 'both', easing: SPARK_EASE})
    .addEventListener('finish', () => hd.remove());
  return dur;
}

export type Edge = 'rect' | 't' | 'b' | 'l' | 'r' | 'dia';

/** Линии элемента: rect — две искры из левого верхнего угла навстречу друг другу; t/b/l/r — кромки; dia — ромб. */
export function edgePaths(el: Element, root: Element, e: Edge): string[] {
  const b = box(el, root), x = b.x + .75, y = b.y + .75, w = b.w - 1.5, h = b.h - 1.5;
  if (w <= 0 || h <= 0) return [];
  if (e === 'rect') return roundRectPaths(x, y, w, h, radiusOf(el, w, h));
  if (e === 't') return [`M${x} ${y}H${x + w}`];
  if (e === 'b') return [`M${x} ${y + h}H${x + w}`];
  if (e === 'l') return [`M${x} ${y}V${y + h}`];
  if (e === 'r') return [`M${x + w} ${y}V${y + h}`];
  const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
  return [`M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}`, `M${cx} ${cy - r}L${cx - r} ${cy}L${cx} ${cy + r}`];
}

export type Outline = {end: number; lines: SVGPathElement[]};

/** Выжигание: искра оставляет на бумаге обугленный контур будущего элемента. */
export function outlinePaths(paths: string[], delay: number, svg: SVGSVGElement, durFix = 0, cls = 'dk-scorch'): Outline {
  const lines: SVGPathElement[] = [];
  let end = delay;
  paths.forEach(d => {
    const ln = document.createElementNS(NS, 'path');
    ln.setAttribute('d', d);
    ln.setAttribute('class', cls);
    ln.style.filter = 'none';
    ln.style.strokeWidth = '1.1';
    svg.insertBefore(ln, svg.firstChild);
    const L = ln.getTotalLength(), dur = durFix || Math.min(560, 160 + L * .3);
    ln.style.strokeDasharray = `${L} ${L}`;
    play(ln, [{strokeDashoffset: L}, {strokeDashoffset: 0}], {duration: dur * .92, delay, fill: 'both', easing: SPARK_EASE});
    spark(svg, d, delay, dur);
    lines.push(ln);
    end = Math.max(end, delay + dur);
  });
  return {end, lines};
}

export function outline(el: Element | null | undefined, e: Edge, delay: number, root: Element, svg: SVGSVGElement): Outline {
  if (!el) return {end: delay, lines: []};
  if (e === 'rect') {const got = takeByBox(el); if (got) return got;}
  return outlinePaths(edgePaths(el, root, e), delay, svg);
}

/** Проступание: элемент появляется на месте контура — сперва подпалиной, затем чистым; угольная линия гаснет. */
export function materialize(el: Element | null | undefined, at: number, o?: Outline | null) {
  if (!el) return;
  play(el, [
    {opacity: 0, filter: 'sepia(.35)'},
    {opacity: .8, filter: 'sepia(.12)', offset: .35},
    {opacity: 1, filter: 'sepia(0)'},
  ], {duration: 480, delay: at, fill: 'backwards', easing: SMOOTH});
  o?.lines.forEach(ln => play(ln, [{opacity: 1}, {opacity: 0}], {duration: 420, delay: at + 60, fill: 'forwards', easing: 'ease-in'})
    .addEventListener('finish', () => ln.remove()));
}

/** Контур выжигается, затем элемент проступает; возвращает момент появления элемента. */
export function edgeIn(el: Element | null | undefined, e: Edge, delay: number, root: Element, svg: SVGSVGElement, at?: number): number {
  if (!el) return delay;
  const o = outline(el, e, delay, root, svg);
  const t = at ?? (o.lines.length ? o.end + 80 : delay);
  materialize(el, t, o.lines.length ? o : null);
  return t;
}

/** Линия гравюры прочерчивается, по ней бежит искра. */
export function drawLine(p: SVGGeometryElement | null | undefined, d: number, dur: number, withSpark = true) {
  if (!p) return;
  p.setAttribute('pathLength', '1');
  play(p, [{strokeDasharray: '1 1', strokeDashoffset: 1}, {strokeDasharray: '1 1', strokeDashoffset: 0}], {duration: dur, delay: d, fill: 'backwards', easing: SPARK_EASE});
  if (!withSpark) return;
  const sp = p.cloneNode(false) as SVGGeometryElement;
  sp.removeAttribute('style');
  sp.setAttribute('class', 'dk-spark');
  sp.setAttribute('pathLength', '1');
  softSpark(null, sp);
  p.after(sp);
  play(sp, [{strokeDasharray: '.025 1.2', strokeDashoffset: .025, opacity: 0}, {opacity: 1, offset: .05}, {strokeDashoffset: -.975, opacity: 1, offset: .94}, {strokeDasharray: '.025 1.2', strokeDashoffset: -1, opacity: 0}], {duration: dur, delay: d, fill: 'both', easing: SPARK_EASE})
    .addEventListener('finish', () => sp.remove());
}

export function fadeIn(el: Element | null | undefined, delay: number, ms = 160) {
  if (el) play(el, [{opacity: 0}, {opacity: 1}], {duration: ms, delay, fill: 'backwards', easing: 'ease-out'});
}

/** Уголок: искра пробегает по двум его сторонам, сам уголок коротко тлеет. */
export function cornerSpark(gc: HTMLElement, delay = 0) {
  const parent = gc.offsetParent;
  if (!parent) return;
  const r = gc.getBoundingClientRect(), p = parent.getBoundingClientRect(), w = r.width, h = r.height, o = .75, c = gc.classList;
  const svg = overlay(parent, `inset:auto;left:${r.left - p.left - (parent as HTMLElement).clientLeft}px;top:${r.top - p.top - (parent as HTMLElement).clientTop}px;width:${w}px;height:${h}px`);
  const right = c.contains('tr') || c.contains('br') || /right/.test(c.value), bottom = c.contains('bl') || c.contains('br') || /bottom/.test(c.value);
  const d = right && !bottom ? `M0 ${o}H${w - o}V${h}` : !right && bottom ? `M${o} 0V${h - o}H${w}` : right && bottom ? `M0 ${h - o}H${w - o}V0` : `M${o} ${h}V${o}H${w}`;
  spark(svg, d, delay, 240);
  play(gc, [{filter: 'drop-shadow(0 0 0 transparent)'}, {filter: 'drop-shadow(0 0 1.5px rgba(220,140,60,.55))', offset: .35}, {filter: 'drop-shadow(0 0 0 transparent)'}], {duration: 560, delay});
  later(delay + 500, () => svg.remove());
}

/** Шкала из сегментов плавно заполняется слева направо. */
export function segsIn(el: Element | null | undefined, d: number, ms = 520) {
  if (el) play(el, [{clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0 0 0)'}], {duration: ms, delay: d, fill: 'backwards', easing: EASE});
}

/** Герой выходит из силуэта на рассветный свет. */
export function heroDawn(img: Element | null | undefined, d: number, ms = 1500) {
  if (!img) return;
  play(img, [
    {opacity: 0, filter: 'brightness(0) sepia(0)'},
    {opacity: .9, filter: 'brightness(.08) sepia(1)', offset: .22},
    {opacity: 1, filter: 'brightness(1.06) sepia(.15) drop-shadow(0 0 8px rgba(255,190,110,.3))', offset: .7},
    {opacity: 1, filter: 'brightness(1) sepia(0) drop-shadow(0 0 0 transparent)'},
  ], {duration: ms, delay: d, fill: 'backwards', easing: SMOOTH});
}

/** Число набегает от нуля и фиксируется тёплой кромкой. Текст возвращается в исходный узел по завершении или прерыванию. */
export function countUp(el: Element | null | undefined, d: number, ms = 640) {
  if (!el) return;
  const tn = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.textContent || '')) as Text | undefined;
  if (!tn) return;
  const txt = tn.textContent || '', m = txt.match(/\d+(?:[.,]\d+)?/);
  if (!m) return;
  const sep = m[0].includes(',') ? ',' : '.', dec = (m[0].split(/[.,]/)[1] || '').length, target = parseFloat(m[0].replace(',', '.'));
  const show = (v: number) => {tn.textContent = txt.replace(m[0], v.toFixed(dec).replace('.', sep));};
  let live = true, frame = 0;
  const restore = () => {live = false; cancelAnimationFrame(frame); tn.textContent = txt; restorers.delete(restore);};
  restorers.add(restore);
  show(0);
  later(d, () => {
    const t0 = performance.now();
    const step = (t: number) => {
      if (!live) return;
      const k = Math.min(1, (t - t0) / ms);
      show(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) frame = requestAnimationFrame(step);
      else {
        restore();
        play(el, [{textShadow: '0 0 0 transparent, 0 0 0 transparent'}, {textShadow: '0 0 .7px rgba(176,96,34,.55), 0 0 0 transparent', offset: .22}, {textShadow: '0 0 0 transparent, 0 0 0 transparent'}], {duration: 420, easing: SMOOTH});
      }
    };
    frame = requestAnimationFrame(step);
  });
}

/** Текстовые листья: элементы без дочерних элементов с видимым текстом. Формулы, редактор и диалоги не тлеют. */
export function leaves(root: Element | null | undefined, skip: (Element | null)[] = []): HTMLElement[] {
  if (!root) return [];
  return [...root.querySelectorAll<HTMLElement>('*')].filter(el => !el.children.length && el.textContent?.trim() && el.offsetParent !== null
    && !el.closest('svg,dialog,.sr-only,.katex,.cm-editor,textarea,input,.character-dock,.hero-dock-host') && !skip.includes(el));
}

/* ---------- Интерактив: кнопки и карточки ---------- */
function ensurePositioned(el: HTMLElement) {
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
}

/** Наведение на кнопку — искра по нижней кромке. */
export function buttonHover(b: HTMLElement) {
  const t = b as Burnable;
  if (reducedMotion() || (b as HTMLButtonElement).disabled || (t._mSp && performance.now() - t._mSp < 600)) return;
  t._mSp = performance.now();
  ensurePositioned(b);
  const svg = overlay(b);
  spark(svg, `M0 ${b.offsetHeight - 1}H${b.offsetWidth}`, 0, 300);
  later(500, () => svg.remove());
}

/** Нажатие кнопки — прожиг от точки нажатия и две искры по контуру. */
export function buttonPress(b: HTMLElement, e: PointerEvent) {
  if (reducedMotion() || (b as HTMLButtonElement).disabled) return;
  ensurePositioned(b);
  const r = b.getBoundingClientRect(), em = document.createElement('span');
  em.className = 'btn-ember';
  em.style.setProperty('--x', (e.clientX - r.left) + 'px');
  em.style.setProperty('--y', (e.clientY - r.top) + 'px');
  b.appendChild(em);
  play(em, [{'--r': '0px', opacity: .55}, {'--r': r.width + 'px', opacity: 0}] as Keyframe[], {duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)'})
    .addEventListener('finish', () => em.remove());
  const w = b.offsetWidth, h = b.offsetHeight, svg = overlay(b);
  svg.style.zIndex = '2';
  spark(svg, `M.75 .75H${w - .75}V${h - .75}`, 0, 360);
  spark(svg, `M.75 .75V${h - .75}H${w - .75}`, 0, 360);
  later(560, () => {svg.remove(); em.remove();});
}

/** После нажатия подпись кнопки коротко тлеет. */
export function buttonClick(b: HTMLElement) {
  if (reducedMotion()) return;
  const label = b.querySelector<HTMLElement>(':scope>span:not(.btn-ember):not(.burnlay):not([aria-hidden])');
  smolder(label || (b.querySelector('svg') ? null : b), {ember: 1.1, dur: 520, shown: true});
}

/** Жар названия на всё время наведения: разгорается тёмным янтарём с тонкой кромкой, после ухода курсора остывает до чернил. */
function emberHold(el: Element | null | undefined, on: boolean) {
  if (!el) return;
  const b = el as Burnable;
  if (on) {
    if (b._mHold) return;
    unburn(b);
    const base = getComputedStyle(b).color;
    const lum = (base.match(/[\d.]+/g) || ['0', '0', '0']).slice(0, 3).reduce((acc, v, i) => acc + Number(v) * [.299, .587, .114][i], 0) / 255;
    if (lum > .6) return;
    b._mHold = play(b, [
      {color: base, textShadow: '0 0 0 transparent'},
      {color: '#8a4318', textShadow: '0 0 1.2px rgba(196,110,40,.5)'},
    ], {duration: 240, easing: SMOOTH, fill: 'forwards'});
    return;
  }
  const hold = b._mHold;
  if (!hold) return;
  const cs = getComputedStyle(b), color = cs.color, textShadow = cs.textShadow === 'none' ? '0 0 0 transparent' : cs.textShadow;
  hold.cancel();
  b._mHold = undefined;
  b._mAnims = [play(b, [{color, textShadow}, {color: getComputedStyle(b).color, textShadow: '0 0 0 transparent'}], {duration: 520, easing: SMOOTH})];
}

/** Курсор ушёл с карточки — название остывает. */
export function cardLeave(card: HTMLElement, {title}: {title?: string} = {}) {
  emberHold(title ? card.querySelector(title) : null, false);
}

/** Наведение на карточку — искра по верхней кромке, накал цветной полосы, название горит, пока курсор на карточке. */
export function cardHover(card: HTMLElement, {band, title}: {band?: string; title?: string} = {}) {
  const t = card as Burnable;
  if (reducedMotion()) return;
  emberHold(title ? card.querySelector(title) : null, true);
  if (t._mSp && performance.now() - t._mSp < 700) return;
  t._mSp = performance.now();
  ensurePositioned(card);
  const svg = overlay(card, 'inset:0');
  svg.style.zIndex = '8';
  spark(svg, `M0 0.75H${card.offsetWidth}`, 0, 320);
  later(520, () => svg.remove());
  const bd = band ? card.querySelector(band) : null;
  if (bd) play(bd, [{filter: 'none'}, {filter: 'brightness(1.15)', offset: .3}, {filter: 'none'}], {duration: 620});
}
