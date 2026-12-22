import {ToolbarIcon} from './ToolbarIcon';
import React, {useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react';
import 'katex/dist/katex.min.css';
import './study-structure.css';
import './crucible-ui-v4.css';
import './theory-notes.css';
import './interactive-theory.css';
import './sun-moon.css';
import './crucible-v8.css';
import './discipline-theme.css';
import {SheetHead} from './SheetHead';
import './reader-chrome.css';
import {MathText} from './MarkdownView';
import {Workspace, deriveObservedSupport} from './Workspace';
import {useDismissableMenu, useModalDialog} from './useUiEffects';
import {TodayPlan} from './TodayPlan';
import {TheoryReader} from './TheoryReader';
import {StudyNavigation, parseTheoryReference} from './StudyNavigation';
import type {TheoryKind} from './StudyNavigation';
import {activateRoute, rememberAtlasReturn, routeHref, materialRouteKey, openedMaterial, rememberOpenedMaterial, useBrowserNavigation} from './BrowserNavigation';
import type {NavHistoryEntry, Page, Route} from './BrowserNavigation';
import {buildPageTitle} from './PageTitle';
import {classifyAttempt, isSolved} from './attemptOutcome';
import {isEngaged, useReadingTimer} from './focusTime';
import {useTodayStats,TodayHud,TodayRhythm} from './TodayStats';
import {TodayBanner} from './TodayBanner';
import type {BannerTask} from './TodayBanner';
import {Emblem} from './Emblem';
import { CrucibleSigil } from './CrucibleSigil';
import {ErrorNotice, SheetSkeleton, Toaster} from './Feedback';
import {LibraryAtlas} from './LibraryAtlas';
import {
  atlasDisciplines,
  findAtlasLocation,
  requestAtlasBeacon,
  materialDiscipline,
  materialProblems,
  nextOrderedMaterial,
  topicProblems,
  rememberAtlasReading,
} from './LibraryAtlasModel';
import {prefetchEditors} from './LazyModules';
import type {EmbeddedProblemTarget} from './TheoryProblemPanel';
import {installLatexCopyHandler} from './latexCopy';
import {PRACTICE_WIDTH, THEORY_WIDTH, WidthSlider, useLayoutWidth, useSheetWidth} from './WidthControl';
import {disciplineBySection} from './disciplines';
import {api, fetchProblemStatement, send, unknownCommand} from './api';
import type {ApiError} from './api';
import type {Attempt, AttemptHistoryItem, Catalog, CatalogProblem, JsonRecord, MaterialPanel, PracticeAttemptsResponse, PracticeCurrentResponse, TodayResponse} from './domainTypes';
import {displayReason, sections} from './studyLabels';
import type {ErrorTagId} from './studyLabels';
import {ProblemBank, ProblemPreview} from './ProblemBank';
import {describeNavRoute, isVisible, readDeskMode, readDeskTheory, subscribeVisibility, writeDeskMode, writeDeskTheory} from './deskState';
import type {DeskTheoryState} from './deskState';
import {dismissBootSplash} from './splash';
import {bankScene, deskScene, libraryScene, todayScene, treatiseScene} from './lib/motion/scenes';
import {replayScreenMotion, useMotionInteractions, useScreenHasMotion, useScreenMotion} from './lib/motion/useScreenMotion';
import './mobile.css';



installLatexCopyHandler();

function formatMaterialLoadError(err:unknown):string{
 const status=(err as ApiError|undefined)?.status;
 const msg=err instanceof Error?err.message.trim():'';
 if(status===404||/^not found$/i.test(msg))return 'Материал не найден в этом выпуске.';
 if(status===403)return 'Нет доступа к этому материалу.';
 if(status!==undefined&&status>=500)return 'Сервис материалов временно недоступен. Попробуйте позже.';
 if(msg&&/[А-Яа-яЁё]/.test(msg))return msg;
 return 'Не удалось открыть материал. Проверьте подключение и попробуйте снова.';
}

/** Опубликованные конспекты по (тема, вид, релиз): текст релиза неизменен. Держим последние, чтобы не копить память. */
const publicMaterialCache=new Map<string,MaterialPanel>();
function rememberPublicMaterial(key:string,material:MaterialPanel){
 publicMaterialCache.delete(key);
 publicMaterialCache.set(key,material);
 while(publicMaterialCache.size>24)publicMaterialCache.delete(publicMaterialCache.keys().next().value!);
}

export default function App({onLogout}:{onLogout:()=>void}){
 const visible=useSyncExternalStore(subscribeVisibility,isVisible);
 const {
  route,go,canGoBack,canGoForward,goBack,goForward,jumpTo,historyEntries,historyIndex,updateCurrentEntry,
 }=useBrowserNavigation(),page=route.page,locationKey=materialRouteKey(route);
 const routeRef=useRef(route);routeRef.current=route;
 const libraryQuery=route.query||'',librarySection=route.section||'';
 const atlasHelpPending=useRef(false);
 const inBank=page==='practice'&&route.bank&&!route.attemptId;
 const setLibraryQuery=(query:string)=>go({...route,query},true),setLibrarySection=(section:string)=>go({...route,section},true);
 const [attemptLoading,setAttemptLoading]=useState(false),[materialLoading,setMaterialLoading]=useState(false),[materialRetry,setMaterialRetry]=useState(0),[materialError,setMaterialError]=useState('');
 const [attemptError,setAttemptError]=useState(false);
 const [catalogLoading,setCatalogLoading]=useState(true);
 const [dataLoading,setDataLoading]=useState(true),[catalogError,setCatalogError]=useState(false);
 const [problemDialog,setProblemDialog]=useState<{kind:'preview'|'conflict';problem:CatalogProblem}|null>(null);
 const {dialogRef:problemDialogRef,closeRef:dialogClose}=useModalDialog(problemDialog),loadGeneration=useRef<Partial<Record<LoadPart,number>>>({});
 useEffect(()=>setProblemDialog(null),[routeHref(route)]);
 const [error,setError]=useState('');
 // Повтор доступен только для той ошибки, которую вернула именно эта работа.
 // Смена раздела идёт уровнем «Переход» системы «Тление» (lib/motion/transition.ts, вызывается из навигации).
 const [errorRetry,setErrorRetry]=useState<{message:string;work:()=>Promise<void>}|null>(null);
 const [catalog,setCatalog]=useState<Catalog|null>(null),[today,setToday]=useState<TodayResponse|null>(null),[history,setHistory]=useState<AttemptHistoryItem[]>([]);
 useEffect(()=>{
  // Теория читается на Столе. Адреса /materials/… (Cmd+клик, закладки) открывают тот же Стол.
  if(route.page!=='library'||!route.topicId||(route.material!=='core'&&route.material!=='theory'))return;
  let material=route.material;
  // /materials/<тема> без ?part= значит «основной материал»: у тем только с теорией (АСД, ML) это theory — ждём каталог, чтобы не запросить несуществующую часть.
  if(material==='core'&&!new URLSearchParams(window.location.search).get('part')){
   if(!catalog)return;
   const t=catalog.topics.find(x=>x.id===route.topicId);
   if(t&&!t.materials?.core&&t.materials?.theory)material='theory';
  }
  go({page:'practice',attemptId:aRef.current?.id,topicId:route.topicId,material,releaseId:route.releaseId,anchor:route.anchor,chapter:route.chapter,laboratory:route.laboratory,noteId:route.noteId,atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic,standaloneTheory:true,from:route.page},true);
 },[route.page,route.topicId,route.material,catalog]);
 const [attempt,setAttempt]=useState<Attempt|null>(null),[draft,setDraft]=useState(''),[saveState,setSaveState]=useState('saved'),[busy,setBusy]=useState(false),[panel,setPanel]=useState<MaterialPanel|null>(null),[verdicts,setVerdicts]=useState<Record<string,string>>({}),[effectiveSupport,setEffectiveSupport]=useState('closed_book'),[errorTag,setErrorTag]=useState<ErrorTagId|null>(null),[errorRule,setErrorRule]=useState(''),[solutionText,setSolutionText]=useState(''),[reflection,setReflection]=useState(''),[pendingCommand,setPendingCommand]=useState(unknownCommand);
 const [deskTheory,setDeskTheory]=useState<DeskTheoryState|null>(readDeskTheory);
 const [deskLastMode,setDeskLastMode]=useState<'task'|'theory'>(readDeskMode);
 const {open:historyMenuOpen,setOpen:setHistoryMenuOpen,ref:historyMenuRef}=useDismissableMenu<HTMLDivElement>(routeHref(route));
 const [freshness,setFreshness]=useState<Record<string,boolean|null>>({statement_seen_before_attempt:null,solution_seen_before_attempt:null,worked_example_seen_before_attempt:null});
 const [restore,setRestore]=useState<{draft:string;revision?:number}|null>(null),[zone,setZone]=useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
 const aRef=useRef<Attempt|null>(null),draftAttempt=useRef<string|null>(null),savedDraft=useRef(''),draftRef=useRef(''),chain=useRef(Promise.resolve(true)),autoSolutionRef=useRef<string|null>(null),resolvedMaterialRef=useRef<{key:string;data:MaterialPanel}|null>(null);
 function cacheSolution(attemptId:string,text:string){
  setSolutionText(text);
  try{if(text)sessionStorage.setItem('crucible-verify-solution:'+attemptId,text);}catch{}
 }
 const historyRef=useRef<AttemptHistoryItem[]>([]);historyRef.current=history;
 /** Предвыбор «новизны»: сохранённый ответ; иначе первая попытка по задаче — «новая», повтор — «уже видел». */
 function defaultFreshness(a:Attempt):Record<string,boolean|null>{
  const saved=a.freshness;
  if(saved&&Object.values(saved).some(v=>v!==null&&v!==undefined))return saved;
  const repeat=historyRef.current.some(h=>h.problem_id===a.problem.id&&h.id!==a.id);
  return repeat
   ?{statement_seen_before_attempt:true,solution_seen_before_attempt:null,worked_example_seen_before_attempt:null}
   :{statement_seen_before_attempt:false,solution_seen_before_attempt:false,worked_example_seen_before_attempt:false};
 }
 function receive(a:Attempt|null,open=false){
  const prevId=aRef.current?.id;
  aRef.current=a;setAttempt(a);
  if(a?.id!==prevId){
   let cached='';
   try{if(a?.id)cached=sessionStorage.getItem('crucible-verify-solution:'+a.id)||'';}catch{}
   setSolutionText(cached);
  }
  if(open&&a){
   const nextDraft=a.draft||'';
   draftAttempt.current=a.id;setDraft(nextDraft);draftRef.current=nextDraft;savedDraft.current=nextDraft;
   const obs=a.observed_support||deriveObservedSupport(a.help);
   const eff=a.effective_support||obs;
   setEffectiveSupport(eff);
   setErrorTag(a.error_tag||null);
   setErrorRule(a.error_rule||'');
   setVerdicts(Object.fromEntries(a.problem.parts.map(p=>{
    const saved=a.part_outcomes?.find(x=>x.part_id===p.id);
    const reviewed=eff==='saw_solution';
    return [p.id,saved?.verdict||(reviewed?'reviewed':'correct')];
   })));
   setFreshness(defaultFreshness(a));
   setReflection(a.reflection||'');setSaveState('saved');setRestore(null);
   const old=localStorage.getItem('crucible-emergency-'+a.id);if(old){const d=JSON.parse(old);if(d.draft!==a.draft)setRestore(d);}
  }
 }
 function enqueue(work:()=>Promise<void>){chain.current=chain.current.then(async()=>{try{await work();return true;}catch(e){setError((e as Error).message);setSaveState('error');setPendingCommand(unknownCommand());return false;}});return chain.current;}

 // Что перечитывать после действия: полный load() — только при входе; после команд — лишь затронутые части.
 type LoadPart='current'|'today'|'catalog'|'history';
 const LOAD_PARTS:LoadPart[]=['current','today','catalog','history'];
 const LOAD_LABELS:Record<LoadPart,string>={current:'попытки',today:'план',catalog:'материалы',history:'история'};
 async function load(parts:LoadPart[]=LOAD_PARTS){
  const full=parts.length===LOAD_PARTS.length;
  if(full)setDataLoading(true);
  if(full&&routeRef.current.page==='today'){
   // История определяет выполненные пункты плана и следующую задачу.
   const primary=load(['current','today','history']);
   void load(['catalog']);
   await primary;
   setDataLoading(false);
   return;
  }
  // Обновление одной секции не отменяет ответы остальных.
  if(parts.includes('catalog'))setCatalogLoading(true);
  const versions=loadGeneration.current;
  const generation={...versions};
  for(const part of parts)generation[part]=versions[part]=(versions[part]??0)+1;
  const request:Record<LoadPart,()=>Promise<unknown>>={current:()=>api<PracticeCurrentResponse>('practice/current'),today:()=>api<TodayResponse>('learning/today'),catalog:()=>api<Catalog>('content/catalog'),history:()=>api<PracticeAttemptsResponse>('practice/attempts')};
  const settled=await Promise.allSettled(parts.map(part=>request[part]()));
  const results=Object.fromEntries(parts.map((part,i)=>[part,settled[i]] as const).filter(([part])=>generation[part]===versions[part])) as Partial<Record<LoadPart,PromiseSettledResult<unknown>>>;
  const current=results.current as PromiseSettledResult<PracticeCurrentResponse>|undefined,todayResult=results.today as PromiseSettledResult<TodayResponse>|undefined,catalogResult=results.catalog as PromiseSettledResult<Catalog>|undefined,historyResult=results.history as PromiseSettledResult<PracticeAttemptsResponse>|undefined;
  if(current?.status==='fulfilled'){const value=current.value.attempt,wanted=routeRef.current;if((wanted.page!=='practice'||!wanted.attemptId||wanted.attemptId===value?.id)&&(!aRef.current||aRef.current.state!=='completed'))receive(value);}
  if(todayResult?.status==='fulfilled')if(generation.today===versions.today){setToday(todayResult.value);setZone(todayResult.value.settings.timezone);}
  if(catalogResult&&generation.catalog===versions.catalog){setCatalogLoading(false);setCatalogError(catalogResult.status==='rejected');if(catalogResult.status==='fulfilled')setCatalog(catalogResult.value);}
  if(generation.history===versions.history&&historyResult?.status==='fulfilled')setHistory(historyResult.value.attempts);
  const missing=parts.filter(part=>results[part]?.status==='rejected').map(part=>LOAD_LABELS[part]);
  if(full)setDataLoading(false);
  if(missing.length)setError('Временно недоступны: '+missing.join(', ')+'. Сохранение текущей попытки не требует планировщика.');
 }
 useEffect(()=>{void load();},[]);
 useEffect(()=>{
  if(!attempt||attempt.state!=='verifying'||solutionText)return;
  let cached='';
  try{cached=sessionStorage.getItem('crucible-verify-solution:'+attempt.id)||'';}catch{}
  if(cached){setSolutionText(cached);return;}
  if(autoSolutionRef.current===attempt.id)return;
  autoSolutionRef.current=attempt.id;
  void loadSolution();
 },[attempt?.id,attempt?.state,solutionText]);
 useEffect(()=>{
  if(page!=='practice'||!route.attemptId)return;
  if(aRef.current?.id===route.attemptId&&draftAttempt.current===route.attemptId)return;
  let cancelled=false;setAttemptLoading(true);setAttemptError(false);
  api('practice/attempts/'+encodeURIComponent(route.attemptId)).then(a=>{if(!cancelled)receive(a,true);}).catch(e=>{if(!cancelled){setError(e.message);setAttemptError(true);}}).finally(()=>{if(!cancelled)setAttemptLoading(false);});
  return()=>{cancelled=true;setAttemptLoading(false);};
 },[page,route.attemptId]);
 useEffect(()=>{if(page==='practice'&&!route.bank&&!route.attemptId&&!route.material&&attempt)go({...route,attemptId:attempt.id},true);},[page,route.bank,route.attemptId,route.material,attempt?.id]);
 useEffect(()=>{
  if(!locationKey){setPanel(null);setMaterialLoading(false);setMaterialError('');return;}
  const current=routeRef.current;
  if(current.page==='practice'&&current.attemptId&&(!attempt||attempt.id!==current.attemptId||draftAttempt.current!==current.attemptId))return;
  let cancelled=false;
  const cached=current.page==='practice'?openedMaterial(locationKey):null;
  if(cached){setPanel({...cached,locationKey});setMaterialLoading(false);setMaterialError('');return;}
  if(resolvedMaterialRef.current?.key===locationKey){const data=resolvedMaterialRef.current.data;resolvedMaterialRef.current=null;setPanel({...data,locationKey});setMaterialLoading(false);setMaterialError('');return;}
  // /materials/… сразу уходит на Стол (эффект выше): грузить здесь — лишний запрос, а для тем без core ещё и ложная ошибка.
  if(current.page==='library'&&current.topicId)return;
  const publicMaterial=current.material==='core'||current.material==='theory';
  if(!publicMaterial){setPanel({kind:'help',title:'Материал к попытке',text:'Этот материал нужно открыть из рабочего места задачи.',locationKey});setMaterialLoading(false);setMaterialError('');return;}
  const release=current.releaseId||(current.page==='practice'&&attempt?attempt.problem.content_release_id:catalog?.content_release_id),topic=current.topicId||attempt?.problem.topic_id;
  if(!release||!topic)return;
  if(current.page==='practice'&&attempt&&isAttemptMaterial(topic)&&attempt.state!=='completed'&&!attempt.help?.some(h=>h.kind===current.material&&!h.retracted)){
   setPanel({kind:'help',title:'Материал к попытке',text:'Откройте конспект через «Помощь и материалы», чтобы чтение было учтено в попытке.',locationKey});setMaterialError('');return;
  }
  const materialKey=topic+'|'+current.material+'|'+release;
  const accept=(result:MaterialPanel)=>{
   const resolvedRoute=current.releaseId?routeRef.current:{...routeRef.current,releaseId:release};
   const resolvedKey=materialRouteKey(resolvedRoute);
   const materialData={...result,id:result.id||topic,section:result.section||current.material,kind:current.material};
   if(!current.releaseId)resolvedMaterialRef.current={key:resolvedKey,data:materialData};
   setPanel({...materialData,locationKey:current.releaseId?locationKey:resolvedKey});
   if((current.page==='library'||current.page==='practice')&&(current.material==='core'||current.material==='theory'))rememberAtlasReading(release,topic,current.material!,current.chapter);
   if(!current.releaseId)go(resolvedRoute,true);
  };
  // Материал адресован релизом и не меняется: повторный вход на Стол не ждёт сеть и не показывает скелет,
  // поэтому смена листа идёт так же быстро, как между Библиотекой и Разбором.
  const known=publicMaterialCache.get(materialKey);
  if(known){accept(known);setMaterialLoading(false);setMaterialError('');return;}
  setMaterialLoading(true);setMaterialError('');setPanel(null);
  api('content/topics/'+encodeURIComponent(topic)+'/'+current.material+'?release_id='+encodeURIComponent(release)).then(result=>{
   if(cancelled)return;
   rememberPublicMaterial(materialKey,result);
   accept(result);
  }).catch(e=>{if(!cancelled)setMaterialError(formatMaterialLoadError(e));}).finally(()=>{if(!cancelled)setMaterialLoading(false);});
  return()=>{cancelled=true;};
 },[locationKey,catalog?.content_release_id,attempt?.id,attemptLoading,materialRetry]);
 async function persist(extra:JsonRecord={}){const a=aRef.current;if(!a||draftAttempt.current!==a.id||!['running','paused'].includes(a.state))return;setSaveState('saving');const text=draftRef.current;const result=await send<JsonRecord,Attempt>('practice/attempts/'+a.id,'PATCH',{expected_revision:a.revision,draft:text,...extra});receive(result);setPendingCommand(unknownCommand());savedDraft.current=text;setSaveState(draftRef.current===text?'saved':'unsaved');if(draftRef.current===text)localStorage.removeItem('crucible-emergency-'+a.id);}
 useEffect(()=>{if(!attempt||draft===savedDraft.current)return;setSaveState('unsaved');const id=setTimeout(()=>enqueue(()=>persist()),1200);return()=>clearTimeout(id);},[draft]);
 useEffect(()=>{if(attempt?.state!=='running')return;const id=setInterval(()=>{// Сердцебиение попытки — только пока человек за столом: без действий дольше 5 минут таймер не тикает.
  if(aRef.current?.state==='running'&&isEngaged())enqueue(()=>persist());},20000);return()=>clearInterval(id);},[attempt?.state]);
 async function run(work:()=>Promise<void>){setError('');setErrorRetry(null);setBusy(true);try{await work();}catch(e){const message=(e as Error).message;setError(message);setErrorRetry({message,work});}finally{setBusy(false);setPendingCommand(unknownCommand());}}
 function atlasContext(){return {atlasDiscipline:routeRef.current.atlasDiscipline,atlasTopic:routeRef.current.atlasTopic,bank:routeRef.current.bank};}
 function rememberAtlasPosition(){if(page==='library')rememberAtlasReturn();}
 function problemRelease(p:CatalogProblem){return p.content_release_id||catalog?.content_release_id;}
 function catalogProblem(p:CatalogProblem){return {...p,content_release_id:catalog?.content_release_id};}
 function previewProblem(p:CatalogProblem){setProblemDialog({kind:'preview',problem:{...p,content_release_id:problemRelease(p)}});}
 async function start(p:CatalogProblem){await run(async()=>{await chain.current;if(aRef.current&&['running','paused','verifying'].includes(aRef.current.state)){if(aRef.current.problem.id!==p.id){setProblemDialog({kind:'conflict',problem:p});return;}if(aRef.current.state!=='verifying'&&!await enqueue(()=>persist()))return;rememberAtlasPosition();receive(aRef.current,true);go({page:'practice',attemptId:aRef.current.id,...atlasContext()},false,inBank);window.scrollTo(0,0);return;}const a=await send<JsonRecord,Attempt>('practice/attempts','POST',{problem_id:p.id});rememberAtlasPosition();receive(a,true);go({page:'practice',attemptId:a.id,...atlasContext()},false,inBank);window.scrollTo(0,0);await load(['today','history']);});}
 function openAttempt(id:string){go({page:'practice',attemptId:id});window.scrollTo({top:0});}
 async function help(kind:string,topicId?:string,anchor?:string,atlasLeaf?:Route,theoryReleaseId?:string,standalone=false){
  const origin=routeHref(routeRef.current),context=atlasLeaf?{atlasDiscipline:atlasLeaf.atlasDiscipline,atlasTopic:atlasLeaf.atlasTopic,chapter:atlasLeaf.chapter}:atlasContext(),atlasReturn=page==='library'||route.atlasReturn;
  const current=aRef.current;if(current){const next:Route={page:'practice',attemptId:current.id,...context,atlasReturn,material:kind,topicId:topicId||current.problem.topic_id,releaseId:theoryReleaseId||current.problem.content_release_id,anchor,...(standalone?{standaloneTheory:true}:{})};const key=materialRouteKey(next),cached=openedMaterial(key);if(cached&&current.help?.some(h=>h.kind===kind&&!h.retracted)){setPanel({...cached,locationKey:key});go(next,false,!!atlasLeaf);return;}}
  await run(async()=>{
  if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');
  const a=aRef.current!,result=await send('practice/attempts/'+a.id+'/help','POST',{expected_revision:a.revision,kind,...(topicId?{topic_id:topicId}:{}),...(theoryReleaseId?{theory_release_id:theoryReleaseId}:{})});receive(result.attempt);
  const obs=result.attempt.observed_support||deriveObservedSupport(result.attempt.help);
  if(result.attempt.state!=='verifying'&&result.attempt.state!=='completed'){
   setEffectiveSupport(obs);
   if(obs==='saw_solution')setVerdicts(previous=>Object.fromEntries(Object.entries(previous).map(([key,value])=>[key,value==='correct'?'reviewed':value])));
  }
  const next:Route={page:'practice',attemptId:a.id,...context,atlasReturn,material:kind,topicId:topicId||a.problem.topic_id,releaseId:theoryReleaseId||a.problem.content_release_id,anchor,...(standalone?{standaloneTheory:true}:{})};
  const t=result.material,material=kind==='core'||kind==='theory'?{...t,id:t?.id||topicId||a.problem.topic_id,section:t?.section||kind,kind}:t?{kind:'help',text:t.text,title:kind==='solution'?'Разбор решения':'Подсказка '+kind.slice(1)}:{kind:'help',title:'Материал',text:'Материал не найден.'};
  const key=materialRouteKey(next);rememberOpenedMaterial(key,material);if(routeHref(routeRef.current)!==origin)return;setPanel({...material,locationKey:key});go(next,false,!!atlasLeaf);
 });}
 async function submitAttempt(mode:'submit'|'give_up'){await run(async()=>{if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');const a=aRef.current!;const res=await send('practice/attempts/'+a.id+'/submit','POST',{expected_revision:a.revision,mode});cacheSolution(a.id,res.solution?.text||'');receive(res.attempt,true);setSaveState('saved');});}
 async function loadSolution(){await run(async()=>{const a=aRef.current!;const res=await send('practice/attempts/'+a.id+'/help','POST',{expected_revision:a.revision,kind:'solution'});cacheSolution(a.id,res.material?.text||'');});}
 function completePayload(a:Attempt){
  return {
   expected_revision:a.revision,
   part_outcomes:a.problem.parts.map(p=>({part_id:p.id,verdict:verdicts[p.id]||'correct'})),
   reflection,
   freshness,
   effective_support:effectiveSupport,
   ...(errorTag?{error_tag:errorTag}:{}),
   ...(errorRule.trim()?{error_rule:errorRule.trim()}:{}),
  };
 }
 async function finish(){await run(async()=>{if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');const a=aRef.current!;const result=await send<JsonRecord,Attempt>('practice/attempts/'+a.id+'/complete','POST',completePayload(a));receive(result);setSaveState('saved');if(routeRef.current.attemptId!==result.id)go({page:'practice',attemptId:result.id,...atlasContext()});await load(['today','history']);});}
 const completedIds=new Set(history.filter(h=>h.state==='completed'&&today?.plan&&h.completed_at&&today.plan.generated_at&&h.completed_at>=today.plan.generated_at).map(h=>h.problem_id));
 const plan=today?.plan;
 const completedTodayCount=plan?.items?.filter(p=>completedIds.has(p.id)).length||0;
 const nextDaily=(()=>{
  const currentPid=attempt?.problem?.id;
  const newCandidates=[...(plan?.items||[]).filter(p=>p.slot_kind==='new'||!p.slot_kind),...(plan?.preview_new||[])].filter(p=>p.id!==currentPid&&!completedIds.has(p.id));
  if(newCandidates[0])return {problem:newCandidates[0],label:'Следующая задача плана'};
  return {problem:null,label:'Следующая задача из ленты'};
 })();
 async function startNextDaily(){if(nextDaily.problem){await start(nextDaily.problem);return;}await takeExtra();}
 async function takeExtra(){await run(async()=>{const sel=await api('learning/extra-practice');if(sel.status==='ready'&&sel.problem)await start(sel.problem);else setError('Новые задачи по текущей программе закончились.');});}
 const updatedCard=catalog?.problems.find(p=>p.id===attempt?.problem.id);
 const updatedTopic=catalog?.topics.find(t=>t.id===updatedCard?.topic_id);
 const updatedTopicId=updatedTopic?.id;
 const updatedReference=updatedCard?.theory_sections?.map(parseTheoryReference).find((ref: ReturnType<typeof parseTheoryReference>)=>ref?.topicId===updatedTopicId);
 const updatedTheoryKind=updatedReference?.kind||(updatedTopic?.materials?.core?'core':updatedTopic?.materials?.theory?'theory':undefined);
 const updatedTheory=updatedTheoryKind&&updatedTopicId&&catalog&&attempt&&catalog.content_release_id!==attempt.problem.content_release_id
  ? {kind:updatedTheoryKind,topicId:updatedTopicId,anchor:updatedReference?.anchor,releaseId:catalog.content_release_id,prefer:!!updatedReference}
  : undefined;
 const active=!!(attempt&&['running','paused'].includes(attempt.state));
 const verifying=!!(attempt&&attempt.state==='verifying');
 const hasOpenAttempt=!!(active||verifying);


 async function retryPendingCommand(){const pending=JSON.parse(localStorage.getItem('crucible-pending-command')!);const result=await api(pending.path,pending.method,pending.payload);localStorage.removeItem('crucible-pending-command');setPendingCommand(false);const updated=result.attempt||(result.problem?result:null);if(updated&&updated.id===aRef.current?.id){receive(updated);if(updated.draft===draftRef.current){savedDraft.current=updated.draft;setSaveState('saved');localStorage.removeItem('crucible-emergency-'+updated.id);}else setSaveState('unsaved');}await load();}
 function openTheoryOnDesk(next:Route,fromAtlas=false){
  const currentAttempt=aRef.current,origin=routeRef.current.page;
  // Пришли не со Стола — запоминаем, откуда: «закрыть» вернёт туда по параметру from (работает и в новой вкладке).
  const outside=origin!=='practice';
  const from=outside?origin:routeRef.current.standaloneTheory?routeRef.current.from:undefined;
  go({...next,page:'practice',attemptId:currentAttempt?.id,standaloneTheory:true,from},false,fromAtlas);
  window.scrollTo(0,0);
 }
 function readMaterial(id:string,anchor?:string,kind?:TheoryKind){
  const topic=catalog?.topics.find(t=>t.id===id),material=kind||(topic?.materials?.core?'core':'theory');
  const readingRelease=(route.material==='core'||route.material==='theory')?route.releaseId:undefined;
  const release=readingRelease||catalog?.content_release_id;
  const fromStandalone=page!=='practice'||!!route.standaloneTheory||!attempt;
  if(isAttemptMaterial(id)&&attempt){void help(material,id,anchor,undefined,release===attempt.problem.content_release_id?undefined:release,fromStandalone);return;}
  rememberAtlasPosition();
  openTheoryOnDesk({page:'practice',topicId:id,material,releaseId:release,anchor,...atlasContext()});
 }
 function navigateRoute(next:Route){
  if(routeHref(next)===routeHref(routeRef.current))return;
  go(next);
  window.scrollTo(0,0);
 }
 function isAttemptMaterial(id:string){
  const current=aRef.current,topic=catalog?.topics.find(t=>t.id===id);
  return current&&['running','paused'].includes(current.state)&&(current.problem.topic_id===id||(!!current.problem.primary_skill_id&&topic?.skill_ids?.includes(current.problem.primary_skill_id)));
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
  // Банк задач и «Продолжить» — не теория: их маршрут открывается как есть.
  if(!next.material){go(next,false,true);window.scrollTo(0,0);return;}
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
  else if(page==='practice'&&standaloneTheoryReading&&route.from)go(route.from==='library'?{page:'library',atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic}:{page:route.from});
  else if(page==='practice'&&standaloneTheoryReading&&!attempt)go({page:'library',atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic});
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
   standaloneTheory:true,
  });
 }
 function returnFromWorkspace(){
  if(window.history.state?.fromAtlas){window.history.back();return;}
  if(route.bank){navigateRoute({page:'practice',...atlasContext()});return;}
  if(route.atlasDiscipline){navigateRoute({page:'library',...atlasContext()});return;}
  navigate('today');
 }
 const visiblePanel:MaterialPanel|null=panel?.locationKey===locationKey?{...panel,anchor:route.anchor}:null;
 const problemSections=page==='practice'&&route.releaseId===catalog?.content_release_id
  ? ((updatedCard?.theory_sections||[]) as string[]).flatMap(reference=>{
     const section=parseTheoryReference(reference);
     const topic=section&&catalog?.topics.find(item=>item.id===section.topicId);
     return section&&topic?[{...section,title:topic.title}]:[];
    })
  : [];
 const currentMaterialId=route.topicId||visiblePanel?.id;
 const currentCatalogTopic=catalog?.topics?.find(t=>t.id===currentMaterialId);
 const currentTopicProblems=materialProblems(currentCatalogTopic,catalog?.problems||[],catalog?.topics||[]);
 // Название теории в верхней полосе Стола ведёт к её теме в Библиотеке; там тема вспыхивает «Тлением».
 const libraryLocation=currentMaterialId?findAtlasLocation(currentMaterialId,catalog?.topics||[],catalog?.problems||[]):undefined;
 const libraryTopicTarget:Route|undefined=libraryLocation?{page:'library',atlasDiscipline:libraryLocation.discipline.id,atlasTopic:libraryLocation.topic.id}:undefined;
 function openLibraryTopic(next:Route){
  if(next.atlasTopic)requestAtlasBeacon(next.atlasTopic,currentMaterialId);
  navigateRoute(next);
 }
 const nextTopicTarget=(page==='library'||(page==='practice'&&!inBank&&(route.material==='core'||route.material==='theory')))&&currentMaterialId
  ? nextOrderedMaterial(currentMaterialId,catalog?.topics||[],route.material==='theory'?'theory':'core')
  : undefined;
 const nextTopic=nextTopicTarget?{id:nextTopicTarget.material.id,title:nextTopicTarget.material.title,kind:nextTopicTarget.kind}:undefined;
 function goToNextTopic(){
  if(!nextTopicTarget)return;
  const release=route.releaseId||catalog?.content_release_id;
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
  const found=catalog?.problems?.find(p=>p.id===id);
  previewProblem(found?catalogProblem(found):{id,title:id,section:'',level:'',primary_skill_id:'',content_release_id:route.releaseId||catalog?.content_release_id});
 }
 function startEmbeddedProblem(target:EmbeddedProblemTarget){
  const found=catalog?.problems?.find(p=>p.id===target.id);
  void start(found?catalogProblem(found):{id:target.id,title:target.title||target.id,section:'',level:'',primary_skill_id:'',content_release_id:target.content_release_id||catalog?.content_release_id,pool:target.pool});
 }
 function resumeFromReader(attemptId:string){
  if(page==='practice'&&attempt?.id===attemptId){closeMaterial();return;}
  openAttempt(attemptId);
 }
 const solvedProblemIds=new Set(history.filter(h=>h.state==='completed'&&isSolved(h)).map(h=>h.problem_id as string));
 const readerLocation={
  closeLabel:route.atlasReturn?'В библиотеку':undefined,
  chapter:route.chapter??(route.anchor?undefined:0),
  laboratory:route.laboratory,
  focusNoteId:route.noteId,
  problemSections,
  nextTopic,
  onNextTopic:nextTopic?goToNextTopic:undefined,
  topicProblems:currentTopicProblems,
  allProblems:catalog?.problems||[],
  activeAttempt:attempt,
  solvedProblemIds,
  busy,
  fetchProblem:fetchProblemStatement,
  onStartProblem:startEmbeddedProblem,
  onResumeAttempt:resumeFromReader,
  onLocationChange:(location:{chapter:number;laboratory:boolean})=>{if((page==='library'||(page==='practice'&&(route.material==='core'||route.material==='theory')))&&route.releaseId&&route.topicId&&route.material)rememberAtlasReading(route.releaseId,route.topicId,route.material,location.chapter);go({...route,...location,anchor:undefined,noteId:undefined},!!window.history.state?.fromAtlas);},
 };
 const bankTopic=atlasDisciplines.find(d=>d.id===route.atlasDiscipline)?.topics.find(t=>t.id===route.atlasTopic);
 // Банк одного трактата (строка колонны Библиотеки): задачи, привязанные к нему по topic_id.
 const bankTreatise=inBank&&route.topicId?(catalog?.topics||[]).find(t=>t.id===route.topicId):undefined;
 const attemptUnavailable=page==='practice'&&!!route.attemptId&&attempt?.id!==route.attemptId;
 const routePending=attemptLoading||attemptUnavailable&&!attemptError;
 const practiceReading=page==='practice'&&!inBank&&!!route.material&&!['h1','h2','h3'].includes(route.material);
 const standaloneTheoryReading=practiceReading&&(route.material==='core'||route.material==='theory')&&(!!route.standaloneTheory||!attempt||attemptUnavailable);
 const inPracticeTask=page==='practice'&&!inBank&&!routePending&&!!attempt&&!attemptUnavailable;
 const readingTheory=!!visiblePanel&&((page==='practice'&&!inBank&&standaloneTheoryReading)||(page==='library'&&!!route.material));
 const practiceEmbeddedNav=page==='practice'&&!inBank;
 // Банк задач живёт в Библиотеке, хотя технически это маршрут /practice.
 const navPage:Page=inBank?'library':page;
 const deskContextTitle=standaloneTheoryReading
   ? visiblePanel?.title||currentCatalogTopic?.title||deskTheory?.title||route.topicId
   : attempt?.problem.title;
 // Дисциплина открытой теории и контекста Стола: акценты читалки и сигил в крошках шапки.
 const readerDiscipline=useMemo(()=>materialDiscipline(visiblePanel?.id,catalog?.topics||[],catalog?.problems||[]),[visiblePanel?.id,catalog]);
 const deskDiscipline=standaloneTheoryReading?readerDiscipline:disciplineBySection(attempt?.problem.section);
 const theoryCloseLabel=(()=>{
  const from=route.from;
  if(from==='library')return 'В библиотеку';
  if(from==='today')return 'К плану';
  return attempt?'К задаче':'В библиотеку';
 })();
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
   };
   setDeskTheory(nextState);
   writeDeskTheory(nextState);
  }
 },[page,inBank,route.material,route.topicId,route.releaseId,route.chapter,route.laboratory,route.anchor,route.noteId,route.atlasDiscipline,route.atlasTopic,visiblePanel?.id,visiblePanel?.title,currentCatalogTopic?.title]);
 useEffect(()=>{
  const desc=describeNavRoute(route,{attempt,catalog,panel:visiblePanel,deskTheory});
  updateCurrentEntry(desc.label,desc.kind);
 },[routeHref(route),attempt?.id,attempt?.problem?.id,attempt?.problem?.title,visiblePanel?.id,visiblePanel?.title,currentCatalogTopic?.title,deskTheory?.title]);
 // Чтение на Столе вне идущей попытки идёт в «В фокусе»; внутри попытки время уже считает её таймер.
 useReadingTimer(standaloneTheoryReading&&!!visiblePanel&&attempt?.state!=='running');
 const theoryWidth=useLayoutWidth(THEORY_WIDTH);
 const theoryWidthControl=readingTheory?<WidthSlider compact className="reader-width-control" label="Ширина текста теории" value={theoryWidth.value} min={THEORY_WIDTH.min} max={THEORY_WIDTH.max} step={THEORY_WIDTH.step} defaultValue={THEORY_WIDTH.defaultValue} probe={THEORY_WIDTH.probe} isCustom={theoryWidth.isCustom} onChange={theoryWidth.setValue} onReset={theoryWidth.reset}/>:undefined;
 const practiceWidth=useLayoutWidth(PRACTICE_WIDTH);
 const sheetWidth=useSheetWidth(PRACTICE_WIDTH.defaultValue,inPracticeTask);
 const documentTitle=buildPageTitle({loading:false,logged:true,route,attempt,panel:visiblePanel,catalogTopic:currentCatalogTopic});
 useEffect(()=>{document.title=documentTitle;},[documentTitle]);
 const materialPlaceholder=materialLoading?<SheetSkeleton label="Загрузка материала" lines={6}/>:<section className="empty card"><ErrorNotice message={materialError||'Не удалось открыть материал.'} onRetry={()=>setMaterialRetry(value=>value+1)} retryLabel="Повторить загрузку"><button onClick={closeMaterial}>Вернуться</button></ErrorNotice></section>;
 const todayStats=useTodayStats({history,plan,completedTodayCount,timezone:plan?.timezone||zone||'Europe/Moscow'});
 // Движение «Тление» (решение владельца 2026-12-13, lib/motion/levels.ts): полная сцена — первый вход на «Сегодня» за день, открытие листа задачи
 // или теории, отличного от последнего открытого, и экран, который ещё грузится (поверх чертежа); иначе — короткая: смена листа или лёгкая сцена.
 useMotionInteractions();
 useScreenMotion({key:page==='today'?'today':null,ready:!dataLoading,policy:{kind:'daily',storageKey:'crucible-motion-today'},scene:todayScene});
 // Стол и читалка: лист задачи или теории, впервые открытый в сессии, — полная сцена; уже открывавшийся (возврат, чередование
 // задачи и теории, смена главы) — короткая, даже если он недолго грузится.
 const onDesk=page==='practice'&&!inBank;
 const deskTreatise=onDesk&&practiceReading&&visiblePanel?`${route.topicId||visiblePanel.id||visiblePanel.title}:${visiblePanel.kind||route.material}`:null;
 const deskTask=onDesk&&!practiceReading&&!routePending&&attempt&&!attemptUnavailable?String(attempt.id):null;
 // пока попытка или материал в пути — ключ «в ожидании»: на пустом листе выжигается чертёж Стола (lib/motion/boot.ts)
 // теория, которая ещё грузится: тот же id, что после загрузки, — чтобы чертёж знал, положена ли ей полная сцена
 const pendingTheory=route.topicId&&route.material?`${route.topicId}:${route.material}`:null;
 const deskKey=deskTreatise?`desk:theory:${deskTreatise}:${route.chapter??0}`:deskTask?`desk:task:${deskTask}`:onDesk&&(routePending||practiceReading&&materialLoading)?'desk:pending':null;
 useScreenMotion({key:deskKey,ready:!routePending&&(!practiceReading||!materialLoading),
  policy:{kind:'entry',id:deskTreatise?'theory:'+deskTreatise:practiceReading?'theory:'+pendingTheory:'task:'+(deskTask||route.attemptId)},scene:deskTreatise?treatiseScene:deskScene});
 useScreenMotion({key:page==='library'&&!route.material?'library:'+(route.atlasDiscipline||'overview'):null,ready:!dataLoading&&!catalogLoading,policy:{kind:'load'},scene:libraryScene});
 // Читалка Библиотеки — по тому же правилу, что Стол (последний лист общий).
 const inReader=readingTheory&&page!=='practice';
 const treatiseId=inReader&&visiblePanel?`${route.topicId||visiblePanel.id||visiblePanel.title}:${visiblePanel.kind||route.material}`:null;
 useScreenMotion({key:treatiseId?'reader:'+treatiseId+':'+(route.chapter??0):inReader&&materialLoading?'reader:pending':null,ready:!materialLoading,policy:{kind:'entry',id:'theory:'+(treatiseId||pendingTheory)},scene:treatiseScene});
 useScreenMotion({key:inBank?'bank:'+(route.topicId||route.atlasTopic||''):null,ready:!dataLoading&&!catalogLoading,policy:{kind:'load'},scene:bankScene});
 // загрузка под чертежом (проба, lib/motion/boot.ts): заставка index.html гаснет, лист «Сегодня» выжигается, пока идут данные
 useLayoutEffect(dismissBootSplash,[]);
 const screenHasMotion=useScreenHasMotion();
 return <StudyNavigation.Provider value={{material:readMaterial,problem:openProblemFromLink,lab:()=>{}}}><div data-ui="v4" className={'shell' + (visiblePanel && ['practice','library'].includes(page) ? ' shell-reading' : '') + (practiceEmbeddedNav ? ' shell-practice' : '')} style={{'--theory-width':theoryWidth.value+'px',...(practiceWidth.isCustom?{'--practice-width':practiceWidth.value+'px','--sheet-width':practiceWidth.value+'px'}:{})} as React.CSSProperties}>
   <aside className="sidebar">
     <a className="brand" href="#" aria-label="Crucible — на главную" onClick={e=>{e.preventDefault();navigate('today');}}><div className="brandmark small" aria-hidden="true"><CrucibleSigil/></div><strong>Crucible<span>Математика</span></strong></a>
     <nav aria-label="Основная навигация">{[['today','today','Сегодня'],['practice','practice','Стол'],['library','library','Библиотека']].map(([id,icon,label])=><button key={id} aria-label={label} aria-current={navPage===id?'page':undefined} className={navPage===id?'selected':''} onClick={()=>navigate(id as Page)} onPointerEnter={id==='practice'?warmDeskEditors:undefined} onFocus={id==='practice'?warmDeskEditors:undefined}><span className="nav-icon" aria-hidden="true"><Emblem name={icon}/></span><span className="nav-label">{label}</span></button>)}</nav>
     <div className="sidebar-foot"><button type="button" aria-label="Проиграть полную анимацию экрана" title={screenHasMotion?'Проиграть полную анимацию этого экрана':'У этого экрана нет анимации входа'} disabled={!screenHasMotion} onClick={()=>replayScreenMotion()}><span className="nav-icon" aria-hidden="true"><Emblem name="motion"/></span><span className="nav-label">Анимация</span></button><button aria-label="Выйти" onClick={async()=>{await api('practice/auth/logout','POST',{});onLogout();}}>Выйти</button></div>
   </aside>
   <div className="body"><header className="topbar">{practiceEmbeddedNav?<nav className="desk-topbar-nav" aria-label="Навигация стола" data-discipline={deskDiscipline?.key}>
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
     {deskContextTitle&&<span className="desk-crumb">
       {deskDiscipline&&<><span className="desk-crumb-sigil" data-discipline={deskDiscipline.key} title={deskDiscipline.name}><span>{deskDiscipline.code}</span></span><span className="desk-crumb-sep" aria-hidden="true">/</span></>}
       {standaloneTheoryReading&&libraryTopicTarget
         ?<a className="desk-tab-meta desk-crumb-link" href={routeHref(libraryTopicTarget)} title="Открыть тему в библиотеке" onClick={e=>activateRoute(e,libraryTopicTarget,openLibraryTopic)}><MathText text={deskContextTitle} inline/></a>
         :<span className="desk-tab-meta"><MathText text={deskContextTitle} inline/></span>}
     </span>}
     {/* Сдвоенный сигил: два ромба касаются вершинами, залит ромб текущего режима (макет desk-mode-sigils.html, вариант 02). */}
     <div className="desk-mode-tabs" role="tablist" aria-label="Переключение между задачей и теорией">
       <button type="button" role="tab" aria-selected={standaloneTheoryReading} disabled={!deskTheory&&!standaloneTheoryReading} aria-label="Теория" title={!deskTheory&&!standaloneTheoryReading?'Откройте теорию из библиотеки или задачи':undefined} className={'desk-mode-tab is-theory'+(standaloneTheoryReading?' is-active':'')} onClick={switchDeskToTheory}>
         <span className="desk-mode-label">Теория</span><span className="desk-mode-rhomb"><ToolbarIcon name="theory"/></span>
       </button>
       <button type="button" role="tab" aria-selected={!standaloneTheoryReading} aria-label={'Практика'+(attempt?.problem.id?' '+attempt.problem.id:'')} className={'desk-mode-tab is-practice'+(!standaloneTheoryReading?' is-active':'')} onClick={switchDeskToTask}>
         <span className="desk-mode-rhomb"><ToolbarIcon name="practice"/></span><span className="desk-mode-label">Практика</span>{attempt?.problem.id&&<>{' '}<span className="desk-mode-id">{attempt.problem.id}</span></>}
       </button>
     </div>
   </nav>:<span>{inBank?'Банк задач':page==='practice'?'Стол':page==='library'?'Библиотека':'План дня'}</span>}<div className="topbar-actions">{theoryWidthControl}{inPracticeTask&&!standaloneTheoryReading&&<WidthSlider compact className="practice-width-control" label="Ширина листа" value={practiceWidth.isCustom?practiceWidth.value:sheetWidth} min={PRACTICE_WIDTH.min} max={PRACTICE_WIDTH.max} step={PRACTICE_WIDTH.step} defaultValue={sheetWidth} isCustom={practiceWidth.isCustom} onChange={practiceWidth.setValue} onReset={practiceWidth.reset}/>}<LiteReport/></div></header>
   <main className={'main '+(page==='practice'?'practice-main':'')}>
     
     {pendingCommand&&<div className="alert">Ответ на предыдущую команду не получен.<button onClick={()=>run(async()=>{await enqueue(retryPendingCommand);})}>Проверить повтором прежней команды</button></div>}
     {page==='today'&&<>
       {(()=>{
         const nextItem=(plan?.items||[]).find(p=>!completedIds.has(p.id));
         const bannerTask:BannerTask|null=hasOpenAttempt&&attempt?.problem?{kind:'attempt',state:attempt.state,problem:attempt.problem}:nextItem?{kind:'next',problem:nextItem}:null;
         const count=plan?.items?.length||0;
         const word=count%10===1&&count%100!==11?'задачу':count%10>=2&&count%10<=4&&(count%100<10||count%100>=20)?'задачи':'задач';
         return <TodayBanner
           dateLabel={new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}
           subtitle={count?`Твой стол в Белом Атласе · план на ${count} ${word}`:'Твой стол в Белом Атласе'}
           hud={<TodayHud model={todayStats}/>}
           task={bannerTask}
           sections={sections}
           busy={busy}
           onTask={()=>bannerTask&&start(bannerTask.problem)}
           dayDone={!bannerTask&&count>0&&completedTodayCount>=count?{solved:todayStats.todayData.solved,clean:todayStats.todayData.clean,minutes:todayStats.todayData.minutes+todayStats.todayData.readingMinutes,streak:todayStats.currentStreak}:null}
           onExtra={()=>document.querySelector('.v8-deck')?.scrollIntoView({behavior:'smooth',block:'center'})}
         />;
       })()}
       <div className="dashboard today-v8"><section>
         <TodayPlan
           plan={plan}
           dataLoading={dataLoading}
           catalogAvailable={today?.catalog_available}
           completedIds={completedIds}
           completedTodayCount={completedTodayCount}
           hasOpenAttempt={hasOpenAttempt}
           currentProblemId={hasOpenAttempt?attempt?.problem?.id:null}
           busy={busy}
           sections={sections}
           displayReason={displayReason}
           onReload={()=>run(load)}
           onStart={start}
           onTakeExtra={takeExtra}
         />
       </section><aside className="right-column">
         <TodayRhythm model={todayStats} onOpenAttempt={openAttempt}/>
         {(()=>{
           const completedRecent=history.filter(h=>h.state==='completed');
           const classify=(h:AttemptHistoryItem)=>{const o=classifyAttempt(h);return {kind:o.kind,label:o.label.toLowerCase(),glyph:o.glyph||'~'};};
           const form7=completedRecent.slice(0,7);
           const recent4=completedRecent.slice(0,4);
           return <section className="v8-panel recent-attempts-card" aria-label="Последние попытки">
             <div className="v8-panel-head recent-card-head">
               <h2>Последние попытки</h2>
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
                   const mins=(h.active_seconds??0)>=60?` · ${Math.round((h.active_seconds??0)/60)} мин`:'';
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
           </section>;
         })()}
       </aside></div>
     </>}
     {page==='practice'&&!inBank&&(standaloneTheoryReading?(visiblePanel?<TheoryReader material={visiblePanel} discipline={readerDiscipline} {...readerLocation} onClose={closeMaterial} closeLabel={theoryCloseLabel}/>:materialPlaceholder):routePending?<SheetSkeleton label="Загрузка попытки" lines={5}/>:!attempt||attemptUnavailable?<section className="empty card"><h1>Нет текущей попытки</h1><p>Выберите задачу из плана или материалов.</p><button className="primary" onClick={()=>navigate('today')}>Открыть план →</button></section>:<Workspace key={attempt.id}
       attempt={attempt} draft={draft} saveState={pendingCommand?'unknown':saveState} active={active} verifying={verifying} visible={visible} busy={busy} panel={visiblePanel} materialPending={route.material&&!visiblePanel?materialPlaceholder:null} readerLocation={readerLocation} verdicts={verdicts} errorTag={errorTag} errorRule={errorRule} solutionText={solutionText} nextDaily={nextDaily} freshness={freshness} reflection={reflection} restore={restore}
       updatedTheory={updatedTheory} onDraft={changeDraft} onSave={()=>enqueue(()=>persist())} onPause={()=>enqueue(()=>persist({state:attempt.state==='running'?'paused':'running'}))} onHelp={help} onCloseMaterial={closeMaterial} onSubmit={submitAttempt} onLoadSolution={loadSolution} onFinish={finish}
       onAbandon={()=>enqueue(async()=>{await persist({state:'abandoned'});await load(['current','today','history']);navigate('today');})} onToday={returnFromWorkspace}
       onVerdict={(id:string,value:string)=>setVerdicts({...verdicts,[id]:value})} onErrorTag={setErrorTag} onErrorRule={setErrorRule}
       onSetFreshnessAll={setFreshness} onFreshness={(key:string,value:boolean|null)=>setFreshness({...freshness,[key]:value})} onReflection={setReflection}
       dayProgress={plan?.items?.length?{closed:completedTodayCount,total:plan.items.length}:null}
       onStartNext={()=>void startNextDaily()}
       onRestore={()=>{changeDraft(restore!.draft);setRestore(null);}} onKeepServer={()=>{localStorage.removeItem('crucible-emergency-'+attempt.id);setRestore(null);}}
     />)}
     {inBank&&<section className="problem-bank sheet">
       <SheetHead
         className="problem-bank-head"
         seal="bank"
         back={<a className="atlas-back" href={routeHref({page:'library',atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic})}
           onClick={e=>activateRoute(e,{page:'library',atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic},next=>window.history.state?.fromAtlas?window.history.back():navigateRoute(next))}>← В библиотеку</a>}
         brow="Банк задач"
         title={bankTreatise?<MathText text={bankTreatise.title} inline/>:bankTopic?<MathText text={bankTopic.title} inline/>:'Банк задач'}
       />
       <div className="sheet-body">
       {dataLoading||catalogLoading?<SheetSkeleton label="Загрузка задач" heading={false}/>:catalogError?<ErrorNotice message="Не удалось загрузить задачи." onRetry={()=>run(load)} retryLabel="Повторить загрузку"/>:
         route.atlasTopic&&!bankTopic?<p>Тема недоступна.</p>:<ProblemBank
           problems={route.topicId?topicProblems(undefined,(catalog?.problems||[]).filter(p=>p.topic_id===route.topicId)):topicProblems(bankTopic,catalog?.problems||[])} busy={busy} query={libraryQuery} section={librarySection}
           onQuery={setLibraryQuery} onSection={setLibrarySection} onPreview={p=>previewProblem(catalogProblem(p))} onStart={p=>start(catalogProblem(p))}/>}
       </div>
     </section>}
     {page==='library'&&(route.material?(visiblePanel?<TheoryReader material={visiblePanel} discipline={readerDiscipline} {...readerLocation} onClose={closeMaterial} closeLabel="В библиотеку"/>:materialPlaceholder):<>
       <LibraryAtlas catalog={catalog} loading={dataLoading||catalogLoading} catalogError={catalogError} route={route} attempt={attempt} solvedProblemIds={solvedProblemIds}
         onNavigate={navigateFromAtlas} onOpen={openAtlasLeaf} onRetry={()=>run(load)}/>
     </>)}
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
           problemId={problemDialog.problem.id} releaseId={problemDialog.problem.content_release_id||''} pool={problemDialog.problem.pool}/>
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
     <footer><span>Crucible</span><span>Тренажёр математики</span></footer>
   </main></div>
 </div><nav className="mobile-nav" aria-label="Мобильная навигация">{([['today','today','Сегодня'],['practice','practice','Стол'],['library','library','Библиотека']] as const).map(([id,icon,label])=><button key={id} aria-current={navPage===id?'page':undefined} onClick={()=>navigate(id)} onTouchStart={id==='practice'?warmDeskEditors:undefined}><span className="mobile-nav-icon" aria-hidden="true"><Emblem name={icon}/></span><span className="mobile-nav-label">{label}</span></button>)}<button type="button" disabled={!screenHasMotion} onClick={()=>replayScreenMotion()}><span className="mobile-nav-icon" aria-hidden="true"><Emblem name="motion"/></span><span className="mobile-nav-label">Анимация</span></button></nav><Toaster>{error&&<ErrorNotice message={error} onRetry={errorRetry?.message===error&&!busy?()=>{void run(errorRetry.work);}:undefined} onDismiss={()=>{setError('');setErrorRetry(null);}}/>}</Toaster></StudyNavigation.Provider>;
}
/** Наведение на «Стол»: CodeMirror (~190 КБ сжатого) начинает грузиться сразу, не дожидаясь простоя. */
function warmDeskEditors(){void import('./MathEditor');void import('./PythonEditor');}

prefetchEditors();

// Отчёт появляется после завершения и самооценки задачи.
function LiteReport(){
 const [label,setLabel]=useState('Отчёт');
 async function show(){
  try{
   const {attempts}=await api('practice/attempts');
   const last=attempts.find((a:{job_id?:string})=>a.job_id);
   if(!last){setLabel('Сначала завершите задачу');return;}
   const {report}=await api('reports/jobs/'+last.job_id);
   setLabel(report?report.task+' · '+report.characters+' симв. в решении':'В очереди · проверить');
  }catch{setLabel('Повторить запрос');}
 }
 return <button className="quiet" onClick={show}>{label}</button>;
}
