import {useEffect, useId, useState, type FormEvent, type KeyboardEvent} from 'react';
import './login.css';

/* Экран входа на языке Стола (docs/crucible/design/mockups/login.html):
   лист с полосой и уголками, шапка с знаком Crucible и HUD-часами,
   подвал под листом с девизом и единственной золотой кнопкой. */

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = window.setInterval(tick, 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function CrucibleStar() {
  const gradient = useId();
  return <svg viewBox="0 0 64 64" aria-hidden="true">
    <defs><linearGradient id={gradient} x1="0" y1="0" x2=".8" y2="1">
      <stop offset="0" stopColor="#F2DFAF"/><stop offset=".55" stopColor="#D4B06A"/><stop offset="1" stopColor="#B18943"/>
    </linearGradient></defs>
    <path d="M32 9 L36.2 22.8 L48 16 L41.2 27.8 L55 32 L41.2 36.2 L48 48 L36.2 41.2 L32 55 L27.8 41.2 L16 48 L22.8 36.2 L9 32 L22.8 27.8 L16 16 L27.8 22.8 Z"
      fill={`url(#${gradient})`} stroke="#8A6624" strokeOpacity=".55" strokeWidth="1" strokeLinejoin="round"/>
    <circle cx="32" cy="32" r="3.4" fill="#6A4C17"/><circle cx="32" cy="32" r="1.5" fill="#F2DFAF"/>
  </svg>;
}

export function LoginScreen({password, onPassword, onSubmit, error}: {
  password: string;
  onPassword: (value: string) => void;
  onSubmit: (event: FormEvent) => Promise<void> | void;
  error: string;
}) {
  const now = useClock();
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try { await onSubmit(event); } finally { setBusy(false); }
  }
  const [visible, setVisible] = useState(false);
  const [caps, setCaps] = useState(false);
  const time = now.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});
  const date = now.toLocaleDateString('ru-RU', {weekday: 'long', day: 'numeric', month: 'long'});
  const watchCaps = (event: KeyboardEvent<HTMLInputElement>) => setCaps(event.getModifierState?.('CapsLock') ?? false);

  return <div className="login-screen">
    <header className="login-topbar">
      <span className="login-logo" aria-hidden="true"><CrucibleStar/></span>
      <span className="login-crumbs">Crucible <b>/</b> Вход</span>
    </header>

    <main className="login-stage">
      <form className="login-form" onSubmit={submit} aria-label="Вход в Crucible">
        <article className="login-sheet">
          <span className="login-stripe" aria-hidden="true"/>
          <span className="login-corner left" aria-hidden="true"/><span className="login-corner right" aria-hidden="true"/>

          <header className="login-head">
            <span className="login-sigil" aria-hidden="true"><CrucibleStar/></span>
            <div className="login-title">
              <span className="login-brow">✦ Вход за стол<span className="login-brow-extra"> · локальный профиль</span></span>
              <h1>Crucible</h1>
            </div>
            <div className="login-hud" aria-hidden="true">
              <span className="login-hud-time">{time}</span>
              <small>{date}</small>
            </div>
            <span className="login-notch" aria-hidden="true"/>
          </header>

          <section className="login-body">
            <label className="login-label" htmlFor="login-password">
              <span>Пароль владельца</span>
              {caps && <span className="login-caps" role="status">⇪ Caps Lock включён</span>}
            </label>
            <div className={'login-field' + (error ? ' has-error' : '')}>
              <input id="login-password" type={visible ? 'text' : 'password'} autoComplete="current-password"
                value={password} onChange={e => onPassword(e.target.value)} onKeyDown={watchCaps} onKeyUp={watchCaps}
                required autoFocus readOnly={busy} aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'login-error' : 'login-note'}/>
              <button type="button" className="login-peek" aria-pressed={visible} disabled={busy}
                onClick={() => setVisible(value => !value)}>{visible ? 'Скрыть' : 'Показать'}</button>
            </div>
            {error
              ? <p id="login-error" role="alert" className="login-error">{error}</p>
              : <p id="login-note" className="login-note">После входа откроется «Сегодня» или задача, на которой вы остановились.</p>}
            <div className="login-sfoot">
              <span>Сессия хранится на этом устройстве</span>
              <span className="login-kbd"><kbd>Enter</kbd> — войти</span>
            </div>
          </section>
        </article>

        <footer className="login-foot">
          <span className="login-local">Локальный учебный профиль</span>
          <span className="login-motto">Свет не заменяет доказательства.</span>
          <button className="login-primary" type="submit" disabled={busy} aria-busy={busy || undefined}>
            {busy ? 'Входим…' : <>Войти<span aria-hidden="true"> за стол →</span></>}
          </button>
        </footer>
      </form>
    </main>
  </div>;
}
