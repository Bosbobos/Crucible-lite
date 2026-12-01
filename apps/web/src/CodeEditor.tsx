import {useEffect, useState} from 'react';
import {PythonEditor} from './PythonEditor';

type Obj = Record<string, any>;

const STATUS_BADGES: Record<string, {label: string; cls: string}> = {
  AC: {label: 'AC · Пройдено', cls: 'is-ac'},
  WA: {label: 'WA · Неверный ответ', cls: 'is-wa'},
  TLE: {label: 'TLE · Превышен лимит времени', cls: 'is-tle'},
  MLE: {label: 'MLE · Превышен лимит памяти', cls: 'is-mle'},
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
  submitLabel = 'Отправить на тесты →',
}: {
  value: string;
  onChange: (next: string) => void;
  readOnly?: boolean;
  codeMeta?: Obj | null;
  sampleRun?: Obj | null;
  autoGrade?: Obj | null;
  busy?: boolean;
  onRunSamples?: () => void;
  onSubmitCode?: () => void;
  submitLabel?: string;
}) {
  const sampleTests: Obj[] = codeMeta?.sample_tests || [];
  const [activeSampleIdx, setActiveSampleIdx] = useState(0);

  useEffect(() => {
    setActiveSampleIdx(0);
  }, [codeMeta?.entrypoint, sampleTests.length]);

  const activeSample = sampleTests[activeSampleIdx] || sampleTests[0];
  const latestRun = autoGrade || sampleRun;
  const resultsList: Obj[] = latestRun?.sample_results || latestRun?.results || [];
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
        {!readOnly && codeMeta?.starter_code && (
          <button
            type="button"
            className="text-button"
            disabled={busy}
            onClick={() => onChange(codeMeta.starter_code)}
          >
            Сбросить шаблон
          </button>
        )}
      </div>

      <PythonEditor value={value} onChange={onChange} readOnly={readOnly}/>

      {!readOnly && (onRunSamples || onSubmitCode) && (
        <div className="button-row code-actions">
          {onRunSamples && (
            <button type="button" disabled={busy} onClick={onRunSamples}>
              Запустить на примерах
            </button>
          )}
          {onSubmitCode && (
            <button type="button" className="primary" disabled={busy} onClick={onSubmitCode}>
              {submitLabel}
            </button>
          )}
        </div>
      )}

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
          {latestRun.hidden_summary && latestRun.hidden_summary.total_count > 0 && (
            <p className="muted">
              Скрытые тесты: {latestRun.hidden_summary.passed_count} / {latestRun.hidden_summary.total_count} (
              {latestRun.hidden_summary.overall_status})
            </p>
          )}
        </div>
      )}

      {sampleTests.length > 0 && (
        <div className="sample-tests-panel">
          <div className="segmented sample-tabs" role="tablist" aria-label="Примеры тестов">
            {sampleTests.map((t: Obj, idx: number) => {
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
