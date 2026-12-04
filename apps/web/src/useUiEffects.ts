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
  const dialogRef=useRef<HTMLDialogElement>(null),closeRef=useRef<HTMLButtonElement>(null),opener=useRef<HTMLElement|null>(null);
  // Последний фокус вне окна: кнопка-открыватель могла стать disabled на время запроса и потерять фокус до showModal.
  useEffect(()=>{
    function onFocusIn(event:FocusEvent){
      if(event.target instanceof HTMLElement&&!dialogRef.current?.contains(event.target))opener.current=event.target;
    }
    document.addEventListener('focusin',onFocusIn);
    return()=>document.removeEventListener('focusin',onFocusIn);
  },[]);
  useEffect(()=>{
    const dialog=dialogRef.current;
    if(value&&dialog){
      if(dialog.open)closeRef.current?.focus();
      else dialog.showModal();
    }else if(dialog){
      // Окно могло закрыться само (Escape, form method=dialog) раньше, чем value стал null.
      if(dialog.open)dialog.close();
      const target=opener.current;
      const active=document.activeElement;
      if((!active||active===document.body||dialog.contains(active))&&target?.isConnected)target.focus();
    }
  },[value]);
  return {dialogRef,closeRef};
}
