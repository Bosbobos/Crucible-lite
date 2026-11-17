import {test,expect} from '@playwright/test';
import {fixture} from './atlas-fixture';
import {placeTopicSheet,practiceTarget,theoryTarget} from '../src/AtlasActions';
import {atlasDisciplines,topicMaterials} from '../src/LibraryAtlasModel';
import {atlasGeometry} from '../src/AtlasGeometry';
import {topics,problems} from './atlas-fixture';
import {mkdirSync,writeFileSync} from 'node:fs';
const folder=new URL('../../../.private/evidence/ui-v5',import.meta.url).pathname;mkdirSync(folder,{recursive:true});
async function shot(page:any,name:string){await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:folder+'/'+name+'.png'});}
async function noOverflow(page:any){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(page.locator('select')).toHaveCount(0);}
const sheet=(page:any)=>page.locator('.atlas-topic-sheet');

test('LA: пять структурных частей, локальные действия, switch, Escape и mobile inline',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await fixture(page);await page.goto('/materials?discipline=linalg');
 const nodes=page.locator('.atlas-topic-trigger');await expect(nodes).toHaveCount(5);await expect(sheet(page)).toHaveCount(0);
 await nodes.first().hover();await expect(sheet(page)).toHaveCount(0);await shot(page,'LA-1440');
 await nodes.first().focus();await page.keyboard.press('Enter');await expect(sheet(page)).toBeVisible();
 await expect(sheet(page).getByRole('button',{name:'Теория',exact:true})).toBeDisabled();await expect(sheet(page)).toContainText('Материал готовится');
 await shot(page,'LA-actions-1440');await page.keyboard.press('Escape');await expect(sheet(page)).toHaveCount(0);await expect(nodes.first()).toBeFocused();
 for(let i=0;i<5;i++){
  await nodes.nth(i).click();await expect(sheet(page)).toBeVisible();await expect(sheet(page).locator('h2')).toHaveText(await nodes.nth(i).locator('strong').innerText());
  const r=await sheet(page).boundingBox();expect(r!.x).toBeGreaterThanOrEqual(16);expect(r!.x+r!.width).toBeLessThanOrEqual(1440-16);
  if(i===4)await shot(page,'LA-edge-1440');
 }
 await nodes.last().click();await expect(sheet(page)).toHaveCount(0);
 await nodes.first().click();await page.locator('.atlas-v5-heading>button').click();await expect(page.locator('.atlas-catalog')).toHaveAttribute('open','');await expect(page.getByRole('searchbox')).toBeFocused();
 await page.setViewportSize({width:390,height:844});await page.goto('/materials?discipline=linalg&node=determinants');await expect(sheet(page)).toHaveClass(/is-inline/);
 const parent=page.locator('.atlas-topics>li').filter({has:sheet(page)});await expect(parent).toHaveAttribute('data-topic-id','determinants');await parent.scrollIntoViewIfNeeded();await shot(page,'LA-inline-390');await noOverflow(page);
});

test('resolver: отсутствие, bookmark, другой active attempt; placement и fallback',()=>{
 const topic=atlasDisciplines[0].topics[0];
 expect(practiceTarget(topic,'ready',[],{id:'other',state:'paused',problem:{id:'P-x',primary_skill_id:'PR-01',title:'',section:'probability',level:'A'}}).kind).toBe('unavailable');
 expect(practiceTarget(topic,'error',[],null).kind).toBe('error');
 expect(practiceTarget(topic,'ready',[],{id:'same',state:'paused',problem:{id:'P-x',primary_skill_id:'LA-08',title:'',section:'linalg',level:'A'}}).kind).toBe('resume');
 expect(theoryTarget('ready',[{id:'source',title:'',materials:{core:true}}],{removed:{material:'core'}})).toEqual({kind:'open',id:'source'});
 expect(theoryTarget('ready',[{id:'source',title:'',materials:{core:true}}],{source:{material:'theory'}})).toEqual({kind:'open',id:'source'});
 expect(theoryTarget('loading',[],{}).kind).toBe('loading');
 const boundary={left:0,top:64,right:1200,bottom:900};
 expect(placeTopicSheet({left:200,top:200,right:400,bottom:264},boundary,328,260)).toEqual({left:200,top:276});
 expect(placeTopicSheet({left:200,top:700,right:400,bottom:764},boundary,328,260)).toEqual({left:200,top:428});
 expect(placeTopicSheet({left:50,top:100,right:250,bottom:164},{left:0,top:64,right:360,bottom:400},328,260)).toBeNull();
});

test('пять крупных силуэтов, тот же SVG в деталях, контейнер и 200% reflow',async({page})=>{
 await fixture(page);await page.goto('/materials');
 await expect(page.locator('.atlas-discipline')).toHaveCount(5);
 const signatures=await page.locator('.atlas-discipline').evaluateAll(buttons=>buttons.map(b=>Array.from(b.querySelectorAll('.construction-face')).map(p=>p.getAttribute('d')).join('|')));
 expect(new Set(signatures).size).toBe(5);
 const bindings=atlasDisciplines.flatMap(d=>d.topics.map(t=>({discipline:d.id,topic:t.id,region:atlasGeometry[d.id].regions[t.id].id,skills:t.skills,materials:topicMaterials(t,topics,problems).map(m=>m.id),verifiedTestProblems:problems.filter(p=>t.skills.includes(p.primary_skill_id)).map(p=>p.id)})));
 expect(new Set(bindings.map(b=>b.region)).size).toBe(25);writeFileSync(folder+'/verified-bindings.json',JSON.stringify(bindings,null,2));
 const fonts=await page.evaluate(async()=>{await document.fonts.ready;return {onest:document.fonts.check('400 18px Onest','Математика Bayes'),cormorant:document.fonts.check('600 38px "Cormorant Garamond"','Белый Атлас'),resources:performance.getEntriesByType('resource').filter(r=>r.name.includes('/fonts/')).map(r=>r.name)};});expect(fonts.onest&&fonts.cormorant).toBe(true);expect(fonts.resources.length).toBeGreaterThan(1);writeFileSync(folder+'/fonts.json',JSON.stringify(fonts,null,2));
 for(const size of [{width:1440,height:900},{width:1280,height:800},{width:1024,height:768},{width:390,height:844}]){
  await page.setViewportSize(size);await shot(page,'overview-'+size.width);await noOverflow(page);
 }
 await page.setViewportSize({width:1440,height:900});
 for(let i=0;i<5;i++){
  await page.locator('.atlas-discipline').nth(i).click();
  expect(await page.locator('.atlas-whole-construction .construction-face').evaluateAll(paths=>paths.map(p=>p.getAttribute('d')).join('|'))).toBe(signatures[i]);
  await expect(page.locator('.atlas-topic-trigger')).toHaveCount(5);
  if(i===1)await shot(page,'CA-1440');
  await page.locator('.atlas-back').click();
 }
 await page.evaluate(()=>document.documentElement.style.zoom='2');await shot(page,'overview-200percent');await noOverflow(page);
});

test('практика LA открывает её банк; чужая попытка ограничивает только старт',async({page})=>{
 const mutations=await fixture(page,{active:true});await page.goto('/materials?discipline=linalg&node=determinants');
 await sheet(page).getByRole('button',{name:'Практика',exact:true}).click();
 await expect(sheet(page).getByRole('region',{name:'Задачи темы'})).toHaveCount(0); // обычный локальный список
 await expect(sheet(page)).toContainText('P-055');expect(mutations).toEqual([]);
 await sheet(page).getByRole('button',{name:'Решать P-055'}).click();
 const conflict=page.getByRole('dialog',{name:'Уже есть активная попытка'});await expect(conflict).toBeVisible();await expect(conflict).toContainText('P-001');expect(mutations).toEqual([]);
 await conflict.getByRole('button',{name:'Остаться в каталоге'}).click();await expect(page).toHaveURL(/discipline=linalg&node=determinants/);await expect(sheet(page)).toBeVisible();
});

test('локальный выбор настоящей теории, закладка и возврат на тему',async({page})=>{
 await fixture(page);await page.goto('/materials?discipline=probability&node=outcomes');
 await sheet(page).getByRole('button',{name:'Теория',exact:true}).click();await expect(sheet(page).locator('.atlas-local-list')).toBeVisible();
 await sheet(page).locator('.atlas-local-list>div').filter({hasText:/Байес/}).first().getByRole('button',{name:'Ядро',exact:true}).click();
 await expect(page.locator('.reading-paper')).toBeVisible();await expect(page).toHaveURL(/materials\/vault-bayes/);
 await page.getByRole('navigation',{name:'Разделы теории'}).getByRole('button').nth(1).click();
 await page.locator('.reader-toolbar .back-button').click();await expect(page).toHaveURL(/discipline=probability&node=outcomes/);await expect(sheet(page)).toBeVisible();
 await sheet(page).getByRole('button',{name:'Продолжить чтение'}).click();await expect(page).toHaveURL(/chapter=2/);
});

test('ошибка каталога не равна нулю; retry и поздний ответ не меняют выбранную тему',async({page})=>{
 const {uiFixture}=await import('./v5-fixture');const {state}=await uiFixture(page,null);state.catalogFailure=true;
 await page.goto('/materials?discipline=linalg&node=determinants');await expect(sheet(page)).toContainText('Не удалось загрузить');await expect(sheet(page)).not.toContainText('0 задач');
 state.catalogFailure=false;state.catalogDelay=600;
 await sheet(page).getByRole('button',{name:'Повторить загрузку'}).click();
 await page.locator('.atlas-topic-trigger').nth(2).click();await expect(sheet(page).locator('h2')).toHaveText('Спектр и операторы');
 await expect(sheet(page)).not.toContainText('Загрузка…');await expect(sheet(page).locator('h2')).toHaveText('Спектр и операторы');
});

test('одна статья без picker и теория при отсутствии задач',async({page})=>{
 await fixture(page);await page.goto('/materials?discipline=ode&node=first-order');
 await sheet(page).getByRole('button',{name:'Теория',exact:true}).click();await expect(page).toHaveURL(/materials\/vault-first-order/);
 await page.locator('.reader-toolbar .back-button').click();await expect(sheet(page)).toBeVisible();
 await page.locator('.atlas-discipline-rail').getByRole('button',{name:'Вероятности',exact:true}).click();await page.locator('.atlas-topic-trigger').nth(4).click();
 await expect(sheet(page).getByRole('button',{name:'Практика',exact:true})).toBeDisabled();await expect(sheet(page).getByRole('button',{name:'Теория',exact:true})).toBeEnabled();
});

test('герой закрывает transient, pin сохраняет тему и вызывает inline по ширине контейнера',async({page})=>{
 const mutations=await fixture(page);await page.setViewportSize({width:1440,height:900});await page.goto('/materials?discipline=linalg&node=determinants');
 await expect(sheet(page)).toBeVisible();await page.getByRole('button',{name:'Открыть персонажа',exact:true}).click();await expect(sheet(page)).toHaveCount(0);
 await page.getByRole('button',{name:'Закрепить',exact:true}).click();await expect(page.locator('.shell')).toHaveClass(/shell-pinned/);
 await page.setViewportSize({width:1280,height:800});await page.locator('.atlas-topic-trigger').nth(1).click();await expect(sheet(page)).toHaveClass(/is-inline/);await expect(page).toHaveURL(/node=determinants/);
 await shot(page,'atlas-pinned-1280');await noOverflow(page);expect(mutations).toEqual([]);
});

test('Space, touch и клик формы; просмотр не пишет факты/XP и не запрашивает холодное условие',async({page,browser})=>{
 const {uiFixture}=await import('./v5-fixture');const {trace}=await uiFixture(page,null);const reads:string[]=[];page.on('request',request=>{if(request.method()==='GET')reads.push(request.url());});
 await page.goto('/materials?discipline=linalg');const trigger=page.locator('.atlas-topic-trigger').nth(1);await trigger.focus();await page.keyboard.press('Space');await expect(sheet(page)).toBeVisible();await page.keyboard.press('Escape');
 const point=await page.locator('.atlas-whole-construction .construction-hit').nth(2).evaluate((el:any)=>{const p=new DOMPoint(700,300).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y};});await page.mouse.click(point.x,point.y);await expect(sheet(page).locator('h2')).toHaveText('Спектр и операторы');
 expect(trace).toEqual([]);expect(reads.some(url=>url.includes('/content/problems/'))).toBe(false);
 const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844}});const touch=await context.newPage();await uiFixture(touch,null);await touch.goto(new URL('/materials?discipline=linalg',page.url()).href);await touch.locator('.atlas-topic-trigger').nth(1).tap();await expect(sheet(touch)).toHaveClass(/is-inline/);await context.close();
});

test('практика: запуск выбранного published ID, resume своей темы и возврат в Атлас',async({page})=>{
 const {uiFixture}=await import('./v5-fixture');const {trace}=await uiFixture(page,null);await page.goto('/materials?discipline=linalg&node=determinants');
 await sheet(page).getByRole('button',{name:'Практика',exact:true}).click();await sheet(page).getByRole('button',{name:'Решать P-055'}).click();await expect(page).toHaveURL(/practice\/v5-P-055.*discipline=linalg.*node=determinants/);await expect(page.getByRole('textbox',{name:'Черновик решения'})).toBeVisible();
 const start=trace.find(t=>t.path==='practice/attempts')!;expect(start.body.problem_id).toBe('P-055');expect(start.body.content_release_id).toBe('v5-fixture');expect(start.body.command_id).toBeTruthy();
 await page.getByRole('button',{name:'← К Атласу',exact:true}).click();await expect(sheet(page).getByRole('button',{name:'Продолжить задачу'})).toBeEnabled();await sheet(page).getByRole('button',{name:'Продолжить задачу'}).click();await expect(page).toHaveURL(/practice\/v5-P-055/);expect(trace.filter(t=>t.path==='practice/attempts')).toHaveLength(1);
});

test('чтение из Атласа учитывает помощь своей попытке и сохраняет адрес возврата',async({page})=>{
 const {uiFixture}=await import('./v5-fixture');const {trace}=await uiFixture(page,'P-001');await page.goto('/materials?discipline=probability&node=outcomes');
 await sheet(page).getByRole('button',{name:'Теория',exact:true}).click();await sheet(page).locator('.atlas-local-list>div').filter({hasText:/Байес/}).first().getByRole('button',{name:'Ядро',exact:true}).click();
 await expect(page.locator('.reading-paper')).toBeVisible();await expect(page).toHaveURL(/return=atlas/);expect(trace.filter(t=>t.path.endsWith('/help'))).toHaveLength(1);
 await page.locator('.reader-toolbar .back-button').click();await expect(page).toHaveURL(/materials\?discipline=probability&node=outcomes/);await expect(sheet(page)).toBeVisible();
});

test('поздний ответ явной помощи не уводит с уже выбранной другой темы',async({page})=>{
 const {uiFixture}=await import('./v5-fixture');const {trace,state}=await uiFixture(page,'P-001');state.helpDelay=600;await page.goto('/materials?discipline=probability&node=outcomes');
 await sheet(page).getByRole('button',{name:'Теория',exact:true}).click();await sheet(page).locator('.atlas-local-list>div').filter({hasText:/Байес/}).first().getByRole('button',{name:'Ядро',exact:true}).click();await expect.poll(()=>trace.filter(t=>t.path.endsWith('/help')).length).toBe(1);
 await page.locator('.atlas-discipline-rail').getByRole('button',{name:'Линейная алгебра',exact:true}).click();await page.locator('.atlas-topic-trigger').nth(1).click();await expect(sheet(page).locator('h2')).toHaveText('Определитель и структура матрицы');
 await page.waitForTimeout(700);await expect(page).toHaveURL(/materials\?discipline=linalg&node=determinants/);await expect(sheet(page).locator('h2')).toHaveText('Определитель и структура матрицы');
});

test('возврат на мобильную карту восстанавливает положение выбранного фрагмента',async({page})=>{
 const {uiFixture}=await import('./v5-fixture');await uiFixture(page,null);await page.setViewportSize({width:390,height:844});await page.goto('/materials?discipline=probability&node=expectation');
 await sheet(page).getByRole('button',{name:'Теория',exact:true}).click();const source=sheet(page).locator('.atlas-local-list').getByRole('button',{name:'Ядро',exact:true}).first();await page.evaluate(()=>document.fonts.ready);
 // Снимаем положение в момент пользовательского действия, после auto-scroll Playwright.
 await source.evaluate(el=>el.addEventListener('click',()=>{(window as any).__atlasReturnBefore={top:document.querySelector('.atlas-topic-trigger.is-selected')!.getBoundingClientRect().top,header:document.querySelector('.topbar')!.getBoundingClientRect().bottom,scroll:scrollY};},{capture:true,once:true}));
 await source.click();const before=await page.evaluate(()=>(window as any).__atlasReturnBefore);await expect(page.locator('.reading-paper')).toBeVisible();await page.locator('.reader-toolbar .back-button').click();await expect(sheet(page)).toBeVisible();await expect(page).toHaveURL(/discipline=probability&node=expectation/);
 const expectedTop=Math.max(before.header+16,before.top);
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const after=await page.locator('.atlas-topic-trigger.is-selected').evaluate(el=>el.getBoundingClientRect().top);writeFileSync(folder+'/scroll-return.json',JSON.stringify({before,after,expectedTop},null,2));
 await expect.poll(async()=>Math.abs(await page.locator('.atlas-topic-trigger.is-selected').evaluate(el=>el.getBoundingClientRect().top)-expectedTop)).toBeLessThan(2);
});
