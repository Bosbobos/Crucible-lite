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

test('Экран Сегодня: квадратная статистика и календарь, тихая пауза, свиток квестов и мини-история PDF', async ({page}) => {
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

  const syntheticHistory = [
    {id: 'h-1', problem_id: 'P-001', state: 'completed', completed_at: isoDaysAgo(0), active_seconds: 720, effective_support: 'closed_book', verdicts: ['correct', 'correct']},
    {id: 'h-2', problem_id: 'P-010', state: 'completed', completed_at: isoDaysAgo(1), active_seconds: 960, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-3', problem_id: 'P-054', state: 'completed', completed_at: isoDaysAgo(2), active_seconds: 840, effective_support: 'with_hint', verdicts: ['minor_gap']},
    {id: 'h-4', problem_id: 'P-055', state: 'completed', completed_at: isoDaysAgo(3), active_seconds: 600, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-5', problem_id: 'P-058', state: 'completed', completed_at: isoDaysAgo(4), active_seconds: 1100, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-6', problem_id: 'P-060', state: 'completed', completed_at: isoDaysAgo(5), active_seconds: 540, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-7', problem_id: 'P-063', state: 'completed', completed_at: isoDaysAgo(6), active_seconds: 780, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-8', problem_id: 'P-067', state: 'completed', completed_at: isoDaysAgo(9), active_seconds: 1200, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-9', problem_id: 'P-072', state: 'completed', completed_at: isoDaysAgo(12), active_seconds: 900, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-10', problem_id: 'P-073', state: 'completed', completed_at: isoDaysAgo(16), active_seconds: 1050, effective_support: 'with_theory', verdicts: ['partial']},
    {id: 'h-11', problem_id: 'P-164', state: 'completed', completed_at: isoDaysAgo(21), active_seconds: 1400, effective_support: 'closed_book', verdicts: ['correct']},
    {id: 'h-12', problem_id: 'P-188', state: 'completed', completed_at: isoDaysAgo(28), active_seconds: 880, effective_support: 'closed_book', verdicts: ['correct']},
  ];

  // Переопределяем маршруты для богатого состояния экрана "Сегодня"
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

  await page.route('**/api/v1/learning/progress', async route => {
    await route.fulfill({
      json: {
        applied_practice_seq: 12,
        pending: false,
        active_minutes: 185,
        skills: [
          {skill_id: 'PR-01', skill_title: 'Пространство элементарных исходов', state: 'transfer_confirmed', weakness: 0.1, attempt_count: 4, distinct_families: 3, transfer_confirmed: true},
          {skill_id: 'LA-01', skill_title: 'Системы линейных уравнений', state: 'practicing', weakness: 0.35, attempt_count: 3, distinct_families: 2, transfer_confirmed: false},
          {skill_id: 'CA-01', skill_title: 'Пределы последовательностей', state: 'review_due', weakness: 0.45, attempt_count: 2, distinct_families: 2, transfer_confirmed: false},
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
      json: [
        {id: 'imp-1', created_at: isoDaysAgo(1), page_count: 4},
      ],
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
  await expect(page.locator('.quest-scroll')).toBeVisible();
  await noOverflow(page);

  // 1. Проверяем, что 4 плитки статистики — квадратные и не перекрывают друг друга и календарь
  const kpiTiles = page.locator('.kpi-tile');
  await expect(kpiTiles).toHaveCount(4);
  const kpiBoxes1440 = await kpiTiles.evaluateAll(els => els.map(el => el.getBoundingClientRect()));
  const heatmapBox1440 = await page.locator('.heatmap-card').boundingBox();
  for (let i = 0; i < kpiBoxes1440.length; i++) {
    expect(Math.abs(kpiBoxes1440[i].width - kpiBoxes1440[i].height)).toBeLessThanOrEqual(4);
    if (i > 0) expect(kpiBoxes1440[i].left).toBeGreaterThanOrEqual(kpiBoxes1440[i - 1].right - 1);
    expect(kpiBoxes1440[i].right).toBeLessThanOrEqual(heatmapBox1440!.x + 1);
  }

  // 2. Проверяем, что ячейки GitHub-календаря — строгие квадраты (без растягивания в полосы)
  const cellBoxes = await page.locator('.heatmap-grid .heatmap-cell').evaluateAll(els =>
    els.slice(0, 14).map(el => el.getBoundingClientRect()),
  );
  expect(cellBoxes.length).toBe(14);
  for (const box of cellBoxes) {
    expect(Math.abs(box.width - box.height)).toBeLessThanOrEqual(1);
    expect(box.width).toBeLessThanOrEqual(14);
  }

  // 3. Проверяем, что пауза ниже телеметрии и компактная (не доминирует)
  const telemetryBox = await page.locator('.today-telemetry').boundingBox();
  const pauseBox = await page.locator('.active-attempt-strip').boundingBox();
  expect(telemetryBox).not.toBeNull();
  expect(pauseBox).not.toBeNull();
  expect(pauseBox!.y).toBeGreaterThan(telemetryBox!.y + telemetryBox!.height - 2);
  expect(pauseBox!.height).toBeLessThanOrEqual(64);

  // 4. Проверяем маленькую кнопку PDF и ещё меньшую кнопку истории под свитком
  const pdfBtn = page.getByRole('button', {name: 'Скачать PDF листа дня'});
  const historyBtn = page.getByRole('button', {name: /История листов и загрузок/});
  await expect(pdfBtn).toBeVisible();
  await expect(historyBtn).toBeVisible();
  const pdfBox = await pdfBtn.boundingBox();
  const historyBox = await historyBtn.boundingBox();
  expect(pdfBox!.height).toBeLessThanOrEqual(36);
  expect(historyBox!.height).toBeLessThanOrEqual(pdfBox!.height);

  // 5. Проверяем будущие задачи (блеклые) и элемент с многоточием после них
  await expect(page.locator('.quest-row-upcoming')).toHaveCount(2);
  await expect(page.locator('.quest-row-ellipsis')).toHaveCount(2);
  await expect(page.locator('.task-list article')).toHaveCount(5);

  await shot(page, 'today-1440');

  // Проверка раскрытия истории листов и загрузок
  await historyBtn.click();
  await expect(page.locator('.handwritten-drawer')).toBeVisible();
  await shot(page, 'today-history-open');
  await historyBtn.click();

  // Проверка адаптива 1280, 1024 и 390
  await page.setViewportSize({width: 1280, height: 800});
  await noOverflow(page);
  const kpiBoxes1280 = await kpiTiles.evaluateAll(els => els.map(el => el.getBoundingClientRect()));
  const heatmapBox1280 = await page.locator('.heatmap-card').boundingBox();
  for (let i = 0; i < kpiBoxes1280.length; i++) {
    expect(Math.abs(kpiBoxes1280[i].width - kpiBoxes1280[i].height)).toBeLessThanOrEqual(4);
    if (i > 0) expect(kpiBoxes1280[i].left).toBeGreaterThanOrEqual(kpiBoxes1280[i - 1].right - 1);
    expect(kpiBoxes1280[i].right).toBeLessThanOrEqual(heatmapBox1280!.x + 1);
  }
  await shot(page, 'today-1280');

  await page.setViewportSize({width: 1024, height: 768});
  await noOverflow(page);
  await shot(page, 'today-1024');

  await page.setViewportSize({width: 390, height: 844});
  await noOverflow(page);
  await shot(page, 'today-390');
});
