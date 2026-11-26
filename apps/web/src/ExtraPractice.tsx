import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {MathText} from './MarkdownView';

type Offer = {id: string; title: string; reason: string; content_release_id: string};
type Selection = {status: 'ready'; problem: Offer} |
  {status: 'pending' | 'exhausted' | 'plan_incomplete' | 'active_attempt'};

export function PracticeCarousel({completed, total, last, next, children, actions}: {
  completed: number; total: number; last?: string; next?: string;
  children: ReactNode; actions?: ReactNode;
}) {
  return <section className="card extra-practice" aria-label="Карусель практики">
    <div className="extra-practice-header"><h2>Практика</h2>{total > 0 && <span>План {completed} из {total}{completed === total ? ' ✓' : ''}</span>}</div>
    <div className="extra-practice-track">
      <div className="extra-practice-neighbor">{last && <><strong>✓ Выполнено</strong><MathText text={last} inline/></>}</div>
      {children}
      <div className="extra-practice-neighbor">{next && <><strong>Дальше →</strong><MathText text={next} inline/></>}</div>
    </div>
    {actions && <div className="extra-practice-actions">{actions}</div>}
  </section>;
}

export function ExtraPractice({day, completed, total, last, busy, deferredReviews, select, start}: {
  day: string; completed: number; total: number; last?: string; busy: boolean;
  deferredReviews?: number;
  select: (skipped: string[], kind: 'auto' | 'review' | 'new') => Promise<Selection>;
  start: (offer: Offer) => Promise<void>;
}) {
  const storageKey = 'crucible-extra-skips';
  const [skipped, setSkipped] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      return saved?.day === day && Array.isArray(saved.ids) ? saved.ids : [];
    } catch {
      return [];
    }
  });
  const [kind, setKind] = useState<'auto' | 'review' | 'new'>('auto');
  const [result, setResult] = useState<Selection | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const offer = result?.status === 'ready' ? result.problem : undefined;

  async function next(nextKind: 'auto' | 'review' | 'new' = kind, skipCurrent = false) {
    if (busy || inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setError('');
    setKind(nextKind);
    const exclusions = skipCurrent && offer ? [...skipped, offer.id] : skipped;
    if (exclusions !== skipped) {
      setSkipped(exclusions);
      setResult(null);
    }
    try {
      if (exclusions !== skipped) {
        localStorage.setItem(storageKey, JSON.stringify({day, ids: exclusions}));
      }
      setResult(await select(exclusions, nextKind));
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  const message = result?.status === 'exhausted' ? 'Подходящие задачи в этой категории на сегодня закончились.' :
    result?.status === 'pending' ? 'Планировщик ещё учитывает последнюю попытку.' :
    result?.status === 'active_attempt' ? 'Сначала заверши текущую попытку.' :
    result?.status === 'plan_incomplete' ? 'Дневной план ещё не завершён.' : '';

  return <PracticeCarousel completed={completed} total={total} last={last}
    next={result?.status === 'exhausted' ? undefined : 'Подбор после попытки'}
    actions={<>
      {offer && <button disabled={busy || loading} onClick={() => void next(kind, true)}>Пропустить →</button>}
      {offer
        ? <button className="primary" disabled={busy || loading} onClick={() => void start(offer)}>Решать задачу</button>
        : <>
            <button disabled={busy || loading} onClick={() => void next('review')}>
              Ещё повторение{deferredReviews ? ` (${deferredReviews})` : ''}
            </button>
            <button className="primary" disabled={busy || loading} onClick={() => void next('new')}>
              Ещё новую задачу →
            </button>
          </>}
    </>}>
      <div className="extra-practice-current" key={offer?.id ?? 'status'} aria-live="polite">
        <span className="eyebrow">{offer ? 'Сверх плана' : 'План выполнен'}</span>
        <h3>{offer ? <MathText text={offer.title} inline/> : result?.status === 'exhausted' ? 'Подбор завершён' : 'Можно решать дальше'}</h3>
        {offer && <p>{offer.reason}</p>}
        {loading && <p>Подбираем задачу…</p>}
        {message && <p>{message}</p>}
        {error && <p role="alert">{error}</p>}
      </div>
  </PracticeCarousel>;
}
