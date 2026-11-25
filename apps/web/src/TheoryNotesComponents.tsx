import {useEffect, useRef, useState} from 'react';
import {MathText} from './MarkdownView';
import {formatNoteDate, hasNoteComment, noteTones, toneById} from './TheoryNotesModel';
import type {NoteTone, TheoryNote} from './TheoryNotesModel';

export function TonePicker({
  value,
  onChange,
  compact = false,
  label = 'Тон чернил',
}: {
  value: NoteTone;
  onChange: (tone: NoteTone) => void;
  compact?: boolean;
  label?: string;
}) {
  return (
    <div className={'tone-picker' + (compact ? ' tone-picker-compact' : '')} role="radiogroup" aria-label={label}>
      {noteTones.map(tone => (
        <button
          key={tone.id}
          type="button"
          role="radio"
          aria-checked={value === tone.id}
          aria-label={compact ? `${tone.label} — ${tone.meaning}` : tone.label}
          title={`${tone.label} · ${tone.meaning}`}
          className={'tone-option' + (value === tone.id ? ' selected' : '')}
          data-tone={tone.id}
          onMouseDown={event => {
            if (compact) event.preventDefault();
          }}
          onClick={() => onChange(tone.id)}
        >
          <span className="tone-swatch" aria-hidden="true" />
          {!compact && <span className="tone-label">{tone.label}</span>}
        </button>
      ))}
    </div>
  );
}

export function TheoryNoteCard({
  note,
  chapterLabel,
  active = false,
  unanchored = false,
  busy = false,
  jumpLabel,
  onJump,
  onSave,
  onDelete,
  autoEdit = false,
}: {
  note: TheoryNote;
  chapterLabel?: string;
  active?: boolean;
  unanchored?: boolean;
  busy?: boolean;
  jumpLabel?: string;
  onJump?: () => void;
  onSave: (patch: {note: string; tone: NoteTone}) => Promise<void>;
  onDelete: () => Promise<void>;
  autoEdit?: boolean;
}) {
  const [editing, setEditing] = useState(autoEdit);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [draftNote, setDraftNote] = useState(note.note);
  const [draftTone, setDraftTone] = useState<NoteTone>(note.tone);
  const [localError, setLocalError] = useState('');
  const cardRef = useRef<HTMLElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!editing) {
      setDraftNote(note.note);
      setDraftTone(note.tone);
    }
  }, [note.note, note.tone, editing]);

  useEffect(() => {
    if (active && cardRef.current) {
      cardRef.current.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'nearest',
      });
    }
  }, [active]);

  useEffect(() => {
    if (editing) {
      textareaRef.current?.focus();
    }
  }, [editing]);

  const commented = hasNoteComment(note);
  const toneInfo = toneById[note.tone] || toneById.gold;

  async function handleSave() {
    setLocalError('');
    try {
      await onSave({note: draftNote, tone: draftTone});
      setEditing(false);
    } catch (err) {
      setLocalError((err as Error).message || 'Не удалось сохранить помету');
    }
  }

  async function handleDelete() {
    setLocalError('');
    try {
      await onDelete();
    } catch (err) {
      setLocalError((err as Error).message || 'Не удалось удалить помету');
      setConfirmingDelete(false);
    }
  }

  return (
    <article
      ref={cardRef}
      className={'marginalia-card' + (active ? ' is-active' : '') + (commented ? ' has-comment' : ' is-highlight-only')}
      data-tone={note.tone}
      data-note-card-id={note.id}
    >
      <header className="marginalia-card-head">
        <div className="marginalia-card-meta">
          <span className="marginalia-tone-dot" data-tone={note.tone} title={toneInfo.label} aria-hidden="true" />
          <span className="marginalia-scope-tag">
            {note.scope === 'phrase' ? (commented ? 'Заметка к фразе' : 'Выделение фразы') : (commented ? 'Заметка к странице' : 'Отметка страницы')}
          </span>
          {chapterLabel && <span className="marginalia-chapter-ref"><MathText text={chapterLabel} inline /></span>}
        </div>
        <time className="marginalia-date" dateTime={note.updated_at}>{formatNoteDate(note.updated_at)}</time>
      </header>

      {note.scope === 'phrase' && note.quote && (
        <blockquote
          className={'marginalia-quote' + (onJump ? ' is-clickable' : '')}
          onClick={onJump}
          title={onJump ? 'Перейти к фразе в трактате' : undefined}
        >
          <MathText text={note.quote} inline />
        </blockquote>
      )}

      {unanchored && (
        <p className="marginalia-unanchored">Фраза относится к прежней редакции текста и сохранена на полях.</p>
      )}

      {editing ? (
        <div
          className="marginalia-editor"
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.stopPropagation();
              setEditing(false);
              setDraftNote(note.note);
              setDraftTone(note.tone);
            }
          }}
        >
          <TonePicker value={draftTone} onChange={setDraftTone} label="Изменить тон чернил" />
          <label className="marginalia-field">
            <span>Текст заметки</span>
            <textarea
              ref={textareaRef}
              value={draftNote}
              onChange={event => setDraftNote(event.target.value)}
              placeholder="Пояснение, вывод или формула $...$. Оставьте пустым, чтобы сохранить только выделение."
              rows={3}
            />
          </label>
          {localError && <p className="marginalia-error" role="alert">{localError}</p>}
          <div className="marginalia-actions">
            <button type="button" className="primary" disabled={busy} onClick={() => void handleSave()}>
              Сохранить
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setDraftNote(note.note);
                setDraftTone(note.tone);
                setLocalError('');
              }}
            >
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <>
          {commented ? (
            <div className="marginalia-body"><MathText text={note.note} /></div>
          ) : (
            <p className="marginalia-empty-comment">Выделено без комментария</p>
          )}
          {localError && <p className="marginalia-error" role="alert">{localError}</p>}
          <footer className="marginalia-card-actions">
            {onJump && (
              <button type="button" className="text-button marginalia-jump" onClick={onJump}>
                {jumpLabel || 'К месту ↗'}
              </button>
            )}
            <button
              type="button"
              className="text-button"
              disabled={busy}
              onClick={() => {
                setConfirmingDelete(false);
                setEditing(true);
              }}
            >
              {commented ? 'Изменить' : 'Добавить заметку'}
            </button>
            {confirmingDelete ? (
              <span className="marginalia-confirm-delete">
                <span>Удалить?</span>
                <button type="button" className="text-button marginalia-danger" disabled={busy} onClick={() => void handleDelete()}>
                  Да
                </button>
                <button type="button" className="text-button" onClick={() => setConfirmingDelete(false)}>
                  Нет
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="text-button marginalia-delete-btn"
                disabled={busy}
                onClick={() => setConfirmingDelete(true)}
              >
                Удалить
              </button>
            )}
          </footer>
        </>
      )}
    </article>
  );
}
