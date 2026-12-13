// Код и цветовая пара дисциплины для сигилов и полос (язык v8, docs/crucible/design/PRINCIPLES.md).
export type DisciplineKey = 'ca' | 'od' | 'la' | 'pr' | 'ds' | 'al' | 'ml';

const SECTION_DISCIPLINE: Record<string, {key: DisciplineKey; code: string}> = {
  calculus: {key: 'ca', code: 'МА'},
  multivariable: {key: 'ca', code: 'МА'},
  optimization: {key: 'ca', code: 'ОП'},
  ode: {key: 'od', code: 'ДУ'},
  linalg: {key: 'la', code: 'ЛА'},
  linear_algebra: {key: 'la', code: 'ЛА'},
  probability: {key: 'pr', code: 'ТВ'},
  statistics: {key: 'pr', code: 'МС'},
  discrete: {key: 'ds', code: 'ДМ'},
  combinatorics: {key: 'ds', code: 'КБ'},
  logic: {key: 'ds', code: 'ЛГ'},
  algorithms: {key: 'al', code: 'АЛ'},
  ml_interview: {key: 'ml', code: 'МО'},
};

export function discipline(section?: string): {key: DisciplineKey; code: string} {
  return (section && SECTION_DISCIPLINE[section]) || {key: 'ca', code: '✦'};
}

export const DISCIPLINE_NAMES: Record<DisciplineKey, string> = {
  ca: 'Математический анализ',
  od: 'Дифференциальные уравнения',
  la: 'Линейная алгебра',
  pr: 'Теория вероятностей',
  ds: 'Дискретная математика',
  al: 'Алгоритмы и структуры данных',
  ml: 'Машинное обучение',
};

/** Дисциплина открытого материала: ключ палитры, код сигила, имя и зал атласа. */
export type MaterialDiscipline = {key: DisciplineKey; code: string; name: string; hall?: string};

// Разделы атласа (LibraryAtlasModel.atlasDisciplines) → палитра. У курса «Безопасность
// высоконагруженных систем» своей пары нет: берёт сланцевую пару АЛ и собственный код.
const ATLAS_DISCIPLINE: Record<string, {key: DisciplineKey; code: string}> = {
  linalg: {key: 'la', code: 'ЛА'},
  calculus: {key: 'ca', code: 'МА'},
  probability: {key: 'pr', code: 'ТВ'},
  'probability-legacy': {key: 'pr', code: 'ТВ'},
  discrete: {key: 'ds', code: 'ДМ'},
  logic: {key: 'ds', code: 'ЛГ'},
  algorithms: {key: 'al', code: 'АЛ'},
  ode: {key: 'od', code: 'ДУ'},
  ml: {key: 'ml', code: 'МО'},
  hls: {key: 'al', code: 'БС'},
};

export function atlasDiscipline(atlasId: string, name: string, hall?: string): MaterialDiscipline | undefined {
  const d = ATLAS_DISCIPLINE[atlasId];
  return d && {...d, name, hall};
}

/** Запасной путь по префиксу идентификатора материала, если тема не найдена в атласе. */
export function disciplineByMaterialId(id?: string): MaterialDiscipline | undefined {
  if (!id) return undefined;
  const pick = (key: DisciplineKey, code: string) => ({key, code, name: DISCIPLINE_NAMES[key]});
  if (/^(LA-C|linalg-)/.test(id)) return pick('la', 'ЛА');
  if (/^(CA-C|calculus-|MV-C|multivariable-)/.test(id)) return pick('ca', 'МА');
  if (/^(d140-|PR-C|bh-|probability-|vault-bayes|vault-expectation|ST-C|stat-)/.test(id)) return pick('pr', 'ТВ');
  if (/^(DS-C|discrete-)/.test(id)) return pick('ds', 'ДМ');
  if (/^(OD-C|ode-|vault-first-order)/.test(id)) return pick('od', 'ДУ');
  if (/^asd-/.test(id)) return pick('ml', 'МО');
  return undefined;
}

/** Дисциплина задачи по её разделу; без раздела — undefined (нейтральное золото). */
export function disciplineBySection(section?: string): MaterialDiscipline | undefined {
  const d = section ? SECTION_DISCIPLINE[section] : undefined;
  return d && {...d, name: DISCIPLINE_NAMES[d.key]};
}
