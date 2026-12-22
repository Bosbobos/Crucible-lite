import http from 'k6/http';
import {check, sleep} from 'k6';
import {Rate} from 'k6/metrics';
const bad = new Rate('wrong_response');
export const options = {
  vus: 20, duration: '30s',
  thresholds: {http_req_failed: ['rate<0.01'], wrong_response:['rate<0.01'], http_req_duration:['p(95)<500']}
};
export default function () {
  const page = http.get(__ENV.SITE + '/');
  const current = http.get(__ENV.SITE + '/api/v1/practice/current', {headers:{Cookie:__ENV.SESSION}});
  const ok = check(page, {'HTML через web': r=>r.status===200 && !!r.headers['X-Replica'] && r.body.includes('Crucible')});
  const auth = check(current, {'JSON через API': r=>r.status===200 && !!r.headers['X-Api-Pod'] && r.body.includes('"attempt"')});
  bad.add(!ok || !auth);
  sleep(0.1);
}
