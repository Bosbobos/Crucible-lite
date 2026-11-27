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

test('боковой флигель Библиотеки, заглушка ML-собеса, фильтры, чтение Huber Loss и адаптив', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await uiFixture(page, null);
  await characterFixture(page);

  // 1. Вход из Библиотеки через боковой флигель (основная карта 5 дисциплин не затронута)
  await page.goto('/materials');
  const overviewLinks = page.locator('.library-atlas').getByRole('navigation', {name: 'Дисциплины'}).getByRole('link');
  await expect(overviewLinks).toHaveCount(5);
  const wingLink = page.getByRole('link', {name: /Боковой флигель · Сайд-квесты/});
  await expect(wingLink).toBeVisible();
  await shot(page, 'library-with-wing');
  await wingLink.click();

  await expect(page).toHaveURL(/\/side-quests$/);
  await expect(page.getByRole('heading', {name: 'Сайд-квесты', exact: true})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Подготовка к ML-собеседованию'})).toBeVisible();
  await noOverflow(page);
  await shot(page, 'side-quests-overview-1440');

  // 2. Открытие дорожной карты заглушки квеста
  await page.getByRole('link', {name: /Дорожная карта квеста/}).click();
  await expect(page).toHaveURL(/\/side-quests\?quest=ml-interview/);
  await expect(page.getByText('Готовится · база ML собрана')).toBeVisible();
  await noOverflow(page);
  await shot(page, 'side-quest-roadmap');
  await page.getByRole('link', {name: '← Все сайд-квесты'}).click();
  await expect(page).toHaveURL(/\/side-quests$/);

  // 3. Фильтры по блокам (ChoiceButtons, без select) и поиск
  await page.getByRole('radio', {name: /II\. Линейные модели/}).click();
  await expect(page.locator('.sq-topic-card')).toHaveCount(3);
  await page.getByRole('radio', {name: /Все блоки/}).click();
  await expect(page.locator('.sq-topic-card')).toHaveCount(14);

  const search = page.getByLabel('Поиск по темам, неделям и терминам');
  await search.fill('Huber');
  await expect(page.locator('.sq-topic-card')).toHaveCount(1);
  await search.fill('');

  // 4. Чтение реального ML-трактата (Метрики и функционалы потерь -> Huber loss + KaTeX + callouts)
  await page.locator('#sq-topic-sq-ml-01-metrics').click();
  await expect(page).toHaveURL(/\/side-quests\/sq-ml-01-metrics\?part=theory/);
  await expect(page.locator('.reading-paper h1')).toContainText('Метрики и функционалы потерь');
  await expect(page.locator('.reader-chapter:not([hidden])')).toBeVisible();

  // Переходим к главе с регрессионными функционалами потерь (Huber loss, формулы KaTeX, плюсы/минусы/пример)
  await page.locator('.reader-contents button').filter({hasText: /Функционалы потерь в задаче регрессии/i}).first().click();
  await expect(page.locator('.reader-chapter:not([hidden])')).toContainText('Huber loss');
  await expect(page.locator('.reader-chapter:not([hidden]) .markdown .katex').first()).toBeVisible();
  await expect(page.locator('.reader-chapter:not([hidden]) .source-callout.formula').first()).toBeVisible();
  await expect(page.locator('.reader-chapter:not([hidden]) .source-callout.pros').first()).toBeVisible();
  await expect(page.locator('.reader-chapter:not([hidden]) .source-callout.cons').first()).toBeVisible();
  await expect(page.locator('.reader-chapter:not([hidden]) .source-callout.example').first()).toBeVisible();
  await page.locator('.reader-chapter:not([hidden]) h3').filter({hasText: 'Huber loss'}).first().scrollIntoViewIfNeeded();
  await noOverflow(page);
  await shot(page, 'ml-reader-1440');

  // Возврат к сайд-квестам
  await page.locator('.reader-toolbar .back-button').click();
  await expect(page).toHaveURL(/\/side-quests$/);

  // 5. Адаптивность на 1024 и 390 + переход через левый сайдбар
  await page.setViewportSize({width: 1024, height: 768});
  await noOverflow(page);
  await shot(page, 'side-quests-1024');

  await page.setViewportSize({width: 390, height: 844});
  await noOverflow(page);
  await shot(page, 'side-quests-390');

  // Проверка входа через мобильную панель «Ещё» -> «Сайд-квесты»
  await page.goto('/materials');
  await page.getByRole('button', {name: 'Ещё'}).click();
  await page.locator('.more-sheet').getByRole('button', {name: 'Сайд-квесты'}).click();
  await expect(page).toHaveURL(/\/side-quests$/);
});
