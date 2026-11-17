import type {Page} from '@playwright/test';
import {readFileSync, readdirSync} from 'node:fs';

// Учебный текст берётся из опубликованных файлов, без выдуманных условий и проверок.
const root=new URL('../../../content/',import.meta.url);
function field(text:string,name:string){return text.match(new RegExp('^'+name+': (.+)$','m'))?.[1]||'';}
function list(text:string,name:string){return text.match(new RegExp('^'+name+':\\n((?:- .+\\n)+)','m'))?.[1].trim().split('\n').map(s=>s.slice(2))||[];}
export const topics=readdirSync(new URL('topics/',root)).map(id=>{
  const metadata=readFileSync(new URL(`topics/${id}/metadata.yaml`,root),'utf8');
  const files=readdirSync(new URL(`topics/${id}/`,root));
  return {id,title:field(metadata,'title'),skill_ids:list(metadata,'skill_ids'),prerequisites:list(metadata,'prerequisites'),materials:{core:files.includes('core.md'),theory:files.includes('theory.md')}};
});
export const problems=['P-001','P-004','P-010','P-049','P-054','P-055'].map(id=>{
  const text=readFileSync(new URL(`problems/${id}.yaml`,root),'utf8');
  if(field(text,'pool')!=='train')throw new Error('В проверке Атласа допустим только train');
  return {id,title:field(text,'title'),section:field(text,'section'),primary_skill_id:field(text,'primary_skill_id'),topic_id:field(text,'topic_id'),level:field(text,'level'),pool:'train'};
});
export async function fixture(page:Page,{active=false,progress=true,offline=false}={}) {
  const mutations:any[]=[];
  const current=active?{id:'atlas-current',state:'paused',revision:1,learning_input_seq:0,draft:'',reflection:'',active_seconds:0,help:[],part_outcomes:[],questions:[],reviews:[],proposals:[],problem:{...problems[0],statement:'',content_release_id:'atlas-fixture',parts:[{id:'a',title:'(a)'}]}}:null;
  await page.route('**/api/character/v1/**',route=>route.fulfill({status:503,json:{detail:'Нет персонажа на изолированной проверке'}}));
  await page.route('**/api/v1/**',async route=>{
    const path=new URL(route.request().url()).pathname.replace('/api/v1/','');
    if(route.request().method()!=='GET'){
      mutations.push({path,body:route.request().postDataJSON()});
      await route.fulfill({status:503,json:{detail:'Проверен переход к команде запуска'}});return;
    }
    let data:unknown;
    if(path==='practice/auth/session')data={csrf:'atlas-fixture'};
    else if(path==='practice/current')data={attempt:current,learning_input_seq:0};
    else if(path==='practice/attempts/atlas-current')data=current;
    else if(path==='learning/today')data={settings:{daily_count:3,timezone:'Europe/Moscow'},plan:{items:[]},catalog_available:true};
    else if(path==='learning/progress'){
      if(!progress){await route.fulfill({status:503,json:{detail:'Расчёт недоступен'}});return;}
      data={applied_practice_seq:0,skills:[{skill_id:'PR-03',state:'transfer_confirmed',transfer_confirmed:true}]};
    }
    else if(path==='practice/attempts')data={attempts:[]};
    else if(path==='practice/review-queue')data={questions:[]};
    else if(path==='content/catalog'){
      if(offline){await route.fulfill({status:503,json:{detail:'Каталог недоступен'}});return;}
      data={content_release_id:'atlas-fixture',topics,problems};
    }
    else if(path.startsWith('content/topics/')){
      const [, ,id,part]=path.split('/');
      data={id,title:topics.find(t=>t.id===id)!.title,content_release_id:'atlas-fixture',section:part,text:readFileSync(new URL(`topics/${id}/${part}.md`,root),'utf8')};
    }else throw new Error('Неожиданный запрос '+path);
    await route.fulfill({json:data});
  });
  return mutations;
}
