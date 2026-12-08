import Markdown, {defaultUrlTransform} from 'react-markdown';
import type {Components} from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import remarkDisplayMath from './remarkDisplayMath';
import rehypeKatex from 'rehype-katex';
import {Children, cloneElement, isValidElement, useContext, useMemo, useRef} from 'react';
import type {ReactNode, ReactElement, RefObject} from 'react';
import {parseTheoryReference, StudyNavigation} from './StudyNavigation';
import {VaultExercise} from './VaultExercises';
import {AntifraudWidget, AsdWidget, InteractiveCodeBlock} from './LazyModules';
import {useMathFit} from './mathLayout';

function Callout({children}:{children:ReactNode}){
  const nodes=Children.toArray(children),index=nodes.findIndex(child=>isValidElement(child));
  const first=nodes[index] as ReactElement<{children:ReactNode}>|undefined;
  if(!first)return <blockquote>{children}</blockquote>;
  const contents=Children.toArray(first.props.children),start=typeof contents[0]==='string'?contents[0]:'';
  const marker=start.match(/^\[!([\w-]+)\]([+-]?)[ \t]*/);
  if(!marker)return <blockquote>{children}</blockquote>;
  // Заголовок — вся первая строка, включая `код`, формулы и выделение, а не только текст до них.
  const titleParts:ReactNode[]=[],rest:ReactNode[]=[];
  let headingDone=false;
  for(const item of [start.slice(marker[0].length),...contents.slice(1)]){
    if(headingDone){rest.push(item);continue;}
    if(typeof item!=='string'){titleParts.push(item);continue;}
    const lineEnd=item.indexOf('\n');
    if(lineEnd<0){titleParts.push(item);continue;}
    titleParts.push(item.slice(0,lineEnd));
    rest.push(item.slice(lineEnd+1));
    headingDone=true;
  }
  const trimmed=titleParts.map((item,i)=>typeof item!=='string'?item:i===0?item.trimStart():i===titleParts.length-1?item.trimEnd():item).filter(item=>item!=='');
  const body=[...nodes];
  if(rest.some(item=>typeof item!=='string'||item.trim()))body[index]=cloneElement(first,{},...rest);
  else body.splice(index,1);
  // Одна обёртка: заголовок callout — flex-строка, и куски вокруг `кода` иначе разъезжаются в колонки.
  const heading=<span className="source-callout-title">{trimmed.length?trimmed:marker[1]}</span>;
  // Вопросы — содержимое страницы; отдельно скрываются только вложенные ответы.
  const collapsible=marker[2]&&marker[1].toLowerCase()!=='quiz';
  return collapsible?<details className={'source-callout '+marker[1]} open={marker[2]==='+'}><summary>{heading}</summary>{body}</details>:<aside className={'source-callout '+marker[1]}><strong>{heading}</strong>{body}</aside>;
}

function SourceFlow({text}:{text:string}){
  const nodes=new Map([...text.matchAll(/([A-Za-z]\w*)[\[{]"([^"]+)"[\]}]/g)].map(match=>[match[1],match[2].replace(/<br\s*\/?\s*>/g,'\n')]));
  const edges=text.split('\n').filter(line=>line.includes('-->')).map(line=>{const [left,right]=line.split('-->');return {from:left.match(/^\s*(\w+)/)?.[1]||'',to:right.replace(/^\s*\|[^|]*\|/,'').match(/^\s*(\w+)/)?.[1]||'',label:right.match(/\|([^|]+)\|/)?.[1]||'→'};});
  return <div className="source-flow" aria-label="Схема развилок">{[...nodes].filter(([id])=>edges.some(edge=>edge.from===id)).map(([id,label])=><section key={id}><strong>{label}</strong><ul>{edges.filter(edge=>edge.from===id).map((edge,i)=><li key={i}><b>{edge.label}</b> {nodes.get(edge.to)}</li>)}</ul></section>)}</div>;
}

function plainText(value: ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(plainText).join('');
  if (value && typeof value === 'object' && 'props' in value) return plainText((value.props as {children?: ReactNode}).children);
  return '';
}

// Номер из источника («2.1. …») выносим в отдельный span, чтобы показать его тем же золотом, что и авто-нумерацию.
function withSourceNumber(children: ReactNode): ReactNode {
  const items = Children.toArray(children);
  const first = items[0];
  const match = typeof first === 'string' ? first.match(/^(\d+(?:\.\d+)+\.?|\d+\.)\s+/) : null;
  if (!match) return children;
  return [<span key="source-number" className="heading-source-number">{match[1].replace(/\.$/, '')}</span>, (first as string).slice(match[0].length), ...items.slice(1)];
}

export function headingId(text: string) {
  return 'theory-' + text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

export const SPACIOUS_FRAC_MACROS: Record<string, string> = {
  '\\frac': '\\mathchoice{\\genfrac{}{}{}{0}{#1}{#2}}{\\genfrac{}{}{}{0}{#1}{#2}}{\\genfrac{}{}{}{2}{#1}{#2}}{\\genfrac{}{}{}{3}{#1}{#2}}',
};

export function MathText({text, anchors = false, inline = false, spaciousMath = false}: {text: string; anchors?: boolean; inline?: boolean; spaciousMath?: boolean}) {
  const navigation=useContext(StudyNavigation);
  const navigationRef=useRef(navigation);
  navigationRef.current=navigation;
  // Stable renderer types preserve open callouts and exercise input during timer updates.
  const components=useMemo<Components>(()=>({
      ...(inline?{p:({children})=><span>{children}</span>}:{}),
      table:({children})=><div className="table-scroll" role="region" aria-label="Таблица конспекта" tabIndex={0}><table>{children}</table></div>,
      blockquote:({children})=><Callout>{children}</Callout>,
      // Иллюстрации ниже экрана грузятся по мере прокрутки и декодируются вне основного потока.
      img:({src,alt,title})=><img src={src} alt={alt??''} title={title} loading="lazy" decoding="async"/>,
      a:({href,children})=>{
        if(href?.startsWith('study-material:'))return <a href="#" onClick={event=>{
          event.preventDefault();
          const address=href.slice(15);
          const reference=parseTheoryReference(address);
          if(reference){
            navigationRef.current.material(reference.topicId,reference.anchor,reference.kind);
          }else{
            const [id,anchor]=address.split('#');
            navigationRef.current.material(id,anchor);
          }
        }}>{children}</a>;
        if(href?.startsWith('study-problem:'))return <a href="#" onClick={event=>{event.preventDefault();navigationRef.current.problem(href.slice(14));}}>{children}</a>;
        if(href?.startsWith('study-lab:'))return <a href="#" onClick={event=>{event.preventDefault();navigationRef.current.lab();}}>{children}</a>;
        return <a href={href} rel="noreferrer">{children}</a>;
      },
      pre:({children})=>{
        const code=Children.toArray(children).find(isValidElement) as ReactElement<{className?:string;children?:ReactNode}>|undefined;
        const language=code?.props.className,raw=plainText(code?.props.children);
        if(language==='language-vault-exercise'){try{return <VaultExercise key={raw} data={JSON.parse(raw)}/>;}catch{return <p>Не удалось прочитать блок конспекта.</p>;}}
        if(language==='language-af-widget'){try{return <AntifraudWidget key={raw} data={JSON.parse(raw)}/>;}catch{return <p>Не удалось отобразить интерактивный блок.</p>;}}
        if(language==='language-asd-widget'){try{return <AsdWidget key={raw} data={JSON.parse(raw)}/>;}catch{return <p>Не удалось отобразить интерактивную диаграмму.</p>;}}
        if(language==='language-asd-code'){try{return <InteractiveCodeBlock key={raw} data={JSON.parse(raw)}/>;}catch{return <p>Не удалось отобразить интерактивный кодовый блок.</p>;}}
        if(language==='language-vault-anchor')return <span id={'theory-block-'+raw.trim()} aria-hidden="true"/>;
        if(language==='language-mermaid')return <SourceFlow text={raw}/>;
        return <pre>{children}</pre>;
      },
      ...(anchors ? {
      h2: ({children}) => <h2 id={headingId(plainText(children))}>{children}</h2>,
      h3: ({children}) => <h3 id={headingId(plainText(children))}>{withSourceNumber(children)}</h3>,
    } : {}),
    }),[anchors,inline]);
  const katexOptions = useMemo(
    () => (spaciousMath ? {trust: false, throwOnError: false, macros: SPACIOUS_FRAC_MACROS} : {trust: false, throwOnError: false}),
    [spaciousMath],
  );
  const rendered=useMemo(()=><Markdown
    remarkPlugins={[remarkMath,remarkDisplayMath,remarkGfm]}
    rehypePlugins={[[rehypeKatex, katexOptions]]}
    skipHtml
    urlTransform={url=>/^study-(material|problem|lab):/.test(url)?url:defaultUrlTransform(url)}
    components={components}
  >{text}</Markdown>,[text,components,katexOptions]);
  const box=useRef<HTMLElement>(null);
  useMathFit(box,rendered);
  return inline?<span ref={box} className="inline-markdown">{rendered}</span>:<div ref={box as RefObject<HTMLDivElement>} className="markdown">{rendered}</div>;
}
