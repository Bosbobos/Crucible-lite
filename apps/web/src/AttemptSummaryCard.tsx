import {useEffect, useRef} from 'react';
import {summaryReveal} from './lib/motion/events';
import {SUPPORT_LABELS, VERDICT_LABELS, deriveObservedSupport} from './Workspace';

import type {Attempt, CatalogProblem} from './domainTypes';

/** Заголовок итогов по самооценке и по тому, какой помощью пользовался ученик. */
function summaryTitle(attempt: Attempt, support: string): string {
  const verdicts = (attempt.part_outcomes || []).map(p => p.verdict || '');
  const noted = !!(attempt.reflection?.trim() || attempt.error_tag || attempt.error_rule?.trim());
  if (verdicts.every(v => v === 'correct') && support === 'closed_book') return 'Отличная работа';
  if (verdicts.every(v => ['correct', 'minor_gap'].includes(v)) && ['closed_book', 'with_theory'].includes(support)) return 'Уверенный ход';
  if (!verdicts.some(v => ['incorrect', 'reviewed', 'unfinished'].includes(v)) || verdicts.includes('partial')) return 'Шаг вперёд';
  return noted ? 'Урок усвоен' : 'Разбор попытки';
}

function remainingLabel(n: number) {
  const word = n % 10 === 1 && n % 100 !== 11 ? 'задача' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'задачи' : 'задач';
  return `${n % 10 === 1 && n % 100 !== 11 ? 'осталась' : 'осталось'} ${n} ${word}`;
}

export function AttemptSummaryCard({attempt, justFinished, nextDaily, busy, onToday, onStartNext, dayProgress}: {
  attempt: Attempt;
  /** Попытку завершили только что: итоги проступают с анимацией. */
  justFinished: boolean;
  nextDaily?: {problem: CatalogProblem | null; label: string} | null;
  busy: boolean;
  onToday: () => void;
  onStartNext?: () => void;
  /** Контракты дня: сколько закрыто из плана. */
  dayProgress?: {closed: number; total: number} | null;
}) {
  const support = attempt.effective_support || deriveObservedSupport(attempt.help);
  const parts = attempt.part_outcomes || [];
  const counted = !parts.some(p => ['incorrect', 'reviewed', 'unfinished'].includes(p.verdict || ''));
  const cardRef = useRef<HTMLElement>(null);
  useEffect(() => {if (justFinished) summaryReveal(cardRef.current, counted);}, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <section ref={cardRef} className="card success atlas-reward-breakdown" aria-label="Итоги проверки">
    <div className="reward-breakdown-head">
      <div>
        <span className="eyebrow">✦ {attempt.problem?.id} · итоги</span>
        <h2>{summaryTitle(attempt, support)}</h2>
      </div>
      <div className="reward-outcome-pills">
        <span className="reward-pill">{SUPPORT_LABELS[support] || support}</span>
        <span className="reward-pill">{parts.map(p => VERDICT_LABELS[p.verdict || ''] || '').join(' · ')}</span>
      </div>
    </div>

    {dayProgress && dayProgress.total > 0 && <p className={'reward-day-progress' + (dayProgress.closed >= dayProgress.total ? ' is-complete' : '')}>
      {dayProgress.closed >= dayProgress.total
        ? <>✦ Контракты дня закрыты · {dayProgress.total} из {dayProgress.total}</>
        : <>Контракт {dayProgress.closed} из {dayProgress.total} закрыт · {remainingLabel(dayProgress.total - dayProgress.closed)}</>}
    </p>}

    <div className="button-row reward-action-row">
      {onStartNext && (
        <button className="primary" disabled={busy} onClick={onStartNext}>
          {nextDaily?.problem ? `Следующая задача · ${nextDaily.problem.id} →` : 'Следующая задача из ленты →'}
        </button>
      )}
      <button onClick={onToday}>Вернуться к плану</button>
    </div>
  </section>;
}
