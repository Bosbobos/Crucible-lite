import {useEffect, useState} from 'react';
import {MathText} from './MarkdownView';
import {AutoGradeBanner, PartVerdicts, ReflectionField, SolutionComparison} from './Workspace';
import {formatPartAnswers, NumericPartAnswers} from './NumericParts';

import type {NumericPartDesc, NumericPartMeta} from './NumericParts';
import type {AttemptAutoGrade} from './domainTypes';

export type SelfReview = {verdicts: Record<string, string>; reflection: string};
export interface ContestReviewProblem {
  id?: string;
  title: string;
  statement?: string;
  answer_format?: string;
  choice_options?: {id: string; text?: string; label?: string}[];
  numeric_parts_meta?: NumericPartMeta[];
  parts?: NumericPartDesc[];
}
export interface ContestReviewAnswer {
  selected_option_id?: string | null;
  numeric_answer?: string;
  code?: string;
  draft?: string;
}
export interface ContestReviewResult {
  self_review?: SelfReview;
  grade?: AttemptAutoGrade;
}

export function ContestSelfReview({problem, answer, result, loadSolution, onSave}: {
  problem: ContestReviewProblem;
  answer: ContestReviewAnswer;
  result: ContestReviewResult;
  loadSolution: (signal?: AbortSignal) => Promise<string>;
  onSave: (review: SelfReview) => Promise<void>;
}) {
  const saved = result.self_review as SelfReview | undefined;
  const [verdicts, setVerdicts] = useState<Record<string, string>>(() => saved?.verdicts || result.grade?.suggested_verdicts || {});
  const [reflection, setReflection] = useState(saved?.reflection || '');
  const [solution, setSolution] = useState<string>();
  const [solutionError, setSolutionError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [solutionRequest, retrySolution] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setSolutionError('');
    loadSolution(controller.signal).then(setSolution).catch(error => {
      if (!controller.signal.aborted) setSolutionError((error as Error).message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [solutionRequest]);

  const selectedOption = problem.choice_options?.find(option => option.id === answer.selected_option_id);
  const text = problem.answer_format === 'single_choice' ? selectedOption?.text
    : problem.answer_format === 'numeric' ? (problem.numeric_parts_meta
      ? formatPartAnswers(answer.numeric_answer || '', problem.numeric_parts_meta, problem.parts || [])
      : answer.numeric_answer)
    : problem.answer_format === 'code' ? answer.code
    : answer.draft;
  const mine = text?.trim() ? (problem.numeric_parts_meta
    ? <NumericPartAnswers raw={answer.numeric_answer || ''} meta={problem.numeric_parts_meta} parts={problem.parts || []}/>
    : ['numeric', 'code'].includes(problem.answer_format || '')
    ? <pre>{text}</pre> : <MathText text={text} spaciousMath/>) : null;
  const parts: NumericPartDesc[] = problem.parts || [];
  const dirty = !saved || reflection !== saved.reflection || parts.some(part => verdicts[part.id] !== saved.verdicts[part.id]);

  return <section className="card completion verify-panel contest-review" aria-label="Самопроверка решения">
    <div className="section-heading">
      <h2>Самопроверка решения</h2>
      {saved && <span className="save-state" role="status">✓ Самопроверка сохранена</span>}
    </div>
    <h3><MathText text={problem.title} inline/></h3>
    <details className="contest-review-statement">
      <summary>Условие задачи</summary>
      <MathText text={problem.statement || ''}/>
    </details>
    <AutoGradeBanner grade={result.grade} parts={problem.parts || []}/>
    <SolutionComparison mine={mine} emptyLabel="Ответ не отправлен." solutionText={solution}
      solutionError={solutionError} busy={loading} onLoadSolution={() => retrySolution(n => n + 1)}/>
    <fieldset disabled={saving} className="contest-review-fields">
      <PartVerdicts parts={parts} verdicts={verdicts}
        onVerdict={(id, value) => setVerdicts(current => ({...current, [id]: value}))}/>
      <ReflectionField reflection={reflection} onReflection={setReflection}/>
    </fieldset>
    {saveError && <p role="alert" className="error">{saveError}</p>}
    <button className="primary" type="button" disabled={saving || !dirty || !parts.every(part => verdicts[part.id])}
      onClick={async () => {
        setSaving(true);
        setSaveError('');
        try { await onSave({verdicts: Object.fromEntries(parts.map(part => [part.id, verdicts[part.id]])), reflection}); }
        catch (error) { setSaveError((error as Error).message); }
        finally { setSaving(false); }
      }}>
      Подтвердить проверку
    </button>
  </section>;
}
