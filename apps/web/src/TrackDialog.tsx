import {useEffect, useRef, useState} from 'react';
import {ChoiceButtons} from './Choice';
import {isProblemInTrack} from './LibraryAtlasModel';
import type {AtlasProblem, TrackMeta} from './LibraryAtlasModel';
import {MathText} from './MarkdownView';

const programLabels: Record<string, string> = {
  'mml-2027': 'ММО',
  'cu-ml-2026': 'CU',
  'cu-ml-start': 'CU+',
  'common-core': 'Core',
};

export function TrackButton({track, onClick}: {track?: TrackMeta | null; onClick: () => void}) {
  const label = track ? programLabels[track.id] || track.title : 'Трек';
  return <button type="button" className="atlas-notes-trigger" aria-label={`Трек подготовки · ${label}`} aria-haspopup="dialog" title={track?.title} onClick={onClick}>{track && <span className="track-trigger-eyebrow" aria-hidden="true">Трек</span>}{label}</button>;
}

export function TrackDialog({tracks, activeId, problems, sectionNames, busy, onClose, onSave}: {
  tracks: TrackMeta[];
  activeId: string;
  problems: AtlasProblem[];
  sectionNames: Record<string, string>;
  busy: boolean;
  onClose: () => void;
  onSave: (id: string, applyDefaults: boolean) => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selectedId, setSelectedId] = useState(activeId);
  const [applyDefaults, setApplyDefaults] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  const track = tracks.find(item => item.id === selectedId);
  const courses = new Map<string, Set<string>>();
  if (track) {
    for (const section of track.section_order?.length ? track.section_order : track.sections) {
      const title = sectionNames[section] || section;
      if (!courses.has(title)) courses.set(title, new Set());
    }
    for (const problem of problems) {
      if ((!problem.pool || problem.pool === 'train') && isProblemInTrack(problem, track)) {
        courses.get(sectionNames[problem.section] || problem.section)?.add(problem.level);
      }
    }
  }

  return <dialog ref={dialog} className="confirm-dialog track-dialog" aria-labelledby="track-dialog-title"
    onCancel={event => {event.preventDefault(); if (!busy) onClose();}}>
    <div className="section-heading">
      <h2 id="track-dialog-title">Трек подготовки</h2>
      <button type="button" className="atlas-notes-trigger" aria-label="Закрыть выбор трека" disabled={busy} onClick={onClose}>×</button>
    </div>
    <ChoiceButtons label="Программа" value={selectedId} onChange={setSelectedId}
      options={tracks.map(item => ({value: item.id, label: programLabels[item.id] || item.title, disabled: busy}))}/>
    {track && <section className="track-program">
      <h3><MathText text={track.title} inline/></h3>
      {track.description && <p><MathText text={track.description} inline/></p>}
      <h4>Курсы и уровни задач</h4>
      <ul className="track-course-list">
        {[...courses].map(([title, levels]) => <li key={title}>
          <MathText text={title} inline/>
          <small>{levels.size ? [...levels].sort().join(' · ') : 'Нет опубликованных задач'}</small>
        </li>)}
      </ul>
      <label className="track-defaults">
        <input type="checkbox" checked={applyDefaults} disabled={busy} onChange={event => setApplyDefaults(event.target.checked)}/>
        <span>Применить рекомендованный объём дня<small>{track.default_daily_new_count} новых задач, до {track.default_daily_review_cap} повторений</small></span>
      </label>
    </section>}
    {error && <p className="error" role="alert">{error}</p>}
    <div className="button-row">
      <button type="button" disabled={busy} onClick={onClose}>Закрыть</button>
      <button type="button" className="primary" disabled={busy || !track || selectedId === activeId}
        onClick={async () => {
          setError('');
          try { await onSave(selectedId, applyDefaults); }
          catch (failure) { setError((failure as Error).message); }
        }}>Выбрать трек</button>
    </div>
  </dialog>;
}
