import './antifraud-widgets.css';
import {useMemo, useState} from 'react';
import {MathText} from './MarkdownView';

export type AntifraudWidgetData = {
  type: string;
  title?: string;
  summary?: string;
};

type WidgetShellProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

function WidgetShell({eyebrow, title, subtitle, children}: WidgetShellProps) {
  return (
    <section className="af-widget theory-interactive desk-frame" data-theory-ui="true" aria-label={title}>
      <header className="af-widget-head theory-interactive-head">
        <span className="af-widget-eyebrow">{eyebrow}</span>
        <h4 className="af-widget-title"><span className="theory-interactive-mark" aria-hidden="true">✦</span><MathText text={title} inline/></h4>
        {subtitle && <p className="af-widget-subtitle"><MathText text={subtitle} inline/></p>}
      </header>
      <div className="af-widget-body">{children}</div>
    </section>
  );
}

function fmtPct(value: number, digits = 2): string {
  return (value * 100).toFixed(digits).replace('.', ',') + '%';
}

function fmtNum(value: number, digits = 0): string {
  return value.toLocaleString('ru-RU', {maximumFractionDigits: digits, minimumFractionDigits: digits});
}

// ---------------------------------------------------------------------------
// 1. Threshold, Cost Matrix & scale_pos_weight Lab (sq-af-01)
// ---------------------------------------------------------------------------
function sigmoid(z: number): number {
  if (z >= 0) {
    const e = Math.exp(-z);
    return 1 / (1 + e);
  }
  const e = Math.exp(z);
  return e / (1 + e);
}

function logit(p: number): number {
  const c = Math.min(1 - 1e-6, Math.max(1e-6, p));
  return Math.log(c / (1 - c));
}

function normalPdf(x: number, mean: number, std: number): number {
  const z = (x - mean) / std;
  return Math.exp(-0.5 * z * z) / (std * Math.sqrt(2 * Math.PI));
}

function normalCdf(x: number, mean: number, std: number): number {
  const z = (x - mean) / (std * Math.SQRT2);
  // Abramowitz & Stegun erf approximation
  const sign = z < 0 ? -1 : 1;
  const az = Math.abs(z);
  const t = 1 / (1 + 0.3275911 * az);
  const poly = (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t);
  const erf = sign * (1 - poly * Math.exp(-az * az));
  return 0.5 * (1 + erf);
}

function ThresholdCostLab({title}: {title?: string}) {
  const [weighted, setWeighted] = useState(false);
  const [fraudRatePct, setFraudRatePct] = useState(0.2); // 0.1%..2.0%
  const [threshold, setThreshold] = useState(0.5);
  const [costFp, setCostFp] = useState(10);
  const [costFn, setCostFn] = useState(490);

  const p0 = fraudRatePct / 100;
  const shift = weighted ? Math.log(50) : 0; // scale_pos_weight = 50 -> +ln(50) ≈ +3.91
  const muNeg = -4.2 + shift;
  const sdNeg = 1.25;
  const muPos = -0.7 + shift;
  const sdPos = 1.35;

  const optimalCalibrated = costFp / (costFp + costFn);
  const optimalScore = weighted
    ? sigmoid(logit(optimalCalibrated) + shift)
    : optimalCalibrated;

  const stats = useMemo(() => {
    const N = 100_000;
    const nPos = N * p0;
    const nNeg = N - nPos;
    const thrZ = logit(threshold);
    const fpr = 1 - normalCdf(thrZ, muNeg, sdNeg);
    const tpr = 1 - normalCdf(thrZ, muPos, sdPos);
    const fp = nNeg * fpr;
    const tp = nPos * tpr;
    const fn = nPos - tp;
    const tn = nNeg - fp;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const accuracy = (tp + tn) / N;
    const blockedShare = (tp + fp) / N;
    const expectedLoss = fp * costFp + fn * costFn;
    return {fpr, tpr, fp, tp, fn, precision, accuracy, blockedShare, expectedLoss};
  }, [p0, threshold, muNeg, sdNeg, muPos, sdPos, costFp, costFn]);

  const chart = useMemo(() => {
    const w = 560;
    const h = 190;
    const padL = 36;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const steps = 110;
    const negPts: {x: number; y: number; p: number}[] = [];
    const posPts: {x: number; y: number; p: number}[] = [];

    let maxD = 0;
    const rawNeg: number[] = [];
    const rawPos: number[] = [];
    const ps: number[] = [];

    for (let i = 0; i <= steps; i++) {
      const p = 0.015 + (0.97 * i) / steps;
      const z = logit(p);
      // Jacobian dz/dp = 1/(p*(1-p)) clamped for smooth readable density
      const jac = Math.min(18, 1 / (p * (1 - p)));
      const dNeg = normalPdf(z, muNeg, sdNeg) * jac;
      const dPos = normalPdf(z, muPos, sdPos) * jac;
      rawNeg.push(dNeg);
      rawPos.push(dPos);
      ps.push(p);
      if (dNeg > maxD) maxD = dNeg;
      if (dPos > maxD) maxD = dPos;
    }
    maxD = Math.max(maxD, 0.01);

    for (let i = 0; i <= steps; i++) {
      const x = padL + ps[i] * plotW;
      const yNeg = padT + plotH - (rawNeg[i] / maxD) * (plotH - 6);
      const yPos = padT + plotH - (rawPos[i] / maxD) * (plotH - 6);
      negPts.push({x, y: yNeg, p: ps[i]});
      posPts.push({x, y: yPos, p: ps[i]});
    }

    const toLine = (pts: {x: number; y: number}[]) =>
      pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
    const toArea = (pts: {x: number; y: number; p: number}[], minP: number) => {
      const filtered = pts.filter(pt => pt.p >= minP);
      if (filtered.length < 2) return '';
      const base = padT + plotH;
      return `M${filtered[0].x.toFixed(1)},${base} ` +
        filtered.map(pt => `L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ') +
        ` L${filtered[filtered.length - 1].x.toFixed(1)},${base} Z`;
    };

    const thrX = padL + threshold * plotW;
    const optX = padL + Math.min(0.99, Math.max(0.01, optimalScore)) * plotW;

    return {
      w,
      h,
      padL,
      padT,
      plotW,
      plotH,
      negLine: toLine(negPts),
      posLine: toLine(posPts),
      fpArea: toArea(negPts, threshold),
      tpArea: toArea(posPts, threshold),
      thrX,
      optX,
    };
  }, [muNeg, sdNeg, muPos, sdPos, threshold, optimalScore]);

  return (
    <WidgetShell
      eyebrow="Интерактивная лаборатория · Пороги и дисбаланс"
      title={title || 'Матрица потерь, порог блокировки и сдвиг scale_pos_weight'}
      subtitle="Сравните откалиброванный скор с моделью, обученной со взвешиванием классов, и подберите порог под стоимость ошибок."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="af-toolbar" role="group" aria-label="Режим модели">
            <button
              type="button"
              className="af-pill"
              aria-pressed={!weighted}
              onClick={() => setWeighted(false)}
            >
              Откалиброванный скор (сдвиг 0)
            </button>
            <button
              type="button"
              className="af-pill"
              aria-pressed={weighted}
              onClick={() => setWeighted(true)}
            >
              scale_pos_weight = 50 (логит +ln 50)
            </button>
          </div>

          <div className="af-sliders">
            <div className="af-threshold-control">
              <label className="af-slider">
                <span>Порог блокировки τ = <strong>{threshold.toFixed(2)}</strong></span>
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.01}
                  value={threshold}
                  onChange={e => setThreshold(Number(e.target.value))}
                />
              </label>
              <button
                type="button"
                className="af-action"
                onClick={() => setThreshold(Number(Math.min(0.95, Math.max(0.05, optimalScore)).toFixed(2)))}
              >
                Поставить оптимум Байеса ({optimalScore.toFixed(2)})
              </button>
            </div>
            <label className="af-slider">
              <span>Доля фрода p₀ = <strong>{fraudRatePct.toFixed(1).replace('.', ',')}%</strong></span>
              <input
                type="range"
                min={0.1}
                max={2.0}
                step={0.1}
                value={fraudRatePct}
                onChange={e => setFraudRatePct(Number(e.target.value))}
              />
            </label>
            <label className="af-slider">
              <span>Цена ложного отказа C_FP = <strong>{costFp}</strong></span>
              <input
                type="range"
                min={1}
                max={50}
                step={1}
                value={costFp}
                onChange={e => setCostFp(Number(e.target.value))}
              />
            </label>
            <label className="af-slider">
              <span>Цена пропуска фрода C_FN = <strong>{costFn}</strong></span>
              <input
                type="range"
                min={50}
                max={1000}
                step={10}
                value={costFn}
                onChange={e => setCostFn(Number(e.target.value))}
              />
            </label>
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="af-svg-wrap">
            <svg viewBox={`0 0 ${chart.w} ${chart.h}`} className="af-svg" role="img" aria-label="Распределение скоров честных и фрод-транзакций">
              <line x1={chart.padL} y1={chart.padT + chart.plotH} x2={chart.padL + chart.plotW} y2={chart.padT + chart.plotH} stroke="var(--scene-axis)" strokeWidth="1" />
              {[0, 0.25, 0.5, 0.75, 1].map(tick => {
                const x = chart.padL + tick * chart.plotW;
                return (
                  <g key={tick}>
                    <line x1={x} y1={chart.padT} x2={x} y2={chart.padT + chart.plotH} stroke="var(--scene-grid)" strokeDasharray="3 3" />
                    <text x={x} y={chart.padT + chart.plotH + 16} textAnchor="middle" className="af-axis-text">
                      {tick.toFixed(2)}
                    </text>
                  </g>
                );
              })}
              {chart.fpArea && <path d={chart.fpArea} fill="var(--scene-error-area)" />}
              {chart.tpArea && <path d={chart.tpArea} fill="var(--scene-ok-area)" />}
              <path d={chart.negLine} fill="none" stroke="var(--atlas-ca)" strokeWidth="2.2" />
              <path d={chart.posLine} fill="none" stroke="var(--atlas-ds)" strokeWidth="2.2" />

              <line
                x1={chart.optX}
                y1={chart.padT}
                x2={chart.optX}
                y2={chart.padT + chart.plotH}
                stroke="var(--scene-marker)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x={Math.min(chart.w - 30, Math.max(chart.padL + 24, chart.optX))} y={chart.padT + 10} textAnchor="middle" className="af-tag-gold">
                τ*={optimalScore.toFixed(2)}
              </text>

              <line
                x1={chart.thrX}
                y1={chart.padT}
                x2={chart.thrX}
                y2={chart.padT + chart.plotH}
                stroke="var(--atlas-ink)"
                strokeWidth="2.2"
              />
              <text x={Math.min(chart.w - 28, Math.max(chart.padL + 24, chart.thrX))} y={chart.padT + 24} textAnchor="middle" className="af-tag-ink">
                τ={threshold.toFixed(2)}
              </text>
            </svg>
            <div className="af-legend">
              <span><i className="af-dot" style={{background: 'var(--atlas-ca)'}} /> Честные (Legit)</span>
              <span><i className="af-dot" style={{background: 'var(--atlas-ds)'}} /> Фрод (Fraud)</span>
              <span><i className="af-dot" style={{background: 'var(--scene-error-area)'}} /> Область FP</span>
              <span><i className="af-dot" style={{background: 'var(--scene-ok-area)'}} /> Область TP</span>
            </div>
          </div>

          <div className="af-metrics-grid">
            <div className="af-metric">
              <span>Precision</span>
              <strong>{fmtPct(stats.precision, 1)}</strong>
              <small>TP: {fmtNum(stats.tp, 0)} / FP: {fmtNum(stats.fp, 0)}</small>
            </div>
            <div className="af-metric">
              <span>Recall (Capture)</span>
              <strong>{fmtPct(stats.tpr, 1)}</strong>
              <small>Пропущено FN: {fmtNum(stats.fn, 0)}</small>
            </div>
            <div className={`af-metric ${stats.fpr > 0.01 ? 'is-warn' : ''}`}>
              <span>FPR (на честных)</span>
              <strong>{fmtPct(stats.fpr, 2)}</strong>
              <small>Блок. трафика: {fmtPct(stats.blockedShare, 2)}</small>
            </div>
            <div className="af-metric">
              <span>Expected Loss / 100k</span>
              <strong>{fmtNum(stats.expectedLoss, 0)}</strong>
              <small>Accuracy: {fmtPct(stats.accuracy, 2)} (обманчива!)</small>
            </div>
          </div>

          <p className="af-note">
            {weighted
              ? `При scale_pos_weight = 50 логиты сдвинуты на +ln(50) ≈ +3,91: даже на «обычном» пороге 0,50 реальный порог в калиброванной шкале падает ниже 0,02, что даёт резкий всплеск FP. Оптимум Байеса в сдвинутой шкале теперь ≈ ${optimalScore.toFixed(2)}.`
              : `Байесовский оптимум в откалиброванной шкале: τ* = C_FP / (C_FP + C_FN) = ${costFp} / (${costFp} + ${costFn}) = ${optimalCalibrated.toFixed(3)}.`}
          </p>
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 2. Greedy Set Cover & Marginal FP Playground (sq-af-02)
// ---------------------------------------------------------------------------
type RuleCandidate = {
  id: string;
  desc: string;
  frauds: string[];
  legits: string[];
};

const SC_FRAUDS: {id: string; amount: number}[] = [
  {id: 'F1', amount: 120},
  {id: 'F2', amount: 80},
  {id: 'F3', amount: 50},
  {id: 'F4', amount: 45},
  {id: 'F5', amount: 30},
  {id: 'F6', amount: 25},
];
const SC_LEGITS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
const SC_BUDGET_FP = 3;

const SC_RULES: RuleCandidate[] = [
  {id: 'R1', desc: 'tx_cnt_10m >= 4 AND new_device == 1', frauds: ['F1', 'F2', 'F3'], legits: ['L1']},
  {id: 'R2', desc: 'ip_country != bin_country AND night == 1', frauds: ['F1', 'F2', 'F4'], legits: ['L2', 'L3']},
  {id: 'R3', desc: 'amount_ratio > 5.0 AND mcc_risk == high', frauds: ['F4', 'F5'], legits: ['L1', 'L4']},
  {id: 'R4', desc: 'uniq_cards_device_24h >= 3', frauds: ['F6'], legits: ['L5']},
  {id: 'R5', desc: 'amount > 20000 AND is_vpn == 1', frauds: ['F3', 'F5', 'F6'], legits: ['L2', 'L3', 'L6']},
];

function SetCoverPlayground({title}: {title?: string}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(['R1']);

  const fraudMap = useMemo(() => new Map(SC_FRAUDS.map(f => [f.id, f.amount])), []);
  const totalAmount = useMemo(() => SC_FRAUDS.reduce((acc, f) => acc + f.amount, 0), []);

  const coverage = useMemo(() => {
    const fraudCount = new Map<string, number>();
    const legitCount = new Map<string, number>();
    for (const id of selectedIds) {
      const rule = SC_RULES.find(r => r.id === id);
      if (!rule) continue;
      rule.frauds.forEach(f => fraudCount.set(f, (fraudCount.get(f) || 0) + 1));
      rule.legits.forEach(l => legitCount.set(l, (legitCount.get(l) || 0) + 1));
    }
    const coveredFrauds = [...fraudCount.keys()];
    const coveredLegits = [...legitCount.keys()];
    const naiveFpSum = selectedIds.reduce(
      (s, id) => s + (SC_RULES.find(r => r.id === id)?.legits.length || 0),
      0,
    );
    const savedAmount = coveredFrauds.reduce((s, f) => s + (fraudMap.get(f) || 0), 0);
    return {fraudCount, legitCount, coveredFrauds, coveredLegits, naiveFpSum, savedAmount};
  }, [selectedIds, fraudMap]);

  const marginalFor = (rule: RuleCandidate) => {
    const dTp = rule.frauds.filter(f => !coverage.fraudCount.has(f)).length;
    const dFp = rule.legits.filter(l => !coverage.legitCount.has(l)).length;
    const dAmt = rule.frauds
      .filter(f => !coverage.fraudCount.has(f))
      .reduce((s, f) => s + (fraudMap.get(f) || 0), 0);
    const ratio = dTp / Math.max(0.5, dFp);
    return {dTp, dFp, dAmt, ratio};
  };

  function toggleRule(id: string) {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  }

  function greedyStep() {
    const remaining = SC_RULES.filter(r => !selectedIds.includes(r.id));
    let best: RuleCandidate | null = null;
    let bestScore = -1;
    for (const r of remaining) {
      const m = marginalFor(r);
      if (m.dTp <= 0) continue;
      if (coverage.coveredLegits.length + m.dFp > SC_BUDGET_FP) continue;
      if (m.ratio > bestScore) {
        bestScore = m.ratio;
        best = r;
      }
    }
    if (best) {
      setSelectedIds(prev => [...prev, best!.id]);
    }
  }

  const overBudget = coverage.coveredLegits.length > SC_BUDGET_FP;

  return (
    <WidgetShell
      eyebrow="Интерактивный тренажёр · Комбинаторный отбор портфеля"
      title={title || 'Жадный Set Cover, перекрытие TP и субаддитивность FP'}
      subtitle="Нажимайте на правила-кандидаты или делайте шаг жадного алгоритма: смотрите, как меняется маржинальный прирост поверх текущего портфеля S."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="af-toolbar">
            <button type="button" className="af-action" onClick={greedyStep}>
              Шаг жадного Set Cover
            </button>
            <button type="button" className="af-pill" onClick={() => setSelectedIds(['R1', 'R2'])}>
              Ловушка: взять R1 + R2
            </button>
            <button type="button" className="af-pill" onClick={() => setSelectedIds(['R1', 'R3', 'R4'])}>
              Оптимум под бюджет FP ≤ 3
            </button>
            <button type="button" className="af-pill" onClick={() => setSelectedIds([])}>
              Сбросить S
            </button>
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="af-sc-coverage">
            <div>
              <span className="af-sc-label">Фрод-транзакции (тыс. ₽): {coverage.coveredFrauds.length} / {SC_FRAUDS.length} ({coverage.savedAmount}к из {totalAmount}к)</span>
              <div className="af-chips-row">
                {SC_FRAUDS.map(f => {
                  const cnt = coverage.fraudCount.get(f.id) || 0;
                  return (
                    <span key={f.id} className={`af-entity-chip ${cnt > 1 ? 'is-overlap' : cnt === 1 ? 'is-hit' : ''}`}>
                      {f.id} · {f.amount}к{cnt > 1 ? ` (×${cnt})` : ''}
                    </span>
                  );
                })}
              </div>
            </div>
            <div>
              <span className="af-sc-label">
                Честные транзакции (бюджет FP ≤ {SC_BUDGET_FP}):{' '}
                <strong className={overBudget ? 'af-text-err' : ''}>
                  {coverage.coveredLegits.length} / {SC_BUDGET_FP}
                </strong>
                {coverage.naiveFpSum > coverage.coveredLegits.length && (
                  <small> (сумма без дедупликации FP была бы {coverage.naiveFpSum})</small>
                )}
              </span>
              <div className="af-chips-row">
                {SC_LEGITS.map(l => {
                  const cnt = coverage.legitCount.get(l) || 0;
                  return (
                    <span key={l} className={`af-entity-chip ${cnt > 1 ? 'is-fp-overlap' : cnt === 1 ? 'is-fp' : ''}`}>
                      {l}{cnt > 1 ? ` (×${cnt})` : ''}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="af-rule-cards">
            {SC_RULES.map(rule => {
              const active = selectedIds.includes(rule.id);
              const m = marginalFor(rule);
              return (
                <button
                  key={rule.id}
                  type="button"
                  className={`af-rule-card ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => toggleRule(rule.id)}
                >
                  <div className="af-rule-head">
                    <strong>{rule.id}</strong>
                    <span>{active ? 'В портфеле S' : `ΔTP=${m.dTp}, ΔFP=${m.dFp}`}</span>
                  </div>
                  <code>{rule.desc}</code>
                  <div className="af-rule-meta">
                    <span>Индивидуально: TP={rule.frauds.length}, FP={rule.legits.length}</span>
                    {!active && (
                      <span>
                        Маржинально: +{m.dTp} TP (+{m.dAmt}к), +{m.dFp} FP
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="af-note">
            {selectedIds.includes('R1') && selectedIds.includes('R2')
              ? 'Ловушка индивидуального Recall: R2 поодиночке ловит 3 фрода, но F1 и F2 уже закрыты правилом R1! В итоге R2 добавляет всего +1 фрод (F4) ценой +2 новых FP и тратит весь бюджет.'
              : selectedIds.includes('R1') && selectedIds.includes('R3')
              ? 'R3 пересекается с R1 по честному объекту L1, поэтому добавляет всего +1 маржинальный FP (L4) вместо +2 и приносит +2 новых фрода (F4, F5). Вместе с R4 портфель ловит все 6/6 фрода (100% суммы) в рамках бюджета FP = 3!'
              : 'Сравните индивидуальные метрики кандидатов с их маржинальным вкладом относительно выбранного набора S.'}
          </p>
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 3. 5-Layer AutoML Pipeline Diagram (sq-af-03)
// ---------------------------------------------------------------------------
const PIPELINE_LAYERS = [
  {
    id: 'snapshot',
    num: '1',
    name: 'Data & Feature Snapshot',
    short: 'OOT-сплиты + Point-in-Time витрина',
    inData: 'Сырые транзакции, графы и логи из Hive/Parquet',
    outData: 'Три непересекающихся окна (Train / Select / OOT Test) + зрелая разметка',
    trick: 'Строгий Point-in-Time без self-leakage и группировка по client_id/card_id.',
    trap: 'Смешать незрелые свежие дни (chargeback ещё не доехал) с чистыми метками y = 0.',
  },
  {
    id: 'candidates',
    num: '2',
    name: 'Candidate Generation',
    short: 'CatBoost ODT, RF, RIPPER, HDBSCAN',
    inData: 'Обучающее окно Train (фичи + SHAP пропущенного фрода)',
    outData: 'Пул из 10 000–50 000 конъюнктивных кандидатов в едином AST/JSON-DSL',
    trick: 'Неглубокие деревья (d ≤ 4) дают готовые взаимодействия, а HDBSCAN по SHAP ловит новые атаки.',
    trap: 'Брать слишком глубокие ветки без min_support — правила выучат 1–2 конкретных мошенников.',
  },
  {
    id: 'bitsets',
    num: '3',
    name: 'Vectorized Bitset Eval',
    short: 'uint64 bitsets + popcount + FDR',
    inData: 'AST-кандидаты + окно Selection (N транзакций)',
    outData: 'Кэш битовых масок срабатываний + отфильтрованный пул значимых правил',
    trick: '1 млн бит = 125 КБ на правило! Побитовые OR / ANDNOT + popcount ускоряют Set Cover в 50–200×.',
    trap: 'Data Snooping: без min_unique_entities и FDR/Wilson-поправки просочатся случайные всплески.',
  },
  {
    id: 'portfolio',
    num: '4',
    name: 'Portfolio & HPO',
    short: 'Set Cover / MILP + Optuna MOTPE',
    inData: 'Упакованные битовые маски + матрица цен FP/FN',
    outData: 'Фронт Парето компактных портфелей (Amount Recall vs FPR vs |R|)',
    trick: 'Lazy Greedy (CELF) за счёт субмодулярности или MILP с точным учётом пересечений FP.',
    trap: 'Оптимизировать портфель без штрафа за замену стабильных правил (Churn) и без бюджета latency.',
  },
  {
    id: 'export',
    num: '5',
    name: 'Validation & Export',
    short: 'OOT Holdout + PSI + AST → Engine',
    inData: 'Выбранный на фронте Парето портфель',
    outData: 'Конфиг прод-движка + SQL/Polars-тесты паритета + Shadow Mode',
    trick: 'Единый AST компилируется автоматически в Polars, PySpark и продовый DSL без ручного переписывания.',
    trap: 'Подсмотреть в третье OOT-окно в цикле HPO или выкатить Block без 3–7 дней Shadow Mode.',
  },
];

function AutomlPipelineDiagram({title}: {title?: string}) {
  const [activeIdx, setActiveIdx] = useState(2);
  const current = PIPELINE_LAYERS[activeIdx];

  return (
    <WidgetShell
      eyebrow="Интерактивная архитектура · AutoML-конвейер"
      title={title || 'Пятислойная архитектура AutoML для антифрод-правил'}
      subtitle="Нажмите на любой слой конвейера, чтобы увидеть его вход, выход, главный инженерный трюк и типичную ловушку."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="af-pipeline-flow" role="tablist" aria-label="Слои AutoML-пайплайна">
            {PIPELINE_LAYERS.map((layer, idx) => (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                className={`af-pipeline-node ${activeIdx === idx ? 'is-active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="af-node-num">Слой {layer.num}</span>
                <strong>{layer.name}</strong>
                <small>{layer.short}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="af-detail-panel" role="tabpanel">
            <div className="af-detail-grid">
              <div>
                <span className="af-detail-label">Вход</span>
                <p>{current.inData}</p>
              </div>
              <div>
                <span className="af-detail-label">Выход</span>
                <p>{current.outData}</p>
              </div>
              <div>
                <span className="af-detail-label">Инженерный приём</span>
                <p>{current.trick}</p>
              </div>
              <div className="is-trap">
                <span className="af-detail-label">Главная ловушка</span>
                <p>{current.trap}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 4. Pareto Front & 3 Temporal Windows + Gap (sq-af-03)
// ---------------------------------------------------------------------------
const PARETO_PORTFOLIOS = [
  {id: 'P1', fpr: 0.05, recall: 48, rules: 14, pareto: true, scenario: 'Hard Decline (жёсткий отказ)', note: 'Минимальное клиентское трение: 14 коротких сверхточных правил.'},
  {id: 'P2', fpr: 0.12, recall: 67, rules: 28, pareto: true, scenario: 'Баланс (ядро блока)', note: 'Оптимальный компромисс по стоимости: +19 п.п. к Recall за +0,07 п.п. FPR.'},
  {id: 'P3', fpr: 0.22, recall: 79, rules: 44, pareto: true, scenario: 'Block + Step-up (3DS)', note: 'Часть пограничных правил переведена на пуш/3DS подтверждение.'},
  {id: 'P4', fpr: 0.42, recall: 86, rules: 65, pareto: true, scenario: 'Агрессивный Step-up / Review', note: 'Дальнейший рост FPR даёт всё меньше нового фрода (насыщение кривой).'},
  {id: 'D1', fpr: 0.19, recall: 56, rules: 41, pareto: false, scenario: 'Доминируемое решение', note: 'Отброшено: при меньшем FPR (0,12%) портфель P2 уже ловит 67% вместо 56%.'},
  {id: 'D2', fpr: 0.34, recall: 71, rules: 58, pareto: false, scenario: 'Доминируемое решение', note: 'Отброшено: проигрывает портфелю P3 сразу и по Recall, и по FPR.'},
];

function ParetoThreeWindows({title}: {title?: string}) {
  const [tab, setTab] = useState<'pareto' | 'windows'>('pareto');
  const [selectedId, setSelectedId] = useState('P2');
  const [twoWindowMode, setTwoWindowMode] = useState(false);

  const selectedPoint = PARETO_PORTFOLIOS.find(p => p.id === selectedId) || PARETO_PORTFOLIOS[1];

  return (
    <WidgetShell
      eyebrow="Интерактивная схема · MOTPE и защита от Data Snooping"
      title={title || 'Фронт Парето портфелей и правило трёх временных окон'}
      subtitle="Переключайтесь между выбором недоминируемого портфеля для бизнеса и схемой временного разбиения с буфером зрелости."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="af-toolbar">
            <button
              type="button"
              className="af-pill"
              aria-pressed={tab === 'pareto'}
              onClick={() => setTab('pareto')}
            >
              1. Парето-фронт (Recall vs FPR)
            </button>
            <button
              type="button"
              className="af-pill"
              aria-pressed={tab === 'windows'}
              onClick={() => setTab('windows')}
            >
              2. Три временных окна + Gap зрелости
            </button>
          </div>
        </div>
        <div className="theory-spread-content">
          {tab === 'pareto' ? (
            <>
              <div className="af-svg-wrap">
                <svg viewBox="0 0 540 210" className="af-svg" role="img" aria-label="Парето-фронт портфелей правил">
                  <line x1="48" y1="175" x2="515" y2="175" stroke="var(--scene-axis)" />
                  <line x1="48" y1="18" x2="48" y2="175" stroke="var(--scene-axis)" />
                  <text x="280" y="200" textAnchor="middle" className="af-axis-text">FPR (% ложных блокировок)</text>
                  <text x="15" y="98" textAnchor="middle" transform="rotate(-90 15 98)" className="af-axis-text">Amount Recall (%)</text>

                  {[0.1, 0.2, 0.3, 0.4].map(v => {
                    const x = 48 + (v / 0.48) * 455;
                    return (
                      <g key={v}>
                        <line x1={x} y1="18" x2={x} y2="175" stroke="var(--scene-grid)" strokeDasharray="3 3" />
                        <text x={x} y="189" textAnchor="middle" className="af-axis-text">{v.toFixed(1)}%</text>
                      </g>
                    );
                  })}
                  {[40, 60, 80].map(v => {
                    const y = 175 - ((v - 30) / 65) * 150;
                    return (
                      <g key={v}>
                        <line x1="48" y1={y} x2="515" y2={y} stroke="var(--scene-grid)" strokeDasharray="3 3" />
                        <text x="41" y={y + 4} textAnchor="end" className="af-axis-text">{v}%</text>
                      </g>
                    );
                  })}

                  <polyline
                    fill="none"
                    stroke="var(--atlas-pr)"
                    strokeWidth="2.2"
                    strokeDasharray="5 3"
                    points={PARETO_PORTFOLIOS.filter(p => p.pareto)
                      .map(p => `${(48 + (p.fpr / 0.48) * 455).toFixed(1)},${(175 - ((p.recall - 30) / 65) * 150).toFixed(1)}`)
                      .join(' ')}
                  />

                  {PARETO_PORTFOLIOS.map(pt => {
                    const cx = 48 + (pt.fpr / 0.48) * 455;
                    const cy = 175 - ((pt.recall - 30) / 65) * 150;
                    const isSel = pt.id === selectedId;
                    return (
                      <g key={pt.id} style={{cursor: 'pointer'}} onClick={() => setSelectedId(pt.id)}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSel ? 8 : 6}
                          fill={pt.pareto ? 'var(--atlas-pr)' : 'var(--scene-axis)'}
                          stroke={isSel ? 'var(--atlas-ink)' : 'var(--atlas-white)'}
                          strokeWidth={isSel ? 2.5 : 1.5}
                        />
                        <text x={cx + 9} y={cy - 6} className={pt.pareto ? 'af-tag-ink' : 'af-axis-text'}>
                          {pt.id} ({pt.rules} пр.)
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="af-toolbar">
                {PARETO_PORTFOLIOS.map(pt => (
                  <button
                    key={pt.id}
                    type="button"
                    className="af-pill"
                    aria-pressed={selectedId === pt.id}
                    onClick={() => setSelectedId(pt.id)}
                  >
                    {pt.id}: {pt.recall}% / {pt.fpr.toFixed(2)}%
                  </button>
                ))}
              </div>
              <div className="af-detail-panel">
                <strong>{selectedPoint.id} — {selectedPoint.scenario}</strong>
                <p>
                  Amount Recall: <strong>{selectedPoint.recall}%</strong> · FPR: <strong>{selectedPoint.fpr.toFixed(2)}%</strong> · Число правил: <strong>{selectedPoint.rules}</strong>. {selectedPoint.note}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="af-toolbar">
                <button type="button" className="af-pill" aria-pressed={!twoWindowMode} onClick={() => setTwoWindowMode(false)}>
                  Правильно: 3 окна + Gap зрелости
                </button>
                <button type="button" className="af-pill" aria-pressed={twoWindowMode} onClick={() => setTwoWindowMode(true)}>
                  Опасно: только 2 окна (Train / Test)
                </button>
              </div>
              <div className="af-svg-wrap">
                <svg viewBox="0 0 560 115" className="af-svg" role="img" aria-label="Схема временных окон AutoML">
                  {twoWindowMode ? (
                    <>
                      <rect x="16" y="24" width="290" height="44" rx="6" fill="var(--scene-cyan-soft)" stroke="var(--atlas-ca)" strokeWidth="1.5" />
                      <text x="161" y="44" textAnchor="middle" className="af-tag-ink">Окно 1 · Train (генерация)</text>
                      <text x="161" y="60" textAnchor="middle" className="af-axis-text">GBDT / RIPPER / HDBSCAN</text>

                      <rect x="316" y="24" width="228" height="44" rx="6" fill="var(--scene-error-soft)" stroke="var(--atlas-error)" strokeWidth="1.8" />
                      <text x="430" y="44" textAnchor="middle" className="af-text-err-svg">Окно 2 · Test + HPO (Утечка!)</text>
                      <text x="430" y="60" textAnchor="middle" className="af-axis-text">Выбор 40 из 20k правил и оценка на нём же</text>
                      <text x="280" y="96" textAnchor="middle" className="af-text-err-svg">
                        Нет gap (незрелые метки) + Data Snooping: оценка оптимистична!
                      </text>
                    </>
                  ) : (
                    <>
                      <rect x="12" y="24" width="165" height="44" rx="6" fill="var(--scene-cyan-soft)" stroke="var(--atlas-ca)" strokeWidth="1.5" />
                      <text x="94" y="44" textAnchor="middle" className="af-tag-ink">1. Train</text>
                      <text x="94" y="60" textAnchor="middle" className="af-axis-text">Генерация кандидатов</text>

                      <rect x="186" y="24" width="150" height="44" rx="6" fill="var(--scene-violet-soft)" stroke="var(--atlas-pr)" strokeWidth="1.5" />
                      <text x="261" y="44" textAnchor="middle" className="af-tag-ink">2. Select & Calibrate</text>
                      <text x="261" y="60" textAnchor="middle" className="af-axis-text">Set Cover / MILP / FDR</text>

                      <rect x="345" y="24" width="60" height="44" rx="6" fill="var(--scene-pending-soft)" stroke="var(--atlas-pending)" strokeDasharray="3 2" />
                      <text x="375" y="44" textAnchor="middle" className="af-tag-gold">Gap</text>
                      <text x="375" y="60" textAnchor="middle" className="af-axis-text">зрелость</text>

                      <rect x="414" y="24" width="134" height="44" rx="6" fill="var(--scene-ok-soft)" stroke="var(--atlas-ok)" strokeWidth="1.5" />
                      <text x="481" y="44" textAnchor="middle" className="af-tag-ink">3. OOT Holdout</text>
                      <text x="481" y="60" textAnchor="middle" className="af-axis-text">Финальный тест (1 раз)</text>

                      <text x="280" y="96" textAnchor="middle" className="af-axis-text">
                        В OOT Holdout не подглядывают в цикле HPO; свежий «хвост» без доехавших chargeback не попадает в тест.
                      </text>
                    </>
                  )}
                </svg>
              </div>
            </>
          )}
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 5. Decision Tiers & Selection Bias Diagram (sq-af-04)
// ---------------------------------------------------------------------------
function DecisionTiersBiasDiagram({title}: {title?: string}) {
  const [mode, setMode] = useState<'prod' | 'shadow' | 'explore'>('prod');

  return (
    <WidgetShell
      eyebrow="Интерактивная схема · Контур принятия решений"
      title={title || 'Уровни реакции движка, Selection Bias и сбор несмещённых меток'}
      subtitle="Переключите режим работы контура и проследите, по каким веткам сервис получает честную обратную связь, а где «слепнет»."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="af-toolbar">
            <button type="button" className="af-pill" aria-pressed={mode === 'prod'} onClick={() => setMode('prod')}>
              Обычный прод (Selection Bias)
            </button>
            <button type="button" className="af-pill" aria-pressed={mode === 'shadow'} onClick={() => setMode('shadow')}>
              Shadow Mode (новые правила)
            </button>
            <button type="button" className="af-pill" aria-pressed={mode === 'explore'} onClick={() => setMode('explore')}>
              Controlled Exploration (1–2%)
            </button>
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="af-svg-wrap">
            <svg viewBox="0 0 580 220" className="af-svg" role="img" aria-label="Схема уровней реакции и обратной связи">
              <defs>
                <marker id="afArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--scene-axis)" />
                </marker>
              </defs>

              <rect x="12" y="86" width="110" height="46" rx="7" fill="var(--atlas-white)" stroke="var(--interactive-accent)" strokeWidth="1.6" />
              <text x="67" y="106" textAnchor="middle" className="af-tag-ink">Транзакция</text>
              <text x="67" y="122" textAnchor="middle" className="af-axis-text">Point-in-Time</text>

              <line x1="122" y1="109" x2="152" y2="109" stroke="var(--scene-axis)" strokeWidth="1.5" markerEnd="url(#afArrow)" />

              <rect x="154" y="78" width="142" height="62" rx="7" fill="var(--interactive-paper)" stroke="var(--scene-axis)" strokeWidth="1.4" />
              <text x="225" y="100" textAnchor="middle" className="af-tag-ink">Движок + ML-скор</text>
              <text x="225" y="116" textAnchor="middle" className="af-axis-text">&lt; 3–10 мс · DNF-правила</text>
              <text x="225" y="131" textAnchor="middle" className="af-axis-text">
                {mode === 'shadow' ? 'Кандидат только логирует!' : mode === 'explore' ? '1–2% пропускаются случайно' : 'Жёсткая фильтрация'}
              </text>

              {/* Branches to 4 tiers */}
              {[
                {y: 16, label: 'Allow (Пропуск)', sub: mode === 'shadow' ? 'Лог кандидата + исход' : 'Chargeback через 14–90 дн.', fill: 'var(--scene-ok-soft)', stroke: 'var(--atlas-ok)'},
                {y: 68, label: 'Step-up (3DS / Пуш)', sub: 'Подтвердил ли клиент? (быстрый сигнал)', fill: 'var(--scene-cyan-soft)', stroke: 'var(--atlas-ca)'},
                {y: 120, label: 'Manual Review', sub: 'Вердикт аналитика (лимит K/час)', fill: 'var(--scene-pending-soft)', stroke: 'var(--atlas-pending)'},
                {
                  y: 172,
                  label: 'Hard Decline (Block)',
                  sub:
                    mode === 'prod'
                      ? 'СЛЕПАЯ ЗОНА: истинной метки нет!'
                      : mode === 'shadow'
                      ? 'Не блокируется кандидатом -> виден исход'
                      : '1–2% до макс. суммы -> оценка Precision',
                  fill: mode === 'prod' ? 'var(--scene-error-soft)' : 'var(--scene-violet-soft)',
                  stroke: mode === 'prod' ? 'var(--atlas-error)' : 'var(--atlas-pr)',
                },
              ].map((tier, i) => (
                <g key={i}>
                  <line x1="296" y1="109" x2="342" y2={tier.y + 19} stroke="var(--scene-axis)" strokeWidth="1.4" markerEnd="url(#afArrow)" />
                  <rect x="344" y={tier.y} width="224" height="38" rx="6" fill={tier.fill} stroke={tier.stroke} strokeWidth="1.5" />
                  <text x="354" y={tier.y + 16} className="af-tag-ink">{tier.label}</text>
                  <text x="354" y={tier.y + 30} className={mode === 'prod' && i === 3 ? 'af-text-err-svg' : 'af-axis-text'}>{tier.sub}</text>
                </g>
              ))}
            </svg>
          </div>

          <p className="af-note">
            {mode === 'prod' && 'В боевом режиме без exploration по заблокированным операциям мы видим лишь число срабатываний, но не знаем, сколько из них были реальным фродом (Selection Bias), а по пропущенным метка доезжает с задержкой до 90 дней.'}
            {mode === 'shadow' && 'В Shadow Mode новое правило работает без блокировок: транзакция проходит стандартный маршрут, а мы за 3–7 дней измеряем реальный trigger rate, пересечения и Precision кандидата без вреда для клиентов.'}
            {mode === 'explore' && 'Controlled Exploration случайно пропускает 1–2% срабатываний старых правил с жёстким лимитом суммы (или переводит на Step-up), позволяя регулярно измерять их актуальный Precision.'}
          </p>
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 6. SQL Window & Point-in-Time Leakage Inspector (sq-af-05)
// ---------------------------------------------------------------------------
const SQL_TXS = [
  {id: 'tx_1', ts: '10:00:00', sec: 0, amount: 1200},
  {id: 'tx_2', ts: '11:30:00', sec: 5400, amount: 2500},
  {id: 'tx_3', ts: '12:05:00', sec: 7500, amount: 500},
  {id: 'tx_4', ts: '12:20:00', sec: 8400, amount: 800},
  {id: 'tx_5', ts: '12:40:00', sec: 9600, amount: 4000, sameSec: true},
  {id: 'tx_6', ts: '12:40:00', sec: 9600, amount: 15000, current: true},
];

function SqlWindowLeakage({title}: {title?: string}) {
  const [mode, setMode] = useState<'rows' | 'range_inc' | 'pit'>('pit');

  const evaluated = useMemo(() => {
    const cur = SQL_TXS[SQL_TXS.length - 1];
    return SQL_TXS.map((tx, idx) => {
      let included = false;
      let leak = false;
      if (mode === 'rows') {
        included = idx >= SQL_TXS.length - 3; // 2 PRECEDING AND CURRENT ROW
        leak = Boolean(tx.current || tx.sameSec);
      } else if (mode === 'range_inc') {
        included = cur.sec - tx.sec <= 3600;
        leak = Boolean(tx.current || tx.sameSec);
      } else {
        included = cur.sec - tx.sec <= 3600 && tx.sec < cur.sec;
        leak = false;
      }
      return {...tx, included, leak};
    });
  }, [mode]);

  const includedRows = evaluated.filter(t => t.included);
  const cnt = includedRows.length;
  const sum = includedRows.reduce((s, t) => s + t.amount, 0);

  return (
    <WidgetShell
      eyebrow="Интерактивный разбор · SQL / Polars без утечек"
      title={title || 'Какие транзакции попадают в часовое окно для tx_6 (12:40:00)'}
      subtitle="Обратите внимание на tx_5 — она произошла в ту же секунду 12:40:00. Переключите режим окна, чтобы увидеть self-leakage и ошибку ROWS vs RANGE."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="af-toolbar">
            <button type="button" className="af-pill" aria-pressed={mode === 'rows'} onClick={() => setMode('rows')}>
              ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
            </button>
            <button type="button" className="af-pill" aria-pressed={mode === 'range_inc'} onClick={() => setMode('range_inc')}>
              RANGE 3600 PRECEDING AND CURRENT ROW
            </button>
            <button type="button" className="af-pill" aria-pressed={mode === 'pit'} onClick={() => setMode('pit')}>
              RANGE 3600 PRECEDING AND 1 PRECEDING / closed=&quot;left&quot;
            </button>
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="af-tx-strip">
            {evaluated.map(tx => (
              <div
                key={tx.id}
                className={`af-tx-card ${tx.current ? 'is-current' : ''} ${tx.included ? (tx.leak ? 'is-leak' : 'is-in') : 'is-out'}`}
              >
                <span className="af-tx-id">{tx.id}{tx.current ? ' (текущая)' : ''}</span>
                <strong>{tx.ts}</strong>
                <span>{fmtNum(tx.amount)} ₽</span>
                <small>
                  {tx.included ? (tx.leak ? 'Утечка (self/same-sec)' : 'В окне ✓') : 'Вне окна'}
                </small>
              </div>
            ))}
          </div>

          <div className="af-metrics-grid">
            <div className="af-metric">
              <span>tx_cnt_1h для tx_6</span>
              <strong>{cnt}</strong>
              <small>Ожидаемое без утечки: 2 (tx_3, tx_4)</small>
            </div>
            <div className="af-metric">
              <span>amount_sum_1h для tx_6</span>
              <strong>{fmtNum(sum)} ₽</strong>
              <small>Ожидаемое без утечки: 1 300 ₽</small>
            </div>
            <div className={`af-metric ${mode !== 'pit' ? 'is-warn' : ''}`}>
              <span>Статус Point-in-Time</span>
              <strong>{mode === 'pit' ? 'Чисто (без утечек)' : 'Есть утечка / ошибка'}</strong>
              <small>
                {mode === 'rows'
                  ? 'ROWS считает строки, игнорируя время и текущую строку'
                  : mode === 'range_inc'
                  ? 'AND CURRENT ROW захватил саму tx_6 и соседа tx_5 той же секунды'
                  : 'Строго [tx_ts - 1h, tx_ts): только прошлые события'}
              </small>
            </div>
          </div>
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 7. PySpark Data Skew & Salting Visualizer (sq-af-05)
// ---------------------------------------------------------------------------
function SparkSkewSalting({title}: {title?: string}) {
  const [mode, setMode] = useState<'skew' | 'broadcast' | 'salting'>('skew');

  const executors =
    mode === 'skew'
      ? [
          {name: 'Executor 1', pct: 92, label: '92% строк (device_id = NULL / hot)', time: '45 мин · OOM!', bad: true},
          {name: 'Executor 2', pct: 3, label: '3% строк', time: '9 сек', bad: false},
          {name: 'Executor 3', pct: 3, label: '3% строк', time: '10 сек', bad: false},
          {name: 'Executor 4', pct: 2, label: '2% строк', time: '8 сек', bad: false},
        ]
      : mode === 'broadcast'
      ? [
          {name: 'Executor 1', pct: 26, label: 'Локальная партиция + копия справочника', time: '11 сек · 0 Shuffle', bad: false},
          {name: 'Executor 2', pct: 25, label: 'Локальная партиция + копия справочника', time: '11 сек · 0 Shuffle', bad: false},
          {name: 'Executor 3', pct: 24, label: 'Локальная партиция + копия справочника', time: '10 сек · 0 Shuffle', bad: false},
          {name: 'Executor 4', pct: 25, label: 'Локальная партиция + копия справочника', time: '11 сек · 0 Shuffle', bad: false},
        ]
      : [
          {name: 'Executor 1', pct: 25, label: 'hot_key#0 + обычные ключи', time: '18 сек', bad: false},
          {name: 'Executor 2', pct: 25, label: 'hot_key#1 + обычные ключи', time: '18 сек', bad: false},
          {name: 'Executor 3', pct: 25, label: 'hot_key#2 + обычные ключи', time: '17 сек', bad: false},
          {name: 'Executor 4', pct: 25, label: 'hot_key#3 + обычные ключи', time: '18 сек', bad: false},
        ];

  return (
    <WidgetShell
      eyebrow="Интерактивная схема · PySpark под капотом"
      title={title || 'Data Skew в антифроде и два способа его победить'}
      subtitle="Посмотрите, почему одна задача из 200 падает по памяти на device_id = NULL и как нагрузку выравнивают Broadcast Join и Salting."
    >
      <div className="theory-spread">
        <div className="theory-spread-controls">
          <div className="af-toolbar">
            <button type="button" className="af-pill" aria-pressed={mode === 'skew'} onClick={() => setMode('skew')}>
              1. Data Skew (Sort-Merge Join)
            </button>
            <button type="button" className="af-pill" aria-pressed={mode === 'broadcast'} onClick={() => setMode('broadcast')}>
              2. Broadcast Hash Join (для малого справочника)
            </button>
            <button type="button" className="af-pill" aria-pressed={mode === 'salting'} onClick={() => setMode('salting')}>
              3. Salting (суффикс 0..3 для groupBy / большого join)
            </button>
          </div>
        </div>
        <div className="theory-spread-content">
          <div className="af-executors">
            {executors.map(ex => (
              <div key={ex.name} className={`af-exec-row ${ex.bad ? 'is-bad' : ''}`}>
                <div className="af-exec-meta">
                  <strong>{ex.name}</strong>
                  <span>{ex.label}</span>
                  <b>{ex.time}</b>
                </div>
                <div className="af-bar-track">
                  <div className="af-bar-fill" style={{width: `${ex.pct}%`}} />
                </div>
              </div>
            ))}
          </div>

          <p className="af-note">
            {mode === 'skew' && 'При shuffle по ключу все строки с device_id = NULL или одним горячим прокси летят в одну партицию: 3 воркера ждут, 1 умирает от Disk Spill / OOM.'}
            {mode === 'broadcast' && 'F.broadcast(small_df) рассылает маленький справочник (BIN, правила < 10–100 МБ) каждому executor в RAM: большая таблица транзакций вообще не пересылается по сети.'}
            {mode === 'salting' && 'Когда перекос на реальном горячем ключе в groupBy или между двумя большими таблицами, к ключу добавляют случайную соль 0..K-1 (плюс AQE skewJoin в Spark 3+), раскладывая пик равномерно по узлам.'}
          </p>
        </div>
      </div>

    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// 8. Resume -> Antifraud Bridge Diagram (sq-af-06)
// ---------------------------------------------------------------------------
const RESUME_LINKS = [
  {
    id: 'patch',
    project: 'PatchSuccessResearch',
    facts: '729 тыс. строк · 768 сцен · 3-fold GroupKFold · пороги clean-q99 (27/49, 0/50 FP) и q95 (40/49, 2/50 FP) · LAT-loc против 18–22 адаптивных атак',
    targets: ['Табличный ML без утечек', 'Пороговые правила и адаптивный противник'],
    pitch: 'Прямая аналогия с антифродом: групповой CV по сценам (как по client_id), калибровка порогов под жёсткий бюджет FP на отложенной чистой выборке и защита от адаптивного противника.',
  },
  {
    id: 'jepa',
    project: 'Tactile-JEPA (Sber AI, arXiv)',
    facts: '3 400+ экспериментов на A100 · Hydra + W&B + DDP · единый протокол оценки и односторонний t-тест Уэлча · -20,8% ошибки ориентации',
    targets: ['R&D-дисциплина и эксперименты'],
    pitch: 'Доказывает культуру R&D: умение проверять гипотезы по заранее заданным критериям, исправлять утечки/артефакты протокола сравнения и автоматизировать тысячи прогонов.',
  },
  {
    id: 'miem',
    project: 'МИЭМ + VK',
    facts: 'SQL-витрины · табличный CatBoost · Docker-упаковка · автопроверка LLM/LoRA · воспроизведение статей',
    targets: ['Табличный ML без утечек', 'SQL / CatBoost / Production'],
    pitch: 'Готовая база под продакшен-контур: SQL-агрегаты, табличный градиентный бустинг CatBoost, изоляция в Docker и привычка строить автоматические верификаторы качества.',
  },
];

function ResumeBridgeDiagram({title}: {title?: string}) {
  const [selectedId, setSelectedId] = useState('patch');
  const active = RESUME_LINKS.find(r => r.id === selectedId) || RESUME_LINKS[0];

  const allTargets = [
    'Табличный ML без утечек',
    'Пороговые правила и адаптивный противник',
    'R&D-дисциплина и эксперименты',
    'SQL / CatBoost / Production',
  ];

  return (
    <WidgetShell
      eyebrow="Интерактивная карта питча · Перевод опыта"
      title={title || 'Как ваш опыт в резюме закрывает требования AutoML Антифрода'}
      subtitle="Выберите проект слева, чтобы подсветить релевантные требования вакансии и готовый мостик для 90-секундного рассказа."
    >
      <div className="theory-spread">
        <div className="af-bridge-col theory-spread-controls">
          <span className="af-detail-label">Ваши проекты</span>
          {RESUME_LINKS.map(item => (
            <button
              key={item.id}
              type="button"
              className={`af-bridge-btn ${selectedId === item.id ? 'is-active' : ''}`}
              aria-pressed={selectedId === item.id}
              onClick={() => setSelectedId(item.id)}
            >
              <strong>{item.project}</strong>
              <small>{item.facts}</small>
            </button>
          ))}
        </div>

        <div className="af-bridge-col theory-spread-content">
          <span className="af-detail-label">Требования команды AutoML Антифрода</span>
          {allTargets.map(target => {
            const matched = active.targets.includes(target);
            return (
              <div key={target} className={`af-bridge-target ${matched ? 'is-matched' : ''}`}>
                <span>{matched ? '✓ ' : ''}{target}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="af-detail-panel">
        <strong>Формулировка для интервью: {active.project}</strong>
        <p>{active.pitch}</p>
      </div>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Dispatcher
// ---------------------------------------------------------------------------
export function AntifraudWidget({data}: {data: AntifraudWidgetData}) {
  switch (data.type) {
    case 'threshold-cost-lab':
      return <ThresholdCostLab title={data.title} />;
    case 'set-cover-playground':
      return <SetCoverPlayground title={data.title} />;
    case 'automl-pipeline-diagram':
      return <AutomlPipelineDiagram title={data.title} />;
    case 'pareto-three-windows':
      return <ParetoThreeWindows title={data.title} />;
    case 'decision-tiers-bias-diagram':
      return <DecisionTiersBiasDiagram title={data.title} />;
    case 'sql-window-leakage':
      return <SqlWindowLeakage title={data.title} />;
    case 'spark-skew-salting':
      return <SparkSkewSalting title={data.title} />;
    case 'resume-bridge-diagram':
      return <ResumeBridgeDiagram title={data.title} />;
    default:
      return (
        <section className="af-widget theory-interactive desk-frame" data-theory-ui="true">
          <MathText text={data.summary || `Виджет \`${data.type}\` не поддерживается.`} />
        </section>
      );
  }
}
