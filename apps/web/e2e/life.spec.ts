// Жизнь на синтетическом API: режим «Работа» с PIN, теги Листа дня, стекло в Настройках, место кнопки «Жизнь».
import {test, expect, type Page} from '@playwright/test';

const TODAY = '2026-12-18';
const feelings = [
  {id: 'f-calm', label: 'Спокойствие', color: '#6EA88C', revision: 1},
  {id: 'f-joy', label: 'Радость', color: '#D9AE50', revision: 1},
];
const tagDefs = [
  {id: 't-gym', label: 'Зал', tag_type: 'fact'},
  {id: 't-sleep', label: 'Сон', tag_type: 'duration'},
  {id: 't-pages', label: 'Страницы', tag_type: 'number', unit: 'стр.'},
];
const settings = {revision: 1, timezone: 'Europe/Moscow', day_boundary_hour: 4, glass_mode: 'clear', base_opacity: 32, work_mode: false};

function emptyDay(date: string) {
  return {
    day_date: date, exists: false, revision: 0, headline: '', summary: '', quote: '', long_note: '',
    warmth: null, productivity: null, clarity: null, favorite: false, exclude_from_random: false, sealed_at: null,
    reflection_prompt_idx: 0, feelings: [], tags: [], events: [], bookmarks: [], photos: [],
  };
}

async function mockApi(page: Page, {workMode = false} = {}) {
  const state = {workMode, saved: [] as any[], settingsPatches: [] as any[], days: new Map<string, any>()};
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
  await page.route('**/api/character/v1/**', route => {
    const p = new URL(route.request().url()).pathname.replace('/api/character/v1/', '');
    return route.fulfill({json: characterData[p] ?? {}});
  });
  await page.route('**/api/v1/**', async route => {
    const req = route.request(), method = req.method();
    const path = new URL(req.url()).pathname.replace('/api/v1/', '');
    const body = req.postData() ? JSON.parse(req.postData()!) : null;
    if (path === 'life/privacy') {
      if (method === 'POST') {
        if (!body.work_mode && body.pin !== '2601') return route.fulfill({status: 403, json: {detail: 'Неверный PIN', code: 'wrong_pin'}});
        state.workMode = body.work_mode;
      }
      return route.fulfill({json: {work_mode: state.workMode, revision: 1}});
    }
    if (path.startsWith('life/') && state.workMode && path !== 'life/bootstrap') {
      return route.fulfill({status: 403, json: {detail: 'Личное пространство скрыто (Work Mode)', code: 'work_mode_locked'}});
    }
    if (path === 'life/bootstrap') {
      return route.fulfill({json: state.workMode ? {work_mode: true, today_date: TODAY, time_of_day: 'day'} : {
        work_mode: false, today_date: TODAY, time_of_day: 'day', settings,
        palette: ['#D9A055', '#C8705F', '#6EA88C', '#6A93C6', '#9C7BC0'], reflection_prompts: ['Что сегодня отличало этот день от вчерашнего?'],
        feelings, tag_definitions: tagDefs,
      }});
    }
    if (path === 'life/settings' && method === 'PATCH') {
      state.settingsPatches.push(body);
      return route.fulfill({json: {...settings, ...body, revision: body.expected_revision + 1}});
    }
    if (path === 'life/sanctuary') {
      return route.fulfill({json: {
        today_date: TODAY, time_of_day: 'day',
        today: {exists: false, sealed_at: null, bookmarks_count: 0, headline: '', has_content: false},
        recent_days: [], echo: null, sparks: [], retrospective_invite: null,
      }});
    }
    const dayMatch = path.match(/^life\/days\/(\d{4}-\d{2}-\d{2})$/);
    if (dayMatch) {
      const date = dayMatch[1];
      if (method === 'PUT') {
        state.saved.push(body);
        const tags = body.tags.map((t: any) => ({...tagDefs.find(d => d.id === t.tag_id), tag_id: t.tag_id, ...t}));
        const day = {...emptyDay(date), ...body, exists: true, revision: (body.expected_revision || 0) + 1,
          feelings: feelings.filter(f => body.feeling_ids.includes(f.id)), tags};
        state.days.set(date, day);
        return route.fulfill({json: day});
      }
      return route.fulfill({json: state.days.get(date) || emptyDay(date)});
    }
    let data: unknown = {};
    if (path === 'practice/auth/session') data = {csrf: 'synthetic'};
    else if (path === 'practice/current') data = {attempt: null, learning_input_seq: 0};
    else if (path === 'learning/today') data = {plan: null, settings: {revision: 1, timezone: 'Europe/Moscow', active_track_id: 'mml-2027'}, tracks: {}};
    else if (path === 'learning/progress') data = {skills: [], applied_practice_seq: 0};
    else if (path === 'practice/attempts') data = {attempts: []};
    else if (path === 'practice/theory-notes') data = {notes: []};
    else if (path === 'practice/theory-code') data = {blocks: []};
    else if (path === 'practice/reading-time') data = {days: {}};
    else if (path === 'practice/review-queue') data = {questions: []};
    else if (path === 'practice/contests') data = {contests: [], active_contest: null};
    else if (path === 'practice/error-notes') data = {notes: [], summary: {days: 30, by_tag: {}, untagged: 0, total: 0}};
    else if (path === 'content/catalog') data = {content_release_id: 'synthetic', topics: [], problems: []};
    return route.fulfill({json: data});
  });
  return state;
}

test('«Жизнь» стоит над «Анимацией», «Работа» — слева от поиска', async ({page}) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page.locator('.sidebar nav').getByRole('button', {name: 'Жизнь'})).toHaveCount(0);
  const foot = page.locator('.sidebar-foot > button');
  await expect(foot.nth(0)).toHaveAccessibleName('Жизнь');
  await expect(foot.nth(1)).toHaveAccessibleName(/анимацию/);
  const work = page.locator('.topbar-actions .topbar-work-btn');
  await expect(work).toHaveText('Работа');
  await expect(work).toBeEnabled();
  const [w, s] = await Promise.all([work.boundingBox(), page.locator('.topbar-search-btn').boundingBox()]);
  expect(w!.x + w!.width).toBeLessThanOrEqual(s!.x);
});

test('«Работа» скрывает Жизнь сразу, а открывает только по PIN', async ({page}) => {
  await mockApi(page);
  await page.goto('/life');
  await expect(page.locator('.life-h1')).toHaveText('Покои');
  await expect(page.locator('.life-head-r').getByRole('button', {name: /Скрыть|Стекло/})).toHaveCount(0);

  const work = page.locator('.topbar-work-btn');
  await work.click();
  await expect(work).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Личное пространство скрыто')).toBeVisible();
  await expect(page.locator('.life-sheet')).toHaveCount(0);

  await work.click();
  const dialog = page.locator('.work-pin-dialog[open]');
  const pin = dialog.getByLabel('PIN');
  await pin.fill('1111');
  await expect(dialog.locator('.work-pin-error')).toHaveText('Неверный PIN');
  await pin.fill('2601');
  await expect(dialog).toHaveCount(0);
  await expect(work).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.life-h1')).toHaveText('Покои');
});

test('тег со значением выключается тем же кликом, что и включается', async ({page}) => {
  const state = await mockApi(page);
  await page.goto(`/life/day/${TODAY}?mode=edit`);
  const sleep = page.locator('.life-tag-chip', {has: page.getByRole('button', {name: 'Сон', exact: true})});
  const main = sleep.getByRole('button', {name: 'Сон', exact: true});

  await main.click();
  await expect(main).toHaveAttribute('aria-pressed', 'true');
  await expect(sleep.locator('.tc-val')).toHaveText('7ч 30м');
  await expect(page.locator('.life-tag-editor')).toBeVisible();

  // значение — отдельный сегмент: открывает и закрывает редактор, тег остаётся
  await sleep.locator('.tc-val').click();
  await expect(page.locator('.life-tag-editor')).toHaveCount(0);
  await expect(main).toHaveAttribute('aria-pressed', 'true');

  await main.click();
  await expect(main).toHaveAttribute('aria-pressed', 'false');
  await expect(sleep.locator('.tc-val')).toHaveCount(0);
  await expect.poll(() => state.saved.at(-1)?.tags?.length).toBe(0);

  // чипы и образцы цвета не растягиваются глобальным min-height кнопок
  expect((await sleep.boundingBox())!.height).toBeLessThan(36);
  await page.getByRole('button', {name: 'Цвета чувств'}).click();
  const swatch = (await page.locator('.life-swatch').first().boundingBox())!;
  expect(Math.abs(swatch.width - swatch.height)).toBeLessThan(1);
});

test('кнопки шапки Листа дня не заходят на уголки', async ({page}) => {
  await mockApi(page);
  await page.goto(`/life/day/${TODAY}?mode=edit`);
  await expect(page.locator('.life-h1')).toBeVisible();
  const corner = (await page.locator('.life-corner.tl').boundingBox())!;
  const back = (await page.getByRole('button', {name: '← Покои'}).boundingBox())!;
  expect(back.x).toBeGreaterThanOrEqual(corner.x + corner.width);
  const cornerR = (await page.locator('.life-corner.tr').boundingBox())!;
  const lastBtn = (await page.locator('.life-head-r > *').last().boundingBox())!;
  expect(lastBtn.x + lastBtn.width).toBeLessThanOrEqual(cornerR.x);
  await expect(page.locator('html')).not.toHaveClass(/boot-blueprint/);
  await page.getByRole('button', {name: 'Сон', exact: true}).click();
  await page.waitForTimeout(2500);
  await page.screenshot({path: test.info().outputPath('life-day.png')});
  await page.getByRole('button', {name: '← Покои'}).click();
  await page.waitForTimeout(150);
  await page.screenshot({path: test.info().outputPath('life-switch.png')});
  await page.waitForTimeout(2500);
  await page.screenshot({path: test.info().outputPath('life-sanctuary.png')});
});

test('стекло Жизни настраивается в Настройках', async ({page}) => {
  const state = await mockApi(page);
  await page.goto('/settings');
  const section = page.locator('section[aria-labelledby="settings-life"]');
  await expect(section.getByRole('heading', {name: 'Жизнь'})).toBeVisible();
  await section.getByRole('radio', {name: /Tinted/}).click();
  await expect.poll(() => state.settingsPatches.at(-1)).toMatchObject({glass_mode: 'tinted', base_opacity: 62});
  await expect(section.locator('output')).toHaveText('62 %');
});

test('экраны Жизни: лунная сцена, класс motion-moon только на Жизни', async ({page}) => {
  await mockApi(page);
  await page.goto('/life');
  await expect(page.locator('.life-h1')).toHaveText('Покои');
  await expect(page.locator('html')).toHaveClass(/motion-moon/);
  await expect(page.getByRole('button', {name: /анимацию/})).toBeEnabled();
  await page.locator('.sidebar nav').getByRole('button', {name: 'Сегодня'}).click();
  await expect(page.locator('html')).not.toHaveClass(/motion-moon/);
});

test('дуга закладок — по границе дня и поясу из настроек; в чтении отметки дня не нажимаются', async ({page}) => {
  const state = await mockApi(page);
  state.days.set(TODAY, {...emptyDay(TODAY), exists: true, revision: 1,
    bookmarks: [{id: 'b1', day_date: TODAY, captured_at: '2026-12-18T20:30:00Z', label: 'Вечер', source: 'web'}]});
  await page.goto(`/life/day/${TODAY}?mode=read`);
  await expect(page.locator('.life-arc-edge.l')).toHaveText('04:00');
  await expect(page.locator('.life-pearl .mp-t')).toHaveText('23:30');
  await expect(page.getByRole('button', {name: /Значимый/})).toBeDisabled();
});
