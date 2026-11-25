import {useEffect,useRef,useState} from 'react';
import {Emblem} from './Emblem';
type Obj=Record<string,any>;
export const slotLabels:Record<string,string>={chest:'Нагрудник',shoulders:'Наплечники',bracers:'Наручи',legs:'Нижняя броня',sword:'Меч',shield:'Щит',cloak:'Мантия',back_ornament:'Орнамент',insignia:'Инсигния'};
const images=new Map<string,Promise<HTMLImageElement>>();
let manifest:Promise<Obj>|undefined;
export function characterManifest(){return manifest??=fetch('/character/manifest.json').then(r=>{if(!r.ok)throw new Error();return r.json();}).catch(e=>{manifest=undefined;throw e;});}

export async function decoded(path:string):Promise<HTMLImageElement>{
 if(!path.startsWith('/character/')||path.includes('..'))throw new Error('Недоверенный asset path');
 if(!images.has(path))images.set(path,(async()=>{const img=new Image();img.src=path;await img.decode();return img;})().catch(e=>{images.delete(path);throw e;}));
 return images.get(path)!;
}

const width=1024,height=1536;
async function composeCharacter(manifest:Obj,slots:Obj,items:Obj[]){
 if(manifest.base?.status!=='runtime_ready')throw new Error('База проходит подготовку');
 const base=await decoded(manifest.base.path);
 const candidates=await Promise.all(Object.entries(slots).map(async([slot,id])=>{
  if(!id)return null;
  const item=items.find(i=>i.id===id),part=manifest.assets[item?.asset_id]?.parts[item?.render_part];
  if(!part||part.status!=='runtime_ready'||part.rig_id!==manifest.rig_id)return {slot,id,missing:true};
  try{
   const image=await decoded(part.path),hide=part.hide_base_path?await decoded(part.hide_base_path):null;
   const regions=await Promise.all((part.allowed_base_regions||[]).map(async(name:string)=>decoded(manifest.base.region_masks[name])));
   if(hide&&!regions.length)throw new Error('Нет допустимых анатомических областей');
   const dependencies=await Promise.all((part.dependencies||[]).map(async(d:Obj)=>({...d,image:await decoded(d.path)})));
   const handRegion=dependencies.some((d:Obj)=>d.pass==='hide_neutral_hand')?await decoded(manifest.base.region_masks.hand_right_neutral):null;
   const leftHandRegion=dependencies.some((d:Obj)=>d.pass==='hide_neutral_left_hand')?await decoded(manifest.base.region_masks.hand_left_neutral):null;
   return {slot,id,part,image,hide,regions,handRegion,leftHandRegion,dependencies,missing:false};
  }catch{return {slot,id,missing:true};}
 }));
 const ready=candidates.filter((p):p is NonNullable<typeof p>=>!!p&&!p.missing);
 const scratch=document.createElement('canvas');scratch.width=width;scratch.height=height;
 const sc=scratch.getContext('2d',{willReadFrequently:true})!;
 const union=new Uint8ClampedArray(width*height);
 for(const p of ready){
  const allowed=new Uint8ClampedArray(width*height);
  for(const region of p.regions||[]){sc.clearRect(0,0,width,height);sc.drawImage(region,0,0,width,height);const values=sc.getImageData(0,0,width,height).data;for(let i=0;i<allowed.length;i++)allowed[i]=Math.max(allowed[i],values[i*4]);}
  for(const hide of [p.hide].filter(Boolean)){
   sc.clearRect(0,0,width,height);sc.drawImage(hide!,0,0,width,height);const data=sc.getImageData(0,0,width,height).data;
   for(let i=0;i<union.length;i++)union[i]=Math.max(union[i],Math.round(data[i*4]*data[i*4+3]*allowed[i]/(255*255)));
  }
  for(const d of (p.dependencies||[]).filter((d:Obj)=>d.pass==='hide_neutral_hand'||d.pass==='hide_neutral_left_hand')){
   const region=d.pass==='hide_neutral_left_hand'?p.leftHandRegion!:p.handRegion!;
   sc.clearRect(0,0,width,height);sc.drawImage(region,0,0,width,height);const r=sc.getImageData(0,0,width,height).data;
   sc.clearRect(0,0,width,height);sc.drawImage(d.image,0,0,width,height);const h=sc.getImageData(0,0,width,height).data;
   for(let i=0;i<union.length;i++)union[i]=Math.max(union[i],Math.round(h[i*4]*h[i*4+3]*r[i*4]/(255*255)));
  }
 }
 sc.clearRect(0,0,width,height);sc.drawImage(base,0,0,width,height);
 const body=sc.getImageData(0,0,width,height);
 for(let i=0;i<union.length;i++)body.data[i*4+3]=Math.round(body.data[i*4+3]*(1-union[i]/255));
 sc.putImageData(body,0,0);
 const frame=document.createElement('canvas');frame.width=width;frame.height=height;const ctx=frame.getContext('2d')!;
 const draw=(slot:string)=>{const p=ready.find(p=>p.slot===slot);if(p?.image)ctx.drawImage(p.image,0,0,width,height);};
 const grip=(pass:string)=>{for(const p of ready)for(const d of p.dependencies||[])if(d.pass===pass)ctx.drawImage(d.image,0,0,width,height);};
 draw('back_ornament');draw('cloak');ctx.drawImage(scratch,0,0);grip('grip_back');
 for(const slot of ['chest','legs','shoulders','bracers','insignia','sword'])draw(slot);
 grip('grip_front');draw('shield');
 return {frame,rendered:ready.map(p=>p.id),missing:candidates.filter(p=>p?.missing).map(p=>p!.id)};
}

// The manifest object identifies an immutable set of hashed assets, including lab overrides.
const frames=new WeakMap<Obj,Map<string,ReturnType<typeof composeCharacter>>>();
function characterFrame(manifest:Obj,key:string,slots:Obj,items:Obj[]){
 let cache=frames.get(manifest);
 if(!cache){cache=new Map();frames.set(manifest,cache);}
 const cached=cache.get(key);
 if(cached)return cached;
 const next=composeCharacter(manifest,slots,items);
 cache.set(key,next);
 if(cache.size>8)cache.delete(cache.keys().next().value!);
 const forget=()=>{if(cache.get(key)===next)cache.delete(key);};
 void next.then(result=>{if(result.missing.length)forget();},forget);
 return next;
}

type CanvasProps={slots:Obj;items:Obj[];revision?:number;manifestOverride?:Obj};
function useCharacterFrame({slots,items,revision,manifestOverride}:CanvasProps,onMissing?:(ids:string[])=>void){
 const canvas=useRef<HTMLCanvasElement>(null),hasFrame=useRef(false);
 const missingCallback=useRef(onMissing);missingCallback.current=onMissing;
 const [state,setState]=useState({loading:true,unavailable:false,missing:[] as string[]});
 const signature=Object.keys(slotLabels).map(slot=>{
  const id=slots[slot],item=id&&items.find(i=>i.id===id);
  return [slot,id||null,item?.asset_id,item?.render_part];
 });
 const key=JSON.stringify([revision,width,height,signature]);
 const plan=useRef({slots,items});plan.current={slots,items};
 useEffect(()=>{
  let cancelled=false;
  setState(previous=>({...previous,loading:!hasFrame.current}));
  const {slots,items}=plan.current;
  (manifestOverride?Promise.resolve(manifestOverride):characterManifest())
   .then(manifest=>cancelled?undefined:characterFrame(manifest,manifest.rig_id+':'+key,slots,items))
   .then(result=>{
    if(cancelled||!result||!canvas.current)return;
    const target=canvas.current;
    target.width=width;target.height=height;
    target.getContext('2d')!.drawImage(result.frame,0,0);
    hasFrame.current=true;
    setState({loading:false,unavailable:false,missing:result.missing});
    missingCallback.current?.(result.missing);
   }).catch(()=>{if(!cancelled)setState(previous=>({...previous,unavailable:true,loading:false}));});
  return()=>{cancelled=true;};
 },[key,manifestOverride]);
 return {canvas,state,hasFrame:hasFrame.current};
}

export function CharacterCanvas(props:CanvasProps){
 const {canvas,state,hasFrame}=useCharacterFrame(props);
 return <>
  <canvas ref={canvas} width={width} height={height} aria-hidden="true" data-ready={hasFrame}/>
  {state.unavailable&&!hasFrame&&<span className="atlas-owner-status">Образ временно недоступен</span>}
 </>;
}

export function CharacterScene({slots,items,revision,compact=false,preview=false,manifestOverride,onMissing}:CanvasProps&{compact?:boolean;preview?:boolean;onMissing?:(ids:string[])=>void}){
 const {canvas,state,hasFrame}=useCharacterFrame({slots,items,revision,manifestOverride},onMissing);
 const description=Object.entries(slots).filter(([,id])=>id).map(([slot,id])=>slotLabels[slot]+': '+(items.find(i=>i.id===id)?.name||id)).join('. ');
 return <figure className={'character-scene'+(compact?' compact':'')}>
  <div className="scene-art"><span className="scene-seal"><Emblem/></span><canvas ref={canvas} role="img" aria-label={'Образ персонажа. '+description} style={{visibility:state.unavailable&&!hasFrame?'hidden':'visible'}}/>
   {state.unavailable&&!hasFrame&&<div className="scene-placeholder"><Emblem name="character"/><p>Образ готовится</p></div>}
   {preview&&<span className="preview-tag">Примерка · без сохранения</span>}
  </div>
  <figcaption aria-live="polite">{state.loading?'Подготавливаем образ…':state.unavailable?'Изображение временно недоступно':state.missing.length?'Часть изображений недоступна':''}</figcaption>
  <ul className="sr-only" aria-label="Текущая экипировка">{Object.entries(slotLabels).map(([slot,label])=><li key={slot}>{label}: {items.find(i=>i.id===slots[slot])?.name||'пусто'}</li>)}</ul>
 </figure>;
}
