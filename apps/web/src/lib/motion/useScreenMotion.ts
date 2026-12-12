// React-обвязка системы «Тление»: запуск сцены экрана при входе и общий интерактив кнопок и карточек.
import {useEffect, useLayoutEffect, useRef, useSyncExternalStore} from 'react';
import {buttonClick, buttonHover, buttonPress, cardHover, cardLeave, finishAll, hasRunning, reducedMotion} from './engine';
import {decideLevel, type FullPolicy} from './levels';
import type {Scene} from './scenes';
import {afterSwap, screenSwapping} from './transition';
import {switchVariant} from './switch';
import {abortBlueprint, blueprintActive, whenAssetsReady} from './boot';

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
/* Текущий экран со сценой — для кнопки «Анимация», которая проигрывает полный вариант заново. */
// Владелец — хук, а не функция сцены: одну сцену (Трактат) держат два хука (Стол и читалка), и неактивный не должен снимать её у активного.
let currentScene: Scene | null = null, currentOwner: object | null = null;
const listeners = new Set<() => void>();
function setCurrentScene(scene: Scene | null, owner: object | null) {
  if (currentScene === scene && currentOwner === owner) return;
  const changed = currentScene !== scene;
  currentScene = scene;
  currentOwner = owner;
  if (!changed) return;
  listeners.forEach(fn => fn());
}

/** Проигрывает полный вариант сцены текущего экрана; false — у экрана нет сцены. */
export function replayScreenMotion(): boolean {
  if (!currentScene) return false;
  finishAll();
  window.scrollTo({top: 0, behavior: 'instant'});
  try {currentScene('full');} catch (error) {finishAll(); console.warn('motion scene failed', error);}
  return true;
}

/** Есть ли у открытого экрана сцена движения. */
export function useScreenHasMotion() {
  return useSyncExternalStore(fn => {listeners.add(fn); return () => listeners.delete(fn);}, () => !!currentScene, () => false);
}

/**
 * visit — номер захода на экран (растёт при каждом входе с другого экрана, см. useVisit):
 * первое решение в новом заходе считается входом для правила 'entry'.
 */
export function useScreenMotion({key, ready, policy, scene, visit}: {key: string | null; ready: boolean; policy: FullPolicy; scene: Scene; visit?: number}) {
  const done = useRef<string | null>(null), decidedVisit = useRef<number | undefined>(undefined);
  useInterrupt();
  useLayoutEffect(() => {
    if (!key) {done.current = null; if (currentOwner === done) setCurrentScene(null, null); return;}
    if (!ready) return;
    setCurrentScene(scene, done);
    if (done.current === key) return;
    done.current = key;
    finishAll();
    const entering = visit !== undefined && visit !== decidedVisit.current;
    decidedVisit.current = visit;
    // первый вход под чертежом загрузки (boot.ts): сцена играет полностью и подхватывает уже выжженные контуры
    const boot = blueprintActive(key);
    const level = boot ? (decideLevel(key, policy, entering), 'full') : decideLevel(key, policy, entering);
    if (level === 'none') return;
    const swapping = screenSwapping();
    const play = () => {try {scene(level);} catch (error) {finishAll(); console.warn('motion scene failed', error);}};
    // при смене экрана лёгкий вариант не нужен — новый лист уже проступил волной;
    // полному выжиганию волна открывает чистый стол, и сцена рисует экран, когда она прошла
    const start = () => {
      // проба смены экрана (switch.ts): переход сам проявляет новый экран, а «Без анимации» не играет автосцены; полная — по кнопке «Анимация»
      if (swapping || switchVariant() === 'none') return;
      if (level === 'full') afterSwap(play);
      else if (!swapping) play();
    };
    // ленивый модуль экрана или его данные ещё в пути: сцена ждёт свой лист, а не рисует заглушку
    cancelWait.current?.();
    cancelWait.current = whenSceneReady(scene, () => {
      cancelWait.current = null;
      if (done.current !== key) return;
      if (!boot) {start(); return;}
      // под чертежом лист ещё скрыт: ждём шрифты и картинки, чтобы текст не перескочил под контурами
      cancelWait.current = whenAssetsReady(() => {cancelWait.current = null; if (done.current === key && blueprintActive(key)) start(); if (blueprintActive(key)) abortBlueprint();});
    });
  });
  const cancelWait = useRef<(() => void) | null>(null);
  useEffect(() => () => {cancelWait.current?.(); finishAll(); if (currentOwner === done) setCurrentScene(null, null);}, []);
}

/** Сколько сцена ждёт свой лист: дольше — экран показывается без анимации. */
const SCENE_WAIT_MS = 1500;

/** Лист сцены на месте и без индикаторов загрузки внутри. Сцены без root («Сегодня», Стол, Библиотека) не ждут. */
function sceneReady(scene: Scene) {
  if (!scene.root) return true;
  const root = document.querySelector(scene.root);
  return !!root && !root.querySelector('[aria-busy="true"]');
}

/** Запускает fn, когда лист сцены готов (сразу, если уже готов); возвращает отмену. Ввод отменяет ожидание: экран уже нужен готовым. */
function whenSceneReady(scene: Scene, fn: () => void): () => void {
  if (sceneReady(scene)) {fn(); return () => {};}
  let live = true;
  const stop = () => {
    live = false;
    observer.disconnect();
    window.clearTimeout(timer);
    INPUT.forEach(ev => document.removeEventListener(ev, stop, true));
  };
  const observer = new MutationObserver(() => {if (live && sceneReady(scene)) {stop(); fn();}});
  observer.observe(document.querySelector('main.main') || document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy']});
  const timer = window.setTimeout(stop, SCENE_WAIT_MS);
  INPUT.forEach(ev => document.addEventListener(ev, stop, true));
  return stop;
}
const INPUT = ['pointerdown', 'keydown', 'wheel'] as const;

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
    const out = (e: PointerEvent) => {
      const t = e.target as Element | null, to = e.relatedTarget as Element | null;
      for (const [sel, o] of CARDS) {
        const c = t?.closest?.<HTMLElement>(sel);
        if (c && !c.contains(to)) cardLeave(c, o);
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
    document.addEventListener('pointerout', out, {passive: true});
    document.addEventListener('pointerdown', down, {passive: true});
    document.addEventListener('click', click, {passive: true});
    return () => {
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('click', click);
    };
  }, []);
}

/** Номер захода на экран: растёт, когда active меняется с false на true (пришли с другого экрана). */
export function useVisit(active: boolean): number {
  const r = useRef({n: 0, was: false});
  if (active && !r.current.was) r.current.n++;
  r.current.was = active;
  return r.current.n;
}
