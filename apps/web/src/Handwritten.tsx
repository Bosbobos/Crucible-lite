import {authFetch} from './api';
import {useEffect,useRef,useState,type ChangeEvent} from 'react';
import {ChoiceButtons} from './Choice';
import {MathText} from './MarkdownView';
import {ERROR_TAG_LABELS} from './ErrorLog';
import {FreshnessBar, SUPPORT_LABELS, VERDICT_OPTIONS, deriveObservedSupport} from './Workspace';
import './handwritten.css';

import type {Attempt, AttemptHelp, AttemptProblem, CatalogProblem, DailyPlan, JsonRecord} from './domainTypes';

interface HandwrittenHelpEvent extends AttemptHelp {
  mathematical?: boolean;
  content_release_id?: string;
  at: string;
}

interface WorksheetSummaryItem {
  id: string;
  item_id?: string;
  worksheet_id?: string;
  ordinal: number;
  problem_id: string;
  title: string;
  attached?: boolean;
  has_attachment?: boolean;
  pages: number[];
  warning?: string;
  attempt_id?: string | null;
  status?: string;
}

interface WorksheetSheet {
  id: string;
  worksheet_id?: string;
  item_id?: string;
  issued_at: string;
  snapshot: {plan_id?: string; revision?: number};
  items: WorksheetSummaryItem[];
}

interface WorksheetImportPage {
  index: number;
  preview_url?: string;
  url?: string;
  assigned_item_id?: string | null;
  item_id?: string | null;
  method?: string;
  warning?: string;
  status?: string;
  reason?: string;
  qr?: string;
}

interface WorksheetImportPreview {
  id: string;
  revision: number;
  worksheet_id?: string;
  state?: string;
  status?: string;
  filename?: string;
  page_count?: number;
  created_at?: string;
  uploaded_at: string;
  recognized: WorksheetSummaryItem[];
  missing_items: WorksheetSummaryItem[];
  pages: WorksheetImportPage[];
  candidates: WorksheetSummaryItem[];
  unassigned_pages?: number[];
  warnings: string[];
}

interface UploadScope {
  worksheet_id?: string;
  item_id?: string;
  attempt_id?: string;
}

interface WorksheetItemEntry extends WorksheetSummaryItem {
  revision: number;
  problem: AttemptProblem;
  help: HandwrittenHelpEvent[];
  attempt_state?: string;
  content_release_id?: string;
  review_obligation_id?: string | null;
  attachment?: {
    id?: string;
    import_id?: string;
    pages: number[];
    page_count?: number;
    filename?: string;
    uploaded_at?: string;
    preview_urls?: string[];
  } | null;
  completed_attempt_id?: string | null;
  archived?: boolean;
  text_draft?: string;
}

interface HandwrittenMaterialView {
  title: string;
  text: string;
}

export type HandwrittenTransport = {
  api: <T = any>(path: string, method?: string, body?: object) => Promise<T>;
  send: (path: string, method: string, body: JsonRecord) => Promise<any>;
  csrf: string;
  openAttempt: (id: string) => void;
  start: (problem: CatalogProblem) => Promise<void>;
  onResult: (result: Attempt) => void;
  saveText: (attemptId: string) => Promise<void>;
  reportPending: () => void;
};

const practice = 'practice/worksheets';
const reports = 'reports/worksheets';
const url = (path:string) => '/api/v1/'+path;
const labels:Record<string,string> = {h1:'Подсказка 1',h2:'Подсказка 2',h3:'Подсказка 3',solution:'Готовое решение',core:'Ядро темы',theory:'Теория',tutoring:'Помощь агента'};
const numerals = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];
const title = (item: Pick<WorksheetSummaryItem, 'ordinal' | 'problem_id' | 'title'>) => <>{numerals[item.ordinal-1]} · {item.problem_id} · <MathText text={item.title} inline/></>;
const seenQuestions = [
  ['statement_seen_before_attempt','Раньше видел это условие'],
  ['solution_seen_before_attempt','Раньше видел его решение'],
  ['worked_example_seen_before_attempt','Раньше разбирал этот пример'],
];

async function responseError(response:Response) {
  const data = await response.json().catch(()=>({detail:'PDF временно недоступен'}));
  return new Error(data.detail?.message || (typeof data.detail==='string' ? data.detail : 'Операция с PDF не выполнена'));
}

async function download(entry: {id?: string; worksheet_id?: string; item_id?: string}) {
  const wid=entry.worksheet_id || entry.id || '';
  const path=url(reports+'/'+wid+'/pdf')+(entry.item_id ? '?item_id='+entry.item_id : '');
  const response=await authFetch(path);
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

export function useDailyWorksheet(plan: DailyPlan | undefined, transport: HandwrittenTransport){
  const {api,send,csrf}=transport;
  const [issued,setIssued]=useState<WorksheetSheet|null>(null);
  const [sheets,setSheets]=useState<WorksheetSheet[]>([]);
  const [imports,setImports]=useState<WorksheetImportPreview[]>([]);
  const [opened,setOpened]=useState<string|null>(null);
  const uploadScope=useRef<UploadScope|null>(null);
  const [preview,setPreview]=useState<WorksheetImportPreview|null>(null);
  const [selection,setSelection]=useState<Record<string,boolean>>({});
  const [edits,setEdits]=useState<Record<number,string|null>>({});
  const [reviewed,setReviewed]=useState(false);
  const [busy,setBusy]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [issuedOpen,setIssuedOpen]=useState(false);
  const [historyOpen,setHistoryOpen]=useState(false);
  const fileInput=useRef<HTMLInputElement>(null);

  useEffect(()=>{
    let active=true;
    if(plan){
      api<WorksheetSheet[]>(practice).then(items=>{
        if(!active)return;
        setSheets(items);
        setIssued(items.find(i=>i.snapshot.plan_id===plan.id&&i.snapshot.revision===plan.revision)||null);
      }).catch(()=>{});
      api<WorksheetImportPreview[]>(practice+'/imports').then(items=>{if(active)setImports(items);}).catch(()=>{});
    }else{
      setIssued(null);
      setSheets([]);
      setImports([]);
    }
    return ()=>{active=false;};
  },[api,plan?.id,plan?.revision]);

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
    const issue=await send(reports+'/daily','POST',{plan_id:plan!.id,expected_revision:plan!.revision});
    setIssued(issue);
    return issue;
  }

  function showPreview(data: WorksheetImportPreview){
    setPreview(data);
    setEdits({});
    setReviewed(false);
    setSelection(Object.fromEntries(data.recognized.map(i=>[i.id,!i.attached])));
  }

  async function upload(file:File){
    if(file.size>50*1024*1024)throw new Error('Размер PDF превышает 50 МиБ');
    const context=uploadScope.current || (plan&&!plan.items.length ? null : await getIssue());
    const params=new URLSearchParams(context ? {worksheet_id:context.worksheet_id || context.id,
      ...(context.item_id ? {item_id:context.item_id} : {})} : {});
    const response=await authFetch(url(practice+'/imports')+'?'+params,{method:'POST',
      headers:{'Content-Type':'application/pdf','X-CSRF-Token':csrf,'Idempotency-Key':crypto.randomUUID()},body:file});
    if(!response.ok)throw await responseError(response);
    showPreview(await response.json());
    if(plan)setImports(await api(practice+'/imports'));
  }

  function chooseFile(scope: UploadScope | null = null){
    uploadScope.current=scope;
    if(fileInput.current){fileInput.current.value='';fileInput.current.click();}
  }

  function onFileInputChange(event:ChangeEvent<HTMLInputElement>){
    const file=event.target.files?.[0];
    if(file)void run('Проверяем страницы…',()=>upload(file));
  }

  function downloadDaily(){
    if(!plan||!plan.items.length)return;
    void run('Готовим PDF…',async()=>{await download(await getIssue());setNotice('PDF готов');});
  }

  function downloadSheet(sheet: {id?: string; worksheet_id?: string; item_id?: string}){
    void run('Готовим PDF…',()=>download(sheet));
  }

  function openImport(importId:string){
    void run('Открываем загрузку…',async()=>showPreview(await api(practice+'/imports/'+importId)));
  }

  const ready=preview?.recognized.filter(i=>selection[i.id]&&!i.attached)||[];
  const dirty=Object.keys(edits).length>0;
  const attachments=preview?.recognized.filter(i=>i.attached)||[];

  return {
    issued,sheets,imports,opened,setOpened,preview,setPreview,selection,setSelection,edits,setEdits,
    reviewed,setReviewed,busy,error,notice,setNotice,issuedOpen,setIssuedOpen,historyOpen,setHistoryOpen,
    fileInput,ready,dirty,attachments,run,showPreview,chooseFile,onFileInputChange,
    downloadDaily,downloadSheet,openImport,
  };
}

export type DailyWorksheetState = ReturnType<typeof useDailyWorksheet>;

export function DailyWorksheetPanels({state,plan,transport}:{state:DailyWorksheetState;plan?:DailyPlan;transport:HandwrittenTransport}){
  const {send}=transport;
  const {
    issued,sheets,imports,opened,setOpened,preview,setPreview,selection,setSelection,edits,setEdits,
    reviewed,setReviewed,busy,error,notice,setNotice,issuedOpen,historyOpen,
    ready,dirty,attachments,run,showPreview,chooseFile,downloadSheet,openImport,
  } = state;

  const hasContent=!!(busy||notice||error||(issuedOpen&&issued)||(historyOpen&&(sheets.length>0||imports.length>0))||opened||preview);
  if(!hasContent)return null;

  return <section className="handwritten handwritten-panels" aria-label="Листы и загрузки">
    {busy&&<p role="status">{busy}</p>}
    {notice&&<p role="status">{notice}</p>}
    {error&&<p role="alert">{error}</p>}
    {issuedOpen&&issued&&<div className="card handwritten-drawer">
      <div className="handwritten-actions">
        <strong>Выданный лист · {issued.items.length} зад.</strong>
        <details><summary>Экспорт из Goodnotes</summary><p>При экспорте PDF включите фон страницы и аннотации.</p></details>
      </div>
      <ul className="handwritten-issued-list">{issued.items.map(i=><li key={i.id}><button type="button" onClick={()=>setOpened(opened===i.id?null:i.id)}>{title(i)}</button></li>)}</ul>
    </div>}
    {historyOpen&&(sheets.length>0||imports.length>0)&&<div className="card handwritten-drawer">
      <strong>История листов и загрузок</strong>
      {sheets.filter(s=>s.id!==issued?.id).map(sheet=><div className="handwritten-history" key={sheet.id}>
        <span>{new Date(sheet.issued_at).toLocaleDateString('ru-RU')} · {sheet.items.map(i=>i.problem_id).join(', ')}</span>
        <button type="button" disabled={!!busy} onClick={()=>downloadSheet(sheet)}>Скачать</button>
        <button type="button" onClick={()=>chooseFile({worksheet_id:sheet.id})}>Загрузить для этого листа</button>
        {sheet.items.map(i=><button type="button" key={i.id} onClick={()=>setOpened(opened===i.id?null:i.id)}>{i.problem_id}</button>)}
      </div>)}
      {imports.map(i=><p key={i.id}><button type="button" onClick={()=>openImport(i.id)}>
        {new Date(i.created_at||0).toLocaleString('ru-RU')} · страниц {i.page_count}
      </button></p>)}
      <p className="muted">При экспорте PDF из Goodnotes включите фон страницы и аннотации.</p>
    </div>}
    {plan&&opened&&<PaperItem key={opened} id={opened} transport={transport} onUpload={chooseFile}/>}
    {preview&&<section className="handwritten-preview">
      <div className="handwritten-actions"><h2>Проверка листов</h2><button type="button" onClick={()=>setPreview(null)}>Закрыть</button></div>
      <p>Найдено {preview.recognized.length} из {preview.candidates.length} задач</p>
      <p className="muted">Проверьте рукопись на миниатюрах. Если её нет, повторите экспорт с аннотациями и фоном страницы.</p>
      {preview.warnings.map((warning:string)=><p key={warning} className="muted">{warning}</p>)}
      {preview.missing_items.map(i=><p key={i.id}>{title(i)} · Не загружено</p>)}
      {preview.recognized.map(i=><div key={i.id}>
        <label><input type="checkbox" checked={i.attached||!!selection[i.id]} disabled={i.attached} onChange={e=>setSelection({...selection,[i.id]:e.target.checked})}/> {title(i)}</label>
        <p>Страницы {i.pages.join(', ')}{i.warning?' · '+i.warning:''}{i.attached?' · Рукопись сохранена':''}</p>
      </div>)}
      <details open={preview.state==='needs_review'||undefined}><summary>Миниатюры и разметка страниц</summary>
        <div className="handwritten-pages">{preview.pages.map(p=><figure key={p.index}>
          <a href={url(practice+'/imports/'+preview.id+'/pages/'+p.index)} target="_blank" rel="noreferrer">
            <img loading="lazy" src={url(practice+'/imports/'+preview.id+'/pages/'+p.index)} alt={'Лист '+p.index}/>
          </a>
          <figcaption>Страница {p.index}{p.method==='text'?' · текстовая метка':''}{p.warning?' · '+p.warning:''}</figcaption>
          {(!p.item_id||p.warning||preview.state==='needs_review')&&<ChoiceButtons label={'Привязка страницы '+p.index}
            value={p.index in edits ? (edits[p.index]||'exclude') : p.item_id||''}
            onChange={value=>setEdits({...edits,[p.index]:value==='exclude'?null:value})}
            options={[...preview.candidates.map(i=>({value:i.id,label:i.problem_id})),{value:'exclude',label:'Не включать'}]}/>}
        </figure>)}</div>
      </details>
      {dirty&&<button type="button" disabled={!!busy} onClick={()=>void run('Сохраняем разметку…',async()=>showPreview(await send(
        practice+'/imports/'+preview.id+'/page-map','PUT',{expected_revision:preview.revision,pages:edits})))}>
        Применить разметку
      </button>}
      {preview.state==='needs_review'&&<label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> Я сверил привязку и сохраняю только выбранные страницы</label>}
      {ready.length>0&&<button type="button" className="primary" disabled={!!busy||dirty||(preview.state==='needs_review'&&!reviewed)}
        onClick={()=>void run('Сохраняем рукопись…',async()=>{
          showPreview(await send(practice+'/imports/'+preview.id+'/confirm','POST',{expected_revision:preview.revision,items:ready.map(i=>i.id),reviewed}));
          setNotice('Рукописи сохранены. Результаты можно подтвердить отдельно.');
        })}>
        {ready.some(i=>i.has_attachment)?'Обновить рукопись'+(ready.length>1?' · '+ready.length:''):'Сохранить решения · '+ready.length}
      </button>}
      {attachments.map(i=><PaperItem key={i.id} id={i.id} transport={transport} onUpload={chooseFile}/>)}
    </section>}
  </section>;
}

export function Handwritten({transport,plan,problem,attempt}:{transport:HandwrittenTransport;plan?:DailyPlan;problem?:CatalogProblem;attempt?:Attempt}) {
  const {api,send,csrf}=transport;
  const [issued,setIssued]=useState<WorksheetSheet|null>(null);
  const [sheets,setSheets]=useState<WorksheetSheet[]>([]);
  const [imports,setImports]=useState<WorksheetImportPreview[]>([]);
  const [entry,setEntry]=useState<WorksheetItemEntry|null>(null);
  const [opened,setOpened]=useState<string|null>(null);
  const uploadScope=useRef<UploadScope|null>(null);
  const [preview,setPreview]=useState<WorksheetImportPreview|null>(null);
  const [selection,setSelection]=useState<Record<string,boolean>>({});
  const [edits,setEdits]=useState<Record<number,string|null>>({});
  const [reviewed,setReviewed]=useState(false);
  const [busy,setBusy]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [drawerOpen,setDrawerOpen]=useState(false);
  const fileInput=useRef<HTMLInputElement>(null);

  useEffect(()=>{
    let active=true;
    if(plan) {
      api<WorksheetSheet[]>(practice).then(items=>{
        if(!active)return;
        setSheets(items);
        setIssued(items.find(i=>i.snapshot.plan_id===plan.id&&i.snapshot.revision===plan.revision)||null);
      }).catch(()=>{});
      api<WorksheetImportPreview[]>(practice+'/imports').then(items=>{if(active)setImports(items);}).catch(()=>{});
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

  function showPreview(data: WorksheetImportPreview){
    setPreview(data);
    setEdits({});
    setReviewed(false);
    setSelection(Object.fromEntries(data.recognized.map(i=>[i.id,!i.attached])));
  }

  async function upload(file:File){
    if(file.size>50*1024*1024)throw new Error('Размер PDF превышает 50 МиБ');
    const context=uploadScope.current || (plan&&!plan.items.length ? null : await getIssue());
    const params=new URLSearchParams(context ? {worksheet_id:context.worksheet_id || context.id,
      ...(context.item_id ? {item_id:context.item_id} : {})} : {});
    const response=await authFetch(url(practice+'/imports')+'?'+params,{method:'POST',
      headers:{'Content-Type':'application/pdf','X-CSRF-Token':csrf,'Idempotency-Key':crypto.randomUUID()},body:file});
    if(!response.ok)throw await responseError(response);
    showPreview(await response.json());
    if(plan)setImports(await api(practice+'/imports'));
  }

  const ready=preview?.recognized.filter(i=>selection[i.id]&&!i.attached)||[];
  const dirty=Object.keys(edits).length>0;
  const attachments=preview?.recognized.filter(i=>i.attached)||[];
  const showStatus=!!plan&&!!issued;
  const expanded=!plan||drawerOpen||showStatus||!!preview||!!busy||!!error;
  function chooseFile(scope: UploadScope | null = null){
    uploadScope.current=scope;
    if(fileInput.current){fileInput.current.value='';fileInput.current.click();}
  }

  return <section className={'handwritten '+(plan?'handwritten-daily':'')} aria-label="Рукописная практика">
    {plan&&!showStatus&&!preview&&<div className="handwritten-toggle-row">
      <button type="button" className="quiet" aria-expanded={expanded} onClick={()=>setDrawerOpen(!drawerOpen)}>
        Планшет / PDF {expanded?'▴':'▾'}
      </button>
    </div>}
    {expanded&&<div className="handwritten-actions">
      {(!plan||plan.items.length>0)&&<button type="button" disabled={!!busy} onClick={()=>void run('Готовим PDF…',async()=>{await download(await getIssue());setNotice('PDF готов');})}>
        {plan ? (issued?'Скачать лист ещё раз':'Решать на планшете · PDF') : 'Скачать PDF'}
      </button>}
      <button type="button" disabled={!!busy} onClick={()=>chooseFile()}>
        {plan?'Загрузить решения':'Загрузить PDF'}
      </button>
      <input ref={fileInput} type="file" accept=".pdf,application/pdf" hidden onChange={event=>{const file=event.target.files?.[0];if(file)void run('Проверяем страницы…',()=>upload(file));}}/>
      {!!plan?.items.length&&<details><summary>Состав PDF</summary><ol>{plan!.items.map(p=><li key={p.id}><MathText text={p.title} inline/></li>)}</ol></details>}
      <details><summary>Экспорт из Goodnotes</summary><p>При экспорте PDF включите фон страницы и аннотации.</p></details>
    </div>}
    {busy&&<p role="status">{busy}</p>}
    {notice&&<p role="status">{notice}</p>}
    {error&&<p role="alert">{error}</p>}
    {showStatus&&<details open><summary>Лист выдан</summary><ul>{issued!.items.map(i=><li key={i.id}><button type="button" onClick={()=>setOpened(opened===i.id?null:i.id)}>{title(i)}</button></li>)}</ul></details>}
    {plan&&(sheets.length>0||imports.length>0)&&<details><summary>История листов и загрузок</summary>
      {sheets.filter(s=>s.id!==issued?.id).map(sheet=><div className="handwritten-history" key={sheet.id}>
        <span>{new Date(sheet.issued_at).toLocaleDateString('ru-RU')} · {sheet.items.map(i=>i.problem_id).join(', ')}</span>
        <button type="button" disabled={!!busy} onClick={()=>void run('Готовим PDF…',()=>download(sheet))}>Скачать</button>
        <button type="button" onClick={()=>chooseFile({worksheet_id:sheet.id})}>Загрузить для этого листа</button>
        {sheet.items.map(i=><button type="button" key={i.id} onClick={()=>setOpened(i.id)}>{i.problem_id}</button>)}
      </div>)}
      {imports.map(i=><p key={i.id}><button type="button" onClick={()=>void run('Открываем загрузку…',async()=>showPreview(await api(practice+'/imports/'+i.id)))}>
        {new Date(i.created_at||0).toLocaleString('ru-RU')} · страниц {i.page_count}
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
      {preview.missing_items.map(i=><p key={i.id}>{title(i)} · Не загружено</p>)}
      {preview.recognized.map(i=><div key={i.id}>
        <label><input type="checkbox" checked={i.attached||!!selection[i.id]} disabled={i.attached} onChange={e=>setSelection({...selection,[i.id]:e.target.checked})}/> {title(i)}</label>
        <p>Страницы {i.pages.join(', ')}{i.warning?' · '+i.warning:''}{i.attached?' · Рукопись сохранена':''}</p>
      </div>)}
      <details open={preview.state==='needs_review'||undefined}><summary>Миниатюры и разметка страниц</summary>
        <div className="handwritten-pages">{preview.pages.map(p=><figure key={p.index}>
          <a href={url(practice+'/imports/'+preview.id+'/pages/'+p.index)} target="_blank" rel="noreferrer">
            <img loading="lazy" src={url(practice+'/imports/'+preview.id+'/pages/'+p.index)} alt={'Лист '+p.index}/>
          </a>
          <figcaption>Страница {p.index}{p.method==='text'?' · текстовая метка':''}{p.warning?' · '+p.warning:''}</figcaption>
          {(!p.item_id||p.warning||preview.state==='needs_review')&&<ChoiceButtons label={'Привязка страницы '+p.index}
            value={p.index in edits ? (edits[p.index]||'exclude') : p.item_id||''}
            onChange={value=>setEdits({...edits,[p.index]:value==='exclude'?null:value})}
            options={[...preview.candidates.map(i=>({value:i.id,label:i.problem_id})),{value:'exclude',label:'Не включать'}]}/>}
        </figure>)}</div>
      </details>
      {dirty&&<button type="button" disabled={!!busy} onClick={()=>void run('Сохраняем разметку…',async()=>showPreview(await send(
        practice+'/imports/'+preview.id+'/page-map','PUT',{expected_revision:preview.revision,pages:edits})))}>
        Применить разметку
      </button>}
      {preview.state==='needs_review'&&<label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> Я сверил привязку и сохраняю только выбранные страницы</label>}
      {ready.length>0&&<button type="button" className="primary" disabled={!!busy||dirty||(preview.state==='needs_review'&&!reviewed)}
        onClick={()=>void run('Сохраняем рукопись…',async()=>{
          showPreview(await send(practice+'/imports/'+preview.id+'/confirm','POST',{expected_revision:preview.revision,items:ready.map(i=>i.id),reviewed}));
          if(entry)setEntry(await api(practice+'/items/'+entry.id));
          setNotice('Рукописи сохранены. Результаты можно подтвердить отдельно.');
        })}>
        {ready.some(i=>i.has_attachment)?'Обновить рукопись'+(ready.length>1?' · '+ready.length:''):'Сохранить решения · '+ready.length}
      </button>}
      {attachments.map(i=><PaperItem key={i.id} id={i.id} transport={transport} onUpload={chooseFile}/>)}
    </section>}
  </section>;
}

function PaperItem({id,transport,onUpload}:{id:string;transport:HandwrittenTransport;onUpload:(scope:UploadScope)=>void}){
  const {api,send,openAttempt,start,onResult,saveText}=transport;
  const [entry,setEntry]=useState<WorksheetItemEntry|null>(null);
  const [material,setMaterial]=useState<HandwrittenMaterialView|null>(null);
  const [confirmSolution,setConfirmSolution]=useState(false);
  const [confirmArchive,setConfirmArchive]=useState(false);
  const [selected,setSelected]=useState<Record<string,string>>({});
  const [effectiveSupport,setEffectiveSupport]=useState<string|null>(null);
  const [overrideReason,setOverrideReason]=useState('');
  const [adminPassword,setAdminPassword]=useState('');
  const [editingSupport,setEditingSupport]=useState(false);
  const [errorTag,setErrorTag]=useState<string|null>(null);
  const [errorRule,setErrorRule]=useState('');
  const [reflection,setReflection]=useState('');
  // Чаще всего внешней помощи не было — предвыбор «Нет», его легко сменить.
  const [extra,setExtra]=useState('no');
  const [seen,setSeen]=useState<Record<string,boolean|null>>({statement_seen_before_attempt:null,solution_seen_before_attempt:null,worked_example_seen_before_attempt:null});
  const [evaluating,setEvaluating]=useState(false);
  const [solutionText,setSolutionText]=useState('');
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
  const helped=entry.help.filter(h=>h.mathematical&&!h.retracted);
  const baseObserved=deriveObservedSupport(entry.help);
  const observedSupport=extra==='yes'&&['closed_book','with_theory'].includes(baseObserved)?'with_hint':baseObserved;
  const currentSupport=effectiveSupport||observedSupport;
  const overrideChanged=currentSupport!==observedSupport;
  const needsAdmin=overrideChanged&&observedSupport==='saw_solution'&&currentSupport!=='saw_solution';
  const defaultVerdict=observedSupport==='saw_solution'?'reviewed':'correct';
  const choices=problem.parts.map(part=>{
    const verdict=selected[part.id]||defaultVerdict;
    return {part_id:part.id,verdict};
  });
  const hasErrorVerdict=choices.some(c=>['minor_gap','partial','incorrect','reviewed'].includes(c.verdict));
  const openHelp=(kind:string)=>void run(async()=>{
    const result=await send(practice+'/items/'+id+'/help','POST',{expected_revision:entry.revision,kind});
    setEntry(result.item);
    setMaterial({...result.material,title:result.material.title||labels[kind]});
    setConfirmSolution(false);
  });

  return <article className="card handwritten-item">
    <h3>{title(entry)}</h3>
    {entry.attempt_id?<button type="button" onClick={()=>openAttempt(entry.attempt_id!)}>Открыть рабочее место</button>
      :<button type="button" onClick={()=>void start({...problem,content_release_id:entry.content_release_id,review_obligation_id:entry.review_obligation_id||undefined})}>Открыть редактор задачи</button>}
    <details><summary>Условие и помощь</summary>
      <MathText text={problem.statement||''}/>
      <div className="handwritten-actions">
        {['h1','h2','h3'].slice(0,problem.hint_count??3).map(kind=><button type="button" disabled={busy} key={kind} onClick={()=>openHelp(kind)}>{labels[kind]}</button>)}
        <button type="button" onClick={()=>setConfirmSolution(true)}>Открыть решение</button>
        {problem.topic_id&&(problem.materials?.core||problem.materials?.theory)&&
          <button type="button" onClick={()=>openHelp(problem.materials?.core?'core':'theory')}>Теория по теме</button>}
      </div>
      {confirmSolution&&<div><p>Пока результат не подтверждён, открытие решения учитывается в самооценке.</p><button type="button" onClick={()=>openHelp('solution')}>Показать решение</button> <button type="button" onClick={()=>setConfirmSolution(false)}>Отмена</button></div>}
      {material&&<div className="handwritten-material"><h4>{material.title}</h4><MathText text={material.text}/><button type="button" onClick={()=>setMaterial(null)}>Закрыть материал</button></div>}
    </details>
    {helped.length>0&&<ul aria-label="Открытая помощь">{helped.filter((h,index)=>helped.findIndex(
      event=>event.kind===h.kind&&event.topic_id===h.topic_id&&event.content_release_id===h.content_release_id
    )===index).map(h=><li key={h.id}>{labels[h.kind]||'Математическая помощь'} · {new Date(h.at).toLocaleDateString('ru-RU')}</li>)}</ul>}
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
    {entry.attempt_state==='completed'?<div className="handwritten-done" role="status">
      <span className="v8-eyebrow">✦ Рукопись сверена · результат сохранён</span>
      {entry.attempt_id&&<button type="button" className="v8-link" onClick={()=>openAttempt(entry.attempt_id!)}>Итоги и опыт →</button>}
    </div>:
      entry.attachment&&(!evaluating?<button type="button" className="primary" disabled={busy} onClick={()=>void run(async()=>{
        if(entry.attempt_id)await saveText(entry.attempt_id);
        const res=await send(practice+'/items/'+id+'/submit','POST',{expected_revision:entry.revision});
        setEntry(res.item);
        setSolutionText(res.solution?.text||'');
        setEvaluating(true);
      })}>Сдать рукопись на сверку →</button>:<>
        <div className="verify-split handwritten-verify-split">
          <section className="verify-pane active-tab">
            <h3>Моя рукопись ({entry.attachment.pages.length} стр.)</h3>
            <div className="handwritten-pages">
              {entry.attachment.pages.map((pageNum:number)=><figure key={pageNum}>
                <a href={url(practice+'/imports/'+entry.attachment!.import_id+'/pages/'+pageNum)} target="_blank" rel="noreferrer">
                  <img loading="lazy" src={url(practice+'/imports/'+entry.attachment!.import_id+'/pages/'+pageNum)} alt={'Рукопись стр. '+pageNum}/>
                </a>
                <figcaption>Стр. {pageNum}</figcaption>
              </figure>)}
            </div>
          </section>
          <section className="verify-pane active-tab">
            <h3>Эталонное решение</h3>
            {solutionText?<div className="verify-solution"><MathText text={solutionText}/></div>:<p className="muted">Эталон недоступен.</p>}
          </section>
        </div>
        <ChoiceButtons label="Пользовались дополнительной помощью вне Crucible?" value={extra} onChange={setExtra}
          options={[{value:'no',label:'Нет'},{value:'yes',label:'Да'}]}/>
        <div className="support-bar">
          <div className="support-summary">
            <span>Опора: <strong>{SUPPORT_LABELS[observedSupport]}</strong>{overrideChanged&&<> → <strong>{SUPPORT_LABELS[currentSupport]}</strong></>}</span>
            <button type="button" className="text-button" onClick={()=>setEditingSupport(!editingSupport)}>{editingSupport?'Скрыть':'Изменить'}</button>
          </div>
          {(editingSupport||overrideChanged)&&<div className="support-override-editor">
            <ChoiceButtons label="Итоговая опора" value={currentSupport} onChange={setEffectiveSupport}
              options={Object.entries(SUPPORT_LABELS).map(([value,label])=>({value,label}))}/>
            {overrideChanged&&<>
              <label>Причина изменения опоры<input value={overrideReason} onChange={e=>setOverrideReason(e.target.value)} required/></label>
              {needsAdmin&&<div className="admin-override-box"><strong>Режим владельца (Admin Mode)</strong><label>Пароль владельца<input type="password" autoComplete="current-password" value={adminPassword} onChange={e=>setAdminPassword(e.target.value)} required/></label></div>}
            </>}
          </div>}
        </div>
        {problem.parts.map((part,index)=><div key={part.id}>
          <ChoiceButtons label={<><MathText text={part.title||part.label||part.id} inline/> · вес {part.weight??1}</>} value={choices[index].verdict}
            onChange={value=>setSelected({...selected,[part.id]:value})}
            options={VERDICT_OPTIONS}/>
        </div>)}
        {hasErrorVerdict&&<div className="error-capture-box">
          <ChoiceButtons label="Тип ошибки (по желанию)" value={errorTag||''} onChange={v=>setErrorTag(v||null)}
            options={[{value:'',label:'Без тега'},...Object.entries(ERROR_TAG_LABELS).map(([value,label])=>({value,label}))]}/>
          <label>Правило на будущее<input value={errorRule} onChange={e=>setErrorRule(e.target.value)} placeholder="Короткое правило на будущее"/></label>
        </div>}
        <FreshnessBar
          freshness={seen}
          showSealHint={currentSupport==='closed_book'&&choices.some(c=>['correct','minor_gap'].includes(c.verdict))}
          onSetAll={setSeen}
          onSetKey={(key,value)=>setSeen({...seen,[key]:value})}
        />
        <label>Что стоит запомнить?<input value={reflection} onChange={e=>setReflection(e.target.value)}/></label>
        <div className="handwritten-actions"><button type="button" disabled={busy||!extra||(overrideChanged&&!overrideReason.trim())||(needsAdmin&&!adminPassword)}
          className="primary" onClick={()=>void run(async()=>{
            if(entry.attempt_id)await saveText(entry.attempt_id);
            const updated=await api(practice+'/items/'+id);
            const state=await send(practice+'/items/'+id+'/complete','POST',{
              expected_revision:entry.revision,attempt_revision:updated.attempt_revision,
              part_outcomes:choices,reflection,outside_help:extra==='yes',
              effective_support:currentSupport,support_override_reason:overrideChanged?overrideReason:'',
              ...(needsAdmin?{admin_password:adminPassword}:{}),
              ...(errorTag?{error_tag:errorTag}:{}),
              ...(errorRule.trim()?{error_rule:errorRule.trim()}:{}),
              freshness:Object.fromEntries(seenQuestions.map(([key])=>[key,seen[key]??null])),
            });
            setEntry(await api(practice+'/items/'+id));
            onResult(state);
          })}>Подтвердить результат</button><button type="button" onClick={()=>setEvaluating(false)}>Оценить позже</button></div>
      </>)}
    {error&&<p role="alert">{error}</p>}
  </article>;
}
