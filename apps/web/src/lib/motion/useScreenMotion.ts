// React-обвязка системы «Тление»: запуск сцены экрана при входе и общий интерактив кнопок и карточек.
import {useEffect, useLayoutEffect, useRef} from 'react';
import {buttonClick, buttonHover, buttonPress, cardHover, finishAll, hasRunning, reducedMotion} from './engine';
import {decideLevel, type FullPolicy} from './levels';
import type {Scene} from './scenes';

/** Любое действие пользователя мгновенно завершает анимацию: ввод не ждёт движение. */
function useInterrupt() {
  useEffect(() => {
    const stop = () => {if (hasRunning()) finishAll();};
    const opts = {passive: true, capture: true} as const;
    ['wheel', 'pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, stop, opts));
    // при смене размера окна контуры уже не совпадут с раскладкой — сразу показываем финальное состояние
    window.addEventListener('resize', stop, {passive: true});
    return () => {
      ['wheel', 'pointerdown', 'keydown', 'touchstart'].forEach(ev => document.removeEventListener(ev, stop, opts));
      window.removeEventListener('resize', stop);
    };
  }, []);
}

/**
 * Запускает сцену один раз на вход в экран: key — что именно открыто (экран, задача), ready — содержимое отрисовано.
 * Уровень (полное / лёгкое / без анимации) решает трекер по правилу частоты.
 */
export function useScreenMotion({key, ready, policy, scene}: {key: string | null; ready: boolean; policy: FullPolicy; scene: Scene}) {
  const done = useRef<string | null>(null);
  useInterrupt();
  useLayoutEffect(() => {
    if (!key) {done.current = null; return;}
    if (!ready || done.current === key) return;
    done.current = key;
    finishAll();
    const level = decideLevel(key, policy);
    if (level === 'none') return;
    try {scene(level);} catch (error) {finishAll(); console.warn('motion scene failed', error);}
  });
  useEffect(() => () => finishAll(), []);
}

const BUTTONS = '.v8-primary,.v8-secondary,.v8-tool,button.primary,.atlas-notes-trigger';
const CARDS: [string, {band?: string; title?: string}][] = [
  ['.v8-contract', {band: '.v8-band', title: '.v8-contract-body strong, .v8-contract-body h3'}],
  ['.v8-deck-card', {band: '.v8-band', title: '.v8-contract-body strong, .v8-contract-body h3'}],
  ['.atlas-archive-card', {title: '.atlas-archive-card-title'}],
  ['.atlas-column', {title: 'h3 a'}],
];

/** Наведение и нажатие на кнопки и карточки — делегированием на документе, для всех экранов сразу. */
export function useMotionInteractions() {
  useEffect(() => {
    if (reducedMotion()) return;
    const over = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const t = e.target as Element | null, from = e.relatedTarget as Element | null;
      const b = t?.closest?.<HTMLElement>(BUTTONS);
      if (b && !b.contains(from)) buttonHover(b);
      for (const [sel, o] of CARDS) {
        const c = t?.closest?.<HTMLElement>(sel);
        if (c && !c.contains(from)) cardHover(c, o);
      }
    };
    const down = (e: PointerEvent) => {
      const b = (e.target as Element | null)?.closest?.<HTMLElement>(BUTTONS);
      if (b) buttonPress(b, e);
    };
    const click = (e: MouseEvent) => {
      const b = (e.target as Element | null)?.closest?.<HTMLElement>(BUTTONS);
      if (b) requestAnimationFrame(() => {if (b.isConnected) buttonClick(b);});
    };
    document.addEventListener('pointerover', over, {passive: true});
    document.addEventListener('pointerdown', down, {passive: true});
    document.addEventListener('click', click, {passive: true});
    return () => {
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('click', click);
    };
  }, []);
}
