import {useState} from 'react';
import {ChoiceButtons} from './Choice';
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

export function ErrorLog({
  notes,
  summary,
  loading,
  busy,
  section,
  status,
  sections,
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
  onSection: (value: string) => void;
  onStatus: (value: string) => void;
  onOpenAttempt: (attemptId: string) => void;
  onUpdate: (note: ErrorNote, patch: {rule_text?: string; status?: 'open' | 'closed'}) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftRule, setDraftRule] = useState('');

  const visible = notes.filter(note =>
    (!section || note.section === section) && (status === 'all' || note.status === status),
  );
  const sectionOptions = [
    {value: '', label: 'Все разделы'},
    ...Object.entries(sections)
      .filter(([id]) => notes.some(note => note.section === id))
      .map(([id, label]) => ({value: id, label})),
  ];

  return <section className="error-log-page">
    <div className="page-heading">
      <div>
        <h1>Журнал ошибок</h1>
        <p>Короткие правила по следам проверок. Закрываются, когда избежите той же ловушки в следующей задаче навыка.</p>
      </div>
    </div>

    {summary && <section className="card error-summary" aria-label="Сводка за 30 дней">
      <div className="section-heading">
        <h2>Паттерны за {summary.days} дней</h2>
        <span>{summary.total} записей</span>
      </div>
      <div className="error-summary-grid">
        {(Object.entries(ERROR_TAG_LABELS) as [ErrorTagId, string][]).map(([tag, label]) => (
          <div className="error-summary-chip" key={tag}>
            <span>{label}</span>
            <strong>{summary.by_tag[tag] || 0}</strong>
          </div>
        ))}
      </div>
    </section>}

    <div className="error-filters">
      <ChoiceButtons
        label="Статус"
        value={status}
        onChange={onStatus}
        options={[
          {value: 'open', label: 'Открытые'},
          {value: 'closed', label: 'Закрытые'},
          {value: 'all', label: 'Все'},
        ]}
      />
      {sectionOptions.length > 1 && (
        <ChoiceButtons label="Раздел" className="section-choices" value={section} onChange={onSection} options={sectionOptions}/>
      )}
    </div>

    {loading && <p role="status">Загрузка журнала ошибок…</p>}
    {!loading && visible.length === 0 && (
      <section className="card empty">
        {notes.length === 0
          ? 'Записей об ошибках пока нет. Они появляются после сверки, если отметить тип ошибки или правило на будущее.'
          : 'По выбранным фильтрам записей нет.'}
      </section>
    )}

    <div className="error-notes-list">
      {visible.map(note => {
        const isEditing = editingId === note.id;
        return <article className={'card error-note-card ' + note.status} key={note.id}>
          <div className="error-note-head">
            <div>
              <span className="eyebrow">
                {sections[note.section] || note.section || 'Раздел'} · {note.skill_id} · {note.problem_id}
              </span>
              {note.error_tag && <strong className="error-tag-pill">{ERROR_TAG_LABELS[note.error_tag]}</strong>}
            </div>
            <span className={'error-status-pill ' + note.status}>
              {note.status === 'open' ? 'Открыта' : 'Закрыта'}
            </span>
          </div>

          {isEditing ? (
            <div className="error-rule-edit">
              <label>
                Правило на будущее
                <input
                  value={draftRule}
                  onChange={event => setDraftRule(event.target.value)}
                  placeholder="Короткое правило, которое нужно вспомнить в следующий раз"
                />
              </label>
              <div className="button-row">
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => void onUpdate(note, {rule_text: draftRule}).then(() => setEditingId(null))}
                >
                  Сохранить
                </button>
                <button onClick={() => setEditingId(null)}>Отмена</button>
              </div>
            </div>
          ) : (
            <div className="error-rule-body">
              {note.rule_text
                ? <MathText text={note.rule_text}/>
                : <p className="muted">Правило не сформулировано.</p>}
            </div>
          )}

          <div className="button-row error-note-actions">
            <button onClick={() => onOpenAttempt(note.attempt_id)}>Открыть попытку →</button>
            {!isEditing && (
              <button onClick={() => {setEditingId(note.id); setDraftRule(note.rule_text);}}>
                Изменить правило
              </button>
            )}
            <button
              disabled={busy}
              onClick={() => void onUpdate(note, {status: note.status === 'open' ? 'closed' : 'open'})}
            >
              {note.status === 'open' ? 'Закрыть вручную' : 'Вернуть в открытые'}
            </button>
          </div>
          <small className="muted">
            Создана {new Date(note.created_at).toLocaleDateString('ru-RU')}
            {note.closed_at ? ` · закрыта ${new Date(note.closed_at).toLocaleDateString('ru-RU')}` : ''}
          </small>
        </article>;
      })}
    </div>
  </section>;
}
