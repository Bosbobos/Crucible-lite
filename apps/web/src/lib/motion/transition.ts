// Смена экрана в системе «Тление» (PRINCIPLES.md, «Уровни и правило частоты»): самое частое действие — самое тихое движение.
// Новый лист за ~0.26 с проступает мягкой волной сверху вниз поверх старого — без огня, сдвига и масштаба.
// Пустых кадров нет: каждая точка листа показывает либо старый экран, либо новый (в узкой мягкой полосе — их смесь). Рамка неподвижна.
// Если новому экрану положено полное выжигание, волна открывает чистый стол, и сцена рисует экран уже на нём.
// View Transitions держат снимок старого листа, пока идёт волна, и React не нужно хранить два экрана в DOM.
import {flushSync} from 'react-dom';
import {reducedMotion} from './engine';
import {sheetSwapping, sheetTransition, switchVariant} from './switch';

type ViewTransitionLike = {finished: Promise<void>; ready: Promise<void>; skipTransition: () => void};
type StartViewTransition = (cb: () => Promise<void> | void) => ViewTransitionLike;

/** Сколько ждать данные нового экрана, прежде чем показать его скелет. */
const READY_WAIT_MS = 250;
/** Волна смены листа (motion.css, sheet-wave). */
const WAVE_MS = 260;
/** Ширина мягкой полосы волны (motion.css, маска старого листа). */
const WAVE_SOFT = 200;
const INPUT = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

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

/** Ждёт, пока в листе не останется скелета загрузки (или истечёт срок): лучше задержать снимок, чем показать два скачка. */
function settle(): Promise<void> {
  // таймеры, а не кадры: в фоновой вкладке кадров нет, и ожидание не должно зависнуть
  return new Promise(resolve => {
    const stop = window.setTimeout(done, READY_WAIT_MS);
    let poll = 0;
    function done() {window.clearTimeout(stop); window.clearTimeout(poll); resolve();}
    const check = () => {
      if (!document.querySelector('main.main .sheet-skeleton[aria-busy="true"]')) done();
      else poll = window.setTimeout(check, 16);
    };
    check();
  });
}

/**
 * Применяет смену экрана с волной, если она уместна; иначе — сразу.
 * update должен синхронно поменять состояние маршрута (setRoute и т. п.).
 */
export function screenTransition(update: () => void) {
  const start = (document as Document & {startViewTransition?: StartViewTransition}).startViewTransition;
  const main = document.querySelector('main.main');
  if (!start || reducedMotion() || document.visibilityState !== 'visible' || !main) {
    update();
    return;
  }
  active?.skipTransition();
  // проба раунда 5 (switch.ts): листы перетекают в листы нового экрана, затем проявляется текст — своя последовательность без View Transitions
  if (switchVariant() !== 'wave') {
    const y0 = window.scrollY, queue: (() => void)[] = [];
    let target: number | null = null;
    pending = queue;
    queueMicrotask(() => {
      if (window.scrollY !== y0) {target = window.scrollY; window.scrollTo({top: y0, behavior: 'instant'});}
    });
    sheetTransition(() => {
      if (pending === queue) pending = null;
      flushSync(update);
      if (target !== null) window.scrollTo({top: target, behavior: 'instant'});
      queue.forEach(fn => fn());
    }, settle);
    return;
  }
  // Прокрутка наверх в том же обработчике сдвинула бы старый лист до снимка: возвращаем её и применяем уже к новому экрану.
  const y0 = window.scrollY, queue: (() => void)[] = [];
  let target: number | null = null;
  pending = queue;
  queueMicrotask(() => {
    if (window.scrollY !== y0) {target = window.scrollY; window.scrollTo({top: y0, behavior: 'instant'});}
  });
  // волне нужно пройти только видимую часть листа — до низа окна, с запасом на мягкую полосу
  const root = html();
  root.style.setProperty('--wave-to', `${Math.max(300, window.innerHeight - main.getBoundingClientRect().top + WAVE_SOFT)}px`);
  root.classList.add('sheet-switching');
  const vt = start.call(document, async () => {
    if (pending === queue) pending = null;
    flushSync(update);
    if (target !== null) window.scrollTo({top: target, behavior: 'instant'});
    queue.forEach(fn => fn());
    await settle();
  });
  active = vt;
  // ввод не ждёт анимацию: любой клик, клавиша или колесо сразу показывают новый экран
  const skip = () => vt.skipTransition();
  const opts = {passive: true, capture: true} as const;
  INPUT.forEach(ev => document.addEventListener(ev, skip, opts));
  vt.finished.catch(() => {}).finally(() => {
    INPUT.forEach(ev => document.removeEventListener(ev, skip, opts));
    if (active === vt) {active = null; root.classList.remove('sheet-switching', 'sheet-blank');}
    if (pending === queue) {pending = null; queue.forEach(fn => fn());}
  });
}
