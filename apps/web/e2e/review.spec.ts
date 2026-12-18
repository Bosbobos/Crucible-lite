import {test, expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';

// Разбор v8 на синтетических ответах API: журнал ошибок с условием по клику, вопросы и нейтральная лента истории.
const now = Date.now();
const iso = (daysAgo: number, hour = 12) => {const d = new Date(now - daysAgo * 86400000); d.setHours(hour, 15, 0, 0); return d.toISOString();};
const attempts = [
  {id: 'att-ode', state: 'completed', problem_id: 'P-140', title: 'Synthetic ODE problem', section: 'ode', level: 'B', effective_support: 'closed_book', verdicts: ['minor_gap'], active_seconds: 1680, completed_at: iso(0, 14)},
  {id: 'att-gamma', state: 'completed', problem_id: 'P-049', title: 'Synthetic integral problem', section: 'calculus', level: 'A', effective_support: 'closed_book', verdicts: ['correct'], active_seconds: 2760, completed_at: iso(1, 17)},
  {id: 'att-cond', state: 'completed', problem_id: 'P-112', title: 'Synthetic probability problem', section: 'probability', level: 'B', effective_support: 'saw_solution', verdicts: ['reviewed'], active_seconds: 2280, completed_at: iso(2, 19)},
  {id: 'att-graph', state: 'completed', problem_id: 'A-031', title: 'Synthetic graph problem', section: 'algorithms', level: 'C', effective_support: 'with_hint', verdicts: ['incorrect'], active_seconds: 3120, completed_at: iso(2, 21)},
];
const notes = [
  {id: 'n1', attempt_id: 'att-gamma', problem_id: 'P-049', skill_id: 'ca.improper', section: 'calculus', error_tag: 'theory_gap', rule_text: 'Synthetic rule with $x^2$.', status: 'open', created_at: iso(6), closed_at: null, closed_by_attempt_id: null, revision: 1},
  {id: 'n2', attempt_id: 'att-graph', problem_id: 'A-031', skill_id: 'al.graphs', section: 'algorithms', error_tag: 'edge_case', rule_text: '', status: 'open', created_at: iso(2), closed_at: null, closed_by_attempt_id: null, revision: 1},
  {id: 'n3', attempt_id: 'att-ode', problem_id: 'P-140', skill_id: 'od.linear', section: 'ode', error_tag: 'careless', rule_text: 'Synthetic closed rule.', status: 'closed', created_at: iso(12), closed_at: iso(3), closed_by_attempt_id: 'att-ode', revision: 2},
];
const summary = {days: 30, by_tag: {theory_gap: 3, edge_case: 2, careless: 1, wrong_method: 0, missing_step: 0, misread: 0, off_by_one: 0, complexity_tle: 0}, untagged: 0, total: 6};
const questions = [{id: 'q1', attempt_id: 'att-cond', revision: 1, text: 'Synthetic question about $E[X]$?', status: 'open'}];

test.beforeEach(async ({page}) => {
  const characterData: Record<string, unknown> = {
    'me/summary': {rank: {name: 'Ученик'}, level: 1, xp: 0, rhythm: {days_per_7: 0}},
    catalog: {items: [], sets: []},
    'me/loadout': {revision: 1, slots: {}},
    'me/preferences': {revision: 1, preferences: {rpg_visible: true, focus_mode: false}},
    'me/inventory': {items: []},
    'me/path': {ranks: [], disciplines: [], volumes: [], seals: {}, trials: []},
    'me/collection': {revision: 1, positions: Array(9).fill(null)},
    'me/journal': {chapters: [], entries: []},
  };
  await page.route('**/api/character/v1/**', async route => {
    const path = new URL(route.request().url()).pathname.replace('/api/character/v1/', '');
    await route.fulfill({json: characterData[path] ?? {}});
  });
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1/', '');
    // Единственная фоновая команда при чтении — учёт времени; прочие изменения запрещены.
    expect(route.request().method() === 'GET' || route.request().url().endsWith('/api/v1/practice/reading-time')).toBe(true);
    let data: unknown;
    if (path === 'practice/auth/session') data = {csrf: 'synthetic'};
    else if (path === 'practice/current') data = {attempt: null, learning_input_seq: 0};
    else if (path === 'learning/today') data = {settings: {daily_count: 3, timezone: 'Europe/Moscow'}, plan: {items: []}, catalog_available: true};
    else if (path === 'learning/progress') data = {skills: [], applied_practice_seq: 0};
    else if (path === 'practice/attempts') data = {attempts};
    else if (path === 'practice/attempts/att-gamma') data = {id: 'att-gamma', state: 'completed', problem: {id: 'P-049', title: 'Synthetic integral problem', statement: 'Synthetic statement: compute $\\int_0^1 x\\,dx$.'}};
    else if (path === 'practice/theory-notes') data = {notes: []};
    else if (path === 'practice/reading-time') data = route.request().method() === 'POST' ? {day: '2026-12-05', seconds: 15} : {days: {}};
    else if (path === 'practice/theory-code') data = {blocks: []};
    else if (path === 'practice/contests') data = {contests: [], active_contest: null};
    else if (path === 'practice/worksheets' || path === 'practice/worksheets/imports') data = [];
    else if (path === 'practice/review-queue') data = {questions};
    else if (path === 'practice/error-notes') data = {notes, summary};
    else if (path === 'content/catalog') data = {content_release_id: 'synthetic', problems: [], topics: []};
    else if (path === 'life/privacy') data = {work_mode: false, revision: 1};
    else if (path === 'life/bootstrap') data = {work_mode: false, today_date: '2026-12-05', time_of_day: 'day', settings: {revision: 1, timezone: 'Europe/Moscow', day_boundary_hour: 5, glass_mode: 'clear', base_opacity: 32, work_mode: false}};
    else throw new Error('Unexpected API request: ' + path);
    await route.fulfill({json: data});
  });
});

test('Тление при первом входе в Разбор дожидается листа и завершается по вводу', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.addInitScript(() => localStorage.setItem('crucible-switch-variant', 'sheet-ember'));
  await page.goto('/');
  await page.locator('.sidebar').getByRole('button', {name: 'Разбор'}).click();

  // При первом открытии заглушка Suspense сменяется настоящим листом. Переход должен достаться ему.
  await page.waitForFunction(() => document.querySelector('#rv-title')?.getAnimations().length);
  const [title, ...blocks] = await page.evaluate(() => ['#rv-title', '.rv-head-grid', '.rv-tabs', '.rv-grid'].map(selector =>
    document.querySelector(selector)!.getAnimations().find(a => a.effect?.getTiming().fill === 'backwards')!.effect!.getTiming()));
  expect(blocks.map(t => t.delay)).toEqual([0, 0, 0]);
  // Пока проявляется текст, заголовок сохраняет жар. Остывание длится дольше самого проявления.
  expect(title.delay).toBe(blocks[0].duration);
  expect(title.duration).toBeGreaterThan(Number(blocks[0].duration));
  await page.keyboard.press('Shift');
  await expect(page.locator('.sw-ghost-host')).toHaveCount(0);
  expect(await page.locator('#rv-title').evaluate(el => el.getAnimations().length)).toBe(0);
  await expect(page.locator('.rv-tabs')).toHaveCSS('opacity', '1');
});

test('По умолчанию «Без жара»: плавная смена листа без окраски заголовка', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/');
  await expect(page.locator('.today-banner')).toBeVisible();
  const sidebar = page.locator('.sidebar');
  await sidebar.getByRole('button', {name: 'Разбор'}).click();
  await page.waitForFunction(() => document.querySelector('.rv-head-grid')?.getAnimations().length);
  const title = page.locator('#rv-title');
  expect(await title.evaluate(el => el.getAnimations().length)).toBe(0);
  await expect(title).toHaveCSS('text-shadow', 'none');
  await expect(page.locator('.sw-ghost-host')).toHaveCount(0);
  await sidebar.getByRole('button', {name: 'Настройки'}).click();
  await expect(page.getByRole('radio', {name: 'Без жара'})).toBeChecked();
  await expect(page.getByRole('radio', {name: 'Тление'})).toBeVisible();
  await expect(page.getByRole('radio', {name: 'Тушь'})).toBeVisible();
});

test('Разбор: журнал с условием по клику, вопросы и нейтральная история', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  mkdirSync('../../.private/evidence/review', {recursive: true});
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/errors');

  await expect(page.getByRole('heading', {name: 'Разбор', exact: true, level: 1})).toBeVisible();
  await expect(page.getByRole('tab', {name: 'Журнал ошибок', exact: true})).toHaveAttribute('aria-selected', 'true');
  const open = page.locator('.rv-note');
  await expect(open).toHaveCount(2);
  await expect(page.locator('.rv-primary')).toHaveCount(1);
  await expect(open.first()).toHaveClass(/is-current/);
  await expect(open.first().locator('.rv-task')).toHaveText('Synthetic integral problem');

  await open.first().getByRole('button', {name: 'Условие задачи'}).click();
  await expect(open.first().locator('.rv-statement')).toContainText('Synthetic statement');
  await expect(open.first().locator('.rv-statement .katex').first()).toBeVisible();
  await expect(open.first().getByRole('button', {name: 'Скрыть условие'})).toHaveAttribute('aria-expanded', 'true');

  await open.nth(1).click();
  await expect(open.nth(1)).toHaveClass(/is-current/);
  await expect(page.locator('.rv-primary')).toHaveCount(1);
  await page.screenshot({path: '../../.private/evidence/review/errors.png', fullPage: true});

  await page.getByRole('radio', {name: 'Закрытые', exact: true}).click();
  await expect(page.locator('.rv-note')).toHaveCount(1);
  await expect(page.locator('.rv-note .rv-status')).toHaveText('✓ Закрыта повтором');

  await page.getByRole('tab', {name: 'Вопросы', exact: true}).click();
  await expect(page).toHaveURL(/\/questions$/);
  await expect(page.locator('.rv-question')).toContainText('Synthetic probability problem');

  await page.getByRole('tab', {name: 'История попыток', exact: true}).click();
  const rows = page.locator('.rv-row');
  await expect(rows).toHaveCount(4);
  await expect(page.locator('.rv-day').first()).toHaveText('Сегодня');
  // Цвет результата — только у значка: вердикт и фон строки нейтральны.
  const colors = await rows.evaluateAll(list => list.map(row => ({
    verdict: getComputedStyle(row.querySelector('.rv-row-verdict')!).color,
    background: getComputedStyle(row).backgroundImage + getComputedStyle(row).backgroundColor,
  })));
  expect(new Set(colors.map(c => c.verdict)).size).toBe(1);
  expect(new Set(colors.map(c => c.background)).size).toBe(1);
  await page.screenshot({path: '../../.private/evidence/review/history.png', fullPage: true});
  expect(errors).toEqual([]);
});
