import {lazy, Suspense} from 'react';
import type {ComponentProps, ComponentType, ReactNode} from 'react';

/*
 * Тяжёлые модули, которые нужны не на каждом экране, грузятся отдельными чанками:
 * CodeMirror (редакторы решения и кода), интерактивные виджеты теории и редкие экраны.
 * Так первая загрузка не тянет ~1 МБ кода, который читателю теории не нужен.
 */

const loadMathEditor = () => import('./MathEditor');
const loadPythonEditor = () => import('./PythonEditor');
const loadAntifraud = () => import('./AntifraudWidgets');
const loadAsd = () => import('./AsdWidgets');
const loadCodeBlock = () => import('./InteractiveCodeBlock');

const MathEditorLazy = lazy(() => loadMathEditor().then(m => ({default: m.MathEditor})));
const PythonEditorLazy = lazy(() => loadPythonEditor().then(m => ({default: m.PythonEditor})));
const AntifraudLazy = lazy(() => loadAntifraud().then(m => ({default: m.AntifraudWidget})));
const AsdLazy = lazy(() => loadAsd().then(m => ({default: m.AsdWidget})));
const CodeBlockLazy = lazy(() => loadCodeBlock().then(m => ({default: m.InteractiveCodeBlock})));

const PaperDollLabLazy = lazy(() => import('./PaperDollLab').then(m => ({default: m.PaperDollLab})));
const ContestWorkspaceLazy = lazy(() => import('./ContestWorkspace').then(m => ({default: m.ContestWorkspace})));
const SideQuestsLazy = lazy(() => import('./SideQuests').then(m => ({default: m.SideQuests})));
const ReviewPageLazy = lazy(() => import('./ReviewPage').then(m => ({default: m.ReviewPage})));

export function LazyFallback({label = 'Загрузка…', minHeight = 120}: {label?: string; minHeight?: number}) {
  return <div className="lazy-fallback" role="status" aria-busy="true" style={{minHeight}}>{label}</div>;
}

function withSuspense<C extends ComponentType<any>>(Component: C, fallback: ReactNode) {
  return function Suspended(props: ComponentProps<C>) {
    return <Suspense fallback={fallback}><Component {...props}/></Suspense>;
  };
}

/** ref пробрасывается: React.lazy передаёт его загруженному forwardRef-компоненту. */
export const MathEditor = withSuspense(MathEditorLazy, <LazyFallback label="Загрузка редактора…"/>);
export const PythonEditor = withSuspense(PythonEditorLazy, <LazyFallback label="Загрузка редактора…"/>);
export const AntifraudWidget = withSuspense(AntifraudLazy, <LazyFallback/>);
export const AsdWidget = withSuspense(AsdLazy, <LazyFallback/>);
export const InteractiveCodeBlock = withSuspense(CodeBlockLazy, <LazyFallback/>);
export const PaperDollLab = withSuspense(PaperDollLabLazy, <LazyFallback minHeight={240}/>);
export const ContestWorkspace = withSuspense(ContestWorkspaceLazy, <LazyFallback minHeight={240}/>);
export const SideQuests = withSuspense(SideQuestsLazy, <LazyFallback minHeight={240}/>);
export const ReviewPage = withSuspense(ReviewPageLazy, <LazyFallback minHeight={240}/>);

/** Когда браузер свободен, заранее подгружаем редакторы, чтобы задача открывалась без ожидания. */
export function prefetchEditors() {
  const run = () => { void loadMathEditor(); void loadPythonEditor(); };
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, {timeout: 5000});
  else setTimeout(run, 2000);
}
