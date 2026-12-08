import {expect, test} from '@playwright/test';
import type {Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {characterFixture, publishedProblems, uiFixture} from './v5-fixture';

const evidence = new URL('../../../.private/evidence/today/', import.meta.url).pathname;
mkdirSync(evidence, {recursive: true});

async function shot(page: Page, name: string) {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    return document.fonts.ready;
  });
  await page.screenshot({path: evidence + name + '.png', fullPage: true});
}

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('select')).toHaveCount(0);
}

function isoDaysAgo(daysAgo: number): string {
  const dt = new Date(Date.now() - daysAgo * 86400_000);
  return dt.toISOString();
}

test('Экран Сегодня v8: баннер с HUD и героем, Контракты дня, колода Сверх плана, Ритм с Хроникой и Последние попытки', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await uiFixture(page, 'P-049');
  await characterFixture(page);

  const byId = new Map(publishedProblems.map((p: any) => [p.id, p]));
  const mkItem = (id: string, slot_kind: string, reason: string) => {
    const p = byId.get(id)!;
    return {
      ...p,
      content_release_id: 'v5-fixture',
      slot_kind,
      reason,
      review_due: slot_kind === 'review',
    };
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const checkinDates = Array.from({length: 14}, (_, i) => new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10));

  // Делаем богатую историю, включая >20ч за 7д и 5 задач сегодня (extra-зона!)
  const syntheticHistory = [
    {id: 'h-1', problem_id: 'P-001', title: 'Two children', state: 'completed', completed_at: isoDaysAgo(0), active_seconds: 12000, effective_support: 'closed_book', verdicts: ['correct', 'correct']},
    {id: 'h-1b', problem_id: 'P-010', title: 'Indicator variance of fixed points', state: 'completed', completed_at: isoDaysAgo(0), active_seconds: 14400, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-1c', problem_id: 'P-060', title: 'Markov inequality bound', state: 'completed', completed_at: isoDaysAgo(0), active_seconds: 12000, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-1d', problem_id: 'P-063', title: 'Rank-nullity theorem', state: 'completed', completed_at: isoDaysAgo(0), active_seconds: 12000, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-1e', problem_id: 'P-067', title: 'Eigenvalues of symmetric matrix', state: 'completed', completed_at: isoDaysAgo(0), active_seconds: 14400, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-2', problem_id: 'P-054', title: 'A tridiagonal determinant', state: 'completed', completed_at: isoDaysAgo(1), active_seconds: 12000, effective_support: 'with_hint', verdicts: ['minor_gap']},
    {id: 'h-3', problem_id: 'P-055', title: 'The min matrix', state: 'completed', completed_at: isoDaysAgo(2), active_seconds: 10800, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-4', problem_id: 'P-058', title: 'Undetermined coefficients', state: 'completed', completed_at: isoDaysAgo(4), active_seconds: 1100, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-5', problem_id: 'P-072', title: 'Gaussian integral', state: 'completed', completed_at: isoDaysAgo(9), active_seconds: 900, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-6', problem_id: 'P-073', title: 'Taylor remainder', state: 'completed', completed_at: isoDaysAgo(16), active_seconds: 1050, effective_support: 'with_theory', verdicts: ['partial']},
    {id: 'h-7', problem_id: 'P-164', title: 'Orthogonal projections', state: 'completed', completed_at: isoDaysAgo(21), active_seconds: 1400, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-8', problem_id: 'P-188', title: 'Generating functions', state: 'completed', completed_at: isoDaysAgo(28), active_seconds: 880, effective_support: 'closed_book', verdicts: ['correct']},
  ];

  await page.route('**/api/v1/practice/attempts', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({json: {attempts: syntheticHistory}});
    } else {
      await route.fallback();
    }
  });

  await page.route('**/api/v1/learning/today**', async route => {
    await route.fulfill({
      json: {
        settings: {daily_count: 3, daily_new_count: 3, daily_review_cap: 3, timezone: 'Europe/Moscow', revision: 1},
        catalog_available: true,
        applied_practice_seq: 12,
        pending: false,
        plan: {
          id: 'plan-today-1',
          revision: 1,
          generated_at: new Date(Date.now() - 3600_000).toISOString(),
          timezone: 'Europe/Moscow',
          items: [
            mkItem('P-001', 'review', 'Пора повторить: интервал повторения'),
            mkItem('P-004', 'new', 'Новая практика: приоритет × затруднение'),
            mkItem('P-054', 'new', 'Новая практика: приоритет × затруднение'),
          ],
          preview_reviews: [mkItem('P-055', 'review_preview', 'Пора повторить')],
          preview_new: [mkItem('P-058', 'new_preview', 'Новая практика: приоритет × затруднение')],
          deferred_reviews: 4,
          remaining_new_count: 19,
        },
      },
    });
  });

  await page.route('**/api/v1/learning/progress**', async route => {
    await route.fulfill({
      json: {
        applied_practice_seq: 12,
        pending: false,
        active_minutes: 7080,
        skills: [
          {skill_id: 'PR-01', skill_title: 'Пространство элементарных исходов', state: 'transfer_confirmed', weakness: 0.1, attempt_count: 4, distinct_families: 3, transfer_confirmed: true},
        ],
      },
    });
  });

  await page.route('**/api/v1/practice/worksheets', async route => {
    await route.fulfill({
      json: [
        {
          id: 'ws-prev-1',
          issued_at: isoDaysAgo(2),
          snapshot: {plan_id: 'plan-old', revision: 1},
          items: [{id: 'wsi-1', ordinal: 1, problem_id: 'P-010', title: 'Задача прошлого листа'}],
        },
      ],
    });
  });

  await page.route('**/api/v1/practice/worksheets/imports', async route => {
    await route.fulfill({
      json: [{id: 'imp-1', created_at: isoDaysAgo(1), page_count: 4}],
    });
  });

  await page.route('**/api/character/v1/me/summary', async route => {
    await route.fulfill({
      json: {
        level: 7,
        xp: 1420,
        next_level_xp: 1800,
        rank: {id: 'adept', name: 'Адепт Атласа'},
        rhythm: {days_per_7: 7},
        daily_checkin: {date: todayIso, claimed_today: true, xp: 15, streak: 14, dates: checkinDates},
        next_reward: {id: 'armor-1-chest', name: 'Кираса исследователя', requirement_text: 'Уровень 8'},
        metrics: {level: 7},
      },
    });
  });

  await page.goto('/');
  await expect(page.getByRole('heading', {name: 'Сегодня', exact: true})).toBeVisible();
  await expect(page.locator('.today-banner')).toBeVisible();
  await expect(page.locator('.v8-contracts')).toBeVisible();
  await noOverflow(page);

  // 1. HUD из четырёх ячеек с сегментированными шкалами — в баннере, левее героя
  await expect(page.locator('.today-banner .hud-cell')).toHaveCount(4);
  await expect(page.locator('.today-banner .hud-segs')).toHaveCount(4);
  await expect(page.locator('.today-banner .today-hero canvas')).toBeVisible();
  const hudBox = await page.locator('.today-hud').boundingBox();
  const heroBox = await page.locator('.today-hero-figure').boundingBox();
  expect(hudBox!.x + hudBox!.width).toBeLessThan(heroBox!.x);
  // Собранный образ сохраняется в Cache API: после перезагрузки он виден до ответа сервиса персонажа.
  const heroCanvas = page.locator('.today-hero-figure canvas');
  await expect(heroCanvas).toHaveAttribute('data-ready', 'true');
  await expect.poll(() => page.evaluate(async () => !!(await (await caches.open('crucible-hero-frame-v1')).match('/__crucible/hero-frame.webp')))).toBe(true);
  let releaseCharacter!: () => void;
  const characterHeld = new Promise<void>(resolve => { releaseCharacter = resolve; });
  await page.route('**/api/character/v1/**', async route => { await characterHeld; await route.fallback(); });
  await page.reload();
  await expect(heroCanvas).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('.today-hero-plaque')).toHaveCount(0);
  releaseCharacter();
  await expect(page.locator('.today-hero-plaque')).toBeVisible();

  // Главная кнопка на экране одна
  await expect(page.locator('.v8-primary')).toHaveCount(1);

  // 2. Ячейки GitHub-календаря — строгие квадраты, ширина не прыгает при наведении, крайний правый ряд не обрезается
  const cellBoxes = await page.locator('.heatmap-grid .heatmap-cell').evaluateAll(els =>
    els.slice(0, 14).map(el => el.getBoundingClientRect()),
  );
  for (const box of cellBoxes) {
    expect(Math.abs(box.width - box.height)).toBeLessThanOrEqual(1);
    expect(box.width).toBeLessThanOrEqual(12);
  }

  const rhythmPanel = page.locator('.today-rhythm');
  const rightActiveCell = page.locator('.heatmap-col').last().locator('.heatmap-cell:not([disabled])').last();
  const beforeRhythm = await rhythmPanel.boundingBox();
  await rightActiveCell.hover();
  const hoverRhythm = await rhythmPanel.boundingBox();
  expect(Math.abs(beforeRhythm!.width - hoverRhythm!.width)).toBeLessThanOrEqual(0.5);

  // Клик по дню открывает Хронику дня и не обрезает правую обводку
  await rightActiveCell.click();
  await expect(page.locator('.c-chronicle-dock')).toBeVisible();
  await expect(page.locator('.chronicle-chip')).not.toHaveCount(0);
  const panelBox = await rhythmPanel.boundingBox();
  const cellBox = await rightActiveCell.boundingBox();
  expect(cellBox!.x + cellBox!.width + 2).toBeLessThanOrEqual(panelBox!.x + panelBox!.width + 1);

  // 3. Плашка текущей попытки — внутри баннера, под HUD
  const [plateBox, hudNow] = await Promise.all([page.locator('.today-task-plate').boundingBox(), page.locator('.today-hud').boundingBox()]);
  expect(plateBox!.y).toBeGreaterThan(hudNow!.y + hudNow!.height - 2);
  expect(plateBox!.height).toBeLessThanOrEqual(72);

  // 4. Контракты дня карточками и одна приглушённая колода «Сверх плана»
  await expect(page.locator('.v8-contract')).toHaveCount(3);
  await expect(page.locator('.v8-contract .v8-sigil')).toHaveCount(3);
  await expect(page.locator('.v8-deck')).toHaveCount(1);
  await expect(page.locator('.v8-deck-card').getByRole('button', {name: /Решать /})).toHaveCount(1);

  const pdfBtn = page.getByRole('button', {name: 'Скачать PDF листа дня'});
  const historyBtn = page.getByRole('button', {name: /История листов и загрузок/});
  expect((await pdfBtn.boundingBox())!.height).toBeLessThanOrEqual(36);
  expect((await historyBtn.boundingBox())!.height).toBeLessThanOrEqual((await pdfBtn.boundingBox())!.height);

  // 5. Правый блок: «Последние попытки» вместо «По завершённым попыткам»
  await expect(page.locator('.recent-attempts-card')).toBeVisible();
  await expect(page.getByText('По завершённым попыткам')).toHaveCount(0);
  await expect(page.locator('.recent-item')).toHaveCount(4);
  await expect(page.locator('.sync-state')).toContainText('Учтены факты до № 12');

  await shot(page, 'today-1440');

  // Адаптив 1280, 1024, 390
  await page.setViewportSize({width: 1280, height: 800});
  await noOverflow(page);
  await shot(page, 'today-1280');

  await page.setViewportSize({width: 1024, height: 768});
  await noOverflow(page);
  await shot(page, 'today-1024');

  await page.setViewportSize({width: 390, height: 844});
  await noOverflow(page);
  await shot(page, 'today-390');
});
