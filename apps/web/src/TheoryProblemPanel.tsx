import {useEffect, useState} from 'react';
import {ErrorNotice, InlineLoading} from './Feedback';
import {MathText} from './MarkdownView';
import type {AtlasProblem} from './LibraryAtlasModel';

const SECTION_LABELS: Record<string, string> = {
  probability: 'Вероятности',
  statistics: 'Статистика',
  calculus: 'Математический анализ',
  multivariable: 'Многомерный анализ',
  linalg: 'Линейная алгебра',
  ode: 'Дифференциальные уравнения',
  combinatorics: 'Комбинаторика',
};

export type EmbeddedProblemTarget = {
  id: string;
  title?: string;
  content_release_id?: string;
  pool?: string;
  level?: string;
  section?: string;
  primary_skill_id?: string;
};

export type ActiveAttemptSummary = {
  id: string;
  state: string;
  problem: {id: string; title: string};
};

export function ProblemStatementView({
  problemId,
  releaseId,
  pool,
  fetchProblem,
}: {
  problemId: string;
  releaseId: string;
  pool?: string;
  fetchProblem: (path: string, signal?: AbortSignal) => Promise<{statement: string}>;
}) {
  const [result, setResult] = useState<{statement: string} | {error: true} | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setResult(null);
    const controller = new AbortController();
    const path =
      'content/problems/' +
      encodeURIComponent(problemId) +
      '?release_id=' +
      encodeURIComponent(releaseId) +
      (pool === 'extension' ? '&pool=extension' : '');
    fetchProblem(path, controller.signal)
      .then(({statement}) => {
        if (!controller.signal.aborted) setResult({statement});
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({error: true});
      });
    return () => controller.abort();
  }, [problemId, releaseId, pool, retry, fetchProblem]);

  if (!result) return <InlineLoading label="Загрузка условия"/>;
  if ('error' in result) {
    return (
      <ErrorNotice className="reader-problem-error" message="Не удалось загрузить условие."
        onRetry={() => setRetry(value => value + 1)} retryLabel="Повторить загрузку"/>
    );
  }
  return <MathText text={result.statement} />;
}

export function TheoryProblemPanel({
  problems,
  allProblems,
  selectedProblemId,
  releaseId,
  activeAttempt,
  busy,
  fetchProblem,
  onSelectProblem,
  onStartProblem,
  onResumeAttempt,
  onClose,
  solvedIds,
}: {
  problems: AtlasProblem[];
  allProblems: AtlasProblem[];
  selectedProblemId: string | null;
  releaseId?: string;
  activeAttempt?: ActiveAttemptSummary | null;
  busy: boolean;
  fetchProblem: (path: string, signal?: AbortSignal) => Promise<{statement: string}>;
  onSelectProblem: (id: string | null) => void;
  onStartProblem: (problem: EmbeddedProblemTarget) => void;
  onResumeAttempt: (attemptId: string) => void;
  onClose: () => void;
  /** Задачи, решённые раньше (засчитанные попытки). */
  solvedIds?: Set<string>;
}) {
  const isAttemptActive = Boolean(
    activeAttempt && ['running', 'paused'].includes(activeAttempt.state),
  );
  const selectedProblem = selectedProblemId
    ? problems.find(p => p.id === selectedProblemId) ||
      allProblems.find(p => p.id === selectedProblemId) || {
        id: selectedProblemId,
        title: selectedProblemId,
        primary_skill_id: '',
        section: '',
        level: '',
      }
    : null;

  const isSameActive = Boolean(
    isAttemptActive && selectedProblem && activeAttempt?.problem.id === selectedProblem.id,
  );
  const hasOtherActive = Boolean(
    isAttemptActive && selectedProblem && activeAttempt?.problem.id !== selectedProblem.id,
  );

  function handleStart(problem: AtlasProblem | EmbeddedProblemTarget) {
    if (isAttemptActive && activeAttempt?.problem.id === problem.id) {
      onResumeAttempt(activeAttempt.id);
      return;
    }
    if (isAttemptActive && activeAttempt && activeAttempt.problem.id !== problem.id) {
      onSelectProblem(problem.id);
      return;
    }
    onStartProblem({
      ...problem,
      content_release_id: releaseId,
    });
  }

  return (
    <aside
      id="reader-problem-panel"
      className="reader-problem-panel"
      aria-label={selectedProblem ? `Задача ${selectedProblem.id}` : 'Задачи по теме'}
      data-theory-ui="true"
    >
      <header className="notes-panel-header">
        <div>
          <span className="eyebrow">
            {selectedProblem ? 'Задача из конспекта' : 'Практика по теме'}
          </span>
          <h2>
            {selectedProblem ? (
              <>
                {selectedProblem.id}
                {selectedProblem.level ? ` · ${selectedProblem.level}` : ''}
              </>
            ) : (
              <>
                Задачи темы{problems.length > 0 ? ` · ${problems.length}` : ''}
              </>
            )}
          </h2>
        </div>
        <button
          type="button"
          className="notes-panel-close"
          aria-label="Закрыть панель задач"
          onClick={onClose}
        >
          ×
        </button>
      </header>

      {selectedProblem ? (
        <div className="reader-problem-detail">
          {problems.length > 0 && (
            <button
              type="button"
              className="text-button reader-problem-back"
              onClick={() => onSelectProblem(null)}
            >
              ← Все задачи темы ({problems.length})
            </button>
          )}

          <div className="reader-problem-meta">
            {selectedProblem.title && selectedProblem.title !== selectedProblem.id && (
              <h3>
                <MathText text={selectedProblem.title} inline />
              </h3>
            )}
            {(selectedProblem.section || selectedProblem.level) && (
              <small>
                {[
                  SECTION_LABELS[selectedProblem.section] || selectedProblem.section,
                  selectedProblem.level && `уровень ${selectedProblem.level}`,
                  solvedIds?.has(selectedProblem.id) && '✓ решена',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </small>
            )}
          </div>

          <div className="reader-problem-statement">
            {releaseId ? (
              <ProblemStatementView
                key={selectedProblem.id + ':' + releaseId}
                problemId={selectedProblem.id}
                releaseId={releaseId}
                pool={selectedProblem.pool}
                fetchProblem={fetchProblem}
              />
            ) : (
              <p role="status">Не удалось определить публикацию для загрузки условия.</p>
            )}
          </div>

          {hasOtherActive && activeAttempt && (
            <div className="reader-problem-conflict" role="note">
              <p>
                Сейчас активна попытка <strong>{activeAttempt.problem.id}</strong>. Завершите или
                прервите её, чтобы начать {selectedProblem.id}.
              </p>
              <button
                type="button"
                onClick={() => onResumeAttempt(activeAttempt.id)}
              >
                Вернуться к {activeAttempt.problem.id} →
              </button>
            </div>
          )}

          <div className="reader-problem-actions">
            {isSameActive && activeAttempt ? (
              <button
                type="button"
                className="primary"
                onClick={() => onResumeAttempt(activeAttempt.id)}
              >
                Продолжить попытку →
              </button>
            ) : (
              <button
                type="button"
                className="primary"
                disabled={busy || hasOtherActive}
                onClick={() => handleStart(selectedProblem)}
              >
                Начать попытку →
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="reader-problem-list">
          {problems.length > 0 ? (
            problems.map(problem => {
              const isCurrent = isAttemptActive && activeAttempt?.problem.id === problem.id;
              return (
                <article key={problem.id} className="reader-problem-item">
                  <div className="reader-problem-item-head">
                    <span className="reader-problem-level">{problem.level}</span>
                    <div className="reader-problem-item-info">
                      <small>
                        {problem.id}
                        {solvedIds?.has(problem.id) && <span className="reader-problem-solved">✓ решена</span>}
                      </small>
                      <h3>
                        <MathText text={problem.title} inline />
                      </h3>
                    </div>
                  </div>
                  <div className="reader-problem-item-actions">
                    <button
                      type="button"
                      onClick={() => onSelectProblem(problem.id)}
                    >
                      Условие
                    </button>
                    <button
                      type="button"
                      className="v8-link"
                      disabled={busy}
                      onClick={() => handleStart(problem)}
                    >
                      {isCurrent ? 'Продолжить →' : 'Решать →'}
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="notes-empty-hint">
              Для этой темы пока нет опубликованных задач.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
