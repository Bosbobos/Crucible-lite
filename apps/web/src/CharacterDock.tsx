import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import type {CharacterState} from './Character';
import {CharacterWorkbench} from './CharacterWorkbench';

export function useHeroPanel(page:string,reading:boolean){
 const [open,setOpen]=useState(false),[preferPinned,setPreferPinned]=useState(()=>localStorage.getItem('crucible-hero-mode')==='pinned');
 const opener=useRef<HTMLElement|null>(null);
 const [width,setWidth]=useState(window.innerWidth),[alongside,setAlongside]=useState(false);
 useEffect(()=>{const resize=()=>setWidth(window.innerWidth);window.addEventListener('resize',resize);const observer=new MutationObserver(()=>setAlongside(!!document.querySelector('.theory-with-draft,.desk-reading')));observer.observe(document.getElementById('root')!,{subtree:true,attributes:true,attributeFilter:['class']});return()=>{window.removeEventListener('resize',resize);observer.disconnect();};},[]);
 const nav=width>=1024?80:width>=768?64:0,padding=width>=1024?32:width>=768?24:16;
 const remaining=width-nav-2*padding-440-24;
 const minimum=reading?(alongside?1040:720):page==='practice'?960:640;
 const canPin=width>=768&&remaining>=minimum;
 const pinned=open&&preferPinned&&canPin&&page!=='character';
 function launch(source:HTMLElement){if(page==='character'){document.getElementById('character-title')?.focus({preventScroll:true});return;}if(!open)opener.current=source;setOpen(true);}
 function pin(){if(!canPin)return;setPreferPinned(value=>{localStorage.setItem('crucible-hero-mode',value?'overlay':'pinned');return !value;});}
 return {open:open&&page!=='character',pinned,canPin,launch,pin,opener,close:()=>setOpen(false)};
}
export type HeroPanelState=ReturnType<typeof useHeroPanel>;
export function HeroLauncher({character,onOpen}:{character:CharacterState;onOpen:(opener:HTMLElement)=>void}){
 const s=character.data.summary;
 return <button className="hero-launcher" aria-label={s?`Открыть персонажа, уровень ${s.level}`:'Открыть персонажа'} onClick={e=>onOpen(e.currentTarget)}><span className="hero-face"><img src="/character/base.webp" alt=""/></span><span className="launcher-label">{s?<>Уровень {s.level}<span className="launcher-xp"><span style={{width:(s.level===60?100:Math.max(0,Math.min(100,(s.xp-(100*(s.level-1)+8*(s.level-1)*(s.level-2)))/(100+16*(s.level-1))*100)))+'%'}}/></span></>:'Персонаж'}</span></button>;
}
const focusable='button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]';
export function CharacterDock({character,panel}:{character:CharacterState;panel:HeroPanelState}){
 const root=useRef<HTMLElement>(null),close=useRef<HTMLButtonElement>(null),scrimDown=useRef(false),wasOpen=useRef(false);
 const currentPanel=useRef(panel);currentPanel.current=panel;
 useLayoutEffect(()=>{
  const backgrounds=[...document.querySelectorAll<HTMLElement>('.shell,.mobile-nav,.more-sheet')],previousOverflow=document.documentElement.style.overflow;
  if(panel.open&&!wasOpen.current)close.current?.focus({preventScroll:true});
  if(panel.open&&!panel.pinned){backgrounds.forEach(el=>{el.inert=true;});document.documentElement.style.overflow='hidden';if(!root.current?.contains(document.activeElement))close.current?.focus({preventScroll:true});}
  if(!panel.open&&wasOpen.current){
   const source=panel.opener.current;
   (source?.isConnected?source:document.querySelector<HTMLElement>('.hero-launcher'))?.focus({preventScroll:true});
  }
  wasOpen.current=panel.open;
  return()=>{backgrounds.forEach(el=>{el.inert=false;});document.documentElement.style.overflow=previousOverflow;};
 },[panel.open,panel.pinned]);
 useEffect(()=>{
  if(!panel.open||panel.pinned)return;
  const trap=(e:FocusEvent)=>{if(currentPanel.current.open&&!currentPanel.current.pinned&&!root.current?.contains(e.target as Node))close.current?.focus({preventScroll:true});};
  document.addEventListener('focusin',trap);return()=>document.removeEventListener('focusin',trap);
 },[panel.open,panel.pinned]);
 function keydown(e:React.KeyboardEvent){
  if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();e.stopPropagation();panel.close();}
  if(e.key==='Tab'&&!panel.pinned){const controls=[...root.current!.querySelectorAll<HTMLElement>(focusable)].filter(el=>el.getClientRects().length>0);const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
 }
 return <div className={'hero-dock-host'+(panel.pinned?' is-pinned':'')} hidden={!panel.open}>
  {!panel.pinned&&<div className="hero-scrim" aria-hidden="true" onPointerDown={e=>{scrimDown.current=e.target===e.currentTarget;}} onPointerUp={e=>{if(scrimDown.current&&e.target===e.currentTarget)panel.close();scrimDown.current=false;}}/>}
  <aside ref={root} className="character-dock" data-hero-panel role={panel.pinned?'complementary':'dialog'} aria-modal={panel.open&&!panel.pinned?true:undefined} aria-label="Экипировка персонажа" onKeyDown={keydown}>
   <header className="dock-header"><div><strong>{character.data.summary?.rank.name||'Персонаж'}</strong><span>{character.data.summary?'Уровень '+character.data.summary.level:'Загружаем путь…'}</span></div><button className="pin-button" aria-disabled={!panel.canPin} aria-pressed={panel.pinned} aria-describedby={!panel.canPin?'pin-explanation':undefined} onClick={panel.pin}>{panel.pinned?'Открепить':'Закрепить'}</button><button ref={close} aria-label="Закрыть персонажа" onClick={panel.close}>×</button></header>
   {!panel.canPin&&<p id="pin-explanation" className="pin-explanation">Для закрепления нужно больше места. Персонаж доступен поверх страницы.</p>}
   <CharacterWorkbench character={character} compact/>
  </aside>
 </div>;
}
