import {test, expect} from '@playwright/test';

// Числовой ответ по пунктам: (a) и (c) проверяются числом, (b) — самопроверкой по эталону.
const parts = [
  {id: 'a', title: '(a) $P(A)$', skill_id: 'prob-basics', weight: 1},
  {id: 'b', title: '(b) Derive the formula', skill_id: 'prob-basics', weight: 1},
  {id: 'c', title: '(c) $P(A \\mid B)$', skill_id: 'prob-basics', weight: 1},
];
const problem = {
  id: 'P-PARTS', title: 'Two dice', statement: 'Two dice are rolled. (a) … (b) … (c) …',
  section: 'probability', primary_skill_id: 'prob-basics', level: 'A', topic_id: null,
  content_release_id: 'synthetic', materials: {core: false, theory: false}, parts,
  answer_format: 'numeric',
  numeric_parts_meta: [
    {part_id: 'a', rounding_digits: 3, unit_hint: null},
    {part_id: 'c', rounding_digits: 3, unit_hint: 'probability'},
  ],
};
const base = {
  id: 'parts-attempt-1', state: 'running', revision: 1, learning_input_seq: 0, draft: '', reflection: '',
  active_seconds: 30, unconfirmed_seconds: 0, heartbeat_at: '2026-12-13T12:00:00Z',
  help: [], part_outcomes: [], questions: [], reviews: [], proposals: [], problem,
};

async function mockApi(page: import('@playwright/test').Page, checks: unknown[]) {
  let attempt: Record<string, unknown> = {...base};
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
    const req = route.request();
    const path = new URL(req.url()).pathname.replace('/api/v1/', '');
    const body = req.postDataJSON?.() ?? null;
    let data: unknown = {};
    if (path === 'practice/auth/session') data = {csrf: 'synthetic'};
    else if (path === 'practice/current') data = {attempt, learning_input_seq: 0};
    else if (path === `practice/attempts/${base.id}/check`) {
      checks.push(body);
      const answers = JSON.parse(body.numeric_answer);
      const a = Number(eval(answers.a)), c = Number(eval(answers.c));
      const part_results = {
        a: {passed: Math.abs(a - 0.25) <= 0.001, parsed_value: a},
        c: {passed: Math.abs(c - 11 / 36) <= 0.001, parsed_value: c},
      };
      const passed = part_results.a.passed && part_results.c.passed;
      const verdict = (ok: boolean) => ok ? 'correct' : 'incorrect';
      const auto_grade = {
        format: 'numeric', passed, overall_status: passed ? 'AC' : 'WA',
        verdict: passed ? 'correct' : 'partial', passed_count: 1, total_count: 2,
        part_results: {a: {...part_results.a, verdict: verdict(part_results.a.passed)}, c: {...part_results.c, verdict: verdict(part_results.c.passed)}},
        suggested_verdicts: {a: verdict(part_results.a.passed), c: verdict(part_results.c.passed)},
      };
      attempt = {...attempt, state: 'verifying', revision: 3, draft: body.numeric_answer, auto_grade};
      data = {attempt, auto_grade, solution: {kind: 'solution', text: 'Reference: (a) 1/4, (b) …, (c) 11/36.'}};
    } else if (path.startsWith(`practice/attempts/${base.id}`)) {
      if (body && typeof body.draft === 'string') attempt = {...attempt, draft: body.draft, revision: Number(attempt.revision) + 1};
      data = attempt;
    } else if (path === 'learning/today') data = {plan: null, settings: {revision: 1, timezone: 'Europe/Moscow'}, tracks: {}};
    else if (path === 'learning/progress') data = {skills: [], applied_practice_seq: 0};
    else if (path === 'practice/attempts') data = {attempts: []};
    else if (path === 'practice/theory-notes') data = {notes: []};
    else if (path === 'practice/reading-time') data = {days: {}};
    else if (path === 'practice/theory-code') data = {blocks: []};
    else if (path === 'practice/contests') data = {contests: [], active_contest: null};
    else if (path === 'practice/review-queue') data = {questions: []};
    else if (path === 'practice/error-notes') data = {notes: [], summary: {days: 30, by_tag: {}, untagged: 0, total: 0}};
    else if (path === 'content/catalog') data = {content_release_id: 'synthetic', topics: [], problems: [problem]};
    await route.fulfill({json: data});
  });
}

test('числовой ответ по пунктам: поле на каждый проверяемый пункт, итог по пунктам, самопроверка остальных', async ({page}) => {
  const checks: Record<string, string>[] = [];
  page.on('pageerror', e => console.log('PAGEERROR', e.message)); page.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await mockApi(page, checks);
  await page.goto('/practice/' + base.id);

  const box = page.getByRole('region', {name: 'Числовой ответ'});
  const fields = box.locator('.numeric-part input');
  await expect(fields).toHaveCount(2);
  await expect(box).toContainText('Остальные пункты проверите сами');
  const check = page.getByRole('button', {name: /Проверить ответ/});
  await fields.nth(0).fill('1/4');
  await expect(check).toBeDisabled(); // (c) ещё пуст
  await fields.nth(1).fill('0.4');
  await expect(check).toBeEnabled();
  await page.screenshot({path: test.info().outputPath('numeric-parts-answer.png'), fullPage: true});
  await check.click();

  expect(JSON.parse(checks[0].numeric_answer)).toEqual({a: '1/4', c: '0.4'});
  const banner = page.locator('.auto-grade-banner');
  await expect(banner.locator('.numeric-part-results li')).toHaveCount(2);
  await expect(banner.locator('li.is-pass')).toContainText('0.25');
  await expect(banner.locator('li.is-fail')).toContainText('0.4');
  // (b) без числовой проверки — вердикты по пунктам открыты, не свёрнуты в «Итог автопроверки».
  await expect(page.getByRole('heading', {name: 'Самопроверка решения'})).toBeVisible();
  // Перепроверка ошибки в счёте просит только неверный пункт.
  await expect(page.locator('.slip-recheck .numeric-part input')).toHaveCount(1);
  await page.screenshot({path: test.info().outputPath('numeric-parts-verify.png'), fullPage: true});
});
