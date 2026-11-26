import {CompletionContext, completionStatus, snippetCompletion} from '@codemirror/autocomplete';
import type {Completion, CompletionResult} from '@codemirror/autocomplete';
import {RangeSetBuilder, StateEffect, StateField} from '@codemirror/state';
import type {Extension} from '@codemirror/state';
import {Decoration, EditorView, hoverTooltip, ViewPlugin} from '@codemirror/view';
import type {DecorationSet, ViewUpdate} from '@codemirror/view';
import katex from 'katex';

export type MathSpan = {
  start: number;
  contentStart: number;
  contentEnd: number;
  end: number;
  display: boolean;
  closed: boolean;
};

export type FormulaMatch = MathSpan & {
  source: string;
};

export type LatexDiagnostic = {
  from: number;
  to: number;
  message: string;
  activeFormula: boolean;
};

function escaped(text: string, at: number): boolean {
  let count = 0;
  while (at > 0 && text[--at] === '\\') count++;
  return count % 2 === 1;
}

export function findMathSpans(text: string): MathSpan[] {
  const spans: MathSpan[] = [];
  for (let i = 0; i < text.length; i++) {
    if (text.startsWith('```', i)) {
      const end = text.indexOf('```', i + 3);
      if (end < 0) break;
      i = end + 2;
      continue;
    }
    if (text[i] === '`' && !escaped(text, i)) {
      const end = text.indexOf('`', i + 1);
      if (end >= 0) {
        i = end;
        continue;
      }
    }
    if (escaped(text, i)) continue;
    const token = text.startsWith('$$', i)
      ? '$$'
      : text[i] === '$'
        ? '$'
        : text.startsWith('\\(', i)
          ? '\\('
          : text.startsWith('\\[', i)
            ? '\\['
            : '';
    if (!token) continue;
    const closer = token === '\\(' ? '\\)' : token === '\\[' ? '\\]' : token;
    const display = token === '$$' || token === '\\[';
    const contentStart = i + token.length;
    let end = contentStart;
    while (end < text.length && !(text.startsWith(closer, end) && !escaped(text, end)) && (display || text[end] !== '\n')) {
      end++;
    }
    const closed = text.startsWith(closer, end) && !escaped(text, end);
    const fullEnd = closed ? end + closer.length : end;
    spans.push({
      start: i,
      contentStart,
      contentEnd: end,
      end: fullEnd,
      display,
      closed,
    });
    i = fullEnd - 1;
  }
  return spans;
}

export function formulaAt(text: string, cursor: number): FormulaMatch | null {
  for (const span of findMathSpans(text)) {
    if (cursor >= span.contentStart && cursor <= span.contentEnd) {
      return {
        ...span,
        source: text.slice(span.contentStart, span.contentEnd),
      };
    }
  }
  return null;
}

// --- Syntax highlighting inside LaTeX math spans ---

function buildLatexDecorations(view: EditorView): DecorationSet {
  const doc = view.state.doc.toString();
  const spans = findMathSpans(doc);
  const visible = view.visibleRanges;
  if (!spans.length || !visible.length) return Decoration.none;

  const builder = new RangeSetBuilder<Decoration>();
  let lastTo = 0;
  const push = (from: number, to: number, cls: string) => {
    if (from >= to || from < lastTo) return;
    const isVisible = visible.some(r => to > r.from && from < r.to);
    if (!isVisible) return;
    builder.add(from, to, Decoration.mark({class: cls}));
    lastTo = to;
  };

  for (const span of spans) {
    const isVisible = visible.some(r => span.end > r.from && span.start < r.to);
    if (!isVisible) continue;

    push(span.start, span.contentStart, 'cm-tex-delim');

    let i = span.contentStart;
    while (i < span.contentEnd) {
      const ch = doc[i];
      if (ch === '%') {
        let lineEnd = doc.indexOf('\n', i);
        if (lineEnd < 0 || lineEnd > span.contentEnd) lineEnd = span.contentEnd;
        push(i, lineEnd, 'cm-tex-comment');
        i = lineEnd;
        continue;
      }

      if (ch === '\\') {
        if (i + 1 < span.contentEnd && doc[i + 1] === '\\') {
          push(i, i + 2, 'cm-tex-op');
          i += 2;
          continue;
        }
        const slice = doc.slice(i, span.contentEnd);
        const envMatch = slice.match(/^\\(begin|end)(?![a-zA-Z])/);
        if (envMatch) {
          const cmdEnd = i + envMatch[0].length;
          push(i, cmdEnd, 'cm-tex-env-cmd');
          i = cmdEnd;
          const after = doc.slice(i, span.contentEnd);
          const argMatch = after.match(/^(\s*)\{([^}\n]*)\}/);
          if (argMatch) {
            const braceOpen = i + argMatch[1].length;
            push(braceOpen, braceOpen + 1, 'cm-tex-brace');
            const nameStart = braceOpen + 1;
            const nameEnd = nameStart + argMatch[2].length;
            push(nameStart, nameEnd, 'cm-tex-env');
            push(nameEnd, nameEnd + 1, 'cm-tex-brace');
            i = nameEnd + 1;
          }
          continue;
        }
        const cmdMatch = slice.match(/^\\[a-zA-Z]+/);
        if (cmdMatch) {
          push(i, i + cmdMatch[0].length, 'cm-tex-cmd');
          i += cmdMatch[0].length;
          continue;
        }
        if (i + 1 < span.contentEnd && !/\s/.test(doc[i + 1])) {
          push(i, i + 2, 'cm-tex-cmd');
          i += 2;
          continue;
        }
        i++;
        continue;
      }

      if (ch === '^' || ch === '_' || ch === '&') {
        push(i, i + 1, 'cm-tex-op');
        i++;
        continue;
      }

      if (ch === '{' || ch === '}' || ch === '[' || ch === ']') {
        push(i, i + 1, 'cm-tex-brace');
        i++;
        continue;
      }

      i++;
    }

    if (span.closed && span.contentEnd < span.end) {
      push(span.contentEnd, span.end, 'cm-tex-delim');
    }
  }

  return builder.finish();
}

export const latexHighlightPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = buildLatexDecorations(view);
    }
    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = buildLatexDecorations(update.view);
      }
    }
  },
  {decorations: value => value.decorations},
);

// --- Syntax signatures under cursor ---

const LATEX_SIGNATURES: Record<string, string> = {
  frac: '\\frac{числитель}{знаменатель}',
  dfrac: '\\dfrac{числитель}{знаменатель}',
  tfrac: '\\tfrac{числитель}{знаменатель}',
  sqrt: '\\sqrt[степень]{выражение}',
  binom: '\\binom{n}{k}',
  sum: '\\sum_{снизу}^{сверху}',
  prod: '\\prod_{снизу}^{сверху}',
  int: '\\int_{нижний}^{верхний}',
  iint: '\\iint_{область}',
  iiint: '\\iiint_{область}',
  oint: '\\oint_{контур}',
  lim: '\\lim_{переменная \\to предел}',
  limsup: '\\limsup_{n \\to \\infty}',
  liminf: '\\liminf_{n \\to \\infty}',
  sup: '\\sup_{условие}',
  inf: '\\inf_{условие}',
  max: '\\max_{условие}',
  min: '\\min_{условие}',
  mathbb: '\\mathbb{R | N | Z | Q | C | E | P}',
  mathcal: '\\mathcal{символ}',
  mathbf: '\\mathbf{жирный}',
  mathrm: '\\mathrm{прямой}',
  text: '\\text{текст внутри формулы}',
  operatorname: '\\operatorname{имя}',
  hat: '\\hat{символ}',
  widehat: '\\widehat{выражение}',
  bar: '\\bar{символ}',
  overline: '\\overline{выражение}',
  tilde: '\\tilde{символ}',
  widetilde: '\\widetilde{выражение}',
  vec: '\\vec{вектор}',
  dot: '\\dot{символ}',
  ddot: '\\ddot{символ}',
  underbrace: '\\underbrace{выражение}_{подпись}',
  overbrace: '\\overbrace{выражение}^{надпись}',
  overset: '\\overset{сверху}{основа}',
  underset: '\\underset{снизу}{основа}',
  xrightarrow: '\\xrightarrow[снизу]{сверху}',
  begin: '\\begin{aligned | cases | pmatrix | bmatrix} ... \\end{...}',
  end: '\\end{окружение}',
  left: '\\left( ... \\right)',
  right: '\\right) | \\right] | \\right\\} | \\right.',
};

export function activeLatexSignature(doc: string, cursor: number): string | null {
  const span = formulaAt(doc, cursor);
  if (!span) return null;

  // 1. Cursor directly on or immediately after a command name
  let wordStart = cursor;
  while (wordStart > span.contentStart && /[a-zA-Z]/.test(doc[wordStart - 1])) {
    wordStart--;
  }
  let wordEnd = cursor;
  while (wordEnd < span.contentEnd && /[a-zA-Z]/.test(doc[wordEnd])) {
    wordEnd++;
  }
  if (wordStart > span.contentStart && doc[wordStart - 1] === '\\' && !escaped(doc, wordStart - 1)) {
    const cmd = doc.slice(wordStart, wordEnd);
    if (LATEX_SIGNATURES[cmd]) return LATEX_SIGNATURES[cmd];
  }

  // 2. Cursor inside argument braces/brackets or subscript/superscript of a known command
  type Frame = {closeChar: string; ownerCmd: string | null};
  const stack: Frame[] = [];
  let lastCmd: string | null = null;
  let expectingArg = false;

  for (let i = span.contentStart; i < cursor; i++) {
    const ch = doc[i];
    if (ch === '\\') {
      if (i + 1 < cursor && /[a-zA-Z]/.test(doc[i + 1])) {
        let end = i + 1;
        while (end < span.contentEnd && /[a-zA-Z]/.test(doc[end])) end++;
        const cmd = doc.slice(i + 1, end);
        lastCmd = cmd;
        expectingArg = true;
        i = end - 1;
        continue;
      }
      lastCmd = null;
      expectingArg = false;
      i++;
      continue;
    }

    if (/\s/.test(ch)) continue;

    if (ch === '_' || ch === '^') {
      if (lastCmd) expectingArg = true;
      continue;
    }

    if (ch === '{' || ch === '[') {
      const ownerCmd = expectingArg && lastCmd ? lastCmd : null;
      stack.push({closeChar: ch === '{' ? '}' : ']', ownerCmd});
      expectingArg = false;
      continue;
    }

    if (ch === '}' || ch === ']') {
      const top = stack[stack.length - 1];
      if (top && top.closeChar === ch) {
        stack.pop();
        if (top.ownerCmd) {
          lastCmd = top.ownerCmd;
          expectingArg = true;
          continue;
        }
      }
      lastCmd = null;
      expectingArg = false;
      continue;
    }

    lastCmd = null;
    expectingArg = false;
  }

  for (let i = stack.length - 1; i >= 0; i--) {
    const cmd = stack[i].ownerCmd;
    if (cmd && LATEX_SIGNATURES[cmd]) return LATEX_SIGNATURES[cmd];
  }
  if (expectingArg && lastCmd && LATEX_SIGNATURES[lastCmd]) {
    return LATEX_SIGNATURES[lastCmd];
  }
  return null;
}

// --- Gentle LaTeX compile diagnostics ---

export function formatKatexError(raw: string): string {
  const clean = raw.replace(/^KaTeX parse error:\s*/i, '').replace(/\s+at (?:position \d+|end of input):[\s\S]*$/i, '').trim();

  const undefMatch = clean.match(/Undefined control sequence:\s*(\\\S+)/i);
  if (undefMatch) return `Неизвестная команда: ${undefMatch[1]}`;

  const mismatchMatch = clean.match(/Mismatch:\s*\\begin\{([^}]+)\}\s*matched by\s*\\end\{([^}]+)\}/i);
  if (mismatchMatch) {
    return `Несовпадение окружений: \\begin{${mismatchMatch[1]}} и \\end{${mismatchMatch[2]}}`;
  }

  const envMatch = clean.match(/No such environment:\s*(\S+)/i);
  if (envMatch) return `Неизвестное окружение: ${envMatch[1]}`;

  if (/expected\s*['"]?\}/i.test(clean) || /Unexpected end of input in a macro argument/i.test(clean)) {
    return 'Не закрыта фигурная скобка «}»';
  }
  if (/Extra close brace/i.test(clean) || /Too many \}/i.test(clean)) {
    return 'Лишняя закрывающая скобка «}»';
  }
  if (/Expected ['"]?\\right/i.test(clean)) {
    return 'Не хватает закрывающего \\right';
  }
  if (/Extra \\right/i.test(clean)) {
    return 'Лишний \\right без парного \\left';
  }
  if (/Expected group after ['"]?\^/i.test(clean)) {
    return 'Ожидается выражение после «^»';
  }
  if (/Expected group after ['"]?_/i.test(clean)) {
    return 'Ожидается выражение после «_»';
  }
  if (/Double superscript/i.test(clean)) {
    return 'Двойной верхний индекс (оберните в {…})';
  }
  if (/Double subscript/i.test(clean)) {
    return 'Двойной нижний индекс (оберните в {…})';
  }
  if (/Missing \\end/i.test(clean)) {
    return 'Не закрыто окружение \\end{…}';
  }

  return clean || 'Ошибка синтаксиса LaTeX';
}

function findFallbackErrorRange(doc: string, span: MathSpan, rawPos: number): {from: number; to: number} {
  const absPos = Math.min(span.contentEnd, Math.max(span.contentStart, span.contentStart + rawPos));
  // Try scanning backward to the nearest non-whitespace token or command
  let end = absPos;
  while (end > span.contentStart && /\s/.test(doc[end - 1])) end--;
  if (end > span.contentStart) {
    let start = end - 1;
    while (start > span.contentStart && /[a-zA-Z]/.test(doc[start - 1])) start--;
    if (start > span.contentStart && doc[start - 1] === '\\') start--;
    if (start < end) return {from: start, to: end};
  }
  // Fallback forward from contentStart
  let start = span.contentStart;
  while (start < span.contentEnd && /\s/.test(doc[start])) start++;
  const nextEnd = Math.min(span.contentEnd, start + 1);
  if (start < nextEnd) return {from: start, to: nextEnd};
  return {from: span.start, to: span.end};
}

function evaluateSpanDiagnostic(
  doc: string,
  span: MathSpan,
  isActive: boolean,
  macros: Record<string, string>,
): LatexDiagnostic | null {
  const source = doc.slice(span.contentStart, span.contentEnd);
  if (!source.trim()) return null;

  if (!span.closed) {
    // Never shout about an unclosed delimiter while the user is still typing inside it
    if (isActive) return null;
    return {
      from: span.start,
      to: Math.max(span.start + 1, span.contentStart),
      message: 'Не закрыт разделитель формулы',
      activeFormula: false,
    };
  }

  try {
    katex.renderToString(source, {
      displayMode: span.display,
      throwOnError: true,
      trust: false,
      strict: 'ignore',
      macros,
    });
    return null;
  } catch (err) {
    const parseErr = err as {position?: number; length?: number; rawMessage?: string; message?: string};
    const rawPos = typeof parseErr.position === 'number' ? parseErr.position : source.length;
    const rawLen = typeof parseErr.length === 'number' ? parseErr.length : 0;
    let from = span.contentStart + Math.max(0, Math.min(source.length, rawPos));
    let to = from + Math.max(0, rawLen);
    if (to > span.contentEnd) to = span.contentEnd;
    if (from >= to) {
      const fallback = findFallbackErrorRange(doc, span, rawPos);
      from = fallback.from;
      to = fallback.to;
    }
    return {
      from,
      to,
      message: formatKatexError(parseErr.rawMessage || parseErr.message || ''),
      activeFormula: isActive,
    };
  }
}

const setLatexDiagnostics = StateEffect.define<LatexDiagnostic[]>();

export const latexDiagnosticsField = StateField.define<LatexDiagnostic[]>({
  create: () => [],
  update(diags, tr) {
    let next = diags;
    if (tr.docChanged) {
      const head = tr.state.selection.main.head;
      const docStr = tr.state.doc.toString();
      const activeSpan = formulaAt(docStr, head);
      next = diags
        .map(d => {
          const mappedFrom = tr.changes.mapPos(d.from, 1);
          const mappedTo = tr.changes.mapPos(d.to, -1);
          return {...d, from: mappedFrom, to: mappedTo};
        })
        .filter(d => {
          if (d.from >= d.to) return false;
          // Immediately clear diagnostics inside the formula currently being edited
          if (activeSpan && d.from >= activeSpan.start && d.to <= activeSpan.end) {
            return false;
          }
          return true;
        });
    }
    for (const effect of tr.effects) {
      if (effect.is(setLatexDiagnostics)) {
        next = effect.value;
      }
    }
    return next;
  },
  provide: field =>
    EditorView.decorations.from(field, diags => {
      if (!diags.length) return Decoration.none;
      const builder = new RangeSetBuilder<Decoration>();
      const sorted = [...diags].sort((a, b) => a.from - b.from || a.to - b.to);
      let lastTo = 0;
      for (const d of sorted) {
        if (d.from < d.to && d.from >= lastTo) {
          builder.add(d.from, d.to, Decoration.mark({class: 'cm-tex-error'}));
          lastTo = d.to;
        }
      }
      return builder.finish();
    }),
});

export function latexDiagnosticForActiveFormula(state: EditorView['state']): LatexDiagnostic | null {
  const diags = state.field(latexDiagnosticsField, false);
  if (!diags?.length) return null;
  const head = state.selection.main.head;
  const activeSpan = formulaAt(state.doc.toString(), head);
  if (!activeSpan) return null;
  return diags.find(d => d.from >= activeSpan.start && d.to <= activeSpan.end) ?? null;
}

const latexDiagnosticTooltip = hoverTooltip((view, pos) => {
  const diags = view.state.field(latexDiagnosticsField, false);
  if (!diags?.length) return null;
  const found = diags.find(d => pos >= d.from && pos <= d.to);
  if (!found) return null;
  return {
    pos: found.from,
    end: found.to,
    above: true,
    create() {
      const dom = document.createElement('div');
      dom.className = 'cm-tex-error-tooltip';
      dom.textContent = found.message;
      return {dom};
    },
  };
});

export function latexDiagnosticsExtension(
  macros: Record<string, string>,
  onActiveDiagnostic?: (diagnostic: LatexDiagnostic | null) => void,
): Extension {
  const callbackRef = {current: onActiveDiagnostic};

  const plugin = ViewPlugin.fromClass(
    class {
      inactiveTimer: number | null = null;
      activeTimer: number | null = null;
      view: EditorView;

      constructor(view: EditorView) {
        this.view = view;
        this.schedule(true);
      }

      clearTimers() {
        if (this.inactiveTimer !== null) {
          window.clearTimeout(this.inactiveTimer);
          this.inactiveTimer = null;
        }
        if (this.activeTimer !== null) {
          window.clearTimeout(this.activeTimer);
          this.activeTimer = null;
        }
      }

      runEvaluation(includeActive: boolean) {
        const state = this.view.state;
        const doc = state.doc.toString();
        const head = state.selection.main.head;
        const hasFocus = this.view.hasFocus;
        const spans = findMathSpans(doc);
        const existing = state.field(latexDiagnosticsField, false) ?? [];
        const autocompleteOpen = completionStatus(state) === 'active';

        const next: LatexDiagnostic[] = [];
        let activeDiag: LatexDiagnostic | null = null;

        for (const span of spans) {
          const isActive = hasFocus && head >= span.contentStart && head <= span.contentEnd;
          if (isActive && (!includeActive || autocompleteOpen)) {
            // Keep existing only if not cleared by docChanged
            const kept = existing.find(d => d.from >= span.start && d.to <= span.end);
            if (kept && !autocompleteOpen) {
              next.push(kept);
              activeDiag = kept;
            }
            continue;
          }
          const diag = evaluateSpanDiagnostic(doc, span, isActive, macros);
          if (diag) {
            next.push(diag);
            if (isActive) activeDiag = diag;
          }
        }

        const same =
          existing.length === next.length &&
          existing.every(
            (d, idx) =>
              d.from === next[idx].from &&
              d.to === next[idx].to &&
              d.message === next[idx].message &&
              d.activeFormula === next[idx].activeFormula,
          );

        if (!same) {
          this.view.dispatch({effects: setLatexDiagnostics.of(next)});
        }
        callbackRef.current?.(activeDiag);
      }

      schedule(initial = false) {
        this.clearTimers();
        const hasFocus = this.view.hasFocus;
        if (!hasFocus) {
          this.inactiveTimer = window.setTimeout(() => this.runEvaluation(true), initial ? 100 : 120);
          return;
        }
        this.inactiveTimer = window.setTimeout(() => this.runEvaluation(false), 350);
        this.activeTimer = window.setTimeout(() => this.runEvaluation(true), 1400);
      }

      update(update: ViewUpdate) {
        if (update.docChanged) {
          callbackRef.current?.(null);
          this.schedule();
        } else if (update.selectionSet || update.focusChanged) {
          if (!update.view.hasFocus) {
            callbackRef.current?.(null);
          }
          this.schedule();
        }
      }

      destroy() {
        this.clearTimers();
      }
    },
  );

  return [latexDiagnosticsField, latexDiagnosticTooltip, plugin];
}

// --- IntelliSense: LaTeX commands, VSCode @-macros, short math prefixes ---

const COMMAND_COMPLETIONS: Completion[] = [
  // Fractions, roots, binomials
  snippetCompletion('\\frac{${1}}{${2}}', {label: '\\frac', detail: 'дробь a/b', type: 'keyword', boost: 20}),
  snippetCompletion('\\dfrac{${1}}{${2}}', {label: '\\dfrac', detail: 'крупная дробь', type: 'keyword', boost: 12}),
  snippetCompletion('\\sqrt{${1}}', {label: '\\sqrt', detail: '√x', type: 'keyword', boost: 18}),
  snippetCompletion('\\sqrt[${1:n}]{${2}}', {label: '\\sqrt[n]', detail: 'корень n-й степени', type: 'keyword', boost: 10}),
  snippetCompletion('\\binom{${1:n}}{${2:k}}', {label: '\\binom', detail: 'биномиальный коэффициент', type: 'keyword', boost: 14}),

  // Sums, products, integrals, limits
  snippetCompletion('\\sum_{${1:i=1}}^{${2:n}} ${3}', {label: '\\sum', detail: '∑ сумма', type: 'keyword', boost: 18}),
  snippetCompletion('\\prod_{${1:i=1}}^{${2:n}} ${3}', {label: '\\prod', detail: '∏ произведение', type: 'keyword', boost: 12}),
  snippetCompletion('\\int_{${1:a}}^{${2:b}} ${3} \\, d${4:x}', {label: '\\int', detail: '∫ интеграл', type: 'keyword', boost: 18}),
  snippetCompletion('\\iint_{${1:D}} ${2}', {label: '\\iint', detail: '∬ двойной интеграл', type: 'keyword'}),
  snippetCompletion('\\iiint_{${1:V}} ${2}', {label: '\\iiint', detail: '∭ тройной интеграл', type: 'keyword'}),
  snippetCompletion('\\oint_{${1:C}} ${2}', {label: '\\oint', detail: '∮ криволинейный интеграл', type: 'keyword'}),
  snippetCompletion('\\lim_{${1:x \\to \\infty}} ${2}', {label: '\\lim', detail: 'предел', type: 'keyword', boost: 16}),
  snippetCompletion('\\limsup_{${1:n \\to \\infty}} ', {label: '\\limsup', detail: 'верхний предел', type: 'keyword'}),
  snippetCompletion('\\liminf_{${1:n \\to \\infty}} ', {label: '\\liminf', detail: 'нижний предел', type: 'keyword'}),
  snippetCompletion('\\sup_{${1}} ', {label: '\\sup', detail: 'супремум', type: 'keyword'}),
  snippetCompletion('\\inf_{${1}} ', {label: '\\inf', detail: 'инфимум', type: 'keyword'}),
  snippetCompletion('\\max_{${1}} ', {label: '\\max', detail: 'максимум', type: 'keyword'}),
  snippetCompletion('\\min_{${1}} ', {label: '\\min', detail: 'минимум', type: 'keyword'}),

  // Paired delimiters and environments
  snippetCompletion('\\left(${1}\\right)', {label: '\\left(', detail: 'масштабируемые (...)', type: 'keyword', boost: 15}),
  snippetCompletion('\\left[${1}\\right]', {label: '\\left[', detail: 'масштабируемые [...]', type: 'keyword'}),
  snippetCompletion('\\left\\{${1}\\right\\}', {label: '\\left{', detail: 'масштабируемые {...}', type: 'keyword'}),
  snippetCompletion('\\left|${1}\\right|', {label: '\\left|', detail: 'модуль |...|', type: 'keyword'}),
  snippetCompletion('\\left\\|${1}\\right\\|', {label: '\\left\\|', detail: 'норма ||...||', type: 'keyword'}),
  snippetCompletion('\\begin{aligned}\n\t${1} &= ${2} \\\\\n\t&= ${3}\n\\end{aligned}', {label: '\\begin{aligned}', detail: 'многострочные выкладки', type: 'class', boost: 16}),
  snippetCompletion('\\begin{cases}\n\t${1}, & ${2} \\\\\n\t${3}, & ${4}\n\\end{cases}', {label: '\\begin{cases}', detail: 'система / кусочная функция', type: 'class', boost: 16}),
  snippetCompletion('\\begin{pmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{pmatrix}', {label: '\\begin{pmatrix}', detail: 'матрица (...)', type: 'class', boost: 15}),
  snippetCompletion('\\begin{bmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{bmatrix}', {label: '\\begin{bmatrix}', detail: 'матрица [...]', type: 'class'}),
  snippetCompletion('\\begin{vmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{vmatrix}', {label: '\\begin{vmatrix}', detail: 'определитель |...|', type: 'class'}),

  // Fonts & accents
  snippetCompletion('\\mathbb{${1:R}}', {label: '\\mathbb', detail: 'ℝ ℕ ℤ ℚ ℂ 𝔼 ℙ', type: 'keyword', boost: 14}),
  snippetCompletion('\\mathcal{${1:F}}', {label: '\\mathcal', detail: 'каллиграфический шрифт', type: 'keyword'}),
  snippetCompletion('\\mathbf{${1:x}}', {label: '\\mathbf', detail: 'полужирный (векторы)', type: 'keyword'}),
  snippetCompletion('\\mathrm{${1}}', {label: '\\mathrm', detail: 'прямой шрифт', type: 'keyword'}),
  snippetCompletion('\\text{${1}}', {label: '\\text', detail: 'текст внутри формулы', type: 'keyword', boost: 14}),
  snippetCompletion('\\operatorname{${1}}', {label: '\\operatorname', detail: 'имя оператора', type: 'keyword'}),
  snippetCompletion('\\hat{${1}}', {label: '\\hat', detail: 'x̂ (оценка)', type: 'keyword'}),
  snippetCompletion('\\widehat{${1}}', {label: '\\widehat', detail: 'широкая крышка', type: 'keyword'}),
  snippetCompletion('\\bar{${1}}', {label: '\\bar', detail: 'x̄ (среднее)', type: 'keyword'}),
  snippetCompletion('\\overline{${1}}', {label: '\\overline', detail: 'черта сверху / дополнение', type: 'keyword'}),
  snippetCompletion('\\tilde{${1}}', {label: '\\tilde', detail: 'x̃', type: 'keyword'}),
  snippetCompletion('\\vec{${1}}', {label: '\\vec', detail: 'вектор →', type: 'keyword'}),
  snippetCompletion('\\dot{${1}}', {label: '\\dot', detail: 'производная по t', type: 'keyword'}),
  snippetCompletion('\\ddot{${1}}', {label: '\\ddot', detail: 'вторая производная', type: 'keyword'}),
  snippetCompletion('\\underbrace{${1}}_{${2}}', {label: '\\underbrace', detail: 'скобка снизу с подписью', type: 'keyword'}),
  snippetCompletion('\\overbrace{${1}}^{${2}}', {label: '\\overbrace', detail: 'скобка сверху с надписью', type: 'keyword'}),
  snippetCompletion('\\overset{${1}}{${2}}', {label: '\\overset', detail: 'символ сверху', type: 'keyword'}),
  snippetCompletion('\\underset{${1}}{${2}}', {label: '\\underset', detail: 'символ снизу', type: 'keyword'}),

  // Greek lowercase
  {label: '\\alpha', detail: 'α', type: 'constant', boost: 12},
  {label: '\\beta', detail: 'β', type: 'constant', boost: 11},
  {label: '\\gamma', detail: 'γ', type: 'constant'},
  {label: '\\delta', detail: 'δ', type: 'constant'},
  {label: '\\epsilon', detail: 'ϵ', type: 'constant'},
  {label: '\\varepsilon', detail: 'ε', type: 'constant', boost: 10},
  {label: '\\zeta', detail: 'ζ', type: 'constant'},
  {label: '\\eta', detail: 'η', type: 'constant'},
  {label: '\\theta', detail: 'θ', type: 'constant', boost: 10},
  {label: '\\vartheta', detail: 'ϑ', type: 'constant'},
  {label: '\\iota', detail: 'ι', type: 'constant'},
  {label: '\\kappa', detail: 'κ', type: 'constant'},
  {label: '\\lambda', detail: 'λ', type: 'constant', boost: 11},
  {label: '\\mu', detail: 'μ', type: 'constant', boost: 10},
  {label: '\\nu', detail: 'ν', type: 'constant'},
  {label: '\\xi', detail: 'ξ', type: 'constant'},
  {label: '\\pi', detail: 'π', type: 'constant', boost: 10},
  {label: '\\rho', detail: 'ρ', type: 'constant'},
  {label: '\\sigma', detail: 'σ', type: 'constant', boost: 10},
  {label: '\\tau', detail: 'τ', type: 'constant'},
  {label: '\\upsilon', detail: 'υ', type: 'constant'},
  {label: '\\phi', detail: 'ϕ', type: 'constant'},
  {label: '\\varphi', detail: 'φ', type: 'constant', boost: 10},
  {label: '\\chi', detail: 'χ', type: 'constant'},
  {label: '\\psi', detail: 'ψ', type: 'constant'},
  {label: '\\omega', detail: 'ω', type: 'constant', boost: 10},

  // Greek uppercase
  {label: '\\Gamma', detail: 'Γ', type: 'constant'},
  {label: '\\Delta', detail: 'Δ', type: 'constant'},
  {label: '\\Theta', detail: 'Θ', type: 'constant'},
  {label: '\\Lambda', detail: 'Λ', type: 'constant'},
  {label: '\\Xi', detail: 'Ξ', type: 'constant'},
  {label: '\\Pi', detail: 'Π', type: 'constant'},
  {label: '\\Sigma', detail: 'Σ', type: 'constant'},
  {label: '\\Phi', detail: 'Φ', type: 'constant'},
  {label: '\\Psi', detail: 'Ψ', type: 'constant'},
  {label: '\\Omega', detail: 'Ω', type: 'constant'},

  // Relations, arrows, logic, sets
  {label: '\\le', detail: '≤', type: 'operator', boost: 12},
  {label: '\\leq', detail: '≤', type: 'operator'},
  {label: '\\ge', detail: '≥', type: 'operator', boost: 12},
  {label: '\\geq', detail: '≥', type: 'operator'},
  {label: '\\neq', detail: '≠', type: 'operator', boost: 12},
  {label: '\\approx', detail: '≈', type: 'operator'},
  {label: '\\equiv', detail: '≡', type: 'operator'},
  {label: '\\sim', detail: '∼ (распределение / эквив.)', type: 'operator'},
  {label: '\\simeq', detail: '≃', type: 'operator'},
  {label: '\\propto', detail: '∝', type: 'operator'},
  {label: '\\to', detail: '→', type: 'operator', boost: 15},
  {label: '\\rightarrow', detail: '→', type: 'operator'},
  {label: '\\leftarrow', detail: '←', type: 'operator'},
  {label: '\\mapsto', detail: '↦', type: 'operator'},
  {label: '\\implies', detail: '⟹', type: 'operator', boost: 14},
  {label: '\\iff', detail: '⟺', type: 'operator', boost: 14},
  {label: '\\forall', detail: '∀', type: 'operator', boost: 10},
  {label: '\\exists', detail: '∃', type: 'operator', boost: 10},
  {label: '\\neg', detail: '¬', type: 'operator'},
  {label: '\\land', detail: '∧', type: 'operator'},
  {label: '\\lor', detail: '∨', type: 'operator'},
  {label: '\\in', detail: '∈', type: 'operator', boost: 14},
  {label: '\\notin', detail: '∉', type: 'operator'},
  {label: '\\subset', detail: '⊂', type: 'operator'},
  {label: '\\subseteq', detail: '⊆', type: 'operator'},
  {label: '\\supset', detail: '⊃', type: 'operator'},
  {label: '\\supseteq', detail: '⊇', type: 'operator'},
  {label: '\\cup', detail: '∪', type: 'operator'},
  {label: '\\cap', detail: '∩', type: 'operator'},
  {label: '\\bigcup', detail: '⋃', type: 'operator'},
  {label: '\\bigcap', detail: '⋂', type: 'operator'},
  {label: '\\setminus', detail: '∖', type: 'operator'},
  {label: '\\emptyset', detail: '∅', type: 'constant'},
  {label: '\\varnothing', detail: '∅', type: 'constant'},
  {label: '\\perp', detail: '⊥ (ортогональность / незав.)', type: 'operator'},
  {label: '\\parallel', detail: '∥', type: 'operator'},
  {label: '\\mid', detail: '| (при условии)', type: 'operator'},

  // Functions & calculus & linear algebra symbols
  {label: '\\sin', detail: 'sin', type: 'function'},
  {label: '\\cos', detail: 'cos', type: 'function'},
  {label: '\\tan', detail: 'tan', type: 'function'},
  {label: '\\arcsin', detail: 'arcsin', type: 'function'},
  {label: '\\arccos', detail: 'arccos', type: 'function'},
  {label: '\\arctan', detail: 'arctan', type: 'function'},
  {label: '\\ln', detail: 'ln', type: 'function'},
  {label: '\\log', detail: 'log', type: 'function'},
  {label: '\\exp', detail: 'exp', type: 'function'},
  {label: '\\det', detail: 'det (определитель)', type: 'function'},
  {label: '\\dim', detail: 'dim (размерность)', type: 'function'},
  {label: '\\ker', detail: 'ker (ядро)', type: 'function'},
  {label: '\\operatorname{tr}', detail: 'tr (след матрицы)', type: 'function'},
  {label: '\\operatorname{rk}', detail: 'rk (ранг)', type: 'function'},
  {label: '\\operatorname{Var}', detail: 'Var (дисперсия)', type: 'function'},
  {label: '\\operatorname{Cov}', detail: 'Cov (ковариация)', type: 'function'},
  {label: '\\partial', detail: '∂ (частная производная)', type: 'constant', boost: 12},
  {label: '\\nabla', detail: '∇ (градиент / набла)', type: 'constant'},
  {label: '\\infty', detail: '∞', type: 'constant', boost: 14},
  {label: '\\cdot', detail: '·', type: 'operator', boost: 14},
  {label: '\\cdots', detail: '⋯', type: 'constant'},
  {label: '\\ldots', detail: '…', type: 'constant'},
  {label: '\\vdots', detail: '⋮', type: 'constant'},
  {label: '\\ddots', detail: '⋱', type: 'constant'},
  {label: '\\times', detail: '×', type: 'operator'},
  {label: '\\otimes', detail: '⊗', type: 'operator'},
  {label: '\\oplus', detail: '⊕', type: 'operator'},
  {label: '\\pm', detail: '±', type: 'operator'},
  {label: '\\mp', detail: '∓', type: 'operator'},
  {label: '\\quad', detail: 'пробел 1em', type: 'keyword'},
  {label: '\\qquad', detail: 'пробел 2em', type: 'keyword'},
];

// Standard VSCode LaTeX Workshop @-shortcuts (only active inside math spans)
const VSCODE_AT_COMPLETIONS: Completion[] = [
  {label: '@a', detail: '→ \\alpha (α)', apply: '\\alpha', type: 'text'},
  {label: '@b', detail: '→ \\beta (β)', apply: '\\beta', type: 'text'},
  {label: '@g', detail: '→ \\gamma (γ)', apply: '\\gamma', type: 'text'},
  {label: '@d', detail: '→ \\delta (δ)', apply: '\\delta', type: 'text'},
  {label: '@e', detail: '→ \\varepsilon (ε)', apply: '\\varepsilon', type: 'text'},
  {label: '@z', detail: '→ \\zeta (ζ)', apply: '\\zeta', type: 'text'},
  {label: '@t', detail: '→ \\theta (θ)', apply: '\\theta', type: 'text'},
  {label: '@k', detail: '→ \\kappa (κ)', apply: '\\kappa', type: 'text'},
  {label: '@l', detail: '→ \\lambda (λ)', apply: '\\lambda', type: 'text'},
  {label: '@m', detail: '→ \\mu (μ)', apply: '\\mu', type: 'text'},
  {label: '@n', detail: '→ \\nu (ν)', apply: '\\nu', type: 'text'},
  {label: '@x', detail: '→ \\xi (ξ)', apply: '\\xi', type: 'text'},
  {label: '@p', detail: '→ \\pi (π)', apply: '\\pi', type: 'text'},
  {label: '@r', detail: '→ \\rho (ρ)', apply: '\\rho', type: 'text'},
  {label: '@s', detail: '→ \\sigma (σ)', apply: '\\sigma', type: 'text'},
  {label: '@f', detail: '→ \\varphi (φ)', apply: '\\varphi', type: 'text'},
  {label: '@c', detail: '→ \\chi (χ)', apply: '\\chi', type: 'text'},
  {label: '@y', detail: '→ \\psi (ψ)', apply: '\\psi', type: 'text'},
  {label: '@o', detail: '→ \\omega (ω)', apply: '\\omega', type: 'text'},
  {label: '@G', detail: '→ \\Gamma (Γ)', apply: '\\Gamma', type: 'text'},
  {label: '@D', detail: '→ \\Delta (Δ)', apply: '\\Delta', type: 'text'},
  {label: '@T', detail: '→ \\Theta (Θ)', apply: '\\Theta', type: 'text'},
  {label: '@L', detail: '→ \\Lambda (Λ)', apply: '\\Lambda', type: 'text'},
  {label: '@P', detail: '→ \\Pi (Π)', apply: '\\Pi', type: 'text'},
  {label: '@S', detail: '→ \\Sigma (Σ)', apply: '\\Sigma', type: 'text'},
  {label: '@F', detail: '→ \\Phi (Φ)', apply: '\\Phi', type: 'text'},
  {label: '@Y', detail: '→ \\Psi (Ψ)', apply: '\\Psi', type: 'text'},
  {label: '@O', detail: '→ \\Omega (Ω)', apply: '\\Omega', type: 'text'},
  snippetCompletion('\\frac{${1}}{${2}}', {label: '@/', detail: '→ \\frac{}{}', type: 'keyword', boost: 12}),
  snippetCompletion('\\sqrt{${1}}', {label: '@2', detail: '→ \\sqrt{}', type: 'keyword', boost: 10}),
  {label: '@8', detail: '→ \\infty (∞)', apply: '\\infty', type: 'constant'},
  {label: '@6', detail: '→ \\partial (∂)', apply: '\\partial', type: 'constant'},
  {label: '@*', detail: '→ \\times (×)', apply: '\\times', type: 'operator'},
  {label: '@.', detail: '→ \\cdot (·)', apply: '\\cdot', type: 'operator'},
  {label: '@=', detail: '→ \\equiv (≡)', apply: '\\equiv', type: 'operator'},
  snippetCompletion('\\left(${1}\\right)', {label: '@(', detail: '→ \\left(...\\right)', type: 'keyword'}),
  snippetCompletion('\\left[${1}\\right]', {label: '@[', detail: '→ \\left[...\\right]', type: 'keyword'}),
  snippetCompletion('\\left\\{${1}\\right\\}', {label: '@{', detail: '→ \\left\\{...\\right\\}', type: 'keyword'}),
  snippetCompletion('\\left|${1}\\right|', {label: '@|', detail: '→ \\left|...\\right|', type: 'keyword'}),
];

// Curated short math prefixes inside math mode (never after \ or @)
const SHORT_MATH_COMPLETIONS: Completion[] = [
  snippetCompletion('\\begin{aligned}\n\t${1} &= ${2} \\\\\n\t&= ${3}\n\\end{aligned}', {label: 'align', detail: '→ \\begin{aligned}…\\end{aligned}', type: 'class'}),
  snippetCompletion('\\begin{cases}\n\t${1}, & ${2} \\\\\n\t${3}, & ${4}\n\\end{cases}', {label: 'cases', detail: '→ \\begin{cases}…\\end{cases}', type: 'class'}),
  snippetCompletion('\\begin{pmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{pmatrix}', {label: 'pmat', detail: '→ \\begin{pmatrix}…\\end{pmatrix}', type: 'class'}),
  snippetCompletion('\\begin{bmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{bmatrix}', {label: 'bmat', detail: '→ \\begin{bmatrix}…\\end{bmatrix}', type: 'class'}),
  snippetCompletion('\\begin{vmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{vmatrix}', {label: 'vmat', detail: '→ \\begin{vmatrix}…\\end{vmatrix}', type: 'class'}),
  {label: 'RR', detail: '→ \\mathbb{R} (ℝ)', apply: '\\mathbb{R}', type: 'constant'},
  {label: 'NN', detail: '→ \\mathbb{N} (ℕ)', apply: '\\mathbb{N}', type: 'constant'},
  {label: 'ZZ', detail: '→ \\mathbb{Z} (ℤ)', apply: '\\mathbb{Z}', type: 'constant'},
  {label: 'QQ', detail: '→ \\mathbb{Q} (ℚ)', apply: '\\mathbb{Q}', type: 'constant'},
  {label: 'CC', detail: '→ \\mathbb{C} (ℂ)', apply: '\\mathbb{C}', type: 'constant'},
  {label: 'EE', detail: '→ \\mathbb{E} (𝔼)', apply: '\\mathbb{E}', type: 'constant'},
  {label: 'PP', detail: '→ \\mathbb{P} (ℙ)', apply: '\\mathbb{P}', type: 'constant'},
  snippetCompletion('\\frac{${1}}{${2}}', {label: 'frac', detail: '→ \\frac{}{}', type: 'keyword'}),
  snippetCompletion('\\dfrac{${1}}{${2}}', {label: 'dfrac', detail: '→ \\dfrac{}{}', type: 'keyword'}),
  snippetCompletion('\\sqrt{${1}}', {label: 'sqrt', detail: '→ \\sqrt{}', type: 'keyword'}),
  snippetCompletion('\\binom{${1:n}}{${2:k}}', {label: 'binom', detail: '→ \\binom{n}{k}', type: 'keyword'}),
  snippetCompletion('\\sum_{${1:i=1}}^{${2:n}} ${3}', {label: 'sum', detail: '→ \\sum_{}^{}', type: 'keyword'}),
  snippetCompletion('\\prod_{${1:i=1}}^{${2:n}} ${3}', {label: 'prod', detail: '→ \\prod_{}^{}', type: 'keyword'}),
  snippetCompletion('\\int_{${1:a}}^{${2:b}} ${3} \\, d${4:x}', {label: 'int', detail: '→ \\int_{}^{} dx', type: 'keyword'}),
  snippetCompletion('\\lim_{${1:x \\to \\infty}} ${2}', {label: 'lim', detail: '→ \\lim_{}', type: 'keyword'}),
  {label: 'inf', detail: '→ \\infty (∞)', apply: '\\infty', type: 'constant'},
  snippetCompletion('\\left(${1}\\right)', {label: 'lrp', detail: '→ \\left(...\\right)', type: 'keyword'}),
  snippetCompletion('\\left[${1}\\right]', {label: 'lrb', detail: '→ \\left[...\\right]', type: 'keyword'}),
  snippetCompletion('\\left\\{${1}\\right\\}', {label: 'lrc', detail: '→ \\left\\{...\\right\\}', type: 'keyword'}),
];

export function latexCompletionSource(context: CompletionContext): CompletionResult | null {
  const doc = context.state.doc.toString();

  // Branch 1: LaTeX backslash commands (\fr -> \frac{}{})
  const slashMatch = context.matchBefore(/\\[a-zA-Z]*/);
  if (slashMatch) {
    const prevChar = slashMatch.from > 0 ? doc[slashMatch.from - 1] : '';
    if (prevChar === '\\') return null;
    if (slashMatch.text === '\\' && !context.explicit) return null;
    return {
      from: slashMatch.from,
      options: COMMAND_COMPLETIONS,
      validFor: /^\\[a-zA-Z]*$/,
    };
  }

  const inMath = formulaAt(doc, context.pos) !== null;
  if (!inMath) return null;

  // Branch 2: Standard VSCode LaTeX Workshop @-macros inside math mode
  const atMatch = context.matchBefore(/@[a-zA-Z0-9/*.\-=(\[{|]*/);
  if (atMatch && (atMatch.text.length >= 2 || context.explicit)) {
    return {
      from: atMatch.from,
      options: VSCODE_AT_COMPLETIONS,
      validFor: /^@[a-zA-Z0-9/*.\-=(\[{|]*$/,
    };
  }

  // Branch 3: Curated short math prefixes inside math mode
  const wordMatch = context.matchBefore(/[a-zA-Z]{2,}/);
  if (wordMatch) {
    const prevChar = wordMatch.from > 0 ? doc[wordMatch.from - 1] : '';
    if (prevChar !== '\\' && prevChar !== '@') {
      const needle = wordMatch.text.toLowerCase();
      if (SHORT_MATH_COMPLETIONS.some(opt => opt.label.toLowerCase().startsWith(needle))) {
        return {
          from: wordMatch.from,
          options: SHORT_MATH_COMPLETIONS,
          validFor: /^[a-zA-Z]*$/,
        };
      }
    }
  }

  return null;
}

// --- Built-in LaTeX quick guide data ---

export type LatexGuideItem = {
  previewTex: string;
  code: string;
  snippet: string;
  caption: string;
  displayBlock?: boolean;
};

export type LatexGuideSection = {
  id: string;
  title: string;
  items: LatexGuideItem[];
};

export const LATEX_GUIDE_SECTIONS: LatexGuideSection[] = [
  {
    id: 'basics',
    title: 'Основы',
    items: [
      {previewTex: 'x^2 + y_i', code: '$x^2 + y_i$', snippet: '$${1:x}^2 + ${2:y_i}$', caption: 'Встроенная формула, степень и индекс'},
      {previewTex: 'E = mc^2', code: '$$E = mc^2$$', snippet: '$$\n${1}\n$$', caption: 'Вынесенная формула по центру', displayBlock: true},
      {previewTex: 'x_{n+1}^{2k}', code: 'x_{n+1}^{2k}', snippet: '${1:x}_{${2:n+1}}^{${3:2k}}', caption: 'Группировка в фигурные скобки {}'},
      {previewTex: '\\left(\\frac{a}{b}\\right)', code: '\\left(\\frac{a}{b}\\right)', snippet: '\\left(${1}\\right)', caption: 'Скобки по высоте содержимого'},
      {previewTex: '\\text{при } n \\ge 1', code: '\\text{при } n \\ge 1', snippet: '\\text{${1}}', caption: 'Обычный текст внутри формулы'},
    ],
  },
  {
    id: 'fractions',
    title: 'Дроби и корни',
    items: [
      {previewTex: '\\dfrac{a+b}{c+d}', code: '\\frac{a+b}{c+d}', snippet: '\\frac{${1}}{${2}}', caption: 'Дробь'},
      {previewTex: '\\sqrt{x^2+1}', code: '\\sqrt{x^2+1}', snippet: '\\sqrt{${1}}', caption: 'Квадратный корень'},
      {previewTex: '\\sqrt[n]{x}', code: '\\sqrt[n]{x}', snippet: '\\sqrt[${1:n}]{${2:x}}', caption: 'Корень n-й степени'},
      {previewTex: '\\binom{n}{k}', code: '\\binom{n}{k}', snippet: '\\binom{${1:n}}{${2:k}}', caption: 'Биномиальный коэффициент'},
      {previewTex: '\\left|x\\right|,\\ \\left\\|v\\right\\|', code: '\\left\\|v\\right\\|', snippet: '\\left\\|${1:v}\\right\\|', caption: 'Модуль и норма вектора'},
    ],
  },
  {
    id: 'analysis',
    title: 'Анализ',
    items: [
      {previewTex: '\\sum_{i=1}^{n} a_i', code: '\\sum_{i=1}^{n} a_i', snippet: '\\sum_{${1:i=1}}^{${2:n}} ${3}', caption: 'Сумма'},
      {previewTex: '\\prod_{i=1}^{n} a_i', code: '\\prod_{i=1}^{n} a_i', snippet: '\\prod_{${1:i=1}}^{${2:n}} ${3}', caption: 'Произведение'},
      {previewTex: '\\int_{a}^{b} f(x)\\,dx', code: '\\int_{a}^{b} f(x)\\,dx', snippet: '\\int_{${1:a}}^{${2:b}} ${3} \\, d${4:x}', caption: 'Определённый интеграл'},
      {previewTex: '\\lim_{x \\to 0} \\dfrac{\\sin x}{x}', code: '\\lim_{x \\to 0}', snippet: '\\lim_{${1:x \\to 0}} ${2}', caption: 'Предел'},
      {previewTex: '\\dfrac{\\partial f}{\\partial x}', code: '\\frac{\\partial f}{\\partial x}', snippet: '\\frac{\\partial ${1:f}}{\\partial ${2:x}}', caption: 'Частная производная и ∇'},
    ],
  },
  {
    id: 'matrices',
    title: 'Матрицы и системы',
    items: [
      {
        previewTex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
        code: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
        snippet: '\\begin{pmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{pmatrix}',
        caption: 'Матрица в круглых скобках (pmat)',
        displayBlock: true,
      },
      {
        previewTex: '\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}',
        code: '\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}',
        snippet: '\\begin{bmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{bmatrix}',
        caption: 'Матрица в квадратных скобках (bmat)',
        displayBlock: true,
      },
      {
        previewTex: '\\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}',
        code: '\\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}',
        snippet: '\\begin{cases}\n\t${1}, & ${2} \\\\\n\t${3}, & ${4}\n\\end{cases}',
        caption: 'Система / кусочная функция (cases)',
        displayBlock: true,
      },
      {
        previewTex: '\\begin{aligned} a &= b + c \\\\ &= d \\end{aligned}',
        code: '\\begin{aligned} a &= b + c \\\\ &= d \\end{aligned}',
        snippet: '\\begin{aligned}\n\t${1} &= ${2} \\\\\n\t&= ${3}\n\\end{aligned}',
        caption: 'Цепочка равенств по = (align)',
        displayBlock: true,
      },
    ],
  },
  {
    id: 'symbols',
    title: 'Символы и множества',
    items: [
      {previewTex: '\\mathbb{R},\\ \\mathbb{N},\\ \\mathbb{Z},\\ \\mathbb{E},\\ \\mathbb{P}', code: '\\mathbb{R}, \\mathbb{E}, \\mathbb{P}', snippet: '\\mathbb{${1:R}}', caption: 'Числовые множества и матожидание'},
      {previewTex: '\\forall\\ \\exists\\ \\in\\ \\notin\\ \\subset\\ \\subseteq', code: '\\forall x \\in A, \\exists y', snippet: '\\forall ${1:x} \\in ${2:A}', caption: 'Кванторы и принадлежность'},
      {previewTex: '\\le\\ \\ge\\ \\neq\\ \\approx\\ \\equiv\\ \\sim', code: '\\le, \\ge, \\neq, \\approx, \\equiv', snippet: '\\le ', caption: 'Сравнения и эквивалентность'},
      {previewTex: '\\to\\ \\mapsto\\ \\implies\\ \\iff', code: '\\to, \\mapsto, \\implies, \\iff', snippet: '\\implies ', caption: 'Стрелки и следования'},
      {previewTex: '\\alpha, \\beta, \\gamma, \\delta, \\varepsilon, \\lambda, \\sigma, \\varphi, \\omega', code: '\\alpha, \\varepsilon, \\lambda, \\sigma', snippet: '\\alpha', caption: 'Греческие буквы'},
    ],
  },
  {
    id: 'shortcuts',
    title: 'Сокращения VSCode',
    items: [
      {previewTex: '\\alpha, \\beta, \\lambda, \\sigma, \\varphi', code: '@a, @b, @l, @s, @f', snippet: '\\alpha', caption: 'LaTeX Workshop: @ + буква → греческая'},
      {previewTex: '\\Delta, \\Sigma, \\Omega', code: '@D, @S, @O', snippet: '\\Delta', caption: 'Заглавная буква → заглавная греческая'},
      {previewTex: '\\dfrac{a}{b},\\ \\sqrt{x},\\ \\infty,\\ \\partial', code: '@/, @2, @8, @6', snippet: '\\frac{${1}}{${2}}', caption: 'Быстрые символы LaTeX Workshop'},
      {previewTex: '\\left(x\\right),\\ \\left[x\\right],\\ \\left|x\\right|', code: '@(, @[, @{, @|', snippet: '\\left(${1}\\right)', caption: 'Масштабируемые скобки'},
      {previewTex: '\\mathbb{R},\\ \\mathbb{E},\\ \\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}', code: 'RR, EE, PP, pmat, cases, align', snippet: '\\mathbb{R}', caption: 'Короткие префиксы внутри $...$'},
    ],
  },
];
