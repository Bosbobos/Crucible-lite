import {test,expect} from '@playwright/test';
import {LoadoutController} from '../src/LoadoutController';
function fixture(){const memory=new Map<string,string>();const storage={getItem:(k:string)=>memory.get(k)??null,setItem:(k:string,v:string)=>memory.set(k,v),removeItem:(k:string)=>memory.delete(k)} as Storage;const requests:any[]=[];const pending:{resolve:(r:any)=>void;reject:(e:any)=>void}[]=[];let remote={revision:1,slots:{chest:null,legs:null} as any};const api=async(_p:string,m='GET',body?:any)=>{if(m==='GET')return structuredClone(remote);requests.push(body);return new Promise((resolve,reject)=>pending.push({resolve:r=>{remote=r;resolve(r);},reject}));};return {controller:new LoadoutController(api,storage),requests,pending,storage};}
const turn=()=>new Promise(resolve=>setTimeout(resolve,0));
test('A→B→A, двойной toggle и разные слоты: один PUT и последняя воля',async()=>{
 const {controller:c,requests:r,pending:p}=fixture();await c.initialize();const a={id:'A',slot:'chest',owned:true},b={...a,id:'B'};
 c.toggle(a);c.toggle(b);c.toggle(a);expect(r).toHaveLength(1);expect(c.desired.chest).toBe('A');p.shift()!.resolve({revision:2,slots:r[0].slots});await turn();expect(r).toHaveLength(1);
 c.toggle(a);c.toggle(a);c.toggle({id:'L',slot:'legs',owned:true});expect(r).toHaveLength(2);p.shift()!.resolve({revision:3,slots:r[1].slots});await turn();expect(r).toHaveLength(3);expect(r[2].slots).toEqual({chest:'A',legs:'L'});p.shift()!.resolve({revision:4,slots:r[2].slots});await turn();expect(c.confirmed?.slots).toEqual(c.desired);
});
test('unknown receipt повторяет immutable payload',async()=>{
 const f=fixture(),c=f.controller;await c.initialize();c.toggle({id:'A',slot:'chest',owned:true});f.pending.shift()!.reject(new Error('timeout'));await turn();expect(c.unknown).toBe(true);c.toggle({id:'B',slot:'chest',owned:true});expect(c.desired.chest).toBe('A');void c.retry();expect(f.requests[1]).toEqual(f.requests[0]);f.pending.shift()!.resolve({revision:2,slots:f.requests[0].slots});await turn();expect(c.unknown).toBe(false);expect(f.storage.getItem('crucible-character-command')).toBeNull();
});
test('409 откатывает очередь, locked не отправляется',async()=>{
 const f=fixture(),c=f.controller;await c.initialize();c.toggle({id:'X',slot:'chest',owned:false});expect(f.requests).toHaveLength(0);c.toggle({id:'A',slot:'chest',owned:true});c.toggle({id:'L',slot:'legs',owned:true});f.pending.shift()!.reject(Object.assign(new Error('conflict'),{status:409}));await turn();expect(c.desired).toEqual({chest:null,legs:null});expect(c.error).toContain('другой вкладке');expect(f.requests).toHaveLength(1);
});
test('поздний GET не откатывает ACK; 403/422 и двойной click от none',async()=>{
 const f=fixture(),c=f.controller;await c.initialize();const a={id:'A',slot:'chest',owned:true};c.toggle(a);c.toggle(a);f.pending.shift()!.resolve({revision:2,slots:f.requests[0].slots});await turn();expect(f.requests).toHaveLength(2);expect(f.requests[1].slots.chest).toBeNull();f.pending.shift()!.resolve({revision:3,slots:f.requests[1].slots});await turn();expect(c.confirmed?.slots.chest).toBeNull();
 for(const status of [403,422]){c.toggle(a);f.pending.shift()!.reject(Object.assign(new Error('rejected'),{status}));await turn();expect(c.desired.chest).toBeNull();expect(c.inFlight).toBeNull();expect(c.error).toContain('отклонена');}
});
test('durable request после reload и stale GET',async()=>{
 const f=fixture(),c=f.controller;await c.initialize();c.toggle({id:'A',slot:'chest',owned:true});f.pending.shift()!.reject(new Error('lost'));await turn();const saved=JSON.parse(f.storage.getItem('crucible-character-command')!);const events:string[]=[];
 const restored=new LoadoutController(async(_p,m='GET',body)=>{events.push(m);if(m==='PUT'){expect(body).toEqual(saved.body);return {revision:2,slots:body.slots};}return {revision:1,slots:{chest:null,legs:null}};},f.storage);await restored.initialize();expect(events).toEqual(['PUT','GET']);expect(restored.confirmed?.revision).toBe(2);expect(restored.desired.chest).toBe('A');
});
test('unknown ACK не теряет queued намерение, созданное до timeout',async()=>{
 const f=fixture(),c=f.controller;await c.initialize();c.toggle({id:'A',slot:'chest',owned:true});c.toggle({id:'B',slot:'chest',owned:true});f.pending.shift()!.reject(new Error('lost ack'));await turn();void c.retry();expect(f.requests[1]).toEqual(f.requests[0]);f.pending.shift()!.resolve({revision:2,slots:f.requests[0].slots});await turn();expect(f.requests[2].slots.chest).toBe('B');f.pending.shift()!.resolve({revision:3,slots:f.requests[2].slots});await turn();expect(c.desired.chest).toBe('B');expect(c.confirmed?.slots.chest).toBe('B');
});
test('progress — внутри уровня, cap60 без деления на ноль',async()=>{
 const {createElement}=await import('react'),{renderToStaticMarkup}=await import('react-dom/server'),{LevelProgress}=await import('../src/CharacterWorkbench');
 const html=renderToStaticMarkup(createElement(LevelProgress,{summary:{level:3,xp:300,next_level:{total_xp:348}}}));expect(html).toContain('84 / 132 XP');expect(html).toContain('value="84"');expect(html).toContain('max="132"');const cap=renderToStaticMarkup(createElement(LevelProgress,{summary:{level:60,xp:33276,next_level:null}}));expect(cap).toContain('Хроники');expect(cap).toContain('max="1"');expect(cap).not.toContain('NaN');
});
