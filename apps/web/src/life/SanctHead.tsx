import {parseIsoParts, pluralBookmarksRu} from './dayVisual';
import type {LifeSanctuaryData} from './types';

export type SanctTab = 'overview' | 'week' | 'month';

/** Приглашение сегодняшнего дня (LIFE-07/08): подпись главной кнопки и подсказка зависят от времени суток и печати. */
export function todayAction(data: LifeSanctuaryData | null) {
  const parts = data ? parseIsoParts(data.today_date) : null;
  const state = data?.today;
  const bm = state?.bookmarks_count || 0;
  if (!data || !parts || !state) return {hint: '', label: 'Открыть сегодняшний лист', readOnly: false};
  if (state.sealed_at) return {hint: `${parts.title} · Ещё одна страница твоей летописи`, label: 'Читать сегодняшний день', readOnly: true};
  if (data.time_of_day === 'morning') {
    return {hint: `${parts.title} ещё только начинается${bm ? ' · ' + pluralBookmarksRu(bm) : ''}`, label: 'Открыть сегодняшний лист', readOnly: false};
  }
  if (data.time_of_day === 'evening') {
    return {hint: `Чем запомнился сегодняшний день?${bm ? ' · ' + pluralBookmarksRu(bm) : ''}`, label: 'Собрать день', readOnly: false};
  }
  return {
    hint: bm ? `${parts.title} · ${pluralBookmarksRu(bm)}` : `${parts.title} · день продолжается`,
    label: bm ? 'Продолжить лист дня' : 'Открыть сегодняшний лист',
    readOnly: false,
  };
}

type Props = {
  tab: SanctTab;
  /** Дата по центру: сегодня, неделя или месяц — в зависимости от вкладки. */
  center: string;
  onPrev?: () => void;
  onNext?: () => void;
  onTab: (tab: SanctTab) => void;
  onMoment: () => void;
  onToday: () => void;
  todayLabel: string;
};

const TABS: [SanctTab, string][] = [['overview', 'Обзор'], ['week', 'Неделя'], ['month', 'Месяц']];

/**
 * Общая шапка Покоев для Обзора, Недели и Месяца: при переключении вкладок меняется только дата по центру,
 * а заголовок, вкладки и кнопки стоят на месте. Главная кнопка — у правого края, там же, где «Покои» на листе дня.
 */
export function SanctHead({tab, center, onPrev, onNext, onTab, onMoment, onToday, todayLabel}: Props) {
  return (
    <header className="life-head life-head-3">
      <div className="life-head-l">
        <h1 className="life-h1">Покои</h1>
        <nav className="life-portals" aria-label="Представления Покоев">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" className={`life-sp-tab ${tab === id ? 'on' : ''}`} aria-current={tab === id ? 'page' : undefined}
              onClick={() => tab !== id && onTab(id)}>
              {label}
            </button>
          ))}
        </nav>
      </div>

      <div className="life-head-c">
        {onPrev && <button type="button" className="life-period-nav" aria-label="Раньше" onClick={onPrev}>‹</button>}
        <span className="life-head-date">{center}</span>
        {(onPrev || onNext) && (
          <button type="button" className="life-period-nav" aria-label="Позже" disabled={!onNext} onClick={onNext}>›</button>
        )}
      </div>

      <div className="life-head-r">
        <button type="button" className="life-flag" onClick={onMoment} title="Быстрая закладка момента">◆ Момент</button>
        <button type="button" className="life-btn-main" onClick={onToday}>
          <span>✦</span>
          <span>{todayLabel}</span>
        </button>
      </div>
      <span className="life-jewel" aria-hidden="true" />
    </header>
  );
}
