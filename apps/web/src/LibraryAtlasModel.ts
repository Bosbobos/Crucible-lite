// Навигационные группы: Task/curriculum_manifest.json (modules/types),
// content/legacy-type-map.yaml и опубликованные metadata.yaml. Это не оценка освоения.
export type AtlasTopic = {
  id: string; title: string; description: string; skills: string[]; materials: string[];
};
export type AtlasDiscipline = {
  id: string; title: string; hall: string; color: string; sections: string[];
  topics: AtlasTopic[];
};
export type AtlasMaterial = {id: string; title: string; materials: {core?: boolean; theory?: boolean}; skill_ids?: string[]; prerequisites?: string[]};
export type AtlasProblem = {id: string; title: string; primary_skill_id: string; topic_id?: string; section: string; level: string; pool?: string};
export type AtlasSkill = {skill_id: string; transfer_confirmed?: boolean; state: string; skill_title?: string};

export const atlasDisciplines: AtlasDiscipline[] = [
  {id:'linalg', title:'Линейная алгебра', hall:'Зал Форм', color:'#3A58B7', sections:['linalg','linear_algebra'], topics:[
    {id:'spaces', title:'Пространства и координаты', description:'Системы, ранг, ядро и образ. Базисы и линейные операторы.', skills:['v2.LA.01','v2.LA.02','v2.LA.04','LA-08'], materials:[]},
    {id:'determinants', title:'Определитель и структура матрицы', description:'Структурные определители и низкоранговые изменения.', skills:['v2.LA.03','LA-01','LA-02'], materials:[]},
    {id:'spectrum', title:'Спектр и операторы', description:'Диагонализация, степени, инвариантные подпространства и блоки.', skills:['v2.LA.05','v2.LA.09','v2.LA.10','LA-03','LA-04'], materials:[]},
    {id:'forms', title:'Симметрия и квадратичные формы', description:'Симметрические матрицы и квадратичные формы.', skills:['v2.LA.06','LA-07'], materials:[]},
    {id:'projection', title:'Проекция, МНК и SVD', description:'Ортогональные проекции, метод наименьших квадратов, SVD и дополнение базисов.', skills:['v2.LA.07','v2.LA.08','LA-05'], materials:[]},
  ]},
  {id:'calculus', title:'Анализ', hall:'Зал Пределов', color:'#166E8F', sections:['calculus','multivariable'], topics:[
    {id:'limits', title:'Пределы, масштабы и Тейлор', description:'Вещественные числа и функции. Пределы, последовательности и формула Тейлора.', skills:['v2.CA.01','v2.CA.02','v2.CA.03','CA-01','CA-02','CA-06','CA-09'], materials:['calculus-foundations','calculus-functions']},
    {id:'derivatives', title:'Непрерывность и производная', description:'Непрерывность, логарифмическое и неявное дифференцирование.', skills:['v2.CA.04','v2.CA.05','CA-03','CA-08'], materials:[]},
    {id:'extrema', title:'Экстремумы и неравенства', description:'Монотонность, экстремумы и доказательство неравенств.', skills:['v2.CA.06','CA-07','CA-11'], materials:[]},
    {id:'integrals', title:'Интегралы и ряды', description:'Вычисление, сходимость и параметр. Числовые и степенные ряды.', skills:['v2.CA.07','v2.CA.08','v2.CA.09','v2.CA.10','v2.CA.11','v2.CA.12','CA-04','CA-05','CA-10'], materials:['bh-gamma-gaussian-integrals','X-C02']},
    {id:'multivariable', title:'Многомерный анализ', description:'Локальная геометрия, оптимизация, замена координат и многомерное интегрирование.', skills:['v2.MV.01','v2.MV.02','v2.MV.03','v2.MV.04','MV-01','MV-02','MV-03'], materials:[]},
  ]},
  {id:'probability', title:'Вероятности', hall:'Зал Возможностей', color:'#7450A4', sections:['probability','statistics'], topics:[
    {id:'outcomes', title:'Условие и пространство исходов', description:'Условная вероятность, независимость, формула полной вероятности и Байеса.', skills:['v2.PR.01','v2.PR.02','v2.PR.03','PR-01','PR-02','PR-10'], materials:['vault-bayes','bh-probability-counting','bh-conditional-probability']},
    {id:'distributions', title:'Случайные величины и распределения', description:'Дискретные и непрерывные распределения. Преобразования случайных величин.', skills:['v2.PR.04','v2.PR.05','v2.PR.06','PR-06','PR-07','PR-08'], materials:['bh-random-variables','bh-continuous-distributions','bh-transformations']},
    {id:'expectation', title:'Матожидание и индикаторы', description:'Матожидание, индикаторы и линейность. Дисперсия и ковариация.', skills:['v2.PR.07','v2.PR.08','PR-03'], materials:['vault-expectation','bh-expectation']},
    {id:'conditional', title:'Совместность и условное ожидание', description:'Совместные распределения, условное ожидание и отсутствие памяти.', skills:['v2.PR.09','v2.PR.10','PR-04','PR-09'], materials:['bh-joint-distributions','bh-conditional-expectation']},
    {id:'limits-statistics', title:'Предельные оценки и статистика', description:'Вероятностные оценки, ЗБЧ и ЦПТ. Оценки параметров, интервалы и гипотезы.', skills:['v2.PR.11','v2.PR.12','v2.ST.01','v2.ST.02','v2.ST.03','v2.ST.04','v2.ST.05','PR-05','PR-11','PR-12','ST-01'], materials:['bh-limit-theorems','stat-sampling']},
  ]},
  {id:'discrete', title:'Дискретная математика', hall:'Зал Связей', color:'#A64744', sections:['discrete','combinatorics'], topics:[
    {id:'counting', title:'Логика, индукция и подсчёт', description:'Высказывания, кванторы, индукция, биномиальные тождества и включения-исключения.', skills:['BR01','v2.DS.01','CO-01'], materials:['discrete-foundations','discrete-induction']},
    {id:'recurrence', title:'Состояние и переход', description:'Рекуррентности и динамическое программирование.', skills:['v2.DS.02','CO-02'], materials:[]},
    {id:'graphs', title:'Графы и инварианты', description:'Графы, раскраски, чётность и инварианты.', skills:['v2.DS.03','CO-03'], materials:[]},
    {id:'algorithms', title:'Алгоритмы и быстрый подсчёт', description:'Корректность и асимптотика. Сортировка, сканирующая прямая и инверсии.', skills:['v2.DS.04','v2.DS.05','CO-05'], materials:[]},
    {id:'probabilistic-dp', title:'Вероятностное ДП', description:'Вероятностное ДП и ограниченные последовательности.', skills:['v2.DS.06','CO-04'], materials:[]},
  ]},
  {id:'ode', title:'Дифференциальные уравнения', hall:'Зал Изменений', color:'#137C70', sections:['ode'], topics:[
    {id:'first-order', title:'Первый порядок', description:'Разделяющиеся, линейные и однородные уравнения. Бернулли и замены.', skills:['v2.OD.01','v2.OD.02','OD-01','OD-02'], materials:['vault-first-order']},
    {id:'second-order', title:'Второй порядок и резонанс', description:'Однородные и неоднородные уравнения второго порядка, резонанс.', skills:['v2.OD.03','v2.OD.04','OD-03'], materials:['ode-complex-numbers','X-C01']},
    {id:'reduction', title:'Понижение порядка', description:'Понижение порядка и структурные замены.', skills:['v2.OD.05','OD-05'], materials:[]},
    {id:'systems', title:'Системы и фазовая картина', description:'Линейные системы и качественный анализ.', skills:['v2.OD.06','OD-07'], materials:[]},
    {id:'conditions', title:'Начальные условия и область решения', description:'Уравнения Эйлера, начальные условия и область решения.', skills:['v2.OD.07','OD-04'], materials:[]},
  ]},
];

export function topicMaterials(topic: AtlasTopic, materials: AtlasMaterial[], problems: AtlasProblem[]) {
  return materials.filter(material => topic.materials.includes(material.id)
    || (!atlasDisciplines.some(d=>d.topics.some(t=>t.materials.includes(material.id))) && (
      material.skill_ids?.some(skill=>topic.skills.includes(skill))
      || problems.some(problem=>problem.topic_id===material.id && topic.skills.includes(problem.primary_skill_id)))));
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

export function topicProblems(topic:AtlasTopic|undefined,problems:AtlasProblem[]) {
  return problems.filter(problem=>(!problem.pool||problem.pool==='train')&&(!topic||topic.skills.includes(problem.primary_skill_id)));
}
