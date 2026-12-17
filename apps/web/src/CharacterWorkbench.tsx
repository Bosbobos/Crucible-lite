import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import type {CSSProperties} from 'react';
import type {CharacterState} from './Character';
import {CharacterScene,characterManifest,decoded,slotLabels} from './CharacterScene';
import {Emblem} from './Emblem';
import {equipGlow} from './lib/motion/events';

import type {CharacterItem, CharacterSummary} from './domainTypes';
import type {Slots} from './LoadoutController';
export const ringSlots=[
 ['back_ornament',270,44],['shoulders',416.556,109.508],['chest',494.536,275.379],
 ['shield',467.454,464],['legs',347.981,587.114],['sword',192.019,587.114],
 ['bracers',72.546,464],['cloak',45.464,275.379],['insignia',123.444,109.508],
] as const;
export function LevelProgress({summary:s}:{summary:CharacterSummary}){
 // Та же таблица progression v3: представление внутри уровня, не lifetime/next.
 const threshold=100*(s.level-1)+8*(s.level-1)*(s.level-2);
 const max=s.next_level?Math.max(1,s.next_level.total_xp-threshold):1;
 const value=s.next_level?Math.max(0,Math.min(max,s.xp-threshold)):1;
 return <div className="level-progress"><div className="xp-label"><strong>Уровень {s.level}</strong><span>{s.level===60?'Хроники':`${value} / ${max} XP`}</span></div><progress className="xp-bar" value={value} max={max} aria-label="Опыт внутри уровня"/></div>;
}
function SlotIcon({slot}:{slot:string}){
 const paths:Record<string,React.ReactNode>={
  chest:<path d="m8 4-4 4 3 4v10h14V12l3-4-4-4-6 3Z"/>,shoulders:<path d="m3 15 3-8 8 3 8-3 3 8-6 4-5-4-5 4Z"/>,
  legs:<path d="M7 4h14l-2 9 2 11h-6l-1-10-1 10H7l2-11Z"/>,bracers:<><path d="m6 4 7 3-3 16-7-3Zm15 0-7 3 3 16 7-3Z"/></>,
  sword:<><path d="M21 3 9 15l4 4L25 7ZM7 13l8 8M5 23l5-5"/></>,shield:<path d="m14 3 10 4v8c0 5-10 10-10 10S4 20 4 15V7Z"/>,
  cloak:<path d="m10 4-6 20h20L18 4l-4 4Z"/>,insignia:<path d="m14 2 3 8 9 4-9 3-3 9-3-9-9-3 9-4Z"/>,
  back_ornament:<><path d="m3 7 7 5 4-8 4 8 7-5-4 14H7Z"/></>,
 };
 return <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">{paths[slot]}</svg>;
}
export function EquipmentRing({character,preview,pickerId,onMissing}:{character:CharacterState;preview:Slots|null;pickerId:string;onMissing:(ids:string[])=>void}){
 const {data,controller,slot,setSlot}=character,slots=preview||data.loadout?.slots||{},items:CharacterItem[]=data.catalog?.items||[];
 // предмет надет (не примерка): искра по слоту и мягкий рассвет на фигуре героя
 const ring=useRef<HTMLDivElement>(null),worn=useRef<Slots|null>(null),own=data.loadout?.slots;
 useEffect(()=>{const prev=worn.current;worn.current=own||null;if(!prev||!own||preview)return;
  const put=Object.keys(own).filter(id=>own[id]&&own[id]!==prev[id]);
  put.forEach((id,i)=>window.setTimeout(()=>equipGlow(ring.current?.querySelector<HTMLElement>(`.slot-button[data-slot="${id}"]`),i?null:ring.current?.querySelector<HTMLElement>('.ring-figure')),i*120));
 },[own&&JSON.stringify(own)]); // eslint-disable-line react-hooks/exhaustive-deps
 return <div ref={ring} className="equipment-ring" aria-label="Экипировка персонажа">
  <svg className="ring-guide" viewBox="0 0 540 660" aria-hidden="true"><ellipse cx="270" cy="324" rx="228" ry="280"/></svg>
  <div className="ring-figure">{data.loadout&&<CharacterScene revision={data.loadout.revision} slots={slots} items={items} preview={!!preview} onMissing={onMissing}/>}</div>
  <div role="group" aria-label="Слот экипировки">{ringSlots.map(([id,x,y])=>{const item=items.find(i=>i.id===slots[id]),pending=controller.confirmed&&controller.desired[id]!==controller.confirmed.slots[id];return <button key={id} data-slot={id} className={'slot-button'+(slot===id?' slot-selected':'')+(item?' slot-filled':'')} style={{left:x/540*100+'%',top:y/660*100+'%'} as CSSProperties} aria-label={`${slotLabels[id]}: ${item?.name||'пусто'}`} aria-pressed={slot===id} aria-expanded={slot===id} aria-controls={pickerId} onClick={()=>setSlot(id)}>
   {item?.icon_path?<img src={item.icon_path} alt=""/>:<SlotIcon slot={id}/>}<span className="slot-tooltip">{slotLabels[id]}{item?' · '+item.name:''}</span>{pending&&<span className="slot-pending" aria-label="Сохраняем"/>}
  </button>;})}</div>
 </div>;
}
function itemSetId(item:CharacterItem):string|null{
 const asset=item?.asset_id;
 if(!asset)return null;
 if(/^ARM-0[0-5]$/.test(asset))return asset;
 if(/^(SWD|SHD|CLK)-0([0-5])$/.test(asset))return 'ARM-0'+asset.slice(-1);
 if(asset==='ORN-02')return 'ARM-04';
 if(asset==='ORN-03')return 'ARM-05';
 return null;
}

export function CharacterWorkbench({character,compact=false}:{character:CharacterState;compact?:boolean}){
 const {data,controller,slot}=character;
 const pickerId=useId();
 const [missing,setMissing]=useState<string[]>([]);
 const [future,setFuture]=useState(false),[detail,setDetail]=useState<CharacterItem|null>(null),[preview,setPreview]=useState<Slots|null>(null),[setFilter,setSetFilter]=useState('');
 const root=useRef<HTMLElement>(null),infoOrigin=useRef<HTMLElement|null>(null),back=useRef<HTMLButtonElement>(null);
 const items:CharacterItem[]=data.inventory?.items||[];
 const sets=data.catalog?.sets||[];
 const setNames=Object.fromEntries(sets.map(s=>[s.id,s.name]));
 const ownedIds=new Set(items.filter(i=>i.owned).map(i=>i.id));
 const candidates=items.filter(i=>i.slot===slot&&(!setFilter||itemSetId(i)===setFilter)).sort((a,b)=>(a.tier??9)-(b.tier??9)||a.name.localeCompare(b.name,'ru')||a.id.localeCompare(b.id));
 const owned=candidates.filter(i=>i.owned),listed=future?candidates.filter(i=>!i.owned):owned;
 const activeSet=sets.find(s=>s.id===setFilter)||null;
 const activeSetItems=activeSet?items.filter(i=>itemSetId(i)===activeSet.id&&i.slot&&i.art_status==='runtime_ready'):[];
 const activeSetOwned=activeSetItems.filter(i=>i.owned);
 const equippedId=data.loadout?.slots?.[slot]||null;
 useEffect(()=>{setFuture(false);setDetail(null);},[slot]);
 useLayoutEffect(()=>{if(detail){back.current?.focus();return;}const name=infoOrigin.current?.getAttribute('aria-label');if(name)[...root.current!.querySelectorAll<HTMLButtonElement>('button')].find(button=>button.getAttribute('aria-label')===name)?.focus();},[detail]);
 useEffect(()=>{let cancelled=false;void characterManifest().then(m=>Promise.all(owned.map(async i=>{const p=i.asset_id&&i.render_part?m.assets[i.asset_id]?.parts?.[i.render_part]:undefined;if(cancelled||p?.status!=='runtime_ready')return;await Promise.allSettled([p.path,p.hide_base_path,...(p.dependencies||[]).map((d:{path:string})=>d.path)].filter((x):x is string=>!!x).map(decoded));}))).catch(()=>{});return()=>{cancelled=true;};},[slot,data.inventory]);
 function closeDetail(){setDetail(null);}
 function previewSet(setId:string){
  const base=Object.fromEntries(Object.keys(slotLabels).map(s=>[s,null])) as Record<string,string|null>;
  for(const item of items){if(itemSetId(item)===setId&&item.slot&&item.art_status==='runtime_ready')base[item.slot]=item.id;}
  setPreview(base);
 }
 function equipOwnedSet(setId:string){
  const patch:Record<string,string|null>={};
  for(const item of items){if(itemSetId(item)===setId&&item.slot&&item.owned&&item.art_status==='runtime_ready')patch[item.slot]=item.id;}
  if(!Object.keys(patch).length)return;
  setPreview(null);
  controller.applySlots(patch,ownedIds);
 }
 return <section ref={root} className={'character-workbench'+(compact?' workbench-compact':'')} onKeyDown={e=>{if(e.key==='Escape'&&detail){e.preventDefault();e.stopPropagation();closeDetail();}}}>
  {!compact&&<header className="character-heading"><div><span className="eyebrow">Белый Атлас</span><h1 id="character-title" tabIndex={-1}>{data.summary?.rank.name||'Персонаж'}</h1></div>{data.summary&&<LevelProgress summary={data.summary}/>}</header>}
  {(controller.error||character.error)&&<div className="rpg-error" role="alert">{controller.error||character.error}{controller.unknown?<button onClick={()=>controller.retry()}>Проверить сохранение</button>:!controller.confirmed?<button onClick={()=>controller.refresh()}>Повторить загрузку</button>:null}</div>}
  <div className="workbench-layout"><EquipmentRing character={character} preview={preview} pickerId={pickerId} onMissing={setMissing}/>
   <section id={pickerId} className="owned-picker" aria-label="Предметы выбранного слота">
    {preview&&<div className="preview-banner" role="status"><span>Режим примерки · не сохраняется на сервере</span><button className="preview-exit" onClick={()=>setPreview(null)}>Вернуть сохранённый образ</button></div>}
    {detail?(()=>{const dslot=detail.slot||slot;return <div className="item-info"><button ref={back} className="back-button" onClick={closeDetail}>← Назад</button><h2>{detail.name}</h2>{itemSetId(detail)&&setNames[itemSetId(detail)!]&&<p className="item-set-badge">Комплект: {setNames[itemSetId(detail)!]} ({itemSetId(detail)})</p>}{detail.icon_path&&<img className="detail-art" src={detail.icon_path} alt=""/>}<p>{detail.lore||detail.description}</p><p>{detail.requirement_text}</p><p>{detail.owned?(data.loadout?.slots[dslot]===detail.id?'Предмет получен · сейчас надет':'Предмет получен'):'Условия ещё не выполнены'}</p>{(detail.art_status!=='runtime_ready'||missing.includes(detail.id))&&<p>Изображение недоступно; базовый слой сохраняется.</p>}{detail.evidence_recheck&&<p>Основание получения требует перепроверки; предмет остаётся у вас.</p>}<div className="button-row">{detail.owned?<><button className="primary" disabled={controller.blocked} onClick={()=>{setPreview(null);controller.toggle({id:detail.id,slot:dslot,owned:detail.owned});}}>{data.loadout?.slots[dslot]===detail.id?'Снять':'Надеть'}</button><button onClick={()=>setPreview({...(preview||data.loadout?.slots),[dslot]:detail.id})}>Примерить</button></>:<><button onClick={()=>setPreview({...(preview||data.loadout?.slots),[dslot]:detail.id})}>Примерить</button><button disabled={character.busy||!!controller.inFlight} onClick={()=>character.run(async()=>{await character.mutate('me/preferences','PATCH',{expected_revision:data.preferences?.revision,...data.preferences?.preferences,pinned_reward:detail.id});await character.refresh();})}>Следующая награда</button></>}</div></div>;})():<>
     <div className="picker-heading"><h2>{slotLabels[slot]}</h2><div className="picker-meta"><span>{future?'Будущие награды':`${owned.length} в гардеробе`}</span>{!future&&equippedId&&<button className="slot-clear-button" disabled={controller.blocked} onClick={()=>{setPreview(null);controller.applySlots({[slot]:null},ownedIds);}}>Снять</button>}</div></div>
     {sets.length>0&&<div className="set-controls" role="group" aria-label="Фильтр по комплектам">
      <div className="set-chips"><button className={'set-chip'+(setFilter===''?' active':'')} aria-pressed={setFilter===''} onClick={()=>setSetFilter('')}>Все</button>{sets.map(s=><button key={s.id} className={'set-chip'+(setFilter===s.id?' active':'')} title={s.name} aria-pressed={setFilter===s.id} onClick={()=>setSetFilter(setFilter===s.id?'':s.id)}>{compact?s.id:`${s.id} · ${s.name}`}</button>)}</div>
      {activeSet&&<div className="set-actions"><button onClick={()=>previewSet(activeSet.id)}>Примерить комплект</button><button className="primary" disabled={controller.blocked||activeSetOwned.length===0} onClick={()=>equipOwnedSet(activeSet.id)}>Надеть доступное ({activeSetOwned.length}/{activeSetItems.length})</button></div>}
     </div>}
     {future&&<button className="back-button" onClick={()=>setFuture(false)}>← Мои вещи</button>}
     <div className="owned-grid">{listed.map(item=><article className="owned-item" key={item.id}><button className="item-toggle" aria-label={item.name} aria-pressed={future?undefined:data.loadout?.slots[slot]===item.id} disabled={!future&&controller.blocked} onClick={e=>{if(future){infoOrigin.current=e.currentTarget;setDetail(item);}else{setPreview(null);controller.toggle({id:item.id,slot:item.slot||slot,owned:item.owned});}}}>
      <span className="item-art">{item.icon_path?<img src={item.icon_path} alt=""/>:<SlotIcon slot={slot}/>}</span><strong>{item.name}</strong>{!future&&data.loadout?.slots[slot]===item.id&&<span className="equipped-mark">✓ Надето</span>}{preview&&preview[slot]===item.id&&<span className="preview-mark">Примерка</span>}{(item.art_status!=='runtime_ready'||missing.includes(item.id))&&<span className="art-missing" title="Изображение недоступно" aria-label="Изображение недоступно">◇</span>}
     </button><button className="item-info-button" aria-label={'О предмете '+item.name} onClick={e=>{infoOrigin.current=e.currentTarget;setDetail(item);}}>i</button></article>)}</div>
     {listed.length===0&&<p className="empty-slot">{!data.inventory?'Загружаем гардероб…':setFilter?(future?'В этом комплекте нет неполученных вещей для выбранного слота.':'В этом комплекте пока нет полученных вещей для выбранного слота.'):future?'Все вещи этого слота уже у вас.':'В этом слоте пока нет вещей. Они появятся по мере обучения.'}</p>}
     {!future&&<button className="future-rewards text-button" onClick={()=>setFuture(true)}>Будущие награды →</button>}
    </>}
   </section>
  </div>
 </section>;
}
