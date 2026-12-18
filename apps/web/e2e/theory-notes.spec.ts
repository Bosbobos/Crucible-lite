import {expect, test} from '@playwright/test';
import type {Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {characterFixture, uiFixture} from './v5-fixture';

const evidenceDir = new URL('../../../.private/evidence/theory-notes/', import.meta.url).pathname;
mkdirSync(evidenceDir, {recursive: true});

async function selectSubstringInChapter(page: Page, phrase: string) {
  const ok = await page.evaluate(target => {
    const chapter = document.querySelector('.reader-chapter:not([hidden])');
    if (!chapter) return false;
    const walker = document.createTreeWalker(chapter, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest('.katex-mathml, .vault-exercise, [data-theory-ui], button')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.textContent || '';
      const idx = text.indexOf(target);
      if (idx >= 0) {
        const range = document.createRange();
        range.setStart(node, idx);
        range.setEnd(node, idx + target.length);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        const theoryText = document.querySelector('.theory-text');
        theoryText?.dispatchEvent(new MouseEvent('mouseup', {bubbles: true}));
        return true;
      }
    }
    return false;
  }, phrase);
  expect(ok).toBe(true);
}

test('пометы и выделения к фразам и страницам, просмотр по трактату и общий свод в Библиотеке', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await uiFixture(page, null);
  await characterFixture(page);

  await page.goto('/materials');
  // Пометы — часть Библиотеки, новая вкладка в боковой навигации не добавляется («Жизнь» стоит внизу, вне основной навигации).
  const navButtons = page.getByRole('navigation', {name: 'Основная навигация'}).getByRole('button');
  await expect(navButtons).toHaveCount(6);
  await expect(navButtons.filter({hasText: 'Библиотека'})).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('select')).toHaveCount(0);

  // Открываем трактат из Свода дисциплины «Вероятности»
  await page.goto('/materials?discipline=probability');
  await page.locator('#atlas-chapter-expectation .atlas-chapter-materials a').first().click();
  await expect(page.locator('.chapter-reader')).toBeVisible();
  const firstChapterLabel = (await page.locator('.reader-chapter:not([hidden])').getAttribute('aria-label')) || '';
  expect(firstChapterLabel.length).toBeGreaterThan(0);

  // 1. Выделение фразы БЕЗ комментария в 1 клик
  const firstPhrase = await page.evaluate(() => {
    const p = document.querySelector('.reader-chapter:not([hidden]) .markdown p');
    const text = (p?.textContent || '').trim();
    return text.split(/\s+/).slice(0, 3).join(' ');
  });
  expect(firstPhrase.length).toBeGreaterThan(3);

  await selectSubstringInChapter(page, firstPhrase);
  const popover = page.getByRole('toolbar', {name: 'Помета к выделенной фразе'});
  await expect(popover).toBeVisible();
  await popover.getByRole('radio', {name: /Лазурь/}).click();
  await popover.getByRole('button', {name: 'Выделить', exact: true}).click();

  const highlight = page.locator('mark.theory-highlight').first();
  await expect(highlight).toBeVisible();
  await expect(highlight).toHaveAttribute('data-tone', 'azure');
  await expect(highlight).toHaveAttribute('data-has-note', 'false');

  // Клик по выделенной фразе открывает панель помет и позволяет дописать заметку
  await highlight.click();
  const panel = page.locator('#reader-notes-panel');
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('Выделено без комментария');
  await panel.getByRole('button', {name: 'Добавить заметку', exact: true}).click();
  await panel.getByLabel('Текст заметки').fill('Важное свойство: $E[X+Y]=E[X]+E[Y]$.');
  await panel.getByRole('button', {name: 'Сохранить', exact: true}).click();
  await expect(highlight).toHaveAttribute('data-has-note', 'true');
  await expect(panel.locator('.marginalia-body .katex')).not.toHaveCount(0);

  // 2. Выделение страницы без комментария + отдельная заметка к странице
  await panel.getByRole('button', {name: 'Выделить страницу', exact: true}).click();
  await expect(panel.getByRole('button', {name: /Страница выделена/})).toBeVisible();
  await expect(page.locator('.reader-page-marks-banner')).toBeVisible();

  await panel.getByRole('button', {name: '+ Заметка к странице', exact: true}).click();
  await panel.getByRole('radio', {name: 'Изумруд', exact: true}).click();
  await panel.getByLabel('Заметка (необязательно)').fill('Вернуться к этой странице перед контрольной.');
  await panel.getByRole('button', {name: 'Сохранить заметку', exact: true}).click();
  await expect(panel).toContainText('Вернуться к этой странице перед контрольной.');

  // 3. Переход во второй раздел и создание пометы с комментарием к фразе
  await page.getByRole('button', {name: 'Следующий раздел', exact: true}).click();
  const secondPhrase = await page.evaluate(() => {
    const p = document.querySelector('.reader-chapter:not([hidden]) .markdown p');
    const text = (p?.textContent || '').trim();
    return text.split(/\s+/).slice(0, 3).join(' ');
  });
  await selectSubstringInChapter(page, secondPhrase);
  await page.getByRole('toolbar', {name: 'Помета к выделенной фразе'}).getByRole('button', {name: 'Заметка', exact: true}).click();
  await panel.getByRole('radio', {name: 'Киноварь', exact: true}).click();
  await panel.getByLabel('Заметка (необязательно)').fill('Проверить область применимости.');
  await panel.getByRole('button', {name: 'Сохранить заметку', exact: true}).click();
  await expect(page.locator('mark.theory-highlight[data-tone="vermilion"]').first()).toBeVisible();

  // 4. Просмотр ВСЕХ помет этого трактата и переход к другому разделу
  await panel.getByRole('tab', {name: /Весь трактат/}).click();
  await expect(panel.locator('.marginalia-card')).toHaveCount(4);

  // Фильтр «Выделения» оставляет только выделение без комментария (страницу)
  await panel.getByRole('group', {name: 'Фильтр помет трактата'}).getByRole('button', {name: 'Выделения', exact: true}).click();
  await expect(panel.locator('.marginalia-card')).toHaveCount(1);
  await panel.getByRole('group', {name: 'Фильтр помет трактата'}).getByRole('button', {name: 'Все', exact: true}).click();

  // Переход из списка всего трактата к первой фразе в 1-м разделе
  await panel.locator('.marginalia-card').filter({hasText: 'Важное свойство'}).getByRole('button', {name: 'К месту ↗'}).click();
  await expect(page.locator('.reader-chapter:not([hidden])')).toHaveAttribute('aria-label', firstChapterLabel);

  // 5. Добавляем помету во втором трактате другой дисциплины («Дифференциальные уравнения»)
  await page.goto('/materials?discipline=ode');
  await page.locator('#atlas-chapter-first-order-vault-first-order').click();
  await expect(page.locator('.chapter-reader')).toBeVisible();
  await page.getByRole('button', {name: /Пометы/}).click();
  await page.locator('#reader-notes-panel').getByRole('button', {name: '+ Заметка к странице', exact: true}).click();
  await page.locator('#reader-notes-panel').getByLabel('Заметка (необязательно)').fill('Сравнить метод Бернулли с линейным уравнением.');
  await page.locator('#reader-notes-panel').getByRole('button', {name: 'Сохранить заметку', exact: true}).click();

  // 6. Переход в Библиотеку и открытие общего Свода помет (НЕ отдельная вкладка!)
  await page.goto('/materials');
  const notesLink = page.getByRole('link', {name: /Пометы на полях/});
  await expect(notesLink).toContainText('5');
  await notesLink.click();

  await expect(page).toHaveURL(/\/materials\?notes=1/);
  await expect(navButtons.filter({hasText: 'Библиотека'})).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', {name: 'Пометы на полях', exact: true})).toBeVisible();
  await expect(page.locator('.atlas-notes-group')).toHaveCount(2);
  await expect(page.locator('.atlas-notes-group .marginalia-card')).toHaveCount(5);
  await expect(page.locator('select')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: evidenceDir + 'atlas-notes-desktop.png'});

  // Фильтр по дисциплине «Дифференциальные уравнения»
  await page.getByRole('group', {name: 'Фильтр по дисциплине'}).getByRole('button', {name: /Дифференциальные уравнения/}).click();
  await expect(page.locator('.atlas-notes-group')).toHaveCount(1);
  await expect(page.locator('.atlas-notes-group .marginalia-card')).toHaveCount(1);
  await page.getByRole('group', {name: 'Фильтр по дисциплине'}).getByRole('button', {name: /Весь Атлас/}).click();

  // Фильтр по поиску
  await page.getByLabel('Поиск по пометам').fill('Бернулли');
  await expect(page.locator('.atlas-notes-group .marginalia-card')).toHaveCount(1);
  await page.getByLabel('Поиск по пометам').fill('');

  // Фильтр по тону чернил «Киноварь» и прямой переход к месту в трактате
  await page.getByRole('group', {name: 'Фильтр по тону чернил'}).getByRole('button', {name: 'Киноварь', exact: true}).click();
  await expect(page.locator('.atlas-notes-group .marginalia-card')).toHaveCount(1);
  await expect(page.locator('.atlas-notes-group')).toContainText('Проверить область применимости.');

  await page.locator('.atlas-notes-group .marginalia-card').getByRole('button', {name: 'К месту в трактате →'}).click();
  await expect(page.locator('.chapter-reader')).toBeVisible();
  await expect(page.locator('#reader-notes-panel')).toBeVisible();
  await expect(page.locator('mark.theory-highlight[data-active="true"]').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: evidenceDir + 'reader-notes-desktop.png'});

  // Перезагрузка страницы сохраняет пометы и выделения
  await page.reload();
  await expect(page.locator('mark.theory-highlight[data-tone="vermilion"]').first()).toBeVisible();
  await expect(page.locator('#reader-notes-panel')).toBeVisible();

  // Удаление пометы из панели
  const activeCard = page.locator('.marginalia-card.is-active');
  await activeCard.getByRole('button', {name: 'Удалить', exact: true}).click();
  await activeCard.getByRole('button', {name: 'Да', exact: true}).click();
  await expect(page.locator('mark.theory-highlight[data-tone="vermilion"]')).toHaveCount(0);

  // Адаптивность без переполнения на 1440 и 390
  for (const size of [{width: 1440, height: 900}, {width: 390, height: 844}]) {
    await page.setViewportSize(size);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('select')).toHaveCount(0);
  }
  await page.goto('/materials?notes=1');
  for (const size of [{width: 1440, height: 900}, {width: 390, height: 844}]) {
    await page.setViewportSize(size);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('select')).toHaveCount(0);
  }
  await page.screenshot({path: evidenceDir + 'atlas-notes-mobile.png'});
});
