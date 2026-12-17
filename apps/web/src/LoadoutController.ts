// Один writer на app instance. React-поверхности только читают этот store.
import type {ApiError} from './api';
export type Slots=Record<string,string|null>;
type Loadout={revision:number;slots:Slots};
type Request={path:string;method:string;body:{command_id:string;expected_revision:number;slots:Slots}};
type API=<T=any>(path:string,method?:string,body?:object)=>Promise<T>;
const key='crucible-character-command',path='/api/character/v1/me/loadout';
const same=(a:Slots,b:Slots)=>[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>a[k]===b[k]);
export class LoadoutController {
 confirmed:Loadout|null=null;
 desired:Slots={};
 inFlight:Request|null=null;
 unknown=false;
 error='';
 private intent=0;
 private pendingIntent=0;
 private epoch=0;
 private resolving=false;
 private version=0;
 private listeners=new Set<()=>void>();
 constructor(private api:API,private storage:Storage){}
 subscribe=(listener:()=>void)=>{this.listeners.add(listener);return()=>{this.listeners.delete(listener);};};
 snapshot=()=>this.version;
 private publish(){this.version++;this.listeners.forEach(fn=>fn());}
 reset(){this.epoch++;this.confirmed=null;this.desired={};this.inFlight=null;this.unknown=false;this.error='';this.publish();}
 async initialize(){
  const epoch=this.epoch;
  const saved=this.storage.getItem(key);
  if(saved){
   try{const request=JSON.parse(saved);if(request.path===path&&request.method==='PUT'){
    this.inFlight=request;this.pendingIntent=this.intent;this.unknown=true;this.desired={...request.body.slots};this.publish();
    await this.retry();if(epoch!==this.epoch||this.unknown)return;
   }}catch{this.error='Не удалось прочитать квитанцию образа';this.publish();return;}
  }
  await this.refresh();
 }
 async refresh(){
  const epoch=this.epoch;
  try{const result=await this.api(path);if(epoch!==this.epoch||this.inFlight||result.revision<(this.confirmed?.revision??0))return;
   this.confirmed=result;this.desired={...result.slots};this.publish();
  }catch{if(epoch===this.epoch){this.error='Образ временно недоступен. Учёба и сохранение решения доступны.';this.publish();}}
 }
 toggle(item:{id:string;slot:string;owned?:boolean}){
  if(!item.owned||!this.confirmed||this.unknown||!(item.slot in this.confirmed.slots))return;
  this.desired={...this.desired,[item.slot]:this.desired[item.slot]===item.id?null:item.id};
  this.intent++;this.error='';this.publish();void this.pump();
 }
 applySlots(patch:Slots,ownedIds?:Set<string>){
  if(!this.confirmed||this.unknown)return;
  const next:Slots={...this.desired};
  for(const [slot,itemId] of Object.entries(patch)){
   if(!(slot in this.confirmed.slots))continue;
   if(itemId===null)next[slot]=null;
   else if(!ownedIds||ownedIds.has(itemId))next[slot]=itemId;
  }
  if(same(next,this.desired))return;
  this.desired=next;this.intent++;this.error='';this.publish();void this.pump();
 }
 private async pump(){
  if(this.inFlight||!this.confirmed||same(this.desired,this.confirmed.slots))return;
  if(this.storage.getItem(key)){this.desired={...this.confirmed.slots};this.error='Сначала проверьте сохранение предыдущей команды персонажа.';this.publish();return;}
  const request:Request={path,method:'PUT',body:{command_id:crypto.randomUUID(),expected_revision:this.confirmed.revision,slots:{...this.desired}}};
  try{this.storage.setItem(key,JSON.stringify(request));}catch{this.desired={...this.confirmed.slots};this.error='Не удалось сохранить квитанцию в браузере. Смена образа не отправлена.';this.publish();return;}
  this.inFlight=request;this.pendingIntent=this.intent;this.publish();await this.send(request,this.pendingIntent);
 }
 private async send(request:Request,sentIntent:number){
  const epoch=this.epoch;
  try{
   const result=await this.api(request.path,request.method,request.body);
   if(epoch!==this.epoch)return;
   this.storage.removeItem(key);this.inFlight=null;this.unknown=false;this.error='';
   this.confirmed=result;
   if(this.intent===sentIntent)this.desired={...result.slots};
   this.publish();void this.pump();
  }catch(error){
   if(epoch!==this.epoch)return;
   const status=(error as ApiError).status;
   if(status!==undefined&&status>=400&&status<500){
    this.storage.removeItem(key);this.inFlight=null;this.unknown=false;
    this.desired={...this.confirmed?.slots};
    this.error=status===409?'Образ изменён в другой вкладке. Показан актуальный вариант. Локальные изменения отменены.':'Смена образа отклонена. Локальные изменения отменены. '+(error as Error).message;
    // Пока конфликт разрешается, новая полная карта не может уйти со старой revision.
    if(status===409){this.confirmed=null;this.publish();await this.refresh();}
   }else{this.unknown=true;this.error='Не удалось подтвердить смену образа';}
   this.publish();
  }
 }
 async retry(){
  if(!this.unknown||!this.inFlight||this.resolving)return;
  this.resolving=true;try{await this.send(this.inFlight,this.pendingIntent);}finally{this.resolving=false;}
 }
 get blocked(){return this.unknown||!this.confirmed;}
}
