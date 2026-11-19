import {useEffect,useRef,useState} from 'react';
import {ChoiceButtons} from './Choice';
import {MathText} from './MarkdownView';
import './handwritten.css';

type Obj = Record<string,any>;
type Transport = {
  api: (path:string,method?:string,body?:Obj)=>Promise<any>;
  send: (path:string,method:string,body:Obj)=>Promise<any>;
  csrf: string;
  openAttempt: (id:string)=>void;
  start: (problem:Obj)=>Promise<void>;
  onResult: (result:Obj)=>void;
  saveText: (attemptId:string)=>Promise<void>;
  reportPending: ()=>void;
};

const practice = 'practice/worksheets';
const reports = 'reports/worksheets';
const url = (path:string) => '/api/v1/'+path;
const labels:Record<string,string> = {h1:'Подсказка 1',h2:'Подсказка 2',h3:'Подсказка 3',solution:'Готовое решение',core:'Ядро темы',theory:'Теория',tutoring:'Помощь агента'};
const outcomes:Record<string,string> = {independent:'Самостоятельно',assisted:'С помощью',reviewed:'Разобрал решение',unfinished:'Пропустил'};
const numerals = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];
const title = (item:Obj) => <>{numerals[item.ordinal-1]} · {item.problem_id} · <MathText text={item.title} inline/></>;
const seenQuestions = [
  ['statement_seen_before_attempt','Раньше видел это условие'],
  ['solution_seen_before_attempt','Раньше видел его решение'],
  ['worked_example_seen_before_attempt','Раньше разбирал этот пример'],
];

async function responseError(response:Response) {
  const data = await response.json().catch(()=>({detail:'PDF временно недоступен'}));
  return new Error(data.detail?.message || (typeof data.detail==='string' ? data.detail : 'Операция с PDF не выполнена'));
}

async function download(entry:Obj) {
  const wid=entry.worksheet_id || entry.id;
  const path=url(reports+'/'+wid+'/pdf')+(entry.item_id ? '?item_id='+entry.item_id : '');
  const response=await fetch(path);
  if(!response.ok)throw await responseError(response);
  const object=URL.createObjectURL(await response.blob());
  const anchor=document.createElement('a');
  anchor.href=object;
  anchor.download=/filename="(Crucible_[\d-]+_[0-9a-f]{8}\.pdf)"/.exec(response.headers.get('Content-Disposition')||'')?.[1]
    ||'crucible-'+wid.slice(0,8)+'.pdf';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(()=>URL.revokeObjectURL(object),30000);
}

export function Handwritten({transport,plan,problem,attempt}:{transport:Transport;plan?:Obj;problem?:Obj;attempt?:Obj}) {
  const {api,send,csrf}=transport;
  const [issued,setIssued]=useState<Obj|null>(null);
  const [sheets,setSheets]=useState<Obj[]>([]);
  const [imports,setImports]=useState<Obj[]>([]);
  const [entry,setEntry]=useState<Obj|null>(null);
  const [opened,setOpened]=useState<string|null>(null);
  const uploadScope=useRef<Obj|null>(null);
  const [preview,setPreview]=useState<Obj|null>(null);
  const [selection,setSelection]=useState<Record<string,boolean>>({});
  const [edits,setEdits]=useState<Record<number,string|null>>({});
  const [reviewed,setReviewed]=useState(false);
  const [busy,setBusy]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const fileInput=useRef<HTMLInputElement>(null);

  useEffect(()=>{
    let active=true;
    if(plan) {
      api(practice).then(items=>{
        if(!active)return;
        setSheets(items);
        setIssued(items.find((i:Obj)=>i.snapshot.plan_id===plan.id&&i.snapshot.revision===plan.revision)||null);
      }).catch(()=>{});
      api(practice+'/imports').then(items=>{if(active)setImports(items);}).catch(()=>{});
    }
    if(attempt) api(practice+'/attempt/'+attempt.id).then(item=>{if(active)setEntry(item);}).catch(()=>{});
    return ()=>{active=false;};
  },[api,plan?.id,plan?.revision,attempt?.id]);

  async function run(state:string,work:()=>Promise<void>){
    setBusy(state);
    setError('');
    setNotice('');
    try{await work();}
    catch(e){setError((e as Error).message);}
    finally{setBusy('');transport.reportPending();}
  }

  async function getIssue(){
    if(issued)return issued;
    const issue=plan
      ? await send(reports+'/daily','POST',{plan_id:plan.id,expected_revision:plan.revision})
      : await send(practice+'/single','POST',{problem_id:problem!.id,content_release_id:problem!.content_release_id,
                                               ...(attempt ? {attempt_id:attempt.id} : {})});
    setIssued(issue);
    if(!plan)void api(practice+'/items/'+issue.item_id).then(setEntry).catch(()=>{});
    return issue;
  }

  function showPreview(data:Obj){
    setPreview(data);
    setEdits({});
    setReviewed(false);
    setSelection(Object.fromEntries(data.recognized.map((i:Obj)=>[i.id,!i.attached])));
  }

  async function upload(file:File){
    if(file.size>50*1024*1024)throw new Error('Размер PDF превышает 50 МиБ');
    const context=uploadScope.current || (plan&&!plan.items.length ? null : await getIssue());
    const params=new URLSearchParams(context ? {worksheet_id:context.worksheet_id || context.id,
      ...(context.item_id ? {item_id:context.item_id} : {})} : {});
    const response=await fetch(url(practice+'/imports')+'?'+params,{method:'POST',
      headers:{'Content-Type':'application/pdf','X-CSRF-Token':csrf,'Idempotency-Key':crypto.randomUUID()},body:file});
    if(!response.ok)throw await responseError(response);
    showPreview(await response.json());
    if(plan)setImports(await api(practice+'/imports'));
  }

  const ready=preview?.recognized.filter((i:Obj)=>selection[i.id]&&!i.attached)||[];
  const dirty=Object.keys(edits).length>0;
  const attachments=preview?.recognized.filter((i:Obj)=>i.attached)||[];
  const showStatus=!!plan&&!!issued;
  function chooseFile(scope:Obj|null=null){
    uploadScope.current=scope;
    if(fileInput.current){fileInput.current.value='';fileInput.current.click();}
  }

  return <section className={'handwritten '+(plan?'handwritten-daily':'')} aria-label="Рукописная практика">
    <div className="handwritten-actions">
      {(!plan||plan.items.length>0)&&<button type="button" disabled={!!busy} onClick={()=>void run('Готовим PDF…',async()=>{await download(await getIssue());setNotice('PDF готов');})}>
        {plan ? (issued?'Скачать лист ещё раз':'Решать на планшете · PDF') : 'Скачать PDF'}
      </button>}
      <button type="button" disabled={!!busy} onClick={()=>chooseFile()}>
        {plan?'Загрузить решения':'Загрузить PDF'}
      </button>
      <input ref={fileInput} type="file" accept=".pdf,application/pdf" hidden onChange={event=>{const file=event.target.files?.[0];if(file)void run('Проверяем страницы…',()=>upload(file));}}/>
      {!!plan?.items.length&&<details><summary>Состав PDF</summary><ol>{plan!.items.map((p:Obj)=><li key={p.id}><MathText text={p.title} inline/></li>)}</ol></details>}
      <details><summary>Экспорт из Goodnotes</summary><p>При экспорте PDF включите фон страницы и аннотации.</p></details>
    </div>
    {busy&&<p role="status">{busy}</p>}
    {notice&&<p role="status">{notice}</p>}
    {error&&<p role="alert">{error}</p>}
    {showStatus&&<details open><summary>Лист выдан</summary><ul>{issued!.items.map((i:Obj)=><li key={i.id}><button type="button" onClick={()=>setOpened(opened===i.id?null:i.id)}>{title(i)}</button></li>)}</ul></details>}
    {plan&&(sheets.length>0||imports.length>0)&&<details><summary>История листов и загрузок</summary>
      {sheets.filter(s=>s.id!==issued?.id).map(sheet=><div className="handwritten-history" key={sheet.id}>
        <span>{new Date(sheet.issued_at).toLocaleDateString('ru-RU')} · {sheet.items.map((i:Obj)=>i.problem_id).join(', ')}</span>
        <button type="button" disabled={!!busy} onClick={()=>void run('Готовим PDF…',()=>download(sheet))}>Скачать</button>
        <button type="button" onClick={()=>chooseFile({worksheet_id:sheet.id})}>Загрузить для этого листа</button>
        {sheet.items.map((i:Obj)=><button type="button" key={i.id} onClick={()=>setOpened(i.id)}>{i.problem_id}</button>)}
      </div>)}
      {imports.map(i=><p key={i.id}><button type="button" onClick={()=>void run('Открываем загрузку…',async()=>showPreview(await api(practice+'/imports/'+i.id)))}>
        {new Date(i.created_at).toLocaleString('ru-RU')} · страниц {i.page_count}
      </button></p>)}
    </details>}
    {plan&&opened&&<PaperItem key={opened} id={opened} transport={transport} onUpload={chooseFile}/>}
    {entry&&<p>{entry.attachment?<><a href={url(practice+'/items/'+entry.id+'/handwriting')}>Рукопись · {entry.attachment.pages.length} стр.</a>
      {' · '}<a href={url(practice+'/imports/'+entry.attachment.import_id+'/original')}>Исходный PDF</a></>:'Лист выдан для рукописной работы'}</p>}
    {preview&&<section className="handwritten-preview">
      <div className="handwritten-actions"><h2>Проверка листов</h2><button type="button" onClick={()=>setPreview(null)}>Закрыть</button></div>
      <p>Найдено {preview.recognized.length} из {preview.candidates.length} задач</p>
      <p className="muted">Проверьте рукопись на миниатюрах. Если её нет, повторите экспорт с аннотациями и фоном страницы.</p>
      {preview.warnings.map((warning:string)=><p key={warning} className="muted">{warning}</p>)}
      {preview.missing_items.map((i:Obj)=><p key={i.id}>{title(i)} · Не загружено</p>)}
      {preview.recognized.map((i:Obj)=><div key={i.id}>
        <label><input type="checkbox" checked={i.attached||!!selection[i.id]} disabled={i.attached} onChange={e=>setSelection({...selection,[i.id]:e.target.checked})}/> {title(i)}</label>
        <p>Страницы {i.pages.join(', ')}{i.warning?' · '+i.warning:''}{i.attached?' · Рукопись сохранена':''}</p>
      </div>)}
      <details open={preview.state==='needs_review'||undefined}><summary>Миниатюры и разметка страниц</summary>
        <div className="handwritten-pages">{preview.pages.map((p:Obj)=><figure key={p.index}>
          <a href={url(practice+'/imports/'+preview.id+'/pages/'+p.index)} target="_blank" rel="noreferrer">
            <img loading="lazy" src={url(practice+'/imports/'+preview.id+'/pages/'+p.index)} alt={'Лист '+p.index}/>
          </a>
          <figcaption>Страница {p.index}{p.method==='text'?' · текстовая метка':''}{p.warning?' · '+p.warning:''}</figcaption>
          {(!p.item_id||p.warning||preview.state==='needs_review')&&<ChoiceButtons label={'Привязка страницы '+p.index}
            value={p.index in edits ? (edits[p.index]||'exclude') : p.item_id||''}
            onChange={value=>setEdits({...edits,[p.index]:value==='exclude'?null:value})}
            options={[...preview.candidates.map((i:Obj)=>({value:i.id,label:i.problem_id})),{value:'exclude',label:'Не включать'}]}/>}
        </figure>)}</div>
      </details>
      {dirty&&<button type="button" disabled={!!busy} onClick={()=>void run('Сохраняем разметку…',async()=>showPreview(await send(
        practice+'/imports/'+preview.id+'/page-map','PUT',{expected_revision:preview.revision,pages:edits})))}>
        Применить разметку
      </button>}
      {preview.state==='needs_review'&&<label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> Я сверил привязку и сохраняю только выбранные страницы</label>}
      {ready.length>0&&<button type="button" className="primary" disabled={!!busy||dirty||(preview.state==='needs_review'&&!reviewed)}
        onClick={()=>void run('Сохраняем рукопись…',async()=>{
          showPreview(await send(practice+'/imports/'+preview.id+'/confirm','POST',{expected_revision:preview.revision,items:ready.map((i:Obj)=>i.id),reviewed}));
          if(entry)setEntry(await api(practice+'/items/'+entry.id));
          setNotice('Рукописи сохранены. Результаты можно подтвердить отдельно.');
        })}>
        {ready.some((i:Obj)=>i.has_attachment)?'Обновить рукопись'+(ready.length>1?' · '+ready.length:''):'Сохранить решения · '+ready.length}
      </button>}
      {attachments.map((i:Obj)=><PaperItem key={i.id} id={i.id} transport={transport} onUpload={chooseFile}/>)}
    </section>}
  </section>;
}

function PaperItem({id,transport,onUpload}:{id:string;transport:Transport;onUpload:(scope:Obj)=>void}){
  const {api,send,openAttempt,start,onResult,saveText}=transport;
  const [entry,setEntry]=useState<Obj|null>(null);
  const [material,setMaterial]=useState<Obj|null>(null);
  const [confirmSolution,setConfirmSolution]=useState(false);
  const [confirmArchive,setConfirmArchive]=useState(false);
  const [selected,setSelected]=useState<Record<string,string>>({});
  const [quality,setQuality]=useState<Record<string,number>>({});
  const [reflection,setReflection]=useState('');
  const [extra,setExtra]=useState('');
  const [seen,setSeen]=useState<Record<string,boolean|null>>({});
  const [evaluating,setEvaluating]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{let active=true;api(practice+'/items/'+id).then(data=>{if(active)setEntry(data);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[api,id]);

  async function run(work:()=>Promise<void>){
    setError('');
    setBusy(true);
    try{await work();}
    catch(e){setError((e as Error).message);await api(practice+'/items/'+id).then(setEntry).catch(()=>{});}
    finally{setBusy(false);transport.reportPending();}
  }
  if(!entry)return <p role={error?'alert':'status'}>{error||'Загружаем задачу…'}</p>;
  const problem=entry.problem;
  const helped=entry.help.filter((h:Obj)=>h.mathematical&&!h.retracted);
  const solution=helped.some((h:Obj)=>h.kind==='solution');
  const defaultOutcome=solution?'reviewed':helped.length||extra==='yes'?'assisted':'independent';
  const choices=problem.parts.map((part:Obj)=>{
    const value=selected[part.id];
    const outcome=(value==='independent'&&defaultOutcome!=='independent')||(value==='assisted'&&solution)?defaultOutcome:value||defaultOutcome;
    return {part_id:part.id,outcome,quality:(quality[part.id]??100)/100};
  });
  const openHelp=(kind:string)=>void run(async()=>{
    const result=await send(practice+'/items/'+id+'/help','POST',{expected_revision:entry.revision,kind});
    setEntry(result.item);
    setMaterial({...result.material,title:result.material.title||labels[kind]});
    setConfirmSolution(false);
  });

  return <article className="card handwritten-item">
    <h3>{title(entry)}</h3>
    {entry.attempt_id?<button type="button" onClick={()=>openAttempt(entry.attempt_id)}>Открыть рабочее место</button>
      :<button type="button" onClick={()=>void start({...problem,content_release_id:entry.content_release_id,review_obligation_id:entry.review_obligation_id})}>Открыть редактор задачи</button>}
    <details><summary>Условие и помощь</summary>
      <MathText text={problem.statement}/>
      <div className="handwritten-actions">
        {['h1','h2','h3'].slice(0,problem.hint_count??3).map(kind=><button type="button" disabled={busy} key={kind} onClick={()=>openHelp(kind)}>{labels[kind]}</button>)}
        <button type="button" onClick={()=>setConfirmSolution(true)}>Открыть решение</button>
        {problem.topic_id&&(problem.materials?.core||problem.materials?.theory)&&
          <button type="button" onClick={()=>openHelp(problem.materials.core?'core':'theory')}>Теория по теме</button>}
      </div>
      {confirmSolution&&<div><p>Пока результат не подтверждён, открытие решения учитывается в самооценке.</p><button type="button" onClick={()=>openHelp('solution')}>Показать решение</button> <button type="button" onClick={()=>setConfirmSolution(false)}>Отмена</button></div>}
      {material&&<div className="handwritten-material"><h4>{material.title}</h4><MathText text={material.text}/><button type="button" onClick={()=>setMaterial(null)}>Закрыть материал</button></div>}
    </details>
    {helped.length>0&&<ul aria-label="Открытая помощь">{helped.filter((h:Obj,index:number)=>helped.findIndex(
      (event:Obj)=>event.kind===h.kind&&event.topic_id===h.topic_id&&event.content_release_id===h.content_release_id
    )===index).map((h:Obj)=><li key={h.id}>{labels[h.kind]||'Математическая помощь'} · {new Date(h.at).toLocaleDateString('ru-RU')}</li>)}</ul>}
    <div className="handwritten-actions"><button type="button" disabled={busy} onClick={()=>void run(()=>download({worksheet_id:entry.worksheet_id,item_id:id}))}>Скачать PDF</button>
      <button type="button" onClick={()=>onUpload({worksheet_id:entry.worksheet_id,item_id:id})}>Загрузить PDF</button>
      {entry.attachment&&<><a href={url(practice+'/items/'+id+'/handwriting')}>Рукопись · {entry.attachment.pages.length} стр.</a>
        <a href={url(practice+'/imports/'+entry.attachment.import_id+'/original')}>Исходный PDF</a></>}
    </div>
    {entry.attachment&&<details><summary>Управление рукописью</summary>
      <label><input type="checkbox" checked={confirmArchive} onChange={event=>setConfirmArchive(event.target.checked)}/> Убрать рукопись из задачи</label>
      <button type="button" disabled={busy||!confirmArchive} onClick={()=>void run(async()=>{
        await send(practice+'/items/'+id+'/handwriting/archive','POST',{expected_revision:entry.revision,confirmed:true});
        setEntry(await api(practice+'/items/'+id));
        setConfirmArchive(false);
      })}>Подтвердить</button>
    </details>}
    {entry.attempt_state==='completed'?<p role="status">Результат сохранён. Самооценку можно исправить в рабочем месте.</p>:
      entry.attachment&&(!evaluating?<button type="button" onClick={()=>setEvaluating(true)}>Оценить рукопись</button>:<>
        <ChoiceButtons label="Пользовались дополнительной помощью вне Crucible?" value={extra} onChange={setExtra}
          options={[{value:'no',label:'Нет'},{value:'yes',label:'Да'}]}/>
        {problem.parts.map((part:Obj,index:number)=><div key={part.id}>
          <ChoiceButtons label={<><MathText text={part.title} inline/> · вес {part.weight??1}</>} value={choices[index].outcome}
            onChange={value=>setSelected({...selected,[part.id]:value})}
            options={Object.entries(outcomes).map(([value,label])=>({value,label,disabled:value==='independent'&&defaultOutcome!=='independent'||value==='assisted'&&solution}))}/>
          {['independent','assisted'].includes(choices[index].outcome)&&<label>Качество, % <input type="number" min="0" max="100" value={quality[part.id]??100}
            onChange={event=>setQuality({...quality,[part.id]:Math.max(0,Math.min(100,Number(event.target.value)))})}/></label>}
        </div>)}
        <details><summary>Была ли задача новой до выдачи листа?</summary>
          {seenQuestions.map(([key,label])=><ChoiceButtons key={key} label={label}
            value={seen[key]==null?'unknown':String(seen[key])}
            onChange={value=>setSeen({...seen,[key]:value==='unknown'?null:value==='true'})}
            options={[{value:'unknown',label:'Не знаю'},{value:'false',label:'Нет'},{value:'true',label:'Да'}]}/>)}
        </details>
        <label>Что стоит запомнить?<input value={reflection} onChange={e=>setReflection(e.target.value)}/></label>
        <div className="handwritten-actions"><button type="button" disabled={busy||!extra||choices.some((c:Obj)=>c.outcome==='reviewed')&&!reflection.trim()}
          className="primary" onClick={()=>void run(async()=>{
            if(entry.attempt_id)await saveText(entry.attempt_id);
            const updated=await api(practice+'/items/'+id);
            const state=await send(practice+'/items/'+id+'/complete','POST',{expected_revision:entry.revision,attempt_revision:updated.attempt_revision,
              part_outcomes:choices,reflection,outside_help:extra==='yes',
              ...(Object.keys(seen).length?{freshness:Object.fromEntries(seenQuestions.map(([key])=>[key,seen[key]??null]))}:{})});
            setEntry(await api(practice+'/items/'+id));
            onResult(state);
          })}>Подтвердить результат</button><button type="button" onClick={()=>setEvaluating(false)}>Оценить позже</button></div>
      </>)}
    {error&&<p role="alert">{error}</p>}
  </article>;
}
