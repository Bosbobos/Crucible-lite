import {ToolbarIcon} from './ToolbarIcon';
import React, {Suspense, lazy, useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react';
const LifeWorkspace = lazy(() => import('./life/LifeWorkspace'));
import {WorkModeButton} from './life/WorkMode';
import {createRoot} from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './tokens.css';
import './study-structure.css';
import './crucible-ui-v4.css';
import './theory-notes.css';
import './antifraud-widgets.css';
import './asd-widgets.css';
import './interactive-theory.css';
import './sun-moon.css';
import './crucible-v8.css';
import './discipline-theme.css';
import {SheetHead} from './SheetHead';
import './reader-chrome.css';
import {MathText} from './MarkdownView';
import {Workspace, SUPPORT_LABELS, VERDICT_LABELS, deriveObservedSupport} from './Workspace';
import {useContests, useErrorNotes} from './usePracticeLists';
import {useCommandShortcut, useDismissableMenu, useModalDialog} from './useUiEffects';
import type {Practice} from './contracts.gen';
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
import {classifyAttempt, isSolved} from './attemptOutcome';
import {configureReadingSync, focusNormOf, isEngaged, takeLegacyFocusNorm, useReadingTimer} from './focusTime';
import {useCharacter} from './Character';
import {forgetHeroFrame} from './CharacterScene';
import {useTodayStats,TodayHud,TodayRhythm,CheckinToast} from './TodayStats';
import {TodayBanner} from './TodayBanner';
import type {BannerTask} from './TodayBanner';
import {Emblem} from './Emblem';
import { CrucibleSigil } from './CrucibleSigil';
import {LoginScreen} from './LoginScreen';
import {ErrorNotice, SheetSkeleton, Toaster} from './Feedback';
import {CharacterDock,HeroLauncher,useHeroPanel} from './CharacterDock';
import {LibraryAtlas} from './LibraryAtlas';
import {
  atlasDisciplines,
  findAtlasLocation,
  requestAtlasBeacon,
  materialDiscipline,
  isDigestMaterial,
  isSideQuestId,
  materialProblems,
  nextOrderedMaterial,
  sortMaterials,
  sortProblems,
  topicProblems,
  rememberAtlasReading,
} from './LibraryAtlasModel';
import type {TrackMeta} from './LibraryAtlasModel';
import {TrackButton, TrackDialog} from './TrackDialog';
import {ContestWorkspace, PaperDollLab, ReviewPage, SideQuests, prefetchEditors} from './LazyModules';
import {isSideQuestTopic, nextSideQuestMaterial} from './SideQuestsModel';
import {TheoryNotesContext} from './TheoryNotesModel';
import {SettingsPage} from './SettingsPage';
import type {PaletteCommand} from './CommandPalette';
import {TheoryCodeContext} from './TheoryCodeModel';
import {useTheoryCode, useTheoryNotes} from './useTheoryControllers';
import type {EmbeddedProblemTarget} from './TheoryProblemPanel';
import {installLatexCopyHandler} from './latexCopy';
import {PRACTICE_WIDTH, THEORY_WIDTH, WidthSlider, useLayoutWidth, useSheetWidth} from './WidthControl';
import {disciplineBySection} from './disciplines';
import {api, fetchProblemStatement, getCsrf, send, setCsrf, unknownCommand} from './api';
import type {ApiError} from './api';
import type {Attempt, AttemptHistoryItem, Catalog, CatalogProblem, CharacterSummary, ExportJob, JsonRecord, LearningSettings, MaterialPanel, NextHarderResponse, PracticeAttemptsResponse, PracticeCurrentResponse, PracticeReviewQueueResponse, ProgressResponse, ReviewQuestion, TodayResponse} from './domainTypes';
import type {ErrorTagId} from './ErrorLog';
import {displayReason, sections, skillLabels} from './studyLabels';
import {ExtensionBank, ProblemBank, ProblemPreview} from './ProblemBank';
import {describeNavRoute, isVisible, readDeskMode, readDeskTheory, subscribeVisibility, writeDeskMode, writeDeskTheory} from './deskState';
import type {DeskTheoryState} from './deskState';
import {dismissBootSplash} from './lib/motion/boot';
import {bankScene, contestRunScene, contestScene, deskScene, libraryScene, notesScene, reviewScene, settingsScene, sideQuestsScene, todayScene, treatiseScene} from './lib/motion/scenes';
import {replayScreenMotion, useMotionInteractions, useScreenHasMotion, useScreenMotion} from './lib/motion/useScreenMotion';
import './mobile.css';



document.documentElement.dataset.ui=import.meta.env.VITE_CRUCIBLE_UI==='0'?'plain':'v4';
migrateBrowserStorage(localStorage);
installLatexCopyHandler();

// Не собираем сотни скрытых карточек до первого раскрытия списка. Ссылки с фильтрами
// по-прежнему восстанавливают поле поиска и выбранный раздел при загрузке.
function LibraryCatalog({filtered,children}:{filtered:boolean;children:()=>React.ReactNode}){
 const [opened,setOpened]=useState(false);
 return <details className="atlas-catalog" onToggle={event=>{if(event.currentTarget.open)setOpened(true);}}>
   <summary>Все трактаты и задачи списком</summary>
   {(opened||filtered)&&children()}
 </details>;
}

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

function App(){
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
 const [dataLoading,setDataLoading]=useState(true),[catalogError,setCatalogError]=useState(false);
 const [problemDialog,setProblemDialog]=useState<{kind:'preview'|'conflict';problem:CatalogProblem}|null>(null);
 const {dialogRef:problemDialogRef,closeRef:dialogClose}=useModalDialog(problemDialog),loadGeneration=useRef(0);
 useEffect(()=>setProblemDialog(null),[routeHref(route)]);
 const [logged,setLogged]=useState(false),[loading,setLoading]=useState(true),[password,setPassword]=useState(''),[error,setError]=useState('');
 // Повтор доступен только для той ошибки, которую вернула именно эта работа.
 // Смена раздела идёт уровнем «Переход» системы «Тление» (lib/motion/transition.ts, вызывается из навигации).
 const [errorRetry,setErrorRetry]=useState<{message:string;work:()=>Promise<void>}|null>(null);
 const character=useCharacter(logged,api);
 const heroPanel=useHeroPanel(page,!!route.material&&!['h1','h2','h3'].includes(route.material)),[moreOpen,setMoreOpen]=useState(false);
 const focusMode=!!character.data.preferences?.preferences?.focus_mode;
 useEffect(()=>{if(!route.heroOpen)return;go({page:'today'},true);requestAnimationFrame(()=>heroPanel.launch(document.querySelector<HTMLElement>('.hero-launcher')||document.body));},[route.heroOpen]);
 useEffect(()=>{if(window.location.pathname==='/path')go({page:'library'},true);},[]);
 const [demoProfile,setDemoProfile]=useState(false);
 const [catalog,setCatalog]=useState<Catalog|null>(null),[today,setToday]=useState<TodayResponse|null>(null),[progress,setProgress]=useState<ProgressResponse|null>(null),[history,setHistory]=useState<AttemptHistoryItem[]>([]),[questions,setQuestions]=useState<ReviewQuestion[]>([]);
 useEffect(()=>{
  // Теория читается на Столе. Адреса /materials/… и /side-quests/… (Cmd+клик, закладки) открывают тот же Стол.
  if(!logged||!(route.page==='library'||route.page==='side-quests')||!route.topicId||(route.material!=='core'&&route.material!=='theory'))return;
  let material=route.material;
  // /materials/<тема> без ?part= значит «основной материал»: у тем только с теорией (АСД, ML) это theory — ждём каталог, чтобы не запросить несуществующую часть.
  if(route.page==='library'&&material==='core'&&!new URLSearchParams(window.location.search).get('part')){
   if(!catalog)return;
   const t=catalog.topics.find(x=>x.id===route.topicId);
   if(t&&!t.materials?.core&&t.materials?.theory)material='theory';
  }
  go({page:'practice',attemptId:aRef.current?.id,topicId:route.topicId,material,releaseId:route.releaseId,anchor:route.anchor,chapter:route.chapter,laboratory:route.laboratory,noteId:route.noteId,atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic,sideQuest:route.sideQuest,sideQuestBlock:route.sideQuestBlock,standaloneTheory:true,from:route.page},true);
 },[logged,route.page,route.topicId,route.material,catalog]);
 const [attempt,setAttempt]=useState<Attempt|null>(null),[draft,setDraft]=useState(''),[saveState,setSaveState]=useState('saved'),[busy,setBusy]=useState(false),[panel,setPanel]=useState<MaterialPanel|null>(null),[verdicts,setVerdicts]=useState<Record<string,string>>({}),[effectiveSupport,setEffectiveSupport]=useState('closed_book'),[overrideReason,setOverrideReason]=useState(''),[adminPassword,setAdminPassword]=useState(''),[errorTag,setErrorTag]=useState<ErrorTagId|null>(null),[errorRule,setErrorRule]=useState(''),[resolvedErrorIds,setResolvedErrorIds]=useState<string[]>([]),[solutionText,setSolutionText]=useState(''),[nextHarder,setNextHarder]=useState<NextHarderResponse|null>(null),[beforeSummary,setBeforeSummary]=useState<CharacterSummary|null>(null),[reflection,setReflection]=useState(''),[question,setQuestion]=useState(''),[job,setJob]=useState<ExportJob|null>(null),[pendingCommand,setPendingCommand]=useState(false);
 const errorNotes=useErrorNotes(setError);
 const contests=useContests(routeRef);
 const reportPendingCommand=()=>setPendingCommand(unknownCommand());
 const theoryNotes=useTheoryNotes(reportPendingCommand);
 const theoryCode=useTheoryCode(reportPendingCommand);
 const [paletteOpen,setPaletteOpen]=useState(false),[showAllSkills,setShowAllSkills]=useState(false);
 const [deskTheory,setDeskTheory]=useState<DeskTheoryState|null>(readDeskTheory);
 const [deskLastMode,setDeskLastMode]=useState<'task'|'theory'>(readDeskMode);
 const {open:historyMenuOpen,setOpen:setHistoryMenuOpen,ref:historyMenuRef}=useDismissableMenu<HTMLDivElement>(routeHref(route));
 const [freshness,setFreshness]=useState<Record<string,boolean|null>>({statement_seen_before_attempt:null,solution_seen_before_attempt:null,worked_example_seen_before_attempt:null});
 const [restore,setRestore]=useState<{draft:string;revision?:number}|null>(null),[zone,setZone]=useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
 const [trackDialogOpen,setTrackDialogOpen]=useState(false),[trackSaving,setTrackSaving]=useState(false),[trackChangedHint,setTrackChangedHint]=useState(false);
 const aRef=useRef<Attempt|null>(null),draftAttempt=useRef<string|null>(null),savedDraft=useRef(''),draftRef=useRef(''),chain=useRef(Promise.resolve(true)),seqRef=useRef(0),autoSolutionRef=useRef<string|null>(null),resolvedMaterialRef=useRef<{key:string;data:MaterialPanel}|null>(null);
 function cacheSolution(attemptId:string,text:string){
  setSolutionText(text);
  try{if(text)sessionStorage.setItem('crucible-verify-solution:'+attemptId,text);}catch{}
 }
 const historyRef=useRef<AttemptHistoryItem[]>([]);historyRef.current=history;
 /** Предвыбор «новизны»: сохранённый ответ; иначе первая попытка по задаче — «новая», повтор — «уже видел». */
 function defaultFreshness(a:Attempt):Record<string,boolean|null>{
  const saved=a.reward_freshness;
  if(saved&&Object.values(saved).some(v=>v!==null&&v!==undefined))return saved;
  const repeat=!!a.review_obligation_id||historyRef.current.some(h=>h.problem_id===a.problem.id&&h.id!==a.id);
  return repeat
   ?{statement_seen_before_attempt:true,solution_seen_before_attempt:null,worked_example_seen_before_attempt:null}
   :{statement_seen_before_attempt:false,solution_seen_before_attempt:false,worked_example_seen_before_attempt:false};
 }
 function receive(a:Attempt|null,open=false){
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
   const nextDraft=a.draft||'';
   draftAttempt.current=a.id;setDraft(nextDraft);draftRef.current=nextDraft;savedDraft.current=nextDraft;
   const obs=a.observed_support||deriveObservedSupport(a.help);
   const eff=a.effective_support||obs;
   setEffectiveSupport(eff);
   setOverrideReason(a.support_override_reason||'');
   setAdminPassword('');
   setErrorTag(a.error_tag||null);
   setErrorRule(a.error_rule||'');
   setResolvedErrorIds([]);
   setVerdicts(Object.fromEntries(a.problem.parts.map(p=>{
    const saved=a.part_outcomes?.find(x=>x.part_id===p.id);
    const auto=a.auto_grade?.suggested_verdicts?.[p.id];
    return [p.id,saved?.verdict||auto||(eff==='saw_solution'?'reviewed':'correct')];
   })));
   setFreshness(defaultFreshness(a));
   setReflection(a.reflection||'');setSaveState('saved');setRestore(null);
   const old=localStorage.getItem('crucible-emergency-'+a.id);if(old){const d=JSON.parse(old);if(d.draft!==a.draft)setRestore(d);}
  }
 }
 function enqueue(work:()=>Promise<void>){chain.current=chain.current.then(async()=>{try{await work();return true;}catch(e){setError((e as Error).message);setSaveState('error');setPendingCommand(unknownCommand());return false;}});return chain.current;}

 // Что перечитывать после действия: полный load() — только при входе; после команд — лишь затронутые части.
 type LoadPart='current'|'today'|'progress'|'catalog'|'history'|'questions';
 const LOAD_PARTS:LoadPart[]=['current','today','progress','catalog','history','questions'];
 const LOAD_LABELS:Record<LoadPart,string>={current:'попытки',today:'план',progress:'прогресс',catalog:'материалы',history:'история',questions:'вопросы'};
 async function load(parts:LoadPart[]=LOAD_PARTS){
  const generation=++loadGeneration.current;
  const full=parts.length===LOAD_PARTS.length;
  if(full)setDataLoading(true);
  const request:Record<LoadPart,()=>Promise<unknown>>={current:()=>api<PracticeCurrentResponse>('practice/current'),today:()=>api<TodayResponse>('learning/today?at_least_practice_seq='+seqRef.current),progress:()=>api<ProgressResponse>('learning/progress?at_least_practice_seq='+seqRef.current),catalog:()=>api<Catalog>('content/catalog'),history:()=>api<PracticeAttemptsResponse>('practice/attempts'),questions:()=>api<PracticeReviewQueueResponse>('practice/review-queue')};
  const settled=await Promise.allSettled(parts.map(part=>request[part]()));
  const results=Object.fromEntries(parts.map((part,i)=>[part,settled[i]])) as Partial<Record<LoadPart,PromiseSettledResult<unknown>>>;
  if(generation!==loadGeneration.current)return;
  const current=results.current as PromiseSettledResult<PracticeCurrentResponse>|undefined,todayResult=results.today as PromiseSettledResult<TodayResponse>|undefined,progressResult=results.progress as PromiseSettledResult<ProgressResponse>|undefined,catalogResult=results.catalog as PromiseSettledResult<Catalog>|undefined,historyResult=results.history as PromiseSettledResult<PracticeAttemptsResponse>|undefined,questionsResult=results.questions as PromiseSettledResult<PracticeReviewQueueResponse>|undefined;
  if(current?.status==='fulfilled'){seqRef.current=Math.max(seqRef.current,current.value.learning_input_seq);const value=current.value.attempt,wanted=routeRef.current;if((wanted.page!=='practice'||!wanted.attemptId||wanted.attemptId===value?.id)&&(!aRef.current||aRef.current.state!=='completed'))receive(value);}
  if(todayResult?.status==='fulfilled'){let t=todayResult.value;if(!t.plan&&t.catalog_available){try{await send('learning/daily-plans','POST',{});t=await api('learning/today?at_least_practice_seq='+seqRef.current);}catch{}}setToday(t);setZone(t.settings.timezone);}
  if(progressResult?.status==='fulfilled')setProgress(progressResult.value);
  if(generation!==loadGeneration.current)return;
  if(catalogResult){setCatalogError(catalogResult.status==='rejected');if(catalogResult.status==='fulfilled')setCatalog(catalogResult.value);}
  if(historyResult?.status==='fulfilled')setHistory(historyResult.value.attempts);
  if(questionsResult?.status==='fulfilled')setQuestions(questionsResult.value.questions);
  const missing=parts.filter(part=>results[part]?.status==='rejected').map(part=>LOAD_LABELS[part]);
  if(full)setDataLoading(false);
  if(missing.length)setError('Временно недоступны: '+missing.join(', ')+'. Сохранение текущей попытки не требует планировщика.');
 }
 useEffect(()=>{api('practice/auth/session').then(s=>{setCsrf(s.csrf);setDemoProfile(!!s.demo_profile);setLogged(true);setPendingCommand(unknownCommand());}).catch(()=>{}).finally(()=>setLoading(false));},[]);
 useEffect(()=>{if(logged){load();void theoryNotes.refresh();void theoryCode.refresh();void contests.refresh(route.contestId);}},[logged]);
 useEffect(()=>{if(logged&&page==='contest')void contests.refresh(route.contestId);},[logged,page,route.contestId]);
 useEffect(()=>{if(logged&&page==='review'&&(route.reviewTab||'errors')==='errors')void errorNotes.refresh();},[logged,page,route.reviewTab]);
 useEffect(()=>{
  if(!logged||!attempt||attempt.state!=='verifying'||solutionText)return;
  let cached='';
  try{cached=sessionStorage.getItem('crucible-verify-solution:'+attempt.id)||'';}catch{}
  if(cached){setSolutionText(cached);return;}
  if(autoSolutionRef.current===attempt.id)return;
  autoSolutionRef.current=attempt.id;
  void loadSolution();
 },[logged,attempt?.id,attempt?.state,solutionText]);
 useCommandShortcut(logged,()=>setPaletteOpen(prev=>!prev));
 useEffect(()=>{if(logged&&paletteOpen&&!errorNotes.loaded)void errorNotes.refresh();},[logged,paletteOpen,errorNotes.loaded]);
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
  if(!locationKey){setPanel(null);setMaterialLoading(false);setMaterialError('');return;}
  const current=routeRef.current;
  if(current.page==='practice'&&current.attemptId&&(!attempt||attempt.id!==current.attemptId||draftAttempt.current!==current.attemptId))return;
  let cancelled=false;
  const cached=current.page==='practice'?openedMaterial(locationKey):null;
  if(cached){setPanel({...cached,locationKey});setMaterialLoading(false);setMaterialError('');return;}
  if(resolvedMaterialRef.current?.key===locationKey){const data=resolvedMaterialRef.current.data;resolvedMaterialRef.current=null;setPanel({...data,locationKey});setMaterialLoading(false);setMaterialError('');return;}
  // /materials/… и /side-quests/<тема> сразу уходят на Стол (эффект выше): грузить здесь — лишний запрос, а для тем без core ещё и ложная ошибка.
  if((current.page==='library'||current.page==='side-quests')&&current.topicId)return;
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
   if((current.page==='library'||current.page==='side-quests'||current.page==='practice')&&(current.material==='core'||current.material==='theory'))rememberAtlasReading(release,topic,current.material!,current.chapter);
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
 async function persist(extra:JsonRecord={}){const a=aRef.current;if(!a||draftAttempt.current!==a.id||!['running','paused'].includes(a.state))return;setSaveState('saving');const text=draftRef.current;const result=await send<JsonRecord,Attempt>('practice/attempts/'+a.id,'PATCH',{expected_revision:a.revision,draft:text,...extra});receive(result);setPendingCommand(unknownCommand());savedDraft.current=text;setSaveState(draftRef.current===text?'saved':'unsaved');if(draftRef.current===text)localStorage.removeItem('crucible-emergency-'+a.id);}
 useEffect(()=>{if(!attempt||draft===savedDraft.current)return;setSaveState('unsaved');const id=setTimeout(()=>enqueue(()=>persist()),1200);return()=>clearTimeout(id);},[draft]);
 useEffect(()=>{if(!logged||attempt?.state!=='running')return;const id=setInterval(()=>{// Сердцебиение попытки — только пока человек за столом: без действий дольше 5 минут таймер не тикает.
  if(aRef.current?.state==='running'&&isEngaged())enqueue(()=>persist());},20000);return()=>clearInterval(id);},[logged,attempt?.state]);
 async function login(e:React.FormEvent){e.preventDefault();setError('');try{const s=await api('practice/auth/login','POST',{password});setCsrf(s.csrf);setPassword('');setDemoProfile(!!s.demo_profile);setLogged(true);setPendingCommand(unknownCommand());}catch(e){setError((e as Error).message);}}
 async function run(work:()=>Promise<void>){setError('');setErrorRetry(null);setBusy(true);try{await work();}catch(e){const message=(e as Error).message;setError(message);setErrorRetry({message,work});}finally{setBusy(false);setPendingCommand(unknownCommand());}}
 function atlasContext(){return {atlasDiscipline:routeRef.current.atlasDiscipline,atlasTopic:routeRef.current.atlasTopic,bank:routeRef.current.bank};}
 function rememberAtlasPosition(){if(page==='library')rememberAtlasReturn();}
 function problemRelease(p:CatalogProblem){return p.content_release_id||today?.plan?.content_release_id||catalog?.content_release_id;}
 function catalogProblem(p:CatalogProblem){return {...p,content_release_id:catalog?.content_release_id};}
 function previewProblem(p:CatalogProblem){setProblemDialog({kind:'preview',problem:{...p,content_release_id:problemRelease(p)}});}
 async function start(p:CatalogProblem){await run(async()=>{await chain.current;if(aRef.current&&['running','paused','verifying'].includes(aRef.current.state)){if(aRef.current.problem.id!==p.id){setProblemDialog({kind:'conflict',problem:p});return;}if(aRef.current.state!=='verifying'&&!await enqueue(()=>persist()))return;rememberAtlasPosition();receive(aRef.current,true);go({page:'practice',attemptId:aRef.current.id,...atlasContext()},false,inBank);window.scrollTo(0,0);return;}const path=p.pool==='extension'?'practice/attempts?pool=extension':'practice/attempts';const a=await send<JsonRecord,Attempt>(path,'POST',{problem_id:p.id,content_release_id:problemRelease(p),...(p.review_obligation_id?{review_obligation_id:p.review_obligation_id}:{})});rememberAtlasPosition();receive(a,true);go({page:'practice',attemptId:a.id,...atlasContext()},false,inBank);window.scrollTo(0,0);await load(['today','history']);});}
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
  const t=result.material,material=kind==='core'||kind==='theory'?{...t,id:t?.id||topicId||a.problem.topic_id,section:t?.section||kind,kind}:t?{kind:'help',text:t.text,title:kind==='solution'?'Разбор решения':'Подсказка '+kind.slice(1)}:{kind:'help',title:'Разбор с внешним агентом',text:'Сохранённый контекст доступен через study-mcp. Откройте внешний агент и вызовите get_study_context. Встроенного чата и вызовов LLM в приложении нет.'};
  const key=materialRouteKey(next);rememberOpenedMaterial(key,material);if(routeHref(routeRef.current)!==origin)return;setPanel({...material,locationKey:key});go(next,false,!!atlasLeaf);
 });}
 async function submitAttempt(mode:'submit'|'give_up'){await run(async()=>{if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');const a=aRef.current!;const res=await send('practice/attempts/'+a.id+'/submit','POST',{expected_revision:a.revision,mode});cacheSolution(a.id,res.solution?.text||'');receive(res.attempt,true);setSaveState('saved');});}
 async function recheckAttempt(numericAnswer:string){await run(async()=>{await enqueue(async()=>{const a=aRef.current!;const res=await send('practice/attempts/'+a.id+'/recheck','POST',{expected_revision:a.revision,numeric_answer:numericAnswer});receive(res.attempt);if(res.recheck?.passed){const failed=a.auto_grade?.part_results;setVerdicts(v=>Object.fromEntries(a.problem.parts.map(p=>[p.id,!failed||failed[p.id]?.passed===false?'computation_slip':v[p.id]])));setErrorTag(t=>t||'careless');}});});}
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
 function mutateCodeJudge(attemptId:string,suffix:string,body:JsonRecord){
  const task=chain.current.then(async()=>{
   const current=aRef.current;
   if(current?.id!==attemptId)throw new Error('Попытка уже закрыта');
   return send('practice/attempts/'+attemptId+suffix,'POST',{expected_revision:current.revision,...body});
  });
  chain.current=task.then(()=>true,()=>{setPendingCommand(unknownCommand());return true;});
  return task;
 }
 async function loadSolution(){await run(async()=>{const a=aRef.current!;const res=await send('practice/attempts/'+a.id+'/help','POST',{expected_revision:a.revision,kind:'solution'});cacheSolution(a.id,res.material?.text||'');});}
 function completePayload(a:Attempt,extra:JsonRecord={}){
  return {
   expected_revision:a.revision,
   part_outcomes:a.problem.parts.map(p=>({part_id:p.id,verdict:verdicts[p.id]||'correct'})),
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
 async function finish(){await run(async()=>{if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');const a=aRef.current!;setBeforeSummary(character.data.summary?structuredClone(character.data.summary):null);const result=await send<JsonRecord,Attempt>('practice/attempts/'+a.id+'/complete','POST',completePayload(a));receive(result);setAdminPassword('');setSaveState('saved');if(routeRef.current.attemptId!==result.id)go({page:'practice',attemptId:result.id,...atlasContext()});if(result.character_operation_id)void character.wait(result.character_operation_id);if(result.part_outcomes?.some(p=>['correct','minor_gap'].includes(p.verdict||'')))api<NextHarderResponse>('learning/next-harder?problem_id='+encodeURIComponent(a.problem.id)).then(setNextHarder).catch(()=>{});if(errorNotes.loaded)void errorNotes.refresh();await load(['today','progress','history','questions']);});}
 async function addQuestion(){await run(async()=>{if(!await enqueue(()=>persist()))throw new Error('Сохранение не подтверждено. Разрешите конфликт или повторите прежнюю команду.');const a=aRef.current!;await send('practice/attempts/'+a.id+'/questions','POST',{expected_revision:a.revision,text:question});setQuestion('');receive(await api('practice/attempts/'+a.id));await load(['questions']);});}
 const completedIds=new Set(history.filter(h=>h.state==='completed'&&today?.plan&&h.completed_at&&today.plan.generated_at&&h.completed_at>=today.plan.generated_at).map(h=>h.problem_id));
 const plan=today?.plan;
 const completedTodayCount=plan?.items?.filter(p=>completedIds.has(p.id)).length||0;
 const nextDaily=(()=>{
  const currentPid=attempt?.problem?.id;
  const reviewCandidates=[...(plan?.items||[]).filter(p=>p.slot_kind==='review'),...(plan?.preview_reviews||[])].filter(p=>p.id!==currentPid&&!completedIds.has(p.id));
  if(reviewCandidates[0])return {problem:reviewCandidates[0],label:'Следующее повторение'};
  const newCandidates=[...(plan?.items||[]).filter(p=>p.slot_kind==='new'||!p.slot_kind),...(plan?.preview_new||[])].filter(p=>p.id!==currentPid&&!completedIds.has(p.id));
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
 const updatedCard=catalog?.problems.find(p=>p.id===attempt?.problem.id);
 const updatedTopic=catalog?.topics.find(t=>t.id===updatedCard?.topic_id);
 const updatedTopicId=updatedTopic?.id;
 const updatedReference=updatedCard?.theory_sections?.map(parseTheoryReference).find((ref: ReturnType<typeof parseTheoryReference>)=>ref?.topicId===updatedTopicId);
 const updatedTheoryKind=updatedReference?.kind||(updatedTopic?.materials?.core?'core':updatedTopic?.materials?.theory?'theory':undefined);
 const updatedTheory=updatedTheoryKind&&updatedTopicId&&catalog&&attempt&&catalog.content_release_id!==attempt.problem.content_release_id
  ? {kind:updatedTheoryKind,topicId:updatedTopicId,anchor:updatedReference?.anchor,releaseId:catalog.content_release_id,prefer:!!updatedReference}
  : undefined;
 const tracksMap=(progress?.tracks||catalog?.tracks||today?.tracks||{}) as Record<string,TrackMeta>;
 const activeTrackId=today?.settings?.active_track_id||progress?.active_track_id||'mml-2027';
 const activeTrack=tracksMap[activeTrackId]||null;
 const viewedContest=contests.selected?.state==='finished'?contests.selected:contests.active||contests.selected;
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
     setToday(current=>current?{...current,settings}:current);
     setTrackChangedHint(Boolean(plan));
     setTrackDialogOpen(false);
     await load(['today','progress']);
   }finally{
     setTrackSaving(false);
     setPendingCommand(unknownCommand());
   }
 }
 const trackDigestTopic=attempt&&activeTrack
  ? (catalog?.topics||[]).find(t=>isDigestMaterial(t)&&t.track_ids?.includes(activeTrack.id)&&!!attempt.problem.primary_skill_id&&t.skill_ids?.includes(attempt.problem.primary_skill_id))
  : null;
 const trackDigest=trackDigestTopic&&(trackDigestTopic.materials?.core||trackDigestTopic.materials?.theory)
  ? {
     topicId:trackDigestTopic.id,
     title:trackDigestTopic.title,
     kind:(trackDigestTopic.materials?.core?'core':'theory') as 'core'|'theory',
     releaseId:catalog?.content_release_id===attempt?.problem?.content_release_id?undefined:catalog?.content_release_id,
    }
  : undefined;
 const currentSkills=(progress?.skills||[]).filter(skill=>(skill.attempt_count??0)>0&&catalog?.problems.some(problem=>problem.primary_skill_id===skill.skill_id));
 const sortedSkills=[...currentSkills].sort((a,b)=>(a.state==='review_due'?0:1)-(b.state==='review_due'?0:1)||((b.weakness??0)-(a.weakness??0)));
 const visibleSkills=showAllSkills?sortedSkills:sortedSkills.slice(0,5);
 const attemptSkillState=(progress?.skills||[]).find(s=>s.skill_id===attempt?.problem?.primary_skill_id)||null;
 const pending=!!progress&&(progress.pending||progress.applied_practice_seq<seqRef.current);
 const active=!!(attempt&&['running','paused'].includes(attempt.state));
 const verifying=!!(attempt&&attempt.state==='verifying');
 const hasOpenAttempt=!!(active||verifying);


 async function retryPendingCommand(){const pending=JSON.parse(localStorage.getItem('crucible-pending-command')!);const result=await api(pending.path,pending.method,pending.payload);localStorage.removeItem('crucible-pending-command');setPendingCommand(false);if(pending.path.startsWith('practice/contests'))await contests.refresh(routeRef.current.contestId);const updated=result.attempt||(result.problem?result:null);if(updated&&updated.id===aRef.current?.id){receive(updated);if(updated.draft===draftRef.current){savedDraft.current=updated.draft;setSaveState('saved');localStorage.removeItem('crucible-emergency-'+updated.id);}else setSaveState('unsaved');}await load();}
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
  const sq=(isSideQuestTopic(topic)||isSideQuestId(id))?{sideQuest:routeRef.current.sideQuest,sideQuestBlock:routeRef.current.sideQuestBlock}:{};
  openTheoryOnDesk({page:'practice',topicId:id,material,releaseId:release,anchor,...atlasContext(),...sq});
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
 function exportStudyData(){return run(async()=>{if(!job)return;const id=job.job_id||job.id;const j=await api('reports/jobs/'+id);setJob({...j,job_id:id});if(j.status==='ready'){const data=await api('reports/jobs/'+id+'/artifact');const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='study-export.json';a.click();URL.revokeObjectURL(url);}});}
 function changeDraft(text:string){setDraft(text);draftRef.current=text;const a=aRef.current;if(a)localStorage.setItem('crucible-emergency-'+a.id,JSON.stringify({draft:text,revision:a.revision}));}
 function closeMaterial(){
  if(window.history.state?.fromAtlas)window.history.back();
  else if(page==='practice'&&standaloneTheoryReading&&route.from)go(route.from==='side-quests'?{page:'side-quests',sideQuest:route.sideQuest,sideQuestBlock:route.sideQuestBlock}:route.from==='library'?{page:'library',atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic}:{page:route.from});
  else if(page==='practice'&&standaloneTheoryReading&&!attempt)go({page:'library',atlasDiscipline:route.atlasDiscipline,atlasTopic:route.atlasTopic});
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
 const visiblePanel:MaterialPanel|null=panel?.locationKey===locationKey?{...panel,anchor:route.anchor}:null;
 const paletteCommands:PaletteCommand[]=[
  ...(hasOpenAttempt&&attempt?[{id:'resume',title:`Вернуться к ${attempt.problem.id}`,subtitle:'Текущая попытка на Столе',keywords:'продолжить попытка задача стол',run:()=>openAttempt(attempt.id)}]:[]),
  ...(!hasOpenAttempt?[{id:'next',title:nextDaily.problem?`${nextDaily.label}: ${nextDaily.problem.id}`:'Следующая задача',subtitle:nextDaily.problem?.title||'Из ленты сверх плана',keywords:'следующая задача начать план',run:()=>void startNextDaily()}]:[]),
  {id:'today',title:'Сегодня',subtitle:'План дня и статистика',keywords:'план главная',run:()=>navigate('today')},
  {id:'life',title:'Жизнь · Покои',subtitle:'Лист дня, воспоминания и ретроспективы',keywords:'жизнь покои дневник летопись воспоминания',run:()=>navigate('life')},
  {id:'desk',title:'Стол',subtitle:'Последнее открытое: задача или теория',keywords:'стол рабочее место',run:()=>navigate('practice')},
  {id:'library',title:'Библиотека',subtitle:'Атлас дисциплин и трактаты',keywords:'материалы теория атлас',run:()=>navigate('library')},
  {id:'bank',title:'Банк задач',subtitle:'Все задачи с фильтрами',keywords:'задачи список фильтр поиск',run:()=>navigateRoute({page:'practice',bank:true})},
  {id:'notes',title:'Пометы на полях',subtitle:'Все заметки к теории',keywords:'заметки пометы маргиналии',run:()=>navigateRoute({page:'library',notes:true})},
  {id:'contest',title:'Контест',subtitle:contests.active?.state==='running'?'Идёт контест':'Собрать пробник',keywords:'контест пробник экзамен',run:()=>navigate('contest')},
  {id:'review',title:'Разбор',subtitle:'Ошибки, вопросы и история',keywords:'ошибки вопросы история журнал',run:()=>navigate('review')},
  {id:'side',title:'Сайд-квесты',subtitle:'Боковой флигель',keywords:'сайд квесты ml',run:()=>navigate('side-quests')},
  {id:'hero',title:'Герой',subtitle:'Снаряжение и награды',keywords:'персонаж инвентарь награды',run:()=>heroPanel.launch(document.querySelector<HTMLElement>('.hero-launcher')||document.body)},
  {id:'settings',title:'Настройки',subtitle:'План дня, норма фокуса, пояс, выход',keywords:'настройки выход часовой пояс норма',run:()=>navigate('settings')},
 ];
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
 const isSideQuestMaterial=!!currentMaterialId&&(isSideQuestTopic(currentCatalogTopic)||isSideQuestId(currentMaterialId));
 // Название теории в верхней полосе Стола ведёт к её теме в Библиотеке; там тема вспыхивает «Тлением».
 const libraryLocation=currentMaterialId&&!isSideQuestMaterial&&page!=='side-quests'?findAtlasLocation(currentMaterialId,catalog?.topics||[],catalog?.problems||[]):undefined;
 const libraryTopicTarget:Route|undefined=libraryLocation?{page:'library',atlasDiscipline:libraryLocation.discipline.id,atlasTopic:libraryLocation.topic.id}:undefined;
 function openLibraryTopic(next:Route){
  if(next.atlasTopic)requestAtlasBeacon(next.atlasTopic,currentMaterialId);
  navigateRoute(next);
 }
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
  onLocationChange:(location:{chapter:number;laboratory:boolean})=>{if((page==='library'||page==='side-quests'||(page==='practice'&&(route.material==='core'||route.material==='theory')))&&route.releaseId&&route.topicId&&route.material)rememberAtlasReading(route.releaseId,route.topicId,route.material,location.chapter);go({...route,...location,anchor:undefined,noteId:undefined},!!window.history.state?.fromAtlas);},
 };
 const bankTopic=atlasDisciplines.find(d=>d.id===route.atlasDiscipline)?.topics.find(t=>t.id===route.atlasTopic);
 // Банк одного трактата (строка колонны Библиотеки): задачи, привязанные к нему по topic_id.
 const bankTreatise=inBank&&route.topicId?(catalog?.topics||[]).find(t=>t.id===route.topicId):undefined;
 const attemptUnavailable=page==='practice'&&!!route.attemptId&&attempt?.id!==route.attemptId;
 const handwriting={
   api,send,csrf:getCsrf(),openAttempt,start,
   reportPending:()=>setPendingCommand(unknownCommand()),
   saveText:async(id:string)=>{
     await chain.current;
     if(aRef.current?.id===id&&draftAttempt.current===id&&draftRef.current!==savedDraft.current){
       if(!await enqueue(()=>persist()))throw new Error('Сначала подтвердите сохранение текстового черновика.');
     }
   },
   onResult:(result:Attempt)=>{
     seqRef.current=Math.max(seqRef.current,result.learning_input_seq||0);
     if(aRef.current?.id===result.id)receive(result);
     if(result.character_operation_id)void character.wait(result.character_operation_id);
     void load(['today','progress','history']);
   },
 };
 const routePending=attemptLoading||attemptUnavailable&&!attemptError;
 const practiceReading=page==='practice'&&!inBank&&!!route.material&&!['h1','h2','h3'].includes(route.material);
 const standaloneTheoryReading=practiceReading&&(route.material==='core'||route.material==='theory')&&(!!route.standaloneTheory||!attempt||attemptUnavailable);
 const inPracticeTask=page==='practice'&&!inBank&&!routePending&&!!attempt&&!attemptUnavailable;
 const readingTheory=!!visiblePanel&&((page==='practice'&&!inBank&&standaloneTheoryReading)||((page==='library'||page==='side-quests')&&!!route.material));
 const practiceEmbeddedNav=page==='practice'&&!inBank;
 const practiceReturnLabel=route.bank?'← К задачам':route.atlasDiscipline?'← В библиотеку':'← К плану';
 // Банк задач живёт в Библиотеке, хотя технически это маршрут /practice.
 const navPage:Page=inBank?'library':page;
 const moreActive=navPage==='contest'||navPage==='side-quests'||page==='settings';
 const reviewBadge=questions.length+errorNotes.notes.filter(n=>n.status==='open').length;
 useEffect(()=>{setMoreOpen(false);},[page]);
 useEffect(()=>{
  if(!moreOpen)return;
  const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setMoreOpen(false);};
  window.addEventListener('keydown',close);
  return ()=>window.removeEventListener('keydown',close);
 },[moreOpen]);
 const deskContextTitle=standaloneTheoryReading
   ? visiblePanel?.title||currentCatalogTopic?.title||deskTheory?.title||route.topicId
   : attempt?.problem.title;
 const deskContextId=standaloneTheoryReading?undefined:attempt?.problem.id;
 // Дисциплина открытой теории и контекста Стола: акценты читалки и сигил в крошках шапки.
 const readerDiscipline=useMemo(()=>materialDiscipline(visiblePanel?.id,catalog?.topics||[],catalog?.problems||[]),[visiblePanel?.id,catalog]);
 const deskDiscipline=standaloneTheoryReading?readerDiscipline:disciplineBySection(attempt?.problem.section);
 const theoryCloseLabel=(()=>{
  const from=route.from;
  if(from==='side-quests')return 'К сайд-квестам';
  if(from==='library')return 'В библиотеку';
  if(from==='review')return 'К разбору';
  if(from==='today')return 'К плану';
  if(from==='contest')return 'К контесту';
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
 // Чтение на Столе вне идущей попытки идёт в «В фокусе»; внутри попытки время уже считает её таймер.
 useReadingTimer(logged&&standaloneTheoryReading&&!!visiblePanel&&attempt?.state!=='running');
 // Итоговая карточка уже показывает опыт: нижняя строка о награде не дублирует её.
 const summaryOnScreen=inPracticeTask&&!standaloneTheoryReading&&attempt?.state==='completed'&&character.data.preferences?.preferences?.rpg_visible!==false&&!focusMode;
 const theoryWidth=useLayoutWidth(THEORY_WIDTH);
 const theoryWidthControl=readingTheory?<WidthSlider compact className="reader-width-control" label="Ширина текста теории" value={theoryWidth.value} min={THEORY_WIDTH.min} max={THEORY_WIDTH.max} step={THEORY_WIDTH.step} defaultValue={THEORY_WIDTH.defaultValue} probe={THEORY_WIDTH.probe} isCustom={theoryWidth.isCustom} onChange={theoryWidth.setValue} onReset={theoryWidth.reset}/>:undefined;
 const practiceWidth=useLayoutWidth(PRACTICE_WIDTH);
 const sheetWidth=useSheetWidth(PRACTICE_WIDTH.defaultValue,inPracticeTask);
 const paperDollLab=import.meta.env.DEV&&location.hash==='#paper-doll-lab'&&!!character.data.catalog;
 const documentTitle=buildPageTitle({loading,logged,paperDollLab,route,attempt,panel:visiblePanel,catalogTopic:currentCatalogTopic});
 useEffect(()=>{document.title=documentTitle;},[documentTitle]);
 const materialPlaceholder=materialLoading?<SheetSkeleton label="Загрузка материала" lines={6}/>:<section className="empty card"><ErrorNotice message={materialError||'Не удалось открыть материал.'} onRetry={()=>setMaterialRetry(value=>value+1)} retryLabel="Повторить загрузку"><button onClick={closeMaterial}>Вернуться</button></ErrorNotice></section>;
 // Учёт чтения живёт в practice: после входа отправляем накопленную очередь и считаем дни в поясе планировщика.
 useEffect(()=>{configureReadingSync({enabled:logged,timezone:today?.settings?.timezone||zone});},[logged,today?.settings?.timezone,zone]);
 // Норма фокуса, выбранная до серверного хранения, переносится в настройки планировщика один раз.
 useEffect(()=>{
  const current=today?.settings;if(!current)return;
  const legacy=takeLegacyFocusNorm();if(legacy===null||legacy===focusNormOf(current))return;
  void send('learning/settings','PATCH',{expected_revision:current.revision,timezone:current.timezone,weekly_focus_hours:legacy})
   .then(settings=>setToday(t=>t?{...t,settings}:t)).catch(()=>{/* Останется норма по умолчанию; её можно выбрать в настройках. */});
 },[today?.settings?.revision]);
 const todayStats=useTodayStats({history,progress,plan,completedTodayCount,summary:character.data.summary,timezone:plan?.timezone||zone||'Europe/Moscow',focusNormHours:focusNormOf(today?.settings)});
 // Движение «Тление» (решение владельца 2026-12-13, lib/motion/levels.ts): полная сцена — первый вход на «Сегодня» за день, открытие листа задачи
 // или теории, отличного от последнего открытого, и экран, который ещё грузится (поверх чертежа); иначе — короткая: смена листа или лёгкая сцена.
 useMotionInteractions();
 useScreenMotion({key:logged&&page==='today'?'today':null,ready:!loading&&!dataLoading,policy:{kind:'daily',storageKey:'crucible-motion-today'},scene:todayScene});
 // Стол и читалка: лист задачи или теории, впервые открытый в сессии, — полная сцена; уже открывавшийся (возврат, чередование
 // задачи и теории, смена главы) — короткая, даже если он недолго грузится.
 const onDesk=logged&&page==='practice'&&!inBank;
 const deskTreatise=onDesk&&practiceReading&&visiblePanel?`${route.topicId||visiblePanel.id||visiblePanel.title}:${visiblePanel.kind||route.material}`:null;
 const deskTask=onDesk&&!practiceReading&&!routePending&&attempt&&!attemptUnavailable?String(attempt.id):null;
 // пока попытка или материал в пути — ключ «в ожидании»: на пустом листе выжигается чертёж Стола (lib/motion/boot.ts)
 // теория, которая ещё грузится: тот же id, что после загрузки, — чтобы чертёж знал, положена ли ей полная сцена
 const pendingTheory=route.topicId&&route.material?`${route.topicId}:${route.material}`:null;
 const deskKey=deskTreatise?`desk:theory:${deskTreatise}:${route.chapter??0}`:deskTask?`desk:task:${deskTask}`:onDesk&&(routePending||practiceReading&&materialLoading)?'desk:pending':null;
 useScreenMotion({key:deskKey,ready:!loading&&!routePending&&(!practiceReading||!materialLoading),
  policy:{kind:'entry',id:deskTreatise?'theory:'+deskTreatise:practiceReading?'theory:'+pendingTheory:'task:'+(deskTask||route.attemptId)},scene:deskTreatise?treatiseScene:deskScene});
 useScreenMotion({key:logged&&page==='library'&&!route.material&&!route.notes?'library:'+(route.atlasDiscipline||'overview'):null,ready:!loading&&!dataLoading,policy:{kind:'load'},scene:libraryScene});
 // Читалка Библиотеки и Сайд-квестов — по тому же правилу, что Стол (последний лист общий).
 const inReader=logged&&readingTheory&&page!=='practice';
 const treatiseId=inReader&&visiblePanel?`${route.topicId||visiblePanel.id||visiblePanel.title}:${visiblePanel.kind||route.material}`:null;
 useScreenMotion({key:treatiseId?'reader:'+treatiseId+':'+(route.chapter??0):inReader&&materialLoading?'reader:pending':null,ready:!loading&&!materialLoading,policy:{kind:'entry',id:'theory:'+(treatiseId||pendingTheory)},scene:treatiseScene});
 const contestKey=viewedContest?`${viewedContest.id}:${viewedContest.state==='running'?'run':'result'}`:null;
 useScreenMotion({key:logged&&page==='contest'?'contest:'+(contestKey||'builder'):null,ready:!loading&&!dataLoading,policy:{kind:'load'},scene:contestKey?contestRunScene:contestScene});
 // Разбор: переключение вкладок внутри листа не анимируется. Журнал ошибок сцена ждёт сама (индикатор загрузки на листе), не по флагу.
 useScreenMotion({key:logged&&page==='review'?'review':null,ready:!loading&&!dataLoading,policy:{kind:'load'},scene:reviewScene});
 useScreenMotion({key:logged&&page==='side-quests'&&!route.material?'side-quests:'+(route.sideQuest||'index'):null,ready:!loading&&!dataLoading,policy:{kind:'load'},scene:sideQuestsScene});
 useScreenMotion({key:logged&&page==='settings'?'settings':null,ready:!loading&&!dataLoading,policy:{kind:'load'},scene:settingsScene});
 useScreenMotion({key:logged&&inBank?'bank:'+(route.topicId||route.atlasTopic||''):null,ready:!loading&&!dataLoading,policy:{kind:'load'},scene:bankScene});
 useScreenMotion({key:logged&&page==='library'&&route.notes&&!route.material?'library:notes':null,ready:!loading&&!dataLoading,policy:{kind:'load'},scene:notesScene});
 // загрузка под чертежом (проба, lib/motion/boot.ts): заставка index.html гаснет, лист «Сегодня» выжигается, пока идут данные
 useLayoutEffect(()=>{if(!loading)dismissBootSplash();},[loading]);
 // Жизнь — лунный вариант движения: контуры, искры и чертёж серебряные (motion.css, html.motion-moon)
 useLayoutEffect(()=>{document.documentElement.classList.toggle('motion-moon',page==='life');},[page]);
 const screenHasMotion=useScreenHasMotion();
 if(loading)return <div className="loading boot-loading" role="status" aria-busy="true"><div className="brandmark" aria-hidden="true"><CrucibleSigil/></div><span className="feedback-eyebrow">Crucible · загрузка</span></div>;
 if(!logged)return <LoginScreen password={password} onPassword={setPassword} onSubmit={login} error={error}/>;
 if(paperDollLab&&character.data.catalog)return <main className="main"><PaperDollLab items={character.data.catalog.items}/></main>;
 return <TheoryNotesContext.Provider value={theoryNotes}><TheoryCodeContext.Provider value={theoryCode}><StudyNavigation.Provider value={{material:readMaterial,problem:openProblemFromLink,lab:()=>{}}}><div data-ui="v4" className={'shell'+(heroPanel.pinned?' shell-pinned':'')+(focusMode?' study-focus':'') + (visiblePanel && ['practice','library','side-quests'].includes(page) ? ' shell-reading' : '') + (practiceEmbeddedNav ? ' shell-practice' : '')} style={{'--theory-width':theoryWidth.value+'px',...(practiceWidth.isCustom?{'--practice-width':practiceWidth.value+'px','--sheet-width':practiceWidth.value+'px'}:{})} as React.CSSProperties}>
   <aside className="sidebar">
     <a className="brand" href="#" aria-label="Crucible — на главную" onClick={e=>{e.preventDefault();navigate('today');}}><div className="brandmark small" aria-hidden="true"><CrucibleSigil/></div><strong>Crucible<span>Математика</span></strong></a>
     <nav aria-label="Основная навигация">{[['today','today','Сегодня'],['practice','practice','Стол'],['contest','contest','Контест'],['library','library','Библиотека'],['review','questions','Разбор'],['side-quests','sidequests','Сайд-квесты']].map(([id,icon,label])=><button key={id} aria-label={label} aria-current={navPage===id?'page':undefined} className={(navPage===id?'selected':'')+(id==='side-quests'?' nav-side-quest':'')} onClick={()=>navigate(id as Page)} onPointerEnter={id==='practice'?warmDeskEditors:undefined} onFocus={id==='practice'?warmDeskEditors:undefined}><span className="nav-icon" aria-hidden="true"><Emblem name={icon}/></span><span className="nav-label">{label}</span>{id==='review'&&(questions.length+errorNotes.notes.filter(n=>n.status==='open').length)>0&&<small>{questions.length+errorNotes.notes.filter(n=>n.status==='open').length}</small>}{id==='contest'&&contests.active?.state==='running'&&<small>идёт</small>}</button>)}</nav>
     <div className="sidebar-foot"><button aria-label="Жизнь" aria-current={navPage==='life'?'page':undefined} className={'nav-life'+(navPage==='life'?' selected':'')} onClick={()=>navigate('life')}><span className="nav-icon" aria-hidden="true"><Emblem name="life"/></span><span className="nav-label">Жизнь</span></button><button type="button" aria-label="Проиграть полную анимацию экрана" title={screenHasMotion?'Проиграть полную анимацию этого экрана':'У этого экрана нет анимации входа'} disabled={!screenHasMotion} onClick={()=>replayScreenMotion()}><span className="nav-icon" aria-hidden="true"><Emblem name="motion"/></span><span className="nav-label">Анимация</span></button><button aria-label="Настройки" aria-current={page==='settings'?'page':undefined} className={page==='settings'?'selected':''} onClick={()=>navigate('settings')}><span className="nav-icon" aria-hidden="true"><Emblem name="settings"/></span><span className="nav-label">Настройки</span></button></div>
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
   </nav>:<span>{inBank?'Банк задач':page==='life'?(route.lifeView==='day'?'Жизнь / Лист дня':route.lifeView==='retro'?'Жизнь / Ретроспектива':'Покои · Оранжерея'):page==='practice'?'Стол':page==='contest'?'Симулятор контеста':page==='library'?(route.notes?'Библиотека / Пометы':'Библиотека'):page==='side-quests'?'Боковой флигель · Сайд-квесты':page==='review'?'Разбор и история':page==='settings'?'Настройки':'План и повторения'}</span>}<div className="topbar-actions">{theoryWidthControl}{inPracticeTask&&!standaloneTheoryReading&&<WidthSlider compact className="practice-width-control" label="Ширина листа" value={practiceWidth.isCustom?practiceWidth.value:sheetWidth} min={PRACTICE_WIDTH.min} max={PRACTICE_WIDTH.max} step={PRACTICE_WIDTH.step} defaultValue={sheetWidth} isCustom={practiceWidth.isCustom} onChange={practiceWidth.setValue} onReset={practiceWidth.reset}/>}<WorkModeButton/><button type="button" className="quiet topbar-search-btn" aria-label="Поиск ⌘K" onClick={()=>setPaletteOpen(true)}><ToolbarIcon name="search"/><span>Поиск</span><kbd>⌘K</kbd></button>{demoProfile&&<span className="demo-profile">Тестовый профиль · синтетические данные</span>}<HeroLauncher character={character} onOpen={heroPanel.launch}/></div></header>
   <main className={'main '+(page==='practice'?'practice-main':page==='life'?'life-main':'')}>
     
     {pendingCommand&&<div className="alert">Ответ на предыдущую команду не получен.<button onClick={()=>run(async()=>{await enqueue(retryPendingCommand);})}>Проверить повтором прежней команды</button></div>}
     {trackDialogOpen&&today&&<TrackDialog tracks={trackList} activeId={activeTrackId} problems={catalog?.problems||[]}
       sectionNames={sections} busy={trackSaving} onClose={()=>setTrackDialogOpen(false)} onSave={saveTrack}/>}
     {page==='life'&&<Suspense fallback={<div className="lazy-fallback" aria-busy="true" aria-label="Открываем Покои" style={LIFE_FALLBACK}/>}><LifeWorkspace route={route} onNavigate={navigateRoute}/></Suspense>}
     {page==='today'&&<>
       {(()=>{
         const prefs=character.data.preferences?.preferences;
         const nextItem=(plan?.items||[]).find(p=>!completedIds.has(p.id));
         const bannerTask:BannerTask|null=hasOpenAttempt&&attempt?.problem?{kind:'attempt',state:attempt.state,problem:attempt.problem}:nextItem?{kind:'next',problem:nextItem}:null;
         const count=plan?.items?.length||0;
         const word=count%10===1&&count%100!==11?'задачу':count%10>=2&&count%10<=4&&(count%100<10||count%100>=20)?'задачи':'задач';
         return <TodayBanner
           dateLabel={new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}
           subtitle={count?`Твой стол в Белом Атласе · план на ${count} ${word}`:'Твой стол в Белом Атласе'}
           actions={trackButton||undefined}
           hud={<TodayHud model={todayStats}/>}
           task={bannerTask}
           sections={sections}
           busy={busy}
           onTask={()=>bannerTask&&start(bannerTask.problem)}
           character={character}
           showHero={prefs?.rpg_visible!==false&&!prefs?.focus_mode&&!heroPanel.pinned}
           dayDone={!bannerTask&&count>0&&completedTodayCount>=count?{solved:todayStats.todayData.solved,clean:todayStats.todayData.clean,minutes:todayStats.todayData.minutes+todayStats.todayData.readingMinutes,streak:todayStats.currentStreak}:null}
           onExtra={()=>document.querySelector('.v8-deck')?.scrollIntoView({behavior:'smooth',block:'center'})}
           onOpenHero={heroPanel.launch}
         />;
       })()}
       <CheckinToast banner={character.dailyCheckinBanner} onDismiss={character.dismissDailyCheckin}/>
       {trackChangedHint&&plan&&<div className="alert track-refresh-banner">
         <span>Трек изменён — план дня на сегодня ещё собран по прошлому треку.</span>
         <button type="button" disabled={busy} onClick={()=>run(async()=>{await send('learning/daily-plans','POST',{refresh:true,expected_revision:plan.revision});setTrackChangedHint(false);await load(['today']);})}>Пересобрать план дня</button>
       </div>}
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
           onRefreshPlan={()=>run(async()=>{if(!plan)return;await send('learning/daily-plans','POST',{refresh:true,expected_revision:plan.revision});await load(['today']);})}
           onReload={()=>run(load)}
           onStart={start}
           onTakeExtra={takeExtra}
           handwriting={handwriting}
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
             {pending&&<div className="recent-foot"><span className="sync-state pending">Повторения пересчитываются…</span></div>}
           </section>;
         })()}
       </aside></div>
     </>}
     {page==='practice'&&!inBank&&(standaloneTheoryReading?(visiblePanel?<TheoryReader material={visiblePanel} discipline={readerDiscipline} {...readerLocation} onClose={closeMaterial} closeLabel={theoryCloseLabel}/>:materialPlaceholder):routePending?<SheetSkeleton label="Загрузка попытки" lines={5}/>:!attempt||attemptUnavailable?<section className="empty card"><h1>Нет текущей попытки</h1><p>Выберите задачу из плана или материалов.</p><button className="primary" onClick={()=>navigate('today')}>Открыть план →</button></section>:<Workspace key={attempt.id}
       embeddedNavigation={practiceEmbeddedNav} returnLabel={practiceReturnLabel} attempt={attempt} draft={draft} saveState={pendingCommand?'unknown':saveState} active={active} verifying={verifying} visible={visible} busy={busy} panel={visiblePanel} materialPending={route.material&&!visiblePanel?materialPlaceholder:null} readerLocation={readerLocation} pending={pending} skillState={attemptSkillState} verdicts={verdicts} effectiveSupport={effectiveSupport} overrideReason={overrideReason} adminPassword={adminPassword} errorTag={errorTag} errorRule={errorRule} resolvedErrorIds={resolvedErrorIds} solutionText={solutionText} nextHarder={nextHarder} nextDaily={nextDaily} beforeSummary={beforeSummary} afterSummary={character.data.summary} opResult={character.lastOperation} loadout={character.data.loadout} catalogItems={character.data.catalog?.items||[]} rpgVisible={character.data.preferences?.preferences?.rpg_visible!==false&&!focusMode} freshness={freshness} reflection={reflection} question={question} restore={restore}
       updatedTheory={updatedTheory} trackDigest={trackDigest} activeTrackBadge={activeTrack?.badge_label} onDraft={changeDraft} onSave={()=>enqueue(()=>persist())} onPause={()=>enqueue(()=>persist({state:attempt.state==='running'?'paused':'running'}))} onHelp={help} onCloseMaterial={closeMaterial} onSubmit={submitAttempt} onCheck={checkAttempt} onRecheck={recheckAttempt} onRunSamples={runCodeSamples} onLoadSolution={loadSolution}
       codeJudge={attempt.problem.answer_format==='code' ? {path:'practice/attempts/'+attempt.id,request:api,mutate:(suffix:string,body:JsonRecord)=>mutateCodeJudge(attempt.id,suffix,body)} : undefined} onFinish={finish}
       handwriting={!attempt.assessment_context&&attempt.problem.pool==='train'?<Handwritten attempt={attempt} problem={attempt.problem} transport={handwriting}/>:null}
       onAbandon={()=>enqueue(async()=>{await persist({state:'abandoned'});await load(['current','today','progress','history']);navigate('today');})} onToday={returnFromWorkspace}
       onVerdict={(id:string,value:string)=>setVerdicts({...verdicts,[id]:value})} onEffectiveSupport={setEffectiveSupport} onOverrideReason={setOverrideReason} onAdminPassword={setAdminPassword}
       onErrorTag={setErrorTag} onErrorRule={setErrorRule}
       onToggleResolvedError={(id:string)=>setResolvedErrorIds(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id])}
       onSetFreshnessAll={setFreshness} onFreshness={(key:string,value:boolean|null)=>setFreshness({...freshness,[key]:value})} onReflection={setReflection} onQuestion={setQuestion} onAddQuestion={addQuestion}
       onResolve={(q:ReviewQuestion)=>run(async()=>{await send('practice/questions/'+q.id,'PATCH',{expected_revision:q.revision,status:'resolved'});receive(await api<Attempt>('practice/attempts/'+attempt.id));await load(['questions']);})}
       onCorrect={(reason:string)=>run(async()=>{const a=aRef.current!;setBeforeSummary(character.data.summary?structuredClone(character.data.summary):null);const result=await send('practice/attempts/'+a.id+'/assessment','PATCH',completePayload(a,{reason}));receive(result);setAdminPassword('');if(result.character_operation_id)void character.wait(result.character_operation_id);if(errorNotes.loaded)void errorNotes.refresh();await load(['today','progress','history','questions']);})}
       dayProgress={plan?.items?.length?{closed:completedTodayCount,total:plan.items.length}:null}
       onAddRule={(rule:string)=>run(async()=>{const a=aRef.current!;setBeforeSummary(character.data.summary?structuredClone(character.data.summary):null);const result=await send('practice/attempts/'+a.id+'/assessment','PATCH',completePayload(a,{error_rule:rule,reason:'Правило ошибки записано из итогов попытки'}));receive(result);setErrorRule(rule);if(result.character_operation_id)void character.wait(result.character_operation_id);if(errorNotes.loaded)void errorNotes.refresh();await load(['today','progress','history','questions']);})}
       onStartHarder={(problem:CatalogProblem)=>void start(problem)}
       onStartNext={()=>void startNextDaily()}
       onOpenInventory={(slot?:string)=>{if(slot)character.setSlot(slot);heroPanel.launch((document.activeElement as HTMLElement|null)||document.body);}}
       onApprove={(id:string)=>run(async()=>{receive(await send('practice/proposals/'+id+'/approve','POST',{}));await load(['today','progress','history','questions']);})}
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
       {dataLoading?<SheetSkeleton label="Загрузка задач" heading={false}/>:catalogError?<ErrorNotice message="Не удалось загрузить задачи." onRetry={()=>run(load)} retryLabel="Повторить загрузку"/>:
         route.atlasTopic&&!bankTopic?<p>Тема недоступна.</p>:<ProblemBank
           problems={route.topicId?topicProblems(undefined,(catalog?.problems||[]).filter(p=>p.topic_id===route.topicId)):topicProblems(bankTopic,catalog?.problems||[])} busy={busy} query={libraryQuery} section={librarySection}
           onQuery={setLibraryQuery} onSection={setLibrarySection} onPreview={p=>previewProblem(catalogProblem(p))} onStart={p=>start(catalogProblem(p))}/>}
       </div>
     </section>}
     {page==='contest'&&<ContestWorkspace key={viewedContest?.id||'contest-list'}
       catalog={catalog}
       activeTrack={activeTrack}
       contests={contests.list}
       viewedContest={viewedContest}
       busy={busy}
       sections={sections}
       onSelectContest={contestId=>{contests.setSelected(contestId?contests.list.find(item=>item.id===contestId)||null:null);go({page:'contest',contestId});}}
       onStartContest={async payload=>{await run(async()=>{const created=await send('practice/contests','POST',payload);contests.setActive(created);contests.setSelected(created);go({page:'contest',contestId:created.id});});}}
       onSaveAnswer={async(contest,patch)=>{
         try{
           const updated=await send('practice/contests/'+contest.id,'PATCH',{expected_revision:contest.revision,...patch});
           contests.setActive(updated);
           return updated;
         }catch(error){
           if((error as ApiError).status===409)await contests.refresh(routeRef.current.contestId);
           throw error;
         }finally{setPendingCommand(unknownCommand());}
       }}
       onSampleRun={async(contest,problemId,code)=>{await run(async()=>{const res=await send('practice/contests/'+contest.id+'/sample-run','POST',{expected_revision:contest.revision,problem_id:problemId,code});contests.setActive(res.contest);});}}
       onFinishContest={async(contest,record)=>{await run(async()=>{
         const finished=await send('practice/contests/'+contest.id+'/finish','POST',{expected_revision:contest.revision,record_to_learning:record});
         contests.setActive(null);
         contests.setSelected(finished);
         go({page:'contest',contestId:finished.id});
         window.scrollTo({top:0});
         await load(['today','progress','history']);
       });}}
       onAbandonContest={async contest=>{await run(async()=>{
         await send('practice/contests/'+contest.id+'/abandon','POST',{expected_revision:contest.revision});
         contests.setActive(null);
         contests.setSelected(null);
         go({page:'contest'});
       });}}
       onLoadSolution={async(contestId,problemId,signal)=>{
         const result=await api('practice/contests/'+contestId+'/problems/'+encodeURIComponent(problemId)+'/solution','GET',undefined,signal);
         return result.text;
       }}
       onSaveReview={async(contest,problemId,review)=>{
         try{
           const updated=await send('practice/contests/'+contest.id+'/problems/'+encodeURIComponent(problemId)+'/self-review','PATCH',{expected_revision:contest.revision,...review});
           contests.setSelected(current=>current?.id===updated.id?updated:current);
           contests.setList(current=>current.map(item=>item.id===updated.id?updated:item));
         }catch(error){
           if((error as ApiError).status===409)await contests.refresh(routeRef.current.contestId);
           throw error;
         }finally{setPendingCommand(unknownCommand());}
       }}
       onOpenAttempt={openAttempt}
     />}
     {page==='library'&&(route.material?(visiblePanel?<TheoryReader material={visiblePanel} discipline={readerDiscipline} {...readerLocation} onClose={closeMaterial} closeLabel="В библиотеку"/>:materialPlaceholder):<>
       <LibraryAtlas catalog={catalog} loading={dataLoading} catalogError={catalogError} route={route} skills={progress?.skills||null} progressPending={pending} activeTrack={activeTrack} trackButton={trackButton} attempt={attempt} solvedProblemIds={solvedProblemIds}
         character={character} notes={theoryNotes} onHero={heroPanel.launch} onNavigate={navigateFromAtlas} onOpen={openAtlasLeaf} onRetry={()=>run(load)}
         onSearch={()=>setPaletteOpen(true)}
         onTrial={trial=>{try{sessionStorage.setItem('crucible-contest-preset',JSON.stringify({count:trial.problem_count,minutes:trial.suggested_minutes,title:'Пробник · '+trial.id}));}catch{/* Без пресета откроется обычный конструктор. */}navigate('contest');}}/>
       {!route.notes&&<>
         <LibraryCatalog filtered={!!(libraryQuery||librarySection)}>{()=>
         <ProblemBank problems={topicProblems(undefined,catalog?.problems||[])} busy={busy} query={libraryQuery} section={librarySection}
           onQuery={setLibraryQuery} onSection={setLibrarySection} onPreview={p=>previewProblem(catalogProblem(p))} onStart={p=>start(catalogProblem(p))}>
           <div className="topic-grid">{sortMaterials((catalog?.topics||[]).filter(t=>!isSideQuestTopic(t))).filter(t=>[t.id,t.title,...(t.skill_ids||[])].join(' ').toLowerCase().includes(libraryQuery.toLowerCase())).map(t=><section className="card" key={t.id}><h2><MathText text={t.title} inline/></h2><button onClick={()=>readMaterial(t.id)}>Открыть трактат →</button></section>)}</div>
           <h2>Задачи</h2>
         </ProblemBank>
         }</LibraryCatalog>
         {catalog&&<ExtensionBank key={catalog.content_release_id} releaseId={catalog.content_release_id}
           busy={busy} onPreview={previewProblem} onStart={start}/>}
       </>}
     </>)}
     {page==='side-quests'&&(route.material?(visiblePanel?<TheoryReader material={visiblePanel} discipline={readerDiscipline} {...readerLocation} onClose={closeMaterial} closeLabel="К сайд-квестам"/>:materialPlaceholder):<SideQuests catalog={catalog} loading={dataLoading} catalogError={catalogError} route={route} notes={theoryNotes} onNavigate={navigateFromSideQuests} onRetry={()=>run(load)} onSearch={()=>setPaletteOpen(true)}/>)}
     {page==='settings'&&<SettingsPage
       settings={today?.settings}
       preferences={character.data.preferences?.preferences}
       prefsBusy={character.busy}
       busy={busy}
       syncLabel={pending?'Повторения пересчитываются':progress?'Синхронизировано':'Нет связи с планировщиком'}
       exportJob={job}
       onSaveLearning={patch=>run(async()=>{if(!today)return;const settings=await send<JsonRecord,LearningSettings>('learning/settings','PATCH',{expected_revision:today.settings.revision,timezone:today.settings.timezone,...patch});setToday(current=>current?{...current,settings}:current);if(patch.timezone)setZone(patch.timezone);})}
       onPreference={(key,value)=>character.run(async()=>{await character.mutate('me/preferences','PATCH',{expected_revision:character.data.preferences?.revision,...character.data.preferences?.preferences,[key]:value});await character.refresh();})}
       onExport={()=>run(async()=>{const j=await send('reports/jobs','POST',{});setJob(j);})}
       onCheckExport={exportStudyData}
       onLogout={()=>run(async()=>{await api('practice/auth/logout','POST',{});localStorage.removeItem('crucible-character-command');forgetHeroFrame();setLogged(false);setCsrf('');})}
     />}
     {page==='review'&&<ReviewPage route={route} go={go} history={history} questions={questions} errorNotes={errorNotes} busy={busy}
       onOpenAttempt={openAttempt}
       onUpdateErrorNote={async(note,patch)=>{await run(async()=>{const updated=await send<Practice.UpdateErrorNote>('practice/error-notes/'+encodeURIComponent(note.id),'PATCH',{expected_revision:note.revision,...patch});errorNotes.replace(updated);void errorNotes.refresh();});}}/>}
     <CommandPalette
       open={paletteOpen}
       onClose={()=>setPaletteOpen(false)}
       problems={catalog?.problems||[]}
       topics={catalog?.topics||[]}
       theoryNotes={theoryNotes.notes}
       errorNotes={errorNotes.notes}
       onOpenProblem={p=>previewProblem(catalogProblem(p))}
       onOpenTopic={t=>readMaterial(t.id)}
       onOpenTheoryNote={n=>openTheoryOnDesk({page:'practice',topicId:n.topic_id,material:n.material_kind,releaseId:n.content_release_id||catalog?.content_release_id,chapter:n.chapter_index,noteId:n.id})}
       onOpenAttempt={openAttempt}
       commands={paletteCommands}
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
     <div className="reward-announcement" role="status" aria-live="polite">
       {character.message&&<p className={summaryOnScreen?'sr-only':'reward-summary-line'}>{character.message}</p>}
       {character.recentRewards.length>0&&<div className="reward-toast-list">{character.recentRewards.map(item=><article className="reward-toast-card" key={item.id}>
         {item.icon_path&&<img className="reward-toast-thumb" src={item.icon_path} alt=""/>}
         <div className="reward-toast-body"><small>Получен новый предмет · не надет автоматически</small><strong>{item.name}</strong><span>{item.requirement_text}</span></div>
         <div className="reward-toast-actions">{item.slot&&<button className="text-button" onClick={e=>{character.setSlot(item.slot!);heroPanel.launch(e.currentTarget);character.dismissRewards();}}>Открыть в инвентаре →</button>}<button aria-label="Скрыть уведомление о награде" onClick={character.dismissRewards}>×</button></div>
       </article>)}</div>}
     </div>
     <footer><span>Crucible</span><span>Подготовка к магистратуре · треки и контесты</span></footer>
   </main></div>
 </div><nav className="mobile-nav" aria-label="Мобильная навигация">{([['today','today','Сегодня'],['life','life','Жизнь'],['practice','practice','Стол'],['library','library','Библиотека'],['review','questions','Разбор']] as const).map(([id,icon,label])=><button key={id} aria-current={navPage===id&&!moreOpen?'page':undefined} onClick={()=>{setMoreOpen(false);navigate(id as Page);}} onTouchStart={id==='practice'?warmDeskEditors:undefined}><span className="mobile-nav-icon" aria-hidden="true"><Emblem name={icon}/></span><span className="mobile-nav-label">{label}</span>{id==='review'&&reviewBadge>0&&<small className="mobile-nav-badge">{reviewBadge}</small>}</button>)}<button aria-expanded={moreOpen} aria-controls="more-sheet" aria-current={(moreOpen||moreActive)?'page':undefined} onClick={()=>setMoreOpen(!moreOpen)}><span className="mobile-nav-icon" aria-hidden="true"><Emblem name="more"/></span><span className="mobile-nav-label">Ещё</span>{contests.active?.state==='running'&&<small className="mobile-nav-badge is-dot" aria-hidden="true"/>}</button></nav>{moreOpen&&<><div className="more-backdrop" aria-hidden="true" onClick={()=>setMoreOpen(false)}/><section id="more-sheet" className="more-sheet" role="dialog" aria-label="Остальные экраны"><header className="more-sheet-head"><span className="more-sheet-brow">◆ Ещё</span><button type="button" className="more-sheet-close" aria-label="Закрыть" onClick={()=>setMoreOpen(false)}>×</button></header><div className="more-sheet-grid">{([
   ['search','Поиск','Темы и задачи',()=>setPaletteOpen(true),false],
   ['contest','Контест',contests.active?.state==='running'?'Идёт сейчас':'Пробники',()=>navigate('contest'),navPage==='contest'],
   ['sidequests','Сайд-квесты','Вне трека',()=>navigate('side-quests'),navPage==='side-quests'],
   ['history','История попыток','Завершённые',()=>navigateRoute({page:'review',reviewTab:'history'}),false],
   ...(screenHasMotion?[['motion','Анимация','Сцена экрана',()=>requestAnimationFrame(()=>replayScreenMotion()),false] as const]:[]),
   ['settings','Настройки','План и чтение',()=>navigate('settings'),page==='settings'],
  ] as const).map(([icon,label,note,act,current])=><button key={icon} type="button" aria-current={current?'page':undefined} onClick={()=>{setMoreOpen(false);act();}}><span className="more-sheet-icon" aria-hidden="true"><Emblem name={icon}/></span><span className="more-sheet-text"><b>{label}</b><small>{note}</small></span></button>)}</div></section></>}<CharacterDock character={character} panel={heroPanel}/><Toaster>{error&&<ErrorNotice message={error} onRetry={errorRetry?.message===error&&!busy?()=>{void run(errorRetry.work);}:undefined} onDismiss={()=>{setError('');setErrorRetry(null);}}/>}</Toaster></StudyNavigation.Provider></TheoryCodeContext.Provider></TheoryNotesContext.Provider>;
}
/** Наведение на «Стол»: CodeMirror (~190 КБ сжатого) начинает грузиться сразу, не дожидаясь простоя. */
/** Заглушка модуля Жизни в форме её стеклянного листа: чертёж загрузки обводит скруглённый лист, а не прямой учебный. */
const LIFE_FALLBACK:React.CSSProperties={flex:'1 1 auto',margin:'12px 18px 14px',minHeight:'calc(100dvh - 82px)',borderRadius:28,background:'rgba(14,24,30,.42)'};
function warmDeskEditors(){void import('./MathEditor');void import('./PythonEditor');}
// Жизнь открывается без заглушки модуля: код подгружается заранее, когда браузер свободен
if(typeof window!=='undefined')(window.requestIdleCallback||((fn:()=>void)=>window.setTimeout(fn,2500)))(()=>{void import('./life/LifeWorkspace');});
createRoot(document.getElementById('root')!).render(<App/>);
prefetchEditors();
