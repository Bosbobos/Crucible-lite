import type {CSSProperties} from 'react';
import {parseIsoParts, resolveDayVisual} from './dayVisual';
import type {LifeRetrospectiveData} from './types';

type Props = {
  data: LifeRetrospectiveData | null;
  loading: boolean;
  period: 'week' | 'month';
  onChangePeriod: (period: 'week' | 'month', anchor?: string) => void;
  onShiftPeriod: (anchor: string) => void;
  onOpenDay: (dayDate: string, readOnly: boolean) => void;
  onBack: () => void;
};

const WDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

export function LifeRetrospective({data, loading, period, onChangePeriod, onShiftPeriod, onOpenDay, onBack}: Props) {
  const startParts = data ? parseIsoParts(data.start) : null;
  const endParts = data ? parseIsoParts(data.end) : null;
  const heading = !data
    ? 'Ретроспектива'
    : period === 'week'
      ? `Семь прожитых дней · ${startParts!.day} ${startParts!.monShort} — ${endParts!.day} ${endParts!.monShort}`
      : `${startParts!.title.split(' ')[1] || 'Месяц'} ${startParts!.year} · ${data.days.length} дней`;

  const firstWeekdayOffset = data && period === 'month'
    ? (() => {
        const [y, m] = data.start.split('-').map(Number);
        const wd = new Date(Date.UTC(y, m - 1, 1, 12)).getUTCDay();
        return (wd + 6) % 7; // пн = 0
      })()
    : 0;

  return (
    <section className="life-sheet life-liquid">
      <div className="life-inlay-frame" aria-hidden="true" />
      <header className="life-head">
        <div className="life-head-l">
          <button type="button" className="life-flag" onClick={onBack}>← Покои</button>
          <h1 className="life-h1" style={{fontSize: '30px'}}>{heading}</h1>
          <div className="life-portals" role="tablist" aria-label="Период ретроспективы">
            <button type="button" role="tab" aria-selected={period === 'week'} className={`life-sp-tab ${period === 'week' ? 'on' : ''}`}
              onClick={() => onChangePeriod('week', data?.default_week_anchor)}>Неделя</button>
            <button type="button" role="tab" aria-selected={period === 'month'} className={`life-sp-tab ${period === 'month' ? 'on' : ''}`}
              onClick={() => onChangePeriod('month', data?.default_month_anchor)}>Месяц</button>
          </div>
        </div>
        <div className="life-head-r">
          {data && (
            <>
              <button type="button" className="life-flag" onClick={() => onShiftPeriod(data.prev_anchor)}>← Раньше</button>
              {data.next_anchor && (
                <button type="button" className="life-flag" onClick={() => onShiftPeriod(data.next_anchor!)}>Позже →</button>
              )}
            </>
          )}
        </div>
        <span className="life-jewel" aria-hidden="true" />
      </header>

      <div className="life-sanc-body">
        {loading || !data ? (
          <p className="life-sub" aria-busy="true">Собираем дни периода…</p>
        ) : period === 'week' ? (
          <div className="life-rw-list">
            {data.days.map(day => {
              const parts = parseIsoParts(day.day_date);
              if (!day.exists) {
                return (
                  <div key={day.day_date} className="life-rw-row empty">
                    <div className="life-dc-date">
                      <b className="num" style={{fontSize: '15px'}}>{parts.day}</b>
                      <span style={{fontSize: '9px', textTransform: 'uppercase', color: 'var(--muted)'}}>{parts.wdayShort}</span>
                    </div>
                    <div style={{padding: '8px 14px', fontSize: '12.5px', color: 'var(--whisper)', fontStyle: 'italic'}}>
                      Нет сохранённой записи
                    </div>
                    <button type="button" className="life-soft-act" style={{paddingRight: '14px'}} onClick={() => onOpenDay(day.day_date, false)}>
                      Записать
                    </button>
                  </div>
                );
              }
              const vis = resolveDayVisual(day);
              const title = day.headline.trim() || day.summary.split(/\s+/).slice(0, 8).join(' ') || 'Записанный день';
              return (
                <button
                  key={day.day_date}
                  type="button"
                  className="life-rw-row"
                  style={{'--dc-bg': vis.cardBg, '--dc-gold': vis.gold, '--dc-r': vis.cardR, '--dc-spine': vis.spine} as CSSProperties}
                  onClick={() => onOpenDay(day.day_date, true)}
                >
                  <div className="life-dc-date">
                    <b className="num" style={{fontSize: '15px'}}>{parts.day}</b>
                    <span style={{fontSize: '9px', textTransform: 'uppercase', color: 'var(--muted)'}}>{parts.wdayShort}</span>
                  </div>
                  <div style={{padding: '8px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap'}}>
                    <span style={{fontFamily: 'var(--story-font)', fontSize: '14.5px', fontStyle: vis.italicHead ? 'italic' : 'normal'}}>
                      {day.favorite ? '★ ' : ''}{title}
                    </span>
                    <div className="life-dc-feels">
                      {day.feelings.map(f => (
                        <span key={f.id} className="life-feel-pill" style={{'--fc': f.color, '--dc-chip-r': vis.chipR} as CSSProperties}>
                          <i />{f.label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span style={{paddingRight: '14px', fontSize: '11px', color: 'var(--muted)'}}>{vis.weatherTag} →</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="life-rm-grid">
            {WDAYS.map(w => (
              <div key={w} style={{fontSize: '10px', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)', textAlign: 'center', paddingBottom: '4px'}}>
                {w}
              </div>
            ))}
            {Array.from({length: firstWeekdayOffset}).map((_, i) => (
              <div key={`pad-${i}`} className="life-rm-cell pad" aria-hidden="true" />
            ))}
            {data.days.map(day => {
              const parts = parseIsoParts(day.day_date);
              if (!day.exists) {
                return (
                  <button
                    key={day.day_date}
                    type="button"
                    className="life-rm-cell empty"
                    title={`Открыть ${parts.title}`}
                    onClick={() => onOpenDay(day.day_date, false)}
                  >
                    <span className="num" style={{fontSize: '12px', color: 'var(--whisper)'}}>{parts.day}</span>
                  </button>
                );
              }
              const vis = resolveDayVisual(day);
              const title = day.headline.trim() || day.summary.split(/\s+/).slice(0, 6).join(' ');
              return (
                <button
                  key={day.day_date}
                  type="button"
                  className="life-rm-cell"
                  style={{'--dc-bg': vis.cardBg, '--dc-gold': vis.gold, '--dc-r': `${Math.min(14, parseInt(vis.cardR, 10))}px`, '--dc-spine': vis.spine} as CSSProperties}
                  onClick={() => onOpenDay(day.day_date, true)}
                >
                  <div className="num" style={{fontSize: '12px', fontWeight: 600, display: 'flex', justifyContent: 'space-between', color: 'rgba(248,236,204,.78)'}}>
                    <span>{parts.day}</span>
                    {day.favorite && <span style={{color: '#F5D98E'}}>★</span>}
                  </div>
                  <div style={{fontFamily: 'var(--story-font)', fontSize: '11px', lineHeight: 1.25, color: '#FFFDF7', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'}}>
                    {title}
                  </div>
                  <div style={{display: 'flex', gap: '3px'}}>
                    {day.feelings.slice(0, 4).map(f => (
                      <i key={f.id} style={{width: '6px', height: '6px', borderRadius: '50%', background: f.color, display: 'block'}} />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
