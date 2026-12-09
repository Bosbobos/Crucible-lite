// Мотив дисциплины — водяной знак (docs/crucible/design/PRINCIPLES.md, «Мотивы дисциплин»).
// Иллюстрация предмета без учебного смысла: ни формул, ни конкретных примеров.
import {memo} from 'react';
import type {DisciplineKey} from './disciplines';

function rng(seed: number) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const f1 = (n: number) => n.toFixed(1);
const poly = (pts: number[][]) => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L');
function arrow(x1: number, y1: number, x2: number, y2: number, h = 6) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const l = [x2 - h * Math.cos(a - .45), y2 - h * Math.sin(a - .45)], r = [x2 - h * Math.cos(a + .45), y2 - h * Math.sin(a + .45)];
  return `M${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)} M${f1(l[0])} ${f1(l[1])} L${f1(x2)} ${f1(y2)} L${f1(r[0])} ${f1(r[1])}`;
}

const MOTIFS: Record<DisciplineKey, () => string> = {
  ca() { // кривая, касательная, штриховка
    const f = (x: number) => 210 - 0.0035 * (x - 24) ** 2, pts: number[][] = [];
    for (let x = 24; x <= 236; x += 4) pts.push([x, f(x)]);
    const x0 = 160, y0 = f(x0), k = -0.007 * (x0 - 24);
    let hatch = ''; for (let x = 52; x <= 132; x += 8) hatch += `M${x} 214 L${x} ${f1(f(x))} `;
    return `<path d="M10 214 H236 M24 228 V8"/><path d="${hatch}" stroke-width="1" opacity=".6"/>
      <path d="${poly(pts)}" stroke-width="2"/><path d="M${x0 - 70} ${f1(y0 - 70 * k)} L${x0 + 60} ${f1(y0 + 60 * k)}" stroke-dasharray="5 5"/>
      <circle cx="${x0}" cy="${f1(y0)}" r="4.5" fill="currentColor"/>`;
  },
  od() { // поле направлений и спиральная траектория
    let s = '';
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
      const x = 12 + i * 36, y = 12 + j * 36, dx = x - 120, dy = y - 120;
      let vx = -dy - .3 * dx, vy = dx - .3 * dy; const L = Math.hypot(vx, vy) || 1; vx = vx / L * 11; vy = vy / L * 11;
      s += arrow(x - vx, y - vy, x + vx, y + vy, 4) + ' ';
    }
    const tr: number[][] = []; for (let t = 0; t <= 4.2 * Math.PI; t += .08) { const r = 104 * Math.exp(-.2 * t); tr.push([120 + r * Math.cos(t), 120 + r * Math.sin(t)]); }
    return `<path d="${s}" stroke-width="1" opacity=".75"/><path d="${poly(tr)}" stroke-width="2"/><circle cx="120" cy="120" r="3.5" fill="currentColor"/>`;
  },
  la() { // косая решётка, базис, параллелограмм
    const O = [86, 150], e1 = [42, -14], e2 = [16, -40];
    const P = (i: number, j: number) => [O[0] + i * e1[0] + j * e2[0], O[1] + i * e1[1] + j * e2[1]];
    let g = '';
    for (let i = -6; i <= 6; i++) { const a = P(i, -7), b = P(i, 7); g += `M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])} `; }
    for (let j = -7; j <= 7; j++) { const a = P(-6, j), b = P(6, j); g += `M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])} `; }
    const A = P(1, 0), B = P(1, 1), C = P(0, 1);
    return `<path d="${g}" stroke-width=".9" opacity=".55"/>
      <path d="M${O} L${A} L${B} L${C} Z" fill="currentColor" fill-opacity=".14" stroke="none"/>
      <path d="${arrow(O[0], O[1], A[0], A[1], 8)} ${arrow(O[0], O[1], C[0], C[1], 8)}" stroke-width="2.2"/>
      <circle cx="${O[0]}" cy="${O[1]}" r="4" fill="currentColor"/>`;
  },
  pr() { // гистограмма под колоколом
    const f = (x: number) => 206 - 150 * Math.exp(-(((x - 120) / 38) ** 2) / 2), r = rng(7);
    let bars = '';
    for (let x = 24; x < 216; x += 16) { const h = (206 - f(x + 8)) * (0.82 + r() * 0.3); bars += `<rect x="${x + 1.5}" y="${f1(206 - h)}" width="13" height="${f1(h)}"/>`; }
    const pts: number[][] = []; for (let x = 6; x <= 234; x += 3) pts.push([x, f(x)]);
    return `<g stroke-width="1" opacity=".6">${bars}</g><path d="M6 206 H234"/><path d="${poly(pts)}" stroke-width="2"/>`;
  },
  ds() { // граф
    const V = [[42, 62], [118, 34], [196, 70], [70, 140], [150, 118], [208, 168], [104, 206], [30, 196]];
    const E = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 4], [2, 5], [4, 5], [3, 6], [5, 6], [6, 7], [3, 7], [1, 3]];
    return `<path d="${E.map(([i, j]) => `M${V[i]} L${V[j]}`).join(' ')}" stroke-width="1.4"/>
      ${V.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="${i === 4 ? 'currentColor' : 'var(--atlas-paper,#FFFDF8)'}" stroke-width="1.8"/>`).join('')}`;
  },
  al() { // двоичное дерево и массив
    const N = [[120, 30], [66, 84], [174, 84], [38, 140], [94, 140], [146, 140], [202, 140]];
    const E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
    let cells = ''; for (let i = 0; i < 8; i++) cells += `<rect x="${12 + i * 27}" y="186" width="27" height="27" ${i === 3 ? 'fill="currentColor" fill-opacity=".22"' : ''}/>`;
    return `<path d="${E.map(([i, j]) => `M${N[i]} L${N[j]}`).join(' ')}" stroke-width="1.4"/>
      ${N.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="12" fill="var(--atlas-paper,#FFFDF8)" stroke-width="1.8"/>`).join('')}
      <g stroke-width="1.4">${cells}</g>`;
  },
  ml() { // два класса точек и граница
    const r = rng(11), g = () => (r() + r() + r() - 1.5) * 1.6;
    let A = '', B = '';
    for (let i = 0; i < 18; i++) { const x = 72 + g() * 30, y = 162 + g() * 28; A += `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.5"/>`; }
    for (let i = 0; i < 18; i++) { const x = 166 + g() * 30, y = 76 + g() * 28; B += `M${f1(x - 4)} ${f1(y - 4)} L${f1(x + 4)} ${f1(y + 4)} M${f1(x + 4)} ${f1(y - 4)} L${f1(x - 4)} ${f1(y + 4)} `; }
    return `<path d="M6 30 C 70 60, 110 110, 140 150 S 200 214, 236 226" stroke-width="2" stroke-dasharray="7 5"/>
      <g stroke-width="1.6">${A}</g><path d="${B}" stroke-width="1.6"/>`;
  },
};

const cache = new Map<DisciplineKey, string>();
function motifSvg(key: DisciplineKey) {
  let svg = cache.get(key);
  if (!svg) {
    svg = `<svg viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true" focusable="false">${MOTIFS[key]()}</svg>`;
    cache.set(key, svg);
  }
  return svg;
}

/** Водяной знак мотива: SVG собирается из констант, пользовательских данных в нём нет. */
export const DisciplineMotif = memo(function DisciplineMotif({discipline, className = ''}: {discipline: DisciplineKey; className?: string}) {
  return <span className={'discipline-mark ' + className} aria-hidden="true" dangerouslySetInnerHTML={{__html: motifSvg(discipline)}}/>;
});
