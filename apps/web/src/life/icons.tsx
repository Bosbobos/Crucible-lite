// Мелкие иконки Жизни: SVG вместо шрифтовых глифов (↻ из шрифта сидит не по центру и разной толщины на разных системах).

/** Круговая стрелка «другой вариант». */
export function RefreshIcon({size = 14}: {size?: number}) {
  // дуга и наконечник — одна линия: стрелка выходит из конца дуги, а не висит рядом
  return (
    <svg className="life-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 12a8.5 8.5 0 1 1-2.49-6.01L20.5 8.5" />
      <path d="M20.5 3.5v5h-5" />
    </svg>
  );
}
