import {useEffect, useMemo, useRef} from 'react';
import type {MutableRefObject} from 'react';
import {closeBrackets, closeBracketsKeymap} from '@codemirror/autocomplete';
import {Annotation, Compartment, EditorState, Transaction} from '@codemirror/state';
import {EditorView, highlightActiveLine, keymap, lineNumbers, placeholder} from '@codemirror/view';
import {defaultKeymap, history, historyKeymap, indentWithTab} from '@codemirror/commands';
import {
  HighlightStyle,
  StreamLanguage,
  bracketMatching,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';
import {tags} from '@lezer/highlight';

const atlasPythonHighlight = HighlightStyle.define([
  {tag: tags.keyword, color: 'var(--atlas-la)', fontWeight: '600'},
  {tag: tags.special(tags.variableName), color: 'var(--atlas-ca)'},
  {tag: tags.string, color: 'var(--atlas-od)'},
  {tag: tags.number, color: 'var(--atlas-pr)'},
  {tag: tags.comment, color: '#6E7878', fontStyle: 'italic'},
]);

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
  // Нужен для Cmd+/ (toggleComment из defaultKeymap).
  languageData: {commentTokens: {line: '#'}, closeBrackets: {brackets: ['(', '[', '{', "'", '"']}},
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

const externalChange = Annotation.define<boolean>();

/** Замена текста как правка пользователя: попадает в историю, Ctrl+Z возвращает прежний код. */
export type PythonEditorApi = {replaceAll: (text: string) => void};

export function PythonEditor({value, onChange, readOnly = false, onRun, apiRef}: {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  onRun?: () => void;
  apiRef?: MutableRefObject<PythonEditorApi | null>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const readOnlyCompartment = useMemo(() => new Compartment(), []);
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;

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
          closeBrackets(),
          indentUnit.of('    '),
          pythonHighlight,
          syntaxHighlighting(atlasPythonHighlight),
          keymap.of([
            {key: 'Mod-Enter', run: () => {
              if (!onRunRef.current) return false;
              onRunRef.current();
              return true;
            }},
            ...closeBracketsKeymap, indentWithTab, ...defaultKeymap, ...historyKeymap,
          ]),
          EditorView.contentAttributes.of({'aria-label': 'Редактор Python-кода', spellcheck: 'false'}),
          placeholder('# Напишите решение на Python…'),
          readOnlyCompartment.of([
            EditorState.readOnly.of(readOnly),
            EditorView.editable.of(!readOnly),
          ]),
          EditorView.updateListener.of(update => {
            if (update.docChanged && !update.transactions.some(tr => tr.annotation(externalChange))) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      }),
      parent: host,
    });
    viewRef.current = view;
    if (apiRef) apiRef.current = {replaceAll: text => {
      view.dispatch({changes: {from: 0, to: view.state.doc.length, insert: text}, userEvent: 'input.replace'});
      view.focus();
    }};
    return () => {
      view.destroy();
      viewRef.current = null;
      if (apiRef) apiRef.current = null;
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
      view.dispatch({
        changes: {from: 0, to: current.length, insert: value},
        annotations: [externalChange.of(true), Transaction.addToHistory.of(false)],
      });
    }
  }, [value]);

  return <div ref={hostRef} className="code-editor-host"/>;
}
