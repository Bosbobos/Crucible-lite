import {DisciplineMotif} from './DisciplineMotif';
import {MathText} from './MarkdownView';
import {ErrorNotice, SheetSkeleton} from './Feedback';
import {discipline} from './disciplines';
import {lastContracts, rememberContracts} from './lib/motion/boot';
import {useTodayMarks} from './lib/motion/events';
import {useRef} from 'react';

import type {DailyPlan, DailyPlanItem} from './domainTypes';

export function TodayPlan({
  plan,
  dataLoading,
  catalogAvailable,
  completedIds,
  completedTodayCount,
  hasOpenAttempt,
  currentProblemId,
  busy,
  sections,
  displayReason,
  onReload,
  onStart,
  onTakeExtra,
}: {
  plan?: DailyPlan | null;
  dataLoading: boolean;
  catalogAvailable?: boolean;
  completedIds: Set<string>;
  completedTodayCount: number;
  hasOpenAttempt: boolean;
  currentProblemId?: string | null;
  busy: boolean;
  sections: Record<string, string>;
  displayReason: (reason: string) => string;
  onReload: () => void;
  onStart: (problem: DailyPlanItem) => void;
  onTakeExtra: () => void;
}) {
  const items: DailyPlanItem[] = plan?.items || [];
  const planTotal = items.length;
  const allDone = planTotal > 0 && completedTodayCount >= planTotal;

  const previewNew: DailyPlanItem[] = (plan?.preview_new || []).slice(0, 1);

  const renderContract = (p: DailyPlanItem, index: number) => {
    const done = completedIds.has(p.id);
    const current = !done && p.id === currentProblemId;
    const disc = discipline(p.section);
    return (
      <article
        className={`v8-contract disc-${disc.key}${done ? ' is-done' : ''}${current ? ' is-current' : ''}`}
        key={p.id}
        data-id={p.id}
      >
        <span className="v8-band" aria-hidden="true"/>
        <span className="v8-corner-pair" aria-hidden="true"/>
        <header className="v8-contract-head">
          {disc.code !== '✦' && <DisciplineMotif discipline={disc.key} className="v8-contract-mark"/>}
          <span className="v8-sigil" aria-hidden="true"><i/><b>{disc.code}</b></span>
          <span className="v8-contract-disc">{sections[p.section] || p.section}</span>
          <span className="v8-contract-num">{done ? '✓' : String(index + 1).padStart(2, '0')}</span>
        </header>
        <div className="v8-contract-body">
          <span className="v8-contract-meta">Испытание {p.id} · уровень {p.level} · новая задача</span>
          <h3><MathText text={p.title} inline/></h3>
          <p className={current ? 'is-current' : ''}>{current ? '✦ В работе' : displayReason(p.reason || '')}</p>
          <footer>
            <small>{p.estimated_minutes ? `${p.estimated_minutes.join('–')} мин` : ''}</small>
            {done ? (
              <span className="v8-done">✓ Выполнено</span>
            ) : (
              <button
                type="button"
                className="v8-link"
                aria-label={'Решать ' + p.id}
                disabled={busy}
                onClick={() => onStart(p)}
              >
                {current ? 'За стол →' : 'Начать →'}
              </button>
            )}
          </footer>
        </div>
      </article>
    );
  };

  const deckPreview: DailyPlanItem | undefined = previewNew[0];
  const showDeck = !!deckPreview;

  // выполненный контракт — золотой отблеск, новая карта колоды — выжигание контура; один раз на событие
  const contractsRoot = useRef<HTMLElement>(null);
  useTodayMarks(contractsRoot, items.filter(p => completedIds.has(p.id)).map(p => String(p.id)), deckPreview ? String(deckPreview.id) : null);


  return (
    <div className="today-plan-wrap">
      <section ref={contractsRoot} className="v8-contracts" aria-label="Контракты дня">
        <header className="v8-section-head">
          <h2>Контракты дня</h2>
          <span className={`v8-count${allDone ? ' is-complete' : ''}`}>
            {planTotal > 0 ? `${completedTodayCount} / ${planTotal} обязательных` : 'нет обязательных'}
          </span>
        </header>

        {!plan && dataLoading && <BootGhosts/>}
        {!plan && (dataLoading
          ? <SheetSkeleton label="Загрузка плана" heading={false} lines={3}/>
          : catalogAvailable
            ? <div className="v8-empty">
                <p>План создаётся…</p>
                <button type="button" className="v8-secondary" onClick={onReload}>Повторить загрузку</button>
              </div>
            : <ErrorNotice message="План недоступен. Задачу можно выбрать в материалах." onRetry={onReload} retryLabel="Повторить загрузку"/>
        )}

        {plan && planTotal > 0 && (
          <div className="v8-contract-grid" ref={rememberContractsRef}>
            {items.map((p, i) => renderContract(p, i))}
          </div>
        )}

        {showDeck && (
          <>
            <div className="v8-section-head is-muted">
              <h3>Сверх плана</h3>
              <span>{allDone ? 'контракты закрыты · колода открыта' : 'откроется после контрактов · можно взять раньше'}</span>
            </div>
            <div className="v8-deck">
              <span className="v8-deck-sheet" aria-hidden="true"/>
              <span className="v8-deck-sheet" aria-hidden="true"/>
              <article className="v8-deck-card" data-id={deckPreview?.id}>
                <span className="v8-band is-dashed" aria-hidden="true"/>
                <span className="v8-corner-pair is-muted" aria-hidden="true"/>
                <div className="v8-deck-body">
                  <span className="v8-sigil is-open" aria-hidden="true"><i/><b>∞</b></span>
                  <div className="v8-deck-text">
                    <span className="v8-eyebrow is-muted">
                      {deckPreview ? `Следующая по программе · ${sections[deckPreview.section] || deckPreview.section} · ${deckPreview.id}` : 'Следующее испытание'}
                    </span>
                    <strong>{deckPreview ? <MathText text={deckPreview.title} inline/> : 'Подберётся по результатам контрактов дня'}</strong>
                    <span>Колода не кончается: каждая решённая задача сверх плана — новая карта</span>
                  </div>
                  <div className="v8-deck-actions">
                    {deckPreview && (
                      <button type="button" className={allDone ? 'v8-secondary' : 'v8-link'} aria-label={'Решать ' + deckPreview.id} disabled={busy} onClick={() => onStart(deckPreview)}>
                        {allDone ? 'Решать →' : 'Взять досрочно →'}
                      </button>
                    )}
                    {/* После контрактов одна понятная кнопка: карта колоды; «Взять ещё» — только если карты нет. */}
                    {!hasOpenAttempt && !(allDone && deckPreview) && (
                      <button type="button" className="v8-secondary" disabled={busy} onClick={() => onTakeExtra()}>
                        Взять ещё
                      </button>
                    )}
                  </div>
                </div>
              </article>
            </div>
          </>
        )}
      </section>

    </div>
  );
}

/** Пустые рамки контрактов прошлого визита: видны только чертежу загрузки (lib/motion/boot.ts), иначе display: none. */
function BootGhosts() {
  const {n, h} = lastContracts();
  return <div className="v8-contract-grid boot-ghosts" aria-hidden="true">
    {Array.from({length: n}, (_, i) => <article key={i} className="v8-contract boot-ghost" style={{height: h}}/>)}
  </div>;
}

/** После отрисовки плана запоминаем число и высоту контрактов для следующего чертежа. */
function rememberContractsRef(el: HTMLDivElement | null) {
  if (el) requestAnimationFrame(rememberContracts);
}
