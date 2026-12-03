// Небольшие UI-эффекты оболочки: всплывающее меню, глобальное сочетание клавиш и модальный <dialog>.
import {useEffect, useRef, useState} from 'react';

/** Меню закрывается по клику вне его области, по Escape и при смене resetKey (например, адреса). */
export function useDismissableMenu<T extends HTMLElement>(resetKey:string){
  const [open,setOpen]=useState(false);
  const ref=useRef<T>(null);
  useEffect(()=>setOpen(false),[resetKey]);
  useEffect(()=>{
    if(!open)return;
    function onPointerDown(e:PointerEvent){
      if(ref.current&&!ref.current.contains(e.target as Node))setOpen(false);
    }
    function onKeyDown(e:KeyboardEvent){if(e.key==='Escape')setOpen(false);}
    document.addEventListener('pointerdown',onPointerDown);
    window.addEventListener('keydown',onKeyDown);
    return()=>{document.removeEventListener('pointerdown',onPointerDown);window.removeEventListener('keydown',onKeyDown);};
  },[open]);
  return {open,setOpen,ref};
}

/** ⌘K / Ctrl+K, пока enabled. */
export function useCommandShortcut(enabled:boolean,onToggle:()=>void){
  const toggle=useRef(onToggle);
  toggle.current=onToggle;
  useEffect(()=>{
    if(!enabled)return;
    function onKey(event:KeyboardEvent){
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
        event.preventDefault();
        toggle.current();
      }
    }
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  },[enabled]);
}

/** Синхронизирует нативный модальный <dialog> с состоянием: открыт, пока value не null. */
export function useModalDialog(value:unknown){
  const dialogRef=useRef<HTMLDialogElement>(null),closeRef=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const dialog=dialogRef.current;
    if(value&&dialog){
      if(dialog.open)closeRef.current?.focus();
      else dialog.showModal();
    }else dialog?.close();
  },[value]);
  return {dialogRef,closeRef};
}
