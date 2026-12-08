import {useLayoutEffect,useRef,useState} from 'react';
import {ErrorNotice} from './Feedback';
import type {CSSProperties} from 'react';
import {MathText} from './MarkdownView';
import {
  atlasDisciplines,
  isDigestMaterial,
  isDisciplineInTrack,
  isTopicInTrack,
  readingMarks,
  topicMaterials,
  topicProblems,
} from './LibraryAtlasModel';
import type {AtlasDiscipline,AtlasMaterial,AtlasProblem,AtlasSkill,TrackMeta} from './LibraryAtlasModel';
import {activateRoute,routeHref} from './BrowserNavigation';
import type {Route} from './BrowserNavigation';
import type {CharacterState} from './Character';
import {AtlasFlower} from './AtlasFlower';
import {CharacterCanvas} from './CharacterScene';
import {Emblem} from './Emblem';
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
  character:CharacterState; onHero:(opener:HTMLElement)=>void;
  notes:TheoryNotesController;
  onNavigate:(route:Route)=>void;
  onOpen:(route:Route,link:HTMLAnchorElement)=>void;
  onRetry:()=>void; /** Поиск живёт в верхней полосе (⌘K); проп оставлен для совместимости вызова. */ onSearch?:()=>void; trackButton?:React.ReactNode;
  /** Клик по пробнику собирает контест с его параметрами. */ onTrial?:(trial:Record<string,any>)=>void;
};
const positions=[[29.43,16.6],[70.57,16.6],[83.29,60.56],[50,84.45],[16.71,60.56]];
const roman=['I','II','III','IV','V','VI','VII'];
// Полка архива: дисциплины группами. Новая дисциплина без группы попадает в «Другие залы».
const archiveLayout=[
  {title:'Математика',ids:['calculus','linalg','ode','probability','discrete']},
  {title:'Информатика',ids:['algorithms']},
  {title:'Машинное обучение',ids:['ml']},
];
const disciplineCode:Record<string,string>={calculus:'МА',linalg:'ЛА',ode:'ДУ',probability:'ТВ',discrete:'ДМ',algorithms:'АЛ',ml:'МО'};
// Палитра дисциплин — токены --disc-* из tokens.css (общие с «Сегодня»); второе значение — запасное.
const disciplinePalette:Record<string,[string,string,string]>={
  calculus:['ca','#0F5A75','#1E86A8'],ode:['od','#0C6359','#1B9886'],linalg:['la','#2A4597','#4A6BD0'],
  probability:['pr','#553A85','#7A5BB8'],discrete:['ds','#8A3533','#B55A55'],algorithms:['al','#3B4F63','#5A7690'],ml:['ml','#7A3560','#A8578A'],
};
const disciplineColors=(d:AtlasDiscipline):CSSProperties=>{
  const [key,a,b]=disciplinePalette[d.id]||['',d.color,d.color];
  return (key?{'--da':`var(--disc-${key}-a, ${a})`,'--db':`var(--disc-${key}-b, ${b})`}:{'--da':a,'--db':b}) as CSSProperties;
};
// Акцент дисциплины (рейка, главы, подписи лепестков) — светлый тон пары.
const accent=(d:AtlasDiscipline)=>(disciplineColors(d) as Record<string,string>)['--db'];
// Цвета лепестков цветка по порядку дисциплин на карте.
const petalColors=(list:AtlasDiscipline[]):CSSProperties=>Object.fromEntries(list.flatMap((d,i)=>{
  const c=disciplineColors(d) as Record<string,string>;
  return [[`--petal-${i}-a`,c['--da']],[`--petal-${i}-b`,c['--db']]];
})) as CSSProperties;
const pluralDisciplines=(n:number)=>n%10===1&&n%100!==11?'дисциплина':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'дисциплины':'дисциплин';
// Сегментированная шкала: один сегмент — одна тема.
const segments=(total:number,done:number):CSSProperties=>({'--segment-size':`${100/Math.max(total,1)}%`,'--segment-done':`${total?done/total*100:0}%`} as CSSProperties);
const atlasRoute=(atlasDiscipline?:string):Route=>({page:'library',atlasDiscipline});

function ChapterVault(){
  return <svg className="atlas-vault" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 60V40 C50 40 87 26 120 3 C153 26 190 40 240 40 V60"/>
    <path d="M8 60V47 C58 44 92 32 120 12 C148 32 182 44 232 47 V60"/>
  </svg>;
}

export function LibraryAtlas({catalog,loading,catalogError,route,skills,progressPending,activeTrack,attempt,character,notes,onHero,onNavigate,onOpen,onRetry,trackButton,onTrial}:Props){
  const [highlight,setHighlight]=useState<number>();
  const root=useRef<HTMLElement>(null);
  const chosen=atlasDisciplines.find(d=>d.id===route.atlasDiscipline);
  const materials=catalog?.topics||[],problems=catalog?.problems||[];
  const marks=readingMarks(catalog?.content_release_id||'');
  const confirmed=character.controller.confirmed;
  const preferences=character.data.preferences?.preferences;
  const heroVisible=document.documentElement.dataset.ui!=='plain'&&preferences?.rpg_visible!==false&&!preferences?.focus_mode;
  const atlasPath=routeHref({...route,query:undefined,section:undefined});
  // Трек больше не фильтрует материалы: всё видно, а то, что вне трека, только приглушается.
  const trackFilterActive=Boolean(activeTrack);
  const mapHasAlgorithms=Boolean(activeTrack?.sections?.includes('algorithms'));
  // На цветке ровно пять лепестков (positions): явный список залов основного курса.
  // Всё остальное — ML, библиотечные курсы и любые будущие дисциплины — живёт только на полке архива.
  const mapIds=['linalg','calculus','probability','discrete',mapHasAlgorithms?'algorithms':'ode'];
  const mapDisciplines=atlasDisciplines.filter(d=>mapIds.includes(d.id));
  const doneTopics=(d:AtlasDiscipline)=>progressPending||!skills?0:d.topics.filter(t=>skills.some(s=>t.skills.includes(s.skill_id)&&s.transfer_confirmed)).length;
  const grouped=new Set(archiveLayout.flatMap(g=>g.ids));
  const archiveGroups=[
    ...archiveLayout.map(g=>({title:g.title,items:g.ids.map(id=>atlasDisciplines.find(d=>d.id===id)).filter((d):d is AtlasDiscipline=>Boolean(d))})),
    {title:'Другие залы',items:atlasDisciplines.filter(d=>!grouped.has(d.id))},
  ].filter(g=>g.items.length);
  const notesCountByMaterial=new Map<string,number>();
  for(const item of notes.notes){
    const key=item.topic_id+':'+item.material_kind;
    notesCountByMaterial.set(key,(notesCountByMaterial.get(key)||0)+1);
  }
  const totalNotes=notes.notes.length;

  useLayoutEffect(()=>{
    setHighlight(undefined);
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
        }else if(chapter)chapter.scrollIntoView({block:'start'});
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

  return <section ref={root} className="library-atlas" data-scale={chosen?'discipline':'overview'}>
    {chosen&&<a className="atlas-back" href={routeHref(atlasRoute())} onClick={e=>activateRoute(e,atlasRoute(),onNavigate)}>← Вся библиотека</a>}
    <header className="atlas-heading">
      <div><span className="eyebrow">{chosen?'Свод дисциплины':'Орден Белого Атласа'}</span><h1>{chosen?.title||'Библиотека'}</h1>{chosen&&<p>{chosen.hall}</p>}</div>
      <div className="atlas-heading-actions">
        {trackButton}
        <a
          className="atlas-notes-trigger"
          href={routeHref({page:'library',atlasDiscipline:chosen?.id,notes:true})}
          onClick={e=>activateRoute(e,{page:'library',atlasDiscipline:chosen?.id,notes:true},onNavigate)}
        >Пометы на полях{totalNotes>0&&<span className="notes-count-pill">{totalNotes}</span>}</a>
      </div>
    </header>
    {chosen?<div className="atlas-folio">
      <nav className="atlas-discipline-rail" aria-label="Дисциплины">{atlasDisciplines.map(d=>{
        const inTrack=isDisciplineInTrack(d,activeTrack);
        return <a key={d.id} className={trackFilterActive&&!inTrack?'is-outside-track':undefined} aria-current={d.id===chosen.id?'page':undefined} style={{'--discipline-color':accent(d)} as CSSProperties} href={routeHref(atlasRoute(d.id))} onClick={e=>activateRoute(e,atlasRoute(d.id),onNavigate)}>{d.title}</a>;
      })}</nav>
      {catalogError&&<ErrorNotice className="atlas-catalog-message" message="Не удалось загрузить каталог." onRetry={onRetry} retryLabel="Повторить загрузку"/>}
      <div className="atlas-chapters" style={{'--discipline-color':accent(chosen)} as CSSProperties}>
        {chosen.topics.map((topic,index)=>{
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
      <DisciplineSeals character={character} disciplineId={chosen.id}/>
    </div>:<><section className="atlas-sheet atlas-track-sheet" aria-labelledby="atlas-track-title">
      <span className="atlas-sheet-corners" aria-hidden="true"/>
      <header className="atlas-sheet-heading">
        <div>
          <span className="atlas-brow">✦ {activeTrack?'Твой трек · лепестки — его дисциплины':'Пять залов Атласа'}</span>
          <h2 id="atlas-track-title">{activeTrack?.title||'Основной курс'}</h2>
          <p className="atlas-sheet-meta">{mapDisciplines.length} {pluralDisciplines(mapDisciplines.length)} · {mapDisciplines.reduce((n,d)=>n+d.topics.length,0)} тем · освоено {mapDisciplines.reduce((n,d)=>n+doneTopics(d),0)}</p>
        </div>
      </header>
    <div className="atlas-map" data-highlight={highlight} style={petalColors(mapDisciplines)}>
      <AtlasFlower districts={mapDisciplines.map(d=>atlasRoute(d.id))} go={onNavigate} highlight={setHighlight}/>
      {heroVisible&&confirmed&&character.data.catalog?<button className="atlas-owner" aria-label="Открыть экипировку персонажа" onClick={e=>onHero(e.currentTarget)}>
        <CharacterCanvas slots={confirmed.slots} revision={confirmed.revision} items={character.data.catalog.items}/>
        <span className="atlas-owner-label" aria-hidden="true">Экипировка</span>
      </button>:<div className="atlas-owner atlas-center-mark" aria-hidden="true"><Emblem/></div>}
      <nav className="atlas-districts" aria-label="Дисциплины">{mapDisciplines.map((d,index)=>{
        const [x,y]=positions[index],next=atlasRoute(d.id);
        const inTrack=isDisciplineInTrack(d,activeTrack);
        return <a key={d.id} className={'atlas-district-label'+(trackFilterActive&&!inTrack?' is-outside-track':'')} href={routeHref(next)}
          style={{'--district-x':x+'%','--district-y':y+'%','--discipline-color':accent(d)} as CSSProperties}
          onClick={e=>activateRoute(e,next,onNavigate)} onPointerEnter={()=>setHighlight(index)} onPointerLeave={()=>setHighlight(undefined)}
          onFocus={()=>setHighlight(index)} onBlur={()=>setHighlight(undefined)}>
          <span className="atlas-district-title">{d.title}</span><span className="atlas-district-hall">{d.hall}</span>
          <span className="atlas-district-progress"><span className="atlas-segments" style={segments(d.topics.length,doneTopics(d))} aria-hidden="true"/>{doneTopics(d)} из {d.topics.length} тем</span>
        </a>;
      })}</nav>
    </div>
    </section>
    <section className="atlas-archive" aria-labelledby="atlas-archive-title">
      <header className="atlas-section-heading">
        <h2 id="atlas-archive-title">Архив Белого Атласа</h2>
        <span>{atlasDisciplines.length} {pluralDisciplines(atlasDisciplines.length)}{activeTrack?` · ${atlasDisciplines.filter(d=>isDisciplineInTrack(d,activeTrack)).length} в треке`:''}</span>
      </header>
      <div className="atlas-archive-groups">
      {archiveGroups.map(group=><div className="atlas-archive-group" key={group.title} style={{'--n':group.items.length} as CSSProperties}>
        <div className="atlas-archive-group-label"><h3>{group.title}</h3><span>{group.items.length} {pluralDisciplines(group.items.length)}{activeTrack?` · в треке ${group.items.filter(d=>isDisciplineInTrack(d,activeTrack)).length}`:''}</span></div>
        <ul className="atlas-archive-shelf">{group.items.map(d=>{
          const inTrack=Boolean(activeTrack&&isDisciplineInTrack(d,activeTrack)),done=doneTopics(d),next=atlasRoute(d.id);
          return <li key={d.id}><a className="atlas-archive-card" href={routeHref(next)} onClick={e=>activateRoute(e,next,onNavigate)} style={disciplineColors(d)}>
            <span className="atlas-archive-card-head"><span className="atlas-sigil" aria-hidden="true"><span>{disciplineCode[d.id]||d.title.slice(0,2).toUpperCase()}</span></span><span className="atlas-brow">{d.hall}</span></span>
            <span className="atlas-archive-card-title">{d.title}</span>
            <span className="atlas-district-progress"><span className="atlas-segments" style={segments(d.topics.length,done)} aria-hidden="true"/>{done} / {d.topics.length} тем</span>
            <span className="atlas-archive-card-foot"><span className={inTrack?'is-in-track':undefined}>{activeTrack?(inTrack?'✦ В треке':'Вне трека'):''}</span><span aria-hidden="true">Открыть →</span></span>
          </a></li>;
        })}</ul>
      </div>)}
      </div>
    </section></>}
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
