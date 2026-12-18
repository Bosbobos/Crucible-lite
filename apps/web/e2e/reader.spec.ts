import {test, expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';

const paragraph = 'Write a count as a sum of indicators. Each indicator is one when its event occurs and zero otherwise. Linearity of expectation does not require independence.';
const longText = Array.from({length: 16}, () => paragraph).join('\n\n');
const exercise = '```vault-exercise\n' + JSON.stringify({kind: 'ask', id: 'reader-check', q: 'Find $E[X]$ for a fair die.', ans: '7/2', explain: 'Average the six equally likely values.'}) + '\n```';
const material = {
  title: 'Ожидание и индикаторы', widget: 'vault-indicators',
  text: '# Ожидание и индикаторы\n\n' + paragraph + '\n\n' + exercise + '\n\n' + longText +
    '\n\n## Линейность ожидания\n\n> [!note] Linearity\n> Expectation is additive even for dependent variables.\n\n' +
    '| Event | Indicator | Probability | Contribution |\n|---|---|---|---|\n| A fixed point | $I_k$ | $1/n$ | $E[I_k]=1/n$ |\n\n' +
    '$$\n' + Array.from({length: 65}, (_, i) => `X_{${i + 1}}`).join('+') + '\n$$\n\n' + longText +
    '\n\n## Пары индикаторов\n\n' + longText + '\n\n## Самопроверка\n\n' + paragraph,
};
const restoredAttempt = {
  id: 'reader-attempt', state: 'paused', revision: 4, learning_input_seq: 0,
  draft: 'Saved solution: write X as a sum of indicators.', reflection: '',
  active_seconds: 12, unconfirmed_seconds: 0, heartbeat_at: '2026-11-15T12:00:00Z',
  help: [{kind: 'core', mathematical: true}], part_outcomes: [], questions: [], reviews: [], proposals: [],
  problem: {id: 'P-READER', title: 'Count fixed points', statement: 'Find the expected number of fixed points.', section: 'probability', primary_skill_id: 'indicators', level: 2, topic_id: 'reader-0', content_release_id: 'synthetic', materials: {core: true}, parts: [{id: 'a', title: '(a)'}]},
};
const readingPosts: {command_id: string; day: string; seconds: number}[] = [];

test.beforeEach(async ({page}) => {
  readingPosts.length = 0;
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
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
    // Единственная фоновая команда при чтении — учёт времени; прочие изменения запрещены.
    expect(route.request().method() === 'GET' || route.request().url().endsWith('/api/v1/practice/reading-time')).toBe(true);
    const path = new URL(route.request().url()).pathname.replace('/api/character/v1/', '');
    expect(characterData).toHaveProperty(path);
    await route.fulfill({json: characterData[path]});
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
    else if (path === 'practice/attempts') data = {attempts: []};
    else if (path === 'practice/theory-notes') data = {notes: []};
    else if (path === 'practice/reading-time' && route.request().method() === 'POST') {
      const body = route.request().postDataJSON();
      readingPosts.push(body);
      data = {day: body.day, seconds: readingPosts.filter(p => p.day === body.day).reduce((sum, p) => sum + p.seconds, 0)};
    }
    else if (path === 'practice/reading-time') data = {days: {}};
    else if (path === 'practice/theory-code') data = {blocks: []};
    else if (path === 'practice/contests') data = {contests: [], active_contest: null};
    else if (path === 'practice/worksheets' || path === 'practice/worksheets/imports') data = [];
    else if (path === 'practice/worksheets/attempt/reader-attempt') data = null;
    else if (path === 'practice/review-queue') data = {questions: []};
    else if (path === 'practice/error-notes') data = {notes: [], summary: {days: 30, by_tag: {}, untagged: 0, total: 0}};
    else if (path === 'practice/attempts/reader-attempt') data = restoredAttempt;
    else if (path === 'content/catalog') data = {content_release_id: 'synthetic', problems: [], topics: [0,1,2].map(i => ({id: 'reader-' + i, title: i ? ['','Линейность и суммы','Вероятности событий'][i] : material.title, materials: {core: true}}))};
    else if (path.startsWith('content/topics/')) data = material;
    else if (path === 'life/privacy') data = {work_mode: false, revision: 1};
    else if (path === 'life/bootstrap') data = {work_mode: false, today_date: '2026-12-05', time_of_day: 'day', settings: {revision: 1, timezone: 'Europe/Moscow', day_boundary_hour: 5, glass_mode: 'clear', base_opacity: 32, work_mode: false}};
    else throw new Error('Unexpected API request: ' + path);
    await route.fulfill({json: data});
  });
  await page.goto('/');
  await page.getByRole('button', {name: 'Библиотека', exact: true}).click();
  await expect(page.locator('.atlas-catalog > summary').first()).toBeVisible();
  await expect(page.locator('.atlas-catalog .topic-grid')).toHaveCount(0);
  await page.locator('.atlas-catalog > summary').first().click();
  await expect(page.locator('.topic-grid .card')).toHaveCount(3);
  await page.locator('.topic-grid .card').first().getByRole('button').click();
  await expect(page.getByRole('heading', {name: 'Введение', exact: true})).toBeVisible();
  expect(errors).toEqual([]);
});

const current = (page: Page) => page.locator('.reader-chapter:not([hidden])');
async function wheel(page: Page, dx: number, dy: number, dt = 16) {
  // Событие проходит через настоящий non-passive обработчик, без зависимости от ОС.
  return current(page).evaluate((element, delta) => {
    const clock = window as Window & {readerWheelAt?: number};
    clock.readerWheelAt = (clock.readerWheelAt ?? performance.now()) + delta.dt;
    const event = new WheelEvent('wheel', {deltaX: delta.dx, deltaY: delta.dy, bubbles: true, cancelable: true});
    Object.defineProperty(event, 'timeStamp', {value: clock.readerWheelAt});
    return !element.dispatchEvent(event);
  }, {dx, dy, dt});
}
async function wheelRun(page: Page, values: number[], axis: 'x' | 'y' = 'x') {
  for (const value of values) await wheel(page, axis === 'x' ? value : 0, axis === 'y' ? value : 0);
}
async function bottom(page: Page) {
  await expect.poll(() => page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    return document.querySelector('.reading-paper')!.getBoundingClientRect().bottom <= innerHeight + 2;
  })).toBeTruthy();
}
async function next(page: Page) {await page.getByRole('button', {name: 'Следующий раздел', exact: true}).click();}

test('стрелки листают разделы и сохраняют ответы; ввод и модификаторы не перехватываются', async ({page}) => {
  const answer = page.getByLabel('Ответ', {exact: true});
  await answer.fill('7/2');
  for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) await answer.press(key);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await page.getByRole('button', {name: 'Проверить', exact: true}).click();
  await page.keyboard.press('Control+ArrowRight');
  await page.keyboard.press('Control+ArrowDown');
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await page.keyboard.press('ArrowRight');
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  // ↑/↓ — обычная прокрутка страницы, раздел не меняется.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await page.keyboard.press('ArrowLeft');
  await expect(answer).toHaveValue('7/2');
  await expect(page.getByRole('region', {name: 'reader-check'}).getByRole('status')).toHaveText('Верно.');
  await page.keyboard.press('ArrowRight');
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await page.keyboard.press('ArrowLeft');
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', {name: 'Предыдущий раздел', exact: true})).toBeDisabled();
  for (let i = 0; i < 3; i++) await next(page);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await expect(current(page)).toHaveAttribute('aria-label', 'Самопроверка');
  await expect(page.getByRole('button', {name: 'Следующий раздел', exact: true})).toBeDisabled();
});

test('горизонтальные жесты сразу повторяются и меняют направление без ожидания', async ({page}) => {
  await wheel(page, 0, 300);
  await wheelRun(page, [12,24,36,54,72,80,76,65,50,38,26,16,9,5]);
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  // Повторный разгон начинается во время хвоста, без паузы и ожидания анимации.
  await wheelRun(page, [8,16,30,45,60,50,35,20,10,5]);
  await expect(current(page)).toHaveAttribute('aria-label', 'Пары индикаторов');
  await wheel(page, -70, 5);
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await wheelRun(page, [-60,-40,-20,-8,-12,-24,-36,-50]);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await wheel(page, -90, 0);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
});

test('длинная инерция, единичный всплеск и мелкий отскок не перелистывают повторно', async ({page}) => {
  await wheelRun(page, [12,24,36,54,72,80,76,65,50,38,26,16,9,5,4,3,34,2.8,-1.5,2.5,2]);
  await wheelRun(page, Array.from({length: 80}, (_, i) => 1.9 * 0.96 ** i));
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await wheel(page, -75, 0);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
});

test('настоящие wheel-события прокручивают текст и переключают раздел боковым жестом', async ({page}) => {
  await current(page).locator('.markdown > p').first().hover();
  await page.mouse.wheel(0, 280);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await page.mouse.move(800, 500);
  await page.mouse.wheel(90, 3);
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await current(page).locator('.markdown > p:not(:has(.katex-display))').first().hover();
  await page.mouse.wheel(-90, 1);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
});

test('инерция вертикального скролла не листает у края, новый импульс листает без паузы', async ({page}) => {
  await wheelRun(page, [80,140,180,160,120], 'y');
  await bottom(page);
  await wheelRun(page, [90,65,40,25,12,6], 'y');
  await expect(page.locator('.reader-edge-cue')).toBeHidden();
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await wheelRun(page, [14,30,60], 'y');
  await expect(page.locator('.reader-edge-cue')).toContainText('следующий раздел');
  await expect(page.locator('.reader-edge-cue')).toBeVisible();
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await wheelRun(page, [100,140], 'y');
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  expect(await wheel(page, 0, 120)).toBe(true); // Хвост не сдвигает новую страницу.
  await wheelRun(page, [90,60,30,12,6], 'y');
  await wheel(page, 0, 15);
  expect(await wheel(page, 0, 35)).toBe(false); // Новый импульс сразу может прокручивать её.
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await wheel(page, 0, -100);
  await expect(page.locator('.reader-edge-cue')).toContainText('предыдущий раздел');
  await wheel(page, 0, -150);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
});

test('незавершённый вертикальный жест сбрасывается, первый и последний раздел не зацикливаются', async ({page}) => {
  await wheel(page, 0, -300);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await bottom(page);
  await page.waitForTimeout(260);
  await wheel(page, 0, 150, 300);
  await expect(page.locator('.reader-edge-cue')).toBeVisible();
  await page.waitForTimeout(700);
  await expect(page.locator('.reader-edge-cue')).toBeHidden();
  await wheel(page, 0, 150, 700);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  for (let i = 0; i < 3; i++) await next(page);
  await bottom(page);
  await page.waitForTimeout(260);
  expect(await wheel(page, 0, 500, 300)).toBe(false);
  await expect(current(page)).toHaveAttribute('aria-label', 'Самопроверка');
});

test('плашка не мигает при замедлении, диагональных колебаниях и короткой паузе', async ({page}) => {
  await bottom(page);
  const cue = page.locator('.reader-edge-cue');
  const original = await cue.elementHandle();
  await cue.evaluate(element => {
    const record = window as Window & {cueVisibility?: string[]};
    record.cueVisibility = [];
    new MutationObserver(() => record.cueVisibility!.push(element.getAttribute('data-visible')!))
      .observe(element, {attributes: true, attributeFilter: ['data-visible']});
  });
  await wheel(page, 0, 18, 300);
  await expect(cue).toBeHidden(); // Мелкие движения ещё не показывают плашку.
  await wheel(page, 0, 30);
  await expect(cue).toBeVisible();
  await wheelRun(page, [24,18], 'y');
  await wheel(page, 26, 17);
  await wheel(page, 0, -3);
  await page.waitForTimeout(220);
  await expect(cue).toBeVisible();
  expect(await page.evaluate(() => (window as Window & {cueVisibility?: string[]}).cueVisibility)).toEqual(['true']);
  await wheel(page, 0, 34, 220);
  await wheelRun(page, [45,40,20], 'y');
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await expect(cue).toHaveAttribute('data-visible', 'false');
  expect(await cue.evaluate((element, previous) => element === previous, original)).toBe(true);
  expect(await page.evaluate(() => (window as Window & {cueVisibility?: string[]}).cueVisibility)).toEqual(['true','false']);
});

test('обычный скролл до края не показывает плашку, новое усилие начинает её заполнять', async ({page}) => {
  await wheelRun(page, [80,100,130], 'y');
  await bottom(page);
  await wheelRun(page, [140,135,120,90,60,30,10], 'y');
  await expect(page.locator('.reader-edge-cue')).toBeHidden();
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await wheelRun(page, [20,40,60], 'y');
  await expect(page.locator('.reader-edge-cue')).toBeVisible();
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
});

test('усиленное продолжение скролла у края перелистывает без отпускания пальцев', async ({page}) => {
  await wheelRun(page, [80,100,130], 'y');
  await bottom(page);
  await wheelRun(page, [140,190,250], 'y');
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await wheelRun(page, [200,160,120,80,40,20,8], 'y');
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('формулы, таблицы, оглавление и лаборатория сохраняют собственное управление', async ({page}) => {
  await next(page);
  const formula = current(page).locator('.katex-display');
  expect(await formula.evaluate(el => el.scrollWidth > el.clientWidth)).toBeTruthy();
  expect(await formula.evaluate(el => el.dispatchEvent(new WheelEvent('wheel', {deltaX: 200, bubbles: true, cancelable: true})))).toBe(true);
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await page.locator('.reader-contents').dispatchEvent('wheel', {deltaX: 200, bubbles: true, cancelable: true});
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  // поле с оглавлением не листается вбок; текущий раздел отмечен золотым номером, без полосы слева
  expect(await page.locator('.reader-margin').evaluate(el => {el.scrollLeft = 40; return el.scrollLeft;})).toBe(0);
  const currentItem = page.locator('.reader-contents nav .current');
  expect(await currentItem.evaluate(el => getComputedStyle(el).borderLeftWidth)).toBe('0px');
  expect(await currentItem.locator('.chapter-number').evaluate(el => getComputedStyle(el).fontWeight)).toBe('700');
  await page.setViewportSize({width: 390, height: 844});
  const table = page.getByRole('region', {name: 'Таблица конспекта'});
  expect(await table.evaluate(el => el.scrollWidth > el.clientWidth)).toBeTruthy();
  await table.dispatchEvent('wheel', {deltaX: 200, bubbles: true, cancelable: true});
  await table.focus();
  await page.keyboard.press('ArrowRight');
  // Стрелки прокручивают сфокусированную таблицу.
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await page.locator('.reader-strip button[aria-label="Раздел ◇"]').click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.locator('.theory-lab').dispatchEvent('wheel', {deltaX: 300, bubbles: true, cancelable: true});
  await expect(page.locator('.theory-lab')).toBeVisible();
  await page.getByRole('tab', {name: 'Конспект', exact: true}).click();
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
});

test('переходы анимируются с учётом reduced motion; вёрстка адаптируется без переполнения', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await next(page);
  expect(await current(page).evaluate(el => el.getAnimations().length)).toBeGreaterThan(0);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await next(page);
  expect(await current(page).evaluate(el => el.getAnimations().length)).toBe(0);
  mkdirSync('../../.private/evidence/screenshots', {recursive: true});
  for (const width of [1920,1440,1280,1100,980,768,390]) {
    await page.setViewportSize({width, height: 1000});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await expect(page.locator('select')).toHaveCount(0);
    await expect(page.getByRole('button', {name: 'Следующий раздел', exact: true})).toBeVisible();
    if (width === 1440 || width === 390) await page.screenshot({path: `../../.private/evidence/screenshots/reader-gestures-${width}.png`});
  }
  await page.setViewportSize({width: 1440, height: 1000});
  await page.getByRole('button', {name: 'Библиотека', exact: true}).click();
  await page.screenshot({path: '../../.private/evidence/screenshots/reader-library.png'});
  await page.getByRole('button', {name: 'Сегодня', exact: true}).click();
  await page.screenshot({path: '../../.private/evidence/screenshots/reader-today.png'});
});

test('адрес раздела переживает обновление, а Назад и Вперёд восстанавливают историю чтения', async ({page}) => {
  await expect(page).toHaveURL(/\/practice\?.*topic=reader-0/);
  await next(page);
  await expect(page).toHaveURL(/chapter=2/);
  const address = page.url();
  await page.reload();
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  expect(page.url()).toBe(address);
  await page.goBack();
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await page.goForward();
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await page.getByRole('button', {name: 'Сегодня', exact: true}).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
});

test('прямые ссылки на раздел и лабораторию открываются после новой загрузки приложения', async ({page}) => {
  await page.goto('/materials/reader-0?part=core&release=synthetic&chapter=3');
  await expect(current(page)).toHaveAttribute('aria-label', 'Пары индикаторов');
  await page.locator('.outline-lab').click();
  await expect(page).toHaveURL(/view=lab/);
  await page.reload();
  await expect(page.locator('.theory-lab')).toBeVisible();
  await page.getByRole('tab', {name: 'Конспект', exact: true}).click();
  await expect(current(page)).toHaveAttribute('aria-label', 'Пары индикаторов');
  await page.getByRole('button', {name: 'Библиотека', exact: true}).click();
  await expect(page).toHaveURL(/\/materials$/);
});

test('список материалов, поиск и экран вопросов сохраняются после обновления', async ({page}) => {
  await page.getByRole('button', {name: 'Библиотека', exact: true}).click();
  await page.locator('.atlas-catalog > summary').first().click();
  const search = page.getByLabel('Поиск по задачам', {exact: true});
  await search.fill('fixed points');
  await page.reload();
  await expect(page.getByRole('heading', {name: 'Библиотека', level: 1, exact: true})).toBeVisible();
  await expect(search).toHaveValue('fixed points');
  await page.getByRole('navigation', {name: 'Основная навигация'}).getByRole('button', {name: 'Разбор'}).click();
  await page.getByRole('tab', {name: 'Вопросы', exact: true}).click();
  await expect(page).toHaveURL(/\/questions$/);
  await page.reload();
  await expect(page.getByRole('tab', {name: 'Вопросы', exact: true})).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('region', {name: 'Вопросы по задачам', exact: true})).toBeVisible();
});

test('атласа героя нет: шесть пунктов навигации, старые адреса ведут в оверлей и Библиотеку', async ({page}) => {
  const nav = page.getByRole('navigation', {name: 'Основная навигация'});
  // «Жизнь» — не учебный экран: она стоит внизу, над «Анимацией»
  await expect(nav.getByRole('button')).toHaveText(['Сегодня', 'Стол', 'Контест', 'Библиотека', 'Разбор', 'Сайд-квесты']);
  for (const old of ['/character', '/collection']) {
    await page.goto(old);
    await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
    await expect(page.getByRole('dialog', {name: 'Экипировка персонажа'})).toBeVisible();
    await page.getByRole('button', {name: 'Закрыть персонажа'}).click();
  }
  await page.goto('/path');
  await expect(page).toHaveURL(/\/materials$/);
  await expect(page.getByRole('heading', {name: 'Библиотека', level: 1, exact: true})).toBeVisible();
});

test('оверлей героя показывает следующий рубеж и журнал пути', async ({page}) => {
  await page.getByRole('button', {name: /Открыть персонажа/}).click();
  const dock = page.getByRole('dialog', {name: 'Экипировка персонажа'});
  await expect(dock.getByText('Следующий рубеж')).toBeVisible();
  await expect(dock.getByText('Хроники Белого Атласа')).toBeVisible();
  await dock.getByText('Журнал пути').click();
  await expect(dock.getByText('Записей пока нет.')).toBeVisible();
});

test('печати пути видны в своде дисциплины, пробники — на карте Атласа', async ({page}) => {
  const path = {
    ranks: [], disciplines: [{id: 'LA', name: 'Линейная алгебра'}],
    volumes: [{id: 'LA-01', discipline_id: 'LA', name: 'Системы и пространства'}, {id: 'LA-02', discipline_id: 'LA', name: 'Ортогональность и проекции'}],
    trials: [
      {id: 'K-LA', seal: 'K', discipline_id: 'LA', problem_count: 4, min_score: 80, min_C_fraction: .5, requires_E: 5, requires_R: 3, suggested_minutes: 120},
      {id: 'M-01', seal: 'M', discipline_id: null, problem_count: 6, min_score: 80, min_C_fraction: .5, suggested_minutes: 150},
    ],
    seals: {'V-LA-01': {current_qualified: true, status: 'qualified'}, 'E-LA-01': {current_qualified: true, status: 'qualified'}, 'R-LA-01': {current_qualified: false, status: 'not_qualified'},
      'E-LA-02': {current_qualified: false, status: 'BLOCKED_CONTENT'}, 'K-LA': {current_qualified: false, status: 'BLOCKED_CONTENT'}, 'M-01': {current_qualified: false, status: 'not_qualified'}},
  };
  await page.route('**/api/character/v1/me/path', route => route.fulfill({json: path}));
  await page.goto('/materials?discipline=linalg');
  const seals = page.getByRole('region', {name: 'Печати пути'});
  await expect(seals.getByText('Системы и пространства')).toBeVisible();
  await expect(seals.getByLabel('Трактат: Подтверждено')).toHaveCount(1);
  await expect(seals.getByLabel('Закалка: Условия ещё не выполнены')).toHaveCount(2);
  await expect(seals.getByLabel('Испытание: Испытание ещё не опубликовано')).toHaveCount(1);
  await expect(seals.getByText('4 задач · результат ≥ 80% · задача C ≥ 50%')).toBeVisible();
  await expect(seals.getByText('1 / 5')).toBeVisible();
  await page.goto('/materials');
  await expect(page.getByRole('region', {name: 'Пробники'}).getByText('Пробник · M-01')).toBeVisible();
});

test('без сервиса персонажа Библиотека работает, а печати помечены недоступными', async ({page}) => {
  await page.route('**/api/character/v1/me/path', route => route.fulfill({status: 503, json: {code: 'character_unavailable'}}));
  await page.goto('/materials?discipline=linalg');
  await expect(page.getByRole('heading', {name: 'Линейная алгебра', level: 1})).toBeVisible();
  await expect(page.getByRole('region', {name: 'Печати пути'}).getByText('Печати пути сейчас недоступны')).toBeVisible();
});

test('обновление попытки и её конспекта восстанавливает серверный черновик без изменяющих команд', async ({page}) => {
  await page.goto('/practice/reader-attempt');
  const editor = page.getByRole('textbox', {name: 'Черновик решения'});
  await expect(editor).toHaveText(restoredAttempt.draft);
  await page.reload();
  await expect(editor).toHaveText(restoredAttempt.draft);
  await page.goto('/practice/reader-attempt?material=core&topic=reader-0&release=synthetic&chapter=3');
  await expect(current(page)).toHaveAttribute('aria-label', 'Пары индикаторов');
  await page.reload();
  await expect(current(page)).toHaveAttribute('aria-label', 'Пары индикаторов');
  await page.goBack();
  await expect(page).toHaveURL(/\/practice\/reader-attempt$/);
  await expect(editor).toHaveText(restoredAttempt.draft);
});

test('раскрытая подсказка восстанавливается без повторной команды помощи или сохранения', async ({page}) => {
  let saved={...restoredAttempt},helpCommands=0,patches=0;
  await page.route('**/api/v1/practice/attempts/reader-attempt**',async route=>{
    const request=route.request();
    if(request.method()==='GET'){await route.fulfill({json:saved});return;}
    const body=request.postDataJSON();
    expect(body.command_id).toBeTruthy();
    expect(body.expected_revision).toBe(saved.revision);
    saved={...saved,revision:saved.revision+1};
    if(request.method()==='PATCH'){
      patches++;saved={...saved,draft:body.draft};await route.fulfill({json:saved});
    }else{
      expect(request.method()).toBe('POST');expect(body.kind).toBe('h1');helpCommands++;
      await route.fulfill({json:{attempt:saved,material:{text:'# First hint\n\nWrite the count as a sum of indicators.'}}});
    }
  });
  await page.goto('/practice/reader-attempt');
  await expect(page.getByRole('textbox',{name:'Черновик решения'})).toHaveText(restoredAttempt.draft);
  await page.getByRole('button',{name:'Подсказка 1',exact:true}).click();
  await expect(page.getByRole('heading',{name:'First hint',exact:true})).toBeVisible();
  await expect(page).toHaveURL(/material=h1/);
  const before={helpCommands,patches};
  await page.reload();
  await expect(page.getByRole('heading',{name:'First hint',exact:true})).toBeVisible();
  expect({helpCommands,patches}).toEqual(before);
  expect(helpCommands).toBe(1);
});

test('восстановление адреса не заменяет серверный черновик аварийной копией без выбора владельца', async ({page}) => {
  await page.evaluate(()=>localStorage.setItem('crucible-emergency-reader-attempt',JSON.stringify({draft:'Unconfirmed local solution.',revision:4})));
  await page.goto('/practice/reader-attempt');
  await expect(page.getByRole('textbox',{name:'Черновик решения'})).toHaveText(restoredAttempt.draft);
  await expect(page.getByText('Есть локальный черновик, который отличается от серверного.',{exact:false})).toBeVisible();
  await expect(page.getByRole('button',{name:'Восстановить в редактор',exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox',{name:'Черновик решения'})).toHaveText(restoredAttempt.draft);
  await expect(page.getByRole('button',{name:'Восстановить в редактор',exact:true})).toBeVisible();
});

test('ссылка на задачу открывает встроенную панель в теории, а в конце темы доступны задачи и следующая тема', async ({page}) => {
  const topicMaterial = {
    id: 'linalg-systems',
    title: 'Системы линейных уравнений',
    section: 'core',
    content_release_id: 'synthetic',
    text: '# Системы линейных уравнений\n\n[Задача для начала · P-060 · Solving $Ax=0$](study-problem:P-060)\n\n## Финал темы\n\nИтоги по системам.',
  };
  const nextTopicMaterial = {
    id: 'linalg-spaces',
    title: 'Векторные пространства',
    section: 'core',
    content_release_id: 'synthetic',
    text: '# Векторные пространства\n\nБазис и размерность.',
  };
  const startedAttempts: string[] = [];
  await page.route('**/api/v1/**', async route => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace('/api/v1/', '');
    if (path === 'content/catalog') {
      await route.fulfill({json: {
        content_release_id: 'synthetic',
        topics: [
          {id: 'linalg-systems', title: topicMaterial.title, skill_ids: ['v2.LA.01'], materials: {core: true}},
          {id: 'linalg-spaces', title: nextTopicMaterial.title, skill_ids: ['v2.LA.02'], materials: {core: true}},
        ],
        problems: [
          {id: 'P-060', title: 'Solving $Ax=0$', section: 'linalg', primary_skill_id: 'v2.LA.01', topic_id: 'linalg-systems', level: 'A', pool: 'train'},
          {id: 'P-061', title: 'Rank and pivots', section: 'linalg', primary_skill_id: 'v2.LA.01', topic_id: 'linalg-systems', level: 'B', pool: 'train'},
        ],
      }});
      return;
    }
    if (path === 'content/topics/linalg-systems/core') {
      await route.fulfill({json: topicMaterial});
      return;
    }
    if (path === 'content/topics/linalg-spaces/core') {
      await route.fulfill({json: nextTopicMaterial});
      return;
    }
    if (path === 'content/problems/P-060') {
      await route.fulfill({json: {statement: 'Find a basis for the nullspace of $A$.'}});
      return;
    }
    if (path === 'practice/attempts' && req.method() === 'POST') {
      const body = req.postDataJSON();
      startedAttempts.push(body.problem_id);
      await route.fulfill({json: {
        ...restoredAttempt,
        id: 'attempt-' + body.problem_id,
        state: 'running',
        draft: '',
        problem: {...restoredAttempt.problem, id: body.problem_id, title: 'Solving $Ax=0$', topic_id: 'linalg-systems'},
      }});
      return;
    }
    await route.fallback();
  });

  await page.goto('/materials/linalg-systems?part=core&release=synthetic');
  await expect(page.locator('.reading-paper h1')).toHaveText(topicMaterial.title);

  // 1. Клик по ссылке на задачу остаётся в теории и открывает встроенную панель с условием
  await page.getByRole('link', {name: /Задача для начала · P-060/}).click();
  await expect(page).toHaveURL(/topic=linalg-systems/);
  const panel = page.locator('#reader-problem-panel');
  await expect(panel).toBeVisible();
  await expect(panel.getByText('Find a basis for the nullspace of')).toBeVisible();
  await expect(panel.getByRole('button', {name: 'Начать попытку →'})).toBeVisible();

  // Можно вернуться к списку всех задач темы внутри панели
  await panel.getByRole('button', {name: /Все задачи темы \(2\)/}).click();
  await expect(panel.locator('.reader-problem-item')).toHaveCount(2);
  await panel.getByRole('button', {name: 'Закрыть панель задач'}).click();
  await expect(panel).toBeHidden();

  // 2. В конце темы доступны обе кнопки: практика по теме и переход к следующей теме
  await next(page);
  await expect(current(page)).toHaveAttribute('aria-label', 'Финал темы');
  const completion = page.locator('.reader-topic-completion');
  await expect(completion).toBeVisible();
  await completion.getByRole('button', {name: /Порешать задачи по теме/}).click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('.reader-problem-item')).toHaveCount(2);

  // Переход к следующей упорядоченной теме в один клик
  await completion.getByRole('button', {name: /Следующая тема/}).click();
  await expect(page).toHaveURL(/\/practice\?.*topic=linalg-spaces/);
  // Пока заголовок «выжигается», в h1 лежит декоративная копия текста (.burnlay, aria-hidden) — сверяем сам заголовок.
  await expect(page.locator('.reading-paper h1 > .inline-markdown')).toHaveText(nextTopicMaterial.title);
  await expect(panel).toBeHidden();
  expect(startedAttempts).toEqual([]);
});

test('источники убраны из текста в «О материале», а «Предыдущие темы» вынесены в отдельный элемент', async ({page}) => {
  const sourcedMaterial = {
    id: 'linalg-projections',
    kind: 'theory',
    title: 'Проекции и ортогональность',
    content_release_id: 'synthetic',
    section: 'theory',
    provenance: {kind: 'source_theory', source_id: 'strang-1806'},
    prerequisites: [
      {id: 'linalg-systems', title: 'Системы линейных уравнений', kind: 'theory'},
      {id: 'linalg-spaces', title: 'Подпространства и базис', kind: 'theory'},
    ],
    text: [
      '# Проекции и ортогональность',
      '## Ортогональные подпространства',
      'Два вектора ортогональны, когда их скалярное произведение равно нулю.',
      '*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, PDF pp. 1.* [Original source](https://ocw.mit.edu/strang-1).',
      '## Метод наименьших квадратов',
      'Нормальные уравнения $A^T A \\hat{x} = A^T b$ задают проекцию на образ $A$.',
      '*Источник задания и разбора.* MIT OpenCourseWare 18.06SC, §2.3. [Источник](https://ocw.mit.edu/strang-2)',
    ].join('\n\n'),
  };

  await page.route('**/api/v1/content/topics/linalg-projections/theory**', route => route.fulfill({json: sourcedMaterial}));

  await page.goto('/materials/linalg-projections?part=theory&release=synthetic');
  const paper = page.locator('.reading-paper');
  await expect(paper.locator('h1')).toHaveText(sourcedMaterial.title);

  // В тексте теории нет строк с источниками
  await expect(paper).toContainText('Два вектора ортогональны');
  await expect(paper).not.toContainText('Gilbert Strang');
  await expect(paper).not.toContainText('Original source');

  // Блок «Предыдущие темы» и всё ниже него находятся в отдельном элементе вне .reading-paper
  const appendix = page.locator('.reader-appendix');
  await expect(appendix).toBeVisible();
  await expect(paper.locator('.reader-appendix')).toHaveCount(0);
  await expect(paper.getByRole('navigation', {name: 'Предыдущие темы'})).toHaveCount(0);
  const prerequisites = appendix.getByRole('navigation', {name: 'Предыдущие темы'});
  await expect(prerequisites).toBeVisible();
  await expect(prerequisites.getByRole('button', {name: 'Системы линейных уравнений', exact: true})).toBeVisible();
  await expect(prerequisites.getByRole('button', {name: 'Подпространства и базис', exact: true})).toBeVisible();

  const boxes = await page.evaluate(() => {
    const p = document.querySelector('.reading-paper')!.getBoundingClientRect();
    const a = document.querySelector('.reader-appendix')!.getBoundingClientRect();
    return {paperBottom: p.bottom, appendixTop: a.top};
  });
  expect(boxes.appendixTop).toBeGreaterThan(boxes.paperBottom);

  // Источники доступны в диалоге «О материале» с кликабельными ссылками; на листе «Поля книги» кнопка — в поле листа
  await page.locator('.reader-margin-tools').getByRole('button', {name: 'О материале', exact: true}).click();
  const dialog = page.getByRole('dialog', {name: 'О материале'});
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Gilbert Strang, MIT OCW 18.06SC Linear Algebra');
  await expect(dialog.getByRole('link', {name: 'Original source'})).toHaveAttribute('href', 'https://ocw.mit.edu/strang-1');
  await expect(dialog).toContainText('MIT OpenCourseWare 18.06SC, §2.3.');
  await expect(dialog.getByRole('link', {name: 'Источник'})).toHaveAttribute('href', 'https://ocw.mit.edu/strang-2');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('заголовок и иконка вкладки отражают текущий открытый экран', async ({page}) => {
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/favicon.svg');
  const iconResponse = await page.request.get('/favicon.svg');
  expect(iconResponse.status()).toBe(200);
  expect(await iconResponse.text()).toContain('<svg');

  // Открытый материал и лаборатория
  await expect(page).toHaveTitle('Ожидание и индикаторы · Crucible');
  await page.getByRole('tab', {name: 'Лаборатория', exact: true}).click();
  await expect(page).toHaveTitle('Лаборатория · Ожидание и индикаторы · Crucible');

  // Основные разделы навигации
  await page.locator('.sidebar nav').getByRole('button', {name: 'Сегодня', exact: true}).click();
  await expect(page).toHaveTitle('Сегодня · Crucible');

  await page.locator('.sidebar nav').getByRole('button', {name: 'Библиотека', exact: true}).click();
  await expect(page).toHaveTitle('Библиотека · Crucible');

  await page.goto('/materials?discipline=linalg');
  await expect(page).toHaveTitle('Линейная алгебра · Библиотека · Crucible');

  await page.goto('/materials?notes=1');
  await expect(page).toHaveTitle('Пометы на полях · Crucible');

  await page.goto('/practice?bank=1&discipline=linalg&node=spaces');
  await expect(page).toHaveTitle('Пространства и координаты · Банк задач · Crucible');

  await page.goto('/practice/reader-attempt');
  await expect(page).toHaveTitle('P-READER · Count fixed points · Crucible');

  await page.locator('.sidebar nav').getByRole('button', {name: 'Разбор', exact: true}).click();
  await page.getByRole('tab', {name: 'Вопросы', exact: true}).click();
  await expect(page).toHaveTitle('Вопросы · Crucible');

});

test('слайдер ширины теории сохраняется и сбрасывается, а таблицы не сжимают текстовые колонки', async ({page}) => {
  const tableMaterial = {
    id: 'reader-0',
    kind: 'core',
    section: 'core',
    title: 'Классический ML под антифрод',
    text: [
      '# Классический ML под антифрод',
      '### Какие метрики использовать и защищать на собеседовании',
      [
        '| Метрика | Формула / смысл | Когда выбирать в антифроде | Опорная глава |',
        '|---|---|---|---|',
        '| **PR-AUC** | Площадь под кривой $\\text{Precision}(\\text{Recall})$ | Основная интегральная метрика при сильном дисбалансе; чувствительна к росту $\\text{FP}$ | [Пороги, PR-кривая и ROC-AUC](study-material:reader-1/core) |',
        '| **Recall@FPR** | Доля пойманного фрода при жёсткой квоте | Стандартный KPI для автоматических жёстких правил блокировки | [Матрица ошибок и метрики](study-material:reader-2/core) |',
      ].join('\n'),
    ].join('\n\n'),
  };
  await page.route('**/api/v1/content/topics/reader-0/core**', route => route.fulfill({json: tableMaterial}));

  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/materials/reader-0?part=core&release=synthetic');
  await expect(page.locator('.reading-paper h1')).toHaveText('Классический ML под антифрод');

  // Заголовки подразделов находятся в общей колонке текста над контентом, без сдвига теории вправо.
  const theoryText = page.locator('.reader-chapter:not([hidden]) > .markdown > .table-scroll');
  const flow = await page.evaluate(() => {
    const heading = document.querySelector('.reader-chapter:not([hidden]) > .markdown > h3')!.getBoundingClientRect();
    const prose = document.querySelector('.reader-chapter:not([hidden]) > .markdown > .table-scroll')!.getBoundingClientRect();
    return {headingLeft: heading.left, headingBottom: heading.bottom, proseLeft: prose.left, proseTop: prose.top};
  });
  expect(Math.abs(flow.headingLeft - flow.proseLeft)).toBeLessThanOrEqual(1);
  expect(flow.headingBottom).toBeLessThanOrEqual(flow.proseTop);
  const defaultProseWidth = await theoryText.evaluate(el => el.getBoundingClientRect().width);
  expect(defaultProseWidth).toBeLessThanOrEqual(720);
  expect(defaultProseWidth).toBeGreaterThan(580);

  const tableMetricsBefore = await page.evaluate(() => {
    const table = document.querySelector('.markdown .table-scroll table') as HTMLTableElement;
    const cells = Array.from(table.querySelectorAll('tbody tr:first-child td'));
    const link = cells[3].querySelector('a')!;
    const cellStyle = getComputedStyle(cells[2]);
    const linkStyle = getComputedStyle(link);
    return {
      tableWidth: table.getBoundingClientRect().width,
      colWidths: cells.map(c => c.getBoundingClientRect().width),
      overflowWrap: cellStyle.overflowWrap,
      wordBreak: cellStyle.wordBreak,
      linkWhiteSpace: linkStyle.whiteSpace,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });
  expect(tableMetricsBefore.overflowWrap).toBe('break-word');
  expect(tableMetricsBefore.wordBreak).toBe('normal');
  expect(tableMetricsBefore.linkWhiteSpace).not.toBe('nowrap');
  expect(tableMetricsBefore.colWidths[0]).toBeLessThan(tableMetricsBefore.tableWidth * 0.30);
  expect(tableMetricsBefore.colWidths[2]).toBeGreaterThan(180);
  expect(tableMetricsBefore.scrollWidth).toBeLessThanOrEqual(tableMetricsBefore.innerWidth);

  const slider = page.locator('.reader-width-control input[type="range"]');
  await expect(slider).toBeVisible();

  // Предел слайдера — реальная ширина, до которой текст может вырасти на этом экране.
  await slider.fill('1280');
  const capped = Number(await slider.inputValue());
  expect(Number(await slider.getAttribute('max'))).toBe(capped);
  const cappedWidth = await page.locator('.theory-text').evaluate(el => el.getBoundingClientRect().width);
  expect(Math.abs(cappedWidth - capped)).toBeLessThanOrEqual(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Протяжка мышью: ползунок не уезжает из-под курсора, ширина растёт монотонно.
  await slider.fill('560');
  const box = (await slider.boundingBox())!;
  const rootLeft = () => page.locator('.reader-width-control').evaluate(el => el.getBoundingClientRect().left);
  const startLeft = await rootLeft();
  await page.mouse.move(box.x + 7, box.y + box.height / 2);
  await page.mouse.down();
  const seen: number[] = [];
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(box.x + 7 + (box.width - 14) * i / 12, box.y + box.height / 2);
    seen.push(Number(await slider.inputValue()));
    expect(Math.abs(await rootLeft() - startLeft)).toBeLessThanOrEqual(1);
  }
  await page.mouse.up();
  for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1]);
  expect(seen.at(-1)).toBe(capped);

  await page.setViewportSize({width: 1920, height: 1000});
  await expect.poll(async () => Number(await slider.getAttribute('max'))).toBeGreaterThan(1060);
  await slider.fill('1060');
  const widerProseWidth = await theoryText.evaluate(el => el.getBoundingClientRect().width);
  expect(widerProseWidth).toBeGreaterThan(980);
  expect(widerProseWidth).toBeLessThanOrEqual(1062);

  const thirdColWider = await page.evaluate(() => {
    const cells = document.querySelectorAll('.markdown .table-scroll table tbody tr:first-child td');
    return cells[2].getBoundingClientRect().width;
  });
  expect(thirdColWider).toBeGreaterThan(tableMetricsBefore.colWidths[2] + 60);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.reload();
  await expect(page.locator('.reading-paper h1')).toHaveText('Классический ML под антифрод');
  const persistedWidth = await theoryText.evaluate(el => el.getBoundingClientRect().width);
  expect(persistedWidth).toBeGreaterThan(980);

  await page.locator('.reader-width-control button.is-resettable').click();
  const resetWidth = await theoryText.evaluate(el => el.getBoundingClientRect().width);
  expect(resetWidth).toBeLessThanOrEqual(720);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.setViewportSize({width: 390, height: 844});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('время чтения уходит в practice командой с command_id, когда вкладка скрывается', async ({page}) => {
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  await page.mouse.move(200, 300);
  await page.waitForTimeout(2500);
  await page.mouse.move(260, 320);
  // Скрытие вкладки подтверждает накопленное и сразу отправляет очередь.
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => 'hidden'});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(() => readingPosts.length).toBeGreaterThan(0);
  const [post] = readingPosts;
  expect(post.command_id).toMatch(/^[0-9a-f-]{36}$/);
  expect(post.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(post.seconds).toBeGreaterThanOrEqual(2);
  expect(post.seconds).toBeLessThan(60);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('crucible-focus-outbox'))).toBeNull();
});

test('нумерация: «Контекст» не нумеруется, номера из источника не дублируются авто-счётчиком', async ({page}) => {
  const numbered = {
    id: 'reader-numbered', kind: 'theory', section: 'theory', title: 'Логистическая регрессия', content_release_id: 'synthetic',
    text: [
      '# Логистическая регрессия',
      '## Контекст', 'Вводный текст.',
      '## Глава 2. Логистическая регрессия', 'Лид главы.',
      '### 2.1. Функция сигмоиды', 'Текст.',
      '### 2.2. Почему именно сигмоида?', 'Текст.',
      '## Итоги', 'Лид.',
      '### Первое', 'Текст.', '### Второе', 'Текст.',
    ].join('\n\n'),
  };
  await page.route('**/api/v1/content/topics/reader-numbered/theory**', route => route.fulfill({json: numbered}));
  await page.goto('/materials/reader-numbered?part=theory&release=synthetic');
  await expect(page.locator('.reading-paper h1')).toHaveText(numbered.title);

  const outline = page.locator('#reader-outline .chapter-number');
  await expect(outline).toHaveText(['', '02', '03']);

  await page.keyboard.press('ArrowRight');
  const chapter = current(page);
  await expect(chapter.locator('.chapter-opener-index')).toHaveText(['2.1', '2.2']);
  await expect(chapter.locator('.chapter-opener li').first()).toHaveText('2.1Функция сигмоиды');
  const heading = chapter.locator('.markdown > h3').first();
  await expect(heading.locator('.heading-source-number')).toHaveText('2.1');
  expect(await heading.evaluate(el => getComputedStyle(el, '::before').content)).toBe('none');

  await page.keyboard.press('ArrowRight');
  await expect(current(page).locator('.chapter-opener-index')).toHaveText(['3.1', '3.2']);
  expect(await current(page).locator('.markdown > h3').first().evaluate(el => getComputedStyle(el, '::before').content)).not.toBe('none');
});

test('на телефоне свайп в сторону листает разделы, а таблица с прокруткой оставляет жест себе', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
  // читалка перешла в телефонный режим и слушает касания (иначе свайп уходил раньше и тест мигал)
  await expect(page.locator('.reader-gesture-hint.is-touch')).toBeVisible();
  const swipe = (selector: string, dx: number, dy = 6) => page.evaluate(([sel, dx, dy]) => {
    const target = document.querySelector(sel as string)!;
    const r = target.getBoundingClientRect();
    const x = r.left + r.width / 2, y = Math.min(r.top + 40, innerHeight / 2);
    const touch = (cx: number, cy: number) => new Touch({identifier: 1, target, clientX: cx, clientY: cy});
    const start = touch(x, y), end = touch(x + (dx as number), y + (dy as number));
    target.dispatchEvent(new TouchEvent('touchstart', {bubbles: true, touches: [start], targetTouches: [start], changedTouches: [start]}));
    target.dispatchEvent(new TouchEvent('touchend', {bubbles: true, touches: [], targetTouches: [], changedTouches: [end]}));
  }, [selector, dx, dy] as const);

  await swipe('.reader-chapter:not([hidden]) p', -120);
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  // вертикальный жест и короткий сдвиг — не листание
  await swipe('.reader-chapter:not([hidden]) p', -40);
  await swipe('.reader-chapter:not([hidden]) p', -90, 160);
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  // формула шире экрана прокручивается сама
  await page.locator('.reader-chapter:not([hidden]) .katex-display').first().scrollIntoViewIfNeeded();
  await swipe('.reader-chapter:not([hidden]) .katex-display', -120);
  await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
  await swipe('.reader-chapter:not([hidden]) p', 120);
  await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
});

test.describe('касание на телефоне', () => {
  test.use({hasTouch: true});
  test('первое касание прячет панели, но не сдвигает текст под пальцем: подсказка уходит со сменой раздела', async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await expect(current(page)).toHaveAttribute('aria-label', 'Введение');
    const hint = page.locator('.reader-gesture-hint.is-touch');
    await expect(hint).toBeVisible();
    const text = current(page).locator('.markdown p').first();
    await text.scrollIntoViewIfNeeded();
    const before = (await text.boundingBox())!;
    await page.touchscreen.tap(195, before.y + before.height / 2);
    await expect(page.locator('html')).toHaveClass(/reader-immersive/);
    await expect(hint).toBeVisible();
    expect(Math.abs((await text.boundingBox())!.y - before.y)).toBeLessThan(1);
    await page.getByRole('button', {name: 'Следующий раздел', exact: true}).evaluate(el => (el as HTMLElement).click());
    await expect(current(page)).toHaveAttribute('aria-label', 'Линейность ожидания');
    await expect(hint).toHaveCount(0);
  });
});
