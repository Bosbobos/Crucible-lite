import type {CharacterState} from './Character';
import {rewardCriteria} from './Character';
import './path-seals.css';

import type {CharacterPathSeal, CharacterPathTrial} from './domainTypes';

/** Дисциплины Атласа → дисциплины пути персонажа (character_service/definitions/disciplines.json). */
const PATH_DISCIPLINE:Record<string,string>={linalg:'LA',calculus:'CA',probability:'PR',discrete:'DS',ode:'OD'};
const VOLUME_SEALS:[string,string][]=[['V','Трактат'],['E','Испытание'],['R','Закалка']];

function sealState(seal:CharacterPathSeal|undefined){
 if(seal?.current_qualified)return {mark:'✓',text:'Подтверждено',tone:'is-qualified'};
 if(seal?.status==='BLOCKED_CONTENT')return {mark:'—',text:'Испытание ещё не опубликовано',tone:'is-blocked'};
 return {mark:'',text:'Условия ещё не выполнены',tone:'is-pending'};
}

function pathVisible(character:CharacterState){
 return character.data.preferences?.preferences?.rpg_visible!==false;
}

function Unavailable({character}:{character:CharacterState}){
 if(character.status==='loading')return null;
 return <p className="path-seals-note" role="status">Печати пути сейчас недоступны. Материалы и задачи работают как обычно.</p>;
}

function trialLine(trial:CharacterPathTrial){
 return trial.problem_count+' задач · результат ≥ '+trial.min_score+'% · задача C ≥ '+Math.round(trial.min_C_fraction*100)+'%';
}

export function DisciplineSeals({character,disciplineId}:{character:CharacterState;disciplineId:string}){
 const pathId=PATH_DISCIPLINE[disciplineId];
 if(!pathId||!pathVisible(character))return null;
 const path=character.data.path;
 if(!path)return <section className="path-seals" aria-labelledby="path-seals-title"><h2 id="path-seals-title" className="path-seals-title">Печати пути</h2><Unavailable character={character}/></section>;
 const volumes=path.volumes.filter(v=>v.discipline_id===pathId);
 const trial=path.trials?.find(t=>t.seal==='K'&&t.discipline_id===pathId);
 const count=(kind:string)=>volumes.filter(v=>path.seals[kind+'-'+v.id]?.current_qualified).length;
 const trialSeal=trial?sealState(path.seals[trial.id]):null;
 return <section className="path-seals" aria-labelledby="path-seals-title">
  <div className="path-seals-head">
   <h2 id="path-seals-title" className="path-seals-title">Печати пути</h2>
   <span className="path-seals-legend">Трактат · Испытание · Закалка по томам дисциплины</span>
  </div>
  <ol className="path-volumes">{volumes.map(v=><li key={v.id} className="path-volume">
   <span className="path-volume-name"><span className="num">{v.id}</span>{v.name}</span>
   <span className="path-volume-seals">{VOLUME_SEALS.map(([kind,label])=>{const st=sealState(path.seals[kind+'-'+v.id]);
    return <span key={kind} className={'path-seal '+st.tone} title={st.text} aria-label={label+': '+st.text}>{label}{st.mark&&<b aria-hidden="true">{st.mark}</b>}</span>;})}</span>
  </li>)}</ol>
  {trial&&trialSeal&&<div className={'path-trial '+trialSeal.tone}>
   <span className="path-trial-sigil" aria-hidden="true"/>
   <div className="path-trial-body">
    <span className="path-trial-eyebrow">Печать дисциплины</span>
    <strong>{trialLine(trial)}</strong>
    {trial.requires_E&&<span className="path-trial-need">Нужно печатей испытаний <span className="num">{Math.min(count('E'),trial.requires_E)} / {trial.requires_E}</span> · закалок <span className="num">{Math.min(count('R'),trial.requires_R??0)} / {trial.requires_R??0}</span> · ориентир {trial.suggested_minutes} мин</span>}
   </div>
   <span className="path-trial-status">{trialSeal.text}</span>
  </div>}
 </section>;
}

export function MockExamSeals({character,onStartTrial}:{character:CharacterState;onStartTrial?:(trial:CharacterPathTrial)=>void}){
 if(!pathVisible(character))return null;
 const path=character.data.path;
 if(!path)return null;
 const trials=(path.trials||[]).filter(t=>t.seal==='M');
 if(!trials.length)return null;
 return <section className="path-seals path-mock" aria-labelledby="path-mock-title">
  <div className="path-seals-head">
   <h2 id="path-mock-title" className="path-seals-title">Пробники</h2>
   <span className="path-seals-legend">Новые условия по всем пяти дисциплинам, самостоятельное решение</span>
  </div>
  <ol className="path-mock-list">{trials.map(t=>{const st=sealState(path.seals[t.id]);return <li key={t.id} className={'path-trial '+st.tone}>
   <span className="path-trial-sigil" aria-hidden="true"/>
   <div className="path-trial-body"><span className="path-trial-eyebrow">Пробник · {t.id}</span><strong>{trialLine(t)}</strong><span className="path-trial-need">Ориентир {t.suggested_minutes} мин, без обязательного ограничения времени</span></div>
   <span className="path-trial-status">{st.text}{onStartTrial&&st.tone!=='is-blocked'&&<button type="button" className="v8-link path-trial-start" onClick={()=>onStartTrial(t)}>{st.tone==='is-qualified'?'Пройти ещё раз →':'Собрать пробник →'}</button>}</span>
  </li>;})}</ol>
 </section>;
}

export function HeroPathPanel({character}:{character:CharacterState}){
 const {data}=character,s=data.summary;
 if(!s)return null;
 const entries=data.journal?.entries||[],chapters=data.journal?.chapters||[];
 const items=data.inventory?.items||data.catalog?.items||[];
 return <section className="hero-path" aria-label="Путь героя">
  <div className="hero-path-next">
   <span className="path-trial-eyebrow">Следующий рубеж</span>
   <strong>{s.next_reward?.name||'Хроники Белого Атласа'}</strong>
   <p>{rewardCriteria(s.next_reward,s)}</p>
  </div>
  <details className="hero-path-journal" onToggle={e=>{if(e.currentTarget.open)void character.refresh(true);}}>
   <summary>Журнал пути</summary>
   {!data.journal?<p className="path-seals-note">Загружаем журнал…</p>:<>
    {chapters.map(chapter=><details key={chapter.id} className="hero-path-chapter"><summary>{chapter.title}</summary><p>{chapter.text}</p></details>)}
    {entries.length?<ul>{entries.map(e=><li key={e.id}>
     <span className="num">{new Date(e.created_at).toLocaleDateString('ru-RU')}</span>
     <b className="num">{e.delta>0?'+':''}{e.delta} XP</b>
     {e.items?.length?<span>новые предметы: {e.items.map((id:string)=>items.find(i=>i.id===id)?.name||id).join(', ')}</span>:null}
    </li>)}</ul>:<p className="path-seals-note">Записей пока нет.</p>}
   </>}
  </details>
 </section>;
}
