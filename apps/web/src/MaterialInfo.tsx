import {isValidElement, useRef} from 'react';
import type {ReactNode} from 'react';

export function MaterialInfo({
  label,
  metadata,
  buttonText,
  className,
}:{
  label:string;
  metadata:Record<string,unknown>;
  buttonText?:ReactNode;
  className?:string;
}){
  const dialog=useRef<HTMLDialogElement>(null),button=useRef<HTMLButtonElement>(null);
  function close(){dialog.current?.close();button.current?.focus({preventScroll:true});}
  return <>
    <button
      ref={button}
      type="button"
      className={'material-info-button'+(buttonText?' material-info-pill':'')+(className?' '+className:'')}
      aria-label={label}
      onClick={()=>dialog.current?.showModal()}
    >
      <span className="material-info-icon" aria-hidden="true">ⓘ</span>
      {buttonText&&<span className="material-info-label">{buttonText}</span>}
    </button>
    <dialog
      ref={dialog}
      className="confirm-dialog material-info-dialog"
      aria-label={label}
      onCancel={e=>{e.preventDefault();close();}}
    >
      <div className="section-heading">
        <h2>{label}</h2>
        <button type="button" aria-label="Закрыть сведения" onClick={close}>×</button>
      </div>
      <dl>
        {Object.entries(metadata).filter(([,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>(
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              {isValidElement(v)
                ? v
                : typeof v==='object'
                  ? <pre>{JSON.stringify(v,null,2)}</pre>
                  : String(v)}
            </dd>
          </div>
        ))}
      </dl>
    </dialog>
  </>;
}
