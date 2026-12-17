import {atlasDiscipline, disciplineByMaterialId, type MaterialDiscipline} from './disciplines';
// Навигационные группы: Task/curriculum_manifest.json (modules/types),
// content/legacy-type-map.yaml и опубликованные metadata.yaml. Это не оценка освоения.
export type AtlasTopic = {
  id: string; title: string; description: string; skills: string[]; materials: string[];
};
export type AtlasDiscipline = {
  id: string; title: string; hall: string; color: string; sections: string[];
  topics: AtlasTopic[];
};
export type AtlasMaterial = {
  id: string; title: string; materials: {core?: boolean; theory?: boolean};
  skill_ids?: string[]; prerequisites?: string[]; provenance?: {kind?: string};
  role?: 'canonical' | 'digest'; track_ids?: string[];
};
export type TrackMeta = {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  badge_label?: string;
  sections: string[];
  section_order?: string[];
  skill_ids: string[];
  default_daily_new_count?: number;
  default_daily_review_cap?: number;
  default_contest_minutes?: number;
  pass_threshold_percent?: number | null;
  mock_contests?: MockContestMeta[];
  /** Обзор библиотеки: трактат → колонна (id дисциплины) только в этом треке. */
  library_moves?: Record<string, string>;
};
/** Пробный вариант экзамена из описания трека: фиксированный набор задач. */
export type MockContestMeta = {id: string; title: string; description?: string; duration_minutes: number; problem_ids: string[]};
export type AtlasProblem = {
  id: string;
  title: string;
  primary_skill_id: string;
  topic_id?: string;
  section: string;
  level: string;
  pool?: string;
  answer_format?: 'proof' | 'numeric' | 'single_choice' | 'code';
  theory_sections?: string[];
};
export type AtlasSkill = {skill_id: string; transfer_confirmed?: boolean; state: string; skill_title?: string};

const SECTION_RANK: Record<string, number> = {
  linalg: 0, linear_algebra: 0,
  calculus: 1,
  multivariable: 2, optimization: 2,
  probability: 3,
  statistics: 4, ml_interview: 4,
  discrete: 5, combinatorics: 5, logic: 5, algorithms: 5,
  ode: 6,
};

const SKILL_RANK: Record<string, number> = {
  'v2.OPT.01': 10, 'v2.OPT.02': 20,
  'v2.ML.01': 10, 'v2.ML.02': 20,
  // Linear algebra
  'v2.LA.01': 10, 'LA-08': 15, 'v2.LA.02': 20,
  'v2.LA.03': 30, 'LA-01': 31, 'LA-02': 32, 'v2.LA.04': 40,
  'v2.LA.05': 50, 'LA-03': 51, 'v2.LA.06': 60, 'LA-07': 61,
  'v2.LA.07': 70, 'LA-05': 71, 'v2.LA.08': 80,
  'v2.LA.09': 90, 'LA-04': 91, 'v2.LA.10': 100, 'LA-06': 101, 'LA-09': 102, 'legacy.LA.06': 101, 'legacy.LA.09': 102,
  // Calculus
  'v2.CA.01': 10, 'CA-06': 11, 'v2.CA.02': 20, 'CA-09': 21,
  'v2.CA.03': 30, 'CA-01': 31, 'CA-02': 32, 'v2.CA.04': 40, 'CA-08': 41,
  'v2.CA.05': 50, 'CA-03': 51, 'v2.CA.06': 60, 'CA-07': 61, 'CA-11': 62,
  'v2.CA.07': 70, 'CA-04': 71, 'v2.CA.08': 80, 'CA-05': 81,
  'v2.CA.09': 90, 'CA-10': 91, 'v2.CA.10': 100, 'v2.CA.11': 110,
  'v2.CA.12': 120, 'CA-12': 121, 'legacy.CA.12': 122,
  // Multivariable
  'v2.MV.01': 10, 'MV-01': 11, 'v2.MV.02': 20, 'MV-03': 25,
  'v2.MV.03': 30, 'v2.MV.04': 40, 'MV-02': 41,
  // Probability
  'v2.PR.01': 10, 'PR-10': 11, 'v2.PR.02': 20, 'PR-01': 21, 'PR-02': 22,
  'v2.PR.03': 30, 'v2.PR.04': 40, 'v2.PR.05': 50, 'PR-08': 51,
  'v2.PR.06': 60, 'PR-07': 61, 'v2.PR.07': 70, 'PR-03': 71,
  'v2.PR.08': 80, 'v2.PR.09': 90, 'PR-04': 91, 'PR-06': 92,
  'v2.PR.10': 100, 'PR-09': 101, 'v2.PR.11': 110, 'PR-11': 111, 'PR-12': 112,
  'v2.PR.12': 120, 'PR-05': 121,
  // Statistics
  'v2.ST.01': 10, 'ST-01': 15, 'v2.ST.02': 20, 'v2.ST.03': 30, 'v2.ST.04': 40, 'v2.ST.05': 50,
  // Discrete & ASD
  'BR01': 5, 'v2.DS.01': 10, 'CO-01': 11, 'v2.DS.02': 20, 'CO-02': 21,
  'v2.DS.03': 30, 'CO-03': 31, 'v2.DS.04': 40, 'CO-05': 45,
  'v2.DS.05': 50, 'v2.DS.06': 60, 'CO-04': 61,
  'v2.AL.01': 70, 'v2.AL.02': 80, 'v2.AL.03': 90, 'v2.AL.04': 100,
  'v2.AL.05': 110, 'v2.AL.06': 120, 'v2.AL.07': 130, 'v2.AL.08': 140,
  'v2.LG.01': 150, 'v2.LG.02': 160, 'v2.LG.03': 170, 'v2.LG.04': 180,
  // ODE
  'v2.OD.01': 10, 'OD-01': 11, 'OD-02': 12, 'v2.OD.02': 20,
  'v2.OD.03': 30, 'OD-03': 35, 'v2.OD.04': 40, 'v2.OD.05': 50, 'OD-05': 51,
  'v2.OD.06': 60, 'OD-07': 61, 'v2.OD.07': 70, 'OD-04': 71, 'OD-06': 72, 'legacy.OD.06': 72,
};

const LEVEL_RANK: Record<string, number> = {A: 0, B: 1, C: 2};

function skillRank(skillId: string): number {
  if (skillId in SKILL_RANK) return SKILL_RANK[skillId];
  const m = /^v2\.[A-Z]+\.(\d+)$/.exec(skillId);
  return m ? Number(m[1]) * 10 : 999;
}

function skillGroupRank(skillId: string): number {
  if (/^(v2\.LA|legacy\.LA|LA-)/.test(skillId)) return 0;
  if (/^(v2\.CA|legacy\.CA|CA-)/.test(skillId)) return 1;
  if (/^(v2\.MV|v2\.OPT|MV-)/.test(skillId)) return 2;
  if (/^(v2\.PR|PR-)/.test(skillId)) return 3;
  if (/^(v2\.ST|v2\.ML|ST-)/.test(skillId)) return 4;
  if (/^(v2\.DS|v2\.LG|v2\.AL|CO-|BR)/.test(skillId)) return 5;
  if (/^(v2\.OD|legacy\.OD|OD-)/.test(skillId)) return 6;
  return 7;
}

function materialGroupRank(m: AtlasMaterial): number {
  if (m.id.startsWith('d140-')) return SECTION_RANK.probability;
  if (/^X-C\d+$/.test(m.id)) return 7;
  const skills = m.skill_ids || [];
  if (skills.length) {
    const best = Math.min(...skills.map(skillGroupRank));
    if (best < 7) return best;
  }
  if (/^(LA-C|linalg-)/.test(m.id)) return 0;
  if (/^(CA-C|calculus-)/.test(m.id)) return 1;
  if (/^(MV-C|multivariable-)/.test(m.id)) return 2;
  if (/^(d140-|PR-C|bh-|probability-|vault-bayes|vault-expectation)/.test(m.id)) return 3;
  if (/^(ST-C|stat-)/.test(m.id)) return 4;
  if (/^(DS-C|discrete-|asd-)/.test(m.id)) return 5;
  if (/^(OD-C|ode-|vault-first-order)/.test(m.id)) return 6;
  return 7;
}

const data140 = [
  'd140-ch01-fundamentals', 'd140-ch02-calculating-chances', 'd140-ch03-random-variables',
  'd140-ch04-relations-between-variables', 'd140-ch05-collections-of-events', 'd140-ch06-random-counts',
  'd140-ch07-poissonization', 'd140-ch08-expectation', 'd140-ch09-conditioning-revisited',
  'd140-ch10-markov-chains', 'd140-ch11-markov-chain-monte-carlo', 'd140-ch12-standard-deviation',
  'd140-ch13-variance-via-covariance', 'd140-ch14-the-central-limit-theorem', 'd140-ch15-continuous-distributions',
  'd140-ch16-transformations', 'd140-ch17-joint-densities', 'd140-ch18-the-normal-and-gamma-families',
  'd140-ch19-distributions-of-sums', 'd140-ch20-approaches-to-estimation', 'd140-ch21-the-beta-and-the-binomial',
];

const legacyProbability = [
  'PR-C01', 'PR-C02', 'PR-C03',
  'PR-C04', 'PR-C05', 'bh-conditional-expectation',
  'bh-conditional-probability', 'bh-continuous-distributions', 'bh-expectation',
  'bh-gamma-gaussian-integrals', 'bh-joint-distributions', 'bh-limit-theorems',
  'bh-probability-counting', 'bh-random-variables', 'bh-transformations',
  'probability-clt-bit-errors', 'probability-conditional-density-moments', 'probability-conditional-independence',
  'probability-first-step-recurrences', 'probability-tail-expectation', 'vault-bayes',
  'vault-expectation',
];

function data140Chapters(...numbers: number[]): string[] {
  return numbers.map(number => data140[number - 1]);
}

export const atlasDisciplines: AtlasDiscipline[] = [
  {id:'linalg', title:'Линейная алгебра', hall:'Зал Форм', color:'#3A58B7', sections:['linalg','linear_algebra'], topics:[
    {id:'spaces', title:'Пространства и координаты', description:'Системы, ранг, ядро и образ. Базисы и линейные операторы.', skills:['v2.LA.01','v2.LA.02','v2.LA.04','LA-08'], materials:[]},
    {id:'determinants', title:'Определитель и структура матрицы', description:'Структурные определители и низкоранговые изменения.', skills:['v2.LA.03','LA-01','LA-02'], materials:[]},
    {id:'spectrum', title:'Спектр и операторы', description:'Диагонализация, степени, инвариантные подпространства и блоки.', skills:['v2.LA.05','v2.LA.09','v2.LA.10','LA-03','LA-04'], materials:[]},
    {id:'forms', title:'Симметрия и квадратичные формы', description:'Симметрические матрицы и квадратичные формы.', skills:['v2.LA.06','LA-07'], materials:[]},
    {id:'projection', title:'Проекция, МНК и SVD', description:'Ортогональные проекции, метод наименьших квадратов, SVD и дополнение базисов.', skills:['v2.LA.07','v2.LA.08','LA-05'], materials:['linalg-projections','linalg-svd']},
  ]},
  {id:'calculus', title:'Анализ', hall:'Зал Пределов', color:'#166E8F', sections:['calculus','multivariable','optimization'], topics:[
    {id:'limits', title:'Пределы, масштабы и Тейлор', description:'Вещественные числа и функции. Пределы, последовательности и формула Тейлора.', skills:['v2.CA.01','v2.CA.02','v2.CA.03','CA-01','CA-02','CA-06','CA-09'], materials:['calculus-foundations','calculus-functions','calculus-taylor']},
    {id:'derivatives', title:'Непрерывность и производная', description:'Непрерывность, логарифмическое и неявное дифференцирование.', skills:['v2.CA.04','v2.CA.05','CA-03','CA-08'], materials:['calculus-exponential']},
    {id:'extrema', title:'Экстремумы и неравенства', description:'Монотонность, экстремумы и доказательство неравенств.', skills:['v2.CA.06','CA-07','CA-11'], materials:[]},
    {id:'integrals', title:'Интегралы и ряды', description:'Вычисление, сходимость и параметр. Числовые и степенные ряды.', skills:['v2.CA.07','v2.CA.08','v2.CA.09','v2.CA.10','v2.CA.11','v2.CA.12','CA-04','CA-05','CA-10'], materials:['X-C02']},
    {id:'multivariable', title:'Многомерный анализ и оптимизация', description:'Локальная геометрия, градиентный спуск, оптимизация, замена координат и многомерное интегрирование.', skills:['v2.MV.01','v2.MV.02','v2.MV.03','v2.MV.04','v2.OPT.01','v2.OPT.02','MV-01','MV-02','MV-03'], materials:['optimization-gradient-descent']},
  ]},
  {id:'probability', title:'Вероятности', hall:'Зал Возможностей', color:'#7450A4', sections:['probability','statistics','ml_interview'], topics:[
    {id:'outcomes', title:'Условие и пространство исходов', description:'Условная вероятность, независимость, формула полной вероятности и Байеса.', skills:['v2.PR.01','v2.PR.02','v2.PR.03','PR-01','PR-02','PR-10'], materials:data140Chapters(1,2,5)},
    {id:'distributions', title:'Случайные величины и распределения', description:'Дискретные и непрерывные распределения. Преобразования случайных величин.', skills:['v2.PR.04','v2.PR.05','v2.PR.06','PR-06','PR-07','PR-08'], materials:data140Chapters(3,4,6,7,15,16,17,18)},
    {id:'expectation', title:'Матожидание и индикаторы', description:'Матожидание, индикаторы и линейность. Дисперсия и ковариация.', skills:['v2.PR.07','v2.PR.08','PR-03'], materials:data140Chapters(8,12,13)},
    {id:'conditional', title:'Совместность и условное ожидание', description:'Совместные распределения, условное ожидание и отсутствие памяти.', skills:['v2.PR.09','v2.PR.10','PR-04','PR-09'], materials:data140Chapters(9,10,11)},
    {id:'limits-statistics', title:'Предельные оценки и статистика', description:'Вероятностные оценки, ЗБЧ и ЦПТ. Оценки параметров, интервалы и гипотезы.', skills:['v2.PR.11','v2.PR.12','v2.ST.01','v2.ST.02','v2.ST.03','v2.ST.04','v2.ST.05','PR-05','PR-11','PR-12','ST-01'], materials:[...data140Chapters(14,19,20,21),'stat-sampling']},
    {id:'ml-interview', title:'База ML к собеседованию', description:'Метрики качества, линейные модели, деревья и регуляризация.', skills:['v2.ML.01','v2.ML.02'], materials:[]},
  ]},
  {id:'probability-legacy', title:'Теория вероятностей · Legacy', hall:'Архив вероятностей', color:'#7450A4', sections:[], topics:[
    {id:'probability-archive', title:'Прежний курс', description:'Трактаты Blitzstein–Hwang, конспекты и сводные модули.', skills:[], materials:legacyProbability},
  ]},
  {id:'discrete', title:'Дискретная математика', hall:'Зал Связей', color:'#A64744', sections:['discrete','combinatorics'], topics:[
    {id:'counting', title:'Логика, индукция и подсчёт', description:'Высказывания, кванторы, индукция, биномиальные тождества и включения-исключения.', skills:['BR01','v2.DS.01','CO-01'], materials:['discrete-foundations','discrete-induction']},
    {id:'recurrence', title:'Состояние и переход', description:'Рекуррентности и динамическое программирование.', skills:['v2.DS.02','CO-02'], materials:[]},
    {id:'graphs', title:'Графы и инварианты', description:'Графы, раскраски, чётность и инварианты.', skills:['v2.DS.03','CO-03'], materials:[]},
    {id:'algorithms', title:'Алгоритмы и быстрый подсчёт', description:'Корректность и асимптотика. Сортировка, сканирующая прямая и инверсии.', skills:['v2.DS.04','v2.DS.05','CO-05'], materials:[]},
    {id:'probabilistic-dp', title:'Вероятностное ДП', description:'Вероятностное ДП и ограниченные последовательности.', skills:['v2.DS.06','CO-04'], materials:[]},
  ]},
  // Олимпиадная логика и комбинаторика — отдельный курс трека ЦУ (слоты 1–5 экзамена), решение 2026-12-10.
  {id:'logic', title:'Олимпиадная логика и комбинаторика', hall:'Зал Загадок', color:'#A64744', sections:['logic'], topics:[
    {id:'olympiad-logic', title:'Олимпиадная логика', description:'Турниры и взвешивания, принцип Дирихле, оценка + пример и целочисленные оценки.', skills:['v2.LG.01','v2.LG.02','v2.LG.03','v2.LG.04'], materials:['logic-leningrad-circles','discrete-olympiad-logic','cu-logic-digest']},
    {id:'combinatorics', title:'Комбинаторика', description:'Перестановки, «звёзды и полосы» и включения-исключения.', skills:['v2.DS.01'], materials:['discrete-counting']},
  ]},
  {id:'algorithms', title:'Алгоритмы и структуры данных', hall:'Зал Алгоритмов', color:'#137C70', sections:['algorithms'], topics:[
    {id:'asd-algorithms', title:'Основы алгоритмов', description:'Асимптотика, рекуррентные соотношения, линейные алгоритмы и теория чисел.', skills:['v2.AL.01'], materials:[
      'asd-01-asymptotics', 'asd-02-master-theorem', 'asd-03-linear-algorithms', 'asd-04-number-theory',
    ]},
    {id:'asd-search', title:'Поиск и обработка массивов', description:'Бинарный поиск, префиксные суммы, два указателя и скользящее окно.', skills:['v2.AL.02'], materials:[
      'asd-05-binary-search', 'asd-08-array-techniques',
    ]},
    {id:'asd-sorting', title:'Сортировки', description:'Базовые сортировки, слияние, TimSort, быстрая и пирамидальная сортировки.', skills:['v2.AL.01','v2.AL.04'], materials:[
      'asd-06-basic-sorting', 'asd-07-efficient-sorting',
    ]},
    {id:'asd-structures', title:'Структуры данных', description:'Линейные структуры, двоичная куча и хеширование.', skills:['v2.AL.03','v2.AL.04'], materials:[
      'asd-09-linear-structures', 'asd-10-hashing',
    ]},
    {id:'asd-advanced', title:'Графы, ДП и работа с данными', description:'Обходы графов, алгоритм Дейкстры, динамическое программирование, жадные алгоритмы, NumPy и Pandas.', skills:['v2.AL.05','v2.AL.06','v2.AL.07','v2.AL.08'], materials:[]},
  ]},
  {id:'ode', title:'Дифференциальные уравнения', hall:'Зал Изменений', color:'#137C70', sections:['ode'], topics:[
    {id:'first-order', title:'Первый порядок', description:'Разделяющиеся, линейные и однородные уравнения. Бернулли и замены.', skills:['v2.OD.01','v2.OD.02','OD-01','OD-02'], materials:['vault-first-order']},
    {id:'second-order', title:'Второй порядок и резонанс', description:'Однородные и неоднородные уравнения второго порядка, резонанс.', skills:['v2.OD.03','v2.OD.04','OD-03'], materials:['ode-complex-numbers','X-C01']},
    {id:'reduction', title:'Понижение порядка', description:'Понижение порядка и структурные замены.', skills:['v2.OD.05','OD-05'], materials:[]},
    {id:'systems', title:'Системы и фазовая картина', description:'Линейные системы и качественный анализ.', skills:['v2.OD.06','OD-07'], materials:[]},
    {id:'conditions', title:'Начальные условия и область решения', description:'Уравнения Эйлера, начальные условия и область решения.', skills:['v2.OD.07','OD-04'], materials:[]},
  ]},
  // Курс классического ML ЦУ (12 недель). Новый перенос (ml-wNN-*, scripts/course_import.py) идёт первой главой;
  // старый перенос sq-ml-* помечен как легаси и будет убран.
  {id:'ml', title:'Машинное обучение', hall:'Зал Моделей', color:'#9A6A1F', sections:['ml_interview'], topics:[
    {id:'ml-w01', title:'Неделя 1 · Задачи ML, метрики и функционалы потерь', description:'Лонгриды недели 1, перенесённые дословно: постановка ML-задач, метрики и функционалы потерь регрессии и классификации, слайды презентации — в тексте.', skills:['SQ.ML.01'], materials:['ml-w01-intro','ml-w01-metrics']},
    {id:'ml-w02', title:'Неделя 2 · Контроль качества и метрические алгоритмы', description:'Кросс-валидация, подбор гиперпараметров, расстояния, ближайший центроид, kNN и регрессия Надарая–Ватсона.', skills:['SQ.ML.02'], materials:['ml-w02-validation','ml-w02-metric-algos']},
    {id:'ml-w03', title:'Неделя 3 · Линейная регрессия', description:'МНК и RSS, аналитическое решение и псевдообратная матрица, предобработка признаков, мультиколлинеарность, L1/L2-регуляризация, градиентный спуск и statsmodels.', skills:['SQ.ML.03'], materials:['ml-w03-linreg-1']},
    {id:'ml-w05', title:'Неделя 5 · Логистическая регрессия и SVM', description:'Линейный классификатор и отступ, логистическая регрессия и логлосс, SVM с жёстким и мягким зазором, двойственная задача и ядра, калибровка вероятностей.', skills:['SQ.ML.05'], materials:['ml-w05-logreg-svm']},
    {id:'ml-w06', title:'Неделя 6 · Решающие деревья', description:'Дерево как разбиение пространства признаков, жадное обучение CART, критерии Gini и энтропии, пропуски, категориальные признаки, важности признаков и переобучение.', skills:['SQ.ML.06'], materials:['ml-w06-trees']},
    {id:'ml-w07', title:'Неделя 7 · Сложность моделей и ансамбли', description:'Bias-variance-noise-разложение, переобучение и прунинг деревьев, ансамбли: усреднение и голосование, бэггинг и OOB, случайный лес, стекинг и блендинг.', skills:['SQ.ML.07'], materials:['ml-w07-complexity-ensembles']},
    {id:'ml-w08', title:'Неделя 8 · Случайный лес и градиентный бустинг', description:'Две случайности леса и предел усреднения, OOB, гиперпараметры и важность признаков; бустинг на остатках, антиградиент, значения листьев и ньютоновский шаг, классификация, сравнение леса и бустинга.', skills:['SQ.ML.08'], materials:['ml-w08-rf-gbdt-1']},
    {id:'ml-w09', title:'Неделя 9 · Библиотеки градиентного бустинга', description:'XGBoost: регуляризация, Gain и поиск сплитов по гистограммам; LightGBM: leafwise, GOSS, EFB и категориальные сплиты; CatBoost: ordered-режим и симметричные деревья; SketchBoost, YDF и сравнение библиотек.', skills:['SQ.ML.09'], materials:['ml-w09-gbdt-2']},
    {id:'ml-w10', title:'Неделя 10 · Uplift-моделирование', description:'Каузальный эффект и CATE, дизайн A/B-эксперимента; кривая CGC, AUUC, Uplift@K; T-, X- и R-Learner, uplift-деревья с дивергенциями KL, E и χ², Class Transformation.', skills:['SQ.ML.10'], materials:['ml-w10-uplift']},
    {id:'ml-w11', title:'Неделя 11 · Обучение без учителя', description:'Понижение размерности: GLRM, PCA, Isomap, LLE, SNE и t-SNE, UMAP, PaCMAP, LocalMAP и оценка проекций; кластеризация: k-means, HAC, DBSCAN, HDBSCAN и метрики качества.', skills:['SQ.ML.11'], materials:['ml-w11-unsupervised']},
    {id:'ml-w12', title:'Неделя 12 · Обнаружение аномалий', description:'Аномалия, шум и новизна; постановка задачи и метрики; статистические методы (IQR, z-оценка, KDE) и методы машинного обучения (kNN, LOF, prediction-based, One-Class SVM, изолирующий лес, ансамбли) и нейросетевые подходы; аномалии во временных рядах и обнаружение разладок.', skills:['SQ.ML.12'], materials:['ml-w12-anomalies']},
    {id:'ml-foundations', title:'Легаси · Основы, метрики и валидация', description:'Недели 1–2. Постановка ML-задач, функции потерь, кросс-валидация и метрические методы.', skills:['SQ.ML.01','SQ.ML.02'], materials:['sq-ml-01-intro','sq-ml-01-metrics','sq-ml-02-validation','sq-ml-02-metric-algos']},
    {id:'ml-linear', title:'Легаси · Линейные модели и SVM', description:'Недели 3–5. МНК и регуляризация, градиентные методы, логистическая регрессия, SVM и калибровка.', skills:['SQ.ML.03','SQ.ML.04','SQ.ML.05'], materials:['sq-ml-03-linreg-1','sq-ml-04-linreg-2','sq-ml-05-logreg-svm']},
    {id:'ml-ensembles', title:'Легаси · Деревья, сложность и ансамбли', description:'Недели 6–9. Решающие деревья, Bias–Variance, бэггинг, случайный лес и градиентный бустинг.', skills:['SQ.ML.06','SQ.ML.07','SQ.ML.08','SQ.ML.09'], materials:['sq-ml-06-trees','sq-ml-07-complexity-ensembles','sq-ml-08-rf-gbdt-1','sq-ml-09-gbdt-2']},
    {id:'ml-unsupervised', title:'Легаси · Прикладные и unsupervised-методы', description:'Недели 10–12. Аплифт-моделирование, понижение размерности, кластеризация и обнаружение аномалий.', skills:['SQ.ML.10','SQ.ML.11','SQ.ML.12'], materials:['sq-ml-10-uplift','sq-ml-11-unsupervised','sq-ml-12-anomalies']},
  ]},
  // Курс «Безопасность высоконагруженных систем» (VK × ВШЭ): текстов нет, теория составлена по слайдам лекций и семинаров.
  {id:'hls', title:'Безопасность высоконагруженных систем', hall:'Зал Бастионов', color:'#4F5B6B', sections:[], topics:[
    {id:'hls-w01', title:'Неделя 1 · Введение в архитектуру ИТ-систем', description:'Лекция и семинар 1 по слайдам: что такое архитектура ИТ-системы, девять доменов, модель C4, компоненты системы и границы доверия.', skills:['HLS.01'], materials:['hls-w01-architecture-intro']},
    {id:'hls-w02', title:'Неделя 2 · Монолиты и микросервисы', description:'Лекция и семинар 2 по слайдам: монолит и микросервисы, плюсы и минусы по пяти аспектам, кейс «Мессенджер M», оценка целесообразности перехода и блокеры, подходы к разбивке, минимальность и защита сервисов, выбор PoC.', skills:['HLS.02'], materials:['hls-w02-monolith-microservices']},
    {id:'hls-w03', title:'Неделя 3 · Переход от монолита к микросервису', description:'Лекция и семинар 3 по слайдам: основы отказоустойчивости, интернет-магазин и API Gateway, база данных, кеш и брокер, кейс сервиса бронирования билетов, согласованность и идемпотентность, наблюдаемость.', skills:['HLS.03'], materials:['hls-w03-monolith-to-microservices']},
    {id:'hls-w04', title:'Неделя 4 · Безопасная архитектура', description:'Лекция и семинар 4 по слайдам: принципы безопасной архитектуры, модель OSI, VLAN, VPN и VxLAN, маршрутизация, NAT и proxy, TCP-соединения, сетевые зоны, защита сервисов, сегментированная сеть магазина и правила межсетевых экранов.', skills:['HLS.04'], materials:['hls-w04-secure-architecture']},
    {id:'hls-w05', title:'Неделя 5 · Построение надёжных систем', description:'Лекция и семинар 5 по слайдам: надёжность в терминах ITIL и её измерение, DevOps, SRE и золотые сигналы, отказоустойчивая архитектура и база данных, резервные копии, распределение нагрузки.', skills:['HLS.05'], materials:['hls-w05-reliable-systems']},
    {id:'hls-w06', title:'Неделя 6 · Балансировка нагрузки', description:'Лекция и семинар 6 по слайдам: почему одного сервера мало, балансировка L4, L7 и DNS, сессии и алгоритмы, health checks, защита от перегрузки, автоскейлинг и circuit breaker.', skills:['HLS.06'], materials:['hls-w06-load-balancing']},
    {id:'hls-w07', title:'Неделя 7 · Встроенные меры защиты', description:'Лекция и семинар 7 по слайдам: Zero Trust, ACL и RBAC в Kubernetes, TLS и mTLS на NGINX, service mesh, метрики, логи и алерты.', skills:['HLS.07'], materials:['hls-w07-built-in-protection']},
    {id:'hls-w08', title:'Неделя 8 · Наложенные СЗИ: Anti-DDoS и WAF', description:'Лекция и семинар 8 по слайдам: встроенные и наложенные СЗИ, типы DDoS и методы защиты, rate limiting и ufw, WAF и ModSecurity, зоны DMZ/Internal/Secure, egress и внешние API.', skills:['HLS.08'], materials:['hls-w08-overlay-protection']},
    {id:'hls-w09', title:'Неделя 9 · Мониторинг ИТ-инфраструктуры', description:'Лекция и семинар 9 по слайдам: SLA/SLO/SLI и 9 подсистем мониторинга, метрики CPU/Vmemory/IO/NET/proc, Prometheus и Grafana, exporter_exporter, 7 метрик защиты от DDoS.', skills:['HLS.09'], materials:['hls-w09-monitoring']},
  ]},
];

// Курс ML исторически хранится под префиксом sq-ml-, но живёт в Атласе, а не в Сайд-квестах.
export function isLibraryCourseId(id?: string | null): boolean {
  return Boolean(id?.startsWith('sq-ml-'));
}
export function isSideQuestId(id?: string | null): boolean {
  return Boolean(id?.startsWith('sq-')) && !isLibraryCourseId(id);
}

// Учебный порядок тем по основным источникам (Strang 18.06SC, Apostol Vol. 1 & 2,
// Blitzstein–Hwang гл. 1–10, MIT 18.05 / STAT 415, Lehman–Leighton–Meyer / MIT 6.042J + 6.006,
// MIT 18.03SC). Сводные модули (*-C0*) идут после базовых конспектов, на которые опираются;
// междисциплинарные мосты (X-C0*) — в конце.
const TOPIC_ORDER: Record<string, number> = {
  // Линейная алгебра (Strang, MIT 18.06SC)
  'linalg-systems': 100, 'linalg-spaces': 110, 'linalg-maps': 120, 'LA-C01': 130,
  'linalg-determinants': 140, 'LA-C02': 150,
  'linalg-projections': 160, 'linalg-spectrum': 170, 'linalg-invariant-subspaces': 180,
  'linalg-matrix-operators': 190, 'LA-C03': 200, 'linalg-svd': 210, 'LA-C04': 220,
  // Анализ одной переменной (Apostol, Calculus Vol. 1)
  'calculus-foundations': 300, 'calculus-functions': 310, 'calculus-continuity': 320,
  'calculus-derivatives': 330, 'calculus-integration': 340, 'calculus-exponential': 350,
  'CA-C02': 360, 'CA-C03': 370,
  'calculus-sequences': 380, 'calculus-monotone-factorial': 385, 'calculus-taylor': 390, 'CA-C01': 400,
  'calculus-improper': 410, 'bh-gamma-gaussian-integrals': 420,
  'calculus-integral-estimates': 430, 'calculus-parameter-integrals': 440, 'CA-C04': 450,
  'calculus-power-series': 460, 'CA-C05': 470,
  // Многомерный анализ (Apostol, Calculus Vol. 2)
  'multivariable-fields': 500, 'multivariable-chain': 510, 'multivariable-extrema': 520, 'MV-C01': 530,
  'multivariable-integration': 540, 'multivariable-gaussian-forms': 550, 'MV-C02': 560,
  'optimization-gradient-descent': 565,
  // Вероятности (Blitzstein & Hwang, гл. 1–10)
  'bh-probability-counting': 600, 'bh-conditional-probability': 610,
  'probability-conditional-independence': 620, 'vault-bayes': 625, 'PR-C01': 630,
  'bh-random-variables': 640,
  'bh-expectation': 650, 'probability-tail-expectation': 655, 'vault-expectation': 660, 'PR-C03': 665,
  'bh-continuous-distributions': 670, 'bh-joint-distributions': 680, 'bh-transformations': 690, 'PR-C02': 695,
  'bh-conditional-expectation': 700, 'probability-conditional-density-moments': 705, 'PR-C04': 710,
  'bh-limit-theorems': 720, 'probability-clt-bit-errors': 725, 'probability-first-step-recurrences': 730, 'PR-C05': 740,
  // Статистика (MIT 18.05, Pishro-Nik, Penn State STAT 415)
  'stat-sampling': 800, 'stat-sample-summary': 805, 'stat-estimators': 810, 'stat-unbiased-estimators': 815,
  'stat-method-of-moments': 820, 'stat-exponential-moments': 825, 'stat-gamma-moments': 826,
  'stat-likelihood': 830, 'ST-C01': 840, 'stat-testing': 850, 'stat-confidence': 860, 'ST-C02': 870,
  // Дискретная математика (Lehman–Leighton–Meyer / MIT 6.042J + MIT 6.006)
  'discrete-foundations': 900, 'discrete-induction': 910, 'discrete-double-counting': 920, 'DS-C01': 930,
  'discrete-correctness': 940, 'discrete-complexity': 950, 'discrete-graphs': 960,
  'discrete-probabilistic-method': 970, 'discrete-sorting': 980, 'DS-C03': 990,
  'discrete-dynamic-programming': 1000, 'discrete-probability-dp': 1010, 'DS-C02': 1020,
  'asd-01-asymptotics': 1040, 'asd-02-master-theorem': 1045,
  'asd-03-linear-algorithms': 1050, 'asd-04-number-theory': 1055, 'asd-05-binary-search': 1060,
  'asd-06-basic-sorting': 1065, 'asd-07-efficient-sorting': 1070, 'asd-08-array-techniques': 1075,
  'asd-09-linear-structures': 1080, 'asd-10-hashing': 1085,
  'discrete-olympiad-logic': 1030, 'logic-leningrad-circles': 1032, 'discrete-counting': 1033, 'cu-logic-digest': 1035,
  // Дифференциальные уравнения (MIT 18.03SC + Apostol Vol. 2)
  'vault-first-order': 1100, 'ode-linear-first-order': 1110, 'ode-bernoulli-equations': 1120, 'OD-C01': 1130,
  'ode-complex-numbers': 1140, 'ode-second-order': 1150, 'ode-forcing': 1160,
  'ode-reduction': 1170, 'ode-systems': 1180, 'OD-C03': 1185, 'ode-initial-value-domains': 1190, 'OD-C02': 1200,
  // Междисциплинарные мосты и сводные материалы
  'X-C01': 1300, 'X-C02': 1310, 'vault-methods': 1320,
  // Машинное обучение (Курс ЦУ): новый перенос, затем легаси sq-ml-*
  'ml-w01-intro': 1720, 'ml-w01-metrics': 1725,
  'ml-w02-validation': 1740, 'ml-w02-metric-algos': 1745,
  'ml-w03-linreg-1': 1760, 'ml-w05-logreg-svm': 1800, 'ml-w06-trees': 1820, 'ml-w07-complexity-ensembles': 1840, 'ml-w08-rf-gbdt-1': 1860, 'ml-w09-gbdt-2': 1880, 'ml-w10-uplift': 1900, 'ml-w11-unsupervised': 1920, 'ml-w12-anomalies': 1940,
  'sq-ml-01-intro': 2000, 'sq-ml-01-metrics': 2010,
  'sq-ml-02-validation': 2020, 'sq-ml-02-metric-algos': 2030,
  'sq-ml-03-linreg-1': 2040, 'sq-ml-04-linreg-2': 2050, 'sq-ml-05-logreg-svm': 2060,
  'sq-ml-06-trees': 2070, 'sq-ml-07-complexity-ensembles': 2080,
  'sq-ml-08-rf-gbdt-1': 2090, 'sq-ml-09-gbdt-2': 2100,
  'sq-ml-10-uplift': 2110, 'sq-ml-11-unsupervised': 2120, 'sq-ml-12-anomalies': 2130,
  // Безопасность высоконагруженных систем (VK × ВШЭ)
  'hls-w01-architecture-intro': 2140,
  'hls-w02-monolith-microservices': 2150,
  'hls-w03-monolith-to-microservices': 2155,
  'hls-w04-secure-architecture': 2160,
  'hls-w05-reliable-systems': 2165,
  'hls-w06-load-balancing': 2170,
  'hls-w07-built-in-protection': 2175,
  'hls-w08-overlay-protection': 2180,
  'hls-w09-monitoring': 2185,
  // Сайд-квесты · Подготовка к Middle DS (AutoML и Антифрод-правила)
  'sq-af-01-ml-core': 2200, 'sq-af-02-rule-learning': 2210, 'sq-af-03-automl-opt': 2220,
  'sq-af-04-antifraud-domain': 2230, 'sq-af-05-sql-bigdata': 2240,
  'sq-af-06-resume-defense': 2250, 'sq-af-07-mock-interview': 2260, 'sq-af-08-solution-blueprint': 2270,
  // Сайд-квесты · Экзамен БВС (60 вопросов по 10 трактатам)
  'sq-bvs-01-architecture': 2300, 'sq-bvs-02-network-security': 2310, 'sq-bvs-03-reliability-itsm': 2320,
  'sq-bvs-04-db-dr': 2330, 'sq-bvs-05-lb-k8s': 2340, 'sq-bvs-06-built-in-security': 2350,
  'sq-bvs-07-ddos-waf': 2360, 'sq-bvs-08-tech-monitoring': 2370, 'sq-bvs-09-sec-monitoring': 2380,
  'sq-bvs-10-cheatsheet': 2390,
};

function topicOrder(id: string): number | undefined {
  const chapter = data140.indexOf(id);
  if (chapter >= 0) return 600 + chapter * 10;
  const rank = TOPIC_ORDER[id];
  return legacyProbability.includes(id) && rank !== undefined ? 1000 + rank : rank;
}

export function sortMaterials<T extends AtlasMaterial>(items: T[], universe: AtlasMaterial[] = items): T[] {
  const byId = new Map(universe.map(m => [m.id, m]));
  const memo = new Map<string, number>();
  function depth(id: string, stack = new Set<string>()): number {
    if (memo.has(id)) return memo.get(id)!;
    const node = byId.get(id);
    if (!node || stack.has(id)) return 0;
    const parents = (node.prerequisites || []).filter(p => byId.has(p));
    if (!parents.length) {
      memo.set(id, 0);
      return 0;
    }
    const next = new Set(stack);
    next.add(id);
    const value = 1 + Math.max(...parents.map(p => depth(p, next)));
    memo.set(id, value);
    return value;
  }
  const effectiveDepth = (m: AtlasMaterial) =>
    m.provenance?.kind === 'source_worked_example' ? Math.max(0, depth(m.id) - 0.5) : depth(m.id);
  const minSkill = (m: AtlasMaterial) =>
    m.skill_ids?.length ? Math.min(...m.skill_ids.map(skillRank)) : 999;

  return [...items].sort((a, b) => {
    const aRank = topicOrder(a.id), bRank = topicOrder(b.id);
    if (aRank !== undefined && bRank !== undefined) return aRank - bRank || a.id.localeCompare(b.id);
    if (aRank !== undefined || bRank !== undefined) return aRank !== undefined ? -1 : 1;
    return materialGroupRank(a) - materialGroupRank(b)
      || effectiveDepth(a) - effectiveDepth(b)
      || minSkill(a) - minSkill(b)
      || a.id.localeCompare(b.id);
  });
}

export function topicMaterials(topic: AtlasTopic, materials: AtlasMaterial[], problems: AtlasProblem[]) {
  const matched = materials.filter(material => topic.materials.includes(material.id)
    || (!atlasDisciplines.some(d=>d.topics.some(t=>t.materials.includes(material.id))) && (
      material.skill_ids?.some(skill=>topic.skills.includes(skill))
      || problems.some(problem=>problem.topic_id===material.id && topic.skills.includes(problem.primary_skill_id)))));
  return sortMaterials(matched, materials);
}

/**
 * Чистый вид дисциплины для обзора библиотеки (решение 2026-12-10): серия трактатов одного источника
 * в порядке источника. Полный состав со сводными модулями и добавками — на карточке дисциплины.
 * Дисциплина без серии показывает материалы своих тем в учебном порядке (курсы ЦУ уже чистые).
 */
export const disciplineSeries: Record<string, string[]> = {
  // Gilbert Strang, MIT 18.06SC
  linalg: ['linalg-systems', 'linalg-spaces', 'linalg-maps', 'linalg-determinants', 'linalg-projections', 'linalg-spectrum', 'linalg-svd'],
  // Tom M. Apostol, Calculus, vol. 1 и vol. 2; градиентный спуск (Kochenderfer–Wheeler) — по решению владельца в матане
  calculus: [
    'calculus-foundations', 'calculus-functions', 'calculus-continuity', 'calculus-derivatives', 'calculus-integration',
    'calculus-exponential', 'calculus-sequences', 'calculus-taylor', 'calculus-improper', 'calculus-integral-estimates',
    'calculus-parameter-integrals', 'calculus-power-series',
    'multivariable-fields', 'multivariable-chain', 'multivariable-extrema', 'multivariable-integration',
    'optimization-gradient-descent',
  ],
  // Berkeley Data 140, затем статистика по MIT 18.05
  probability: [...data140, 'stat-sampling', 'stat-likelihood', 'stat-testing', 'stat-confidence'],
  'probability-legacy': legacyProbability,
  // Lehman–Leighton–Meyer, Mathematics for Computer Science, и конспекты того же MIT 6.042J
  discrete: ['discrete-foundations', 'discrete-induction', 'discrete-double-counting', 'discrete-correctness', 'discrete-complexity', 'discrete-graphs', 'discrete-probabilistic-method'],
  // Генкин–Итенберг–Фомин, олимпиадная логика (Lehman–Leighton–Meyer), подсчёт (Levin), выжимка ЦУ
  logic: ['logic-leningrad-circles', 'discrete-olympiad-logic', 'discrete-counting', 'cu-logic-digest'],
  // Лонгриды ЦУ «Алгоритмы и структуры данных»
  algorithms: [
    'asd-01-asymptotics', 'asd-02-master-theorem', 'asd-03-linear-algorithms', 'asd-04-number-theory', 'asd-05-binary-search',
    'asd-06-basic-sorting', 'asd-07-efficient-sorting', 'asd-08-array-techniques', 'asd-09-linear-structures', 'asd-10-hashing',
  ],
  // MIT 18.03SC
  ode: ['ode-linear-first-order', 'ode-complex-numbers', 'ode-second-order', 'ode-forcing', 'ode-systems'],
};

export type ColumnRow<M extends AtlasMaterial = AtlasMaterial> = {material: M; problems: AtlasProblem[]};

/** Строки колонны обзора: серия дисциплины с переносами трека, только опубликованное и относящееся к треку. */
export function columnRows<M extends AtlasMaterial>(
  discipline: AtlasDiscipline,
  materials: M[],
  problems: AtlasProblem[],
  track?: TrackMeta | null,
): ColumnRow<M>[] {
  const moves = track?.library_moves || {};
  const byId = new Map(materials.map(m => [m.id, m]));
  const own = disciplineSeries[discipline.id]
    || sortMaterials(discipline.topics.flatMap(t => topicMaterials(t, materials, problems)), materials).map(m => m.id);
  const ids = [
    ...own.filter(id => !moves[id] || moves[id] === discipline.id),
    ...Object.keys(moves).filter(id => moves[id] === discipline.id && !own.includes(id)),
  ];
  const allowed = track?.skill_ids?.length ? new Set(track.skill_ids) : null;
  const rows: ColumnRow<M>[] = [];
  for (const id of new Set(ids)) {
    const material = byId.get(id);
    if (!material || !(material.materials.core || material.materials.theory)) continue;
    if (material.role === 'digest' && !(track && material.track_ids?.includes(track.id))) continue;
    const bound = legacyProbability.includes(id) ? [] : problems.filter(p => p.topic_id === id && (!p.pool || p.pool === 'train'));
    const scoped = allowed ? bound.filter(p => allowed.has(p.primary_skill_id)) : bound;
    if (allowed && !scoped.length && !(material.skill_ids || []).some(s => allowed.has(s))) continue;
    rows.push({material, problems: sortProblems(bound)});
  }
  return rows;
}

export function readingMarks(release: string): Record<string, {material: string; chapter?: number}> {
  try {
    const value=JSON.parse(localStorage.getItem('crucible-atlas-reading:'+release)||'{}');
    if(!value||typeof value!=='object'||Array.isArray(value))return {};
    return Object.fromEntries(Object.entries(value).filter(([,mark])=>{
      if(!mark||typeof mark!=='object')return false;
      const item=mark as {material?: unknown; chapter?: unknown};
      return ['core','theory'].includes(String(item.material))&&(item.chapter===undefined||Number.isSafeInteger(item.chapter)&&Number(item.chapter)>=0);
    })) as Record<string,{material: string; chapter?: number}>;
  } catch {return {};}
}
export function rememberAtlasReading(release: string, id: string, material: string, chapter?: number) {
  try {localStorage.setItem('crucible-atlas-reading:'+release, JSON.stringify({...readingMarks(release),[id]:{material,chapter}}));} catch { /* Локальная отметка чтения не влияет на учебные факты. */ }
}

export function sortProblems<T extends AtlasProblem>(problems: T[]): T[] {
  const num = (id: string) => {
    const m = /^P-(\d+)$/.exec(id);
    return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
  };
  return [...problems].sort((a, b) =>
    (SECTION_RANK[a.section] ?? 99) - (SECTION_RANK[b.section] ?? 99)
    || skillRank(a.primary_skill_id) - skillRank(b.primary_skill_id)
    || (LEVEL_RANK[a.level] ?? 9) - (LEVEL_RANK[b.level] ?? 9)
    || num(a.id) - num(b.id)
    || a.id.localeCompare(b.id)
  );
}

export function topicProblems(topic:AtlasTopic|undefined,problems:AtlasProblem[]) {
  return sortProblems(problems.filter(problem=>(!problem.pool||problem.pool==='train')&&(!topic||topic.skills.includes(problem.primary_skill_id))));
}

export function findAtlasLocation(
  materialId: string,
  materials: AtlasMaterial[],
  problems: AtlasProblem[],
): {discipline: AtlasDiscipline; topic: AtlasTopic} | undefined {
  for (const discipline of atlasDisciplines) {
    for (const topic of discipline.topics) {
      if (topicMaterials(topic, materials, problems).some(m => m.id === materialId)) {
        return {discipline, topic};
      }
    }
  }
  return undefined;
}

export function nextOrderedMaterial(
  currentId: string,
  materials: AtlasMaterial[],
  currentKind?: 'core' | 'theory',
): {material: AtlasMaterial; kind: 'core' | 'theory'} | undefined {
  const isSideQuest = isSideQuestId(currentId);
  const series = data140.includes(currentId) ? data140 : legacyProbability.includes(currentId) ? legacyProbability : null;
  const published = sortMaterials(
    materials.filter(m => (series ? series.includes(m.id) : isSideQuestId(m.id) === isSideQuest) && (m.materials?.core || m.materials?.theory)),
    materials,
  );
  const idx = published.findIndex(m => m.id === currentId);
  if (idx < 0 || idx + 1 >= published.length) return undefined;
  const next = published[idx + 1];
  const kind: 'core' | 'theory' =
    currentKind === 'theory'
      ? (next.materials.theory ? 'theory' : 'core')
      : (next.materials.core ? 'core' : 'theory');
  return {material: next, kind};
}

export function materialProblems(
  material: AtlasMaterial | undefined,
  problems: AtlasProblem[],
  allMaterials: AtlasMaterial[] = [],
): AtlasProblem[] {
  if (!material || legacyProbability.includes(material.id)) return [];
  const train = problems.filter(p => !p.pool || p.pool === 'train');
  const direct = train.filter(p =>
    p.topic_id === material.id
    || (!data140.includes(material.id) && Boolean(material.skill_ids?.includes(p.primary_skill_id)))
    || Boolean(p.theory_sections?.some(ref => ref.startsWith(material.id + '/'))),
  );
  if (direct.length > 0 || data140.includes(material.id)) return sortProblems(direct);
  const location = findAtlasLocation(material.id, allMaterials.length ? allMaterials : [material], train);
  if (location) return topicProblems(location.topic, train);
  return [];
}

export function isDigestMaterial(m: AtlasMaterial): boolean {
  return m.role === 'digest' || m.provenance?.kind === 'track_digest';
}

export function isProblemInTrack(problem: Pick<AtlasProblem, 'primary_skill_id' | 'section'>, track?: TrackMeta | null): boolean {
  if (track?.skill_ids?.length) return track.skill_ids.includes(problem.primary_skill_id);
  return !track?.sections?.length || track.sections.includes(problem.section);
}

export function isTopicInTrack(topic: AtlasTopic, track?: TrackMeta | null): boolean {
  if (!track) return true;
  if (track.skill_ids?.length) {
    const allowed = new Set(track.skill_ids);
    return topic.skills.some(s => allowed.has(s));
  }
  return true;
}

export function isDisciplineInTrack(discipline: AtlasDiscipline, track?: TrackMeta | null): boolean {
  if (!track) return true;
  if (track.sections?.length && !discipline.sections.some(sec => track.sections.includes(sec))) {
    return false;
  }
  if (track.skill_ids?.length) {
    return discipline.topics.some(t => isTopicInTrack(t, track));
  }
  return true;
}

/** Дисциплина материала: по месту темы в атласе, иначе по префиксу идентификатора. */
export function materialDiscipline(
  materialId: string | undefined,
  materials: AtlasMaterial[],
  problems: AtlasProblem[],
): MaterialDiscipline | undefined {
  if (!materialId) return undefined;
  const loc = findAtlasLocation(materialId, materials, problems);
  return (loc && atlasDiscipline(loc.discipline.id, loc.discipline.title, loc.discipline.hall)) || disciplineByMaterialId(materialId);
}

/* Вспышка темы при переходе в Библиотеку из открытой теории: одноразовая заявка, её забирает атлас после прокрутки. */
let atlasBeacon: {topic: string; material?: string} | null = null;

export function requestAtlasBeacon(topic: string, material?: string) {
  atlasBeacon = {topic, material};
}

export function takeAtlasBeacon(topic: string): {topic: string; material?: string} | null {
  const beacon = atlasBeacon?.topic === topic ? atlasBeacon : null;
  atlasBeacon = null;
  return beacon;
}
