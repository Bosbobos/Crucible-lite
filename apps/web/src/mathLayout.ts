import {useLayoutEffect} from 'react';
import type {RefObject} from 'react';

// Строчная формула по умолчанию не рвётся переносом строки (`p =` | `100`).
// Переносить по знакам отношения разрешаем только формуле, которая не влезает
// в колонку целиком. Блочную формулу, чуть превышающую колонку, слегка
// уменьшаем, чтобы не появлялась горизонтальная прокрутка.
const MIN_DISPLAY_SCALE = 0.8;

function fitMath(root: HTMLElement) {
  const inline = [...root.querySelectorAll<HTMLElement>('.katex')].filter(el => !el.closest('.katex-display'));
  const displays = [...root.querySelectorAll<HTMLElement>('.katex-display')];
  // Сначала сбрасываем всё (запись), затем меряем (чтение), затем применяем (запись) — без лишних reflow.
  for (const el of inline) el.classList.remove('katex-wrap', 'katex-scroll');
  for (const el of displays) el.style.removeProperty('font-size');
  const boxWidth = new Map<HTMLElement, number>();
  const wrap = inline.filter(el => {
    let box = el.parentElement;
    while (box && box !== root && getComputedStyle(box).display.startsWith('inline')) box = box.parentElement;
    const room = box?.clientWidth || 0;
    boxWidth.set(el, room);
    return room > 0 && el.getBoundingClientRect().width > room;
  });
  const scales = displays.map(el => {
    const formula = el.querySelector<HTMLElement>(':scope > .katex');
    if (!formula || !el.clientWidth) return null;
    const style = getComputedStyle(el);
    const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return formula.scrollWidth > room ? {scale: room / formula.scrollWidth, base: parseFloat(style.fontSize)} : null;
  });
  for (const el of wrap) el.classList.add('katex-wrap');
  // Кусок без знаков отношения (например, длинный список через запятую) не переносится и после этого —
  // такую формулу прокручиваем внутри неё самой, а не всю страницу.
  const scroll = wrap.filter(el => [...el.querySelectorAll<HTMLElement>('.katex-html > .katex-base, .katex-html > .base')]
    .some(base => base.getBoundingClientRect().width > boxWidth.get(el)!));
  for (const el of scroll) el.classList.replace('katex-wrap', 'katex-scroll');
  displays.forEach((el, i) => {
    const fit = scales[i];
    if (fit) el.style.fontSize = (fit.base * Math.max(fit.scale, MIN_DISPLAY_SCALE)).toFixed(2) + 'px';
  });
}

export function useMathFit(ref: RefObject<HTMLElement | null>, content: unknown) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let width = -1, frame = 0, disposed = false;
    const run = () => {
      frame = 0;
      if (disposed || root.clientWidth === width) return;
      width = root.clientWidth;
      fitMath(root);
    };
    run();
    // Скрытые главы читалки получают ширину только при показе; шрифты KaTeX могут догрузиться позже.
    const observer = new ResizeObserver(() => { if (!frame) frame = requestAnimationFrame(run); });
    observer.observe(root);
    document.fonts?.ready.then(() => { width = -1; run(); });
    return () => { disposed = true; observer.disconnect(); if (frame) cancelAnimationFrame(frame); };
  }, [ref, content]);
}
