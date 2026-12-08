import {useState} from 'react';
import {WidgetShell} from './WidgetShell';

/*
 * Интерактивные схемы курса «Безопасность высоконагруженных систем».
 * Виджеты параметрические: критерии, шкала, секторы и пресеты приходят из JSON
 * блока ```asd-widget``` и берутся только из слайдов (номера — в eyebrow).
 */

export type ArchWidgetData = {type: string; title?: string; eyebrow?: string; [key: string]: unknown};

const ARCH_WIDGETS = new Set(['migration-score-lab', 'pros-cons-diagram']);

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
// Статичная схема «плюсы и минусы» подхода. JSON: title, pros, cons, eyebrow.
// ---------------------------------------------------------------------------
function ProsConsDiagram({data, pros, cons}: {data: ArchWidgetData; pros: string[]; cons: string[]}) {
  const column = (kind: 'pros' | 'cons', label: string, glyph: string, items: string[]) => (
    <section className={`arch-pc-col is-${kind}`} aria-label={label}>
      <h5 className="arch-pc-head"><span className="arch-pc-glyph" aria-hidden="true">{glyph}</span>{label}<span className="arch-pc-count">{items.length}</span></h5>
      <ul className="arch-pc-list">{items.map(item => <li key={item}>{item}</li>)}</ul>
    </section>
  );
  return (
    <figure className="arch-pc desk-frame" data-theory-ui="true" aria-label={data.title || 'Плюсы и минусы'}>
      <figcaption className="arch-pc-caption">
        <span className="asd-widget-eyebrow">{data.eyebrow || 'Схема'}</span>
        <span className="arch-pc-title">{data.title || 'Плюсы и минусы'}</span>
      </figcaption>
      <div className="arch-pc-grid">
        {column('pros', 'Плюсы', '+', pros)}
        {column('cons', 'Минусы', '−', cons)}
      </div>
    </figure>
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
    case 'pros-cons-diagram': {
      const pros = strings(data.pros), cons = strings(data.cons);
      return pros.length && cons.length ? <ProsConsDiagram data={data} pros={pros} cons={cons}/> : <DataError/>;
    }
    default:
      return <DataError/>;
  }
}
