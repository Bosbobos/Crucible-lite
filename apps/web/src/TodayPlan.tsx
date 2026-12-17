import {DisciplineMotif} from './DisciplineMotif';
import {MathText} from './MarkdownView';
import {ErrorNotice, SheetSkeleton} from './Feedback';
import {DailyWorksheetPanels, useDailyWorksheet, type HandwrittenTransport} from './Handwritten';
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
  onRefreshPlan,
  onReload,
  onStart,
  onTakeExtra,
  handwriting,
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
  onRefreshPlan: () => void;
  onReload: () => void;
  onStart: (problem: DailyPlanItem) => void;
  onTakeExtra: (kind: 'review' | 'new') => void;
  handwriting: HandwrittenTransport;
}) {
  const ws = useDailyWorksheet(plan || undefined, handwriting);
  const items: DailyPlanItem[] = plan?.items || [];
  const planTotal = items.length;
  const allDone = planTotal > 0 && completedTodayCount >= planTotal;

  const activeItems = items.filter(p => p.slot_kind === 'active');
  const reviewItems = items.filter(p => p.slot_kind === 'review');
  const newItems = items.filter(p => p.slot_kind === 'new' || !p.slot_kind);
  const previewReviews: DailyPlanItem[] = (plan?.preview_reviews || []).slice(0, 1);
  const previewNew: DailyPlanItem[] = (plan?.preview_new || []).slice(0, 1);
  const hiddenReviews = Math.max(0, (plan?.deferred_reviews || 0) - previewReviews.length);
  const hiddenNew = Math.max(0, plan?.remaining_new_count || 0);

  const slotLabel = (p: DailyPlanItem) => p.slot_kind === 'review' ? 'повторение' : p.slot_kind === 'active' ? 'в работе' : 'новая задача';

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
          <span className="v8-contract-meta">Испытание {p.id} · уровень {p.level} · {slotLabel(p)}</span>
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

  const deckKind: 'review' | 'new' = previewReviews.length > 0 || hiddenReviews > 0 ? 'review' : 'new';
  const deckPreview: DailyPlanItem | undefined = (deckKind === 'review' ? previewReviews : previewNew)[0] || previewNew[0];
  const queueNote = [
    (plan?.deferred_reviews || 0) > 0 ? `в очереди повторений ещё ${plan?.deferred_reviews}` : '',
    hiddenNew > 0 ? `в программе ещё ${hiddenNew}` : '',
  ].filter(Boolean).join(' · ');
  const showDeck = !!plan && (previewReviews.length > 0 || previewNew.length > 0 || hiddenReviews > 0 || hiddenNew > 0);

  // выполненный контракт — золотой отблеск, новая карта колоды — выжигание контура; один раз на событие
  const contractsRoot = useRef<HTMLElement>(null);
  useTodayMarks(contractsRoot, items.filter(p => completedIds.has(p.id)).map(p => String(p.id)), deckPreview ? String(deckPreview.id) : null);

  const historyCount = ws.sheets.filter(s => s.id !== ws.issued?.id).length + ws.imports.length;

  return (
    <div className="today-plan-wrap">
      <input
        ref={ws.fileInput}
        type="file"
        accept=".pdf,application/pdf"
        hidden
        onChange={ws.onFileInputChange}
      />

      <section ref={contractsRoot} className="v8-contracts" aria-label="Контракты дня">
        <header className="v8-section-head">
          <h2>Контракты дня</h2>
          <span className={`v8-count${allDone ? ' is-complete' : ''}`}>
            {planTotal > 0 ? `${completedTodayCount} / ${planTotal} обязательных` : 'нет обязательных'}
          </span>
          <div className="v8-section-tools">
            {(!plan || planTotal > 0) && (
              <button
                type="button"
                className="v8-tool"
                disabled={busy || !!ws.busy || !plan}
                aria-label="Скачать PDF листа дня"
                title={ws.issued ? 'Скачать лист дня ещё раз' : 'Скачать лист дня в PDF'}
                onClick={ws.downloadDaily}
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 2.5v7.5m0 0L5.2 7.2M8 10l2.8-2.8M3 12.8h10"/>
                </svg>
                <span>PDF</span>
              </button>
            )}
            <button
              type="button"
              className="v8-tool v8-tool-quiet"
              disabled={busy || !!ws.busy || !plan}
              aria-label="Загрузить решения PDF"
              title="Загрузить скан или PDF с планшета"
              onClick={() => ws.chooseFile()}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 10V2.5m0 0L5.2 5.3M8 2.5l2.8 2.8M3 12.8h10"/>
              </svg>
              <span>Загрузить</span>
            </button>
            <button
              type="button"
              className="v8-tool v8-tool-quiet"
              disabled={busy || !plan}
              onClick={onRefreshPlan}
            >
              Обновить план
            </button>
          </div>
        </header>

        {plan?.debt_hint && (
          <p className="v8-note">
            В очереди накопилось {plan.deferred_reviews} повторений — можно взять дополнительный повтор.
          </p>
        )}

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
            {[...activeItems, ...reviewItems, ...newItems].map((p, i) => renderContract(p, i))}
          </div>
        )}
        {plan?.shortfall_reason && <p className="v8-note">{plan.shortfall_reason}</p>}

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
                      {deckPreview ? `${deckKind === 'review' ? 'Следующее повторение' : 'Следующая по программе'} · ${sections[deckPreview.section] || deckPreview.section} · ${deckPreview.id}` : 'Следующее испытание'}
                    </span>
                    <strong>{deckPreview ? <MathText text={deckPreview.title} inline/> : 'Подберётся по результатам контрактов дня'}</strong>
                    <span>Колода не кончается: каждая решённая задача сверх плана — новая карта{queueNote ? ` · ${queueNote}` : ''}</span>
                  </div>
                  <div className="v8-deck-actions">
                    {deckPreview && (
                      <button type="button" className={allDone ? 'v8-secondary' : 'v8-link'} aria-label={'Решать ' + deckPreview.id} disabled={busy} onClick={() => onStart(deckPreview)}>
                        {allDone ? 'Решать →' : 'Взять досрочно →'}
                      </button>
                    )}
                    {/* После контрактов одна понятная кнопка: карта колоды; «Взять ещё» — только если карты нет. */}
                    {!hasOpenAttempt && !(allDone && deckPreview) && (
                      <button type="button" className="v8-secondary" disabled={busy} onClick={() => onTakeExtra(deckKind)}>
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

      {plan && (ws.issued || ws.sheets.length > 0 || ws.imports.length > 0) && (
        <div className="quest-marginalia v8-marginalia">
          {ws.issued && (
            <button
              type="button"
              className="quest-micro-link"
              aria-expanded={ws.issuedOpen}
              onClick={() => ws.setIssuedOpen(!ws.issuedOpen)}
            >
              Лист выдан ({ws.issued.items.length}) {ws.issuedOpen ? '▴' : '▾'}
            </button>
          )}
          {(ws.sheets.length > 0 || ws.imports.length > 0) && (
            <button
              type="button"
              className="quest-micro-link"
              aria-expanded={ws.historyOpen}
              onClick={() => ws.setHistoryOpen(!ws.historyOpen)}
            >
              История листов и загрузок{historyCount > 0 ? ` (${historyCount})` : ''} {ws.historyOpen ? '▴' : '▾'}
            </button>
          )}
        </div>
      )}

      {plan && <DailyWorksheetPanels state={ws} plan={plan} transport={handwriting}/>}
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
