// HTTP-слой веб-клиента: чтения, команды с command_id и журнал команды с неизвестным исходом.
import type {CommandBody} from './contracts.gen';

export type Obj=Record<string,any>;
export type ApiError=Error&{status?:number};

export const uid=()=>crypto.randomUUID();
const PENDING_KEY='crucible-pending-command';
let csrf='';
let commandInFlight=false;

export const getCsrf=()=>csrf;
export function setCsrf(value:string){csrf=value;}

/** Есть ли сохранённая команда, исход которой клиент не узнал (сеть оборвалась после отправки). */
export const unknownCommand=()=>!commandInFlight&&!!localStorage.getItem(PENDING_KEY);

export async function api(path:string,method='GET',body?:Obj,signal?:AbortSignal):Promise<any>{
  const response=await fetch(path.startsWith('/')?path:'/api/v1/'+path,{method,signal,headers:{'Content-Type':'application/json',...(csrf?{'X-CSRF-Token':csrf}:{})},body:body?JSON.stringify(body):undefined});
  if(!response.ok){
    let data;
    try{data=await response.json();}catch{data={detail:'Сервис временно недоступен'};}
    const error:ApiError=new Error(typeof data.detail==='string'?data.detail:JSON.stringify(data.detail));
    error.status=response.status;
    throw error;
  }
  return response.json();
}

export const fetchProblemStatement=(path:string,signal?:AbortSignal):Promise<{statement:string}>=>api(path,'GET',undefined,signal);

/**
 * Изменяющая команда: новый command_id, журнал в localStorage до ответа и один повтор при сбое сети/5xx.
 * Тип T — модель тела из contracts.gen.ts (без command_id).
 */
export async function send<T extends object=Obj>(path:string,method:string,body:CommandBody<T>):Promise<any>{
  if(localStorage.getItem(PENDING_KEY))throw new Error('Есть команда с неизвестным исходом. Повторите её через уведомление о неподтверждённой команде.');
  const payload={command_id:uid(),...body};
  localStorage.setItem(PENDING_KEY,JSON.stringify({path,method,payload}));
  commandInFlight=true;
  try{
    for(let retry=0;retry<2;retry++){
      try{
        const result=await api(path,method,payload);
        localStorage.removeItem(PENDING_KEY);
        return result;
      }catch(e){
        const status=(e as ApiError).status;
        if(status!==undefined&&status>=400&&status<500){localStorage.removeItem(PENDING_KEY);throw e;}
        if(retry===1)throw e;
      }
    }
  }finally{commandInFlight=false;}
}
