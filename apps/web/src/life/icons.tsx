// Мелкие иконки Жизни: SVG вместо шрифтовых глифов (↻ из шрифта сидит не по центру и разной толщины на разных системах).

/** Круговая стрелка «другой вариант». */
export function RefreshIcon({size = 14}: {size?: number}) {
  return (
    <svg className="life-icon" width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M13.2 8a5.2 5.2 0 1 1-1.52-3.68" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.4 1.9v2.9H9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
