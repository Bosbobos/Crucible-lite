import {MathText} from './MarkdownView';
import {DailyWorksheetPanels, useDailyWorksheet, type HandwrittenTransport} from './Handwritten';

type Obj = Record<string, any>;

const SECTION_COLORS: Record<string, string> = {
  linalg: 'var(--atlas-la)',
  linear_algebra: 'var(--atlas-la)',
  calculus: 'var(--atlas-ca)',
  multivariable: 'var(--atlas-ca)',
  optimization: 'var(--atlas-ca)',
  probability: 'var(--atlas-pr)',
  statistics: 'var(--atlas-pr)',
  ml_interview: 'var(--atlas-pr)',
  discrete: 'var(--atlas-ds)',
  combinatorics: 'var(--atlas-ds)',
  logic: 'var(--atlas-ds)',
  algorithms: 'var(--atlas-ds)',
  ode: 'var(--atlas-od)',
};

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const toRoman = (n: number) => ROMAN_NUMERALS[n - 1] || String(n);

export function TodayPlan({
  plan,
  dataLoading,
  catalogAvailable,
  completedIds,
  completedTodayCount,
  hasOpenAttempt,
  busy,
  sections,
  displayReason,
  onRefreshPlan,
  onReload,
  onStart,
  onTakeExtra,
  handwriting,
}: {
  plan?: Obj | null;
  dataLoading: boolean;
  catalogAvailable?: boolean;
  completedIds: Set<string>;
  completedTodayCount: number;
  hasOpenAttempt: boolean;
  busy: boolean;
  sections: Obj;
  displayReason: (reason: string) => string;
  onRefreshPlan: () => void;
  onReload: () => void;
  onStart: (problem: Obj) => void;
  onTakeExtra: (kind: 'review' | 'new') => void;
  handwriting: HandwrittenTransport;
}) {
  const ws = useDailyWorksheet(plan || undefined, handwriting);
  const items: Obj[] = plan?.items || [];
  const planTotal = items.length;
  const allDone = planTotal > 0 && completedTodayCount >= planTotal;

  const activeItems = items.filter((p: Obj) => p.slot_kind === 'active');
  const reviewItems = items.filter((p: Obj) => p.slot_kind === 'review');
  const newItems = items.filter((p: Obj) => p.slot_kind === 'new' || !p.slot_kind);
  const previewReviews: Obj[] = (plan?.preview_reviews || []).slice(0, 1);
  const previewNew: Obj[] = (plan?.preview_new || []).slice(0, 1);
  const hiddenReviews = Math.max(0, (plan?.deferred_reviews || 0) - previewReviews.length);
  const hiddenNew = Math.max(0, plan?.remaining_new_count || 0);

  const renderMandatoryRow = (p: Obj, index: number) => {
    const done = completedIds.has(p.id);
    const dotColor = SECTION_COLORS[p.section] || 'var(--atlas-gold)';
    const roman = toRoman(index + 1);

    return (
      <article
        className={`quest-row quest-row-mandatory${done ? ' is-done' : ' is-active-bright'}`}
        key={p.id}
      >
        <span className="quest-num roman-num" aria-hidden="true">
          {done ? '✓' : roman}
        </span>
        <div className="quest-body">
          <div className="quest-meta">
            <i className="quest-section-dot" style={{background: dotColor}} aria-hidden="true"/>
            <span>{sections[p.section] || p.section}</span>
            <span className="quest-meta-id"> · {p.id} · {p.level}</span>
          </div>
          <h3><MathText text={p.title} inline/></h3>
          <p>{displayReason(p.reason)}</p>
        </div>
        <div className="quest-end">
          {p.estimated_minutes && <small>{p.estimated_minutes.join('–')} мин</small>}
          {done ? (
            <span className="done">✓ Выполнено</span>
          ) : (
            <button
              type="button"
              className="quest-go-btn"
              aria-label={'Решать ' + p.id}
              disabled={busy}
              onClick={() => onStart(p)}
            >
              →
            </button>
          )}
        </div>
      </article>
    );
  };

  const renderShadowZone = (kind: 'review' | 'new', previews: Obj[], hiddenCount: number) => {
    if (!previews.length && hiddenCount <= 0) return null;
    const horizonText = kind === 'review'
      ? (hiddenCount > 0 ? `Ещё ${hiddenCount} повторений скрыты в очереди` : 'Очередь повторений продолжается')
      : (hiddenCount > 0 ? `И ещё ${hiddenCount} задач в программе` : 'Лента программы продолжается');

    return (
      <div className="quest-shadow-zone">
        {previews.map((p: Obj) => {
          const dotColor = SECTION_COLORS[p.section] || 'var(--atlas-gold)';
          return (
            <article className="quest-row-upcoming quest-shadow-row" key={'upcoming:' + p.id}>
              <span className="quest-shadow-mark" aria-hidden="true">◇</span>
              <div className="quest-shadow-main">
                <h3 className="quest-shadow-title"><MathText text={p.title} inline/></h3>
                <span className="quest-shadow-meta">
                  <i style={{background: dotColor}} aria-hidden="true"/>
                  {sections[p.section] || p.section} · {p.id} · {p.level} · {kind === 'review' ? 'следующая в очереди' : 'следующая по программе'}
                </span>
              </div>
              <button
                type="button"
                className="quest-shadow-action"
                aria-label={'Решать ' + p.id}
                disabled={busy}
                onClick={() => onStart(p)}
              >
                Взять досрочно →
              </button>
            </article>
          );
        })}
        <div className="quest-row-ellipsis quest-shadow-horizon">
          <div className="quest-shadow-horizon-left">
            <span className="quest-horizon-dots" aria-hidden="true">⋯</span>
            <span>{horizonText}</span>
          </div>
          {!hasOpenAttempt && (
            <button
              type="button"
              className="text-button quest-more-btn"
              disabled={busy}
              onClick={() => onTakeExtra(kind)}
            >
              Подобрать ещё →
            </button>
          )}
        </div>
      </div>
    );
  };

  const historyCount = ws.sheets.filter((s: Obj) => s.id !== ws.issued?.id).length + ws.imports.length;

  return (
    <div className="today-plan-wrap">
      <input
        ref={ws.fileInput}
        type="file"
        accept=".pdf,application/pdf"
        hidden
        onChange={ws.onFileInputChange}
      />

      <section className="quest-scroll c-scroll" aria-label="План дня">
        <header className="quest-scroll-head">
          <div className="quest-scroll-title">
            <h2>План дня</h2>
            <span className={`quest-count${allDone ? ' is-complete' : ''}`}>
              {planTotal > 0 ? `${completedTodayCount} / ${planTotal}` : '0'}
            </span>
          </div>

          <div className="quest-scroll-tools">
            {(!plan || planTotal > 0) && (
              <button
                type="button"
                className="quest-tool-btn quest-tool-pdf"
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
              className="quest-tool-btn quest-tool-quiet"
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
              className="quest-tool-btn quest-tool-quiet"
              disabled={busy || !plan}
              onClick={onRefreshPlan}
            >
              Обновить план
            </button>
          </div>
        </header>

        {plan?.debt_hint && (
          <p className="quest-debt-ribbon">
            В очереди накопилось {plan.deferred_reviews} повторений — можно взять дополнительный повтор.
          </p>
        )}

        {!plan && (
          <div className="quest-empty">
            <p>{dataLoading ? 'Загрузка плана…' : catalogAvailable ? 'План создаётся…' : 'План недоступен. Задачу можно выбрать в материалах.'}</p>
            <button type="button" onClick={onReload}>Повторить загрузку</button>
          </div>
        )}

        {plan && (
          <>
            {activeItems.length > 0 && (
              <div className="task-list quest-list">
                {activeItems.map((p: Obj, i: number) => renderMandatoryRow(p, i))}
              </div>
            )}

            {(reviewItems.length > 0 || previewReviews.length > 0 || (plan.deferred_reviews || 0) > 0) && (
              <div className="quest-group">
                <div className="quest-group-head">
                  <span>Повторения на сегодня · {reviewItems.length}</span>
                  {(plan.deferred_reviews || 0) > 0 && (
                    <span className="quest-group-queue">в очереди ещё {plan.deferred_reviews}</span>
                  )}
                </div>
                <div className="task-list quest-list">
                  {reviewItems.map((p: Obj, i: number) => renderMandatoryRow(p, i))}
                  {renderShadowZone('review', previewReviews, hiddenReviews)}
                </div>
              </div>
            )}

            {(newItems.length > 0 || previewNew.length > 0) && (
              <div className="quest-group">
                <div className="quest-group-head">
                  <span>Новые задачи · {newItems.length}</span>
                  {hiddenNew > 0 && <span className="quest-group-queue">в программе ещё {hiddenNew}</span>}
                </div>
                <div className="task-list quest-list">
                  {newItems.map((p: Obj, i: number) => renderMandatoryRow(p, reviewItems.length + i))}
                  {renderShadowZone('new', previewNew, hiddenNew)}
                </div>
              </div>
            )}

            {plan.shortfall_reason && <p className="quest-shortfall">{plan.shortfall_reason}</p>}
          </>
        )}
      </section>

      {plan && (ws.issued || ws.sheets.length > 0 || ws.imports.length > 0) && (
        <div className="quest-marginalia">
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
