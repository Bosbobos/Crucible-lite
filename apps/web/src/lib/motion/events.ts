// События «Тления»: проверка и награда, подсказка, ожидание вердикта, контракты дня, экипировка
// (PRINCIPLES.md, «Движение» → «Интерактив, проверка и планируемые микро-анимации»).
// Играют только в момент события, а не при каждой перерисовке: повторный заход на тот же экран их не повторяет.
import {useEffect, useRef, type RefObject} from 'react';
import {EASE, SMOOTH, cornerSpark, edgePaths, hasRunning, inscribe, later, leaves, outlinePaths, overlay, play, reducedMotion, smolder} from './engine';

const OUT = 'cubic-bezier(.2,.8,.2,1)';
const MOON = 'rgba(176,188,232,.5)';
const GOLD = 'rgba(255,214,140,.6)';

/** Луч дня в награде — по времени суток, как в макете. */
function beam() {
  const h = new Date().getHours();
  return h >= 5 && h < 11 ? 'rgba(255,206,182,.6)' : h < 17 ? 'rgba(255,246,222,.62)' : h < 22 ? 'rgba(255,196,120,.58)' : 'rgba(196,210,248,.58)';
}

function positioned(el: HTMLElement) {
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
}

/** Проход света: косой луч по панели; rise — восход снизу вверх. */
export function sweep(el: HTMLElement | null | undefined, color: string, {rise = false, dur = 950, delay = 0} = {}) {
  if (!el || reducedMotion()) return;
  positioned(el);
  const s = document.createElement('span');
  s.className = 'm-sweep' + (rise ? ' rise' : '');
  s.setAttribute('aria-hidden', 'true');
  s.style.setProperty('--sw', color);
  el.appendChild(s);
  const a = play(s, [{'--p': '-25%'}, {'--p': '130%'}] as Keyframe[], {duration: dur, delay, easing: OUT, fill: 'backwards'});
  a.addEventListener('finish', () => s.remove());
  a.addEventListener('cancel', () => s.remove());
}

/** Две искры по контуру элемента навстречу друг другу; линии за ними не остаётся. */
function contourSpark(el: HTMLElement, delay = 0, dur = 420) {
  positioned(el);
  const svg = overlay(el, 'inset:0');
  svg.style.zIndex = '3';
  outlinePaths(edgePaths(el, el, 'rect'), delay, svg, dur, 'dk-trail');
  later(delay + dur + 200, () => svg.remove());
}

/* ---------- Проверка и награда ---------- */

let verdictExpected = 0;
/** Нажата проверка: следующий вердикт пришёл в ответ на неё и должен проступить «Надписью». */
export function expectVerdict() {verdictExpected = performance.now();}
function takeVerdict() {
  const fresh = verdictExpected > 0 && performance.now() - verdictExpected < 60_000;
  verdictExpected = 0;
  return fresh;
}

/**
 * Вердикт автопроверки. Засчитано: «Надпись», тёплый луч, искры по контуру и уголкам.
 * Не засчитано: холодный лунный свет и серебряная «Надпись», без красного и без золота.
 */
export function verdictReveal(panel: HTMLElement | null | undefined, title: HTMLElement | null | undefined, pass: boolean) {
  if (!panel || reducedMotion()) return;
  play(panel, [{opacity: 0}, {opacity: 1}], {duration: 260, easing: 'ease-out'});
  inscribe(title, {delay: 120, moon: !pass});
  sweep(panel, pass ? beam() : MOON, {delay: 80});
  if (!pass) return;
  contourSpark(panel, 160, 520);
  panel.querySelectorAll<HTMLElement>('.corner,.gc,[class*="corner-pair"]').forEach((c, i) => cornerSpark(c, 300 + i * 60));
}

/** Баннер автопроверки: проступает, только если вердикт пришёл после нажатия «Проверить». */
export function useVerdictMotion(ref: RefObject<HTMLElement | null>, titleSel: string, pass: boolean | null) {
  const played = useRef(false);
  useEffect(() => {
    if (pass === null || played.current) return;
    played.current = true;
    if (takeVerdict()) verdictReveal(ref.current, ref.current?.querySelector<HTMLElement>(titleSel), pass);
  }, [pass, ref, titleSel]);
}

/** Итоги проверки: заголовок-событие — «Надписью» (лунной, если попытка не засчитана), по карточке проходит луч. */
export function summaryReveal(card: HTMLElement | null | undefined, pass: boolean) {
  if (!card || reducedMotion()) return;
  inscribe(card.querySelector<HTMLElement>('.reward-breakdown-head h2'), {delay: 100, moon: !pass});
  sweep(card, pass ? beam() : MOON, {delay: 60, dur: 1100});
}

/** Новый уровень: восход снизу вверх по панели опыта, «Новый уровень» — «Надписью», золотая искра по контуру панели. */
export function levelUpReveal(panel: HTMLElement | null | undefined) {
  if (!panel || reducedMotion()) return;
  sweep(panel, GOLD, {rise: true, dur: 1100});
  inscribe(panel.querySelector<HTMLElement>('.atlas-levelup-banner strong'), {delay: 260});
  contourSpark(panel, 420, 560);
}

/* ---------- Подсказка ---------- */

/** Раскрытие подсказки: контур блока выжигается (~350 мс), текст проступает «Тлением». */
export function hintReveal(block: HTMLElement | null | undefined) {
  if (!block || reducedMotion()) return;
  positioned(block);
  const svg = overlay(block, 'inset:0');
  const o = outlinePaths(edgePaths(block, block, 'rect'), 0, svg, 350);
  o.lines.forEach(ln => play(ln, [{opacity: 1}, {opacity: 0}], {duration: 380, delay: 380, fill: 'forwards', easing: 'ease-in'}).addEventListener('finish', () => ln.remove()));
  later(900, () => svg.remove());
  const text = leaves(block);
  text.forEach((el, i) => smolder(el, {delay: 120 + Math.min(i, 8) * 30, dur: 520, ember: el.matches('h1,h2,h3,h4') ? 1.2 : .7}));
  block.querySelectorAll<HTMLElement>('.katex').forEach(el => play(el, [{opacity: 0}, {opacity: 1}], {duration: 320, delay: 160, fill: 'backwards', easing: SMOOTH}));
}

/* ---------- Ожидание проверки ---------- */

const NS = 'http://www.w3.org/2000/svg';

/** Спокойная тлеющая искра бежит по контуру кнопки, пока не пришёл вердикт; возвращает остановку. */
export function awaitSpark(button: HTMLElement): () => void {
  if (reducedMotion()) return () => {};
  positioned(button);
  const w = button.offsetWidth, h = button.offsetHeight;
  if (w < 4 || h < 4) return () => {};
  const svg = overlay(button, 'inset:0', false);
  svg.classList.add('m-await');
  const d = `M.75 .75H${w - .75}V${h - .75}H.75Z`;
  const trail = document.createElementNS(NS, 'path'), head = document.createElementNS(NS, 'path');
  trail.setAttribute('d', d); head.setAttribute('d', d);
  trail.setAttribute('class', 'm-await-trail'); head.setAttribute('class', 'm-await-head');
  svg.append(trail, head);
  const L = trail.getTotalLength(), tl = Math.min(110, L * .25), hl = 18;
  trail.style.strokeDasharray = `${tl} ${L}`;
  head.style.strokeDasharray = `${hl} ${L}`;
  // бесконечные анимации не регистрируются в движке: ввод пользователя не должен гасить ожидание
  const dur = Math.max(1400, L * 4.2);
  const anims = [
    trail.animate([{strokeDashoffset: tl}, {strokeDashoffset: tl - L}], {duration: dur, iterations: Infinity, easing: 'linear'}),
    head.animate([{strokeDashoffset: hl}, {strokeDashoffset: hl - L}], {duration: dur, iterations: Infinity, easing: 'linear'}),
    svg.animate([{opacity: 0}, {opacity: 1}], {duration: 360, easing: 'ease-out'}),
  ];
  return () => {
    const fade = svg.animate([{opacity: getComputedStyle(svg).opacity}, {opacity: 0}], {duration: 220, easing: 'ease-in', fill: 'forwards'});
    fade.addEventListener('finish', () => {anims.forEach(a => a.cancel()); svg.remove();});
  };
}

/**
 * Искра ожидания на кнопке проверки. arm() — в обработчике нажатия; искра появляется, только если ответ
 * задержался дольше 250 мс, и гаснет, как только busy снова false.
 */
export function useAwaitSpark(busy: boolean) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const armed = useRef(false), stop = useRef<(() => void) | null>(null), timer = useRef(0);
  useEffect(() => {
    if (busy && armed.current && !stop.current && !timer.current) {
      timer.current = window.setTimeout(() => {timer.current = 0; if (ref.current && armed.current) stop.current = awaitSpark(ref.current);}, 250);
    }
    if (!busy && (armed.current || stop.current)) {
      armed.current = false;
      window.clearTimeout(timer.current); timer.current = 0;
      stop.current?.(); stop.current = null;
    }
  }, [busy]);
  useEffect(() => () => {window.clearTimeout(timer.current); stop.current?.();}, []);
  return {ref, arm: () => {armed.current = true;}};
}

/* ---------- Контракты дня и колода ---------- */

function readMarks(key: string): string[] | null {
  try {const raw = localStorage.getItem(key); return raw === null ? null : JSON.parse(raw);} catch {return null;}
}
function writeMarks(key: string, ids: string[]) {
  try {localStorage.setItem(key, JSON.stringify(ids.slice(-300)));} catch { /* только удобство */ }
}

/** Когда сцена экрана доиграла: отблеск не должен спорить с выжиганием. Не дольше 4 с. */
function afterScene(fn: () => void) {
  const t0 = performance.now();
  const tick = () => {if (!hasRunning() || performance.now() - t0 > 4000) fn(); else requestAnimationFrame(tick);};
  window.setTimeout(() => requestAnimationFrame(tick), 120);
}

/** Выполненный контракт — золотой отблеск по карточке, накал полосы и тление отметки «Выполнено». */
export function contractGleam(card: HTMLElement) {
  if (reducedMotion()) return;
  sweep(card, GOLD, {dur: 1000});
  contourSpark(card, 120, 520);
  const band = card.querySelector('.v8-band');
  if (band) play(band, [{filter: 'none'}, {filter: 'brightness(1.25) saturate(1.2)', offset: .35}, {filter: 'none'}], {duration: 900, delay: 80});
  smolder(card.querySelector('.v8-done'), {delay: 260, dur: 700, ember: 1.2, shown: true});
}

/** Новая карта из колоды «Сверх плана»: контур выжигается, название проступает «Тлением». */
export function deckCardBurn(card: HTMLElement) {
  if (reducedMotion()) return;
  positioned(card);
  const svg = overlay(card, 'inset:0');
  const o = outlinePaths(edgePaths(card, card, 'rect'), 0, svg, 520);
  o.lines.forEach(ln => play(ln, [{opacity: 1}, {opacity: 0}], {duration: 420, delay: 600, fill: 'forwards', easing: 'ease-in'}).addEventListener('finish', () => ln.remove()));
  later(1200, () => svg.remove());
  smolder(card.querySelector('.v8-deck-text strong'), {delay: 260, dur: 700, ember: 1.2, shown: true});
}

const DONE_KEY = 'crucible-motion-done-contracts';
const DECK_KEY = 'crucible-motion-deck-card';

/**
 * Отблеск выполненных контрактов и выжигание новой карты колоды — один раз на событие.
 * Первый запуск только запоминает текущее состояние, чтобы не вспыхнуло всё разом.
 */
export function useTodayMarks(root: RefObject<HTMLElement | null>, doneIds: string[], deckId: string | null) {
  const doneSig = doneIds.slice().sort().join('|');
  useEffect(() => {
    const seen = readMarks(DONE_KEY);
    const fresh = seen ? doneIds.filter(id => !seen.includes(id)) : [];
    writeMarks(DONE_KEY, [...(seen || []).filter(id => !doneIds.includes(id)), ...doneIds]);
    if (!fresh.length) return;
    afterScene(() => fresh.forEach((id, i) => {
      const card = root.current?.querySelector<HTMLElement>(`.v8-contract[data-id="${CSS.escape(id)}"]`);
      if (card) later(i * 160, () => contractGleam(card));
    }));
  }, [doneSig]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!deckId) return;
    const prev = readMarks(DECK_KEY);
    writeMarks(DECK_KEY, [deckId]);
    if (!prev || prev[0] === deckId) return;
    afterScene(() => {
      const card = root.current?.querySelector<HTMLElement>(`.v8-deck-card[data-id="${CSS.escape(deckId)}"]`);
      if (card) deckCardBurn(card);
    });
  }, [deckId]); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---------- Экипировка ---------- */

/** Предмет надет: искра по слоту, слот коротко тлеет, на фигуре героя — мягкий рассвет. */
export function equipGlow(slot: HTMLElement | null | undefined, figure: HTMLElement | null | undefined) {
  if (reducedMotion()) return;
  if (slot) {
    contourSpark(slot, 0, 380);
    play(slot, [{filter: 'drop-shadow(0 0 0 transparent)'}, {filter: 'drop-shadow(0 0 4px rgba(255,190,110,.7))', offset: .3}, {filter: 'drop-shadow(0 0 0 transparent)'}], {duration: 760, easing: SMOOTH});
  }
  if (figure) play(figure, [
    {filter: 'brightness(1) sepia(0) drop-shadow(0 0 0 transparent)'},
    {filter: 'brightness(1.07) sepia(.18) drop-shadow(0 0 10px rgba(255,190,110,.35))', offset: .35},
    {filter: 'brightness(1) sepia(0) drop-shadow(0 0 0 transparent)'},
  ], {duration: 1100, delay: 120, easing: EASE});
}
