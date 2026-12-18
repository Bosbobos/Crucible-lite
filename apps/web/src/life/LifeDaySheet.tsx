import {useEffect, useRef, useState} from 'react';
import type {CSSProperties} from 'react';
import {
  formatDuration,
  parseIsoParts,
  pluralBookmarksRu,
  resolveDayVisual,
  shiftIsoDate,
} from './dayVisual';
import {RefreshIcon} from './icons';
import type {LifeDay, LifeDayTag, LifeFeeling, LifeTagDef, LifeTagType} from './types';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

type Props = {
  day: LifeDay;
  mode: 'edit' | 'read';
  feelingsDict: LifeFeeling[];
  tagDefs: LifeTagDef[];
  palette: string[];
  reflectionPrompts: string[];
  saveStatus: SaveStatus;
  saveError: string | null;
  uploadingPhoto: boolean;
  /** Идёт загрузка соседнего дня: лист ещё старый, приглушён и не принимает ввод. */
  pending?: boolean;
  /** Граница личного дня и пояс из настроек Жизни: по ним стоят закладки на дуге. */
  dayBoundaryHour: number;
  timezone: string;
  onModeChange: (mode: 'edit' | 'read') => void;
  onChangeDay: (updater: (prev: LifeDay) => LifeDay) => void;
  onRetrySave: () => void;
  onSeal: () => void;
  onNavigateDate: (isoDate: string) => void;
  onBackSanctuary: () => void;
  onCreateFeeling: (label: string, color: string) => Promise<LifeFeeling | null>;
  onRecolorFeeling: (feeling: LifeFeeling, color: string) => Promise<void>;
  onCreateTag: (label: string, tagType: LifeTagType) => Promise<LifeTagDef | null>;
  onLabelBookmark: (id: string, label: string) => Promise<void>;
  onDeleteBookmark: (id: string) => Promise<void>;
  onUploadPhoto: (file: File) => Promise<void>;
  onUpdatePhoto: (photoId: string, patch: {caption?: string; is_cover?: boolean}) => Promise<void>;
  onDeletePhoto: (photoId: string) => Promise<void>;
};

const SCALES_META = [
  {key: 'warmth' as const, name: 'Тепло дня', ch: 'ночь ↔ солнце', labels: ['ночь и дождь', 'прохладный туман', 'свежий день', 'золотой час']},
  {key: 'productivity' as const, name: 'Продуктивность', ch: 'мягко ↔ строй', labels: ['день отдыха', 'лёгкий шаг', 'собранно', 'сильный прорыв']},
  {key: 'clarity' as const, name: 'Ясность', ch: 'матово ↔ хрусталь', labels: ['лёгкая дымка', 'мягкое стекло', 'чистое стекло', 'горный хрусталь']},
];

function arcY(t: number) {
  const u = 1 - t;
  return u * u * 32 + 2 * u * t * 18 + t * t * 32;
}

/** Место закладки на дуге дня: часы и минуты — в поясе владельца, отсчёт — от границы личного дня. */
function bookmarkArcPos(capturedIso: string, boundaryHour: number, timezone: string): {t: number; timeText: string} {
  const dt = new Date(capturedIso);
  let hh = dt.getHours();
  let mm = dt.getMinutes();
  try {
    const parts = new Intl.DateTimeFormat('ru-RU', {timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(dt);
    hh = Number(parts.find(p => p.type === 'hour')?.value ?? hh);
    mm = Number(parts.find(p => p.type === 'minute')?.value ?? mm);
  } catch { /* неизвестный пояс — время браузера */ }
  const minsSinceBoundary = (((hh - boundaryHour + 24) % 24) * 60 + mm);
  const t = Math.max(0.08, Math.min(0.92, minsSinceBoundary / (24 * 60)));
  return {t, timeText: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`};
}

export function LifeDaySheet({
  day,
  mode,
  feelingsDict,
  tagDefs,
  palette,
  reflectionPrompts,
  saveStatus,
  saveError,
  uploadingPhoto,
  pending = false,
  dayBoundaryHour,
  timezone,
  onModeChange,
  onChangeDay,
  onRetrySave,
  onSeal,
  onNavigateDate,
  onBackSanctuary,
  onCreateFeeling,
  onRecolorFeeling,
  onCreateTag,
  onLabelBookmark,
  onDeleteBookmark,
  onUploadPhoto,
  onUpdatePhoto,
  onDeletePhoto,
}: Props) {
  const isRead = mode === 'read';
  const boundaryText = `${String(dayBoundaryHour).padStart(2, '0')}:00`;
  const arcPos = (iso: string) => bookmarkArcPos(iso, dayBoundaryHour, timezone);
  const vis = resolveDayVisual(day);
  const parts = parseIsoParts(day.day_date);

  const [dateJumpOpen, setDateJumpOpen] = useState(false);
  const [openExtra, setOpenExtra] = useState<'quote' | 'long' | 'events' | null>(null);
  const [feelPaletteOpen, setFeelPaletteOpen] = useState(false);
  const [feelColorTargetId, setFeelColorTargetId] = useState<string>('');
  const [newFeelText, setNewFeelText] = useState('');
  const [newFeelColor, setNewFeelColor] = useState(palette[3] || '#3F8568');
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [newTagText, setNewTagText] = useState('');
  const [newTagType, setNewTagType] = useState<LifeTagType>('fact');
  const [newEvWhen, setNewEvWhen] = useState('');
  const [newEvText, setNewEvText] = useState('');
  const [activeBmIdx, setActiveBmIdx] = useState(0);
  const [bmDraftLabel, setBmDraftLabel] = useState('');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [photoCapDraft, setPhotoCapDraft] = useState('');

  const summaryRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = summaryRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(52, el.scrollHeight)}px`;
  }, [day.summary, mode, day.photos.length]);

  const currentPhoto = day.photos[Math.min(activePhotoIdx, Math.max(0, day.photos.length - 1))] || null;
  useEffect(() => {
    setPhotoCapDraft(currentPhoto?.caption || '');
  }, [currentPhoto?.id, currentPhoto?.caption]);

  const activeBm = day.bookmarks[Math.min(activeBmIdx, Math.max(0, day.bookmarks.length - 1))] || null;
  useEffect(() => {
    setBmDraftLabel(activeBm?.label || '');
  }, [activeBm?.id, activeBm?.label]);

  const photoFmtClass = !currentPhoto
    ? 'fmt-none'
    : currentPhoto.width > currentPhoto.height * 1.12
      ? 'fmt-landscape'
      : 'fmt-portrait';

  const selectedFeelingIds = new Set(day.feelings.map(f => f.id));
  const tagMap = new Map(day.tags.map(t => [t.tag_id, t]));
  const editingDef = editingTagId ? tagDefs.find(t => t.id === editingTagId) || null : null;
  const editingTag = editingTagId ? tagMap.get(editingTagId) || null : null;

  const promptText = reflectionPrompts.length
    ? reflectionPrompts[day.reflection_prompt_idx % reflectionPrompts.length]
    : '';

  function toggleFeeling(f: LifeFeeling) {
    if (isRead) return;
    onChangeDay(prev => {
      const exists = prev.feelings.some(x => x.id === f.id);
      return {
        ...prev,
        feelings: exists ? prev.feelings.filter(x => x.id !== f.id) : [...prev.feelings, f],
      };
    });
  }

  /** Клик по тегу всегда включает или выключает его — одинаково для всех типов. Новый тег со значением сразу открывает редактор. */
  function toggleTag(def: LifeTagDef) {
    if (isRead) return;
    if (tagMap.has(def.id)) {
      removeTag(def.id);
      return;
    }
    const initial: LifeDayTag = {
      tag_id: def.id,
      label: def.label,
      tag_type: def.tag_type,
      unit: def.unit,
      rating: def.tag_type === 'scale' ? 2 : null,
      num_value: def.tag_type === 'number' ? 0 : null,
      duration_minutes: def.tag_type === 'duration' ? 450 : null,
    };
    onChangeDay(prev => (prev.tags.some(t => t.tag_id === def.id) ? prev : {...prev, tags: [...prev.tags, initial]}));
    setEditingTagId(def.tag_type === 'fact' ? null : def.id);
  }

  function patchTagValue(tagId: string, patch: Partial<LifeDayTag>) {
    onChangeDay(prev => ({
      ...prev,
      tags: prev.tags.map(t => (t.tag_id === tagId ? {...t, ...patch} : t)),
    }));
  }

  function removeTag(tagId: string) {
    onChangeDay(prev => ({...prev, tags: prev.tags.filter(t => t.tag_id !== tagId)}));
    setEditingTagId(cur => (cur === tagId ? null : cur));
  }

  /** Значение включённого тега для отдельного сегмента чипа; у факта значения нет. */
  function tagValue(def: LifeTagDef, entry?: LifeDayTag): string | null {
    if (!entry || def.tag_type === 'fact') return null;
    if (def.tag_type === 'fact_rating') return entry.rating !== null ? `${entry.rating}/3` : 'оценить';
    if (def.tag_type === 'scale') return entry.rating !== null ? `${entry.rating}/3` : 'оценить';
    if (def.tag_type === 'number') return `${entry.num_value ?? 0}${def.unit ? ' ' + def.unit : ''}`;
    if (def.tag_type === 'duration') return formatDuration(entry.duration_minutes);
    return null;
  }

  const targetFeelForColor = feelingsDict.find(f => f.id === feelColorTargetId) || feelingsDict[0];

  return (
    <article className={`life-sheet life-liquid ${pending ? 'is-pending' : ''}`} aria-busy={pending || undefined}>
      <div className="life-prod-stripe" aria-hidden="true" />
      <div className="life-inlay-frame" aria-hidden="true" />

      {(['tl', 'tr', 'bl', 'br'] as const).map(pos => (
        <svg key={pos} className={`life-corner ${pos}`} viewBox="0 0 46 46" fill="none" aria-hidden="true">
          <g opacity={vis.softCornerOpacity}>
            <path d="M5 38 C5 15 15 5 38 5" stroke={vis.gold} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M10 32 C10 17 17 10 32 10" stroke="#FFF6D4" strokeOpacity=".8" strokeWidth=".95" strokeLinecap="round" />
            <path d="M11 21 C13 13 21 10 26 11 C21 16 16 19 11 21 Z" fill={vis.gold} fillOpacity=".42" />
          </g>
          <g opacity={vis.crispCornerOpacity}>
            <path d="M4 30 V9 Q4 4 9 4 H30" stroke={vis.gold} strokeWidth="1.7" strokeLinecap="round" />
            <path d="M9 21 V10 Q9 9 10 9 H21" stroke="#FFF6D4" strokeWidth="1" />
            <polygon points="10.5,6 11.7,9.3 15,10.5 11.7,11.7 10.5,15 9.3,11.7 6,10.5 9.3,9.3" fill={vis.gold} />
          </g>
        </svg>
      ))}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        style={{display: 'none'}}
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) void onUploadPhoto(f);
          e.target.value = '';
        }}
      />

      <header className="life-head">
        <div className="life-head-l">
          <button type="button" className="life-back" onClick={onBackSanctuary} aria-label="Назад в Покои">
            <span aria-hidden="true">←</span> Покои
          </button>
          <button type="button" className="life-date-btn" onClick={() => setDateJumpOpen(v => !v)} title="Перейти к другой дате">
            <h1 className="life-h1" style={{fontStyle: vis.italicHead ? 'italic' : 'normal'}}>{parts.title}</h1>
          </button>
          <span className="life-sub">{parts.year === new Date().getFullYear() ? parts.wdayFull : parts.subtitle}</span>
          {day.sealed_at && <span className="life-sealed-pill">✦ запечатан</span>}
        </div>

        <div className="life-head-r">
          <div className="life-portals" role="tablist" aria-label="Режим листа">
            <button type="button" role="tab" aria-selected={!isRead} className={`life-sp-tab ${!isRead ? 'on' : ''}`} onClick={() => onModeChange('edit')}>Запись</button>
            <button type="button" role="tab" aria-selected={isRead} className={`life-sp-tab ${isRead ? 'on' : ''}`} onClick={() => onModeChange('read')}>Чтение</button>
          </div>
          <button type="button" className={`life-flag ${day.favorite ? 'on' : ''}`} disabled={isRead} aria-pressed={day.favorite} onClick={() => onChangeDay(d => ({...d, favorite: !d.favorite}))}>
            {day.favorite ? '★ Значимый' : '☆ Значимый'}
          </button>
          <button type="button" className={`life-flag ${day.exclude_from_random ? 'on' : ''}`} disabled={isRead} aria-pressed={day.exclude_from_random} title="Не показывать этот день в «Эхе», «Искре памяти» и превью обзоров" onClick={() => onChangeDay(d => ({...d, exclude_from_random: !d.exclude_from_random}))}>
            ∅ Не в случайных
          </button>
        </div>
        <span className="life-jewel" aria-hidden="true" />
      </header>

      {dateJumpOpen && (
        <div className="life-optics-bar">
          <span>Перейти на дату:</span>
          <input
            type="date"
            className="life-inline-input"
            style={{width: '148px'}}
            value={day.day_date}
            onChange={e => {
              if (e.target.value) {
                onNavigateDate(e.target.value);
                setDateJumpOpen(false);
              }
            }}
          />
          <button type="button" className="life-soft-act" onClick={() => setDateJumpOpen(false)}>Скрыть</button>
        </div>
      )}

      <div className={`life-day-grid ${photoFmtClass}`}>
        <div className="life-main-col">
          <div>
            <div className="life-kicker"><i /><span>Впечатления о дне</span><span className="ln" /></div>
            {!isRead ? (
              <>
                <input
                  type="text"
                  className="life-headline-in"
                  maxLength={90}
                  value={day.headline}
                  placeholder="Суть дня в 5 словах"
                  onChange={e => onChangeDay(d => ({...d, headline: e.target.value}))}
                />
                <textarea
                  ref={summaryRef}
                  className="life-story-ta"
                  value={day.summary}
                  placeholder="Чем этот день запомнился?"
                  onChange={e => onChangeDay(d => ({...d, summary: e.target.value}))}
                />
              </>
            ) : (
              <>
                {day.headline.trim() && <h2 className="life-headline-read">{day.headline}</h2>}
                <p className="life-story-read">{day.summary || 'Сводка не добавлена.'}</p>
              </>
            )}

            {!isRead && (
              <div className="life-extras-row">
                <button type="button" className={`life-ex-trig ${openExtra === 'quote' ? 'on' : ''}`} onClick={() => setOpenExtra(e => e === 'quote' ? null : 'quote')}>
                  {day.quote.trim() ? '✓ Цитата дня' : '+ Цитата'}
                </button>
                <button type="button" className={`life-ex-trig ${openExtra === 'long' ? 'on' : ''}`} onClick={() => setOpenExtra(e => e === 'long' ? null : 'long')}>
                  {day.long_note.trim() ? '✓ Развёрнутая запись' : '+ Подробнее (Markdown)'}
                </button>
                <button type="button" className={`life-ex-trig ${openExtra === 'events' ? 'on' : ''}`} onClick={() => setOpenExtra(e => e === 'events' ? null : 'events')}>
                  {day.events.length ? `✓ События (${day.events.length})` : '+ Событие'}
                </button>
                <button type="button" className="life-ex-trig" disabled={uploadingPhoto} onClick={() => fileInputRef.current?.click()}>
                  {uploadingPhoto ? 'Загрузка…' : day.photos.length ? `+ Ещё фото (${day.photos.length})` : '+ Фото'}
                </button>
              </div>
            )}

            {!isRead && openExtra === 'quote' && (
              <div className="life-ex-drawer">
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '10px', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--metal-stroke)', fontWeight: 700}}>
                  <span>Цитата дня</span>
                  <button type="button" className="life-soft-act" onClick={() => setOpenExtra(null)}>Свернуть</button>
                </div>
                <input
                  type="text"
                  className="life-quote-in"
                  value={day.quote}
                  placeholder="Фраза, мысль или строчка этого дня…"
                  onChange={e => onChangeDay(d => ({...d, quote: e.target.value}))}
                />
              </div>
            )}

            {!isRead && openExtra === 'long' && (
              <div className="life-ex-drawer">
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '10px', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--metal-stroke)', fontWeight: 700}}>
                  <span>Развёрнутая запись · Markdown</span>
                  <button type="button" className="life-soft-act" onClick={() => setOpenExtra(null)}>Свернуть</button>
                </div>
                <textarea
                  className="life-long-ta"
                  value={day.long_note}
                  placeholder="Если хочется расписать день подробнее…"
                  onChange={e => onChangeDay(d => ({...d, long_note: e.target.value}))}
                />
              </div>
            )}

            {!isRead && openExtra === 'events' && (
              <div className="life-ex-drawer">
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '10px', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--metal-stroke)', fontWeight: 700}}>
                  <span>Отдельные события дня (время необязательно)</span>
                  <button type="button" className="life-soft-act" onClick={() => setOpenExtra(null)}>Свернуть</button>
                </div>
                {day.events.map((ev, idx) => (
                  <div key={ev.id || idx} style={{display: 'flex', justifyContent: 'space-between', fontSize: '13px', gap: '8px'}}>
                    <span><b style={{color: 'var(--metal-stroke)', fontSize: '11px'}}>{ev.when_label || 'днём'} · </b>{ev.text}</span>
                    <button type="button" className="life-soft-act muted" onClick={() => onChangeDay(d => ({...d, events: d.events.filter((_, i) => i !== idx)}))}>×</button>
                  </div>
                ))}
                <div style={{display: 'flex', gap: '8px'}}>
                  <input type="text" className="life-inline-input" style={{width: '110px'}} placeholder="утром / вечером" value={newEvWhen} onChange={e => setNewEvWhen(e.target.value)} />
                  <input
                    type="text"
                    className="life-inline-input"
                    style={{flex: 1}}
                    placeholder="Что запомнилось? (Enter)"
                    value={newEvText}
                    onChange={e => setNewEvText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && newEvText.trim()) {
                        onChangeDay(d => ({...d, events: [...d.events, {id: '', when_label: newEvWhen.trim() || 'днём', text: newEvText.trim()}]}));
                        setNewEvWhen('');
                        setNewEvText('');
                      }
                    }}
                  />
                </div>
              </div>
            )}

            {isRead && day.quote.trim() && <blockquote className="life-quote-read">{day.quote}</blockquote>}
            {isRead && day.long_note.trim() && (
              <div className="life-ex-drawer" style={{fontFamily: 'var(--story-font)', fontSize: '14.5px', lineHeight: 1.58, whiteSpace: 'pre-wrap'}}>
                {day.long_note}
              </div>
            )}
            {isRead && day.events.length > 0 && (
              <div className="life-ex-drawer">
                {day.events.map((ev, i) => (
                  <div key={ev.id || i} style={{fontSize: '13px'}}>
                    <b style={{color: 'var(--metal-stroke)', fontSize: '11px'}}>{ev.when_label || 'днём'} · </b>{ev.text}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Морфящийся блок: Чувства (LIFE-01) + Типизированные теги (LIFE-04) + 3 оси (LIFE-10) */}
          <section className="life-morph-panel" aria-label="Оттенки, теги и состояние дня">
            <div>
              <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '7px'}}>
                <div className="life-kicker" style={{flex: 1, marginBottom: 0}}><i /><span>Оттенки дня</span><span className="ln" /></div>
                {!isRead && (
                  <button type="button" className="life-soft-act muted" onClick={() => setFeelPaletteOpen(v => !v)}>
                    {feelPaletteOpen ? 'Скрыть цвета' : 'Цвета чувств'}
                  </button>
                )}
              </div>
              <div className="life-feel-bank">
                {feelingsDict
                  .filter(f => !isRead || selectedFeelingIds.has(f.id))
                  .map(f => {
                    const on = selectedFeelingIds.has(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        className={`life-feel-chip ${on ? 'on' : ''}`}
                        style={{'--fc': f.color} as CSSProperties}
                        onClick={() => toggleFeeling(f)}
                      >
                        <span className="fc-dot" />
                        <span>{f.label}</span>
                        {on && <span style={{fontSize: '10px'}}>✓</span>}
                      </button>
                    );
                  })}
                {!isRead && (
                  <input
                    type="text"
                    className="life-inline-input"
                    placeholder="+ своё чувство"
                    value={newFeelText}
                    onChange={e => setNewFeelText(e.target.value)}
                    onKeyDown={async e => {
                      if (e.key === 'Enter' && newFeelText.trim()) {
                        const created = await onCreateFeeling(newFeelText.trim(), newFeelColor);
                        setNewFeelText('');
                        if (created) {
                          setFeelColorTargetId(created.id);
                          setFeelPaletteOpen(true);
                          onChangeDay(d => d.feelings.some(x => x.id === created.id) ? d : {...d, feelings: [...d.feelings, created]});
                        }
                      }
                    }}
                  />
                )}
              </div>

              {!isRead && feelPaletteOpen && targetFeelForColor && (
                <div className="life-color-bar">
                  <span>Цвет:</span>
                  <div style={{display: 'flex', gap: '4px', flexWrap: 'wrap'}}>
                    {feelingsDict.map(f => (
                      <button
                        key={f.id}
                        type="button"
                        className={`life-tie-btn ${f.id === targetFeelForColor.id ? 'on' : ''}`}
                        onClick={() => setFeelColorTargetId(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div style={{display: 'flex', gap: '5px', flexWrap: 'wrap'}}>
                    {palette.map(c => (
                      <button
                        key={c}
                        type="button"
                        className={`life-swatch ${targetFeelForColor.color.toLowerCase() === c.toLowerCase() ? 'on' : ''}`}
                        style={{background: c}}
                        aria-label={`Цвет ${c}`}
                        onClick={() => {
                          setNewFeelColor(c);
                          void onRecolorFeeling(targetFeelForColor, c);
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="life-tags-sec">
              <div className="life-tags-row">
                <span style={{fontSize: '10px', letterSpacing: '.13em', textTransform: 'uppercase', color: 'var(--metal-stroke)', fontWeight: 700, marginRight: '4px'}}>
                  Теги
                </span>
                {tagDefs
                  .filter(def => !isRead || tagMap.has(def.id))
                  .map(def => {
                    const entry = tagMap.get(def.id);
                    const on = Boolean(entry);
                    const value = tagValue(def, entry);
                    if (isRead) {
                      return (
                        <span key={def.id} className="life-tag-chip on">
                          <span className="tc-main">{def.label}</span>
                          {value && <span className="tc-val">{value}</span>}
                        </span>
                      );
                    }
                    return (
                      <span key={def.id} className={`life-tag-chip ${on ? 'on' : ''} ${value ? 'has-val' : ''}`}>
                        <button
                          type="button"
                          className="tc-main"
                          aria-pressed={on}
                          title={on ? 'Убрать тег' : 'Отметить тег'}
                          onClick={() => toggleTag(def)}
                        >
                          {def.label}
                          {on && <span className="tc-check" aria-hidden="true">✓</span>}
                        </button>
                        {value && (
                          <button
                            type="button"
                            className={`tc-val ${editingTagId === def.id ? 'open' : ''}`}
                            aria-expanded={editingTagId === def.id}
                            aria-label={`${def.label}: изменить значение (${value})`}
                            onClick={() => setEditingTagId(cur => (cur === def.id ? null : def.id))}
                          >
                            {value}
                          </button>
                        )}
                      </span>
                    );
                  })}
                {!isRead && (
                  <>
                    <input
                      type="text"
                      className="life-inline-input"
                      style={{width: '98px', height: '27px'}}
                      placeholder="+ свой тег"
                      value={newTagText}
                      onChange={e => setNewTagText(e.target.value)}
                      onKeyDown={async e => {
                        if (e.key === 'Enter' && newTagText.trim()) {
                          const created = await onCreateTag(newTagText.trim(), newTagType);
                          setNewTagText('');
                          if (created) toggleTag(created);
                        }
                      }}
                    />
                    {newTagText.trim() && (
                      <div style={{display: 'inline-flex', gap: '3px'}}>
                        {([['fact', 'факт'], ['fact_rating', '0–3'], ['number', 'число'], ['duration', 'время']] as const).map(([t, lbl]) => (
                          <button key={t} type="button" className={`life-tie-btn ${newTagType === t ? 'on' : ''}`} onClick={() => setNewTagType(t)}>
                            {lbl}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {!isRead && editingDef && editingTag && (
                <div className="life-tag-editor">
                  <span style={{fontWeight: 600, color: 'var(--metal-hi)'}}>{editingDef.label}:</span>
                  {editingDef.tag_type === 'fact_rating' && (
                    <>
                      <button type="button" className={`life-tie-btn ${editingTag.rating === null ? 'on' : ''}`} onClick={() => patchTagValue(editingDef.id, {rating: null})}>
                        без оценки
                      </button>
                      {[0, 1, 2, 3].map(n => (
                        <button key={n} type="button" className={`life-tie-btn ${editingTag.rating === n ? 'on' : ''}`} onClick={() => patchTagValue(editingDef.id, {rating: n})}>
                          {n}
                        </button>
                      ))}
                    </>
                  )}
                  {editingDef.tag_type === 'scale' && [0, 1, 2, 3].map(n => (
                    <button key={n} type="button" className={`life-tie-btn ${editingTag.rating === n ? 'on' : ''}`} onClick={() => patchTagValue(editingDef.id, {rating: n})}>
                      {n}
                    </button>
                  ))}
                  {editingDef.tag_type === 'number' && (
                    <>
                      <input
                        type="number"
                        min={0}
                        className="life-tie-num num"
                        value={editingTag.num_value ?? 0}
                        onChange={e => patchTagValue(editingDef.id, {num_value: Math.max(0, Number(e.target.value || 0))})}
                      />
                      {editingDef.unit && <span>{editingDef.unit}</span>}
                    </>
                  )}
                  {editingDef.tag_type === 'duration' && (() => {
                    const mins = editingTag.duration_minutes ?? 0;
                    const hh = Math.floor(mins / 60);
                    const mm = mins % 60;
                    return (
                      <>
                        <input
                          type="number"
                          min={0}
                          max={23}
                          className="life-tie-num num"
                          value={hh}
                          onChange={e => patchTagValue(editingDef.id, {duration_minutes: Math.max(0, Math.min(23, Number(e.target.value || 0))) * 60 + mm})}
                        />
                        <span>ч</span>
                        <input
                          type="number"
                          min={0}
                          max={59}
                          step={5}
                          className="life-tie-num num"
                          value={mm}
                          onChange={e => patchTagValue(editingDef.id, {duration_minutes: hh * 60 + Math.max(0, Math.min(59, Number(e.target.value || 0)))})}
                        />
                        <span>м</span>
                      </>
                    );
                  })()}
                  <button type="button" className="life-soft-act" style={{marginLeft: 'auto'}} onClick={() => setEditingTagId(null)}>Готово</button>
                </div>
              )}
            </div>

            {/* 3 независимые оси состояния (0..3 и null) */}
            <div className="life-axes-row">
              {SCALES_META.map(sc => {
                const cur = day[sc.key];
                const has = cur !== null && cur !== undefined;
                return (
                  <div key={sc.key} className="life-ax-item">
                    <div className="life-ax-top">
                      <span style={{fontSize: '12.5px', fontWeight: 600, color: 'var(--ink-strong)'}}>{sc.name}</span>
                      <span style={{fontSize: '10px', color: 'var(--muted)'}}>{sc.ch}</span>
                    </div>
                    <div className="life-ax-segs">
                      {[0, 1, 2, 3].map(v => {
                        const on = has && cur === v;
                        const fill = has && (v === 0 ? cur === 0 : v <= cur);
                        return (
                          <button
                            key={v}
                            type="button"
                            className={`life-ax-seg ${fill ? 'fill' : ''} ${on ? 'on' : ''} ${v === 0 ? 'zero' : ''}`}
                            disabled={isRead}
                            onClick={() => onChangeDay(d => ({...d, [sc.key]: d[sc.key] === v ? null : v}))}
                          >
                            <span className="life-ax-slot"><i /></span>
                            <span className="num">{v}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="life-ax-word">{has ? sc.labels[cur!] : 'не отмечено'}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Закладки дня (LIFE-08: нейтральный язык) */}
          <div>
            <div className="life-kicker" style={{marginBottom: '2px'}}>
              <i />
              <span>{day.bookmarks.length ? `${pluralBookmarksRu(day.bookmarks.length)} · ${boundaryText}—${boundaryText}` : `Закладки дня · ${boundaryText}—${boundaryText}`}</span>
              <span className="ln" />
            </div>
            {day.bookmarks.length > 0 && (
              <div className="life-arc-wrap">
                <svg className="life-arc-svg" viewBox="0 0 100 46" preserveAspectRatio="none">
                  <path d="M 0 32 Q 50 18 100 32" fill="none" stroke="var(--metal-stroke)" strokeOpacity=".55" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="life-arc-edge l num">{boundaryText}</span>
                <span className="life-arc-edge r num">{boundaryText}</span>
                {day.bookmarks.map((b, i) => {
                  const pos = arcPos(b.captured_at);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className={`life-pearl ${activeBm?.id === b.id ? 'on' : ''}`}
                      style={{left: `${pos.t * 100}%`, top: `${arcY(pos.t)}px`}}
                      onClick={() => setActiveBmIdx(i)}
                    >
                      <span className="mp-t num">{pos.timeText}</span>
                      <span className="mp-dot" />
                    </button>
                  );
                })}
              </div>
            )}
            <div className="life-bm-detail">
              {!activeBm ? (
                <span style={{color: 'var(--muted)'}}>Закладок за этот день нет — нажми «◆ Момент» в любой момент дня.</span>
              ) : !activeBm.label && !isRead ? (
                <>
                  <span style={{display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap'}}>
                    <b className="num" style={{color: 'var(--metal-stroke)'}}>{arcPos(activeBm.captured_at).timeText}</b>
                    <span style={{color: 'var(--muted)'}}>Метка без подписи ·</span>
                    <input
                      type="text"
                      className="life-inline-input"
                      style={{width: '210px', height: '24px'}}
                      placeholder="Подписать момент (Enter)…"
                      value={bmDraftLabel}
                      onChange={e => setBmDraftLabel(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && bmDraftLabel.trim()) void onLabelBookmark(activeBm.id, bmDraftLabel.trim());
                      }}
                    />
                  </span>
                  <button type="button" className="life-soft-act muted" onClick={() => void onDeleteBookmark(activeBm.id)}>×</button>
                </>
              ) : (
                <>
                  <span>
                    <b className="num" style={{color: 'var(--metal-stroke)', marginRight: '8px'}}>{arcPos(activeBm.captured_at).timeText}</b>
                    {activeBm.label || 'Метка без подписи'}
                  </span>
                  {!isRead && (
                    <span style={{display: 'inline-flex', gap: '10px'}}>
                      {activeBm.label && (
                        <button
                          type="button"
                          className="life-soft-act"
                          onClick={() => onChangeDay(d => ({...d, summary: (d.summary ? d.summary + ' ' : '') + activeBm.label + '.'}))}
                        >
                          + в текст
                        </button>
                      )}
                      <button type="button" className="life-soft-act muted" onClick={() => void onDeleteBookmark(activeBm.id)}>×</button>
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* LIFE-05: правая фото-колонка существует ТОЛЬКО если есть реальные фотографии */}
        {currentPhoto && (
          <aside className="life-photo-col">
            <figure className="life-photo-frame">
              <div className="life-photo-img-wrap">
                <img src={currentPhoto.orig_url} alt={currentPhoto.caption || parts.title} />
                {!isRead && (
                  <div className="life-photo-actions">
                    <button
                      type="button"
                      className={`life-photo-pill ${currentPhoto.is_cover ? 'cover' : ''}`}
                      onClick={() => void onUpdatePhoto(currentPhoto.id, {is_cover: true})}
                    >
                      {currentPhoto.is_cover ? '★ Обложка' : '☆ Обложка'}
                    </button>
                    <button type="button" className="life-photo-pill" onClick={() => void onDeletePhoto(currentPhoto.id)}>×</button>
                  </div>
                )}
              </div>
              <figcaption style={{marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px'}}>
                {isRead ? (
                  <span style={{fontFamily: 'var(--disp-font)', fontStyle: 'italic', fontSize: '17px', color: 'var(--ink-strong)'}}>
                    {currentPhoto.caption}
                  </span>
                ) : (
                  <input
                    type="text"
                    style={{width: '100%', border: 0, background: 'transparent', outline: 'none', fontFamily: 'var(--disp-font)', fontStyle: 'italic', fontSize: '17px', color: 'var(--ink-strong)'}}
                    placeholder="Подпись к кадру…"
                    value={photoCapDraft}
                    onChange={e => setPhotoCapDraft(e.target.value)}
                    onBlur={() => {
                      if (photoCapDraft !== currentPhoto.caption) void onUpdatePhoto(currentPhoto.id, {caption: photoCapDraft});
                    }}
                  />
                )}
                {day.photos.length > 1 && (
                  <div style={{display: 'flex', gap: '5px', flex: 'none'}}>
                    {day.photos.map((ph, idx) => (
                      <button
                        key={ph.id}
                        type="button"
                        aria-label={`Кадр ${idx + 1}`}
                        onClick={() => setActivePhotoIdx(idx)}
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          border: 0,
                          padding: 0,
                          cursor: 'pointer',
                          background: ph.id === currentPhoto.id ? 'var(--metal-stroke)' : 'var(--divider)',
                        }}
                      />
                    ))}
                  </div>
                )}
              </figcaption>
            </figure>
          </aside>
        )}
      </div>

      {/* Подвал внутри стеклянной подложки + LIFE-03 + LIFE-02 */}
      <footer className="life-footer">
        <div style={{display: 'flex', gap: '8px'}}>
          <button type="button" className="life-flag" onClick={() => onNavigateDate(shiftIsoDate(day.day_date, -1))}>← Вчера</button>
          <button type="button" className="life-flag" onClick={() => onNavigateDate(shiftIsoDate(day.day_date, 1))}>Завтра →</button>
        </div>

        <div className="life-prompt-wrap">
          <span className="life-prompt-txt">
            {isRead ? (day.sealed_at ? 'Страница сохранена в летописи' : '') : promptText}
          </span>
          {!isRead && reflectionPrompts.length > 1 && (
            <button
              type="button"
              className="life-prompt-btn"
              title="Другой вопрос для рефлексии"
              aria-label="Другой вопрос для рефлексии"
              onClick={() => onChangeDay(d => ({...d, reflection_prompt_idx: (d.reflection_prompt_idx + 1) % reflectionPrompts.length}))}
            >
              <RefreshIcon />
            </button>
          )}
        </div>

        <div className="life-foot-r">
          {!isRead && <span className={`life-autosave ${saveStatus}`}>
            <i />
            <span>
              {saveStatus === 'saving'
                ? 'сохраняется…'
                : saveStatus === 'error'
                  ? (saveError || 'ошибка сохранения')
                  : day.exists
                    ? 'сохранено'
                    : 'новый лист'}
            </span>
            {saveStatus === 'error' && (
              <button type="button" className="life-soft-act" onClick={onRetrySave}>Повторить</button>
            )}
          </span>}
        <button
          type="button"
          className="life-btn-main"
          onClick={() => {
            if (isRead) onModeChange('edit');
            else if (day.sealed_at) onModeChange('read');
            else onSeal();
          }}
        >
          <span>✦</span>
          <span>{isRead ? 'Дополнить лист' : day.sealed_at ? 'Готово · в чтение' : 'Запечатать день'}</span>
        </button>
        </div>
      </footer>
    </article>
  );
}
