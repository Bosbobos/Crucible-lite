// Секция «Жизнь» в Настройках: стекло Покоев и Листа дня (режим и база плотности).
// Решение владельца 2026-12-16: по умолчанию Clear и 32 %, ползунок 0–86 %.
import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {ChoiceButtons} from '../Choice';
import {fetchLifeBootstrap, updateLifeSettings} from './api';
import {useWorkMode} from './privacy';
import type {LifeGlassMode, LifeSettings} from './types';

const OPACITY = {min: 0, max: 86, clear: 32, tinted: 62};

export function LifeSettingsSection() {
  const workMode = useWorkMode();
  const [settings, setSettings] = useState<LifeSettings | null>(null);
  const [error, setError] = useState('');
  const timer = useRef<number | null>(null);
  const latest = useRef<LifeSettings | null>(null);
  latest.current = settings;

  useEffect(() => {
    if (workMode !== false) {setSettings(null); return;}
    const ctrl = new AbortController();
    fetchLifeBootstrap(ctrl.signal)
      .then(boot => {setSettings(boot.settings || null); setError('');})
      .catch(e => {if (e?.name !== 'AbortError') setError(e?.message || 'Сервис Жизни недоступен');});
    return () => ctrl.abort();
  }, [workMode]);

  useEffect(() => () => {if (timer.current) window.clearTimeout(timer.current);}, []);

  /** Меняем сразу на экране, на сервер — одной командой, когда ползунок остановился. */
  function change(patch: {glass_mode?: LifeGlassMode; base_opacity?: number}) {
    setSettings(prev => (prev ? {...prev, ...patch} : prev));
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const cur = latest.current;
      if (!cur) return;
      updateLifeSettings({expected_revision: cur.revision, glass_mode: cur.glass_mode, base_opacity: cur.base_opacity})
        .then(updated => {setSettings(updated); setError('');})
        .catch(e => setError(e?.message || 'Не удалось сохранить'));
    }, 350);
  }

  const opacity = settings?.base_opacity ?? OPACITY.clear;
  return <section className="v8-panel settings-sheet" aria-labelledby="settings-life">
    <div className="v8-panel-head"><h2 id="settings-life">Жизнь</h2><span>Стекло Покоев и Листа дня</span></div>
    {workMode === true ? <p className="settings-note">Включён режим «Работа». Чтобы настроить Жизнь, откройте её кнопкой «Работа» на верхней панели.</p>
      : !settings ? <p className="settings-note">{error || 'Настройки Жизни загружаются…'}</p>
        : <>
          <ChoiceButtons label="Стекло" value={settings.glass_mode}
            onChange={v => change({glass_mode: v as LifeGlassMode, base_opacity: v === 'tinted' ? OPACITY.tinted : OPACITY.clear})}
            options={[{value: 'clear', label: 'Clear — прозрачное'}, {value: 'tinted', label: 'Tinted — тонированное'}]}/>
          <label className="settings-ms" onDoubleClick={() => change({base_opacity: settings.glass_mode === 'tinted' ? OPACITY.tinted : OPACITY.clear})}>
            <span className="settings-width-label">База плотности</span>
            <span className="settings-ms-row">
              <input type="range" min={OPACITY.min} max={OPACITY.max} value={opacity} aria-label="База плотности стекла"
                style={{'--p': `${(opacity / OPACITY.max) * 100}%`} as CSSProperties}
                onChange={e => change({base_opacity: Number(e.currentTarget.value)})}/>
              <output>{opacity} %</output>
            </span>
            <span className="settings-note">Насколько плотно стекло закрывает оранжерею. Дальше плотность меняется от ясности дня. По умолчанию {OPACITY.clear} % для Clear и {OPACITY.tinted} % для Tinted — двойной клик.</span>
          </label>
          {error && <p className="settings-note" role="alert">{error}</p>}
        </>}
  </section>;
}
