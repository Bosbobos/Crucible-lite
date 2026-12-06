import {useMemo, useState} from 'react';
import {MathText} from './MarkdownView';
import {WidgetShell} from './WidgetShell';

/*
 * Интерактивные схемы курса машинного обучения. Все виджеты параметрические:
 * данные (объекты, выборки, пороги) приходят из JSON блока ```asd-widget``` и берутся
 * только из источника — номер слайда/рисунка указывается в eyebrow.
 */

export type MlWidgetData = {type: string; title?: string; eyebrow?: string; [key: string]: unknown};

const ML_WIDGETS = new Set([
  'threshold-classifier-lab',
  'optimal-constant-lab',
  'loss-penalty-lab',
  'roc-step-builder',
  'metric-classifier-lab',
  'kfold-split-lab',
  'rss-squares-lab',
  'logloss-forecast-lab',
  'tree-split-lab',
  'majority-vote-lab',
  'ensemble-variance-lab',
  'boosting-stumps-lab',
  'leaf-weight-reg-lab',
  'divergence-lab',
  'glrm-reconstruct-lab',
]);

export function isMlWidget(type: string): boolean {
  return ML_WIDGETS.has(type);
}

type ScoredObject = {id: string | number; score: number; label: 0 | 1};

function numbers(value: unknown): number[] {
  return Array.isArray(value) ? value.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)) : [];
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function scoredObjects(value: unknown): ScoredObject[] {
  if (!Array.isArray(value)) return [];
  return value.filter((o): o is ScoredObject =>
    o && typeof o === 'object' && typeof o.score === 'number' && (o.label === 0 || o.label === 1));
}

/** Короткая запись числа: целые без дробной части, остальные — до двух знаков. */
function fmt(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value - Math.round(value)) < 1e-9) return String(Math.round(value));
  return Math.abs(value) >= 100 ? value.toFixed(0) : value.toFixed(2);
}

function fmtShare(num: number, den: number): string {
  return den > 0 ? (num / den).toFixed(2) : '—';
}

/** «в 9 раз», «в 3 раза», «в 2.33 раза». */
function timesPhrase(value: number): string {
  const text = fmt(value);
  if (!/^\d+$/.test(text)) return `в ${text} раза`;
  const k = Number(text), last = k % 10, lastTwo = k % 100;
  return `в ${text} ${last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? 'раза' : 'раз'}`;
}

/** Русское согласование с числом: plural(4, 'фолд', 'фолда', 'фолдов') → «фолда». */
function plural(n: number, one: string, few: string, many: string): string {
  const last = n % 10, lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return one;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}

function DataError() {
  return <p>Не удалось отобразить данные виджета.</p>;
}

// ---------------------------------------------------------------------------
// Порог классификации → confusion matrix, precision, recall (ML, неделя 1)
// Параметрический: объекты, пороги и стартовое значение приходят из JSON блока.
// ---------------------------------------------------------------------------

function ThresholdClassifierLab({data, objects}: {data: MlWidgetData; objects: ScoredObject[]}) {
  const presets = numbers(data.presets);
  const [t, setT] = useState(numberOr(data.threshold, presets[0] ?? 0.5));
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

// ---------------------------------------------------------------------------
// Оптимальная константа MSE и MAE: среднее против медианы, влияние выброса.
// JSON: samples: [{label, values}], c? — стартовое значение константы.
// ---------------------------------------------------------------------------
type Sample = {label: string; values: number[]};

function mean(values: number[]): number {
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const mseAt = (values: number[], c: number) => mean(values.map(y => (y - c) ** 2));
const maeAt = (values: number[], c: number) => mean(values.map(y => Math.abs(y - c)));

function OptimalConstantLab({data, samples}: {data: MlWidgetData; samples: Sample[]}) {
  const [sampleIndex, setSampleIndex] = useState(0);
  const values = samples[sampleIndex].values;
  const lo = Math.floor(Math.min(...values)) - 1;
  const hi = Math.ceil(Math.max(...values)) + 1;
  const step = hi - lo > 20 ? 0.5 : 0.05;
  const ybar = mean(values);
  const med = median(values);
  const [cRaw, setC] = useState(numberOr(data.c, med));
  const c = Math.min(hi, Math.max(lo, cRaw));

  const curves = useMemo(() => {
    const xs = Array.from({length: 241}, (_, i) => lo + (hi - lo) * i / 240);
    return {xs, mse: xs.map(x => mseAt(values, x)), mae: xs.map(x => maeAt(values, x))};
  }, [values, lo, hi]);

  const contributions = values.map(y => ({y, sq: (y - c) ** 2, abs: Math.abs(y - c)}));
  const maxSq = Math.max(...contributions.map(r => r.sq));
  // Подсвечиваем объект, который один даёт больше половины суммы квадратов (выброс).
  const sumSq = contributions.reduce((acc, r) => acc + r.sq, 0);

  const W = 560, H = 96, L = 20, R = 20, AXIS = 58;
  const xOf = (v: number) => L + (v - lo) / (hi - lo) * (W - L - R);
  const ticks = hi - lo > 20 ? [0, 25, 50, 75, 100].filter(v => v >= lo && v <= hi) : Array.from({length: hi - lo + 1}, (_, i) => lo + i);

  const PW = 270, PH = 150, PL = 12, PR = 12, PT = 26, PB = 26;
  const panel = (kind: 'mse' | 'mae', title: string, opt: number) => {
    const ys = curves[kind];
    const yMax = Math.max(...ys), yMin = Math.min(...ys);
    const px = (v: number) => PL + (v - lo) / (hi - lo) * (PW - PL - PR);
    const py = (v: number) => PH - PB - (v - yMin) / ((yMax - yMin) || 1) * (PH - PT - PB);
    const path = curves.xs.map((x, i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(ys[i]).toFixed(1)}`).join('');
    const now = kind === 'mse' ? mseAt(values, c) : maeAt(values, c);
    return (
      <svg className="asd-svg" viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label={`${title} в зависимости от c`}>
        <text x={PL} y={16} className="ml-panel-title">{title}</text>
        <line x1={PL} y1={PH - PB} x2={PW - PR} y2={PH - PB} stroke="var(--scene-axis)"/>
        <line x1={px(opt)} y1={PT - 4} x2={px(opt)} y2={PH - PB} className={`ml-opt-line is-${kind}`}/>
        <text x={px(opt)} y={PH - 8} textAnchor={px(opt) < 50 ? 'start' : px(opt) > PW - 50 ? 'end' : 'middle'} className="asd-axis-label">{kind === 'mse' ? 'ȳ' : 'med'} = {fmt(opt)}</text>
        <path d={path} className={`ml-curve is-${kind}`}/>
        <line x1={px(c)} y1={PT - 4} x2={px(c)} y2={PH - PB} stroke="var(--scene-marker)" strokeDasharray="4 3"/>
        <circle cx={px(c)} cy={py(now)} r={4.5} className={`ml-dot is-${kind}`}/>
      </svg>
    );
  };

  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · оптимальная константа'}
      title={data.title || 'Оптимальная константа MSE и MAE'}
      subtitle={'Модель предсказывает одно число $c$ для всех объектов.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Выборка">
            {samples.map((s, i) => (
              <button key={s.label} type="button" className="asd-pill" aria-pressed={i === sampleIndex}
                onClick={() => { setSampleIndex(i); setC(median(s.values)); }}>
                <MathText text={s.label} inline/>
              </button>
            ))}
          </div>
          <label className="asd-slider">
            <span>Константа c = <strong>{fmt(c)}</strong></span>
            <input type="range" min={lo} max={hi} step={step} value={c} onChange={e => setC(Number(e.target.value))}/>
          </label>
          <div className="asd-toolbar" role="group" aria-label="Поставить c">
            <button type="button" className="asd-pill" aria-pressed={Math.abs(c - ybar) < step / 2} onClick={() => setC(ybar)}>c = ȳ = {fmt(ybar)}</button>
            <button type="button" className="asd-pill" aria-pressed={Math.abs(c - med) < step / 2} onClick={() => setC(med)}>c = медиана = {fmt(med)}</button>
          </div>
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Объекты выборки и константа c = ${fmt(c)}`}>
            <line x1={L} y1={AXIS} x2={W - R} y2={AXIS} stroke="var(--scene-axis)"/>
            {ticks.map(v => <g key={v}>
              <line x1={xOf(v)} y1={AXIS} x2={xOf(v)} y2={AXIS + 4} stroke="var(--scene-axis)"/>
              <text x={xOf(v)} y={AXIS + 17} textAnchor="middle" className="asd-axis-label">{v}</text>
            </g>)}
            {values.map((y, i) => <circle key={i} cx={xOf(y)} cy={AXIS - 14} r={6} className="asd-object is-positive"/>)}
            <line x1={xOf(c)} y1={10} x2={xOf(c)} y2={AXIS} stroke="var(--scene-marker)" strokeWidth={1.5} strokeDasharray="4 3"/>
            <text x={Math.min(W - R, Math.max(L, xOf(c)))} y={12} textAnchor={xOf(c) > W - 60 ? 'end' : 'middle'} className="ml-marker-label">c</text>
          </svg>
          <div className="ml-two-plots">
            {panel('mse', 'MSE(c)', ybar)}
            {panel('mae', 'MAE(c)', med)}
          </div>
          <table className="ml-table" aria-label="Вклад объектов в ошибку">
            <thead><tr><th scope="col"><MathText text="$y_i$" inline/></th><th scope="col"><MathText text="$(y_i-c)^2$" inline/></th><th scope="col"><MathText text="$|y_i-c|$" inline/></th></tr></thead>
            <tbody>
              {contributions.map((r, i) => (
                <tr key={i} className={r.sq === maxSq && maxSq > sumSq / 2 ? 'is-heavy' : undefined}>
                  <td>{fmt(r.y)}</td><td>{fmt(r.sq)}</td><td>{fmt(r.abs)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><th scope="row">среднее</th><td>MSE = {fmt(mseAt(values, c))}</td><td>MAE = {fmt(maeAt(values, c))}</td></tr></tfoot>
          </table>
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Штраф функций потерь в зависимости от ошибки: MAE, MSE, Huber δ, quantile τ.
// JSON: delta?, tau?, tauPresets?, range? (полуширина оси ошибки), error?.
// ---------------------------------------------------------------------------
type LossId = 'mae' | 'mse' | 'huber' | 'quantile';

function LossPenaltyLab({data}: {data: MlWidgetData}) {
  const range = numberOr(data.range, 3);
  const yMax = numberOr(data.yMax, range * 1.5);
  const tauPresets = numbers(data.tauPresets);
  const [delta, setDelta] = useState(numberOr(data.delta, 1));
  const [tau, setTau] = useState(numberOr(data.tau, 0.5));
  const [err, setErr] = useState(numberOr(data.error, range * 2 / 3));
  const [shown, setShown] = useState<Set<LossId>>(new Set(['mae', 'mse', 'huber', 'quantile']));

  const losses: Array<{id: LossId; label: string; f: (e: number) => number}> = [
    {id: 'mae', label: 'MAE', f: e => Math.abs(e)},
    {id: 'mse', label: 'MSE', f: e => e * e},
    {id: 'huber', label: `Huber, δ = ${fmt(delta)}`, f: e => Math.abs(e) <= delta ? e * e / 2 : delta * Math.abs(e) - delta * delta / 2},
    {id: 'quantile', label: `Quantile, τ = ${fmt(tau)}`, f: e => e >= 0 ? tau * e : (1 - tau) * -e},
  ];

  const W = 560, H = 290, L = 40, R = 16, T = 14, B = 40;
  const xOf = (e: number) => L + (e + range) / (2 * range) * (W - L - R);
  const yOf = (v: number) => H - B - v / yMax * (H - T - B);
  const xs = Array.from({length: 241}, (_, i) => -range + 2 * range * i / 240);
  const xTicks = Array.from({length: 2 * Math.floor(range) + 1}, (_, i) => i - Math.floor(range));
  const yTicks = Array.from({length: Math.floor(yMax) + 1}, (_, i) => i);
  const toggle = (id: LossId) => setShown(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const ratio = tau / (1 - tau);

  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · функции потерь'}
      title={data.title || 'Штраф за ошибку разного размера'}
      subtitle={'Ошибка на объекте $e = y - \\hat{y}$; $e > 0$ — недооценка, $e < 0$ — переоценка.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Какие функции показать">
            {losses.map(l => (
              <button key={l.id} type="button" className="asd-pill" aria-pressed={shown.has(l.id)} onClick={() => toggle(l.id)}>
                <i className={`ml-key is-${l.id}`} aria-hidden="true"/> {l.label}
              </button>
            ))}
          </div>
          <label className="asd-slider">
            <span>Порог Huber δ = <strong>{fmt(delta)}</strong></span>
            <input type="range" min={0.1} max={range} step={0.1} value={delta} onChange={e => setDelta(Number(e.target.value))}/>
          </label>
          <label className="asd-slider">
            <span>Квантиль τ = <strong>{fmt(tau)}</strong></span>
            <input type="range" min={0.05} max={0.95} step={0.05} value={tau} onChange={e => setTau(Number(e.target.value))}/>
          </label>
          {tauPresets.length > 0 && <div className="asd-toolbar" role="group" aria-label="Значения τ из текста">
            {tauPresets.map(p => <button key={p} type="button" className="asd-pill" aria-pressed={Math.abs(p - tau) < 1e-9} onClick={() => setTau(p)}>τ = {fmt(p)}</button>)}
          </div>}
          <label className="asd-slider">
            <span>Ошибка e = <strong>{fmt(err)}</strong></span>
            <input type="range" min={-range} max={range} step={0.1} value={err} onChange={e => setErr(Number(e.target.value))}/>
          </label>
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Графики штрафа в зависимости от ошибки">
            <defs><clipPath id="ml-loss-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B}/></clipPath></defs>
            {yTicks.map(v => <g key={v}>
              {v > 0 && <line x1={L} y1={yOf(v)} x2={W - R} y2={yOf(v)} stroke="var(--scene-grid)" strokeDasharray="2 3"/>}
              <text x={L - 7} y={yOf(v) + 4} textAnchor="end" className="asd-axis-label">{v}</text>
            </g>)}
            <line x1={L} y1={yOf(0)} x2={W - R} y2={yOf(0)} stroke="var(--scene-axis)"/>
            <line x1={xOf(0)} y1={T} x2={xOf(0)} y2={yOf(0)} stroke="var(--scene-axis)"/>
            {xTicks.map(v => <g key={v}>
              <line x1={xOf(v)} y1={yOf(0)} x2={xOf(v)} y2={yOf(0) + 4} stroke="var(--scene-axis)"/>
              <text x={xOf(v)} y={yOf(0) + 17} textAnchor="middle" className="asd-axis-label">{v}</text>
            </g>)}
            <text x={W - R} y={H - 6} textAnchor="end" className="asd-axis-label">ошибка e = y − ŷ</text>
            {shown.has('huber') && [-delta, delta].map(d => (
              <line key={d} x1={xOf(d)} y1={T} x2={xOf(d)} y2={yOf(0)} className="ml-opt-line is-huber"/>
            ))}
            <g clipPath="url(#ml-loss-clip)">
              {losses.filter(l => shown.has(l.id)).map(l => (
                <path key={l.id} className={`ml-curve is-${l.id}`}
                  d={xs.map((x, i) => `${i ? 'L' : 'M'}${xOf(x).toFixed(1)} ${yOf(l.f(x)).toFixed(1)}`).join('')}/>
              ))}
              {losses.filter(l => shown.has(l.id)).map(l => (
                <circle key={l.id} cx={xOf(err)} cy={yOf(l.f(err))} r={4.5} className={`ml-dot is-${l.id}`}/>
              ))}
            </g>
            <line x1={xOf(err)} y1={T} x2={xOf(err)} y2={yOf(0)} stroke="var(--scene-marker)" strokeDasharray="4 3"/>
          </svg>
          <div className="asd-metrics">
            {losses.filter(l => shown.has(l.id)).map(l => (
              <div key={l.id} className={`asd-metric-card ml-card is-${l.id}`}>
                <small>{l.label}</small>
                <strong>{fmt(l.f(err))}</strong>
                <span>штраф при e = {fmt(err)}</span>
              </div>
            ))}
          </div>
          {shown.has('quantile') && Math.abs(tau - 0.5) > 1e-9 && <p className="asd-verdict">
            При τ = {fmt(tau)} {tau > 0.5 ? 'недооценка (e > 0)' : 'переоценка (e < 0)'} штрафуется
            {' '}{timesPhrase(tau > 0.5 ? ratio : 1 / ratio)} сильнее, чем ошибка того же размера в другую сторону.
          </p>}
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Построение ROC-кривой по шагам: порог опускается, точка (FPR, TPR) движется по сетке m×n.
// JSON: objects: [{id, score, label}], thresholds: [t0 > t1 > …].
// ---------------------------------------------------------------------------
function RocStepBuilder({data, objects, thresholds}: {data: MlWidgetData; objects: ScoredObject[]; thresholds: number[]}) {
  const sorted = useMemo(() => [...objects].sort((a, b) => b.score - a.score), [objects]);
  const m = objects.filter(o => o.label === 1).length;
  const n = objects.length - m;
  const points = useMemo(() => thresholds.map(t => {
    const tp = objects.filter(o => o.score >= t && o.label === 1).length;
    const fp = objects.filter(o => o.score >= t && o.label === 0).length;
    return {t, tp, fp, tpr: m ? tp / m : 0, fpr: n ? fp / n : 0};
  }), [objects, thresholds, m, n]);
  const [step, setStep] = useState(0);
  const cur = points[step];
  const last = step === points.length - 1;

  const area = points.slice(0, step + 1).reduce((s, p, i, arr) =>
    i ? s + (p.fpr - arr[i - 1].fpr) * (p.tpr + arr[i - 1].tpr) / 2 : s, 0);
  const blocks = area * m * n;

  const S = 300, P = 40;
  const px = (v: number) => P + v * (S - P - 14);
  const py = (v: number) => S - P - v * (S - P - 14);
  const walked = points.slice(0, step + 1);
  const pathD = walked.map((p, i) => `${i ? 'L' : 'M'}${px(p.fpr)} ${py(p.tpr)}`).join('');
  const areaD = `${pathD}L${px(cur.fpr)} ${py(0)}L${px(0)} ${py(0)}Z`;

  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · ROC-кривая'}
      title={data.title || 'Построение ROC-кривой по шагам'}
      subtitle={'Ответ $1$, если $a_i \\ge t$; каждый порог даёт точку $(FPR, TPR)$.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Шаги построения">
            {points.map((p, i) => (
              <button key={i} type="button" className="asd-pill" aria-pressed={i === step} onClick={() => setStep(i)}>
                Шаг {i} · t = {fmt(p.t)}
              </button>
            ))}
          </div>
          <div className="asd-btn-group">
            <button type="button" className="asd-pill" disabled={step === 0} onClick={() => setStep(step - 1)}>← Назад</button>
            <button type="button" className="asd-action" disabled={last} onClick={() => setStep(step + 1)}>Опустить порог →</button>
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="ml-roc-layout">
            <table className="ml-table" aria-label={`Объекты, упорядоченные по оценке, порог t = ${fmt(cur.t)}`}>
              <thead><tr><th scope="col">id</th><th scope="col">score</th><th scope="col">≥ {fmt(cur.t)}</th><th scope="col">класс</th></tr></thead>
              <tbody>
                {sorted.map(o => {
                  const on = o.score >= cur.t;
                  return <tr key={String(o.id) + o.score} className={on ? (o.label === 1 ? 'is-hit' : 'is-false') : undefined}>
                    <td>{o.id}</td><td>{o.score.toFixed(1)}</td><td>{on ? 1 : 0}</td><td>{o.label}</td>
                  </tr>;
                })}
              </tbody>
            </table>
            <svg className="asd-svg ml-roc-svg" viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`ROC-кривая до шага ${step}: точка (${cur.fpr.toFixed(2)}, ${cur.tpr.toFixed(2)})`}>
              {Array.from({length: n + 1}, (_, i) => <line key={'v' + i} x1={px(i / n)} y1={py(0)} x2={px(i / n)} y2={py(1)} stroke="var(--scene-grid)"/>)}
              {Array.from({length: m + 1}, (_, i) => <line key={'h' + i} x1={px(0)} y1={py(i / m)} x2={px(1)} y2={py(i / m)} stroke="var(--scene-grid)"/>)}
              <line x1={px(0)} y1={py(0)} x2={px(1)} y2={py(1)} stroke="var(--scene-axis)" strokeDasharray="3 4"/>
              <path d={areaD} className="ml-roc-area"/>
              <path d={pathD} className="ml-roc-path"/>
              {walked.map((p, i) => <circle key={i} cx={px(p.fpr)} cy={py(p.tpr)} r={i === step ? 5.5 : 3.5} className={'ml-roc-point' + (i === step ? ' is-current' : '')}/>)}
              {[0, 0.5, 1].map(v => <g key={v}>
                <text x={px(v)} y={py(0) + 16} textAnchor="middle" className="asd-axis-label">{v}</text>
                <text x={px(0) - 8} y={py(v) + 4} textAnchor="end" className="asd-axis-label">{v}</text>
              </g>)}
              <text x={px(1)} y={S - 6} textAnchor="end" className="asd-axis-label">FPR</text>
              <text x={4} y={py(0.75) + 4} className="asd-axis-label">TPR</text>
            </svg>
          </div>
          <div className="asd-metrics">
            <div className="asd-metric-card"><small>TP, FP</small><strong>{cur.tp}, {cur.fp}</strong><span>при t = {fmt(cur.t)}</span></div>
            <div className="asd-metric-card"><small>TPR</small><strong>{cur.tpr.toFixed(2)}</strong><span><MathText text={`$\\frac{TP}{m} = \\frac{${cur.tp}}{${m}}$`} inline/></span></div>
            <div className="asd-metric-card"><small>FPR</small><strong>{cur.fpr.toFixed(2)}</strong><span><MathText text={`$\\frac{FP}{n} = \\frac{${cur.fp}}{${n}}$`} inline/></span></div>
            <div className="asd-metric-card"><small>{last ? 'ROC-AUC' : 'Площадь пройденной части'}</small><strong>{area.toFixed(3)}</strong><span>{fmt(blocks)} из {m * n} блоков сетки</span></div>
          </div>
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Метрический классификатор: ближайший центроид и kNN, метрики L1 / L2 / L∞.
// JSON: points: [{id, x, y, label}], query: {x, y}, classes: [имя класса 0, имя класса 1], k?.
// Новый объект переставляется щелчком по полю.
// ---------------------------------------------------------------------------
type LabeledPoint = {id: string; x: number; y: number; label: number};
type MetricId = 'l1' | 'l2' | 'linf';

const METRICS: Array<{id: MetricId; label: string; d: (dx: number, dy: number) => number}> = [
  {id: 'l1', label: 'Манхэттенское L1', d: (dx, dy) => Math.abs(dx) + Math.abs(dy)},
  {id: 'l2', label: 'Евклидово L2', d: (dx, dy) => Math.hypot(dx, dy)},
  {id: 'linf', label: 'Чебышёва L∞', d: (dx, dy) => Math.max(Math.abs(dx), Math.abs(dy))},
];

function labeledPoints(value: unknown): LabeledPoint[] {
  if (!Array.isArray(value)) return [];
  return value.filter((p): p is LabeledPoint =>
    p && typeof p === 'object' && typeof p.x === 'number' && typeof p.y === 'number' && typeof p.label === 'number')
    .map(p => ({...p, id: String(p.id)}));
}

function MetricClassifierLab({data, points}: {data: MlWidgetData; points: LabeledPoint[]}) {
  const classes = Array.isArray(data.classes) ? (data.classes as string[]) : ['класс 1', 'класс 2'];
  const q0 = (data.query && typeof data.query === 'object' ? data.query : {}) as {x?: number; y?: number};
  const [query, setQuery] = useState({x: numberOr(q0.x, 0), y: numberOr(q0.y, 0)});
  const [method, setMethod] = useState<'centroid' | 'knn'>('centroid');
  const [metricId, setMetricId] = useState<MetricId>('l2');
  const [k, setK] = useState(numberOr(data.k, 3));
  const metric = METRICS.find(m => m.id === metricId)!;
  const dist = (a: {x: number; y: number}) => metric.d(a.x - query.x, a.y - query.y);

  const labels = [...new Set(points.map(p => p.label))].sort();
  const centroids = labels.map(label => {
    const own = points.filter(p => p.label === label);
    return {label, x: mean(own.map(p => p.x)), y: mean(own.map(p => p.y))};
  });
  const ranked = [...points].map(p => ({...p, d: dist(p)})).sort((a, b) => a.d - b.d);
  const neighbours = ranked.slice(0, Math.min(k, ranked.length));
  const votes = labels.map(label => neighbours.filter(n => n.label === label).length);
  const centroidDists = centroids.map(c => ({...c, d: dist(c)}));
  const predicted = method === 'centroid'
    ? centroidDists.reduce((best, c) => c.d < best.d ? c : best).label
    : labels[votes.indexOf(Math.max(...votes))];
  const tie = method === 'knn' && votes.filter(v => v === Math.max(...votes)).length > 1;

  const xMax = numberOr(data.xMax, Math.ceil(Math.max(...points.map(p => p.x), query.x)) + 2);
  const yMax = numberOr(data.yMax, Math.ceil(Math.max(...points.map(p => p.y), query.y)) + 2);
  const W = 560, H = 300, L = 30, R = 14, T = 12, B = 28;
  const px = (v: number) => L + v / xMax * (W - L - R);
  const py = (v: number) => H - B - v / yMax * (H - T - B);
  const place = (e: React.MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const sx = (e.clientX - box.left) / box.width * W, sy = (e.clientY - box.top) / box.height * H;
    const x = Math.round((sx - L) / (W - L - R) * xMax * 2) / 2;
    const y = Math.round((H - B - sy) / (H - T - B) * yMax * 2) / 2;
    setQuery({x: Math.min(xMax, Math.max(0, x)), y: Math.min(yMax, Math.max(0, y))});
  };
  const cls = (label: number) => `is-class-${labels.indexOf(label) % 4}`;

  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · метрические алгоритмы'}
      title={data.title || 'Ближайший центроид и kNN'}
      subtitle={'Щёлкните по полю, чтобы переставить новый объект $\\vec{x}$.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Алгоритм">
            <button type="button" className="asd-pill" aria-pressed={method === 'centroid'} onClick={() => setMethod('centroid')}>Ближайший центроид</button>
            <button type="button" className="asd-pill" aria-pressed={method === 'knn'} onClick={() => setMethod('knn')}>kNN</button>
          </div>
          <div className="asd-toolbar" role="group" aria-label="Метрика">
            {METRICS.map(m => <button key={m.id} type="button" className="asd-pill" aria-pressed={m.id === metricId} onClick={() => setMetricId(m.id)}>{m.label}</button>)}
          </div>
          {method === 'knn' && <label className="asd-slider">
            <span>Число соседей k = <strong>{k}</strong></span>
            <input type="range" min={1} max={points.length} step={1} value={k} onChange={e => setK(Number(e.target.value))}/>
          </label>}
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg ml-click-field" viewBox={`0 0 ${W} ${H}`} role="img" onClick={place}
            aria-label={`Объекты, новый объект (${fmt(query.x)}, ${fmt(query.y)}) и прогноз: ${classes[labels.indexOf(predicted)] ?? predicted}`}>
            {Array.from({length: xMax + 1}, (_, i) => <line key={'x' + i} x1={px(i)} y1={py(0)} x2={px(i)} y2={py(yMax)} stroke="var(--scene-grid)" strokeDasharray={i ? '2 3' : undefined}/>)}
            {Array.from({length: yMax + 1}, (_, i) => <line key={'y' + i} x1={px(0)} y1={py(i)} x2={px(xMax)} y2={py(i)} stroke="var(--scene-grid)" strokeDasharray={i ? '2 3' : undefined}/>)}
            {[0, 5, 10].filter(v => v <= xMax).map(v => <text key={v} x={px(v)} y={py(0) + 16} textAnchor="middle" className="asd-axis-label">{v}</text>)}
            {[0, 5].filter(v => v <= yMax).map(v => <text key={v} x={px(0) - 6} y={py(v) + 4} textAnchor="end" className="asd-axis-label">{v}</text>)}
            {method === 'knn' && neighbours.map(n => <line key={n.id} x1={px(query.x)} y1={py(query.y)} x2={px(n.x)} y2={py(n.y)} className="ml-link"/>)}
            {method === 'centroid' && centroidDists.map(c => <line key={c.label} x1={px(query.x)} y1={py(query.y)} x2={px(c.x)} y2={py(c.y)}
              className={'ml-link' + (c.label === predicted ? ' is-chosen' : '')}/>)}
            {points.map(p => <g key={p.id}>
              <circle cx={px(p.x)} cy={py(p.y)} r={6.5} className={`ml-point ${cls(p.label)}`}/>
              <text x={px(p.x)} y={py(p.y) - 10} textAnchor="middle" className="asd-object-id">{p.id}({fmt(p.x)}, {fmt(p.y)})</text>
            </g>)}
            {method === 'centroid' && centroids.map(c => <g key={c.label}>
              <rect x={px(c.x) - 5} y={py(c.y) - 5} width={10} height={10} className={`ml-point ${cls(c.label)} is-centroid`}/>
              <text x={px(c.x) - 8} y={py(c.y) + 14} textAnchor="end" className="asd-object-id">μ{labels.indexOf(c.label) + 1}</text>
            </g>)}
            <circle cx={px(query.x)} cy={py(query.y)} r={7} className={`ml-query ${cls(predicted)}`}/>
            <text x={px(query.x)} y={py(query.y) + 20} textAnchor="middle" className="ml-marker-label">x = ({fmt(query.x)}, {fmt(query.y)})</text>
          </svg>
          <table className="ml-table" aria-label="Расстояния до нового объекта">
            <thead><tr><th scope="col">{method === 'centroid' ? 'центроид' : 'объект'}</th><th scope="col">класс</th><th scope="col">d({metricId === 'l1' ? 'L1' : metricId === 'l2' ? 'L2' : 'L∞'})</th></tr></thead>
            <tbody>
              {method === 'centroid'
                ? centroidDists.map(c => <tr key={c.label} className={c.label === predicted ? 'is-hit' : undefined}>
                    <td>μ{labels.indexOf(c.label) + 1} = ({fmt(c.x)}, {fmt(c.y)})</td><td>{classes[labels.indexOf(c.label)] ?? c.label}</td><td>{c.d.toFixed(2)}</td>
                  </tr>)
                : ranked.map((n, i) => <tr key={n.id} className={i < k ? 'is-hit' : undefined}>
                    <td>{i + 1}. {n.id}({fmt(n.x)}, {fmt(n.y)})</td><td>{classes[labels.indexOf(n.label)] ?? n.label}</td><td>{n.d.toFixed(2)}</td>
                  </tr>)}
            </tbody>
          </table>
          <p className="asd-verdict">
            {method === 'centroid'
              ? <>Ближе центроид μ{labels.indexOf(predicted) + 1} — прогноз: <strong>{classes[labels.indexOf(predicted)] ?? predicted}</strong>.</>
              : <>Голоса среди {k} ближайших: {labels.map((l, i) => `${classes[i] ?? l} — ${votes[i]}`).join(', ')}.
                {tie ? ' Ничья: результат зависит от правила разбиения ничьих.' : <> Прогноз: <strong>{classes[labels.indexOf(predicted)] ?? predicted}</strong>.</>}</>}
          </p>
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Разбиение выборки: KFold (с перемешиванием и без) против ShuffleSplit.
// JSON: n — число объектов, k — число фолдов/разбиений, testSize — доля теста для ShuffleSplit.
// ---------------------------------------------------------------------------
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function shuffled(n: number, rand: () => number): number[] {
  const a = Array.from({length: n}, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function KFoldSplitLab({data}: {data: MlWidgetData}) {
  const n = Math.max(4, Math.min(30, numberOr(data.n, 12)));
  const testSize = numberOr(data.testSize, 0.25);
  const [k, setK] = useState(numberOr(data.k, 4));
  const [method, setMethod] = useState<'kfold' | 'shuffle-split'>('kfold');
  const [shuffle, setShuffle] = useState(false);
  const [seed, setSeed] = useState(42);

  const splits = useMemo(() => {
    const rand = mulberry32(seed);
    if (method === 'kfold') {
      const order = shuffle ? shuffled(n, rand) : Array.from({length: n}, (_, i) => i);
      // как в sklearn: первые n % k фолдов на один объект больше
      const sizes = Array.from({length: k}, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0));
      let start = 0;
      return sizes.map(size => {
        const test = new Set(order.slice(start, start + size));
        start += size;
        return test;
      });
    }
    const m = Math.max(1, Math.round(n * testSize));
    return Array.from({length: k}, () => new Set(shuffled(n, rand).slice(0, m)));
  }, [method, shuffle, seed, n, k, testSize]);
  const timesInTest = Array.from({length: n}, (_, i) => splits.filter(s => s.has(i)).length);
  const never = timesInTest.filter(t => t === 0).length;
  const often = timesInTest.filter(t => t > 1).length;

  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · кросс-валидация'}
      title={data.title || 'KFold и ShuffleSplit'}
      subtitle={'Строка — одно разбиение; закрашенные клетки — объекты, попавшие в тест.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Способ разбиения">
            <button type="button" className="asd-pill" aria-pressed={method === 'kfold'} onClick={() => setMethod('kfold')}>KFold</button>
            <button type="button" className="asd-pill" aria-pressed={method === 'shuffle-split'} onClick={() => setMethod('shuffle-split')}>ShuffleSplit</button>
          </div>
          {method === 'kfold' && <div className="asd-toolbar" role="group" aria-label="Перемешивание">
            <button type="button" className="asd-pill" aria-pressed={!shuffle} onClick={() => setShuffle(false)}>shuffle=False</button>
            <button type="button" className="asd-pill" aria-pressed={shuffle} onClick={() => setShuffle(true)}>shuffle=True</button>
          </div>}
          <label className="asd-slider">
            <span>{method === 'kfold' ? 'Фолдов' : 'Разбиений'} k = <strong>{k}</strong></span>
            <input type="range" min={2} max={Math.min(n, 10)} step={1} value={k} onChange={e => setK(Number(e.target.value))}/>
          </label>
          {(method === 'shuffle-split' || shuffle) && <button type="button" className="asd-action" onClick={() => setSeed(seed + 1)}>Перемешать заново</button>}
        </div>
        <div className="theory-spread-content">
          <table className="ml-table ml-split-grid" aria-label="Объекты в тесте по разбиениям">
            <thead><tr><th scope="col"/>{timesInTest.map((_, i) => <th key={i} scope="col">{i + 1}</th>)}</tr></thead>
            <tbody>
              {splits.map((test, r) => <tr key={r}>
                <th scope="row">{method === 'kfold' ? 'Fold' : 'Split'} {r + 1}</th>
                {timesInTest.map((_, i) => <td key={i} className={test.has(i) ? 'is-test' : 'is-train'} aria-label={test.has(i) ? 'тест' : 'обучение'}/>)}
              </tr>)}
            </tbody>
            <tfoot><tr><th scope="row">в тесте</th>{timesInTest.map((t, i) => <td key={i} className={t === 1 ? undefined : 'is-odd'}>{t}</td>)}</tr></tfoot>
          </table>
          <p className="asd-verdict">
            {method === 'kfold'
              ? `Каждый объект попадает в тест ровно один раз: ${k} ${plural(k, 'фолд', 'фолда', 'фолдов')} покрывают все ${n} ${plural(n, 'объект', 'объекта', 'объектов')}.`
              : `Каждый раз — новое случайное разбиение (тест ${Math.round(testSize * 100)}%): ни разу в тест не попали ${never}, несколько раз — ${often}.`}
          </p>
        </div>
      </div>
    </WidgetShell>
  );
}

function samplesOf(value: unknown): Sample[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(s => s && typeof s === 'object' && typeof s.label === 'string')
    .map(s => ({label: s.label as string, values: numbers(s.values)}))
    .filter(s => s.values.length > 0);
}


// ---------------------------------------------------------------------------
// Парная регрессия: прямая w0 + w1·x, остатки и их квадраты (вклад в RSS).
// JSON: points [[x, y], ...], xMax, yMax, w0?, w1?, w0Range?, w1Range?.
// Оси в одном масштабе, чтобы квадрат остатка был квадратом.
// ---------------------------------------------------------------------------
function RssSquaresLab({data, points}: {data: MlWidgetData; points: Array<[number, number]>}) {
  const xMax = numberOr(data.xMax, Math.max(...points.map(p => p[0])) * 1.2);
  const yMax = numberOr(data.yMax, Math.max(...points.map(p => p[1])) * 1.2);
  const r0 = numbers(data.w0Range), r1 = numbers(data.w1Range);
  const [w0lo, w0hi] = r0.length === 2 ? r0 : [-yMax, yMax];
  const [w1lo, w1hi] = r1.length === 2 ? r1 : [-2, 2];
  const n = points.length;
  const mx = mean(points.map(p => p[0])), my = mean(points.map(p => p[1]));
  const sxy = points.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0);
  const sxx = points.reduce((a, [x]) => a + (x - mx) ** 2, 0);
  const opt = {w1: sxy / sxx, w0: my - (sxy / sxx) * mx};
  const [w0, setW0] = useState(numberOr(data.w0, 0));
  const [w1, setW1] = useState(numberOr(data.w1, 1));
  const rows = points.map(([x, y]) => { const yh = w0 + w1 * x; return {x, y, yh, e: y - yh}; });
  const rss = rows.reduce((a, r) => a + r.e * r.e, 0);
  const rssOpt = points.reduce((a, [x, y]) => a + (y - opt.w0 - opt.w1 * x) ** 2, 0);

  const S = 6.4, L = 34, B = 26, T = 10, R = 14;
  const W = L + xMax * S + R, H = T + yMax * S + B;
  const px = (x: number) => L + x * S, py = (y: number) => T + (yMax - y) * S;
  const yAt = (x: number) => w0 + w1 * x;
  const step = (hi: number, lo: number) => (hi - lo > 10 ? 0.1 : 0.01);
  const isOpt = Math.abs(w0 - opt.w0) < 0.01 && Math.abs(w1 - opt.w1) < 0.001;
  const ticks = (max: number) => Array.from({length: Math.floor(max / 10) + 1}, (_, i) => i * 10);

  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · RSS'}
      title={data.title || 'Квадраты остатков и RSS'}
      subtitle={'Подбирайте $w_0$ и $w_1$: площадь квадратов — вклад объектов в RSS.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <label className="asd-slider">
            <span><MathText text="$w_0$" inline/> = <strong>{fmt(w0)}</strong></span>
            <input type="range" min={w0lo} max={w0hi} step={step(w0hi, w0lo)} value={w0} onChange={e => setW0(Number(e.target.value))}/>
          </label>
          <label className="asd-slider">
            <span><MathText text="$w_1$" inline/> = <strong>{fmt(w1)}</strong></span>
            <input type="range" min={w1lo} max={w1hi} step={step(w1hi, w1lo)} value={w1} onChange={e => setW1(Number(e.target.value))}/>
          </label>
          <div className="asd-toolbar" role="group" aria-label="Поставить параметры">
            <button type="button" className="asd-pill" aria-pressed={isOpt} onClick={() => { setW0(opt.w0); setW1(opt.w1); }}>
              МНК: ŷ = {fmt(opt.w0)} + {fmt(opt.w1)}x
            </button>
          </div>
          <p className="asd-verdict">RSS = <strong>{fmt(rss)}</strong>, MSE = RSS / {n} = <strong>{fmt(rss / n)}</strong>
            {isOpt ? ' — минимум.' : `; минимум RSS = ${fmt(rssOpt)}.`}</p>
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`} role="img"
            aria-label={`Точки, прямая ŷ = ${fmt(w0)} + ${fmt(w1)}x и квадраты остатков, RSS = ${fmt(rss)}`}>
            <defs><clipPath id="rss-plot"><rect x={L} y={T} width={xMax * S} height={yMax * S}/></clipPath></defs>
            <line x1={L} y1={py(0)} x2={px(xMax)} y2={py(0)} stroke="var(--scene-axis)"/>
            <line x1={L} y1={py(0)} x2={L} y2={T} stroke="var(--scene-axis)"/>
            {ticks(xMax).map(v => <text key={`x${v}`} x={px(v)} y={py(0) + 16} textAnchor="middle" className="asd-axis-label">{v}</text>)}
            {ticks(yMax).map(v => <text key={`y${v}`} x={L - 6} y={py(v) + 4} textAnchor="end" className="asd-axis-label">{v}</text>)}
            <g clipPath="url(#rss-plot)">
              {rows.map((r, i) => {
                const side = Math.abs(r.e) * S;
                const left = px(r.x) + side > px(xMax) ? px(r.x) - side : px(r.x);
                return <rect key={`s${i}`} x={left} y={py(Math.max(r.y, r.yh))} width={side} height={side} className="ml-rss-square"/>;
              })}
              <line x1={px(0)} y1={py(yAt(0))} x2={px(xMax)} y2={py(yAt(xMax))} className="ml-curve is-mse"/>
              {rows.map((r, i) => <line key={`e${i}`} x1={px(r.x)} y1={py(r.y)} x2={px(r.x)} y2={py(r.yh)} className="ml-link"/>)}
            </g>
            {rows.map((r, i) => <circle key={`p${i}`} cx={px(r.x)} cy={py(r.y)} r={4.5} className="asd-object is-positive"/>)}
          </svg>
          <table className="ml-table" aria-label="Остатки объектов">
            <thead><tr><th scope="col">x</th><th scope="col">y</th><th scope="col">ŷ</th><th scope="col">e = y − ŷ</th><th scope="col">e²</th></tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i}><td>{fmt(r.x)}</td><td>{fmt(r.y)}</td><td>{fmt(r.yh)}</td><td>{fmt(r.e)}</td><td>{fmt(r.e * r.e)}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row" colSpan={4}>RSS</th><td>{fmt(rss)}</td></tr></tfoot>
          </table>
        </div>
      </div>
    </WidgetShell>
  );
}


// ---------------------------------------------------------------------------
// Логлосс как «мера неожиданности»: штраф −log p за предсказанную вероятность
// фактического исхода. JSON: forecasts [{label, p}], outcome (1 | -1), p?.
// ---------------------------------------------------------------------------
type Forecast = {label: string; p: number};

function LoglossForecastLab({data, forecasts}: {data: MlWidgetData; forecasts: Forecast[]}) {
  const [p, setP] = useState(numberOr(data.p, forecasts[0].p));
  const [outcome, setOutcome] = useState<1 | -1>(data.outcome === -1 ? -1 : 1);
  const loss = (q: number) => -Math.log(outcome === 1 ? q : 1 - q);
  const W = 520, H = 220, L = 36, R = 14, T = 12, B = 30, yMax = 4;
  const px = (q: number) => L + q * (W - L - R);
  const py = (v: number) => T + (1 - Math.min(v, yMax) / yMax) * (H - T - B);
  const curve = (k: 1 | -1) => Array.from({length: 199}, (_, i) => (i + 1) / 200)
    .map((q, i) => `${i ? 'L' : 'M'}${px(q).toFixed(1)} ${py(-Math.log(k === 1 ? q : 1 - q)).toFixed(1)}`).join('');
  const rows = forecasts.map(f => ({...f, loss: loss(f.p)}));
  const best = Math.min(...rows.map(r => r.loss));
  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · logloss'}
      title={data.title || 'Штраф логлосса за уверенность'}
      subtitle={'Штраф объекта — $-\\log$ вероятности, которую модель дала фактическому классу.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Фактический класс">
            <button type="button" className="asd-pill" aria-pressed={outcome === 1} onClick={() => setOutcome(1)}>объект класса +1</button>
            <button type="button" className="asd-pill" aria-pressed={outcome === -1} onClick={() => setOutcome(-1)}>объект класса −1</button>
          </div>
          <label className="asd-slider">
            <span>Предсказанная вероятность класса +1: p = <strong>{fmt(p)}</strong></span>
            <input type="range" min={0.01} max={0.99} step={0.01} value={p} onChange={e => setP(Number(e.target.value))}/>
          </label>
          <div className="asd-toolbar" role="group" aria-label="Прогнозы из примера">
            {forecasts.map(f => (
              <button key={f.label} type="button" className="asd-pill" aria-pressed={Math.abs(p - f.p) < 0.005} onClick={() => setP(f.p)}>
                {f.label}: p = {fmt(f.p)}
              </button>
            ))}
          </div>
          <p className="asd-verdict">Штраф = <MathText text={outcome === 1 ? '$-\\log p$' : '$-\\log(1-p)$'} inline/> = <strong>{fmt(loss(p))}</strong></p>
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Кривая штрафа, p = ${fmt(p)}, штраф ${fmt(loss(p))}`}>
            <line x1={L} y1={py(0)} x2={W - R} y2={py(0)} stroke="var(--scene-axis)"/>
            <line x1={L} y1={T} x2={L} y2={py(0)} stroke="var(--scene-axis)"/>
            {[0, 0.25, 0.5, 0.75, 1].map(q => <text key={q} x={px(q)} y={H - 10} textAnchor="middle" className="asd-axis-label">{q}</text>)}
            {[0, 1, 2, 3, 4].map(v => <text key={v} x={L - 6} y={py(v) + 4} textAnchor="end" className="asd-axis-label">{v}</text>)}
            <path d={curve(outcome === 1 ? -1 : 1)} className="ml-curve is-mae" opacity={0.35}/>
            <path d={curve(outcome)} className="ml-curve is-mse"/>
            <line x1={px(p)} y1={T} x2={px(p)} y2={py(0)} stroke="var(--scene-marker)" strokeDasharray="4 3"/>
            <circle cx={px(p)} cy={py(loss(p))} r={5} className="ml-dot is-mse"/>
          </svg>
          <table className="ml-table" aria-label="Штрафы прогнозов">
            <thead><tr><th scope="col">прогноз</th><th scope="col">p</th><th scope="col">штраф</th><th scope="col">во сколько раз больше лучшего</th></tr></thead>
            <tbody>{rows.map(r => <tr key={r.label} className={r.loss === best ? 'is-hit' : undefined}>
              <td>{r.label}</td><td>{fmt(r.p)}</td><td>{fmt(r.loss)}</td><td>{r.loss === best ? '—' : fmt(r.loss / best)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Жадный CART-сплит по Gini: перебор порогов в текущем узле, выигрыш Q,
// спуск в дочерний узел. JSON: features [string, string], classes [string, string],
// points [{x, y, label: 0 | 1}].
// ---------------------------------------------------------------------------
type TreePoint = {x: number; y: number; label: number};
type TreeSplit = {f: 0 | 1; t: number};
type TreeStep = TreeSplit & {side: 'l' | 'r'};

function gini(pts: TreePoint[]): number {
  if (!pts.length) return 0;
  const p1 = pts.filter(p => p.label === 1).length / pts.length;
  return 1 - (p1 ** 2 + (1 - p1) ** 2);
}

function TreeSplitLab({data, points}: {data: MlWidgetData; points: TreePoint[]}) {
  const features = Array.isArray(data.features) ? (data.features as string[]) : ['x₁', 'x₂'];
  const classes = Array.isArray(data.classes) ? (data.classes as string[]) : ['класс 0', 'класс 1'];
  const f3 = (v: number) => (Math.abs(v) < 5e-4 ? '0' : v.toFixed(3));
  const [path, setPath] = useState<TreeStep[]>([]);
  const val = (p: TreePoint, f: 0 | 1) => (f === 0 ? p.x : p.y);
  const inNode = (p: TreePoint) => path.every(s => (val(p, s.f) <= s.t) === (s.side === 'l'));
  const node = points.filter(inNode);
  const h0 = gini(node);
  const candidates = ([0, 1] as const).flatMap(f => {
    const vs = [...new Set(node.map(p => val(p, f)))].sort((a, b) => a - b);
    return vs.slice(1).map((v, i) => {
      const t = (vs[i] + v) / 2;
      const l = node.filter(p => val(p, f) <= t), r = node.filter(p => val(p, f) > t);
      const w = (l.length * gini(l) + r.length * gini(r)) / node.length;
      return {f, t, l, r, w, q: h0 - w};
    });
  });
  const bestQ = Math.max(...candidates.map(c => c.q), 0);
  const [chosen, setChosen] = useState<TreeSplit | null>(null);
  const cur = candidates.find(c => chosen && c.f === chosen.f && c.t === chosen.t) ?? null;
  const counts = (pts: TreePoint[]) => `(${pts.filter(p => p.label === 0).length}, ${pts.filter(p => p.label === 1).length})`;
  const go = (next: TreeStep[]) => { setPath(next); setChosen(null); };

  const xMax = Math.max(...points.map(p => p.x)) + 1, yMax = Math.max(...points.map(p => p.y)) + 1;
  const S = 48, L = 34, B = 30, T = 10, R = 12;
  const W = L + xMax * S + R, H = T + yMax * S + B;
  const px = (x: number) => L + x * S, py = (y: number) => T + (yMax - y) * S;
  const box = path.reduce((b, s) => {
    const k = s.f === 0 ? (s.side === 'l' ? 'x1' : 'x0') : (s.side === 'l' ? 'y1' : 'y0');
    return {...b, [k]: s.t};
  }, {x0: -0.5, x1: xMax - 0.5, y0: -0.5, y1: yMax - 0.5});
  const cut = (s: TreeSplit, b: typeof box) => s.f === 0
    ? {x1: px(s.t), x2: px(s.t), y1: py(b.y0), y2: py(b.y1)}
    : {x1: px(b.x0), x2: px(b.x1), y1: py(s.t), y2: py(s.t)};
  const boxes = path.map((_, i) => path.slice(0, i).reduce((b, s) => {
    const k = s.f === 0 ? (s.side === 'l' ? 'x1' : 'x0') : (s.side === 'l' ? 'y1' : 'y0');
    return {...b, [k]: s.t};
  }, {x0: -0.5, x1: xMax - 0.5, y0: -0.5, y1: yMax - 0.5}));
  const label = (s: TreeSplit, side: 'l' | 'r' = 'l') => `${features[s.f]} ${side === 'l' ? '≤' : '>'} ${s.t}`;

  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · CART'}
      title={data.title || 'Жадный выбор сплита по Gini'}
      subtitle={'Выберите порог: $Q = H(R) - \\frac{|R_l|}{|R|}H(R_l) - \\frac{|R_r|}{|R|}H(R_r)$.'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Текущий узел">
            <button type="button" className="asd-pill" aria-pressed={!path.length} onClick={() => go([])}>Корень</button>
            {path.map((s, i) => (
              <button key={i} type="button" className="asd-pill" aria-pressed={i === path.length - 1} onClick={() => go(path.slice(0, i + 1))}>
                {label(s, s.side)}
              </button>
            ))}
          </div>
          <p className="asd-verdict">В узле {node.length} {plural(node.length, 'объект', 'объекта', 'объектов')} {counts(node)}, Gini <MathText text="$H(R)$" inline/> = <strong>{f3(h0)}</strong>
            {h0 === 0 ? ' — узел чистый, это лист.' : '.'}</p>
          {h0 > 0 && <div className="asd-toolbar" role="group" aria-label="Пороги-кандидаты">
            {candidates.map(c => (
              <button key={`${c.f}-${c.t}`} type="button" className="asd-pill" aria-pressed={cur === c} onClick={() => setChosen({f: c.f, t: c.t})}>
                {label(c)}
              </button>
            ))}
          </div>}
          {cur && <p className="asd-verdict">
            Слева {counts(cur.l)}, Gini {f3(gini(cur.l))}; справа {counts(cur.r)}, Gini {f3(gini(cur.r))}.
            Взвешенный Gini = <strong>{f3(cur.w)}</strong>, <MathText text="$Q$" inline/> = <strong>{f3(cur.q)}</strong>
            {Math.abs(cur.q - bestQ) < 1e-9 ? ' — максимум в этом узле.' : `; лучший Q = ${f3(bestQ)}.`}
          </p>}
          {cur && <div className="asd-toolbar" role="group" aria-label="Спуститься в дочерний узел">
            {(['l', 'r'] as const).filter(side => gini(side === 'l' ? cur.l : cur.r) > 0).map(side => (
              <button key={side} type="button" className="asd-pill" onClick={() => go([...path, {f: cur.f, t: cur.t, side}])}>
                Делить дальше: {label(cur, side)}
              </button>
            ))}
          </div>}
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img"
            aria-label={`Объекты по признакам «${features[0]}» и «${features[1]}»${cur ? `, сплит ${label(cur)}, Q = ${f3(cur.q)}` : ''}`}>
            <rect x={px(box.x0)} y={py(box.y1)} width={(box.x1 - box.x0) * S} height={(box.y1 - box.y0) * S} className="ml-node-region"/>
            {Array.from({length: xMax}, (_, i) => <text key={'x' + i} x={px(i)} y={py(-0.5) + 18} textAnchor="middle" className="asd-axis-label">{i}</text>)}
            {Array.from({length: yMax}, (_, i) => <text key={'y' + i} x={px(-0.5) - 8} y={py(i) + 4} textAnchor="end" className="asd-axis-label">{i}</text>)}
            <text x={px(xMax - 0.5)} y={H - 2} textAnchor="end" className="asd-axis-label">{features[0]}</text>
            {path.map((s, i) => <line key={i} {...cut(s, boxes[i])} className="ml-tree-cut"/>)}
            {cur && <line {...cut(cur, box)} className="ml-tree-cut is-candidate"/>}
            {points.map((p, i) => (
              <circle key={i} cx={px(p.x)} cy={py(p.y)} r={8} className={`ml-point is-class-${p.label}`} opacity={inNode(p) ? 1 : 0.25}/>
            ))}
          </svg>
          <p className="ml-legend">
            <span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" className="ml-point is-class-0"/></svg> {classes[0]}</span>
            <span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" className="ml-point is-class-1"/></svg> {classes[1]}</span>
          </p>
          {h0 > 0 && <table className="ml-table" aria-label="Все пороги в текущем узле">
            <thead><tr><th scope="col">Сплит</th><th scope="col">Левый ({classes[0]}, {classes[1]})</th><th scope="col">Правый</th><th scope="col">Взвеш. Gini</th><th scope="col">Q</th></tr></thead>
            <tbody>{candidates.map(c => (
              <tr key={`${c.f}-${c.t}`} className={Math.abs(c.q - bestQ) < 1e-9 ? 'is-hit' : undefined}>
                <td>{label(c)}</td><td>{counts(c.l)}</td><td>{counts(c.r)}</td><td>{f3(c.w)}</td><td>{f3(c.q)}</td>
              </tr>
            ))}</tbody>
          </table>}
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Голосование базовых моделей: клик по ячейке меняет «верно/ошибка», мода — ответ
// ансамбля. JSON: cases [{label, rows: number[][] (1 — верный ответ)}].
// ---------------------------------------------------------------------------
type VoteCase = {label: string; rows: number[][]};

function MajorityVoteLab({data, cases}: {data: MlWidgetData; cases: VoteCase[]}) {
  const [ci, setCi] = useState(0);
  const [rows, setRows] = useState<number[][]>(cases[0].rows.map(r => [...r]));
  const pick = (i: number) => { setCi(i); setRows(cases[i].rows.map(r => [...r])); };
  const flip = (r: number, c: number) => setRows(rows.map((row, i) => i === r ? row.map((v, j) => j === c ? 1 - v : v) : row));
  const n = rows[0].length;
  const mode = Array.from({length: n}, (_, j) => (rows.reduce((a, row) => a + row[j], 0) * 2 > rows.length ? 1 : 0));
  const acc = (row: number[]) => row.reduce((a, v) => a + v, 0) / n;
  const best = Math.max(...rows.map(acc));
  const ens = acc(mode);
  const pct = (v: number) => `${Math.round(v * 100)} %`;
  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · голосование'}
      title={data.title || 'Мода ансамбля и непохожие ошибки'}
      subtitle="1 — модель ответила верно, 0 — ошиблась. Нажмите на ячейку, чтобы поменять ответ."
    >
      <div className="asd-toolbar" role="group" aria-label="Случаи">
        {cases.map((c, i) => <button key={c.label} type="button" className="asd-pill" aria-pressed={i === ci} onClick={() => pick(i)}>{c.label}</button>)}
      </div>
      <table className="ml-table ml-vote-grid" aria-label="Ответы базовых моделей и моды">
        <thead><tr><th scope="col">Объект</th>{mode.map((_, j) => <th key={j} scope="col">{j + 1}</th>)}<th scope="col">Точность</th></tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <th scope="row"><MathText text={`$b_{${i + 1}}$`} inline/></th>
              {row.map((v, j) => (
                <td key={j}><button type="button" className={'ml-vote-cell' + (v ? '' : ' is-wrong')} aria-label={`b${i + 1}, объект ${j + 1}: ${v ? 'верно' : 'ошибка'}`} onClick={() => flip(i, j)}>{v}</button></td>
              ))}
              <td>{pct(acc(row))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><th scope="row">Мода</th>{mode.map((v, j) => <td key={j} className={v ? undefined : 'is-wrong'}>{v}</td>)}<td><strong>{pct(ens)}</strong></td></tr></tfoot>
      </table>
      <p className="asd-verdict">Ансамбль {pct(ens)} при лучшей базовой модели {pct(best)}{ens > best + 1e-9 ? ' — ошибки компенсируют друг друга.' : ens < best - 1e-9 ? ' — ансамбль хуже одной модели: ошибки пересеклись неудачно.' : ' — выигрыша нет.'}</p>
    </WidgetShell>
  );
}


// ---------------------------------------------------------------------------
// Дисперсия усреднения K базисов с попарной корреляцией ρ:
// Var[a] = ρσ² + (1 − ρ)σ²/K. JSON: K, sigma2, rhos (пресеты).
// ---------------------------------------------------------------------------
function EnsembleVarianceLab({data}: {data: MlWidgetData}) {
  const sigma2 = numberOr(data.sigma2, 1);
  const rhos = numbers(data.rhos);
  const [K, setK] = useState(numberOr(data.K, 100));
  const [rho, setRho] = useState(rhos[0] ?? 0);
  const v = (r: number, k: number) => r * sigma2 + (1 - r) * sigma2 / k;
  const f3 = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(3).replace(/0+$/, ''));
  const W = 520, H = 200, L = 40, R = 14, T = 12, B = 30;
  const px = (k: number) => L + (Math.log(k) / Math.log(200)) * (W - L - R);
  const py = (x: number) => T + (1 - x / sigma2) * (H - T - B);
  const curve = Array.from({length: 200}, (_, i) => i + 1).map((k, i) => `${i ? 'L' : 'M'}${px(k).toFixed(1)} ${py(v(rho, k)).toFixed(1)}`).join('');
  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · дисперсия ансамбля'}
      title={data.title || 'Сколько даёт усреднение коррелированных моделей'}
      subtitle={'$\\operatorname{Var}[a]=\\rho\\,\\sigma^{2}+\\frac{1-\\rho}{K}\\sigma^{2}$'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <label className="asd-slider">
            <span>Корреляция базисов <MathText text="$\rho$" inline/> = <strong>{f3(rho)}</strong></span>
            <input type="range" min={0} max={1} step={0.01} value={rho} onChange={e => setRho(Number(e.target.value))}/>
          </label>
          <label className="asd-slider">
            <span>Число базисов <MathText text="$K$" inline/> = <strong>{K}</strong></span>
            <input type="range" min={1} max={200} step={1} value={K} onChange={e => setK(Number(e.target.value))}/>
          </label>
          {rhos.length > 0 && <div className="asd-toolbar" role="group" aria-label="Значения ρ из примера">
            {rhos.map(r => <button key={r} type="button" className="asd-pill" aria-pressed={Math.abs(rho - r) < 1e-9} onClick={() => setRho(r)}>ρ = {f3(r)}</button>)}
          </div>}
          <p className="asd-verdict"><MathText text="$\operatorname{Var}[a]$" inline/> = {f3(rho * sigma2)} + {f3((1 - rho) * sigma2 / K)} = <strong>{f3(v(rho, K))}</strong>
            {v(rho, K) > 0 ? ` — в ${(sigma2 / v(rho, K)).toFixed(1).replace('.0', '')} раз меньше, чем у одного базиса (σ² = ${f3(sigma2)}).` : '.'}
            {' '}Предел при K → ∞: {f3(rho * sigma2)}.</p>
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Дисперсия ансамбля в зависимости от K при ρ = ${f3(rho)}`}>
            <line x1={L} y1={py(0)} x2={W - R} y2={py(0)} stroke="var(--scene-axis)"/>
            <line x1={L} y1={py(0)} x2={L} y2={T} stroke="var(--scene-axis)"/>
            {[1, 10, 100, 200].map(k => <text key={k} x={px(k)} y={py(0) + 16} textAnchor="middle" className="asd-axis-label">{k}</text>)}
            {[0, 0.5, 1].map(x => <text key={x} x={L - 6} y={py(x * sigma2) + 4} textAnchor="end" className="asd-axis-label">{f3(x * sigma2)}</text>)}
            <text x={W - R} y={H - 2} textAnchor="end" className="asd-axis-label">K (лог. шкала)</text>
            <line x1={L} y1={py(rho * sigma2)} x2={W - R} y2={py(rho * sigma2)} className="ml-tree-cut is-candidate"/>
            <path d={curve} className="ml-curve is-mse" fill="none"/>
            <circle cx={px(K)} cy={py(v(rho, K))} r={5} className="ml-point is-class-0"/>
          </svg>
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Бустинг пнями на квадратичной ошибке: каждое дерево учится на остатках,
// в ансамбль входит η·b_k. JSON: points [[x, y]], eta, etas?, steps?, xLabel?, yLabel?.
// ---------------------------------------------------------------------------
type Stump = {t: number; left: number; right: number; sse: number};

function fitStumps(xs: number[], r: number[]): Stump[] {
  const u = [...new Set(xs)].sort((a, b) => a - b);
  return u.slice(1).map((v, i) => {
    const t = (u[i] + v) / 2;
    const L = r.filter((_, j) => xs[j] <= t), R = r.filter((_, j) => xs[j] > t);
    const ml = mean(L), mr = mean(R);
    const sse = L.reduce((s, x) => s + (x - ml) ** 2, 0) + R.reduce((s, x) => s + (x - mr) ** 2, 0);
    return {t, left: ml, right: mr, sse};
  });
}

function BoostingStumpsLab({data, points}: {data: MlWidgetData; points: Array<[number, number]>}) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const etas = numbers(data.etas);
  const maxSteps = Math.max(1, Math.min(10, numberOr(data.steps, 3)));
  const [eta, setEta] = useState(numberOr(data.eta, 0.5));
  const [k, setK] = useState(0);
  const nf = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(+v.toFixed(4))).replace('.', ',').replace(/^-/, '−');
  const sg = (v: number) => (v > 1e-12 ? '+' : '') + nf(v);
  const run = useMemo(() => {
    const a0 = mean(ys);
    let pred = ys.map(() => a0);
    const trees: Stump[] = [];
    const cands: Stump[][] = [];
    const preds = [pred];
    for (let i = 0; i < maxSteps; i++) {
      const r = ys.map((y, j) => y - pred[j]);
      const c = fitStumps(xs, r);
      const best = c.reduce((b, x) => (x.sse < b.sse - 1e-12 ? x : b), c[0]);
      cands.push(c);
      trees.push(best);
      pred = pred.map((p, j) => p + eta * (xs[j] <= best.t ? best.left : best.right));
      preds.push(pred);
    }
    return {a0, trees, cands, preds};
  }, [xs.join(), ys.join(), eta, maxSteps]);
  const pred = run.preds[k];
  const resid = ys.map((y, j) => y - pred[j]);
  const mse = (p: number[]) => mean(ys.map((y, j) => (y - p[j]) ** 2));
  const next = k < maxSteps ? run.trees[k] : null;
  const W = 520, H = 220, L = 40, R = 14, T = 12, B = 32;
  const x0 = Math.min(...xs), x1 = Math.max(...xs), pad = (x1 - x0) / 8 || 1;
  const yAll = [...ys, ...run.preds.flat()], y0 = Math.floor(Math.min(...yAll)) - 1, y1 = Math.ceil(Math.max(...yAll)) + 1;
  const px = (x: number) => L + ((x - x0 + pad) / (x1 - x0 + 2 * pad)) * (W - L - R);
  const py = (y: number) => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  // ступенчатая функция a_k(x): значения постоянны между порогами всех деревьев
  const cuts = [...new Set(run.trees.slice(0, k).map(t => t.t))].sort((a, b) => a - b);
  const valueAt = (x: number) => run.a0 + run.trees.slice(0, k).reduce((s, t) => s + eta * (x <= t.t ? t.left : t.right), 0);
  const edges = [x0 - pad, ...cuts, x1 + pad];
  const step = edges.slice(1).map((e, i) => {
    const v = valueAt((edges[i] + e) / 2);
    return `${i ? 'L' : 'M'}${px(edges[i]).toFixed(1)} ${py(v).toFixed(1)}L${px(e).toFixed(1)} ${py(v).toFixed(1)}`;
  }).join('');
  const xl = String(data.xLabel || 'x'), yl = String(data.yLabel || 'y');
  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · градиентный бустинг'}
      title={data.title || 'Бустинг пнями: каждое дерево учится на остатках'}
      subtitle={'$r_i = y_i - a_{k-1}(x_i)$, $a_k(x) = a_{k-1}(x) + \\eta\\, b_k(x)$'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <div className="asd-toolbar" role="group" aria-label="Шаг бустинга">
            {Array.from({length: maxSteps + 1}, (_, i) => (
              <button key={i} type="button" className="asd-pill" aria-pressed={k === i} onClick={() => setK(i)}>{i ? `${i} ${plural(i, 'дерево', 'дерева', 'деревьев')}` : 'Константа'}</button>
            ))}
          </div>
          {etas.length > 1 && <div className="asd-toolbar" role="group" aria-label="Темп обучения">
            {etas.map(e => <button key={e} type="button" className="asd-pill" aria-pressed={Math.abs(eta - e) < 1e-9} onClick={() => setEta(e)}>η = {nf(e)}</button>)}
          </div>}
          <p className="asd-verdict">
            {k === 0
              ? <>Начальное приближение — среднее отклика: <MathText text="$a_0$" inline/> = <strong>{nf(run.a0)}</strong>. </>
              : <>Дерево <MathText text={`$b_{${k}}$`} inline/>: порог <MathText text={`$x\\le ${nf(run.trees[k - 1].t)}$`} inline/>, листья {sg(run.trees[k - 1].left)} и {sg(run.trees[k - 1].right)}; в ансамбль вошло η·b = {sg(eta * run.trees[k - 1].left)} и {sg(eta * run.trees[k - 1].right)}. </>}
            MSE = <strong>{nf(mse(pred))}</strong>{k > 0 ? ` (было ${nf(mse(run.preds[k - 1]))})` : ''}.
          </p>
          {next && <>
            <p className="asd-verdict">Следующее дерево учится на столбце остатков и перебирает пороги:</p>
            <table className="ml-table" aria-label={`Пороги-кандидаты для дерева ${k + 1}`}>
              <thead><tr><th scope="col">Порог</th><th scope="col">Левый лист</th><th scope="col">Правый лист</th><th scope="col">SSE</th></tr></thead>
              <tbody>{run.cands[k].map(c => (
                <tr key={c.t} className={c === next ? 'is-hit' : undefined}>
                  <td><MathText text={`$x\\le ${nf(c.t)}$`} inline/></td><td>{nf(c.left)}</td><td>{nf(c.right)}</td><td>{nf(c.sse)}</td>
                </tr>
              ))}</tbody>
            </table>
          </>}
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Объекты и ответ ансамбля после ${k} шагов, MSE ${nf(mse(pred))}`}>
            <line x1={L} y1={H - B} x2={W - R} y2={H - B} stroke="var(--scene-axis)"/>
            <line x1={L} y1={H - B} x2={L} y2={T} stroke="var(--scene-axis)"/>
            {xs.map((x, i) => <text key={'x' + i} x={px(x)} y={H - B + 16} textAnchor="middle" className="asd-axis-label">{nf(x)}</text>)}
            {[y0, (y0 + y1) / 2, y1].map(v => <text key={v} x={L - 6} y={py(v) + 4} textAnchor="end" className="asd-axis-label">{nf(v)}</text>)}
            <text x={W - R} y={H - 2} textAnchor="end" className="asd-axis-label">{xl}</text>
            <text x={L + 4} y={T + 10} className="asd-axis-label">{yl}</text>
            {next && <line x1={px(next.t)} y1={T} x2={px(next.t)} y2={H - B} className="ml-tree-cut is-candidate"/>}
            {points.map((p, i) => <line key={'r' + i} x1={px(p[0])} y1={py(p[1])} x2={px(p[0])} y2={py(pred[i])} className="ml-tree-cut"/>)}
            <path d={step} className="ml-curve is-mse" fill="none"/>
            {points.map((p, i) => <circle key={i} cx={px(p[0])} cy={py(p[1])} r={6} className="ml-point is-class-0"/>)}
          </svg>
          <table className="ml-table" aria-label="Предсказания и остатки">
            <thead><tr><th scope="col">{xl}</th><th scope="col">{yl}</th><th scope="col"><MathText text={`$a_{${k}}$`} inline/></th><th scope="col">остаток <MathText text="$r_i$" inline/></th></tr></thead>
            <tbody>{points.map((p, i) => <tr key={i}><td>{nf(p[0])}</td><td>{nf(p[1])}</td><td>{nf(pred[i])}</td><td>{sg(resid[i])}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Вес листа XGBoost с регуляризацией: w = −η·sign(G)·max(0, |G| − α) / (H + λ).
// JSON: leaves [{label, g: number[], h: number[]}], eta?, lambdaMax?, alphaMax?.
// ---------------------------------------------------------------------------
type RegLeaf = {label: string; g: number[]; h: number[]};

function LeafWeightRegLab({data, leaves}: {data: MlWidgetData; leaves: RegLeaf[]}) {
  const eta = numberOr(data.eta, 1);
  const lambdaMax = numberOr(data.lambdaMax, 5);
  const alphaMax = numberOr(data.alphaMax, 10);
  const [lambda, setLambda] = useState(0);
  const [alpha, setAlpha] = useState(0);
  const nf = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(+v.toFixed(3))).replace('.', ',').replace(/^-/, '−');
  const tx = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(+v.toFixed(3))).replace('.', '{,}');
  const rows = leaves.map(l => {
    const G = l.g.reduce((a, b) => a + b, 0), H = l.h.reduce((a, b) => a + b, 0);
    const num = Math.sign(G) * Math.max(0, Math.abs(G) - alpha);
    return {...l, G, H, w: -eta * num / (H + lambda), w0: -eta * G / H};
  });
  const wMax = Math.max(...rows.map(r => Math.abs(r.w0)), 1e-9);
  const W = 520, rowH = 44, L = 150, R = 20, H = rows.length * rowH + 30;
  const zero = L + (W - L - R) / 2;
  const px = (w: number) => zero + (w / wMax) * ((W - L - R) / 2);
  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · регуляризация XGBoost'}
      title={data.title || 'Как λ и α меняют вес листа'}
      subtitle={'$w_j=-\\eta\\,\\frac{\\operatorname{sign}(G_j)\\cdot\\max(0,\\,|G_j|-\\alpha)}{H_j+\\lambda}$'}
    >
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          <label className="asd-slider">
            <span>L2-коэффициент <MathText text="$\lambda$" inline/> = <strong>{nf(lambda)}</strong></span>
            <input type="range" min={0} max={lambdaMax} step={lambdaMax / 100} value={lambda} onChange={e => setLambda(Number(e.target.value))}/>
          </label>
          <label className="asd-slider">
            <span>L1-коэффициент <MathText text="$\alpha$" inline/> = <strong>{nf(alpha)}</strong></span>
            <input type="range" min={0} max={alphaMax} step={alphaMax / 100} value={alpha} onChange={e => setAlpha(Number(e.target.value))}/>
          </label>
          {rows.map(r => (
            <p key={r.label} className="asd-verdict">{r.label}: <MathText text={`$G=${tx(r.G)},\\ H=${tx(r.H)}$`} inline/>,
              {' '}<MathText text={`$w=-${eta === 1 ? '' : tx(eta) + '\\cdot'}\\frac{${tx(Math.max(0, Math.abs(r.G) - alpha))}}{${tx(r.H)}+${tx(lambda)}}$`} inline/> = <strong>{nf(r.w)}</strong>
              {r.w === 0 && Math.abs(r.G) > 0 ? ' — вес обнулён: |G| ≤ α.' : ''}</p>
          ))}
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Веса листьев при λ = ${nf(lambda)}, α = ${nf(alpha)}`}>
            <line x1={zero} y1={6} x2={zero} y2={H - 22} stroke="var(--scene-axis)"/>
            {[-wMax, 0, wMax].map(v => <text key={v} x={px(v)} y={H - 6} textAnchor="middle" className="asd-axis-label">{nf(v)}</text>)}
            {rows.map((r, i) => {
              const y = 10 + i * rowH;
              return (
                <g key={r.label}>
                  <text x={L - 10} y={y + 18} textAnchor="end" className="asd-axis-label">{r.label}</text>
                  <rect x={Math.min(zero, px(r.w0))} y={y + 4} width={Math.abs(px(r.w0) - zero)} height={22} className="ml-node-region"/>
                  <rect x={Math.min(zero, px(r.w))} y={y + 8} width={Math.abs(px(r.w) - zero)} height={14} className="ml-weight-bar"/>
                </g>
              );
            })}
          </svg>
          <p className="ml-legend"><span>светлая полоса — вес без регуляризации; тёмная — с текущими λ и α</span></p>
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Дивергенции между распределениями отклика в treatment (P) и control (Q):
// KL = Σ p ln(p/q), E = Σ (p − q)², χ² = Σ (p − q)²/q. JSON: cases [{label, outcomes, p, q}].
// ---------------------------------------------------------------------------
type DivCase = {label: string; outcomes: string[]; p: number[]; q: number[]};

function DivergenceLab({data, cases}: {data: MlWidgetData; cases: DivCase[]}) {
  const [ci, setCi] = useState(0);
  const [raw, setRaw] = useState<number[]>(cases[0].q);
  const c = cases[ci];
  const pick = (i: number) => { setCi(i); setRaw(cases[i].q); };
  const sum = raw.reduce((a, b) => a + b, 0);
  const q = raw.map(v => v / sum);
  const nf = (v: number, d = 3) => (Number.isFinite(v) ? String(+v.toFixed(d)).replace('.', ',').replace(/^-/, '−') : '∞');
  const terms = c.p.map((pi, i) => ({
    kl: pi === 0 ? 0 : pi * Math.log(pi / q[i]),
    e: (pi - q[i]) ** 2,
    chi: (pi - q[i]) ** 2 / q[i],
  }));
  const tot = terms.reduce((a, t) => ({kl: a.kl + t.kl, e: a.e + t.e, chi: a.chi + t.chi}), {kl: 0, e: 0, chi: 0});
  const top = (k: 'kl' | 'e' | 'chi') => terms.reduce((b, t, i) => (Math.abs(t[k]) > Math.abs(terms[b][k]) ? i : b), 0);
  const W = 520, H = 170, L = 30, gw = (W - L - 10) / c.p.length;
  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · дивергенции'}
      title={data.title || 'Как KL, евклидово расстояние и χ² реагируют на различия'}
      subtitle="P — распределение отклика в тестовой группе, Q — в контрольной. Двигайте ползунки Q: доли пересчитываются так, чтобы в сумме давать 1."
    >
      <div className="asd-toolbar" role="group" aria-label="Примеры">
        {cases.map((cs, i) => <button key={cs.label} type="button" className="asd-pill" aria-pressed={i === ci} onClick={() => pick(i)}>{cs.label}</button>)}
      </div>
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          {c.outcomes.map((o, i) => (
            <label key={o} className="asd-slider">
              <span>{o}: <MathText text={`$q_{${i + 1}}$`} inline/> = <strong>{nf(q[i])}</strong> (<MathText text={`$p_{${i + 1}}$`} inline/> = {nf(c.p[i])})</span>
              <input type="range" min={0.005} max={1} step={0.005} value={raw[i]} onChange={e => setRaw(raw.map((v, j) => (j === i ? Number(e.target.value) : v)))}/>
            </label>
          ))}
          <table className="ml-table" aria-label="Вклады исходов в дивергенции">
            <thead><tr><th scope="col">Исход</th><th scope="col">KL</th><th scope="col">E</th><th scope="col"><MathText text="$\chi^2$" inline/></th></tr></thead>
            <tbody>
              {terms.map((t, i) => (
                <tr key={c.outcomes[i]}><th scope="row">{c.outcomes[i]}</th><td>{nf(t.kl, 4)}</td><td>{nf(t.e, 4)}</td><td>{nf(t.chi, 4)}</td></tr>
              ))}
            </tbody>
            <tfoot><tr><th scope="row">Сумма</th><td><strong>{nf(tot.kl, 4)}</strong></td><td><strong>{nf(tot.e, 4)}</strong></td><td><strong>{nf(tot.chi, 4)}</strong></td></tr></tfoot>
          </table>
          <p className="asd-verdict">Больше всего в χ² даёт исход «{c.outcomes[top('chi')]}» (<MathText text={`$q=${nf(q[top('chi')]).replace(',', '{,}')}$`} inline/>): деление на малое <MathText text="$q_i$" inline/> усиливает даже небольшую разницу.</p>
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label="Столбцы P и Q по исходам">
            <line x1={L} y1={H} x2={W - 10} y2={H} stroke="var(--scene-axis)"/>
            {c.p.map((pi, i) => {
              const x = L + i * gw + gw / 2;
              return (
                <g key={c.outcomes[i]}>
                  <rect x={x - 34} y={H - pi * (H - 10)} width={30} height={pi * (H - 10)} className="ml-node-region"/>
                  <rect x={x + 4} y={H - q[i] * (H - 10)} width={30} height={q[i] * (H - 10)} className="ml-weight-bar"/>
                  <text x={x} y={H + 16} textAnchor="middle" className="asd-axis-label">{c.outcomes[i]}</text>
                </g>
              );
            })}
          </svg>
          <p className="ml-legend"><span>светлый столбец — P (treatment), тёмный — Q (control)</span></p>
        </div>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// GLRM: строка матрицы A восстанавливается как x·Y — комбинация строк Y с весами x.
// JSON: features, components (строки Y), objects [{label, a, x}].
// ---------------------------------------------------------------------------
type GlrmObject = {label: string; a: number[]; x: number[]};

function GlrmReconstructLab({data, features, components, objects}: {data: MlWidgetData; features: string[]; components: number[][]; objects: GlrmObject[]}) {
  const [oi, setOi] = useState(0);
  const [x, setX] = useState<number[]>(objects[0].x.map(() => 0));
  const o = objects[oi];
  const pick = (i: number) => { setOi(i); setX(objects[i].x.map(() => 0)); };
  const rec = features.map((_, j) => components.reduce((acc, row, k) => acc + x[k] * row[j], 0));
  const err = rec.reduce((acc, v, j) => acc + (o.a[j] - v) ** 2, 0);
  const nf = (v: number) => String(+v.toFixed(2)).replace('.', ',').replace(/^-/, '−');
  const tx = (v: number) => String(+v.toFixed(2)).replace('.', '{,}');
  const vec = (v: number[]) => `(${v.map(tx).join(',')})`;
  const vmax = Math.max(...objects.flatMap(ob => ob.a), ...rec, 1);
  const vmin = Math.min(0, ...rec);
  const W = 520, H = 200, L = 34, gw = (W - L - 10) / features.length;
  const py = (v: number) => 10 + (vmax - v) / (vmax - vmin) * (H - 20);
  const xMax = Math.max(6, ...objects.flatMap(ob => ob.x)) + 1;
  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · GLRM'}
      title={data.title || 'Строка A как комбинация компонент'}
      subtitle="Выберите питомца и подберите два коэффициента его представления x: восстановленная строка xY сравнивается с исходной строкой матрицы A."
    >
      <div className="asd-toolbar" role="group" aria-label="Объекты">
        {objects.map((ob, i) => <button key={ob.label} type="button" className="asd-pill" aria-pressed={i === oi} onClick={() => pick(i)}>{ob.label}</button>)}
      </div>
      <div className="theory-spread asd-function-spread">
        <div className="theory-spread-controls">
          {components.map((row, k) => (
            <label key={k} className="asd-slider">
              <span>Компонента {k + 1} <MathText text={`$${vec(row)}$`} inline/>: <MathText text={`$x_{${k + 1}}$`} inline/> = <strong>{nf(x[k])}</strong></span>
              <input type="range" min={-2} max={xMax} step={0.5} value={x[k]} onChange={e => setX(x.map((v, j) => (j === k ? Number(e.target.value) : v)))}/>
            </label>
          ))}
          <p className="asd-verdict"><MathText text={`$xY=${x.map((v, k) => `${tx(v)}\\cdot${vec(components[k])}`).join('+')}=${vec(rec)}$`} inline/></p>
          <p className="asd-verdict">Исходная строка: <MathText text={`$${vec(o.a)}$`} inline/>. Квадрат ошибки <MathText text="$\|a-xY\|^2$" inline/> = <strong>{nf(err)}</strong>{err < 1e-9 ? ' — строка восстановлена точно.' : ''}</p>
        </div>
        <div className="theory-spread-content">
          <svg className="asd-svg" viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label={`Признаки ${o.label}: исходные и восстановленные`}>
            <line x1={L} y1={py(0)} x2={W - 10} y2={py(0)} stroke="var(--scene-axis)"/>
            {features.map((f, j) => {
              const cx = L + j * gw + gw / 2;
              return (
                <g key={f}>
                  <rect x={cx - 30} y={Math.min(py(0), py(o.a[j]))} width={26} height={Math.abs(py(o.a[j]) - py(0))} className="ml-node-region"/>
                  <rect x={cx + 4} y={Math.min(py(0), py(rec[j]))} width={26} height={Math.abs(py(rec[j]) - py(0))} className="ml-weight-bar"/>
                  <text x={cx} y={H + 16} textAnchor="middle" className="asd-axis-label">{f}</text>
                </g>
              );
            })}
          </svg>
          <p className="ml-legend"><span>светлый столбец — исходное значение из A, тёмный — восстановленное xY</span></p>
        </div>
      </div>
    </WidgetShell>
  );
}

export function MlWidget({data}: {data: MlWidgetData}) {
  switch (data.type) {
    case 'threshold-classifier-lab': {
      const objects = scoredObjects(data.objects);
      return objects.length ? <ThresholdClassifierLab data={data} objects={objects}/> : <DataError/>;
    }
    case 'optimal-constant-lab': {
      const samples = samplesOf(data.samples);
      return samples.length ? <OptimalConstantLab data={data} samples={samples}/> : <DataError/>;
    }
    case 'loss-penalty-lab':
      return <LossPenaltyLab data={data}/>;
    case 'roc-step-builder': {
      const objects = scoredObjects(data.objects);
      const thresholds = numbers(data.thresholds);
      return objects.length && thresholds.length ? <RocStepBuilder data={data} objects={objects} thresholds={thresholds}/> : <DataError/>;
    }
    case 'metric-classifier-lab': {
      const points = labeledPoints(data.points);
      return points.length ? <MetricClassifierLab data={data} points={points}/> : <DataError/>;
    }
    case 'kfold-split-lab':
      return <KFoldSplitLab data={data}/>;
    case 'logloss-forecast-lab': {
      const fc = Array.isArray(data.forecasts)
        ? (data.forecasts as Forecast[]).filter(f => f && typeof f.label === 'string' && typeof f.p === 'number' && f.p > 0 && f.p < 1)
        : [];
      return fc.length ? <LoglossForecastLab data={data} forecasts={fc}/> : <DataError/>;
    }
    case 'rss-squares-lab': {
      const pts = Array.isArray(data.points)
        ? (data.points as unknown[]).filter((p): p is [number, number] => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number'))
        : [];
      return pts.length >= 2 ? <RssSquaresLab data={data} points={pts}/> : <DataError/>;
    }
    case 'boosting-stumps-lab': {
      const pts = Array.isArray(data.points)
        ? (data.points as unknown[]).filter((p): p is [number, number] => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number'))
        : [];
      return pts.length >= 2 ? <BoostingStumpsLab data={data} points={pts}/> : <DataError/>;
    }
    case 'glrm-reconstruct-lab': {
      const feats = Array.isArray(data.features) ? (data.features as unknown[]).filter((f): f is string => typeof f === 'string') : [];
      const comps = Array.isArray(data.components) ? (data.components as unknown[]).map(numbers).filter(r => r.length === feats.length) : [];
      const objs = Array.isArray(data.objects)
        ? (data.objects as GlrmObject[]).filter(ob => ob && typeof ob.label === 'string' && numbers(ob.a).length === feats.length && numbers(ob.x).length === comps.length)
        : [];
      return feats.length && comps.length && objs.length ? <GlrmReconstructLab data={data} features={feats} components={comps} objects={objs}/> : <DataError/>;
    }
    case 'divergence-lab': {
      const cs = Array.isArray(data.cases)
        ? (data.cases as DivCase[]).filter(c => c && typeof c.label === 'string' && Array.isArray(c.outcomes) && c.outcomes.length >= 2
          && numbers(c.p).length === c.outcomes.length && numbers(c.q).length === c.outcomes.length && c.q.every(v => v > 0))
        : [];
      return cs.length ? <DivergenceLab data={data} cases={cs}/> : <DataError/>;
    }
    case 'leaf-weight-reg-lab': {
      const leaves = Array.isArray(data.leaves)
        ? (data.leaves as RegLeaf[]).filter(l => l && typeof l.label === 'string' && numbers(l.g).length > 0 && numbers(l.h).length === numbers(l.g).length)
        : [];
      return leaves.length ? <LeafWeightRegLab data={data} leaves={leaves}/> : <DataError/>;
    }
    case 'tree-split-lab': {
      const pts = Array.isArray(data.points)
        ? (data.points as TreePoint[]).filter(p => p && typeof p.x === 'number' && typeof p.y === 'number' && (p.label === 0 || p.label === 1))
        : [];
      return pts.length >= 2 ? <TreeSplitLab data={data} points={pts}/> : <DataError/>;
    }
    case 'majority-vote-lab': {
      const cs = Array.isArray(data.cases)
        ? (data.cases as VoteCase[]).filter(c => c && typeof c.label === 'string' && Array.isArray(c.rows) && c.rows.length >= 1
          && c.rows.every(r => Array.isArray(r) && r.length === c.rows[0].length && r.every(v => v === 0 || v === 1)))
        : [];
      return cs.length ? <MajorityVoteLab data={data} cases={cs}/> : <DataError/>;
    }
    case 'ensemble-variance-lab':
      return <EnsembleVarianceLab data={data}/>;
    default:
      return <DataError/>;
  }
}
