// Уровни анимации экрана (PRINCIPLES.md, «Уровни и правило частоты»), решение владельца 2026-12-13:
// полное — первый вход на «Сегодня» за день, первое за сессию открытие листа задачи или теории,
// и любой экран, который ещё грузится (сцена играет поверх чертежа, boot.ts); иначе — короткое:
// при смене экрана это сама смена листа (switch.ts), внутри экрана — лёгкая сцена.
// Хранилище — только удобство: при недоступном storage работаем по памяти вкладки.
import {reducedMotion} from './engine';

export type MotionLevel = 'full' | 'light' | 'none';

const memoryLocal = new Map<string, string>();
const SHEETS_SEEN = 'crucible-motion-sheets';
const memorySheets = new Set<string>();

function localGet(key: string) {
  try {return localStorage.getItem(key);} catch {return memoryLocal.get(key) ?? null;}
}
function localSet(key: string, value: string) {
  memoryLocal.set(key, value);
  try {localStorage.setItem(key, value);} catch { /* только память вкладки */ }
}
/** Листы задач и теории, уже открывавшиеся в этой сессии (вкладке). */
function sheetsSeen(): Set<string> {
  try {return new Set([...memorySheets, ...JSON.parse(sessionStorage.getItem(SHEETS_SEEN) || '[]')]);} catch {return new Set(memorySheets);}
}
function markSheet(id: string) {
  memorySheets.add(id);
  try {sessionStorage.setItem(SHEETS_SEEN, JSON.stringify([...sheetsSeen()].slice(-500)));} catch { /* только память вкладки */ }
}

/** Когда экрану положено полное без загрузки: 'daily' — первый вход за день, 'entry' — лист (id) ещё не открывался в сессии
 * (возврат на него, чередование задачи и её теории, смена главы — короткое),
 * 'load' — только пока экран грузится. */
export type FullPolicy = {kind: 'daily'; storageKey: string} | {kind: 'entry'; id: string} | {kind: 'load'};

function localDay() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Положено ли полное по правилу (без отметки): чертёж решает заранее, до данных. */
export function fullDue(policy: FullPolicy): boolean {
  if (policy.kind === 'daily') return localGet(policy.storageKey) !== localDay();
  if (policy.kind === 'entry') return !sheetsSeen().has(policy.id);
  return false;
}

/** Решает уровень для входа на экран и отмечает его. loading — экран открывается под чертежом загрузки. */
export function decideLevel(policy: FullPolicy, loading: boolean): MotionLevel {
  const full = fullDue(policy) || loading;
  if (policy.kind === 'entry') markSheet(policy.id);
  if (reducedMotion()) return 'none';
  if (full && policy.kind === 'daily') localSet(policy.storageKey, localDay());
  return full ? 'full' : 'light';
}
