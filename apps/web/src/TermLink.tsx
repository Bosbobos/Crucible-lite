import {useContext, useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {api} from './api';
import {StudyNavigation} from './StudyNavigation';
import {glossaryEntries} from './termGlossary';
import type {GlossaryEntry} from './termGlossary';
import './term-link.css';

// Глоссарий адресован релизом и не меняется: грузим одну тему один раз на релиз.
const glossaries = new Map<string, Promise<Map<string, GlossaryEntry>>>();

function loadGlossary(releaseId: string, topicId: string) {
  const key = releaseId + ':' + topicId;
  let loading = glossaries.get(key);
  if (!loading) {
    loading = api<{text: string}>('content/topics/' + encodeURIComponent(topicId) + '/theory?release_id=' + encodeURIComponent(releaseId))
      .then(result => glossaryEntries(result.text));
    loading.catch(() => glossaries.delete(key));
    glossaries.set(key, loading);
  }
  return loading;
}

function decode(value: string) {
  try { return decodeURIComponent(value); } catch { return value; }
}

/** Подпись термина для имени карточки: react-markdown передаёт текст ссылки массивом. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return '';
}

type Place = {top: number; left: number; width: number; sheet: boolean};

export function TermLink({address, children, render}: {address: string; children: ReactNode; render: (text: string, inline?: boolean) => ReactNode}) {
  const {releaseId} = useContext(StudyNavigation);
  const [topicId, rawAnchor = ''] = address.split('#', 2);
  const anchor = decode(rawAnchor);
  const [open, setOpen] = useState(false);
  const [entry, setEntry] = useState<GlossaryEntry | null>(null);
  const [error, setError] = useState('');
  const [place, setPlace] = useState<Place | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || entry || !releaseId) return;
    let cancelled = false;
    setError('');
    loadGlossary(releaseId, topicId).then(entries => {
      if (cancelled) return;
      const found = entries.get(anchor);
      if (found) setEntry(found); else setError('Термина нет в глоссарии.');
    }).catch(() => { if (!cancelled) setError('Не удалось загрузить глоссарий.'); });
    return () => { cancelled = true; };
  }, [open, entry, releaseId, topicId, anchor]);

  // Карточка под термином (над ним, если снизу не помещается); на телефоне — лист у нижнего края.
  useLayoutEffect(() => {
    if (!open) { setPlace(null); return; }
    const measure = () => {
      const anchorBox = button.current?.getBoundingClientRect();
      if (!anchorBox) return;
      const vw = window.innerWidth, vh = window.innerHeight;
      // Термин ушёл за край экрана при прокрутке — карточка ему больше не принадлежит.
      if (anchorBox.bottom < 0 || anchorBox.top > vh) { setOpen(false); return; }
      if (vw < 768) { setPlace({top: 0, left: 0, width: vw, sheet: true}); return; }
      const width = Math.min(420, vw - 24);
      const height = card.current?.offsetHeight ?? 0;
      const below = anchorBox.bottom + 8;
      const top = below + height > vh - 12 && anchorBox.top - 8 - height > 12 ? anchorBox.top - 8 - height : below;
      setPlace({top, left: Math.max(12, Math.min(anchorBox.left, vw - width - 12)), width, sheet: false});
    };
    measure();
    window.addEventListener('resize', measure);
    document.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      document.removeEventListener('scroll', measure, true);
    };
  }, [open, entry, error]);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      const target = event.target as Node | null;
      if (target && (card.current?.contains(target) || button.current?.contains(target))) return;
      setOpen(false);
    };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('pointerdown', close, true);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', close, true);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  if (!releaseId) return <span className="term-link term-link-static">{children}</span>;
  const label = textOf(children);
  return <>
    <button ref={button} type="button" className="term-link" aria-expanded={open} aria-haspopup="dialog"
      onClick={() => setOpen(value => !value)}>{children}</button>
    {open && createPortal(<div ref={card} role="dialog" aria-label={label ? 'Термин · ' + label : 'Термин'}
      className={'term-card' + (place?.sheet ? ' term-card-sheet' : '')}
      style={place && !place.sheet ? {top: place.top, left: place.left, width: place.width} : place ? undefined : {visibility: 'hidden'}}
      onClick={event => { if ((event.target as Element).closest('a')) setOpen(false); }}>
      <div className="term-card-head">
        <span className="term-card-eyebrow">Термин</span>
        <button type="button" className="term-card-close" aria-label="Закрыть" onClick={() => setOpen(false)}>×</button>
      </div>
      {entry ? <>
        <strong className="term-card-title">{render(entry.title, true)}</strong>
        <div className="term-card-body">{render(entry.text)}</div>
      </> : <p className="term-card-state">{error || 'Загружаю…'}</p>}
    </div>, document.body)}
  </>;
}
