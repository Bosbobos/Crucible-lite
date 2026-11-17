import {useRef} from 'react';
export function MaterialInfo({label,metadata}:{label:string;metadata:Record<string,unknown>}){
 const dialog=useRef<HTMLDialogElement>(null),button=useRef<HTMLButtonElement>(null);
 function close(){dialog.current?.close();button.current?.focus({preventScroll:true});}
 return <><button ref={button} className="material-info-button" aria-label={label} onClick={()=>dialog.current?.showModal()}>ⓘ</button><dialog ref={dialog} className="confirm-dialog" aria-label={label} onCancel={e=>{e.preventDefault();close();}}><div className="section-heading"><h2>{label}</h2><button aria-label="Закрыть сведения" onClick={close}>×</button></div><dl>{Object.entries(metadata).filter(([,v])=>v!==undefined&&v!==null).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{typeof v==='object'?<pre>{JSON.stringify(v,null,2)}</pre>:String(v)}</dd></div>)}</dl></dialog></>;
}
