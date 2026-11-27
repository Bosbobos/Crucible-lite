import {useEffect, useMemo, useRef, useState} from 'react';
import {MathText} from './MarkdownView';
import type {ErrorNote} from './ErrorLog';
import type {TheoryNote} from './TheoryNotesModel';
import {isSideQuestTopic} from './SideQuestsModel';

type Obj = Record<string, any>;

type PaletteItem = {
  id: string;
  group: 'Задача' | 'Теория' | 'Сайд-квест' | 'Помета' | 'Ошибка';
  title: string;
  subtitle: string;
  run: () => void;
};

export function CommandPalette({
  open,
  onClose,
  problems,
  topics,
  theoryNotes,
  errorNotes,
  onOpenProblem,
  onOpenTopic,
  onOpenTheoryNote,
  onOpenAttempt,
}: {
  open: boolean;
  onClose: () => void;
  problems: Obj[];
  topics: Obj[];
  theoryNotes: TheoryNote[];
  errorNotes: ErrorNote[];
  onOpenProblem: (problem: Obj) => void;
  onOpenTopic: (topic: Obj) => void;
  onOpenTheoryNote: (note: TheoryNote) => void;
  onOpenAttempt: (attemptId: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setQuery('');
      setCursor(0);
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const out: PaletteItem[] = [];

    for (const p of problems) {
      const hay = `${p.id} ${p.title || ''} ${p.primary_skill_id || ''} ${p.skill_title || ''}`.toLowerCase();
      if (!q || hay.includes(q)) {
        out.push({
          id: 'prob:' + p.id,
          group: 'Задача',
          title: `${p.id} · ${p.title || p.id}`,
          subtitle: `${p.primary_skill_id || ''} · уровень ${p.level || ''}`,
          run: () => { onClose(); onOpenProblem(p); },
        });
      }
      if (out.length >= 16) break;
    }

    for (const t of topics) {
      const hay = `${t.id} ${t.title || ''} ${(t.skill_ids || []).join(' ')}`.toLowerCase();
      if (!q || hay.includes(q)) {
        out.push({
          id: 'topic:' + t.id,
          group: isSideQuestTopic(t) ? 'Сайд-квест' : 'Теория',
          title: t.title || t.id,
          subtitle: t.id,
          run: () => { onClose(); onOpenTopic(t); },
        });
      }
      if (out.length >= 24) break;
    }

    for (const n of theoryNotes) {
      const hay = `${n.topic_id} ${n.chapter_title} ${n.quote} ${n.note}`.toLowerCase();
      if (!q || hay.includes(q)) {
        out.push({
          id: 'tnote:' + n.id,
          group: 'Помета',
          title: n.note || n.quote || n.chapter_title || 'Помета на полях',
          subtitle: `${n.topic_id} · ${n.chapter_title}`,
          run: () => { onClose(); onOpenTheoryNote(n); },
        });
      }
      if (out.length >= 30) break;
    }

    for (const err of errorNotes) {
      const hay = `${err.problem_id} ${err.skill_id} ${err.rule_text} ${err.error_tag || ''}`.toLowerCase();
      if (!q || hay.includes(q)) {
        out.push({
          id: 'err:' + err.id,
          group: 'Ошибка',
          title: err.rule_text || err.problem_id,
          subtitle: `${err.problem_id} · ${err.skill_id} · ${err.status === 'open' ? 'Открыта' : 'Закрыта'}`,
          run: () => { onClose(); onOpenAttempt(err.attempt_id); },
        });
      }
      if (out.length >= 36) break;
    }

    return out.slice(0, 18);
  }, [query, problems, topics, theoryNotes, errorNotes, onClose, onOpenProblem, onOpenTopic, onOpenTheoryNote, onOpenAttempt]);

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
        placeholder="Поиск: ID задачи, тема, формула, помета или ошибка…"
        aria-label="Поиск по задачам, теории, пометам и ошибкам"
      />
      <button type="button" className="dialog-close" aria-label="Закрыть поиск" onClick={onClose}>×</button>
    </div>
    <div className="palette-results" role="listbox" aria-label="Результаты поиска">
      {items.length === 0 ? (
        <p className="muted palette-empty">Ничего не найдено. Попробуйте ID задачи (например, P-049) или название темы.</p>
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
