// Учёт «времени в фокусе» вне попыток (чтение теории) и признак присутствия для таймера попытки.
//
// Правила:
// - время идёт, только пока вкладка видима и окно в фокусе;
// - любое действие (мышь, клавиши, скролл, касание, выделение) подтверждает время с прошлого подтверждения;
// - тишину до IDLE_LIMIT_MS засчитываем: экран формул можно читать минутами, не трогая мышь;
// - если тишина дольше порога, весь хвост после последнего действия отбрасывается (ушёл — значит не читал);
// - уход со вкладки или из окна тоже подтверждает хвост, если он короче порога.
//
// Хранение: суточные итоги ведёт practice (/practice/reading-time). Клиент копит приращения в локальной
// очереди и отправляет их командами с постоянным command_id: повтор после обрыва сети не удваивает время,
// а закрытая вкладка или офлайн не теряют его — очередь уйдёт при следующем запуске.
import {useEffect, useSyncExternalStore} from 'react';
import {api, uid} from './api';

export const IDLE_LIMIT_MS = 5 * 60 * 1000;
export const FOCUS_NORM_OPTIONS = [5, 10, 15, 20] as const;
export const DEFAULT_FOCUS_NORM_HOURS = 10;
const OUTBOX_KEY = 'crucible-focus-outbox';
const LEGACY_KEY = 'crucible-focus-reading';
const LEGACY_NORM_KEY = 'crucible-focus-weekly-hours';
const MAX_ENTRY_SECONDS = 3600;
const RETRY_MS = 60_000;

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

// ——— Хранилище: серверные итоги + локальная очередь неподтверждённых приращений ———
type Entry = {id: string; day: string; seconds: number; locked?: boolean};

let timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
let serverDays: Record<string, number> = {};
let syncEnabled = false;
let syncing = false;
let retryTimer = 0;
const listeners = new Set<() => void>();
let version = 0;

function changed() {
  version++;
  listeners.forEach(notify => notify());
}

/** Учебный день (YYYY-MM-DD) в часовом поясе планировщика. */
function studyDay(at = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit'}).format(at);
  } catch {
    const y = at.getFullYear(), m = String(at.getMonth() + 1).padStart(2, '0'), d = String(at.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

function readOutbox(): Entry[] {
  try {
    const value = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]');
    return Array.isArray(value) ? value.filter(e => e && typeof e.id === 'string' && typeof e.day === 'string' && e.seconds > 0) : [];
  } catch {return [];}
}

function writeOutbox(entries: Entry[]) {
  try {
    if (entries.length) localStorage.setItem(OUTBOX_KEY, JSON.stringify(entries));
    else localStorage.removeItem(OUTBOX_KEY);
  } catch { /* Без localStorage время уйдёт только из памяти текущей вкладки. */ }
}

/** Добавляет секунды в очередь: дописывает в ещё не отправлявшуюся запись дня, иначе открывает новую. */
function enqueue(day: string, seconds: number) {
  const entries = readOutbox();
  let rest = Math.round(seconds);
  while (rest > 0) {
    const open = entries.find(e => e.day === day && !e.locked && e.seconds < MAX_ENTRY_SECONDS);
    const add = Math.min(rest, MAX_ENTRY_SECONDS - (open?.seconds || 0));
    if (open) open.seconds += add;
    else entries.push({id: uid(), day, seconds: add});
    rest -= add;
  }
  writeOutbox(entries);
}

/** Однократный перенос учёта, который до серверного хранения жил только в этом браузере. */
function migrateLegacy() {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return;
    const store = JSON.parse(raw) as Record<string, number>;
    // Сервер принимает приращения за последние 7 дней; более старые локальные записи не переносятся.
    const oldest = studyDay(new Date(Date.now() - 6 * 86400_000));
    for (const [day, seconds] of Object.entries(store || {})) if (day >= oldest && Number(seconds) >= 1) enqueue(day, Number(seconds));
    localStorage.removeItem(LEGACY_KEY);
  } catch { /* Повреждённую запись просто пропускаем. */ }
}

async function sync() {
  if (!syncEnabled || syncing) return;
  syncing = true;
  window.clearTimeout(retryTimer);
  try {
    for (;;) {
      const entries = readOutbox();
      const next = entries[0];
      if (!next) break;
      // С этого момента запись неизменна: повтор с тем же command_id должен совпадать по содержимому.
      if (!next.locked) { next.locked = true; writeOutbox(entries); }
      try {
        const result = await api('practice/reading-time', 'POST', {command_id: next.id, day: next.day, seconds: next.seconds});
        serverDays = {...serverDays, [result.day]: Number(result.seconds) || 0};
      } catch (error) {
        const status = (error as {status?: number}).status;
        // 4xx (вне окна дней, чужой command_id) повтором не исправить; сеть и 5xx — повторим позже.
        if (status === undefined || status >= 500 || status === 401 || status === 429) {
          retryTimer = window.setTimeout(() => void sync(), RETRY_MS);
          break;
        }
      }
      writeOutbox(readOutbox().filter(e => e.id !== next.id));
      changed();
    }
  } finally {
    syncing = false;
  }
}

/** Подключает серверный учёт после входа: часовой пояс планировщика, загрузка итогов, отправка очереди. */
export function configureReadingSync(options: {timezone?: string; enabled: boolean}) {
  if (options.timezone && options.timezone !== timezone) {
    timezone = options.timezone;
    changed();
  }
  if (!options.enabled) {
    syncEnabled = false;
    return;
  }
  if (syncEnabled) return;
  syncEnabled = true;
  migrateLegacy();
  window.addEventListener('online', () => void sync());
  void api('practice/reading-time?days=120').then(data => {
    serverDays = data?.days && typeof data.days === 'object' ? data.days : {};
    changed();
  }).catch(() => { /* Без итогов шкала покажет только локальную очередь; повторим при следующем входе. */ }).finally(() => void sync());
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
  enqueue(studyDay(), pendingMs / 1000);
  pendingMs = 0;
  changed();
  void sync();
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

/** Секунды чтения по учебным дням: подтверждённые сервером плюс ещё не доставленные. */
export function readingSecondsByDay(): Record<string, number> {
  const days: Record<string, number> = {...serverDays};
  for (const entry of readOutbox()) days[entry.day] = Math.min(86400, (days[entry.day] || 0) + entry.seconds);
  return days;
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** Перерисовка при обновлении учёта чтения. */
export function useReadingVersion() {
  return useSyncExternalStore(subscribe, () => version);
}

/** Норма, выбранная до серверного хранения (в этом браузере); после переноса ключ удаляется. */
export function takeLegacyFocusNorm(): number | null {
  try {
    const raw = localStorage.getItem(LEGACY_NORM_KEY);
    if (raw === null) return null;
    localStorage.removeItem(LEGACY_NORM_KEY);
    const value = Number(raw);
    return (FOCUS_NORM_OPTIONS as readonly number[]).includes(value) ? value : null;
  } catch {return null;}
}

export function focusNormOf(settings?: {weekly_focus_hours?: number} | null): number {
  const value = Number(settings?.weekly_focus_hours);
  return (FOCUS_NORM_OPTIONS as readonly number[]).includes(value) ? value : DEFAULT_FOCUS_NORM_HOURS;
}
