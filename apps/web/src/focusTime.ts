// Учёт «времени в фокусе» вне попыток (чтение теории) и признак присутствия для таймера попытки.
//
// Правила:
// - время идёт, только пока вкладка видима и окно в фокусе;
// - любое действие (мышь, клавиши, скролл, касание, выделение) подтверждает время с прошлого подтверждения;
// - тишину до IDLE_LIMIT_MS засчитываем: экран формул можно читать минутами, не трогая мышь;
// - если тишина дольше порога, весь хвост после последнего действия отбрасывается (ушёл — значит не читал);
// - уход со вкладки или из окна тоже подтверждает хвост, если он короче порога.
//
// Хранение: секунды по дням лежат в localStorage этого браузера. Сервер их не получает.
import {useEffect, useSyncExternalStore} from 'react';

export const IDLE_LIMIT_MS = 5 * 60 * 1000;
/** Недельная норма чтения и решения, часы. */
export const FOCUS_NORM_HOURS = 10;
const STORE_KEY = 'crucible-focus-days';

let lastActivity = Date.now();
let installed = false;

function markActivity() {
  const at = Date.now();
  // Подтверждаем накопленное до того, как сдвинуть отметку последнего действия.
  if (reading) confirm(at);
  lastActivity = at;
}

function installActivityListeners() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  let lastMove = 0;
  const move = () => {
    const at = Date.now();
    if (at - lastMove < 2000) return;
    lastMove = at;
    markActivity();
  };
  for (const type of ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const) window.addEventListener(type, markActivity, {passive: true, capture: true});
  window.addEventListener('pointermove', move, {passive: true, capture: true});
  window.addEventListener('scroll', move, {passive: true, capture: true});
  document.addEventListener('selectionchange', move);
  document.addEventListener('visibilitychange', onPresenceChange);
  window.addEventListener('focus', onPresenceChange);
  window.addEventListener('blur', onPresenceChange);
  window.addEventListener('pagehide', () => { if (reading) confirm(Date.now()); flush(); });
}

function present() {
  return document.visibilityState === 'visible' && document.hasFocus();
}

/** Пользователь здесь: вкладка видима, окно в фокусе и действие было не дольше порога назад. */
export function isEngaged() {
  installActivityListeners();
  return present() && Date.now() - lastActivity <= IDLE_LIMIT_MS;
}

// ——— Хранилище ———
const listeners = new Set<() => void>();
let version = 0;

function changed() {
  version++;
  listeners.forEach(notify => notify());
}

/** Учебный день (YYYY-MM-DD) в часовом поясе браузера. */
function studyDay(at = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {year: 'numeric', month: '2-digit', day: '2-digit'}).format(at);
  } catch {
    const y = at.getFullYear(), m = String(at.getMonth() + 1).padStart(2, '0'), d = String(at.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

/** Секунды чтения по учебным дням. */
export function readingSecondsByDay(): Record<string, number> {
  try {return JSON.parse(localStorage.getItem(STORE_KEY) || '{}');} catch {return {};}
}

function addSeconds(day: string, seconds: number) {
  const days = readingSecondsByDay();
  days[day] = Math.min(86400, (days[day] || 0) + Math.round(seconds));
  try {localStorage.setItem(STORE_KEY, JSON.stringify(days));} catch { /* Без хранилища чтение просто не учтётся. */ }
}

// ——— Учёт чтения ———
let readers = 0;
let reading = false;
let since = 0;
let pendingMs = 0;
let flushTimer = 0;

function flush() {
  window.clearTimeout(flushTimer);
  flushTimer = 0;
  if (pendingMs < 1000) return;
  addSeconds(studyDay(), pendingMs / 1000);
  pendingMs = 0;
  changed();
}

function confirm(at: number) {
  // Засчитываем отрезок [since, at], только если в нём не было тишины дольше порога.
  const quiet = at - Math.max(lastActivity, since);
  if (quiet <= IDLE_LIMIT_MS) pendingMs += Math.max(0, at - since);
  else pendingMs += Math.max(0, lastActivity - since);
  since = at;
  if (!flushTimer) flushTimer = window.setTimeout(flush, 15000);
}

function onPresenceChange() {
  const at = Date.now();
  const shouldRead = readers > 0 && present();
  if (reading && !shouldRead) {
    confirm(at);
    reading = false;
    flush();
  } else if (!reading && shouldRead) {
    reading = true;
    since = at;
    lastActivity = at;
  }
}

/** Пока компонент смонтирован и `active`, время чтения учитывается по правилам выше. */
export function useReadingTimer(active: boolean) {
  useEffect(() => {
    if (!active) return;
    installActivityListeners();
    readers++;
    onPresenceChange();
    return () => {
      readers--;
      onPresenceChange();
    };
  }, [active]);
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** Перерисовка при обновлении учёта чтения. */
export function useReadingVersion() {
  return useSyncExternalStore(subscribe, () => version);
}
