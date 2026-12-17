// Журнал ошибок экрана «Разбор»: листы-ловушки с правилом на будущее и условием задачи по клику.
import {useEffect, useState} from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {api} from './api';
import type {AttemptHistoryItem} from './domainTypes';
import {ChoiceButtons} from './Choice';
import {discipline} from './disciplines';
import {MathText} from './MarkdownView';

export type ErrorTagId =
  | 'wrong_method'
  | 'theory_gap'
  | 'missing_step'
  | 'careless'
  | 'misread'
  | 'edge_case'
  | 'off_by_one'
  | 'complexity_tle';

export const ERROR_TAG_LABELS: Record<ErrorTagId, string> = {
  wrong_method: 'Не выбрал метод',
  theory_gap: 'Забыл формулу / условие',
  missing_step: 'Пропустил шаг / случай',
  careless: 'Арифметика / невнимательность',
  misread: 'Не понял условие',
  edge_case: 'Краевой случай',
  off_by_one: 'Ошибка на ±1 / границы',
  complexity_tle: 'Сложность / TLE',
};

export type ErrorNote = {
  id: string;
  attempt_id: string;
  problem_id: string;
  skill_id: string;
  section: string;
  error_tag: ErrorTagId | null;
  rule_text: string;
  status: 'open' | 'closed';
  created_at: string;
  closed_at: string | null;
  closed_by_attempt_id: string | null;
  revision: number;
};

export type ErrorSummary = {
  days: number;
  by_tag: Record<ErrorTagId, number>;
  untagged: number;
  total: number;
};

/** CSS-переменные цвета дисциплины для полосы, кромки и сигила. */
export function disciplineStyle(section?: string): CSSProperties {
  const key = discipline(section).key;
  return {'--da': `var(--disc-${key}-a)`, '--db': `var(--disc-${key}-b)`} as CSSProperties;
}

export function Sigil({section, small = false}: {section?: string; small?: boolean}) {
  return <span className={'rv-sigil' + (small ? ' is-small' : '')} style={disciplineStyle(section)} aria-hidden="true">
    <i/><b>{discipline(section).code}</b>
  </span>;
}

/** Фильтр по разделу: сигилы дисциплин прямо на странице, без выпадающего списка. */
export function SectionFilter({value, ids, sections, onChange}: {
  value: string; ids: string[]; sections: Record<string, string>; onChange: (value: string) => void;
}) {
  if (ids.length < 2) return null;
  return <ChoiceButtons
    label="Раздел"
    className="rv-filter rv-filter-sections"
    value={value}
    onChange={onChange}
    options={[
      {value: '', label: 'Все'},
      ...ids.map(id => ({value: id, label: <><Sigil section={id} small/>{sections[id] || id}</>})),
    ]}
  />;
}

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('ru-RU', {day: 'numeric', month: 'short'});

function ageLabel(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return days <= 0 ? 'сегодня' : days === 1 ? 'вчера' : `${days} дн`;
}

type StatementState = {status: 'loading'} | {status: 'ready'; text: string} | {status: 'error'};

export function ErrorLog({
  notes,
  summary,
  loading,
  busy,
  section,
  status,
  sections,
  attempts,
  aside,
  onSection,
  onStatus,
  onOpenAttempt,
  onUpdate,
}: {
  notes: ErrorNote[];
  summary: ErrorSummary | null;
  loading: boolean;
  busy: boolean;
  section: string;
  status: string;
  sections: Record<string, string>;
  attempts: AttemptHistoryItem[];
  aside?: ReactNode;
  onSection: (value: string) => void;
  onStatus: (value: string) => void;
  onOpenAttempt: (attemptId: string) => void;
  onUpdate: (note: ErrorNote, patch: {rule_text?: string; status?: 'open' | 'closed'}) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftRule, setDraftRule] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openStatements, setOpenStatements] = useState<Set<string>>(new Set());
  const [statements, setStatements] = useState<Record<string, StatementState>>({});

  const visible = notes.filter(note =>
    (!section || note.section === section) && (status === 'all' || note.status === status),
  );
  const openVisible = visible.filter(note => note.status === 'open');
  const currentId = openVisible.some(note => note.id === selectedId) ? selectedId : openVisible[0]?.id ?? null;
  const attemptById = new Map(attempts.map(a => [a.id, a]));
  const sectionIds = Object.keys(sections).filter(id => notes.some(note => note.section === id));

  useEffect(() => {
    if (editingId && !notes.some(note => note.id === editingId)) setEditingId(null);
  }, [notes, editingId]);

  function toggleStatement(note: ErrorNote) {
    const next = new Set(openStatements);
    if (next.has(note.id)) next.delete(note.id);
    else {
      next.add(note.id);
      const cached = statements[note.attempt_id];
      if (!cached || cached.status === 'error') {
        setStatements(prev => ({...prev, [note.attempt_id]: {status: 'loading'}}));
        api('practice/attempts/' + encodeURIComponent(note.attempt_id))
          .then(attempt => setStatements(prev => ({...prev, [note.attempt_id]: {status: 'ready', text: attempt?.problem?.statement || ''}})))
          .catch(() => setStatements(prev => ({...prev, [note.attempt_id]: {status: 'error'}})));
      }
    }
    setOpenStatements(next);
  }

  const byTag = summary?.by_tag || ({} as Record<ErrorTagId, number>);
  const tagRows = (Object.entries(ERROR_TAG_LABELS) as [ErrorTagId, string][])
    .map(([tag, label]) => ({tag, label, count: byTag[tag] || 0}))
    .sort((a, b) => b.count - a.count);
  const maxTag = Math.max(1, ...tagRows.map(row => row.count));

  return <section className="rv-grid" aria-label="Журнал ошибок">
    <div className="rv-list">
      <div className="rv-filters">
        <ChoiceButtons
          label="Статус"
          className="rv-filter"
          value={status}
          onChange={onStatus}
          options={[
            {value: 'open', label: 'Открытые'},
            {value: 'closed', label: 'Закрытые'},
            {value: 'all', label: 'Все'},
          ]}
        />
        <SectionFilter value={section} ids={sectionIds} sections={sections} onChange={onSection}/>
      </div>

      {loading && notes.length === 0 && <p className="rv-empty" role="status" aria-busy="true">Загрузка журнала ошибок…</p>}
      {!loading && visible.length === 0 && <section className="rv-sheet rv-empty">
        {notes.length === 0
          ? 'Записей об ошибках пока нет. Они появляются после сверки, если отметить тип ошибки или правило на будущее.'
          : 'По выбранным фильтрам записей нет.'}
      </section>}

      {visible.map(note => {
        const isEditing = editingId === note.id;
        const isCurrent = note.id === currentId;
        const attempt = attemptById.get(note.attempt_id);
        const statementOpen = openStatements.has(note.id);
        const statement = statements[note.attempt_id];
        const statusLabel = note.status === 'open'
          ? `${isCurrent ? '✦ ' : ''}Открыта · ${ageLabel(note.created_at)}`
          : `✓ Закрыта${note.closed_by_attempt_id ? ' повтором' : ' вручную'}`;
        return <article
          key={note.id}
          className={'rv-sheet rv-card rv-note is-' + note.status + (isCurrent ? ' is-current' : '')}
          style={disciplineStyle(note.section)}
          aria-label={`${note.problem_id} · ${note.status === 'open' ? 'открыта' : 'закрыта'}`}
          onClick={event => {
            if (note.status === 'open' && !(event.target as HTMLElement).closest('button,textarea,a')) setSelectedId(note.id);
          }}
        >
          <span className="rv-corner" aria-hidden="true"/>
          <header className="rv-card-head">
            <Sigil section={note.section}/>
            <span className="rv-brow">{sections[note.section] || note.section || 'Раздел'} · {note.skill_id} · {note.problem_id}</span>
            <span className={'rv-status' + (note.status === 'closed' ? ' is-ok' : '')}>{statusLabel}</span>
          </header>
          <h3 className="rv-task">{attempt?.title ? <MathText text={attempt.title} inline/> : note.problem_id}</h3>
          {note.error_tag && <div className="rv-tag">{ERROR_TAG_LABELS[note.error_tag]}</div>}

          {isEditing ? <label className="rv-rule-edit">
            <span className="rv-rule-label">Правило на будущее</span>
            <textarea
              value={draftRule}
              autoFocus
              onChange={event => setDraftRule(event.target.value)}
              placeholder="Короткое правило, которое нужно вспомнить в следующий раз"
            />
          </label> : <div className={'rv-rule' + (note.rule_text ? '' : ' is-empty')}>
            <span className="rv-rule-label">Правило на будущее</span>
            {note.rule_text ? <MathText text={note.rule_text}/> : <p>Правило не сформулировано.</p>}
          </div>}

          {statementOpen && <div className="rv-statement" aria-live="polite">
            <span className="rv-rule-label">Условие задачи</span>
            {!statement || statement.status === 'loading' ? <p className="rv-muted">Загрузка условия…</p>
              : statement.status === 'error' ? <p className="rv-muted">Не удалось загрузить условие. Попробуйте ещё раз.</p>
              : statement.text ? <MathText text={statement.text}/> : <p className="rv-muted">Условие в попытке не сохранено.</p>}
          </div>}

          <footer className="rv-actions">
            {isEditing ? <>
              <button
                type="button"
                className="rv-secondary"
                disabled={busy}
                onClick={() => void onUpdate(note, {rule_text: draftRule}).then(() => setEditingId(null))}
              >Сохранить</button>
              <button type="button" className="rv-link is-quiet" onClick={() => setEditingId(null)}>Отмена</button>
            </> : <>
              <button type="button" className={isCurrent ? 'rv-primary' : 'rv-link'} onClick={() => onOpenAttempt(note.attempt_id)}>Открыть попытку →</button>
              <button type="button" className="rv-link is-quiet" aria-expanded={statementOpen} onClick={() => toggleStatement(note)}>
                {statementOpen ? 'Скрыть условие' : 'Условие задачи'}
              </button>
              <button type="button" className="rv-link is-quiet" onClick={() => {setEditingId(note.id); setDraftRule(note.rule_text);}}>
                {note.rule_text ? 'Изменить правило' : 'Сформулировать правило'}
              </button>
              <button
                type="button"
                className="rv-link is-quiet"
                disabled={busy}
                onClick={() => void onUpdate(note, {status: note.status === 'open' ? 'closed' : 'open'})}
              >{note.status === 'open' ? 'Закрыть вручную' : 'Вернуть в открытые'}</button>
            </>}
            <span className="rv-meta">
              Создана {shortDate(note.created_at)}{note.closed_at ? ` · закрыта ${shortDate(note.closed_at)}` : ''}
            </span>
          </footer>
        </article>;
      })}
    </div>

    <aside className="rv-side">
      {summary && <section className="rv-sheet rv-panel" aria-labelledby="rv-patterns">
        <header className="rv-panel-head">
          <h2 id="rv-patterns">Паттерны</h2>
          <span>{summary.total} записей · {summary.days} дн</span>
        </header>
        <div className="rv-patterns">
          {tagRows.map(row => <div key={row.tag} className={'rv-pattern' + (row.count ? '' : ' is-zero')}>
            <span>{ERROR_TAG_LABELS[row.tag]}</span>
            <b>{row.count}</b>
            <Segments total={maxTag} filled={row.count} thin/>
          </div>)}
        </div>
        <p className="rv-side-note">Записи закрываются, когда вы избегаете той же ловушки в следующей задаче навыка.</p>
      </section>}
      {aside}
    </aside>
  </section>;
}

/** Сегментированная шкала: число сегментов — норма, но не больше 12. */
export function Segments({total, filled, thin = false}: {total: number; filled: number; thin?: boolean}) {
  const n = Math.max(1, Math.min(12, total));
  const lit = total > 0 ? Math.round(Math.min(filled, total) / total * n) : 0;
  return <span className={'rv-seg' + (thin ? ' is-thin' : '')} aria-hidden="true">
    {Array.from({length: n}, (_, i) => <i key={i} className={i < lit ? 'is-on' : ''}/>)}
  </span>;
}
