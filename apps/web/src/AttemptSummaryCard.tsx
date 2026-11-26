import {useEffect, useState} from 'react';
import {Emblem} from './Emblem';
import {SUPPORT_LABELS, VERDICT_LABELS, deriveObservedSupport} from './Workspace';

type Obj = Record<string, any>;

const BASE_XP: Record<string, number> = {A: 50, B: 80, C: 120};
const SUPPORT_PCT: Record<string, number> = {closed_book: 100, with_theory: 85, with_hint: 70, saw_solution: 0};
const VERDICT_PCT: Record<string, number> = {correct: 100, minor_gap: 85, partial: 45, incorrect: 0, reviewed: 0, unfinished: 0};

function levelThreshold(level: number): number {
  return 100 * (level - 1) + 8 * (level - 1) * (level - 2);
}

function levelMetrics(summary: Obj | null | undefined): {level: number; value: number; max: number; pct: number} {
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

export function AttemptSummaryCard({
  attempt,
  skillState,
  pending,
  beforeSummary,
  afterSummary,
  opResult,
  catalogItems,
  rpgVisible,
  nextHarder,
  busy,
  onToday,
  onCorrect,
  onStartHarder,
  onOpenInventory,
}: {
  attempt: Obj;
  skillState?: Obj | null;
  pending: boolean;
  beforeSummary?: Obj | null;
  afterSummary?: Obj | null;
  opResult?: {correlation: string; status: string; delta: number; items: string[]} | null;
  catalogItems: Obj[];
  rpgVisible: boolean;
  nextHarder?: Obj | null;
  busy: boolean;
  onToday: () => void;
  onCorrect: () => void;
  onStartHarder: (problem: Obj) => void;
  onOpenInventory: (slot?: string) => void;
}) {
  const effectiveSupport = attempt.effective_support || deriveObservedSupport(attempt.help);
  const parts: Obj[] = attempt.part_outcomes || [];
  const level = attempt.problem?.level || 'B';
  const baseXp = BASE_XP[level] ?? 80;
  const supportPct = SUPPORT_PCT[effectiveSupport] ?? 100;
  const hasNote = !!(attempt.reflection?.trim() || attempt.error_tag || attempt.error_rule?.trim());
  const matchedOp = opResult && attempt.character_operation_id === opResult.correlation ? opResult : null;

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
    const duration = 560;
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
      timers.push(window.setTimeout(() => setBarPct(100), 60));
      timers.push(window.setTimeout(() => {
        setShowLevelBanner(true);
        setDisplayLevel(endMetrics.level);
        setBarPct(0);
      }, 540));
      timers.push(window.setTimeout(() => setBarPct(endMetrics.pct), 620));
    } else {
      setBarPct(startMetrics.pct);
      timers.push(window.setTimeout(() => setBarPct(endMetrics.pct), 60));
    }

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(window.clearTimeout);
    };
  }, [attempt.id, attempt.revision, matchedOp?.correlation, matchedOp?.delta, endMetrics.level, endMetrics.pct, startMetrics.level, startMetrics.pct, leveledUp]);

  const unlockedItems = (matchedOp?.items || []).map(
    id => catalogItems.find(item => item.id === id) || {id, name: id, requirement_text: 'Новое достижение'},
  );
  const verdictLabelsSummary = parts.map(p => VERDICT_LABELS[p.verdict] || p.outcome).join(' · ');
  const anyErrorNoteXp = parts.some(p => ['incorrect', 'reviewed'].includes(p.verdict || p.outcome)) && hasNote;
  const avgVerdictPct = parts.length
    ? Math.round(parts.reduce((sum, p) => sum + (VERDICT_PCT[p.verdict || 'correct'] ?? 100), 0) / parts.length)
    : 100;

  return <section className="card success atlas-reward-breakdown" aria-label="Итоги проверки">
    <div className="reward-breakdown-head">
      <div>
        <span className="eyebrow">Самопроверка завершена</span>
        <h2>Попытка сохранена</h2>
      </div>
      <div className="reward-outcome-pills">
        <span className="reward-pill">{SUPPORT_LABELS[effectiveSupport] || effectiveSupport}</span>
        {attempt.support_override_mode && <span className="reward-pill muted-pill">Оверрайд: {attempt.support_override_mode}</span>}
        <span className="reward-pill">{verdictLabelsSummary}</span>
      </div>
    </div>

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
      <div className={'atlas-xp-panel' + (showLevelBanner ? ' level-up-active' : '')}>
        <div className="atlas-xp-header">
          <div>
            <span className="eyebrow">Путь в Белом Атласе</span>
            <h3>
              {afterSummary?.rank?.name || beforeSummary?.rank?.name} · Уровень {displayLevel}
            </h3>
          </div>
          <div className="atlas-xp-delta" aria-live="polite">
            {!matchedOp && attempt.character_operation_id
              ? <span className="muted">Начисляем XP…</span>
              : matchedOp && matchedOp.delta > 0
                ? <strong className="xp-gain">+{displayXp} XP</strong>
                : matchedOp && matchedOp.delta < 0
                  ? <strong className="xp-adjust">{matchedOp.delta} XP</strong>
                  : <span className="muted">{attempt.problem?.reward_metadata ? '0 XP (повтор / уже учтено)' : 'Вне зачёта XP'}</span>}
          </div>
        </div>

        <div className="atlas-xp-breakdown">
          <div><span>База за уровень {level}</span><span>{baseXp} XP</span></div>
          <div><span>Опора ({SUPPORT_LABELS[effectiveSupport]})</span><span>×{supportPct}%</span></div>
          <div>
            <span>{anyErrorNoteXp ? 'Разбор ошибки с заметкой' : 'Вердикт решения'}</span>
            <span>{anyErrorNoteXp ? '35% базы' : `×${avgVerdictPct}%`}</span>
          </div>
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
    )}

    <div className="button-row">
      <button onClick={onToday}>Вернуться к плану</button>
      <button onClick={onCorrect}>Исправить самооценку</button>
      {nextHarder?.available && nextHarder.problem && (
        <button className="primary" disabled={busy} onClick={() => onStartHarder(nextHarder.problem)}>
          Попробовать сложнее (уровень {nextHarder.problem.level}) →
        </button>
      )}
    </div>
  </section>;
}
