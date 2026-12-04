import {forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState} from 'react';
import {Compartment, EditorSelection, EditorState, StateEffect, StateField} from '@codemirror/state';
import {EditorView, keymap, placeholder, highlightActiveLine} from '@codemirror/view';
import {defaultKeymap, history, historyKeymap, isolateHistory} from '@codemirror/commands';
import {
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  nextSnippetField,
  prevSnippetField,
  snippet,
} from '@codemirror/autocomplete';
import {markdown} from '@codemirror/lang-markdown';
import {bracketMatching, defaultHighlightStyle, syntaxHighlighting} from '@codemirror/language';
import katex from 'katex';
import {SPACIOUS_FRAC_MACROS} from './MarkdownView';
import {
  activeLatexSignature,
  formulaAt,
  latexCompletionSource,
  latexDiagnosticsExtension,
  latexHighlightPlugin,
} from './latexEditorSupport';
import type {FormulaMatch, LatexDiagnostic} from './latexEditorSupport';

export {formulaAt};

function escaped(text: string, at: number) {
  let count = 0;
  while (at > 0 && text[--at] === '\\') count++;
  return count % 2 === 1;
}

const insertedPair = StateEffect.define<{at: number; mark: string}>();
const freshPair = StateField.define<{at: number; mark: string} | null>({
  create: () => null,
  update(value, transaction) {
    let next = transaction.docChanged || transaction.selection ? null : value;
    for (const effect of transaction.effects) if (effect.is(insertedPair)) next = effect.value;
    return next;
  },
});

const pairedMarks = EditorView.inputHandler.of((view, from, to, text) => {
  if (view.state.readOnly || view.composing || !['$', '*', '_', '`'].includes(text)) return false;
  const doc = view.state.doc.toString();
  if (escaped(doc, from) || (text !== '$' && formulaAt(doc, from))) return false;
  const selected = doc.slice(from, to);
  if (selected) {
    view.dispatch({
      changes: {from, to, insert: text + selected + text},
      selection: EditorSelection.range(from + 1, to + 1),
      userEvent: 'input.type',
    });
    return true;
  }
  const before = doc.slice(from - 1, from);
  const after = doc.slice(from, from + 1);
  const fresh = view.state.field(freshPair);
  if (text !== '`' && fresh?.at === from && fresh.mark === text && before === text && after === text) {
    view.dispatch({
      changes: {from: from - 1, to: from + 1, insert: text.repeat(4)},
      selection: {anchor: from + 1},
      userEvent: 'input.type',
    });
    return true;
  }
  if (after === text) {
    view.dispatch({selection: {anchor: from + 1}, userEvent: 'select'});
    return true;
  }
  // Stars and underscores inside words are literal; math and code can start anywhere.
  if (text !== '$' && text !== '`' && /[\p{L}\p{N}]/u.test(before)) return false;
  view.dispatch({
    changes: {from, to, insert: text + text},
    selection: {anchor: from + 1},
    effects: insertedPair.of({at: from + 1, mark: text}),
    userEvent: 'input.type',
  });
  return true;
});

function skipPairedDelimiter(editor: EditorView): boolean {
  const pos = editor.state.selection.main.head;
  const next = editor.state.doc.sliceString(pos, pos + 1);
  if (!editor.state.selection.main.empty || !next || !')]}"\'$*_`'.includes(next)) return false;
  editor.dispatch({selection: {anchor: pos + 1}});
  return true;
}

export type MathEditorHandle = {
  formula: () => void;
  insertSnippet: (template: string, displayBlock?: boolean) => void;
};

export const MathEditor = forwardRef<
  MathEditorHandle,
  {value: string; onChange: (text: string) => void; readOnly: boolean; hideFormulaPeek?: boolean}
>(function MathEditor({value, onChange, readOnly, hideFormulaPeek = false}, ref) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const callback = useRef(onChange);
  const diagCallback = useRef<(diag: LatexDiagnostic | null) => void>(() => {});
  const editable = useRef(new Compartment());
  const [cursorInfo, setCursorInfo] = useState<{formula: FormulaMatch | null; signature: string | null}>({
    formula: null,
    signature: null,
  });
  const [activeError, setActiveError] = useState<LatexDiagnostic | null>(null);

  callback.current = onChange;
  diagCallback.current = setActiveError;

  useEffect(() => {
    if (!host.current) return;
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          editable.current.of([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
          EditorState.languageData.of(() => [{closeBrackets: {brackets: ['(', '[', '{', '"', "'"], before: ')]}:;>$*_`'}}]),
          EditorView.scrollMargins.of(() => ({top: 80, bottom: 96})),
          history(),
          markdown(),
          syntaxHighlighting(defaultHighlightStyle),
          bracketMatching(),
          latexHighlightPlugin,
          latexDiagnosticsExtension(SPACIOUS_FRAC_MACROS, diag => diagCallback.current(diag)),
          EditorView.lineWrapping,
          highlightActiveLine(),
          freshPair,
          pairedMarks,
          closeBrackets(),
          autocompletion({
            override: [latexCompletionSource],
            activateOnTyping: true,
            maxRenderedOptions: 14,
            icons: false,
          }),
          keymap.of([
            {
              key: 'Tab',
              run: editorView =>
                acceptCompletion(editorView) || nextSnippetField(editorView) || skipPairedDelimiter(editorView),
            },
            {
              key: 'Shift-Tab',
              run: prevSnippetField,
            },
            ...completionKeymap,
            {
              key: 'Backspace',
              run: editorView => {
                const {from, to, empty} = editorView.state.selection.main;
                if (!empty || editorView.state.readOnly) return false;
                const text = editorView.state.doc.toString();
                for (const [open, close] of [
                  ['$', '$'],
                  ['*', '*'],
                  ['_', '_'],
                  ['`', '`'],
                  ['(', ')'],
                  ['[', ']'],
                  ['{', '}'],
                  ['"', '"'],
                  ["'", "'"],
                ]) {
                  const count =
                    open === close && text.slice(from - 2, from + 2) === open.repeat(4)
                      ? 2
                      : text[from - 1] === open && text[from] === close
                        ? 1
                        : 0;
                  if (count) {
                    editorView.dispatch({
                      changes: {from: from - count, to: to + count, insert: ''},
                      selection: {anchor: from - count},
                      annotations: isolateHistory.of('full'),
                      userEvent: 'delete.backward',
                    });
                    return true;
                  }
                }
                return false;
              },
            },
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
          ]),
          placeholder('Начните с идеи или первого преобразования…'),
          EditorView.contentAttributes.of({
            'aria-label': 'Черновик решения',
            'aria-multiline': 'true',
            spellcheck: 'false',
          }),
          EditorView.updateListener.of(update => {
            if (update.docChanged) callback.current(update.state.doc.toString());
            if (update.docChanged || update.selectionSet || update.focusChanged) {
              if (!update.view.hasFocus) {
                setCursorInfo({formula: null, signature: null});
                setActiveError(null);
              } else {
                const docText = update.state.doc.toString();
                const head = update.state.selection.main.head;
                const found = formulaAt(docText, head);
                setCursorInfo({
                  formula: found,
                  signature: found ? activeLatexSignature(docText, head) : null,
                });
              }
            }
          }),
        ],
      }),
    });
    view.current = editor;
    return () => {
      editor.destroy();
      view.current = null;
    };
  }, []);

  useEffect(() => {
    const editor = view.current;
    if (editor && editor.state.doc.toString() !== value) {
      editor.dispatch({changes: {from: 0, to: editor.state.doc.length, insert: value}});
    }
  }, [value]);

  useEffect(() => {
    view.current?.dispatch({
      effects: editable.current.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
    });
  }, [readOnly]);

  useImperativeHandle(
    ref,
    () => ({
      formula() {
        const editor = view.current;
        if (!editor || editor.state.readOnly) return;
        const {from, to} = editor.state.selection.main;
        const selected = editor.state.sliceDoc(from, to);
        editor.dispatch({
          changes: {from, to, insert: '$' + selected + '$'},
          selection: EditorSelection.range(from + 1, to + 1),
          userEvent: 'input.type',
        });
        editor.focus();
      },
      insertSnippet(template: string, displayBlock = false) {
        const editor = view.current;
        if (!editor || editor.state.readOnly) return;
        const {from, to} = editor.state.selection.main;
        const docText = editor.state.doc.toString();
        const inMath = formulaAt(docText, from) !== null;
        const hasDelims = template.includes('$');
        const wrapped =
          hasDelims || inMath
            ? template
            : displayBlock
              ? `$$\n${template}\n$$`
              : `$${template}$`;
        if (/\$\{\d+/.test(wrapped)) {
          snippet(wrapped)(editor, null, from, to);
        } else {
          editor.dispatch({
            changes: {from, to, insert: wrapped},
            selection: {anchor: from + wrapped.length},
            userEvent: 'input.complete',
          });
        }
        editor.focus();
      },
    }),
    [],
  );

  const {formula, signature} = cursorInfo;
  const rendered = useMemo(() => {
    if (!formula?.source.trim()) return null;
    try {
      return katex.renderToString(formula.source, {
        displayMode: formula.display,
        throwOnError: true,
        trust: false,
        strict: 'ignore',
        macros: SPACIOUS_FRAC_MACROS,
      });
    } catch {
      return null;
    }
  }, [formula?.source, formula?.display]);

  return (
    <div className="math-editor">
      <div ref={host} className="cm-host" />
      <div
        hidden={hideFormulaPeek}
        className={'formula-peek' + (formula ? ' formula-active' : ' formula-idle')}
        role="region"
        aria-label="Предпросмотр формулы"
      >
        <div className="formula-peek-label">
          <span>{formula ? 'Формула под курсором' : 'Формулы во время ввода'}</span>
          {signature && <code className="formula-signature">{signature}</code>}
        </div>
        {rendered ? (
          <div className="formula-render" dangerouslySetInnerHTML={{__html: rendered}} />
        ) : formula?.source.trim() ? (
          activeError ? (
            <p className="formula-error-hint" role="status">
              {activeError.message}
            </p>
          ) : (
            <p>Допишите выражение — предпросмотр обновится.</p>
          )
        ) : (
          <p>Начните формулу с $. Парные символы добавляются автоматически.</p>
        )}
      </div>
    </div>
  );
});
