import {expect, test} from '@playwright/test';
import type {Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {characterFixture, uiFixture} from './v5-fixture';

const evidence = new URL('../../../.private/evidence/side-quests/', import.meta.url).pathname;
mkdirSync(evidence, {recursive: true});

async function shot(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: evidence + name + '.png'});
}

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('select')).toHaveCount(0);
}

test('курс ML в Атласе, боковой флигель с треком, чтение Huber Loss и адаптив', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await uiFixture(page, null);
  await characterFixture(page);

  // 1. Карта Атласа: 5 залов в цветке, курс ML — в «Архиве Белого Атласа», флигель — в подвале
  await page.goto('/materials');
  const overviewLinks = page.locator('.library-atlas').getByRole('navigation', {name: 'Дисциплины'}).getByRole('link');
  await expect(overviewLinks).toHaveCount(5);
  const mlLink = page.getByRole('region', {name: 'Архив Белого Атласа'}).getByRole('link', {name: /Машинное обучение/});
  await expect(mlLink).toBeVisible();
  await expect(page.getByRole('link', {name: /Боковой флигель · Сайд-квесты/})).toBeVisible();
  await shot(page, 'library-with-ml-hall');

  // 2. Зал «Машинное обучение»: 4 главы = 4 блока курса
  await mlLink.click();
  await expect(page.getByRole('heading', {name: 'Машинное обучение', level: 1})).toBeVisible();
  await expect(page.locator('.atlas-chapter')).toHaveCount(4);
  await expect(page.locator('#atlas-chapter-ml-linear .atlas-leaf')).not.toHaveCount(0);
  await noOverflow(page);
  await shot(page, 'ml-hall-1440');

  // 3. Чтение реального ML-трактата (Метрики и функционалы потерь -> Huber loss + KaTeX + callouts)
  await page.locator('[id^="atlas-chapter-ml-foundations-sq-ml-01-metrics"]').first().click();
  await expect(page).toHaveURL(/sq-ml-01-metrics/);
  await expect(page.locator('.reading-paper h1')).toContainText('Метрики и функционалы потерь');
  await page.locator('.reader-contents button').filter({hasText: /Функционалы потерь в задаче регрессии/i}).first().click();
  await expect(page.locator('.reader-chapter:not([hidden])')).toContainText('Huber loss');
  await expect(page.locator('.reader-chapter:not([hidden]) .markdown .katex').first()).toBeVisible();
  await expect(page.locator('.reader-chapter:not([hidden]) .source-callout.formula').first()).toBeVisible();
  await noOverflow(page);
  await shot(page, 'ml-reader-1440');

  // 4. Сайд-квесты: остался только прикладной трек, без библиотеки ML
  await page.goto('/side-quests');
  await expect(page.getByRole('heading', {name: 'Сайд-квесты', exact: true})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Подготовка к ML-собеседованию'})).toHaveCount(0);
  await expect(page.locator('.sq-quest-card')).toHaveCount(1);
  await expect(page.locator('#sq-ml-library')).toHaveCount(0);
  await noOverflow(page);
  await shot(page, 'side-quests-overview-1440');

  // 5. Адаптивность на 1024 и 390 + переход через мобильную панель «Ещё»
  await page.setViewportSize({width: 1024, height: 768});
  await noOverflow(page);
  await page.setViewportSize({width: 390, height: 844});
  await noOverflow(page);
  await shot(page, 'side-quests-390');

  await page.goto('/materials');
  await page.getByRole('button', {name: 'Ещё'}).click();
  await page.locator('.more-sheet').getByRole('button', {name: 'Сайд-квесты'}).click();
  await expect(page).toHaveURL(/\/side-quests$/);
});
