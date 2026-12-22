import type React from 'react';
import {MathText} from './MarkdownView';
import {discipline} from './disciplines';

import type {CatalogProblem} from './domainTypes';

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

function Hero() {
  return <div className="character-dashboard today-hero">
    <span className="today-hero-shadow" aria-hidden="true"/>
    <div className="today-hero-figure"><img src="/character/gallery/ARM-00.webp" alt="Паладин" style={{height: '100%', width: '100%', objectFit: 'contain'}}/></div>
  </div>;
}

export function TodayBanner({
  dateLabel,
  subtitle,
  hud,
  task,
  sections,
  busy,
  onTask,
  dayDone,
  onExtra,
}: {
  dateLabel: string;
  subtitle: string;
  hud: React.ReactNode;
  task: BannerTask | null;
  sections: Record<string, string>;
  busy: boolean;
  onTask: () => void;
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
      <div className="today-banner-sub"><p>{subtitle}</p></div>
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

    <Hero/>
  </section>;
}
