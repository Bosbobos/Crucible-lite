// Жизнь на синтетическом API: режим «Работа» с PIN, теги Листа дня, стекло в Настройках, место кнопки «Жизнь».
import {test, expect} from '@playwright/test';
import {emptyDay, mockLife as mockApi, TODAY} from './life-fixture';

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
  // место под значение остаётся (ряд не прыгает), но значения уже нет
  await expect(sleep.locator('.tc-val')).toHaveText('—');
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
  const first = (await page.locator('.life-head-l > *').first().boundingBox())!;
  expect(first.x).toBeGreaterThanOrEqual(corner.x + corner.width);
  const cornerR = (await page.locator('.life-corner.tr').boundingBox())!;
  const lastBtn = (await page.locator('.life-head-r > *').last().boundingBox())!;
  expect(lastBtn.x + lastBtn.width).toBeLessThanOrEqual(cornerR.x);
  await expect(page.locator('html')).not.toHaveClass(/boot-blueprint/);
  await page.getByRole('button', {name: 'Сон', exact: true}).click();
  await page.waitForTimeout(2500);
  await page.screenshot({path: test.info().outputPath('life-day.png')});
  await page.getByRole('button', {name: 'Назад в Покои'}).click();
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

test('Лист дня: читаемый подвал, короткие подписи, переход в Покои без смены экрана', async ({page}) => {
  await mockApi(page);
  await page.goto(`/life/day/${TODAY}?mode=edit`);
  await expect(page.locator('html')).not.toHaveClass(/boot-blueprint/);
  await expect(page.getByPlaceholder('Суть дня в 5 словах')).toBeVisible();
  await expect(page.getByPlaceholder('Чем этот день запомнился?')).toBeVisible();
  // глобальное footer{} больше не красит подвал в серый: текст кнопок светлый
  const lum = await page.locator('.life-footer').getByRole('button', {name: /Вчера/}).evaluate(el => {
    const [r, g, b] = getComputedStyle(el).color.match(/\d+/g)!.map(Number);
    return (r * .299 + g * .587 + b * .114) / 255;
  });
  expect(lum).toBeGreaterThan(.8);
  await expect(page.locator('.life-footer .life-autosave')).toBeVisible();

  // смена вида внутри Жизни: сцена остаётся (фон не пересоздаётся), общий переход между экранами не запускается
  const stage = await page.locator('.life-stage').elementHandle();
  // стеклянная плашка не гаснет: меняется только её содержимое
  // вступительная сцена первой загрузки проявляет плашку — замеряем уже после неё
  await page.waitForFunction(() => document.querySelector('.life-sheet')!.getAnimations().length === 0);
  await page.evaluate(() => {
    const w = window as any; w.__min = 1; w.__run = true;
    const tick = () => {
      const sheet = document.querySelector('.life-sheet');
      let op = sheet ? 1 : 0;
      for (let n: Element | null = sheet; n; n = n.parentElement) op *= Number(getComputedStyle(n).opacity);
      w.__min = Math.min(w.__min, op);
      if (w.__run) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.getByRole('button', {name: 'Назад в Покои'}).click();
  await expect(page.locator('.life-h1')).toHaveText('Покои');
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => {(window as any).__run = false; return (window as any).__min;})).toBe(1);
  expect(await stage!.evaluate(el => el.isConnected)).toBe(true);
  await expect(page.locator('.life-stage')).toHaveClass(/show-right-arch/);
  await expect(page.locator('.sw-ghost-host')).toHaveCount(0);
});

test('Покои: общая шапка Обзора, Недели и Месяца с датой по центру; «Покои» на месте «Открыть лист»', async ({page}) => {
  await mockApi(page);
  await page.goto('/life');
  await expect(page.locator('html')).not.toHaveClass(/boot-blueprint/);
  const centerX = async () => {
    const head = (await page.locator('.life-head').boundingBox())!;
    const date = (await page.locator('.life-head-date').boundingBox())!;
    return Math.abs(date.x + date.width / 2 - (head.x + head.width / 2));
  };
  await expect(page.locator('.life-head-date')).toHaveText('Пятница, 18 декабря');
  await page.waitForFunction(() => document.getAnimations().every(x => x.playState !== 'running'));
  expect(await centerX()).toBeLessThan(2);
  const main = (await page.locator('.life-head .life-btn-main').boundingBox())!;
  const tabs = (await page.locator('.life-head-l').boundingBox())!;

  // при смене вкладки анимируется только дата: «Покои», вкладки и кнопки не гаснут и не сдвигаются
  await page.evaluate(() => {
    const w = window as unknown as {headMoves: string[]};
    w.headMoves = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
      if (this.closest('.life-head') && !this.closest('.life-head-c')) w.headMoves.push(this.className);
      return animate.apply(this, args);
    };
  });
  await page.locator('.life-head').getByRole('button', {name: 'Неделя'}).click();
  await expect(page.locator('.life-head-date')).toHaveText('14 — 20 декабря');
  await page.waitForFunction(() => document.getAnimations().every(x => x.playState !== 'running'));
  await page.locator('.life-head').getByRole('button', {name: 'Месяц'}).click();
  await expect(page.locator('.life-head-date')).toHaveText('Декабрь 2026');
  await page.waitForFunction(() => document.getAnimations().every(x => x.playState !== 'running'));
  expect(await page.evaluate(() => (window as unknown as {headMoves: string[]}).headMoves)).toEqual([]);
  await page.locator('.life-head').getByRole('button', {name: 'Неделя'}).click();
  await expect(page.locator('.life-head-date')).toHaveText('14 — 20 декабря');
  expect(await centerX()).toBeLessThan(2);
  expect((await page.locator('.life-head-l').boundingBox())!.x).toBeCloseTo(tabs.x, 0);
  expect((await page.locator('.life-head .life-btn-main').boundingBox())!.x).toBeCloseTo(main.x, 0);
  await expect(page.getByRole('button', {name: 'Позже'})).toBeDisabled();

  await page.locator('.life-head').getByRole('button', {name: 'Месяц'}).click();
  await expect(page.locator('.life-head-date')).toHaveText('Декабрь 2026');
  await page.locator('.life-head').getByRole('button', {name: 'Обзор'}).click();
  await expect(page.locator('.life-head-date')).toHaveText('Пятница, 18 декабря');

  await page.locator('.life-head .life-btn-main').click();
  const back = page.getByRole('button', {name: 'Назад в Покои'});
  await expect(back).toBeVisible();
  await page.waitForFunction(() => document.getAnimations().every(x => x.playState !== 'running'));
  const b = (await back.boundingBox())!;
  expect(Math.abs(b.x + b.width - (main.x + main.width))).toBeLessThan(1.5);
  expect(Math.abs(b.y + b.height / 2 - (main.y + main.height / 2))).toBeLessThan(1.5);
});

test('Лист дня: клик по тегу не переносит ряд тегов и не трогает фон', async ({page}) => {
  await mockApi(page);
  await page.goto(`/life/day/${TODAY}?mode=edit`);
  await expect(page.locator('html')).not.toHaveClass(/boot-blueprint/);
  const boxes = () => page.locator('.life-tags-row > *').evaluateAll(els => els.map(e => {const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width)];}));
  const bg = () => page.locator('.life-bg-pin').evaluate(e => {const r = e.getBoundingClientRect(); return [r.width, r.height];});
  await expect(page.locator('.life-tag-chip').first()).toBeVisible();
  const before = await boxes(), bgBefore = await bg();
  await page.locator('.life-tags-row').getByRole('button', {name: 'Сон', exact: true}).click();
  await expect(page.locator('.life-tag-editor')).toBeVisible();
  expect(await boxes()).toEqual(before);
  expect(await bg()).toEqual(bgBefore);
  await page.locator('.life-tags-row').getByRole('button', {name: 'Зал', exact: true}).click();
  expect(await boxes()).toEqual(before);
});

test('Лист дня: поля без чужих отступов, «Подробнее» открывает блок в стиле остальных', async ({page}) => {
  await mockApi(page);
  await page.goto(`/life/day/${TODAY}?mode=edit`);
  await expect(page.locator('.life-story-ta')).toBeVisible();
  for (const sel of ['.life-headline-in', '.life-story-ta']) {
    expect(await page.locator(sel).evaluate(e => getComputedStyle(e).marginTop)).toBe('0px');
  }
  await page.getByRole('button', {name: '+ Подробнее', exact: true}).click();
  const drawer = page.locator('.life-ex-drawer');
  await expect(drawer.locator('.life-kicker')).toContainText('Развёрнутая запись');
  await expect(drawer).not.toContainText('Markdown');
  const ta = drawer.locator('textarea');
  const [dx, tx] = [(await drawer.locator('.life-kicker').boundingBox())!.x, (await ta.boundingBox())!.x];
  expect(Math.abs(dx - tx)).toBeLessThan(1);
});
