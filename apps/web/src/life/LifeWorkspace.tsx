import {useCallback, useEffect, useRef, useState} from 'react';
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
  setLifePrivacy,
  updateLifeBookmark,
  updateLifeFeeling,
  updateLifePhoto,
  updateLifeSettings,
  uploadLifePhoto,
} from './api';
import {
  ambientScalesForTimeOfDay,
  backgroundLayerOpacities,
  computeStageStyle,
  resolveDayVisual,
} from './dayVisual';
import {LifeDaySheet} from './LifeDaySheet';
import {runLifeMotion} from './lifeMotion';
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

export default function LifeWorkspace({route, onNavigate}: Props) {
  const [boot, setBoot] = useState<LifeBootstrap | null>(null);
  const [settings, setSettings] = useState<LifeSettings | null>(null);
  const [feelingsDict, setFeelingsDict] = useState<LifeFeeling[]>([]);
  const [tagDefs, setTagDefs] = useState<LifeTagDef[]>([]);
  const [loadingBoot, setLoadingBoot] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);

  const [sanctuary, setSanctuary] = useState<LifeSanctuaryData | null>(null);
  const [loadingSanctuary, setLoadingSanctuary] = useState(false);

  const [day, setDay] = useState<LifeDay | null>(null);
  const [loadingDay, setLoadingDay] = useState(false);
  const [dayMode, setDayMode] = useState<'edit' | 'read'>(route.lifeMode === 'read' ? 'read' : 'edit');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [retro, setRetro] = useState<LifeRetrospectiveData | null>(null);
  const [loadingRetro, setLoadingRetro] = useState(false);

  const [opticsOpen, setOpticsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const dayRef = useRef<LifeDay | null>(null);
  dayRef.current = day;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lastMotionKey = useRef<string | null>(null);
  const dirtyRef = useRef(false);
  const autosaveTimer = useRef<number | null>(null);
  const saveChain = useRef<Promise<LifeDay | null>>(Promise.resolve(null));
  const settingsTimer = useRef<number | null>(null);

  const subview = route.lifeView || 'sanctuary';
  const activeDayDate = route.lifeDate || boot?.today_date || new Date().toISOString().slice(0, 10);
  const retroPeriod = route.lifePeriod === 'month' ? 'month' : 'week';

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(cur => (cur === msg ? null : cur)), 2600);
  }, []);

  const loadBootstrap = useCallback(async () => {
    setLoadingBoot(true);
    setBootError(null);
    try {
      const data = await fetchLifeBootstrap();
      setBoot(data);
      if (!data.work_mode && data.settings) {
        setSettings(data.settings);
        setFeelingsDict(data.feelings || []);
        setTagDefs(data.tag_definitions || []);
      }
    } catch (e: any) {
      setBootError(e?.message || 'Сервис Life временно недоступен');
    } finally {
      setLoadingBoot(false);
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  // Загружаем Покои
  const refreshSanctuary = useCallback(async () => {
    if (!boot || boot.work_mode) return;
    setLoadingSanctuary(true);
    try {
      setSanctuary(await fetchSanctuary());
    } catch { /* ignore */ } finally {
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
        setDay(loaded);
        if (route.lifeMode === 'read') setDayMode('read');
        else if (route.lifeMode === 'edit') setDayMode('edit');
        else setDayMode(loaded.sealed_at ? 'read' : 'edit');
      })
      .catch(e => {
        if (e?.name !== 'AbortError') setSaveError(e?.message || 'Не удалось загрузить день');
      })
      .finally(() => setLoadingDay(false));
    return () => ctrl.abort();
  }, [boot, subview, activeDayDate, route.lifeMode]);

  // Загружаем Ретроспективу
  useEffect(() => {
    if (!boot || boot.work_mode || subview !== 'retro') return;
    const ctrl = new AbortController();
    setLoadingRetro(true);
    fetchLifeRetrospective(retroPeriod, route.lifeDate, ctrl.signal)
      .then(setRetro)
      .catch(() => {})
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

  const handlePersistSettings = useCallback((patch: {glass_mode?: LifeGlassMode; base_opacity?: number}) => {
    setSettings(prev => (prev ? {...prev, ...patch} : prev));
    if (settingsTimer.current) window.clearTimeout(settingsTimer.current);
    settingsTimer.current = window.setTimeout(() => {
      setSettings(cur => {
        if (!cur) return cur;
        void updateLifeSettings({
          expected_revision: cur.revision,
          glass_mode: cur.glass_mode,
          base_opacity: cur.base_opacity,
        })
          .then(updated => setSettings(updated))
          .catch(() => {});
        return cur;
      });
    }, 350);
  }, []);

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

  const handleTogglePrivacy = useCallback(async (lock: boolean) => {
    try {
      await setLifePrivacy(lock);
      await loadBootstrap();
    } catch (e: any) {
      showToast(e?.message || 'Не удалось изменить режим приватности');
    }
  }, [loadBootstrap, showToast]);

  const ambientScales = subview === 'day' && day
    ? day
    : ambientScalesForTimeOfDay(boot?.time_of_day || 'day');
  const stageVis = resolveDayVisual(ambientScales);
  const bgOps = backgroundLayerOpacities(stageVis.weather);
  const glassMode: LifeGlassMode = settings?.glass_mode || 'clear';
  const baseOpacity = settings?.base_opacity ?? 32;
  const stageStyle = computeStageStyle(stageVis, glassMode, baseOpacity);

  // Анимация входа «Тление» для экранов Жизни (Покои, Лист дня, Ретроспектива)
  const motionKey = !boot || boot.work_mode || loadingBoot
    ? null
    : subview === 'sanctuary' && sanctuary && !loadingSanctuary
      ? 'sanctuary'
      : subview === 'day' && day && !loadingDay
        ? `day:${day.day_date}`
        : subview === 'retro' && retro && !loadingRetro
          ? `retro:${retroPeriod}:${retro.start}`
          : null;

  useEffect(() => {
    if (!motionKey || lastMotionKey.current === motionKey) return;
    lastMotionKey.current = motionKey;
    let cleanup = () => {};
    const raf = window.requestAnimationFrame(() => {
      cleanup = runLifeMotion(subview, stageRef.current);
    });
    return () => {
      window.cancelAnimationFrame(raf);
      cleanup();
    };
  }, [motionKey, subview]);

  return (
    <div ref={stageRef} className={`life-stage ${subview !== 'day' ? 'show-right-arch' : ''}`} style={stageStyle}>
      <div className="life-bg-wrap" aria-hidden="true">
        <img className="life-bg-layer" src="/life/garden-01-dew.jpg" alt="" style={{opacity: bgOps.dew, zIndex: 1}} />
        <img className="life-bg-layer" src="/life/garden-02-warm.jpg" alt="" style={{opacity: bgOps.warm, zIndex: 2}} />
        <img className="life-bg-layer" src="/life/garden-04-mist.jpg" alt="" style={{opacity: bgOps.mist, zIndex: 3}} />
        <img className="life-bg-layer" src="/life/garden-03-night.jpg" alt="" style={{opacity: bgOps.night, zIndex: 4}} />
      </div>

      <div className="life-glass-wrap">
        {loadingBoot ? (
          <section className="life-liquid life-locked-box">
            <h2 style={{fontFamily: 'var(--disp-font)', margin: 0, fontSize: '28px'}}>Покои</h2>
            <p className="life-sub">Загружаем пространство жизни…</p>
          </section>
        ) : bootError ? (
          <section className="life-liquid life-locked-box">
            <h2 style={{fontFamily: 'var(--disp-font)', margin: 0, fontSize: '28px'}}>Покои временно недоступны</h2>
            <p className="life-sub">{bootError}</p>
            <button type="button" className="life-btn-main" onClick={() => void loadBootstrap()}>Повторить</button>
          </section>
        ) : boot?.work_mode ? (
          <section className="life-liquid life-locked-box">
            <h2 style={{fontFamily: 'var(--disp-font)', margin: 0, fontSize: '30px'}}>Личное пространство скрыто</h2>
            <p className="life-sub">Включён Work Mode — записи, фотографии и воспоминания не запрашиваются с сервера.</p>
            <button type="button" className="life-btn-main" onClick={() => void handleTogglePrivacy(false)}>
              <span>Открыть Покои</span>
            </button>
          </section>
        ) : (
          <>
            {opticsOpen && settings && (
              <div className="life-optics-bar" style={{marginBottom: '8px', borderRadius: '12px'}}>
                <span>Стекло:</span>
                <button
                  type="button"
                  className={`life-tie-btn ${glassMode === 'clear' ? 'on' : ''}`}
                  onClick={() => handlePersistSettings({glass_mode: 'clear', base_opacity: 32})}
                >
                  Clear
                </button>
                <button
                  type="button"
                  className={`life-tie-btn ${glassMode === 'tinted' ? 'on' : ''}`}
                  onClick={() => handlePersistSettings({glass_mode: 'tinted', base_opacity: 62})}
                >
                  Tinted
                </button>
                <label style={{display: 'inline-flex', alignItems: 'center', gap: '8px'}}>
                  <span>База плотности</span>
                  <input
                    type="range"
                    min={0}
                    max={86}
                    value={baseOpacity}
                    onChange={e => handlePersistSettings({base_opacity: Number(e.target.value)})}
                  />
                  <span className="num" style={{color: 'var(--metal-hi)', fontWeight: 600}}>{baseOpacity}%</span>
                </label>
                <button type="button" className="life-soft-act" style={{marginLeft: 'auto'}} onClick={() => setOpticsOpen(false)}>
                  Готово
                </button>
              </div>
            )}

            {subview === 'sanctuary' && (
              <LifeSanctuary
                data={sanctuary}
                loading={loadingSanctuary}
                reflectionPrompts={boot?.reflection_prompts || []}
                onOpenToday={readOnly => onNavigate({page: 'life', lifeView: 'day', lifeDate: boot?.today_date, lifeMode: readOnly ? 'read' : 'edit'})}
                onOpenDay={(dayDate, readOnly) => onNavigate({page: 'life', lifeView: 'day', lifeDate: dayDate, lifeMode: readOnly ? 'read' : 'edit'})}
                onOpenRetro={(period, anchor) => onNavigate({page: 'life', lifeView: 'retro', lifePeriod: period, lifeDate: anchor})}
                onQuickMoment={() => void handleQuickMoment()}
                onOpenOptics={() => setOpticsOpen(v => !v)}
                opticsOpen={opticsOpen}
                onLockWorkMode={() => void handleTogglePrivacy(true)}
              />
            )}

            {subview === 'day' && (
              loadingDay || !day ? (
                <section className="life-liquid life-locked-box">
                  <p className="life-sub">Открываем лист дня…</p>
                </section>
              ) : (
                <LifeDaySheet
                  day={day}
                  mode={dayMode}
                  feelingsDict={feelingsDict}
                  tagDefs={tagDefs}
                  palette={boot?.palette || []}
                  reflectionPrompts={boot?.reflection_prompts || []}
                  saveStatus={saveStatus}
                  saveError={saveError}
                  uploadingPhoto={uploadingPhoto}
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
                  onOpenOptics={() => setOpticsOpen(v => !v)}
                  opticsOpen={opticsOpen}
                />
              )
            )}

            {subview === 'retro' && (
              <LifeRetrospective
                data={retro}
                loading={loadingRetro}
                period={retroPeriod}
                onChangePeriod={(p, anchor) => onNavigate({page: 'life', lifeView: 'retro', lifePeriod: p, lifeDate: anchor})}
                onShiftPeriod={anchor => onNavigate({page: 'life', lifeView: 'retro', lifePeriod: retroPeriod, lifeDate: anchor})}
                onOpenDay={(dayDate, readOnly) => onNavigate({page: 'life', lifeView: 'day', lifeDate: dayDate, lifeMode: readOnly ? 'read' : 'edit'})}
                onBack={() => onNavigate({page: 'life', lifeView: 'sanctuary'})}
              />
            )}
          </>
        )}
      </div>

      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '22px',
            zIndex: 60,
            padding: '8px 14px',
            borderRadius: '99px',
            background: 'rgba(14, 24, 32, .88)',
            color: '#FFF6DC',
            fontSize: '12.5px',
            boxShadow: '0 8px 24px rgba(0,0,0,.35), inset 0 0 0 1px rgba(244,220,160,.45)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
