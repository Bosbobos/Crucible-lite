import {Emblem} from './Emblem';
import './screen-seal.css';

/* Печать экрана: ромб с эмблемой из бокового меню и номером места экрана.
   Тон бумаги цветом экрана и тонкая кромка тоном внутри (вариант C4, docs/crucible/design/mockups/sheet-seals-tone.html).
   Ромб не заливается целиком: сплошной ромб остаётся только у сигила дисциплины. */
export type ScreenSealId = 'contest' | 'library' | 'bank' | 'notes' | 'review' | 'sidequests' | 'settings';

const SEALS: Record<ScreenSealId, {icon: string; no: string}> = {
  contest: {icon: 'contest', no: 'III'},
  library: {icon: 'library', no: 'III'},
  bank: {icon: 'collection', no: 'III·i'},
  notes: {icon: 'notes', no: 'IV·ii'},
  review: {icon: 'questions', no: 'V'},
  sidequests: {icon: 'sidequests', no: 'VI'},
  settings: {icon: 'settings', no: 'VII'},
};

export function ScreenSeal({screen}: {screen: ScreenSealId}) {
  const seal = SEALS[screen];
  return <span className="screen-seal" data-screen={screen} aria-hidden="true">
    <span className="screen-seal-d"/>
    <Emblem name={seal.icon}/>
    <span className="screen-seal-no">{seal.no}</span>
  </span>;
}
