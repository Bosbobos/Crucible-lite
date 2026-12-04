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
