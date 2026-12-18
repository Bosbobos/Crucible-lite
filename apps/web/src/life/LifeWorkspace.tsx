import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {Route} from '../BrowserNavigation';
import {
  createLifeBookmark,
  createLifeFeeling,
  createLifeTag,
  deleteLifeBookmark,
  deleteLifePhoto,
  fetchLifeBootstrap,
  fetchLifeDay,
  fetchLifeRetrospective,
  fetchSanctuary,
  saveLifeDay,
  sealLifeDay,
  updateLifeBookmark,
  updateLifeFeeling,
  updateLifePhoto,
  uploadLifePhoto,
} from './api';
import {
  ambientScalesForTimeOfDay,
  backgroundLayerOpacities,
  computeStageStyle,
  resolveDayVisual,
} from './dayVisual';
import {LifeDaySheet} from './LifeDaySheet';
import {keepsSanctHead, lifeScene, sheetContent} from './lifeMotion';
import {currentWorkMode, noteWorkMode, useWorkMode} from './privacy';
import {PinDialog} from './WorkMode';
import {useScreenMotion} from '../lib/motion/useScreenMotion';
import {LifeRetrospective} from './LifeRetrospective';
import {LifeSanctuary} from './LifeSanctuary';
import type {
  LifeBootstrap,
  LifeDay,
  LifeFeeling,
  LifeGlassMode,
  LifeRetrospectiveData,
  LifeSanctuaryData,
  LifeSettings,
  LifeTagDef,
  LifeTagType,
} from './types';
import './life.css';

type Props = {
  route: Route;
  onNavigate: (next: Route, replace?: boolean) => void;
};

function toSavePayload(day: LifeDay) {
  return {
    expected_revision: day.exists ? day.revision : 0,
    headline: day.headline,
    summary: day.summary,
    quote: day.quote,
    long_note: day.long_note,
    warmth: day.warmth,
    productivity: day.productivity,
    clarity: day.clarity,
    favorite: day.favorite,
    exclude_from_random: day.exclude_from_random,
    reflection_prompt_idx: day.reflection_prompt_idx,
    feeling_ids: day.feelings.map(f => f.id),
    tags: day.tags.map(t => ({
      tag_id: t.tag_id,
      rating: t.rating,
      num_value: t.num_value,
      duration_minutes: t.duration_minutes,
    })),
    events: day.events.map(e => ({
      ...(e.id ? {id: e.id} : {}),
      when_label: e.when_label,
      text: e.text,
    })),
  };
}

/**
 * Данные Жизни переживают уход на другие экраны (в памяти вкладки): повторный вход показывает их сразу и
 * обновляет в фоне — экран не «грузится» заново, и вместо полной сцены идёт короткая смена листа.
 * Режим «Работа» очищает кэш.
 */
const cache: {boot: LifeBootstrap | null; sanctuary: LifeSanctuaryData | null; days: Map<string, LifeDay>} = {
  boot: null, sanctuary: null, days: new Map(),
};
function clearCache() {
  cache.boot = null;
  cache.sanctuary = null;
  cache.days.clear();
}

export default function LifeWorkspace({route, onNavigate}: Props) {
  // Жизнь могли скрыть кнопкой «Работа» на другом экране: личное из памяти тогда не показываем
  if (currentWorkMode() !== false) clearCache();
  const [boot, setBoot] = useState<LifeBootstrap | null>(cache.boot);
  const [settings, setSettings] = useState<LifeSettings | null>(cache.boot?.settings || null);
  const [feelingsDict, setFeelingsDict] = useState<LifeFeeling[]>(cache.boot?.feelings || []);
  const [tagDefs, setTagDefs] = useState<LifeTagDef[]>(cache.boot?.tag_definitions || []);
  const [loadingBoot, setLoadingBoot] = useState(!cache.boot);
  const [bootError, setBootError] = useState<string | null>(null);

  const [sanctuary, setSanctuary] = useState<LifeSanctuaryData | null>(cache.sanctuary);
  const [loadingSanctuary, setLoadingSanctuary] = useState(false);

  const [day, setDay] = useState<LifeDay | null>(() =>
    route.lifeView === 'day' ? cache.days.get(route.lifeDate || cache.boot?.today_date || '') || null : null);
  const [loadingDay, setLoadingDay] = useState(false);
  const [dayMode, setDayMode] = useState<'edit' | 'read'>(route.lifeMode === 'read' ? 'read' : 'edit');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [retro, setRetro] = useState<LifeRetrospectiveData | null>(null);
  const [retroKey, setRetroKey] = useState<string | null>(null);
  const [loadingRetro, setLoadingRetro] = useState(false);
  /** Ошибка загрузки открываемого вида: показываем её на листе, а не бесконечное «Открываем…». */
  const [viewError, setViewError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [pinOpen, setPinOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const workMode = useWorkMode(false);

  const dayRef = useRef<LifeDay | null>(null);
  dayRef.current = day;
  const dirtyRef = useRef(false);
  const autosaveTimer = useRef<number | null>(null);
  const saveChain = useRef<Promise<LifeDay | null>>(Promise.resolve(null));

  const subview = route.lifeView || 'sanctuary';
  /** Вид, который сейчас на экране: старый лист держится, пока у нового не пришли данные. */
  const [shownView, setShownView] = useState(subview);
  const switchingRef = useRef(false);
  const activeDayDate = route.lifeDate || boot?.today_date || new Date().toISOString().slice(0, 10);
  const retroPeriod = route.lifePeriod === 'month' ? 'month' : 'week';

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(cur => (cur === msg ? null : cur)), 2600);
  }, []);

  const loadBootstrap = useCallback(async () => {
    // уже есть данные прошлого входа — показываем их и обновляем молча
    if (!cache.boot) setLoadingBoot(true);
    setBootError(null);
    try {
      const data = await fetchLifeBootstrap();
      setBoot(data);
      cache.boot = data.work_mode ? null : data;
      noteWorkMode(Boolean(data.work_mode));
      if (data.work_mode) {
        clearCache();
        // личное скрыто: не держим в памяти ничего из уже открытого
        setSanctuary(null);
        setDay(null);
        setRetro(null);
      }
      if (!data.work_mode && data.settings) {
        setSettings(data.settings);
        setFeelingsDict(data.feelings || []);
        setTagDefs(data.tag_definitions || []);
      }
    } catch (e: any) {
      if (!cache.boot) setBootError(e?.message || 'Сервис Life временно недоступен');
    } finally {
      setLoadingBoot(false);
    }
  }, []);

  useEffect(() => {if (sanctuary && !boot?.work_mode) cache.sanctuary = sanctuary;}, [sanctuary, boot]);
  useEffect(() => {if (day && day.exists && !boot?.work_mode) cache.days.set(day.day_date, day);}, [day, boot]);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  // Режим «Работа» переключили кнопкой на верхней панели — перечитываем пространство
  useEffect(() => {
    if (workMode === null || !boot || Boolean(boot.work_mode) === workMode) return;
    void loadBootstrap();
  }, [workMode, boot, loadBootstrap]);

  // Загружаем Покои
  const refreshSanctuary = useCallback(async () => {
    if (!boot || boot.work_mode) return;
    setLoadingSanctuary(true);
    try {
      setSanctuary(await fetchSanctuary());
    } catch (e: any) {
      setViewError(e?.message || 'Не удалось открыть Покои');
    } finally {
      setLoadingSanctuary(false);
    }
  }, [boot]);

  useEffect(() => {
    if (boot && !boot.work_mode && subview === 'sanctuary') {
      void refreshSanctuary();
    }
  }, [boot, subview, refreshSanctuary]);

  // Загружаем Лист дня
  useEffect(() => {
    if (!boot || boot.work_mode || subview !== 'day') return;
    const ctrl = new AbortController();
    setLoadingDay(true);
    setSaveStatus('idle');
    setSaveError(null);
    dirtyRef.current = false;
    fetchLifeDay(activeDayDate, ctrl.signal)
      .then(loaded => {
        // показан день из кэша, и его уже начали править — свежая копия не затирает ввод (сохранение идёт своей командой)
        if (dirtyRef.current && dayRef.current?.day_date === loaded.day_date) return;
        setDay(loaded);
        if (route.lifeMode === 'read') setDayMode('read');
        else if (route.lifeMode === 'edit') setDayMode('edit');
        else setDayMode(loaded.sealed_at ? 'read' : 'edit');
      })
      .catch(e => {
        if (e?.name !== 'AbortError') setViewError(e?.message || 'Не удалось загрузить день');
      })
      .finally(() => setLoadingDay(false));
    return () => ctrl.abort();
  }, [boot, subview, activeDayDate, route.lifeMode, reloadTick]);

  // Загружаем Ретроспективу
  useEffect(() => {
    if (!boot || boot.work_mode || subview !== 'retro') return;
    const ctrl = new AbortController();
    setLoadingRetro(true);
    const key = `${retroPeriod}:${route.lifeDate || ''}`;
    fetchLifeRetrospective(retroPeriod, route.lifeDate, ctrl.signal)
      .then(data => {setRetro(data); setRetroKey(key);})
      .catch(e => {if (e?.name !== 'AbortError') setViewError(e?.message || 'Не удалось собрать обзор');})
      .finally(() => setLoadingRetro(false));
    return () => ctrl.abort();
  }, [boot, subview, retroPeriod, route.lifeDate]);

  // Надёжная последовательная запись дня (LIFE-02: защита от гонок и устаревших ответов)
  const flushSave = useCallback(async (): Promise<LifeDay | null> => {
    if (autosaveTimer.current) {
      window.clearTimeout(autosaveTimer.current);
      autosaveTimer.current = null;
    }
    const snapshot = dayRef.current;
    if (!snapshot || !dirtyRef.current) return snapshot;
    const targetDate = snapshot.day_date;
    dirtyRef.current = false;
    setSaveStatus('saving');
    setSaveError(null);

    const job = saveChain.current.then(async () => {
      try {
        const latest = dayRef.current && dayRef.current.day_date === targetDate ? dayRef.current : snapshot;
        const saved = await saveLifeDay(targetDate, toSavePayload(latest));
        if (dayRef.current?.day_date === targetDate) {
          // Сохраняем локальные несохранённые правки, если пользователь успел допечатать во время запроса.
          if (!dirtyRef.current) {
            setDay(saved);
            setSaveStatus('saved');
          } else {
            setDay(prev => (prev ? {...prev, exists: true, revision: saved.revision, sealed_at: saved.sealed_at} : saved));
          }
        }
        return saved;
      } catch (e: any) {
        dirtyRef.current = true;
        setSaveStatus('error');
        setSaveError(e?.message || 'Не удалось сохранить');
        return null;
      }
    });
    saveChain.current = job;
    return job;
  }, []);

  const handleChangeDay = useCallback((updater: (prev: LifeDay) => LifeDay) => {
    setDay(prev => (prev ? updater(prev) : prev));
    dirtyRef.current = true;
    setSaveStatus('saving');
    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    autosaveTimer.current = window.setTimeout(() => {
      void flushSave();
    }, 550);
  }, [flushSave]);

  const handleSealDay = useCallback(async () => {
    const flushed = await flushSave();
    const target = flushed || dayRef.current;
    if (!target) return;
    try {
      const sealed = await sealLifeDay(target.day_date, target.exists ? target.revision : null);
      setDay(sealed);
      setDayMode('read');
      setSaveStatus('saved');
      showToast('День запечатан в летописи');
    } catch (e: any) {
      setSaveStatus('error');
      setSaveError(e?.message || 'Не удалось запечатать день');
    }
  }, [flushSave, showToast]);

  const handleQuickMoment = useCallback(async () => {
    try {
      const created = await createLifeBookmark({source: 'web'});
      showToast(`Момент сохранён (${new Date(created.captured_at).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'})})`);
      if (subview === 'sanctuary') void refreshSanctuary();
      if (subview === 'day' && dayRef.current?.day_date === created.day_date) {
        setDay(prev => (prev ? {...prev, exists: true, bookmarks: [...prev.bookmarks, created]} : prev));
      }
    } catch (e: any) {
      showToast(e?.message || 'Не удалось сохранить момент');
    }
  }, [subview, refreshSanctuary, showToast]);

  const ambientScales = shownView === 'day' && day
    ? day
    : ambientScalesForTimeOfDay(boot?.time_of_day || 'day');
  const stageVis = resolveDayVisual(ambientScales);
  const bgOps = backgroundLayerOpacities(stageVis.weather);
  const glassMode: LifeGlassMode = settings?.glass_mode || 'clear';
  const baseOpacity = settings?.base_opacity ?? 32;
  const stageStyle = computeStageStyle(stageVis, glassMode, baseOpacity);

  // Анимация экрана — общий механизм (useScreenMotion): полная лунная сцена играет, пока экран грузится
  // (поверх чертежа), при смене экрана — короткая смена листа, внутри экрана (соседний день) — лёгкая сцена.
  const locked = Boolean(boot?.work_mode) || Boolean(bootError);
  const motionKey = locked
    ? null
    : subview === 'day'
      ? `life:day:${activeDayDate}`
      : subview === 'retro'
        ? `life:retro:${retroPeriod}:${route.lifeDate || ''}`
        : 'life:sanctuary';
  const dataReady = !loadingBoot && Boolean(boot) && (
    subview === 'day'
      ? Boolean(day) && !loadingDay && day?.day_date === activeDayDate
      : subview === 'retro'
        ? Boolean(retro) && !loadingRetro && retroKey === `${retroPeriod}:${route.lifeDate || ''}`
        : Boolean(sanctuary)
  );
  const viewKey = `${subview}:${activeDayDate}:${retroPeriod}:${route.lifeDate || ''}`;
  useEffect(() => {setViewError(null);}, [viewKey]);

  // Смена вида внутри Жизни: старый лист коротко гаснет, когда новый готов (или не загрузился), и новый проступает
  // (лёгкая сцена lifeScene). Фон остаётся на месте и плавно переезжает к своей арке.
  useLayoutEffect(() => {
    if (shownView === subview || switchingRef.current) return;
    if (!(dataReady || viewError || locked || loadingBoot)) return;
    const old = document.querySelector<HTMLElement>('.life-stage .life-sheet');
    if (!old || locked || loadingBoot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShownView(subview);
      return;
    }
    // гаснет только содержимое: стеклянная плашка остаётся, новый вид встанет в неё же
    switchingRef.current = true;
    const fades = sheetContent(old, keepsSanctHead(shownView, subview)).map(el => el.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(-4px)'}],
      {duration: 150, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards'}).finished);
    Promise.allSettled(fades).finally(() => {
      switchingRef.current = false;
      setShownView(subview);
    });
  });
  // данные не пришли за 1.5 с — показываем новый вид с его заглушкой, а не держим старый
  useEffect(() => {
    if (shownView === subview) return;
    const t = window.setTimeout(() => setShownView(subview), 1500);
    return () => window.clearTimeout(t);
  }, [shownView, subview]);

  useScreenMotion({key: motionKey, ready: dataReady && shownView === subview, policy: {kind: 'load'}, scene: lifeScene});

  return (
    <div className={`life-stage ${shownView !== 'day' ? 'show-right-arch' : ''}`} data-life-view={shownView} data-blueprint-through="" style={stageStyle}>
      <div className="life-bg-wrap" aria-hidden="true">
        <div className="life-bg-pin">
          <img className="life-bg-layer" src="/life/garden-01-dew.jpg" alt="" style={{opacity: bgOps.dew, zIndex: 1}} />
          <img className="life-bg-layer" src="/life/garden-02-warm.jpg" alt="" style={{opacity: bgOps.warm, zIndex: 2}} />
          <img className="life-bg-layer" src="/life/garden-04-mist.jpg" alt="" style={{opacity: bgOps.mist, zIndex: 3}} />
          <img className="life-bg-layer" src="/life/garden-03-night.jpg" alt="" style={{opacity: bgOps.night, zIndex: 4}} />
        </div>
      </div>

      <div className="life-glass-wrap">
        {loadingBoot ? (
          <section className="life-sheet life-liquid life-sheet-wait" aria-busy="true" aria-label="Загружаем пространство жизни" />
        ) : bootError ? (
          <section className="life-liquid life-locked-box">
            <h2 style={{fontFamily: 'var(--disp-font)', margin: 0, fontSize: '28px'}}>Покои временно недоступны</h2>
            <p className="life-sub">{bootError}</p>
            <button type="button" className="life-btn-main" onClick={() => void loadBootstrap()}>Повторить</button>
          </section>
        ) : boot?.work_mode ? (
          <section className="life-liquid life-locked-box">
            <h2 style={{fontFamily: 'var(--disp-font)', margin: 0, fontSize: '30px'}}>Личное пространство скрыто</h2>
            <p className="life-sub">Включён режим «Работа» — записи, фотографии и воспоминания не запрашиваются с сервера.</p>
            <button type="button" className="life-btn-main" onClick={() => setPinOpen(true)}>
              <span>Открыть по PIN</span>
            </button>
            <PinDialog open={pinOpen} onClose={() => setPinOpen(false)} />
          </section>
        ) : (
          <>
            {shownView === 'sanctuary' && (
              <LifeSanctuary
                data={sanctuary}
                loading={loadingSanctuary}
                reflectionPrompts={boot?.reflection_prompts || []}
                onOpenToday={readOnly => onNavigate({page: 'life', lifeView: 'day', lifeDate: boot?.today_date, lifeMode: readOnly ? 'read' : 'edit'})}
                onOpenDay={(dayDate, readOnly) => onNavigate({page: 'life', lifeView: 'day', lifeDate: dayDate, lifeMode: readOnly ? 'read' : 'edit'})}
                onOpenRetro={(period, anchor) => onNavigate({page: 'life', lifeView: 'retro', lifePeriod: period, lifeDate: anchor})}
                onQuickMoment={() => void handleQuickMoment()}
              />
            )}

            {shownView === 'day' && (
              !day ? (
                viewError ? (
                  <section className="life-liquid life-locked-box">
                    <p className="life-sub">{viewError}</p>
                    <button type="button" className="life-btn-main" onClick={() => {setViewError(null); setReloadTick(t => t + 1);}}>Повторить</button>
                  </section>
                ) : (
                  <section className="life-sheet life-liquid life-sheet-wait" aria-busy="true" aria-label="Открываем лист дня" />
                )
              ) : (
                <LifeDaySheet
                  day={day}
                  pending={day.day_date !== activeDayDate}
                  mode={dayMode}
                  feelingsDict={feelingsDict}
                  tagDefs={tagDefs}
                  palette={boot?.palette || []}
                  reflectionPrompts={boot?.reflection_prompts || []}
                  saveStatus={saveStatus}
                  saveError={saveError}
                  uploadingPhoto={uploadingPhoto}
                  dayBoundaryHour={settings?.day_boundary_hour ?? 5}
                  timezone={settings?.timezone || 'Europe/Moscow'}
                  onModeChange={m => {
                    if (m === 'read') void flushSave();
                    setDayMode(m);
                  }}
                  onChangeDay={handleChangeDay}
                  onRetrySave={() => void flushSave()}
                  onSeal={() => void handleSealDay()}
                  onNavigateDate={iso => {
                    void flushSave().then(() => onNavigate({page: 'life', lifeView: 'day', lifeDate: iso}));
                  }}
                  onBackSanctuary={() => {
                    void flushSave().then(() => onNavigate({page: 'life', lifeView: 'sanctuary'}));
                  }}
                  onCreateFeeling={async (label, color) => {
                    try {
                      const created = await createLifeFeeling(label, color);
                      setFeelingsDict(prev => (prev.some(x => x.id === created.id) ? prev : [...prev, created]));
                      return created;
                    } catch (e: any) {
                      showToast(e?.message || 'Не удалось создать чувство');
                      return null;
                    }
                  }}
                  onRecolorFeeling={async (feeling, color) => {
                    try {
                      const updated = await updateLifeFeeling(feeling.id, feeling.revision || 1, {color});
                      setFeelingsDict(prev => prev.map(f => (f.id === updated.id ? updated : f)));
                      setDay(prev => prev ? {...prev, feelings: prev.feelings.map(f => (f.id === updated.id ? updated : f))} : prev);
                    } catch (e: any) {
                      showToast(e?.message || 'Не удалось обновить цвет');
                    }
                  }}
                  onCreateTag={async (label, tagType: LifeTagType) => {
                    try {
                      const created = await createLifeTag(label, tagType);
                      setTagDefs(prev => (prev.some(x => x.id === created.id) ? prev : [...prev, created]));
                      return created;
                    } catch (e: any) {
                      showToast(e?.message || 'Не удалось создать тег');
                      return null;
                    }
                  }}
                  onLabelBookmark={async (id, label) => {
                    try {
                      const updated = await updateLifeBookmark(id, label);
                      setDay(prev => prev ? {...prev, bookmarks: prev.bookmarks.map(b => (b.id === id ? updated : b))} : prev);
                    } catch (e: any) {
                      showToast(e?.message || 'Не удалось подписать закладку');
                    }
                  }}
                  onDeleteBookmark={async id => {
                    try {
                      await deleteLifeBookmark(id);
                      setDay(prev => prev ? {...prev, bookmarks: prev.bookmarks.filter(b => b.id !== id)} : prev);
                    } catch (e: any) {
                      showToast(e?.message || 'Не удалось удалить закладку');
                    }
                  }}
                  onUploadPhoto={async file => {
                    if (!dayRef.current) return;
                    setUploadingPhoto(true);
                    try {
                      await flushSave();
                      const updated = await uploadLifePhoto(dayRef.current.day_date, file);
                      setDay(updated);
                      showToast('Фотография добавлена');
                    } catch (e: any) {
                      showToast(e?.message || 'Не удалось загрузить фото');
                    } finally {
                      setUploadingPhoto(false);
                    }
                  }}
                  onUpdatePhoto={async (photoId, patch) => {
                    try {
                      const updated = await updateLifePhoto(photoId, patch);
                      setDay(updated);
                    } catch (e: any) {
                      showToast(e?.message || 'Не удалось обновить фото');
                    }
                  }}
                  onDeletePhoto={async photoId => {
                    try {
                      const updated = await deleteLifePhoto(photoId);
                      setDay(updated);
                    } catch (e: any) {
                      showToast(e?.message || 'Не удалось удалить фото');
                    }
                  }}
                />
              )
            )}

            {shownView === 'retro' && (
              <LifeRetrospective
                data={retro}
                loading={loadingRetro}
                period={retroPeriod}
                onChangePeriod={(p, anchor) => onNavigate({page: 'life', lifeView: 'retro', lifePeriod: p, lifeDate: anchor})}
                onShiftPeriod={anchor => onNavigate({page: 'life', lifeView: 'retro', lifePeriod: retroPeriod, lifeDate: anchor})}
                onOpenDay={(dayDate, readOnly) => onNavigate({page: 'life', lifeView: 'day', lifeDate: dayDate, lifeMode: readOnly ? 'read' : 'edit'})}
                onBack={() => onNavigate({page: 'life', lifeView: 'sanctuary'})}
                onMoment={() => void handleQuickMoment()}
                onOpenToday={readOnly => onNavigate({page: 'life', lifeView: 'day', lifeDate: boot?.today_date, lifeMode: readOnly ? 'read' : 'edit'})}
                sanctuary={sanctuary}
              />
            )}
          </>
        )}
      </div>

      {toast && (
        <div key={toast} role="status" className="life-toast">
          {toast}
        </div>
      )}
    </div>
  );
}
