import {useState} from 'react';
import {WidgetShell} from './WidgetShell';
import {MathText} from './MarkdownView';

/*
 * Интерактивные схемы курса «Безопасность высоконагруженных систем».
 * Виджеты параметрические: критерии, шкала, секторы и пресеты приходят из JSON
 * блока ```asd-widget``` и берутся только из слайдов (номера — в eyebrow).
 */

export type ArchWidgetData = {type: string; title?: string; eyebrow?: string; [key: string]: unknown};

const ARCH_WIDGETS = new Set(['migration-score-lab', 'arch-diagram', 'seq-diagram']);

export function isArchWidget(type: string): boolean {
  return ARCH_WIDGETS.has(type);
}

type Criterion = {name: string; question: string};
type Sector = {min: number; max: number; verdict: string};
type Preset = {label: string; scores: number[]; blockers?: number[]; facts?: string[]};

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : [];
}

// ---------------------------------------------------------------------------
// Оценка целесообразности перехода на микросервисы: баллы 0/1/2 по критериям,
// сумма → сектор, блокирующие факторы перебивают любой балл.
// JSON: criteria, scale, sectors, blockers, blocker_verdict, presets.
// ---------------------------------------------------------------------------
function MigrationScoreLab({data, criteria, sectors, presets}: {data: ArchWidgetData; criteria: Criterion[]; sectors: Sector[]; presets: Preset[]}) {
  const scale = strings(data.scale);
  const blockers = strings(data.blockers);
  const [pi, setPi] = useState(0);
  const [scores, setScores] = useState<number[]>(presets[0].scores);
  const [active, setActive] = useState<number[]>(presets[0].blockers ?? []);
  const pick = (i: number) => { setPi(i); setScores(presets[i].scores); setActive(presets[i].blockers ?? []); };
  const setScore = (c: number, v: number) => setScores(scores.map((s, j) => (j === c ? v : s)));
  const toggle = (b: number) => setActive(active.includes(b) ? active.filter(x => x !== b) : [...active, b]);
  const facts = presets[pi].facts ?? [];
  const edited = scores.some((s, j) => s !== presets[pi].scores[j]);
  const total = scores.reduce((a, s) => a + s, 0);
  const max = criteria.length * 2;
  const sector = sectors.find(s => total >= s.min && total <= s.max);
  return (
    <WidgetShell
      eyebrow={data.eyebrow || 'Интерактивная схема · оценка перехода'}
      title={data.title || 'Стоит ли переходить на микросервисы'}
      subtitle={scale.length === 3 ? `0 — ${scale[0]}, 1 — ${scale[1]}, 2 — ${scale[2]}.` : undefined}
    >
      {presets.length > 1 && <div className="asd-toolbar" role="group" aria-label="Пресеты">
        {presets.map((p, i) => <button key={p.label} type="button" className="asd-pill" aria-pressed={i === pi} onClick={() => pick(i)}>{p.label}</button>)}
      </div>}
      <div className="table-scroll">
        <table className="ml-table arch-score-table" aria-label="Баллы по критериям">
          <thead><tr><th scope="col">Критерий</th><th scope="col">Балл</th></tr></thead>
          <tbody>
            {criteria.map((c, i) => (
              <tr key={c.name}>
                <th scope="row">
                  <strong>{c.name}</strong>
                  <span className="arch-score-question">{c.question}</span>
                  {!edited && facts[i] && <span className="arch-score-fact">{facts[i]}</span>}
                </th>
                <td>
                  <div className="arch-score-pills" role="group" aria-label={`${c.name}: балл`}>
                    {[0, 1, 2].map(v => (
                      <button key={v} type="button" className="asd-pill" aria-pressed={scores[i] === v} title={scale[v]} onClick={() => setScore(i, v)}>{v}</button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><th scope="row">Итого</th><td><strong>{total}</strong> из {max}</td></tr></tfoot>
        </table>
      </div>
      {blockers.length > 0 && <>
        <p className="arch-score-label">Блокирующие факторы</p>
        <div className="asd-toolbar arch-score-blockers" role="group" aria-label="Блокирующие факторы">
          {blockers.map((b, i) => <button key={b} type="button" className="asd-pill" aria-pressed={active.includes(i)} onClick={() => toggle(i)}>{b}</button>)}
        </div>
      </>}
      <p className="asd-verdict">
        Сумма {total} → сектор {sector ? `${sector.min}–${sector.max}: «${sector.verdict}»` : '—'}.
        {active.length > 0 && <> <strong>{typeof data.blocker_verdict === 'string' ? data.blocker_verdict : 'Есть блокер: сначала закрываем его.'}</strong></>}
      </p>
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Архитектурная схема: зоны, компоненты и связи, перерисованные со слайдов.
// Координаты задаются в JSON (viewBox width×height). Компонент с note можно
// выбрать: он и его связи подсвечиваются, ниже появляется описание.
// JSON: width, height, zones[{label,x,y,w,h,tone}], nodes[{id,label,sub,x,y,w,h,kind,note}],
//       edges[{from,to,label,style,via,at,dx,dy,both,arrow}], legend, hint.
// kind: service | db | queue | gate (ромб: вход, шлюз, HA) | actor | external | text | code (подпись без рамки).
// style: sync | async | auth | threat | plain; legend: false скрывает легенду, legend: [..] — свой набор стилей. style: sync | async | auth | plain.
// ---------------------------------------------------------------------------
type DNode = {id: string; label: string; sub?: string; x: number; y: number; w: number; h: number; kind?: string; note?: string};
type DZone = {label: string; x: number; y: number; w: number; h: number; tone?: string};
type DEdge = {from: string; to: string; label?: string; style?: string; via?: [number, number][]; at?: number; dx?: number; dy?: number; both?: boolean; arrow?: boolean};
type Pt = [number, number];

const EDGE_LEGEND: Record<string, string> = {sync: 'синхронный вызов', async: 'событие / асинхронно', auth: 'проверка доступа', threat: 'запрос злоумышленника'};

/** Точка, где луч из центра прямоугольника к цели пересекает его границу. */
function clip(n: DNode, toward: Pt): Pt {
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  const dx = toward[0] - cx, dy = toward[1] - cy;
  if (!dx && !dy) return [cx, cy];
  if (n.kind === 'gate') {
    const k = 1 / (Math.abs(dx) / (n.w / 2) + Math.abs(dy) / (n.h / 2));
    return [cx + dx * k, cy + dy * k];
  }
  const k = Math.min(dx ? (n.w / 2) / Math.abs(dx) : Infinity, dy ? (n.h / 2) / Math.abs(dy) : Infinity);
  return [cx + dx * k, cy + dy * k];
}

/** Конец связи у прямоугольника: если опорная точка стоит напротив стороны, линия входит перпендикулярно. */
function attach(n: DNode, p: Pt): Pt {
  if (n.kind !== 'gate') {
    if (p[0] >= n.x && p[0] <= n.x + n.w && (p[1] < n.y || p[1] > n.y + n.h)) return [p[0], p[1] < n.y ? n.y : n.y + n.h];
    if (p[1] >= n.y && p[1] <= n.y + n.h && (p[0] < n.x || p[0] > n.x + n.w)) return [p[0] < n.x ? n.x : n.x + n.w, p[1]];
  }
  return clip(n, p);
}

function edgePoints(e: DEdge, from: DNode, to: DNode): Pt[] {
  const via = e.via ?? [];
  const c = (n: DNode): Pt => [n.x + n.w / 2, n.y + n.h / 2];
  const start = via.length ? attach(from, via[0]) : clip(from, c(to));
  const end = via.length ? attach(to, via[via.length - 1]) : clip(to, c(from));
  return [start, ...via, end];
}

/** Точка на ломаной на доле t её длины. */
function along(pts: Pt[], t: number): Pt {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = seg.reduce((a, b) => a + b, 0) * t;
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i] || i === seg.length - 1) {
      const r = seg[i] ? Math.min(1, left / seg[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
    }
    left -= seg[i];
  }
  return pts[0];
}

function NodeShape({n}: {n: DNode}) {
  const {x, y, w, h} = n;
  if (n.kind === 'text' || n.kind === 'code') return <rect className="arch-d-ghost" x={x} y={y} width={w} height={h}/>;
  if (n.kind === 'db') {
    const ry = Math.min(9, h / 6);
    return <g className="arch-d-shape">
      <path d={`M${x} ${y + ry}v${h - 2 * ry}a${w / 2} ${ry} 0 0 0 ${w} 0v${-(h - 2 * ry)}a${w / 2} ${ry} 0 0 0 ${-w} 0z`}/>
      <path className="arch-d-rim" d={`M${x} ${y + ry}a${w / 2} ${ry} 0 0 0 ${w} 0`}/>
    </g>;
  }
  if (n.kind === 'gate') {
    return <path className="arch-d-shape" d={`M${x + w / 2} ${y}L${x + w} ${y + h / 2}L${x + w / 2} ${y + h}L${x} ${y + h / 2}z`}/>;
  }
  if (n.kind === 'queue') {
    return <g className="arch-d-shape">
      <rect x={x} y={y} width={w} height={h} rx={3}/>
      <path className="arch-d-rim" d={`M${x + 7} ${y}v${h}M${x + w - 7} ${y}v${h}`}/>
    </g>;
  }
  return <rect className={'arch-d-shape' + (n.kind === 'external' ? ' is-external' : '')} x={x} y={y} width={w} height={h} rx={n.kind === 'actor' ? 14 : 4}/>;
}

function ArchDiagram({data, nodes, zones, edges}: {data: ArchWidgetData; nodes: DNode[]; zones: DZone[]; edges: DEdge[]}) {
  const width = typeof data.width === 'number' ? data.width : 900;
  const height = typeof data.height === 'number' ? data.height : 460;
  const byId = new Map(nodes.map(n => [n.id, n]));
  const [active, setActive] = useState<string | null>(null);
  const selectable = nodes.some(n => n.note);
  const current = active ? byId.get(active) : undefined;
  const touches = (e: DEdge) => !active || e.from === active || e.to === active;
  const near = new Set(active ? edges.filter(touches).flatMap(e => [e.from, e.to]) : []);
  const styles = Array.isArray(data.legend) ? strings(data.legend).filter(s => EDGE_LEGEND[s]) : [...new Set(edges.map(e => e.style ?? 'sync'))].filter(s => EDGE_LEGEND[s]);
  const uid = String(data.title ?? 'd').replace(/[^\p{L}\p{N}]+/gu, '-');
  return (
    <WidgetShell eyebrow={data.eyebrow || 'Схема'} title={data.title || 'Архитектура'}
      subtitle={selectable ? (typeof data.hint === 'string' ? data.hint : 'Нажмите на компонент, чтобы выделить его связи и прочитать описание.') : undefined}>
      <div className="arch-d-scroll">
        <svg className={'arch-d' + (active ? ' has-active' : '')} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={String(data.title ?? 'Схема')}
          style={{minWidth: Math.min(width, 640), maxWidth: width}}>
          <defs>
            {['sync', 'async', 'auth', 'plain', 'threat'].map(s => (
              <marker key={s} id={`arch-arrow-${s}-${uid}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path className={'arch-d-head is-' + s} d="M0 1 9 5 0 9z"/>
              </marker>
            ))}
          </defs>
          {zones.map((z, i) => (
            <g key={i} className={'arch-d-zone is-' + (z.tone ?? 'neutral')}>
              <rect x={z.x} y={z.y} width={z.w} height={z.h} rx={6}/>
              <text x={z.x + 12} y={z.y + 20}>{z.label}</text>
            </g>
          ))}
          {edges.map((e, i) => {
            const from = byId.get(e.from), to = byId.get(e.to);
            if (!from || !to) return null;
            const pts = edgePoints(e, from, to);
            const style = e.style ?? 'sync';
            const mark = `url(#arch-arrow-${style}-${uid})`;
            const [lx, ly] = along(pts, e.at ?? 0.5);
            const lines = (e.label ?? '').split('\n');
            const lw = Math.max(...lines.map(l => l.length)) * 6.4 + 10;
            const lh = lines.length * 15 + 5;
            return (
              <g key={i} className={'arch-d-edge is-' + style + (touches(e) ? '' : ' is-dim') + (active && touches(e) ? ' is-lit' : '')}>
                <polyline points={pts.map(p => p.join(',')).join(' ')} markerEnd={e.arrow === false ? undefined : mark} markerStart={e.both ? mark : undefined}/>
                {e.label && <g className="arch-d-label" transform={`translate(${lx + (e.dx ?? 0)} ${ly + (e.dy ?? 0)})`}>
                  <rect x={-lw / 2} y={-lh / 2} width={lw} height={lh} rx={3}/>
                  {lines.map((l, k) => <text key={k} y={4 + (k - (lines.length - 1) / 2) * 15}>{l}</text>)}
                </g>}
              </g>
            );
          })}
          {nodes.map(n => {
            const lines = n.label.split('\n');
            const rows = lines.length + (n.sub ? 1 : 0);
            const top = n.y + n.h / 2 - (rows - 1) * 8 + 4 + (n.kind === 'db' ? 4 : 0);
            const dim = active && n.id !== active && !near.has(n.id);
            const pick = () => n.note && setActive(active === n.id ? null : n.id);
            return (
              <g key={n.id} className={'arch-d-node is-' + (n.kind ?? 'service') + (n.id === active ? ' is-active' : '') + (dim ? ' is-dim' : '') + (n.note ? ' is-pickable' : '')}
                onClick={pick} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } }}
                tabIndex={n.note ? 0 : undefined} role={n.note ? 'button' : undefined} aria-pressed={n.note ? n.id === active : undefined} aria-label={n.note ? n.label.replace('\n', ' ') : undefined}>
                <NodeShape n={n}/>
                {lines.map((l, i) => <text key={i} x={n.x + n.w / 2} y={top + i * 16} className="arch-d-text">{l}</text>)}
                {n.sub && <text x={n.x + n.w / 2} y={top + lines.length * 16} className="arch-d-sub">{n.sub}</text>}
              </g>
            );
          })}
        </svg>
      </div>
      {data.legend !== false && styles.length > (Array.isArray(data.legend) ? 0 : 1) && <div className="arch-d-legend">
        {styles.map(s => <span key={s}><svg width="34" height="10" aria-hidden="true"><line className={'arch-d-key is-' + s} x1="1" y1="5" x2="33" y2="5"/></svg>{EDGE_LEGEND[s]}</span>)}
      </div>}
      {selectable && <p className="arch-d-note" aria-live="polite">
        {current ? <><strong>{current.label.replace('\n', ' ')}.</strong> <MathText text={current.note ?? ''} inline/></> : <span className="arch-d-note-empty">Компонент не выбран.</span>}
      </p>}
    </WidgetShell>
  );
}

// ---------------------------------------------------------------------------
// Диаграмма последовательности: участники — вертикальные линии жизни,
// сообщения — горизонтальные стрелки сверху вниз. left/right — подпись
// состояния у крайних участников в этой строке (например, состояния TCP).
// JSON: participants[], messages[{from,to,label,dashed,both,left,right}], gap.
// ---------------------------------------------------------------------------
type SeqMsg = {from: number; to: number; label?: string; dashed?: boolean; both?: boolean; left?: string; right?: string};

function SeqDiagram({data, people, messages}: {data: ArchWidgetData; people: string[]; messages: SeqMsg[]}) {
  const gap = typeof data.gap === 'number' ? data.gap : 230;
  const hasLeft = messages.some(m => m.left), hasRight = messages.some(m => m.right);
  const padL = hasLeft ? 130 : 70, padR = hasRight ? 130 : 70;
  const xs = people.map((_, i) => padL + i * gap);
  const width = padL + (people.length - 1) * gap + padR;
  const head = 34, row = 34, top = head + 30;
  const height = top + messages.length * row + head + 16;
  const uid = String(data.title ?? 's').replace(/[^\p{L}\p{N}]+/gu, '-');
  const box = (y: number) => people.map((p, i) => (
    <g key={i + '-' + y} className="arch-s-head">
      <rect x={xs[i] - 62} y={y} width={124} height={head} rx={4}/>
      <text x={xs[i]} y={y + head / 2 + 4}>{p}</text>
    </g>
  ));
  return (
    <WidgetShell eyebrow={data.eyebrow || 'Схема · последовательность'} title={data.title || 'Обмен сообщениями'}>
      <div className="arch-d-scroll">
        <svg className="arch-d arch-s" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={String(data.title ?? 'Диаграмма последовательности')} style={{minWidth: Math.min(width, 620), maxWidth: width}}>
          <defs>
            <marker id={`arch-seq-${uid}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path className="arch-d-head" d="M0 1 9 5 0 9z"/></marker>
          </defs>
          {xs.map((x, i) => <line key={i} className="arch-s-life" x1={x} y1={head + 8} x2={x} y2={height - head - 8}/>)}
          {box(8)}
          {messages.map((m, i) => {
            const y = top + i * row + row / 2;
            const x1 = xs[m.from] ?? xs[0], x2 = xs[m.to] ?? xs[0];
            const dir = Math.sign(x2 - x1) || 1;
            const mark = `url(#arch-seq-${uid})`;
            return (
              <g key={i} className={'arch-s-msg' + (m.dashed ? ' is-dashed' : '')}>
                <line x1={x1 + dir * 2} y1={y} x2={x2 - dir * 2} y2={y} markerEnd={mark} markerStart={m.both ? mark : undefined}/>
                {m.label && <text className="arch-s-label" x={(x1 + x2) / 2} y={y - 6}>{m.label}</text>}
                {m.left && <text className="arch-s-state" x={xs[0] - 10} y={y + 4} textAnchor="end">{m.left}</text>}
                {m.right && <text className="arch-s-state" x={xs[xs.length - 1] + 10} y={y + 4} textAnchor="start">{m.right}</text>}
              </g>
            );
          })}
          {box(height - head - 8)}
        </svg>
      </div>
    </WidgetShell>
  );
}

function DataError() {
  return <WidgetShell eyebrow="Интерактивная схема" title="Нет данных"><p>Не удалось прочитать данные виджета.</p></WidgetShell>;
}

export function ArchWidget({data}: {data: ArchWidgetData}) {
  switch (data.type) {
    case 'migration-score-lab': {
      const criteria = Array.isArray(data.criteria)
        ? (data.criteria as Criterion[]).filter(c => c && typeof c.name === 'string' && typeof c.question === 'string')
        : [];
      const sectors = Array.isArray(data.sectors)
        ? (data.sectors as Sector[]).filter(s => s && typeof s.min === 'number' && typeof s.max === 'number' && typeof s.verdict === 'string')
        : [];
      const presets = Array.isArray(data.presets)
        ? (data.presets as Preset[]).filter(p => p && typeof p.label === 'string' && Array.isArray(p.scores)
          && p.scores.length === criteria.length && p.scores.every(v => v === 0 || v === 1 || v === 2))
        : [];
      return criteria.length && sectors.length && presets.length
        ? <MigrationScoreLab data={data} criteria={criteria} sectors={sectors} presets={presets}/>
        : <DataError/>;
    }
    case 'arch-diagram': {
      const num = (o: Record<string, unknown>, ...k: string[]) => k.every(key => typeof o[key] === 'number');
      const nodes = Array.isArray(data.nodes)
        ? (data.nodes as DNode[]).filter(n => n && typeof n.id === 'string' && typeof n.label === 'string' && num(n, 'x', 'y', 'w', 'h'))
        : [];
      const zones = Array.isArray(data.zones) ? (data.zones as DZone[]).filter(z => z && typeof z.label === 'string' && num(z, 'x', 'y', 'w', 'h')) : [];
      const edges = Array.isArray(data.edges) ? (data.edges as DEdge[]).filter(e => e && typeof e.from === 'string' && typeof e.to === 'string') : [];
      return nodes.length ? <ArchDiagram data={data} nodes={nodes} zones={zones} edges={edges}/> : <DataError/>;
    }
    case 'seq-diagram': {
      const people = strings(data.participants);
      const messages = Array.isArray(data.messages)
        ? (data.messages as SeqMsg[]).filter(m => m && typeof m.from === 'number' && typeof m.to === 'number')
        : [];
      return people.length > 1 && messages.length ? <SeqDiagram data={data} people={people} messages={messages}/> : <DataError/>;
    }
    default:
      return <DataError/>;
  }
}
