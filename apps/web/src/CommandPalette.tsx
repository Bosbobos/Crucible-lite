import {useEffect, useMemo, useRef, useState} from 'react';
import {MathText} from './MarkdownView';
import type {ErrorNote} from './ErrorLog';
import type {TheoryNote} from './TheoryNotesModel';
import {isSideQuestTopic} from './SideQuestsModel';

import type {CatalogProblem, CatalogTopic} from './domainTypes';

type PaletteGroup = 'Переход' | 'Недавнее' | 'Задача' | 'Теория' | 'Сайд-квест' | 'Помета' | 'Ошибка';

type PaletteItem = {
  id: string;
  group: PaletteGroup;
  title: string;
  subtitle: string;
  run: () => void;
};

/** Быстрая команда палитры: разделы и частые действия. */
export type PaletteCommand = {
  id: string;
  title: string;
  subtitle: string;
  keywords?: string;
  run: () => void;
};

const RECENT_KEY = 'crucible-palette-recent';
function readRecent(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string').slice(0, 8) : [];
  } catch {return [];}
}
function rememberRecent(id: string) {
  if (id.startsWith('cmd:')) return;
  try {localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...readRecent().filter(x => x !== id)].slice(0, 8)));} catch { /* Недавнее — удобство. */ }
}

/** Совпадение в начале ID или слова ранжируется выше, чем совпадение в середине. */
function score(hay: string, q: string) {
  const at = hay.indexOf(q);
  if (at < 0) return -1;
  if (at === 0) return 3;
  return /[\s·.:_-]/.test(hay[at - 1]) ? 2 : 1;
}

// На широком запросе каждая группа получает свою квоту: задачи не вытесняют теорию, пометы и команды.
const QUOTA: Record<Exclude<PaletteGroup, 'Недавнее'>, number> = {'Переход': 4, 'Задача': 6, 'Теория': 5, 'Сайд-квест': 3, 'Помета': 3, 'Ошибка': 3};

export function CommandPalette({
  open,
  onClose,
  problems,
  topics,
  theoryNotes,
  errorNotes,
  commands = [],
  onOpenProblem,
  onOpenTopic,
  onOpenTheoryNote,
  onOpenAttempt,
}: {
  open: boolean;
  onClose: () => void;
  problems: CatalogProblem[];
  topics: CatalogTopic[];
  theoryNotes: TheoryNote[];
  errorNotes: ErrorNote[];
  commands?: PaletteCommand[];
  onOpenProblem: (problem: CatalogProblem) => void;
  onOpenTopic: (topic: CatalogTopic) => void;
  onOpenTheoryNote: (note: TheoryNote) => void;
  onOpenAttempt: (attemptId: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [recent, setRecent] = useState<string[]>(readRecent);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setQuery('');
      setCursor(0);
      setRecent(readRecent());
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const pick = (id: string, run: () => void) => () => { rememberRecent(id); onClose(); run(); };
    const all: (PaletteItem & {hay: string})[] = [];
    for (const c of commands) {
      all.push({id: 'cmd:' + c.id, group: 'Переход', title: c.title, subtitle: c.subtitle, hay: `${c.title} ${c.keywords || ''}`.toLowerCase(), run: pick('cmd:' + c.id, c.run)});
    }
    for (const p of problems) {
      const id = 'prob:' + p.id;
      all.push({id, group: 'Задача', title: `${p.id} · ${p.title || p.id}`, subtitle: `уровень ${p.level || '—'}${p.skill_title ? ' · ' + p.skill_title : ''}`,
        hay: `${p.id} ${p.title || ''} ${p.primary_skill_id || ''} ${p.skill_title || ''}`.toLowerCase(), run: pick(id, () => onOpenProblem(p))});
    }
    for (const t of topics) {
      const id = 'topic:' + t.id;
      all.push({id, group: isSideQuestTopic(t) ? 'Сайд-квест' : 'Теория', title: t.title || t.id, subtitle: isSideQuestTopic(t) ? 'Сайд-квест' : 'Трактат',
        hay: `${t.id} ${t.title || ''} ${(t.skill_ids || []).join(' ')}`.toLowerCase(), run: pick(id, () => onOpenTopic(t))});
    }
    for (const n of theoryNotes) {
      const id = 'tnote:' + n.id;
      all.push({id, group: 'Помета', title: n.note || n.quote || n.chapter_title || 'Помета на полях', subtitle: n.chapter_title || n.topic_id,
        hay: `${n.topic_id} ${n.chapter_title} ${n.quote} ${n.note}`.toLowerCase(), run: pick(id, () => onOpenTheoryNote(n))});
    }
    for (const err of errorNotes) {
      const id = 'err:' + err.id;
      all.push({id, group: 'Ошибка', title: err.rule_text || err.problem_id, subtitle: `${err.problem_id} · ${err.status === 'open' ? 'открыта' : 'закрыта'}`,
        hay: `${err.problem_id} ${err.skill_id} ${err.rule_text} ${err.error_tag || ''}`.toLowerCase(), run: pick(id, () => onOpenAttempt(err.attempt_id))});
    }
    if (!q) {
      // Пустой запрос: недавнее и команды, без простыни из всех задач.
      const byId = new Map(all.map(item => [item.id, item]));
      const recentItems = recent.map(id => byId.get(id)).filter((x): x is PaletteItem & {hay: string} => !!x).slice(0, 5).map(item => ({...item, group: 'Недавнее' as const}));
      return [...recentItems, ...all.filter(item => item.group === 'Переход')];
    }
    const scored = all.map(item => ({item, s: score(item.hay, q)})).filter(x => x.s >= 0);
    const out: PaletteItem[] = [];
    for (const group of Object.keys(QUOTA) as (keyof typeof QUOTA)[]) {
      out.push(...scored.filter(x => x.item.group === group).sort((a, b) => b.s - a.s).slice(0, QUOTA[group]).map(x => x.item));
    }
    return out;
  }, [query, recent, commands, problems, topics, theoryNotes, errorNotes, onClose, onOpenProblem, onOpenTopic, onOpenTheoryNote, onOpenAttempt]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  function onKeyDown(event: React.KeyboardEvent) {
    if (!items.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setCursor(prev => (prev + 1) % items.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setCursor(prev => (prev - 1 + items.length) % items.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      items[cursor]?.run();
    }
  }

  return <dialog
    ref={dialogRef}
    className="confirm-dialog command-palette"
    aria-label="Быстрый поиск по Crucible"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}
  >
    <div className="palette-head">
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={event => setQuery(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Поиск и переходы: задача, тема, помета, «контест», «настройки»…"
        aria-label="Поиск по задачам, теории, пометам и ошибкам"
      />
      <button type="button" className="dialog-close" aria-label="Закрыть поиск" onClick={onClose}>×</button>
    </div>
    <div className="palette-results" role="listbox" aria-label="Результаты поиска">
      {items.length === 0 ? (
        <p className="muted palette-empty">Ничего не найдено. Попробуйте ID задачи (например, P-049), название темы или раздела.</p>
      ) : (
        items.map((item, idx) => (
          <button
            type="button"
            role="option"
            aria-selected={idx === cursor}
            className={'palette-item' + (idx === cursor ? ' active' : '')}
            key={item.id}
            onClick={item.run}
          >
            <span className="palette-kind">{item.group}</span>
            <div className="palette-text">
              <strong><MathText text={item.title} inline/></strong>
              <small><MathText text={item.subtitle} inline/></small>
            </div>
            <span aria-hidden="true">→</span>
          </button>
        ))
      )}
    </div>
    <div className="palette-foot">
      <span><kbd>↑</kbd> <kbd>↓</kbd> выбор</span>
      <span><kbd>Enter</kbd> открыть</span>
      <span><kbd>Esc</kbd> закрыть</span>
    </div>
  </dialog>;
}
