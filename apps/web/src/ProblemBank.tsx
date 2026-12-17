// Банк задач: фильтр по разделу и поиску, предпросмотр условия и задачи уровня C.
import React, {useEffect, useState} from 'react';
import {ErrorNotice, InlineLoading} from './Feedback';
import {api} from './api';
import type {Catalog, CatalogProblem} from './domainTypes';
import {ChoiceButtons} from './Choice';
import {sortProblems} from './LibraryAtlasModel';
import {MathText} from './MarkdownView';
import {sections} from './studyLabels';

export function ProblemBank({problems,busy,query,section,onQuery,onSection,onPreview,onStart,children}:{
 problems:CatalogProblem[];busy:boolean;query:string;section:string;children?:React.ReactNode;
 onQuery:(value:string)=>void;onSection:(value:string)=>void;
 onPreview:(problem:CatalogProblem)=>void;onStart:(problem:CatalogProblem)=>void;
}){
 const filtered=problems.filter(p=>(!section||p.section===section)&&[p.id,p.title,p.skill_title,p.primary_skill_id].join(' ').toLowerCase().includes(query.toLowerCase()));
 return <>
  <div className="library-filters">
   <label>Поиск по задачам<input type="search" value={query} onChange={event=>onQuery(event.target.value)} placeholder="ID, название или тип"/></label>
   <ChoiceButtons label="Раздел" className="section-choices" value={section} onChange={onSection} options={[{value:'',label:'Все разделы'},...[...new Set<string>(problems.map(p=>p.section))].map(id=>({value:id,label:sections[id]||id}))]}/>
  </div>
  {children}
  {filtered.length?<div className="task-list">{filtered.map(p=><article className="task-card bank-task-card" key={p.id}>
   <span className="task-number">{p.level}</span><div><small>{p.id} · {p.primary_skill_id} · {sections[p.section]||p.section}</small><h3><MathText text={p.title} inline/></h3></div>
   <div className="button-row bank-task-actions">
    <button aria-label={'Посмотреть задачу '+p.id} onClick={()=>onPreview(p)}>Посмотреть задачу</button>
    <button disabled={busy} aria-label={'Начать попытку '+p.id} onClick={()=>onStart(p)}>Начать попытку</button>
   </div>
  </article>)}</div>:<p>{problems.length?'По этим фильтрам задач нет.':'Задачи пока не опубликованы.'}</p>}
 </>;
}

export function ProblemPreview({problemId,releaseId,pool}:{problemId:string;releaseId:string;pool?:string}){
 const [result,setResult]=useState<{statement:string}|{error:true}|null>(null);
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  api<{statement:string}>('content/problems/'+encodeURIComponent(problemId)+'?release_id='+encodeURIComponent(releaseId)+(pool==='extension'?'&pool=extension':''),'GET',undefined,controller.signal)
   .then(({statement})=>{if(!controller.signal.aborted)setResult({statement});})
   .catch(()=>{if(!controller.signal.aborted)setResult({error:true});});
  return ()=>controller.abort();
 },[problemId,releaseId,pool,retry]);
 if(!result)return <InlineLoading label="Загрузка условия"/>;
 if('error' in result)return <ErrorNotice message="Не удалось загрузить условие." onRetry={()=>{setResult(null);setRetry(retry+1);}} retryLabel="Повторить загрузку"/>;
 return <MathText text={result.statement}/>;
}

export function ExtensionBank({releaseId,busy,onPreview,onStart}:{
 releaseId:string;busy:boolean;onPreview:(problem:CatalogProblem)=>void;onStart:(problem:CatalogProblem)=>void;
}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[section,setSection]=useState('');
 const [data,setData]=useState<CatalogProblem[]|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{
  if(!open)return;
  const controller=new AbortController();
  api<Catalog>('content/catalog?pool=extension&release_id='+encodeURIComponent(releaseId),'GET',undefined,controller.signal)
    .then(catalog=>{if(!controller.signal.aborted)setData(sortProblems(catalog.problems.map(problem=>({...problem,content_release_id:releaseId}))));})
    .catch(()=>{if(!controller.signal.aborted)setError(true);});
  return ()=>controller.abort();
 },[open,releaseId,retry]);
 return <details className="atlas-catalog" onToggle={event=>setOpen(event.currentTarget.open)}>
   <summary>Продвинутые задачи · уровень C</summary>
   {open&&(error?<ErrorNotice message="Не удалось загрузить задачи уровня C." onRetry={()=>{setError(false);setRetry(retry+1);}}/>:
     data?<ProblemBank problems={data} busy={busy} query={query} section={section} onQuery={setQuery} onSection={setSection}
       onPreview={onPreview} onStart={onStart}/>:<InlineLoading label="Загрузка задач уровня C"/>)}
 </details>;
}
