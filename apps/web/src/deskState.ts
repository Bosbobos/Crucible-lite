// Состояние «стола»: последняя открытая теория и режим (задача/теория) — между вкладками и сессиями,
// видимость страницы и подписи маршрутов для истории переходов.
import type {Attempt, Catalog, MaterialPanel} from './domainTypes';
import type {Route} from './BrowserNavigation';
import {atlasDisciplines} from './LibraryAtlasModel';
import type {TheoryKind} from './StudyNavigation';

export function subscribeVisibility(notify:()=>void){
 document.addEventListener('visibilitychange',notify);
 return ()=>document.removeEventListener('visibilitychange',notify);
}
export const isVisible=()=>document.visibilityState==='visible';

export type DeskTheoryState={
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

export function readDeskMode():'task'|'theory'{
 try{return localStorage.getItem(DESK_MODE_KEY)==='theory'?'theory':'task';}catch{return 'task';}
}

export function writeDeskMode(mode:'task'|'theory'){
 try{localStorage.setItem(DESK_MODE_KEY,mode);}catch{/* Игнорируем ошибки storage */}
}

export function readDeskTheory():DeskTheoryState|null{
 try{
  const raw=localStorage.getItem(DESK_THEORY_KEY);
  if(!raw)return null;
  const parsed=JSON.parse(raw);
  if(parsed&&typeof parsed.topicId==='string'&&(parsed.material==='core'||parsed.material==='theory'))return parsed;
 }catch{/* Игнорируем ошибки storage */}
 return null;
}

export function writeDeskTheory(value:DeskTheoryState|null){
 try{
  if(value)localStorage.setItem(DESK_THEORY_KEY,JSON.stringify(value));
  else localStorage.removeItem(DESK_THEORY_KEY);
 }catch{/* Игнорируем ошибки storage */}
}

export function describeNavRoute(
 r:Route,
 ctx:{attempt?:Attempt|null;catalog?:Catalog|null;panel?:MaterialPanel|null;deskTheory?:DeskTheoryState|null},
):{kind:string;label:string}{
 if(r.page==='practice'){
  if(r.material==='core'||r.material==='theory'){
   const topic=ctx.catalog?.topics?.find(t=>t.id===r.topicId);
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
 if(r.page==='life')return {kind:'Жизнь',label:r.lifeView==='day'?(r.lifeDate||'Лист дня'):r.lifeView==='retro'?'Ретроспектива':'Покои'};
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
 if(r.page==='settings')return {kind:'Раздел',label:'Настройки'};
 if(r.page==='review'){
  return {kind:'Разбор',label:r.reviewTab==='questions'?'Вопросы':r.reviewTab==='history'?'История попыток':'Журнал ошибок'};
 }
 return {kind:'Раздел',label:'Сегодня'};
}
