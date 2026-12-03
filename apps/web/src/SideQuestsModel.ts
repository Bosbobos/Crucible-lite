import {isLibraryCourseId, isSideQuestId, sortMaterials} from './LibraryAtlasModel';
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

export function isSideQuestTopic(topic?: {id?: string; provenance?: {kind?: string}} | null): boolean {
  if (!topic) return false;
  if (isLibraryCourseId(topic.id)) return false;
  return topic.provenance?.kind === 'side_quest_track' || isSideQuestId(topic.id);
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
      'Сжатая выжимка из 12-недельного курса ML со ссылками на главы Атласа: PR-AUC, Recall@FPR, OOT+GroupCV, LASSO, калибровка вероятностей, XGBoost/LightGBM/CatBoost ODT и HDBSCAN.',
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
      'Структура: 4 этапа, 8 модулей с диаграммами, интерактивными проверками, SQL-задачами, R&D-кейсами и прямыми ссылками на курс ML в Атласе только там, где нужно углубить базу.',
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
];

export const ALL_TRACK_MODULES: SideQuestTrackModule[] = SIDE_QUESTS.flatMap(q => q.modules || []);

export function sideQuestTopicMeta(topicId: string): SideQuestTrackModule | undefined {
  return ALL_TRACK_MODULES.find(m => m.id === topicId);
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
