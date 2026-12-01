import {sortMaterials} from './LibraryAtlasModel';
import type {AtlasMaterial} from './LibraryAtlasModel';

export type SideQuestStep = {
  id: string;
  roman: string;
  title: string;
  status: 'ready' | 'soon' | 'planned';
  statusLabel: string;
  detail: string;
};

export type SideQuestTrackModule = {
  id: string;
  questId: string;
  order: number;
  stageId: string;
  stageRoman: string;
  stageTitle: string;
  hours: string;
  title: string;
  summary: string;
  tags: string[];
  badgeLabel: string;
};

export type SideQuestDef = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  status: 'active' | 'stub';
  statusLabel: string;
  shelfId: string;
  timeBudget?: string;
  summary: string;
  coverageNote: string;
  steps: SideQuestStep[];
  modules?: SideQuestTrackModule[];
};

export type SideQuestTopicMeta = {
  id: string;
  week: number;
  blockId: string;
  title: string;
  summary: string;
  tags: string[];
  sourceMode: 'longread_slides' | 'slides_only';
  sourceLabel: string;
};

export type SideQuestBlock = {
  id: string;
  roman: string;
  title: string;
  subtitle: string;
  topics: SideQuestTopicMeta[];
};

export function isSideQuestTopic(topic?: {id?: string; provenance?: {kind?: string}} | null): boolean {
  if (!topic) return false;
  const kind = topic.provenance?.kind;
  return kind === 'side_quest_source' || kind === 'side_quest_track' || Boolean(topic.id?.startsWith('sq-'));
}

export const AUTOML_ANTIFRAUD_MODULES: SideQuestTrackModule[] = [
  {
    id: 'sq-af-01-ml-core',
    questId: 'automl-antifraud',
    order: 1,
    stageId: 'stage-ml',
    stageRoman: 'I',
    stageTitle: 'База ML под антифрод',
    hours: '1,5–3 ч',
    title: 'Классический ML под антифрод — метрики, валидация, GBDT и аномалии',
    summary:
      'Сжатая выжимка из 12-недельного курса со ссылками на опорные главы: PR-AUC, Recall@FPR, OOT+GroupCV, LASSO, калибровка вероятностей, XGBoost/LightGBM/CatBoost ODT и HDBSCAN.',
    tags: ['PR-AUC', 'Recall@FPR', 'OOT + GroupCV', 'L1 LASSO', 'CatBoost ODT', 'HDBSCAN'],
    badgeLabel: 'Сжатая база ML',
  },
  {
    id: 'sq-af-02-rule-learning',
    questId: 'automl-antifraud',
    order: 2,
    stageId: 'stage-rd',
    stageRoman: 'II',
    stageTitle: 'R&D ядро — Rule Learning и AutoML',
    hours: '2–3,5 ч',
    title: 'Rule Learning, Set Cover и извлечение правил из ансамблей',
    summary:
      'DNF и маржинальный прирост, IREP/RIPPER (FOIL + MDL), IDS/CORELS, RuleFit (L1), Skope-Rules, Weighted Set Cover, субмодулярность (1 − 1/e), MILP/Column Generation и сжатие легаси-базы.',
    tags: ['RIPPER', 'RuleFit', 'Skope-Rules', 'Set Cover', 'Submodularity', 'MILP'],
    badgeLabel: 'R&D алгоритмы',
  },
  {
    id: 'sq-af-03-automl-opt',
    questId: 'automl-antifraud',
    order: 3,
    stageId: 'stage-rd',
    stageRoman: 'II',
    stageTitle: 'R&D ядро — Rule Learning и AutoML',
    hours: '1–2 ч',
    title: 'AutoML-архитектура и оптимизация пайплайнов правил',
    summary:
      '5-слойный пайплайн, ускорение через uint64 bitsets, Optuna (TPE/MOTPE) и Парето-фронт, защита от data snooping (min_support, FDR, 3 временных окна, PSI) и AST-компиляция в прод.',
    tags: ['Bitsets', 'Optuna MOTPE', 'Парето-фронт', 'FDR', 'Data Snooping', 'PSI'],
    badgeLabel: 'AutoML и HPO',
  },
  {
    id: 'sq-af-04-antifraud-domain',
    questId: 'automl-antifraud',
    order: 4,
    stageId: 'stage-domain',
    stageRoman: 'III',
    stageTitle: 'Домен, SQL и Big Data',
    hours: '1,5–2,5 ч',
    title: 'Домен антифрода и ML System Design системы правил',
    summary:
      'Схемы (Card Testing, CNP, ATO, APP, мулы, SIM-swap), velocity/ratio/graph признаки, Selection Bias и Delayed Feedback, Shadow Mode, Exploration и полный разбор System Design.',
    tags: ['ATO / CNP / APP', 'Velocity фичи', 'Selection Bias', 'Shadow Mode', 'System Design'],
    badgeLabel: 'Домен + Design',
  },
  {
    id: 'sq-af-05-sql-bigdata',
    questId: 'automl-antifraud',
    order: 5,
    stageId: 'stage-domain',
    stageRoman: 'III',
    stageTitle: 'Домен, SQL и Big Data',
    hours: '1,5–2,5 ч',
    title: 'SQL, Python (Pandas/Polars) и Big Data (PySpark, Hadoop, Hive)',
    summary:
      '6 разборных SQL-задач на оконные функции и Point-in-Time без утечек, Polars LazyFrame vs Pandas, HDFS/Parquet/Partition/Bucket, Shuffle, Broadcast Join и Data Skew (Salting + AQE).',
    tags: ['SQL Window', 'Polars', 'PySpark', 'Hive / Parquet', 'Broadcast Join', 'Data Skew'],
    badgeLabel: 'Инженерия данных',
  },
  {
    id: 'sq-af-06-resume-defense',
    questId: 'automl-antifraud',
    order: 6,
    stageId: 'stage-interview',
    stageRoman: 'IV',
    stageTitle: 'Бэкграунд, видение и мок',
    hours: '1,5–2,5 ч',
    title: 'Защита опыта — Tactile-JEPA, PatchSuccessResearch и МИЭМ/VK',
    summary:
      'Мост от резюме к антифроду, точные цифры и детали PatchSuccessResearch (729 тыс. строк, 8 групп, ρ=0,87, правило q95/q99, LAT-loc) и Tactile-JEPA, плюс 8 каверзных вопросов.',
    tags: ['PatchSuccessResearch', 'Tactile-JEPA', '729k + GroupCV', 'Калибровка q95/q99', 'R&D питч'],
    badgeLabel: 'Защита резюме',
  },
  {
    id: 'sq-af-07-mock-interview',
    questId: 'automl-antifraud',
    order: 7,
    stageId: 'stage-interview',
    stageRoman: 'IV',
    stageTitle: 'Бэкграунд, видение и мок',
    hours: '1–2 ч',
    title: 'Пробное собеседование — блиц, кейсы и план на 10–20 часов',
    summary:
      'Экспресс- и полный таймлайн (10 ч / 20 ч) + симуляция 4 раундов собеседования: технический блиц, live-coding SQL/PySpark, R&D System Design кейсы и вопросы команде.',
    tags: ['План 10–20 ч', 'Блиц', 'Live-coding', 'Мини-кейсы', 'Вопросы команде'],
    badgeLabel: 'Пробный собес',
  },
  {
    id: 'sq-af-08-solution-blueprint',
    questId: 'automl-antifraud',
    order: 8,
    stageId: 'stage-interview',
    stageRoman: 'IV',
    stageTitle: 'Бэкграунд, видение и мок',
    hours: '1–1,5 ч',
    title: 'Видение решения — дерево развилок и план R&D',
    summary:
      'Готовая архитектурная позиция с 6 развилками от неизвестных данных, планом эволюции MVP → V1 → V2, интерактивным тренажёром решений и отработкой контраргументов интервьюера.',
    tags: ['Дерево развилок', 'MVP → V2', 'Selection Bias', 'Bitsets', 'Первые 30 дней'],
    badgeLabel: 'Видение R&D',
  },
];

export const SIDE_QUESTS: SideQuestDef[] = [
  {
    id: 'automl-antifraud',
    eyebrow: 'Активный трек · Вакансия Middle DS / ML',
    title: 'AutoML и Антифрод-правила — Middle DS',
    subtitle: 'R&D-трек подготовки на 10–20 часов · Rule Learning, Set Cover, домен, Big Data, защита резюме и видение решения',
    status: 'active',
    statusLabel: 'Готово · 8 модулей (10–20 ч)',
    shelfId: 'automl-antifraud',
    timeBudget: '10–20 часов (8 модулей)',
    summary:
      'Прицельная программа подготовки к Middle-собеседованию в R&D-проект по автоматической оптимизации и генерации антифрод-правил: сжатый классический ML, Rule Learning + Set Cover + MILP, архитектура AutoML, домен антифрода, SQL/Polars/PySpark, защита резюме и готовое дерево развилок решения.',
    coverageNote:
      'Структура: 4 этапа, 8 модулей с диаграммами, интерактивными проверками, SQL-задачами, R&D-кейсами и прямыми ссылками в опорную библиотеку ML только там, где нужно углубить базу.',
    steps: [
      {
        id: 'stage-ml',
        roman: 'I',
        title: 'База ML под антифрод',
        status: 'ready',
        statusLabel: 'Модуль 1',
        detail: 'PR-AUC, Recall@FPR, OOT+GroupCV, L1, калибровка, GBDT и кластеризация фрода.',
      },
      {
        id: 'stage-rd',
        roman: 'II',
        title: 'R&D ядро — Rule Learning и AutoML',
        status: 'ready',
        statusLabel: 'Модули 2–3',
        detail: 'RIPPER, RuleFit, Skope-Rules, Set Cover, субмодулярность, MILP, Bitsets и MOTPE.',
      },
      {
        id: 'stage-domain',
        roman: 'III',
        title: 'Домен, SQL и Big Data',
        status: 'ready',
        statusLabel: 'Модули 4–5',
        detail: 'Схемы фрода, Selection Bias, System Design, оконный SQL, Polars и PySpark/Hive.',
      },
      {
        id: 'stage-interview',
        roman: 'IV',
        title: 'Бэкграунд, видение и мок',
        status: 'ready',
        statusLabel: 'Модули 6–8',
        detail: 'Защита PatchSuccessResearch и Tactile-JEPA, дерево развилок решения и 4 раунда mock-собеса.',
      },
    ],
    modules: AUTOML_ANTIFRAUD_MODULES,
  },
  {
    id: 'ml-interview',
    eyebrow: 'Базовый курс · Опорная библиотека',
    title: 'Подготовка к ML-собеседованию',
    subtitle: 'Классическое машинное обучение · 12 недель курса ЦУ',
    status: 'stub',
    statusLabel: 'База ML собрана (14 трактатов)',
    shelfId: 'ml-cu-2026',
    summary:
      'Полная опорная библиотека по классическому ML из 12 недель курса: от метрик, валидации и линейных моделей до бустинга, uplift, кластеризации и детекции аномалий. Используйте как справочник при прохождении прикладных треков.',
    coverageNote:
      'Покрытие: 12 недель классического ML. Глубокое обучение, NLP, CV и RecSys не входят в этот курс и подключаются в прикладных треках отдельно.',
    steps: [
      {
        id: 'base',
        roman: 'I',
        title: 'Опорная библиотека ML (12 недель)',
        status: 'ready',
        statusLabel: 'Готово',
        detail: '14 трактатов из лонгридов и презентаций курса: формулы, плюсы/минусы, примеры и итоговые шпаргалки.',
      },
      {
        id: 'qa',
        roman: 'II',
        title: 'Типовые вопросы, ловушки и блиц-проверки',
        status: 'soon',
        statusLabel: 'В треках',
        detail: 'Прикладные вопросы и разборы собираются в специализированных треках (первый — AutoML и Антифрод).',
      },
      {
        id: 'mock',
        roman: 'III',
        title: 'Разбор кейсов и пробные раунды',
        status: 'planned',
        statusLabel: 'В треках',
        detail: 'Сценарии системного ML-дизайна под конкретные вакансии и домены.',
      },
    ],
  },
];

export const ML_COURSE_BLOCKS: SideQuestBlock[] = [
  {
    id: 'block-1',
    roman: 'I',
    title: 'Основы, метрики и валидация',
    subtitle: 'Недели 0–2 · постановка ML-задач, функции потерь, кросс-валидация и метрические методы',
    topics: [
      {
        id: 'sq-ml-01-intro',
        week: 1,
        blockId: 'block-1',
        title: 'Основные задачи ML и жизненный цикл',
        summary: 'Регрессия, классификация, кластеризация, понижение размерности, аномалии и 7 этапов ML lifecycle.',
        tags: ['ML lifecycle', 'регрессия', 'классификация', 'unsupervised'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-01-metrics',
        week: 1,
        blockId: 'block-1',
        title: 'Метрики и функционалы потерь в регрессии и классификации',
        summary: 'MSE, MAE, Huber, Quantile, MSLE, R², матрица ошибок, Precision/Recall, F-мера, ROC-AUC, PR-AUC, LogLoss.',
        tags: ['Huber loss', 'Quantile', 'ROC-AUC', 'PR-AUC', 'LogLoss'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-02-validation',
        week: 2,
        blockId: 'block-1',
        title: 'Контроль качества, кросс-валидация и выбор модели',
        summary: 'Holdout, k-Fold, Group/Stratified, Nested CV, временные ряды (TimeSeriesSplit) и подбор гиперпараметров.',
        tags: ['k-Fold', 'Stratified', 'GroupCV', 'Nested CV', 'TimeSeriesSplit'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-02-metric-algos',
        week: 2,
        blockId: 'block-1',
        title: 'Метрические алгоритмы — расстояния, kNN и Надарая–Ватсона',
        summary: 'Метрики расстояний, ближайший центроид, взвешенный kNN, проклятие размерности, ядерное сглаживание и Fast kNN.',
        tags: ['kNN', 'Надарая–Ватсона', 'косинусное расстояние', 'KD-tree'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
    ],
  },
  {
    id: 'block-2',
    roman: 'II',
    title: 'Линейные модели и SVM',
    subtitle: 'Недели 3–5 · аналитика и градиентные методы для регрессии, вероятностная классификация и зазор',
    topics: [
      {
        id: 'sq-ml-03-linreg-1',
        week: 3,
        blockId: 'block-2',
        title: 'Линейная регрессия (ч. 1) — МНК, аналитическое решение и регуляризация',
        summary: 'RSS, нормальное уравнение МНК, вырожденность и мультиколлинеарность, Ridge (L2), LASSO (L1) и Elastic Net.',
        tags: ['МНК', 'мультиколлинеарность', 'Ridge', 'LASSO', 'Elastic Net'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-04-linreg-2',
        week: 4,
        blockId: 'block-2',
        title: 'Линейная регрессия (ч. 2) — GD, SGD, предобработка и интерпретация',
        summary: 'Градиентный спуск, шаг обучения, масштаб признаков, SGD, кодирование категориальных признаков и веса модели.',
        tags: ['GD', 'SGD', 'StandardScaler', 'OHE', 'влияние признаков'],
        sourceMode: 'slides_only',
        sourceLabel: 'Только презентация (55 слайдов)',
      },
      {
        id: 'sq-ml-05-logreg-svm',
        week: 5,
        blockId: 'block-2',
        title: 'Логистическая регрессия, SVM и калибровка вероятностей',
        summary: 'Отступ, сигмоида и MLE, LogLoss, разделяющая гиперплоскость, soft-margin SVM, kernel trick и калибровка.',
        tags: ['сигмоида', 'MLE', 'SVM', 'kernel trick', 'калибровка'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
    ],
  },
  {
    id: 'block-3',
    roman: 'III',
    title: 'Деревья, сложность и ансамбли',
    subtitle: 'Недели 6–9 · решающие деревья, Bias–Variance, бэггинг, случайный лес и градиентный бустинг',
    topics: [
      {
        id: 'sq-ml-06-trees',
        week: 6,
        blockId: 'block-3',
        title: 'Решающие деревья — критерии разбиения и обучение',
        summary: 'Предикаты в узлах, критерии информативности (Джини, энтропия, MSE), жадное построение и категориальные сплиты.',
        tags: ['CART', 'Gini', 'энтропия', 'жадный сплит'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-07-complexity-ensembles',
        week: 7,
        blockId: 'block-3',
        title: 'Сложность моделей, Bias–Variance и ансамбли',
        summary: 'Разложение ошибки Bias–Variance–Noise, переобучение деревьев (pre/post-pruning), бэггинг и стекинг.',
        tags: ['Bias–Variance', 'pruning', 'bagging', 'stacking'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-08-rf-gbdt-1',
        week: 8,
        blockId: 'block-3',
        title: 'Случайные леса и градиентный бустинг (ч. 1)',
        summary: 'Декорреляция деревьев, OOB, Extra Trees, важность признаков, остатки, антиградиент и шаг Ньютона в GBDT.',
        tags: ['Random Forest', 'OOB', 'Extra Trees', 'GBDT', 'шаг Ньютона'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-09-gbdt-2',
        week: 9,
        blockId: 'block-3',
        title: 'Градиентный бустинг (ч. 2) — XGBoost, LightGBM, CatBoost и SketchBoost',
        summary: 'Вторая производная и регуляризация листьев в XGBoost, GOSS/EFB в LightGBM, ordered boosting в CatBoost, SketchBoost.',
        tags: ['XGBoost', 'LightGBM', 'CatBoost', 'Ordered Target Statistics'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
    ],
  },
  {
    id: 'block-4',
    roman: 'IV',
    title: 'Прикладные и Unsupervised-методы',
    subtitle: 'Недели 10–12 · uplift-моделирование, понижение размерности, кластеризация и обнаружение аномалий',
    topics: [
      {
        id: 'sq-ml-10-uplift',
        week: 10,
        blockId: 'block-4',
        title: 'Аплифт-моделирование — A/B-дизайн, метрики и мета-модели',
        summary: 'CATE, дизайн A/B-эксперимента, Qini/AUUC и Uplift@K, T/S/X-learners, трансформация классов и uplift-деревья.',
        tags: ['Uplift', 'CATE', 'AUUC', 'T-learner', 'X-learner'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-11-unsupervised',
        week: 11,
        blockId: 'block-4',
        title: 'Обучение без учителя — понижение размерности и кластеризация',
        summary: 'GLRM и PCA, Isomap, LLE, t-SNE, UMAP, PaCMAP/LocalMAP, K-Means, иерархическая кластеризация, DBSCAN и HDBSCAN.',
        tags: ['PCA', 't-SNE', 'UMAP', 'K-Means', 'DBSCAN', 'HDBSCAN'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
      {
        id: 'sq-ml-12-anomalies',
        week: 12,
        blockId: 'block-4',
        title: 'Обнаружение аномалий — табличные данные, временные ряды и CPD',
        summary: 'Аномалии vs шум vs новизна, PyOD, Isolation Forest, LOF, One-Class SVM, автоэнкодеры, ряды и Change Point Detection.',
        tags: ['PyOD', 'Isolation Forest', 'LOF', 'One-Class SVM', 'CPD'],
        sourceMode: 'longread_slides',
        sourceLabel: 'Лонгрид + презентация',
      },
    ],
  },
];

export const ALL_ML_TOPICS: SideQuestTopicMeta[] = ML_COURSE_BLOCKS.flatMap(b => b.topics);
export const ALL_TRACK_MODULES: SideQuestTrackModule[] = SIDE_QUESTS.flatMap(q => q.modules || []);

export function sideQuestTopicMeta(topicId: string): SideQuestTopicMeta | SideQuestTrackModule | undefined {
  return ALL_ML_TOPICS.find(t => t.id === topicId) || ALL_TRACK_MODULES.find(m => m.id === topicId);
}

export function sideQuestBlockForTopic(topicId: string): SideQuestBlock | undefined {
  return ML_COURSE_BLOCKS.find(b => b.topics.some(t => t.id === topicId));
}

function sideQuestTrackPrefix(id: string): string {
  const match = id.match(/^(sq-[a-z0-9]+-)/);
  return match ? match[1] : 'sq-';
}

export function nextSideQuestMaterial(
  currentId: string,
  materials: AtlasMaterial[],
  currentKind?: 'core' | 'theory',
): {material: AtlasMaterial; kind: 'core' | 'theory'} | undefined {
  const prefix = sideQuestTrackPrefix(currentId);
  const published = sortMaterials(
    materials.filter(
      m => isSideQuestTopic(m) && m.id.startsWith(prefix) && (m.materials?.core || m.materials?.theory),
    ),
    materials,
  );
  const idx = published.findIndex(m => m.id === currentId);
  if (idx < 0 || idx + 1 >= published.length) return undefined;
  const next = published[idx + 1];
  const kind: 'core' | 'theory' =
    currentKind === 'core'
      ? (next.materials.core ? 'core' : 'theory')
      : (next.materials.theory ? 'theory' : 'core');
  return {material: next, kind};
}
