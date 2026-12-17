import {useMemo, useState} from 'react';
import type React from 'react';
import {MathText} from './MarkdownView';
import {readingSecondsByDay, useReadingVersion} from './focusTime';

import type {AttemptHistoryItem, CharacterSummary, DailyPlan, ProgressResponse} from './domainTypes';

const WEEK_COUNT = 20;
const STREAK_BASE = 5;
const ACCURACY_THRESHOLD = 85;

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

function attemptScore(h: AttemptHistoryItem): {points: number; clean: boolean; solved: boolean; statusKind: 'ok' | 'hint' | 'loss'; statusLabel: string} {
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

type DayEntry = {
  attempts: number;
  clean: number;
  solved: number;
  minutes: number;
  /** Минуты чтения теории вне попыток (practice/reading-time + ещё не доставленная очередь). */
  readingMinutes: number;
  score: number;
  checkin: boolean;
  items: {id: string; problem_id: string; title: string; minutes: number; statusKind: 'ok' | 'hint' | 'loss'; statusLabel: string}[];
};

type StatsArgs = {
  history: AttemptHistoryItem[];
  progress?: ProgressResponse | null;
  plan?: DailyPlan | null;
  completedTodayCount: number;
  summary?: CharacterSummary | null;
  timezone: string;
  /** Недельная норма «В фокусе» из настроек планировщика, часы. */
  focusNormHours: number;
};

export type TodayStatsModel = ReturnType<typeof useTodayStats>;

/** Расчёт статистики «Сегодня»: используется полосой HUD в баннере и листом «Ритм». */
export function useTodayStats({history, progress, plan, completedTodayCount, summary, timezone, focusNormHours}: StatsArgs) {
  const readingVersion = useReadingVersion();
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
        entry = {attempts: 0, clean: 0, solved: 0, minutes: 0, readingMinutes: 0, score: 0, checkin: false, items: []};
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
      const iso = localDateKey(new Date(h.completed_at || h.started_at || 0), timezone);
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

    let readingLast7 = 0;
    for (const [iso, seconds] of Object.entries(readingSecondsByDay())) {
      const mins = Number(seconds) / 60;
      if (!(mins > 0)) continue;
      const e = ensure(iso);
      e.readingMinutes += mins;
      // Вечер с теорией тоже заметен в Ритме: до 2 очков за час чтения.
      e.score += Math.min(2, mins / 30);
      if (iso >= sevenDaysAgo && iso <= todayIso) readingLast7 += mins;
    }
    const solvingLast7 = minutesLast7;
    minutesLast7 += readingLast7;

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
        const data = byDay.get(dIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, readingMinutes: 0, score: 0, checkin: false, items: []};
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
    const todayData = byDay.get(todayIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, readingMinutes: 0, score: 0, checkin: false, items: []};

    return {
      todayIso,
      byDay,
      todayData,
      solvedTotal,
      solvedLast7,
      minutesLast7,
      solvingLast7,
      readingLast7,
      currentStreak,
      bestStreak,
      cleanRate,
      recentClean,
      recentSample: recent20.length,
      activeMinutes,
      weeks,
      monthLabels,
    };
  }, [history, progress, summary?.daily_checkin?.date, summary?.daily_checkin?.claimed_today, summary?.daily_checkin?.dates, timezone, readingVersion]);

  const planTotal = plan?.items?.length || 0;
  const solvedTarget = planTotal > 0 ? planTotal : 3;
  // «Решено» — только засчитанные задачи; закрытые контракты (любой исход) идут в пояснение.
  const doneToday = stats.todayData.solved;
  return {...stats, solvedTarget, doneToday, planTotal, contractsClosed: completedTodayCount, focusNormHours};
}

/** Сегментированная шкала: число сегментов равно норме, заполнение — доля нормы. */
function Segments({count, fill}: {count: number; fill: number}) {
  const done = Math.max(0, Math.min(1, fill));
  return <span className="hud-segs" aria-hidden="true" style={{'--segs': count, '--fill': `${(done * 100).toFixed(1)}%`} as React.CSSProperties}/>;
}

export function TodayHud({model: stats}: {model: TodayStatsModel}) {
  const {doneToday, solvedTarget} = stats;
  const focusNormMinutes = stats.focusNormHours * 60;
  const focusPct = Math.round((stats.minutesLast7 / focusNormMinutes) * 100);
  const contractsNote = stats.planTotal > 0 ? `Контракты ${Math.min(stats.contractsClosed, stats.planTotal)}/${stats.planTotal}` : `Всего ${stats.solvedTotal}`;
  const focusMinutes = Math.round(stats.minutesLast7);
  const focusValue = focusMinutes < 60 ? {value: String(focusMinutes), unit: 'мин'} : {value: (focusMinutes / 60).toFixed(focusMinutes % 60 ? 1 : 0).replace('.', ','), unit: 'ч'};
  const cells = [
    {
      idx: '01', label: 'Серия', ratio: `${stats.currentStreak}/${STREAK_BASE}`,
      value: String(stats.currentStreak), unit: 'дн',
      note: `Норма ${STREAK_BASE} · рекорд ${stats.bestStreak}`,
      segs: STREAK_BASE, fill: stats.currentStreak / STREAK_BASE,
      title: `Серия: ${stats.currentStreak} дн. (норма ${STREAK_BASE})`,
    },
    {
      idx: '02', label: 'Решено', ratio: `${doneToday}/${solvedTarget}`,
      value: String(doneToday), unit: `из ${solvedTarget}`,
      note: `${contractsNote}${doneToday > solvedTarget ? ` · +${doneToday - solvedTarget} сверх плана` : stats.solvedLast7 > 0 ? ` · ${stats.solvedLast7} за 7 дн` : ''}`,
      segs: Math.min(12, solvedTarget), fill: doneToday / solvedTarget,
      title: `Решено сегодня: ${doneToday} из ${solvedTarget}`,
    },
    {
      idx: '03', label: 'Точность', ratio: stats.cleanRate !== null ? `${stats.cleanRate}%` : '—',
      value: stats.cleanRate !== null ? String(stats.cleanRate) : '—', unit: stats.cleanRate !== null ? '%' : '',
      note: stats.recentSample > 0 ? `Порог ${ACCURACY_THRESHOLD}% · ${stats.recentClean}/${stats.recentSample} чисто` : `Порог ${ACCURACY_THRESHOLD}% · ждёт старта`,
      segs: 20, fill: stats.recentSample ? stats.recentClean / 20 : 0,
      title: stats.cleanRate !== null ? `Точность: ${stats.cleanRate}% (порог ${ACCURACY_THRESHOLD}%)` : 'Нет данных по точности',
    },
    {
      idx: '04', label: 'В фокусе', ratio: `${Math.min(999, focusPct)}%`,
      value: focusValue.value, unit: focusValue.unit,
      note: `Норма ${stats.focusNormHours} ч/нед · чтение ${formatDurationPlain(stats.readingLast7)}`,
      segs: 7, fill: stats.minutesLast7 / focusNormMinutes,
      title: `В фокусе за 7 дней: ${formatDurationPlain(stats.minutesLast7)} — решение ${formatDurationPlain(stats.solvingLast7)}, чтение ${formatDurationPlain(stats.readingLast7)} (норма ${stats.focusNormHours} ч/нед). Время без действий дольше 5 минут не засчитывается.`,
    },
  ];
  return <div className="today-hud" aria-label="Ключевые показатели">
    {cells.map(c => <article className="hud-cell" key={c.idx} title={c.title}>
      <div className="hud-head"><span><b>{c.idx}</b>{c.label}</span><span className="hud-ratio">{c.ratio}</span></div>
      <strong className="hud-value" aria-label={c.title}>{c.value}{c.unit && <small>{c.unit}</small>}</strong>
      <Segments count={c.segs} fill={c.fill}/>
      <span className="hud-note">{c.note}</span>
    </article>)}
  </div>;
}

export function CheckinToast({banner, onDismiss}: {banner?: {delta: number; streak: number; date: string} | null; onDismiss?: () => void}) {
  if (!banner) return null;
  return <div className="checkin-toast" role="status">
    <div>
      <strong>✦ Первый заход дня · +{banner.delta} XP</strong>
      <span>Серия визитов: {banner.streak} дн.</span>
    </div>
    {onDismiss && <button type="button" className="quiet" aria-label="Скрыть уведомление о бонусе дня" onClick={onDismiss}>×</button>}
  </div>;
}

export function TodayRhythm({model: stats, onOpenAttempt}: {model: TodayStatsModel; onOpenAttempt?: (attemptId: string) => void}) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const inspectIso = hoveredDay || selectedDay || stats.todayIso;
  const inspectData = stats.byDay.get(inspectIso) || {attempts: 0, clean: 0, solved: 0, minutes: 0, readingMinutes: 0, score: 0, checkin: false, items: []};
  const formatDayShort = (iso: string) => {
    const short = new Date(iso + 'T12:00:00Z').toLocaleDateString('ru-RU', {day: 'numeric', month: 'short'}).replace('.', '');
    return iso === stats.todayIso ? `Сегодня (${short})` : short;
  };
  const daySummary = (d: DayEntry) => {
    const reading = d.readingMinutes >= 1 ? ` · чтение ${Math.round(d.readingMinutes)} мин` : '';
    if (d.attempts > 0) return `${d.attempts} зад.${d.minutes >= 1 ? ` · ${Math.round(d.minutes)} мин` : ''}${reading}`;
    if (reading) return reading.slice(3);
    if (d.checkin) return 'визит дня (+15 XP)';
    return 'без записей';
  };
  const selectedData = selectedDay
    ? (stats.byDay.get(selectedDay) || {attempts: 0, clean: 0, solved: 0, minutes: 0, readingMinutes: 0, score: 0, checkin: false, items: []})
    : null;

  return <section className="v8-panel today-rhythm" aria-label="Ритм">
    <div className="v8-panel-head"><h2>Ритм</h2><span>{WEEK_COUNT} недель</span></div>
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
  </section>;
}
