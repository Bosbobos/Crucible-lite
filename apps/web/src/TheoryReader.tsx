import {ToolbarIcon} from './ToolbarIcon';
import {DisciplineMotif} from './DisciplineMotif';
import type {MaterialDiscipline} from './disciplines';
import {useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  READER_FONTS,
  markChapterRead,
  readChapters,
  readFontFamily,
  readFontSize,
  writeFontFamily,
  writeFontSize,
} from './readingProgress';
import type {ReaderFontId} from './readingProgress';
import {useDismissableMenu} from './useUiEffects';
import type {CSSProperties, MouseEvent as ReactMouseEvent, ReactNode} from 'react';
import {MathText, headingId} from './MarkdownView';
import {VaultLab} from './VaultLab';
import {CurriculumLab} from './CurriculumLab';
import {StudyNavigation} from './StudyNavigation';
import type {TheoryKind, TheoryReference} from './StudyNavigation';
import {MaterialInfo} from './MaterialInfo';
import {useChapterNavigation} from './useChapterNavigation';
import {TheoryPdfButton} from './TheoryPdfButton';
import {
  TheoryNotesContext,
  hasNoteComment,
  notesForMaterial,
  pluralNotes,
  resolveNoteChapterIndex,
  sortChapterNotes,
} from './TheoryNotesModel';
import type {NoteMaterialKind, NoteTone, TheoryNote} from './TheoryNotesModel';
import {
  applyChapterHighlights,
  clearChapterHighlights,
  extractSelectionAnchor,
  scrollToNoteHighlight,
} from './TheoryHighlighter';
import type {SelectionAnchor} from './TheoryHighlighter';
import {TheoryNoteCard, TonePicker} from './TheoryNotesComponents';
import type {AtlasProblem} from './LibraryAtlasModel';
import {TheoryProblemPanel} from './TheoryProblemPanel';
import type {ActiveAttemptSummary, EmbeddedProblemTarget} from './TheoryProblemPanel';
import {THEORY_WIDTH, useLayoutWidth} from './WidthControl';
import {TheoryMaterialContext} from './TheoryCodeModel';
import './reader-editorial.css';
import './reader-sheet.css';
import {useReaderTouch} from './readerTouch';

type TopicLink={id:string;title:string;kind:TheoryKind};
type ProblemSection=TheoryReference & {title:string};
type Material={id?:string;kind?:string;title?:string;text:string;widget?:string;anchor?:string;content_release_id?:string;section?:string;provenance?:Record<string,unknown>;prerequisites?:TopicLink[]};
type Chapter={title:string;text:string;sources:string[]};
type NotesViewMode='page'|'treatise';
type NotesKindFilter='all'|'commented'|'highlights';
type DraftComposer=
  | {scope:'phrase';anchor:SelectionAnchor;tone:NoteTone;text:string}
  | {scope:'chapter';tone:NoteTone;text:string};

const SOURCE_LINE_RE=/^\s*\*(?:Source:|Источник(?:\s+задания\s+и\s+разбора)?[.:]?)\s*/i;

function cleanSourceLine(line:string):string{
  const trimmed=line.trim();
  const enMatch=trimmed.match(/^\*Source:\s*(.*?)\*(.*)$/i);
  if(enMatch){
    const main=enMatch[1].trim();
    const tail=enMatch[2].trim();
    return tail?`${main} ${tail}`:main;
  }
  const ruMatch=trimmed.match(/^\*Источник[^*]*\*\s*(.*)$/i);
  if(ruMatch){
    return ruMatch[1].trim()||trimmed.replace(/^\*|\*$/g,'').trim();
  }
  return trimmed.replace(/^\*|\*$/g,'').trim();
}

function extractChapterSources(rawText:string):{text:string;sources:string[]}{
  const kept:string[]=[],sources:string[]=[];
  let fence='';
  for(const line of rawText.split('\n')){
    const marker=line.match(/^\s*(`{3,}|~{3,})/);
    if(marker){if(!fence)fence=marker[1][0];else if(marker[1][0]===fence)fence='';}
    if(!fence&&SOURCE_LINE_RE.test(line)){
      const cleaned=cleanSourceLine(line);
      if(cleaned)sources.push(cleaned);
      continue;
    }
    kept.push(line);
  }
  return {
    text:kept.join('\n').replace(/\n{3,}/g,'\n\n').trim(),
    sources,
  };
}

function pluralProblems(count:number):string{
  const mod100=count%100,mod10=count%10;
  if(mod100>=11&&mod100<=14)return `${count} задач`;
  if(mod10===1)return `${count} задача`;
  if(mod10>=2&&mod10<=4)return `${count} задачи`;
  return `${count} задач`;
}

function chaptersOf(body:string):Chapter[]{
  const chapters:Chapter[]=[];let title='Введение',lines:string[]=[],fence='';
  const pushChapter=(chapterTitle:string,raw:string)=>{
    const extracted=extractChapterSources(raw);
    if(extracted.text||extracted.sources.length){
      chapters.push({title:chapterTitle,text:extracted.text,sources:extracted.sources});
    }
  };
  for(const line of body.split('\n')){
    const marker=line.match(/^\s*(`{3,}|~{3,})/);
    if(marker){if(!fence)fence=marker[1][0];else if(marker[1][0]===fence)fence='';}
    const heading=!fence&&line.match(/^## (.+)$/);
    if(heading){if(lines.join('\n').trim())pushChapter(title,lines.join('\n').trim());title=heading[1];lines=[];}
    lines.push(line);
  }
  if(lines.join('\n').trim())pushChapter(title,lines.join('\n').trim());
  if(chapters.length)return chapters;
  const fallback=extractChapterSources(body);
  return [{title:'Материал',text:fallback.text,sources:fallback.sources}];
}

// Структура раздела: ведущий заголовок `## …` отдельно, план из `### …` вне кода и цитат.
function chapterSpread(text:string):{head:string;body:string;plan:string[]}{
  const lines=text.split('\n'),lead=lines[0]?.startsWith('## ')?1:0;
  const plan:string[]=[];let fence='';
  for(const line of lines.slice(lead)){
    const marker=line.match(/^\s*(`{3,}|~{3,})/);
    if(marker){if(!fence)fence=marker[1][0];else if(marker[1][0]===fence)fence='';continue;}
    const heading=!fence&&line.match(/^### (.+?)\s*#*\s*$/);
    if(heading)plan.push(heading[1]);
  }
  return {head:lead?lines[0]:'',body:lead?lines.slice(1).join('\n').trim():text,plan};
}

const UNNUMBERED_CHAPTER=/^(контекст|context|введение|introduction|предисловие|preface)$/i;
const SOURCE_NUMBER=/^(\d+(?:\.\d+)+|\d+(?=\.))\.?\s+(.+)$/;
const SOURCE_NUMBERED_SUBSECTION=/^###\s+(?:\d+(?:\.\d+)+\.?|\d+\.)\s/m;

/** Номера разделов: «Контекст» не нумеруется, номер «Главы N» берётся из источника. */
function chapterNumbers(titles:string[]):(number|null)[]{
  let next=0;
  return titles.map(title=>{
    if(UNNUMBERED_CHAPTER.test(title.trim()))return null;
    const own=title.match(/^(?:глава|chapter|часть|part)?\s*(\d+)\b/i);
    next=own?Number(own[1]):next+1;
    return next;
  });
}

function ChapterOpener({number,plan}:{number:number|null;plan:string[]}){
  const jump=(event:ReactMouseEvent<HTMLButtonElement>,title:string)=>{
    const chapter=event.currentTarget.closest('.reader-chapter');
    const target=chapter?.querySelector<HTMLElement>('#'+CSS.escape(headingId(title)));
    target?.scrollIntoView({behavior:'smooth',block:'start'});
  };
  return <div className="chapter-opener" data-theory-ui>
    <nav aria-label="В этом разделе">
      <p className="chapter-opener-label">В этом разделе</p>
      <ol>{plan.map((title,i)=>{
        const own=title.match(SOURCE_NUMBER);
        return <li key={i}><button type="button" onClick={event=>jump(event,title)}><span className="chapter-opener-index">{own?own[1]:number==null?i+1:`${number}.${i+1}`}</span><MathText text={own?own[2]:title} inline/></button></li>;
      })}</ol>
    </nav>
  </div>;
}

export function TheoryReader({
  material,
  onClose,
  editor,
  assistance=false,
  closeLabel='Вернуться к задаче',
  chapter,
  laboratory,
  focusNoteId,
  onLocationChange,
  libraryLink,
  problemSections=[],
  nextTopic,
  onNextTopic,
  topicProblems=[],
  allProblems=[],
  activeAttempt=null,
  solvedProblemIds,
  busy=false,
  fetchProblem,
  onStartProblem,
  onResumeAttempt,
  problemPeek,
  discipline,
  widthControl,
}:{
  material:Material;
  /** Дисциплина темы: палитра акцентов, мотив и подпись. Без неё — нейтральное золото. */
  discipline?:MaterialDiscipline;
  /** Регулятор ширины текста для группы «Вид»; на Столе рядом с задачей его нет. */
  widthControl?:ReactNode;
  onClose:()=>void;
  editor?:ReactNode;
  assistance?:boolean;
  closeLabel?:string;
  chapter?:number;
  laboratory?:boolean;
  focusNoteId?:string;
  onLocationChange?:(location:{chapter:number;laboratory:boolean})=>void;
  libraryLink?:(location:{chapter:number;laboratory:boolean})=>ReactNode;
  problemSections?:ProblemSection[];
  nextTopic?:TopicLink;
  onNextTopic?:()=>void;
  topicProblems?:AtlasProblem[];
  allProblems?:AtlasProblem[];
  activeAttempt?:ActiveAttemptSummary|null;
  solvedProblemIds?:Set<string>;
  busy?:boolean;
  fetchProblem?:(path:string,signal?:AbortSignal)=>Promise<{statement:string}>;
  onStartProblem?:(problem:EmbeddedProblemTarget)=>void;
  onResumeAttempt?:(attemptId:string)=>void;
  problemPeek?:{id:string;title:string;statement:string;timerNode?:ReactNode};
}){
  const navigation=useContext(StudyNavigation);
  const notesController=useContext(TheoryNotesContext);
  const theoryWidth=useLayoutWidth(THEORY_WIDTH);
  const toolbar=useRef<HTMLElement>(null),reader=useRef<HTMLElement>(null),paper=useRef<HTMLElement>(null),text=useRef<HTMLDivElement>(null),textPosition=useRef(0),turnDirection=useRef(1);
  const composerInputRef=useRef<HTMLTextAreaElement>(null);
  const pendingScrollNoteId=useRef<string|null>(null);
  const editorial=!problemPeek;
  const [fontSize,setFontSizeState]=useState(()=>readFontSize(editorial?18:19)),[fontFamily,setFontFamilyState]=useState<ReaderFontId>(readFontFamily),[alongside,setAlongside]=useState(false),[contentsOpen,setContentsOpen]=useState(false),[localLab,setLab]=useState(false);
  const {open:fontMenuOpen,setOpen:setFontMenuOpen,ref:fontMenuRef}=useDismissableMenu<HTMLDivElement>(`${material.kind||''}:${material.id||''}`);
  const [notesOpen,setNotesOpen]=useState(false),[notesView,setNotesView]=useState<NotesViewMode>('page'),[notesFilter,setNotesFilter]=useState<NotesKindFilter>('all');
  const [problemsOpen,setProblemsOpen]=useState(false),[selectedProblemId,setSelectedProblemId]=useState<string|null>(null);
  const [peekOpen,setPeekOpen]=useState(false);
  const [selectedTone,setSelectedTone]=useState<NoteTone>('gold');
  const [selectionAnchor,setSelectionAnchor]=useState<SelectionAnchor|null>(null);
  const [composer,setComposer]=useState<DraftComposer|null>(null);
  const [composerError,setComposerError]=useState('');
  const [activeNoteId,setActiveNoteId]=useState<string|null>(null);
  const [unanchoredIds,setUnanchoredIds]=useState<Set<string>>(()=>new Set());
  const lab=laboratory??localLab;
  const [wideScreen,setWideScreen]=useState(()=>window.matchMedia('(min-width: 1120px)').matches);
  const [reading,setReading]=useState({text:material.text,index:0,seen:[0]});
  function setFontSize(value:number){setFontSizeState(value);writeFontSize(value);}
  function setFontFamily(value:ReaderFontId){setFontFamilyState(value);writeFontFamily(value);}
  const currentFont=READER_FONTS.find(font=>font.id===fontFamily)??READER_FONTS[0];
  const title=material.text.match(/^# (.+)$/m)?.[1]||material.title||'Материал';
  const body=material.text.replace(/^# .+\n?/,'').trim(),chapters=useMemo(()=>chaptersOf(body),[body]),numbers=useMemo(()=>chapterNumbers(chapters.map(chapter=>chapter.title)),[chapters]);
  const index=Math.max(0,Math.min(chapter??(reading.text===material.text?reading.index:0),chapters.length-1));
  const problemsEnabled=!!fetchProblem&&!!onStartProblem&&!!onResumeAttempt;
  // Разделы задачи показываем, только пока читается одна из них: в постороннем материале этот список — шум.
  const showProblemSections=!!material.id&&problemSections.length>1&&problemSections.some(item=>item.topicId===material.id&&item.kind===material.kind);
  const seen=[...new Set([...(reading.text===material.text?reading.seen:[]),index])],contentsInRail=wideScreen&&!alongside&&!notesOpen&&!problemsOpen;

  const materialKind:NoteMaterialKind|undefined=material.section==='core'||material.section==='theory'
    ? material.section
    : material.kind==='core'||material.kind==='theory'
      ? material.kind
      : undefined;
  const notesEnabled=!!notesController&&!!material.id&&!!materialKind;
  // Прочитанные разделы: уход вперёд со страницы или доскролл последнего раздела до конца.
  const progressKey=material.id&&materialKind?material.id+':'+materialKind:'';
  const [readSet,setReadSet]=useState<Set<number>>(()=>progressKey?readChapters(progressKey):new Set());
  useEffect(()=>{setReadSet(progressKey?readChapters(progressKey):new Set());},[progressKey]);
  const treatiseRead=chapters.length>0&&chapters.every((_,i)=>readSet.has(i));
  // Торжественное появление плашки — только в момент, когда трактат дочитан, а не при каждом возврате.
  const [justFinished,setJustFinished]=useState(false);
  useEffect(()=>{setJustFinished(false);},[progressKey]);
  const markRead=(chapterIndex:number)=>{
    if(!progressKey||readSet.has(chapterIndex))return;
    const next=markChapterRead(progressKey,chapterIndex);
    setReadSet(next);
    if(!treatiseRead&&chapters.length>0&&chapters.every((_,i)=>next.has(i)))setJustFinished(true);
  };

  const treatiseNotes=useMemo(
    ()=>notesEnabled?notesForMaterial(notesController!.notes,material.id,materialKind):[],
    [notesEnabled,notesController?.notes,material.id,materialKind],
  );

  const notesByChapter=useMemo(()=>{
    const map=new Map<number,TheoryNote[]>();
    for(const item of treatiseNotes){
      const targetIndex=resolveNoteChapterIndex(item,chapters);
      const list=map.get(targetIndex);
      if(list)list.push(item);
      else map.set(targetIndex,[item]);
    }
    for(const [key,list] of map){
      map.set(key,sortChapterNotes(list));
    }
    return map;
  },[treatiseNotes,chapters]);

  const currentChapterNotes=useMemo(()=>notesByChapter.get(index)||[],[notesByChapter,index]);
  const currentChapterPageNotes=useMemo(()=>currentChapterNotes.filter(item=>item.scope==='chapter'),[currentChapterNotes]);
  const hasPlainPageHighlight=useMemo(()=>currentChapterPageNotes.some(item=>!hasNoteComment(item)),[currentChapterPageNotes]);

  const edge=useChapterNavigation({reader,paper,index,count:chapters.length,enabled:!lab,material:material.text,visit});
  const touch=useReaderTouch({area:paper,enabled:!lab,index,count:chapters.length,visit});

  useLayoutEffect(()=>{
    const chapterEl=text.current?.querySelector<HTMLElement>('.reader-chapter:not([hidden])');
    if(lab||!chapterEl||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const animation=chapterEl.animate([{opacity:0,transform:`translateX(${turnDirection.current*8}px)`},{opacity:1,transform:'translateX(0)'}],{duration:180,easing:'ease-out'});
    return()=>animation.cancel();
  },[index,material.text,lab]);

  useEffect(()=>{const element=reader.current;if(!element)return;const observer=new ResizeObserver(()=>setWideScreen(element.clientWidth>=1000));observer.observe(element);return()=>observer.disconnect();},[]);

  useEffect(()=>{
    const anchor=material.anchor?.replace(/^\^/,'');
    const target=anchor?chapters.findIndex(chapter=>chapter.text.includes('```vault-anchor\n'+anchor+'\n```')||headingId(chapter.title)===headingId(anchor)):0;
    const next=Math.max(0,Math.min(chapter??target,chapters.length-1));
    setReading(current=>({text:material.text,index:next,seen:[...new Set([...(current.text===material.text?current.seen:[]),next])]}));
    setLab(laboratory??false);
    setContentsOpen(false);
    setSelectionAnchor(null);
    setComposer(null);
    setProblemsOpen(false);
    setSelectedProblemId(null);
    requestAnimationFrame(()=>{
      if(focusNoteId)return;
      const block=anchor&&document.getElementById('theory-block-'+anchor);
      window.scrollTo({top:block?Math.max(0,window.scrollY+block.getBoundingClientRect().top-(toolbar.current?.offsetHeight||80)-24):0,behavior:'instant'});
    });
  },[material.text,material.anchor]);

  useEffect(()=>{
    if(chapter===undefined)return;
    setReading(current=>({text:material.text,index,seen:[...new Set([...(current.text===material.text?current.seen:[]),index])]}));
    setContentsOpen(false);
    setSelectionAnchor(null);
    if(!pendingScrollNoteId.current)window.scrollTo({top:0,behavior:'instant'});
  },[chapter,material.text]);

  useEffect(()=>{
    if(!focusNoteId||!notesEnabled)return;
    const targetNote=treatiseNotes.find(item=>item.id===focusNoteId);
    if(!targetNote)return;
    const targetChapter=resolveNoteChapterIndex(targetNote,chapters);
    setActiveNoteId(focusNoteId);
    setNotesOpen(true);
    setAlongside(false);
    setProblemsOpen(false);
    setNotesView('page');
    pendingScrollNoteId.current=focusNoteId;
    if(targetChapter!==index||lab){
      visit(targetChapter);
    }
  },[focusNoteId,notesEnabled,treatiseNotes.length,chapters]);

  // Подсветка фраз в активной главе без конфликтов с React/KaTeX.
  useLayoutEffect(()=>{
    const chapterEl=text.current?.querySelector<HTMLElement>('.reader-chapter:not([hidden])');
    if(!chapterEl)return;
    if(!notesEnabled||lab){
      clearChapterHighlights(chapterEl);
      return;
    }
    const preview=composer?.scope==='phrase'
      ? {startOffset:composer.anchor.startOffset,endOffset:composer.anchor.endOffset,tone:composer.tone}
      : null;
    const {unanchoredIds:nextUnanchored}=applyChapterHighlights(chapterEl,currentChapterNotes,activeNoteId,preview);
    setUnanchoredIds(prev=>{
      if(prev.size===nextUnanchored.size&&[...prev].every(id=>nextUnanchored.has(id)))return prev;
      return nextUnanchored;
    });
    if(pendingScrollNoteId.current){
      const id=pendingScrollNoteId.current;
      if(currentChapterNotes.some(item=>item.id===id)){
        pendingScrollNoteId.current=null;
        requestAnimationFrame(()=>{scrollToNoteHighlight(chapterEl,id);});
      }
    }
  },[notesEnabled,lab,index,material.text,currentChapterNotes,activeNoteId,composer]);

  useEffect(()=>{
    if(composer){
      composerInputRef.current?.focus();
    }
  },[composer?.scope,composer?.scope==='phrase'?composer.anchor.startOffset:-1]);

  // Отслеживание выделения текста пользователем в активной главе.
  useEffect(()=>{
    if(!notesEnabled||lab)return;
    function readSelection(){
      const chapterEl=text.current?.querySelector<HTMLElement>('.reader-chapter:not([hidden])');
      const selection=window.getSelection();
      if(!chapterEl||!selection||selection.isCollapsed||selection.rangeCount===0){
        setSelectionAnchor(null);
        return;
      }
      const range=selection.getRangeAt(0);
      const anchor=extractSelectionAnchor(chapterEl,range);
      setSelectionAnchor(anchor);
    }
    function onSelectionChange(){
      const selection=window.getSelection();
      if(!selection||selection.isCollapsed){
        setSelectionAnchor(null);
      }
    }
    function onKeyDown(event:KeyboardEvent){
      if(event.key==='Escape'&&selectionAnchor){
        setSelectionAnchor(null);
      }
    }
    const container=text.current;
    container?.addEventListener('mouseup',readSelection);
    container?.addEventListener('keyup',readSelection);
    document.addEventListener('selectionchange',onSelectionChange);
    window.addEventListener('keydown',onKeyDown);
    return()=>{
      container?.removeEventListener('mouseup',readSelection);
      container?.removeEventListener('keyup',readSelection);
      document.removeEventListener('selectionchange',onSelectionChange);
      window.removeEventListener('keydown',onKeyDown);
    };
  },[notesEnabled,lab,index,selectionAnchor]);

  // Последний раздел засчитывается, когда его конец показался на экране.
  const endSentinel=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=endSentinel.current;
    if(!node||lab||index!==chapters.length-1)return;
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))markRead(index);},{rootMargin:'0px 0px -10% 0px'});
    observer.observe(node);
    return ()=>observer.disconnect();
  });

  function visit(next:number){
    if(next<0||next>=chapters.length||next===index&&!lab)return;
    turnDirection.current=next<index?-1:1;
    if(next>index)markRead(index);
    if(text.current?.contains(document.activeElement))text.current.focus({preventScroll:true});
    setSelectionAnchor(null);
    setComposer(null);
    setReading(current=>({text:material.text,index:next,seen:[...new Set([...(current.text===material.text?current.seen:[]),index,next])]}));
    setLab(false);
    setContentsOpen(false);
    onLocationChange?.({chapter:next,laboratory:false});
    if(!pendingScrollNoteId.current){
      requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));
    }
  }

  function selectLab(next:boolean){
    if(next===lab)return;
    if(next){textPosition.current=window.scrollY;setSelectionAnchor(null);}
    setLab(next);
    onLocationChange?.({chapter:index,laboratory:next});
    requestAnimationFrame(()=>window.scrollTo({top:next?0:textPosition.current,behavior:'instant'}));
  }

  function scrollNotesPanelIfStacked(){
    if(wideScreen)return;
    requestAnimationFrame(()=>{
      document.getElementById('reader-notes-panel')?.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  }

  function toggleNotesPanel(){
    const next=!notesOpen;
    setNotesOpen(next);
    if(next){
      setAlongside(false);
      setProblemsOpen(false);
      scrollNotesPanelIfStacked();
    }
  }

  function toggleAlongside(){
    const next=!alongside;
    setAlongside(next);
    if(next){setNotesOpen(false);setProblemsOpen(false);}
  }

  function scrollProblemPanelIfStacked(){
    if(wideScreen)return;
    requestAnimationFrame(()=>{
      document.getElementById('reader-problem-panel')?.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  }

  function toggleProblemsPanel(){
    const next=!problemsOpen;
    setProblemsOpen(next);
    if(next){
      setSelectedProblemId(null);
      setNotesOpen(false);
      setAlongside(false);
      scrollProblemPanelIfStacked();
    }
  }

  function openEmbeddedProblem(problemId:string){
    setSelectedProblemId(problemId);
    setProblemsOpen(true);
    setNotesOpen(false);
    setAlongside(false);
    scrollProblemPanelIfStacked();
  }

  function openTopicProblemsList(){
    setSelectedProblemId(null);
    setProblemsOpen(true);
    setNotesOpen(false);
    setAlongside(false);
    scrollProblemPanelIfStacked();
  }

  async function savePhraseHighlightOnly(anchor:SelectionAnchor,tone:NoteTone){
    if(!notesController||!material.id||!materialKind)return;
    setComposerError('');
    try{
      const created=await notesController.create({
        topic_id:material.id,
        material_kind:materialKind,
        content_release_id:material.content_release_id||null,
        chapter_index:index,
        chapter_title:chapters[index]?.title||'',
        scope:'phrase',
        quote:anchor.quote,
        prefix:anchor.prefix,
        suffix:anchor.suffix,
        start_offset:anchor.startOffset,
        end_offset:anchor.endOffset,
        tone,
        note:'',
      });
      setActiveNoteId(created.id);
      setSelectionAnchor(null);
      window.getSelection()?.removeAllRanges();
    }catch(err){
      setComposerError((err as Error).message||'Не удалось сохранить выделение');
    }
  }

  function startPhraseNote(anchor:SelectionAnchor){
    setSelectionAnchor(null);
    window.getSelection()?.removeAllRanges();
    setAlongside(false);
    setProblemsOpen(false);
    setNotesOpen(true);
    setNotesView('page');
    setComposerError('');
    setComposer({scope:'phrase',anchor,tone:selectedTone,text:''});
    scrollNotesPanelIfStacked();
  }

  function startChapterNote(){
    setAlongside(false);
    setProblemsOpen(false);
    setNotesOpen(true);
    setNotesView('page');
    setComposerError('');
    setComposer({scope:'chapter',tone:selectedTone,text:''});
    scrollNotesPanelIfStacked();
  }

  async function markChapterOnly(){
    if(!notesController||!material.id||!materialKind)return;
    const existing=currentChapterPageNotes.find(item=>!hasNoteComment(item));
    if(existing){
      setActiveNoteId(existing.id);
      setProblemsOpen(false);
      setNotesOpen(true);
      setNotesView('page');
      scrollNotesPanelIfStacked();
      return;
    }
    setComposerError('');
    try{
      const created=await notesController.create({
        topic_id:material.id,
        material_kind:materialKind,
        content_release_id:material.content_release_id||null,
        chapter_index:index,
        chapter_title:chapters[index]?.title||'',
        scope:'chapter',
        tone:selectedTone,
        note:'',
      });
      setActiveNoteId(created.id);
      setProblemsOpen(false);
      setNotesOpen(true);
      setNotesView('page');
      scrollNotesPanelIfStacked();
    }catch(err){
      setComposerError((err as Error).message||'Не удалось отметить страницу');
    }
  }

  async function submitComposer(){
    if(!composer||!notesController||!material.id||!materialKind)return;
    setComposerError('');
    try{
      const created=await notesController.create(
        composer.scope==='phrase'
          ? {
              topic_id:material.id,
              material_kind:materialKind,
              content_release_id:material.content_release_id||null,
              chapter_index:index,
              chapter_title:chapters[index]?.title||'',
              scope:'phrase',
              quote:composer.anchor.quote,
              prefix:composer.anchor.prefix,
              suffix:composer.anchor.suffix,
              start_offset:composer.anchor.startOffset,
              end_offset:composer.anchor.endOffset,
              tone:composer.tone,
              note:composer.text.trim(),
            }
          : {
              topic_id:material.id,
              material_kind:materialKind,
              content_release_id:material.content_release_id||null,
              chapter_index:index,
              chapter_title:chapters[index]?.title||'',
              scope:'chapter',
              tone:composer.tone,
              note:composer.text.trim(),
            },
      );
      setSelectedTone(composer.tone);
      setComposer(null);
      setActiveNoteId(created.id);
    }catch(err){
      setComposerError((err as Error).message||'Не удалось сохранить помету');
    }
  }

  function jumpToNote(target:TheoryNote){
    const targetChapter=resolveNoteChapterIndex(target,chapters);
    setActiveNoteId(target.id);
    setNotesView('page');
    if(targetChapter!==index||lab){
      pendingScrollNoteId.current=target.id;
      visit(targetChapter);
    }else if(target.scope==='phrase'){
      const chapterEl=text.current?.querySelector<HTMLElement>('.reader-chapter:not([hidden])');
      if(chapterEl)scrollToNoteHighlight(chapterEl,target.id);
    }else{
      window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  }

  function handleHighlightActivate(event:React.MouseEvent|React.KeyboardEvent){
    if('key' in event&&event.key!=='Enter'&&event.key!==' ')return;
    if(!('key' in event)){
      const selection=window.getSelection();
      if(selection&&!selection.isCollapsed)return;
    }
    const target=(event.target as Element|null)?.closest<HTMLElement>('[data-theory-note-id]');
    const noteId=target?.dataset.theoryNoteId;
    if(!noteId||noteId==='__draft__')return;
    if('key' in event)event.preventDefault();
    setActiveNoteId(noteId);
    setAlongside(false);
    setProblemsOpen(false);
    setNotesOpen(true);
    setNotesView('page');
    scrollNotesPanelIfStacked();
  }

  function matchesNotesFilter(item:TheoryNote){
    if(notesFilter==='commented')return hasNoteComment(item);
    if(notesFilter==='highlights')return !hasNoteComment(item);
    return true;
  }

  const visiblePageNotes=currentChapterNotes.filter(matchesNotesFilter);
  const treatiseGroups=useMemo(()=>{
    return chapters
      .map((ch,chapterIdx)=>({
        chapterIndex:chapterIdx,
        chapterTitle:ch.title,
        notes:(notesByChapter.get(chapterIdx)||[]).filter(matchesNotesFilter),
      }))
      .filter(group=>group.notes.length>0);
  },[chapters,notesByChapter,notesFilter]);

  const chapterSources=useMemo(
    ()=>chapters
      .map((ch,chapterIndex)=>({chapterIndex,chapterTitle:ch.title,items:ch.sources}))
      .filter(group=>group.items.length>0),
    [chapters],
  );
  const totalSourcesCount=useMemo(
    ()=>chapterSources.reduce((sum,group)=>sum+group.items.length,0),
    [chapterSources],
  );
  const materialMetadata=useMemo<Record<string,unknown>>(()=>{
    const meta:Record<string,unknown>={
      Название:title,
      Тип:material.kind,
      Публикация:material.content_release_id,
      Раздел:material.section,
    };
    if(chapterSources.length>0){
      meta['Источники']=(
        <ul className="material-sources-list">
          {chapterSources.map(group=>(
            <li key={group.chapterIndex} className={group.chapterIndex===index?'current-chapter-source':undefined}>
              <div className="material-source-chapter">
                <span>{String(group.chapterIndex+1).padStart(2,'0')}</span>
                <MathText text={group.chapterTitle} inline/>
              </div>
              {group.items.map((item,itemIdx)=>(
                <div key={itemIdx} className="material-source-entry">
                  <MathText text={item} inline/>
                </div>
              ))}
            </li>
          ))}
        </ul>
      );
      if(material.provenance&&Object.keys(material.provenance).length>0){
        meta['Происхождение']=material.provenance;
      }
    }else{
      meta['Источник']=material.provenance;
    }
    return meta;
  },[title,material.kind,material.content_release_id,material.section,material.provenance,chapterSources,index]);

  const popoverStyle:CSSProperties|undefined=selectionAnchor?(()=>{
    const popWidth=Math.min(340,window.innerWidth-24);
    const center=selectionAnchor.rect.left+selectionAnchor.rect.width/2;
    const left=Math.max(12,Math.min(window.innerWidth-popWidth-12,center-popWidth/2));
    const preferTop=selectionAnchor.rect.top-64;
    const top=preferTop>72?preferTop:Math.min(window.innerHeight-76,selectionAnchor.rect.bottom+10);
    return {left:`${left}px`,top:`${top}px`};
  })():undefined;

  const sheet=contentsInRail;
  // Оглавление свёрнуто (узкий экран, открыты пометы, задачи или черновик): лист остаётся листом, а поле
  // сжимается в строку номеров над текстом (theory-sheet.html, вариант A на телефоне).
  const compactSheet=!contentsInRail;
  const navNode=<div className="reader-toolbar-nav">
    <button className="back-button" onClick={onClose}>← {closeLabel}</button>
    {libraryLink?.({chapter:index,laboratory:lab})}
  </div>;
  const infoNode=<MaterialInfo
    label="О материале"
    buttonText={<>О материале{totalSourcesCount>0&&<span className="material-info-count">{totalSourcesCount}</span>}</>}
    metadata={materialMetadata}
  />;
  const toolNodes=<>
        {material.id&&material.content_release_id&&(material.section==='core'||material.section==='theory')&&<TheoryPdfButton key={material.id+':'+material.section+':'+material.content_release_id} topicId={material.id} section={material.section} releaseId={material.content_release_id}/>}
        {problemsEnabled&&topicProblems.length>0&&<button
          type="button"
          className={'notes-toggle problems-toggle'+(problemsOpen?' selected-control':'')}
          aria-pressed={problemsOpen}
          aria-controls="reader-problem-panel"
          onClick={toggleProblemsPanel}
        ><ToolbarIcon name="task"/>Задачи<span className="notes-count-pill">{topicProblems.length}</span></button>}
        {notesEnabled&&<button
          type="button"
          className={'notes-toggle'+(notesOpen?' selected-control':'')}
          aria-pressed={notesOpen}
          aria-controls="reader-notes-panel"
          onClick={toggleNotesPanel}
        ><ToolbarIcon name="bookmark"/>Пометы{treatiseNotes.length>0&&<span className="notes-count-pill">{treatiseNotes.length}</span>}</button>}
  </>;
  const sheetCorners=<><span className="reader-sheet-corner tl" aria-hidden="true"/><span className="reader-sheet-corner tr" aria-hidden="true"/><span className="reader-sheet-corner bl" aria-hidden="true"/><span className="reader-sheet-corner br" aria-hidden="true"/></>;
  const stripNode=chapters.length>1||material.widget?<nav className="reader-strip" aria-label="Номера разделов">
    <div className="reader-strip-numbers">
    {chapters.map((chapterItem,i)=>{
      const current=i===index&&!lab;
      return <button key={i} type="button" aria-label={'Раздел '+(i+1)} className={(current?'current':'')+(readSet.has(i)?' is-read':'')} aria-current={current?'step':undefined} onClick={()=>visit(i)}>
        <span className="chapter-number">{numbers[i]==null?'·':String(numbers[i]).padStart(2,'0')}</span>
        {current&&<span className="reader-strip-title"><MathText text={chapterItem.title} inline/></span>}
      </button>;
    })}
    {material.widget&&<button type="button" aria-label="Раздел ◇" className={lab?'current':''} aria-current={lab?'step':undefined} onClick={()=>selectLab(true)}>
      <span className="chapter-number">◇</span>{lab&&<span className="reader-strip-title">Лаборатория</span>}
    </button>}
    </div>
    {!lab&&chapters.length>1&&<span className="reader-progress-arrows">
      <button type="button" aria-label="Предыдущий раздел" title="Предыдущий раздел · ←" disabled={index===0} onClick={()=>visit(index-1)}><span aria-hidden="true">←</span></button>
      <button type="button" aria-label="Следующий раздел" title="Следующий раздел · →" disabled={index===chapters.length-1} onClick={()=>visit(index+1)}><span aria-hidden="true">→</span></button>
    </span>}
  </nav>:null;
  const contentsNode=<aside className="reader-contents" hidden={!contentsInRail&&!contentsOpen}>
    <div className="reader-margin">
    {sheet&&navNode}
    {contentsInRail&&<span className="eyebrow">Содержание трактата</span>}
    <div id="reader-outline" hidden={!contentsInRail&&!contentsOpen}>
      <nav aria-label="Разделы теории">
        {chapters.map((chapterItem,i)=>{
          const count=notesByChapter.get(i)?.length||0;
          return <button key={i} aria-label={chapterItem.title} className={i===index&&!lab?'current':''} aria-current={i===index&&!lab?'step':undefined} onClick={()=>visit(i)}>
            <span className="chapter-number" aria-hidden="true">{numbers[i]==null?'':String(numbers[i]).padStart(2,'0')}</span>
            <MathText text={chapterItem.title} inline/>
            {readSet.has(i)&&<span className="outline-read-mark" aria-label="прочитано" title="Раздел прочитан">✓</span>}
            {count>0&&<span className="outline-note-badge" aria-hidden="true" title={pluralNotes(count)}>{count}</span>}
          </button>;
        })}
        {material.widget&&<button className={'outline-lab'+(lab?' current':'')} aria-current={lab?'step':undefined} onClick={()=>selectLab(true)}>
          <span className="chapter-number" aria-hidden="true">◇</span>
          Лаборатория
        </button>}
      </nav>
      {assistance&&<p className="assistance-note">Чтение учтено как помощь в текущей попытке.</p>}
    </div>
    {sheet&&<div className="reader-margin-tools">{toolNodes}<div className="reader-margin-info">{infoNode}</div></div>}
    </div>
  </aside>;
  const toolbarNode=<header className="reader-toolbar" ref={toolbar}>
      {!sheet&&navNode}
      {!lab&&chapters.length>1&&<nav className="reader-turner reader-progress" aria-label="Перелистывание разделов">
        <span className="reader-progress-label num" aria-hidden="true">Раздел <b>{String(index+1).padStart(2,'0')}</b> / {String(chapters.length).padStart(2,'0')}</span>
        <span className="reader-segments">{chapters.map((chapterItem,i)=><button
          key={i}
          type="button"
          className={(readSet.has(i)?'is-read':'')+(i===index?' is-current':'')}
          aria-label={'Перейти к разделу '+(i+1)}
          aria-current={i===index?'step':undefined}
          onClick={()=>visit(i)}
        />)}</span>
        <span className="reader-progress-name"><MathText text={chapters[index].title} inline/></span>
        <span className="reader-progress-arrows">
          <button aria-label="Предыдущий раздел" title="Предыдущий раздел · ←" disabled={index===0} onClick={()=>visit(index-1)}><span aria-hidden="true">←</span></button>
          <button aria-label="Следующий раздел" title="Следующий раздел · →" disabled={index===chapters.length-1} onClick={()=>visit(index+1)}><span aria-hidden="true">→</span></button>
        </span>
      </nav>}
      <div className="reader-actions">
        {!sheet&&toolNodes}
        {!contentsInRail&&<button className={'outline-toggle'+(contentsOpen?' selected-control':'')} aria-label="Содержание" aria-expanded={contentsOpen} aria-controls="reader-outline" onClick={()=>setContentsOpen(!contentsOpen)}>Содержание</button>}
        {editor&&<button aria-pressed={alongside} className={alongside?'selected-control':''} onClick={toggleAlongside}>{alongside?'Скрыть черновик':'Черновик рядом'}</button>}
        <div className="reader-view" role="group" aria-label="Вид текста">
          <div className="text-size" aria-label="Размер текста"><button aria-label="Уменьшить текст" disabled={fontSize<=17} onClick={()=>setFontSize(fontSize-1)}>A−</button><button aria-label="Увеличить текст" disabled={fontSize>=23} onClick={()=>setFontSize(fontSize+1)}>A+</button></div>
          <div className="reader-font-picker" ref={fontMenuRef}>
            <button
              type="button"
              className={'reader-font-trigger'+(fontMenuOpen?' is-open':'')}
              aria-label="Шрифт текста"
              aria-expanded={fontMenuOpen}
              aria-haspopup="menu"
              onClick={()=>setFontMenuOpen(open=>!open)}
            >
              <span>{currentFont.label}</span>
              <span className="reader-font-caret" aria-hidden="true">▾</span>
            </button>
            {fontMenuOpen&&<div className="reader-font-menu" role="menu" aria-label="Шрифт текста">
              <div className="reader-font-header">Шрифт</div>
              <div className="reader-font-list">
                {READER_FONTS.map(font=>{
                  const current=font.id===fontFamily;
                  return <button
                    key={font.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={current}
                    className={'reader-font-item'+(current?' is-current':'')}
                    onClick={()=>{setFontFamily(font.id);setFontMenuOpen(false);}}
                  >
                    <span className="reader-font-name" style={{fontFamily:font.stack}}>{font.label}</span>
                    {current&&<span className="reader-font-dot" aria-hidden="true">●</span>}
                  </button>;
                })}
              </div>
            </div>}
          </div>
          {widthControl}
        </div>
      </div>
    </header>;
  return <StudyNavigation.Provider value={{...navigation,releaseId:material.content_release_id||navigation.releaseId,lab:()=>selectLab(true),problem:problemsEnabled?openEmbeddedProblem:navigation.problem}}><section
    ref={reader}
    className={
      'theory-view chapter-reader'
      +(editorial?' reader-editorial':'')
      +(alongside?' theory-with-draft':'')
      +(notesOpen&&notesEnabled?' theory-with-notes':'')
      +(problemsOpen&&problemsEnabled?' theory-with-problems':'')
      +(!contentsInRail?' theory-compact-contents':' theory-sheet')
      +(compactSheet?' theory-sheet-compact':'')
    }
    data-discipline={discipline?.key}
    aria-label="Чтение материала"
    style={{'--reading-size':fontSize+'px','--reading-font':currentFont.stack,'--prose-measure':'64ch','--theory-width':theoryWidth.value+'px'} as CSSProperties}
  >
    {!sheet&&!compactSheet&&toolbarNode}

    <div className="reader-layout">
      {(sheet||compactSheet)&&sheetCorners}
      {!compactSheet&&contentsNode}

      <div className="reader-main-column">
        {compactSheet&&<>{stripNode}{toolbarNode}{contentsNode}</>}
        {sheet&&toolbarNode}
        {problemPeek&&<div className="reader-peek-bar" data-theory-ui="true">
          <div className="reader-peek-head">
            <button type="button" className="text-button" aria-expanded={peekOpen} onClick={()=>setPeekOpen(!peekOpen)}>
              Условие {problemPeek.id} {peekOpen?'▴':'▾'}
            </button>
            {problemPeek.timerNode&&<span className="reader-peek-timer">Теория · {problemPeek.timerNode}</span>}
          </div>
          {peekOpen&&<div className="reader-problem-peek">
            <strong><MathText text={problemPeek.title} inline/></strong>
            <MathText text={problemPeek.statement}/>
          </div>}
        </div>}
        <article className="reading-paper" ref={paper}>
        {(index===0||lab)&&<header className="reading-heading">
          {discipline&&<DisciplineMotif discipline={discipline.key}/>}
          <span className="eyebrow">{material.kind==='help'?'Помощь к задаче':discipline?discipline.name+(discipline.hall?' · '+discipline.hall:''):'Библиотека Белого Атласа'}</span>
          <h1><MathText text={title} inline/></h1>
          <div className="reader-location">
            <span className="reader-section-badge" aria-live="polite" aria-atomic="true">{lab?'Лаборатория':`Раздел ${index+1} из ${chapters.length}`}<span className="sr-only">{!lab&&<> · <MathText text={chapters[index].title} inline/></>}</span></span>
            {material.widget&&<div className="reader-tabs" role="tablist" aria-label="Содержание материала"><button role="tab" aria-selected={!lab} onClick={()=>selectLab(false)}>Конспект</button><button role="tab" aria-selected={lab} onClick={()=>selectLab(true)}>Лаборатория</button></div>}
          </div>
          <progress className="chapter-progress" aria-label="Положение в конспекте" max={chapters.length} value={index+1}/>
          {!lab&&(touch.touchReading
            ?touch.hint&&<p className="reader-gesture-hint is-touch">{chapters.length>1?(touch.tapZones?'Свайп в сторону или касание у края листает разделы, по центру — убирает панели':'Свайп в сторону листает разделы, касание по тексту убирает панели'):'Касание по тексту убирает панели'}</p>
            :chapters.length>1&&<p className="reader-gesture-hint"><span><kbd>←</kbd> <kbd>→</kbd> или жест в сторону</span><span>Жест вверх и вниз — с усилием у края</span></p>)}
        </header>}
          {notesEnabled&&!lab&&currentChapterPageNotes.length>0&&<div className="reader-page-marks-banner" data-theory-ui="true">
            <button type="button" className="text-button" onClick={()=>{setNotesOpen(true);setAlongside(false);setNotesView('page');setActiveNoteId(currentChapterPageNotes[0].id);}}>
              <span className="marginalia-tone-dot" data-tone={currentChapterPageNotes[0].tone} aria-hidden="true"/>
              На полях этой страницы: {pluralNotes(currentChapterPageNotes.length)} →
            </button>
          </div>}

        <div
          hidden={lab}
          className="theory-text"
          ref={text}
          tabIndex={-1}
          onClick={handleHighlightActivate}
          onKeyDown={handleHighlightActivate}
        >
          <TheoryMaterialContext.Provider value={{topicId:material.id,materialKind:material.kind==='core'?'core':'theory'}}>
            {chapters.map((chapterItem,i)=>{
              if(!seen.includes(i))return null;
              const spread=editorial?chapterSpread(chapterItem.text):null,opener=!!spread&&spread.plan.length>1;
              return <div key={material.text+':'+i} hidden={index!==i} className={'reader-chapter'+(SOURCE_NUMBERED_SUBSECTION.test(chapterItem.text)?' source-numbered':'')} aria-label={chapterItem.title} style={{'--section':numbers[i]==null?'""':`"${numbers[i]}."`} as CSSProperties}>
                {!chapterItem.text.startsWith('## ')&&<h2 className="chapter-intro-title">{chapterItem.title}</h2>}
                {opener?<>
                  {spread.head&&<MathText text={spread.head} anchors spaciousMath/>}
                  <ChapterOpener number={numbers[i]} plan={spread.plan}/>
                  <MathText text={spread.body} anchors spaciousMath/>
                </>:<MathText text={chapterItem.text} anchors spaciousMath/>}
              </div>;
            })}
          </TheoryMaterialContext.Provider>
        </div>

        {material.widget==='vault-indicators'&&<div hidden={!lab} className="theory-lab"><VaultLab/></div>}
        {material.widget==='curriculum-lab'&&material.id&&<div hidden={!lab} className="theory-lab"><CurriculumLab topicId={material.id}/></div>}

        {!lab&&<nav className="chapter-navigation" aria-label="Переходы по конспекту"><button disabled={index===0} onClick={()=>visit(index-1)}>← Назад<span>{index>0?<MathText text={chapters[index-1].title} inline/>:'Начало конспекта'}</span></button><span>{index+1} / {chapters.length}</span><button disabled={index===chapters.length-1} onClick={()=>visit(index+1)}>Далее →<span>{index<chapters.length-1?<MathText text={chapters[index+1].title} inline/>:'Конец конспекта'}</span></button></nav>}
        {!lab&&index===chapters.length-1&&<div ref={endSentinel} className="reader-end-sentinel" aria-hidden="true"/>}
        {!lab&&index===chapters.length-1&&(nextTopic||(problemsEnabled&&topicProblems.length>0)||treatiseRead)&&<section className={`reader-topic-completion${justFinished?' is-just-finished':''}`} aria-label="Завершение темы">
          <div className="reader-topic-completion-head">
            <span className="eyebrow">{treatiseRead?'✦ Трактат прочитан':'Конец темы'}</span>
            <h2>{treatiseRead?`Все ${chapters.length} ${chapters.length%10===1&&chapters.length%100!==11?'раздел':chapters.length%10>=2&&chapters.length%10<=4&&(chapters.length%100<10||chapters.length%100>=20)?'раздела':'разделов'} позади`:'Что дальше'}</h2>
          </div>
          <div className="reader-topic-completion-actions">
            {problemsEnabled&&topicProblems.length>0&&<button type="button" className="reader-practice-topic-btn" onClick={openTopicProblemsList}>
              <span>Порешать задачи по теме</span>
              <small>{pluralProblems(topicProblems.length)}</small>
            </button>}
            {nextTopic&&onNextTopic&&<button type="button" className="primary reader-next-topic-btn" onClick={onNextTopic}>
              <span>Следующая тема →</span>
              <small><MathText text={nextTopic.title} inline/></small>
            </button>}
          </div>
        </section>}
        </article>

        {(!sheet||showProblemSections||!!material.prerequisites?.length)&&<aside className="reader-appendix" aria-label="Контекст и сведения о материале">
          {showProblemSections&&<nav className="reader-prerequisites" aria-label="Разделы по задаче">
            <header className="reader-appendix-head">
              <span className="eyebrow">Теория к задаче</span>
              <h2>Разделы по задаче</h2>
            </header>
            <ul className="reader-prerequisites-list">
              {problemSections.map(({topicId,kind,anchor,title:sectionTitle})=>{
                const localChapter=topicId===material.id&&kind===material.kind?chapters.findIndex(item=>anchor&&headingId(item.title)===headingId(anchor)):-1;
                const current=localChapter===index&&!lab;
                return <li key={[topicId,kind,anchor].join('/')}>
                  <button type="button" className="reader-prerequisite-card" aria-current={current?'location':undefined} onClick={()=>localChapter>=0?visit(localChapter):navigation.material(topicId,anchor,kind)}>
                    <span className="reader-prerequisite-arrow" aria-hidden="true">{current?'•':'→'}</span>
                    <span className="reader-prerequisite-title"><MathText text={chapters[localChapter]?.title||sectionTitle} inline/></span>
                  </button>
                </li>;
              })}
            </ul>
          </nav>}
          {!!material.prerequisites?.length&&<nav className="reader-prerequisites" aria-label="Предыдущие темы">
            <header className="reader-appendix-head">
              <span className="eyebrow">Опора и контекст</span>
              <h2>Предыдущие темы</h2>
            </header>
            <ul className="reader-prerequisites-list">
              {material.prerequisites.map(({id,title:prereqTitle,kind})=>(
                <li key={id}>
                  <button type="button" className="reader-prerequisite-card" onClick={()=>navigation.material(id,undefined,kind)}>
                    <span className="reader-prerequisite-arrow" aria-hidden="true">←</span>
                    <span className="reader-prerequisite-title"><MathText text={prereqTitle} inline/></span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>}
          {!sheet&&<div className="reader-appendix-bar">
            <div className="reader-appendix-info">{infoNode}</div>
            <div className="reading-end">
              <button type="button" onClick={onClose}>← {closeLabel}</button>
            </div>
          </div>}
        </aside>}
      </div>

      {notesEnabled&&notesOpen&&<aside id="reader-notes-panel" className="reader-notes-panel" aria-label="Пометы трактата" data-theory-ui="true">
        <header className="notes-panel-header">
          <div>
            <span className="eyebrow">Поля трактата</span>
            <h2>Пометы</h2>
          </div>
          <button type="button" className="notes-panel-close" aria-label="Закрыть панель помет" onClick={()=>setNotesOpen(false)}>×</button>
        </header>

        <div className="notes-view-switcher" role="tablist" aria-label="Область помет трактата">
          <button type="button" role="tab" aria-selected={notesView==='page'} onClick={()=>setNotesView('page')}>
            Страница <span>{currentChapterNotes.length}</span>
          </button>
          <button type="button" role="tab" aria-selected={notesView==='treatise'} onClick={()=>setNotesView('treatise')}>
            Весь трактат <span>{treatiseNotes.length}</span>
          </button>
        </div>

        {!lab&&<div className="notes-page-actions">
          <button type="button" onClick={startChapterNote}>+ Заметка к странице</button>
          <button
            type="button"
            className={hasPlainPageHighlight?'selected-control':''}
            disabled={notesController!.busy}
            onClick={()=>void markChapterOnly()}
          >
            {hasPlainPageHighlight?'Страница выделена ✓':'Выделить страницу'}
          </button>
        </div>}

        {treatiseNotes.length>0&&<div className="notes-kind-filter" role="group" aria-label="Фильтр помет трактата">
          {([['all','Все'],['commented','С заметкой'],['highlights','Выделения']] as [NotesKindFilter,string][]).map(([key,label])=>(
            <button key={key} type="button" className={'notes-filter-chip'+(notesFilter===key?' selected':'')} aria-pressed={notesFilter===key} onClick={()=>setNotesFilter(key)}>
              {label}
            </button>
          ))}
        </div>}

        {(composerError||notesController!.error)&&<p className="marginalia-error" role="alert">{composerError||notesController!.error}</p>}

        {composer&&<section
          className="marginalia-composer"
          aria-label={composer.scope==='phrase'?'Новая помета к фразе':'Новая помета к странице'}
          onKeyDown={event=>{
            if(event.key==='Escape'){event.stopPropagation();setComposer(null);setComposerError('');}
          }}
        >
          <header className="marginalia-composer-head">
            <span className="eyebrow">{composer.scope==='phrase'?'Новая помета к фразе':'Новая помета к странице'}</span>
            {composer.scope==='chapter'&&<small>Раздел {String(index+1).padStart(2,'0')} · <MathText text={chapters[index]?.title||''} inline/></small>}
          </header>
          {composer.scope==='phrase'&&<blockquote className="marginalia-quote" data-tone={composer.tone}><MathText text={composer.anchor.quote} inline/></blockquote>}
          <TonePicker value={composer.tone} onChange={tone=>setComposer({...composer,tone})} label="Тон новой пометы"/>
          <label className="marginalia-field">
            <span>Заметка (необязательно)</span>
            <textarea
              ref={composerInputRef}
              value={composer.text}
              onChange={event=>setComposer({...composer,text:event.target.value})}
              placeholder="Пояснение, пример или формула $...$. Оставьте пустым — сохранится только выделение."
              rows={3}
            />
          </label>
          <div className="marginalia-actions">
            <button type="button" className="primary" disabled={notesController!.busy} onClick={()=>void submitComposer()}>
              {composer.text.trim()?'Сохранить заметку':'Сохранить выделение'}
            </button>
            <button type="button" onClick={()=>{setComposer(null);setComposerError('');}}>Отмена</button>
          </div>
        </section>}

        <div className="notes-panel-list">
          {notesView==='page'?(
            visiblePageNotes.length>0?(
              visiblePageNotes.map(item=>(
                <TheoryNoteCard
                  key={item.id}
                  note={item}
                  active={activeNoteId===item.id}
                  unanchored={unanchoredIds.has(item.id)}
                  busy={notesController!.busy}
                  jumpLabel={item.scope==='phrase'?'Показать в тексте ↗':undefined}
                  onJump={item.scope==='phrase'&&!unanchoredIds.has(item.id)?()=>jumpToNote(item):undefined}
                  onSave={async patch=>{
                    const updated=await notesController!.update(item,patch);
                    setActiveNoteId(updated.id);
                  }}
                  onDelete={async()=>{
                    await notesController!.remove(item);
                    if(activeNoteId===item.id)setActiveNoteId(null);
                  }}
                />
              ))
            ):(
              <p className="notes-empty-hint">
                {currentChapterNotes.length>0
                  ?'На этой странице нет помет, подходящих под выбранный фильтр.'
                  :'Выделите любую фразу в тексте, чтобы подчеркнуть её или добавить заметку, либо отметьте страницу целиком.'}
              </p>
            )
          ):(
            treatiseGroups.length>0?(
              treatiseGroups.map(group=>(
                <section key={group.chapterIndex} className="notes-treatise-chapter">
                  <header className="notes-treatise-chapter-head">
                    <button type="button" className="text-button" onClick={()=>visit(group.chapterIndex)}>
                      <span>{String(group.chapterIndex+1).padStart(2,'0')}</span> <MathText text={group.chapterTitle} inline/>
                    </button>
                    <small>{group.notes.length}</small>
                  </header>
                  {group.notes.map(item=>(
                    <TheoryNoteCard
                      key={item.id}
                      note={item}
                      active={activeNoteId===item.id}
                      busy={notesController!.busy}
                      jumpLabel="К месту ↗"
                      onJump={()=>jumpToNote(item)}
                      onSave={async patch=>{
                        const updated=await notesController!.update(item,patch);
                        setActiveNoteId(updated.id);
                      }}
                      onDelete={async()=>{
                        await notesController!.remove(item);
                        if(activeNoteId===item.id)setActiveNoteId(null);
                      }}
                    />
                  ))}
                </section>
              ))
            ):(
              <p className="notes-empty-hint">
                {treatiseNotes.length>0
                  ?'В этом трактате нет помет, подходящих под выбранный фильтр.'
                  :'Поля этого трактата пока чисты. Выделите фразу в тексте или добавьте заметку к странице.'}
              </p>
            )
          )}
        </div>
      </aside>}

      {problemsEnabled&&problemsOpen&&<TheoryProblemPanel
        problems={topicProblems}
        allProblems={allProblems}
        selectedProblemId={selectedProblemId}
        releaseId={material.content_release_id}
        activeAttempt={activeAttempt}
        busy={busy}
        fetchProblem={fetchProblem!}
        onSelectProblem={setSelectedProblemId}
        onStartProblem={onStartProblem!}
        onResumeAttempt={onResumeAttempt!}
        onClose={()=>{setProblemsOpen(false);setSelectedProblemId(null);}}
        solvedIds={solvedProblemIds}
      />}

      {editor&&alongside&&<aside className="reader-draft" aria-label="Черновик рядом с теорией">{editor}</aside>}
    </div>

    {notesEnabled&&!lab&&selectionAnchor&&popoverStyle&&<div
      className="theory-selection-popover"
      role="toolbar"
      aria-label="Помета к выделенной фразе"
      style={popoverStyle}
      data-theory-ui="true"
      onMouseDown={event=>event.preventDefault()}
    >
      <TonePicker value={selectedTone} onChange={setSelectedTone} compact label="Выбрать тон выделения"/>
      <button
        type="button"
        className="popover-highlight-btn"
        disabled={notesController!.busy}
        onClick={()=>void savePhraseHighlightOnly(selectionAnchor,selectedTone)}
      >
        Выделить
      </button>
      <button
        type="button"
        className="primary popover-note-btn"
        disabled={notesController!.busy}
        onClick={()=>startPhraseNote(selectionAnchor)}
      >
        Заметка
      </button>
    </div>}

    <div className="reader-edge-cue" data-visible={edge.visible} role="status" aria-hidden={!edge.visible}><span className="edge-arrow" aria-hidden="true">{edge.direction>0?'↓':'↑'}</span><span>Ещё немного — {edge.direction>0?'следующий':'предыдущий'} раздел</span><span className="edge-meter" aria-hidden="true"><span style={{transform:`scaleX(${edge.progress})`}}/></span></div>
  </section></StudyNavigation.Provider>;
}
