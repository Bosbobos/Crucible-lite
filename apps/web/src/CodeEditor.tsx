import {useEffect, useMemo, useRef, useState} from 'react';
import {Compartment, EditorState} from '@codemirror/state';
import {EditorView, highlightActiveLine, keymap, lineNumbers, placeholder} from '@codemirror/view';
import {defaultKeymap, history, historyKeymap, indentWithTab} from '@codemirror/commands';
import {
  StreamLanguage,
  bracketMatching,
  defaultHighlightStyle,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';

type Obj = Record<string, any>;

const PY_KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class',
  'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global',
  'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise',
  'return', 'try', 'while', 'with', 'yield',
]);

const PY_BUILTINS = new Set([
  'abs', 'all', 'any', 'bin', 'bool', 'dict', 'divmod', 'enumerate', 'filter', 'float',
  'frozenset', 'hex', 'int', 'isinstance', 'len', 'list', 'map', 'max', 'min', 'next',
  'ord', 'pow', 'print', 'range', 'reversed', 'round', 'set', 'sorted', 'str', 'sum',
  'tuple', 'zip', 'input', 'chr',
]);

const pythonHighlight = StreamLanguage.define({
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.peek() === '#') {
      stream.skipToEnd();
      return 'comment';
    }
    const ch = stream.peek();
    if (ch === '"' || ch === "'") {
      const quote = stream.next();
      let escaped = false;
      while (!stream.eol()) {
        const c = stream.next();
        if (escaped) {
          escaped = false;
        } else if (c === '\\') {
          escaped = true;
        } else if (c === quote) {
          break;
        }
      }
      return 'string';
    }
    if (/\d/.test(ch || '')) {
      stream.match(/^[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/);
      return 'number';
    }
    if (/[A-Za-z_]/.test(ch || '')) {
      stream.match(/^[A-Za-z_][A-Za-z0-9_]*/);
      const word = stream.current();
      if (PY_KEYWORDS.has(word)) return 'keyword';
      if (PY_BUILTINS.has(word)) return 'variableName.special';
      return 'variableName';
    }
    stream.next();
    return null;
  },
});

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
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const readOnlyCompartment = useMemo(() => new Compartment(), []);
  const sampleTests: Obj[] = codeMeta?.sample_tests || [];
  const [activeSampleIdx, setActiveSampleIdx] = useState(0);

  useEffect(() => {
    setActiveSampleIdx(0);
  }, [codeMeta?.entrypoint, sampleTests.length]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          history(),
          bracketMatching(),
          indentUnit.of('    '),
          pythonHighlight,
          syntaxHighlighting(defaultHighlightStyle, {fallback: true}),
          keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
          placeholder('# Напишите решение на Python…'),
          readOnlyCompartment.of([
            EditorState.readOnly.of(readOnly),
            EditorView.editable.of(!readOnly),
          ]),
          EditorView.updateListener.of(update => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      }),
      parent: host,
    });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [readOnlyCompartment]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompartment.reconfigure([
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
      ]),
    });
  }, [readOnly, readOnlyCompartment]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({changes: {from: 0, to: current.length, insert: value}});
    }
  }, [value]);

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

      <div ref={hostRef} className="code-editor-host" />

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
