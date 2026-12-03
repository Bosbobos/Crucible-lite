// Разбор: журнал ошибок, вопросы по задачам и лента завершённых попыток.
import {ChoiceButtons} from './Choice';
import type {Obj} from './api';
import type {Route} from './BrowserNavigation';
import {ErrorLog} from './ErrorLog';
import type {ErrorNote} from './ErrorLog';
import {MathText} from './MarkdownView';
import {sections} from './studyLabels';
import type {useErrorNotes} from './usePracticeLists';
import {SUPPORT_LABELS, VERDICT_LABELS} from './Workspace';

type ErrorNotePatch={rule_text?:string;status?:'open'|'closed'};

export function ReviewPage({route,go,history,questions,errorNotes,busy,onOpenAttempt,onUpdateErrorNote}:{
  route:Route;go:(next:Route,replace?:boolean)=>void;history:Obj[];questions:Obj[];
  errorNotes:ReturnType<typeof useErrorNotes>;busy:boolean;
  onOpenAttempt:(id:string)=>void;onUpdateErrorNote:(note:ErrorNote,patch:ErrorNotePatch)=>Promise<void>;
}){
   const tab=route.reviewTab||'errors';
   const completedHistory=history.filter(h=>h.state==='completed'&&(!route.section||h.section===route.section));
   return <>
     <ChoiceButtons
       label="Раздел разбора"
       value={tab}
       onChange={nextTab=>go({page:'review',reviewTab:nextTab as any,section:route.section,status:route.status},true)}
       options={[
         {value:'errors',label:`Журнал ошибок${errorNotes.notes.filter(n=>n.status==='open').length?` (${errorNotes.notes.filter(n=>n.status==='open').length})`:''}`},
         {value:'questions',label:`Вопросы${questions.length?` (${questions.length})`:''}`},
         {value:'history',label:`История попыток (${history.filter(h=>h.state==='completed').length})`},
       ]}
     />
     {tab==='errors'&&<ErrorLog
       notes={errorNotes.notes}
       summary={errorNotes.summary}
       loading={errorNotes.loading}
       busy={busy}
       section={route.section||''}
       status={route.status||'open'}
       sections={sections}
       onSection={section=>go({...route,section},true)}
       onStatus={status=>go({...route,status},true)}
       onOpenAttempt={onOpenAttempt}
       onUpdate={onUpdateErrorNote}
     />}
     {tab==='questions'&&<>
       <div className="page-heading"><div><h1>Вопросы по задачам</h1><p>Вопросы связаны с попытками. После разбора их можно закрыть вручную.</p></div></div>
       {questions.length===0?<section className="card empty">Открытых вопросов нет.</section>:questions.map(q=><section className="card question" key={q.id}><MathText text={q.text}/><button onClick={()=>onOpenAttempt(q.attempt_id)}>Открыть попытку →</button></section>)}
     </>}
     {tab==='history'&&(()=>{
       const classifyMatch=(h:Obj)=>{
         const vs:string[]=Array.isArray(h.verdicts)?h.verdicts:[];
         const supp=h.effective_support||'closed_book';
         const allClean=vs.length>0&&vs.every(v=>v==='correct'||v==='independent');
         const allGood=vs.length>0&&vs.every(v=>['correct','minor_gap','independent','assisted'].includes(v));
         const anyPositive=vs.some(v=>['correct','minor_gap','partial','independent','assisted'].includes(v));
         if(allClean&&supp!=='saw_solution')return {kind:'win',badge:'Верно',glyph:'✓'};
         if(allGood&&supp!=='saw_solution')return {kind:'solid',badge:'Мелкий пробел',glyph:'✓'};
         if(anyPositive)return {kind:'partial',badge:'Частично',glyph:'◐'};
         return {kind:'loss',badge:vs.includes('reviewed')||supp==='saw_solution'?'Разбор':'Неверно',glyph:'✕'};
       };
       const recent10=completedHistory.slice(0,10);
       return <>
         <div className="page-heading"><div><h1>История попыток</h1><p>Завершённые попытки в формате ленты результатов.</p></div></div>
         <ChoiceButtons
           label="Раздел"
           className="section-choices"
           value={route.section||''}
           onChange={section=>go({...route,section},true)}
           options={[{value:'',label:'Все разделы'},...[...new Set<string>(history.map(h=>h.section).filter(Boolean))].map(id=>({value:id,label:sections[id]||id}))]}
         />
         {recent10.length>0&&<div className="match-form-strip" aria-label="Последние результаты">
           <span className="muted">Последние {recent10.length}:</span>
           <div className="match-form-dots">
             {recent10.map(h=>{const m=classifyMatch(h);return <span key={h.id} className={'match-dot match-dot-'+m.kind} title={`${h.problem_id} · ${m.badge}`}>{m.glyph}</span>;})}
           </div>
         </div>}
         {completedHistory.length===0?<section className="card empty">Завершённых попыток по этому фильтру пока нет.</section>:
           <div className="match-history-list">
             {completedHistory.map(h=>{
               const m=classifyMatch(h);
               const mins=h.active_seconds>=60?`${Math.round(h.active_seconds/60)} мин`:h.active_seconds>0?`${h.active_seconds} с`:'';
               return <button className={'match-row match-'+m.kind} key={h.id} onClick={()=>onOpenAttempt(h.id)}>
                 <span className="match-status-mark" aria-hidden="true">{m.glyph}</span>
                 <div className="match-main">
                   <div className="match-title-line">
                     <span className={'match-badge match-badge-'+m.kind}>{m.badge}</span>
                     <strong>{h.problem_id}</strong>
                     <span className="match-title"><MathText text={h.title} inline/></span>
                   </div>
                   <small className="history-meta-pills">
                     {h.level&&<span>Ур. {h.level}</span>}
                     {h.effective_support&&<span> · {SUPPORT_LABELS[h.effective_support]||h.effective_support}</span>}
                     {h.verdicts?.length>0&&<span> · {h.verdicts.map((v:string)=>VERDICT_LABELS[v]||v).join(', ')}</span>}
                     {mins&&<span> · {mins}</span>}
                   </small>
                 </div>
                 <small className="match-date">{h.completed_at?new Date(h.completed_at).toLocaleDateString('ru-RU',{day:'numeric',month:'short'}):''} →</small>
               </button>;
             })}
           </div>}
       </>;
     })()}
   </>;
}
