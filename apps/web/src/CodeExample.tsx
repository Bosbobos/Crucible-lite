import './asd-widgets.css';
import {useState} from 'react';
import {PythonEditor} from './LazyModules';

export type CodeExampleData = {id: string; title?: string; code: string; expected_output: string; note?: string};

/** Пример кода из конспекта и его проверенный вывод. Код не выполняется. */
export function CodeExample({data}: {data: CodeExampleData}) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(data.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch { /* Буфер обмена может быть недоступен. */ }
  }
  return <section className="asd-code-block theory-interactive desk-frame" data-theory-ui="true" aria-label={data.title || 'Пример кода Python'}>
    <header className="asd-code-head theory-interactive-head">
      <h4 className="asd-code-title"><span className="theory-interactive-mark" aria-hidden="true">◇</span>{data.title || 'Пример кода'}</h4>
      <span className="asd-code-lang">Python 3</span>
    </header>
    <div className="theory-spread asd-code-spread">
      <div className="asd-code-source">
        <div className="asd-code-editor-wrap">
          <div className="asd-code-editor-menu">
            <button type="button" className="asd-code-copy" onClick={() => void copy()}>{copied ? 'Скопировано' : 'Копировать'}</button>
          </div>
          <PythonEditor value={data.code} onChange={() => {}} readOnly/>
        </div>
      </div>
      <div className="asd-code-results">
        <div className="asd-code-output">
          <div className="asd-code-output-head"><span>Вывод</span></div>
          <pre className="asd-code-stdout">{data.expected_output || '(пустой вывод)'}</pre>
        </div>
      </div>
    </div>
    {data.note && <p className="asd-code-note">{data.note}</p>}
  </section>;
}
