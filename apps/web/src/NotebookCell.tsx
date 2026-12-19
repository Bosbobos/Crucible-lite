import './asd-widgets.css';
import {useEffect, useRef, useState} from 'react';
import {PythonEditor} from './LazyModules';
import {kernelFor, type CellState} from './notebookKernel';

export type NotebookCellData = {
  page: string;   // ключ ядра: ячейки одной страницы делят состояние
  n: number;      // порядок ячейки на странице
  code: string;   // наша версия на numpy/matplotlib (помечена как составленная не по источнику)
  output?: string; // сохранённый проверенный вывод: показывается до запуска
  figure?: string; // путь к сохранённому графику: показывается до запуска
};

/* Ячейка страницы-ноутбука. Оформление — классы asd-code (InteractiveCodeBlock),
   отличие только в исполнении: Pyodide в браузере, одно ядро на страницу. */
export function NotebookCell({data}: {data: NotebookCellData}) {
  const kernel = kernelFor(data.page);
  const [code, setCode] = useState(data.code);
  const [state, setState] = useState<CellState>({status: 'idle'});
  const [copied, setCopied] = useState(false);
  const codeRef = useRef(code);
  codeRef.current = code;

  useEffect(() => kernel.register(data.n, {getCode: () => codeRef.current, setState}), [kernel, data.n]);

  const busy = state.status === 'queued' || state.status === 'running';
  const out = state.output;
  const edited = code !== data.code;
  const run = () => void kernel.run(data.n);
  const statusText =
    state.status === 'queued' ? 'В очереди' :
    state.status === 'running' ? (kernel.booted ? 'Выполняется…' : 'Загружаю Python, первый запуск…') :
    state.status === 'error' ? 'Ошибка' :
    state.status === 'done' ? 'Выполнено' :
    data.n > 1 ? 'Ячейки выше выполнятся сами' : '';

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {/* буфер обмена может быть недоступен */}
  }

  const hasRunOutput = Boolean(out && (out.stdout || out.result || out.error || out.images.length));
  const hasSaved = Boolean(data.output || data.figure);

  return (
    <section className="asd-code-block nb-cell theory-interactive desk-frame" data-theory-ui="true" aria-label={`Ячейка Python ${data.n}`}>
      <header className="asd-code-head theory-interactive-head">
        <h4 className="asd-code-title"><span className="theory-interactive-mark" aria-hidden="true">◇</span>Ячейка {data.n}</h4>
        <span className="asd-code-lang">Python · NumPy</span>
      </header>

      <div className="theory-spread asd-code-spread">
        <div className="asd-code-source">
          <div className="asd-code-editor-wrap">
            <div className="asd-code-editor-menu">
              {edited
                ? <button type="button" className="asd-code-copy" onClick={() => setCode(data.code)}>Вернуть исходный код</button>
                : <span/>}
              <button type="button" className="asd-code-copy" onClick={() => void copy()}>
                {copied ? 'Скопировано' : 'Копировать'}
              </button>
            </div>
            <PythonEditor value={code} onChange={setCode} readOnly={busy} onRun={busy ? undefined : run}/>
          </div>
        </div>
        <div className="asd-code-results">
          <div className="asd-code-actionbar">
            <div className="asd-code-actions">
              <button type="button" className="primary asd-code-run" disabled={busy} onClick={run}>
                {busy ? 'Выполняется…' : <>Запустить <span aria-hidden="true">→</span></>}
              </button>
              {state.status !== 'idle' && (
                <button type="button" onClick={() => kernel.restart()}>Перезапустить ядро</button>
              )}
            </div>
            <span className={'asd-code-save-state' + (state.status === 'error' ? ' is-error' : '')} role="status">{statusText}</span>
          </div>

          {(hasRunOutput || (!out && hasSaved)) && (
            <div className="asd-code-output" aria-live="polite">
              <div className="asd-code-output-head"><span>{out ? 'Результат запуска' : 'Сохранённый вывод'}</span></div>
              {out ? (
                <>
                  {out.stdout && <pre className="asd-code-stdout">{out.stdout}</pre>}
                  {out.result && <pre className="asd-code-stdout">{out.result}</pre>}
                  {out.images.map((src, i) => <img key={i} className="nb-cell-figure" src={'data:image/png;base64,' + src} alt="График, построенный ячейкой"/>)}
                  {out.error && <pre className="asd-code-stderr">{out.error}</pre>}
                </>
              ) : (
                <>
                  {data.output && <pre className="asd-code-stdout">{data.output}</pre>}
                  {data.figure && <img className="nb-cell-figure" src={data.figure} alt="График из сохранённого вывода ячейки"/>}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
