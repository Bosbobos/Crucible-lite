// Подписи разделов, состояний навыков и причин выбора задачи в плане.

export function displayReason(reason:string){if(/Новая практика|new_practice/i.test(reason))return 'Новая задача по теме';if(/повтор|review/i.test(reason))return 'Пора закрепить';if(/перенос|transfer/i.test(reason))return 'Проверка переноса';return 'В плане на сегодня';}
export const sections:Record<string,string>={
 probability:'Вероятности',
 statistics:'Статистика',
 calculus:'Математический анализ',
 multivariable:'Многомерный анализ',
 optimization:'Оптимизация',
 linalg:'Линейная алгебра',
 linear_algebra:'Линейная алгебра',
 discrete:'Дискретная математика',
 ode:'Дифференциальные уравнения',
 combinatorics:'Комбинаторика',
 logic:'Олимпиадная логика',
 algorithms:'Алгоритмы и структуры данных',
 ml_interview:'ML · Собеседование',
};
export const skillLabels:Record<string,string>={not_seen:'Нет завершённых попыток',learning:'Требует разбора',practicing:'В работе',transfer_confirmed:'Перенос подтверждён',review_due:'Пора повторить',insufficient_bank:'Мало размеченных семейств'};

export type ErrorTagId =
  | 'wrong_method'
  | 'theory_gap'
  | 'missing_step'
  | 'careless'
  | 'misread'
  | 'edge_case'
  | 'off_by_one'
  | 'complexity_tle';

export const ERROR_TAG_LABELS: Record<ErrorTagId, string> = {
  wrong_method: 'Не выбрал метод',
  theory_gap: 'Забыл формулу / условие',
  missing_step: 'Пропустил шаг / случай',
  careless: 'Арифметика / невнимательность',
  misread: 'Не понял условие',
  edge_case: 'Краевой случай',
  off_by_one: 'Ошибка на ±1 / границы',
  complexity_tle: 'Сложность / TLE',
};
