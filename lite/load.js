// ДЗ 6. Нагрузочный тест k6: 20 виртуальных пользователей 30 секунд опрашивают HAProxy.
// Запуск: ./stand check 06 (или команда из памятки).
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 20,               // одновременных «пользователей»
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],     // ошибок меньше 1 %
    http_req_duration: ['p(95)<500'],   // 95 % ответов быстрее 0,5 с
  },
};

export default function () {
  // Главная страница и проверочный маршрут: оба обслуживает web, значит нагрузка ложится на реплики.
  const page = http.get('http://haproxy:8080/');
  check(page, { 'главная 200': (r) => r.status === 200 });
  const hello = http.get('http://haproxy:8080/hello');
  check(hello, { 'hello 200': (r) => r.status === 200 });
  sleep(0.1);
}
