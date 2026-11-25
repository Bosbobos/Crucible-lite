import type {NoteTone, TheoryNote} from './TheoryNotesModel';
import {hasNoteComment} from './TheoryNotesModel';

type TextSegment =
  | {kind: 'text'; node: Text; start: number; end: number}
  | {kind: 'math'; element: HTMLElement; text: string; start: number; end: number};

export type SelectionAnchor = {
  quote: string;
  prefix: string;
  suffix: string;
  startOffset: number;
  endOffset: number;
  rect: {top: number; left: number; width: number; height: number; bottom: number; right: number};
};

export type HighlightPreview = {
  startOffset: number;
  endOffset: number;
  tone: NoteTone;
};

type ResolvedRange = {
  id: string;
  start: number;
  end: number;
  tone: NoteTone;
  hasNote: boolean;
  active: boolean;
  draft: boolean;
};

const SKIP_SELECTOR = '.katex-mathml, .vault-exercise, [data-theory-ui], button, input, textarea, select, script, style';

function isSkippedElement(element: Element): boolean {
  return element.matches(SKIP_SELECTOR);
}

function mathReadableText(element: HTMLElement): string {
  const tex = element.querySelector('annotation[encoding="application/x-tex"]')?.textContent?.trim();
  if (tex) return `$${tex}$`;
  return (element.querySelector('.katex-html')?.textContent || element.textContent || '').trim();
}

function collectChapterSegments(root: HTMLElement): {segments: TextSegment[]; fullText: string} {
  const segments: TextSegment[] = [];
  let cursor = 0;

  function walk(node: Node) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (isSkippedElement(el)) return;
      if (el.classList.contains('katex')) {
        const text = mathReadableText(el);
        if (text) {
          segments.push({kind: 'math', element: el, text, start: cursor, end: cursor + text.length});
          cursor += text.length;
        }
        return;
      }
      for (let child = el.firstChild; child; child = child.nextSibling) {
        walk(child);
      }
      return;
    }
    if (node.nodeType === Node.TEXT_NODE) {
      const textNode = node as Text;
      const len = textNode.data.length;
      if (!len) return;
      segments.push({kind: 'text', node: textNode, start: cursor, end: cursor + len});
      cursor += len;
    }
  }

  walk(root);
  const fullText = segments.map(seg => (seg.kind === 'text' ? seg.node.data : seg.text)).join('');
  return {segments, fullText};
}

function boundaryOffset(segments: TextSegment[], container: Node, offset: number, isEnd: boolean): number | null {
  const hostElement = container.nodeType === Node.ELEMENT_NODE ? (container as Element) : container.parentElement;
  const katex = hostElement?.closest('.katex') as HTMLElement | null;
  if (katex) {
    const match = segments.find(seg => seg.kind === 'math' && seg.element === katex);
    if (match) return isEnd ? match.end : match.start;
  }

  if (container.nodeType === Node.TEXT_NODE) {
    const match = segments.find(seg => seg.kind === 'text' && seg.node === container);
    if (match) {
      return match.start + Math.max(0, Math.min(offset, (container as Text).data.length));
    }
  }

  // Fallback for element-level Range boundaries using document order comparison.
  const probe = document.createRange();
  try {
    probe.setStart(container, offset);
    probe.collapse(true);
  } catch {
    return null;
  }

  for (const seg of segments) {
    const segRange = document.createRange();
    if (seg.kind === 'text') {
      segRange.selectNodeContents(seg.node);
    } else {
      segRange.selectNode(seg.element);
    }
    const cmpStart = probe.compareBoundaryPoints(Range.START_TO_START, segRange);
    if (cmpStart <= 0) return seg.start;
    const cmpEnd = probe.compareBoundaryPoints(Range.START_TO_END, segRange);
    if (cmpEnd < 0) return isEnd ? seg.end : seg.start;
  }
  return segments.length ? segments[segments.length - 1].end : 0;
}

export function extractSelectionAnchor(root: HTMLElement, range: Range): SelectionAnchor | null {
  if (range.collapsed) return null;
  if (!root.contains(range.commonAncestorContainer)) return null;

  const startEl = range.startContainer.nodeType === Node.ELEMENT_NODE
    ? (range.startContainer as Element)
    : range.startContainer.parentElement;
  const endEl = range.endContainer.nodeType === Node.ELEMENT_NODE
    ? (range.endContainer as Element)
    : range.endContainer.parentElement;
  if (startEl?.closest(SKIP_SELECTOR) || endEl?.closest(SKIP_SELECTOR)) return null;

  const {segments, fullText} = collectChapterSegments(root);
  if (!segments.length) return null;

  const rawStart = boundaryOffset(segments, range.startContainer, range.startOffset, false);
  const rawEnd = boundaryOffset(segments, range.endContainer, range.endOffset, true);
  if (rawStart === null || rawEnd === null || rawEnd <= rawStart) return null;

  const rawSlice = fullText.slice(rawStart, rawEnd);
  const leading = rawSlice.length - rawSlice.trimStart().length;
  const trailing = rawSlice.length - rawSlice.trimEnd().length;
  const start = rawStart + leading;
  const end = rawEnd - trailing;
  if (end <= start) return null;

  const quote = fullText.slice(start, end);
  if (!quote.trim() || quote.length > 3500) return null;

  const rect = range.getBoundingClientRect();
  if (!rect.width && !rect.height) return null;

  return {
    quote,
    prefix: fullText.slice(Math.max(0, start - 64), start),
    suffix: fullText.slice(end, Math.min(fullText.length, end + 64)),
    startOffset: start,
    endOffset: end,
    rect: {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      bottom: rect.bottom,
      right: rect.right,
    },
  };
}

function commonSuffixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length);
  let matched = 0;
  while (matched < max && a[a.length - 1 - matched] === b[b.length - 1 - matched]) {
    matched++;
  }
  return matched;
}

function commonPrefixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length);
  let matched = 0;
  while (matched < max && a[matched] === b[matched]) {
    matched++;
  }
  return matched;
}

export function locateQuote(
  fullText: string,
  note: Pick<TheoryNote, 'quote' | 'prefix' | 'suffix' | 'start_offset' | 'end_offset'>,
): {start: number; end: number} | null {
  const quote = note.quote;
  if (!quote) return null;

  if (
    note.start_offset !== null &&
    note.end_offset !== null &&
    note.start_offset >= 0 &&
    note.end_offset <= fullText.length &&
    fullText.slice(note.start_offset, note.end_offset) === quote
  ) {
    return {start: note.start_offset, end: note.end_offset};
  }

  const hits: number[] = [];
  let searchFrom = 0;
  while (searchFrom <= fullText.length - quote.length) {
    const found = fullText.indexOf(quote, searchFrom);
    if (found < 0) break;
    hits.push(found);
    searchFrom = found + 1;
  }

  if (hits.length === 1) {
    return {start: hits[0], end: hits[0] + quote.length};
  }
  if (hits.length > 1) {
    let bestIdx = hits[0];
    let bestScore = -1;
    for (const idx of hits) {
      const before = fullText.slice(Math.max(0, idx - 64), idx);
      const after = fullText.slice(idx + quote.length, idx + quote.length + 64);
      const contextScore = commonSuffixLength(before, note.prefix || '') + commonPrefixLength(after, note.suffix || '');
      const distanceScore = note.start_offset !== null ? 1 / (1 + Math.abs(idx - note.start_offset)) : 0;
      const score = contextScore * 10 + distanceScore;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    }
    return {start: bestIdx, end: bestIdx + quote.length};
  }

  // Fallback with normalized whitespace across minor text revisions.
  const normChars: string[] = [];
  const normToOrig: number[] = [];
  let inSpace = false;
  for (let i = 0; i < fullText.length; i++) {
    const ch = fullText[i];
    if (/\s/.test(ch)) {
      if (!inSpace) {
        normChars.push(' ');
        normToOrig.push(i);
        inSpace = true;
      }
    } else {
      normChars.push(ch);
      normToOrig.push(i);
      inSpace = false;
    }
  }
  const normalizedText = normChars.join('');
  const normalizedQuote = quote.replace(/\s+/g, ' ').trim();
  if (!normalizedQuote) return null;
  const normIndex = normalizedText.indexOf(normalizedQuote);
  if (normIndex < 0) return null;
  const origStart = normToOrig[normIndex];
  const lastNormIdx = normIndex + normalizedQuote.length - 1;
  const origEnd = (normToOrig[lastNormIdx] ?? origStart) + 1;
  return origEnd > origStart ? {start: origStart, end: origEnd} : null;
}

export function clearChapterHighlights(root: HTMLElement): void {
  const marks = root.querySelectorAll('mark.theory-highlight');
  const touchedParents = new Set<Node>();
  for (const mark of marks) {
    const parent = mark.parentNode;
    if (!parent) continue;
    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark);
    }
    parent.removeChild(mark);
    touchedParents.add(parent);
  }
  for (const parent of touchedParents) {
    if (parent instanceof Element || parent instanceof DocumentFragment) {
      parent.normalize();
    }
  }

  const mathEls = root.querySelectorAll<HTMLElement>('.theory-highlight-math');
  for (const el of mathEls) {
    el.classList.remove('theory-highlight-math');
    el.removeAttribute('data-theory-note-id');
    el.removeAttribute('data-theory-note-anchor');
    el.removeAttribute('data-tone');
    el.removeAttribute('data-has-note');
    el.removeAttribute('data-active');
    el.removeAttribute('data-draft');
    if (el.getAttribute('role') === 'button') el.removeAttribute('role');
    if (el.getAttribute('tabindex') === '0') el.removeAttribute('tabindex');
    el.removeAttribute('aria-label');
  }
}

function pickWinningRange(ranges: ResolvedRange[]): ResolvedRange {
  return [...ranges].sort((a, b) => {
    if (a.draft !== b.draft) return a.draft ? -1 : 1;
    if (a.active !== b.active) return a.active ? -1 : 1;
    const lenDiff = (a.end - a.start) - (b.end - b.start);
    if (lenDiff !== 0) return lenDiff;
    return a.id.localeCompare(b.id);
  })[0];
}

export function applyChapterHighlights(
  root: HTMLElement,
  notes: TheoryNote[],
  activeNoteId: string | null,
  preview?: HighlightPreview | null,
): {anchoredIds: Set<string>; unanchoredIds: Set<string>} {
  clearChapterHighlights(root);

  const phraseNotes = notes.filter(item => item.scope === 'phrase' && item.quote.trim());
  const anchoredIds = new Set<string>();
  const unanchoredIds = new Set<string>();

  if (!phraseNotes.length && !preview) {
    return {anchoredIds, unanchoredIds};
  }

  const {segments, fullText} = collectChapterSegments(root);
  const resolved: ResolvedRange[] = [];

  for (const note of phraseNotes) {
    const match = locateQuote(fullText, note);
    if (!match) {
      unanchoredIds.add(note.id);
      continue;
    }
    anchoredIds.add(note.id);
    resolved.push({
      id: note.id,
      start: match.start,
      end: match.end,
      tone: note.tone,
      hasNote: hasNoteComment(note),
      active: note.id === activeNoteId,
      draft: false,
    });
  }

  if (preview && preview.endOffset > preview.startOffset) {
    resolved.push({
      id: '__draft__',
      start: preview.startOffset,
      end: preview.endOffset,
      tone: preview.tone,
      hasNote: true,
      active: true,
      draft: true,
    });
  }

  if (!resolved.length) {
    return {anchoredIds, unanchoredIds};
  }

  const anchoredFirstElement = new Set<string>();

  for (const seg of segments) {
    const overlapping = resolved.filter(r => r.start < seg.end && r.end > seg.start);
    if (!overlapping.length) continue;

    if (seg.kind === 'math') {
      const winner = pickWinningRange(overlapping);
      seg.element.classList.add('theory-highlight-math');
      seg.element.dataset.theoryNoteId = winner.id;
      seg.element.dataset.tone = winner.tone;
      seg.element.dataset.hasNote = winner.hasNote ? 'true' : 'false';
      if (winner.active) seg.element.dataset.active = 'true';
      if (winner.draft) seg.element.dataset.draft = 'true';
      if (!winner.draft && !anchoredFirstElement.has(winner.id)) {
        anchoredFirstElement.add(winner.id);
        seg.element.dataset.theoryNoteAnchor = 'true';
        seg.element.setAttribute('role', 'button');
        seg.element.tabIndex = 0;
        seg.element.setAttribute('aria-label', winner.hasNote ? 'Открыть заметку к выделенной формуле' : 'Открыть выделенную формулу');
      }
      continue;
    }

    const points = new Set<number>([seg.start, seg.end]);
    for (const r of overlapping) {
      points.add(Math.max(seg.start, r.start));
      points.add(Math.min(seg.end, r.end));
    }
    const sorted = [...points].sort((a, b) => a - b);
    const fragment = document.createDocumentFragment();
    const text = seg.node.data;

    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      if (b <= a) continue;
      const slice = text.slice(a - seg.start, b - seg.start);
      const covering = overlapping.filter(r => r.start <= a && r.end >= b);
      if (!covering.length) {
        fragment.appendChild(document.createTextNode(slice));
        continue;
      }
      const winner = pickWinningRange(covering);
      const mark = document.createElement('mark');
      mark.className = 'theory-highlight';
      mark.dataset.theoryNoteId = winner.id;
      mark.dataset.tone = winner.tone;
      mark.dataset.hasNote = winner.hasNote ? 'true' : 'false';
      if (winner.active) mark.dataset.active = 'true';
      if (winner.draft) mark.dataset.draft = 'true';
      if (!winner.draft && !anchoredFirstElement.has(winner.id)) {
        anchoredFirstElement.add(winner.id);
        mark.dataset.theoryNoteAnchor = 'true';
        mark.setAttribute('role', 'button');
        mark.tabIndex = 0;
        mark.setAttribute('aria-label', winner.hasNote ? 'Открыть заметку к выделенной фразе' : 'Открыть выделенную фразу');
      }
      mark.textContent = slice;
      fragment.appendChild(mark);
    }

    seg.node.parentNode?.replaceChild(fragment, seg.node);
  }

  return {anchoredIds, unanchoredIds};
}

export function scrollToNoteHighlight(root: HTMLElement, noteId: string): boolean {
  const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(noteId) : noteId.replace(/"/g, '\\"');
  const target = root.querySelector<HTMLElement>(`[data-theory-note-id="${escaped}"]`);
  if (!target) return false;
  target.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center'});
  return true;
}
