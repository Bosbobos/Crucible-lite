import {useEffect,useMemo,useState} from 'react';
import {CharacterScene,slotLabels} from './CharacterScene';
import {ChoiceButtons} from './Choice';
import type {CharacterItem, CharacterManifest} from './domainTypes';

const EMPTY_SLOTS:Record<string,string|null>=Object.fromEntries(Object.keys(slotLabels).map(s=>[s,null]));

function fullSetSlots(tier:number):Record<string,string|null>{
 const base:Record<string,string|null>={...EMPTY_SLOTS,
  chest:`armor-${tier}-chest`,shoulders:`armor-${tier}-shoulders`,bracers:`armor-${tier}-bracers`,legs:`armor-${tier}-legs`,
  sword:`sword-${tier}`,shield:`shield-${tier}`,
 };
 if(tier===3)base.cloak='cloak-3';
 if(tier===4){base.cloak='cloak-4';base.back_ornament='ornament-2';}
 if(tier===5){base.cloak='cloak-5';base.back_ornament='ornament-3';}
 return base;
}

const MIXED_PRESETS:{id:string;label:string;slots:Record<string,string|null>}[]=[
 {id:'base',label:'BASE-00',slots:{...EMPTY_SLOTS}},
 {id:'mix-heavy-shoulders',label:'ARM-00 + Плечи ARM-04',slots:{...EMPTY_SLOTS,chest:'armor-0-chest',shoulders:'armor-4-shoulders',bracers:'armor-0-bracers',legs:'armor-0-legs'}},
 {id:'mix-heavy-light-legs',label:'ARM-05 + Ноги ARM-00',slots:{...EMPTY_SLOTS,chest:'armor-5-chest',shoulders:'armor-5-shoulders',bracers:'armor-5-bracers',legs:'armor-0-legs',sword:'sword-5',shield:'shield-5'}},
 {id:'mix-light-cloak-halo',label:'ARM-00 + Мантия CLK-05 + Ореол ORN-03',slots:{...EMPTY_SLOTS,chest:'armor-0-chest',shoulders:'armor-0-shoulders',bracers:'armor-0-bracers',legs:'armor-0-legs',cloak:'cloak-5',back_ornament:'ornament-3'}},
 {id:'mix-all-tiers',label:'Микс 6 тиров (0..5)',slots:{...EMPTY_SLOTS,chest:'armor-3-chest',shoulders:'armor-5-shoulders',bracers:'armor-1-bracers',legs:'armor-2-legs',sword:'sword-4',shield:'shield-0',cloak:'cloak-4',back_ornament:'ornament-3'}},
];

export function PaperDollLab({items}:{items:CharacterItem[]}){
 const [manifest,setManifest]=useState<CharacterManifest|null>(null);
 const [width,setWidth]=useState('360');
 const [background,setBackground]=useState('#FFFFFF');
 const [slot,setSlot]=useState('chest');
 const [overlay,setOverlay]=useState(false);
 const [applyHideMasks,setApplyHideMasks]=useState(true);
 const [soloSlot,setSoloSlot]=useState(false);
 const [compareTier,setCompareTier]=useState<string>('');
 const [ornament,setOrnament]=useState(false);
 const [slots,setSlots]=useState<Record<string,string|null>>(()=>fullSetSlots(0));
 useEffect(()=>{fetch('/character/manifest.json',{cache:'no-cache'}).then(r=>r.json()).then(setManifest);},[]);
 const candidate=useMemo(()=>{
  if(!manifest)return undefined;
  const m=structuredClone(manifest);
  m.base.status='runtime_ready';
  for(const a of Object.values(m.assets)){
   for(const p of Object.values(a.parts||{})){
    p.status='runtime_ready';
    if(!applyHideMasks){
     p.hide_base_path=null;
     if(Array.isArray(p.dependencies))p.dependencies=p.dependencies.filter(d=>!String(d.pass||'').startsWith('hide_neutral'));
    }
   }
  }
  if(ornament)m.assets['ORN-01']={parts:{main:{status:'runtime_ready',rig_id:m.rig_id,path:'/character/qa-fixtures/ornament.svg',hide_base_path:null}}};
  return m;
 },[manifest,ornament,applyHideMasks]);
 const activeSlots=useMemo(()=>soloSlot?{...EMPTY_SLOTS,[slot]:slots[slot]}:slots,[soloSlot,slot,slots]);
 const currentItem=items.find(i=>i.id===slots[slot]),part=currentItem?.asset_id&&currentItem?.render_part?manifest?.assets[currentItem.asset_id]?.parts?.[currentItem.render_part]:undefined;
 const readyCount=useMemo(()=>{
  if(!manifest)return 0;
  let n=0;
  for(const a of Object.values(manifest.assets||{}))for(const p of Object.values(a.parts||{}))if(p.status==='runtime_ready')n++;
  return n;
 },[manifest]);

 function exportPng(){
  const canvas=document.querySelector<HTMLCanvasElement>('.lab-scene canvas');
  if(!canvas)return;
  const link=document.createElement('a');
  link.download='paper-doll-qa.png';
  link.href=canvas.toDataURL('image/png');
  link.click();
 }

 return <section className="paper-doll-lab">
  <h1>Paper-doll lab</h1>
  <p>Постоянный development QA-инструмент · использует боевой <code>CharacterScene</code> без записи loadout и выдачи предметов.</p>
  <p>{manifest?.rig_id} · {manifest?.manifest_version} · runtime_ready слоёв: {readyCount}</p>

  <div className="lab-presets">
   <span className="eyebrow">Полные комплекты</span>
   <div className="button-row">
    {[0,1,2,3,4,5].map(t=><button key={t} onClick={()=>{setSoloSlot(false);setSlots(fullSetSlots(t));setCompareTier(String(t));}}>ARM-0{t}</button>)}
   </div>
   <span className="eyebrow">Смешанные комбинации</span>
   <div className="button-row">
    {MIXED_PRESETS.map(p=><button key={p.id} onClick={()=>{setSoloSlot(false);setSlots({...p.slots});}}>{p.label}</button>)}
   </div>
  </div>

  <div className="lab-toolbar">
   <ChoiceButtons label="Ширина сцены" value={width} onChange={setWidth} options={['240','360','480','1024'].map(value=>({value,label:value+' px'}))}/>
   <ChoiceButtons label="Фон QA" value={background} onChange={setBackground} options={[{value:'#FFFFFF',label:'Белый #FFF'},{value:'#252B31',label:'Тёмный #252B31'},{value:'#7B828A',label:'Серый #7B828A'},{value:'#00BCD4',label:'Циан #00BCD4'}]}/>
   <ChoiceButtons label="Сравнить с оригиналом" value={compareTier} onChange={setCompareTier} options={[{value:'',label:'Нет'},...[0,1,2,3,4,5].map(t=>({value:String(t),label:`ARM-0${t}`}))]}/>
   <div className="lab-checks">
    <label><input type="checkbox" checked={applyHideMasks} onChange={e=>setApplyHideMasks(e.target.checked)}/>Применять hide-base маски</label>
    <label><input type="checkbox" checked={overlay} onChange={e=>setOverlay(e.target.checked)}/>Показать hide-base маску выбранного слота</label>
    <label><input type="checkbox" checked={soloSlot} onChange={e=>setSoloSlot(e.target.checked)}/>Соло-режим выбранного слота</label>
    <label><input type="checkbox" checked={ornament} onChange={e=>{setOrnament(e.target.checked);setSlots({...slots,back_ornament:e.target.checked?'ornament-1':null});}}/>Тестовый SVG орнамента</label>
   </div>
  </div>

  <div className="lab-stage">
   <div className="lab-scene" style={{width:Math.min(Number(width),1024),background}}>
    {candidate&&<CharacterScene slots={activeSlots} items={items} manifestOverride={candidate} preview/>}
    {overlay&&part?.hide_base_path&&<img className="mask-overlay" src={part.hide_base_path} alt="Hide-base mask"/>}
   </div>
   {compareTier!==''&&<figure className="lab-compare" style={{width:Math.min(Number(width),512),background}}>
    <img src={`/character/gallery/ARM-0${compareTier}.webp`} alt={`Оригинальный образ ARM-0${compareTier}`}/>
    <figcaption>Оригинал ARM-0{compareTier}</figcaption>
   </figure>}
  </div>

  <div className="button-row">
   <button onClick={exportPng}>Экспорт прозрачного PNG</button>
   <button onClick={()=>{setSoloSlot(false);setSlots({...EMPTY_SLOTS});}}>Снять всё (BASE-00)</button>
  </div>

  <ChoiceButtons label="Проверяемый слот" value={slot} onChange={setSlot} options={Object.entries(slotLabels).map(([value,label])=>({value,label}))}/>
  <div className="button-row">
   <button aria-pressed={slots[slot]===null} onClick={()=>setSlots({...slots,[slot]:null})}>Без предмета</button>
   {items.filter(i=>i.slot===slot).map(i=><button key={i.id} aria-pressed={slots[slot]===i.id} onClick={()=>setSlots({...slots,[slot]:i.id})}>{i.name}</button>)}
  </div>

  <details className="source-gallery"><summary>Исходные образы комплектов (ARM-00 … ARM-05)</summary>
   <div className="gallery-grid">{[0,1,2,3,4,5].map(t=><figure key={t}><img loading="lazy" src={'/character/gallery/ARM-0'+t+'.webp'} alt={'Исходный образ комплекта '+t}/><figcaption>ARM-0{t} · художественный образец</figcaption></figure>)}</div>
  </details>
 </section>;
}
