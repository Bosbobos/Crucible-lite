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
  {
    id: 'bvs-exam',
    eyebrow: 'Экзаменационный трек · БВС (VK × ВШЭ)',
    title: 'Безопасность высоконагруженных систем — 60 вопросов к экзамену',
    subtitle: '10 трактатов по блокам программы · каждый вопрос отдельной главой с простыми объяснениями и примерами из Crucible',
    status: 'active',
    statusLabel: 'Готово · 10 трактатов и глоссарий (~10 ч)',
    shelfId: 'bvs-exam',
    timeBudget: '~10 часов (10 трактатов, глоссарий, 60 вопросов)',
    summary:
      'Подготовка к устному экзамену по БВС: все 60 билетных вопросов сгруппированы по 10 тематическим трактатам, где каждый вопрос вынесен в отдельную главу с разбором «что это → зачем нужно → как в Crucible», доп. вопросами преподавателя и шпаргалкой ловушек.',
    coverageNote:
      'Трактаты 1–8 опираются на лекции 1–9 и примеры из архитектуры Crucible; трактат 9 (вопросы 52–60) дополнен общепринятыми подходами SIEM/SOC/IR; трактат 10 — сводная шпаргалка различий.',
    steps: [
      {
        id: 'stage-arch',
        roman: 'I',
        title: 'Архитектура и сетевой периметр',
        status: 'ready',
        statusLabel: 'Трактаты 1–2',
        detail: 'Брокеры, SQL/Outbox, монолит vs микросервисы, SPOF/HA, WAL, API Gateway, Zero Trust, NAT/Proxy и зоны.',
      },
      {
        id: 'stage-rel',
        roman: 'II',
        title: 'Надёжность, БД и DR',
        status: 'ready',
        statusLabel: 'Трактаты 3–4',
        detail: 'SLI/SLO/SLA, Error Budget, MTBF/MTTR, RTO/RPO, Split-brain, шардирование, бэкапы и DR.',
      },
      {
        id: 'stage-sec',
        roman: 'III',
        title: 'Балансировка, K8s, защита и DDoS',
        status: 'ready',
        statusLabel: 'Трактаты 5–7',
        detail: 'L4/L7, Health Checks, Kubernetes, ACL/RBAC, TLS/mTLS, Service Mesh, DDoS и WAF.',
      },
      {
        id: 'stage-mon',
        roman: 'IV',
        title: 'Мониторинг, ИБ и шпаргалка',
        status: 'ready',
        statusLabel: 'Трактаты 8–10 и глоссарий',
        detail: '9 подсистем, CPU/Vmemory/IO/NET/proc, Prometheus/Grafana, SIEM/SOC/SOAR, IR и пары понятий.',
      },
    ],
    modules: [
      {
        id: 'sq-bvs-01-architecture',
        questId: 'bvs-exam',
        order: 1,
        stageId: 'stage-arch',
        stageRoman: 'I',
        stageTitle: 'Архитектура и сетевой периметр',
        hours: '1,5 ч',
        title: 'Архитектура высоконагруженных систем (вопросы 1–10)',
        summary: 'Брокеры, SQL-БД, монолит vs микросервисы, SPOF, HA vs FT, N-tier, WAL и отказоустойчивость/HA в PostgreSQL.',
        tags: ['Брокеры', 'Outbox', 'SPOF / HA', 'N-tier', 'WAL / Patroni'],
        badgeLabel: 'Вопросы 1–10',
      },
      {
        id: 'sq-bvs-02-network-security',
        questId: 'bvs-exam',
        order: 2,
        stageId: 'stage-arch',
        stageRoman: 'I',
        stageTitle: 'Архитектура и сетевой периметр',
        hours: '1,2 ч',
        title: 'Безопасность архитектуры и сети (вопросы 11–18)',
        summary: '8 принципов безопасности, защита и HA API Gateway, Assume Breach, Security through Obscurity, NAT, Proxy и зоны.',
        tags: ['Zero Trust', 'API Gateway', 'NAT vs Proxy', 'DMZ / NSG'],
        badgeLabel: 'Вопросы 11–18',
      },
      {
        id: 'sq-bvs-03-reliability-itsm',
        questId: 'bvs-exam',
        order: 3,
        stageId: 'stage-rel',
        stageRoman: 'II',
        stageTitle: 'Надёжность, БД и DR',
        hours: '1 ч',
        title: 'Надёжность и управление ИТ-сервисами (вопросы 19–24)',
        summary: 'SLI/SLO/SLA, OLA, ITIL, Error Budget, MTTF/MTBF/MTTR, RTO/RPO, Split-brain (quorum/fencing), DevOps и SRE.',
        tags: ['SLI / SLO / SLA', 'Error Budget', 'RTO / RPO', 'Split-brain', 'SRE'],
        badgeLabel: 'Вопросы 19–24',
      },
      {
        id: 'sq-bvs-04-db-dr',
        questId: 'bvs-exam',
        order: 4,
        stageId: 'stage-rel',
        stageRoman: 'II',
        stageTitle: 'Надёжность, БД и DR',
        hours: '1,2 ч',
        title: 'Надёжность БД, балансировка нагрузки и DR (вопросы 25–32)',
        summary: 'Шардирование и CAP, 10 шагов бэкапа, алгоритмы балансировки, почему on-line sync не бэкап, DR (Hot/Warm/Cold) и Active/Active.',
        tags: ['Sharding / CAP', 'Backup', 'On-line sync', 'DR Sites', 'Active/Active'],
        badgeLabel: 'Вопросы 25–32',
      },
      {
        id: 'sq-bvs-05-lb-k8s',
        questId: 'bvs-exam',
        order: 5,
        stageId: 'stage-sec',
        stageRoman: 'III',
        stageTitle: 'Балансировка, K8s, защита и DDoS',
        hours: '1 ч',
        title: 'Балансировка L7, Health Checks и Kubernetes (вопросы 33–37)',
        summary: 'L4 vs L7, Active/Passive Health Checks, Connection Draining, Service/kube-proxy/Ingress, 3 probes и HPA/VPA.',
        tags: ['L4 vs L7', 'Draining', 'K8s Service', 'Probes', 'Autoscaling'],
        badgeLabel: 'Вопросы 33–37',
      },
      {
        id: 'sq-bvs-06-built-in-security',
        questId: 'bvs-exam',
        order: 6,
        stageId: 'stage-sec',
        stageRoman: 'III',
        stageTitle: 'Балансировка, K8s, защита и DDoS',
        hours: '0,8 ч',
        title: 'Встроенные средства защиты — RBAC, mTLS и Service Mesh (вопросы 38–40)',
        summary: 'ACL vs RBAC, TLS vs mTLS (SPIFFE), Service Mesh (Istio, Linkerd, Consul Connect) и накладные расходы sidecar.',
        tags: ['ACL / RBAC', 'TLS / mTLS', 'Istio', 'Linkerd', 'Consul'],
        badgeLabel: 'Вопросы 38–40',
      },
      {
        id: 'sq-bvs-07-ddos-waf',
        questId: 'bvs-exam',
        order: 7,
        stageId: 'stage-sec',
        stageRoman: 'III',
        stageTitle: 'Балансировка, K8s, защита и DDoS',
        hours: '0,8 ч',
        title: 'DoS, DDoS и защита веб-приложений (вопросы 41–43)',
        summary: 'DoS/DDoS (объёмные, протокольные, L7), 4 метода защиты и закрытие боковых входов, WAF (негативная/позитивная, DetectionOnly).',
        tags: ['L3/L4 vs L7 DDoS', 'Rate Limit', 'Anti-DDoS', 'WAF'],
        badgeLabel: 'Вопросы 41–43',
      },
      {
        id: 'sq-bvs-08-tech-monitoring',
        questId: 'bvs-exam',
        order: 8,
        stageId: 'stage-mon',
        stageRoman: 'IV',
        stageTitle: 'Мониторинг, ИБ и шпаргалка',
        hours: '1,2 ч',
        title: 'Технический мониторинг (вопросы 44–51)',
        summary: 'Цели и Pull/Push, 9 подсистем, TSDB и агрегация, USE/RED/Golden Signals, процентили и CPU/Vmemory/IO/NET/proc + Prometheus/Grafana.',
        tags: ['9 подсистем', 'TSDB', 'USE / RED', 'Prometheus', 'Grafana'],
        badgeLabel: 'Вопросы 44–51',
      },
      {
        id: 'sq-bvs-09-sec-monitoring',
        questId: 'bvs-exam',
        order: 9,
        stageId: 'stage-mon',
        stageRoman: 'IV',
        stageTitle: 'Мониторинг, ИБ и шпаргалка',
        hours: '1,2 ч',
        title: 'Мониторинг информационной безопасности (вопросы 52–60)',
        summary: 'Источники ИБ, SIEM/IDS/EDR/SOAR, уровни SOC, паттерны атак и MITRE, 6 этапов IR, WORM/NTP, нормализация и корреляция.',
        tags: ['SIEM / SOC / SOAR', 'Incident Response', 'WORM / NTP', 'Нормализация', 'Корреляция'],
        badgeLabel: 'Вопросы 52–60',
      },
      {
        id: 'sq-bvs-10-cheatsheet',
        questId: 'bvs-exam',
        order: 10,
        stageId: 'stage-mon',
        stageRoman: 'IV',
        stageTitle: 'Мониторинг, ИБ и шпаргалка',
        hours: '0,5 ч',
        title: 'Главная шпаргалка — пары понятий и типовые ловушки',
        summary: 'Сводные таблицы различий по всему курсу, пайплайн событий ИБ и топ-5 ловушек, на которых чаще всего срезаются на устном экзамене.',
        tags: ['Сравнения', 'Пайплайн ИБ', 'Топ-5 ловушек'],
        badgeLabel: 'Шпаргалка',
      },
      {
        id: 'sq-bvs-11-glossary',
        questId: 'bvs-exam',
        order: 11,
        stageId: 'stage-mon',
        stageRoman: 'IV',
        stageTitle: 'Мониторинг, ИБ и шпаргалка',
        hours: '0,5 ч',
        title: 'Глоссарий — термины всех 60 вопросов',
        summary: 'Все определения из блоков «Термин» в одном месте: где термин введён и есть ли он в конспектах лекций. В трактатах те же термины всплывают по касанию.',
        tags: ['88 терминов', 'Из лекций / дополнение', 'Ссылки на вопросы'],
        badgeLabel: 'Глоссарий',
      },
    ],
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
