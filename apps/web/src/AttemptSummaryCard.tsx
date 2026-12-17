import {useEffect, useMemo, useRef, useState} from 'react';
import {CharacterScene} from './CharacterScene';
import {Emblem} from './Emblem';
import {levelUpReveal, summaryReveal} from './lib/motion/events';
import {SUPPORT_LABELS, VERDICT_LABELS, deriveObservedSupport} from './Workspace';

import type {Attempt, AttemptPartOutcome, CatalogProblem, CharacterItem, CharacterLoadout, CharacterOperation, CharacterSummary, NextHarderResponse, SkillProgress} from './domainTypes';

const BASE_STEP: Record<string, number> = {A: 5, B: 8, C: 12};
const SUPPORT_MULT: Record<string, number> = {closed_book: 2, with_theory: 1.7, with_hint: 1.4, saw_solution: 1};
const VERDICT_MULT: Record<string, number> = {correct: 5, minor_gap: 4.25, partial: 2.25, incorrect: 0, reviewed: 0, unfinished: 0};

function levelThreshold(level: number): number {
  return 100 * (level - 1) + 8 * (level - 1) * (level - 2);
}

function levelMetrics(summary: CharacterSummary | null | undefined): {level: number; value: number; max: number; pct: number} {
  if (!summary) return {level: 1, value: 0, max: 100, pct: 0};
  const level = Number(summary.level || 1);
  const threshold = levelThreshold(level);
  const max = summary.next_level ? Math.max(1, Number(summary.next_level.total_xp) - threshold) : 1;
  const value = summary.next_level ? Math.max(0, Math.min(max, Number(summary.xp || 0) - threshold)) : 1;
  return {level, value, max, pct: Math.round((value / max) * 1000) / 10};
}

function formatDueDate(dueDate: string | null | undefined): string {
  if (!dueDate) return 'не назначено';
  const target = new Date(dueDate + 'T00:00:00');
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((target.getTime() - today.getTime()) / 86400000);
  const formatted = target.toLocaleDateString('ru-RU', {day: 'numeric', month: 'short'});
  if (days <= 0) return `${formatted} · уже к повтору`;
  if (days === 1) return `${formatted} · завтра`;
  return `${formatted} · через ${days} дн.`;
}

function formatMult(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return `×${Number.isInteger(rounded) ? String(rounded) : String(rounded)}`;
}

function estimateLocalBreakdown(attempt: Attempt, effectiveSupport: string, hasNote: boolean) {
  const difficulty = attempt.problem?.level || 'B';
  const baseXp = BASE_STEP[difficulty] ?? 8;
  const parts: AttemptPartOutcome[] = attempt.part_outcomes || [];
  const noteOnly = parts.length > 0 && parts.every(p => ['incorrect', 'reviewed'].includes(p.verdict || p.outcome || ''));
  if (noteOnly) {
    const isNoteBonus = hasNote;
    const verdictMult = isNoteBonus ? 3.5 : 0;
    const candidateXp = isNoteBonus ? Math.floor(baseXp * 3.5) : 0;
    return {
      difficulty,
      base_xp: baseXp,
      verdict_mult: verdictMult,
      support_mult: 1,
      is_note_bonus: isNoteBonus,
      candidate_xp: candidateXp,
      primary_candidate_xp: candidateXp,
      is_repeat: false,
      mode: candidateXp > 0 ? 'primary' : 'note_required',
      previous_best: 0,
      new_best: candidateXp,
      repeat_award: 0,
      applied_delta: candidateXp,
    };
  }
  if (effectiveSupport === 'saw_solution') {
    return {
      difficulty,
      base_xp: baseXp,
      verdict_mult: 0,
      support_mult: 1,
      is_note_bonus: false,
      candidate_xp: 0,
      primary_candidate_xp: 0,
      is_repeat: false,
      mode: 'note_required',
      previous_best: 0,
      new_best: 0,
      repeat_award: 0,
      applied_delta: 0,
    };
  }
  const totalWeight = parts.reduce((sum, p) => sum + Number(p.weight || 1), 0) || 1;
  const weightedVerdict = parts.length
    ? parts.reduce((sum, p) => {
        const v = p.verdict || (p.outcome === 'assisted' ? 'correct' : p.outcome === 'independent' ? 'correct' : 'unfinished');
        const mult = ['incorrect', 'reviewed'].includes(v) ? (hasNote ? 3.5 / (SUPPORT_MULT[effectiveSupport] ?? 1) : 0) : (VERDICT_MULT[v] ?? 5);
        return sum + Number(p.weight || 1) * mult;
      }, 0) / totalWeight
    : 5;
  const supportMult = SUPPORT_MULT[effectiveSupport] ?? 2;
  const candidateXp = Math.floor(baseXp * weightedVerdict * supportMult + 1e-9);
  return {
    difficulty,
    base_xp: baseXp,
    verdict_mult: Math.round(weightedVerdict * 100) / 100,
    support_mult: supportMult,
    is_note_bonus: false,
    candidate_xp: candidateXp,
    primary_candidate_xp: candidateXp,
    is_repeat: false,
    mode: candidateXp > 0 ? 'primary' : 'note_required',
    previous_best: 0,
    new_best: candidateXp,
    repeat_award: 0,
    applied_delta: candidateXp,
  };
}

// Реплики героя. Подбор не повторяет недавние фразы (см. pickFresh).
const LORE_QUOTES = {
  levelUp: [
    '«Клинок стал легче в руке — значит, рука запомнила верную меру. Продолжим путь».',
    '«Ещё один рубеж Белого Атласа позади. На полях рукописи прибавилось уверенности».',
    '«Архивариусы переписывают твоё имя в новый свиток. Чернила ещё не высохли — идём дальше».',
    '«Новая ступень. Отсюда видно чуть дальше, чем вчера, и это не случайность».',
    '«Доспех сел плотнее. Так бывает, когда растёт не броня, а тот, кто её носит».',
    '«Башня Атласа выше, чем кажется снизу. Но этот пролёт лестницы теперь твой».',
    '«Уровень — это просто запись в хронике. Важнее то, что ты теперь делаешь без раздумий».',
    '«Звон колокола на шпиле — по тебе. Короткий, но заслуженный».',
  ],
  cleanClosed: [
    '«Безупречный довод без единой подпорки. Так закаляется настоящая сталь».',
    '«Чистое решение — лучший ответ сомнению. Отличная работа!»',
    '«Ты прошёл этот ход сам, от первой посылки до точки. В Хрониках это запишут ярко».',
    '«Ни одной заплаты на рассуждении. Такие листы вешают в зале у входа».',
    '«Трактат остался закрытым, а ответ — верным. Это и есть мастерство».',
    '«Идея пришла, проверка выдержала. Белый камень помнит такие шаги».',
    '«Ровно, без суеты, до последней строки. Именно так и учат в Атласе».',
    '«Ты сам нашёл дверь и сам её открыл. Следующая будет тяжелее — тем интереснее».',
    '«Довод держится без подпорок, как хорошая арка. Можно ставить следующий камень».',
  ],
  steadyGood: [
    '«Хорошая, твёрдая работа. Опора на трактат превратилась в твой собственный ход».',
    '«Заметить тонкость вовремя — половина мастерства. Ещё шаг, и приём станет твоим».',
    '«Мелкая шероховатость на полях не портит клинка. Отполируешь при следующем подходе».',
    '«Суть схвачена верно. Осталось довести формулировку до блеска».',
    '«Карта прочитана правильно, хоть и с подсказкой на полях. Дорогу ты уже знаешь».',
    '«Хороший шаг. Через пару повторений он станет привычкой».',
    '«Решение крепкое. Запиши для себя одно слово — то, что помогло, — и оно останется».',
    '«Ход верный. В следующий раз попробуй дойти до него, не открывая свитка».',
  ],
  assisted: [
    '«Подсказка лишь указала дверь — порог ты переступил сам. Следующую возьмёшь чище».',
    '«Даже часть верного пути укрепляет хватку. Через паузу эта идея вернётся без подсказок».',
    '«Половина моста лучше, чем ни одного. Остальное достроим при повторе».',
    '«Ты подошёл близко. В Атласе ценят и тех, кто честно отмечает, где споткнулся».',
    '«Часть довода уже стоит. Вернись к ней завтра — стены за ночь не рушатся».',
    '«Подсказка — это фонарь, а не носилки. Ты шёл сам, просто в полутьме».',
    '«Неполный ответ — тоже карта. На ней уже видно, куда идти дальше».',
    '«Сегодня с опорой, через неделю — без. Так и растёт хватка».',
  ],
  notedError: [
    '«Сформулированная ошибка уже наполовину побеждена. Урок записан в Атлас».',
    '«Неудача, у которой названа причина, работает на тебя. В следующий раз не попадёшься».',
    '«Записанное правило — щит на следующий бой. Тяжёлый, но твой».',
    '«Ты не просто ошибся — ты понял, где. Это дорогого стоит».',
    '«В летописи появилась честная строка. Из таких строк и складывается мастерство».',
    '«Ловушка помечена на карте. Второй раз в неё не наступишь».',
    '«Разбор — тоже победа, просто тихая. Правило уже работает на тебя».',
    '«Хорошие рыцари помнят свои шрамы. Ты свой подписал».',
  ],
  unnoted: [
    '«Короткая заметка на полях превратит этот разбор в реальный опыт. Стоит дописать строку».',
    '«Остановиться и разобрать — тоже часть ремесла. Закрепи вывод в правиле».',
    '«Одна строка — и эта неудача станет уроком. Без неё она просто пройдёт мимо».',
    '«Ошибка без имени вернётся. Назови её — и она потеряет силу».',
    '«Что именно сбило с пути? Ответ на полях стоит больше, чем кажется».',
    '«Разбор открыт, но не закрыт. Запиши, что понял, пока свежо».',
    '«Эталон прочитан. Теперь одно правило своими словами — и можно идти дальше».',
    '«Тень этой задачи ещё вернётся. Оставь себе подсказку на будущее».',
  ],
};

const RECENT_QUOTES_KEY = 'crucible-recent-lore';
/** Фраза, стабильная для попытки, но не из последних показанных. */
function pickFresh(arr: string[], seed: number): string {
  let recent: string[] = [];
  try {recent = JSON.parse(localStorage.getItem(RECENT_QUOTES_KEY) || '[]');} catch { /* Без истории — просто по seed. */ }
  const ordered = arr.map((_, i) => arr[(seed + i) % arr.length]);
  const quote = ordered.find(q => !recent.includes(q)) || ordered[0];
  if (!recent.includes(quote)) {
    try {localStorage.setItem(RECENT_QUOTES_KEY, JSON.stringify([quote, ...recent].slice(0, 12)));} catch { /* Удобство. */ }
  }
  return quote;
}

function pickLoreQuote(attempt: Attempt, effectiveSupport: string, leveledUp: boolean, hasNote: boolean): {title: string; quote: string} {
  const parts: AttemptPartOutcome[] = attempt.part_outcomes || [];
  const verdicts = parts.map(p => p.verdict || p.outcome || '');
  const allClean = verdicts.every(v => v === 'correct' || v === 'independent');
  const allGood = verdicts.every(v => ['correct', 'minor_gap', 'independent', 'assisted'].includes(v));
  const anyError = verdicts.some(v => ['incorrect', 'reviewed', 'unfinished', 'skipped'].includes(v));
  const seed = String(attempt.id || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  if (leveledUp) {
    const arr = LORE_QUOTES.levelUp;
    return {title: 'Новый уровень мастерства', quote: pickFresh(arr, seed)};
  }
  if (allClean && effectiveSupport === 'closed_book') {
    const arr = LORE_QUOTES.cleanClosed;
    return {title: 'Отличная работа', quote: pickFresh(arr, seed)};
  }
  if (allGood && (effectiveSupport === 'closed_book' || effectiveSupport === 'with_theory')) {
    const arr = LORE_QUOTES.steadyGood;
    return {title: 'Уверенный ход', quote: pickFresh(arr, seed)};
  }
  if (!anyError || verdicts.some(v => v === 'partial')) {
    const arr = LORE_QUOTES.assisted;
    return {title: 'Шаг вперёд', quote: pickFresh(arr, seed)};
  }
  if (hasNote) {
    const arr = LORE_QUOTES.notedError;
    return {title: 'Урок усвоен', quote: pickFresh(arr, seed)};
  }
  const arr = LORE_QUOTES.unnoted;
  return {title: 'Разбор попытки', quote: pickFresh(arr, seed)};
}

function remainingLabel(n: number) {
  const word = n % 10 === 1 && n % 100 !== 11 ? 'задача' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'задачи' : 'задач';
  return `${n % 10 === 1 && n % 100 !== 11 ? 'осталась' : 'осталось'} ${n} ${word}`;
}

export function AttemptSummaryCard({
  attempt,
  skillState,
  pending,
  beforeSummary,
  afterSummary,
  opResult,
  loadout,
  catalogItems,
  rpgVisible,
  nextHarder,
  nextDaily,
  busy,
  onToday,
  onCorrect,
  onStartHarder,
  onStartNext,
  onOpenInventory,
  dayProgress,
  onAddRule,
}: {
  attempt: Attempt;
  skillState?: SkillProgress | null;
  pending: boolean;
  beforeSummary?: CharacterSummary | null;
  afterSummary?: CharacterSummary | null;
  opResult?: CharacterOperation | null;
  loadout?: CharacterLoadout | null;
  catalogItems: CharacterItem[];
  rpgVisible: boolean;
  nextHarder?: NextHarderResponse | null;
  nextDaily?: {problem: CatalogProblem | null; label: string} | null;
  busy: boolean;
  onToday: () => void;
  onCorrect: () => void;
  onStartHarder: (problem: CatalogProblem) => void;
  onStartNext?: () => void;
  onOpenInventory: (slot?: string) => void;
  /** Контракты дня: сколько закрыто из плана. */
  dayProgress?: {closed: number; total: number} | null;
  /** Записать правило ошибки прямо из итогов (без формы исправления). */
  onAddRule?: (rule: string) => void;
}) {
  const [rule, setRule] = useState('');
  const effectiveSupport = attempt.effective_support || deriveObservedSupport(attempt.help);
  const parts: AttemptPartOutcome[] = attempt.part_outcomes || [];
  const hasNote = !!(attempt.reflection?.trim() || attempt.error_tag || attempt.error_rule?.trim());
  const matchedOp = opResult && attempt.character_operation_id === opResult.correlation ? opResult : null;

  const breakdown = matchedOp?.breakdown || estimateLocalBreakdown(attempt, effectiveSupport, hasNote);
  const startMetrics = levelMetrics(beforeSummary || afterSummary);
  const endMetrics = levelMetrics(afterSummary || beforeSummary);
  const leveledUp = !!(beforeSummary && afterSummary && endMetrics.level > startMetrics.level);
  const rankedUp = !!(beforeSummary && afterSummary && afterSummary.rank?.id !== beforeSummary.rank?.id);

  const [barPct, setBarPct] = useState(startMetrics.pct);
  const [displayLevel, setDisplayLevel] = useState(startMetrics.level);
  const [showLevelBanner, setShowLevelBanner] = useState(false);
  const [displayXp, setDisplayXp] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!matchedOp) {
      setDisplayXp(0);
      setBarPct(endMetrics.pct);
      setDisplayLevel(endMetrics.level);
      setShowLevelBanner(false);
      return;
    }
    const targetDelta = Math.max(0, matchedOp.delta);
    if (reduced) {
      setDisplayXp(targetDelta);
      setDisplayLevel(endMetrics.level);
      setBarPct(endMetrics.pct);
      setShowLevelBanner(leveledUp);
      return;
    }

    let frame = 0;
    const startTime = performance.now();
    const duration = 680;
    function step(now: number) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayXp(Math.round(targetDelta * eased));
      if (t < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);

    const timers: number[] = [];
    if (leveledUp) {
      setBarPct(startMetrics.pct);
      setDisplayLevel(startMetrics.level);
      timers.push(window.setTimeout(() => setBarPct(100), 80));
      timers.push(window.setTimeout(() => {
        setShowLevelBanner(true);
        setDisplayLevel(endMetrics.level);
        setBarPct(0);
      }, 620));
      timers.push(window.setTimeout(() => setBarPct(endMetrics.pct), 720));
    } else {
      setBarPct(startMetrics.pct);
      timers.push(window.setTimeout(() => setBarPct(endMetrics.pct), 80));
    }

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(window.clearTimeout);
    };
  }, [attempt.id, attempt.revision, matchedOp?.correlation, matchedOp?.delta, endMetrics.level, endMetrics.pct, startMetrics.level, startMetrics.pct, leveledUp]);

  const unlockedItems = (matchedOp?.items || []).map(
    id => catalogItems.find(item => item.id === id) || {id, name: id, requirement_text: 'Новое достижение'},
  );
  const verdictLabelsSummary = parts.map(p => (p.verdict && VERDICT_LABELS[p.verdict]) || p.outcome || '').join(' · ');
  const heroMessage = useMemo(() => pickLoreQuote(attempt, effectiveSupport, leveledUp || showLevelBanner, hasNote), [attempt.id, attempt.revision, effectiveSupport, leveledUp, showLevelBanner, hasNote]);
  const rankName = afterSummary?.rank?.name || beforeSummary?.rank?.name || 'Рыцарь архива';

  // Событие проверки: только что пришедший результат (matchedOp) проступает «Надписью»; открытая заново попытка — без анимации.
  const cardRef = useRef<HTMLElement>(null), xpRef = useRef<HTMLDivElement>(null);
  const counted = !parts.some(p => ['incorrect', 'reviewed', 'unfinished', 'skipped'].includes(p.verdict || p.outcome || ''));
  const revealed = useRef<string | null>(null);
  useEffect(() => {
    if (!matchedOp || revealed.current === matchedOp.correlation) return;
    revealed.current = matchedOp.correlation;
    summaryReveal(cardRef.current, counted);
  }, [matchedOp?.correlation]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {if (showLevelBanner && matchedOp) levelUpReveal(xpRef.current);}, [showLevelBanner]); // eslint-disable-line react-hooks/exhaustive-deps

  return <section ref={cardRef} className="card success atlas-reward-breakdown" aria-label="Итоги проверки">
    <div className="reward-breakdown-head">
      <div>
        <span className="eyebrow">✦ {attempt.problem?.id} · итоги</span>
        <h2>{heroMessage.title}</h2>
      </div>
      <div className="reward-outcome-pills">
        <span className="reward-pill">{SUPPORT_LABELS[effectiveSupport] || effectiveSupport}</span>
        {attempt.support_override_mode && <span className="reward-pill muted-pill">Оверрайд: {attempt.support_override_mode}</span>}
        <span className="reward-pill">{verdictLabelsSummary}</span>
      </div>
    </div>

    {dayProgress && dayProgress.total > 0 && <p className={'reward-day-progress' + (dayProgress.closed >= dayProgress.total ? ' is-complete' : '')}>
      {dayProgress.closed >= dayProgress.total
        ? <>✦ Контракты дня закрыты · {dayProgress.total} из {dayProgress.total}</>
        : <>Контракт {dayProgress.closed} из {dayProgress.total} закрыт · {remainingLabel(dayProgress.total - dayProgress.closed)}</>}
    </p>}
    {breakdown.mode === 'note_required' && onAddRule && !hasNote && <form className="reward-rule-inline" onSubmit={event => {event.preventDefault(); if (rule.trim()) onAddRule(rule.trim());}}>
      <label>Правило на будущее <small>· даст +{Math.floor((breakdown.base_xp ?? 8) * 3.5)} XP</small>
        <input value={rule} onChange={event => setRule(event.target.value)} placeholder="Например: перед делением проверять, что знаменатель не ноль"/>
      </label>
      <button type="submit" className="v8-secondary" disabled={busy || !rule.trim()}>Записать</button>
    </form>}
    <div className="reward-scheduler-strip">
      {pending ? (
        <span className="sync-state pending">Планировщик рассчитывает дату следующего повторения…</span>
      ) : skillState ? (
        <>
          <div>
            <small>Следующее повторение</small>
            <strong>{formatDueDate(skillState.due_date)}</strong>
          </div>
          <div>
            <small>Серия навыка</small>
            <strong>{skillState.streak ?? 0}</strong>
          </div>
          <div>
            <small>Перенос</small>
            <strong>{skillState.transfer_confirmed ? 'Подтверждён ✓' : 'В работе'}</strong>
          </div>
        </>
      ) : (
        <span className="muted">Результат учтён в расчёте повторений.</span>
      )}
    </div>

    {rpgVisible && (afterSummary || beforeSummary) && (
      <div className="atlas-reward-grid">
        <aside className="atlas-reward-hero" aria-label="Отклик персонажа">
          <div className="atlas-reward-portrait">
            {loadout && catalogItems.length > 0 ? (
              <CharacterScene compact revision={loadout.revision} slots={loadout.slots} items={catalogItems}/>
            ) : (
              <div className="atlas-portrait-fallback"><img src="/character/base.webp" alt="Персонаж"/></div>
            )}
          </div>
          <div className="atlas-hero-quote">
            <span className="eyebrow">{rankName}</span>
            <strong>{heroMessage.title}</strong>
            <p>{heroMessage.quote}</p>
          </div>
        </aside>

        <div ref={xpRef} className={'atlas-xp-panel' + (showLevelBanner ? ' level-up-active' : '')}>
          <div className="atlas-xp-header">
            <div>
              <span className="eyebrow">Опыт Белого Атласа</span>
              <h3>
                {rankName} · Уровень {displayLevel}
              </h3>
            </div>
            <div className="atlas-xp-delta" aria-live="polite">
              {!matchedOp && attempt.character_operation_id
                ? <span className="xp-pending-badge">Начисляем XP…</span>
                : matchedOp && matchedOp.delta > 0
                  ? <strong className="xp-gain">+{displayXp} XP</strong>
                  : matchedOp && matchedOp.delta < 0
                    ? <strong className="xp-adjust">{matchedOp.delta} XP</strong>
                    : <span className="muted">0 XP</span>}
            </div>
          </div>

          <div className="atlas-xp-breakdown">
            <div>
              <span>База подхода (уровень {breakdown.difficulty})</span>
              <strong>{breakdown.base_xp} XP</strong>
            </div>
            {breakdown.is_note_bonus ? (
              <div>
                <span>Разбор ошибки с заметкой</span>
                <strong className="xp-mult">{formatMult(breakdown.verdict_mult ?? 0)}</strong>
              </div>
            ) : (
              <>
                <div>
                  <span>Вердикт ({verdictLabelsSummary || 'решено'})</span>
                  <strong className="xp-mult">{formatMult(breakdown.verdict_mult ?? 0)}</strong>
                </div>
                <div>
                  <span>Самостоятельность ({SUPPORT_LABELS[effectiveSupport] || effectiveSupport})</span>
                  <strong className="xp-mult">{formatMult(breakdown.support_mult ?? 1)}</strong>
                </div>
              </>
            )}
            <div className="xp-breakdown-total">
              <span>Расчёт подхода</span>
              <strong>{breakdown.primary_candidate_xp} XP</strong>
            </div>
            {matchedOp && breakdown.mode === 'repeat' && (
              <div className="xp-breakdown-note">
                <span>Закрепление через паузу (повтор по плану)</span>
                <strong className="xp-mult">+{breakdown.repeat_award} XP</strong>
              </div>
            )}
            {matchedOp && breakdown.mode === 'improvement' && (
              <div className="xp-breakdown-note">
                <span>Улучшение лучшего результата ({breakdown.previous_best} → {breakdown.new_best} XP)</span>
                <strong className="xp-mult">+{breakdown.applied_delta} XP</strong>
              </div>
            )}
            {matchedOp && breakdown.mode === 'already_credited' && (
              <div className="xp-breakdown-note">
                <span>Лучший результат по этой задаче уже учтён ({breakdown.previous_best} XP)</span>
                <span>+0 XP</span>
              </div>
            )}
            {breakdown.mode === 'note_required' && (
              <div className="xp-breakdown-note">
                <span>Заметка или правило ошибки даст +{Math.floor((breakdown.base_xp ?? 8) * 3.5)} XP</span>
                <span>0 XP</span>
              </div>
            )}
          </div>

          {showLevelBanner && (
            <div className="atlas-levelup-banner" role="status">
              <Emblem name="star"/>
              <div>
                <strong>Новый уровень · {endMetrics.level}</strong>
                {rankedUp && afterSummary?.rank?.name && <span>Новый ранг: {afterSummary.rank.name}</span>}
              </div>
            </div>
          )}

          <div className="atlas-xp-meter">
            <div className="atlas-xp-track">
              <div className="atlas-xp-fill" style={{width: `${Math.max(0, Math.min(100, barPct))}%`}}/>
            </div>
            <div className="atlas-xp-numbers">
              <span>Ур. {displayLevel}</span>
              <span>
                {endMetrics.level >= 60 ? 'Хроники' : `${endMetrics.value} / ${endMetrics.max} XP`}
              </span>
            </div>
          </div>

          {unlockedItems.length > 0 && (
            <div className="atlas-unlocked-list">
              {unlockedItems.map(item => (
                <div className="atlas-unlocked-item" key={item.id}>
                  {item.icon_path ? <img src={item.icon_path} alt=""/> : <Emblem name="collection"/>}
                  <div>
                    <small>Открыта награда</small>
                    <strong>{item.name}</strong>
                  </div>
                  {item.slot && (
                    <button type="button" className="text-button" onClick={() => onOpenInventory(item.slot)}>
                      Надеть →
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {afterSummary?.next_reward && (
            <p className="atlas-next-milestone">
              Следующий рубеж: <strong>{afterSummary.next_reward.name}</strong>
            </p>
          )}
        </div>
      </div>
    )}

    <div className="button-row reward-action-row">
      {onStartNext && (
        <button className="primary" disabled={busy} onClick={onStartNext}>
          {nextDaily?.problem ? `Следующая задача · ${nextDaily.problem.id} →` : 'Следующая задача из ленты →'}
        </button>
      )}
      {nextHarder?.available && nextHarder.problem && (
        <button className={onStartNext ? '' : 'primary'} disabled={busy} onClick={() => onStartHarder(nextHarder.problem!)}>
          Попробовать сложнее (уровень {nextHarder.problem.level}) →
        </button>
      )}
      <button onClick={onToday}>Вернуться к плану</button>
      <button className="text-button" onClick={onCorrect}>Исправить самооценку</button>
    </div>
  </section>;
}
