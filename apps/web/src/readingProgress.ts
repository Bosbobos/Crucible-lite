// Прогресс чтения трактатов и настройки шрифта читалки — в localStorage этого браузера.
const PROGRESS_KEY = 'crucible-reading-progress';
const FONT_KEY = 'crucible-reader-font';
const FONT_FAMILY_KEY = 'crucible-reader-font-family';

export type ReaderFontId = 'onest' | 'montserrat' | 'inter' | 'helvetica' | 'roboto';

export interface ReaderFontOption {
  readonly id: ReaderFontId;
  readonly label: string;
  readonly stack: string;
}

export const READER_FONTS: readonly ReaderFontOption[] = [
  {id: 'onest', label: 'Onest', stack: '"Onest", system-ui, sans-serif'},
  {id: 'montserrat', label: 'Montserrat', stack: '"Montserrat", system-ui, sans-serif'},
  {id: 'inter', label: 'Inter', stack: '"Inter", system-ui, sans-serif'},
  {id: 'helvetica', label: 'Helvetica', stack: '"Helvetica Neue", Helvetica, Arial, sans-serif'},
  {id: 'roboto', label: 'Roboto', stack: '"Roboto", system-ui, sans-serif'},
];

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

export function readFontFamily(fallback: ReaderFontId = 'onest'): ReaderFontId {
  try {
    const value = localStorage.getItem(FONT_FAMILY_KEY);
    return READER_FONTS.some(font => font.id === value) ? (value as ReaderFontId) : fallback;
  } catch {return fallback;}
}

export function writeFontFamily(value: ReaderFontId) {
  try {localStorage.setItem(FONT_FAMILY_KEY, value);} catch { /* Удобство. */ }
}

export function readerFontStack(id: ReaderFontId): string {
  return (READER_FONTS.find(font => font.id === id) ?? READER_FONTS[0]).stack;
}
