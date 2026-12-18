// Синтетический API для проверок Жизни: режим «Работа» с PIN, дни, настройки и базовые ответы приложения.
import type {Page} from '@playwright/test';

export const TODAY = '2026-12-18';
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

export function emptyDay(date: string) {
  return {
    day_date: date, exists: false, revision: 0, headline: '', summary: '', quote: '', long_note: '',
    warmth: null, productivity: null, clarity: null, favorite: false, exclude_from_random: false, sealed_at: null,
    reflection_prompt_idx: 0, feelings: [], tags: [], events: [], bookmarks: [], photos: [],
  };
}

export async function mockLife(page: Page, {workMode = false} = {}) {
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
    if (path === 'life/retrospectives') {
      const period = new URL(req.url()).searchParams.get('period') === 'month' ? 'month' : 'week';
      const [start, end] = period === 'week' ? ['2026-12-14', '2026-12-20'] : ['2026-12-01', '2026-12-31'];
      const n = period === 'week' ? 7 : 31;
      const days = Array.from({length: n}, (_, i) => emptyDay(`2026-12-${String(Number(start.slice(8)) + i).padStart(2, '0')}`));
      return route.fulfill({json: {period, start, end, prev_anchor: period === 'week' ? '2026-12-07' : '2026-11-01', next_anchor: null,
        default_week_anchor: '2026-12-14', default_month_anchor: '2026-12-01', days}});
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
