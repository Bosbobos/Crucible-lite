import {ToolbarIcon} from './ToolbarIcon';
import React, {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {createRoot} from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './study-structure.css';
import './crucible-ui-v4.css';
import './theory-notes.css';
import './antifraud-widgets.css';
import './asd-widgets.css';
import './interactive-theory.css';
import {MathText} from './MarkdownView';
import {Workspace, SUPPORT_LABELS, VERDICT_LABELS, deriveObservedSupport} from './Workspace';
import {ErrorLog} from './ErrorLog';
import type {ErrorNote, ErrorSummary} from './ErrorLog';
import {CommandPalette} from './CommandPalette';
import {Handwritten} from './Handwritten';
import {TodayPlan} from './TodayPlan';
import {TheoryReader} from './TheoryReader';
import {StudyNavigation, parseTheoryReference} from './StudyNavigation';
import type {TheoryKind} from './StudyNavigation';
import {ChoiceButtons} from './Choice';
import {migrateBrowserStorage} from './BrowserStorage';
import {activateRoute, rememberAtlasReturn, routeHref, materialRouteKey, openedMaterial, rememberOpenedMaterial, useBrowserNavigation} from './BrowserNavigation';
import type {NavHistoryEntry, Page, Route} from './BrowserNavigation';
import {buildPageTitle} from './PageTitle';
import {useCharacter,CharacterDashboard,CharacterScreen} from './Character';
import {TodayStats} from './TodayStats';
import {Emblem} from './Emblem';
import {CharacterDock,HeroLauncher,useHeroPanel} from './CharacterDock';
import {PaperDollLab} from './PaperDollLab';
import {LibraryAtlas} from './LibraryAtlas';
import {
  atlasDisciplines,
  findAtlasLocation,
  isDigestMaterial,
  materialProblems,
  nextOrderedMaterial,
  sortMaterials,
  sortProblems,
  topicProblems,
  rememberAtlasReading,
} from './LibraryAtlasModel';
import type {TrackMeta} from './LibraryAtlasModel';
import {ContestWorkspace} from './ContestWorkspace';
import {TrackButton, TrackDialog} from './TrackDialog';
import {SideQuests} from './SideQuests';
import {isSideQuestTopic, nextSideQuestMaterial} from './SideQuestsModel';
import {TheoryNotesContext} from './TheoryNotesModel';
import type {CreateTheoryNoteInput, TheoryNote, TheoryNotesController, UpdateTheoryNoteInput} from './TheoryNotesModel';
import {TheoryCodeContext} from './TheoryCodeModel';
import type {SavedTheoryCodeBlock, SaveTheoryCodeInput, TheoryCodeController} from './TheoryCodeModel';
import type {EmbeddedProblemTarget} from './TheoryProblemPanel';
import {installLatexCopyHandler} from './latexCopy';
import {PRACTICE_WIDTH, THEORY_WIDTH, WidthSlider, useLayoutWidth} from './WidthControl';



document.documentElement.dataset.ui=import.meta.env.VITE_CRUCIBLE_UI==='0'?'plain':'v4';
migrateBrowserStorage(localStorage);
installLatexCopyHandler();

type Obj=Record<string,any>;
const uid=()=>crypto.randomUUID();
let csrf='';
let commandInFlight=false;
const unknownCommand=()=>!commandInFlight&&!!localStorage.getItem('crucible-pending-command');
async function api(path:string,method='GET',body?:Obj,signal?:AbortSignal):Promise<any>{
  const response=await fetch(path.startsWith('/')?path:'/api/v1/'+path,{method,signal,headers:{'Content-Type':'application/json',...(csrf?{'X-CSRF-Token':csrf}:{})},body:body?JSON.stringify(body):undefined});
  if(!response.ok){let data;try{data=await response.json();}catch{data={detail:'Сервис временно недоступен'};}const e=new Error(typeof data.detail==='string'?data.detail:JSON.stringify(data.detail));Object.assign(e,{status:response.status});throw e;}
  return response.json();
}
const fetchProblemStatement=(path:string,signal?:AbortSignal):Promise<{statement:string}>=>api(path,'GET',undefined,signal);
async function send(path:string,method:string,body:Obj){
  if(localStorage.getItem('crucible-pending-command'))throw new Error('Есть команда с неизвестным исходом. Повторите её через уведомление о неподтверждённой команде.');
  const payload={command_id:uid(),...body};
  localStorage.setItem('crucible-pending-command',JSON.stringify({path,method,payload}));
  commandInFlight=true;
  try{for(let retry=0;retry<2;retry++){
      try{const result=await api(path,method,payload);localStorage.removeItem('crucible-pending-command');return result;}
      catch(e){const status=(e as any).status;if(status>=400&&status<500){localStorage.removeItem('crucible-pending-command');throw e;}if(retry===1)throw e;}
  }}finally{commandInFlight=false;}
}

function displayReason(reason:string){if(/Новая практика|new_practice/i.test(reason))return 'Новая задача по теме';if(/повтор|review/i.test(reason))return 'Пора закрепить';if(/перенос|transfer/i.test(reason))return 'Проверка переноса';return 'В плане на сегодня';}
const sections:Obj={
 probability:'Вероятности',
 statistics:'Статистика',
 calculus:'Математический анализ',
 multivariable:'Многомерный анализ',
 optimization:'Оптимизация',
 linalg:'Линейная алгебра',
 linear_algebra:'Линейная алгебра',
 discrete:'Дискретная математика',
 ode:'Дифференциальные уравнения',
 combinatorics:'Комбинаторика',
 logic:'Олимпиадная логика',
 algorithms:'Алгоритмы и структуры данных',
 ml_interview:'ML · Собеседование',
};
const skillLabels:Obj={not_seen:'Нет завершённых попыток',learning:'Требует разбора',practicing:'В работе',transfer_confirmed:'Перенос подтверждён',review_due:'Пора повторить',insufficient_bank:'Мало размеченных семейств'};


function ProblemBank({problems,busy,query,section,onQuery,onSection,onPreview,onStart,children}:{
 problems:Obj[];busy:boolean;query:string;section:string;children?:React.ReactNode;
 onQuery:(value:string)=>void;onSection:(value:string)=>void;
 onPreview:(problem:Obj)=>void;onStart:(problem:Obj)=>void;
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

function ProblemPreview({problemId,releaseId,pool}:{problemId:string;releaseId:string;pool?:string}){
 const [result,setResult]=useState<{statement:string}|{error:true}|null>(null);
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  api('content/problems/'+encodeURIComponent(problemId)+'?release_id='+encodeURIComponent(releaseId)+(pool==='extension'?'&pool=extension':''),'GET',undefined,controller.signal)
   .then(({statement})=>{if(!controller.signal.aborted)setResult({statement});})
   .catch(()=>{if(!controller.signal.aborted)setResult({error:true});});
  return ()=>controller.abort();
 },[problemId,releaseId,pool,retry]);
 if(!result)return <p role="status">Загрузка условия…</p>;
 if('error' in result)return <>
  <p role="status">Не удалось загрузить условие.</p>
  <button onClick={()=>{setResult(null);setRetry(retry+1);}}>Повторить загрузку</button>
 </>;
 return <MathText text={result.statement}/>;
}

function ExtensionBank({releaseId,busy,onPreview,onStart}:{
 releaseId:string;busy:boolean;onPreview:(problem:Obj)=>void;onStart:(problem:Obj)=>void;
}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[section,setSection]=useState('');
 const [data,setData]=useState<Obj[]|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{
  if(!open)return;
  const controller=new AbortController();
  api('content/catalog?pool=extension&release_id='+encodeURIComponent(releaseId),'GET',undefined,controller.signal)
    .then(catalog=>{if(!controller.signal.aborted)setData(sortProblems(catalog.problems.map((problem:Obj)=>({...problem,content_release_id:releaseId}))));})
    .catch(()=>{if(!controller.signal.aborted)setError(true);});
  return ()=>controller.abort();
 },[open,releaseId,retry]);
 return <details className="atlas-catalog" onToggle={event=>setOpen(event.currentTarget.open)}>
   <summary>Продвинутые задачи · уровень C</summary>
   {open&&(error?<p role="status">Не удалось загрузить задачи уровня C. <button onClick={()=>{setError(false);setRetry(retry+1);}}>Повторить</button></p>:
     data?<ProblemBank problems={data} busy={busy} query={query} section={section} onQuery={setQuery} onSection={setSection}
       onPreview={onPreview} onStart={onStart}/>:<p role="status">Загрузка задач уровня C…</p>)}
 </details>;
}

function subscribeVisibility(notify:()=>void){
 document.addEventListener('visibilitychange',notify);
 return ()=>document.removeEventListener('visibilitychange',notify);
}
const isVisible=()=>document.visibilityState==='visible';

type DeskTheoryState={
 topicId:string;
 material:TheoryKind;
 releaseId?:string;
 chapter?:number;
 laboratory?:boolean;
 anchor?:string;
 noteId?:string;
 title?:string;
 atlasDiscipline?:string;
 atlasTopic?:string;
 sideQuest?:string;
 sideQuestBlock?:string;
};

const DESK_THEORY_KEY='crucible-desk-theory';
const DESK_MODE_KEY='crucible-desk-mode';

function readDeskMode():'task'|'theory'{
 try{return sessionStorage.getItem(DESK_MODE_KEY)==='theory'?'theory':'task';}catch{return 'task';}
}

function writeDeskMode(mode:'task'|'theory'){
 try{sessionStorage.setItem(DESK_MODE_KEY,mode);}catch{/* Игнорируем ошибки storage */}
}

function readDeskTheory():DeskTheoryState|null{
 try{
  const raw=sessionStorage.getItem(DESK_THEORY_KEY);
  if(!raw)return null;
  const parsed=JSON.parse(raw);
  if(parsed&&typeof parsed.topicId==='string'&&(parsed.material==='core'||parsed.material==='theory'))return parsed;
 }catch{/* Игнорируем ошибки storage */}
 return null;
}

function writeDeskTheory(value:DeskTheoryState|null){
 try{
  if(value)sessionStorage.setItem(DESK_THEORY_KEY,JSON.stringify(value));
  else sessionStorage.removeItem(DESK_THEORY_KEY);
 }catch{/* Игнорируем ошибки storage */}
}

function describeNavRoute(
 r:Route,
 ctx:{attempt?:Obj|null;catalog?:Obj|null;panel?:Obj|null;deskTheory?:DeskTheoryState|null},
):{kind:string;label:string}{
 if(r.page==='practice'){
  if(r.material==='core'||r.material==='theory'){
   const topic=ctx.catalog?.topics?.find((t:Obj)=>t.id===r.topicId);
   const title=(ctx.panel?.id===r.topicId&&ctx.panel?.title)||topic?.title||(ctx.deskTheory?.topicId===r.topicId?ctx.deskTheory?.title:undefined)||r.topicId||'Теория';
   const ch=r.chapter&&r.chapter>0?` · гл. ${r.chapter+1}`:'';
   return {kind:'Теория',label:title+ch};
  }
  if(r.bank)return {kind:'Банк',label:'Банк задач'};
  if(ctx.attempt&&(!r.attemptId||ctx.attempt.id===r.attemptId)){
   return {kind:'Задача',label:`${ctx.attempt.problem.id} · ${ctx.attempt.problem.title}`};
  }
  return {kind:'Задача',label:r.attemptId||'Стол · Задача'};
 }
 if(r.page==='today')return {kind:'План',label:'Сегодня'};
 if(r.page==='contest')return {kind:'Контест',label:r.contestId?`Контест ${r.contestId}`:'Контест'};
 if(r.page==='library'){
  if(r.notes)return {kind:'Пометы',label:'Пометы на полях'};
  const d=atlasDisciplines.find(item=>item.id===r.atlasDiscipline);
  const t=d?.topics.find(item=>item.id===r.atlasTopic);
  if(t&&d)return {kind:'Атлас',label:`${t.title} · ${d.title}`};
  if(d)return {kind:'Атлас',label:d.title};
  return {kind:'Раздел',label:'Библиотека'};
 }
 if(r.page==='side-quests')return {kind:'Раздел',label:'Сайд-квесты'};
 if(r.page==='review'){
  return {kind:'Разбор',label:r.reviewTab==='questions'?'Вопросы':r.reviewTab==='history'?'История попыток':'Журнал ошибок'};
 }
 return {kind:'Герой',label:r.characterTab==='path'?'Путь':r.characterTab==='collection'?'Коллекция':'Атлас героя'};
}

function App(){
 const visible=useSyncExternalStore(subscribeVisibility,isVisible);
 const {
  route,go,canGoBack,canGoForward,goBack,goForward,jumpTo,historyEntries,historyIndex,updateCurrentEntry,
 }=useBrowserNavigation(),page=route.page,locationKey=materialRouteKey(route);
 const routeRef=useRef(route);routeRef.current=route;
 const libraryQuery=route.query||'',librarySection=route.section||'';
 const searchDetails=useRef<HTMLDetailsElement>(null);
 const hasSearch=!!(libraryQuery||librarySection);
 const atlasHelpPending=useRef(false);
 const inBank=page==='practice'&&route.bank&&!route.attemptId;
 const setLibraryQuery=(query:string)=>go({...route,query},true),setLibrarySection=(section:string)=>go({...route,section},true);
 const [attemptLoading,setAttemptLoading]=useState(false),[materialLoading,setMaterialLoading]=useState(false),[materialRetry,setMaterialRetry]=useState(0);
 const [attemptError,setAttemptError]=useState(false);
 const [dataLoading,setDataLoading]=useState(true),[catalogError,setCatalogError]=useState(false);
 const [problemDialog,setProblemDialog]=useState<{kind:'preview'|'conflict';problem:Obj}|null>(null);
 const problemDialogRef=useRef<HTMLDialogElement>(null),dialogClose=useRef<HTMLButtonElement>(null),loadGeneration=useRef(0);
 useEffect(()=>{
  const dialog=problemDialogRef.current;
  if(problemDialog&&dialog){
   if(dialog.open)dialogClose.current?.focus();
   else dialog.showModal();
  }else dialog?.close();
 },[problemDialog]);
 useEffect(()=>setProblemDialog(null),[routeHref(route)]);
 const [logged,setLogged]=useState(false),[loading,setLoading]=useState(true),[password,setPassword]=useState(''),[error,setError]=useState('');
 const character=useCharacter(logged,api);
 const heroPanel=useHeroPanel(page,!!route.material&&!['h1','h2','h3'].includes(route.material)),[moreOpen,setMoreOpen]=useState(false);
 const focusMode=!!character.data.preferences?.preferences?.focus_mode;
 useEffect(()=>{if(hasSearch&&searchDetails.current)searchDetails.current.open=true;},[logged,page,route.material,hasSearch]);
 const [demoProfile,setDemoProfile]=useState(false);
 const [catalog,setCatalog]=useState<Obj|null>(null),[today,setToday]=useState<Obj|null>(null),[progress,setProgress]=useState<Obj|null>(null),[history,setHistory]=useState<Obj[]>([]),[questions,setQuestions]=useState<Obj[]>([]);
 const [theoryNotesList,setTheoryNotesList]=useState<TheoryNote[]>([]),[notesLoading,setNotesLoading]=useState(false),[notesBusy,setNotesBusy]=useState(false),[notesError,setNotesError]=useState('');
 const [theoryCodeList,setTheoryCodeList]=useState<SavedTheoryCodeBlock[]>([]),[codeLoading,setCodeLoading]=useState(false),[codeError,setCodeError]=useState('');
 const theoryCodeRef=useRef<SavedTheoryCodeBlock[]>([]),codeQueueRef=useRef<Promise<any>>(Promise.resolve());
 theoryCodeRef.current=theoryCodeList;
 const [attempt,setAttempt]=useState<Obj|null>(null),[draft,setDraft]=useState(''),[saveState,setSaveState]=useState('saved'),[busy,setBusy]=useState(false),[panel,setPanel]=useState<Obj|null>(null),[verdicts,setVerdicts]=useState<Obj>({}),[effectiveSupport,setEffectiveSupport]=useState('closed_book'),[overrideReason,setOverrideReason]=useState(''),[adminPassword,setAdminPassword]=useState(''),[errorTag,setErrorTag]=useState<string|null>(null),[errorRule,setErrorRule]=useState(''),[resolvedErrorIds,setResolvedErrorIds]=useState<string[]>([]),[solutionText,setSolutionText]=useState(''),[nextHarder,setNextHarder]=useState<Obj|null>(null),[beforeSummary,setBeforeSummary]=useState<Obj|null>(null),[reflection,setReflection]=useState(''),[question,setQuestion]=useState(''),[job,setJob]=useState<Obj|null>(null),[pendingCommand,setPendingCommand]=useState(false);
 const [errorNotesList,setErrorNotesList]=useState<ErrorNote[]>([]),[errorSummary,setErrorSummary]=useState<ErrorSummary|null>(null),[errorNotesLoading,setErrorNotesLoading]=useState(false),[errorNotesLoaded,setErrorNotesLoaded]=useState(false);
 const [paletteOpen,setPaletteOpen]=useState(false),[showAllSkills,setShowAllSkills]=useState(false);
 const [deskTheory,setDeskTheory]=useState<DeskTheoryState|null>(readDeskTheory);
 const [deskLastMode,setDeskLastMode]=useState<'task'|'theory'>(readDeskMode);
 const [historyMenuOpen,setHistoryMenuOpen]=useState(false);
 const historyMenuRef=useRef<HTMLDivElement>(null);
 useEffect(()=>setHistoryMenuOpen(false),[routeHref(route)]);
 useEffect(()=>{
  if(!historyMenuOpen)return;
  function onPointerDown(e:PointerEvent){
   if(historyMenuRef.current&&!historyMenuRef.current.contains(e.target as Node))setHistoryMenuOpen(false);
  }
  function onKeyDown(e:KeyboardEvent){if(e.key==='Escape')setHistoryMenuOpen(false);}
  document.addEventListener('pointerdown',onPointerDown);
  window.addEventListener('keydown',onKeyDown);
  return()=>{document.removeEventListener('pointerdown',onPointerDown);window.removeEventListener('keydown',onKeyDown);};
 },[historyMenuOpen]);
 const [freshness,setFreshness]=useState<Obj>({statement_seen_before_attempt:null,solution_seen_before_attempt:null,worked_example_seen_before_attempt:null});
 const [restore,setRestore]=useState<Obj|null>(null),[editSettings,setEditSettings]=useState(false),[dailyNewCount,setDailyNewCount]=useState(3),[dailyReviewCap,setDailyReviewCap]=useState(3),[zone,setZone]=useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
 const [trackDialogOpen,setTrackDialogOpen]=useState(false),[trackSaving,setTrackSaving]=useState(false),[trackChangedHint,setTrackChangedHint]=useState(false);
 const [contestsList,setContestsList]=useState<Obj[]>([]),[activeContest,setActiveContest]=useState<Obj|null>(null),[selectedContest,setSelectedContest]=useState<Obj|null>(null);
 const aRef=useRef<Obj|null>(null),draftAttempt=useRef<string|null>(null),savedDraft=useRef(''),draftRef=useRef(''),chain=useRef(Promise.resolve(true)),seqRef=useRef(0),autoSolutionRef=useRef<string|null>(null);
 function cacheSolution(attemptId:string,text:string){
  setSolutionText(text);
  try{if(text)sessionStorage.setItem('crucible-verify-solution:'+attemptId,text);}catch{}
 }
 function receive(a:Obj|null,open=false){
  const prevId=aRef.current?.id;
  aRef.current=a;setAttempt(a);
  if(a){seqRef.current=Math.max(seqRef.current,a.learning_input_seq||0);}
  if(a?.id!==prevId){
   let cached='';
   try{if(a?.id)cached=sessionStorage.getItem('crucible-verify-solution:'+a.id)||'';}catch{}
   setSolutionText(cached);
   setNextHarder(null);
   setBeforeSummary(null);
  }
  if(open&&a){
   draftAttempt.current=a.id;setDraft(a.draft);draftRef.current=a.draft;savedDraft.current=a.draft;
   const obs=a.observed_support||deriveObservedSupport(a.help);
   const eff=a.effective_support||obs;
   setEffectiveSupport(eff);
   setOverrideReason(a.support_override_reason||'');
   setAdminPassword('');
   setErrorTag(a.error_tag||null);
   setErrorRule(a.error_rule||'');
   setResolvedErrorIds([]);
   setVerdicts(Object.fromEntries(a.problem.parts.map((p:Obj)=>{
    const saved=a.part_outcomes?.find((x:Obj)=>x.part_id===p.id);
    const auto=a.auto_grade?.suggested_verdicts?.[p.id];
    return [p.id,saved?.verdict||auto||(eff==='saw_solution'?'reviewed':'correct')];
   })));
   setFreshness(a.reward_freshness||{statement_seen_before_attempt:null,solution_seen_before_attempt:null,worked_example_seen_before_attempt:null});
   setReflection(a.reflection||'');setSaveState('saved');setRestore(null);
   const old=localStorage.getItem('crucible-emergency-'+a.id);if(old){const d=JSON.parse(old);if(d.draft!==a.draft)setRestore(d);}
  }
 }
 function enqueue(work:()=>Promise<void>){chain.current=chain.current.then(async()=>{try{await work();return true;}catch(e){setError((e as Error).message);setSaveState('error');setPendingCommand(unknownCommand());return false;}});return chain.current;}

 async function load(){
  const generation=++loadGeneration.current;
  setDataLoading(true);
  const results=await Promise.allSettled([api('practice/current'),api('learning/today?at_least_practice_seq='+seqRef.current),api('learning/progress?at_least_practice_seq='+seqRef.current),api('content/catalog'),api('practice/attempts'),api('practice/review-queue')]);
  if(generation!==loadGeneration.current)return;
  if(results[0].status==='fulfilled'){seqRef.current=Math.max(seqRef.current,results[0].value.learning_input_seq);const current=results[0].value.attempt,wanted=routeRef.current;if((wanted.page!=='practice'||!wanted.attemptId||wanted.attemptId===current?.id)&&(!aRef.current||aRef.current.state!=='completed'))receive(current);}
  if(results[1].status==='fulfilled'){let t=results[1].value;if(!t.plan&&t.catalog_available){try{await send('learning/daily-plans','POST',{});t=await api('learning/today?at_least_practice_seq='+seqRef.current);}catch{}}setToday(t);setDailyNewCount(t.settings.daily_new_count??t.settings.daily_count??3);setDailyReviewCap(t.settings.daily_review_cap??3);setZone(t.settings.timezone);}
  if(results[2].status==='fulfilled')setProgress(results[2].value);
  if(generation!==loadGeneration.current)return;
  setCatalogError(results[3].status==='rejected');
  if(results[3].status==='fulfilled')setCatalog(results[3].value);
  if(results[4].status==='fulfilled')setHistory(results[4].value.attempts);
  if(results[5].status==='fulfilled')setQuestions(results[5].value.questions);
  const missing=results.map((r,i)=>r.status==='rejected'?['попытки','план','прогресс','материалы','история','вопросы'][i]:null).filter(Boolean);
  setDataLoading(false);
  if(missing.length)setError('Временно недоступны: '+missing.join(', ')+'. Сохранение текущей попытки не требует планировщика.');
 }
 useEffect(()=>{api('practice/auth/session').then(s=>{csrf=s.csrf;setDemoProfile(!!s.demo_profile);setLogged(true);setPendingCommand(unknownCommand());}).catch(()=>{}).finally(()=>setLoading(false));},[]);
 async function refreshTheoryNotes(){
  setNotesLoading(true);
  try{
   const data=await api('practice/theory-notes');
   setTheoryNotesList(Array.isArray(data?.notes)?data.notes:[]);
   setNotesError('');
  }catch(e){
   setNotesError((e as Error).message||'Не удалось загрузить пометы');
  }finally{
   setNotesLoading(false);
  }
 }
 async function refreshContests(selectId?:string){
  try{
   const data=await api('practice/contests');
   if(routeRef.current.page==='contest'&&routeRef.current.contestId!==selectId)return;
   const items:Obj[]=Array.isArray(data?.contests)?data.contests:[];
   setContestsList(items);
   setActiveContest(data?.active_contest||null);
   if(selectId){
    setSelectedContest(items.find(c=>c.id===selectId)||null);
   }else{
    setSelectedContest(null);
   }
  }catch{/* Контесты могут быть временно недоступны */}
 }
 async function refreshTheoryCode(){
  setCodeLoading(true);
  try{
   const data=await api('practice/theory-code');
   const rows:SavedTheoryCodeBlock[]=Array.isArray(data?.blocks)?data.blocks:[];
   theoryCodeRef.current=rows;
   setTheoryCodeList(rows);
   setCodeError('');
  }catch(e){
   setCodeError((e as Error).message||'Не удалось загрузить сохранённый код');
  }finally{
   setCodeLoading(false);
  }
 }
 useEffect(()=>{if(logged){load();void refreshTheoryNotes();void refreshTheoryCode();void refreshContests(route.contestId);}},[logged]);
 useEffect(()=>{if(logged&&page==='contest')void refreshContests(route.contestId);},[logged,page,route.contestId]);
 async function refreshErrorNotes(){
  setErrorNotesLoading(true);
  try{
   const data=await api('practice/error-notes');
   setErrorNotesList(Array.isArray(data?.notes)?data.notes:[]);
   setErrorSummary(data?.summary||null);
   setErrorNotesLoaded(true);
  }catch(e){
   setError((e as Error).message||'Не удалось загрузить журнал ошибок');
  }finally{
   setErrorNotesLoading(false);
  }
 }
 useEffect(()=>{if(logged&&page==='review'&&(route.reviewTab||'errors')==='errors')void refreshErrorNotes();},[logged,page,route.reviewTab]);
 useEffect(()=>{
  if(!logged||!attempt||attempt.state!=='verifying'||solutionText)return;
  let cached='';
  try{cached=sessionStorage.getItem('crucible-verify-solution:'+attempt.id)||'';}catch{}
  if(cached){setSolutionText(cached);return;}
  if(autoSolutionRef.current===attempt.id)return;
  autoSolutionRef.current=attempt.id;
  void loadSolution();
 },[logged,attempt?.id,attempt?.state,solutionText]);
 useEffect(()=>{
  if(!logged)return;
  function onKey(event:KeyboardEvent){
   if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
    event.preventDefault();
    setPaletteOpen(prev=>!prev);
   }
  }
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[logged]);
 useEffect(()=>{if(logged&&paletteOpen&&!errorNotesLoaded)void refreshErrorNotes();},[logged,paletteOpen,errorNotesLoaded]);
 const theoryNotes:TheoryNotesController={
  notes:theoryNotesList,
  loading:notesLoading,
  busy:notesBusy,
  error:notesError,
  clearError:()=>setNotesError(''),
  refresh:refreshTheoryNotes,
  create:async(input:CreateTheoryNoteInput)=>{
   setNotesBusy(true);setNotesError('');
   try{
    const created:TheoryNote=await send('practice/theory-notes','POST',input);
    setTheoryNotesList(prev=>[created,...prev.filter(item=>item.id!==created.id)]);
    return created;
   }catch(e){
    setPendingCommand(unknownCommand());
    setNotesError((e as Error).message||'Не удалось сохранить помету');
    throw e;
   }finally{setNotesBusy(false);}
  },
  update:async(target:TheoryNote,patch:UpdateTheoryNoteInput)=>{
   setNotesBusy(true);setNotesError('');
   try{
    const updated:TheoryNote=await send('practice/theory-notes/'+encodeURIComponent(target.id),'PATCH',{expected_revision:target.revision,...patch});
    setTheoryNotesList(prev=>prev.map(item=>item.id===updated.id?updated:item));
    return updated;
   }catch(e){
    setPendingCommand(unknownCommand());
    setNotesError((e as Error).message||'Не удалось обновить помету');
    throw e;
   }finally{setNotesBusy(false);}
  },
  remove:async(target:TheoryNote)=>{
   setNotesBusy(true);setNotesError('');
   try{
    await send('practice/theory-notes/'+encodeURIComponent(target.id)+'/delete','POST',{expected_revision:target.revision});
    setTheoryNotesList(prev=>prev.filter(item=>item.id!==target.id));
   }catch(e){
    setPendingCommand(unknownCommand());
    setNotesError((e as Error).message||'Не удалось удалить помету');
    throw e;
   }finally{setNotesBusy(false);}
  },
 };
 const enqueueCode=<T,>(work:()=>Promise<T>):Promise<T>=>{
  const next=codeQueueRef.current.then(work,work);
  codeQueueRef.current=next.catch(()=>{});
  return next;
 };
 const theoryCode:TheoryCodeController={
  blocks:theoryCodeList,
  loading:codeLoading,
  error:codeError,
  find:(topicId,materialKind,blockId)=>theoryCodeList.find(b=>b.topic_id===topicId&&b.material_kind===materialKind&&b.block_id===blockId),
  run:async(code,stdinText,timeLimitMs)=>{
   const data=await api('practice/theory-code/run','POST',{code,stdin_text:stdinText,time_limit_ms:timeLimitMs??2000});
   return data.run;
  },
  save:(input:SaveTheoryCodeInput)=>enqueueCode(async()=>{
   const path='practice/theory-code/'+encodeURIComponent(input.topicId)+'/'+input.materialKind+'/'+encodeURIComponent(input.blockId);
   const findCurrent=(list:SavedTheoryCodeBlock[])=>list.find(b=>b.topic_id===input.topicId&&b.material_kind===input.materialKind&&b.block_id===input.blockId);
   const attemptSave=async(expectedRevision:number)=>{
    const saved:SavedTheoryCodeBlock=await send(path,'PUT',{
     expected_revision:expectedRevision,
     code:input.code,
     stdin_text:input.stdinText,
     last_run:input.lastRun,
    });
    const nextList=[saved,...theoryCodeRef.current.filter(b=>!(b.topic_id===saved.topic_id&&b.material_kind===saved.material_kind&&b.block_id===saved.block_id))];
    theoryCodeRef.current=nextList;
    setTheoryCodeList(nextList);
    setCodeError('');
    return saved;
   };
   const current=findCurrent(theoryCodeRef.current);
   try{
    return await attemptSave(current?.revision??0);
   }catch(e){
    if((e as any).status===409){
     await refreshTheoryCode();
     const refreshed=findCurrent(theoryCodeRef.current);
     return await attemptSave(refreshed?.revision??0);
    }
    setPendingCommand(unknownCommand());
    setCodeError((e as Error).message||'Не удалось сохранить кодовый блок');
    throw e;
   }
  }),
  reset:(topicId,materialKind,blockId)=>enqueueCode(async()=>{
   const current=theoryCodeRef.current.find(b=>b.topic_id===topicId&&b.material_kind===materialKind&&b.block_id===blockId);
   if(!current)return;
   const path='practice/theory-code/'+encodeURIComponent(topicId)+'/'+materialKind+'/'+encodeURIComponent(blockId)+'/reset';
   try{
    await send(path,'POST',{expected_revision:current.revision});
    const nextList=theoryCodeRef.current.filter(b=>!(b.topic_id===topicId&&b.material_kind===materialKind&&b.block_id===blockId));
    theoryCodeRef.current=nextList;
    setTheoryCodeList(nextList);
    setCodeError('');
   }catch(e){
    setPendingCommand(unknownCommand());
    setCodeError((e as Error).message||'Не удалось сбросить кодовый блок');
    throw e;
   }
  }),
  refresh:refreshTheoryCode,
 };
 useEffect(()=>{
  if(!logged||page!=='practice'||!route.attemptId)return;
  if(aRef.current?.id===route.attemptId&&draftAttempt.current===route.attemptId)return;
  let cancelled=false;setAttemptLoading(true);setAttemptError(false);
  api('practice/attempts/'+encodeURIComponent(route.attemptId)).then(a=>{if(!cancelled)receive(a,true);}).catch(e=>{if(!cancelled){setError(e.message);setAttemptError(true);}}).finally(()=>{if(!cancelled)setAttemptLoading(false);});
  return()=>{cancelled=true;setAttemptLoading(false);};
 },[logged,page,route.attemptId]);
 useEffect(()=>{if(logged&&page==='practice'&&!route.bank&&!route.attemptId&&!route.material&&attempt)go({...route,attemptId:attempt.id},true);},[logged,page,route.bank,route.attemptId,route.material,attempt?.id]);
 useEffect(()=>{
  if(!logged)return;
  if(!locationKey){setPanel(null);setMaterialLoading(false);return;}
  const current=routeRef.current;
  if(current.page==='practice'&&current.attemptId&&(!attempt||attempt.id!==current.attemptId||draftAttempt.current!==current.attemptId))return;
  let cancelled=false;
  const cached=current.page==='practice'?openedMaterial(locationKey):null;
  if(cached){setPanel({...cached,locationKey});setMaterialLoading(false);return;}
  const publicMaterial=current.material==='core'||current.material==='theory';
  if(!publicMaterial){setPanel({kind:'help',title:'Материал к попытке',text:'Этот материал нужно открыть из рабочего места задачи.',locationKey});setMaterialLoading(false);return;}
  const release=current.releaseId||(current.page==='practice'&&attempt?attempt.problem.content_release_id:catalog?.content_release_id),topic=current.topicId||attempt?.problem.topic_id;
  if(!release||!topic)return;
  if(current.page==='practice'&&attempt&&isAttemptMaterial(topic)&&attempt.state!=='completed'&&!attempt.help?.some((h:Obj)=>h.kind===current.material&&!h.retracted)){
   setPanel({kind:'help',title:'Материал к попытке',text:'Откройте конспект через «Помощь и материалы», чтобы чтение было учтено в попытке.',locationKey});return;
  }
  setMaterialLoading(true);setPanel(null);
  api('content/topics/'+encodeURIComponent(topic)+'/'+current.material+'?release_id='+encodeURIComponent(release)).then(result=>{
   if(cancelled)return;
   setPanel({...result,id:result.id||topic,section:result.section||current.material,kind:current.material,locationKey});
   if((current.page==='library'||current.page==='side-quests'||current.page==='practice')&&(current.material==='core'||current.material==='theory'))rememberAtlasReading(release,topic,current.material!,current.chapter);
   if(!current.releaseId)go({...routeRef.current,releaseId:release},true);
  }).catch(e=>{if(!cancelled)setError(e.message);}).finally(()=>{if(!cancelled)setMaterialLoading(false);});
  return()=>{cancelled=true;};
 },[logged,locationKey,catalog?.content_release_id,attempt?.id,attemptLoading,materialRetry]);
 const wasVisible=useRef(visible);
 const progressDelay=!progress||progress.pending||progress.applied_practice_seq<seqRef.current?2500:30000;
 useEffect(()=>{
  const resumed=visible&&!wasVisible.current;
  wasVisible.current=visible;
  if(!logged||!visible||dataLoading)return;
  const controller=new AbortController();
  let timer:number;
  async function poll(){
   try{
    const next=await api('learning/progress?at_least_practice_seq='+seqRef.current,'GET',undefined,controller.signal);
    if(!controller.signal.aborted)setProgress(next);
   }catch{/* При восстановлении связи следующая проверка обновит прогресс. */}
   if(!controller.signal.aborted)timer=window.setTimeout(poll,progressDelay);
  }
  timer=window.setTimeout(poll,resumed?0:progressDelay);
  return ()=>{controller.abort();window.clearTimeout(timer);};
 },[logged,visible,dataLoading,progressDelay]);
 async function persist(extra:Obj={}){const a=aRef.current;if(!a||draftAttempt.current!==a.id||!['running','paused'].includes(a.state))return;setSaveState('saving');const text=draftRef.current;const result=await send('practice/attempts/'+a.id,'PATCH',{expected_revision:a.revision,draft:text,...extra});receive(result);setPendingCommand(unknownCommand());savedDraft.current=text;setSaveState(draftRef.current===text?'saved':'unsaved');if(draftRef.current===text)localStorage.removeItem('crucible-emergency-'+a.id);}
 useEffect(()=>{if(!attempt||draft===savedDraft.current)return;setSaveState('unsaved');const id=setTimeout(()=>enqueue(()=>persist()),1200);return()=>clearTimeout(id);},[draft]);
 useEffect(()=>{if(!logged||attempt?.state!=='running')return;const id=setInterval(()=>{if(aRef.current?.state==='running'&&document.visibilityState==='visible'&&document.hasFocus())enqueue(()=>persist());},20000);return()=>clearInterval(id);},[logged,attempt?.state]);
 async function login(e:React.FormEvent){e.preventDefault();setError('');try{const s=await api('practice/auth/login','POST',{password});csrf=s.csrf;setPassword('');setDemoProfile(!!s.demo_profile);setLogged(true);setPendingCommand(unknownCommand());}catch(e){setError((e as Error).message);}}
 async function run(work:()=>Promise<void>){setError('');setBusy(true);try{await work();}catch(e){setError((e as Error).message);}finally{setBusy(false);setPendingCommand(unknownCommand());}}
 function atlasContext(){return {atlasDiscipline:routeRef.current.atlasDiscipline,atlasTopic:routeRef.current.atlasTopic,bank:routeRef.current.bank};}
 function rememberAtlasPosition(){if(page==='library')rememberAtlasReturn();}
 function problemRelease(p:Obj){return p.content_release_id||today?.plan?.content_release_id||catalog?.content_release_id;}
 function catalogProblem(p:Obj){return {...p,content_release_id:catalog?.content_release_id};}
 function previewProblem(p:Obj){setProblemDialog({kind:'preview',problem:{...p,content_release_id:problemRelease(p)}});}
 async function start(p:Obj){await run(async()=>{await chain.current;if(aRef.current&&['running','paused','verifying'].includes(aRef.current.state)){if(aRef.current.problem.id!==p.id){setProblemDialog({kind:'conflict',problem:p});return;}if(aRef.current.state!=='verifying'&&!await enqueue(()=>persist()))return;rememberAtlasPosition();receive(aRef.current,true);go({page:'practice',attemptId:aRef.current.id,...atlasContext()},false,inBank);window.scrollTo(0,0);return;}const path=p.pool==='extension'?'practice/attempts?pool=extension':'practice/attempts';const a=await send(path,'POST',{problem_id:p.id,content_release_id:problemRelease(p),...(p.review_obligation_id?{review_obligation_id:p.review_obligation_id}:{})});rememberAtlasPosition();receive(a,true);go({page:'practice',attemptId:a.id,...atlasContext()},false,inBank);window.scrollTo(0,0);await load();});}
 function openAttempt(id:string){go({page:'practice',attemptId:id});window.scrollTo({top:0});}
 async function help(kind:string,topicId?:string,anchor?:string,atlasLeaf?:Route,theoryReleaseId?:string,standalone=false){
  const origin=routeHref(routeRef.current),context=atlasLeaf?{atlasDiscipline:atlasLeaf.atlasDiscipline,atlasTopic:atlasLeaf.atlasTopic,chapter:atlasLeaf.chapter}:atlasContext(),atlasReturn=page==='library'||route.atlasReturn;
  const current=aRef.current;if(current){const next:Route={page:'practice',attemptId:current.id,...context,atlasReturn,material:kind,topicId:topicId||current.problem.topic_id,releaseId:theoryReleaseId||current.problem.content_release_id,anchor,...(standalone?{standaloneTheory:true}:{})};const key=materialRouteKey(next),cached=openedMaterial(key);if(cached&&current.help?.some((h:Obj)=>h.kind===kind&&!h.retracted)){setPanel({...cached,locationKey:key});go(next,false,!!atlasLeaf);return;}}
  await run(async()=>{
  if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');
  const a=aRef.current!,result=await send('practice/attempts/'+a.id+'/help','POST',{expected_revision:a.revision,kind,...(topicId?{topic_id:topicId}:{}),...(theoryReleaseId?{theory_release_id:theoryReleaseId}:{})});receive(result.attempt);
  const obs=result.attempt.observed_support||deriveObservedSupport(result.attempt.help);
  if(result.attempt.state!=='verifying'&&result.attempt.state!=='completed'){
   setEffectiveSupport(obs);
   if(obs==='saw_solution')setVerdicts(previous=>Object.fromEntries(Object.entries(previous).map(([key,value])=>[key,value==='correct'?'reviewed':value])));
  }
  const next:Route={page:'practice',attemptId:a.id,...context,atlasReturn,material:kind,topicId:topicId||a.problem.topic_id,releaseId:theoryReleaseId||a.problem.content_release_id,anchor,...(standalone?{standaloneTheory:true}:{})};
  const t=result.material,material=kind==='core'||kind==='theory'?{...t,id:t?.id||topicId||a.problem.topic_id,section:t?.section||kind,kind}:t?{kind:'help',text:t.text,title:kind==='solution'?'Разбор решения':'Подсказка '+kind.slice(1)}:{kind:'help',title:'Разбор с внешним агентом',text:'Сохранённый контекст доступен через study-mcp. Откройте внешний агент и вызовите get_study_context. Встроенного чата и вызовов LLM в приложении нет.'};
  const key=materialRouteKey(next);rememberOpenedMaterial(key,material);if(routeHref(routeRef.current)!==origin)return;setPanel({...material,locationKey:key});go(next,false,!!atlasLeaf);
 });}
 async function submitAttempt(mode:'submit'|'give_up'){await run(async()=>{if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');const a=aRef.current!;const res=await send('practice/attempts/'+a.id+'/submit','POST',{expected_revision:a.revision,mode});cacheSolution(a.id,res.solution?.text||'');receive(res.attempt,true);setSaveState('saved');});}
 async function checkAttempt(payload:{scope:'sample'|'submit';numeric_answer?:string;selected_option_id?:string;code?:string}){
  await run(async()=>{
   await enqueue(async()=>{
    const a=aRef.current!;
    const res=await send('practice/attempts/'+a.id+'/check','POST',{expected_revision:a.revision,...payload});
    if(payload.scope==='sample'){
     receive(res.attempt);
     if(typeof res.attempt?.draft==='string'){
      savedDraft.current=res.attempt.draft;
      setSaveState(draftRef.current===savedDraft.current?'saved':'unsaved');
     }
     return;
    }
    cacheSolution(a.id,res.solution?.text||'');
    receive(res.attempt,true);
    if(res.auto_grade?.suggested_verdicts)setVerdicts(res.auto_grade.suggested_verdicts);
    setSaveState('saved');
   });
  });
 }
 async function runCodeSamples(code:string){
  await checkAttempt({scope:'sample',code});
 }
 function mutateCodeJudge(attemptId:string,suffix:string,body:Obj){
  const task=chain.current.then(async()=>{
   const current=aRef.current;
   if(current?.id!==attemptId)throw new Error('Попытка уже закрыта');
   return send('practice/attempts/'+attemptId+suffix,'POST',{expected_revision:current.revision,...body});
  });
  chain.current=task.then(()=>true,()=>{setPendingCommand(unknownCommand());return true;});
  return task;
 }
 async function loadSolution(){await run(async()=>{const a=aRef.current!;const res=await send('practice/attempts/'+a.id+'/help','POST',{expected_revision:a.revision,kind:'solution'});cacheSolution(a.id,res.material?.text||'');});}
 function completePayload(a:Obj,extra:Obj={}){
  return {
   expected_revision:a.revision,
   part_outcomes:a.problem.parts.map((p:Obj)=>({part_id:p.id,verdict:verdicts[p.id]||'correct'})),
   reflection,
   freshness,
   effective_support:effectiveSupport,
   support_override_reason:overrideReason,
   ...(adminPassword?{admin_password:adminPassword}:{}),
   ...(errorTag?{error_tag:errorTag}:{}),
   ...(errorRule.trim()?{error_rule:errorRule.trim()}:{}),
   ...(resolvedErrorIds.length?{resolved_error_ids:resolvedErrorIds}:{}),
   ...extra,
  };
 }
 async function finish(){await run(async()=>{if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');const a=aRef.current!;setBeforeSummary(character.data.summary?structuredClone(character.data.summary):null);const result=await send('practice/attempts/'+a.id+'/complete','POST',completePayload(a));receive(result);setAdminPassword('');setSaveState('saved');if(routeRef.current.attemptId!==result.id)go({page:'practice',attemptId:result.id,...atlasContext()});if(result.character_operation_id)void character.wait(result.character_operation_id);if(result.part_outcomes?.some((p:Obj)=>['correct','minor_gap'].includes(p.verdict)))api('learning/next-harder?problem_id='+encodeURIComponent(a.problem.id)).then(setNextHarder).catch(()=>{});if(errorNotesLoaded)void refreshErrorNotes();await load();});}
 async function addQuestion(){await run(async()=>{if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');const a=aRef.current!;await send('practice/attempts/'+a.id+'/questions','POST',{expected_revision:a.revision,text:question});setQuestion('');receive(await api('practice/attempts/'+a.id));await load();});}
 const completedIds=new Set(history.filter(h=>h.state==='completed'&&today?.plan&&h.completed_at>=today.plan.generated_at).map(h=>h.problem_id));
 const plan=today?.plan;
 const completedTodayCount=plan?.items?.filter((p:Obj)=>completedIds.has(p.id)).length||0;
 const nextDaily=(()=>{
  const currentPid=attempt?.problem?.id;
  const reviewCandidates=[...(plan?.items||[]).filter((p:Obj)=>p.slot_kind==='review'),...(plan?.preview_reviews||[])].filter((p:Obj)=>p.id!==currentPid&&!completedIds.has(p.id));
  if(reviewCandidates[0])return {problem:reviewCandidates[0],label:'Следующее повторение'};
  const newCandidates=[...(plan?.items||[]).filter((p:Obj)=>p.slot_kind==='new'||!p.slot_kind),...(plan?.preview_new||[])].filter((p:Obj)=>p.id!==currentPid&&!completedIds.has(p.id));
  if(newCandidates[0])return {problem:newCandidates[0],label:'Следующая задача плана'};
  return {problem:null,label:'Следующая задача из ленты'};
 })();
 async function startNextDaily(){if(nextDaily.problem){await start(nextDaily.problem);return;}await takeExtra('new');}
 async function selectExtra(skipped:string[],kind:'auto'|'review'|'new'='auto',allowDuringPlan=false){
  const params=new URLSearchParams({at_least_practice_seq:String(seqRef.current),kind});
  if(allowDuringPlan)params.set('allow_during_plan','true');
  for(const id of skipped)params.append('skip',id);
  const path='learning/extra-practice?'+params;
  let selection=await api(path);
  for(let retry=0;selection.status==='pending'&&retry<8;retry++){
   await new Promise(resolve=>window.setTimeout(resolve,400));
   selection=await api(path);
  }
  return selection;
 }
 async function takeExtra(kind:'review'|'new'){await run(async()=>{const sel=await selectExtra([],kind,true);if(sel.status==='ready'&&sel.problem)await start(sel.problem);else if(sel.status==='exhausted')setError(kind==='review'?'В очереди больше нет доступных повторений.':'Новые задачи по текущей программе закончились.');});}
 const updatedCard=catalog?.problems.find((p:Obj)=>p.id===attempt?.problem.id);
 const updatedTopic=catalog?.topics.find((t:Obj)=>t.id===updatedCard?.topic_id);
 const updatedTopicId=updatedTopic?.id;
 const updatedReference=updatedCard?.theory_sections?.map(parseTheoryReference).find((ref: ReturnType<typeof parseTheoryReference>)=>ref?.topicId===updatedTopicId);
 const updatedTheoryKind=updatedReference?.kind||(updatedTopic?.materials?.core?'core':updatedTopic?.materials?.theory?'theory':undefined);
 const updatedTheory=updatedTheoryKind&&updatedTopicId&&catalog&&attempt&&catalog.content_release_id!==attempt.problem.content_release_id
  ? {kind:updatedTheoryKind,topicId:updatedTopicId,anchor:updatedReference?.anchor,releaseId:catalog.content_release_id,prefer:!!updatedReference}
  : undefined;
 const tracksMap=(progress?.tracks||catalog?.tracks||today?.tracks||{}) as Record<string,TrackMeta>;
 const activeTrackId=today?.settings?.active_track_id||progress?.active_track_id||'mml-2027';
 const activeTrack=tracksMap[activeTrackId]||null;
 const viewedContest=selectedContest?.state==='finished'?selectedContest:activeContest||selectedContest;
 const trackList=Object.values(tracksMap);
 const trackButton=trackList.length>0&&today&&<TrackButton track={activeTrack} onClick={()=>setTrackDialogOpen(true)}/>;
 async function saveTrack(trackId:string, applyDefaults:boolean){
   if(!today)return;
   setTrackSaving(true);
   try{
     const settings=await send('learning/settings','PATCH',{
       expected_revision:today.settings.revision,timezone:today.settings.timezone,
       active_track_id:trackId,apply_track_defaults:applyDefaults,
     });
     setToday((current:Obj|null)=>current?{...current,settings}:current);
     setTrackChangedHint(Boolean(plan));
     setTrackDialogOpen(false);
     await load();
   }finally{
     setTrackSaving(false);
     setPendingCommand(unknownCommand());
   }
 }
 const trackDigestTopic=attempt&&activeTrack
  ? (catalog?.topics||[]).find((t:Obj)=>isDigestMaterial(t as any)&&t.track_ids?.includes(activeTrack.id)&&t.skill_ids?.includes(attempt.problem.primary_skill_id))
  : null;
 const trackDigest=trackDigestTopic&&(trackDigestTopic.materials?.core||trackDigestTopic.materials?.theory)
  ? {
     topicId:trackDigestTopic.id,
     title:trackDigestTopic.title,
     kind:trackDigestTopic.materials?.core?'core':'theory',
     releaseId:catalog?.content_release_id===attempt?.problem?.content_release_id?undefined:catalog?.content_release_id,
    }
  : undefined;
 const currentSkills=(progress?.skills||[]).filter((skill:Obj)=>skill.attempt_count>0&&catalog?.problems.some((problem:Obj)=>problem.primary_skill_id===skill.skill_id));
 const sortedSkills=[...currentSkills].sort((a:Obj,b:Obj)=>(a.state==='review_due'?0:1)-(b.state==='review_due'?0:1)||(b.weakness-a.weakness));
 const visibleSkills=showAllSkills?sortedSkills:sortedSkills.slice(0,5);
 const attemptSkillState=(progress?.skills||[]).find((s:Obj)=>s.skill_id===attempt?.problem?.primary_skill_id)||null;
 const pending=!!progress&&(progress.pending||progress.applied_practice_seq<seqRef.current);
 const active=attempt&&['running','paused'].includes(attempt.state);
 const verifying=attempt&&attempt.state==='verifying';
 const hasOpenAttempt=!!(active||verifying);


 async function retryPendingCommand(){const pending=JSON.parse(localStorage.getItem('crucible-pending-command')!);const result=await api(pending.path,pending.method,pending.payload);localStorage.removeItem('crucible-pending-command');setPendingCommand(false);if(pending.path.startsWith('practice/contests'))await refreshContests(routeRef.current.contestId);const updated=result.attempt||(result.problem?result:null);if(updated&&updated.id===aRef.current?.id){receive(updated);if(updated.draft===draftRef.current){savedDraft.current=updated.draft;setSaveState('saved');localStorage.removeItem('crucible-emergency-'+updated.id);}else setSaveState('unsaved');}await load();}
 function openTheoryOnDesk(next:Route,fromAtlas=false){
  const currentAttempt=aRef.current;
  go({...next,page:'practice',attemptId:currentAttempt?.id,standaloneTheory:true},false,fromAtlas);
  window.scrollTo(0,0);
 }
 function readMaterial(id:string,anchor?:string,kind?:TheoryKind){
  const topic=catalog?.topics.find((t:Obj)=>t.id===id),material=kind||(topic?.materials?.core?'core':'theory');
  const readingRelease=(route.material==='core'||route.material==='theory')?route.releaseId:undefined;
  const release=readingRelease||catalog?.content_release_id;
  const fromStandalone=page!=='practice'||!!route.standaloneTheory||!attempt;
  if(isAttemptMaterial(id)&&attempt){void help(material,id,anchor,undefined,release===attempt.problem.content_release_id?undefined:release,fromStandalone);return;}
  rememberAtlasPosition();
  const sq=(isSideQuestTopic(topic)||id.startsWith('sq-'))?{sideQuest:routeRef.current.sideQuest,sideQuestBlock:routeRef.current.sideQuestBlock}:{};
  openTheoryOnDesk({page:'practice',topicId:id,material,releaseId:release,anchor,...atlasContext(),...sq});
 }
 function navigateRoute(next:Route){
  if(routeHref(next)===routeHref(routeRef.current))return;
  go(next);
  window.scrollTo(0,0);
 }
 function isAttemptMaterial(id:string){
  const current=aRef.current,topic=catalog?.topics.find((t:Obj)=>t.id===id);
  return current&&['running','paused'].includes(current.state)&&(current.problem.topic_id===id||topic?.skill_ids?.includes(current.problem.primary_skill_id));
 }
 function openAtlasLeaf(next:Route,link:HTMLAnchorElement){
  if(next.material&&next.topicId&&isAttemptMaterial(next.topicId)){
   if(atlasHelpPending.current)return;
   rememberAtlasReturn(link);
   atlasHelpPending.current=true;
   const release=next.releaseId||catalog?.content_release_id;
   void help(next.material,next.topicId,next.anchor,next,release===aRef.current?.problem.content_release_id?undefined:release,true)
    .finally(()=>{atlasHelpPending.current=false;});
   return;
  }
  rememberAtlasReturn(link);
  openTheoryOnDesk({...next,atlasReturn:true},true);
 }
 function navigateFromAtlas(next:Route){
  if(next.material&&next.topicId){
   if(isAttemptMaterial(next.topicId)){
    const release=next.releaseId||catalog?.content_release_id;
    void help(next.material,next.topicId,next.anchor,next,release===aRef.current?.problem.content_release_id?undefined:release,true);
    return;
   }
   openTheoryOnDesk(next);
   return;
  }
  navigateRoute(next);
 }
 function navigateFromSideQuests(next:Route,replace?:boolean){
  if(next.material&&next.topicId){
   if(isAttemptMaterial(next.topicId)){
    const release=next.releaseId||catalog?.content_release_id;
    void help(next.material,next.topicId,next.anchor,next,release===aRef.current?.problem.content_release_id?undefined:release,true);
    return;
   }
   openTheoryOnDesk(next);
   return;
  }
  go(next,replace);
 }
 function navigate(next:Page){
  if(next==='practice'){
   if((deskLastMode==='theory'||!attempt)&&deskTheory){
    navigateRoute({
     page:'practice',
     ...(attempt?{attemptId:attempt.id}:{}),
     topicId:deskTheory.topicId,
     material:deskTheory.material,
     releaseId:deskTheory.releaseId,
     chapter:deskTheory.chapter,
     laboratory:deskTheory.laboratory,
     anchor:deskTheory.anchor,
     noteId:deskTheory.noteId,
     atlasDiscipline:deskTheory.atlasDiscipline,
     atlasTopic:deskTheory.atlasTopic,
     sideQuest:deskTheory.sideQuest,
     sideQuestBlock:deskTheory.sideQuestBlock,
     standaloneTheory:true,
    });
    return;
   }
  }
  navigateRoute({page:next,...(next==='practice'&&attempt?{attemptId:attempt.id}:{})});
 }
 function changeDraft(text:string){setDraft(text);draftRef.current=text;const a=aRef.current;if(a)localStorage.setItem('crucible-emergency-'+a.id,JSON.stringify({draft:text,revision:a.revision}));}
 function closeMaterial(){
  if(window.history.state?.fromAtlas)window.history.back();
  else if(page==='side-quests')go({page:'side-quests',sideQuest:route.sideQuest,sideQuestBlock:route.sideQuestBlock,query:route.query});
  else if(page==='practice')go({page:'practice',attemptId:attempt?.id??route.attemptId,atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic,bank:route.bank});
  else go({page:route.atlasReturn?'library':page,attemptId:route.attemptId,atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic,bank:route.bank});
  if(page==='practice'&&active)enqueue(()=>persist({timer_mode:'solving'}));
 }
 function switchDeskToTask(){
  if(!standaloneTheoryReading)return;
  go({page:'practice',attemptId:attempt?.id??route.attemptId,atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic,bank:route.bank});
  if(active)enqueue(()=>persist({timer_mode:'solving'}));
 }
 function switchDeskToTheory(){
  if(standaloneTheoryReading||!deskTheory)return;
  go({
   page:'practice',
   attemptId:attempt?.id??route.attemptId,
   topicId:deskTheory.topicId,
   material:deskTheory.material,
   releaseId:deskTheory.releaseId,
   chapter:deskTheory.chapter,
   laboratory:deskTheory.laboratory,
   anchor:deskTheory.anchor,
   noteId:deskTheory.noteId,
   atlasDiscipline:deskTheory.atlasDiscipline,
   atlasTopic:deskTheory.atlasTopic,
   sideQuest:deskTheory.sideQuest,
   sideQuestBlock:deskTheory.sideQuestBlock,
   standaloneTheory:true,
  });
 }
 function returnFromWorkspace(){
  if(window.history.state?.fromAtlas){window.history.back();return;}
  if(route.bank){navigateRoute({page:'practice',...atlasContext()});return;}
  if(route.atlasDiscipline){navigateRoute({page:'library',...atlasContext()});return;}
  navigate('today');
 }
 const visiblePanel:Obj|null=panel?.locationKey===locationKey?{...panel,anchor:route.anchor}:null;
 const libraryLink=undefined;
 const problemSections=page==='practice'&&route.releaseId===catalog?.content_release_id
  ? ((updatedCard?.theory_sections||[]) as string[]).flatMap(reference=>{
     const section=parseTheoryReference(reference);
     const topic=section&&catalog?.topics.find((item:Obj)=>item.id===section.topicId);
     return section&&topic?[{...section,title:topic.title}]:[];
    })
  : [];
 const currentMaterialId=route.topicId||((visiblePanel as Obj|null)?.id as string|undefined);
 const currentCatalogTopic=catalog?.topics?.find((t:Obj)=>t.id===currentMaterialId);
 const currentTopicProblems=materialProblems(currentCatalogTopic,catalog?.problems||[],catalog?.topics||[]);
 const isSideQuestMaterial=!!currentMaterialId&&(isSideQuestTopic(currentCatalogTopic)||currentMaterialId.startsWith('sq-'));
 const nextTopicTarget=(page==='library'||page==='side-quests'||(page==='practice'&&!inBank&&(route.material==='core'||route.material==='theory')))&&currentMaterialId
  ? (isSideQuestMaterial||page==='side-quests'
     ? nextSideQuestMaterial(currentMaterialId,catalog?.topics||[],route.material==='core'?'core':'theory')
     : nextOrderedMaterial(currentMaterialId,catalog?.topics||[],route.material==='theory'?'theory':'core'))
  : undefined;
 const nextTopic=nextTopicTarget?{id:nextTopicTarget.material.id,title:nextTopicTarget.material.title,kind:nextTopicTarget.kind}:undefined;
 function goToNextTopic(){
  if(!nextTopicTarget)return;
  const release=route.releaseId||catalog?.content_release_id;
  if(isSideQuestMaterial||page==='side-quests'){
   openTheoryOnDesk({
    page:'practice',
    topicId:nextTopicTarget.material.id,
    material:nextTopicTarget.kind,
    releaseId:release,
    sideQuest:route.sideQuest,
    sideQuestBlock:route.sideQuestBlock,
   });
   return;
  }
  const loc=findAtlasLocation(nextTopicTarget.material.id,catalog?.topics||[],catalog?.problems||[]);
  openTheoryOnDesk({
   page:'practice',
   topicId:nextTopicTarget.material.id,
   material:nextTopicTarget.kind,
   releaseId:release,
   atlasDiscipline:loc?.discipline.id??route.atlasDiscipline,
   atlasTopic:loc?.topic.id??route.atlasTopic,
  });
 }
 function openProblemFromLink(id:string){
  const found=catalog?.problems?.find((p:Obj)=>p.id===id);
  previewProblem(found?catalogProblem(found):{id,title:id,content_release_id:route.releaseId||catalog?.content_release_id});
 }
 function startEmbeddedProblem(target:EmbeddedProblemTarget){
  const found=catalog?.problems?.find((p:Obj)=>p.id===target.id);
  void start(found?catalogProblem(found):{...target,content_release_id:target.content_release_id||catalog?.content_release_id});
 }
 function resumeFromReader(attemptId:string){
  if(page==='practice'&&attempt?.id===attemptId){closeMaterial();return;}
  openAttempt(attemptId);
 }
 const readerLocation={
  closeLabel:route.atlasReturn?'К Своду':undefined,
  chapter:route.chapter??(route.anchor?undefined:0),
  laboratory:route.laboratory,
  focusNoteId:route.noteId,
  problemSections,
  libraryLink,
  nextTopic,
  onNextTopic:nextTopic?goToNextTopic:undefined,
  topicProblems:currentTopicProblems,
  allProblems:catalog?.problems||[],
  activeAttempt:attempt as any,
  busy,
  fetchProblem:fetchProblemStatement,
  onStartProblem:startEmbeddedProblem,
  onResumeAttempt:resumeFromReader,
  onLocationChange:(location:{chapter:number;laboratory:boolean})=>{if((page==='library'||page==='side-quests'||(page==='practice'&&(route.material==='core'||route.material==='theory')))&&route.releaseId&&route.topicId&&route.material)rememberAtlasReading(route.releaseId,route.topicId,route.material,location.chapter);go({...route,...location,anchor:undefined,noteId:undefined},!!window.history.state?.fromAtlas);},
 };
 const bankTopic=atlasDisciplines.find(d=>d.id===route.atlasDiscipline)?.topics.find(t=>t.id===route.atlasTopic);
 const attemptUnavailable=page==='practice'&&!!route.attemptId&&attempt?.id!==route.attemptId;
 const handwriting={
   api,send,csrf,openAttempt,start,
   reportPending:()=>setPendingCommand(unknownCommand()),
   saveText:async(id:string)=>{
     await chain.current;
     if(aRef.current?.id===id&&draftAttempt.current===id&&draftRef.current!==savedDraft.current){
       if(!await enqueue(()=>persist()))throw new Error('Сначала подтвердите сохранение текстового черновика.');
     }
   },
   onResult:(result:Obj)=>{
     seqRef.current=Math.max(seqRef.current,result.learning_input_seq||0);
     if(aRef.current?.id===result.id)receive(result);
     if(result.character_operation_id)void character.wait(result.character_operation_id);
     void load();
   },
 };
 const routePending=attemptLoading||attemptUnavailable&&!attemptError;
 const practiceReading=page==='practice'&&!inBank&&!!route.material&&!['h1','h2','h3'].includes(route.material);
 const standaloneTheoryReading=practiceReading&&(route.material==='core'||route.material==='theory')&&(!!route.standaloneTheory||!attempt||attemptUnavailable);
 const inPracticeTask=page==='practice'&&!inBank&&!routePending&&!!attempt&&!attemptUnavailable;
 const practiceEmbeddedNav=page==='practice'&&!inBank;
 const practiceReturnLabel=route.bank?'← К задачам':route.atlasDiscipline?'← К Атласу':'← К плану';
 const deskContextTitle=standaloneTheoryReading
   ? visiblePanel?.title||currentCatalogTopic?.title||deskTheory?.title||route.topicId
   : attempt?.problem.title;
 useEffect(()=>{
  if(page==='practice'&&!inBank){
   const nextMode:'task'|'theory'=standaloneTheoryReading?'theory':'task';
   setDeskLastMode(nextMode);
   writeDeskMode(nextMode);
  }
 },[page,inBank,standaloneTheoryReading]);
 useEffect(()=>{
  if(standaloneTheoryReading&&(route.material==='core'||route.material==='theory')&&route.topicId){
   const nextState:DeskTheoryState={
    topicId:route.topicId,
    material:route.material,
    releaseId:route.releaseId,
    chapter:route.chapter,
    laboratory:route.laboratory,
    anchor:route.anchor,
    noteId:route.noteId,
    title:(visiblePanel?.id===route.topicId&&visiblePanel?.title)||currentCatalogTopic?.title||deskTheory?.title,
    atlasDiscipline:route.atlasDiscipline,
    atlasTopic:route.atlasTopic,
    sideQuest:route.sideQuest,
    sideQuestBlock:route.sideQuestBlock,
   };
   setDeskTheory(nextState);
   writeDeskTheory(nextState);
  }
 },[page,inBank,route.material,route.topicId,route.releaseId,route.chapter,route.laboratory,route.anchor,route.noteId,route.atlasDiscipline,route.atlasTopic,route.sideQuest,route.sideQuestBlock,visiblePanel?.id,visiblePanel?.title,currentCatalogTopic?.title]);
 useEffect(()=>{
  const desc=describeNavRoute(route,{attempt,catalog,panel:visiblePanel,deskTheory});
  updateCurrentEntry(desc.label,desc.kind);
 },[routeHref(route),attempt?.id,attempt?.problem?.id,attempt?.problem?.title,visiblePanel?.id,visiblePanel?.title,currentCatalogTopic?.title,deskTheory?.title]);
 const theoryWidth=useLayoutWidth(THEORY_WIDTH);
 const practiceWidth=useLayoutWidth(PRACTICE_WIDTH);
 const paperDollLab=import.meta.env.DEV&&location.hash==='#paper-doll-lab'&&!!character.data.catalog;
 const documentTitle=buildPageTitle({loading,logged,paperDollLab,route,attempt:attempt as any,panel:visiblePanel as any,catalogTopic:currentCatalogTopic as any});
 useEffect(()=>{document.title=documentTitle;},[documentTitle]);
 const materialPlaceholder=<section className="empty card"><p>{materialLoading?'Загрузка материала…':'Не удалось открыть материал.'}</p>{!materialLoading&&<button onClick={()=>setMaterialRetry(value=>value+1)}>Повторить загрузку</button>}<button onClick={closeMaterial}>Вернуться</button></section>;
 if(loading)return <div className="loading">Crucible · загрузка…</div>;
 if(!logged)return <main className="login">
   <div className="brandmark" aria-hidden="true"><Emblem/></div><span className="eyebrow">Подготовка к магистратуре</span>
   <h1>Crucible</h1><p>Задачи по математике, теория и повторение<br/>по результатам вашей работы.</p>
   <form onSubmit={login}><label>Пароль владельца<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required autoFocus/></label><button className="primary" type="submit">Войти</button></form>
   {error&&<p role="alert" className="error">{error}</p>}<small>Локальный учебный профиль</small>
 </main>;
 if(paperDollLab)return <main className="main"><PaperDollLab items={character.data.catalog.items}/></main>;
 return <TheoryNotesContext.Provider value={theoryNotes}><TheoryCodeContext.Provider value={theoryCode}><StudyNavigation.Provider value={{material:readMaterial,problem:openProblemFromLink,lab:()=>{}}}><div data-ui="v4" className={'shell'+(heroPanel.pinned?' shell-pinned':'')+(focusMode?' study-focus':'') + (visiblePanel && ['practice','library','side-quests'].includes(page) ? ' shell-reading' : '') + (practiceEmbeddedNav ? ' shell-practice' : '')} style={{'--theory-width':theoryWidth.value+'px',...(practiceWidth.isCustom?{'--practice-width':practiceWidth.value+'px'}:{})} as React.CSSProperties}>
   <aside className="sidebar">
     <a className="brand" href="#" aria-label="Crucible — на главную" onClick={e=>{e.preventDefault();navigate('today');}}><div className="brandmark small" aria-hidden="true"><Emblem/></div><strong>Crucible<span>Математика</span></strong></a>
     <nav aria-label="Основная навигация">{[['today','today','Сегодня'],['practice','practice','Стол'],['contest','contest','Контест'],['library','library','Библиотека'],['review','questions','Разбор'],['character','character','Атлас героя'],['side-quests','sidequests','Сайд-квесты']].map(([id,icon,label])=><button key={id} aria-label={label} aria-current={page===id?'page':undefined} className={(page===id?'selected':'')+(id==='side-quests'?' nav-side-quest':'')} onClick={()=>navigate(id as Page)}><span className="nav-icon" aria-hidden="true"><Emblem name={icon}/></span><span className="nav-label">{label}</span>{id==='review'&&(questions.length+errorNotesList.filter(n=>n.status==='open').length)>0&&<small>{questions.length+errorNotesList.filter(n=>n.status==='open').length}</small>}{id==='contest'&&activeContest?.state==='running'&&<small>LIVE</small>}</button>)}</nav>
   </aside>
   <div className="body"><header className="topbar">{practiceEmbeddedNav?<nav className="desk-topbar-nav" aria-label="Навигация стола">
     <div className="desk-history-controls" ref={historyMenuRef}>
       <button type="button" className="desk-nav-btn" aria-label="Назад" title="Назад" disabled={!canGoBack} onClick={goBack}>←</button>
       <button type="button" className="desk-nav-btn" aria-label="Вперёд" title="Вперёд" disabled={!canGoForward} onClick={goForward}>→</button>
       <button type="button" className={'desk-nav-btn desk-history-toggle'+(historyMenuOpen?' is-open':'')} aria-label="История переходов" title="История переходов" aria-expanded={historyMenuOpen} aria-haspopup="menu" onClick={()=>setHistoryMenuOpen(open=>!open)}>▾</button>
       {historyMenuOpen&&<div className="desk-history-menu" role="menu" aria-label="История переходов">
         <div className="desk-history-header">История переходов</div>
         <div className="desk-history-list">
           {historyEntries.map((entry:NavHistoryEntry,idx:number)=>({entry,idx})).reverse().map(({entry,idx})=>{
             const desc=entry.label?{kind:entry.subtitle||'',label:entry.label}:describeNavRoute(entry.route,{attempt,catalog,panel:visiblePanel,deskTheory});
             const current=idx===historyIndex;
             return <button key={idx+':'+entry.href} type="button" role="menuitem" aria-current={current?'true':undefined} className={'desk-history-item'+(current?' is-current':'')} onClick={()=>{setHistoryMenuOpen(false);jumpTo(idx);}}>
               {desc.kind&&<span className="desk-history-kind">{desc.kind}</span>}
               <span className="desk-history-label"><MathText text={desc.label} inline/></span>
               {current&&<span className="desk-history-dot" aria-hidden="true">●</span>}
             </button>;
           })}
         </div>
       </div>}
     </div>
     <div className="desk-mode-tabs" role="tablist" aria-label="Переключение между задачей и теорией">
       <button type="button" role="tab" aria-selected={standaloneTheoryReading} disabled={!deskTheory&&!standaloneTheoryReading} title={!deskTheory&&!standaloneTheoryReading?'Откройте теорию из библиотеки или задачи':undefined} className={'desk-mode-tab'+(standaloneTheoryReading?' is-active':'')} onClick={switchDeskToTheory}>
         <ToolbarIcon name="theory"/>Теория
       </button>
       <button type="button" role="tab" aria-selected={!standaloneTheoryReading} className={'desk-mode-tab'+(!standaloneTheoryReading?' is-active':'')} onClick={switchDeskToTask}>
         <ToolbarIcon name="practice"/>Практика
       </button>
     </div>
     {(attempt||deskContextTitle)&&<span className="desk-tab-meta">
       {attempt?.problem.id}{attempt&&deskContextTitle&&' · '}{deskContextTitle&&<MathText text={deskContextTitle} inline/>}
     </span>}
   </nav>:<span>{inBank?'Банк задач':page==='practice'?'Стол':page==='contest'?'Симулятор контеста':page==='library'?'Учебные материалы':page==='side-quests'?'Боковой флигель · Сайд-квесты':page==='review'?'Разбор и история':page==='character'?'Белый Атлас':'План и повторения'}</span>}<div className="topbar-actions">{inPracticeTask&&!standaloneTheoryReading&&<WidthSlider compact className="practice-width-control" label="Ширина рабочего места" value={practiceWidth.value} min={PRACTICE_WIDTH.min} max={PRACTICE_WIDTH.max} step={PRACTICE_WIDTH.step} defaultValue={PRACTICE_WIDTH.defaultValue} isCustom={practiceWidth.isCustom} onChange={practiceWidth.setValue} onReset={practiceWidth.reset}/>}<button type="button" className="quiet topbar-search-btn" aria-label="Поиск ⌘K" onClick={()=>setPaletteOpen(true)}><ToolbarIcon name="search"/><span>Поиск</span><kbd>⌘K</kbd></button>{demoProfile&&<span className="demo-profile">Тестовый профиль · синтетические данные</span>}<HeroLauncher character={character} onOpen={heroPanel.launch}/></div></header>
   <main className={'main '+(page==='practice'?'practice-main':'')}>
     {error&&<div className="alert" role="alert">{error}<button onClick={()=>setError('')} aria-label="Закрыть ошибку">×</button></div>}
     {pendingCommand&&<div className="alert">Ответ на предыдущую команду не получен.<button onClick={()=>run(async()=>{await enqueue(retryPendingCommand);})}>Проверить повтором прежней команды</button></div>}
     {trackDialogOpen&&today&&<TrackDialog tracks={trackList} activeId={activeTrackId} problems={catalog?.problems||[]}
       sectionNames={sections} busy={trackSaving} onClose={()=>setTrackDialogOpen(false)} onSave={saveTrack}/>}
     {page==='today'&&<>
       <div className="page-heading today-page-heading"><div><span className="eyebrow">{new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}</span><h1>Сегодня</h1><p>Твой стол в Белом Атласе</p></div><div className="atlas-heading-actions">{trackButton}<button className="atlas-notes-trigger" onClick={()=>setEditSettings(!editSettings)}>Настройки</button></div></div>
       {trackChangedHint&&plan&&<div className="alert track-refresh-banner">
         <span>Трек изменён — план дня на сегодня ещё собран по прошлому треку.</span>
         <button type="button" disabled={busy} onClick={()=>run(async()=>{await send('learning/daily-plans','POST',{refresh:true,expected_revision:plan.revision});setTrackChangedHint(false);await load();})}>Пересобрать план дня</button>
       </div>}
       {editSettings&&today&&<section className="card settings">
         <ChoiceButtons label="Новых задач в день" value={String(dailyNewCount)} onChange={v=>setDailyNewCount(Number(v))} options={[1,2,3,4,5].map(n=>({value:String(n),label:String(n)}))}/>
         <ChoiceButtons label="Лимит повторений в плане" value={String(dailyReviewCap)} onChange={v=>setDailyReviewCap(Number(v))} options={[0,1,2,3,5,8].map(n=>({value:String(n),label:String(n)}))}/>
         <label>Учебный часовой пояс<input value={zone} onChange={e=>setZone(e.target.value)}/></label>
         <button onClick={()=>run(async()=>{
           await send('learning/settings','PATCH',{expected_revision:today.settings.revision,timezone:zone,daily_count:dailyNewCount,daily_new_count:dailyNewCount,daily_review_cap:dailyReviewCap});
           setEditSettings(false);
           await load();
         })}>Сохранить настройки</button>
         <p className="muted">Чтобы изменить сохранённый план, обновите его отдельно.</p>
         <details><summary>Почему эти задачи</summary>{plan?.items?.map((item:Obj)=><p key={item.id}>{item.id} · {item.reason}</p>)}</details>
         {[['rpg_visible','Показывать карточку героя'],['focus_mode','Фокус']].map(([key,label])=><label key={key}><input type="checkbox" checked={!!character.data.preferences?.preferences[key]} disabled={character.busy} onChange={e=>character.run(async()=>{await character.mutate('me/preferences','PATCH',{expected_revision:character.data.preferences.revision,...character.data.preferences.preferences,[key]:e.target.checked});await character.refresh();})}/>{label}</label>)}
         <button onClick={()=>run(async()=>{await api('practice/auth/logout','POST',{});localStorage.removeItem('crucible-character-command');setLogged(false);csrf='';})}>Выйти</button>
       </section>}
       <div className="dashboard"><section>
         <TodayStats
           history={history}
           progress={progress}
           plan={plan}
           completedTodayCount={completedTodayCount}
           summary={character.data.summary}
           timezone={plan?.timezone||zone||'Europe/Moscow'}
           dailyCheckinBanner={character.dailyCheckinBanner}
           onDismissCheckin={character.dismissDailyCheckin}
           onOpenAttempt={openAttempt}
         />
         {hasOpenAttempt&&<section className={`active-attempt-strip${attempt.state==='verifying'?' is-verifying':attempt.state==='paused'?' is-paused':' is-running'}`} aria-label="Текущая попытка">
           <div className="active-attempt-info">
             <span className="attempt-state-tag">{attempt.state==='verifying'?'На сверке':attempt.state==='paused'?'На паузе':'В работе'}</span>
             <strong className="attempt-title">{attempt.problem.id} · <MathText text={attempt.problem.title} inline/></strong>
           </div>
           <button type="button" className="attempt-resume-btn" disabled={busy} onClick={()=>start(attempt.problem)}>{verifying?'Завершить сверку →':'Продолжить →'}</button>
         </section>}
         <TodayPlan
           plan={plan}
           dataLoading={dataLoading}
           catalogAvailable={today?.catalog_available}
           completedIds={completedIds}
           completedTodayCount={completedTodayCount}
           hasOpenAttempt={hasOpenAttempt}
           busy={busy}
           sections={sections}
           displayReason={displayReason}
           onRefreshPlan={()=>run(async()=>{await send('learning/daily-plans','POST',{refresh:true,expected_revision:plan.revision});await load();})}
           onReload={()=>run(load)}
           onStart={start}
           onTakeExtra={takeExtra}
           handwriting={handwriting}
         />
       </section><aside className="right-column">
         {!heroPanel.pinned&&<CharacterDashboard character={character} onOpen={heroPanel.launch}/>}
         {(()=>{
           const completedRecent=history.filter(h=>h.state==='completed');
           const classify=(h:Obj)=>{
             const vs:string[]=Array.isArray(h.verdicts)?h.verdicts:[];
             const supp=h.effective_support||'closed_book';
             const allClean=vs.length>0&&vs.every(v=>v==='correct'||v==='independent');
             const allGood=vs.length>0&&vs.every(v=>['correct','minor_gap','independent','assisted'].includes(v));
             const anyPos=vs.some(v=>['correct','minor_gap','partial','independent','assisted'].includes(v));
             if(allClean&&supp!=='saw_solution')return {kind:'win',label:'чисто',glyph:'✓'};
             if(allGood&&supp!=='saw_solution')return {kind:'solid',label:supp==='with_hint'?'с подсказкой':'мелкий недочёт',glyph:'✓'};
             if(anyPos)return {kind:'partial',label:'частично',glyph:'~'};
             return {kind:'loss',label:vs.includes('reviewed')||supp==='saw_solution'?'разбор':'неверно',glyph:'✕'};
           };
           const form7=completedRecent.slice(0,7);
           const recent4=completedRecent.slice(0,4);
           return <section className="card recent-attempts-card" aria-label="Последние попытки">
             <div className="recent-card-head">
               <div><span className="eyebrow">Лента практики</span><h2>Последние попытки</h2></div>
               <button type="button" className="text-button recent-all-btn" onClick={()=>navigateRoute({page:'review',reviewTab:'history'})}>Все →</button>
             </div>
             {form7.length>0&&<div className="recent-form-strip" aria-label="Форма последних попыток">
               <small>Форма ({form7.length})</small>
               <div className="recent-form-dots">
                 {form7.map(h=>{const m=classify(h);return <span key={h.id} className={'fdot fdot-'+m.kind} title={`${h.problem_id} · ${m.label}`}>{m.glyph}</span>;})}
               </div>
             </div>}
             {recent4.length===0?<p className="muted recent-empty">Завершённых попыток пока нет — начните первую задачу из плана дня.</p>:
               <div className="recent-list">
                 {recent4.map(h=>{
                   const m=classify(h);
                   const mins=h.active_seconds>=60?` · ${Math.round(h.active_seconds/60)} мин`:'';
                   const dateStr=h.completed_at?new Date(h.completed_at).toLocaleDateString('ru-RU',{day:'numeric',month:'short'}).replace('.',''):'';
                   return <button type="button" key={h.id} className="recent-item" onClick={()=>openAttempt(h.id)}>
                     <span className={'recent-mark fdot fdot-'+m.kind} aria-hidden="true">{m.glyph}</span>
                     <span className="recent-text">
                       <strong>{h.problem_id} · <MathText text={h.title||h.problem_id} inline/></strong>
                       <span>{dateStr ? `${dateStr} · ` : ''}{m.label}{mins}</span>
                     </span>
                   </button>;
                 })}
               </div>}
             <div className="recent-foot">
               <span className={'sync-state '+(pending?'pending':'')}>{pending?'Повторения пересчитываются':progress?'Учтены факты до № '+progress.applied_practice_seq:'Нет связи с планировщиком'}</span>
               <button type="button" className="text-button recent-export-link" disabled={busy} onClick={()=>run(async()=>{const j=await send('reports/jobs','POST',{});setJob(j);})}>JSON</button>
             </div>
           </section>;
         })()}
         {job&&<div className="card"><p>Экспорт: {job.status==='ready'?'готов':job.status==='queued'?'в очереди':job.status}</p><button onClick={()=>run(async()=>{const j=await api('reports/jobs/'+(job.job_id||job.id));setJob({...j,job_id:job.job_id||job.id});if(j.status==='ready'){const data=await api('reports/jobs/'+(job.job_id||job.id)+'/artifact');const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='study-export.json';a.click();URL.revokeObjectURL(url);}})}>Проверить и скачать</button></div>}
       </aside></div>
     </>}
     {page==='practice'&&!inBank&&(standaloneTheoryReading?(visiblePanel?<TheoryReader material={visiblePanel as any} {...readerLocation} onClose={closeMaterial} closeLabel={route.atlasReturn?'К Своду':'К задаче'}/>:materialPlaceholder):routePending?<div className="loading">Загрузка попытки…</div>:!attempt||attemptUnavailable?<section className="empty card"><h1>Нет текущей попытки</h1><p>Выберите задачу из плана или материалов.</p><button className="primary" onClick={()=>navigate('today')}>Открыть план</button></section>:<Workspace key={attempt.id}
       embeddedNavigation={practiceEmbeddedNav} returnLabel={practiceReturnLabel} attempt={attempt} draft={draft} saveState={pendingCommand?'unknown':saveState} active={active} verifying={verifying} visible={visible} busy={busy} panel={visiblePanel} materialPending={route.material&&!visiblePanel?materialPlaceholder:null} readerLocation={readerLocation} pending={pending} skillState={attemptSkillState} verdicts={verdicts} effectiveSupport={effectiveSupport} overrideReason={overrideReason} adminPassword={adminPassword} errorTag={errorTag} errorRule={errorRule} resolvedErrorIds={resolvedErrorIds} solutionText={solutionText} nextHarder={nextHarder} nextDaily={nextDaily} beforeSummary={beforeSummary} afterSummary={character.data.summary} opResult={character.lastOperation} loadout={character.data.loadout} catalogItems={character.data.catalog?.items||[]} rpgVisible={character.data.preferences?.preferences?.rpg_visible!==false&&!focusMode} freshness={freshness} reflection={reflection} question={question} restore={restore}
       updatedTheory={updatedTheory} trackDigest={trackDigest} activeTrackBadge={activeTrack?.badge_label} onDraft={changeDraft} onSave={()=>enqueue(()=>persist())} onPause={()=>enqueue(()=>persist({state:attempt.state==='running'?'paused':'running'}))} onHelp={help} onCloseMaterial={closeMaterial} onSubmit={submitAttempt} onCheck={checkAttempt} onRunSamples={runCodeSamples} onLoadSolution={loadSolution}
       codeJudge={attempt.problem.answer_format==='code' ? {path:'practice/attempts/'+attempt.id,request:api,mutate:(suffix:string,body:Obj)=>mutateCodeJudge(attempt.id,suffix,body)} : undefined} onFinish={finish}
       handwriting={!attempt.assessment_context&&attempt.problem.pool==='train'?<Handwritten attempt={attempt} problem={attempt.problem} transport={handwriting}/>:null}
       onAbandon={()=>enqueue(async()=>{await persist({state:'abandoned'});await load();navigate('today');})} onToday={returnFromWorkspace}
       onVerdict={(id:string,value:string)=>setVerdicts({...verdicts,[id]:value})} onEffectiveSupport={setEffectiveSupport} onOverrideReason={setOverrideReason} onAdminPassword={setAdminPassword}
       onErrorTag={setErrorTag} onErrorRule={setErrorRule}
       onToggleResolvedError={(id:string)=>setResolvedErrorIds(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id])}
       onSetFreshnessAll={setFreshness} onFreshness={(key:string,value:boolean|null)=>setFreshness({...freshness,[key]:value})} onReflection={setReflection} onQuestion={setQuestion} onAddQuestion={addQuestion}
       onResolve={(q:Obj)=>run(async()=>{await send('practice/questions/'+q.id,'PATCH',{expected_revision:q.revision,status:'resolved'});receive(await api('practice/attempts/'+attempt.id));await load();})}
       onCorrect={(reason:string)=>run(async()=>{const a=aRef.current!;setBeforeSummary(character.data.summary?structuredClone(character.data.summary):null);const result=await send('practice/attempts/'+a.id+'/assessment','PATCH',completePayload(a,{reason}));receive(result);setAdminPassword('');if(result.character_operation_id)void character.wait(result.character_operation_id);if(errorNotesLoaded)void refreshErrorNotes();await load();})}
       onStartHarder={(problem:Obj)=>void start(problem)}
       onStartNext={()=>void startNextDaily()}
       onOpenInventory={(slot?:string)=>{if(slot)character.setSlot(slot);navigateRoute({page:'character',characterTab:'character'});}}
       onApprove={(id:string)=>run(async()=>{receive(await send('practice/proposals/'+id+'/approve','POST',{}));await load();})}
       onRestore={()=>{changeDraft(restore!.draft);setRestore(null);}} onKeepServer={()=>{localStorage.removeItem('crucible-emergency-'+attempt.id);setRestore(null);}}
     />)}
     {inBank&&<section className="problem-bank">
       <a className="atlas-back" href={routeHref({page:'library',atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic})}
         onClick={e=>activateRoute(e,{page:'library',atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic},next=>window.history.state?.fromAtlas?window.history.back():navigateRoute(next))}>← К Атласу</a>
       <h1 className="problem-bank-heading">{bankTopic?<MathText text={bankTopic.title} inline/>:'Банк задач'}</h1>
       {dataLoading?<p role="status">Загрузка задач…</p>:catalogError?<p role="status">Не удалось загрузить задачи. <button onClick={()=>run(load)}>Повторить загрузку</button></p>:
         route.atlasTopic&&!bankTopic?<p>Тема недоступна.</p>:<ProblemBank
           problems={topicProblems(bankTopic,catalog?.problems||[])} busy={busy} query={libraryQuery} section={librarySection}
           onQuery={setLibraryQuery} onSection={setLibrarySection} onPreview={p=>previewProblem(catalogProblem(p))} onStart={p=>start(catalogProblem(p))}/>}
     </section>}
     {page==='contest'&&<ContestWorkspace key={viewedContest?.id||'contest-list'}
       catalog={catalog}
       activeTrack={activeTrack}
       contests={contestsList}
       viewedContest={viewedContest}
       busy={busy}
       sections={sections}
       onSelectContest={contestId=>{setSelectedContest(contestId?contestsList.find(item=>item.id===contestId)||null:null);go({page:'contest',contestId});}}
       onStartContest={async payload=>{await run(async()=>{const created=await send('practice/contests','POST',payload);setActiveContest(created);setSelectedContest(created);go({page:'contest',contestId:created.id});});}}
       onSaveAnswer={async(contest,patch)=>{
         try{
           const updated=await send('practice/contests/'+contest.id,'PATCH',{expected_revision:contest.revision,...patch});
           setActiveContest(updated);
           return updated;
         }catch(error){
           if((error as any).status===409)await refreshContests(routeRef.current.contestId);
           throw error;
         }finally{setPendingCommand(unknownCommand());}
       }}
       onSampleRun={async(contest,problemId,code)=>{await run(async()=>{const res=await send('practice/contests/'+contest.id+'/sample-run','POST',{expected_revision:contest.revision,problem_id:problemId,code});setActiveContest(res.contest);});}}
       onFinishContest={async(contest,record)=>{await run(async()=>{
         const finished=await send('practice/contests/'+contest.id+'/finish','POST',{expected_revision:contest.revision,record_to_learning:record});
         setActiveContest(null);
         setSelectedContest(finished);
         go({page:'contest',contestId:finished.id});
         window.scrollTo({top:0});
         await load();
       });}}
       onAbandonContest={async contest=>{await run(async()=>{
         await send('practice/contests/'+contest.id+'/abandon','POST',{expected_revision:contest.revision});
         setActiveContest(null);
         setSelectedContest(null);
         go({page:'contest'});
       });}}
       onLoadSolution={async(contestId,problemId,signal)=>{
         const result=await api('practice/contests/'+contestId+'/problems/'+encodeURIComponent(problemId)+'/solution','GET',undefined,signal);
         return result.text;
       }}
       onSaveReview={async(contest,problemId,review)=>{
         try{
           const updated=await send('practice/contests/'+contest.id+'/problems/'+encodeURIComponent(problemId)+'/self-review','PATCH',{expected_revision:contest.revision,...review});
           setSelectedContest(current=>current?.id===updated.id?updated:current);
           setContestsList(current=>current.map(item=>item.id===updated.id?updated:item));
         }catch(error){
           if((error as any).status===409)await refreshContests(routeRef.current.contestId);
           throw error;
         }finally{setPendingCommand(unknownCommand());}
       }}
       onOpenAttempt={openAttempt}
     />}
     {page==='library'&&(route.material?(visiblePanel?<TheoryReader material={visiblePanel as any} {...readerLocation} onClose={closeMaterial} closeLabel={route.atlasDiscipline?'К Своду':'К материалам'}/>:materialPlaceholder):<>
       <LibraryAtlas catalog={catalog as any} loading={dataLoading} catalogError={catalogError} route={route} skills={progress?.skills||null} progressPending={pending} activeTrack={activeTrack} trackButton={trackButton} attempt={attempt as any}
         character={character} notes={theoryNotes} onHero={heroPanel.launch} onNavigate={navigateFromAtlas} onOpen={openAtlasLeaf} onRetry={()=>run(load)}
         onSearch={()=>{const search=searchDetails.current;if(search){search.open=true;search.scrollIntoView({block:'start'});search.querySelector('input')?.focus();}}}/>
       {!route.notes&&<>
         <details className="atlas-catalog" ref={searchDetails}><summary>Поиск по всем материалам и задачам</summary>
         <ProblemBank problems={topicProblems(undefined,catalog?.problems||[])} busy={busy} query={libraryQuery} section={librarySection}
           onQuery={setLibraryQuery} onSection={setLibrarySection} onPreview={p=>previewProblem(catalogProblem(p))} onStart={p=>start(catalogProblem(p))}>
           <div className="topic-grid">{sortMaterials((catalog?.topics||[]).filter((t:Obj)=>!isSideQuestTopic(t))).filter((t:Obj)=>[t.id,t.title,...(t.skill_ids||[])].join(' ').toLowerCase().includes(libraryQuery.toLowerCase())).map((t:Obj)=><section className="card" key={t.id}><h2><MathText text={t.title} inline/></h2><button onClick={()=>readMaterial(t.id)}>Открыть трактат →</button></section>)}</div>
           <h2>Задачи</h2>
         </ProblemBank>
         </details>
         {catalog&&<ExtensionBank key={catalog.content_release_id} releaseId={catalog.content_release_id}
           busy={busy} onPreview={previewProblem} onStart={start}/>}
       </>}
     </>)}
     {page==='side-quests'&&(route.material?(visiblePanel?<TheoryReader material={visiblePanel as any} {...readerLocation} onClose={closeMaterial} closeLabel="К сайд-квестам"/>:materialPlaceholder):<SideQuests catalog={catalog as any} loading={dataLoading} catalogError={catalogError} route={route} notes={theoryNotes} onNavigate={navigateFromSideQuests} onRetry={()=>run(load)} onSearch={()=>setPaletteOpen(true)}/>)}
     {page==='review'&&(()=>{
       const tab=route.reviewTab||'errors';
       const completedHistory=history.filter(h=>h.state==='completed'&&(!route.section||h.section===route.section));
       return <>
         <ChoiceButtons
           label="Раздел разбора"
           value={tab}
           onChange={nextTab=>go({page:'review',reviewTab:nextTab as any,section:route.section,status:route.status},true)}
           options={[
             {value:'errors',label:`Журнал ошибок${errorNotesList.filter(n=>n.status==='open').length?` (${errorNotesList.filter(n=>n.status==='open').length})`:''}`},
             {value:'questions',label:`Вопросы${questions.length?` (${questions.length})`:''}`},
             {value:'history',label:`История попыток (${history.filter(h=>h.state==='completed').length})`},
           ]}
         />
         {tab==='errors'&&<ErrorLog
           notes={errorNotesList}
           summary={errorSummary}
           loading={errorNotesLoading}
           busy={busy}
           section={route.section||''}
           status={route.status||'open'}
           sections={sections}
           onSection={section=>go({...route,section},true)}
           onStatus={status=>go({...route,status},true)}
           onOpenAttempt={openAttempt}
           onUpdate={async(note,patch)=>{await run(async()=>{const updated=await send('practice/error-notes/'+encodeURIComponent(note.id),'PATCH',{expected_revision:note.revision,...patch});setErrorNotesList(prev=>prev.map(item=>item.id===updated.id?updated:item));void refreshErrorNotes();});}}
         />}
         {tab==='questions'&&<>
           <div className="page-heading"><div><h1>Вопросы по задачам</h1><p>Вопросы связаны с попытками. После разбора их можно закрыть вручную.</p></div></div>
           {questions.length===0?<section className="card empty">Открытых вопросов нет.</section>:questions.map(q=><section className="card question" key={q.id}><MathText text={q.text}/><button onClick={()=>openAttempt(q.attempt_id)}>Открыть попытку →</button></section>)}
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
                   return <button className={'match-row match-'+m.kind} key={h.id} onClick={()=>openAttempt(h.id)}>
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
     })()}
     {page==='character'&&<>
       <ChoiceButtons
         label="Атлас героя"
         value={route.characterTab||'character'}
         onChange={nextTab=>go({page:'character',characterTab:nextTab as any},true)}
         options={[
           {value:'character',label:'Персонаж'},
           {value:'path',label:'Путь'},
           {value:'collection',label:'Коллекция'},
         ]}
       />
       <CharacterScreen character={character} page={route.characterTab||'character'}/>
     </>}
     <CommandPalette
       open={paletteOpen}
       onClose={()=>setPaletteOpen(false)}
       problems={catalog?.problems||[]}
       topics={catalog?.topics||[]}
       theoryNotes={theoryNotesList}
       errorNotes={errorNotesList}
       onOpenProblem={p=>previewProblem(catalogProblem(p))}
       onOpenTopic={t=>readMaterial(t.id)}
       onOpenTheoryNote={n=>openTheoryOnDesk({page:'practice',topicId:n.topic_id,material:n.material_kind,releaseId:n.content_release_id||catalog?.content_release_id,chapter:n.chapter_index,noteId:n.id})}
       onOpenAttempt={openAttempt}
     />
     <dialog ref={problemDialogRef} className="confirm-dialog" aria-labelledby="problem-dialog-title"
       onCancel={event=>{event.preventDefault();setProblemDialog(null);}}>
       <header className="dialog-heading">
         <h2 id="problem-dialog-title">{problemDialog?.kind==='conflict'?'Уже есть активная попытка':
           problemDialog&&<>{problemDialog.problem.id} · <MathText text={problemDialog.problem.title} inline/></>}</h2>
         <button ref={dialogClose} autoFocus className="dialog-close" aria-label="Закрыть окно" onClick={()=>setProblemDialog(null)}>×</button>
       </header>
       {problemDialog?.kind==='preview'&&<>
         <ProblemPreview
           key={problemDialog.problem.id+':'+problemDialog.problem.content_release_id}
           problemId={problemDialog.problem.id} releaseId={problemDialog.problem.content_release_id} pool={problemDialog.problem.pool}/>
         <div className="button-row dialog-actions">
           <button className="primary" disabled={busy} onClick={()=>{const target=problemDialog.problem;setProblemDialog(null);void start(target);}}>
             {active&&attempt?.problem.id===problemDialog.problem.id?'Продолжить попытку →':'Начать попытку →'}
           </button>
         </div>
       </>}
       {problemDialog?.kind==='conflict'&&<>
         <p>Чтобы начать {problemDialog.problem.id}, сначала завершите или прервите {attempt?.problem.id} в её рабочем месте.</p>
         <div className="button-row">
           <button onClick={()=>previewProblem(problemDialog.problem)}>Посмотреть задачу</button>
           <button onClick={()=>{setProblemDialog(null);rememberAtlasPosition();attempt&&go({page:'practice',attemptId:attempt.id,...atlasContext()});}}>Вернуться к попытке</button>
         </div>
       </>}
     </dialog>
     <div className="reward-announcement" role="status" aria-live="polite">
       {character.message&&<p className="reward-summary-line">{character.message}</p>}
       {character.recentRewards.length>0&&<div className="reward-toast-list">{character.recentRewards.map((item:Obj)=><article className="reward-toast-card" key={item.id}>
         {item.icon_path&&<img className="reward-toast-thumb" src={item.icon_path} alt=""/>}
         <div className="reward-toast-body"><small>Получен новый предмет · не надет автоматически</small><strong>{item.name}</strong><span>{item.requirement_text}</span></div>
         <div className="reward-toast-actions">{item.slot&&<button className="text-button" onClick={()=>{character.setSlot(item.slot);navigate('character');character.dismissRewards();}}>Открыть в инвентаре →</button>}<button aria-label="Скрыть уведомление о награде" onClick={character.dismissRewards}>×</button></div>
       </article>)}</div>}
     </div>
     <footer><span>Crucible</span><span>Подготовка к магистратуре · треки и контесты</span></footer>
   </main></div>
 </div><nav className="mobile-nav" aria-label="Мобильная навигация">{[['today','Сегодня'],['practice','Стол'],['contest','Контест'],['library','Библиотека'],['review','Разбор']].map(([id,label])=><button key={id} aria-current={page===id?'page':undefined} onClick={()=>navigate(id as Page)}>{label}</button>)}<button aria-expanded={moreOpen} onClick={()=>setMoreOpen(!moreOpen)}>Ещё</button></nav>{moreOpen&&<section className="more-sheet" aria-label="Остальные экраны"><button onClick={()=>setMoreOpen(false)}>Закрыть</button><button onClick={()=>{setMoreOpen(false);setPaletteOpen(true);}}>Поиск ⌘K</button><button onClick={()=>{setMoreOpen(false);navigate('side-quests');}}>Сайд-квесты</button><button onClick={()=>{setMoreOpen(false);navigate('character');}}>Атлас героя</button><button onClick={()=>{setMoreOpen(false);navigateRoute({page:'review',reviewTab:'history'});}}>История попыток</button></section>}<CharacterDock character={character} panel={heroPanel}/></StudyNavigation.Provider></TheoryCodeContext.Provider></TheoryNotesContext.Provider>;
}
createRoot(document.getElementById('root')!).render(<App/>);
