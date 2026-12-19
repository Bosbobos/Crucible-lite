import {useLayoutEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './tokens.css';
import './fonts.css';
import {LoginScreen} from './LoginScreen';
import {api, setCsrf} from './api';
import {migrateBrowserStorage} from './BrowserStorage';
import {dismissBootSplash,warnModuleFailure} from './splash';

document.documentElement.dataset.ui=import.meta.env.VITE_CRUCIBLE_UI==='0'?'plain':'v4';
migrateBrowserStorage(localStorage);
const root=createRoot(document.getElementById('root')!);
type Session={csrf:string;demo_profile?:boolean};

window.addEventListener('vite:preloadError',warnModuleFailure);

// При повторном открытии в этой вкладке начинаем импорт одновременно с проверкой сессии.
// Подсказка не даёт доступа к данным, App монтируется только после ответа сервера.
const SESSION_HINT='crucible-had-session';
const loadApp=()=>import('./main');
if(sessionStorage.getItem(SESSION_HINT))void loadApp().catch(warnModuleFailure);

async function enter(session:Session){
  setCsrf(session.csrf);
  const {default:App}=await loadApp();
  sessionStorage.setItem(SESSION_HINT,'1');
  root.render(<App demoProfile={!!session.demo_profile} onLogout={showLogin}/>);
}

function showLogin(){
  sessionStorage.removeItem(SESSION_HINT);
  document.title='Вход · Crucible';
  root.render(<Login/>);
}

function Login(){
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  useLayoutEffect(dismissBootSplash,[]);
  async function login(){
    setError('');
    try{
      const session=await api<Session>('practice/auth/login','POST',{password});
      setPassword('');
      await enter(session);
    }catch(e){setError((e as Error).message);}
  }
  return <LoginScreen password={password} onPassword={setPassword} onSubmit={login} error={error}/>;
}

void api<Session>('practice/auth/session').then(enter,showLogin).catch(showLogin);
