import Markdown, {defaultUrlTransform} from 'react-markdown';
import type {Components} from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import remarkDisplayMath from './remarkDisplayMath';
import rehypeSunMoon from './rehypeSunMoon';
import rehypeKatex from 'rehype-katex';
import {Children, cloneElement, isValidElement, useContext, useMemo, useRef} from 'react';
import type {ReactNode, ReactElement, RefObject} from 'react';
import {parseTheoryReference, StudyNavigation} from './StudyNavigation';
import {VaultExercise} from './VaultExercises';
import {AntifraudWidget, AsdWidget, InteractiveCodeBlock, NotebookCell} from './LazyModules';
import {useMathFit} from './mathLayout';

type ParsedCallout={kind:string;fold:string;title:ReactNode[];body:ReactNode[]};

/** Разбор callout `> [!kind]± Заголовок`: тип, сворачивание, заголовок (вся первая строка) и тело. */
function parseCallout(children:ReactNode):ParsedCallout|null{
  const nodes=Children.toArray(children),index=nodes.findIndex(child=>isValidElement(child));
  const first=nodes[index] as ReactElement<{children:ReactNode}>|undefined;
  if(!first)return null;
  const contents=Children.toArray(first.props.children),start=typeof contents[0]==='string'?contents[0]:'';
  const marker=start.match(/^\[!([\w-]+)\]([+-]?)[ \t]*/);
  if(!marker)return null;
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
  const title=titleParts.map((item,i)=>typeof item!=='string'?item:i===0?item.trimStart():i===titleParts.length-1?item.trimEnd():item).filter(item=>item!=='');
  const body=[...nodes];
  if(rest.some(item=>typeof item!=='string'||item.trim()))body[index]=cloneElement(first,{},...rest);
  else body.splice(index,1);
  return {kind:marker[1].toLowerCase(),fold:marker[2],title,body};
}

function Callout({children}:{children:ReactNode}){
  const parsed=parseCallout(children);
  if(!parsed)return <blockquote>{children}</blockquote>;
  const {kind,fold,title,body}=parsed;
  // Одна обёртка: заголовок callout — flex-строка, и куски вокруг `кода` иначе разъезжаются в колонки.
  const heading=<span className="source-callout-title">{title.length?title:kind}</span>;
  // Вопросы — содержимое страницы; отдельно скрываются только вложенные ответы.
  const collapsible=fold&&kind!=='quiz';
  return collapsible?<details className={'source-callout '+kind} open={fold==='+'}><summary>{heading}</summary>{body}</details>:<aside className={'source-callout '+kind}><strong>{heading}</strong>{body}</aside>;
}

const SUN_ICON=<svg className="sun-moon-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2"/><g strokeWidth="1.2" strokeLinecap="round"><path d="M8 1v1.8M8 13.2V15M1 8h1.8M13.2 8H15M3 3l1.3 1.3M11.7 11.7 13 13M3 13l1.3-1.3M11.7 4.3 13 3"/></g></svg>;
const MOON_ICON=<svg className="sun-moon-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M10.8 2.2A6 6 0 1 0 13.8 11 4.8 4.8 0 0 1 10.8 2.2Z"/></svg>;
const SUN_DECO=<svg className="sun-moon-deco" viewBox="0 0 300 300" preserveAspectRatio="xMinYMin slice" aria-hidden="true"><g className="sun-moon-rays"><path d="M0 0 300 40M0 0 300 110M0 0 300 190M0 0 280 300M0 0 190 300M0 0 100 300M0 0 30 300"/></g><circle className="sun-moon-disc" r="46"/><circle className="sun-moon-halo" r="70"/></svg>;
/** Четырёхлучевая звезда с центром (x, y) и радиусом r. */
const star=(x:number,y:number,r:number)=>{const k=r/3;return `M${x} ${y-r}L${x+k} ${y-k}L${x+r} ${y}L${x+k} ${y+k}L${x} ${y+r}L${x-k} ${y+k}L${x-r} ${y}L${x-k} ${y-k}Z`;};
const MOON_DECO=<svg className="sun-moon-deco" viewBox="0 0 300 300" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><g className="sun-moon-stars">
  <path d={star(262,38,8)} opacity=".32"/><path d={star(215,78,5.4)} opacity=".25"/><path d={star(280,122,4.6)} opacity=".22"/><path d={star(200,244,4.6)} opacity=".16"/>
  <circle cx="238" cy="150" r="1.3" opacity=".25"/><circle cx="182" cy="40" r="1.1" opacity=".22"/><circle cx="270" cy="200" r="1.2" opacity=".2"/><circle cx="150" cy="105" r="1" opacity=".16"/><circle cx="250" cy="270" r="1" opacity=".14"/>
</g></svg>;
const SIDE_WORD=/^(преимущества|плюсы|достоинства|недостатки|минусы|ограничения)(\s|$)/i;

/** Общий предмет пары и подписи половин.
 *  «Преимущества `PCA`» + «Недостатки `PCA`» → предмет `PCA`, подписи «Преимущества» / «Недостатки»;
 *  «Монолит: плюсы» + «Монолит: минусы» → предмет «Монолит».
 *  Предмет со строчной буквы («метода ближайшего центроида») в шапку не выносится. */
function splitSubject(pros:ParsedCallout|undefined,cons:ParsedCallout|undefined){
  if(!pros||!cons)return null;
  const pText=plainText(pros.title).trim(),cText=plainText(cons.title).trim();
  const startsUpper=(nodes:ReactNode[])=>{const head=nodes[0];return typeof head!=='string'||/^[\p{Lu}\d$`(«"]/u.test(head.trimStart());};
  const suffix=pText.match(/^(.+?):\s*(плюсы|преимущества|достоинства)$/i),cSuffix=cText.match(/^(.+?):\s*(минусы|недостатки|ограничения)$/i);
  if(suffix&&cSuffix&&suffix[1]===cSuffix[1]){
    const nodes=[...pros.title],last=nodes[nodes.length-1];
    if(typeof last!=='string')return null;
    nodes[nodes.length-1]=last.replace(/:\s*\S+\s*$/,'');
    const subject=nodes.filter(item=>item!=='');
    return startsUpper(subject)?{subject,prosLabel:suffix[2],consLabel:cSuffix[2]}:null;
  }
  const m=pText.match(/^(\S+)\s+(.+)$/);
  if(!m||!SIDE_WORD.test(m[1])||!cText.endsWith(' '+m[2]))return null;
  const [head,...tail]=pros.title;
  if(typeof head!=='string')return null;
  const subject=[head.trimStart().slice(m[1].length).trimStart(),...tail].filter(item=>item!=='');
  return startsUpper(subject)?{subject,prosLabel:m[1],consLabel:cText.slice(0,-m[2].length).trim()}:null;
}

/** Схема «Солнце и луна»: слева плюсы (солнце), справа минусы (луна); одиночный блок — одна половина. */
function SunMoon({children,layout}:{children:ReactNode;layout:string}){
  const parsed=Children.toArray(children).filter(isValidElement).map(el=>parseCallout((el as ReactElement<{children:ReactNode}>).props.children)).filter((p):p is ParsedCallout=>Boolean(p));
  const pros=parsed.find(p=>p.kind==='pros'),cons=parsed.find(p=>p.kind==='cons');
  const split=splitSubject(pros,cons);
  const caption=(part:ParsedCallout,label:string|undefined,fallback:string)=>{
    // Капслоком — только короткие подписи («Плюсы», «Недостатки и ограничения»): у длинных заголовков он портит регистр (kNN).
    const generic=!part.title.length||(part.title.length===1&&typeof part.title[0]==='string'&&part.title[0].trim().split(/\s+/).length<=3&&!/[A-Za-z0-9]/.test(part.title[0]));
    const text=label??(generic?(part.title[0] as string|undefined)??fallback:null);
    return text!==null?<span className="sun-moon-label">{text}</span>:<span className="sun-moon-label is-rich">{part.title}</span>;
  };
  const half=(part:ParsedCallout,side:'sun'|'moon')=><section className={'sun-moon-half is-'+side} aria-label={plainText(part.title)||(side==='sun'?'Плюсы':'Минусы')}>
    {side==='sun'?SUN_DECO:MOON_DECO}
    <h5 className="sun-moon-cap">{side==='sun'?SUN_ICON:MOON_ICON}{caption(part,side==='sun'?split?.prosLabel:split?.consLabel,side==='sun'?'Плюсы':'Минусы')}</h5>
    <div className="sun-moon-body">{part.body}</div>
  </section>;
  return <figure className={'sun-moon is-'+layout} data-theory-ui="true">
    {split&&<figcaption className="sun-moon-title">{split.subject}</figcaption>}
    <div className="sun-moon-halves">
      {pros&&half(pros,'sun')}
      {cons&&half(cons,'moon')}
    </div>
  </figure>;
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
      // Плюсы и минусы (rehypeSunMoon) — схема «Солнце и луна»; остальные div — как есть.
      div:({node:_node,className,children,...rest})=>String(className??'').split(' ').includes('sun-moon')
        ?<SunMoon layout={String((rest as {'data-layout'?:string})['data-layout']??'pair')}>{children}</SunMoon>
        :<div className={className} {...rest}>{children}</div>,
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
        if(language==='language-py-cell'){try{return <NotebookCell key={raw} data={JSON.parse(raw)}/>;}catch{return <p>Не удалось отобразить ячейку Python.</p>;}}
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
    rehypePlugins={[[rehypeKatex, katexOptions], rehypeSunMoon]}
    skipHtml
    urlTransform={url=>/^study-(material|problem|lab):/.test(url)?url:defaultUrlTransform(url)}
    components={components}
  >{text}</Markdown>,[text,components,katexOptions]);
  const box=useRef<HTMLElement>(null);
  useMathFit(box,rendered);
  return inline?<span ref={box} className="inline-markdown">{rendered}</span>:<div ref={box as RefObject<HTMLDivElement>} className="markdown">{rendered}</div>;
}
