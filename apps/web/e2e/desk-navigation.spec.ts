import {test, expect} from '@playwright/test';

const activeAttempt = {
  id: 'desk-attempt-1',
  state: 'paused',
  revision: 2,
  learning_input_seq: 0,
  draft: 'My proof draft.',
  reflection: '',
  active_seconds: 15,
  unconfirmed_seconds: 0,
  heartbeat_at: '2026-12-01T12:00:00Z',
  help: [],
  part_outcomes: [],
  questions: [],
  reviews: [],
  proposals: [],
  problem: {
    id: 'P-DESK',
    title: 'Eigenvalues of $A^2$',
    statement: 'Prove that if $\\lambda$ is an eigenvalue of $A$, then $\\lambda^2$ is an eigenvalue of $A^2$.',
    section: 'linalg',
    primary_skill_id: 'eigenvalues',
    level: 2,
    topic_id: 'la-eigen',
    content_release_id: 'synthetic',
    materials: {core: true},
    parts: [{id: 'a', title: '(a)'}],
  },
};

const theoryTopicA = {
  id: 'prob-intro',
  title: 'Вероятность и $P(A)$',
  section: 'probability',
  skill_ids: ['prob-basics'],
  materials: {core: true, theory: false},
};

const theoryTopicB = {
  id: 'la-eigen',
  title: 'Собственные значения',
  section: 'linalg',
  skill_ids: ['eigenvalues'],
  materials: {core: true, theory: false},
};

async function mockApi(page: import('@playwright/test').Page, withAttempt: boolean) {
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
    let data: unknown = {};
    if (path === 'practice/auth/session') data = {csrf: 'synthetic'};
    else if (path === 'practice/current') data = {attempt: withAttempt ? activeAttempt : null, learning_input_seq: 0};
    else if (path === `practice/attempts/${activeAttempt.id}`) data = activeAttempt;
    else if (path === 'learning/today') data = {plan: null, settings: {revision: 1, timezone: 'Europe/Moscow', active_track_id: 'mml-2027'}, tracks: {}};
    else if (path === 'learning/progress') data = {skills: [], applied_practice_seq: 0};
    else if (path === 'practice/attempts') data = {attempts: []};
    else if (path === 'practice/theory-notes') data = {notes: []};
    else if (path === 'practice/reading-time') data = route.request().method() === 'POST' ? {day: '2026-12-05', seconds: 15} : {days: {}};
    else if (path === 'practice/theory-code') data = {blocks: []};
    else if (path === 'practice/contests') data = {contests: [], active_contest: null};
    else if (path === 'practice/review-queue') data = {questions: []};
    else if (path === 'practice/error-notes') data = {notes: [], summary: {days: 30, by_tag: {}, untagged: 0, total: 0}};
    else if (path === 'content/catalog') {
      data = {
        content_release_id: 'synthetic',
        topics: [theoryTopicA, theoryTopicB],
        problems: [activeAttempt.problem],
      };
    } else if (path === 'content/topics/prob-intro/core') {
      data = {id: 'prob-intro', title: theoryTopicA.title, text: '# Вероятность и $P(A)$\n\nОсновной текст по вероятности.'};
    } else if (path === 'content/topics/la-eigen/core') {
      data = {id: 'la-eigen', title: theoryTopicB.title, text: '# Собственные значения\n\n$Av = \\lambda v$.'};
    }
    await route.fulfill({json: data});
  });
}

test('открытие теории без активной задачи переводит на экран «Стол»', async ({page}) => {
  await mockApi(page, false);
  await page.goto('/');

  const nav = page.locator('.sidebar nav');
  await expect(nav.getByRole('button', {name: 'Стол', exact: true})).toBeVisible();
  await expect(nav.getByRole('button', {name: 'Задача', exact: true})).toHaveCount(0);

  // Открываем теорию через Поиск ⌘K
  await page.getByRole('button', {name: 'Поиск ⌘K'}).click();
  await page.getByRole('searchbox', {name: /Поиск/i}).fill('Вероятность');
  await page.getByRole('option', {name: /Вероятность и/i}).click();

  await expect(page).toHaveURL(/\/practice\?.*material=core.*topic=prob-intro/);
  await expect(page.locator('.reading-heading h1')).toContainText('Вероятность');
  await expect(page.getByRole('tab', {name: /Теория/})).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', {name: 'Практика'})).toBeEnabled();
  await expect(page.locator('.desk-tab-meta')).toContainText('Вероятность');
});

test('переключение Задача/Теория, кнопки Назад/Вперёд и история переходов на «Столе»', async ({page}) => {
  await mockApi(page, true);
  await page.goto('/practice/' + activeAttempt.id);

  await expect(page.locator('.workspace-heading h1')).toContainText('Eigenvalues');
  const taskTab = page.getByRole('tab', {name: 'Практика'});
  const theoryTab = page.getByRole('tab', {name: /Теория/});
  await expect(taskTab).toHaveAttribute('aria-selected', 'true');
  await expect(theoryTab).toBeDisabled();

  // Открываем постороннюю теорию через Поиск ⌘K
  await page.getByRole('button', {name: 'Поиск ⌘K'}).click();
  await page.getByRole('searchbox', {name: /Поиск/i}).fill('Вероятность');
  await page.getByRole('option', {name: /Вероятность и/i}).click();

  await expect(page).toHaveURL(/\/practice\/desk-attempt-1\?.*material=core.*topic=prob-intro.*desk=theory/);
  await expect(theoryTab).toHaveAttribute('aria-selected', 'true');
  // В режиме теории шапка называет только тему: ID задачи показывается на листе задачи.
  await expect(page.locator('.desk-tab-meta')).toContainText('Вероятность');
  await expect(page.locator('.desk-tab-meta')).not.toContainText('P-DESK');
  const panelGap = () => page.locator('.reader-toolbar').evaluate(toolbar =>
    toolbar.getBoundingClientRect().top - document.querySelector('.topbar')!.getBoundingClientRect().bottom);
  // На широком экране панель чтения — шапка страницы на листе «Поля книги»: лист отступает от рамки,
  // а при прокрутке панель прилипает к рамке без зазора.
  await expect(page.locator('.theory-view.theory-sheet .reader-main-column > .reader-toolbar')).toHaveCount(1);
  await expect.poll(() => page.locator('.reader-toolbar').evaluate(toolbar => {
    const style = getComputedStyle(toolbar);
    return style.position === 'sticky' && Math.abs(parseFloat(style.top) - document.querySelector('.topbar')!.getBoundingClientRect().bottom) < 1;
  })).toBe(true);
  await page.setViewportSize({width: 1100, height: 360});
  await page.evaluate(() => window.scrollTo(0, 80));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect.poll(panelGap).toBe(0);
  await page.setViewportSize({width: 390, height: 844});
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(panelGap).toBe(0);
  await page.setViewportSize({width: 1440, height: 1100});
  // Отдельно открытая теория рендерится на весь экран, вне .study-workspace
  await expect(page.locator('.study-workspace')).toHaveCount(0);
  await expect(page.locator('.reading-heading h1')).toContainText('Вероятность');

  // Уходим на «Сегодня» и возвращаемся на «Стол» — должен открыться последний режим («Теория»)
  await page.locator('.sidebar nav').getByRole('button', {name: 'Сегодня', exact: true}).click();
  await expect(page).toHaveURL(/\/$/);
  await page.locator('.sidebar nav').getByRole('button', {name: 'Стол', exact: true}).click();
  await expect(theoryTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.reading-heading h1')).toContainText('Вероятность');

  // Переключаемся обратно на задачу через верхнюю полоску
  await taskTab.click();
  await expect(taskTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.workspace-heading h1')).toContainText('Eigenvalues');
  // Теория по-прежнему доступна во вкладке
  await expect(theoryTab).toBeEnabled();

  // Кнопки Назад / Вперёд
  const backBtn = page.getByRole('button', {name: 'Назад', exact: true});
  const forwardBtn = page.getByRole('button', {name: 'Вперёд', exact: true});
  await expect(backBtn).toBeEnabled();
  await backBtn.click();
  await expect(theoryTab).toHaveAttribute('aria-selected', 'true');
  await expect(forwardBtn).toBeEnabled();
  await forwardBtn.click();
  await expect(taskTab).toHaveAttribute('aria-selected', 'true');

  // Выпадающий список истории переходов
  const historyBtn = page.getByRole('button', {name: 'История переходов', exact: true});
  await historyBtn.click();
  const menu = page.getByRole('menu', {name: 'История переходов'});
  await expect(menu).toBeVisible();
  await expect(menu.locator('.katex')).not.toHaveCount(0);
  await menu.getByRole('menuitem', {name: /Вероятность/}).first().click();
  await expect(theoryTab).toHaveAttribute('aria-selected', 'true');
});
