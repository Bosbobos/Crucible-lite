import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import type {Page} from '@playwright/test';
import {topics} from './atlas-fixture';
const root=new URL('../../../',import.meta.url);
// Явный список train-карточек. Ни сканирования банка, ни чтения holdout.
const docs=JSON.parse(execFileSync(new URL('scripts/python',root).pathname,['-c',`import json,pathlib,yaml
r=pathlib.Path(${JSON.stringify(new URL('content/problems/',root).pathname)})
d=[yaml.safe_load((r/(i+'.yaml')).read_text()) for i in ['P-001','P-004','P-010','P-049','P-054','P-055','P-058','P-060','P-063','P-067','P-072','P-073','P-164','P-188']]
assert all(p['pool']=='train' for p in d)
print(json.dumps(d))`],{env:{...process.env,CRUCIBLE_LOCAL_PYTHON:'1'},stdio:['ignore','pipe','ignore']}).toString());
export const publishedProblems:any[]=docs;
export function material(id:string,part:string){
 const topic=topics.find(t=>t.id===id)!;
 const prerequisites=topic.prerequisites.map(id=>{
  const parent=topics.find(t=>t.id===id)!;
  return {id,title:parent.title,kind:parent.materials.core?'core':'theory'};
 });
 return {id,title:topic.title,section:part,content_release_id:'v5-fixture',prerequisites,text:readFileSync(new URL(`content/topics/${id}/${part}.md`,root),'utf8')};
}
export async function uiFixture(page:Page,activeId:string|null='P-049'){
 const trace:{path:string;method:string;body:any}[]=[];
 const state={saveDelay:0,saveFailure:'',catalogFailure:false,catalogDelay:0,lateMaterial:0,helpDelay:0,current:null as any,theoryNotes:[] as any[]};
 function snapshot(id:string){const p=docs.find((p:any)=>p.id===id);return {...p,hint_count:p.hints.length,content_release_id:'v5-fixture',materials:topics.find(t=>t.id===p.topic_id)?.materials||{core:false,theory:false}};}
 function attempt(id:string){return {id:'v5-'+id,state:'paused',revision:1,learning_input_seq:0,draft:'',reflection:'',active_seconds:73,unconfirmed_seconds:123,help:[],part_outcomes:[],questions:[],reviews:[],proposals:[],problem:snapshot(id)};}
 state.current=activeId?attempt(activeId):null;
 const receipts=new Map<string,any>();
 await page.route('**/api/character/v1/**',route=>route.fulfill({status:503,json:{detail:'Изолированная проверка персонажа'}}));
 await page.route('**/api/v1/**',async route=>{
  const path=new URL(route.request().url()).pathname.replace('/api/v1/',''),method=route.request().method();
  let data:any;
  if(method!=='GET'){
   const body=route.request().postDataJSON();trace.push({path,method,body});
   if(path.startsWith('practice/attempts/')&&method==='PATCH'){
    if(state.saveDelay)await new Promise(resolve=>setTimeout(resolve,state.saveDelay));
    if(state.saveFailure){await route.fulfill({status:state.saveFailure==='conflict'?409:503,json:{detail:'Сохранение временно недоступно'}});return;}
   }
   if(receipts.has(body.command_id)){await route.fulfill({json:receipts.get(body.command_id)});return;}
   if(path==='practice/attempts'){state.current=attempt(body.problem_id);data=state.current;}
   else if(path==='practice/theory-notes'){
    const now=new Date().toISOString();
    const created={
     id:crypto.randomUUID(),
     topic_id:body.topic_id,
     material_kind:body.material_kind,
     content_release_id:body.content_release_id??null,
     chapter_index:body.chapter_index,
     chapter_title:body.chapter_title||'',
     scope:body.scope,
     quote:body.scope==='phrase'?(body.quote||''):'',
     prefix:body.scope==='phrase'?(body.prefix||''):'',
     suffix:body.scope==='phrase'?(body.suffix||''):'',
     start_offset:body.scope==='phrase'?(body.start_offset??null):null,
     end_offset:body.scope==='phrase'?(body.end_offset??null):null,
     tone:body.tone||'gold',
     note:body.note||'',
     revision:1,
     created_at:now,
     updated_at:now,
    };
    state.theoryNotes.unshift(created);
    data=created;
   }else if(path.startsWith('practice/theory-notes/')&&path.endsWith('/delete')){
    const id=path.slice('practice/theory-notes/'.length,-'/delete'.length);
    const idx=state.theoryNotes.findIndex((item:any)=>item.id===id);
    if(idx<0){await route.fulfill({status:404,json:{detail:'Запись не найдена'}});return;}
    if(state.theoryNotes[idx].revision!==body.expected_revision){await route.fulfill({status:409,json:{detail:'Конфликт ревизии'}});return;}
    state.theoryNotes.splice(idx,1);
    data={deleted:true,id};
   }else if(path.startsWith('practice/theory-notes/')&&method==='PATCH'){
    const id=path.slice('practice/theory-notes/'.length);
    const existing=state.theoryNotes.find((item:any)=>item.id===id);
    if(!existing){await route.fulfill({status:404,json:{detail:'Запись не найдена'}});return;}
    if(existing.revision!==body.expected_revision){await route.fulfill({status:409,json:{detail:'Конфликт ревизии'}});return;}
    if(body.note!==undefined)existing.note=body.note;
    if(body.tone!==undefined)existing.tone=body.tone;
    existing.revision+=1;
    existing.updated_at=new Date().toISOString();
    data=existing;
   }
   else if(path.endsWith('/help')){
    const a=state.current;
    if(a.state!=='verifying'&&a.state!=='completed'){a.help.push({id:body.command_id,kind:body.kind,mathematical:body.kind!=='translation'});a.revision++;}
    data={attempt:a,material:['core','theory'].includes(body.kind)?{...material(body.topic_id||a.problem.topic_id,body.kind),content_release_id:body.theory_release_id||a.problem.content_release_id}:{text:body.kind==='solution'?a.problem.solution:a.problem.hints[Number(body.kind.slice(1))-1]}};
   }else if(path.endsWith('/submit')){
    if(path.startsWith('practice/worksheets/items/')){
     data={item:{},solution:{text:''}};
    }else{
     const a=state.current;
     if(body.mode==='give_up'&&!a.help.some((h:any)=>h.kind==='solution'&&!h.retracted))a.help.push({id:body.command_id,kind:'solution',mathematical:true});
     const active=a.help.filter((h:any)=>!h.retracted&&h.kind!=='translation');
     const obs=active.some((h:any)=>h.kind==='solution')?'saw_solution':active.some((h:any)=>['h1','h2','h3','tutoring'].includes(h.kind))?'with_hint':active.some((h:any)=>['core','theory'].includes(h.kind))?'with_theory':'closed_book';
     Object.assign(a,{state:'verifying',observed_support:obs,effective_support:obs,revision:a.revision+1});
     data={attempt:a,solution:{text:a.problem.solution},open_skill_errors:[]};
    }
   }else if(path.endsWith('/complete')){Object.assign(state.current,{state:'completed',part_outcomes:body.part_outcomes,reflection:body.reflection,effective_support:body.effective_support||state.current.effective_support,support_override_reason:body.support_override_reason||''});data=state.current;}
   else if(method==='PATCH'){Object.assign(state.current,body,{revision:state.current.revision+1});data=state.current;}
   else if(path==='practice/reading-time')data={day:body.day,seconds:body.seconds};
   else throw Error('Неожиданная команда '+path);
   const saved=structuredClone(data);if(path.endsWith('/help')&&state.helpDelay)await new Promise(resolve=>setTimeout(resolve,state.helpDelay));receipts.set(body.command_id,saved);await route.fulfill({json:saved});return;
  }
  if(path==='practice/auth/session')data={csrf:'v5-fixture',demo_profile:true};
  else if(path==='practice/current')data={attempt:state.current,learning_input_seq:0};
  else if(path.startsWith('practice/worksheets/attempt/'))data=null;
  else if(path==='practice/worksheets')data={worksheets:[]};
  else if(path.startsWith('practice/attempts/'))data=state.current;
  else if(path==='practice/attempts')data={attempts:[]};
  else if(path==='practice/theory-code')data={blocks:[]};
  else if(path==='practice/reading-time')data={days:{}};
  else if(path==='practice/contests')data={contests:[],active_contest:null};
  else if(path==='practice/theory-notes'){
   const url=new URL(route.request().url());
   const tid=url.searchParams.get('topic_id'),mk=url.searchParams.get('material_kind');
   data={notes:state.theoryNotes.filter((item:any)=>(!tid||item.topic_id===tid)&&(!mk||item.material_kind===mk))};
  }
  else if(path==='practice/review-queue')data={questions:[]};
  else if(path==='practice/error-notes')data={notes:[],summary:{days:30,by_tag:{wrong_method:0,theory_gap:0,missing_step:0,careless:0,misread:0},untagged:0,total:0}};
  else if(path==='learning/today')data={settings:{daily_count:3,daily_new_count:3,daily_review_cap:3,timezone:'Europe/Moscow'},plan:{items:[]},catalog_available:true};
  else if(path==='learning/next-harder')data={available:false,problem:null};
  else if(path==='learning/progress')data={applied_practice_seq:0,skills:[],pending:true};
  else if(path==='content/catalog'){
   if(state.catalogDelay)await new Promise(resolve=>setTimeout(resolve,state.catalogDelay));
   if(state.catalogFailure){await route.fulfill({status:503,json:{detail:'Каталог недоступен'}});return;}
   data={content_release_id:'v5-fixture',topics,problems:docs.map((p:any)=>{const {statement,solution,hints,remember,...metadata}=p;return metadata;})};
  }else if(path.startsWith('content/problems/')){
   const id=path.split('/').at(-1)!;
   const release=new URL(route.request().url()).searchParams.get('release_id');
   if(release!=='v5-fixture'||!docs.some(p=>p.id===id)){
    await route.fulfill({status:404,json:{detail:'Задача недоступна'}});return;
   }
   const {solution,hints,remember,...visible}=snapshot(id);
   data=visible;
  }else if(path.startsWith('content/topics/')){
   if(state.lateMaterial)await new Promise(resolve=>setTimeout(resolve,state.lateMaterial));
   const [,,id,part]=path.split('/');data=material(id,part);
  }else if(path==='life/privacy'){data={work_mode:false,revision:1};
  }else if(path==='life/bootstrap'){data={work_mode:false,today_date:'2026-12-05',time_of_day:'day',settings:{revision:1,timezone:'Europe/Moscow',day_boundary_hour:5,glass_mode:'clear',base_opacity:32,work_mode:false}};
  }else throw Error('Неожиданный GET '+path);
  await route.fulfill({json:structuredClone(data)});
 });
 return {trace,state};
}

export async function characterFixture(page:Page,{mixed=false,rpgVisible=true}={}){
 const definitions=JSON.parse(readFileSync(new URL('apps/character_service/definitions/items.json',root),'utf8'));
 const manifest=JSON.parse(readFileSync(new URL('apps/web/public/character/manifest.json',root),'utf8'));
 const items=definitions.items.filter((item:any)=>(item.slot==='chest'&&[0,1].includes(item.tier))||(mixed&&((item.slot==='shoulders'&&item.tier===1)||(item.slot==='chest'&&item.tier===2)))).map((item:any)=>({...item,owned:item.tier!==2,art_status:manifest.assets[item.asset_id]?.parts[item.render_part]?.status||'missing'}));
 let loadout={revision:1,slots:Object.fromEntries(definitions.slots.map((slot:string)=>[slot,null]))};
 if(mixed)loadout.slots.shoulders=items.find((item:any)=>item.slot==='shoulders')!.id;
 const state={delay:0,fail:false};
 const writes:any[]=[];
 await page.route('**/api/character/v1/**',async route=>{
  const path=new URL(route.request().url()).pathname.replace('/api/character/v1/','');let data:any;
  if(path==='catalog')data={items};
  else if(path==='me/inventory')data={items,total:items.length};
  else if(path==='me/preferences')data={revision:1,preferences:{rpg_visible:rpgVisible,focus_mode:false}};
  else if(path==='me/loadout'){
   if(route.request().method()==='PUT'){const body=route.request().postDataJSON();writes.push(body);if(state.delay)await new Promise(resolve=>setTimeout(resolve,state.delay));if(state.fail){await route.fulfill({status:409,json:{detail:'Конфликт ревизии'}});return;}loadout={revision:loadout.revision+1,slots:body.slots};}
   data=loadout;
  }else {await route.fulfill({status:503,json:{detail:'Изолированная проверка образа'}});return;}
  await route.fulfill({json:structuredClone(data)});
 });
 return {items,writes,state};
}
