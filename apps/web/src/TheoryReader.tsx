import {useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {MathText, headingId} from './MarkdownView';
import {VaultLab} from './VaultLab';
import {CurriculumLab} from './CurriculumLab';
import {StudyNavigation} from './StudyNavigation';
import type {TheoryKind, TheoryReference} from './StudyNavigation';
import {MaterialInfo} from './MaterialInfo';
import {useChapterNavigation} from './useChapterNavigation';
import {TheoryPdfButton} from './TheoryPdfButton';

type TopicLink={id:string;title:string;kind:TheoryKind};
type ProblemSection=TheoryReference & {title:string};
type Material={id?:string;kind?:string;title?:string;text:string;widget?:string;anchor?:string;content_release_id?:string;section?:string;provenance?:Record<string,any>;prerequisites?:TopicLink[]};
type Chapter={title:string;text:string};
function chaptersOf(body:string):Chapter[]{
  const chapters:Chapter[]=[];let title='Введение',lines:string[]=[],fence='';
  for(const line of body.split('\n')){
    const marker=line.match(/^\s*(`{3,}|~{3,})/);
    if(marker){if(!fence)fence=marker[1][0];else if(marker[1][0]===fence)fence='';}
    const heading=!fence&&line.match(/^## (.+)$/);
    if(heading){if(lines.join('\n').trim())chapters.push({title,text:lines.join('\n').trim()});title=heading[1];lines=[];}
    lines.push(line);
  }
  if(lines.join('\n').trim())chapters.push({title,text:lines.join('\n').trim()});
  return chapters.length?chapters:[{title:'Материал',text:body}];
}
export function TheoryReader({material,onClose,editor,assistance=false,closeLabel='Вернуться к задаче',chapter,laboratory,onLocationChange,libraryLink,problemSections=[]}:{material:Material;onClose:()=>void;editor?:ReactNode;assistance?:boolean;closeLabel?:string;chapter?:number;laboratory?:boolean;onLocationChange?:(location:{chapter:number;laboratory:boolean})=>void;libraryLink?:(location:{chapter:number;laboratory:boolean})=>ReactNode;problemSections?:ProblemSection[]}){
  const navigation=useContext(StudyNavigation),toolbar=useRef<HTMLElement>(null),reader=useRef<HTMLElement>(null),paper=useRef<HTMLElement>(null),text=useRef<HTMLDivElement>(null),textPosition=useRef(0),turnDirection=useRef(1);
  const [fontSize,setFontSize]=useState(19),[alongside,setAlongside]=useState(false),[contentsOpen,setContentsOpen]=useState(false),[localLab,setLab]=useState(false);
  const lab=laboratory??localLab;
  const [wideScreen,setWideScreen]=useState(()=>window.matchMedia('(min-width: 1120px)').matches);
  const [reading,setReading]=useState({text:material.text,index:0,seen:[0]});
  const title=material.text.match(/^# (.+)$/m)?.[1]||material.title||'Материал';
  const body=material.text.replace(/^# .+\n?/,'').trim(),chapters=useMemo(()=>chaptersOf(body),[body]);
  const index=Math.max(0,Math.min(chapter??(reading.text===material.text?reading.index:0),chapters.length-1));
  const seen=[...new Set([...(reading.text===material.text?reading.seen:[]),index])],contentsInRail=wideScreen&&!alongside;
  const edge=useChapterNavigation({reader,paper,index,count:chapters.length,enabled:!lab,material:material.text,visit});
  useLayoutEffect(()=>{
    const chapter=text.current?.querySelector<HTMLElement>('.reader-chapter:not([hidden])');
    if(lab||!chapter||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const animation=chapter.animate([{opacity:0,transform:`translateX(${turnDirection.current*28}px)`},{opacity:1,transform:'translateX(0)'}],{duration:360,easing:'cubic-bezier(.2,.75,.25,1)'});
    return()=>animation.cancel();
  },[index,material.text,lab]);
  useEffect(()=>{const element=reader.current;if(!element)return;const observer=new ResizeObserver(()=>setWideScreen(element.clientWidth>=1000));observer.observe(element);return()=>observer.disconnect();},[]);
  useEffect(()=>{
    const anchor=material.anchor?.replace(/^\^/,'');
    const target=anchor?chapters.findIndex(chapter=>chapter.text.includes('```vault-anchor\n'+anchor+'\n```')||headingId(chapter.title)===headingId(anchor)):0;
    const next=Math.max(0,Math.min(chapter??target,chapters.length-1));setReading(current=>({text:material.text,index:next,seen:[...new Set([...(current.text===material.text?current.seen:[]),next])]}));setLab(laboratory??false);setContentsOpen(false);
    requestAnimationFrame(()=>{
      const block=anchor&&document.getElementById('theory-block-'+anchor);
      window.scrollTo({top:block?Math.max(0,window.scrollY+block.getBoundingClientRect().top-(toolbar.current?.offsetHeight||80)-24):0,behavior:'instant'});
    });
  },[material.text,material.anchor]);
  useEffect(()=>{
    if(chapter===undefined)return;
    setReading(current=>({text:material.text,index,seen:[...new Set([...(current.text===material.text?current.seen:[]),index])]}));
    setContentsOpen(false);window.scrollTo({top:0,behavior:'instant'});
  },[chapter,material.text]);
  function visit(next:number){
    if(next<0||next>=chapters.length||next===index&&!lab)return;
    turnDirection.current=next<index?-1:1;
    if(text.current?.contains(document.activeElement))text.current.focus({preventScroll:true});
    setReading(current=>({text:material.text,index:next,seen:[...new Set([...(current.text===material.text?current.seen:[]),index,next])]}));setLab(false);setContentsOpen(false);onLocationChange?.({chapter:next,laboratory:false});requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));
  }
  function selectLab(next:boolean){if(next===lab)return;if(next)textPosition.current=window.scrollY;setLab(next);onLocationChange?.({chapter:index,laboratory:next});requestAnimationFrame(()=>window.scrollTo({top:next?0:textPosition.current,behavior:'instant'}));}
  return <StudyNavigation.Provider value={{...navigation,lab:()=>selectLab(true)}}><section ref={reader} className={'theory-view chapter-reader'+(alongside?' theory-with-draft':'')+(!contentsInRail?' theory-compact-contents':'')} data-palette={/вероят|Байес|индикатор|ожидани/i.test(title)?'probability':/линей|матриц|вектор/i.test(title)?'linalg':/дифференциальн/i.test(title)?'ode':'calculus'} aria-label="Чтение материала" style={{'--reading-size':fontSize+'px','--prose-measure':'64ch'} as CSSProperties}>
    <header className="reader-toolbar" ref={toolbar}><button className="back-button" onClick={onClose}>← {closeLabel}</button><div className="reader-actions">{libraryLink?.({chapter:index,laboratory:lab})}{material.id&&material.content_release_id&&(material.section==='core'||material.section==='theory')&&<TheoryPdfButton key={material.id+':'+material.section+':'+material.content_release_id} topicId={material.id} section={material.section} releaseId={material.content_release_id}/>}{!contentsInRail&&<button className="outline-toggle" aria-label="Содержание" aria-expanded={contentsOpen} aria-controls="reader-outline" onClick={()=>setContentsOpen(!contentsOpen)}>Содержание</button>}{!lab&&chapters.length>1&&<nav className="reader-turner" aria-label="Перелистывание разделов"><button aria-label="Предыдущий раздел" title="Предыдущий раздел · ← / ↑" disabled={index===0} onClick={()=>visit(index-1)}><span aria-hidden="true">←</span></button><span>{String(index+1).padStart(2,'0')} <span>/ {String(chapters.length).padStart(2,'0')}</span></span><button aria-label="Следующий раздел" title="Следующий раздел · → / ↓" disabled={index===chapters.length-1} onClick={()=>visit(index+1)}><span aria-hidden="true">→</span></button></nav>}{editor&&<button aria-pressed={alongside} className={alongside?'selected-control':''} onClick={()=>setAlongside(!alongside)}>{alongside?'Скрыть черновик':'Черновик рядом'}</button>}<div className="text-size" aria-label="Размер текста"><button aria-label="Уменьшить текст" disabled={fontSize<=17} onClick={()=>setFontSize(fontSize-1)}>A−</button><button aria-label="Увеличить текст" disabled={fontSize>=23} onClick={()=>setFontSize(fontSize+1)}>A+</button></div></div></header>
    <div className="reader-layout"><aside className="reader-contents" hidden={!contentsInRail&&!contentsOpen}>
      {contentsInRail&&<span className="eyebrow">Содержание трактата</span>}
      <div id="reader-outline" hidden={!contentsInRail&&!contentsOpen}><nav aria-label="Разделы теории">{chapters.map((chapter,i)=><button key={i} aria-label={chapter.title} className={i===index&&!lab?'current':''} aria-current={i===index&&!lab?'step':undefined} onClick={()=>visit(i)}><span className="chapter-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><MathText text={chapter.title} inline/></button>)}</nav>{material.widget&&<button className={'lab-link'+(lab?' current':'')} onClick={()=>selectLab(true)}>Лаборатория <span>↗</span></button>}{assistance&&<p className="assistance-note">Чтение учтено как помощь в текущей попытке.</p>}</div>
    </aside><article className="reading-paper" ref={paper}>
      <header className={'reading-heading'+(index===0?'':' compact-title')}><span className="eyebrow">{material.kind==='help'?'Помощь к задаче':/вероят|Байес|индикатор|ожидани/i.test(title)?'Теория вероятностей · Зал Возможностей':/линей|матриц|вектор/i.test(title)?'Линейная алгебра · Зал Оснований':/дифференциальн/i.test(title)?'Дифференциальные уравнения · Зал Потоков':'Библиотека Белого Атласа'}</span><h1><MathText text={title} inline/></h1><div className="reader-location"><span className="reader-section-badge" aria-live="polite" aria-atomic="true">{lab?'Лаборатория':`Раздел ${index+1} из ${chapters.length}`}<span className="sr-only">{!lab&&<> · <MathText text={chapters[index].title} inline/></>}</span></span>{material.widget&&<div className="reader-tabs" role="tablist" aria-label="Содержание материала"><button role="tab" aria-selected={!lab} onClick={()=>selectLab(false)}>Конспект</button><button role="tab" aria-selected={lab} onClick={()=>selectLab(true)}>Лаборатория</button></div>}</div><progress className="chapter-progress" aria-label="Положение в конспекте" max={chapters.length} value={index+1}/>{!lab&&chapters.length>1&&<p className="reader-gesture-hint"><span><kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> или жест в сторону</span><span>Жест вверх и вниз — с усилием у края</span></p>}</header>
      <div hidden={lab} className="theory-text" ref={text} tabIndex={-1}>{chapters.map((chapter,i)=>seen.includes(i)&&<div key={material.text+':'+i} hidden={index!==i} className="reader-chapter" aria-label={chapter.title}>{!chapter.text.startsWith('## ')&&<h2 className="chapter-intro-title">{chapter.title}</h2>}<MathText text={chapter.text} anchors/></div>)}</div>
      {material.widget==='vault-indicators'&&<div hidden={!lab} className="theory-lab"><VaultLab/></div>}
      {material.widget==='curriculum-lab'&&material.id&&<div hidden={!lab} className="theory-lab"><CurriculumLab topicId={material.id}/></div>}
      {!lab&&<nav className="chapter-navigation" aria-label="Переходы по конспекту"><button disabled={index===0} onClick={()=>visit(index-1)}>← Назад<span>{index>0?<MathText text={chapters[index-1].title} inline/>:'Начало конспекта'}</span></button><span>{index+1} / {chapters.length}</span><button disabled={index===chapters.length-1} onClick={()=>visit(index+1)}>Далее →<span>{index<chapters.length-1?<MathText text={chapters[index+1].title} inline/>:'Конец конспекта'}</span></button></nav>}
      {!!material.id&&problemSections.length>1&&<nav className="reader-topic-links" aria-label="Разделы по задаче">
        <h2>Разделы по задаче</h2>
        <ul>{problemSections.map(({topicId,kind,anchor,title})=>{
          const localChapter=topicId===material.id&&kind===material.kind?chapters.findIndex(item=>anchor&&headingId(item.title)===headingId(anchor)):-1;
          return <li key={[topicId,kind,anchor].join('/')}><button aria-current={localChapter===index&&!lab?'location':undefined} onClick={()=>localChapter>=0?visit(localChapter):navigation.material(topicId,anchor,kind)}><MathText text={chapters[localChapter]?.title||title} inline/></button></li>;
        })}</ul>
      </nav>}
      {!!material.prerequisites?.length&&<nav className="reader-topic-links" aria-label="Предыдущие темы">
        <h2>Предыдущие темы</h2>
        <ul>{material.prerequisites.map(({id,title,kind})=><li key={id}><button onClick={()=>navigation.material(id,undefined,kind)}><MathText text={title} inline/></button></li>)}</ul>
      </nav>}
      <div className="material-info"><MaterialInfo label="О материале" metadata={{Название:title,Тип:material.kind,Публикация:material.content_release_id,Раздел:material.section,Источник:material.provenance}}/><span>О материале</span></div>
      <div className="reading-end"><button onClick={onClose}>← {closeLabel}</button></div>
    </article>{editor&&alongside&&<aside className="reader-draft" aria-label="Черновик рядом с теорией">{editor}</aside>}</div>
    <div className="reader-edge-cue" data-visible={edge.visible} role="status" aria-hidden={!edge.visible}><span className="edge-arrow" aria-hidden="true">{edge.direction>0?'↓':'↑'}</span><span>Ещё немного — {edge.direction>0?'следующий':'предыдущий'} раздел</span><span className="edge-meter" aria-hidden="true"><span style={{transform:`scaleX(${edge.progress})`}}/></span></div>
  </section></StudyNavigation.Provider>;
}
