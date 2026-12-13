import {useEffect, useRef, useState} from 'react';
import {PythonEditor} from './LazyModules';
import {kernelFor, type CellState} from './notebookKernel';

export type NotebookCellData = {
  page: string;   // ключ ядра: ячейки одной страницы делят состояние
  n: number;      // порядок ячейки на странице
  code: string;   // наша версия на numpy/matplotlib (помечена как составленная не по источнику)
  output?: string; // сохранённый проверенный вывод: показывается до запуска
};

export function NotebookCell({data}: {data: NotebookCellData}) {
  const kernel = kernelFor(data.page);
  const [code, setCode] = useState(data.code);
  const [state, setState] = useState<CellState>({status: 'idle'});
  const codeRef = useRef(code);
  codeRef.current = code;

  useEffect(() => kernel.register(data.n, {getCode: () => codeRef.current, setState}), [kernel, data.n]);

  const busy = state.status === 'queued' || state.status === 'running';
  const out = state.output;
  const statusText =
    state.status === 'queued' ? 'В очереди' :
    state.status === 'running' ? (kernel.booted ? 'Выполняется…' : 'Загружаю Python (первый запуск, ~20 МБ)…') :
    state.status === 'error' ? 'Ошибка' : '';

  return (
    <section className="nb-cell" data-theory-ui="true" aria-label="Ячейка Python">
      <div className="nb-cell-bar">
        <span className="nb-cell-status" role="status">{statusText}</span>
        <button type="button" className="nb-cell-run" disabled={busy} onClick={() => void kernel.run(data.n)}
          title="Выполнить ячейку (и все невыполненные выше)">▶ Запустить</button>
      </div>
      <PythonEditor value={code} onChange={setCode} onRun={busy ? undefined : () => void kernel.run(data.n)}/>
      {!out && data.output && <div className="nb-cell-out"><pre>{data.output}</pre></div>}
      {out && (out.stdout || out.result || out.error || out.images.length > 0) && (
        <div className="nb-cell-out" aria-live="polite">
          {out.stdout && <pre>{out.stdout}</pre>}
          {out.result && <pre>{out.result}</pre>}
          {out.images.map((src, i) => <img key={i} src={'data:image/png;base64,' + src} alt="График, построенный ячейкой"/>)}
          {out.error && <pre className="nb-cell-err">{out.error}</pre>}
        </div>
      )}
      {state.status !== 'idle' && (
        <button type="button" className="nb-cell-restart" onClick={() => kernel.restart()}>Перезапустить ядро страницы</button>
      )}
    </section>
  );
}
