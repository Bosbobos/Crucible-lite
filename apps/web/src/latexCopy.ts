const EDITABLE_SELECTOR = 'input, textarea, [contenteditable="true"], .cm-editor';

let copyHandlerInstalled = false;

function elementOf(node: Node | null): Element | null {
  if (!node) return null;
  return node instanceof Element ? node : node.parentElement;
}

function closestKatexContainer(node: Node | null): Element | null {
  const el = elementOf(node);
  if (!el) return null;
  return el.closest('.katex-display') ?? el.closest('.katex');
}

function isInsideEditable(node: Node | null): boolean {
  const el = elementOf(node);
  return !!el?.closest(EDITABLE_SELECTOR);
}

const DOUBLE_NEWLINE_TAGS = new Set([
  'P',
  'DIV',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BLOCKQUOTE',
  'PRE',
  'SECTION',
  'ARTICLE',
]);

const SINGLE_NEWLINE_TAGS = new Set(['LI', 'TR']);

function walkToLatex(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? '';
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    let out = '';
    for (const child of Array.from(node.childNodes)) {
      out += walkToLatex(child);
    }
    return out;
  }

  const el = node as Element;
  if (el.classList.contains('katex-html')) {
    return '';
  }

  if (el.classList.contains('katex-display')) {
    const tex = el.querySelector('annotation[encoding="application/x-tex"]')?.textContent?.trim();
    return tex ? `\n\n$$${tex}$$\n\n` : '';
  }

  if (el.classList.contains('katex')) {
    const tex = el.querySelector('annotation[encoding="application/x-tex"]')?.textContent?.trim();
    return tex ? `$${tex}$` : '';
  }

  if (el.tagName === 'BR') {
    return '\n';
  }

  let inner = '';
  for (const child of Array.from(el.childNodes)) {
    inner += walkToLatex(child);
  }

  if (DOUBLE_NEWLINE_TAGS.has(el.tagName)) {
    return inner.trim() ? `\n\n${inner.trim()}\n\n` : '';
  }
  if (SINGLE_NEWLINE_TAGS.has(el.tagName)) {
    return inner.trim() ? `\n${inner.trim()}\n` : '';
  }
  if (el.tagName === 'TD' || el.tagName === 'TH') {
    return `${inner.trim()}\t`;
  }
  return inner;
}

export function fragmentToLatexText(root: Node): string {
  return walkToLatex(root)
    .replace(/\t+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function installLatexCopyHandler(): void {
  if (copyHandlerInstalled || typeof document === 'undefined') return;
  copyHandlerInstalled = true;

  document.addEventListener('copy', (event: ClipboardEvent) => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0 || !event.clipboardData) {
      return;
    }

    const baseRange = selection.getRangeAt(0);
    if (isInsideEditable(baseRange.startContainer) || isInsideEditable(baseRange.endContainer)) {
      return;
    }

    const range = baseRange.cloneRange();
    const startKatex = closestKatexContainer(range.startContainer);
    if (startKatex) {
      range.setStartBefore(startKatex);
    }
    const endKatex = closestKatexContainer(range.endContainer);
    if (endKatex) {
      range.setEndAfter(endKatex);
    }

    const fragment = range.cloneContents();
    if (!fragment.querySelector('.katex-mathml annotation[encoding="application/x-tex"]')) {
      return;
    }

    const latexText = fragmentToLatexText(fragment);
    if (!latexText) {
      return;
    }

    const htmlContents = Array.from(fragment.childNodes, child => {
      if (child instanceof Text) return child.textContent ?? '';
      return child instanceof Element ? child.outerHTML : '';
    }).join('');

    event.clipboardData.setData('text/plain', latexText);
    if (htmlContents) {
      event.clipboardData.setData('text/html', htmlContents);
    }
    event.preventDefault();
  });
}

export async function copyPlainText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback to execCommand below when Clipboard API is unavailable or blocked.
    }
  }

  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return ok;
}
