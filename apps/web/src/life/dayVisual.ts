/**
 * LIFE-10: Единый детерминированный резолвер визуального отпечатка дня.
 * Один источник семантики для Листа дня, карточек Покоев, «Эха прошлого»,
 * «Искры памяти» (после раскрытия) и страниц Ретроспектив.
 */
import type {CSSProperties} from 'react';
import type {LifeGlassMode, LifeTimeOfDay} from './types';

export type ScaleTriple = {
  warmth: number | null | undefined;
  productivity: number | null | undefined;
  clarity: number | null | undefined;
};

export type WeatherWeights = {
  dew: number;
  warm: number;
  mist: number;
  night: number;
};

export type DayVisualIdentity = {
  w: number;
  p: number;
  c: number;
  weather: WeatherWeights;
  weatherTag: string;
  cardBg: string;
  shardBg: string;
  atmo: string;
  rim: string;
  gold: string;
  cardR: string;
  spine: string;
  chipR: string;
  italicHead: boolean;
  softCornerOpacity: number;
  crispCornerOpacity: number;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function mixRgb(
  W: WeatherWeights,
  cDew: [number, number, number],
  cWarm: [number, number, number],
  cMist: [number, number, number],
  cNight: [number, number, number],
): [number, number, number] {
  return [
    Math.round(W.dew * cDew[0] + W.warm * cWarm[0] + W.mist * cMist[0] + W.night * cNight[0]),
    Math.round(W.dew * cDew[1] + W.warm * cWarm[1] + W.mist * cMist[1] + W.night * cNight[1]),
    Math.round(W.dew * cDew[2] + W.warm * cWarm[2] + W.mist * cMist[2] + W.night * cNight[2]),
  ];
}

export function resolveDayVisual(scales: ScaleTriple): DayVisualIdentity {
  const w = (scales.warmth !== null && scales.warmth !== undefined ? scales.warmth : 1.8) / 3;
  const p = (scales.productivity !== null && scales.productivity !== undefined ? scales.productivity : 1.2) / 3;
  const c = (scales.clarity !== null && scales.clarity !== undefined ? scales.clarity : 1.5) / 3;

  let night = 0, mist = 0, dew = 0, warm = 0;
  if (w <= 1 / 3) {
    const t = w / (1 / 3);
    night = lerp(0.84, 0.14, t);
    mist = lerp(0.16, 0.80, t);
    dew = lerp(0.00, 0.06, t);
  } else if (w <= 2 / 3) {
    const t = (w - 1 / 3) / (1 / 3);
    night = lerp(0.14, 0.00, t);
    mist = lerp(0.80, 0.06, t);
    dew = lerp(0.06, 0.82, t);
    warm = lerp(0.00, 0.12, t);
  } else {
    const t = (w - 2 / 3) / (1 / 3);
    mist = lerp(0.06, 0.00, t);
    dew = lerp(0.82, 0.08, t);
    warm = lerp(0.12, 0.92, t);
  }
  const sum = night + mist + dew + warm || 1;
  const W: WeatherWeights = {night: night / sum, mist: mist / sum, dew: dew / sum, warm: warm / sum};

  const [r1, g1, b1] = mixRgb(W, [14, 42, 31], [48, 31, 17], [22, 36, 48], [11, 22, 36]);
  const [r2, g2, b2] = mixRgb(W, [9, 26, 19], [26, 17, 10], [14, 24, 34], [7, 15, 26]);
  const a1 = lerp(0.84, 0.72, c).toFixed(2);
  const a2 = lerp(0.92, 0.82, c).toFixed(2);

  let atmo = '';
  let rim = 'linear-gradient(135deg, #FFF6D6 0%, #E8C56E 24%, #9E7424 48%, #F6E0A6 74%, #BE8E32 100%)';
  let gold = '#EBC976';
  let weatherTag = 'Свежий день';

  if (W.night > 0.45) {
    atmo = 'radial-gradient(circle at 86% 18%, rgba(164,204,248,.16), transparent 52%), radial-gradient(circle at 22% 92%, rgba(242,202,118,.14), transparent 48%)';
    rim = 'linear-gradient(135deg, #FFF8DE 0%, #F0CF78 24%, #8E651E 50%, #FCE6AA 76%, #C49436 100%)';
    weatherTag = 'Ночь';
  } else if (W.warm > 0.48) {
    atmo = 'linear-gradient(122deg, rgba(255,204,104,.24) 0%, rgba(255,176,78,.06) 44%, transparent 68%)';
    rim = 'linear-gradient(135deg, #FFF5CC 0%, #F2C45E 24%, #A86D1A 52%, #FCE29C 80%, #CA8E2A 100%)';
    gold = '#F2C96B';
    weatherTag = 'Золотой час';
  } else if (W.mist > 0.45) {
    atmo = 'radial-gradient(circle at 84% 26%, rgba(255,202,114,.22), transparent 54%), linear-gradient(180deg, rgba(188,208,220,.10), transparent 60%)';
    rim = 'linear-gradient(135deg, #EEF4F8 0%, #C6B994 28%, #687B88 54%, #F2DCA4 82%, #8C9EA9 100%)';
    gold = '#DFC88E';
    weatherTag = 'Дождь и туман';
  } else {
    atmo = 'linear-gradient(130deg, rgba(102,206,154,.20) 0%, rgba(72,164,120,.05) 45%, transparent 70%)';
    rim = 'linear-gradient(135deg, #FFF7DC 0%, #DFC374 26%, #4C8C6A 54%, #F2DFA8 82%, #9EC49E 100%)';
    gold = '#DFC478';
    weatherTag = 'Свежий день';
  }

  const cardR = `${Math.round(lerp(22, 7, p))}px`;
  const spine = `${(p > 0.6 ? lerp(0, 3.2, p) : 0).toFixed(1)}px`;
  const chipA = Math.round(lerp(14, 2, p));
  const chipB = Math.round(lerp(16, 9, p));

  return {
    w,
    p,
    c,
    weather: W,
    weatherTag,
    cardBg: `linear-gradient(135deg, rgba(${r1},${g1},${b1},${a1}), rgba(${r2},${g2},${b2},${a2}))`,
    shardBg: `linear-gradient(135deg, rgba(${r1},${g1},${b1},.90), rgba(${r2},${g2},${b2},.96))`,
    atmo,
    rim,
    gold,
    cardR,
    spine,
    chipR: `${chipA}px ${chipB}px ${chipA}px ${chipB}px`,
    italicHead: p < 0.34,
    softCornerOpacity: Number(((1 - p) * 0.94).toFixed(2)),
    crispCornerOpacity: Number((p * 0.98).toFixed(2)),
  };
}

export function ambientScalesForTimeOfDay(tod: LifeTimeOfDay): ScaleTriple {
  if (tod === 'morning') return {warmth: 2, productivity: 1.5, clarity: 2.5};
  if (tod === 'evening') return {warmth: 0, productivity: 1, clarity: 2};
  return {warmth: 3, productivity: 1.5, clarity: 2.5};
}

export function backgroundLayerOpacities(W: WeatherWeights) {
  const s12 = W.dew + W.warm;
  const s123 = s12 + W.mist;
  return {
    dew: 1,
    warm: s12 > 0 ? W.warm / s12 : 0,
    mist: s123 > 0 ? W.mist / s123 : 0,
    night: W.night,
  };
}

export function computeStageStyle(
  vis: DayVisualIdentity,
  glassMode: LifeGlassMode,
  baseOpacityPct: number,
): CSSProperties {
  const isClear = glassMode === 'clear';
  const baseA = clamp(baseOpacityPct / 100, 0, 0.86);
  const clarityDelta = (0.5 - vis.c) * 0.09; // ±4.5% вокруг ползунка владельца
  const effA = clamp(baseA + clarityDelta, 0, 0.92);
  const baseBlur = isClear ? lerp(3, 15, effA / 0.92) : lerp(14, 29, effA / 0.92);
  const effBlur = clamp(baseBlur + (0.5 - vis.c) * 5.0, 2, 33);
  const satVal = (isClear ? 1.64 : 1.38) + (vis.c - 0.5) * 0.14;

  const W = vis.weather;
  const isNight = W.night > 0.44;
  const [r1, g1, b1] = isNight ? [20, 34, 48] : mixRgb(W, [14, 38, 28], [40, 28, 18], [22, 34, 44], [20, 34, 48]);
  const [r2, g2, b2] = isNight ? [12, 22, 34] : mixRgb(W, [9, 25, 19], [26, 18, 12], [14, 23, 31], [12, 22, 34]);
  const [pr, pg, pb] = isNight ? [9, 17, 26] : mixRgb(W, [7, 20, 15], [20, 14, 9], [10, 18, 25], [9, 17, 26]);

  const ramp = clamp(effA / 0.18, 0, 1);
  const na = clamp(effA * 0.96 + (isNight ? 0 : 0.07 * ramp), 0, 0.90);
  const gradSpread = 0.08 * ramp;
  const brightOpt = isNight
    ? (isClear ? 0.96 : 0.91)
    : (isClear ? lerp(0.74, 0.82, effA / 0.92) : lerp(0.68, 0.78, effA / 0.92));

  const sheetR = lerp(28, 8, vis.p);
  const blockR = lerp(22, 6, vis.p);
  const chipA = lerp(16, 0, vis.p);
  const chipB = lerp(20, 11, vis.p);
  const btnA = lerp(20, 2, vis.p);
  const btnB = lerp(20, 14, vis.p);

  return {
    '--lg-bg': `linear-gradient(135deg, rgba(${r1},${g1},${b1},${clamp(na + gradSpread, 0, 0.94).toFixed(2)}), rgba(${r2},${g2},${b2},${na.toFixed(2)}) 52%, rgba(${r1},${g1},${b1},${clamp(na + gradSpread * 0.5, 0, 0.92).toFixed(2)}))`,
    '--lg-blur': `${effBlur.toFixed(1)}px`,
    '--lg-sat': satVal.toFixed(2),
    '--lg-bright': brightOpt.toFixed(2),
    '--metal-frame': vis.rim,
    '--metal-inlay': vis.gold,
    '--metal-stroke': vis.gold,
    '--inner-inlay-op': lerp(0.28, 0.58, vis.p).toFixed(2),
    '--btn-glass-a': `rgba(${r1 + 8}, ${g1 + 10}, ${b1 + 10}, 0.86)`,
    '--btn-glass-b': `rgba(${pr}, ${pg}, ${pb}, 0.94)`,
    '--panel-bg': `rgba(${pr}, ${pg}, ${pb}, ${Math.min(0.62, na * 0.74).toFixed(2)})`,
    '--sheet-r': `${sheetR.toFixed(1)}px`,
    '--block-r': `${blockR.toFixed(1)}px`,
    '--block-accent-bar': `${(vis.p * 3.2).toFixed(1)}px`,
    '--top-stripe-op': Math.max(0, (vis.p - 0.12) / 0.88).toFixed(2),
    '--axis-div-op': lerp(0, 0.36, vis.p).toFixed(2),
    '--chip-r': `${chipA.toFixed(1)}px ${chipB.toFixed(1)}px ${chipA.toFixed(1)}px ${chipB.toFixed(1)}px`,
    '--seg-scale': lerp(1.0, 0.48, vis.p).toFixed(2),
    '--seg-r': `${lerp(99, 2, vis.p).toFixed(1)}px`,
    '--btn-r': `${btnA.toFixed(1)}px ${btnB.toFixed(1)}px ${btnA.toFixed(1)}px ${btnB.toFixed(1)}px`,
  } as CSSProperties;
}

export function pluralBookmarksRu(count: number): string {
  const m10 = count % 10;
  const m100 = count % 100;
  if (m10 === 1 && m100 !== 11) return `${count} закладка дня`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${count} закладки дня`;
  return `${count} закладок дня`;
}

export function formatDuration(mins: number | null | undefined): string {
  if (mins === null || mins === undefined) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}ч ${m}м` : `${h}ч`;
}

const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const WDAYS_FULL = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const WDAYS_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export function parseIsoParts(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  const wd = dt.getUTCDay();
  return {
    year: y,
    month: m,
    day: d,
    title: `${d} ${MONTHS_GEN[(m || 1) - 1] || ''}`,
    monShort: MONTHS_SHORT[(m || 1) - 1] || '',
    wdayFull: WDAYS_FULL[wd] || '',
    wdayShort: WDAYS_SHORT[wd] || '',
    subtitle: `${WDAYS_FULL[wd] || ''} · ${y}`,
  };
}

export function shiftIsoDate(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export type SanctuaryHeroSceneId = 'dew' | 'warm' | 'mist' | 'evening' | 'night';

export type SanctuaryHeroScene = {
  id: SanctuaryHeroSceneId;
  src: string;
  label: string;
  alt: string;
  objectPosition: string;
};

export const SANCTUARY_HERO_SCENES: SanctuaryHeroScene[] = [
  {
    id: 'dew',
    src: '/life/hero-dew.webp',
    label: 'Утро в оранжерее',
    alt: 'Рыцарь архива читает книгу на мраморной скамье в утренней оранжерее',
    objectPosition: '68% 26%',
  },
  {
    id: 'warm',
    src: '/life/hero-warm.webp',
    label: 'Золотой час',
    alt: 'Рыцарь архива с чашкой чая в тёплых лучах оранжереи',
    objectPosition: '58% 22%',
  },
  {
    id: 'mist',
    src: '/life/hero-mist.webp',
    label: 'Дождь за стеклом',
    alt: 'Рыцарь архива у дождливого окна оранжереи под тёплым фонарём',
    objectPosition: '62% 24%',
  },
  {
    id: 'evening',
    src: '/life/hero-evening.webp',
    label: 'Вечер под звёздами',
    alt: 'Рыцарь архива в кресле с пледом и чаем под звёздным небом оранжереи',
    objectPosition: '66% 24%',
  },
  {
    id: 'night',
    src: '/life/hero-night.webp',
    label: 'Покой ночи',
    alt: 'Рыцарь архива отдыхает в Покоях при свете фонаря',
    objectPosition: '64% 24%',
  },
];

export function resolveSanctuaryHeroScene(
  timeOfDay: LifeTimeOfDay | undefined,
  todaySealed: boolean,
  todayWarmth: number | null | undefined,
  localHour: number = new Date().getHours(),
): SanctuaryHeroScene {
  const isLateNight = localHour >= 23 || localHour < 5;
  if (todaySealed) {
    return SANCTUARY_HERO_SCENES[4];
  }
  if (todayWarmth === 0) {
    return SANCTUARY_HERO_SCENES[2];
  }
  if (timeOfDay === 'morning') return SANCTUARY_HERO_SCENES[0];
  if (timeOfDay === 'evening') return isLateNight ? SANCTUARY_HERO_SCENES[4] : SANCTUARY_HERO_SCENES[3];
  return SANCTUARY_HERO_SCENES[1];
}
