import {useEffect, useRef, useState} from 'react';
import {PythonEditor} from './LazyModules';
import type {PythonEditorApi} from './PythonEditor';

import type {JsonRecord} from './domainTypes';

export interface CodeSampleTest {
  name?: string;
  description?: string;
  input?: string;
  args?: unknown;
  args_json?: string;
  expected?: unknown;
  expected_json?: string;
  expected_output?: string;
  output?: unknown;
}

export interface CodeTestCaseResult {
  name?: string;
  status: string;
  passed?: boolean;
  input?: string;
  expected?: unknown;
  actual?: unknown;
  actual_output?: string;
  stdout?: string;
  stderr?: string;
  error?: string;
  error_message?: string;
  truncated?: boolean;
  time_ms?: number;
  elapsed_ms?: number;
  memory_kb?: number;
}

export interface CodeRunResult {
  status?: string;
  overall_status?: string;
  verdict?: string;
  passed?: number | boolean;
  total?: number;
  passed_count?: number;
  total_count?: number;
  time_ms?: number;
  elapsed_ms?: number;
  max_elapsed_ms?: number;
  memory_kb?: number;
  peak_memory_mb?: number;
  failed_test_number?: number;
  failed_test_group?: string;
  hidden_summary?: {passed?: number; total?: number; passed_count?: number; total_count?: number; overall_status?: string; groups?: Record<string, {passed: number; total: number}>};
  stdout?: string;
  stderr?: string;
  error?: string;
  error_message?: string;
  actual_output?: string;
  truncated?: boolean;
  compile_error?: string;
  message?: string;
  sample_results?: CodeTestCaseResult[];
  results?: CodeTestCaseResult[];
  output?: unknown;
}

export interface CodeMeta {
  io_mode?: string;
  entrypoint?: string;
  language?: string;
  template?: string;
  starter_code?: string;
  time_limit_ms?: number;
  memory_limit_mb?: number;
  hidden_test_count?: number;
  sample_tests?: CodeSampleTest[];
}

type Submission = {
  id: string;
  status: 'queued' | 'running' | 'finished' | 'error';
  code?: string;
  created_at: string;
  current_test: number;
  total_tests: number;
  result?: CodeRunResult;
};

type Judge = {
  path: string;
  request: <T = any>(path: string, method?: string, body?: object, signal?: AbortSignal) => Promise<T>;
  mutate: <T = any>(suffix: string, body: JsonRecord) => Promise<T>;
};

const isPending = (submission: Submission | null) =>
  submission?.status === 'queued' || submission?.status === 'running';

const STATUS_BADGES: Record<string, {label: string; cls: string}> = {
  AC: {label: 'AC · Пройдено', cls: 'is-ac'},
  WA: {label: 'WA · Неверный ответ', cls: 'is-wa'},
  TLE: {label: 'TLE · Превышен лимит времени', cls: 'is-tle'},
  MLE: {label: 'MLE · Превышен лимит памяти', cls: 'is-mle'},
  OLE: {label: 'OLE · Превышен лимит вывода', cls: 'is-re'},
  RE: {label: 'RE · Ошибка выполнения', cls: 'is-re'},
  SKIPPED: {label: 'Не отправлено', cls: 'is-wa'},
};

export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  codeMeta,
  sampleRun,
  autoGrade,
  busy = false,
  onRunSamples,
  onSubmitCode,
  onFinishCode,
  judge,
  submitLabel = 'Отправить на тесты →',
}: {
  value: string;
  onChange: (next: string) => void;
  readOnly?: boolean;
  codeMeta?: CodeMeta | null;
  sampleRun?: CodeRunResult | null;
  autoGrade?: CodeRunResult | null;
  busy?: boolean;
  onRunSamples?: () => void;
  onSubmitCode?: () => void;
  onFinishCode?: () => void;
  judge?: Judge;
  submitLabel?: string;
}) {
  const sampleTests: CodeSampleTest[] = codeMeta?.sample_tests || [];
  const [activeSampleIdx, setActiveSampleIdx] = useState(0);
  const [tab, setTab] = useState<'samples' | 'custom' | 'history'>('samples');
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [history, setHistory] = useState<Submission[]>([]);
  const [nextBefore, setNextBefore] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState(codeMeta?.io_mode === 'function' ? '[]' : '');
  const [customRun, setCustomRun] = useState<CodeRunResult | null>(null);
  const [showSamples, setShowSamples] = useState(false);
  const [working, setWorking] = useState(false);
  const [judgeError, setJudgeError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const editorApi = useRef<PythonEditorApi | null>(null);
  const loadingRef = useRef(false);
  const request = judge?.request;
  const path = judge?.path;
  const pendingId = isPending(submission) ? submission?.id : null;

  useEffect(() => {
    if (!request || !path) return;
    const controller = new AbortController();
    const signal = controller.signal;
    request(path + '/code-submissions', 'GET', undefined, signal).then(async data => {
      if (signal.aborted) return;
      setHistory(data.items);
      setNextBefore(data.next_before);
      const latest = data.items[0];
      if (!latest) return;
      const item = await request(path + '/code-submissions/' + latest.id, 'GET', undefined, signal);
      if (!signal.aborted) setSubmission(current => current || item);
    }).catch(error => {
      if (!signal.aborted) setJudgeError(error.message);
    });
    return () => controller.abort();
  }, [path, request]);

  useEffect(() => {
    if (!request || !path || !pendingId) return;
    const controller = new AbortController();
    let timer: number;
    // Проверка обычно укладывается в секунды: начинаем с 0,5 с и растягиваем паузу до 4 с.
    // Если сервер раз за разом отвечает ошибкой, через 8 попыток перестаём опрашивать.
    let delay = 500, failures = 0;
    async function poll() {
      if (controller.signal.aborted) return;
      try {
        const item: Submission = await request!(path + '/code-submissions/' + pendingId, 'GET', undefined, controller.signal);
        if (controller.signal.aborted) return;
        failures = 0;
        setJudgeError('');
        setSubmission(item);
        setHistory(items => [item, ...items.filter(other => other.id !== item.id)]);
        if (!isPending(item)) return;
      } catch (error) {
        if (controller.signal.aborted) return;
        failures += 1;
        if (failures >= 8) {
          setJudgeError((error as Error).message + ' Проверка не отвечает — обновите страницу позже.');
          return;
        }
        setJudgeError((error as Error).message);
      }
      delay = Math.min(delay * 1.5, 4000);
      timer = window.setTimeout(poll, delay);
    }
    timer = window.setTimeout(poll, delay);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [pendingId, path, request]);

  async function judgeAction(action: () => Promise<void>) {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setWorking(true);
    setJudgeError('');
    try {
      await action();
    } catch (error) {
      setJudgeError((error as Error).message);
    } finally {
      loadingRef.current = false;
      setWorking(false);
    }
  }

  function submitCode() {
    if (!judge) return onSubmitCode?.();
    void judgeAction(async () => {
      const queued = await judge.mutate('/code-submissions', {code: value});
      const item = {...queued, code: value};
      setShowSamples(false);
      setSubmission(item);
      setHistory(items => [item, ...items.filter(other => other.id !== item.id)]);
    });
  }

  function runCustom() {
    if (!judge) return;
    void judgeAction(async () => {
      const key = codeMeta?.io_mode === 'function' ? 'custom_args_json' : 'custom_input';
      setCustomRun(await judge.mutate('/code-run-custom', {code: value, [key]: customInput}));
    });
  }

  function replaceCode(text: string) {
    if (editorApi.current) editorApi.current.replaceAll(text);
    else onChange(text);
  }

  function restoreCode(id: string) {
    if (!judge) return;
    void judgeAction(async () => {
      const item: Submission = await judge.request(judge.path + '/code-submissions/' + id);
      replaceCode(item.code || '');
      setShowSamples(false);
      setSubmission(item);
    });
  }

  function loadOlder() {
    if (!judge || !nextBefore) return;
    void judgeAction(async () => {
      const data = await judge.request(judge.path + '/code-submissions?before=' + encodeURIComponent(nextBefore));
      setHistory(items => [...items, ...data.items.filter((item: Submission) => !items.some(other => other.id === item.id))]);
      setNextBefore(data.next_before);
    });
  }


  useEffect(() => {
    setActiveSampleIdx(0);
  }, [codeMeta?.entrypoint, sampleTests.length]);

  const activeSample = sampleTests[activeSampleIdx] || sampleTests[0];
  const submissionGrade = submission?.result?.overall_status ? submission.result : null;
  const latestRun = autoGrade || (showSamples ? (sampleRun || submissionGrade) : (submissionGrade || sampleRun));
  const activeJob = isPending(submission);
  const disabled = busy || working || activeJob;
  const canFinish = submission?.status === 'finished' && submission.code === value;
  const resultsList: CodeTestCaseResult[] = latestRun?.sample_results || latestRun?.results || [];
  const activeResult = resultsList[activeSampleIdx];
  const badge = latestRun?.overall_status ? STATUS_BADGES[latestRun.overall_status] : null;

  return (
    <section className="code-workbench" aria-label="Редактор кода Python">
      <div className="notebook-header">
        <div>
          <h2>Решение · Python</h2>
          <small className="muted">
            {codeMeta?.io_mode === 'function' && codeMeta?.entrypoint
              ? `Функция ${codeMeta.entrypoint}(...)`
              : 'Ввод/вывод stdin → stdout'}
            {' · '}
            TL {((codeMeta?.time_limit_ms || 2000) / 1000).toFixed(1)} с · ML {codeMeta?.memory_limit_mb || 256} МБ
            {typeof codeMeta?.hidden_test_count === 'number' && ` · скрытых тестов: ${codeMeta.hidden_test_count}`}
          </small>
        </div>
        {!readOnly && codeMeta?.starter_code && value !== codeMeta.starter_code && (
          confirmReset ? <span className="code-reset-confirm" role="group" aria-label="Подтверждение сброса">
            <span>Заменить код шаблоном?</span>
            <button type="button" className="text-button" disabled={disabled} onClick={() => {setConfirmReset(false); replaceCode(codeMeta.starter_code || '');}}>Да, сбросить</button>
            <button type="button" className="text-button" onClick={() => setConfirmReset(false)}>Нет</button>
          </span> : <button
            type="button"
            className="text-button"
            disabled={disabled}
            title="Код можно вернуть через Ctrl+Z"
            onClick={() => setConfirmReset(true)}
          >
            Сбросить шаблон
          </button>
        )}
      </div>

      <PythonEditor value={value} onChange={onChange} readOnly={readOnly} apiRef={editorApi}
        onRun={readOnly ? undefined : () => {
          if (disabled || !value.trim()) return;
          if (onRunSamples) {setTab('samples'); setShowSamples(true); onRunSamples();}
          else if (onSubmitCode || judge) submitCode();
        }}/>
      {!readOnly && <small className="code-shortcuts muted">{onRunSamples ? '⌘/Ctrl+Enter — запустить на примерах' : (onSubmitCode || judge) ? '⌘/Ctrl+Enter — отправить' : ''}{(onRunSamples || onSubmitCode || judge) ? ' · ' : ''}⌘/Ctrl+/ — комментарий · Ctrl+Z — отменить</small>}

      {!readOnly && (onRunSamples || onSubmitCode || judge) && (
        <div className="button-row code-actions">
          {onRunSamples && (
            <button type="button" disabled={disabled || !value.trim()} onClick={() => {setTab('samples'); setShowSamples(true); onRunSamples();}}>
              Запустить на примерах
            </button>
          )}
          {(onSubmitCode || judge) && (
            <button type="button" className="primary" disabled={disabled || !value.trim()} onClick={submitCode}>
              {submitLabel}
            </button>
          )}
          {canFinish && onFinishCode && (
            <button type="button" disabled={disabled} onClick={onFinishCode}>Перейти к сверке</button>
          )}
        </div>
      )}

      {judgeError && <p role="alert">{judgeError}</p>}
      {submission?.status === 'error' && <p role="alert">{submission.result?.message}</p>}
      {activeJob && <p role="status">{submission?.status === 'queued' ? 'Посылка в очереди'
        : submission?.current_test ? `Тестирование: тест ${submission.current_test} / ${submission.total_tests}`
          : 'Подготовка тестов…'}</p>}

      {latestRun && (
        <div className="code-verdict-banner" role="status">
          <div className="code-verdict-head">
            {badge && <span className={'code-status-pill ' + badge.cls}>{badge.label}</span>}
            <strong>
              Пройдено тестов: {latestRun.passed_count} / {latestRun.total_count}
            </strong>
            {typeof latestRun.max_elapsed_ms === 'number' && (
              <small className="muted">макс. время {latestRun.max_elapsed_ms} мс</small>
            )}
          </div>
          {latestRun.failed_test_number != null && <p>Первый сбой: тест {latestRun.failed_test_number} · {{
            sample: 'пример', edge: 'граничный', stress: 'нагрузочный',
          }[latestRun.failed_test_group as string] || latestRun.failed_test_group}</p>}
          {typeof latestRun.peak_memory_mb === 'number' && <small className="muted">пик памяти {latestRun.peak_memory_mb} МБ</small>}
          {latestRun.hidden_summary && (latestRun.hidden_summary.total_count ?? 0) > 0 && (
            <p className="muted">
              Скрытые тесты: {latestRun.hidden_summary.passed_count} / {latestRun.hidden_summary.total_count} (
              {latestRun.hidden_summary.overall_status === 'SKIPPED' ? 'пропущены' : latestRun.hidden_summary.overall_status})
            </p>
          )}
        </div>
      )}

      {judge && <div className="segmented judge-tabs" role="group" aria-label="Режим проверки">
        <button type="button" aria-pressed={tab === 'samples'} onClick={() => setTab('samples')}>Примеры</button>
        {!readOnly && <button type="button" aria-pressed={tab === 'custom'} onClick={() => setTab('custom')}>Свой тест</button>}
        <button type="button" aria-pressed={tab === 'history'} onClick={() => setTab('history')}>Посылки</button>
      </div>}

      {judge && tab === 'custom' && !readOnly && <div className="sample-tests-panel sample-test-body judge-custom">
        <label>
          {codeMeta?.io_mode === 'function' ? 'Аргументы функции (JSON-массив)' : 'Ввод stdin'}
          <textarea value={customInput} onChange={event => setCustomInput(event.target.value)} rows={4} maxLength={65536}/>
        </label>
        <button type="button" disabled={disabled || !value.trim()} onClick={runCustom}>Запустить свой тест</button>
        {customRun && <div role="status">
          <p>{customRun.status} · {customRun.elapsed_ms} мс · {customRun.peak_memory_mb} МБ</p>
          {customRun.error_message && <p>{customRun.error_message}</p>}
          <pre>{customRun.actual_output || '—'}</pre>
          {codeMeta?.io_mode === 'function' && customRun.stdout && <pre>{customRun.stdout}</pre>}
          {customRun.stderr && <pre className="sample-stderr">{customRun.stderr}</pre>}
          {customRun.truncated && <small>Превью ограничено 4 КиБ</small>}
        </div>}
      </div>}

      {judge && tab === 'history' && <div className="sample-tests-panel sample-test-body judge-history">
        {!history.length && <p>Посылок пока нет.</p>}
        {history.length > 0 && <ul aria-label="История посылок">{history.map(item => (
          <li key={item.id}>
            <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString('ru-RU')}</time>
            {' · '}{item.result?.overall_status || ({queued: 'В очереди', running: 'Проверяется', finished: 'Проверено', error: 'Ошибка сервиса'}[item.status])}
            {item.result?.failed_test_number && ` · тест ${item.result.failed_test_number}`}
            {item.result?.overall_status && ` · ${item.result.max_elapsed_ms} мс · ${item.result.peak_memory_mb} МБ`}
            {!readOnly && <button type="button" disabled={disabled} onClick={() => restoreCode(item.id)}>Подставить код</button>}
          </li>
        ))}</ul>}
        {nextBefore && <button type="button" disabled={working} onClick={loadOlder}>Ранее</button>}
      </div>}

      {tab === 'samples' && sampleTests.length > 0 && (
        <div className="sample-tests-panel">
          <div className="segmented sample-tabs" role="tablist" aria-label="Примеры тестов">
            {sampleTests.map((t: CodeSampleTest, idx: number) => {
              const res = resultsList[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeSampleIdx}
                  onClick={() => setActiveSampleIdx(idx)}
                >
                  Пример {idx + 1}
                  {res ? ` · ${res.status}` : ''}
                </button>
              );
            })}
          </div>
          {activeSample && (
            <div className="sample-test-body">
              {activeSample.description && <p className="muted">{activeSample.description}</p>}
              <div className="sample-io-grid">
                <div>
                  <small>Вход</small>
                  <pre>{codeMeta?.io_mode === 'function' ? (activeSample.args_json || '[]') : (activeSample.input || '—')}</pre>
                </div>
                <div>
                  <small>Ожидаемый вывод</small>
                  <pre>{codeMeta?.io_mode === 'function' ? (activeSample.expected_json || '') : (activeSample.expected_output || '')}</pre>
                </div>
                {activeResult && (
                  <div>
                    <small>Ваш вывод ({activeResult.status}, {activeResult.elapsed_ms} мс)</small>
                    <pre>{activeResult.actual_output || (activeResult.error_message || '—')}</pre>
                    {activeResult.truncated && <small>Превью ограничено 4 КиБ</small>}
                    {activeResult.stderr && <pre className="sample-stderr">{activeResult.stderr}</pre>}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
