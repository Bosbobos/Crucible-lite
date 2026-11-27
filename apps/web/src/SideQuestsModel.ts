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

export type SideQuestDef = {
  id: string;
  title: string;
  subtitle: string;
  status: 'stub';
  statusLabel: string;
  shelfId: string;
  summary: string;
  coverageNote: string;
  steps: SideQuestStep[];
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
  return topic.provenance?.kind === 'side_quest_source' || Boolean(topic.id?.startsWith('sq-'));
}

export const SIDE_QUESTS: SideQuestDef[] = [
  {
    id: 'ml-interview',
    title: 'Подготовка к ML-собеседованию',
    subtitle: 'Классическое машинное обучение · ML Engineer / Data Scientist',
    status: 'stub',
    statusLabel: 'Готовится · база ML собрана',
    shelfId: 'ml-cu-2026',
    summary:
      'Прикладной квест для подготовки к техническим секциям по классическому ML. Первоисточник из 12 недель курса уже перенесён в библиотеку ниже как единая опора для будущих вопросов, разборов и кейсов.',
    coverageNote:
      'Покрытие: 12 недель классического ML (от метрик, валидации и линейных моделей до бустинга, uplift, кластеризации и детекции аномалий). Глубокое обучение, NLP, CV и RecSys не входят в этот курс и будут подключаться отдельно.',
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
        statusLabel: 'Скоро',
        detail: 'Прикладные карточки вопросов со ссылками на точные разделы библиотеки сайд-квестов.',
      },
      {
        id: 'mock',
        roman: 'III',
        title: 'Разбор кейсов и пробные раунды',
        status: 'planned',
        statusLabel: 'В планах',
        detail: 'Сценарии системного ML-дизайна, выбор метрик и валидации под бизнес-ограничения.',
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

export function sideQuestTopicMeta(topicId: string): SideQuestTopicMeta | undefined {
  return ALL_ML_TOPICS.find(t => t.id === topicId);
}

export function sideQuestBlockForTopic(topicId: string): SideQuestBlock | undefined {
  return ML_COURSE_BLOCKS.find(b => b.topics.some(t => t.id === topicId));
}

export function nextSideQuestMaterial(
  currentId: string,
  materials: AtlasMaterial[],
  currentKind?: 'core' | 'theory',
): {material: AtlasMaterial; kind: 'core' | 'theory'} | undefined {
  const published = sortMaterials(
    materials.filter(m => isSideQuestTopic(m) && (m.materials?.core || m.materials?.theory)),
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
