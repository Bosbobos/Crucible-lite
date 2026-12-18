// Настройки: план дня, время в фокусе, часовой пояс, интерфейс, Жизнь, данные и выход (язык v8).
// Каждый выбор сохраняется сразу — без отдельной кнопки «Сохранить».
import {useState, useSyncExternalStore, type CSSProperties} from 'react';
import {SheetHead} from './SheetHead';
import {ChoiceButtons} from './Choice';
import {PRACTICE_WIDTH, WidthSlider, useLayoutWidth, useSheetWidth} from './WidthControl';
import {FOCUS_NORM_OPTIONS, focusNormOf} from './focusTime';
import {LifeSettingsSection} from './life/LifeSettingsSection';
import {setReaderTapZones, useReaderTapZones} from './readerTouch';
import {SWITCH_INK, SWITCH_MORPH, SWITCH_VARIANTS, setSwitchInkMs, setSwitchMorphMs, setSwitchVariant, subscribeSwitchVariant, switchInkMs, switchMorphMs, switchVariant, type SwitchVariant} from './lib/motion/switch';

import type {CharacterPreferencesData, ExportJob, LearningSettings, LearningSettingsPatch} from './domainTypes';

const COMMON_ZONES = ['Europe/Moscow', 'Europe/Kaliningrad', 'Europe/Samara', 'Asia/Yekaterinburg', 'Asia/Novosibirsk', 'Europe/Berlin', 'Europe/London'];

function validZone(zone: string) {
  try {new Intl.DateTimeFormat('ru-RU', {timeZone: zone}); return true;} catch {return false;}
}

function zoneLabel(zone: string) {
  try {
    const offset = new Intl.DateTimeFormat('ru-RU', {timeZone: zone, timeZoneName: 'shortOffset'}).formatToParts(new Date()).find(p => p.type === 'timeZoneName')?.value || '';
    return `${zone.replace(/_/g, ' ').split('/').pop()} · ${offset.replace('GMT', 'UTC')}`;
  } catch {return zone;}
}

export function SettingsPage({settings, preferences, prefsBusy, busy, syncLabel, exportJob, onSaveLearning, onPreference, onExport, onCheckExport, onLogout}: {
  settings?: LearningSettings | null;
  preferences?: CharacterPreferencesData['preferences'] | null;
  prefsBusy: boolean;
  busy: boolean;
  syncLabel: string;
  exportJob?: ExportJob | null;
  onSaveLearning: (patch: LearningSettingsPatch) => Promise<void>;
  onPreference: (key: string, value: boolean) => void;
  onExport: () => void;
  onCheckExport: () => void;
  onLogout: () => void;
}) {
  const [saved, setSaved] = useState('');
  const [customZone, setCustomZone] = useState('');
  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zone = settings?.timezone || browserZone;
  const zones = [...new Set([zone, browserZone, ...COMMON_ZONES])];
  const newCount = settings?.daily_new_count ?? settings?.daily_count ?? 3;
  const reviewCap = settings?.daily_review_cap ?? 3;

  async function save(patch: LearningSettingsPatch, what: string) {
    setSaved('');
    await onSaveLearning(patch);
    setSaved(what);
  }

  return <div className="settings-page">
    <section className="sheet settings-head">
      <SheetHead
        seal="settings"
        brow="✦ Настройки"
        title="Стол и распорядок"
        sub={<p>Каждый выбор сохраняется сразу. {saved && <span className="settings-saved" role="status">Сохранено: {saved}</span>}</p>}
      />
    </section>

    <section className="v8-panel settings-sheet" aria-labelledby="settings-plan">
      <div className="v8-panel-head"><h2 id="settings-plan">План дня</h2><span>Действует со следующего плана</span></div>
      {settings ? <>
        <ChoiceButtons label="Новых задач в день" value={String(newCount)} onChange={v => void save({daily_count: Number(v), daily_new_count: Number(v)}, 'новых задач в день')}
          options={[1, 2, 3, 4, 5].map(n => ({value: String(n), label: String(n), disabled: busy}))}/>
        <ChoiceButtons label="Лимит повторений в плане" value={String(reviewCap)} onChange={v => void save({daily_review_cap: Number(v)}, 'лимит повторений')}
          options={[0, 1, 2, 3, 5, 8].map(n => ({value: String(n), label: String(n), disabled: busy}))}/>
        <p className="settings-note">Сегодняшний план не меняется. Чтобы применить новые числа сейчас, пересоберите план на «Сегодня».</p>
      </> : <p className="settings-note">Планировщик временно недоступен.</p>}
    </section>

    <section className="v8-panel settings-sheet" aria-labelledby="settings-focus">
      <div className="v8-panel-head"><h2 id="settings-focus">Время в фокусе</h2><span>Шкала «04 В фокусе»</span></div>
      {settings ? <ChoiceButtons label="Норма в неделю" value={String(focusNormOf(settings))} onChange={v => void save({weekly_focus_hours: Number(v)}, 'норма времени')}
        options={FOCUS_NORM_OPTIONS.map(h => ({value: String(h), label: `${h} ч`, disabled: busy}))}/> : <p className="settings-note">Планировщик временно недоступен.</p>}
      <p className="settings-note">Считается решение задач и чтение теории на Столе. Время идёт, только пока вкладка открыта и окно активно. Тишина без мыши, клавиш и прокрутки засчитывается до 5 минут: экран формул можно читать не двигаясь. Если тишина длиннее, весь её хвост отбрасывается.</p>
    </section>

    <section className="v8-panel settings-sheet" aria-labelledby="settings-zone">
      <div className="v8-panel-head"><h2 id="settings-zone">Учебный часовой пояс</h2><span>Граница учебного дня</span></div>
      {settings ? <>
        <ChoiceButtons label="Пояс" value={zone} onChange={v => void save({timezone: v}, 'часовой пояс')}
          options={zones.map(z => ({value: z, label: <>{zoneLabel(z)}{z === browserZone && <small className="settings-chip-note"> · этот компьютер</small>}</>, disabled: busy}))}/>
        <form className="settings-zone-custom" onSubmit={event => {event.preventDefault(); const value = customZone.trim(); if (validZone(value)) {void save({timezone: value}, 'часовой пояс'); setCustomZone('');}}}>
          <label>Другой пояс (IANA, например Asia/Tbilisi)<input value={customZone} onChange={event => setCustomZone(event.target.value)} placeholder="Регион/Город" aria-invalid={!!customZone.trim() && !validZone(customZone.trim())}/></label>
          <button type="submit" className="v8-secondary" disabled={busy || !customZone.trim() || !validZone(customZone.trim())}>Установить</button>
        </form>
      </> : <p className="settings-note">Планировщик временно недоступен.</p>}
    </section>

    <section className="v8-panel settings-sheet" aria-labelledby="settings-ui">
      <div className="v8-panel-head"><h2 id="settings-ui">Интерфейс</h2></div>
      <SheetWidthSetting/>
      <ScreenSwitchSetting/>
      {preferences ? <>
        <ChoiceButtons label="Герой на «Сегодня» и в итогах" value={preferences.rpg_visible === false ? 'off' : 'on'} onChange={v => onPreference('rpg_visible', v === 'on')}
          options={[{value: 'on', label: 'Показывать', disabled: prefsBusy}, {value: 'off', label: 'Скрыть', disabled: prefsBusy}]}/>
        <ChoiceButtons label="Режим фокуса" value={preferences.focus_mode ? 'on' : 'off'} onChange={v => onPreference('focus_mode', v === 'on')}
          options={[{value: 'off', label: 'Выключен', disabled: prefsBusy}, {value: 'on', label: 'Без декора и героя', disabled: prefsBusy}]}/>
      </> : <p className="settings-note">Настройки героя загружаются…</p>}
    </section>

    <ReaderTouchSetting/>

    <LifeSettingsSection/>

    <section className="v8-panel settings-sheet" aria-labelledby="settings-data">
      <div className="v8-panel-head"><h2 id="settings-data">Данные</h2><span>{syncLabel}</span></div>
      <div className="settings-row">
        <p className="settings-note">Полная выгрузка попыток, ошибок и плана в JSON.</p>
        {!exportJob ? <button type="button" className="v8-secondary" disabled={busy} onClick={onExport}>Подготовить выгрузку</button>
          : <button type="button" className="v8-secondary" disabled={busy} onClick={onCheckExport}>{exportJob.status === 'ready' ? 'Скачать JSON' : 'Проверить готовность'}</button>}
      </div>
      {exportJob && exportJob.status !== 'ready' && <p className="settings-note">Выгрузка {exportJob.status === 'queued' ? 'в очереди' : 'готовится'}.</p>}
    </section>

    <section className="v8-panel settings-sheet" aria-labelledby="settings-account">
      <div className="v8-panel-head"><h2 id="settings-account">Сеанс</h2></div>
      <div className="settings-row">
        <p className="settings-note">Черновик текущей попытки сохранён на сервере.</p>
        <button type="button" className="v8-secondary" disabled={busy} onClick={onLogout}>Выйти</button>
      </div>
    </section>
  </div>;
}

/** Чтение на телефоне: касание по центру текста прячет панели всегда, края листают разделы — если не выключено. */
function ReaderTouchSetting() {
  const zones = useReaderTapZones();
  return <section className="v8-panel settings-sheet" aria-labelledby="settings-reading">
    <div className="v8-panel-head"><h2 id="settings-reading">Чтение</h2><span>На телефоне</span></div>
    <ChoiceButtons label="Касание у края страницы" value={zones ? 'turn' : 'chrome'} onChange={v => setReaderTapZones(v === 'turn')}
      options={[{value: 'turn', label: 'Листает разделы'}, {value: 'chrome', label: 'Только панели'}]}/>
    <p className="settings-note">{zones
      ? 'Касание у левого или правого края текста открывает предыдущий или следующий раздел, по центру — убирает и возвращает верхнюю и нижнюю панели.'
      : 'Касание в любом месте текста убирает и возвращает верхнюю и нижнюю панели; разделы листаются стрелками и номерами над текстом.'} Сохраняется на этом устройстве.</p>
  </section>;
}

/** Вариант и темп хранятся в браузере, применяются со следующего перехода. */
function ScreenSwitchSetting() {
  const variant = useSyncExternalStore(subscribeSwitchVariant, switchVariant, switchVariant);
  const [morph, setMorph] = useState(switchMorphMs);
  const [ink, setInk] = useState(switchInkMs);
  return <div className="settings-switch">
    <ChoiceButtons label="Смена экрана" value={variant} onChange={v => setSwitchVariant(v as SwitchVariant)}
      options={SWITCH_VARIANTS.map(x => ({value: x.value, label: x.label}))}/>
    <p className="settings-note">{SWITCH_VARIANTS.find(x => x.value === variant)?.note} Вкладки Стола «Задача / Теория» тоже переключаются с переходом.</p>
      <MsSlider label="Перетекание листа" spec={SWITCH_MORPH} value={morph} onChange={ms => {setSwitchMorphMs(ms); setMorph(ms);}}
        note={variant !== 'sheet-ink' ? 'Задаёт темп ухода старого листа. На Столе смена вкладок занимает на 20 % меньше времени.' : 'Задаёт темп ухода старого экрана и перетекания контура в «Туши».'}/>
      <MsSlider label="Проявление текста" spec={SWITCH_INK} value={ink} onChange={ms => {setSwitchInkMs(ms); setInk(ms);}}
        note={variant === 'sheet-ember' ? 'Заголовок сохраняет янтарный оттенок, пока проступает текст, и затем плавно остывает.' : 'Задаёт темп появления содержимого нового листа.'}/>
  </div>;
}

/** Ползунок длительности в мс; двойной клик возвращает значение по умолчанию. */
function MsSlider({label, spec, value, note, onChange}: {label: string; spec: {min: number; max: number; step: number; defaultValue: number}; value: number; note: string; onChange: (ms: number) => void}) {
  return <label className="settings-ms" onDoubleClick={() => onChange(spec.defaultValue)}>
    <span className="settings-width-label">{label}</span>
    <span className="settings-ms-row">
      <input type="range" min={spec.min} max={spec.max} step={spec.step} value={value} aria-label={label}
        style={{'--p': `${((value - spec.min) / (spec.max - spec.min)) * 100}%`} as CSSProperties}
        onChange={e => onChange(Number(e.currentTarget.value))}/>
      <output>{value} мс</output>
    </span>
    <span className="settings-note">{note} По умолчанию {spec.defaultValue} мс — двойной клик.</span>
  </label>;
}

/** Ширина листа — одна на все экраны; тот же слайдер стоит на верхней панели Стола. */
function SheetWidthSetting() {
  const width = useLayoutWidth(PRACTICE_WIDTH);
  const auto = useSheetWidth(PRACTICE_WIDTH.defaultValue);
  return <div className="settings-width">
    <span className="settings-width-label">Ширина листа</span>
    <WidthSlider label="Ширина листа" className="settings-width-control" value={width.isCustom ? width.value : auto}
      min={PRACTICE_WIDTH.min} max={PRACTICE_WIDTH.max} step={PRACTICE_WIDTH.step} defaultValue={auto}
      isCustom={width.isCustom} onChange={width.setValue} onReset={width.reset}/>
    <p className="settings-note">Одна ширина для всех экранов: «Сегодня», Стол, Библиотека, Разбор. По умолчанию лист растёт вместе с окном до 1360 px; двойной клик по слайдеру возвращает его.</p>
  </div>;
}
