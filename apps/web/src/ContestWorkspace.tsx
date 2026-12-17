import {useEffect, useMemo, useRef, useState} from 'react';
import {SheetHead} from './SheetHead';
import {ChoiceButtons} from './Choice';
import {CodeEditor} from './CodeEditor';
import {MathText} from './MarkdownView';
import {DraftEditor} from './Workspace';
import {NumericPartsFields} from './NumericParts';
import {ContestSelfReview} from './ContestSelfReview';
import {Emblem} from './Emblem';
import {isProblemInTrack} from './LibraryAtlasModel';
import type {AtlasProblem, MockContestMeta, TrackMeta} from './LibraryAtlasModel';
import './contest.css';

import type {AttemptProblem, Catalog, CatalogProblem, Contest, ContestAnswerEntry, ContestResultItem} from './domainTypes';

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

// Внутренние коды проверки и форматов показываем по-русски; исходный код остаётся в подсказке.
const STATUS_LABELS: Record<string, string> = {
  AC: 'Принято', WA: 'Неверный ответ', TLE: 'Превышено время', MLE: 'Превышена память', RE: 'Ошибка выполнения', CE: 'Ошибка компиляции',
  SKIPPED: 'Ответ не отправлен', correct: 'Верно', incorrect: 'Неверно', partial: 'Частично',
};
const FORMAT_LABELS: Record<string, string> = {proof: 'доказательство', numeric: 'число', single_choice: 'выбор ответа', code: 'код'};
const CONTEST_STATE: Record<string, string> = {running: 'идёт', finished: 'завершён', abandoned: 'прерван'};
function statusLabel(status: string) {return STATUS_LABELS[status] || status;}
function formatLabel(format?: string) {return FORMAT_LABELS[format || 'proof'] || format || 'доказательство';}

export function ContestWorkspace({
  catalog,
  activeTrack,
  contests,
  viewedContest,
  busy,
  sections,
  onSelectContest,
  onStartContest,
  onSaveAnswer,
  onSampleRun,
  onFinishContest,
  onAbandonContest,
  onOpenAttempt,
  onLoadSolution,
  onSaveReview,
}: {
  catalog: Catalog | null;
  activeTrack?: TrackMeta | null;
  contests: Contest[];
  viewedContest: Contest | null;
  busy: boolean;
  sections: Record<string, string>;
  onSelectContest: (contestId?: string) => void;
  onStartContest: (payload: {
    track_id: string | null;
    title: string;
    content_release_id: string;
    problem_ids: string[];
    duration_minutes: number;
    pass_threshold_percent: number | null;
  }) => Promise<void>;
  onSaveAnswer: (contest: Contest, patch: ContestAnswerEntry) => Promise<Contest>;
  onSampleRun: (contest: Contest, problemId: string, code: string) => Promise<void>;
  onFinishContest: (contest: Contest, recordToLearning: boolean) => Promise<void>;
  onAbandonContest: (contest: Contest) => Promise<void>;
  onOpenAttempt: (attemptId: string) => void;
  onLoadSolution: (contestId: string, problemId: string, signal?: AbortSignal) => Promise<string>;
  onSaveReview: (contest: Contest, problemId: string, review: {verdicts: Record<string, string>; reflection: string}) => Promise<void>;
}) {
  // Пробник из Библиотеки передаёт свои параметры один раз через sessionStorage.
  const [preset] = useState<{count?: number; minutes?: number; title?: string} | null>(() => {
    try {
      const raw = sessionStorage.getItem('crucible-contest-preset');
      sessionStorage.removeItem('crucible-contest-preset');
      return raw ? JSON.parse(raw) : null;
    } catch {return null;}
  });
  const [durationMinutes, setDurationMinutes] = useState<number>(preset?.minutes || activeTrack?.default_contest_minutes || 120);
  const [countMode, setCountMode] = useState<number>(preset?.count || 10);
  const mocks: MockContestMeta[] = activeTrack?.mock_contests || [];
  const [pickMode, setPickMode] = useState<'track' | 'manual' | 'mock'>('track');
  const [mockId, setMockId] = useState<string>('');
  const [manualIds, setManualIds] = useState<string[]>([]);
  const [recordToLearning, setRecordToLearning] = useState(true);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const abandonDialogRef = useRef<HTMLDialogElement>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const finishDialogRef = useRef<HTMLDialogElement>(null);

  const [localAnswers, setLocalAnswers] = useState<Record<string, ContestAnswerEntry>>({});
  const [currentProblemId, setCurrentProblemId] = useState<string>('');
  const dirtyTimerRef = useRef<number | null>(null);
  const pendingAnswers = useRef(new Map<string, ContestAnswerEntry>());
  const answerQueue = useRef<Promise<Contest | null>>(Promise.resolve(null));
  const latestContest = useRef(viewedContest);
  if (viewedContest && (!latestContest.current || viewedContest.revision >= latestContest.current.revision)) {
    latestContest.current = viewedContest;
  }
  const [saveState, setSaveState] = useState('saved');
  const [saveError, setSaveError] = useState('');
  const [actionPending, setActionPending] = useState(false);
  const [draftMode, setDraftMode] = useState<'edit' | 'split' | 'preview'>('edit');
  const [reviewProblemId, setReviewProblemId] = useState<string>();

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
    setReviewProblemId(undefined);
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
  useEffect(() => {
    if (confirmAbandon) abandonDialogRef.current?.showModal();
    else abandonDialogRef.current?.close();
  }, [confirmAbandon]);

  const trackProblems = useMemo(() => {
    const all: CatalogProblem[] = (catalog?.problems || []).filter(p => !p.pool || p.pool === 'train');
    return all.filter(p => isProblemInTrack(p as AtlasProblem, activeTrack));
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
    const picked: CatalogProblem[] = [];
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

  function flushAnswers() {
    if (dirtyTimerRef.current !== null) {
      window.clearTimeout(dirtyTimerRef.current);
      dirtyTimerRef.current = null;
    }
    const contestId = viewedContest?.id;
    const queued = answerQueue.current.catch(() => null).then(async () => {
      let contest = latestContest.current;
      if (!contest || contest.id !== contestId || contest.state !== 'running') return null;
      while (pendingAnswers.current.size) {
        const [key, patch] = pendingAnswers.current.entries().next().value!;
        setSaveState('saving');
        try {
          contest = await onSaveAnswer(contest, patch);
          latestContest.current = contest;
          if (pendingAnswers.current.get(key) === patch) pendingAnswers.current.delete(key);
        } catch (error) {
          setSaveState('error');
          setSaveError((error as Error).message);
          throw error;
        }
      }
      setSaveError('');
      setSaveState('saved');
      return contest;
    });
    answerQueue.current = queued;
    return queued;
  }

  useEffect(() => {
    if (viewedContest?.state !== 'running') return;
    return () => {
      if (pendingAnswers.current.size) void flushAnswers().catch(() => {});
    };
  }, [viewedContest?.id, viewedContest?.state]);

  function updateLocalAnswer(pid: string, field: string, value: string) {
    if (actionPending) return;
    setLocalAnswers(prev => ({...prev, [pid]: {...prev[pid], [field]: value}}));
    pendingAnswers.current.set(pid, {
      ...pendingAnswers.current.get(pid),
      problem_id: pid,
      [field]: value,
      elapsed_delta_seconds: 10,
    });
    setSaveState('unsaved');
    if (dirtyTimerRef.current !== null) window.clearTimeout(dirtyTimerRef.current);
    dirtyTimerRef.current = window.setTimeout(() => void flushAnswers().catch(() => {}), 900);
  }

  function switchProblem(pid: string) {
    setCurrentProblemId(pid);
    pendingAnswers.current.set('active', {active_problem_id: pid});
    void flushAnswers().catch(() => {});
  }

  async function afterSaving(action: (contest: Contest) => Promise<void>) {
    setActionPending(true);
    try {
      const contest = await flushAnswers();
      if (contest) await action(contest);
    } catch {
      // Ошибка сохранения показана рядом с рабочим столом.
    } finally {
      setActionPending(false);
    }
  }

  if (viewedContest?.state === 'running') {
    const problems: AttemptProblem[] = viewedContest.problems || [];
    const currentProblem = problems.find(p => p.id === currentProblemId) || problems[0];
    const currentAns = (currentProblem && localAnswers[currentProblem.id]) || {};
    const fmt: string = currentProblem?.answer_format || 'proof';
    const remaining = formatRemaining(viewedContest.deadline_at, nowMs);
    const locked = busy || actionPending;

    return (
      <section className="contest-workspace study-workspace">
        {saveError && <p className="alert" role="alert">{saveError} <button type="button" disabled={locked} onClick={() => void flushAnswers().catch(() => {})}>Повторить сохранение</button></p>}
        <div className="desk-frame">
        <header className="contest-topbar workspace-heading">
          <div className="desk-title">
            <div className="workspace-meta"><Emblem/><span>Контест</span></div>
            <h1><MathText text={viewedContest.title} inline/></h1>
          </div>
          <div className="contest-timer-box">
            <strong className="contest-countdown" aria-label="Оставшееся время">{remaining}</strong>
            <small className="muted">до окончания</small>
          </div>
          <div className="button-row">
            <button type="button" className="quiet" disabled={locked} onClick={() => setConfirmAbandon(true)}>
              Прервать
            </button>
            <button type="button" className="primary" disabled={locked} onClick={() => setConfirmFinish(true)}>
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
              || ((ans.code || '').trim() && ans.code !== p.code_meta?.starter_code)
              || (p.answer_format !== 'code' && (ans.draft || '').trim()),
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
                aria-current={p.id === currentProblem?.id ? 'step' : undefined}
                disabled={locked}
                onClick={() => switchProblem(p.id)}
              >
                <span>{idx + 1}. {p.id}</span>
                <small>{p.answer_format === 'code' ? 'Py' : p.answer_format === 'numeric' ? '#' : p.answer_format === 'single_choice' ? '◉' : '¶'}</small>
              </button>
            );
          })}
        </nav>

        {currentProblem && (
          <div className="workspace-grid contest-problem-grid">
            <div className="problem-column">
              <section className="statement problem-paper">
                <div className="paper-heading">
                  <h2>{currentProblem.id} · <MathText text={currentProblem.title} inline /></h2>
                  <small>{sections[currentProblem.section] || currentProblem.section} · Ур. {currentProblem.level}</small>
                </div>
                <MathText text={currentProblem.statement || ''} />
              </section>
            </div>

            <section className="solution-column contest-answer-pane" key={currentProblem.id}>
              {fmt === 'numeric' && (
                <div className="contest-answer-fields">
                  <h2>Числовой ответ</h2>
                  {currentProblem.numeric_parts_meta ? (
                    <NumericPartsFields meta={currentProblem.numeric_parts_meta} parts={currentProblem.parts || []}
                      value={currentAns.numeric_answer || ''} disabled={locked}
                      onChange={next => updateLocalAnswer(currentProblem.id, 'numeric_answer', next)}/>
                  ) : <>
                  {currentProblem.numeric_meta?.unit_hint && <p className="muted">{currentProblem.numeric_meta.unit_hint}</p>}
                  <label>
                    Значение
                    <input
                      type="text"
                      inputMode="decimal"
                      readOnly={locked}
                      value={currentAns.numeric_answer || ''}
                      onChange={e => updateLocalAnswer(currentProblem.id, 'numeric_answer', e.target.value)}
                      placeholder="Например: 50, 50.15 или 11/36"
                    />
                  </label>
                  </>}
                </div>
              )}

              {fmt === 'single_choice' && (
                <div className="contest-answer-fields">
                  <h2>Вариант ответа</h2>
                  <div className="choice-card-list" role="radiogroup" aria-label="Варианты ответа">
                    {(currentProblem.choice_options || []).map(opt => {
                      const selected = (currentAns.selected_option_id || '') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={locked}
                          className={'choice-answer-card' + (selected ? ' is-selected' : '')}
                          onClick={() => updateLocalAnswer(currentProblem.id, 'selected_option_id', opt.id)}
                        >
                          <span className="choice-answer-mark" aria-hidden="true">{selected ? '●' : '○'}</span>
                          <span><MathText text={opt.text || opt.label || opt.id} inline /></span>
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
                  sampleRun={viewedContest.answers?.[currentProblem.id]?.last_sample_run}
                  busy={locked}
                  readOnly={locked}
                  onRunSamples={() => void afterSaving(contest => onSampleRun(
                    contest,
                    currentProblem.id,
                    currentAns.code ?? currentProblem.code_meta?.starter_code ?? '',
                  ))}
                />
              )}

              {fmt === 'proof' && <DraftEditor draft={currentAns.draft || ''} active={!locked}
                onChange={next => updateLocalAnswer(currentProblem.id, 'draft', next)} mode={draftMode} setMode={setDraftMode}
                allowSplit={false} showSplit={false} saveState={saveState} onSave={() => void flushAnswers().catch(() => {})}/>}
            </section>
          </div>
        )}

        </div>
        <dialog
          ref={finishDialogRef}
          className="confirm-dialog"
          aria-labelledby="contest-finish-title"
          onCancel={() => setConfirmFinish(false)}
        >
          <h2 id="contest-finish-title">Завершить контест и проверить ответы?</h2>
          <p>После завершения откроются результаты автопроверки, эталоны и самопроверка по каждой задаче.</p>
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
              disabled={locked}
              onClick={() => {
                setConfirmFinish(false);
                void afterSaving(contest => onFinishContest(contest, recordToLearning));
              }}
            >
              Завершить и проверить →
            </button>
          </div>
        </dialog>
        <dialog
          ref={abandonDialogRef}
          className="confirm-dialog"
          aria-labelledby="contest-abandon-title"
          onCancel={() => setConfirmAbandon(false)}
        >
          <h2 id="contest-abandon-title">Прервать контест без проверки?</h2>
          <p>Таймер остановится, ответы не будут проверены и не попадут в прогресс. Вернуться к этому контесту будет нельзя.</p>
          <div className="button-row">
            <button type="button" className="primary" autoFocus onClick={() => setConfirmAbandon(false)}>Продолжить контест →</button>
            <button
              type="button"
              className="danger-quiet"
              disabled={locked}
              onClick={() => {
                setConfirmAbandon(false);
                void afterSaving(onAbandonContest);
              }}
            >
              Прервать без проверки
            </button>
          </div>
        </dialog>
      </section>
    );
  }

  if (viewedContest?.state === 'finished' && viewedContest.results) {
    const res = viewedContest.results;
    const items: ContestResultItem[] = res.items || [];
    const reviewItem = items.find(item => item.problem_id === reviewProblemId)
      || items.find(item => !item.self_review) || items[0];
    const reviewProblem = viewedContest.problems.find(problem => problem.id === reviewItem?.problem_id);
    const reviewedCount = items.filter(item => item.self_review).length;
    return (
      <section className="contest-workspace study-workspace">
        <button type="button" className="back-button" onClick={() => onSelectContest(undefined)}>← К списку контестов</button>
        <header className="desk-frame workspace-heading contest-summary-card"><div className="desk-title">
          <div className="workspace-meta"><Emblem/><span>Итог контеста</span></div>
          <h1><MathText text={viewedContest.title} inline/></h1></div>
          <div className="contest-score-row">
            {res.auto_scored_count > 0 && <strong>{res.score_percent}%</strong>}
            <span>{res.auto_scored_count ? `Решено автопроверкой: ${res.auto_passed_count} из ${res.auto_scored_count}` : `Проверено вручную: ${reviewedCount} из ${items.length}`}</span>
            {res.passed_threshold !== null && res.passed_threshold !== undefined && (
              <span className={'contest-threshold-pill ' + (res.passed_threshold ? 'is-pass' : 'is-fail')}>
                {res.passed_threshold
                  ? `Порог ${viewedContest.pass_threshold_percent}% пройден`
                  : `Ниже порога ${viewedContest.pass_threshold_percent}%`}
              </span>
            )}
          </div>
        </header>

        <nav className="contest-problem-strip" aria-label="Самопроверка по задачам">
          {items.map((item, index) => <button key={item.problem_id} type="button" className="contest-nav-pill"
            aria-label={`Самопроверка ${item.problem_id}${item.self_review ? ' · сохранена' : ''}`}
            aria-pressed={reviewItem?.problem_id === item.problem_id}
            onClick={() => setReviewProblemId(item.problem_id)}>
            {index + 1}. {item.problem_id}{item.self_review && ' ✓'}
          </button>)}
        </nav>
        {reviewProblem && <ContestSelfReview key={viewedContest.id + ':' + reviewProblem.id}
          problem={reviewProblem} result={reviewItem} answer={viewedContest.answers?.[reviewProblem.id] || {}}
          loadSolution={signal => onLoadSolution(viewedContest.id, reviewProblem.id, signal)}
          onSave={async review => {
            await onSaveReview(viewedContest, reviewProblem.id, review);
            const next = items.find(item => item.problem_id !== reviewProblem.id && !item.self_review);
            setReviewProblemId(next?.problem_id || reviewProblem.id);
          }}/>}
        <div className="contest-results-list">
          {items.map((item, idx) => (
            <article className="card contest-result-row" key={item.problem_id}>
              <div>
                <small>{idx + 1}. {item.problem_id} · {(item.section && sections[item.section]) || item.section} · {formatLabel(item.answer_format)}</small>
                <h3><MathText text={item.title || item.problem_id} inline /></h3>
              </div>
              <div className="contest-result-meta">
                {item.status !== 'manual_review' && <span className={'code-status-pill ' + (item.passed ? 'is-ac' : 'is-wa')} title={item.status}>
                  {statusLabel(item.status || '')}
                </span>}
                <small className="muted">{Math.round((item.time_spent_seconds || 0) / 60)} мин</small>
                {item.attempt_id && (
                  <button type="button" onClick={() => onOpenAttempt(item.attempt_id!)}>Открыть попытку →</button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  const autoIds = autoPickProblemIds(countMode);
  const chosenMock = pickMode === 'mock' ? mocks.find(m => m.id === mockId) : undefined;
  const chosenIds = pickMode === 'manual' ? manualIds : pickMode === 'mock' ? (chosenMock?.problem_ids || []) : autoIds;
  const startMinutes = chosenMock?.duration_minutes || durationMinutes;
  const titleOf = (id: string) => (catalog?.problems || []).find(p => p.id === id)?.title;

  return (
    <section className="contest-workspace">
      <section className="card contest-builder">
        <SheetHead
          seal="contest"
          brow={activeTrack ? `Трек: ${activeTrack.title}` : 'Тренажёр экзамена'}
          title="Симулятор онлайн-контеста"
          sub={<p>Общий таймер, переключение между задачами и итоговая проверка на скрытых тестах без подсказок.</p>}
        />
        {pickMode !== 'mock' && <ChoiceButtons
          label="Длительность"
          value={String(durationMinutes)}
          onChange={v => setDurationMinutes(Number(v))}
          options={[...new Set([60, 90, 120, 180, durationMinutes])].sort((a, b) => a - b).map(m => ({value: String(m), label: `${m} мин`}))}
        />}
        {pickMode === 'track' && <ChoiceButtons
          label="Число задач"
          value={String(countMode)}
          onChange={v => setCountMode(Number(v))}
          options={[...new Set([5, 10, countMode])].sort((a, b) => a - b).map(n => ({value: String(n), label: `${n} задач`}))}
        />}
        <ChoiceButtons
          label="Подбор задач"
          value={pickMode}
          onChange={v => setPickMode(v === 'manual' || v === 'mock' ? v : 'track')}
          options={[
            {value: 'track', label: <><span>Из активного трека</span><small>{Math.min(countMode, trackProblems.length)} задач готовы</small></>},
            {value: 'manual', label: <><span>Выбрать вручную</span><small>{manualIds.length ? `выбрано ${manualIds.length}` : 'пока 0'}</small></>},
            ...(mocks.length ? [{value: 'mock', label: <><span>Пробный вариант</span><small>{mocks.length} в формате экзамена</small></>}] : []),
          ]}
        />

        {pickMode === 'mock' && (
          <ChoiceButtons
            label="Вариант"
            value={mockId}
            onChange={setMockId}
            options={mocks.map(m => ({value: m.id, label: <><span>{m.title}</span>
              <small>{m.duration_minutes} мин · {m.problem_ids.length} задач{m.description ? ` · ${m.description}` : ''}</small></>}))}
          />
        )}
        {chosenMock && (
          <ol className="contest-mock-list">
            {chosenMock.problem_ids.map(id => {const t = titleOf(id); return <li key={id}>{id}{t ? <> · <MathText text={t} inline /></> : null}</li>;})}
          </ol>
        )}

        {pickMode === 'manual' && (
          <div className="contest-manual-list">
            {trackProblems.slice(0, 60).map(p => {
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
                  <span>{p.id} · <MathText text={p.title} inline /> <small className="muted">({formatLabel(p.answer_format)})</small></span>
                </label>
              );
            })}
          </div>
        )}

        <div className="contest-builder-footer">
          <p className="contest-builder-summary">
            {startMinutes} мин · {chosenIds.length} задач · {pickMode === 'manual' ? 'выбраны вручную' : pickMode === 'mock' ? (chosenMock ? chosenMock.title : 'выберите вариант') : 'из активного трека'}
          </p>
          <button
            type="button"
            className="primary"
            disabled={busy || !catalog?.content_release_id || chosenIds.length === 0}
            onClick={() => void onStartContest({
              track_id: activeTrack?.id || null,
              title: chosenMock ? chosenMock.title : preset?.title || (activeTrack ? `Контест · ${activeTrack.title}` : 'Тренировочный контест'),
              content_release_id: catalog!.content_release_id,
              problem_ids: chosenIds,
              duration_minutes: startMinutes,
              pass_threshold_percent: activeTrack?.pass_threshold_percent ?? 50,
            })}
          >
            Начать контест →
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
                  <small>{new Date(c.started_at || 0).toLocaleDateString('ru-RU')} · {c.duration_minutes} мин · {CONTEST_STATE[c.state] || c.state}</small>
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
