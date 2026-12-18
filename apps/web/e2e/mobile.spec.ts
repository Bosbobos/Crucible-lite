// Телефон (390×844, касание) на синтетическом API: шапки Жизни, календарь Месяца, лист «Ещё», «Пробники», Контест.
import {test, expect, type Locator, type Page} from '@playwright/test';
import {mockLife, TODAY} from './life-fixture';

test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});

const box = async (l: Locator) => (await l.boundingBox())!;
const noSideScroll = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
/** Элемент целиком внутри другого (по горизонтали) — кнопки не вылезают за лист. */
async function inside(inner: Locator, outer: Locator) {
  const [a, b] = [await box(inner), await box(outer)];
  expect(a.x).toBeGreaterThanOrEqual(b.x - 0.5);
  expect(a.x + a.width).toBeLessThanOrEqual(b.x + b.width + 0.5);
}

test('Покои: «Момент» и главная кнопка внутри листа, вкладки одной строкой, навигация непрозрачна', async ({page}) => {
  await mockLife(page);
  for (const path of ['/life', '/life/retrospective?period=week', '/life/retrospective?period=month']) {
    await page.goto(path);
    const head = page.locator('.life-head-3');
    await expect(head.locator('.life-h1')).toHaveText('Покои');
    const sheet = page.locator('.life-sheet');
    await inside(head.locator('.life-flag'), sheet);
    await inside(head.locator('.life-btn-main'), sheet);
    const tabs = await head.locator('.life-sp-tab').evaluateAll(els => els.map(el => el.getBoundingClientRect().top));
    expect(new Set(tabs.map(Math.round)).size, path).toBe(1);
    for (const tab of await head.locator('.life-sp-tab').all()) expect((await box(tab)).height).toBeGreaterThanOrEqual(36);
    await noSideScroll(page);
  }
  // переменные тёмного хрома доходят до нижней навигации — сосед .shell, а не его потомок
  const navBg = await page.locator('.mobile-nav').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(navBg).toMatch(/^rgba?\(13, 23, 24/);
  await page.screenshot({path: test.info().outputPath('life-month-390.png')});
});

test('Месяц на телефоне — календарь в семь столбцов: 1 декабря 2026 стоит под вторником', async ({page}) => {
  await mockLife(page);
  await page.goto('/life/retrospective?period=month');
  const grid = page.locator('.life-rm-grid');
  await expect(grid).toHaveCSS('grid-template-columns', /^([\d.]+px ){6}[\d.]+px$/);
  const cells = grid.locator('.life-rm-cell:not(.pad)');
  await expect(cells).toHaveCount(31);
  const tuesday = await box(grid.locator(':scope > div').nth(1));
  const first = await box(cells.first());
  expect(Math.abs(first.x + first.width / 2 - (tuesday.x + tuesday.width / 2))).toBeLessThan(2);
  const heights = await cells.evaluateAll(els => els.map(el => Math.round(el.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1);
  expect(heights[0]).toBeGreaterThanOrEqual(44);
});

test('Лист дня: шапка в три строки без столбика из кнопок, подвал не обрезает «Запечатать день»', async ({page}) => {
  await mockLife(page);
  await page.goto(`/life/day/${TODAY}?mode=edit`);
  const head = page.locator('.life-sheet .life-head');
  const sheet = page.locator('.life-sheet');
  const back = head.getByRole('button', {name: 'Назад в Покои'});
  const title = head.locator('.life-h1');
  // «← Покои» — справа от даты, в той же строке
  const [b, t] = [await box(back), await box(title)];
  expect(b.y).toBeLessThan(t.y + t.height);
  expect(b.x).toBeGreaterThan(t.x + t.width);
  // «Значимый» и «Не в случайных» — одной строкой
  const flags = await head.locator('.life-flag').evaluateAll(els => els.map(el => Math.round(el.getBoundingClientRect().top)));
  expect(new Set(flags).size).toBe(1);
  for (const el of [back, ...await head.locator('.life-flag').all()]) await inside(el, sheet);
  const seal = page.locator('.life-footer .life-btn-main');
  await inside(seal, sheet);
  expect(await seal.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await noSideScroll(page);
  await page.screenshot({path: test.info().outputPath('life-day-390.png'), fullPage: true});
});

test('лист «Ещё»: плитки одной высоты, подписи без переносов', async ({page}) => {
  await mockLife(page);
  await page.goto('/');
  await page.locator('.mobile-nav').getByRole('button', {name: 'Ещё'}).click();
  const tiles = page.locator('.more-sheet-grid button');
  await expect(tiles.first()).toBeVisible();
  const heights = await tiles.evaluateAll(els => els.map(el => Math.round(el.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1);
  for (const label of await page.locator('.more-sheet-text b').all()) {
    expect(await label.evaluate(el => el.getClientRects().length === 1 && el.getBoundingClientRect().height < 24)).toBe(true);
  }
  // лист целиком над нижней навигацией
  const [sheet, nav] = [await box(page.locator('.more-sheet')), await box(page.locator('.mobile-nav'))];
  expect(sheet.y + sheet.height).toBeLessThanOrEqual(nav.y);
});

test('«Пробники» в Библиотеке: статус под описанием, описание не сжимается до слова в строке', async ({page}) => {
  await mockLife(page);
  const trials = ['M-01', 'M-02'].map(id => ({id, seal: 'M', problem_count: 6, min_score: 80, min_C_fraction: .5, suggested_minutes: 150}));
  await page.route('**/api/character/v1/me/path', route => route.fulfill({json: {ranks: [], disciplines: [], volumes: [], trials, seals: {'M-01': {status: 'BLOCKED_CONTENT'}}}}));
  await page.goto('/materials');
  const trial = page.locator('.path-mock .path-trial').first();
  await expect(trial).toBeVisible();
  const [body, status, card] = [await box(trial.locator('.path-trial-body')), await box(trial.locator('.path-trial-status')), await box(trial)];
  expect(body.width).toBeGreaterThan(card.width * .7);
  expect(status.y).toBeGreaterThanOrEqual(body.y + body.height - 1);
  // лист «Пробников» вровень с листами Библиотеки
  const mock = await box(page.locator('.path-mock'));
  const main = await box(page.locator('main.main'));
  expect(mock.x - main.x).toBeLessThanOrEqual(17);
  await noSideScroll(page);
});

test('Контест: четыре длительности — сетка 2×2, кнопка «Начать» во всю ширину', async ({page}) => {
  await mockLife(page);
  await page.goto('/contest');
  const durations = page.getByRole('radiogroup', {name: 'Длительность'}).getByRole('radio');
  await expect(durations).toHaveCount(4);
  const rects = await durations.evaluateAll(els => els.map(el => el.getBoundingClientRect()).map(r => ({x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width)})));
  expect(new Set(rects.map(r => r.y)).size).toBe(2);
  expect(new Set(rects.map(r => r.x)).size).toBe(2);
  expect(new Set(rects.map(r => r.w)).size).toBe(1);
  const start = page.locator('.contest-builder-footer .primary');
  const footer = page.locator('.contest-builder-footer');
  expect(Math.abs((await box(start)).width - (await box(footer)).width)).toBeLessThan(1);
  await noSideScroll(page);
});
