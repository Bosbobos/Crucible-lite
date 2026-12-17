import {expect, test} from '@playwright/test';
import {characterFixture, uiFixture} from './v5-fixture';

test('Тление: полный путь «Проверить ответ → вердикт → итоги → новый уровень»', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const {state} = await uiFixture(page, 'P-049');
  // Переводим задачу в формат numeric, чтобы кнопка «Проверить ответ» запускала автопроверку.
  state.current = {
    ...state.current,
    state: 'running',
    draft: '',
    problem: {
      ...state.current.problem,
      answer_format: 'numeric',
      numeric_meta: {unit_hint: 'Введите число'},
    },
  };

  let summaryLevel = 2;
  let summaryXp = 190;
  let opReady = false;

  await characterFixture(page);

  // Перехватываем character-эндпоинты (после characterFixture, чтобы иметь приоритет) для симуляции повышения уровня (2 -> 3).
  await page.route('**/api/character/v1/**', async route => {
    const url = route.request().url();
    if (url.includes('/me/summary')) {
      return route.fulfill({
        json: {
          level: summaryLevel,
          xp: summaryXp,
          rank: {name: summaryLevel >= 3 ? 'Хранитель формул' : 'Странник'},
          next_level: {level: summaryLevel + 1, total_xp: summaryLevel >= 3 ? 360 : 216},
          next_reward: {id: 'chest-1', name: 'Нагрудник Атласа'},
          daily_checkin: {date: '2026-12-16', claimed_today: true, streak: 3},
        },
      });
    }
    if (url.includes('/me/operations/op-levelup-1')) {
      summaryLevel = 3;
      summaryXp = 270;
      opReady = true;
      return route.fulfill({
        json: {
          status: 'applied',
          delta: 80,
          items: [],
          breakdown: {
            difficulty: 'B',
            base_xp: 8,
            verdict_mult: 5,
            support_mult: 2,
            is_note_bonus: false,
            candidate_xp: 80,
            primary_candidate_xp: 80,
            is_repeat: false,
            mode: 'primary',
            previous_best: 0,
            new_best: 80,
            repeat_award: 0,
            applied_delta: 80,
          },
        },
      });
    }
    return route.fallback();
  });

  // Перехватываем check и complete на попытке (более поздний route в Playwright имеет приоритет).
  await page.route('**/api/v1/practice/attempts/v5-P-049/check', async route => {
    state.current = {
      ...state.current,
      revision: state.current.revision + 1,
      state: 'verifying',
      draft: '42',
      auto_grade: {
        format: 'numeric',
        overall_status: 'correct',
        verdict: 'correct',
        passed: true,
        parsed_value: '42',
        suggested_verdicts: {main: 'correct'},
      },
    };
    return route.fulfill({
      json: {
        attempt: state.current,
        auto_grade: state.current.auto_grade,
        solution: {text: 'Ответ: $42$.'},
      },
    });
  });

  await page.route('**/api/v1/practice/attempts/v5-P-049/complete', async route => {
    state.current = {
      ...state.current,
      revision: state.current.revision + 1,
      state: 'completed',
      part_outcomes: [{part_id: 'main', verdict: 'correct', outcome: 'correct'}],
      character_operation_id: 'op-levelup-1',
    };
    return route.fulfill({json: state.current});
  });

  // Отслеживаем появление служебных слоёв «Тления» (лучи .m-sweep, .m-sweep.rise и контуры .dk-svg) через MutationObserver.
  await page.addInitScript(() => {
    const log: string[] = [];
    (window as unknown as {__motionLog: string[]}).__motionLog = log;
    const obs = new MutationObserver(muts => {
      for (const m of muts) {
        for (const n of m.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (n.classList.contains('m-sweep')) {
            const host = n.closest('.auto-grade-banner') ? 'verdict'
              : n.closest('.atlas-reward-breakdown') ? (n.classList.contains('rise') ? 'levelup-rise' : 'summary')
              : 'other';
            log.push(`sweep:${host}`);
          }
          if (n.classList.contains('dk-svg')) {
            const host = n.closest('.auto-grade-banner') ? 'verdict'
              : n.closest('.atlas-reward-breakdown') ? 'levelup'
              : 'other';
            if (host !== 'other') log.push(`spark:${host}`);
          }
        }
      }
    });
    window.addEventListener('DOMContentLoaded', () => {
      obs.observe(document.body, {childList: true, subtree: true});
    });
  });

  await page.goto('/practice/v5-P-049');
  const answerInput = page.locator('section[aria-label="Числовой ответ"] input');
  await expect(answerInput).toBeVisible();
  await answerInput.fill('42');

  // 1. Проверить ответ → вердикт + анимация verdictReveal
  await page.getByRole('button', {name: /Проверить ответ/}).click();
  await expect(page.locator('.auto-grade-banner.is-pass')).toBeVisible();
  await expect.poll(async () => page.evaluate(() => (window as unknown as {__motionLog: string[]}).__motionLog))
    .toContain('sweep:verdict');

  // 2. Подтвердить и получить опыт → итоги + новый уровень + summaryReveal & levelUpReveal
  await page.getByRole('button', {name: /Подтвердить и получить опыт/}).click();
  await expect(page.locator('.atlas-reward-breakdown')).toBeVisible();
  await expect.poll(() => opReady, {timeout: 10_000}).toBe(true);
  await expect(page.locator('.atlas-levelup-banner')).toBeVisible({timeout: 10_000});

  const motionLog = await page.evaluate(() => (window as unknown as {__motionLog: string[]}).__motionLog);
  expect(motionLog).toContain('sweep:verdict');
  expect(motionLog).toContain('spark:verdict');
  expect(motionLog).toContain('sweep:summary');
  expect(motionLog).toContain('sweep:levelup-rise');
});

test('UX B2: материал запрашивается один раз, а 404 показывается одной русской ошибкой без тоста', async ({page}) => {
  await uiFixture(page, null);
  let topicRequests = 0;
  page.on('request', req => {
    if (req.url().includes('/api/v1/content/topics/stat-sample-summary/theory')) {
      topicRequests += 1;
    }
  });

  // 1. Открытие материала без ?release= не должно вызывать повторный fetch после уточнения release в URL.
  await page.goto('/materials/stat-sample-summary?part=theory');
  await expect(page.locator('.reading-paper')).toBeVisible();
  await expect(page).toHaveURL(/release=v5-fixture/);
  await page.waitForTimeout(300);
  expect(topicRequests).toBe(1);

  // 2. Ошибка 404 на несуществующем материале: одна понятная русская ошибка на листе, без дублирующего тоста с "Not Found".
  await page.route('**/api/v1/content/topics/missing-topic-404/**', route =>
    route.fulfill({status: 404, json: {detail: 'Not Found'}}),
  );
  await page.goto('/practice?material=theory&topic=missing-topic-404&standalone=1');
  await expect(page.locator('.empty.card')).toContainText('Материал не найден в этом выпуске.');
  await expect(page.locator('.alert')).toHaveCount(0);
  await expect(page.getByText('Not Found')).toHaveCount(0);
});
