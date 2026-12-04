import {expect,test} from '@playwright/test';
import type {Page} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {atlasDisciplines,topicMaterials,topicProblems} from '../src/LibraryAtlasModel';
import {topics,problems} from './atlas-fixture';
import {characterFixture,uiFixture} from './v5-fixture';

const evidence=new URL('../../../.private/evidence/ui-v7/',import.meta.url).pathname;
mkdirSync(evidence,{recursive:true});
const sizes=[{width:1440,height:900},{width:1280,height:800},{width:1024,height:768},{width:390,height:844}];
const atlas=(page:Page)=>page.locator('.library-atlas');
const chapter=(page:Page,id:string)=>atlas(page).locator('#atlas-chapter-'+id);
const overview=(page:Page)=>atlas(page).getByRole('navigation',{name:'Дисциплины'}).getByRole('link');
const hero=(page:Page)=>page.getByRole('button',{name:'Открыть экипировку персонажа',exact:true});
const heroCanvas=(page:Page)=>hero(page).locator('canvas');
const pixels=(page:Page)=>page.locator('.atlas-owner canvas').evaluate((canvas:HTMLCanvasElement)=>canvas.toDataURL());
async function shot(page:Page,name:string){
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:evidence+name+'.png'});
}
async function noOverflow(page:Page){
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await expect(page.locator('select')).toHaveCount(0);
}

test('цветок, пять направлений и адаптивные главы Свода',async({page})=>{
 const {trace}=await uiFixture(page,null);await characterFixture(page);
 const reads:string[]=[];page.on('request',request=>{if(request.method()==='GET')reads.push(request.url());});
 await page.goto('/materials');
 await expect(overview(page)).toHaveCount(5);
 await expect(heroCanvas(page)).toHaveAttribute('data-ready','true');
 for(const size of sizes){
  await page.setViewportSize(size);
  const image=(await hero(page).boundingBox())!;
  expect(Math.abs(image.width/image.height-2/3)).toBeLessThan(.01);
  const radial=size.width>=1280;
  if(radial){
   await expect(page.locator('.atlas-engraving')).toBeVisible();
   for(const direction of await overview(page).all()){
    const hit=(await direction.boundingBox())!;
    const gap=Math.max(hit.x-image.x-image.width,image.x-hit.x-hit.width,hit.y-image.y-image.height,image.y-hit.y-hit.height);
    expect(gap).toBeGreaterThanOrEqual(12);
   }
  }else{
   await expect(page.locator('.atlas-engraving')).toBeHidden();
   expect(image.height).toBe(192);
  }
  await noOverflow(page);await shot(page,'overview-'+size.width);
 }
 await page.setViewportSize(sizes[0]);
 const petal=page.locator('.atlas-district-2 path');
 const point=await petal.evaluate(el=>{
  const p=new DOMPoint(790,335).matrixTransform((el as SVGGraphicsElement).getScreenCTM());
  return {x:p.x,y:p.y};
 });
 await page.mouse.click(point.x,point.y);
 await expect(page).toHaveURL(/discipline=probability/);
 await expect(page.locator('.atlas-engraving,.atlas-owner')).toHaveCount(0);
 // Пять глав курса и шестая — «База ML к собеседованию» из секции ml_interview.
 await expect(page.locator('.atlas-chapter')).toHaveCount(6);
 for(const [i,size] of sizes.entries()){
  await page.setViewportSize(size);
  const count=await page.locator('.atlas-chapters').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(count).toBe([5,5,3,1][i]);
  await noOverflow(page);await shot(page,'chapters-'+size.width);
 }
 await page.setViewportSize({width:1440,height:900});
 await page.getByRole('button',{name:'Открыть персонажа',exact:true}).click();
 await page.getByRole('button',{name:'Закрепить',exact:true}).click();
 await expect(page.locator('.shell')).toHaveClass(/shell-pinned/);
 await expect(page.locator('.atlas-chapters')).toHaveCSS('grid-template-columns',/^([\d.]+px\s){2}[\d.]+px$/);
 await noOverflow(page);await shot(page,'chapters-pinned');
 await page.getByRole('button',{name:'Закрыть персонажа'}).press('Enter');
 await page.evaluate(()=>document.documentElement.style.zoom='2');
 await expect(page.locator('.atlas-chapters')).toHaveCSS('grid-template-columns',/^([\d.]+px\s)[\d.]+px$/);
 await noOverflow(page);await shot(page,'chapters-200percent');
 expect(trace).toEqual([]);
 expect(reads.some(url=>url.includes('/content/problems/')||url.includes('/content/topics/'))).toBe(false);
});

test('PR02 открывает три опубликованные статьи и восстанавливает ссылку и scroll',async({page,context})=>{
 await page.setViewportSize(sizes[3]);
 await uiFixture(page,null);
 await page.goto('/materials?discipline=probability');
 // Ядро главы (PR-C02) живёт отдельной группой; здесь проверяются статьи учебника.
 const links=chapter(page,'distributions').locator('.atlas-material-group-textbook a');
 await expect(links).toHaveCount(3);
 const expected=['bh-random-variables','bh-continuous-distributions','bh-transformations'];
 const paths=await links.evaluateAll(elements=>elements.map(e=>(e as HTMLAnchorElement).pathname.split('/').at(-1)));
 expect([...paths].sort()).toEqual([...expected].sort());
 await shot(page,'pr02-open');
 for(const index of [0,1]){
  const link=links.nth(index);
  await link.scrollIntoViewIfNeeded();
  await link.focus();
  const before=await page.evaluate(()=>scrollY);
  await link.press('Enter');
  await expect(page.locator('.reading-paper h1')).toHaveText(topics.find(t=>t.id===paths[index])!.title);
  // Теория из Атласа открывается на Столе отдельным листом.
  await expect(page).toHaveURL(url=>url.pathname==='/practice'&&url.searchParams.get('topic')===paths[index]&&url.searchParams.get('node')==='distributions'&&url.searchParams.get('desk')==='theory');
  await shot(page,'reader-'+paths[index]);
  if(index===0)await page.goBack();
  else await page.locator('.reader-toolbar .back-button').click();
  await expect(link).toBeFocused();
  await expect.poll(async()=>Math.abs(await page.evaluate(()=>scrollY)-before)).toBeLessThanOrEqual(1);
  await expect(links).toHaveCount(3);
  await shot(page,'back-'+paths[index]);
 }
 const newTab=context.waitForEvent('page');
 await links.nth(2).click({modifiers:['ControlOrMeta']});
 const tab=await newTab;
 await expect(tab).toHaveURL(new RegExp('/materials/'+paths[2]+'\\?'));
 await expect(page).toHaveURL(/materials\?discipline=probability$/);
 await tab.close();
});

test('банк доступен при другой попытке, фильтр сохраняет ID, старт требует завершить старую',async({page})=>{
 const {trace}=await uiFixture(page,'P-001');
 await page.goto('/materials?discipline=linalg');
 const bank=chapter(page,'determinants').getByRole('link',{name:/Задачи темы/});
 await bank.click();
 await expect(page).toHaveURL(/practice\?discipline=linalg&node=determinants&bank=1/);
 await expect(page.getByRole('heading',{name:'Определитель и структура матрицы'})).toBeVisible();
 const start=page.getByRole('button',{name:'Начать попытку P-055'});
 const view=page.getByRole('button',{name:'Посмотреть задачу P-055'});
 await expect(start).toBeVisible();
 await expect(page.getByRole('button',{name:'Начать попытку P-001'})).toHaveCount(0);
 await page.getByRole('searchbox').fill('P-055');
 await expect(page).toHaveURL(/q=P-055/);
 await expect(page.locator('.problem-bank .task-card')).toHaveCount(1);
 expect(trace).toEqual([]);
 const preview=page.getByRole('dialog',{name:/P-055/});
 await view.click();
 await expect(preview.getByText(/Compute the determinant/)).toBeVisible();
 await expect(preview.locator('.markdown .katex').first()).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(view).toBeFocused();
 expect(trace).toEqual([]);

 await start.click();
 const conflict=page.getByRole('dialog',{name:'Уже есть активная попытка'});
 await expect(conflict).toContainText('P-001');expect(trace).toEqual([]);
 const viewInConflict=conflict.getByRole('button',{name:'Посмотреть задачу'});
 const resume=conflict.getByRole('button',{name:'Вернуться к попытке'});
 const viewBox=(await viewInConflict.boundingBox())!;
 const resumeBox=(await resume.boundingBox())!;
 expect(resumeBox.x-(viewBox.x+viewBox.width)).toBeGreaterThanOrEqual(12);
 await viewInConflict.click();
 await expect(preview.getByText(/Compute the determinant/)).toBeVisible();
 await preview.getByRole('button',{name:'Закрыть окно'}).click();
 await expect(start).toBeFocused();
 await start.click();
 await conflict.getByRole('button',{name:'Закрыть окно'}).click();
 await expect(conflict).toBeHidden();
 await expect(page).toHaveURL(/q=P-055/);
 expect(trace).toEqual([]);
 await shot(page,'bank-other-attempt');
 await page.getByRole('link',{name:'← В библиотеку'}).click();
 await expect(bank).toBeFocused();
});

test('из банка запускается выбранная опубликованная задача и возвращается её свод',async({page})=>{
 const {trace}=await uiFixture(page,null);
 await page.goto('/materials?discipline=linalg');
 await chapter(page,'determinants').getByRole('link',{name:/Задачи темы/}).click();
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Посмотреть задачу P-055'}).click();
 const preview=page.getByRole('dialog',{name:/P-055/});
 await expect(preview.getByText(/Compute the determinant/)).toBeVisible();
 await noOverflow(page);
 await preview.getByRole('button',{name:'Закрыть окно'}).click();
 expect(trace).toEqual([]);
 await page.getByRole('button',{name:'Начать попытку P-055'}).click();
 await expect(page.getByRole('textbox',{name:'Черновик решения'})).toBeVisible();
 const start=trace.find(t=>t.path==='practice/attempts')!;
 expect(start.body).toMatchObject({problem_id:'P-055',content_release_id:'v5-fixture'});
 expect(start.body.command_id).toBeTruthy();
 // Выход со Стола — кнопка «Назад» встроенной навигации в шапке.
 await page.getByRole('navigation',{name:'Навигация стола'}).getByRole('button',{name:'Назад',exact:true}).click();
 await expect(page.getByRole('button',{name:'Начать попытку P-055'})).toBeVisible();
 await page.getByRole('link',{name:'← В библиотеку'}).click();
 const resume=chapter(page,'determinants').getByRole('link',{name:'Продолжить P-055'});
 await resume.click();
 await expect(page).toHaveURL(/practice\/v5-P-055/);
 expect(trace.filter(t=>t.path==='practice/attempts')).toHaveLength(1);
});

test('состояния каталога различаются, поздний ответ не меняет дисциплину',async({page})=>{
 const {state}=await uiFixture(page,null);state.catalogFailure=true;
 await page.goto('/materials?discipline=linalg');
 await expect(atlas(page)).toContainText('Не удалось загрузить каталог');
 await expect(atlas(page)).not.toContainText('Материалы пока не опубликованы.');
 await shot(page,'catalog-error');
 state.catalogFailure=false;state.catalogDelay=600;
 await atlas(page).getByRole('button',{name:'Повторить загрузку'}).click();
 await expect(atlas(page).getByText('Загрузка…').first()).toBeVisible();
 // В ДУ у всех глав уже есть материалы; пустая глава без теории и задач — «Олимпиадная логика».
 await overview(page).getByText('Дискретная математика',{exact:true}).click();
 await expect(chapter(page,'olympiad-logic')).toContainText('Материалы пока не опубликованы.');
 await expect(chapter(page,'recurrence')).toContainText('Задачи пока не опубликованы.');
 await expect(chapter(page,'counting').getByRole('link').first()).toHaveAttribute('href',/\/DS-C01\?/);
 await noOverflow(page);await shot(page,'catalog-recovered');
});

test('открытие материала своей попытки учитывает помощь',async({page})=>{
 const {trace}=await uiFixture(page,'P-001');
 await page.goto('/materials?discipline=probability');
 const link=chapter(page,'outcomes').locator('a[href*="/vault-bayes?"][href*="part=core"]');
 await link.click();
 await expect(page.locator('.reading-paper')).toBeVisible();
 await expect(page).toHaveURL(/return=atlas/);
 expect(trace.filter(t=>t.path.endsWith('/help'))).toHaveLength(1);
 await page.locator('.reader-toolbar .back-button').click();
 await expect(link).toBeFocused();
});

test('обе точки входа используют одну экипировку и подтверждённые пиксели',async({page})=>{
 await uiFixture(page,null);
 const {items,writes,state}=await characterFixture(page,{mixed:true});
 await page.addInitScript(()=>{
  let reads=0;
  const read=CanvasRenderingContext2D.prototype.getImageData;
  CanvasRenderingContext2D.prototype.getImageData=function(...args:Parameters<typeof read>){
   reads++;
   return read.apply(this,args);
  };
  Object.defineProperty(window,'characterFrameReads',{get:()=>reads});
 });
 const frameReads=()=>page.evaluate(()=>Reflect.get(window,'characterFrameReads'));
 await page.goto('/materials');
 await expect(heroCanvas(page)).toHaveAttribute('data-ready','true');
 const initial=await pixels(page),initialReads=await frameReads();
 await shot(page,'hero-initial');
 await page.getByRole('button',{name:'Открыть персонажа',exact:true}).focus();
 for(let i=0;i<14&&!(await hero(page).evaluate(el=>document.activeElement===el));i++)await page.keyboard.press('Tab');
 await expect(hero(page)).toBeFocused();
 await page.keyboard.press('Enter');
 const dock=page.getByRole('dialog',{name:'Экипировка персонажа'});
 await expect(dock).toHaveCount(1);
 const close=dock.getByRole('button',{name:'Закрыть персонажа'});
 await expect(close).toBeFocused();
 expect(await frameReads()).toBe(initialReads);
 const item=dock.getByRole('button',{name:items.find(i=>i.slot==='chest')!.name,exact:true});
 state.delay=700;
 await item.click();
 await expect(item).toHaveAttribute('aria-pressed','true');
 await expect.poll(()=>writes.length).toBe(1);
 expect(await pixels(page)).toBe(initial);
 await expect.poll(async()=>await pixels(page)===initial).toBe(false);
 const mixed=await pixels(page);
 await expect.poll(()=>dock.locator('canvas').evaluate((canvas:HTMLCanvasElement)=>canvas.toDataURL())).toBe(mixed);
 await page.keyboard.press('Escape');
 await expect(hero(page)).toBeFocused();
 await shot(page,'hero-mixed');
 const launcher=page.getByRole('button',{name:'Открыть персонажа',exact:true});
 await launcher.press('Enter');await expect(dock).toBeVisible();
 state.delay=0;state.fail=true;
 await item.click();
 await expect(dock.getByRole('alert')).toBeVisible();
 expect(await pixels(page)).toBe(mixed);
 await close.press('Enter');
 await expect(launcher).toBeFocused();
 expect(writes[0]).toMatchObject({expected_revision:1,command_id:expect.any(String)});
 const beforePreview=await frameReads();
 await launcher.press('Enter');await expect(dock).toBeVisible();
 expect(await frameReads()).toBe(beforePreview);
 await dock.getByRole('button',{name:/Будущие награды/}).click();
 const future=items.find(i=>i.slot==='chest'&&!i.owned)!;
 await dock.getByRole('button',{name:future.name,exact:true}).click();
 await dock.getByRole('button',{name:'Примерить',exact:true}).click();
 await expect(dock.getByText('Примерка · без сохранения')).toBeVisible();
 await expect.poll(async()=>await dock.locator('canvas').evaluate((canvas:HTMLCanvasElement)=>canvas.toDataURL())===mixed).toBe(false);
 expect(await pixels(page)).toBe(mixed);
 expect(writes).toHaveLength(2);
 await shot(page,'hero-preview');
});

test('скрытая RPG-оболочка сохраняет знак и навигацию',async({page})=>{
 await uiFixture(page,null);await characterFixture(page,{rpgVisible:false});
 await page.goto('/materials');
 await expect(page.locator('.atlas-center-mark')).toBeVisible();
 await expect(hero(page)).toHaveCount(0);
 await overview(page).filter({hasText:'Вероятности'}).press('Enter');
 await expect(chapter(page,'distributions').locator('.atlas-material-group-textbook a')).toHaveCount(3);
});

test('Свод АСД распределяет материалы по темам и показывает короткие названия',async({page})=>{
 await uiFixture(page,null);
 await page.goto('/materials?discipline=algorithms');
 await expect(atlas(page).getByRole('heading',{level:2})).toHaveText([
  'Основы алгоритмов','Поиск и обработка массивов','Сортировки','Структуры данных','Графы, ДП и работа с данными',
 ]);
 const sections={
  'asd-algorithms':['asd-01-asymptotics','asd-02-master-theorem','asd-03-linear-algorithms','asd-04-number-theory'],
  'asd-search':['asd-05-binary-search','asd-08-array-techniques'],
  'asd-sorting':['asd-06-basic-sorting','asd-07-efficient-sorting'],
  'asd-structures':['asd-09-linear-structures','asd-10-hashing'],
 };
 for(const [section,ids] of Object.entries(sections)){
  const links=chapter(page,section).locator('.atlas-chapter-materials a');
  await expect(links).toHaveCount(ids.length);
  expect(await links.evaluateAll(items=>items.map(item=>(item as HTMLAnchorElement).pathname.split('/').at(-1)))).toEqual(ids);
 }
 const materials=atlas(page).locator('.atlas-chapter-materials a');
 await expect(materials).toHaveCount(10);
 await expect(materials.filter({hasText:/АСД\s+\d+\s*·\s*Недел/})).toHaveCount(0);
 const search=chapter(page,'asd-search').getByRole('link',{name:'Бинарный поиск и поиск по ответу',exact:true});
 await search.click();
 await expect(page).toHaveURL(url=>url.pathname==='/practice' && url.searchParams.get('node')==='asd-search' && url.searchParams.get('topic')==='asd-05-binary-search');
 const deskNav=page.getByRole('navigation',{name:'Навигация стола'});
 await expect(deskNav.getByRole('tab',{name:'Теория',exact:true})).toHaveAttribute('aria-selected','true');
 await expect(deskNav).toContainText('Бинарный поиск и поиск по ответу');
 await expect(page.getByRole('heading',{name:'Бинарный, вещественный и троичный поиск',level:1})).toBeVisible();
 await page.goBack();
 await expect(search).toBeFocused();
});

test('привязки сохраняют реальные материалы и публикуемые задачи',()=>{
 const bindings=atlasDisciplines.flatMap(d=>d.topics.map(t=>({
  discipline:d.id,topic:t.id,skills:t.skills,
  materials:topicMaterials(t,topics,problems).map(m=>m.id),tasks:topicProblems(t,problems).map(p=>p.id),
 })));
 expect(new Set(bindings.map(b=>b.discipline+'/'+b.topic)).size).toBe(bindings.length);
 expect(bindings.find(b=>b.topic==='distributions')?.materials).toEqual(expect.arrayContaining(['bh-random-variables','bh-continuous-distributions','bh-transformations']));
 writeFileSync(evidence+'bindings.json',JSON.stringify(bindings,null,2));
});

test('архив показывает все дисциплины без переключателя трека',async({page})=>{
 await uiFixture(page,null);await characterFixture(page);
 await page.goto('/materials');
 await expect(page.getByRole('radio',{name:'Весь архив'})).toHaveCount(0);
 await expect(overview(page)).toHaveCount(5);
 const archive=atlas(page).getByRole('region',{name:'Архив Белого Атласа'});
 const cards=archive.locator('.atlas-archive-card');
 await expect(cards).toHaveCount(atlasDisciplines.length);
 for(const d of atlasDisciplines)await expect(archive.getByRole('link',{name:new RegExp(d.title)})).toHaveCount(1);
 await page.setViewportSize({width:1440,height:900});
 await noOverflow(page);await shot(page,'archive-1440');
 await archive.screenshot({path:evidence+'archive-shelf-1440.png'});
 await page.setViewportSize({width:390,height:844});
 await noOverflow(page);await shot(page,'archive-390');
 await archive.screenshot({path:evidence+'archive-shelf-390.png'});
 await archive.getByRole('link',{name:/Машинное обучение/}).click();
 await expect(page).toHaveURL(/discipline=ml/);
});
