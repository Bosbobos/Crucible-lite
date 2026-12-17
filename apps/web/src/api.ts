// HTTP-слой веб-клиента: чтения, команды с command_id и журнал команды с неизвестным исходом.
import type {CommandBody} from './contracts.gen';

export type ApiError=Error&{status?:number};

export const uid=()=>crypto.randomUUID();
const PENDING_KEY='crucible-pending-command';
let csrf='';
let commandInFlight=false;

export const getCsrf=()=>csrf;
export function setCsrf(value:string){csrf=value;}

/** Есть ли сохранённая команда, исход которой клиент не узнал (сеть оборвалась после отправки). */
export const unknownCommand=()=>!commandInFlight&&!!localStorage.getItem(PENDING_KEY);

const SESSION_PATH='/api/v1/practice/auth/session';
let refreshing:Promise<boolean>|null=null;

/** Cookie доступа живёт минуты; сессия practice обновляет её. Параллельные 401 ждут одного обновления. */
function refreshAccess():Promise<boolean>{
  refreshing??=fetch(SESSION_PATH).then(async r=>{if(!r.ok)return false;csrf=(await r.json()).csrf||'';return true;}).catch(()=>false).finally(()=>{refreshing=null;});
  return refreshing;
}

/** fetch с одним повтором после обновления cookie доступа; тело запроса должно быть пригодно для повтора. */
export async function authFetch(url:string,init:RequestInit={}):Promise<Response>{
  const response=await fetch(url,init);
  if(response.status!==401||url.startsWith('/api/v1/practice/auth/')||!await refreshAccess())return response;
  return fetch(url,init);
}

export async function api<T=any>(path:string,method='GET',body?:object,signal?:AbortSignal):Promise<T>{
  const url=path.startsWith('/')?path:'/api/v1/'+path;
  const response=await authFetch(url,{method,signal,headers:{'Content-Type':'application/json',...(csrf?{'X-CSRF-Token':csrf}:{})},body:body?JSON.stringify(body):undefined});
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
export async function send<T extends object=Record<string,unknown>,R=any>(path:string,method:string,body:CommandBody<T>):Promise<R>{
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
    throw new Error('Команда не выполнена');
  }finally{commandInFlight=false;}
}
