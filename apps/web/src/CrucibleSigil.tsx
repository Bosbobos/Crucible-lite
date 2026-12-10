import { useId } from 'react';

/*
 * Знак Crucible — «Ночной сигил» (решение 2026-12-11, макет docs/crucible/design/mockups/logo.html, вариант 3·4):
 * ромб тёмно-бирюзовой ночи с тонким золотым кантом, внутри — гранёная восьмилучевая звезда-роза.
 * Та же геометрия — в apps/web/public/favicon.svg.
 */
const OUTER: [number, number][] = [[32, 9], [48, 16], [55, 32], [48, 48], [32, 55], [16, 48], [9, 32], [16, 16]];
const INNER: [number, number][] = [[36.2, 22.8], [41.2, 27.8], [41.2, 36.2], [36.2, 41.2], [27.8, 41.2], [22.8, 36.2], [22.8, 27.8], [27.8, 22.8]];
const pt = ([x, y]: [number, number]) => `${x},${y}`;
// Луч — две грани: светлая (против часовой) и тёмная. Длинные лучи (по осям) рисуются поверх коротких.
const RAYS = [1, 3, 5, 7, 0, 2, 4, 6].map(i => ({
  long: i % 2 === 0,
  light: `32,32 ${pt(INNER[(i + 7) % 8])} ${pt(OUTER[i])}`,
  dark: `32,32 ${pt(OUTER[i])} ${pt(INNER[i])}`,
}));
const STAR = `M${OUTER.flatMap((p, i) => [pt(p), pt(INNER[i])]).join(' L')} Z`;

export function CrucibleSigil() {
  const night = useId();
  return <svg className="crucible-sigil" viewBox="0 0 64 64" aria-hidden="true">
    <defs><linearGradient id={night} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#314855"/><stop offset="1" stopColor="#1E2F38"/>
    </linearGradient></defs>
    <path d="M32 2 L62 32 L32 62 L2 32 Z" fill={`url(#${night})`}/>
    <path d="M32 5.5 L58.5 32 L32 58.5 L5.5 32 Z" fill="none" stroke="#C8A55E" strokeOpacity=".6"/>
    <g transform="translate(32 32) scale(.78) translate(-32 -32)">
      {RAYS.map((r, k) => <g key={k}>
        <polygon points={r.light} fill={r.long ? '#F2DFAF' : '#E6CC8E'}/>
        <polygon points={r.dark} fill={r.long ? '#C49A4C' : '#A07A33'}/>
      </g>)}
      <path d={STAR} fill="none" stroke="#FFF7E2" strokeOpacity=".5" strokeWidth="1.15" strokeLinejoin="round"/>
      <circle cx="32" cy="32" r="3.6" fill="#1E2F38"/><circle cx="32" cy="32" r="1.5" fill="#F2DFAF"/>
    </g>
  </svg>;
}
