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
  return m ? `${h} ч ${m} мин` : `${h} ч`;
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
      e.minutes += Number(h.active_seconds || 0) / 60;
      e.score += res.points;
    }

    // Current & best streak (study day or daily visit)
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

    // Recent accuracy (last 20 completed attempts)
    const recent20 = completed.slice(0, 20);
    const recentClean = recent20.filter(h => {
      const vs: string[] = Array.isArray(h.verdicts) ? h.verdicts : [];
      return vs.length > 0 && vs.every(v => ['correct', 'minor_gap', 'independent'].includes(v)) && h.effective_support !== 'saw_solution';
    }).length;
    const cleanRate = recent20.length ? Math.round((recentClean / recent20.length) * 100) : null;

    // Mastered skills count
    const masteredSkills = (progress?.skills || []).filter((s: Obj) => s.transfer_confirmed).length;

    // Build 16-week GitHub grid (Mon -> Sun rows, 16 columns ending this week)
    const [ty, tm, td] = todayIso.split('-').map(Number);
    const todayUtc = new Date(Date.UTC(ty, tm - 1, td));
    const dow = (todayUtc.getUTCDay() + 6) % 7; // Mon=0 .. Sun=6
    const currentWeekMonday = addDays(todayIso, -dow);
    const startMonday = addDays(currentWeekMonday, -15 * 7);

    const weeks: {date: string; future: boolean; data: {attempts: number; clean: number; solved: number; minutes: number; score: number; checkin: boolean}; level: number}[][] = [];
    const monthLabels: {weekIdx: number; label: string}[] = [];
    let lastMonth = '';
    let activeDaysInWindow = 0;
    let windowAttempts = 0;

    for (let w = 0; w < 16; w++) {
      const col = [];
      for (let r = 0; r < 7; r++) {
        const dIso = addDays(startMonday, w * 7 + r);
        const future = dIso > todayIso;
        const data = byDay.get(dIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false};
        const level = future ? 0 : heatLevel(data.score);
        if (!future && (data.attempts > 0 || data.checkin)) activeDaysInWindow += 1;
        if (!future) windowAttempts += data.attempts;
        if (r === 0) {
          const [yy, mm] = dIso.split('-').map(Number);
          const mLabel = new Date(Date.UTC(yy, mm - 1, 15)).toLocaleDateString('ru-RU', {month: 'short'});
          if (mLabel !== lastMonth) {
            monthLabels.push({weekIdx: w, label: mLabel});
            lastMonth = mLabel;
          }
        }
        col.push({date: dIso, future, data, level});
      }
      weeks.push(col);
    }

    const activeMinutes = Number(progress?.active_minutes || completed.reduce((acc, h) => acc + Number(h.active_seconds || 0) / 60, 0));

    return {
      todayIso,
      byDay,
      solvedTotal,
      solvedLast7,
      currentStreak,
      bestStreak,
      cleanRate,
      recentSample: recent20.length,
      masteredSkills,
      activeMinutes,
      weeks,
      monthLabels,
      activeDaysInWindow,
      windowAttempts,
    };
  }, [history, progress, summary?.daily_checkin?.date, summary?.daily_checkin?.claimed_today, summary?.daily_checkin?.dates, timezone]);

  const planTotal = plan?.items?.length || 0;
  const planDone = planTotal > 0 && completedTodayCount >= planTotal;
  const praiseLine = planDone
    ? 'Дневной план закрыт полностью — блестящая дисциплина!'
    : stats.currentStreak >= 5
      ? `Серия уже ${stats.currentStreak} дн. подряд — отличный темп, так держать!`
      : stats.cleanRate !== null && stats.cleanRate >= 80 && stats.recentSample >= 5
        ? `${stats.cleanRate}% чистых решений в последних попытках — рука держится уверенно.`
        : stats.solvedTotal > 0
          ? 'Каждый разобранный шаг и повтор укрепляют твой фундамент.'
          : 'Хороший старт: первая задача откроет серию и заполнит календарь!';

  const inspectIso = hoveredDay || stats.todayIso;
  const inspectData = stats.byDay.get(inspectIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false};
  const inspectDateText = new Date(inspectIso + 'T12:00:00Z').toLocaleDateString('ru-RU', {day: 'numeric', month: 'long'});

  return <section className="today-stats-wrap" aria-label="Статистика и ритм">
    {dailyCheckinBanner && (
      <div className="checkin-toast" role="status">
        <div>
          <strong>✦ Первый заход дня · +{dailyCheckinBanner.delta} XP</strong>
          <span>Серия визитов: {dailyCheckinBanner.streak} дн. Хорошего рабочего ритма!</span>
        </div>
        {onDismissCheckin && (
          <button type="button" className="quiet" aria-label="Скрыть уведомление о бонусе дня" onClick={onDismissCheckin}>×</button>
        )}
      </div>
    )}

    <div className="today-kpi-grid">
      <article className="kpi-tile">
        <small>Серия дней</small>
        <strong>{stats.currentStreak}<span> дн.</span></strong>
        <span className="kpi-sub">
          Лучшая: {stats.bestStreak} дн.
          {summary?.rhythm ? ` · ${summary.rhythm.days_per_7}/7 нед.` : ''}
        </span>
      </article>
      <article className="kpi-tile">
        <small>Решено задач</small>
        <strong>{stats.solvedTotal}</strong>
        <span className="kpi-sub">
          {stats.solvedLast7 > 0 ? `+${stats.solvedLast7} за 7 дней` : 'Начало пути'}
        </span>
      </article>
      <article className="kpi-tile">
        <small>Точность хода</small>
        <strong>{stats.cleanRate !== null ? `${stats.cleanRate}%` : '—'}</strong>
        <span className="kpi-sub">
          {stats.recentSample > 0 ? `по ${stats.recentSample} последним` : 'Ждёт первой задачи'}
        </span>
      </article>
      <article className="kpi-tile">
        <small>В фокусе</small>
        <strong>{formatDurationMinutes(stats.activeMinutes)}</strong>
        <span className="kpi-sub">
          {stats.masteredSkills > 0 ? `Перенос: ${stats.masteredSkills} нав.` : summary?.level ? `Уровень ${summary.level}` : 'Время у стола'}
        </span>
      </article>
    </div>

    <article className="card heatmap-card">
      <div className="heatmap-head">
        <div>
          <span className="eyebrow">Ритм за 16 недель</span>
          <h3>Календарь мастерства</h3>
        </div>
        {summary?.daily_checkin?.claimed_today && (
          <span className="checkin-pill">
            ✓ Заход дня · +{summary.daily_checkin.xp} XP · Серия {summary.daily_checkin.streak}
          </span>
        )}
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

      <div className="heatmap-foot">
        <p className="heatmap-hover-bar">
          <strong>{inspectIso === stats.todayIso ? `Сегодня (${inspectDateText})` : inspectDateText}</strong>
          <span>
            {' — '}
            {inspectData.attempts > 0
              ? `попыток: ${inspectData.attempts}, чисто: ${inspectData.clean}${inspectData.minutes >= 1 ? `, ${Math.round(inspectData.minutes)} мин` : ''}`
              : inspectData.checkin
                ? 'ежедневный визит отмечен (+15 XP)'
                : 'без записей'}
          </span>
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

      <p className="today-praise-line">{praiseLine}</p>
    </article>
  </section>;
}
