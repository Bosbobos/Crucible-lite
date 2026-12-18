/** Глоссарий для всплывающих терминов: ссылка `study-term:<тема>#<якорь>` ведёт к разделу `### …` этой темы. */
export type GlossaryEntry = {title: string; text: string};

/** Якорь заголовка — как headingId в MarkdownView, без префикса `theory-`. */
export function termAnchor(title: string) {
  return title.replace(/[`*]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

/** Разделы `### Заголовок` глоссария по якорю: текст до следующего заголовка любого уровня. */
export function glossaryEntries(markdown: string): Map<string, GlossaryEntry> {
  const entries = new Map<string, GlossaryEntry>();
  let current: {title: string; lines: string[]} | null = null;
  const flush = () => { if (current) entries.set(termAnchor(current.title), {title: current.title, text: current.lines.join('\n').trim()}); };
  for (const line of markdown.split('\n')) {
    if (/^#{1,3} /.test(line)) {
      flush();
      current = line.startsWith('### ') ? {title: line.slice(4).trim(), lines: []} : null;
      continue;
    }
    current?.lines.push(line);
  }
  flush();
  return entries;
}
