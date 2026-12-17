// Пометы на полях и сохранённые кодовые блоки теории: состояние, загрузка и команды practice.
import {useRef, useState} from 'react';
import {api, send, type ApiError} from './api';
import type {Practice} from './contracts.gen';
import type {CreateTheoryNoteInput, TheoryNote, TheoryNotesController, UpdateTheoryNoteInput} from './TheoryNotesModel';
import type {SavedTheoryCodeBlock, SaveTheoryCodeInput, TheoryCodeController} from './TheoryCodeModel';

/** onCommandFailed вызывается, когда исход команды мог остаться неизвестным. */
export function useTheoryNotes(onCommandFailed:()=>void):TheoryNotesController{
 const [theoryNotesList,setTheoryNotesList]=useState<TheoryNote[]>([]),[notesLoading,setNotesLoading]=useState(false),[notesBusy,setNotesBusy]=useState(false),[notesError,setNotesError]=useState('');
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
 return {
  notes:theoryNotesList,
  loading:notesLoading,
  busy:notesBusy,
  error:notesError,
  clearError:()=>setNotesError(''),
  refresh:refreshTheoryNotes,
  create:async(input:CreateTheoryNoteInput)=>{
   setNotesBusy(true);setNotesError('');
   try{
    const created:TheoryNote=await send<Practice.CreateTheoryNote>('practice/theory-notes','POST',input);
    setTheoryNotesList(prev=>[created,...prev.filter(item=>item.id!==created.id)]);
    return created;
   }catch(e){
    onCommandFailed();
    setNotesError((e as Error).message||'Не удалось сохранить помету');
    throw e;
   }finally{setNotesBusy(false);}
  },
  update:async(target:TheoryNote,patch:UpdateTheoryNoteInput)=>{
   setNotesBusy(true);setNotesError('');
   try{
    const updated:TheoryNote=await send<Practice.UpdateTheoryNote>('practice/theory-notes/'+encodeURIComponent(target.id),'PATCH',{expected_revision:target.revision,...patch});
    setTheoryNotesList(prev=>prev.map(item=>item.id===updated.id?updated:item));
    return updated;
   }catch(e){
    onCommandFailed();
    setNotesError((e as Error).message||'Не удалось обновить помету');
    throw e;
   }finally{setNotesBusy(false);}
  },
  remove:async(target:TheoryNote)=>{
   setNotesBusy(true);setNotesError('');
   try{
    await send<Practice.DeleteTheoryNote>('practice/theory-notes/'+encodeURIComponent(target.id)+'/delete','POST',{expected_revision:target.revision});
    setTheoryNotesList(prev=>prev.filter(item=>item.id!==target.id));
   }catch(e){
    onCommandFailed();
    setNotesError((e as Error).message||'Не удалось удалить помету');
    throw e;
   }finally{setNotesBusy(false);}
  },
  };
}

export function useTheoryCode(onCommandFailed:()=>void):TheoryCodeController{
 const [theoryCodeList,setTheoryCodeList]=useState<SavedTheoryCodeBlock[]>([]),[codeLoading,setCodeLoading]=useState(false),[codeError,setCodeError]=useState('');
 const theoryCodeRef=useRef<SavedTheoryCodeBlock[]>([]),codeQueueRef=useRef<Promise<unknown>>(Promise.resolve());
 theoryCodeRef.current=theoryCodeList;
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
 const enqueueCode=<T,>(work:()=>Promise<T>):Promise<T>=>{
  const next=codeQueueRef.current.then(work,work);
  codeQueueRef.current=next.catch(()=>{});
  return next;
 };
 return {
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
    const saved:SavedTheoryCodeBlock=await send<Practice.SaveTheoryCode>(path,'PUT',{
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
    if((e as ApiError).status===409){
     await refreshTheoryCode();
     const refreshed=findCurrent(theoryCodeRef.current);
     return await attemptSave(refreshed?.revision??0);
    }
    onCommandFailed();
    setCodeError((e as Error).message||'Не удалось сохранить кодовый блок');
    throw e;
   }
  }),
  reset:(topicId,materialKind,blockId)=>enqueueCode(async()=>{
   const current=theoryCodeRef.current.find(b=>b.topic_id===topicId&&b.material_kind===materialKind&&b.block_id===blockId);
   if(!current)return;
   const path='practice/theory-code/'+encodeURIComponent(topicId)+'/'+materialKind+'/'+encodeURIComponent(blockId)+'/reset';
   try{
    await send<Practice.ResetTheoryCode>(path,'POST',{expected_revision:current.revision});
    const nextList=theoryCodeRef.current.filter(b=>!(b.topic_id===topicId&&b.material_kind===materialKind&&b.block_id===blockId));
    theoryCodeRef.current=nextList;
    setTheoryCodeList(nextList);
    setCodeError('');
   }catch(e){
    onCommandFailed();
    setCodeError((e as Error).message||'Не удалось сбросить кодовый блок');
    throw e;
   }
  }),
  refresh:refreshTheoryCode,
 };
}
