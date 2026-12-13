// Уровни анимации экрана: полное / лёгкое / без анимации; смену листа между экранами делает волна (transition.ts) (PRINCIPLES.md, «Уровни и правило частоты»).
// Чем чаще действие, тем меньше движения. Хранилище — только удобство: при недоступном storage работаем по памяти вкладки.
import {reducedMotion} from './engine';

export type MotionLevel = 'full' | 'light' | 'none';

const SESSION_SEEN = 'crucible-motion-seen';
const FAST_NAV_MS = 1000;

let lastScreenAt = 0;
let lastPopAt = 0;
const memorySeen = new Set<string>();
const memoryLocal = new Map<string, string>();

if (typeof window !== 'undefined') window.addEventListener('popstate', () => {lastPopAt = performance.now();}, true);

function readSeen(): Set<string> {
  try {return new Set(JSON.parse(sessionStorage.getItem(SESSION_SEEN) || '[]'));} catch {return new Set(memorySeen);}
}
function markSeen(key: string) {
  memorySeen.add(key);
  try {sessionStorage.setItem(SESSION_SEEN, JSON.stringify([...readSeen(), key].slice(-400)));} catch { /* только память вкладки */ }
}
function localGet(key: string) {
  try {return localStorage.getItem(key);} catch {return memoryLocal.get(key) ?? null;}
}
function localSet(key: string, value: string) {
  memoryLocal.set(key, value);
  try {localStorage.setItem(key, value);} catch { /* только память вкладки */ }
}

/** Правило полного варианта: «раз в день» хранит дату, «раз на объект» — список уже открытых объектов. */
export type FullPolicy = {kind: 'daily'; storageKey: string} | {kind: 'once'; storageKey: string; id: string} | {kind: 'session'}
  /** Полное при каждом входе с другого экрана и при первом открытии листа (id) в сессии; переход на уже открывавшийся лист — лёгкое. */
  | {kind: 'entry'; id: string};

function localDay() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function fullDue(policy: Exclude<FullPolicy, {kind: 'entry'}>, seenKey: string, seen: Set<string>): boolean {
  if (policy.kind === 'daily') return localGet(policy.storageKey) !== localDay();
  if (policy.kind === 'once') {
    try {return !(JSON.parse(localGet(policy.storageKey) || '[]') as string[]).includes(policy.id);} catch {return true;}
  }
  return !seen.has(seenKey);
}

/** Положено ли сейчас полное по правилу (без отметки входа): чертёж загрузки решает заранее, до данных. */
export function fullWouldPlay(seenKey: string, policy: FullPolicy): boolean {
  const seen = readSeen();
  if (policy.kind === 'entry') return true;
  return fullDue(policy, seenKey, seen);
}

/** Переход, после которого сцене не положено ничего: «Назад»/«Вперёд», а для правил кроме 'entry' — и быстрая навигация. Чертёж при нём не нужен. */
export function navQuiet(policy: FullPolicy): boolean {
  const now = performance.now();
  if (reducedMotion() || now - lastPopAt < 400) return true;
  return policy.kind !== 'entry' && lastScreenAt > 0 && now - lastScreenAt < FAST_NAV_MS;
}

function markFull(policy: Exclude<FullPolicy, {kind: 'entry'}>) {
  if (policy.kind === 'daily') localSet(policy.storageKey, localDay());
  else if (policy.kind === 'once') {
    let ids: string[] = [];
    try {ids = JSON.parse(localGet(policy.storageKey) || '[]');} catch { /* начнём заново */ }
    localSet(policy.storageKey, JSON.stringify([...ids.filter(x => x !== policy.id), policy.id].slice(-500)));
  }
}

/** Решает уровень для входа на экран и сразу отмечает вход. entering — пришли с другого экрана (для правила 'entry'). */
export function decideLevel(seenKey: string, policy: FullPolicy, entering = false): MotionLevel {
  const now = performance.now(), fast = lastScreenAt > 0 && now - lastScreenAt < FAST_NAV_MS, history = now - lastPopAt < 400;
  lastScreenAt = now;
  const seen = readSeen();
  markSeen(seenKey);
  if (policy.kind === 'entry') {
    const sheet = 'entry:' + policy.id, first = !seen.has(sheet);
    markSeen(sheet);
    if (reducedMotion() || history) return 'none';
    if (entering || first) return 'full';
    return fast ? 'none' : 'light';
  }
  if (reducedMotion() || history || fast) return 'none';
  if (fullDue(policy, seenKey, seen)) {markFull(policy); return 'full';}
  return 'light';
}
