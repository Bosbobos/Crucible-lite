import {test, expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync, readdirSync} from 'node:fs';

const root = new URL('../../../content/topics/', import.meta.url);
const topics = readdirSync(root).filter(id => id.startsWith('bh-')).map(id => {
  const text = readFileSync(new URL(`${id}/theory.md`, root), 'utf8');
  return {id, text, title: text.match(/^# (.+)$/m)![1], chapters: [...text.matchAll(/^## (.+)$/gm)].map(match => match[1])};
});
const legacyId = 'vault-bayes';
const legacyText = readFileSync(new URL(`${legacyId}/core.md`, root), 'utf8');

async function mockCatalog(page: Page) {
  await page.route('**/api/character/v1/**', route => route.fulfill({status: 503, json: {error: 'Unavailable in synthetic reader check'}}));
  await page.route('**/api/v1/**', async route => {
    // Единственная фоновая команда при чтении — учёт времени; прочие изменения запрещены.
    expect(route.request().method() === 'GET' || route.request().url().endsWith('/api/v1/practice/reading-time')).toBe(true);
    const path = new URL(route.request().url()).pathname.replace('/api/v1/', '');
    let data: unknown;
    if (path === 'practice/auth/session') data = {csrf: 'synthetic'};
    else if (path === 'practice/current') data = {attempt: null, learning_input_seq: 0};
    else if (path === 'learning/today') data = {settings: {daily_count: 3, timezone: 'Europe/Moscow'}, plan: {items: []}, catalog_available: true};
    else if (path === 'learning/progress') data = {skills: [], applied_practice_seq: 0};
    else if (path === 'practice/attempts') data = {attempts: []};
    else if (path === 'practice/theory-notes') data = {notes: []};
    else if (path === 'practice/reading-time') data = route.request().method() === 'POST' ? {day: '2026-12-05', seconds: 15} : {days: {}};
    else if (path === 'practice/theory-code') data = {blocks: []};
    else if (path === 'practice/contests') data = {contests: [], active_contest: null};
    else if (path === 'practice/worksheets') data = {worksheets: []};
    else if (path === 'practice/review-queue') data = {questions: []};
    else if (path === 'content/catalog') data = {
      content_release_id: 'synthetic-probability', problems: [],
      topics: [...topics.map(topic => ({id: topic.id, title: topic.title, materials: {core: false, theory: true}})),
        {id: legacyId, title: 'Условная вероятность и формула Байеса', materials: {core: true, theory: false}}],
    };
    else if (path === `content/topics/${legacyId}/core`) data = {text: legacyText, provenance: {kind: 'obsidian_vault'}};
    else {
      const topic = topics.find(topic => path === `content/topics/${topic.id}/theory`);
      if (!topic) throw new Error('Unexpected reader API request: ' + path);
      data = {...topic, section: 'theory', provenance: {kind: 'textbook_abridgement', source_id: 'blitzstein-hwang-2015'}};
    }
    await route.fulfill({json: data});
  });
}

for (const width of [1440, 390]) {
  test(`all real probability sections and source questions at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: width === 390 ? 844 : 1100});
    await page.emulateMedia({reducedMotion: 'reduce'});
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await mockCatalog(page);
    await page.goto('/');
    await page.getByRole('button', {name: 'Библиотека', exact: true}).click();
    let questions = 0;
    for (const topic of topics) {
      await page.getByText('Все трактаты и задачи списком', {exact: true}).click();
      await page.locator('.topic-grid .card').filter({has: page.getByRole('heading', {name: topic.title, exact: true})}).getByRole('button').click();
      await expect(page.locator('.chapter-reader')).toBeVisible();
      for (let i = 0; i < topic.chapters.length; i++) {
        const chapter = page.locator('.reader-chapter:not([hidden])');
        await expect(chapter.getByRole('heading', {name: topic.chapters[i], exact: true})).toBeVisible();
        await expect(chapter.locator('.katex-error')).toHaveCount(0);
        for (const quiz of await chapter.locator('.source-callout.quiz').all()) {
          await expect(quiz).toBeVisible();
          const solution = quiz.locator('details');
          await expect(solution).not.toHaveAttribute('open', '');
          await solution.locator('summary').click();
          await expect(solution).toHaveAttribute('open', '');
          await expect(solution.locator('p').first()).toBeVisible();
          questions++;
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
        if (topic.id === 'bh-transformations' && topic.chapters[i] === '8.1 Box–Muller') {
          await page.screenshot({path: `../../.private/evidence/probability-${width}.png`, fullPage: false});
        }
        if (i + 1 < topic.chapters.length) await page.getByRole('button', {name: 'Следующий раздел', exact: true}).click();
      }
      await page.getByRole('button', {name: 'Библиотека', exact: true}).click();
    }
    expect(questions).toBe(11);
    await expect(page.locator('select')).toHaveCount(0);
    expect(errors).toEqual([]);

    await page.getByText('Все трактаты и задачи списком', {exact: true}).click();
    await page.locator('.topic-grid .card').filter({hasText: 'Условная вероятность и формула Байеса'}).getByRole('button').click();
    await expect(page.locator('.reading-heading h1')).toHaveText('Условная вероятность и формула Байеса');
    const contents = page.getByRole('button', {name: 'Содержание', exact: true});
    if (width === 390) {
      await expect(contents).toBeVisible();
      if (await contents.getAttribute('aria-expanded') === 'false') await contents.click();
    }
    await page.getByRole('navigation', {name: 'Разделы теории'}).getByRole('button', {name: 'Когда это нужно', exact: true}).click();
    await page.getByRole('link', {name: 'Conditional probability', exact: true}).click();
    await expect(page.locator('.reading-heading h1')).toHaveText('Conditional probability');
    await expect(page.locator('.reader-chapter:not([hidden])')).toContainText('Definition 2.2.1');
  });
}
