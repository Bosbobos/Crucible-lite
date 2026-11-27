import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {CharacterScene} from './CharacterScene';
import {Emblem} from './Emblem';
import {LoadoutController} from './LoadoutController';
import {CharacterWorkbench,LevelProgress} from './CharacterWorkbench';
type Obj=Record<string,any>;
type API=(path:string,method?:string,body?:Obj)=>Promise<any>;
const prefix='/api/character/v1/';

export function useCharacter(logged:boolean,api:API){
 const [data,setData]=useState<Obj>({}),[status,setStatus]=useState('loading'),[message,setMessage]=useState(''),[recentRewards,setRecentRewards]=useState<Obj[]>([]),[lastOperation,setLastOperation]=useState<{correlation:string;status:string;delta:number;items:string[];breakdown?:Obj|null}|null>(null),[dailyCheckinBanner,setDailyCheckinBanner]=useState<{delta:number;streak:number;date:string}|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const writer=useRef<LoadoutController|null>(null);if(!writer.current)writer.current=new LoadoutController(api,localStorage);
 const [slot,setSlot]=useState('chest');
 const controller=writer.current;useSyncExternalStore(controller.subscribe,controller.snapshot);
 const generation=useRef(0),notified=useRef(new Set<string>()),catalogRef=useRef<Obj[]>([]),checkinClaimedRef=useRef<string|null>(null);
 catalogRef.current=data.inventory?.items||data.catalog?.items||[];
 async function inventory(){
  let offset=0,items:Obj[]=[];let total=0;
  do{const page=await api(prefix+'me/inventory?offset='+offset+'&limit=60');items.push(...page.items);total=page.total??items.length;offset=items.length;if(!page.items.length)break;}while(offset<total);
  return {items,total};
 }
 async function refresh(full=false){
  const token=++generation.current;
  const keys=['summary','catalog','preferences','inventory',...(full?['path','collection','journal']:[])];
  const results=await Promise.allSettled(keys.map(k=>k==='inventory'?inventory():api(prefix+(k==='catalog'?k:'me/'+k))));
  if(token!==generation.current)return;
  const nextEntries=Object.fromEntries(results.flatMap((r,i)=>r.status==='fulfilled'?[[keys[i],r.value]]:[]));
  if(nextEntries.inventory?.items)catalogRef.current=nextEntries.inventory.items;
  else if(nextEntries.catalog?.items)catalogRef.current=nextEntries.catalog.items;
  setData(previous=>({...previous,...nextEntries}));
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
 async function mutate(path:string,method:string,body:Obj){
  if(localStorage.getItem('crucible-character-command'))throw new Error('Проверьте неподтверждённую команду образа.');
  const request={path:prefix+path,method,body:{command_id:crypto.randomUUID(),...body}};
  localStorage.setItem('crucible-character-command',JSON.stringify(request));
  try{const result=await api(request.path,method,request.body);localStorage.removeItem('crucible-character-command');return result;}
  catch(e){const status=(e as any).status;if(status>=400&&status<500)localStorage.removeItem('crucible-character-command');throw e;}
 }
 async function run(work:()=>Promise<void>){setBusy(true);setError('');try{await work();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 async function retry(){
  if(controller.inFlight){await controller.retry();return;}
  await run(async()=>{const saved=localStorage.getItem('crucible-character-command');if(!saved)return;const request=JSON.parse(saved);try{await api(request.path,request.method,request.body);localStorage.removeItem('crucible-character-command');await refresh(true);}catch(e){if((e as any).status>=400&&(e as any).status<500)localStorage.removeItem('crucible-character-command');throw e;}});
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
 return {data:({...data,loadout:controller.confirmed?{...controller.confirmed,slots:controller.desired}:undefined} as Obj),status,message,recentRewards,lastOperation,dailyCheckinBanner,dismissDailyCheckin,dismissRewards,error,busy,refresh,mutate,run,retry,wait,api,controller,slot,setSlot};
}
export type CharacterState=ReturnType<typeof useCharacter>;

function rewardCriteria(reward:Obj,summary:Obj){
 const labels:Record<string,string>={'level':'Уровень','seals.V':'Печати трактатов','seals.E':'Печати испытаний','seals.R':'Печати закалки','seals.K':'Печати дисциплин','seals.M':'Печати пробников'};
 const conditions=reward?.unlock?.all;if(!conditions?.length)return reward?.requirement_text;
 return conditions.map((c:Obj)=>{const name=labels[c.metric];if(!name||c.discipline_id)return reward.requirement_text;const value=c.metric==='level'?summary.level:summary.metrics?.[c.metric];return name+': '+(typeof value==='number'?Math.min(value,c.gte)+' из '+c.gte:'нужно '+c.gte);}).join(' · ');
}
export function CharacterDashboard({character,onOpen}:{character:CharacterState;onOpen:(opener:HTMLElement)=>void}){
 const {data,status}=character,s=data.summary;
 if(data.preferences?.preferences?.rpg_visible===false||data.preferences?.preferences?.focus_mode)return null;
 const reward=data.catalog?.items.find((i:Obj)=>i.id===s?.next_reward?.id);
 return <section className="card character-dashboard" aria-label="Путь персонажа"><div className="section-heading"><span className="eyebrow">Белый Атлас</span><button className="text-button" onClick={e=>onOpen(e.currentTarget)}>Экипировка ↗</button></div>
  {s?<><h2>{s.rank.name}</h2><LevelProgress summary={s}/>
   {data.loadout&&data.catalog&&<button className="hero-portrait-button" aria-label="Открыть экипировку" onClick={e=>onOpen(e.currentTarget)}><CharacterScene compact revision={data.loadout.revision} slots={data.loadout.slots} items={data.catalog.items}/></button>}
   {s.level===60&&<p className="rhythm">Хроники · {s.chronicles}</p>}<div className="next-reward">{reward?.icon_path?<img src={reward.icon_path} alt=""/>:<Emblem/>}<div><small>Следующий рубеж</small><strong>{s.next_reward?.name||'Хроники Белого Атласа'}</strong><p>{rewardCriteria(s.next_reward,s)}</p></div></div>
   {status==='stale'&&<p className="pending-text">Связь с путём временно недоступна</p>}</>:<p className="muted">{status==='loading'?'Загружаем путь…':'Путь временно недоступен'}</p>}
 </section>;
}

export function CharacterScreen({character,page}:{character:CharacterState;page:string}){
 const {data,status,error,busy,run,refresh,mutate}=character;
 const [position,setPosition]=useState(0);
 useEffect(()=>{refresh(true);},[page]);
 const items:Obj[]=data.inventory?.items||data.catalog?.items||[];
  const pending=!!localStorage.getItem('crucible-character-command')&&!character.controller.inFlight;
 if(!data.summary&&!data.catalog)return <section className="card empty"><h1>Путь персонажа</h1><p>{status==='loading'?'Загрузка…':'Путь временно недоступен. Учебные материалы и попытки доступны.'}</p><button onClick={()=>refresh(true)}>Обновить</button></section>;
 return <>
  {page!=='character'&&<div className="page-heading"><h1>{page==='path'?'Путь':'Коллекция'}</h1></div>}
  {error&&<div className="alert" role="alert">{error}{error.includes('вкладке')||error.includes('409')?<button onClick={()=>refresh(true)}>Загрузить актуальный образ</button>:null}</div>}
  {pending&&<div className="alert">Надевание не подтверждено.<button disabled={busy} onClick={character.retry}>Повторить прежнюю команду образа</button></div>}
  {status==='stale'&&<p className="pending-text">Связь с путём временно недоступна. Сохранено последнее подтверждённое состояние.</p>}
  {page==='character'&&<CharacterWorkbench character={character}/>}
  {page==='path'&&data.path&&<>
   <div className="rank-track">{data.path.ranks.map((r:Obj)=><section className="card" key={r.id}><Emblem name="path"/><h2>{r.name}</h2><p>{r.requirement_text}</p><strong>{data.summary?.rank.id===r.id?'Текущий ранг':''}</strong></section>)}</div>
   <div className="hall-list">{data.path.disciplines.map((d:Obj)=><section className="card" key={d.id} style={{borderTopColor:d.color}}><span className="eyebrow">{d.hall}</span><h2>{d.name}</h2>{data.path.volumes.filter((v:Obj)=>v.discipline_id===d.id).map((v:Obj)=><article className="volume-row" key={v.id}><strong>{v.name}</strong><div>{[['V','Трактат'],['E','Испытание'],['R','Закалка']].map(([kind,label])=>{const seal=data.path.seals[kind+'-'+v.id];return <span className={seal?.current_qualified?'qualified':'unbound'} key={kind} title={seal?.status==='BLOCKED_CONTENT'?'Нет подготовленного испытания':seal?.current_qualified?'Подтверждено':'Условия ещё не выполнены'}>{label} · {seal?.current_qualified?'✓':seal?.status==='BLOCKED_CONTENT'?'нет испытания':'ожидает'}</span>;})}</div></article>)}</section>)}</div>
   <p className="muted">Испытания без опубликованных условий отмечены отдельно. Учебный банк доступен независимо от печатей.</p>
   <h2>Проверки дисциплин и пробники</h2><div className="rank-track">{data.path.trials?.map((trial:Obj)=><section className="card trial-card" key={trial.id}><h3>{trial.seal==='K'?'Печать дисциплины · '+data.path.disciplines.find((d:Obj)=>d.id===trial.discipline_id)?.name:'Пробник · '+trial.id}</h3><p>{trial.problem_count} задач · результат ≥ {trial.min_score}% · задача C ≥ {trial.min_C_fraction*100}%</p>{trial.requires_E&&<p>Печати испытаний: {trial.requires_E}. Закалки: {trial.requires_R}.</p>}<p>Новые условия, самостоятельное решение. Ориентир: {trial.suggested_minutes} мин, без обязательного ограничения времени.</p><strong>{data.path.seals[trial.id]?.current_qualified?'Подтверждено':data.path.seals[trial.id]?.status==='BLOCKED_CONTENT'?'Испытание ещё не опубликовано':'Условия ещё не подтверждены'}</strong></section>)}</div>
  </>}
  {page==='collection'&&<><div className="collection-grid" aria-label="Девять мест коллекции">{Array.from({length:9},(_,i)=>{const id=data.collection?.positions[i],item=items.find(x=>x.id===id);return <button className={position===i?'selected':''} key={i} onClick={()=>setPosition(i)} aria-pressed={position===i}><Emblem name="collection"/><span>Место {i+1}</span><strong>{item?.name||'Свободно'}</strong></button>;})}</div><section className="card"><h2>Место {position+1}</h2><div className="button-row"><button disabled={busy} onClick={()=>run(async()=>{const positions=[...data.collection.positions];positions[position]=null;await mutate('me/collection','PUT',{expected_revision:data.collection.revision,positions});await refresh(true);})}>Освободить</button>{items.filter(i=>i.kind==='relic'&&i.owned).map(i=><button key={i.id} disabled={busy} onClick={()=>run(async()=>{const positions=data.collection.positions.map((x:string|null)=>x===i.id?null:x);positions[position]=i.id;await mutate('me/collection','PUT',{expected_revision:data.collection.revision,positions});await refresh(true);})}>{i.name}</button>)}</div><p className="muted">Реликвии открываются по достижениям. Одна реликвия занимает одно место.</p></section></>}
  <details className="card reward-history"><summary>Журнал пути</summary>{data.journal?.chapters?.map((chapter:Obj)=><details key={chapter.id}><summary>{chapter.title} · {chapter.text.split('. ')[0]}.</summary><p>{chapter.text}</p></details>)}{data.journal?.entries.length?data.journal.entries.map((e:Obj)=><p key={e.id}>{new Date(e.created_at).toLocaleDateString('ru-RU')} · {e.delta>0?'+':''}{e.delta} XP{e.items.length?' · новые предметы: '+e.items.map((id:string)=>items.find(i=>i.id===id)?.name||id).join(', '):''}</p>):<p>Новые подтверждённые результаты появятся здесь.</p>}</details>
 </>;
}
