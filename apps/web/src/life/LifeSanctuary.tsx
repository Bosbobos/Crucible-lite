import {useState} from 'react';
import type {CSSProperties} from 'react';
import {
  formatDuration,
  parseIsoParts,
  pluralBookmarksRu,
  resolveDayVisual,
  resolveSanctuaryHeroScene,
  SANCTUARY_HERO_SCENES,
} from './dayVisual';
import type {LifeDay, LifeSanctuaryData} from './types';

type Props = {
  data: LifeSanctuaryData | null;
  loading: boolean;
  reflectionPrompts: string[];
  onOpenToday: (readOnly: boolean) => void;
  onOpenDay: (dayDate: string, readOnly: boolean) => void;
  onOpenRetro: (period: 'week' | 'month', anchor?: string) => void;
  onQuickMoment: () => void;
  onOpenOptics: () => void;
  opticsOpen: boolean;
  onLockWorkMode: () => void;
};

const WEEKDAY_SHORT_RU = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

function currentWeekIsoDates(todayIso: string): string[] {
  const [y, m, d] = todayIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dow = (dt.getUTCDay() + 6) % 7; // 0 = пн .. 6 = вс
  const monday = new Date(dt.getTime() - dow * 86400000);
  const out: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday.getTime() + i * 86400000);
    out.push(cur.toISOString().slice(0, 10));
  }
  return out;
}

function stablePromptIndex(todayIso: string, total: number): number {
  if (total <= 0) return 0;
  let hash = 0;
  for (let i = 0; i < todayIso.length; i++) hash = (hash * 31 + todayIso.charCodeAt(i)) | 0;
  return Math.abs(hash) % total;
}

function coverOf(day: LifeDay) {
  if (!day.photos.length) return null;
  return day.photos.find(p => p.is_cover) || day.photos[0];
}

function thumbWidth(w: number, h: number, fixedH = 80): number {
  const ratio = Math.max(0.75, Math.min(1.42, (w || 1) / (h || 1)));
  return Math.round(fixedH * ratio);
}

export function LifeSanctuary({
  data,
  loading,
  reflectionPrompts,
  onOpenToday,
  onOpenDay,
  onOpenRetro,
  onQuickMoment,
  onOpenOptics,
  opticsOpen,
  onLockWorkMode,
}: Props) {
  const [sparkIdx, setSparkIdx] = useState(0);
  const [sparkRevealed, setSparkRevealed] = useState(false);
  const [heroOverrideIdx, setHeroOverrideIdx] = useState<number | null>(null);
  const [promptOffset, setPromptOffset] = useState(0);

  const todayParts = data ? parseIsoParts(data.today_date) : null;
  const todayState = data?.today;
  const todayEntry = data ? data.recent_days.find(d => d.day_date === data.today_date) : undefined;
  const autoHero = resolveSanctuaryHeroScene(data?.time_of_day, Boolean(todayState?.sealed_at), todayEntry?.warmth);
  const heroScene = heroOverrideIdx === null ? autoHero : SANCTUARY_HERO_SCENES[heroOverrideIdx % SANCTUARY_HERO_SCENES.length];
  const cycleHeroScene = () => {
    setHeroOverrideIdx(prev => {
      if (prev === null) {
        const autoIdx = SANCTUARY_HERO_SCENES.findIndex(s => s.id === autoHero.id);
        return (autoIdx + 1) % SANCTUARY_HERO_SCENES.length;
      }
      return (prev + 1) % SANCTUARY_HERO_SCENES.length;
    });
  };
  const bmCount = todayState?.bookmarks_count || 0;

  // LIFE-07 & LIFE-08: адаптивное приглашение сегодняшнего дня (запечатывание важнее времени суток)
  let todayHint = '';
  let todayBtnLabel = 'Открыть сегодняшний лист';
  let todayReadOnly = false;
  if (data && todayParts && todayState) {
    if (todayState.sealed_at) {
      todayHint = `${todayParts.title} · Ещё одна страница твоей летописи`;
      todayBtnLabel = 'Читать сегодняшний день';
      todayReadOnly = true;
    } else if (data.time_of_day === 'morning') {
      todayHint = `${todayParts.title} ещё только начинается${bmCount ? ' · ' + pluralBookmarksRu(bmCount) : ''}`;
      todayBtnLabel = 'Открыть сегодняшний лист';
    } else if (data.time_of_day === 'evening') {
      todayHint = `Чем запомнился сегодняшний день?${bmCount ? ' · ' + pluralBookmarksRu(bmCount) : ''}`;
      todayBtnLabel = 'Собрать день';
    } else {
      todayHint = bmCount ? `${todayParts.title} · ${pluralBookmarksRu(bmCount)}` : `${todayParts.title} · день продолжается`;
      todayBtnLabel = bmCount ? 'Продолжить лист дня' : 'Открыть сегодняшний лист';
    }
  }

  const sparks = data?.sparks || [];
  const spark = sparks.length ? sparks[sparkIdx % sparks.length] : null;
  const echo = data?.echo || null;
  const echoVis = echo ? resolveDayVisual(echo) : null;
  const sparkVis = spark ? resolveDayVisual(spark.day) : null;
  const hasMemories = Boolean(echo || spark);

  const prompts = reflectionPrompts.length
    ? reflectionPrompts
    : ['Что сегодня отличало этот день от вчерашнего?'];
  const promptIdx = data ? (stablePromptIndex(data.today_date, prompts.length) + promptOffset) % prompts.length : 0;
  const activePrompt = prompts[promptIdx];

  const recentByDate = new Map((data?.recent_days || []).map(d => [d.day_date, d]));
  const weekDates = data ? currentWeekIsoDates(data.today_date) : [];
  const showWeekStrip = Boolean(data && data.recent_days.length < 3);

  return (
    <section className="life-sheet life-liquid">
      <div className="life-inlay-frame" aria-hidden="true" />
      <header className="life-head">
        <div className="life-head-l">
          <h1 className="life-h1">Покои</h1>
          <nav className="life-portals" aria-label="Представления жизни">
            <button type="button" className="life-sp-tab on">Обзор</button>
            <button type="button" className="life-sp-tab" onClick={() => onOpenRetro('week')}>Неделя</button>
            <button type="button" className="life-sp-tab" onClick={() => onOpenRetro('month')}>Месяц</button>
          </nav>
        </div>

        <div className="life-head-r">
          {todayHint && <span className="life-sub" style={{color: 'var(--ink-read)'}}>{todayHint}</span>}
          <button type="button" className="life-flag" onClick={onQuickMoment} title="Быстрая закладка момента">
            ◆ Момент
          </button>
          <button type="button" className={`life-flag ${opticsOpen ? 'on' : ''}`} onClick={onOpenOptics} title="Настройка прозрачности стекла">
            Стекло
          </button>
          <button type="button" className="life-flag" onClick={onLockWorkMode} title="Скрыть личное пространство (Work Mode)">
            Скрыть
          </button>
          <button type="button" className="life-btn-main" onClick={() => onOpenToday(todayReadOnly)}>
            <span>✦</span>
            <span>{todayBtnLabel}</span>
          </button>
        </div>
        <span className="life-jewel" aria-hidden="true" />
      </header>

      <div className="life-sanc-body">
        {loading && !data ? (
          <p className="life-sub">Открываем Покои…</p>
        ) : (
          <>
            <div className={`life-sanc-upper ${hasMemories ? '' : 'is-fresh'}`}>
              {hasMemories ? (
                <div className="life-mem-strip">
                  {/* LIFE-10: «Эхо прошлого» с визуальным отпечатком того дня */}
                  <div
                    className="life-mem-card"
                    style={
                      echoVis
                        ? ({
                            '--mc-bg': echoVis.cardBg,
                            '--mc-rim': echoVis.rim,
                            '--mc-gold': echoVis.gold,
                            '--mc-r': echoVis.cardR,
                            '--mc-spine': echoVis.spine,
                          } as CSSProperties)
                        : undefined
                    }
                  >
                    {echo && echoVis ? (
                      <>
                        <div className="life-mem-kicker">
                          <span>Эхо прошлого · {echoVis.weatherTag}</span>
                          <span className="num">{parseIsoParts(echo.day_date).title}</span>
                        </div>
                        <p className="life-mem-text">
                          {echo.headline && <b>{echo.headline} — </b>}
                          {echo.summary || echo.quote || 'Тёплое воспоминание из летописи'}
                        </p>
                        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap'}}>
                          <div className="life-dc-feels">
                            {echo.feelings.slice(0, 3).map(f => (
                              <span key={f.id} className="life-feel-pill" style={{'--fc': f.color, '--dc-chip-r': echoVis.chipR} as CSSProperties}>
                                <i />{f.label}
                              </span>
                            ))}
                          </div>
                          <button type="button" className="life-mem-btn" onClick={() => onOpenDay(echo.day_date, true)}>
                            Открыть день →
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="life-mem-kicker"><span>Эхо прошлого</span></div>
                        <p className="life-mem-text" style={{color: 'var(--muted)'}}>
                          Здесь будут тихо всплывать тёплые страницы из прошлых дней.
                        </p>
                      </>
                    )}
                  </div>

                  {/* LIFE-09: «Искра памяти» — 4 формата без проверки ответа */}
                  <div
                    className="life-mem-card"
                    style={
                      sparkRevealed && sparkVis
                        ? ({
                            '--mc-bg': sparkVis.cardBg,
                            '--mc-rim': sparkVis.rim,
                            '--mc-gold': sparkVis.gold,
                            '--mc-r': sparkVis.cardR,
                            '--mc-spine': sparkVis.spine,
                          } as CSSProperties)
                        : undefined
                    }
                  >
                    {spark && sparkVis ? (
                      !sparkRevealed ? (
                        <>
                          <div className="life-mem-kicker">
                            <span>Искра памяти · {spark.format_label}</span>
                            <span className="num">{(sparkIdx % sparks.length) + 1} / {sparks.length}</span>
                          </div>
                          {spark.format === 'phrase' && <p className="life-mem-quote">{spark.clue.text}</p>}
                          {spark.format === 'date' && spark.clue.day_date && (
                            <p style={{fontFamily: 'var(--disp-font)', fontWeight: 700, fontSize: '30px', margin: 0, color: 'var(--ink-strong)'}}>
                              {parseIsoParts(spark.clue.day_date).title}
                            </p>
                          )}
                          {spark.format === 'photo' && spark.clue.photo_id && (
                            <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                              <img
                                src={`/api/v1/life/photos/${spark.clue.photo_id}/file?variant=thumb`}
                                alt="Кадр дня"
                                style={{height: '68px', width: `${thumbWidth(spark.clue.width || 4, spark.clue.height || 3, 68)}px`, objectFit: 'cover', borderRadius: '8px', boxShadow: '0 0 0 1px rgba(244,220,160,.48)'}}
                              />
                              <p className="life-mem-text">{spark.invite}</p>
                            </div>
                          )}
                          {spark.format === 'feelings' && (
                            <div className="life-dc-feels">
                              {(spark.clue.feelings || []).map(f => (
                                <span key={f.id} className="life-feel-pill" style={{'--fc': f.color, '--dc-chip-r': '99px'} as CSSProperties}>
                                  <i />{f.label}
                                </span>
                              ))}
                            </div>
                          )}
                          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap'}}>
                            <span style={{fontSize: '12.5px', color: 'var(--muted)'}}>
                              {spark.format === 'photo' ? 'Без оценок и проверки' : spark.invite}
                            </span>
                            <span style={{display: 'inline-flex', gap: '6px'}}>
                              {sparks.length > 1 && (
                                <button type="button" className="life-mem-btn ghost" onClick={() => setSparkIdx(i => (i + 1) % sparks.length)}>
                                  ↻ Формат
                                </button>
                              )}
                              <button type="button" className="life-mem-btn" onClick={() => setSparkRevealed(true)}>
                                Вспомнить день
                              </button>
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="life-mem-kicker">
                            <span>Искра памяти · {sparkVis.weatherTag}</span>
                            <span className="num">{parseIsoParts(spark.day.day_date).title}</span>
                          </div>
                          <p className="life-mem-text">
                            {spark.day.headline && <b>{spark.day.headline} — </b>}
                            {spark.day.summary || spark.day.quote}
                          </p>
                          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px'}}>
                            <button type="button" className="life-mem-btn ghost" onClick={() => { setSparkIdx(i => (i + 1) % sparks.length); setSparkRevealed(false); }}>
                              Другая искра ↻
                            </button>
                            <button type="button" className="life-mem-btn" onClick={() => onOpenDay(spark.day.day_date, true)}>
                              Вернуться в тот день →
                            </button>
                          </div>
                        </>
                      )
                    ) : (
                      <>
                        <div className="life-mem-kicker"><span>Искра памяти</span></div>
                        <p className="life-mem-text" style={{color: 'var(--muted)'}}>
                          Появится, когда в летописи соберётся несколько прошлых дней.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                /* Обжитое состояние Покоев в первые дни (без пустых серых заглушек и без выдуманных воспоминаний) */
                <div className="life-welcome-card">
                  <div className="life-mem-kicker">
                    <span>Сегодня в Покоях</span>
                    {todayParts && <span className="num">{todayParts.title}</span>}
                  </div>
                  <h2 className="life-welcome-title">
                    {todayHint || 'Твоё тихое место для живых дней'}
                  </h2>
                  <div className="life-welcome-prompt">
                    <span className="life-welcome-prompt-q">«{activePrompt}»</span>
                    {prompts.length > 1 && (
                      <button
                        type="button"
                        className="life-prompt-btn"
                        title="Другой вопрос для размышления"
                        aria-label="Другой вопрос для размышления"
                        onClick={() => setPromptOffset(o => o + 1)}
                      >
                        ↻
                      </button>
                    )}
                  </div>
                  <div className="life-welcome-actions">
                    <button type="button" className="life-btn-main" onClick={() => onOpenToday(todayReadOnly)}>
                      <span>✦</span>
                      <span>{todayBtnLabel}</span>
                    </button>
                    <button type="button" className="life-flag" onClick={onQuickMoment}>
                      ◆ Оставить закладку момента
                    </button>
                    {bmCount > 0 && (
                      <span className="life-welcome-meta">{pluralBookmarksRu(bmCount)}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Свободный рыцарь в оранжерее (без рамки; края мягко растворяются в стекле Покоев) */}
              <aside className="life-hero-free" aria-label={heroScene.alt}>
                <button
                  type="button"
                  className="life-hero-stage"
                  onClick={cycleHeroScene}
                  title={`${heroScene.label} · нажми, чтобы сменить сцену`}
                >
                  <img
                    className="life-hero-img"
                    src={heroScene.src}
                    alt={heroScene.alt}
                    style={{objectPosition: heroScene.objectPosition}}
                  />
                  <span className="life-hero-caption">{heroScene.label}</span>
                </button>
              </aside>
            </div>

            <div>
              <div className="life-kicker">
                <i /><span>{data && data.recent_days.length > 0 ? 'Недавние дни' : 'Эта неделя'}</span><span className="ln" />
              </div>
              {data && data.recent_days.length > 0 && (
                <div className="life-gallery">
                  {data.recent_days.map(day => {
                    const vis = resolveDayVisual(day);
                    const parts = parseIsoParts(day.day_date);
                    const cover = coverOf(day);
                    const title = day.headline.trim()
                      || (day.summary.trim() ? day.summary.trim().split(/\s+/).slice(0, 7).join(' ') + '…' : '')
                      || (cover?.caption || 'Сохранённый день');
                    const tagPreview = day.tags.slice(0, 2).map(t =>
                      t.tag_type === 'duration' && t.duration_minutes !== null
                        ? `${t.label} ${formatDuration(t.duration_minutes)}`
                        : t.label,
                    );
                    return (
                      <button
                        key={day.day_date}
                        type="button"
                        className="life-day-card"
                        style={{
                          '--dc-bg': vis.cardBg,
                          '--dc-atmo': vis.atmo,
                          '--dc-rim': vis.rim,
                          '--dc-gold': vis.gold,
                          '--dc-r': vis.cardR,
                          '--dc-spine': vis.spine,
                          '--dc-chip-r': vis.chipR,
                        } as CSSProperties}
                        onClick={() => onOpenDay(day.day_date, Boolean(day.sealed_at))}
                      >
                        <span className="life-dc-atmo" aria-hidden="true" />
                        <div className="life-dc-date">
                          <span className="num" style={{fontSize: '19px', fontWeight: 500, color: 'rgba(248,236,204,.82)'}}>{parts.day}</span>
                          <span style={{fontSize: '10px', letterSpacing: '.12em', textTransform: 'uppercase', color: 'rgba(202,214,220,.68)', fontWeight: 600}}>{parts.monShort}</span>
                          {day.favorite && <span style={{fontSize: '11px', color: '#F5D98E'}}>★</span>}
                        </div>
                        <div className="life-dc-main">
                          <div className="life-dc-head" style={{fontStyle: vis.italicHead ? 'italic' : 'normal'}}>{title}</div>
                          <div className="life-dc-feels">
                            {day.feelings.map(f => (
                              <span key={f.id} className="life-feel-pill" style={{'--fc': f.color} as CSSProperties}>
                                <i />{f.label}
                              </span>
                            ))}
                          </div>
                          <div style={{fontSize: '11.5px', color: 'rgba(218,228,234,.74)'}}>
                            {vis.weatherTag}{tagPreview.length ? ' · ' + tagPreview.join(', ') : ''}
                          </div>
                        </div>
                        {cover && (
                          <div className="life-dc-thumb-wrap">
                            <div className="life-dc-thumb" style={{width: `${thumbWidth(cover.width, cover.height, 84)}px`}}>
                              <img src={cover.thumb_url} alt={cover.caption || parts.title} loading="lazy" />
                              {day.photos.length > 1 && (
                                <span style={{position: 'absolute', right: '4px', bottom: '4px', padding: '2px 6px', borderRadius: '99px', fontSize: '10.5px', fontWeight: 600, background: 'rgba(10,16,22,.78)', color: '#F5E2B0'}}>
                                  +{day.photos.length - 1}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {showWeekStrip && (
                <div className="life-week-section" style={data && data.recent_days.length > 0 ? {marginTop: '16px'} : undefined}>
                  {data && data.recent_days.length > 0 && (
                    <div className="life-kicker">
                      <i /><span>Эта неделя</span><span className="ln" />
                    </div>
                  )}
                  <div className="life-week-strip">
                    {weekDates.map((iso, idx) => {
                      const entry = recentByDate.get(iso);
                      const parts = parseIsoParts(iso);
                      const isToday = iso === data?.today_date;
                      const isFuture = Boolean(data && iso > data.today_date);
                      const vis = entry ? resolveDayVisual(entry) : null;
                      const label = entry
                        ? (entry.headline.trim() || entry.summary.trim().slice(0, 36) || 'Сохранённый день')
                        : isToday
                          ? (todayState?.sealed_at ? 'День запечатан' : 'Открыть лист')
                          : isFuture
                            ? 'Впереди'
                            : 'Тихий день';

                      return (
                        <button
                          key={iso}
                          type="button"
                          disabled={isFuture}
                          className={`life-week-cell ${isToday ? 'is-today' : ''} ${entry ? 'is-filled' : ''} ${isFuture ? 'is-future' : ''}`}
                          style={
                            vis
                              ? ({
                                  '--dc-bg': vis.cardBg,
                                  '--dc-rim': vis.rim,
                                  '--dc-gold': vis.gold,
                                  '--dc-r': vis.cardR,
                                  '--dc-spine': vis.spine,
                                } as CSSProperties)
                              : undefined
                          }
                          onClick={() => !isFuture && onOpenDay(iso, Boolean(entry?.sealed_at))}
                        >
                          <div className="life-wc-top">
                            <span className="life-wc-dow">{WEEKDAY_SHORT_RU[idx]}</span>
                            <span className="life-wc-num num">{parts.day}</span>
                          </div>
                          <div className="life-wc-label">{label}</div>
                          {entry && entry.feelings.length > 0 ? (
                            <div className="life-wc-dots">
                              {entry.feelings.slice(0, 4).map(f => (
                                <span key={f.id} style={{background: f.color}} title={f.label} />
                              ))}
                            </div>
                          ) : (
                            <div className="life-wc-foot">
                              {isToday ? '✦ Сегодня' : parts.monShort}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* LIFE-06: компактная периодическая полоса возвращения к завершённому периоду */}
            {data?.retrospective_invite && (
              <div className="life-retro-strip">
                <div style={{display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap'}}>
                  <span style={{fontSize: '10px', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--metal-stroke)', fontWeight: 700}}>
                    {data.retrospective_invite.period === 'month' ? 'Завершившийся месяц' : 'Завершившаяся неделя'}
                  </span>
                  <span style={{fontFamily: 'var(--disp-font)', fontWeight: 700, fontSize: '19px', color: 'var(--ink-strong)'}}>
                    {parseIsoParts(data.retrospective_invite.start).day} {parseIsoParts(data.retrospective_invite.start).monShort} — {parseIsoParts(data.retrospective_invite.end).day} {parseIsoParts(data.retrospective_invite.end).monShort}
                  </span>
                  <div className="life-rs-shards">
                    {data.retrospective_invite.days.slice(0, 14).map(d => {
                      if (!d.filled) return <span key={d.day_date} className="life-rs-shard empty num">{d.day_num}</span>;
                      const v = resolveDayVisual(d);
                      return (
                        <span
                          key={d.day_date}
                          className="life-rs-shard num"
                          style={{'--sbg': v.shardBg, '--sr': `${Math.min(10, parseInt(v.cardR, 10))}px`} as CSSProperties}
                          title={d.headline || d.day_date}
                        >
                          {d.day_num}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div style={{display: 'flex', gap: '8px'}}>
                  <button
                    type="button"
                    className="life-mem-btn"
                    onClick={() => onOpenRetro(data.retrospective_invite!.period, data.retrospective_invite!.start)}
                  >
                    Открыть обзор →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
