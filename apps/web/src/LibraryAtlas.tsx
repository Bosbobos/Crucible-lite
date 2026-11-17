import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import type {CSSProperties} from 'react';
import {MathText} from './MarkdownView';
import {atlasDisciplines, readingMarks, topicMaterials} from './LibraryAtlasModel';
import type {AtlasMaterial, AtlasProblem, AtlasSkill} from './LibraryAtlasModel';
import {AtlasConstruction, atlasGeometry} from './AtlasGeometry';
import {placeTopicSheet, practiceTarget, theoryTarget} from './AtlasActions';
import './library-atlas.css';

type Props = {
  catalog: {content_release_id:string;topics:AtlasMaterial[];problems:AtlasProblem[]} | null;
  loading:boolean; catalogError?:boolean; discipline?:string; topic?:string; busy:boolean;
  skills:AtlasSkill[] | null; progressPending:boolean; heroOverlay?:boolean;
  attempt:{id:string;state:string;problem:AtlasProblem} | null;
  onSelect:(discipline?:string,topic?:string)=>void;
  onRead:(id:string,material?:'core'|'theory')=>void;
  onPractice:(problem:AtlasProblem)=>void; onResume:()=>void; onRetry:()=>void; onSearch:()=>void;
};

function counted(count:number,forms:[string,string,string]){const n=count%100,last=count%10;return count+' '+forms[n>=11&&n<=14?2:last===1?0:last>=2&&last<=4?1:2];}

export function LibraryAtlas(props:Props) {
  const restoringPosition=useRef(true);
  const root=useRef<HTMLDivElement>(null),scene=useRef<HTMLDivElement>(null),sheet=useRef<HTMLDivElement>(null);
  const triggers=useRef(new Map<string,HTMLButtonElement>()),slots=useRef(new Map<string,HTMLDivElement>());
  const [portalHost]=useState(()=>document.createElement('div'));
  const [width,setWidth]=useState(0),[open,setOpen]=useState(!!props.topic),[fallback,setFallback]=useState(false);
  const [hovered,setHovered]=useState<string>(),[choice,setChoice]=useState<'theory'|'practice'>(),[about,setAbout]=useState(false);
  const [position,setPosition]=useState<{left:number;top:number}|null>(null);
  const chosen=atlasDisciplines.find(d=>d.id===props.discipline);
  const topic=chosen?.topics.find(t=>t.id===props.topic);
  const compact=width<820,inline=compact||fallback;
  const materials=props.catalog?.topics||[],problems=(props.catalog?.problems||[]).filter(p=>!p.pool||p.pool==='train');
  const marks=readingMarks(props.catalog?.content_release_id||'');
  const related=topic?topicMaterials(topic,materials,problems).filter(m=>m.materials.core||m.materials.theory):[];
  const tasks=topic?problems.filter(p=>topic.skills.includes(p.primary_skill_id)):[];
  const availability=props.loading?'loading':props.catalogError||!props.catalog?'error':'ready';
  const theory=theoryTarget(availability,related,marks);
  const practice=topic?practiceTarget(topic,availability,tasks,props.attempt):{kind:'unmapped'};
  const current=props.attempt&&['running','paused'].includes(props.attempt.state)?props.attempt:null;
  const currentProps=useRef(props);currentProps.current=props;

  useLayoutEffect(()=>{const element=root.current!;const observer=new ResizeObserver(entries=>setWidth(entries[0].contentRect.width));setWidth(element.clientWidth);observer.observe(element);return()=>observer.disconnect();},[]);
  useEffect(()=>{setOpen(!!props.topic);setChoice(undefined);setFallback(false);setPosition(null);},[props.discipline,props.topic]);
  useEffect(()=>{setFallback(false);},[width]);
  useLayoutEffect(()=>{
    let y=0;try{y=Number(sessionStorage.getItem('crucible-atlas-position:'+props.discipline+':'+props.topic))||0;}catch{}
    let reveal=0;const restore=requestAnimationFrame(()=>{
      if(y>0)window.scrollTo({top:y});
      reveal=requestAnimationFrame(()=>{
        const trigger=props.topic&&triggers.current.get(props.topic);
        if(trigger){const rect=trigger.getBoundingClientRect(),top=(document.querySelector('.topbar')?.getBoundingClientRect().bottom||0)+16;
          const bottom=(window.visualViewport?.offsetTop||0)+(window.visualViewport?.height||innerHeight)-(document.querySelector('.mobile-nav')?.getBoundingClientRect().height||0)-16;
          if(rect.top<top)window.scrollBy({top:rect.top-top});else if(rect.bottom>bottom)window.scrollBy({top:rect.bottom-bottom});}
        restoringPosition.current=false;
      });
    });return()=>{cancelAnimationFrame(restore);cancelAnimationFrame(reveal);};
  },[]);
  useEffect(()=>{if(props.heroOverlay)setOpen(false);},[props.heroOverlay]);
  useEffect(()=>()=>portalHost.remove(),[portalHost]);
  const restoreFocus=useRef(false);
  useLayoutEffect(()=>{
    if(!open||!topic)return;
    const focused=portalHost.contains(document.activeElement)?document.activeElement as HTMLElement:null;
    (inline?slots.current.get(topic.id):document.body)?.appendChild(portalHost);
    if(focused)focused.focus({preventScroll:true});
    else if(restoreFocus.current&&!inline&&position){sheet.current?.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});restoreFocus.current=false;}
    if(inline)restoreFocus.current=false;
  },[inline,open,topic?.id,portalHost,!!position]);
  useLayoutEffect(()=>{
    if(width>0&&inline&&open&&topic)triggers.current.get(topic.id)?.closest('li')?.scrollIntoView({block:'nearest'});
  },[inline,open,topic?.id,width]);
  useLayoutEffect(()=>{
    if(!open||!topic||inline)return;
    function update(){
      const trigger=triggers.current.get(topic!.id),map=scene.current,panel=sheet.current;
      if(!trigger||!map||!panel)return;
      const a=trigger.getBoundingClientRect(),m=map.getBoundingClientRect(),v=window.visualViewport;
      const top=Math.max(v?.offsetTop||0,document.querySelector('.topbar')?.getBoundingClientRect().bottom||0,m.top);
      const boundary={left:Math.max(m.left,v?.offsetLeft||0),right:Math.min(m.right,(v?.offsetLeft||0)+(v?.width||innerWidth)),top,bottom:Math.min(m.bottom,(v?.offsetTop||0)+(v?.height||innerHeight))};
      if(a.bottom<top||a.top>boundary.bottom){if(!restoringPosition.current)setOpen(false);return;}
      const next=placeTopicSheet(a,boundary,panel.offsetWidth,panel.offsetHeight);
      if(!next){setFallback(true);return;}
      setPosition(old=>old?.left===next.left&&old?.top===next.top?old:next);
    }
    update();const observer=new ResizeObserver(update);observer.observe(sheet.current!);observer.observe(scene.current!);
    window.addEventListener('scroll',update,true);window.addEventListener('resize',update);window.visualViewport?.addEventListener('resize',update);window.visualViewport?.addEventListener('scroll',update);
    return()=>{observer.disconnect();window.removeEventListener('scroll',update,true);window.removeEventListener('resize',update);window.visualViewport?.removeEventListener('resize',update);window.visualViewport?.removeEventListener('scroll',update);};
  },[open,topic?.id,inline,width,choice]);
  useEffect(()=>{
    if(!open||!topic)return;
    const dismiss=(event:PointerEvent)=>{
      const target=event.target as Element;
      if(portalHost.contains(target)||target.closest('.atlas-topic-trigger,.construction-hit,dialog[open],[data-hero-panel]'))return;
      setOpen(false); // Новой цели остаётся её собственный focus.
    };
    const key=(event:KeyboardEvent)=>{
      if(event.key!=='Escape'||event.defaultPrevented||currentProps.current.heroOverlay||(event.target as Element)?.closest('dialog[open]'))return;
      event.preventDefault();event.stopPropagation();setOpen(false);triggers.current.get(topic.id)?.focus({preventScroll:true});
    };
    document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',key);
    return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',key);};
  },[open,topic?.id,portalHost]);
  function select(id:string){
    if(topic?.id===id){restoreFocus.current=!open;setOpen(value=>!value);return;}
    restoreFocus.current=true;setChoice(undefined);setFallback(false);setPosition(null);props.onSelect(chosen!.id,id);
  }
  function close(){setOpen(false);if(topic)triggers.current.get(topic.id)?.focus({preventScroll:true});}
  function theoryAction(){if(theory.kind==='open'||theory.kind==='resume')props.onRead(theory.id);else if(theory.kind==='choose')setChoice(choice==='theory'?undefined:'theory');}
  const panel=open&&topic&&chosen?<div ref={sheet} id="atlas-topic-sheet" className={'atlas-topic-sheet'+(inline?' is-inline':'')} role={inline?'region':'dialog'} aria-labelledby="atlas-sheet-title" style={inline?undefined:{left:position?.left??0,top:position?.top??0,visibility:position?'visible':'hidden'}}>
    <button className="atlas-sheet-close" aria-label="Закрыть тему" onClick={close}>×</button>
    <small>Тема {String(chosen.topics.indexOf(topic)+1).padStart(2,'0')} · {chosen.title}</small>
    <h2 tabIndex={-1} id="atlas-sheet-title"><MathText text={topic.title} inline/></h2>
    <div className="atlas-local-actions">
      <div><button disabled={['loading','error','unavailable','unmapped'].includes(theory.kind)} onClick={theoryAction}><span aria-hidden="true">▤</span>{theory.kind==='resume'?'Продолжить чтение':'Теория'}</button><small>{theory.kind==='loading'?'Загрузка…':theory.kind==='error'?'Не удалось загрузить':theory.kind==='unavailable'?'Материал готовится':counted(related.length,['материал','материала','материалов'])}</small></div>
      <div><button disabled={props.busy||['loading','error','unavailable','unmapped'].includes(practice.kind)} onClick={()=>practice.kind==='resume'?props.onResume():setChoice(choice==='practice'?undefined:'practice')}><span aria-hidden="true">↗</span>{practice.kind==='resume'?'Продолжить задачу':'Практика'}</button><small>{practice.kind==='loading'?'Загрузка…':practice.kind==='error'?'Не удалось загрузить':practice.kind==='unavailable'?'Задачи готовятся':counted(tasks.length,['задача','задачи','задач'])}</small></div>
    </div>
    {availability==='error'&&<p role="status">Не удалось загрузить материалы. <button onClick={props.onRetry}>Повторить загрузку</button></p>}
    {choice==='theory'&&<div className="atlas-local-list" aria-label="Материалы темы">{related.map(m=><div key={m.id}><MathText text={m.title} inline/><div>{(['core','theory'] as const).filter(part=>m.materials[part]).map(part=><button key={part} onClick={()=>props.onRead(m.id,part)}>{part==='core'?'Ядро':'Теория'}</button>)}</div></div>)}</div>}
    {choice==='practice'&&<div className="atlas-local-list" aria-label="Задачи темы">
      {current&&practice.kind!=='resume'&&<p className="atlas-current-note">Другая попытка: {current.problem.id}. <button onClick={props.onResume}>Вернуться</button></p>}
      {tasks.map(p=><div key={p.id}><span><small>{p.id} · {p.level}</small><MathText text={p.title} inline/></span><button disabled={props.busy} aria-label={'Решать '+p.id} onClick={()=>props.onPractice(p)}>Начать</button></div>)}
    </div>}
    {related.some(m=>marks[m.id])&&<p className="atlas-sheet-mark">◐ Чтение начато</p>}
    {!props.progressPending&&props.skills?.some(s=>topic.skills.includes(s.skill_id)&&s.transfer_confirmed)&&<p className="atlas-sheet-mark">✧ Перенос подтверждён</p>}
  </div>:null;
  return <div ref={root} className="library-atlas atlas-v5" data-scale={chosen?'discipline':'overview'}>
    {!chosen?<>
      <div className="atlas-v5-heading"><div><span className="eyebrow">Библиотека · Белый Атлас</span><h1>Атлас знаний</h1></div><div className="atlas-heading-actions"><button onClick={()=>setAbout(!about)} aria-expanded={about}>Об Атласе</button><button onClick={props.onSearch}>Поиск ↗</button></div></div>
      {about&&<p className="atlas-about">Выберите построение, затем его часть. Теория и практика доступны в листе темы. Геометрия служит навигации; связи не обозначают зависимости между темами.</p>}
      <div className="atlas-overview">{atlasDisciplines.map(d=><button key={d.id} className="atlas-discipline" onClick={()=>props.onSelect(d.id)}><AtlasConstruction discipline={d.id} color={d.color}/><strong>{d.title}</strong><small>{d.hall}</small></button>)}</div>
    </>:<>
      <button className="atlas-back" onClick={()=>props.onSelect()}>← Весь Атлас</button>
      <div className="atlas-v5-heading"><div><h1>{chosen.title}</h1><p>{chosen.hall}</p></div><button onClick={props.onSearch}>Поиск ↗</button></div>
      <nav className="atlas-discipline-rail" aria-label="Дисциплины">{atlasDisciplines.map(d=><button key={d.id} aria-current={d.id===chosen.id?'page':undefined} style={{'--construction-color':d.color} as CSSProperties} onClick={()=>props.onSelect(d.id)}>{d.title}</button>)}</nav>
      <div ref={scene} className="atlas-scene" data-presentation={inline?'inline':'floating'} style={{'--construction-color':chosen.color} as CSSProperties}>
        <div className="atlas-whole-construction"><AtlasConstruction discipline={chosen.id} color={chosen.color} selected={topic?.id} hovered={hovered} onSelect={select} onHover={setHovered}/></div>
        <ol className="atlas-topics" aria-label="Темы дисциплины">{chosen.topics.map((node,index)=>{
          const region=atlasGeometry[chosen.id].regions[node.id],published=topicMaterials(node,materials,problems);
          const confirmed=!props.progressPending&&props.skills?.some(s=>node.skills.includes(s.skill_id)&&s.transfer_confirmed===true);
          return <li key={node.id} data-topic-id={node.id} data-region-id={region.id} data-material-ids={published.map(m=>m.id).join(' ')} style={{'--label-x':region.label[0]+'%','--label-y':region.label[1]+'%'} as CSSProperties}>
            <div className="atlas-fragment"><AtlasConstruction discipline={chosen.id} color={chosen.color} fragment={node.id} selected={topic?.id} hovered={hovered} onSelect={select} onHover={setHovered}/></div>
            <button ref={el=>{if(el)triggers.current.set(node.id,el);else triggers.current.delete(node.id);}} className={'atlas-topic-trigger'+(topic?.id===node.id?' is-selected':'')} aria-expanded={topic?.id===node.id&&open} aria-controls={topic?.id===node.id&&open?'atlas-topic-sheet':undefined} onClick={()=>select(node.id)} onPointerEnter={()=>setHovered(node.id)} onPointerLeave={()=>setHovered(undefined)} onFocus={()=>setHovered(node.id)} onBlur={()=>setHovered(undefined)}>
              <span className="atlas-topic-number">{String(index+1).padStart(2,'0')}</span><strong><MathText text={node.title} inline/></strong>{confirmed?<span className="atlas-seal" aria-label="Перенос подтверждён">✧</span>:published.some(m=>marks[m.id])&&<span className="atlas-reading" aria-label="Чтение начато">◐</span>}
            </button>
            <div className="atlas-inline-slot" ref={el=>{if(el)slots.current.set(node.id,el);else slots.current.delete(node.id);}}/>
          </li>;
        })}</ol>
      </div>
    </>}
    {panel&&createPortal(panel,portalHost)}
  </div>;
}
