import type {MaterialPanel} from './domainTypes';
import {useCallback, useEffect, useRef, useState} from 'react';
import type {MouseEvent} from 'react';
import {afterScreenUpdate, screenTransition} from './lib/motion/transition';

export type Page = 'today' | 'life' | 'practice' | 'contest' | 'library' | 'side-quests' | 'review' | 'settings';
export type ReviewTab = 'errors' | 'questions' | 'history';

export type Route = {
  page: Page;
  reviewTab?: ReviewTab;
  lifeView?: 'sanctuary' | 'day' | 'retro';
  lifeDate?: string;
  lifeMode?: 'edit' | 'read';
  lifePeriod?: 'week' | 'month';
  /** Старые адреса /character и /collection открывают оверлей героя; в URL не сохраняется. */
  heroOpen?: boolean;
  attemptId?: string;
  contestId?: string;
  topicId?: string;
  material?: string;
  releaseId?: string;
  anchor?: string;
  chapter?: number;
  laboratory?: boolean;
  query?: string;
  section?: string;
  status?: string;
  atlasDiscipline?: string;
  atlasTopic?: string;
  atlasReturn?: boolean;
  bank?: boolean;
  notes?: boolean;
  noteId?: string;
  sideQuest?: string;
  sideQuestBlock?: string;
  standaloneTheory?: boolean;
  /** Откуда теорию положили на Стол: туда ведёт «закрыть», даже в новой вкладке. */
  from?: Page;
};

const PAGES: Page[] = ['today', 'life', 'practice', 'contest', 'library', 'side-quests', 'review', 'settings'];
function readPage(value: string | null): Page | undefined {
  return PAGES.includes(value as Page) && value !== 'practice' ? value as Page : undefined;
}

export function readRoute(): Route {
  const url = new URL(window.location.href), params = url.searchParams;
  let parts: string[];
  try {parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);} catch {return {page: 'today'};}
  const head = parts[0];
  const page: Page = (head === 'materials' || head === 'path') ? 'library'
    : head === 'life' ? 'life'
    : head === 'side-quests' ? 'side-quests'
    : head === 'contest' ? 'contest'
    : head === 'practice' ? 'practice'
    : head === 'settings' ? 'settings'
    : (head === 'errors' || head === 'questions' || head === 'history' || head === 'review') ? 'review'
    : 'today';
  const reviewTab: ReviewTab | undefined = page === 'review'
    ? (head === 'questions' ? 'questions' : head === 'history' ? 'history' : 'errors')
    : undefined;
  const heroOpen = head === 'character' || head === 'collection';
  const chapter = Number(params.get('chapter'));
  return {
    page,
    ...(reviewTab ? {reviewTab} : {}),
    ...(page === 'life' ? {
      lifeView: parts[1] === 'day' ? 'day' : parts[1] === 'retrospective' ? 'retro' : 'sanctuary',
      lifeDate: parts[1] === 'day' ? (parts[2] || undefined) : (params.get('date') || undefined),
      lifeMode: params.get('mode') === 'read' ? 'read' : params.get('mode') === 'edit' ? 'edit' : undefined,
      lifePeriod: params.get('period') === 'month' ? 'month' : params.get('period') === 'week' ? 'week' : undefined,
    } : {}),
    ...(heroOpen ? {heroOpen} : {}),
    ...(page === 'practice' ? {
      attemptId: parts[1] || undefined,
      material: params.get('material') || undefined,
      topicId: params.get('topic') || undefined,
      sideQuest: params.get('quest') || undefined,
      sideQuestBlock: params.get('block') || undefined,
      standaloneTheory: params.get('desk') === 'theory',
      from: readPage(params.get('from')),
    } : {}),
    ...(page === 'contest' && parts[1] ? {contestId: parts[1]} : {}),
    ...(page === 'library' ? {
      topicId: head === 'path' ? undefined : parts[1],
      material: head !== 'path' && parts[1] ? params.get('part') === 'theory' ? 'theory' : 'core' : undefined,
      query: params.get('q') || '',
      section: params.get('section') || '',
      notes: (head === 'path' || !parts[1]) && params.get('notes') === '1',
    } : {}),
    ...(page === 'side-quests' ? {
      topicId: parts[1],
      material: parts[1] ? (params.get('part') === 'core' ? 'core' : 'theory') : undefined,
      query: params.get('q') || '',
      sideQuest: params.get('quest') || undefined,
      sideQuestBlock: params.get('block') || undefined,
    } : {}),
    ...(page === 'review' ? {section: params.get('section') || '', status: params.get('status') || 'open'} : {}),
    ...(page === 'practice' && params.get('bank') === '1' && !parts[1] ? {query: params.get('q') || '', section: params.get('section') || ''} : {}),
    releaseId: params.get('release') || undefined,
    anchor: params.get('anchor') || undefined,
    noteId: params.get('note') || undefined,
    chapter: Number.isSafeInteger(chapter) && chapter > 0 ? chapter - 1 : undefined,
    laboratory: params.get('view') === 'lab',
    atlasReturn: params.get('return') === 'atlas',
    bank: page === 'practice' && params.get('bank') === '1',
    ...(['library', 'practice'].includes(page) ? {atlasDiscipline: params.get('discipline') || undefined, atlasTopic: params.get('node') || undefined} : {}),
  };
}

export function routeHref(route: Route) {
  const path = route.page === 'library' ? '/materials' + (route.topicId ? '/' + encodeURIComponent(route.topicId) : '')
    : route.page === 'life' ? '/life' + (route.lifeView === 'day' ? '/day' + (route.lifeDate ? '/' + encodeURIComponent(route.lifeDate) : '') : route.lifeView === 'retro' ? '/retrospective' : '')
    : route.page === 'side-quests' ? '/side-quests' + (route.topicId ? '/' + encodeURIComponent(route.topicId) : '')
    : route.page === 'contest' ? '/contest' + (route.contestId ? '/' + encodeURIComponent(route.contestId) : '')
    : route.page === 'practice' ? '/practice' + (route.attemptId ? '/' + encodeURIComponent(route.attemptId) : '')
    : route.page === 'review' ? '/' + (route.reviewTab || 'errors')
    : route.page === 'settings' ? '/settings'
    : '/';
  const params = new URLSearchParams();
  if (['library', 'practice'].includes(route.page)) {
    if (route.atlasDiscipline) params.set('discipline', route.atlasDiscipline);
    if (route.atlasTopic) params.set('node', route.atlasTopic);
  }
  if (route.page === 'side-quests' || (route.page === 'practice' && route.material)) {
    if (route.sideQuest) params.set('quest', route.sideQuest);
    if (route.sideQuestBlock) params.set('block', route.sideQuestBlock);
  }
  if (route.page === 'practice' && route.bank) params.set('bank', '1');
  if (route.material) {
    if (route.atlasReturn) params.set('return', 'atlas');
    params.set(route.page === 'library' || route.page === 'side-quests' ? 'part' : 'material', route.material);
    if (route.page === 'practice' && route.topicId) params.set('topic', route.topicId);
    if (route.page === 'practice' && route.standaloneTheory) params.set('desk', 'theory');
    if (route.page === 'practice' && route.standaloneTheory && route.from) params.set('from', route.from);
    if (route.releaseId) params.set('release', route.releaseId);
    if (route.anchor) params.set('anchor', route.anchor);
    if (route.noteId) params.set('note', route.noteId);
    if (route.chapter !== undefined) params.set('chapter', String(route.chapter + 1));
    if (route.laboratory) params.set('view', 'lab');
  } else if (route.page === 'library' || route.page === 'side-quests' || route.bank && !route.attemptId) {
    if (route.page === 'library' && route.notes) params.set('notes', '1');
    if (route.page === 'practice' && route.bank && route.topicId) params.set('topic', route.topicId);
    if (route.query) params.set('q', route.query);
    if (route.section) params.set('section', route.section);
  } else if (route.page === 'life') {
    if (route.lifeView === 'day' && route.lifeMode) params.set('mode', route.lifeMode);
    if (route.lifeView === 'retro') {
      if (route.lifePeriod) params.set('period', route.lifePeriod);
      if (route.lifeDate) params.set('date', route.lifeDate);
    }
  } else if (route.page === 'review') {
    if (route.section) params.set('section', route.section);
    if ((route.reviewTab || 'errors') === 'errors' && route.status && route.status !== 'open') params.set('status', route.status);
  }
  return path + (params.size ? '?' + params : '');
}

export function materialRouteKey(route: Route) {
  return route.material ? routeHref({...route, anchor: undefined, noteId: undefined, chapter: undefined, laboratory: false, standaloneTheory: false}) : '';
}

export type NavHistoryEntry = {
  route: Route;
  href: string;
  label?: string;
  subtitle?: string;
};

/** Возврат «назад» ставит страницу туда, где её оставили. Данные приходят асинхронно,
 *  поэтому ждём, пока документ дорастёт до сохранённой высоты (не дольше полутора секунд). */
let scrollGeneration = 0;
function restoreScroll(target: number) {
  const generation = ++scrollGeneration;
  const started = performance.now();
  const step = () => {
    if (generation !== scrollGeneration) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max >= target || performance.now() - started > 1500) {
      window.scrollTo(0, Math.min(target, Math.max(0, max)));
      return;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function cancelScrollRestore() {
  scrollGeneration++;
}

const NAV_HISTORY_KEY = 'crucible-nav-history';
/** История «← → ▾» переживает перезагрузку вкладки: браузер хранит navIndex в history.state, а записи — sessionStorage. */
function restoredNavHistory(): {entries: NavHistoryEntry[]; index: number} | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(NAV_HISTORY_KEY) || 'null');
    const index = window.history.state?.navIndex;
    const href = window.location.pathname + window.location.search;
    if (saved && Array.isArray(saved.entries) && typeof index === 'number' && saved.entries[index]?.href === href) {
      return {entries: saved.entries.slice(0, 80), index: Math.min(index, 79)};
    }
  } catch { /* Без сохранённой истории начинаем с текущей страницы. */ }
  return null;
}

/** Какой экран открывает маршрут: смена экрана идёт уровнем «Переход», смена состояния внутри экрана — сразу. */
function screenOf(r: Route) {
  const page = r.page === 'practice' && r.bank ? 'library' : r.page;
  // Стол — один экран: вкладки «Практика / Теория» сменяются без волны, лист играет лёгкую сцену (PRINCIPLES «Движение»).
  // Читалка вне Стола — один экран, откуда бы её ни открыли (Библиотека, Сайд-квесты).
  if (r.material && r.page !== 'practice') return 'reader';
  // вкладки Стола «Задача / Теория» тоже сменяются переходом
  if (r.page === 'practice' && !r.bank) return r.material ? 'practice:theory' : 'practice';
  // Покои, Лист дня и Ретроспектива — разные листы: между ними та же короткая смена листа, что между экранами
  if (page === 'life') return 'life:' + (r.lifeView || 'sanctuary');
  return page + (page === 'library' ? ':' + (r.atlasDiscipline || '') : '');
}

export function useBrowserNavigation() {
  const [route, setRouteState] = useState(readRoute);
  const shownRef = useRef(route);
  // replace уточняет текущий адрес, а не уводит на другой экран: применяется сразу
  const setRoute = useCallback((next: Route, animate = true) => {
    const prev = shownRef.current;
    shownRef.current = next;
    if (!animate || screenOf(prev) === screenOf(next)) setRouteState(next);
    // в момент снимка берём самый свежий маршрут: за кадр ожидания его могли уточнить (replace того же экрана)
    else {
      // К этому моменту адрес уже новый. Сравниваем сами маршруты до и после смены вкладки.
      const deskTab = prev.page === 'practice' && next.page === 'practice' && !prev.bank && !next.bank;
      screenTransition(() => setRouteState(shownRef.current), deskTab);
    }
  }, []);
  const navRef = useRef<{entries: NavHistoryEntry[]; index: number} | null>(null);
  if (!navRef.current) {
    navRef.current = restoredNavHistory() || {entries: [{route, href: routeHref(route)}], index: 0};
  }
  const [navState, setNavState] = useState(navRef.current);
  useEffect(() => {
    try {sessionStorage.setItem(NAV_HISTORY_KEY, JSON.stringify(navState));} catch { /* История — удобство, не данные. */ }
  }, [navState]);

  useEffect(() => {
    // Прокрутку восстанавливаем сами: браузер делает это до того, как React отрисует прежний экран.
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.addEventListener('wheel', cancelScrollRestore, {passive: true});
    window.addEventListener('touchstart', cancelScrollRestore, {passive: true});
    if (typeof window.history.state?.navIndex !== 'number') {
      window.history.replaceState({...window.history.state, navIndex: navRef.current!.index}, '');
    }
    const restore = (event: PopStateEvent) => {
      const next = readRoute();
      const href = window.location.pathname + window.location.search;
      const cur = navRef.current!;
      const stateIdx = event.state?.navIndex;
      if (typeof stateIdx === 'number' && stateIdx >= 0 && stateIdx < cur.entries.length) {
        navRef.current = {...cur, index: stateIdx};
      } else {
        const entries = [...cur.entries, {route: next, href}];
        navRef.current = {entries, index: entries.length - 1};
      }
      setNavState(navRef.current);
      setRoute(next);
      // Атлас возвращает позицию и фокус по своей записи atlasPosition.
      const saved = event.state?.scrollY;
      if (typeof saved === 'number' && !event.state?.atlasPosition) afterScreenUpdate(() => restoreScroll(saved));
    };
    window.addEventListener('popstate', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('wheel', cancelScrollRestore);
      window.removeEventListener('touchstart', cancelScrollRestore);
    };
  }, []);

  const go = useCallback((next: Route, replace = false, fromAtlas = false) => {
    const href = routeHref(next);
    const cur = navRef.current!;
    if (href !== window.location.pathname + window.location.search) {
      if (replace) {
        const entries = cur.entries.slice();
        entries[cur.index] = {...entries[cur.index], route: next, href};
        window.history.replaceState({...window.history.state, navIndex: cur.index}, '', href);
        navRef.current = {entries, index: cur.index};
      } else {
        cancelScrollRestore();
        window.history.replaceState({...window.history.state, scrollY: window.scrollY}, '');
        const base = cur.entries.slice(0, cur.index + 1);
        const nextIndex = base.length;
        const entries = [...base, {route: next, href}];
        const state = fromAtlas ? {fromAtlas: true, navIndex: nextIndex} : {navIndex: nextIndex};
        window.history.pushState(state, '', href);
        navRef.current = {entries, index: nextIndex};
      }
      setNavState(navRef.current);
    }
    setRoute(next, !replace);
  }, []);

  const goBack = useCallback(() => {
    if (navRef.current && navRef.current.index > 0) window.history.back();
  }, []);

  const goForward = useCallback(() => {
    if (navRef.current && navRef.current.index < navRef.current.entries.length - 1) window.history.forward();
  }, []);

  const jumpTo = useCallback((targetIndex: number) => {
    const cur = navRef.current;
    if (!cur || targetIndex < 0 || targetIndex >= cur.entries.length) return;
    const delta = targetIndex - cur.index;
    if (delta !== 0) window.history.go(delta);
  }, []);

  const updateCurrentEntry = useCallback((label: string, subtitle?: string) => {
    const cur = navRef.current;
    if (!cur) return;
    const entry = cur.entries[cur.index];
    if (!entry || (entry.label === label && entry.subtitle === subtitle)) return;
    const entries = cur.entries.slice();
    entries[cur.index] = {...entry, label, subtitle};
    navRef.current = {...cur, entries};
    setNavState(navRef.current);
  }, []);

  return {
    route,
    go,
    canGoBack: navState.index > 0,
    canGoForward: navState.index < navState.entries.length - 1,
    goBack,
    goForward,
    jumpTo,
    historyEntries: navState.entries,
    historyIndex: navState.index,
    updateCurrentEntry,
  };
}

export function activateRoute(event: MouseEvent<HTMLAnchorElement | SVGAElement>, route: Route, go: (next: Route) => void) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  go(route);
}

export function rememberAtlasReturn(link?: HTMLAnchorElement) {
  window.history.replaceState({
    ...window.history.state,
    atlasPosition: {scroll: window.scrollY, focus: link?.id},
  }, '');
}

// Уже раскрытые подсказки переживают обновление вкладки без повторной команды помощи.
const openedMaterials = new Map<string, MaterialPanel>();
export function rememberOpenedMaterial(key: string, material: MaterialPanel) {
  openedMaterials.set(key, material);
  try {sessionStorage.setItem('crucible-open-material:' + key, JSON.stringify(material));} catch { /* Кэш не влияет на сохранение попытки. */ }
}

export function openedMaterial(key: string): MaterialPanel | null {
  if (openedMaterials.has(key)) return openedMaterials.get(key)!;
  try {
    const value = JSON.parse(sessionStorage.getItem('crucible-open-material:' + key) || 'null');
    return value && typeof value.text === 'string' ? value as MaterialPanel : null;
  } catch {return null;}
}
