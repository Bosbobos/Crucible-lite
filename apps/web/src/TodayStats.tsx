import {useMemo, useState} from 'react';

type Obj = Record<string, any>;

function localDateKey(dateValue: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(dateValue);
  const y = parts.find(p => p.type === 'year')?.value || '2026';
  const m = parts.find(p => p.type === 'month')?.value || '01';
  const d = parts.find(p => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function formatDurationMinutes(totalMinutes: number): string {
  const rounded = Math.max(0, Math.round(totalMinutes));
  if (rounded < 60) return `${rounded} мин`;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return m ? `${h}ч ${m}м` : `${h} ч`;
}

function attemptScore(h: Obj): {points: number; clean: boolean; solved: boolean} {
  const support = h.effective_support || 'closed_book';
  const verdicts: string[] = Array.isArray(h.verdicts) ? h.verdicts : [];
  const hasVerdicts = verdicts.length > 0;
  const allClean = hasVerdicts && verdicts.every(v => v === 'correct' || v === 'independent');
  const allGood = hasVerdicts && verdicts.every(v => ['correct', 'minor_gap', 'independent', 'assisted'].includes(v));
  const anyPartial = verdicts.some(v => v === 'partial');

  if (support === 'closed_book' && allClean) return {points: 3, clean: true, solved: true};
  if (allGood && support !== 'saw_solution') {
    if (support === 'with_hint') return {points: 1.5, clean: false, solved: true};
    return {points: 2.5, clean: support === 'closed_book', solved: true};
  }
  if (anyPartial || (hasVerdicts && verdicts.some(v => ['correct', 'minor_gap'].includes(v)))) {
    return {points: 1.5, clean: false, solved: false};
  }
  if (h.has_note) return {points: 1, clean: false, solved: false};
  return {points: 0.5, clean: false, solved: false};
}

function heatLevel(score: number): number {
  if (score <= 0) return 0;
  if (score < 2) return 1;
  if (score < 5) return 2;
  if (score < 8.5) return 3;
  return 4;
}

const WEEK_COUNT = 18;

export function TodayStats({
  history,
  progress,
  plan,
  completedTodayCount,
  summary,
  timezone,
  dailyCheckinBanner,
  onDismissCheckin,
}: {
  history: Obj[];
  progress?: Obj | null;
  plan?: Obj | null;
  completedTodayCount: number;
  summary?: Obj | null;
  timezone: string;
  dailyCheckinBanner?: {delta: number; streak: number; date: string} | null;
  onDismissCheckin?: () => void;
}) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const stats = useMemo(() => {
    const todayIso = localDateKey(new Date(), timezone);
    const checkinDates = new Set<string>(summary?.daily_checkin?.dates || []);
    if (summary?.daily_checkin?.claimed_today && summary?.daily_checkin?.date) {
      checkinDates.add(summary.daily_checkin.date);
    }
    const completed = history.filter(h => h.state === 'completed' && h.completed_at);

    const byDay = new Map<string, {attempts: number; clean: number; solved: number; minutes: number; score: number; checkin: boolean}>();
    const ensure = (iso: string) => {
      let entry = byDay.get(iso);
      if (!entry) {
        entry = {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false};
        byDay.set(iso, entry);
      }
      return entry;
    };

    for (const d of checkinDates) {
      const e = ensure(d);
      e.checkin = true;
      e.score += 0.5;
    }

    let solvedTotal = 0;
    let solvedLast7 = 0;
    let minutesLast7 = 0;
    const sevenDaysAgo = addDays(todayIso, -6);

    for (const h of completed) {
      const iso = localDateKey(new Date(h.completed_at), timezone);
      const res = attemptScore(h);
      const e = ensure(iso);
      e.attempts += 1;
      if (res.clean) e.clean += 1;
      if (res.solved) {
        e.solved += 1;
        solvedTotal += 1;
        if (iso >= sevenDaysAgo) solvedLast7 += 1;
      }
      const mins = Number(h.active_seconds || 0) / 60;
      e.minutes += mins;
      if (iso >= sevenDaysAgo) minutesLast7 += mins;
      e.score += res.points;
    }

    const activeDays = [...byDay.keys()].filter(k => {
      const v = byDay.get(k)!;
      return v.attempts > 0 || v.checkin;
    }).sort();
    const activeSet = new Set(activeDays);
    let currentStreak = 0;
    let cursor = activeSet.has(todayIso) ? todayIso : addDays(todayIso, -1);
    while (activeSet.has(cursor)) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }

    let bestStreak = 0;
    let runStreak = 0;
    let prevDay: string | null = null;
    for (const d of activeDays) {
      if (prevDay && addDays(prevDay, 1) === d) runStreak += 1;
      else runStreak = 1;
      bestStreak = Math.max(bestStreak, runStreak);
      prevDay = d;
    }

    const recent20 = completed.slice(0, 20);
    const recentClean = recent20.filter(h => {
      const vs: string[] = Array.isArray(h.verdicts) ? h.verdicts : [];
      return vs.length > 0 && vs.every(v => ['correct', 'minor_gap', 'independent'].includes(v)) && h.effective_support !== 'saw_solution';
    }).length;
    const cleanRate = recent20.length ? Math.round((recentClean / recent20.length) * 100) : null;

    const masteredSkills = (progress?.skills || []).filter((s: Obj) => s.transfer_confirmed).length;

    const [ty, tm, td] = todayIso.split('-').map(Number);
    const todayUtc = new Date(Date.UTC(ty, tm - 1, td));
    const dow = (todayUtc.getUTCDay() + 6) % 7;
    const currentWeekMonday = addDays(todayIso, -dow);
    const startMonday = addDays(currentWeekMonday, -(WEEK_COUNT - 1) * 7);

    const weeks: {date: string; future: boolean; data: {attempts: number; clean: number; solved: number; minutes: number; score: number; checkin: boolean}; level: number}[][] = [];
    const monthLabels: {weekIdx: number; label: string}[] = [];
    let lastMonth = '';

    for (let w = 0; w < WEEK_COUNT; w++) {
      const col = [];
      for (let r = 0; r < 7; r++) {
        const dIso = addDays(startMonday, w * 7 + r);
        const future = dIso > todayIso;
        const data = byDay.get(dIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false};
        const level = future ? 0 : heatLevel(data.score);
        if (r === 0) {
          const [yy, mm] = dIso.split('-').map(Number);
          const mLabel = new Date(Date.UTC(yy, mm - 1, 15)).toLocaleDateString('ru-RU', {month: 'short'}).replace('.', '');
          const prevLabel = monthLabels[monthLabels.length - 1];
          if (mLabel !== lastMonth && (!prevLabel || w - prevLabel.weekIdx >= 2)) {
            monthLabels.push({weekIdx: w, label: mLabel});
            lastMonth = mLabel;
          }
        }
        col.push({date: dIso, future, data, level});
      }
      weeks.push(col);
    }

    const activeMinutes = Number(progress?.active_minutes || completed.reduce((acc, h) => acc + Number(h.active_seconds || 0) / 60, 0));
    const todayData = byDay.get(todayIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false};

    return {
      todayIso,
      byDay,
      todayData,
      solvedTotal,
      solvedLast7,
      minutesLast7,
      currentStreak,
      bestStreak,
      cleanRate,
      recentClean,
      recentSample: recent20.length,
      masteredSkills,
      activeMinutes,
      weeks,
      monthLabels,
    };
  }, [history, progress, summary?.daily_checkin?.date, summary?.daily_checkin?.claimed_today, summary?.daily_checkin?.dates, timezone]);

  const planTotal = plan?.items?.length || 0;
  const planProgressPct = planTotal > 0 ? Math.min(100, Math.round((completedTodayCount / planTotal) * 100)) : 0;

  const inspectIso = hoveredDay || stats.todayIso;
  const inspectData = stats.byDay.get(inspectIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false};
  const inspectDateShort = new Date(inspectIso + 'T12:00:00Z').toLocaleDateString('ru-RU', {day: 'numeric', month: 'short'}).replace('.', '');

  const dayStatusText = (data: {attempts: number; clean: number; minutes: number; checkin: boolean}) => {
    if (data.attempts > 0) {
      return `${data.attempts} зад., ${data.clean} чисто${data.minutes >= 1 ? ` · ${Math.round(data.minutes)} мин` : ''}`;
    }
    if (data.checkin) return 'визит дня (+15 XP)';
    return 'без записей';
  };

  return <section className="today-stats-wrap" aria-label="Статистика и ритм">
    {dailyCheckinBanner && (
      <div className="checkin-toast" role="status">
        <div>
          <strong>✦ Первый заход дня · +{dailyCheckinBanner.delta} XP</strong>
          <span>Серия визитов: {dailyCheckinBanner.streak} дн.</span>
        </div>
        {onDismissCheckin && (
          <button type="button" className="quiet" aria-label="Скрыть уведомление о бонусе дня" onClick={onDismissCheckin}>×</button>
        )}
      </div>
    )}

    <div className="today-telemetry">
      <div className="today-kpi-grid">
        <article className="kpi-tile kpi-tone-amber">
          <div className="kpi-top">
            <small>Серия</small>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8.5 1.8c.4 2.3 3 3.4 3 6.2a3.5 3.5 0 1 1-7 0c0-1.6.9-2.8 1.8-3.8.1 1.1.8 1.8 1.5 2-.1-1.6.1-3 .7-4.4z"/>
            </svg>
          </div>
          <strong>{stats.currentStreak}<span> дн.</span></strong>
          <span className="kpi-sub">
            Рекорд {stats.bestStreak}
            {summary?.rhythm ? ` · ${summary.rhythm.days_per_7}/7 нед.` : summary?.daily_checkin?.claimed_today ? ' · ✦ сегодня' : ''}
          </span>
        </article>

        <article className="kpi-tile kpi-tone-sage">
          <div className="kpi-top">
            <small>Решено</small>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8.3l3.2 3.2L13 4.5"/>
            </svg>
          </div>
          <strong>{stats.solvedTotal}</strong>
          <div className="kpi-bottom">
            <span className="kpi-sub">
              {planTotal > 0 ? `Сегодня ${completedTodayCount}/${planTotal}` : stats.solvedLast7 > 0 ? `+${stats.solvedLast7} за 7 дн.` : 'Начало пути'}
            </span>
            {planTotal > 0 && (
              <div className="kpi-progress-track" aria-hidden="true">
                <span className="kpi-progress-fill" style={{width: `${planProgressPct}%`}}/>
              </div>
            )}
          </div>
        </article>

        <article className="kpi-tile kpi-tone-teal">
          <div className="kpi-top">
            <small>Точность</small>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="8" cy="8" r="5.5"/>
              <circle cx="8" cy="8" r="2"/>
            </svg>
          </div>
          <strong>{stats.cleanRate !== null ? `${stats.cleanRate}%` : '—'}</strong>
          <span className="kpi-sub">
            {stats.recentSample > 0 ? `${stats.recentClean}/${stats.recentSample} чисто` : 'Ждёт старта'}
          </span>
        </article>

        <article className="kpi-tile kpi-tone-plum">
          <div className="kpi-top">
            <small>В фокусе</small>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="8" cy="8" r="5.5"/>
              <path d="M8 4.8V8l2.2 1.4"/>
            </svg>
          </div>
          <strong>{formatDurationMinutes(stats.activeMinutes)}</strong>
          <span className="kpi-sub">
            {stats.minutesLast7 >= 1
              ? `+${formatDurationMinutes(stats.minutesLast7)} за 7д`
              : stats.masteredSkills > 0
                ? `Освоено: ${stats.masteredSkills}`
                : summary?.level
                  ? `Уровень ${summary.level}`
                  : 'У стола'}
          </span>
        </article>
      </div>

      <article className="card heatmap-card">
        <div className="heatmap-head">
          <p className="heatmap-hover-bar">
            {hoveredDay ? (
              <><strong>{inspectDateShort}</strong><span> · {dayStatusText(inspectData)}</span></>
            ) : (
              <>
                <strong>Ритм</strong>
                <span> · {WEEK_COUNT} нед.</span>
                {summary?.daily_checkin?.claimed_today && <em className="checkin-inline"> · +{summary.daily_checkin.xp} XP</em>}
              </>
            )}
          </p>
          <div className="heatmap-legend" aria-hidden="true">
            <span>Тихо</span>
            <i className="heatmap-cell heat-0"/>
            <i className="heatmap-cell heat-1"/>
            <i className="heatmap-cell heat-2"/>
            <i className="heatmap-cell heat-3"/>
            <i className="heatmap-cell heat-4"/>
            <span>Отлично</span>
          </div>
        </div>

        <div className="heatmap-scroll">
          <div className="heatmap-months" aria-hidden="true">
            <span className="heatmap-axis-spacer"/>
            <div className="heatmap-month-track">
              {stats.monthLabels.map(m => (
                <span key={m.weekIdx + m.label} style={{gridColumnStart: m.weekIdx + 1}}>{m.label}</span>
              ))}
            </div>
          </div>
          <div className="heatmap-body">
            <div className="heatmap-weekdays" aria-hidden="true">
              <span>Пн</span>
              <span/>
              <span>Ср</span>
              <span/>
              <span>Пт</span>
              <span/>
              <span/>
            </div>
            <div className="heatmap-grid" role="grid" aria-label="Календарь активности по дням">
              {stats.weeks.map((week, wIdx) => (
                <div className="heatmap-col" key={wIdx}>
                  {week.map(cell => {
                    const title = `${cell.date}: задач ${cell.data.attempts}, чисто ${cell.data.clean}${cell.data.checkin ? ', визит дня' : ''}`;
                    return (
                      <button
                        type="button"
                        key={cell.date}
                        className={`heatmap-cell heat-${cell.level}${cell.future ? ' heat-future' : ''}${inspectIso === cell.date ? ' is-active' : ''}`}
                        disabled={cell.future}
                        aria-label={title}
                        title={title}
                        onMouseEnter={() => setHoveredDay(cell.date)}
                        onFocus={() => setHoveredDay(cell.date)}
                        onMouseLeave={() => setHoveredDay(null)}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>;
}
