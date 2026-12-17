import {readFileSync, readdirSync} from 'node:fs';

// Учебный текст берётся из опубликованных файлов, без выдуманных условий и проверок.
const root=new URL('../../../content/',import.meta.url);
function field(text:string,name:string){return (text.match(new RegExp('^'+name+': (.+)$','m'))?.[1]||'').trim().replace(/^['"]|['"]$/g,'');}
// Список YAML с отступом или без: «- x» и «  - x».
function list(text:string,name:string){return text.match(new RegExp('^'+name+':\\n((?: *- .+\\n)+)','m'))?.[1].trim().split('\n').map(s=>s.trim().slice(2))||[];}
export const topics=readdirSync(new URL('topics/',root)).filter(id=>!id.startsWith('.')).map(id=>{
  const metadata=readFileSync(new URL(`topics/${id}/metadata.yaml`,root),'utf8');
  const files=readdirSync(new URL(`topics/${id}/`,root));
  return {id,title:field(metadata,'title'),skill_ids:list(metadata,'skill_ids'),prerequisites:list(metadata,'prerequisites'),materials:{core:files.includes('core.md'),theory:files.includes('theory.md')}};
});
export const problems=['P-001','P-004','P-010','P-049','P-054','P-055'].map(id=>{
  const text=readFileSync(new URL(`problems/${id}.yaml`,root),'utf8');
  if(field(text,'pool')!=='train')throw new Error('В проверке Атласа допустим только train');
  return {id,title:field(text,'title'),section:field(text,'section'),primary_skill_id:field(text,'primary_skill_id'),topic_id:field(text,'topic_id'),level:field(text,'level'),pool:'train'};
});
