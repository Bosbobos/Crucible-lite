// remark-math разбирает однострочную запись `$$ … $$` как строчную формулу:
// блочной она становится, только если `$$` стоят на отдельных строках.
// В конспектах такая запись означает вынесенную формулу, поэтому строку,
// где `$$ … $$` стоит отдельно, поднимаем в блочную формулу. Запись внутри
// фразы («где $$x$$ — …») остаётся строчной.

type Point = {offset?: number};
type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  position?: {start: Point; end: Point};
  data?: Record<string, unknown>;
};

const TRAILING_PUNCT = /^([.,;:])?[ \t]*(\n|$)/;

function displayMath(value: string, position?: MdNode['position']): MdNode {
  // Та же hast-разметка, что даёт mdast-util-math для блока ```$$```.
  return {
    type: 'math',
    value,
    position,
    data: {
      hName: 'pre',
      hChildren: [{type: 'element', tagName: 'code', properties: {className: ['language-math', 'math-display']}, children: [{type: 'text', value}]}],
    },
  };
}

function isDoubleDollar(node: MdNode, source: string) {
  const start = node.position?.start.offset, end = node.position?.end.offset;
  return node.type === 'inlineMath' && start !== undefined && end !== undefined
    && source.startsWith('$$', start) && source.slice(end - 2, end) === '$$';
}

function splitParagraph(paragraph: MdNode, source: string): MdNode[] | null {
  const children = paragraph.children || [];
  if (!children.some(child => isDoubleDollar(child, source))) return null;
  const result: MdNode[] = [];
  let buffer: MdNode[] = [];
  const flush = () => {
    // Убираем переводы строк, оставшиеся на стыке с поднятой формулой.
    while (buffer[0]?.type === 'text' && !buffer[0].value?.trim()) buffer.shift();
    while (buffer.at(-1)?.type === 'text' && !buffer.at(-1)!.value?.trim()) buffer.pop();
    if (buffer[0]?.type === 'text') buffer[0] = {...buffer[0], value: buffer[0].value!.replace(/^\s+/, '')};
    const last = buffer.at(-1);
    if (last?.type === 'text') buffer[buffer.length - 1] = {...last, value: last.value!.replace(/\s+$/, '')};
    if (buffer.length) result.push({type: 'paragraph', children: buffer});
    buffer = [];
  };
  for (let i = 0; i < children.length; i++) {
    const child = children[i], prev = buffer.at(-1), next = children[i + 1];
    const startsLine = !prev || (prev.type === 'text' && /\n[ \t]*$/.test(prev.value || '')) || prev.type === 'break';
    const tail = next?.type === 'text' ? (next.value || '').match(TRAILING_PUNCT) : null;
    const endsLine = !next || next.type === 'break' || !!tail;
    if (!isDoubleDollar(child, source) || !startsLine || !endsLine) {
      buffer.push(child);
      continue;
    }
    flush();
    // Знак препинания после формулы переносим внутрь неё, чтобы он не висел отдельной строкой.
    result.push(displayMath((child.value || '') + (tail?.[1] || ''), child.position));
    if (tail && next) {
      const rest = (next.value || '').slice(tail[0].length);
      if (rest) children[i + 1] = {...next, value: rest};
      else i++;
    }
  }
  flush();
  return result;
}

function walk(node: MdNode, source: string) {
  if (!node.children) return;
  const next: MdNode[] = [];
  for (const child of node.children) {
    const replaced = child.type === 'paragraph' ? splitParagraph(child, source) : null;
    if (replaced) next.push(...replaced);
    else {
      walk(child, source);
      next.push(child);
    }
  }
  node.children = next;
}

export default function remarkDisplayMath() {
  return (tree: MdNode, file: {value?: unknown}) => walk(tree, String(file.value ?? ''));
}
