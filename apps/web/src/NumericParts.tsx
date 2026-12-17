import {MathText} from './MarkdownView';

/* Числовой ответ по пунктам (a), (b)…: поле numeric_answer несёт JSON {id пункта: строка}.
   Пункты без числовой проверки ответа здесь не имеют — их оценивают самопроверкой по эталону. */

export type NumericPartDesc = {id: string; label?: string; title?: string; prompt?: string; kind?: string; weight?: number};
export type NumericPartGradeEntry = {verdict?: string; correct?: boolean; passed?: boolean; parsed_value?: string; expected?: string; actual?: string; message?: string; status?: string; tolerance?: number};
export type NumericPartGrade = {part_results?: Record<string, NumericPartGradeEntry>};
export type NumericPartMeta = {part_id: string; rounding_digits?: number | null; unit_hint?: string | null};

export function readPartAnswers(raw: string | null | undefined): Record<string, string> {
  try {
    const data = JSON.parse(raw || '{}');
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return Object.fromEntries(Object.entries(data).filter(([, v]) => typeof v === 'string')) as Record<string, string>;
    }
  } catch {/* не JSON — ответ ещё не введён */}
  return {};
}

/** Пустые пункты не сохраняются; ни одного заполненного — пустая строка (контест считает задачу пропущенной). */
export function writePartAnswers(answers: Record<string, string>): string {
  const filled = Object.entries(answers).filter(([, v]) => v.trim());
  return filled.length ? JSON.stringify(Object.fromEntries(filled)) : '';
}

export function allPartsFilled(raw: string, meta: NumericPartMeta[]): boolean {
  const answers = readPartAnswers(raw);
  return meta.every(m => (answers[m.part_id] || '').trim());
}

export function partTitle(parts: NumericPartDesc[], partId: string): string {
  return parts.find(p => p.id === partId)?.title || partId;
}

/** Ответ строкой для сверки и истории: «(a): 0.25», по строке на пункт. */
export function formatPartAnswers(raw: string, meta: NumericPartMeta[], parts: NumericPartDesc[]): string {
  const answers = readPartAnswers(raw);
  return meta.filter(m => (answers[m.part_id] || '').trim())
    .map(m => `${partTitle(parts, m.part_id)}: ${answers[m.part_id].trim()}`).join('\n');
}

function hint(meta: NumericPartMeta): string {
  const rounding = meta.rounding_digits !== null && meta.rounding_digits !== undefined
    ? `до ${meta.rounding_digits} знака после точки` : '';
  return [rounding, meta.unit_hint || ''].filter(Boolean).join(' · ');
}

export function NumericPartsFields({meta, parts, value, onChange, disabled, only}: {
  meta: NumericPartMeta[];
  parts: NumericPartDesc[];
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  only?: string[]; // показать только эти пункты (перепроверка неверных)
}) {
  const answers = readPartAnswers(value);
  const shown = only ? meta.filter(m => only.includes(m.part_id)) : meta;
  return <div className="numeric-parts">
    {shown.map(m => (
      <label key={m.part_id} className="numeric-part">
        <span className="numeric-part-title"><MathText text={partTitle(parts, m.part_id)} inline/></span>
        <input
          type="text"
          inputMode="decimal"
          disabled={disabled}
          value={answers[m.part_id] || ''}
          onChange={event => onChange(writePartAnswers({...answers, [m.part_id]: event.target.value}))}
          placeholder="Число или дробь: 0.25, 11/36"
        />
        {hint(m) && <small className="muted">{hint(m)}</small>}
      </label>
    ))}
  </div>;
}

/** Введённые ответы для сверки с эталоном: подпись пункта формулой, значение моноширинным. */
export function NumericPartAnswers({raw, meta, parts}: {raw: string; meta: NumericPartMeta[]; parts: NumericPartDesc[]}) {
  const answers = readPartAnswers(raw);
  const filled = meta.filter(m => (answers[m.part_id] || '').trim());
  return filled.length ? <ul className="numeric-part-results">
    {filled.map(m => <li key={m.part_id}><MathText text={partTitle(parts, m.part_id)} inline/>: <code>{answers[m.part_id].trim()}</code></li>)}
  </ul> : null;
}

export function NumericPartResults({grade, parts}: {grade: NumericPartGrade; parts: NumericPartDesc[]}) {
  const results: Record<string, NumericPartGradeEntry> = grade.part_results || {};
  return <ul className="numeric-part-results">
    {Object.entries(results).map(([pid, r]) => (
      <li key={pid} className={r.passed ? 'is-pass' : 'is-fail'}>
        <span aria-hidden="true">{r.passed ? '✓' : '✕'}</span> <MathText text={partTitle(parts, pid)} inline/>: <code>{String(r.parsed_value)}</code>
      </li>
    ))}
  </ul>;
}
