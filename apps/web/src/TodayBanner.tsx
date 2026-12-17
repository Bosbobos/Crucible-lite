import type React from 'react';
import {MathText} from './MarkdownView';
import {CharacterCanvas} from './CharacterScene';
import type {CharacterState} from './Character';
import {rewardCriteria, rewardProgressShort} from './Character';
import {discipline} from './disciplines';

import type {CatalogProblem, CharacterSummary} from './domainTypes';

// Центры пилястр и арки на арте стены (координаты 2000×667, см. public/ui-v8/today-wall.webp).
const PILASTERS = [77, 330, 583, 834, 1084, 1338];
const BLUEPRINT = (() => {
  let pil = '', flutes = '', arch = '';
  PILASTERS.forEach((c, i) => {
    pil += `M${c - 28} 80V565M${c + 28} 80V565M${c - 44} 62H${c + 44}V80H${c - 44}ZM${c - 44} 565H${c + 44}V585H${c - 44}Z`;
    for (const d of [-16, -6, 6, 16]) flutes += `M${c + d} 92V552`;
    if (i < PILASTERS.length - 1) {
      const x1 = c + 54, x2 = PILASTERS[i + 1] - 54, r = (x2 - x1) / 2;
      arch += `M${x1} 585V215A${r} ${r} 0 0 1 ${x2} 215V585`;
    }
  });
  return {pil, flutes, arch};
})();

export type DayDone = {solved: number; clean: number; minutes: number; streak: number};

export type BannerTask = {
  kind: 'attempt' | 'next';
  state?: string;
  problem: CatalogProblem;
};

function levelXp(s: CharacterSummary) {
  const threshold = 100 * (s.level - 1) + 8 * (s.level - 1) * (s.level - 2);
  const max = s.next_level ? Math.max(1, s.next_level.total_xp - threshold) : 1;
  const value = s.next_level ? Math.max(0, Math.min(max, s.xp - threshold)) : 1;
  return {value, max};
}

function HeroInNiche({character, onOpen}: {character: CharacterState; onOpen: (opener: HTMLElement) => void}) {
  const {data} = character, s = data.summary;
  const ready = !!(data.loadout && data.catalog);
  // Фигура видна сразу: до ответа API — последний сохранённый кадр образа.
  const figure = <><span className="today-hero-shadow" aria-hidden="true"/><button type="button" className="today-hero-figure" aria-label="Открыть экипировку" disabled={!ready} onClick={e => onOpen(e.currentTarget)}>
    {data.loadout && data.catalog ? <CharacterCanvas revision={data.loadout.revision} slots={data.loadout.slots} items={data.catalog.items}/> : <CharacterCanvas/>}
  </button></>;
  if (!s) return <div className="character-dashboard today-hero">{figure}</div>;
  const xp = levelXp(s);
  const xpText = s.level === 60 ? 'Хроники' : `${xp.value} / ${xp.max} XP`;
  // Живой прогресс до следующей награды: условие из каталога, а не только название.
  const reward = data.catalog?.items.find(i => i.id === s.next_reward?.id) || s.next_reward;
  const goalProgress = reward ? rewardProgressShort(reward, s) : null;
  const goalTitle = reward ? `Следующая награда: ${s.next_reward?.name} — ${rewardCriteria(reward, s) || ''}` : undefined;
  return <div className="character-dashboard today-hero">
    {figure}
    <button type="button" className="today-hero-plaque" aria-label={`Открыть персонажа: ${s.rank.name}, уровень ${s.level}`} onClick={e => onOpen(e.currentTarget)}>
      <span className="v8-level-sigil" aria-hidden="true"><i/><b>{s.level}</b></span>
      <span className="today-hero-name">{s.rank.name}</span>
      <span className="xp-label"><strong className="sr-only">Уровень {s.level}</strong><span className="today-hero-xpbar" aria-hidden="true"><i style={{width: `${Math.round((xp.value / xp.max) * 100)}%`}}/></span><span>{xpText}</span></span>
      {s.next_reward?.name && <><span className="today-hero-sep" aria-hidden="true"/><span className="today-hero-goal" title={goalTitle}>{s.next_reward.name}{goalProgress && <small> · {goalProgress}</small>}</span></>}
    </button>
  </div>;
}

export function TodayBanner({
  dateLabel,
  subtitle,
  actions,
  hud,
  task,
  sections,
  busy,
  onTask,
  character,
  showHero,
  onOpenHero,
  dayDone,
  onExtra,
}: {
  dateLabel: string;
  subtitle: string;
  actions?: React.ReactNode;
  hud: React.ReactNode;
  task: BannerTask | null;
  sections: Record<string, string>;
  busy: boolean;
  onTask: () => void;
  character: CharacterState;
  showHero: boolean;
  onOpenHero: (opener: HTMLElement) => void;
  /** Все контракты закрыты: спокойная итоговая плашка вместо пустоты. */
  dayDone?: DayDone | null;
  onExtra?: () => void;
}) {
  const problem = task?.problem;
  const disc = discipline(problem?.section);
  const stateLabel = task?.kind === 'next' ? 'следующий контракт'
    : task?.state === 'verifying' ? 'на сверке'
    : task?.state === 'paused' ? 'на паузе' : 'в работе';
  const cta = task?.kind === 'next' ? 'Начать →' : task?.state === 'verifying' ? 'Завершить сверку →' : 'За стол →';

  return <section className="today-banner" aria-label="Сводка дня и персонаж">
    <img className="today-banner-wall" src="/ui-v8/today-wall.webp" alt="" aria-hidden="true"/>
    <div className="today-banner-paper" aria-hidden="true"/>
    <svg className="today-banner-blueprint" viewBox="0 0 2000 667" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 30H2000M0 52H2000M0 590H2000M0 640H2000"/>
      <path d={BLUEPRINT.pil}/>
      <path d={BLUEPRINT.arch} className="bp-faint"/>
      <path d={BLUEPRINT.flutes} className="bp-fainter"/>
    </svg>
    <svg className="today-banner-cut" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M100 0L0 100"/></svg>
    <span className="v8-corner tl" aria-hidden="true"/><span className="v8-corner tr light" aria-hidden="true"/>
    <span className="v8-corner bl" aria-hidden="true"/><span className="v8-corner br light" aria-hidden="true"/>

    <div className="today-banner-content">
      <div className="v8-eyebrow today-banner-date"><i aria-hidden="true"/>{dateLabel}<span aria-hidden="true"/></div>
      <h1>Сегодня</h1>
      <div className="today-banner-sub"><p>{subtitle}</p>{actions && <div className="today-banner-actions">{actions}</div>}</div>
      {hud}
      {problem && <div className={`today-task-plate disc-${disc.key}`} aria-label={task?.kind === 'next' ? 'Следующий контракт' : 'Текущая попытка'}>
        <span className="v8-corner-sm" aria-hidden="true"/>
        <div className="today-task-text">
          <span className="v8-eyebrow">✦ {sections[problem.section] || problem.section || 'Испытание'} · {problem.id} · {stateLabel}</span>
          <strong><MathText text={problem.title || problem.id} inline/></strong>
        </div>
        <button type="button" className="v8-primary" disabled={busy} onClick={onTask}>{cta}</button>
      </div>}
      {!problem && dayDone && <div className="today-task-plate is-complete" aria-label="Итог дня">
        <span className="v8-corner-sm" aria-hidden="true"/>
        <div className="today-task-text">
          <span className="v8-eyebrow">✦ Контракты дня закрыты</span>
          <strong>Решено {dayDone.solved}{dayDone.clean ? ` · чисто ${dayDone.clean}` : ''}{dayDone.minutes >= 1 ? ` · ${Math.round(dayDone.minutes)} мин` : ''}{dayDone.streak > 1 ? ` · серия ${dayDone.streak} дн` : ''}</strong>
        </div>
        {onExtra && <button type="button" className="v8-secondary" disabled={busy} onClick={onExtra}>Сверх плана →</button>}
      </div>}
    </div>

    {showHero && <HeroInNiche character={character} onOpen={onOpenHero}/>}
  </section>;
}
