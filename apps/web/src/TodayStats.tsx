import {useMemo, useState} from 'react';
import {MathText} from './MarkdownView';

type Obj = Record<string, any>;

const WEEK_COUNT = 36;
const STREAK_BASE = 5;
const ACCURACY_THRESHOLD = 85;
const FOCUS_WEEKLY_MINUTES = 20 * 60;

const RING_PALETTES = {
  streak:   ['#BA9554', '#C9722A', '#A13F3E', '#7B3E8C'],
  solved:   ['#24684B', '#148D82', '#C99634', '#3A58B7', '#7450A4'],
  accuracy: ['#166E8F', '#C89634'],
  focus:    ['#7450A4', '#3A58B7', '#C89634', '#148D82'],
};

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

function formatDurationPlain(totalMinutes: number): string {
  const rounded = Math.max(0, Math.round(totalMinutes));
  if (rounded < 60) return `${rounded} мин`;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return m ? `${h}ч ${m}м` : `${h} ч`;
}

function formatDurationNodes(totalMinutes: number): {nodes: React.ReactNode; compact: boolean} {
  const rounded = Math.max(0, Math.round(totalMinutes));
  if (rounded < 60) return {nodes: <>{rounded}<small>м</small></>, compact: false};
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  if (!m) return {nodes: <>{h}<small>ч</small></>, compact: false};
  return {nodes: <>{h}<small>ч</small> {m}<small>м</small></>, compact: true};
}

function attemptScore(h: Obj): {points: number; clean: boolean; solved: boolean; statusKind: 'ok' | 'hint' | 'loss'; statusLabel: string} {
  const support = h.effective_support || 'closed_book';
  const verdicts: string[] = Array.isArray(h.verdicts) ? h.verdicts : [];
  const hasVerdicts = verdicts.length > 0;
  const allClean = hasVerdicts && verdicts.every(v => v === 'correct' || v === 'independent');
  const allGood = hasVerdicts && verdicts.every(v => ['correct', 'minor_gap', 'independent', 'assisted'].includes(v));
  const anyPartial = verdicts.some(v => v === 'partial');

  if (support === 'closed_book' && allClean) {
    return {points: 3, clean: true, solved: true, statusKind: 'ok', statusLabel: 'чисто'};
  }
  if (allGood && support !== 'saw_solution') {
    if (support === 'with_hint') {
      return {points: 1.5, clean: false, solved: true, statusKind: 'hint', statusLabel: 'с подсказкой'};
    }
    return {points: 2.5, clean: support === 'closed_book', solved: true, statusKind: 'ok', statusLabel: support === 'with_theory' ? 'с теорией' : 'мелкий недочёт'};
  }
  if (anyPartial || (hasVerdicts && verdicts.some(v => ['correct', 'minor_gap'].includes(v)))) {
    return {points: 1.5, clean: false, solved: false, statusKind: 'hint', statusLabel: 'частично'};
  }
  if (h.has_note) return {points: 1, clean: false, solved: false, statusKind: 'loss', statusLabel: 'разбор'};
  return {points: 0.5, clean: false, solved: false, statusKind: 'loss', statusLabel: support === 'saw_solution' ? 'разбор' : 'попытка'};
}

function heatLevel(score: number): number {
  if (score <= 0) return 0;
  if (score < 2) return 1;
  if (score < 5) return 2;
  if (score < 8.5) return 3;
  return 4;
}

function AstrolabeRing({
  progress,
  palette,
  badge,
  isExtra,
  title,
}: {
  progress: number;
  palette: string[];
  badge: string;
  isExtra: boolean;
  title: string;
}) {
  const cx = 23;
  const cy = 23;
  const r = 17.5;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, progress);
  const fullLaps = Math.floor(clamped);
  const frac = clamped - fullLaps;
  const isExactFull = clamped > 0 && frac < 0.001;

  const effectiveLapIndex = isExactFull ? fullLaps - 1 : fullLaps;
  const topColor = palette[Math.min(effectiveLapIndex, palette.length - 1)];
  const baseColor = effectiveLapIndex > 0 ? palette[Math.min(effectiveLapIndex - 1, palette.length - 1)] : null;
  const topFrac = isExactFull ? 1 : frac;

  const angleRad = ((-90 + topFrac * 360) * Math.PI) / 180;
  const headX = cx + r * Math.cos(angleRad);
  const headY = cy + r * Math.sin(angleRad);
  const hasAura = effectiveLapIndex >= 2 || (effectiveLapIndex === 1 && isExactFull);
  const showHeadPip = !!baseColor && topFrac > 0.02 && topFrac < 0.99;

  return (
    <div className="astrolabe-ring" title={title}>
      <svg viewBox="0 0 46 46" aria-hidden="true">
        {hasAura && (
          <circle
            cx={cx}
            cy={cy}
            r={r + 3.6}
            fill="none"
            stroke="#C89634"
            strokeWidth="0.9"
            strokeDasharray="2.2 2.8"
            opacity=".65"
          />
        )}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E7E0CF" strokeWidth="3.2"/>
        {baseColor && (
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={baseColor} strokeWidth="3.2" opacity=".92"/>
        )}
        {showHeadPip && (
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#FFFEFA"
            strokeWidth="4.4"
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cy})`}
            strokeDasharray={`${(circ * Math.min(1, topFrac + 0.035)).toFixed(2)} ${circ.toFixed(2)}`}
            opacity=".85"
          />
        )}
        {topFrac > 0 && (
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={topColor}
            strokeWidth="3.2"
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cy})`}
            strokeDasharray={`${(circ * topFrac).toFixed(2)} ${circ.toFixed(2)}`}
          />
        )}
        {showHeadPip && (
          <circle
            cx={headX.toFixed(1)}
            cy={headY.toFixed(1)}
            r="2.2"
            fill={topColor}
            stroke="#FFFEFA"
            strokeWidth="1.2"
          />
        )}
      </svg>
      <span className={`astrolabe-badge${isExtra ? ' is-extra' : ''}`}>{badge}</span>
    </div>
  );
}

type DayEntry = {
  attempts: number;
  clean: number;
  solved: number;
  minutes: number;
  score: number;
  checkin: boolean;
  items: {id: string; problem_id: string; title: string; minutes: number; statusKind: 'ok' | 'hint' | 'loss'; statusLabel: string}[];
};

export function TodayStats({
  history,
  progress,
  plan,
  completedTodayCount,
  summary,
  timezone,
  dailyCheckinBanner,
  onDismissCheckin,
  onOpenAttempt,
}: {
  history: Obj[];
  progress?: Obj | null;
  plan?: Obj | null;
  completedTodayCount: number;
  summary?: Obj | null;
  timezone: string;
  dailyCheckinBanner?: {delta: number; streak: number; date: string} | null;
  onDismissCheckin?: () => void;
  onOpenAttempt?: (attemptId: string) => void;
}) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const stats = useMemo(() => {
    const todayIso = localDateKey(new Date(), timezone);
    const checkinDates = new Set<string>(summary?.daily_checkin?.dates || []);
    if (summary?.daily_checkin?.claimed_today && summary?.daily_checkin?.date) {
      checkinDates.add(summary.daily_checkin.date);
    }
    const completed = history.filter(h => h.state === 'completed' && h.completed_at);

    const byDay = new Map<string, DayEntry>();
    const ensure = (iso: string): DayEntry => {
      let entry = byDay.get(iso);
      if (!entry) {
        entry = {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false, items: []};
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
      e.items.push({
        id: h.id,
        problem_id: h.problem_id,
        title: h.title || h.problem_id,
        minutes: Math.round(mins),
        statusKind: res.statusKind,
        statusLabel: res.statusLabel,
      });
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

    const [ty, tm, td] = todayIso.split('-').map(Number);
    const todayUtc = new Date(Date.UTC(ty, tm - 1, td));
    const dow = (todayUtc.getUTCDay() + 6) % 7;
    const currentWeekMonday = addDays(todayIso, -dow);
    const startMonday = addDays(currentWeekMonday, -(WEEK_COUNT - 1) * 7);

    const weeks: {date: string; future: boolean; data: DayEntry; level: number}[][] = [];
    const monthLabels: {weekIdx: number; label: string}[] = [];
    let lastMonth = '';

    for (let w = 0; w < WEEK_COUNT; w++) {
      const col = [];
      for (let r = 0; r < 7; r++) {
        const dIso = addDays(startMonday, w * 7 + r);
        const future = dIso > todayIso;
        const data = byDay.get(dIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false, items: []};
        const level = future ? 0 : heatLevel(data.score);
        if (r === 0) {
          const [yy, mm] = dIso.split('-').map(Number);
          const mLabel = new Date(Date.UTC(yy, mm - 1, 15)).toLocaleDateString('ru-RU', {month: 'short'}).replace('.', '');
          const prevLabel = monthLabels[monthLabels.length - 1];
          if (mLabel !== lastMonth && (!prevLabel || w - prevLabel.weekIdx >= 3)) {
            monthLabels.push({weekIdx: w, label: mLabel});
            lastMonth = mLabel;
          }
        }
        col.push({date: dIso, future, data, level});
      }
      weeks.push(col);
    }

    const activeMinutes = Number(progress?.active_minutes || completed.reduce((acc, h) => acc + Number(h.active_seconds || 0) / 60, 0));
    const todayData = byDay.get(todayIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false, items: []};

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
      activeMinutes,
      weeks,
      monthLabels,
    };
  }, [history, progress, summary?.daily_checkin?.date, summary?.daily_checkin?.claimed_today, summary?.daily_checkin?.dates, timezone]);

  // Расчёт 4 переполняемых колец-астролябий
  const planTotal = plan?.items?.length || 0;
  const solvedTarget = planTotal > 0 ? planTotal : 3;
  const doneToday = Math.max(completedTodayCount, stats.todayData.attempts);

  const streakProgress = stats.currentStreak / STREAK_BASE;
  const streakExtra = stats.currentStreak > STREAK_BASE;
  const streakBadge = streakExtra ? `×${Math.floor(stats.currentStreak / STREAK_BASE)}` : `${stats.currentStreak}/${STREAK_BASE}`;

  const solvedProgress = doneToday / solvedTarget;
  const solvedExtra = doneToday > solvedTarget;
  const solvedBadge = doneToday >= solvedTarget * 2 ? `×${Math.floor(doneToday / solvedTarget)}` : `${doneToday}/${solvedTarget}`;

  const accuracyProgress = stats.cleanRate === null
    ? 0
    : stats.cleanRate <= ACCURACY_THRESHOLD
      ? stats.cleanRate / ACCURACY_THRESHOLD
      : 1 + (stats.cleanRate - ACCURACY_THRESHOLD) / (100 - ACCURACY_THRESHOLD);
  const accuracyExtra = stats.cleanRate !== null && stats.cleanRate > ACCURACY_THRESHOLD;
  const accuracyBadge = stats.cleanRate === 100 ? '✦' : stats.cleanRate !== null ? String(stats.cleanRate) : '—';

  const focusProgress = stats.minutesLast7 / FOCUS_WEEKLY_MINUTES;
  const focusExtra = stats.minutesLast7 > FOCUS_WEEKLY_MINUTES;
  const focusExtraHours = Math.max(1, Math.floor((stats.minutesLast7 - FOCUS_WEEKLY_MINUTES) / 60));
  const focusBadge = stats.minutesLast7 >= FOCUS_WEEKLY_MINUTES * 2
    ? `×${Math.floor(stats.minutesLast7 / FOCUS_WEEKLY_MINUTES)}`
    : focusExtra
      ? `+${focusExtraHours}ч`
      : `${Math.min(99, Math.round(focusProgress * 100))}%`;
  const focusDisplay = formatDurationNodes(stats.minutesLast7);

  // Отображение в заголовке календаря и в Хронике дня
  const inspectIso = hoveredDay || selectedDay || stats.todayIso;
  const inspectData = stats.byDay.get(inspectIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false, items: []};
  const formatDayShort = (iso: string) => {
    const short = new Date(iso + 'T12:00:00Z').toLocaleDateString('ru-RU', {day: 'numeric', month: 'short'}).replace('.', '');
    return iso === stats.todayIso ? `Сегодня (${short})` : short;
  };
  const daySummary = (d: DayEntry) => {
    if (d.attempts > 0) return `${d.attempts} зад.${d.minutes >= 1 ? ` · ${Math.round(d.minutes)} мин` : ''}`;
    if (d.checkin) return 'визит дня (+15 XP)';
    return 'без записей';
  };

  const selectedData = selectedDay
    ? (stats.byDay.get(selectedDay) || {attempts: 0, clean: 0, solved: 0, minutes: 0, score: 0, checkin: false, items: []})
    : null;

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

    <div className="c-ledger-top">
      <div className="c-top-row">
        <div className="c5e-matrix" aria-label="Ключевые показатели">
          <article className="c5e-cell kpi-tile">
            <AstrolabeRing
              progress={streakProgress}
              palette={RING_PALETTES.streak}
              badge={streakBadge}
              isExtra={streakExtra}
              title={`Серия: ${stats.currentStreak} дн. (норма ${STREAK_BASE})`}
            />
            <div className="c5e-meta">
              <div className="c5e-top">
                <strong className="c5e-val roman-num">{stats.currentStreak}<small>дн</small></strong>
                <span className="c5e-label">Серия</span>
              </div>
              <span className="c5e-sub">Норма {STREAK_BASE} · рекорд {stats.bestStreak}</span>
            </div>
          </article>

          <article className="c5e-cell kpi-tile">
            <AstrolabeRing
              progress={solvedProgress}
              palette={RING_PALETTES.solved}
              badge={solvedBadge}
              isExtra={solvedExtra}
              title={`Решено сегодня: ${doneToday} из ${solvedTarget}`}
            />
            <div className="c5e-meta">
              <div className="c5e-top">
                <strong className="c5e-val roman-num">{doneToday}<small>/{solvedTarget}</small></strong>
                <span className="c5e-label">Решено</span>
              </div>
              <span className="c5e-sub">
                Всего {stats.solvedTotal}
                {doneToday > solvedTarget
                  ? ` · +${doneToday - solvedTarget} сверх плана`
                  : stats.solvedLast7 > 0
                    ? ` · +${stats.solvedLast7} / 7д`
                    : ''}
              </span>
            </div>
          </article>

          <article className="c5e-cell kpi-tile">
            <AstrolabeRing
              progress={accuracyProgress}
              palette={RING_PALETTES.accuracy}
              badge={accuracyBadge}
              isExtra={accuracyExtra}
              title={stats.cleanRate !== null ? `Точность: ${stats.cleanRate}% (порог ${ACCURACY_THRESHOLD}%)` : 'Нет данных по точности'}
            />
            <div className="c5e-meta">
              <div className="c5e-top">
                <strong className="c5e-val roman-num">
                  {stats.cleanRate !== null ? <>{stats.cleanRate}<small>%</small></> : '—'}
                </strong>
                <span className="c5e-label">Точность</span>
              </div>
              <span className="c5e-sub">
                {stats.recentSample > 0
                  ? `Порог ${ACCURACY_THRESHOLD}% · ${stats.recentClean}/${stats.recentSample} чисто`
                  : `Порог ${ACCURACY_THRESHOLD}% · ждёт старта`}
              </span>
            </div>
          </article>

          <article className="c5e-cell kpi-tile">
            <AstrolabeRing
              progress={focusProgress}
              palette={RING_PALETTES.focus}
              badge={focusBadge}
              isExtra={focusExtra}
              title={`В фокусе за 7 дней: ${formatDurationPlain(stats.minutesLast7)} (норма 20 ч/нед)`}
            />
            <div className="c5e-meta">
              <div className="c5e-top">
                <strong className={`c5e-val roman-num${focusDisplay.compact ? ' compact' : ''}`}>
                  {focusDisplay.nodes}
                </strong>
                <span className="c5e-label">В фокусе</span>
              </div>
              <span className="c5e-sub">
                Норма 20ч/нед · всего {formatDurationPlain(stats.activeMinutes)}
              </span>
            </div>
          </article>
        </div>

        <article className="c-rhythm-slot heatmap-card">
          <div className="rhythm-head">
            <p className="rhythm-status heatmap-hover-bar">
              <strong>{formatDayShort(inspectIso)}</strong>
              <span> · {daySummary(inspectData)}</span>
            </p>
            <div className="rhythm-legend heatmap-legend" aria-hidden="true">
              <span>Тихо</span>
              <i className="heatmap-cell heat-0"/>
              <i className="heatmap-cell heat-1"/>
              <i className="heatmap-cell heat-2"/>
              <i className="heatmap-cell heat-3"/>
              <i className="heatmap-cell heat-4"/>
              <span>Много</span>
            </div>
          </div>

          <div className="heatmap-scroll">
            <div className="rhythm-grid-wrap">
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
                        const isSelected = selectedDay === cell.date;
                        return (
                          <button
                            type="button"
                            key={cell.date}
                            className={`heatmap-cell heat-${cell.level}${cell.future ? ' heat-future' : ''}${isSelected ? ' is-selected' : ''}`}
                            disabled={cell.future}
                            aria-pressed={isSelected}
                            aria-label={title}
                            title={title}
                            onMouseEnter={() => setHoveredDay(cell.date)}
                            onFocus={() => setHoveredDay(cell.date)}
                            onMouseLeave={() => setHoveredDay(null)}
                            onClick={() => setSelectedDay(prev => (prev === cell.date ? null : cell.date))}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>

      {selectedDay && selectedData && (
        <div className="c-chronicle-dock" role="region" aria-label="Хроника выбранного дня">
          <div className="day-chronicle-head">
            <div className="day-chronicle-meta">
              <strong>Хроника · {formatDayShort(selectedDay)}</strong>
              <span>
                {selectedData.attempts > 0
                  ? `${selectedData.attempts} зад. · ${Math.round(selectedData.minutes)} мин`
                  : selectedData.checkin
                    ? 'визит дня (+15 XP)'
                    : 'без записей'}
              </span>
            </div>
            <button
              type="button"
              className="chronicle-close"
              aria-label="Закрыть хронику дня"
              onClick={() => setSelectedDay(null)}
            >
              ×
            </button>
          </div>
          <div className="day-chronicle-items">
            {selectedData.items.length > 0 ? (
              selectedData.items.map(item => (
                <button
                  type="button"
                  key={item.id}
                  className="chronicle-chip"
                  disabled={!onOpenAttempt}
                  onClick={() => onOpenAttempt?.(item.id)}
                >
                  <i className={`chronicle-dot-${item.statusKind}`} aria-hidden="true"/>
                  <strong>{item.problem_id}</strong>
                  <span className="chronicle-title"><MathText text={item.title} inline/></span>
                  <em>· {item.statusLabel}{item.minutes >= 1 ? ` · ${item.minutes} мин` : ''}</em>
                </button>
              ))
            ) : (
              <span className="chronicle-empty">
                {selectedData.checkin ? 'В этот день отмечен визит в Атлас, завершённых задач нет.' : 'В этот день записей не было.'}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  </section>;
}
