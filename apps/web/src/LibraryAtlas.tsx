import {useLayoutEffect,useRef,useState} from 'react';
import {SheetHead} from './SheetHead';
import {ErrorNotice} from './Feedback';
import type {CSSProperties} from 'react';
import {MathText} from './MarkdownView';
import {
  atlasDisciplines,
  isDigestMaterial,
  isDisciplineInTrack,
  isTopicInTrack,
  columnRows,
  readingMarks,
  topicMaterials,
  takeAtlasBeacon,
  topicProblems,
} from './LibraryAtlasModel';
import type {AtlasDiscipline,AtlasMaterial,AtlasProblem,AtlasSkill,AtlasTopic,TrackMeta} from './LibraryAtlasModel';
import {activateRoute,routeHref} from './BrowserNavigation';
import {atlasTopicBeacon} from './lib/motion/scenes';
import type {Route} from './BrowserNavigation';
import type {CharacterPathTrial} from './domainTypes';
import type {CharacterState} from './Character';
import {DisciplineMotif} from './DisciplineMotif';
import type {DisciplineKey} from './disciplines';
import {TheoryNotesAtlas} from './TheoryNotesAtlas';
import {DisciplineSeals,MockExamSeals} from './PathSeals';
import {pluralNotes} from './TheoryNotesModel';
import type {TheoryNotesController} from './TheoryNotesModel';
import './library-atlas.css';

type Props = {
  catalog: {content_release_id:string;topics:AtlasMaterial[];problems:AtlasProblem[]} | null;
  loading:boolean; catalogError:boolean; route:Route;
  skills:AtlasSkill[] | null; progressPending:boolean;
  activeTrack?: TrackMeta | null;
  attempt:{id:string;state:string;problem:AtlasProblem} | null;
  /** Решённые задачи из истории попыток: шкала «Задачи» на колоннах трека. */ solvedProblemIds?:Set<string>;
  character:CharacterState; onHero:(opener:HTMLElement)=>void;
  notes:TheoryNotesController;
  onNavigate:(route:Route)=>void;
  onOpen:(route:Route,link:HTMLAnchorElement)=>void;
  onRetry:()=>void; /** Поиск живёт в верхней полосе (⌘K); проп оставлен для совместимости вызова. */ onSearch?:()=>void; trackButton?:React.ReactNode;
  /** Клик по пробнику собирает контест с его параметрами. */ onTrial?:(trial:CharacterPathTrial)=>void;
};
const roman=['I','II','III','IV','V','VI','VII'];
// Полка архива: дисциплины группами. Новая дисциплина без группы попадает в «Другие залы».
const archiveLayout=[
  {title:'Математика',ids:['calculus','linalg','ode','probability','probability-legacy','discrete','logic']},
  {title:'Информатика',ids:['algorithms']},
  {title:'Машинное обучение',ids:['ml']},
];
const disciplineCode:Record<string,string>={calculus:'МА',linalg:'ЛА',ode:'ДУ',probability:'ТВ','probability-legacy':'ТВ',discrete:'ДМ',logic:'ЛГ',algorithms:'АЛ',ml:'МО'};
// Палитра дисциплин — токены --disc-* из tokens.css (общие с «Сегодня»); второе значение — запасное.
const disciplinePalette:Record<string,[string,string,string]>={
  calculus:['ca','#0F5A75','#1E86A8'],ode:['od','#0C6359','#1B9886'],linalg:['la','#2A4597','#4A6BD0'],
  probability:['pr','#553A85','#7A5BB8'],'probability-legacy':['pr','#553A85','#7A5BB8'],discrete:['ds','#8A3533','#B55A55'],logic:['ds','#8A3533','#B55A55'],algorithms:['al','#3B4F63','#5A7690'],ml:['ml','#7A3560','#A8578A'],
};
const disciplineColors=(d:AtlasDiscipline):CSSProperties=>{
  const [key,a,b]=disciplinePalette[d.id]||['',d.color,d.color];
  return (key?{'--da':`var(--disc-${key}-a, ${a})`,'--db':`var(--disc-${key}-b, ${b})`}:{'--da':a,'--db':b}) as CSSProperties;
};
// Акцент дисциплины (рейка, главы, подписи лепестков) — светлый тон пары.
const accent=(d:AtlasDiscipline)=>(disciplineColors(d) as Record<string,string>)['--db'];
const pluralDisciplines=(n:number)=>n%10===1&&n%100!==11?'дисциплина':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'дисциплины':'дисциплин';
// Сегментированная шкала: один сегмент — одна тема.
const segments=(total:number,done:number):CSSProperties=>({'--segment-size':`${100/Math.max(total,1)}%`,'--segment-done':`${total?done/total*100:0}%`} as CSSProperties);
const atlasRoute=(atlasDiscipline?:string):Route=>({page:'library',atlasDiscipline});
const pluralTreatises=(n:number)=>n%10===1&&n%100!==11?'трактат':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'трактата':'трактатов';
const pluralTopics=(n:number)=>n%10===1&&n%100!==11?'тема':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'темы':'тем';

// Шкала колонны: Свод — солнечная (сильная сторона), Задачи — лунная. Пройденное одним градиентом, светило на границе.
function LumScale({kind,total,done}:{kind:'sun'|'moon';total:number;done:number}){
  const n=Math.max(total,1),d=Math.min(Math.max(done,0),n);
  return <span className={'atlas-lum atlas-lum-'+kind} aria-hidden="true">
    {Array.from({length:n},(_,i)=>i<d
      ?<i key={i} className="is-lit" style={{backgroundSize:`${d*100}% 100%`,backgroundPosition:`${d>1?i/(d-1)*100:0}% 0`}}/>
      :<i key={i}/>)}
    {d>0&&<span className="atlas-lum-mark" style={{left:`${d/n*100}%`}}>{kind==='moon'&&<svg viewBox="0 0 18 18"><path d="M11.8 2.4a6.8 6.8 0 1 0 3.8 11.4A5.4 5.4 0 0 1 11.8 2.4Z"/></svg>}</span>}
  </span>;
}

function ChapterVault(){
  return <svg className="atlas-vault" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 60V40 C50 40 87 26 120 3 C153 26 190 40 240 40 V60"/>
    <path d="M8 60V47 C58 44 92 32 120 12 C148 32 182 44 232 47 V60"/>
  </svg>;
}

export function LibraryAtlas({catalog,loading,catalogError,route,skills,progressPending,activeTrack,attempt,solvedProblemIds,character,notes,onNavigate,onOpen,onRetry,trackButton,onTrial}:Props){
  const [showOutside,setShowOutside]=useState(false);
  const root=useRef<HTMLElement>(null);
  const chosen=atlasDisciplines.find(d=>d.id===route.atlasDiscipline);
  const materials=catalog?.topics||[],problems=catalog?.problems||[];
  const marks=readingMarks(catalog?.content_release_id||'');
  const atlasPath=routeHref({...route,query:undefined,section:undefined});
  // Трек больше не фильтрует материалы: всё видно, а то, что вне трека, только приглушается.
  const trackFilterActive=Boolean(activeTrack);
  const topicDone=(t:AtlasTopic)=>!progressPending&&Boolean(skills?.some(s=>t.skills.includes(s.skill_id)&&s.transfer_confirmed));
  const doneTopics=(d:AtlasDiscipline)=>d.topics.filter(topicDone).length;
  // Колоннада: дисциплины активного трека и только их темы; без трека — пять залов основного курса.
  const order=activeTrack?.section_order||activeTrack?.sections||[];
  const rank=(d:AtlasDiscipline)=>{const i=Math.min(...d.sections.map(sec=>order.indexOf(sec)).filter(i=>i>=0));return Number.isFinite(i)?i:99;};
  const trackDisciplines=activeTrack
    ?atlasDisciplines.filter(d=>isDisciplineInTrack(d,activeTrack)).sort((a,b)=>rank(a)-rank(b))
    :atlasDisciplines.filter(d=>['linalg','calculus','probability','discrete','ode'].includes(d.id));
  // Колонна — чистая серия трактатов дисциплины (решение 2026-12-10); пустая колонна (всё перенесено треком) скрыта.
  const trackSkills=activeTrack?.skill_ids?.length?new Set(activeTrack.skill_ids):null;
  const columns=trackDisciplines.map(d=>{
    const rows=columnRows(d,materials,problems,activeTrack).map(({material,problems:tasks})=>{
      const own=attempt&&['running','paused'].includes(attempt.state)&&attempt.problem.topic_id===material.id?attempt:null;
      const skillIds=(material.skill_ids||[]).filter(s=>!trackSkills||trackSkills.has(s));
      const done=!progressPending&&skillIds.some(s=>skills?.some(k=>k.skill_id===s&&k.transfer_confirmed));
      return {material,done,tasks:tasks.length,solved:tasks.filter(p=>solvedProblemIds?.has(p.id)).length,own};
    });
    return {d,rows,done:rows.filter(r=>r.done).length,tasks:rows.reduce((n,r)=>n+r.tasks,0),solved:rows.reduce((n,r)=>n+r.solved,0)};
  }).filter(c=>c.rows.length);
  const columnIds=new Set(columns.map(c=>c.d.id));
  // Архив под колоннадой — только залы вне трека, без дубля.
  const restDisciplines=atlasDisciplines.filter(d=>!columnIds.has(d.id));
  const grouped=new Set(archiveLayout.flatMap(g=>g.ids));
  const archiveGroups=[
    ...archiveLayout.map(g=>({title:g.title,items:g.ids.map(id=>restDisciplines.find(d=>d.id===id)).filter((d):d is AtlasDiscipline=>Boolean(d))})),
    {title:'Другие залы',items:restDisciplines.filter(d=>!grouped.has(d.id))},
  ].filter(g=>g.items.length);
  const notesCountByMaterial=new Map<string,number>();
  for(const item of notes.notes){
    const key=item.topic_id+':'+item.material_kind;
    notesCountByMaterial.set(key,(notesCountByMaterial.get(key)||0)+1);
  }
  const totalNotes=notes.notes.length;

  useLayoutEffect(()=>{
    setShowOutside(false);
  },[chosen?.id]);
  useLayoutEffect(()=>{
    if(loading)return;
    const saved=window.history.state?.atlasPosition as {scroll:number;focus?:string}|undefined;
    const chapter=route.atlasTopic&&document.getElementById('atlas-chapter-'+route.atlasTopic);
    if(!saved&&!chapter)return;
    let cancelled=false,frame=0;
    void document.fonts.ready.then(()=>{
      if(cancelled)return;
      frame=requestAnimationFrame(()=>{
        if(saved){
          window.scrollTo(0,saved.scroll);
          const link=saved.focus&&document.getElementById(saved.focus);
          if(link instanceof HTMLElement&&root.current?.contains(link))link.focus({preventScroll:true});
        }else if(chapter){
          chapter.scrollIntoView({block:'start'});
          // Пришли из открытой теории: если строка трактата ниже экрана — встаём на её уровень, затем она вспыхивает.
          const beacon=takeAtlasBeacon(route.atlasTopic as string);
          const item=beacon?.material?document.getElementById(chapter.id+'-'+beacon.material):null;
          if(item&&item.getBoundingClientRect().bottom>window.innerHeight-24)item.scrollIntoView({block:'center'});
          if(beacon)atlasTopicBeacon(chapter,item,420);
        }
      });
    });
    return()=>{cancelled=true;cancelAnimationFrame(frame);};
  },[atlasPath,loading,route.atlasTopic]);

  function leaf(next:Route,id:string,text:string,noteCount=0){
    return <a className="atlas-leaf" id={id} href={routeHref(next)} onClick={event=>{
      const link=event.currentTarget;
      activateRoute(event,next,target=>onOpen(target,link));
    }}><span><MathText text={text} inline/>{noteCount>0&&<span className="atlas-leaf-notes" title={pluralNotes(noteCount)}>{noteCount}</span>}</span><span aria-hidden="true">→</span></a>;
  }

  if(route.notes){
    return <section ref={root} className="library-atlas" data-scale="notes">
      <TheoryNotesAtlas
        controller={notes}
        catalog={catalog}
        initialDiscipline={chosen?.id}
        onBack={()=>onNavigate(atlasRoute(chosen?.id))}
        onOpenNote={next=>onNavigate(next)}
      />
    </section>;
  }

  const headActions=<div className="atlas-heading-actions">
    {trackButton}
    <a
      className="atlas-notes-trigger"
      href={routeHref({page:'library',atlasDiscipline:chosen?.id,notes:true})}
      onClick={e=>activateRoute(e,{page:'library',atlasDiscipline:chosen?.id,notes:true},onNavigate)}
    >Пометы на полях{totalNotes>0&&<span className="notes-count-pill">{totalNotes}</span>}</a>
  </div>;

  return <section ref={root} className="library-atlas" data-scale={chosen?'discipline':'overview'}>
    {chosen?(()=>{
      // Темы вне трека скрыты по умолчанию; если весь зал вне трека, показываем его целиком (приглушённо).
      const chosenInTrack=isDisciplineInTrack(chosen,activeTrack);
      const outsideTopics=trackFilterActive&&chosenInTrack?chosen.topics.filter(t=>!isTopicInTrack(t,activeTrack)):[];
      const hideOutside=outsideTopics.length>0&&!showOutside;
      const shownTopics=hideOutside?chosen.topics.filter(t=>isTopicInTrack(t,activeTrack)):chosen.topics;
      const railDisciplines=trackFilterActive?atlasDisciplines.filter(d=>d.id===chosen.id||isDisciplineInTrack(d,activeTrack)):atlasDisciplines;
      return <div className="atlas-folio sheet">
      <SheetHead
        className="atlas-heading"
        seal="library"
        back={<a className="atlas-back" href={routeHref(atlasRoute())} onClick={e=>activateRoute(e,atlasRoute(),onNavigate)}>← Вся библиотека</a>}
        brow={'Свод дисциплины · '+chosen.hall}
        title={chosen.title}
        aside={headActions}
      />
      <nav className="atlas-discipline-rail" aria-label="Дисциплины">{railDisciplines.map(d=>{
        const inTrack=isDisciplineInTrack(d,activeTrack);
        return <a key={d.id} className={trackFilterActive&&!inTrack?'is-outside-track':undefined} aria-current={d.id===chosen.id?'page':undefined} style={{'--discipline-color':accent(d)} as CSSProperties} href={routeHref(atlasRoute(d.id))} onClick={e=>activateRoute(e,atlasRoute(d.id),onNavigate)}>{d.title}</a>;
      })}</nav>
      {catalogError&&<ErrorNotice className="atlas-catalog-message" message="Не удалось загрузить каталог." onRetry={onRetry} retryLabel="Повторить загрузку"/>}
      <div className="atlas-chapters" style={{'--discipline-color':accent(chosen),'--n':Math.min(Math.max(shownTopics.length,2),5)} as CSSProperties}>
        {shownTopics.map(topic=>{
          const index=chosen.topics.indexOf(topic);
          const topicInTrack=isDisciplineInTrack(chosen,activeTrack)&&isTopicInTrack(topic,activeTrack);
          const published=topicMaterials(topic,materials,problems).filter(m=>m.materials.core||m.materials.theory);
          const isSummary=(m:AtlasMaterial)=>
            isDigestMaterial(m)
            ||(m.provenance?.kind==='curriculum_module'&&!/^X-C\d+$/.test(m.id))
            ||m.provenance?.kind==='obsidian_vault'
            ||/^(?!X-)[A-Z]{2}-C\d+$/.test(m.id)
            ||m.id.startsWith('vault-');
          const summaries=published.filter(isSummary).sort((a,b)=>{
            const aDigest=isDigestMaterial(a)&&activeTrack&&a.track_ids?.includes(activeTrack.id)?0:1;
            const bDigest=isDigestMaterial(b)&&activeTrack&&b.track_ids?.includes(activeTrack.id)?0:1;
            return aDigest-bDigest;
          });
          const textbooks=published.filter(m=>!isSummary(m));
          const tasks=topicProblems(topic,problems);
          const topicRoute={atlasDiscipline:chosen.id,atlasTopic:topic.id};
          const ownAttempt=attempt&&['running','paused'].includes(attempt.state)&&topic.skills.includes(attempt.problem.primary_skill_id)?attempt:null;
          const transfer=!progressPending&&skills?.some(s=>topic.skills.includes(s.skill_id)&&s.transfer_confirmed);
          const chapterId='atlas-chapter-'+topic.id;
          const ready=!loading&&!catalogError;
          const renderItem=(m:AtlasMaterial)=>{
            const mark=marks[m.id];
            const part=mark&&m.materials[mark.material as 'core'|'theory']?mark.material:m.materials.core?'core':'theory';
            const alternate=part==='core'?'theory':'core';
            const target={page:'library',topicId:m.id,releaseId:catalog?.content_release_id,...topicRoute} as const;
            const digestBadge=isDigestMaterial(m)?(activeTrack?.badge_label||'Выжимка трека'):null;
            const labelText=digestBadge?`${digestBadge} · ${m.title}`:m.title;
            return <li key={m.id} className={digestBadge?'is-track-digest':undefined}>
              {leaf({...target,material:part,chapter:mark?.material===part?mark.chapter:undefined},chapterId+'-'+m.id,labelText,notesCountByMaterial.get(m.id+':'+part)||0)}
              {m.materials[alternate]&&leaf({...target,material:alternate},chapterId+'-'+m.id+'-'+alternate,(alternate==='core'?'Ядро':'Полная теория')+' · '+m.title,notesCountByMaterial.get(m.id+':'+alternate)||0)}
            </li>;
          };
          return <section className={'atlas-chapter'+(trackFilterActive&&!topicInTrack?' is-outside-track':'')} key={topic.id} id={chapterId} data-topic-id={topic.id} aria-labelledby={chapterId+'-title'}>
            <ChapterVault/>
            <header className="atlas-chapter-heading">
              <span className="atlas-chapter-number" aria-hidden="true">{roman[index] || String(index + 1)}</span>
              <h2 id={chapterId+'-title'}><MathText text={topic.title} inline/></h2>
              {trackFilterActive&&!topicInTrack&&<span className="atlas-outside-pill">Вне трека</span>}
            </header>
            <div className="atlas-chapter-materials">
              {loading?<><h3>Материалы</h3><p>Загрузка…</p></>:ready&&!published.length?<><h3>Материалы</h3><p>Материалы пока не опубликованы.</p></>:ready&&<>
                {summaries.length>0&&<div className="atlas-material-group atlas-material-group-core">
                  <h3>Ядро и выжимки</h3>
                  <ul>{summaries.map(renderItem)}</ul>
                </div>}
                {textbooks.length>0&&<div className="atlas-material-group atlas-material-group-textbook">
                  <h3>Учебники и разборы</h3>
                  <ul>{textbooks.map(renderItem)}</ul>
                </div>}
              </>}
              {ready&&transfer?<p className="atlas-mark">Перенос подтверждён</p>:ready&&published.some(m=>marks[m.id])&&<p className="atlas-mark">Чтение начато</p>}
            </div>
            <div className="atlas-chapter-practice">
              <h3>Практика</h3>
              {ready&&(tasks.length?leaf({page:'practice',bank:true,...topicRoute},chapterId+'-practice','Задачи темы · '+tasks.length):<p>Задачи пока не опубликованы.</p>)}
              {ready&&ownAttempt&&leaf({page:'practice',attemptId:ownAttempt.id,bank:true,...topicRoute},chapterId+'-resume','Продолжить '+ownAttempt.problem.id)}
            </div>
          </section>;
        })}
      </div>
      {outsideTopics.length>0&&<div className="atlas-hidden-bar">
        <span>{showOutside
          ?<>Показаны все <b>{chosen.topics.length}</b> {pluralTopics(chosen.topics.length)} дисциплины, включая {outsideTopics.length} вне трека.</>
          :<>Скрыты <b>{outsideTopics.length} {pluralTopics(outsideTopics.length)} вне трека «{activeTrack?.badge_label||activeTrack?.title}»</b>: <MathText text={outsideTopics.map(t=>t.title).join(', ')} inline/>.</>}</span>
        <button type="button" onClick={()=>setShowOutside(v=>!v)}>{showOutside?'Скрыть темы вне трека':`Показать ещё ${outsideTopics.length} ${pluralTopics(outsideTopics.length)} вне трека`}</button>
      </div>}
      <DisciplineSeals character={character} disciplineId={chosen.id}/>
    </div>;})():<><section className="atlas-sheet atlas-track-sheet" aria-labelledby="atlas-track-title">
      <span className="atlas-sheet-corners" aria-hidden="true"/>
      <SheetHead
        className="atlas-heading atlas-sheet-heading"
        seal="library"
        titleId="atlas-track-title"
        brow="Орден Белого Атласа"
        title="Библиотека"
        sub={<p className="atlas-sheet-meta"><b>{activeTrack?.title||'Пять залов Атласа · Основной курс'}</b>{activeTrack?.subtitle&&<> · {activeTrack.subtitle}</>}</p>}
        aside={<>
          <div className="atlas-hud">
            <div><span>01 · Залы</span><b>{columns.length}<small>{pluralDisciplines(columns.length)}</small></b></div>
            <div><span>02 · {activeTrack?'В треке':'Освоено'}</span><b>{columns.reduce((n,c)=>n+c.done,0)}<small>/ {columns.reduce((n,c)=>n+c.rows.length,0)} {pluralTreatises(columns.reduce((n,c)=>n+c.rows.length,0))}</small></b></div>
          </div>
          {headActions}
        </>}
      />
      <div className="atlas-colonnade" style={{'--cols':Math.max(columns.length,1)} as CSSProperties}>{columns.map(({d,rows,done,tasks,solved})=>{
        const key=disciplinePalette[d.id]?.[0] as DisciplineKey|undefined,next=atlasRoute(d.id);
        return <section key={d.id} className="atlas-column" style={disciplineColors(d)} aria-labelledby={'atlas-column-'+d.id}>
          <ChapterVault/>
          {key&&<DisciplineMotif discipline={key} className="atlas-column-motif"/>}
          <div className="atlas-column-head"><span className="atlas-sigil is-sm" aria-hidden="true"><span>{disciplineCode[d.id]||d.title.slice(0,2).toUpperCase()}</span></span><span className="atlas-brow">{d.hall}</span></div>
          <h3 id={'atlas-column-'+d.id}><a href={routeHref(next)} onClick={e=>activateRoute(e,next,onNavigate)}>{d.title}</a></h3>
          <ul className="atlas-column-topics">{rows.map(r=>{
            const m=r.material,mark=marks[m.id];
            const part=mark&&m.materials[mark.material as 'core'|'theory']?mark.material:m.materials.core?'core':'theory';
            const read:Route={page:'library',topicId:m.id,releaseId:catalog?.content_release_id,material:part,chapter:mark?.material===part?mark.chapter:undefined};
            const bank:Route=r.own?{page:'practice',attemptId:r.own.id}:{page:'practice',bank:true,topicId:m.id};
            return <li key={m.id}>
              <a className={'atlas-column-topic'+(r.done?' is-done':'')} href={routeHref(read)} onClick={e=>{const link=e.currentTarget;activateRoute(e,read,target=>onOpen(target,link));}}>
                <span>{r.done&&<span className="atlas-column-check" aria-label="Освоено">✦ </span>}<MathText text={m.title} inline/></span>
              </a>
              {(r.tasks>0||r.own)&&<a className={'atlas-column-tasks'+(r.own?' is-wip':'')} href={routeHref(bank)} onClick={e=>{const link=e.currentTarget;activateRoute(e,bank,target=>onOpen(target,link));}}
                aria-label={r.own?`Продолжить ${r.own.problem.id}`:`Задачи трактата: решено ${r.solved} из ${r.tasks}`} title={r.own?`Продолжить ${r.own.problem.id}`:'Задачи трактата'}>
                {r.own?`✦ ${r.own.problem.id}`:`${r.solved}/${r.tasks}`}
              </a>}
            </li>;
          })}</ul>
          <div className="atlas-column-meters">
            <a className="atlas-column-meter" href={routeHref(next)} onClick={e=>activateRoute(e,next,onNavigate)}>
              <span className="atlas-column-meter-top"><span>Свод</span><b>{done} / {rows.length} {pluralTreatises(rows.length)} →</b></span>
              <LumScale kind="sun" total={rows.length} done={done}/>
            </a>
            {tasks>0&&<div className="atlas-column-meter">
              <span className="atlas-column-meter-top"><span>Задачи</span><b>{solved} / {tasks}</b></span>
              {(()=>{const segs=Math.min(Math.max(Math.round(tasks/10),4),8);return <LumScale kind="moon" total={segs} done={Math.round(solved/tasks*segs)}/>;})()}
            </div>}
          </div>
        </section>;
      })}</div>
    </section>
    {restDisciplines.length>0&&<section className="atlas-archive" aria-labelledby="atlas-archive-title">
      <header className="atlas-section-heading">
        <h2 id="atlas-archive-title">Остальные залы архива</h2>
        <span>{restDisciplines.length} {pluralDisciplines(restDisciplines.length)} {activeTrack?'вне обзора трека':'вне основного курса'}</span>
      </header>
      <div className="atlas-archive-groups">
      {archiveGroups.map(group=><div className="atlas-archive-group" key={group.title} style={{'--n':group.items.length} as CSSProperties}>
        <div className="atlas-archive-group-label"><h3>{group.title}</h3><span>{group.items.length} {pluralDisciplines(group.items.length)}</span></div>
        <ul className="atlas-archive-shelf">{group.items.map(d=>{
          const done=doneTopics(d),next=atlasRoute(d.id);
          return <li key={d.id}><a className="atlas-archive-card" href={routeHref(next)} onClick={e=>activateRoute(e,next,onNavigate)} style={disciplineColors(d)}>
            <span className="atlas-archive-card-head"><span className="atlas-sigil" aria-hidden="true"><span>{disciplineCode[d.id]||d.title.slice(0,2).toUpperCase()}</span></span><span className="atlas-brow">{d.hall}</span></span>
            <span className="atlas-archive-card-title">{d.title}</span>
            <span className="atlas-district-progress"><span className="atlas-segments" style={segments(d.topics.length,done)} aria-hidden="true"/>{done} / {d.topics.length} тем</span>
            <span className="atlas-archive-card-foot"><span>{activeTrack?'Вне трека':''}</span><span aria-hidden="true">Открыть →</span></span>
          </a></li>;
        })}</ul>
      </div>)}
      </div>
    </section>}</>}
    {!chosen&&<MockExamSeals character={character} onStartTrial={onTrial}/>}
    <div className="atlas-footer-rooms">
      <a className="atlas-bank-link" href={routeHref({page:'practice',bank:true})} onClick={e=>activateRoute(e,{page:'practice',bank:true},onNavigate)}>Банк задач ↗</a>
      <a className="atlas-sidequest-room" href={routeHref({page:'side-quests'})} onClick={e=>activateRoute(e,{page:'side-quests'},onNavigate)}>
        <span className="atlas-sidequest-mark" aria-hidden="true">⌒</span>
        <span>Боковой флигель · Сайд-квесты →</span>
      </a>
    </div>
  </section>;
}
