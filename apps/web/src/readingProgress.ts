// Прогресс чтения трактатов и размер шрифта читалки — в localStorage этого браузера.
const PROGRESS_KEY = 'crucible-reading-progress';
const FONT_KEY = 'crucible-reader-font';

type Store = Record<string, number[]>;

function read(): Store {
  try {
    const value = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {return {};}
}

export function readChapters(key: string): Set<number> {
  return new Set((read()[key] || []).filter(n => Number.isInteger(n)));
}

export function markChapterRead(key: string, chapter: number): Set<number> {
  const store = read();
  const next = new Set(store[key] || []);
  if (!next.has(chapter)) {
    next.add(chapter);
    store[key] = [...next].sort((a, b) => a - b);
    try {localStorage.setItem(PROGRESS_KEY, JSON.stringify(store));} catch { /* Прогресс — удобство. */ }
  }
  return next;
}

export function readFontSize(fallback: number): number {
  try {
    const value = Number(localStorage.getItem(FONT_KEY));
    return value >= 17 && value <= 23 ? value : fallback;
  } catch {return fallback;}
}

export function writeFontSize(value: number) {
  try {localStorage.setItem(FONT_KEY, String(value));} catch { /* Удобство. */ }
}
