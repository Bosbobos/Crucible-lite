// Одна закрытая cookie-session на прогон: тесты не расходуют login limiter по файлам.
import {request} from '@playwright/test';
import {readFileSync,existsSync,mkdirSync,chmodSync} from 'node:fs';
const state='../../.private/evidence/ui-v4/auth-state.json';
export default async function setup(){
 const client=JSON.parse(readFileSync('../../.secrets/character-test/test-owner.json','utf8'));
 if(client.base_url!=='http://127.0.0.1:28083')throw new Error('Разрешён только изолированный стенд crucible-character-test');
 const context=await request.newContext({baseURL:'http://127.0.0.1:4175',...(existsSync(state)?{storageState:state}:{})});
 try{
  const current=await context.get('/api/v1/practice/auth/session');
  if(current.ok()){if(!(await current.json()).demo_profile)throw new Error('Нужен synthetic profile');return;}
  const response=await context.post('/api/v1/practice/auth/login',{headers:{Origin:client.base_url},data:{password:readFileSync('../../.secrets/character-test/owner-password','utf8')}});
  if(!response.ok())throw new Error('Вход тестового профиля: HTTP '+response.status()+'. Лимит входов не изменяется; повторить после окончания окна.');
  if(!(await response.json()).demo_profile)throw new Error('Нужен synthetic profile');
  mkdirSync('../../.private/evidence/ui-v4',{recursive:true});await context.storageState({path:state});chmodSync(state,0o600);
 }finally{await context.dispose();}
}
