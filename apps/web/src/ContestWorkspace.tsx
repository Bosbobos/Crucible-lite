import {useEffect, useMemo, useRef, useState} from 'react';
import {ChoiceButtons} from './Choice';
import {CodeEditor} from './CodeEditor';
import {MathText} from './MarkdownView';
import type {TrackMeta} from './LibraryAtlasModel';

type Obj = Record<string, any>;

function formatRemaining(deadlineIso: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((Date.parse(deadlineIso) - nowMs) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ContestWorkspace({
  catalog,
  activeTrack,
  contests,
  activeContest,
  selectedContest,
  busy,
  sections,
  onSelectContest,
  onStartContest,
  onSaveAnswer,
  onSampleRun,
  onFinishContest,
  onAbandonContest,
  onOpenAttempt,
}: {
  catalog: Obj | null;
  activeTrack?: TrackMeta | null;
  contests: Obj[];
  activeContest: Obj | null;
  selectedContest: Obj | null;
  busy: boolean;
  sections: Obj;
  onSelectContest: (contestId?: string) => void;
  onStartContest: (payload: {
    track_id: string | null;
    title: string;
    content_release_id: string;
    problem_ids: string[];
    duration_minutes: number;
    pass_threshold_percent: number | null;
  }) => Promise<void>;
  onSaveAnswer: (contest: Obj, patch: Obj) => Promise<void>;
  onSampleRun: (contest: Obj, problemId: string, code: string) => Promise<void>;
  onFinishContest: (contest: Obj, recordToLearning: boolean) => Promise<void>;
  onAbandonContest: (contest: Obj) => Promise<void>;
  onOpenAttempt: (attemptId: string) => void;
}) {
  const viewedContest = activeContest || selectedContest;
  const [durationMinutes, setDurationMinutes] = useState<number>(activeTrack?.default_contest_minutes || 120);
  const [countMode, setCountMode] = useState<number>(10);
  const [pickMode, setPickMode] = useState<'track' | 'manual'>('track');
  const [manualIds, setManualIds] = useState<string[]>([]);
  const [recordToLearning, setRecordToLearning] = useState(true);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const finishDialogRef = useRef<HTMLDialogElement>(null);

  const [localAnswers, setLocalAnswers] = useState<Record<string, Obj>>({});
  const [currentProblemId, setCurrentProblemId] = useState<string>('');
  const dirtyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeTrack?.default_contest_minutes) {
      setDurationMinutes(activeTrack.default_contest_minutes);
    }
  }, [activeTrack?.id]);

  useEffect(() => {
    if (viewedContest?.state === 'running') {
      setLocalAnswers(viewedContest.answers || {});
      setCurrentProblemId(viewedContest.active_problem_id || viewedContest.problems?.[0]?.id || '');
    }
  }, [viewedContest?.id]);

  useEffect(() => {
    if (viewedContest?.state !== 'running') return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [viewedContest?.id, viewedContest?.state]);

  useEffect(() => {
    if (confirmFinish) finishDialogRef.current?.showModal();
    else finishDialogRef.current?.close();
  }, [confirmFinish]);

  const trackProblems = useMemo(() => {
    const all: Obj[] = (catalog?.problems || []).filter((p: Obj) => !p.pool || p.pool === 'train');
    if (!activeTrack) return all;
    const skillSet = new Set(activeTrack.skill_ids || []);
    const secSet = new Set(activeTrack.sections || []);
    return all.filter(p => (skillSet.size > 0 ? skillSet.has(p.primary_skill_id) : secSet.has(p.section)));
  }, [catalog?.problems, activeTrack]);

  function autoPickProblemIds(targetCount: number): string[] {
    const pool = [...trackProblems];
    // Приоритет отдаётся задачам с автопроверкой, затем остальным.
    pool.sort((a, b) => {
      const aAuto = a.answer_format && a.answer_format !== 'proof' ? 0 : 1;
      const bAuto = b.answer_format && b.answer_format !== 'proof' ? 0 : 1;
      if (aAuto !== bAuto) return aAuto - bAuto;
      return a.id.localeCompare(b.id);
    });
    const picked: Obj[] = [];
    const usedSections = new Set<string>();
    for (const p of pool) {
      if (picked.length >= targetCount) break;
      if (!usedSections.has(p.section)) {
        picked.push(p);
        usedSections.add(p.section);
      }
    }
    for (const p of pool) {
      if (picked.length >= targetCount) break;
      if (!picked.some(x => x.id === p.id)) {
        picked.push(p);
      }
    }
    return picked.map(p => p.id);
  }

  function updateLocalAnswer(pid: string, field: string, value: string) {
    if (!viewedContest || viewedContest.state !== 'running') return;
    setLocalAnswers(prev => ({
      ...prev,
      [pid]: {...(prev[pid] || {}), [field]: value},
    }));
    if (dirtyTimerRef.current) window.clearTimeout(dirtyTimerRef.current);
    dirtyTimerRef.current = window.setTimeout(() => {
      void onSaveAnswer(viewedContest, {
        problem_id: pid,
        active_problem_id: pid,
        [field]: value,
        elapsed_delta_seconds: 10,
      });
    }, 900);
  }

  function switchProblem(pid: string) {
    setCurrentProblemId(pid);
    if (viewedContest?.state === 'running') {
      void onSaveAnswer(viewedContest, {active_problem_id: pid});
    }
  }

  if (viewedContest?.state === 'running') {
    const problems: Obj[] = viewedContest.problems || [];
    const currentProblem = problems.find(p => p.id === currentProblemId) || problems[0];
    const currentAns = (currentProblem && localAnswers[currentProblem.id]) || {};
    const fmt: string = currentProblem?.answer_format || 'proof';
    const remaining = formatRemaining(viewedContest.deadline_at, nowMs);

    return (
      <section className="contest-workspace">
        <header className="contest-topbar card">
          <div>
            <span className="eyebrow">{activeTrack?.title || 'Онлайн-контест'}</span>
            <h1>{viewedContest.title}</h1>
          </div>
          <div className="contest-timer-box">
            <strong className="contest-countdown" aria-label="Оставшееся время">{remaining}</strong>
            <small className="muted">до окончания</small>
          </div>
          <div className="button-row">
            <button type="button" className="quiet" disabled={busy} onClick={() => void onAbandonContest(viewedContest)}>
              Прервать
            </button>
            <button type="button" className="primary" disabled={busy} onClick={() => setConfirmFinish(true)}>
              Завершить контест →
            </button>
          </div>
        </header>

        <nav className="contest-problem-strip" aria-label="Задачи контеста">
          {problems.map((p, idx) => {
            const ans = localAnswers[p.id] || {};
            const filled = Boolean(
              (ans.numeric_answer || '').trim()
              || (ans.selected_option_id || '').trim()
              || (ans.code || '').trim()
              || (ans.draft || '').trim(),
            );
            return (
              <button
                key={p.id}
                type="button"
                className={
                  'contest-nav-pill'
                  + (p.id === currentProblem?.id ? ' is-current' : '')
                  + (filled ? ' is-filled' : '')
                }
                onClick={() => switchProblem(p.id)}
              >
                <span>{idx + 1}. {p.id}</span>
                <small>{p.answer_format === 'code' ? 'Py' : p.answer_format === 'numeric' ? '#' : p.answer_format === 'single_choice' ? '◉' : '¶'}</small>
              </button>
            );
          })}
        </nav>

        {currentProblem && (
          <div className="contest-problem-grid">
            <section className="card statement problem-paper">
              <div className="paper-heading">
                <h2>{currentProblem.id} · <MathText text={currentProblem.title} inline /></h2>
                <small>{sections[currentProblem.section] || currentProblem.section} · Ур. {currentProblem.level}</small>
              </div>
              <MathText text={currentProblem.statement} />
            </section>

            <section className="card contest-answer-pane">
              {fmt === 'numeric' && (
                <div>
                  <h2>Числовой ответ</h2>
                  {currentProblem.numeric_meta?.unit_hint && <p className="muted">{currentProblem.numeric_meta.unit_hint}</p>}
                  <label>
                    Значение
                    <input
                      type="text"
                      inputMode="decimal"
                      value={currentAns.numeric_answer || ''}
                      onChange={e => updateLocalAnswer(currentProblem.id, 'numeric_answer', e.target.value)}
                      placeholder="Например: 50 или 50.15"
                    />
                  </label>
                </div>
              )}

              {fmt === 'single_choice' && (
                <div>
                  <h2>Вариант ответа</h2>
                  <div className="choice-card-list" role="radiogroup" aria-label="Варианты ответа">
                    {(currentProblem.choice_options || []).map((opt: Obj) => {
                      const selected = (currentAns.selected_option_id || '') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className={'choice-answer-card' + (selected ? ' is-selected' : '')}
                          onClick={() => updateLocalAnswer(currentProblem.id, 'selected_option_id', opt.id)}
                        >
                          <span className="choice-answer-mark" aria-hidden="true">{selected ? '●' : '○'}</span>
                          <span><MathText text={opt.text} inline /></span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {fmt === 'code' && (
                <CodeEditor
                  value={currentAns.code ?? currentProblem.code_meta?.starter_code ?? ''}
                  onChange={next => updateLocalAnswer(currentProblem.id, 'code', next)}
                  codeMeta={currentProblem.code_meta}
                  sampleRun={currentAns.last_sample_run}
                  busy={busy}
                  onRunSamples={() => void onSampleRun(
                    viewedContest,
                    currentProblem.id,
                    currentAns.code ?? currentProblem.code_meta?.starter_code ?? '',
                  )}
                />
              )}

              {fmt === 'proof' && (
                <div>
                  <h2>Черновик решения (самопроверка после завершения)</h2>
                  <textarea
                    rows={10}
                    value={currentAns.draft || ''}
                    onChange={e => updateLocalAnswer(currentProblem.id, 'draft', e.target.value)}
                    placeholder="Набросайте ключевые шаги доказательства…"
                  />
                </div>
              )}
            </section>
          </div>
        )}

        <dialog
          ref={finishDialogRef}
          className="confirm-dialog"
          aria-labelledby="contest-finish-title"
          onCancel={() => setConfirmFinish(false)}
        >
          <h2 id="contest-finish-title">Завершить контест и проверить ответы?</h2>
          <p>Все автопроверяемые задачи будут запущены на скрытых тестах. Промежуточные подсказки и вердикты откроются сразу после завершения.</p>
          <label className="contest-record-toggle">
            <input
              type="checkbox"
              checked={recordToLearning}
              onChange={e => setRecordToLearning(e.target.checked)}
            />
            Засчитать автопроверенные задачи в прогресс и повторения
          </label>
          <div className="button-row">
            <button type="button" onClick={() => setConfirmFinish(false)}>Вернуться к контесту</button>
            <button
              type="button"
              className="primary"
              disabled={busy}
              onClick={() => {
                setConfirmFinish(false);
                void onFinishContest(viewedContest, recordToLearning);
              }}
            >
              Завершить и проверить →
            </button>
          </div>
        </dialog>
      </section>
    );
  }

  if (viewedContest?.state === 'finished' && viewedContest.results) {
    const res = viewedContest.results;
    return (
      <section className="contest-workspace">
        <button type="button" className="back-button" onClick={() => onSelectContest(undefined)}>← К списку контестов</button>
        <header className="card contest-summary-card">
          <span className="eyebrow">Итог контеста</span>
          <h1>{viewedContest.title}</h1>
          <div className="contest-score-row">
            <strong>{res.score_percent}%</strong>
            <span>Решено автопроверкой: {res.auto_passed_count} из {res.auto_scored_count}</span>
            {res.passed_threshold !== null && res.passed_threshold !== undefined && (
              <span className={'contest-threshold-pill ' + (res.passed_threshold ? 'is-pass' : 'is-fail')}>
                {res.passed_threshold
                  ? `Порог ${viewedContest.pass_threshold_percent}% пройден`
                  : `Ниже порога ${viewedContest.pass_threshold_percent}%`}
              </span>
            )}
          </div>
        </header>

        <div className="contest-results-list">
          {(res.items || []).map((item: Obj, idx: number) => (
            <article className="card contest-result-row" key={item.problem_id}>
              <div>
                <small>{idx + 1}. {item.problem_id} · {sections[item.section] || item.section} · {item.answer_format}</small>
                <h3><MathText text={item.title} inline /></h3>
              </div>
              <div className="contest-result-meta">
                <span className={'code-status-pill ' + (item.passed ? 'is-ac' : 'is-wa')}>{item.status}</span>
                <small className="muted">{Math.round((item.time_spent_seconds || 0) / 60)} мин</small>
                {item.attempt_id && (
                  <button type="button" onClick={() => onOpenAttempt(item.attempt_id)}>Открыть попытку →</button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  const autoIds = autoPickProblemIds(countMode);
  const chosenIds = pickMode === 'manual' ? manualIds : autoIds;

  return (
    <section className="contest-workspace">
      <div className="page-heading">
        <div>
          <span className="eyebrow">{activeTrack ? `Трек: ${activeTrack.title}` : 'Тренажёр экзамена'}</span>
          <h1>Симулятор онлайн-контеста</h1>
          <p>Общий таймер, переключение между задачами и итоговая проверка на скрытых тестах без подсказок.</p>
        </div>
      </div>

      <section className="card contest-builder">
        <h2>Новый контест</h2>
        <ChoiceButtons
          label="Длительность"
          value={String(durationMinutes)}
          onChange={v => setDurationMinutes(Number(v))}
          options={[60, 90, 120, 180].map(m => ({value: String(m), label: `${m} мин`}))}
        />
        <ChoiceButtons
          label="Число задач"
          value={String(countMode)}
          onChange={v => setCountMode(Number(v))}
          options={[5, 10].map(n => ({value: String(n), label: `${n} задач`}))}
        />
        <ChoiceButtons
          label="Подбор задач"
          value={pickMode}
          onChange={v => setPickMode(v === 'manual' ? 'manual' : 'track')}
          options={[
            {value: 'track', label: `Из активного трека (${Math.min(countMode, trackProblems.length)})`},
            {value: 'manual', label: `Выбрать вручную (${manualIds.length})`},
          ]}
        />

        {pickMode === 'manual' && (
          <div className="contest-manual-list">
            {trackProblems.slice(0, 60).map((p: Obj) => {
              const checked = manualIds.includes(p.id);
              return (
                <label key={p.id} className="contest-manual-item">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!checked && manualIds.length >= 20}
                    onChange={e => setManualIds(prev => (
                      e.target.checked ? [...prev, p.id] : prev.filter(id => id !== p.id)
                    ))}
                  />
                  <span>{p.id} · <MathText text={p.title} inline /> <small className="muted">({p.answer_format || 'proof'})</small></span>
                </label>
              );
            })}
          </div>
        )}

        <div className="button-row">
          <button
            type="button"
            className="primary"
            disabled={busy || !catalog?.content_release_id || chosenIds.length === 0}
            onClick={() => void onStartContest({
              track_id: activeTrack?.id || null,
              title: activeTrack ? `Контест · ${activeTrack.title}` : 'Тренировочный контест',
              content_release_id: catalog!.content_release_id,
              problem_ids: chosenIds,
              duration_minutes: durationMinutes,
              pass_threshold_percent: activeTrack?.pass_threshold_percent ?? 50,
            })}
          >
            Начать контест ({chosenIds.length} задач) →
          </button>
        </div>
      </section>

      {contests.length > 0 && (
        <section className="contest-history">
          <h2>История контестов</h2>
          <div className="contest-results-list">
            {contests.map(c => (
              <article className="card contest-result-row" key={c.id}>
                <div>
                  <small>{new Date(c.started_at).toLocaleDateString('ru-RU')} · {c.duration_minutes} мин · {c.state}</small>
                  <h3>{c.title}</h3>
                </div>
                <div className="contest-result-meta">
                  {c.results && <strong>{c.results.score_percent}% ({c.results.auto_passed_count}/{c.results.auto_scored_count})</strong>}
                  <button type="button" onClick={() => onSelectContest(c.id)}>Открыть →</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
