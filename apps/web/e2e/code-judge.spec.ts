import {expect, test} from '@playwright/test';
import {readFileSync} from 'node:fs';

const origin = process.env.CRUCIBLE_TEST_ORIGIN || 'http://127.0.0.1:28080';
const secrets = process.env.CRUCIBLE_TEST_SECRETS || '../../.secrets';

test('workspace judge runs examples, custom input and submissions', async ({page}) => {
  await page.goto('/');
  const password = readFileSync(secrets + '/owner-password', 'utf8');
  await page.getByLabel('Пароль владельца').fill(password);
  const [login] = await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/api/v1/practice/auth/login')),
    page.getByRole('button', {name: 'Войти', exact: true}).click(),
  ]);
  expect(login.ok()).toBeTruthy();
  const {csrf, demo_profile} = await login.json();
  test.skip(!demo_profile && !process.env.CRUCIBLE_JUDGE_SYNTHETIC, 'Сценарий требует синтетический профиль');
  const headers = {Origin: origin, 'X-CSRF-Token': csrf};
  const command = () => ({command_id: crypto.randomUUID()});
  const catalog = await (await page.request.get('/api/v1/content/catalog')).json();
  const publicCard = await page.request.get('/api/v1/content/problems/P-255',
    {params: {release_id: catalog.content_release_id}});
  expect(publicCard.ok()).toBeTruthy();
  const problem = await publicCard.json();
  expect(problem.code_meta.hidden_test_count).toBe(22);
  expect(JSON.stringify(problem)).not.toMatch(/hidden_tests|test_suite|checker.py/);
  const privateArchive = await page.request.get('/internal/content/protected/test-suites/cses-1621/archive');
  expect(privateArchive.status()).toBe(404);
  const current = (await (await page.request.get('/api/v1/practice/current')).json()).attempt;
  if (current && ['running', 'paused'].includes(current.state)) {
    const abandoned = await page.request.patch('/api/v1/practice/attempts/' + current.id,
      {headers, data: {...command(), expected_revision: current.revision, state: 'abandoned'}});
    expect(abandoned.ok()).toBeTruthy();
  } else if (current?.state === 'verifying' && current.problem.id === 'P-255') {
    const completed = await page.request.post('/api/v1/practice/attempts/' + current.id + '/complete', {
      headers, data: {...command(), expected_revision: current.revision,
        part_outcomes: [{part_id: 'code', verdict: 'correct'}]},
    });
    expect(completed.ok()).toBeTruthy();
  }
  const created = await page.request.post('/api/v1/practice/attempts', {
    headers, data: {...command(), problem_id: 'P-255', content_release_id: catalog.content_release_id},
  });
  expect(created.ok()).toBeTruthy();
  const attempt = await created.json();
  const path = '/api/v1/practice/attempts/' + attempt.id;
  const restoreCode = 'import sys\nfrom time import sleep\nsleep(0.08)\nvalues = sys.stdin.buffer.read().split()[1:]\nprint(len(set(values)))';
  await page.goto('/practice/' + attempt.id);
  const editor = page.getByLabel('Редактор Python-кода');
  await editor.fill(restoreCode);
  await page.getByRole('button', {name: 'Запустить на примерах'}).click();
  await expect(page.getByText('AC · Пройдено')).toBeVisible();

  await page.getByRole('button', {name: 'Свой тест', exact: true}).click();
  await page.getByLabel('Ввод stdin').fill('3\n10 20 20\n');
  await page.getByRole('button', {name: 'Запустить свой тест'}).click();
  await expect(page.getByText(/^OK · /)).toBeVisible();
  await expect(page.locator('.sample-tests-panel pre').first()).toHaveText('2');

  expect((await (await page.request.get(path)).json()).state).toBe('running');
  await page.waitForTimeout(2100); // Лимит между своим тестом и посылкой.
  await editor.fill('print(0)');
  const queued = page.waitForResponse(response => response.url().endsWith('/code-submissions')
    && response.request().method() === 'POST');
  await page.getByRole('button', {name: 'Отправить на тесты', exact: false}).click();
  const accepted = await queued;
  expect(accepted.status()).toBe(202);
  const retry = await page.request.post(path + '/code-submissions',
    {headers, data: accepted.request().postDataJSON()});
  expect(retry.status()).toBe(202);
  expect((await retry.json()).submission_id).toBe((await accepted.json()).submission_id);
  await expect(page.getByText('WA · Неверный ответ')).toBeVisible();
  await expect(page.getByText('Первый сбой: тест 1', {exact: false})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Отправить на тесты', exact: false})).toBeEnabled();

  await page.waitForTimeout(2100);
  await editor.fill(restoreCode);
  await page.getByRole('button', {name: 'Отправить на тесты', exact: false}).click();
  await expect(page.getByText(/^Тестирование: тест [0-9]+ \/ 23$/)).toBeVisible();
  await expect(page.getByText('Пройдено тестов: 23 / 23')).toBeVisible({timeout: 20000});
  await page.reload();
  await expect(page.getByText('Пройдено тестов: 23 / 23')).toBeVisible();
  await page.getByRole('button', {name: 'Посылки', exact: true}).click();
  const list = page.getByRole('list', {name: 'История посылок'});
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await editor.fill('print(1)');
  await list.getByRole('button', {name: 'Подставить код'}).first().click();
  await expect(editor).toContainText('len(set(values))');
  expect(await page.locator('.code-workbench select').count()).toBe(0);
  await page.getByRole('button', {name: 'Перейти к сверке'}).click();
  await expect(page.getByRole('heading', {name: 'Самопроверка решения'})).toBeVisible();

  await page.getByRole('button', {name: 'Подтвердить проверку'}).click();
  await expect.poll(async () => (await (await page.request.get(path)).json()).state).toBe('completed');
});
