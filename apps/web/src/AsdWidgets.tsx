import {useEffect, useMemo, useState} from 'react';
import {MathText} from './MarkdownView';

export type AsdWidgetData = {
  type: string;
  title?: string;
  summary?: string;
  steps?: AsdTraceStep[];
  /** threshold-classifier-lab: объекты со score и истинным классом — данные берутся из источника */
  objects?: ThresholdObject[];
  /** threshold-classifier-lab: пороги, разобранные в источнике (кнопки быстрого выбора) */
  presets?: number[];
  threshold?: number;
  eyebrow?: string;
};

type ThresholdObject = {id: string | number; score: number; label: 0 | 1};

type AsdTraceStep = {
  label: string;
  cells: Array<number | string>;
  active?: number[];
  done?: number[];
  note?: string;
};

type ShellProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

function WidgetShell({eyebrow, title, subtitle, children}: ShellProps) {
  return (
    <section className="asd-widget theory-interactive desk-frame" data-theory-ui="true" aria-label={title}>
      <header className="asd-widget-head theory-interactive-head">
        <span className="asd-widget-eyebrow">{eyebrow}</span>
        <h4 className="asd-widget-title"><span className="theory-interactive-mark" aria-hidden="true">✦</span><MathText text={title} inline/></h4>
        {subtitle && <p className="asd-widget-subtitle"><MathText text={subtitle} inline/></p>}
      </header>
      <div className="asd-widget-body">{children}</div>
    </section>
  );
}

type PlotArea = {left: number; top: number; right: number; bottom: number};
type PlotTick = {position: number; label: string};

function PlotAxes({area, horizontal, vertical}: {area: PlotArea; horizontal: PlotTick[]; vertical: PlotTick[]}) {
  const {left, top, right, bottom} = area;
  return <g className="asd-plot-axes">
    {vertical.map(({position, label}) => <g key={position}>
      {position < bottom && <line x1={left} y1={position} x2={right} y2={position} stroke="var(--scene-grid)" strokeDasharray="2 3"/>}
      <text x={left - 7} y={position + 4} textAnchor="end">{label}</text>
    </g>)}
    <path d={`M${left} ${top} V${bottom} H${right}`} fill="none" stroke="var(--scene-axis)"/>
    {horizontal.map(({position, label}) => <g key={position}>
      <line x1={position} y1={bottom} x2={position} y2={bottom + 4} stroke="var(--scene-axis)"/>
      <text x={position} y={bottom + 17} textAnchor="middle">{label}</text>
    </g>)}
  </g>;
}

function plotTicks(values: number[], positionOf: (value: number) => number): PlotTick[] {
  return values.map(value => ({
    position: positionOf(value),
    label: value.toLocaleString('ru-RU', {notation: 'compact', maximumFractionDigits: 1}),
  }));
}

function inputTicks(max: number): number[] {
  return [1, ...[0.25, 0.5, 0.75, 1].map(fraction => Math.round(max * fraction))];
}

// ---------------------------------------------------------------------------
// 1. Big O Explorer (Неделя 1, Глава 3)
// ---------------------------------------------------------------------------
type BigOPreset = {
  id: string;
  label: string;
  formulaTex: string;
  defaultC: number;
  defaultN0: number;
  nMax: number;
  f: (n: number) => number;
  g: (n: number) => number;
};

const BIG_O_PRESETS: BigOPreset[] = [
  {
    id: 'quad',
    label: 'n² + 2n + 1 vs n²',
    formulaTex: '$f(n) = n^2 + 2n + 1,\\quad g(n) = n^2$',
    defaultC: 4,
    defaultN0: 1,
    nMax: 12,
    f: n => n * n + 2 * n + 1,
    g: n => n * n,
  },
  {
    id: 'lin1',
    label: '6 + 3n vs n',
    formulaTex: '$f(n) = 6 + 3n,\\quad g(n) = n$',
    defaultC: 4,
    defaultN0: 6,
    nMax: 18,
    f: n => 6 + 3 * n,
    g: n => n,
  },
  {
    id: 'nlogn',
    label: '0.1·n·log₂n vs 5n',
    formulaTex: '$f_A(n) = 0.1\\,n\\log_2 n,\\quad f_B(n) = 5n$',
    defaultC: 1,
    defaultN0: 2,
    nMax: 128,
    f: n => 0.1 * n * Math.log2(Math.max(1, n)),
    g: n => 5 * n,
  },
  {
    id: 'cubic_dom',
    label: 'n² + 50n vs n²',
    formulaTex: '$f(n) = n^2 + 50n,\\quad g(n) = n^2$',
    defaultC: 2,
    defaultN0: 50,
    nMax: 80,
    f: n => n * n + 50 * n,
    g: n => n * n,
  },
];

function BigOExplorer({title}: {title?: string}) {
  const [presetId, setPresetId] = useState(BIG_O_PRESETS[0].id);
  const preset = BIG_O_PRESETS.find(p => p.id === presetId) || BIG_O_PRESETS[0];
  const [cVal, setCVal] = useState(preset.defaultC);
  const [n0, setN0] = useState(preset.defaultN0);

  function selectPreset(next: BigOPreset) {
    setPresetId(next.id);
    setCVal(next.defaultC);
    setN0(next.defaultN0);
  }

  const analysis = useMemo(() => {
    const pts: {n: number; f: number; cg: number; ok: boolean}[] = [];
    let allHold = true;
    let firstFail: number | null = null;
    for (let n = 1; n <= preset.nMax; n += 1) {
      const fv = preset.f(n);
      const cgv = cVal * preset.g(n);
      const ok = fv <= cgv + 1e-9;
      if (n > n0 && !ok) {
        allHold = false;
        if (firstFail === null) firstFail = n;
      }
      pts.push({n, f: fv, cg: cgv, ok});
    }
    const maxY = Math.max(1, ...pts.map(p => Math.max(p.f, p.cg)));
    return {pts, allHold, firstFail, maxY};
  }, [preset, cVal, n0]);

  const W = 560, H = 220, PAD_L = 60, PAD_R = 16, PAD_T = 16, PAD_B = 28;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const xOf = (n: number) => PAD_L + ((n - 1) / Math.max(1, preset.nMax - 1)) * plotW;
  const yOf = (y: number) => PAD_T + plotH - (y / analysis.maxY) * plotH;

  const pathF = analysis.pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.n).toFixed(1)},${yOf(p.f).toFixed(1)}`).join(' ');
  const pathCG = analysis.pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.n).toFixed(1)},${yOf(p.cg).toFixed(1)}`).join(' ');
  const xN0 = xOf(Math.min(preset.nMax, Math.max(1, n0)));

  return (
    <WidgetShell
      eyebrow="Интерактивная схема · Big O"
      title={title || 'Геометрический смысл $f(n) = O(g(n))$'}
      subtitle={'Подберите константу $C$ и порог $n_0$, чтобы кривая $C \\cdot g(n)$ мажорировала $f(n)$ при всех $n > n_0$.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Пары функций">
            {BIG_O_PRESETS.map(p => (
              <button key={p.id} type="button" className="asd-pill" aria-pressed={p.id === preset.id} onClick={() => selectPreset(p)}>
                {p.label}
              </button>
            ))}
          </div>

          <div className="asd-controls-grid">
            <label className="asd-slider">
              <span>Множитель C = <strong>{cVal.toFixed(1)}</strong></span>
              <input type="range" min={0.5} max={8} step={0.5} value={cVal} onChange={e => setCVal(Number(e.target.value))}/>
            </label>
            <label className="asd-slider">
              <span>Порог n₀ = <strong>{n0}</strong></span>
              <input type="range" min={1} max={Math.max(2, Math.floor(preset.nMax * 0.75))} step={1} value={n0} onChange={e => setN0(Number(e.target.value))}/>
            </label>
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="asd-formula-banner">
            <MathText text={preset.formulaTex} inline/>
          </div>
          <div className="asd-plot">
            <div className="asd-plot-legend">
              <span><i className="asd-series-key" aria-hidden="true"/> f(n)</span>
              <span><i className="asd-series-key is-reference" aria-hidden="true"/> C·g(n)</span>
            </div>
            <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="График мажорирования f(n) функцией C*g(n)">
              <PlotAxes area={{left: PAD_L, top: PAD_T, right: W - PAD_R, bottom: PAD_T + plotH}}
                horizontal={plotTicks(inputTicks(preset.nMax), xOf)}
                vertical={plotTicks([0, .25, .5, .75, 1].map(fraction => analysis.maxY * fraction), yOf)}/>
              <line x1={xN0} y1={PAD_T} x2={xN0} y2={PAD_T + plotH} stroke="var(--scene-marker)" strokeDasharray="4 4" strokeWidth={1.5}/>
              <text x={xN0 + 4} y={PAD_T + 12} fontSize={11} fill="var(--scene-marker)">n₀ = {n0}</text>
              <path d={pathF} fill="none" stroke="var(--atlas-la)" strokeWidth={2.5}/>
              <path d={pathCG} fill="none" stroke="var(--atlas-od)" strokeWidth={2.5} strokeDasharray="6 3"/>
            </svg>
          </div>
        </div>
      </div>

      <div className={'asd-verdict ' + (analysis.allHold ? 'is-ok' : 'is-warn')}>
        {analysis.allHold
          ? `На диапазоне n ∈ (${n0}, ${preset.nMax}] условие f(n) ≤ ${cVal.toFixed(1)}·g(n) выполняется всюду.`
          : `Нарушение неравенства при n = ${analysis.firstFail}: f(${analysis.firstFail}) = ${preset.f(analysis.firstFail!).toFixed(1)} > ${(cVal * preset.g(analysis.firstFail!)).toFixed(1)}. Увеличьте C или n₀.`}
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 2. Nested Loop Grid (Неделя 1, Глава 3, Рис. 3)
// ---------------------------------------------------------------------------
function NestedLoopGrid({title}: {title?: string}) {
  const [n, setN] = useState(6);
  const [triangular, setTriangular] = useState(true);
  const [hovered, setHovered] = useState<{i: number; j: number} | null>(null);

  const count = triangular ? (n * (n + 1)) / 2 : n * n;
  const full = n * n;

  return (
    <WidgetShell
      eyebrow="Визуализация вложенных циклов"
      title={title || 'Полный квадрат N² против треугольника range(i, N)'}
      subtitle="Сравните число вызовов foo() в двух вариантах вложенного цикла: оба дают $O(N^2)$, но отличаются вдвое."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Вариант цикла">
            <button type="button" className="asd-pill" aria-pressed={!triangular} onClick={() => setTriangular(false)}>
              for j in range(N) · N²
            </button>
            <button type="button" className="asd-pill" aria-pressed={triangular} onClick={() => setTriangular(true)}>
              for j in range(i, N) · N(N+1)/2
            </button>
          </div>

          <label className="asd-slider">
            <span>Размер N = <strong>{n}</strong></span>
            <input type="range" min={2} max={10} step={1} value={n} onChange={e => setN(Number(e.target.value))}/>
          </label>
        </div>
        <div className="theory-spread-content">
          <div className="asd-grid-wrap">
            <div className="asd-matrix" style={{gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`}}>
              {Array.from({length: n * n}, (_, idx) => {
                const i = Math.floor(idx / n);
                const j = idx % n;
                const active = !triangular || j >= i;
                const isHover = hovered?.i === i && hovered?.j === j;
                return (
                  <button
                    key={`${i}-${j}`}
                    type="button"
                    className={'asd-cell' + (active ? ' is-active' : ' is-skip') + (isHover ? ' is-hover' : '')}
                    onMouseEnter={() => setHovered({i, j})}
                    onFocus={() => setHovered({i, j})}
                    onMouseLeave={() => setHovered(null)}
                    aria-label={`i=${i}, j=${j}, ${active ? 'выполняется' : 'пропущено'}`}
                  >
                    {active ? `${i},${j}` : '·'}
                  </button>
                );
              })}
            </div>
            <div className="asd-metrics">
              <div className="asd-metric-card">
                <small>Выполнено итераций</small>
                <strong>{count} из {full}</strong>
              </div>
              <div className="asd-metric-card">
                <small>Доля от квадрата</small>
                <strong>{Math.round((count / full) * 100)}%</strong>
              </div>
              <div className="asd-metric-card">
                <small>Текущая пара</small>
                <strong>{hovered ? `(i=${hovered.i}, j=${hovered.j})` : 'Наведите на клетку'}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 3. Binary vs Linear Race (Неделя 1, Глава 4)
// ---------------------------------------------------------------------------
const BIN_ARRAY = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];

type BinStep = {left: number; right: number; mid: number; note: string; found: boolean};

function buildBinarySteps(arr: number[], target: number): BinStep[] {
  const steps: BinStep[] = [];
  let l = 0, r = arr.length - 1;
  while (l <= r) {
    const mid = Math.floor((l + r) / 2);
    const v = arr[mid];
    if (v === target) {
      steps.push({left: l, right: r, mid, note: `arr[${mid}] = ${v} == ${target}. Элемент найден!`, found: true});
      break;
    }
    if (v < target) {
      steps.push({left: l, right: r, mid, note: `arr[${mid}] = ${v} < ${target} → отбрасываем левую половину [${l}..${mid}].`, found: false});
      l = mid + 1;
    } else {
      steps.push({left: l, right: r, mid, note: `arr[${mid}] = ${v} > ${target} → отбрасываем правую половину [${mid}..${r}].`, found: false});
      r = mid - 1;
    }
  }
  if (!steps.length || (!steps[steps.length - 1].found && l > r)) {
    steps.push({left: l, right: r, mid: -1, note: `Границы сомкнулись (L=${l} > R=${r}). Числа ${target} нет в массиве.`, found: false});
  }
  return steps;
}

function BinaryVsLinearRace({title}: {title?: string}) {
  const [target, setTarget] = useState(23);
  const [stepIdx, setStepIdx] = useState(0);

  const steps = useMemo(() => buildBinarySteps(BIN_ARRAY, target), [target]);
  const cur = steps[Math.min(stepIdx, steps.length - 1)];
  const linearChecks = useMemo(() => {
    const idx = BIN_ARRAY.indexOf(target);
    return idx >= 0 ? idx + 1 : BIN_ARRAY.length;
  }, [target]);

  function pickTarget(next: number) {
    setTarget(next);
    setStepIdx(0);
  }

  return (
    <WidgetShell
      eyebrow="Гонка алгоритмов · O(log n) vs O(n)"
      title={title || 'Двоичный поиск на массиве из лонгрида'}
      subtitle={'Кликните на любой элемент или выберите отсутствующее число, чтобы проследить шаги $L$, $\\text{mid}$, $R$.'}
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Что искать">
            {[23, 2, 91, 40].map(v => (
              <button key={v} type="button" className="asd-pill" aria-pressed={target === v} onClick={() => pickTarget(v)}>
                Искать {v}{BIN_ARRAY.includes(v) ? '' : ' (нет)'}
              </button>
            ))}
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="asd-array-strip">
            {BIN_ARRAY.map((val, idx) => {
              const inRange = idx >= cur.left && idx <= cur.right;
              const isMid = idx === cur.mid;
              return (
                <button
                  key={val}
                  type="button"
                  className={
                    'asd-arr-item' +
                    (isMid ? (cur.found ? ' is-found' : ' is-mid') : '') +
                    (!inRange ? ' is-eliminated' : '')
                  }
                  onClick={() => pickTarget(val)}
                >
                  <small>[{idx}]</small>
                  <strong>{val}</strong>
                  <span className="asd-ptr">
                    {idx === cur.left && idx === cur.right ? 'L,R' : idx === cur.left ? 'L' : idx === cur.right ? 'R' : isMid ? 'mid' : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="asd-toolbar asd-steps" role="group" aria-label="Управление шагами">
            <button type="button" className="asd-pill" disabled={stepIdx <= 0} onClick={() => setStepIdx(s => Math.max(0, s - 1))}>← Шаг назад</button>
            <button type="button" className="asd-action" disabled={stepIdx >= steps.length - 1} onClick={() => setStepIdx(s => Math.min(steps.length - 1, s + 1))}>Шаг вперёд →</button>
            <button type="button" className="asd-pill" onClick={() => setStepIdx(0)}>Сброс</button>
            <span className="asd-step-counter">
              Шаг {stepIdx + 1} из {steps.length} · Бинарных проверок: <strong>{cur.mid >= 0 ? stepIdx + 1 : steps.length - 1}</strong> · Линейных: <strong>{linearChecks}</strong>
            </span>
          </div>
        </div>
      </div>

      <div className={'asd-verdict ' + (cur.found ? 'is-ok' : 'is-neutral')}>{cur.note}</div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 4. Complexity Growth Lab (Неделя 1, Глава 5)
// ---------------------------------------------------------------------------
type CurveDef = {id: string; label: string; color: string; fn: (n: number) => number};

const CURVES: CurveDef[] = [
  {id: 'const', label: 'O(1)', color: 'var(--atlas-od)', fn: () => 1},
  {id: 'log', label: 'O(log n)', color: 'var(--atlas-ca)', fn: n => Math.log2(Math.max(1, n))},
  {id: 'lin', label: 'O(n)', color: 'var(--atlas-la)', fn: n => n},
  {id: 'nlogn', label: 'O(n log n)', color: 'var(--atlas-pr)', fn: n => n * Math.log2(Math.max(1, n))},
  {id: 'quad', label: 'O(n²)', color: 'var(--atlas-pending)', fn: n => n * n},
  {id: 'exp', label: 'O(2ⁿ)', color: 'var(--atlas-ds)', fn: n => (n <= 30 ? Math.pow(2, n) : Infinity)},
];

function formatDuration(ops: number): string {
  if (!Number.isFinite(ops) || ops > 1e18) return '> 10⁹ лет';
  const sec = ops / 1_000_000;
  if (sec < 1e-3) return `${(sec * 1e6).toFixed(1)} мкс`;
  if (sec < 1) return `${(sec * 1e3).toFixed(2)} мс`;
  if (sec < 60) return `${sec.toFixed(2)} сек`;
  const min = sec / 60;
  if (min < 60) return `${min.toFixed(1)} мин`;
  const hr = min / 60;
  if (hr < 24) return `${hr.toFixed(1)} ч`;
  const days = hr / 24;
  if (days < 365) return `${days.toFixed(1)} дн`;
  return `${(days / 365).toFixed(1)} лет`;
}

function ComplexityGrowthLab({title}: {title?: string}) {
  const [n, setN] = useState(20);
  const [logScale, setLogScale] = useState(true);
  const [enabled, setEnabled] = useState<string[]>(['const', 'log', 'lin', 'nlogn', 'quad', 'exp']);

  function toggleCurve(id: string) {
    setEnabled(prev => (prev.includes(id) ? (prev.length > 1 ? prev.filter(x => x !== id) : prev) : [...prev, id]));
  }

  const maxN = 30;
  const W = 560, H = 220, PAD_L = 60, PAD_R = 16, PAD_T = 16, PAD_B = 26;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const rawMax = useMemo(() => {
    let m = 10;
    for (const c of CURVES) {
      if (!enabled.includes(c.id)) continue;
      for (let k = 1; k <= maxN; k += 1) {
        const v = c.fn(k);
        if (Number.isFinite(v)) m = Math.max(m, v);
      }
    }
    return logScale ? Math.log10(m + 1) : Math.min(m, 2000);
  }, [enabled, logScale]);

  const xOf = (k: number) => PAD_L + ((k - 1) / (maxN - 1)) * plotW;
  const yOf = (val: number) => {
    const mapped = logScale ? Math.log10(Math.max(0, val) + 1) : Math.min(val, rawMax);
    return PAD_T + plotH - (Math.min(mapped, rawMax) / Math.max(1e-6, rawMax)) * plotH;
  };

  const tickStep = Math.max(1, Math.ceil(rawMax / 4));
  const verticalValues = logScale
    ? [0, ...Array.from({length: Math.floor(rawMax / tickStep)}, (_, index) => 10 ** ((index + 1) * tickStep) - 1)]
    : [0, .25, .5, .75, 1].map(fraction => rawMax * fraction);

  return (
    <WidgetShell
      eyebrow="Калькулятор роста · Глава 5"
      title={title || 'Сравнение классов сложности на 10⁶ операций/сек'}
      subtitle="Включайте и отключайте классы сложности и сдвигайте размер входа $n$."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Кривые сложности">
            {CURVES.map(c => (
              <button
                key={c.id}
                type="button"
                className="asd-pill"
                aria-pressed={enabled.includes(c.id)}
                onClick={() => toggleCurve(c.id)}
              >
                <i className="asd-series-key" style={{borderColor: c.color}} aria-hidden="true"/>
                {c.label}
              </button>
            ))}
          </div>

          <div className="asd-plot-controls">
            <label className="asd-slider">
              <span>Размер входа n = <strong>{n}</strong></span>
              <input type="range" min={2} max={30} step={1} value={n} onChange={e => setN(Number(e.target.value))}/>
            </label>
            <button type="button" className="asd-pill" aria-pressed={logScale} onClick={() => setLogScale(s => !s)}>
              Логарифмическая ось Y
            </button>
          </div>
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Сравнение роста функций сложности">
            <PlotAxes area={{left: PAD_L, top: PAD_T, right: W - PAD_R, bottom: PAD_T + plotH}}
              horizontal={plotTicks(inputTicks(maxN), xOf)} vertical={plotTicks(verticalValues, yOf)}/>
            <line x1={xOf(n)} y1={PAD_T} x2={xOf(n)} y2={PAD_T + plotH} stroke="var(--scene-marker)" strokeDasharray="4 4"/>
            {CURVES.filter(c => enabled.includes(c.id)).map(c => {
              const d = Array.from({length: maxN}, (_, idx) => {
                const k = idx + 1;
                const v = c.fn(k);
                return `${idx === 0 ? 'M' : 'L'}${xOf(k).toFixed(1)},${yOf(v).toFixed(1)}`;
              }).join(' ');
              return <path key={c.id} d={d} fill="none" stroke={c.color} strokeWidth={2.2}/>;
            })}
          </svg>

          <div className="asd-metrics">
            {CURVES.filter(c => enabled.includes(c.id)).map(c => {
              const ops = c.fn(n);
              return (
                <div key={c.id} className="asd-metric-card" style={{borderTopColor: c.color}}>
                  <small>{c.label}</small>
                  <strong>{Math.round(ops).toLocaleString('ru-RU')} оп.</strong>
                  <span>{formatDuration(ops)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 5. Recursion Stack Trace (Неделя 2, Глава 1.2)
// ---------------------------------------------------------------------------
const REC_PRESETS: {id: string; label: string; arr: number[]}[] = [
  {id: 'book', label: '[2, 7, 3, 9] (лонгрид)', arr: [2, 7, 3, 9]},
  {id: 'desc', label: '[10, 4, 2, 1]', arr: [10, 4, 2, 1]},
  {id: 'mid', label: '[3, 12, 8, 5, 1]', arr: [3, 12, 8, 5, 1]},
];

type StackTraceStep = {
  phase: 'descent' | 'base' | 'return';
  activeIdx: number;
  stack: number[];
  returningVal?: number;
  message: string;
};

function buildRecSteps(arr: number[]): StackTraceStep[] {
  const steps: StackTraceStep[] = [];
  for (let i = 0; i < arr.length - 1; i += 1) {
    steps.push({
      phase: 'descent',
      activeIdx: i,
      stack: Array.from({length: i + 1}, (_, k) => k),
      message: `Уровень ${i + 1}: find_max_rec(arr, ${i}) ждёт максимум на хвосте i=${i + 1}.`,
    });
  }
  const last = arr.length - 1;
  let suffixMax = arr[last];
  steps.push({
    phase: 'base',
    activeIdx: last,
    stack: Array.from({length: arr.length}, (_, k) => k),
    returningVal: suffixMax,
    message: `Базовый случай i=${last}: возвращаем arr[${last}] = ${suffixMax}.`,
  });
  for (let i = last - 1; i >= 0; i -= 1) {
    const nextMax = Math.max(arr[i], suffixMax);
    steps.push({
      phase: 'return',
      activeIdx: i,
      stack: Array.from({length: i + 1}, (_, k) => k),
      returningVal: nextMax,
      message: `Возврат в i=${i}: max(arr[${i}]=${arr[i]}, ${suffixMax}) = ${nextMax}.`,
    });
    suffixMax = nextMax;
  }
  return steps;
}

function RecursionStackTrace({title}: {title?: string}) {
  const [presetId, setPresetId] = useState(REC_PRESETS[0].id);
  const preset = REC_PRESETS.find(p => p.id === presetId) || REC_PRESETS[0];
  const steps = useMemo(() => buildRecSteps(preset.arr), [preset]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx(prev => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => window.clearInterval(id);
  }, [playing, steps.length]);

  const cur = steps[Math.min(stepIdx, steps.length - 1)];

  return (
    <WidgetShell
      eyebrow="Стек вызовов · find_max_rec"
      title={title || 'Спуск и возврат по стеку рекурсии'}
      subtitle={'Наблюдайте, как накапливаются кадры стека до базового случая и сворачиваются обратно с вычислением $\\max$.'}
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Исходный массив">
            {REC_PRESETS.map(p => (
              <button key={p.id} type="button" className="asd-pill" aria-pressed={p.id === preset.id} onClick={() => {setPresetId(p.id); setStepIdx(0); setPlaying(false);}}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="asd-stack-frames">
            {cur.stack.map(frameIdx => {
              const isTop = frameIdx === cur.activeIdx;
              return (
                <div key={frameIdx} className={'asd-stack-frame' + (isTop ? ` is-${cur.phase}` : '')}>
                  <span>Уровень {frameIdx + 1}</span>
                  <code>find_max_rec(arr, i={frameIdx})</code>
                  <strong>arr[{frameIdx}] = {preset.arr[frameIdx]}</strong>
                  {isTop && cur.returningVal !== undefined && <em className="asd-ret-badge">→ {cur.returningVal}</em>}
                </div>
              );
            })}
          </div>

          <div className="asd-toolbar asd-steps" role="group" aria-label="Управление шагами">
            <button type="button" className="asd-pill" disabled={stepIdx <= 0} onClick={() => {setPlaying(false); setStepIdx(s => Math.max(0, s - 1));}}>← Назад</button>
            <button type="button" className="asd-action" disabled={stepIdx >= steps.length - 1} onClick={() => {setPlaying(false); setStepIdx(s => Math.min(steps.length - 1, s + 1));}}>Шаг →</button>
            <button type="button" className="asd-pill" onClick={() => {if (stepIdx >= steps.length - 1) setStepIdx(0); setPlaying(p => !p);}}>
              {playing ? 'Пауза' : 'Автопрогон'}
            </button>
            <button type="button" className="asd-pill" onClick={() => {setPlaying(false); setStepIdx(0);}}>Сброс</button>
            <span className="asd-step-counter">Шаг {stepIdx + 1} из {steps.length}</span>
          </div>
        </div>
      </div>

      <div className={'asd-verdict ' + (cur.phase === 'return' && cur.activeIdx === 0 ? 'is-ok' : 'is-neutral')}>{cur.message}</div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 6. Master Theorem Tree Explorer (Неделя 2, Глава 2)
// ---------------------------------------------------------------------------
type MasterPreset = {id: string; label: string; a: number; b: number; c: number};

const MASTER_PRESETS: MasterPreset[] = [
  {id: 'count_pairs', label: 'count_pairs (a=2, b=2, c=2)', a: 2, b: 2, c: 2},
  {id: 'merge_sort', label: 'merge_sort (a=2, b=2, c=1)', a: 2, b: 2, c: 1},
  {id: 'triple_search', label: 'triple_search (a=3, b=2, c=1)', a: 3, b: 2, c: 1},
  {id: 'binary_search', label: 'binary_search (a=1, b=2, c=0)', a: 1, b: 2, c: 0},
];

function MasterTheoremTree({title}: {title?: string}) {
  const [a, setA] = useState(2);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);

  const info = useMemo(() => {
    const logba = Math.log(a) / Math.log(b);
    const eps = 1e-6;
    let caseNum: 1 | 2 | 3 = 2;
    let verdictTex = '';
    let summary = '';
    if (c > logba + eps) {
      caseNum = 1;
      verdictTex = `$c = ${c} > \\log_{${b}} ${a} \\approx ${logba.toFixed(3)} \\implies T(n) = O(n^{${c}})$`;
      summary = 'Случай 1: внерекурсивная работа $f(n)$ доминирует — корень дерева тяжелее листьев.';
    } else if (Math.abs(c - logba) <= eps) {
      caseNum = 2;
      verdictTex = `$c = ${c} = \\log_{${b}} ${a} \\implies T(n) = O(n^{${c}}\\log n)$`;
      summary = 'Случай 2: вклад на каждом из $\\log_b n$ уровней одинаков — умножаем на высоту дерева.';
    } else {
      caseNum = 3;
      verdictTex = `$c = ${c} < \\log_{${b}} ${a} \\approx ${logba.toFixed(3)} \\implies T(n) = O(n^{\\log_{${b}} ${a}})$`;
      summary = 'Случай 3: число подзадач растёт быстрее убывания входа — доминируют листья.';
    }

    const levels = [0, 1, 2, 3].map(k => {
      const nodes = Math.pow(a, k);
      const ratio = a / Math.pow(b, c);
      const weight = Math.pow(ratio, k);
      return {k, nodes, weight, sizeLabel: k === 0 ? 'n' : `n/${Math.pow(b, k)}`};
    });
    const maxW = Math.max(1e-6, ...levels.map(l => l.weight));
    return {logba, caseNum, verdictTex, summary, levels, maxW};
  }, [a, b, c]);

  return (
    <WidgetShell
      eyebrow="Конструктор дерева рекурсии · Мастер-теорема"
      title={title || 'Баланс корня и листьев: $T(n) = a\\,T(n/b) + O(n^c)$'}
      subtitle="Выберите готовый алгоритм из лонгрида или задайте свои $a$, $b$, $c$."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Готовые алгоритмы">
            {MASTER_PRESETS.map(p => (
              <button key={p.id} type="button" className="asd-pill" aria-pressed={a === p.a && b === p.b && c === p.c} onClick={() => {setA(p.a); setB(p.b); setC(p.c);}}>
                {p.label}
              </button>
            ))}
          </div>

          <div className="asd-controls-grid">
            <div className="asd-btn-group">
              <span>Подзадач a:</span>
              {[1, 2, 3, 4].map(v => (
                <button key={v} type="button" className="asd-pill" aria-pressed={a === v} onClick={() => setA(v)}>{v}</button>
              ))}
            </div>
            <div className="asd-btn-group">
              <span>Деление b:</span>
              {[2, 3, 4].map(v => (
                <button key={v} type="button" className="asd-pill" aria-pressed={b === v} onClick={() => setB(v)}>{v}</button>
              ))}
            </div>
            <div className="asd-btn-group">
              <span>Степень c:</span>
              {[0, 0.5, 1, 1.5, 2].map(v => (
                <button key={v} type="button" className="asd-pill" aria-pressed={c === v} onClick={() => setC(v)}>{v}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="asd-levels">
            {info.levels.map(lvl => (
              <div key={lvl.k} className="asd-level-row">
                <span className="asd-level-meta">Уровень {lvl.k}: {lvl.nodes} × f({lvl.sizeLabel})</span>
                <div className="asd-level-bar-track">
                  <div className="asd-level-bar-fill" style={{width: `${(lvl.weight / info.maxW) * 100}%`}}/>
                </div>
                <span className="asd-level-ratio">{lvl.weight.toFixed(2)}·nᶜ</span>
              </div>
            ))}
          </div>

          <div className="asd-formula-banner">
            <MathText text={info.verdictTex} inline/>
          </div>
        </div>
      </div>

      <div className="asd-verdict is-ok"><MathText text={info.summary} inline/></div>
    </WidgetShell>
  );
}

function AsdTrace({data, steps}: {data: AsdWidgetData; steps: AsdTraceStep[]}) {
  const [index, setIndex] = useState(0);
  const step = steps[index];

  return (
    <WidgetShell eyebrow="Пошаговая визуализация" title={data.title || 'Разбор алгоритма'} subtitle={data.summary}>
      <div className="asd-array-strip" role="list" aria-label="Состояние на текущем шаге">
        {step.cells.map((cell, position) => {
          const active = step.active?.includes(position);
          const done = step.done?.includes(position);
          const state = active ? ', текущая' : done ? ', обработана' : '';
          return (
            <div className={`asd-arr-item asd-trace-cell${active ? ' is-mid' : done ? ' is-found' : ''}`}
              role="listitem" key={position} aria-label={`[${position}] ${cell}${state}`}>
              <small>[{position}]</small>
              <strong><MathText text={String(cell)} inline/></strong>
            </div>
          );
        })}
      </div>
      <div className="asd-verdict is-neutral" role="status">
        <strong><MathText text={step.label} inline/></strong>
        {step.note && <div><MathText text={step.note} inline/></div>}
      </div>
      <div className="asd-toolbar asd-steps" role="group" aria-label="Управление шагами">
        <button type="button" className="asd-pill" disabled={index === 0} onClick={() => setIndex(index - 1)}>← Шаг назад</button>
        <button type="button" className="asd-action" disabled={index === steps.length - 1} onClick={() => setIndex(index + 1)}>Шаг вперёд →</button>
        <button type="button" className="asd-pill" onClick={() => setIndex(0)}>Сброс</button>
        <span className="asd-step-counter">Шаг {index + 1} из {steps.length}</span>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Порог классификации → confusion matrix, precision, recall (ML, неделя 1)
// Параметрический: объекты, пороги и стартовое значение приходят из JSON блока.
// ---------------------------------------------------------------------------
function fmtShare(num: number, den: number): string {
  return den > 0 ? (num / den).toFixed(2) : '—';
}

function ThresholdClassifierLab({data, objects}: {data: AsdWidgetData; objects: ThresholdObject[]}) {
  const presets = data.presets || [];
  const [t, setT] = useState(data.threshold ?? presets[0] ?? 0.5);
  const counts = useMemo(() => {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    for (const o of objects) {
      const predicted = o.score >= t ? 1 : 0;
      if (predicted === 1 && o.label === 1) tp++;
      else if (predicted === 1) fp++;
      else if (o.label === 1) fn++;
      else tn++;
    }
    return {tp, fp, fn, tn};
  }, [objects, t]);
  const {tp, fp, fn, tn} = counts;

  const W = 560, H = 132, L = 24, R = 24, AXIS = 78;
  const xOf = (score: number) => L + score * (W - L - R);
  const xt = xOf(t);

  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · порог классификации'}
      title={data.title || 'Порог $t$, confusion matrix, precision и recall'}
      subtitle={'$\\hat{y}_i = 1$, если $a_i \\ge t$, иначе $0$.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          {presets.length > 0 && <div className="asd-toolbar" role="group" aria-label="Пороги из примера">
            {presets.map(p => (
              <button key={p} type="button" className="asd-pill" aria-pressed={Math.abs(p - t) < 1e-9} onClick={() => setT(p)}>
                t = {p.toFixed(2)}
              </button>
            ))}
          </div>}
          <label className="asd-slider">
            <span>Порог t = <strong>{t.toFixed(2)}</strong></span>
            <input type="range" min={0} max={1} step={0.01} value={t} onChange={e => setT(Number(e.target.value))}/>
          </label>
          <table className="asd-confusion" aria-label="Confusion matrix">
            <thead>
              <tr><th/><th scope="col">Предсказание = 0</th><th scope="col">Предсказание = 1</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Истина = 0</th><td>TN = {tn}</td><td className={fp ? 'is-error' : undefined}>FP = {fp}</td></tr>
              <tr><th scope="row">Истина = 1</th><td className={fn ? 'is-error' : undefined}>FN = {fn}</td><td>TP = {tp}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="theory-spread-content">
          <div className="asd-plot">
            <div className="asd-plot-legend">
              <span><i className="asd-class-key is-positive" aria-hidden="true"/> факт: класс 1</span>
              <span><i className="asd-class-key" aria-hidden="true"/> факт: класс 0</span>
            </div>
            <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Объекты на оси score и порог t = ${t.toFixed(2)}`}>
              <rect x={xt} y={10} width={Math.max(0, W - R - xt)} height={AXIS - 10} className="asd-threshold-zone"/>
              <text x={Math.min(W - R - 4, xt + 6)} y={22} className="asd-threshold-zone-label" textAnchor={xt > W - 120 ? 'end' : 'start'}>ответ 1</text>
              <line x1={L} y1={AXIS} x2={W - R} y2={AXIS} stroke="var(--scene-axis)"/>
              {[0, .25, .5, .75, 1].map(v => <g key={v}>
                <line x1={xOf(v)} y1={AXIS} x2={xOf(v)} y2={AXIS + 4} stroke="var(--scene-axis)"/>
                <text x={xOf(v)} y={AXIS + 17} textAnchor="middle" className="asd-axis-label">{v}</text>
              </g>)}
              <text x={W - R} y={AXIS + 32} textAnchor="end" className="asd-axis-label">score a</text>
              {objects.map(o => {
                const predicted = o.score >= t;
                const wrong = predicted !== (o.label === 1);
                return <g key={o.id}>
                  <circle cx={xOf(o.score)} cy={AXIS - 22} r={8}
                    className={'asd-object' + (o.label === 1 ? ' is-positive' : '') + (wrong ? ' is-wrong' : '')}/>
                  <text x={xOf(o.score)} y={AXIS - 36} textAnchor="middle" className="asd-object-id">{o.id}</text>
                </g>;
              })}
              <line x1={xt} y1={8} x2={xt} y2={AXIS} stroke="var(--scene-marker)" strokeWidth={1.5} strokeDasharray="4 3"/>
            </svg>
          </div>
          <div className="asd-metrics">
            <div className="asd-metric-card"><small>Precision</small><strong>{fmtShare(tp, tp + fp)}</strong><span><MathText text={`$\\frac{TP}{TP+FP} = \\frac{${tp}}{${tp + fp}}$`} inline/></span></div>
            <div className="asd-metric-card"><small>Recall (TPR)</small><strong>{fmtShare(tp, tp + fn)}</strong><span><MathText text={`$\\frac{TP}{TP+FN} = \\frac{${tp}}{${tp + fn}}$`} inline/></span></div>
            <div className="asd-metric-card"><small>FPR</small><strong>{fmtShare(fp, fp + tn)}</strong><span><MathText text={`$\\frac{FP}{FP+TN} = \\frac{${fp}}{${fp + tn}}$`} inline/></span></div>
            <div className="asd-metric-card"><small>Accuracy</small><strong>{fmtShare(tp + tn, objects.length)}</strong><span><MathText text={`$\\frac{TP+TN}{n} = \\frac{${tp + tn}}{${objects.length}}$`} inline/></span></div>
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}

export function AsdWidget({data}: {data: AsdWidgetData}) {
  switch (data.type) {
    case 'threshold-classifier-lab':
      return Array.isArray(data.objects) && data.objects.length > 0
        ? <ThresholdClassifierLab data={data} objects={data.objects}/>
        : <p>Не удалось отобразить данные виджета.</p>;
    case 'big-o-explorer':
      return <BigOExplorer title={data.title}/>;
    case 'nested-loop-grid':
      return <NestedLoopGrid title={data.title}/>;
    case 'binary-vs-linear-race':
      return <BinaryVsLinearRace title={data.title}/>;
    case 'complexity-growth-lab':
      return <ComplexityGrowthLab title={data.title}/>;
    case 'recursion-stack-trace':
      return <RecursionStackTrace title={data.title}/>;
    case 'master-theorem-tree':
      return <MasterTheoremTree title={data.title}/>;
    case 'algorithm-trace':
      return Array.isArray(data.steps) && data.steps.length > 0
        ? <AsdTrace data={data} steps={data.steps}/>
        : <p>Не удалось отобразить шаги алгоритма.</p>;
    default:
      return (
        <WidgetShell eyebrow="Интерактивная схема" title={data.title || 'АСД'}>
          <p>{data.summary || `Неизвестный тип виджета: ${data.type}`}</p>
        </WidgetShell>
      );
  }
}
