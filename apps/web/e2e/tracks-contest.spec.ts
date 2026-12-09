import {expect, test} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import {publishedProblems, uiFixture} from './v5-fixture';

const root = new URL('../../../', import.meta.url);
const tracks = JSON.parse(execFileSync(new URL('scripts/python', root).pathname, ['-c',
  'import json, sys, yaml; print(json.dumps(yaml.safe_load(open(sys.argv[1]))))',
  new URL('content/tracks.yaml', root).pathname,
], {env: {...process.env, CRUCIBLE_LOCAL_PYTHON: '1'}}).toString());

test('выбор программы общий для Сегодня и библиотеки, АСД стоит на карте CU отдельно', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await uiFixture(page, null);
  let settings = {active_track_id: 'mml-2027', daily_count: 3, daily_new_count: 3, daily_review_cap: 3, revision: 1, timezone: 'Europe/Moscow'};
  await page.route('**/api/v1/learning/today?**', route => route.fulfill({
    json: {settings, tracks, plan: {items: []}, catalog_available: true},
  }));
  await page.route('**/api/v1/learning/settings', async route => {
    expect(route.request().method()).toBe('PATCH');
    expect(route.request().postDataJSON()).toMatchObject({
      active_track_id: 'cu-ml-2026', expected_revision: 1, apply_track_defaults: true,
    });
    settings = {...settings, active_track_id: 'cu-ml-2026', revision: 2, daily_new_count: 4};
    await route.fulfill({json: settings});
  });
  await page.goto('/');
  const hero = page.getByRole('region', {name: 'Сводка дня и персонаж'});
  await expect(page.getByRole('region', {name: 'Активный трек подготовки'})).toHaveCount(0);
  await hero.getByRole('button', {name: /Трек подготовки · ММО/}).click();
  const dialog = page.getByRole('dialog', {name: 'Трек подготовки'});
  await expect(dialog.getByRole('radio', {name: 'ММО'})).toBeChecked();
  expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  const courses = dialog.getByRole('list');
  await expect(courses).toContainText('Дифференциальные уравнения');
  await expect(courses.getByRole('listitem').filter({hasText: 'Вероятности'})).toContainText(/[ABC]/);
  await dialog.getByRole('radio', {name: 'CU'}).click();
  await expect(courses).toContainText('Алгоритмы и структуры данных');
  await expect(courses).not.toContainText('Дифференциальные уравнения');
  await dialog.getByRole('button', {name: 'Выбрать трек'}).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', {name: 'Библиотека', exact: true}).click();
  await expect(page.locator('.atlas-heading-actions > *')).toHaveText(['CU', 'Пометы на полях']);
  const map = page.getByRole('navigation', {name: 'Дисциплины', exact: true});
  await expect(map.getByRole('link', {name: /Алгоритмы и структуры данных/})).toBeVisible();
  await expect(map.getByRole('link', {name: /Дифференциальные уравнения/})).toHaveCount(0);
  await map.getByRole('link', {name: /Алгоритмы и структуры данных/}).click();
  await expect(page).toHaveURL(/discipline=algorithms/);
  await expect(page.locator('.atlas-chapter')).toHaveCount(5);
});

test('код, интерактивная сцена и вложенное решение из опубликованного лонгрида АСД', async ({page}, testInfo) => {
  await uiFixture(page, null);
  await page.route('**/api/v1/practice/theory-code/run', route => route.fulfill({json: {run: {
    ok: true, status: 'ok', elapsed_ms: 12, stdout: 'min = -4 max = 9\n', stderr: '',
  }}}));
  await page.goto('/materials/asd-01-asymptotics?part=theory&chapter=2');
  const chapter = page.locator('.reader-chapter:not([hidden])');
  const block = chapter.locator('.asd-code-block').first();
  const editor = block.getByLabel('Редактор Python-кода');
  await expect(editor).toContainText('import sys');
  const keyword = editor.locator('.cm-line span').filter({hasText: /^import$/});
  await expect(keyword).toBeVisible();
  expect(await keyword.evaluate(node => getComputedStyle(node).color)).not.toBe(await editor.evaluate(node => getComputedStyle(node).color));
  const runButton = block.getByRole('button', {name: /Запустить/});
  expect(await runButton.evaluate(button => {
    const root = getComputedStyle(document.documentElement);
    const style = getComputedStyle(button);
    const gold = root.getPropertyValue('--atlas-gold-ink').trim();
    const canvas = document.createElement('canvas').getContext('2d')!;
    canvas.fillStyle = style.backgroundColor;
    return canvas.fillStyle === gold.toLowerCase() && style.borderRadius === '4px';
  })).toBe(true);
  const source = block.locator('.asd-code-source');
  const output = block.locator('.asd-code-results');
  expect((await output.boundingBox())!.y).toBeGreaterThan((await source.boundingBox())!.y);
  await block.getByRole('button', {name: 'Моя версия'}).click();
  await expect(block.getByRole('button', {name: 'Моя версия'})).toHaveAttribute('aria-pressed', 'true');
  await block.getByRole('button', {name: 'Оригинал'}).click();
  await runButton.click();
  await expect(output).toContainText('Результат запуска');
  await block.evaluate(node => (node.ownerDocument.activeElement as HTMLElement)?.blur());
  await block.screenshot({path: testInfo.outputPath('code-desktop.png')});
  await page.setViewportSize({width: 390, height: 844});
  await expect(block.locator('.asd-code-spread')).toHaveCSS('grid-template-columns', /^[\d.]+px$/);
  expect((await output.boundingBox())!.y).toBeGreaterThan((await source.boundingBox())!.y);
  await page.setViewportSize({width: 1440, height: 1100});
  const answer = chapter.locator('.source-callout.example details.answer').first();
  await expect(answer).not.toHaveAttribute('open', '');
  await answer.locator('summary').click();
  await expect(answer).toHaveAttribute('open', '');
  await expect(answer.locator('li').first()).toBeVisible();
  await page.getByRole('button', {name: 'Следующий раздел', exact: true}).click();
  const widget = chapter.locator('.asd-widget.theory-interactive').first();
  await expect(widget).toBeVisible();
  await expect(widget.locator('.theory-interactive-head')).toBeVisible();
  await expect(widget.getByRole('group', {name: 'Пары функций'})).toBeVisible();
  const parameters = widget.locator('.theory-spread-controls');
  const scene = widget.locator('.theory-spread-content');
  expect((await scene.boundingBox())!.y).toBeGreaterThan((await parameters.boundingBox())!.y);
  const multiplier = widget.getByRole('slider', {name: /Множитель/});
  await multiplier.press('End');
  await expect(multiplier).toHaveValue('8');
  await multiplier.blur();
  await widget.evaluate(node => node.scrollIntoView({block: 'center'}));
  await widget.screenshot({path: testInfo.outputPath('diagram-desktop.png')});
  await page.setViewportSize({width: 390, height: 844});
  await expect(widget.locator('.theory-spread')).toHaveCSS('grid-template-columns', /^[\d.]+px$/);
  expect((await scene.boundingBox())!.y).toBeGreaterThan((await parameters.boundingBox())!.y);
  const matrix = chapter.locator('.asd-matrix');
  await chapter.getByRole('slider', {name: /Размер N/}).press('End');
  await expect(matrix.getByRole('button')).toHaveCount(100);
  expect(await matrix.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  await widget.screenshot({path: testInfo.outputPath('diagram-mobile.png')});

  await page.goto('/materials/asd-01-asymptotics?part=theory&chapter=5');
  const scale = chapter.getByRole('button', {name: 'Логарифмическая ось Y'});
  await expect(scale).toHaveAttribute('aria-pressed', 'true');
  await scale.click();
  await expect(scale).toHaveAttribute('aria-pressed', 'false');
  await expect(chapter.getByRole('img', {name: 'Сравнение роста функций сложности'})).toBeVisible();
});

test('в антифрод-диаграмме действие привязано к шкале порога и помещается на узком экране', async ({page}, testInfo) => {
  await page.setViewportSize({width: 390, height: 844});
  await uiFixture(page, null);
  await page.goto('/side-quests/sq-af-01-ml-core?part=theory&chapter=2');
  const widget = page.locator('.reader-chapter:not([hidden]) .af-widget').first();
  const controls = widget.locator('.af-threshold-control');
  const slider = controls.getByRole('slider', {name: /Порог блокировки/});
  await slider.press('End');
  await expect(slider).toHaveValue('0.95');
  await controls.getByRole('button', {name: /Поставить оптимум Байеса/}).click();
  await expect(slider).not.toHaveValue('0.95');
  const [curveColor, legendColor] = await widget.evaluate(node => [
    getComputedStyle(node.querySelector('.af-svg path[stroke="var(--atlas-ca)"]')!).stroke,
    getComputedStyle(node.querySelector('.af-legend .af-dot')!).backgroundColor,
  ]);
  expect(curveColor).toBe(legendColor);
  expect(await widget.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  await widget.screenshot({path: testInfo.outputPath('threshold-mobile.png')});
});

test('разворот помещается во всех опубликованных диаграммах АСД и антифрода', async ({page}) => {
  await uiFixture(page, null);
  const chapters = [
    ['materials/asd-01-asymptotics', 3, 2],
    ['materials/asd-01-asymptotics', 4, 1],
    ['materials/asd-01-asymptotics', 5, 1],
    ['materials/asd-02-master-theorem', 1, 1],
    ['materials/asd-02-master-theorem', 2, 1],
    ['side-quests/sq-af-01-ml-core', 2, 1],
    ['side-quests/sq-af-02-rule-learning', 5, 1],
    ['side-quests/sq-af-03-automl-opt', 2, 1],
    ['side-quests/sq-af-03-automl-opt', 4, 1],
    ['side-quests/sq-af-04-antifraud-domain', 4, 1],
    ['side-quests/sq-af-05-sql-bigdata', 2, 1],
    ['side-quests/sq-af-05-sql-bigdata', 4, 1],
    ['side-quests/sq-af-06-resume-defense', 2, 1],
  ] as const;
  for (const [path, chapter, count] of chapters) {
    await page.setViewportSize({width: 1440, height: 1000});
    await page.goto(`/${path}?part=theory&chapter=${chapter}`);
    const spreads = page.locator('.reader-chapter:not([hidden]) :is(.asd-widget, .af-widget) .theory-spread');
    await expect(spreads, path).toHaveCount(count);
    for (const spread of await spreads.all()) {
      await expect(spread, path).toHaveCSS('grid-template-columns', /^[\d.]+px$/);
      expect(await spread.evaluate(node => node.scrollWidth <= node.clientWidth), path).toBe(true);
    }
    await page.setViewportSize({width: 390, height: 844});
    for (const spread of await spreads.all()) {
      await expect(spread, path).toHaveCSS('grid-template-columns', /^[\d.]+px$/);
      expect(await spread.evaluate(node => node.scrollWidth <= node.clientWidth), path).toBe(true);
    }
  }
});

test('контест сохраняет последние черновики перед завершением и сразу открывает самопроверку', async ({page}) => {
  await uiFixture(page, null);
  const documents = ['P-049', 'P-054'].map(id => publishedProblems.find(problem => problem.id === id));
  const attempts = documents.map(({solution, hints, remember, ...problem}) => problem);
  const contest: Record<string, any> = {
    id: 'test-contest', revision: 1, state: 'running', title: 'Тестовый контест',
    deadline_at: new Date(Date.now() + 120_000).toISOString(),
    active_problem_id: attempts[0].id, problems: attempts, answers: {}, results: null,
  };
  await page.route('**/api/v1/practice/contests**', async route => {
    const path = new URL(route.request().url()).pathname;
    const method = route.request().method();
    if (path.endsWith('/contests')) {
      await route.fulfill({json: {contests: [contest], active_contest: contest.state === 'running' ? contest : null}});
      return;
    }
    const problemId = path.split('/').at(-2);
    if (path.endsWith('/solution')) {
      expect(contest.state).toBe('finished');
      const document = documents.find(problem => problem.id === problemId);
      await route.fulfill({json: {text: document.solution}});
      return;
    }
    const body = route.request().postDataJSON();
    expect(body.expected_revision).toBe(contest.revision);
    expect(body.command_id).toBeTruthy();
    if (method === 'PATCH' && path.endsWith(contest.id)) {
      if (body.active_problem_id) contest.active_problem_id = body.active_problem_id;
      if (body.problem_id) contest.answers[body.problem_id] = {draft: body.draft};
    } else if (method === 'POST' && path.endsWith('/finish')) {
      expect(body.record_to_learning).toBe(false);
      expect(contest.answers['P-049'].draft).toBe('Черновик 1');
      expect(contest.answers['P-054'].draft).toBe('Черновик 2');
      contest.state = 'finished';
      contest.results = {auto_scored_count: 0, items: attempts.map(problem => ({
        problem_id: problem.id, title: problem.title, section: problem.section, status: 'manual_review',
      }))};
    } else if (method === 'PATCH' && path.endsWith('/self-review')) {
      const problem = attempts.find(item => item.id === problemId);
      expect(body.verdicts).toEqual(Object.fromEntries(problem.parts.map(part => [part.id, 'partial'])));
      contest.results.items.find(item => item.problem_id === problemId).self_review = {
        verdicts: body.verdicts, reflection: body.reflection,
      };
    } else {
      throw new Error('Неожиданный запрос контеста ' + method + ' ' + path);
    }
    contest.revision++;
    await route.fulfill({json: contest});
  });
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/contest/test-contest');
  const desk = page.locator('.contest-workspace .desk-frame');
  await expect(desk.locator('.workspace-grid')).toHaveCSS('grid-template-columns', /^[\d.]+px$/);
  expect(await desk.evaluate(element => element.getBoundingClientRect().right <= innerWidth)).toBe(true);
  await page.setViewportSize({width: 1440, height: 900});
  const editor = desk.locator('.math-editor .cm-content');
  await editor.fill('Черновик 1');
  await desk.getByRole('button', {name: /P-054/}).click();
  await editor.fill('Черновик 2');
  await desk.getByRole('button', {name: /Завершить контест/}).click();
  const confirm = page.getByRole('dialog');
  await confirm.getByRole('checkbox').uncheck();
  await confirm.getByRole('button', {name: /Завершить и проверить/}).click();
  const review = page.getByRole('region', {name: 'Самопроверка решения'});
  await expect(review.locator('.verify-draft')).toContainText('Черновик 1');
  await expect(review.locator('.verify-solution')).toBeVisible();
  for (const option of await review.getByRole('radio', {name: 'Частично', exact: true}).all()) await option.click();
  await review.getByLabel('Что стоит запомнить?').fill('Вернуться к переходу');
  await review.getByRole('button', {name: 'Подтвердить проверку'}).click();
  await expect(review.locator('.verify-draft')).toContainText('Черновик 2');
  await page.reload();
  await page.getByRole('button', {name: 'Самопроверка P-049 · сохранена'}).click();
  await expect(review.getByLabel('Что стоит запомнить?')).toHaveValue('Вернуться к переходу');
});

test('свод зала трека скрывает темы вне трека и раскрывает их по кнопке', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await uiFixture(page, null);
  const settings = {active_track_id: 'cu-ml-2026', daily_count: 3, daily_new_count: 3, daily_review_cap: 3, revision: 1, timezone: 'Europe/Moscow'};
  await page.route('**/api/v1/learning/today?**', route => route.fulfill({json: {settings, tracks, plan: {items: []}, catalog_available: true}}));
  await page.goto('/materials?discipline=discrete');
  const chapters = page.locator('.atlas-chapter');
  // Олимпиадная логика — отдельный курс; в треке у дискретки остаётся одна тема.
  await expect(chapters).toHaveCount(1);
  await expect(page.locator('.atlas-chapter.is-outside-track')).toHaveCount(0);
  const bar = page.locator('.atlas-hidden-bar');
  await expect(bar).toContainText('Скрыты 4 темы вне трека');
  // Рейка показывает только залы трека.
  await expect(page.locator('.atlas-discipline-rail').getByRole('link', {name: 'Машинное обучение'})).toHaveCount(0);
  await bar.getByRole('button', {name: 'Показать ещё 4 темы вне трека'}).click();
  await expect(chapters).toHaveCount(5);
  await expect(page.locator('.atlas-chapter.is-outside-track')).toHaveCount(4);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: new URL('../../../.private/evidence/ui-v7/track-hidden-topics-1440.png', import.meta.url).pathname});
  await bar.getByRole('button', {name: 'Скрыть темы вне трека'}).click();
  await expect(chapters).toHaveCount(1);
});

test('библиотека с активным треком: колоннада трека и архив без дубля', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await uiFixture(page, null);
  const settings = {active_track_id: 'mml-2027', daily_count: 3, daily_new_count: 3, daily_review_cap: 3, revision: 1, timezone: 'Europe/Moscow'};
  await page.route('**/api/v1/learning/today?**', route => route.fulfill({json: {settings, tracks, plan: {items: []}, catalog_available: true}}));
  await page.goto('/materials');
  const sheet = page.getByRole('region', {name: 'ММО 2027 · Полный курс'});
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('Твой трек');
  const columns = sheet.locator('.atlas-column');
  await expect(columns).toHaveCount(5);
  // Сигилы окрашены палитрой дисциплин: ЛА — синий.
  await expect(sheet.getByRole('region', {name: 'Линейная алгебра'}).locator('.atlas-sigil')).toBeVisible();
  await expect(sheet.locator('.atlas-lum-sun')).toHaveCount(5);
  await expect(page.getByRole('radio', {name: 'Весь архив'})).toHaveCount(0);
  const archive = page.getByRole('region', {name: 'Остальные залы архива'});
  // Архив без дубля: только залы, которых нет в колоннаде.
  await expect(archive).toContainText(/\d+ дисциплин\S* вне обзора трека/);
  for (const title of await columns.locator('h3').allTextContents()) await expect(archive.getByRole('link', {name: new RegExp(title)})).toHaveCount(0);
  await expect(archive.locator('.is-in-track')).toHaveCount(0);
  await expect(archive.getByRole('link', {name: /Машинное обучение/})).toContainText('Вне трека');
  const shots = new URL('../../../.private/evidence/ui-v7/', import.meta.url).pathname;
  await page.evaluate(() => document.fonts.ready);
  await sheet.screenshot({path: shots + 'track-sheet-1440.png'});
  await archive.screenshot({path: shots + 'track-archive-1440.png'});
  await archive.getByRole('link', {name: /Алгоритмы и структуры данных/}).click();
  await expect(page).toHaveURL(/discipline=algorithms/);
  const chapters = page.locator('.atlas-chapter');
  await expect(chapters.first()).toBeVisible();
  await expect(page.locator('.atlas-chapter.is-outside-track')).toHaveCount(await chapters.count());
  await page.screenshot({path: shots + 'track-outside-discipline-1440.png'});
});

test('колоннада трека ЦУ: чистые серии, курс логики вместо дискретки, задачи справа от трактата', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await uiFixture(page, null);
  const settings = {active_track_id: 'cu-ml-2026', daily_count: 3, daily_new_count: 3, daily_review_cap: 3, revision: 1, timezone: 'Europe/Moscow'};
  await page.route('**/api/v1/learning/today?**', route => route.fulfill({json: {settings, tracks, plan: {items: []}, catalog_available: true}}));
  await page.goto('/materials');
  const sheet = page.getByRole('region', {name: 'Центральный университет · экзамен'});
  await expect(sheet.locator('.atlas-column')).toHaveCount(5);
  const titles = await sheet.locator('.atlas-column h3').allTextContents();
  // Дискретка в обзоре ЦУ не выносится: её два трактата переехали в логику и алгоритмы (library_moves).
  expect(titles).toHaveLength(5);
  expect(titles).toContain('Олимпиадная логика и комбинаторика');
  expect(titles).not.toContain('Дискретная математика');
  const logic = sheet.getByRole('region', {name: 'Олимпиадная логика и комбинаторика'});
  await expect(logic.locator('.atlas-column-topic').first()).toContainText('Ленинградские математические кружки');
  await expect(logic.locator('.atlas-column-topic').last()).toContainText('Double counting');
  await expect(sheet.getByRole('region', {name: 'Алгоритмы и структуры данных'}).locator('.atlas-column-topic').last()).toContainText('Graphs');
  // Градиентный спуск — в матане, после серии Apostol.
  await expect(sheet.getByRole('region', {name: 'Анализ'}).locator('.atlas-column-topic').last()).toContainText('Gradient descent');
  // Строка ведёт в сам трактат, задачи стоят справа от названия.
  const row = sheet.getByRole('region', {name: 'Вероятности'}).locator('li').filter({has: page.locator('.atlas-column-tasks')}).first();
  const [topicBox, tasksBox] = await Promise.all([row.locator('.atlas-column-topic').boundingBox(), row.locator('.atlas-column-tasks').boundingBox()]);
  expect(tasksBox!.x).toBeGreaterThan(topicBox!.x + topicBox!.width - 1);
  await expect(row.locator('.atlas-column-topic')).toHaveAttribute('href', /^\/materials\/[a-z]/);
  await expect(row.locator('.atlas-column-tasks')).toHaveAttribute('href', /bank=1.*topic=|topic=.*bank=1/);
  await page.evaluate(() => document.fonts.ready);
  const shots = new URL('../../../.private/evidence/ui-v7/', import.meta.url).pathname;
  await sheet.screenshot({path: shots + 'track-cu-colonnade-1440.png'});
  await page.setViewportSize({width: 1024, height: 768});
  await sheet.screenshot({path: shots + 'track-cu-colonnade-1024.png'});
  // Клик по строке открывает сам трактат, а не экран дисциплины.
  const treatise = sheet.getByRole('region', {name: 'Линейная алгебра'}).locator('.atlas-column-topic').first();
  const href = (await treatise.getAttribute('href'))!;
  await treatise.click();
  await expect(page).toHaveURL(new RegExp('topic=' + href.split('/')[2].split('?')[0]));
  await expect(page).not.toHaveURL(/discipline=/);
});
