// Журнал ошибок и контесты: списки practice, их загрузка и локальные обновления после команд.
import {useState} from 'react';
import type {MutableRefObject} from 'react';
import {api} from './api';
import type {Contest, ContestsListResponse, ErrorNotesResponse} from './domainTypes';
import type {Route} from './BrowserNavigation';
import type {ErrorNote, ErrorSummary} from './ErrorLog';

export function useErrorNotes(setError:(message:string)=>void){
 const [errorNotesList,setErrorNotesList]=useState<ErrorNote[]>([]),[errorSummary,setErrorSummary]=useState<ErrorSummary|null>(null),[errorNotesLoading,setErrorNotesLoading]=useState(false),[errorNotesLoaded,setErrorNotesLoaded]=useState(false);
 async function refreshErrorNotes(){
  setErrorNotesLoading(true);
  try{
   const data=await api<ErrorNotesResponse>('practice/error-notes');
   setErrorNotesList(Array.isArray(data?.notes)?data.notes:[]);
   setErrorSummary(data?.summary||null);
   setErrorNotesLoaded(true);
  }catch(e){
   setError((e as Error).message||'Не удалось загрузить журнал ошибок');
  }finally{
   setErrorNotesLoading(false);
  }
 }
 return {
  notes:errorNotesList,summary:errorSummary,loading:errorNotesLoading,loaded:errorNotesLoaded,
  refresh:refreshErrorNotes,
  replace:(updated:ErrorNote)=>setErrorNotesList(prev=>prev.map(item=>item.id===updated.id?updated:item)),
 };
}

/** routeRef нужен, чтобы ответ для уже покинутого контеста не перезаписал выбранный. */
 export function useContests(routeRef:MutableRefObject<Route>){
 const [contestsList,setContestsList]=useState<Contest[]>([]),[activeContest,setActiveContest]=useState<Contest|null>(null),[selectedContest,setSelectedContest]=useState<Contest|null>(null);
 async function refreshContests(selectId?:string){
  try{
   const data=await api<ContestsListResponse>('practice/contests');
   if(routeRef.current.page==='contest'&&routeRef.current.contestId!==selectId)return;
   const items:Contest[]=Array.isArray(data?.contests)?data.contests:[];
   setContestsList(items);
   setActiveContest(data?.active_contest||null);
   if(selectId){
    setSelectedContest(items.find(c=>c.id===selectId)||null);
   }else{
    setSelectedContest(null);
   }
  }catch{/* Контесты могут быть временно недоступны */}
 }
 return {
  list:contestsList,setList:setContestsList,
  active:activeContest,setActive:setActiveContest,
  selected:selectedContest,setSelected:setSelectedContest,
  refresh:refreshContests,
 };
}
