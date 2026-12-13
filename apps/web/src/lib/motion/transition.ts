// Смена экрана в системе «Тление» (PRINCIPLES.md, «Уровни и правило частоты»): самое частое действие — самое тихое движение.
// Новый лист за ~0.26 с проступает мягкой волной сверху вниз поверх старого — без огня, сдвига и масштаба.
// Пустых кадров нет: каждая точка листа показывает либо старый экран, либо новый (в узкой мягкой полосе — их смесь). Рамка неподвижна.
// Если новому экрану положено полное выжигание, волна открывает чистый стол, и сцена рисует экран уже на нём.
// View Transitions держат снимок старого листа, пока идёт волна, и React не нужно хранить два экрана в DOM.
import {flushSync} from 'react-dom';
import {reducedMotion} from './engine';
import {sheetSwapping, sheetTransition} from './switch';
import {blueprintActive} from './boot';

type ViewTransitionLike = {finished: Promise<void>; ready: Promise<void>; skipTransition: () => void};

/** Сколько ждать данные нового экрана, прежде чем показать его скелет. */
const READY_WAIT_MS = 250;
// При первом входе Suspense может держать заглушку около 300 мс даже для локального модуля.
const MODULE_WAIT_MS = 360;
/** Волна смены листа (motion.css, sheet-wave). */
const WAVE_MS = 260;

let active: ViewTransitionLike | null = null;
let pending: (() => void)[] | null = null;
const html = () => document.documentElement;

/** Выполнит fn после того, как новый экран отрисован (при переходе — внутри него, иначе сразу). Для восстановления прокрутки. */
export function afterScreenUpdate(fn: () => void) {
  if (pending) pending.push(fn);
  else fn();
}

/** Идёт ли сейчас смена листа: новый экран уже проступает волной, и лёгкая сцена ему не нужна. */
export const screenSwapping = () => !!active || sheetSwapping();

/**
 * Полное выжигание после смены листа: волна открывает чистый стол, а когда она прошла — сцена рисует экран.
 * Без перехода — сразу. Если переход прервали вводом, экран показывается готовым, без сцены.
 */
export function afterSwap(fn: () => void) {
  const vt = active;
  if (!vt) {fn(); return;}
  html().classList.add('sheet-blank');
  vt.ready.then(() => window.setTimeout(() => {
    if (active !== vt) return;
    // в одной задаче: снимаем переход, возвращаем содержимое и запускаем сцену — между ними нет кадра с готовым экраном
    vt.skipTransition();
    html().classList.remove('sheet-blank');
    fn();
  }, WAVE_MS), () => {});
}

/** Ждём и данные, и ленивый модуль. Иначе анимация достаётся заглушке, которую React тут же удалит. */
function settle(): Promise<void> {
  // таймеры, а не кадры: в фоновой вкладке кадров нет, и ожидание не должно зависнуть
  return new Promise(resolve => {
    // новый экран ещё грузится, но на нём уже выжигается чертёж (boot.ts): старый лист тает сразу, ждать нечего
    if (blueprintActive()) {resolve(); return;}
    const loadingModule = document.querySelector('main.main .lazy-fallback[aria-busy="true"]');
    const stop = window.setTimeout(done, loadingModule ? MODULE_WAIT_MS : READY_WAIT_MS);
    let poll = 0;
    function done() {window.clearTimeout(stop); window.clearTimeout(poll); resolve();}
    const check = () => {
      if (!document.querySelector('main.main :is(.sheet-skeleton,.lazy-fallback)[aria-busy="true"]')) done();
      else poll = window.setTimeout(check, 16);
    };
    check();
  });
}

/**
 * Применяет смену экрана с волной, если она уместна; иначе — сразу.
 * update должен синхронно поменять состояние маршрута (setRoute и т. п.).
 */
export function screenTransition(update: () => void, deskTab = false) {
  const main = document.querySelector('main.main');
  if (reducedMotion() || document.visibilityState !== 'visible' || !main) {
    update();
    return;
  }
  active?.skipTransition();
  // проба раунда 5 (switch.ts): своя последовательность без View Transitions
  const y0 = window.scrollY, queue: (() => void)[] = [];
  let target: number | null = null;
  pending = queue;
  queueMicrotask(() => {
    if (pending === queue && window.scrollY !== y0) {target = window.scrollY; window.scrollTo({top: y0, behavior: 'instant'});}
  });
  sheetTransition(() => {
    if (pending === queue) pending = null;
    flushSync(update);
    if (target !== null) window.scrollTo({top: target, behavior: 'instant'});
    queue.forEach(fn => fn());
  }, settle, deskTab);
}
