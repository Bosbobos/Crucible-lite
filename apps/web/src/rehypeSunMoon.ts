// Плюсы и минусы в теории рисуются схемой «Солнце и луна» (docs/crucible/design/PRINCIPLES.md).
// Плагин находит callout-блоки `> [!pros]` и `> [!cons]` и оборачивает их в <div class="sun-moon">:
// стоящую подряд пару — вместе, одиночный блок — отдельно. Сами блоки не меняются,
// их разбирает компонент SunMoon в MarkdownView.

type HNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HNode[];
};

const MARKER = /^\s*\[!(pros|cons)\][+-]?/i;

/** Тип блока плюсов или минусов или null, если узел не такой callout. */
export function sunMoonKind(node: HNode): 'pros' | 'cons' | null {
  if (node.type !== 'element' || node.tagName !== 'blockquote') return null;
  const para = node.children?.find(child => child.type === 'element');
  if (!para || para.tagName !== 'p') return null;
  const first = para.children?.[0];
  const match = first?.type === 'text' ? first.value?.match(MARKER) : null;
  return match ? (match[1].toLowerCase() as 'pros' | 'cons') : null;
}

const isBlank = (node: HNode) => node.type === 'text' && !node.value?.trim();

function wrap(children: HNode[], layout: string): HNode {
  return {type: 'element', tagName: 'div', properties: {className: ['sun-moon'], dataLayout: layout}, children};
}

function group(parent: HNode) {
  const kids = parent.children;
  if (!kids) return;
  const out: HNode[] = [];
  for (let i = 0; i < kids.length; i++) {
    const node = kids[i];
    const kind = sunMoonKind(node);
    if (!kind) {
      group(node);
      out.push(node);
      continue;
    }
    // Ищем пару через пробельные текстовые узлы: плюсы и минусы в любом порядке.
    let j = i + 1;
    while (j < kids.length && isBlank(kids[j])) j++;
    const next = j < kids.length ? sunMoonKind(kids[j]) : null;
    if (next && next !== kind) {
      const pair = kind === 'pros' ? [node, kids[j]] : [kids[j], node];
      out.push(wrap(pair, 'pair'));
      i = j;
    } else {
      out.push(wrap([node], kind));
    }
  }
  parent.children = out;
}

export default function rehypeSunMoon() {
  return (tree: HNode) => group(tree);
}
