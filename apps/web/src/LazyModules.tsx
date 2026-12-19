import {warnModuleFailure} from './splash';
import {lazy, Suspense, useState} from 'react';
import type {ComponentProps, ComponentType, ReactNode} from 'react';

/*
 * Тяжёлые модули, которые нужны не на каждом экране, грузятся отдельными чанками:
 * CodeMirror (редакторы решения и кода), интерактивные виджеты теории и редкие экраны.
 * Так первая загрузка не тянет ~1 МБ кода, который читателю теории не нужен.
 */

/**
 * Ленивый модуль, который можно подгрузить заранее. Пока модуль не пришёл, компонент идёт через Suspense с заглушкой.
 * Когда он уже загружен, React получает его напрямую: React.lazy приостановил бы первый рендер даже для готового
 * модуля и продержал заглушку ~300 мс, а смена экрана (lib/motion/transition.ts) ждала бы её с застывшим старым листом.
 * Выбор делается один раз на монтирование, чтобы смена ветки не пересоздавала компонент.
 */
type Preloadable<C extends ComponentType<any>> = ((props: ComponentProps<C>) => ReactNode) & {preload: () => Promise<unknown>};
function lazyPreload<C extends ComponentType<any>>(load: () => Promise<C>, fallback: ReactNode): Preloadable<C> {
  let ready: C | null = null, pending: Promise<unknown> | null = null;
  const preload = () => pending ??= load().then(c => {ready = c;}, error => {pending = null; throw error;});
  // Ошибка импорта не должна размонтировать весь Стол вместе с редактором.
  const Lazy = lazy(() => preload().then(() => ({default: ready!}), () => {
    warnModuleFailure();
    return {default: () => null};
  }));
  function Preloaded(props: ComponentProps<C>) {
    const [Ready] = useState<ComponentType<any> | null>(() => ready);
    if (Ready) return <Ready {...props}/>;
    return <Suspense fallback={fallback}><Lazy {...props}/></Suspense>;
  }
  return Object.assign(Preloaded, {preload});
}

const editorFallback = <LazyFallback label="Загрузка редактора…"/>, screenFallback = <LazyFallback minHeight={240}/>;
/** ref пробрасывается: в React 19 это обычный проп, он доходит до forwardRef-редактора. */
export const MathEditor = lazyPreload(() => import('./MathEditor').then(m => m.MathEditor), editorFallback);
export const PythonEditor = lazyPreload(() => import('./PythonEditor').then(m => m.PythonEditor), editorFallback);
export const AntifraudWidget = lazyPreload(() => import('./AntifraudWidgets').then(m => m.AntifraudWidget), <LazyFallback/>);
export const AsdWidget = lazyPreload(() => import('./AsdWidgets').then(m => m.AsdWidget), <LazyFallback/>);
export const NotebookCell = lazyPreload(() => import('./NotebookCell').then(m => m.NotebookCell), <LazyFallback/>);
export const InteractiveCodeBlock = lazyPreload(() => import('./InteractiveCodeBlock').then(m => m.InteractiveCodeBlock), <LazyFallback/>);
export const MermaidDiagram = lazyPreload(() => import('./MermaidDiagram').then(m => m.MermaidDiagram), <LazyFallback label="Построение схемы…" minHeight={96}/>);
export const PaperDollLab = lazyPreload(() => import('./PaperDollLab').then(m => m.PaperDollLab), screenFallback);
export const ContestWorkspace = lazyPreload(() => import('./ContestWorkspace').then(m => m.ContestWorkspace), screenFallback);
export const SideQuests = lazyPreload(() => import('./SideQuests').then(m => m.SideQuests), screenFallback);
export const ReviewPage = lazyPreload(() => import('./ReviewPage').then(m => m.ReviewPage), screenFallback);

const idle = (fn: () => void, timeout: number) => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(fn, {timeout});
  else setTimeout(fn, Math.min(timeout, 2000));
};

/** Когда браузер свободен, заранее подгружаем редакторы, чтобы задача открывалась без ожидания. */
export function prefetchEditors() {
  idle(() => {void MathEditor.preload().catch(() => {}); void PythonEditor.preload().catch(() => {});}, 5000);
}

// Экраны из своих чанков (Контест, Разбор, Сайд-квесты) — тоже в простое после старта: первый вход на них без заглушки.
// Виджеты теории тяжелее (АСД ~105 КБ) и нужны реже — их грузим следом, с большим запасом по времени.
if (typeof window !== 'undefined') {
  idle(() => [ContestWorkspace, ReviewPage, SideQuests].forEach(c => void c.preload().catch(() => {})), 6000);
  idle(() => [InteractiveCodeBlock, AntifraudWidget, AsdWidget].forEach(c => void c.preload().catch(() => {})), 15000);
}

export function LazyFallback({label = 'Загрузка…', minHeight = 120}: {label?: string; minHeight?: number}) {
  return <div className="lazy-fallback" role="status" aria-busy="true" style={{minHeight}}>{label}</div>;
}
