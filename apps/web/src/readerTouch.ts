// Чтение на телефоне (только узкий экран и касание): касание по тексту убирает верхнюю и нижнюю панели, оставляя
// чистую страницу; повторное касание возвращает их. Как в читалках, касание у левого и правого края листает разделы
// конспекта, по центру — показывает и прячет панели. Листание по краям отключается в Настройках → «Чтение».
// Горизонтальный свайп по странице листает разделы всегда: влево — следующий, вправо — предыдущий.
import {useEffect, useRef, useState, useSyncExternalStore, type RefObject} from 'react';

const TAP_KEY = 'crucible-reader-tap-zones';
const listeners = new Set<() => void>();
const read = () => {try {return localStorage.getItem(TAP_KEY);} catch {return null;}};

/** Листают ли касания у краёв страницы. По умолчанию — да. */
export const readerTapZones = () => read() !== 'off';
export function setReaderTapZones(on: boolean) {
  try {localStorage.setItem(TAP_KEY, on ? 'on' : 'off');} catch { /* только на эту вкладку */ }
  listeners.forEach(fn => fn());
}
export function subscribeReaderTapZones(fn: () => void) {
  listeners.add(fn);
  const storage = (event: StorageEvent) => {if (event.key === TAP_KEY) fn();};
  window.addEventListener('storage', storage);
  return () => {listeners.delete(fn); window.removeEventListener('storage', storage);};
}
export const useReaderTapZones = () => useSyncExternalStore(subscribeReaderTapZones, readerTapZones, () => true);

/** Телефонная раскладка (та же граница, что у нижней панели) с касанием. */
const PHONE = '(max-width: 767px)';
export function usePhoneLayout() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE).matches);
  useEffect(() => {
    const media = window.matchMedia(PHONE);
    const update = () => setPhone(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return phone;
}

/** Края, которые листают: доля ширины экрана с каждой стороны. */
const EDGE = .26;
const TAP_MS = 380, TAP_MOVE = 10;
// Касание по этим элементам — их собственное действие, а не жест читалки.
const OWN_ACTION = [
  'a', 'button', 'input', 'textarea', 'select', 'label', 'summary', '[role="button"]', '[role="tab"]',
  '[role="slider"]', '[contenteditable="true"]', '[tabindex]:not(.theory-text):not(.table-scroll)', '.cm-editor', 'canvas', 'iframe', 'video', 'audio',
  '[data-theory-note-id]', '[data-tap-own]', '.asd-widget', '.af-widget', '.vault-exercise', '.mermaid-diagram',
  '.notebook-cell', '.interactive-code', '.theory-spread-controls',
].join(',');

// Панели самой читалки: касание по ним — работа с панелью, а не с текстом.
const READER_CHROME = '.reader-toolbar,.reader-strip,.reader-contents,.reader-notes-panel,.reader-problem-panel,.reader-draft,.reader-peek-bar,.theory-selection-popover,.theory-lab';
const html = () => document.documentElement;
// Подсказка о касаниях видна, пока жест ни разу не сработал: дальше читалке ничего не мешает.
const LEARNED_KEY = 'crucible-reader-touch-learned';
const learnedBefore = () => {try {return localStorage.getItem(LEARNED_KEY) === '1';} catch {return false;}};
const REVEAL_MS = 700;
// Свайп: достаточно длинный, заметно горизонтальный и быстрый. От самого края экрана не начинается —
// там системный жест «назад» в iOS Safari.
const SWIPE_MIN = 56, SWIPE_RATIO = 1.6, SWIPE_MS = 800, SYSTEM_EDGE = 22;

/** Касание началось внутри того, что само прокручивается вбок (таблица, формула, код), — свайп принадлежит ему. */
function scrollsSideways(from: Element, stop: Element) {
  for (let el: Element | null = from; el && el !== stop; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 1) {
      const ox = getComputedStyle(el).overflowX;
      if (ox === 'auto' || ox === 'scroll') return true;
    }
  }
  return false;
}

/**
 * Режим чистого текста и листание касанием. Действует только на телефоне и только при касании пальцем или пером:
 * узкое окно компьютера с мышью ведёт себя как прежде.
 * Возвращает, спрятаны ли панели, и функцию, которая их возвращает (открытие помет, задач, содержания).
 */
export function useReaderTouch({area, enabled, index, count, visit}: {
  /** Лист страницы: текст и поля вокруг него. Панели читалки снаружи. */
  area: RefObject<HTMLElement | null>;
  enabled: boolean;
  index: number;
  count: number;
  visit: (next: number) => void;
}) {
  const phone = usePhoneLayout();
  const zones = useReaderTapZones();
  const [immersive, setImmersive] = useState(false);
  const [learned, setLearned] = useState(learnedBefore);
  const live = useRef({index, count, visit, zones, immersive});
  live.current = {index, count, visit, zones, immersive};
  const active = phone && enabled;

  // Панели прячутся классом на <html>: верхняя панель и нижняя навигация живут вне читалки.
  useEffect(() => {
    if (!active || !immersive) return;
    html().classList.add('reader-immersive');
    return () => {
      html().classList.remove('reader-immersive');
      // возвращаются «искрой по кромке», как наведение на кнопку: тонкий жар пробегает по краю панели и гаснет
      html().classList.add('reader-chrome-reveal');
      window.setTimeout(() => html().classList.remove('reader-chrome-reveal'), REVEAL_MS);
    };
  }, [active, immersive]);
  useEffect(() => {if (!active) setImmersive(false);}, [active]);
  // Подсказка уходит вместе со сменой раздела, а не под пальцем: иначе текст прыгает вверх в момент касания.
  useEffect(() => {if (learnedBefore()) setLearned(true);}, [index]);

  useEffect(() => {
    const node = area.current;
    if (!active || !node) return;
    // Лист страницы и поля экрана по бокам от него (на телефоне край экрана — это поле main, а не лист).
    const inside = (target: EventTarget | null): target is Element => {
      if (!(target instanceof Element) || target.closest(READER_CHROME)) return false;
      if (node.contains(target)) return true;
      const main = node.closest('main.main');
      return !!main && (target === main || (target.contains(node) && main.contains(target)));
    };
    let start: {x: number; y: number; t: number; id: number; selected: boolean; touch: boolean} | null = null;
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || !inside(event.target)) {start = null; return;}
      const selection = window.getSelection();
      start = {x: event.clientX, y: event.clientY, t: event.timeStamp, id: event.pointerId,
        selected: !!selection && !selection.isCollapsed, touch: event.pointerType === 'touch' || event.pointerType === 'pen' || window.matchMedia('(pointer: coarse)').matches};
    };
    const up = (event: PointerEvent) => {
      const s = start;
      start = null;
      if (!s || s.id !== event.pointerId || !s.touch || s.selected) return;
      if (event.timeStamp - s.t > TAP_MS || Math.hypot(event.clientX - s.x, event.clientY - s.y) > TAP_MOVE) return;
      const target = event.target;
      if (!inside(target) || target.closest(OWN_ACTION)) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) return;
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return;
      const {index: i, count: n, visit: go, zones: edges} = live.current;
      try {localStorage.setItem(LEARNED_KEY, '1');} catch { /* подсказка просто останется */ }
      const share = event.clientX / Math.max(1, window.innerWidth);
      if (edges && n > 1 && (share < EDGE || share > 1 - EDGE)) {
        const next = share < EDGE ? i - 1 : i + 1;
        if (next >= 0 && next < n) go(next);
        return;
      }
      setImmersive(value => !value);
    };
    const cancel = () => {start = null;};

    // Свайп ловим на touch-событиях: pointer-события браузер отменяет (pointercancel), как только начинает
    // прокрутку, и горизонтальный жест до pointerup не доходил.
    let swipe: {x: number; y: number; t: number; ok: boolean} | null = null;
    const touchStart = (event: TouchEvent) => {
      const t = event.touches[0];
      if (event.touches.length !== 1 || !t || !inside(event.target)) {swipe = null; return;}
      const target = event.target as Element;
      const ok = t.clientX > SYSTEM_EDGE && t.clientX < window.innerWidth - SYSTEM_EDGE
        && !target.closest('input,textarea,[contenteditable="true"],.cm-editor,canvas,iframe,.theory-lab')
        && !scrollsSideways(target, node.closest('main.main') || node);
      swipe = {x: t.clientX, y: t.clientY, t: event.timeStamp, ok};
    };
    const touchEnd = (event: TouchEvent) => {
      const s = swipe;
      swipe = null;
      const t = event.changedTouches[0];
      if (!s || !s.ok || !t || event.touches.length) return;
      const dx = t.clientX - s.x, dy = t.clientY - s.y;
      if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * SWIPE_RATIO || event.timeStamp - s.t > SWIPE_MS) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) return;
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return;
      const {index: i, count: n, visit: go} = live.current;
      const next = dx < 0 ? i + 1 : i - 1;
      if (n > 1 && next >= 0 && next < n) {
        try {localStorage.setItem(LEARNED_KEY, '1');} catch { /* подсказка просто останется */ }
        go(next);
      }
    };
    const touchCancel = () => {swipe = null;};
    document.addEventListener('touchstart', touchStart, {passive: true});
    document.addEventListener('touchend', touchEnd, {passive: true});
    document.addEventListener('touchcancel', touchCancel, {passive: true});
    document.addEventListener('pointerdown', down, {passive: true});
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', cancel, {passive: true});
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', cancel);
      document.removeEventListener('touchstart', touchStart);
      document.removeEventListener('touchend', touchEnd);
      document.removeEventListener('touchcancel', touchCancel);
    };
  }, [active, area]);

  return {immersive: active && immersive, touchReading: active, hint: active && !learned, tapZones: zones, showChrome: () => setImmersive(false)};
}
