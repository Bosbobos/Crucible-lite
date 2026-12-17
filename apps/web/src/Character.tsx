import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {CharacterScene} from './CharacterScene';
import {Emblem} from './Emblem';
import {LoadoutController} from './LoadoutController';
import {LevelProgress} from './CharacterWorkbench';
import type {ApiError} from './api';
import type {CharacterData, CharacterItem, CharacterOperation, CharacterSummary, JsonRecord} from './domainTypes';
type API=<T=any>(path:string,method?:string,body?:object)=>Promise<T>;
const prefix='/api/character/v1/';

export function useCharacter(logged:boolean,api:API){
 const [data,setData]=useState<CharacterData>({}),[status,setStatus]=useState('loading'),[message,setMessage]=useState(''),[recentRewards,setRecentRewards]=useState<CharacterItem[]>([]),[lastOperation,setLastOperation]=useState<CharacterOperation|null>(null),[dailyCheckinBanner,setDailyCheckinBanner]=useState<{delta:number;streak:number;date:string}|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const writer=useRef<LoadoutController|null>(null);if(!writer.current)writer.current=new LoadoutController(api,localStorage);
 const [slot,setSlot]=useState('chest');
 const controller=writer.current;useSyncExternalStore(controller.subscribe,controller.snapshot);
 const generation=useRef(0),notified=useRef(new Set<string>()),catalogRef=useRef<CharacterItem[]>([]),checkinClaimedRef=useRef<string|null>(null);
 catalogRef.current=data.inventory?.items||data.catalog?.items||[];
 async function inventory(){
  let offset=0,items:CharacterItem[]=[];let total=0;
  do{const page=await api(prefix+'me/inventory?offset='+offset+'&limit=60');items.push(...page.items);total=page.total??items.length;offset=items.length;if(!page.items.length)break;}while(offset<total);
  return {items,total};
 }
 async function refresh(full=false){
  const token=++generation.current;
  const keys=['summary','catalog','preferences','inventory','path',...(full?['journal']:[])];
  // Каждый ответ применяем сразу: образ на «Сегодня» не ждёт постраничного инвентаря.
  const results=await Promise.allSettled(keys.map(k=>(k==='inventory'?inventory():api(prefix+(k==='catalog'?k:'me/'+k))).then(value=>{
   if(token!==generation.current)return value;
   if(k==='inventory'&&value?.items)catalogRef.current=value.items;
   else if(k==='catalog'&&value?.items&&!catalogRef.current.length)catalogRef.current=value.items;
   setData(previous=>({...previous,[k]:value}));
   return value;
  })));
  if(token!==generation.current)return;
  setStatus(results.some(r=>r.status==='rejected')?'stale':'current');
 }
 useEffect(()=>{if(logged){void controller.initialize();void refresh();}else{generation.current++;controller.reset();setData({});setRecentRewards([]);setLastOperation(null);setDailyCheckinBanner(null);checkinClaimedRef.current=null;setStatus('loading');}return()=>{generation.current++;controller.reset();};},[logged]);
 useEffect(()=>{
  const dc=data.summary?.daily_checkin;
  if(!logged||!dc||dc.claimed_today)return;
  if(checkinClaimedRef.current===dc.date)return;
  checkinClaimedRef.current=dc.date;
  let cancelled=false;
  api(prefix+'me/daily-checkin','POST',{command_id:crypto.randomUUID()}).then(res=>{
   if(cancelled)return;
   if(res?.claimed){
    setDailyCheckinBanner({delta:Number(res.delta||0),streak:Number(res.streak||1),date:String(res.date||dc.date)});
   }
   void refresh();
  }).catch(()=>{checkinClaimedRef.current=null;});
  return()=>{cancelled=true;};
 },[logged,data.summary?.daily_checkin?.date,data.summary?.daily_checkin?.claimed_today]);
 async function mutate(path:string,method:string,body:JsonRecord){
  if(localStorage.getItem('crucible-character-command'))throw new Error('Проверьте неподтверждённую команду образа.');
  const request={path:prefix+path,method,body:{command_id:crypto.randomUUID(),...body}};
  localStorage.setItem('crucible-character-command',JSON.stringify(request));
  try{const result=await api(request.path,method,request.body);localStorage.removeItem('crucible-character-command');return result;}
  catch(e){const status=(e as ApiError).status;if(status!==undefined&&status>=400&&status<500)localStorage.removeItem('crucible-character-command');throw e;}
 }
 async function run(work:()=>Promise<void>){setBusy(true);setError('');try{await work();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 async function retry(){
  if(controller.inFlight){await controller.retry();return;}
  await run(async()=>{const saved=localStorage.getItem('crucible-character-command');if(!saved)return;const request=JSON.parse(saved);try{await api(request.path,request.method,request.body);localStorage.removeItem('crucible-character-command');await refresh(true);}catch(e){const st=(e as ApiError).status;if(st!==undefined&&st>=400&&st<500)localStorage.removeItem('crucible-character-command');throw e;}});
 }
 async function wait(correlation:string){
  if(!correlation||notified.current.has(correlation))return;
  setMessage('Попытка сохранена. Обновляем путь персонажа…');
  for(const delay of [500,1000,2000,4000,8000]){
   await new Promise(resolve=>setTimeout(resolve,delay));
   try{const op=await api(prefix+'me/operations/'+correlation);if(op.status!=='pending'){
    notified.current.add(correlation);await refresh();
    const grantedIds:string[]=Array.isArray(op.items)?op.items:[];
    setLastOperation({correlation,status:op.status,delta:Number(op.delta||0),items:grantedIds,breakdown:op.breakdown||null});
    if(grantedIds.length){
     const items=catalogRef.current;
     setRecentRewards(grantedIds.map(id=>items.find(i=>i.id===id)||{id,name:id,requirement_text:'Новое достижение'}));
    }
    setMessage(op.delta>0?'Путь обновлён · +'+op.delta+' XP':op.delta<0?'Путь уточнён · '+op.delta+' XP':'Путь обновлён');return;
   }}catch{setStatus('stale');}
  }
  setMessage('Попытка сохранена. Путь обновится после восстановления связи.');
 }
 function dismissRewards(){setRecentRewards([]);setMessage('');}
 function dismissDailyCheckin(){setDailyCheckinBanner(null);}
 return {data:{...data,loadout:controller.confirmed?{...controller.confirmed,slots:controller.desired}:undefined} as CharacterData,status,message,recentRewards,lastOperation,dailyCheckinBanner,dismissDailyCheckin,dismissRewards,error,busy,refresh,mutate,run,retry,wait,api,controller,slot,setSlot};
}
export type CharacterState=ReturnType<typeof useCharacter>;

export function rewardCriteria(reward:CharacterItem|null|undefined,summary:CharacterSummary){
 const labels:Record<string,string>={'level':'Уровень','seals.V':'Печати трактатов','seals.E':'Печати испытаний','seals.R':'Печати закалки','seals.K':'Печати дисциплин','seals.M':'Печати пробников'};
 const conditions=reward?.unlock?.all;if(!conditions?.length)return reward?.requirement_text;
 return conditions.map(c=>{const name=labels[c.metric];if(!name||c.discipline_id)return reward?.requirement_text;const value=c.metric==='level'?summary.level:summary.metrics?.[c.metric];const gte=c.gte??0;return name+': '+(typeof value==='number'?Math.min(value,gte)+' из '+gte:'нужно '+gte);}).join(' · ');
}
/** Короткий прогресс до награды для таблички героя: «3/5» по первому числовому условию. */
export function rewardProgressShort(reward:CharacterItem|null|undefined,summary:CharacterSummary):string|null{
 const labels:Record<string,string>={'level':'ур.','seals.V':'печ. трактатов','seals.E':'печ. испытаний','seals.R':'печ. закалки','seals.K':'печ. дисциплин','seals.M':'печ. пробников'};
 const c=(reward?.unlock?.all||[]).find(x=>labels[x.metric]&&!x.discipline_id);
 if(!c)return null;
 const value=c.metric==='level'?summary.level:summary.metrics?.[c.metric];
 const gte=c.gte??0;
 return typeof value==='number'?`${Math.min(value,gte)}/${gte} ${labels[c.metric]}`:null;
}
export function CharacterDashboard({character,onOpen}:{character:CharacterState;onOpen:(opener:HTMLElement)=>void}){
 const {data,status}=character,s=data.summary;
 if(data.preferences?.preferences?.rpg_visible===false||data.preferences?.preferences?.focus_mode)return null;
 const reward=data.catalog?.items.find(i=>i.id===s?.next_reward?.id);
 return <section className="card character-dashboard" aria-label="Путь персонажа"><div className="section-heading"><span className="eyebrow">Белый Атлас</span><button className="text-button" onClick={e=>onOpen(e.currentTarget)}>Экипировка ↗</button></div>
  {s?<><h2>{s.rank.name}</h2><LevelProgress summary={s}/>
   {data.loadout&&data.catalog&&<button className="hero-portrait-button" aria-label="Открыть экипировку" onClick={e=>onOpen(e.currentTarget)}><CharacterScene compact revision={data.loadout.revision} slots={data.loadout.slots} items={data.catalog.items}/></button>}
   {s.level===60&&<p className="rhythm">Хроники · {s.chronicles}</p>}<div className="next-reward">{reward?.icon_path?<img src={reward.icon_path} alt=""/>:<Emblem/>}<div><small>Следующий рубеж</small><strong>{s.next_reward?.name||'Хроники Белого Атласа'}</strong><p>{rewardCriteria(s.next_reward,s)}</p></div></div>
   {status==='stale'&&<p className="pending-text">Связь с путём временно недоступна</p>}</>:<p className="muted">{status==='loading'?'Загружаем путь…':'Путь временно недоступен'}</p>}
 </section>;
}
