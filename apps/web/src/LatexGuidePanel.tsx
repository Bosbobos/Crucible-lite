import {useMemo, useState} from 'react';
import katex from 'katex';
import {SPACIOUS_FRAC_MACROS} from './MarkdownView';
import {LATEX_GUIDE_SECTIONS} from './latexEditorSupport';

function renderPreview(tex: string): string {
  try {
    return katex.renderToString(tex, {
      displayMode: false,
      throwOnError: false,
      trust: false,
      strict: 'ignore',
      macros: SPACIOUS_FRAC_MACROS,
    });
  } catch {
    return tex;
  }
}

export function LatexGuidePanel({
  active,
  onInsert,
  onClose,
}: {
  active: boolean;
  onInsert: (snippet: string, displayBlock?: boolean) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState(LATEX_GUIDE_SECTIONS[0].id);
  const section = useMemo(
    () => LATEX_GUIDE_SECTIONS.find(item => item.id === tab) ?? LATEX_GUIDE_SECTIONS[0],
    [tab],
  );

  return (
    <section id="latex-guide-panel" className="latex-guide-panel" aria-label="Шпаргалка LaTeX">
      <div className="latex-guide-head">
        <div>
          <strong>Шпаргалка LaTeX</strong>
          <small>
            <kbd>Ctrl+Space</kbd> подсказки · <kbd>Tab</kbd> следующий аргумент · <kbd>Esc</kbd> закрыть меню
          </small>
        </div>
        <button type="button" className="latex-guide-close" aria-label="Закрыть шпаргалку LaTeX" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="latex-guide-tabs" role="tablist" aria-label="Разделы шпаргалки LaTeX">
        {LATEX_GUIDE_SECTIONS.map(item => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === section.id}
            className={item.id === section.id ? 'active' : ''}
            onClick={() => setTab(item.id)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="latex-guide-grid" role="tabpanel">
        {section.items.map(item => {
          const html = renderPreview(item.previewTex);
          return (
            <button
              key={item.code}
              type="button"
              className="latex-guide-item"
              disabled={!active}
              title={active ? 'Нажмите, чтобы вставить в редактор' : item.caption}
              onMouseDown={event => event.preventDefault()}
              onClick={() => onInsert(item.snippet, item.displayBlock)}
            >
              <span className="latex-guide-preview" dangerouslySetInnerHTML={{__html: html}} />
              <code>{item.code}</code>
              <span className="latex-guide-caption">{item.caption}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
