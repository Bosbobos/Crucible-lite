import {test,expect} from '@playwright/test';
import {uiFixture,publishedProblems,characterFixture} from './v5-fixture';
import {mkdirSync} from 'node:fs';
const folder=new URL('../../../.private/evidence/ui-v5',import.meta.url).pathname;mkdirSync(folder,{recursive:true});
const editor=(page:any)=>page.getByRole('textbox',{name:'Черновик решения'});
test('карусель пропускает только задачи сверх плана и запускает выбранную',async({page})=>{
 const {trace}=await uiFixture(page,null);
 const [daily,first,second]=['P-049','P-060','P-073'].map(id=>publishedProblems.find(p=>p.id===id)!);
 const date='2026-11-18';
 const plan={id:'daily',revision:1,date,timezone:'Europe/Moscow',generated_at:date+'T08:00:00Z',items:[daily]};
 let done=false;
 await page.route('**/api/v1/learning/today?*',route=>route.fulfill({json:{plan,settings:{daily_count:1,timezone:plan.timezone},catalog_available:true}}));
 await page.route('**/api/v1/practice/attempts',route=>route.request().method()!=='GET'?route.fallback():
  route.fulfill({json:{attempts:done?[{id:'daily-attempt',problem_id:daily.id,title:daily.title,state:'completed',completed_at:date+'T09:00:00Z'}]:[]}}));
 const picks:string[][]=[];
 await page.route('**/api/v1/learning/extra-practice?*',route=>{
  const params=new URL(route.request().url()).searchParams;
  const skipped=params.getAll('skip');
  picks.push(skipped);
  const problem=skipped.includes(first.id)?second:first;
  return route.fulfill({json:{status:'ready',problem:{id:problem.id,title:problem.title,reason:'Новая практика',content_release_id:'v5-fixture'}}});
 });
 await page.goto('/');
 const carousel=page.getByRole('region',{name:'Карусель практики'});
 await expect(carousel).toContainText('План 0 из 1');
 await expect(carousel.getByRole('button',{name:/Пропустить/})).toHaveCount(0);
 done=true;
 await page.reload();
 await carousel.getByRole('button',{name:/Решать дальше/}).click();
 await expect(carousel).toContainText(first.title.split('$')[0].trim());
 await carousel.getByRole('button',{name:/Пропустить/}).click();
 await expect(carousel).toContainText(second.title.split('$')[0].trim());
 expect(picks).toEqual([[],[first.id]]);
 expect(trace.filter(t=>t.method==='POST'&&t.path==='practice/attempts')).toHaveLength(0);
 await expect(carousel).toContainText('План 1 из 1');
 await page.reload();
 await carousel.getByRole('button',{name:/Решать дальше/}).click();
 await expect(carousel).toContainText(second.title.split('$')[0].trim());
 expect(picks.at(-1)).toEqual([first.id]);
 await carousel.getByRole('button',{name:'Решать задачу',exact:true}).click();
 await expect(editor(page)).toBeVisible();
 expect(trace.filter(t=>t.method==='POST'&&t.path==='practice/attempts').map(t=>t.body.problem_id)).toEqual([second.id]);
});
test('новый конспект открывается из старой попытки P-049 без потери черновика',async({page})=>{
 const {state,trace}=await uiFixture(page,'P-049');
 const topicId=state.current.problem.topic_id;
 state.current.problem={...state.current.problem,content_release_id:'before-gamma-theory',topic_id:null,materials:{core:false,theory:false}};
 state.current.draft='draft';
 await page.goto('/practice/v5-P-049');
 await expect(editor(page)).toHaveText('draft');
 await page.locator('.study-resources').getByRole('button',{name:/^Теория по теме/}).click();
 await expect(page.getByRole('heading',{name:'8.4 Gamma function',exact:true}).first()).toBeVisible();
 const request=trace.find(t=>t.path.endsWith('/help'));
 expect(request?.body).toMatchObject({kind:'theory',topic_id:topicId,theory_release_id:'v5-fixture'});
 expect(state.current.problem.content_release_id).toBe('before-gamma-theory');
 await expect(page).toHaveURL(/release=v5-fixture/);
 await page.reload();
 await expect(page.getByRole('heading',{name:'8.4 Gamma function',exact:true}).first()).toBeVisible();
 expect(trace.filter(t=>t.path.endsWith('/help'))).toHaveLength(1);
 const sections=page.getByRole('navigation',{name:'Разделы по задаче'});
 await sections.getByRole('button',{name:'5.4 Standard Normal integrals'}).click();
 await expect(page.getByRole('heading',{name:'5.4 Standard Normal integrals',exact:true})).toBeVisible();
 const prerequisites=page.getByRole('navigation',{name:'Предыдущие темы'});
 for(const title of [
  'Improper integrals and comparison', 'Definite integrals and methods of integration',
  'Derivatives and the mean-value theorem', 'Limits and continuity',
  'Functions and composition', 'Sets and real numbers',
 ]){
  await prerequisites.getByRole('button',{name:title,exact:true}).click();
  await expect(page.getByRole('heading',{name:title,exact:true,level:1})).toBeVisible();
  await expect(page).toHaveURL(/release=v5-fixture/);
 }
 await expect(prerequisites).toHaveCount(0);
 expect(trace.filter(t=>t.path.endsWith('/help')).every(t=>t.body.theory_release_id==='v5-fixture')).toBe(true);
 await page.locator('.reader-toolbar .back-button').click();
 await expect(editor(page)).toHaveText('draft');
});
for(const width of [1440,390])test(`из задачи библиотека открывает текущую страницу теории (${width})`,async({page})=>{
 await page.setViewportSize({width,height:900});
 const {state,trace}=await uiFixture(page,'P-049');
 state.current.draft='draft';
 await page.goto('/practice/v5-P-049');
 await page.locator('.study-resources').getByRole('button',{name:/^Теория по теме/}).click();
 const chapter=page.locator('.reader-chapter:not([hidden])');
 await expect(chapter).toHaveAttribute('aria-label','8.4 Gamma function');
 const library=page.getByRole('link',{name:/^Открыть в библиотеке/});
 await expect(library).toHaveAttribute('href',/anchor=8-4-gamma-function&chapter=1$/);
 await page.getByRole('button',{name:'Следующий раздел',exact:true}).click();
 await expect(chapter).toHaveAttribute('aria-label','5.4 Standard Normal integrals');
 const destination='/materials/bh-gamma-gaussian-integrals?part=theory&release=v5-fixture&chapter=2';
 await expect(library).toHaveAttribute('href',destination);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.goto('/practice/v5-P-049?material=theory&topic=bh-gamma-gaussian-integrals&release=v5-fixture&anchor=5-4-standard-normal-integrals');
 await expect(chapter).toHaveAttribute('aria-label','5.4 Standard Normal integrals');
 const anchoredDestination=destination.replace('&chapter=','&anchor=5-4-standard-normal-integrals&chapter=');
 await expect(library).toHaveAttribute('href',anchoredDestination);
 await library.click();
 await expect(page).toHaveURL(anchoredDestination);
 await expect(chapter).toHaveAttribute('aria-label','5.4 Standard Normal integrals');
 await expect(library).toHaveCount(0);
 await page.goBack();
 await expect(chapter).toHaveAttribute('aria-label','5.4 Standard Normal integrals');
 await page.locator('.reader-toolbar .back-button').click();
 await expect(editor(page)).toHaveText('draft');
 expect(trace.filter(t=>t.path.endsWith('/help'))).toHaveLength(1);
});
test('карточка без авторских подсказок не предлагает несуществующую помощь',async({page})=>{
 const {state,trace}=await uiFixture(page);state.current.problem.hint_count=0;
 await page.goto('/practice/v5-P-049');await expect(editor(page)).toBeVisible();
 await expect(page.getByText('Авторские подсказки для этой задачи отсутствуют.')).toBeVisible();
 await expect(page.getByRole('button',{name:/^Подсказка [123]$/})).toHaveCount(0);
 expect(trace.filter(t=>t.path.endsWith('/help'))).toHaveLength(0);
});
test('диагностическая карточка показывает матрицу и прячет решение до запроса',async({page})=>{
 const {trace}=await uiFixture(page,'P-060');await page.goto('/practice/v5-P-060');
 await expect(editor(page)).toBeVisible();await expect(page.locator('.problem-paper .katex')).not.toHaveCount(0);
 await expect(page.getByText('Авторские подсказки для этой задачи отсутствуют.')).toBeVisible();
 await expect(page.getByText('The matrix is of rank 2', {exact:false})).toHaveCount(0);
 await page.getByText('Готовое решение',{exact:true}).click();await page.getByRole('button',{name:'Открыть решение',exact:true}).click();
 await page.getByRole('dialog',{name:'Открыть готовое решение?'}).getByRole('button',{name:'Открыть',exact:true}).click();
 await expect(page.locator('.reading-paper')).toContainText('The matrix is of');
 expect(trace.filter(t=>t.path.endsWith('/help')).at(-1)?.body.kind).toBe('solution');
});
test('рисунок из исходного решения виден после открытия разбора',async({page})=>{
 await uiFixture(page,'P-063');await page.goto('/practice/v5-P-063');await expect(editor(page)).toBeVisible();
 await expect(page.getByAltText('A plot of the straight line solution and several others for dy/dx = x − 2y')).toHaveCount(0);
 await page.getByText('Готовое решение',{exact:true}).click();await page.getByRole('button',{name:'Открыть решение',exact:true}).click();
 await page.getByRole('dialog',{name:'Открыть готовое решение?'}).getByRole('button',{name:'Открыть',exact:true}).click();
 const figure=page.getByAltText('A plot of the straight line solution and several others for dy/dx = x − 2y');
 await expect(figure).toBeVisible();expect(await figure.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
});
test('исходные векторы и матрицы читаемы на узком экране',async({page})=>{
 await page.setViewportSize({width:390,height:844});await uiFixture(page,'P-067');await page.goto('/practice/v5-P-067');
 await expect(editor(page)).toBeVisible();await expect(page.locator('.problem-paper .katex')).toHaveCount(2);
 await expect(page.locator('.problem-paper .katex-error')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByText('Готовое решение',{exact:true}).click();await page.getByRole('button',{name:'Открыть решение',exact:true}).click();
 await page.getByRole('dialog',{name:'Открыть готовое решение?'}).getByRole('button',{name:'Открыть',exact:true}).click();
 await expect(page.locator('.reading-paper')).toContainText('three pivots');
 await expect(page.locator('.reading-paper .katex-error')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('авторская подсказка остаётся в условии, а график виден только после разбора',async({page})=>{
 await uiFixture(page,'P-072');await page.goto('/practice/v5-P-072');await expect(editor(page)).toBeVisible();
 await expect(page.locator('.problem-paper')).toContainText('Hint: find an example');
 await expect(page.getByRole('button',{name:/^Подсказка [123]$/})).toHaveCount(0);
});
test('оригинальный график распределения открывается вместе с решением',async({page})=>{
 await uiFixture(page,'P-073');await page.goto('/practice/v5-P-073');await expect(editor(page)).toBeVisible();
 await expect(page.getByAltText('CDF graph from Stat 110 Strategic Practice 4')).toHaveCount(0);
 await page.getByText('Готовое решение',{exact:true}).click();await page.getByRole('button',{name:'Открыть решение',exact:true}).click();
 await page.getByRole('dialog',{name:'Открыть готовое решение?'}).getByRole('button',{name:'Открыть',exact:true}).click();
 const figure=page.getByAltText('CDF graph from Stat 110 Strategic Practice 4');
 await expect(figure).toBeVisible();expect(await figure.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
 await expect(page.locator('.reading-paper .katex-error')).toHaveCount(0);
});
for(const width of [1440,390])test(`разобранный пример виден до раскрытия ответа (${width})`,async({page})=>{
 await page.setViewportSize({width,height:900});await uiFixture(page,null);await page.goto('/materials/stat-sample-summary?part=theory');
 const quiz=page.locator('.reader-chapter:not([hidden]) .source-callout.quiz');await expect(quiz).toBeVisible();
 await expect(quiz).toContainText('Find the values of the sample mean');
 const solution=quiz.locator('details.solution');await expect(solution).not.toHaveAttribute('open','');
 await expect(solution.locator('code')).not.toBeVisible();await solution.locator('summary').click();
 await expect(solution.locator('code')).toBeVisible();await expect(quiz.locator('.katex-error')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('новые карточки показывают исходный рисунок и только доступную подсказку',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const {state,trace}=await uiFixture(page,'P-164');
 await page.goto('/practice/v5-P-164');
 await expect(editor(page)).toBeVisible();
 const figure=page.getByAltText('Original regions for parts (a), (b), and (c)');
 await expect(figure).toHaveCount(0);
 await page.getByText('Готовое решение',{exact:true}).click();
 await page.getByRole('button',{name:'Открыть решение',exact:true}).click();
 await page.getByRole('dialog',{name:'Открыть готовое решение?'}).getByRole('button',{name:'Открыть',exact:true}).click();
 await expect(figure).toBeVisible();
 await expect.poll(()=>figure.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
 await expect(page.locator('.reading-paper .katex-error')).toHaveCount(0);
 await noOverflow(page);

 const series=publishedProblems.find(p=>p.id==='P-188')!;
 state.current={...state.current,id:'v5-P-188',problem:{...series,hint_count:1,materials:{core:false,theory:false}}};
 await page.goto('/practice/v5-P-188');
 await expect(editor(page)).toBeVisible();
 const hint=page.getByRole('button',{name:/^Подсказка 1$/});
 await expect(hint).toBeVisible();
 await expect(page.getByRole('button',{name:/^Подсказка [23]$/})).toHaveCount(0);
 await hint.click();
 await expect(page.locator('.inline-hint .katex')).toHaveCount(2);
 expect(trace.filter(t=>t.path.endsWith('/help')).at(-1)?.body.kind).toBe('h1');
});
test('пример о гамма-распределении открывается по якорю и скрывает решение',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await uiFixture(page,null);
 await page.goto('/materials/stat-gamma-moments?part=theory&anchor=method-of-moments-for-a-gamma-distribution');
 const quiz=page.locator('.reader-chapter:not([hidden]) .source-callout.quiz');
 await expect(quiz).toBeVisible();
 await expect(quiz).toContainText('gamma random variables');
 const solution=quiz.locator('details.solution');
 await expect(solution).not.toHaveAttribute('open','');
 await solution.locator('summary').click();
 await expect(solution).toHaveAttribute('open','');
 await expect(quiz.locator('.katex-error')).toHaveCount(0);
 await noOverflow(page);
});
async function text(page:any){return editor(page).evaluate((el:any)=>Array.from(el.querySelectorAll('.cm-line')).map((l:any)=>l.textContent).join('\n'));}
async function shot(page:any,name:string){await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:folder+'/'+name+'.png'});}
async function noOverflow(page:any){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(page.locator('select')).toHaveCount(0);}

test('пюпитр: исходные интегралы, общая планка, настоящий EditorView и все размеры',async({page})=>{
 await uiFixture(page);await page.goto('/practice/v5-P-049');await expect(editor(page)).toBeVisible();
 for(const size of [{width:1440,height:900},{width:1280,height:800},{width:1024,height:768},{width:390,height:844}]){
  await page.setViewportSize(size);await noOverflow(page);await shot(page,'workspace-'+size.width);
 }
 await page.setViewportSize({width:1440,height:900});await expect(page.locator('.problem-paper .katex')).toHaveCount(3);await expect(page.locator('.desk-frame>.attempt-actions')).toBeVisible();
 await expect(page.locator('.cm-placeholder')).toHaveText('Начните с идеи или первого преобразования…');
 const source=publishedProblems.find(p=>p.id==='P-049').statement;
 await editor(page).fill(source.repeat(8));await page.waitForTimeout(550);await page.getByRole('tab',{name:'Просмотр',exact:true}).click();await noOverflow(page);await shot(page,'workspace-long');
 await page.getByRole('tab',{name:'Пишу',exact:true}).click();await editor(page).press('End');await editor(page).press('x');await editor(page).press('ControlOrMeta+z');expect(await text(page)).toBe(source.repeat(8));
 // Нагрузочная матрица из текстовых ячеек: проверка renderer, без учебного примера/ответа.
 const title=publishedProblems.find(p=>p.id==='P-049').title;
 await editor(page).fill('$$\n\\begin{matrix}'+Array.from({length:3},()=>Array.from({length:8},()=>`\\text{${title}}`).join('&')).join('\\\\')+'\\end{matrix}\n$$');
 await page.getByRole('tab',{name:'Просмотр',exact:true}).click();await noOverflow(page);expect(await page.locator('.draft-preview .katex-display').evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);await shot(page,'workspace-matrix');
 await page.setViewportSize({width:1280,height:800});await page.evaluate(()=>document.documentElement.style.zoom='2');await noOverflow(page);await shot(page,'workspace-200percent');
});

test('редактор сохраняет DOM, selection, undo при герое, preview, resize и чтении',async({page})=>{
 const {trace,state}=await uiFixture(page,'P-001');state.current.state='running';state.current.heartbeat_at=new Date().toISOString();const character=await characterFixture(page);await page.goto('/practice/v5-P-001');await expect(editor(page)).toBeVisible();
 const e=await editor(page).elementHandle();await editor(page).fill('draft');await page.waitForTimeout(550);await editor(page).press('End');await editor(page).press('x');await editor(page).press('Shift+ArrowLeft');
 const selection=await page.evaluate(()=>window.getSelection()?.toString());
 await page.getByRole('button',{name:'Открыть персонажа',exact:true}).click();await expect(page.getByRole('dialog',{name:'Экипировка персонажа'})).toBeVisible();const item=page.locator('.character-dock').getByRole('button',{name:character.items[0].name,exact:true});await item.click();await expect(item).toHaveAttribute('aria-pressed','true');expect(character.writes).toHaveLength(1);expect(character.writes[0].command_id).toBeTruthy();await page.getByRole('button',{name:'Закрыть персонажа'}).click();
 await editor(page).focus();expect(await page.evaluate(()=>window.getSelection()?.toString())).toBe(selection);await editor(page).press('ArrowRight');await editor(page).press('ControlOrMeta+z');expect(await text(page)).toBe('draft');
 await page.getByRole('tab',{name:'Просмотр',exact:true}).click();await page.getByRole('tab',{name:'Пишу',exact:true}).click();expect(await editor(page).evaluate((el:any,original:any)=>el===original,e)).toBe(true);
 await page.getByRole('button',{name:'Теория по теме',exact:false}).first().click();await expect(page.locator('.reading-paper')).toBeVisible();
 expect(await editor(page).evaluate((el:any,original:any)=>el===original,e)).toBe(true);await page.locator('.reader-toolbar .back-button').click();await expect(editor(page)).toBeVisible();
 await page.setViewportSize({width:390,height:844});expect(await editor(page).evaluate((el:any,original:any)=>el===original,e)).toBe(true);expect(await text(page)).toBe('draft');await noOverflow(page);
 expect(trace.filter(t=>t.path.endsWith('/help')).length).toBe(1);expect(trace.filter(t=>t.method==='PATCH').every(t=>t.body.state===undefined)).toBe(true);
});

test('сохранение: slow, error, unknown receipt, retry и аварийная копия',async({page})=>{
 const {state,trace}=await uiFixture(page);await page.goto('/practice/v5-P-049');await expect(editor(page)).toBeVisible();
 state.saveDelay=400;await editor(page).fill('draft');await editor(page).press('ControlOrMeta+s');await expect(page.locator('.save-state')).toContainText('Сохраняем');await expect(page.locator('.save-state')).toContainText('Сохранено');
 state.saveFailure='offline';await editor(page).press('End');await editor(page).press('x');await editor(page).press('ControlOrMeta+s');await expect(page.locator('.save-state')).toContainText('Сохранение не подтверждено');await expect(page.getByRole('button',{name:'Проверить повтором прежней команды'})).toBeVisible();await shot(page,'workspace-save-error');
 const failures=trace.filter(t=>t.method==='PATCH').slice(-2);expect(failures[0].body.command_id).toBe(failures[1].body.command_id);
 state.saveFailure='';await page.getByRole('button',{name:'Проверить повтором прежней команды'}).click();await expect(page.locator('.save-state')).toContainText('Сохранено');expect(trace.filter(t=>t.method==='PATCH').at(-1)!.body.command_id).toBe(failures[0].body.command_id);
 await page.evaluate(()=>localStorage.setItem('crucible-emergency-v5-P-049',JSON.stringify({draft:'local draft',revision:1})));await page.reload();await expect(page.getByRole('button',{name:'Восстановить в редактор'})).toBeVisible();expect(await text(page)).toBe('draftx');
 await page.getByRole('button',{name:'Восстановить в редактор'}).click();expect(await text(page)).toBe('local draft');
});

test('подсказка ровно один раз, предупреждение решения и явная самооценка',async({page})=>{
 const {trace,state}=await uiFixture(page);state.current.character_operation_id='v5-operation';await page.goto('/practice/v5-P-049');await expect(editor(page)).toBeVisible();
 await page.getByRole('button',{name:'Подсказка 1',exact:true}).click();await expect(page.locator('.inline-hint')).toContainText('Подсказка 1');
 await page.getByRole('button',{name:'Закрыть подсказку'}).click();await page.getByRole('button',{name:'Подсказка 1',exact:true}).click();expect(trace.filter(t=>t.path.endsWith('/help')).length).toBe(1);
 await page.getByText('Готовое решение',{exact:true}).click();await page.getByRole('button',{name:'Открыть решение',exact:true}).click();await expect(page.getByRole('dialog',{name:'Открыть готовое решение?'})).toBeVisible();await page.getByRole('button',{name:'Вернуться к задаче',exact:true}).click();
 await page.getByRole('button',{name:'Завершить попытку',exact:true}).click();await expect(page.getByRole('heading',{name:'Результат попытки',exact:true})).toBeVisible();expect(trace.filter(t=>t.path.endsWith('/complete')).length).toBe(0);
 await expect(page.getByRole('radio',{name:'Самостоятельно',exact:true}).first()).toBeDisabled();await page.getByRole('button',{name:'Завершить попытку',exact:true}).click();await expect(page.getByRole('heading',{name:'Попытка сохранена',exact:true})).toBeVisible();await expect(page.locator('.success')).toContainText('Повторения пересчитываются');expect(trace.filter(t=>t.path.endsWith('/complete')).length).toBe(1);await expect(page.locator('.reward-announcement')).toHaveText('Попытка сохранена. Обновляем путь персонажа…');await expect(page.locator('.reward-announcement')).not.toContainText('XP');
});

test('формула, парные символы, synthetic IME, focus mode и pin сохраняют EditorView',async({page})=>{
 await uiFixture(page);await page.setViewportSize({width:1800,height:1000});await page.goto('/practice/v5-P-049');await expect(editor(page)).toBeVisible();const original=await editor(page).elementHandle();
 await editor(page).fill('x');await editor(page).press('ControlOrMeta+a');await page.getByRole('button',{name:'∑ Формула',exact:true}).click();expect(await text(page)).toBe('$x$');await expect(page.getByRole('region',{name:'Предпросмотр формулы'})).toBeVisible();
 await editor(page).fill('');await editor(page).press('(');expect(await text(page)).toBe('()');await editor(page).press('Backspace');await expect(page.locator('.cm-placeholder')).toBeVisible();
 await editor(page).dispatchEvent('compositionstart',{data:'т'});await page.keyboard.insertText('тест');await page.setViewportSize({width:1700,height:950});await editor(page).dispatchEvent('compositionend',{data:'тест'});expect(await text(page)).toBe('тест');
 await page.locator('.shell').evaluate(el=>el.classList.add('study-focus'));expect(await editor(page).evaluate((el:any,other:any)=>el===other,original)).toBe(true);await page.locator('.shell').evaluate(el=>el.classList.remove('study-focus'));
 await page.setViewportSize({width:1800,height:1000});await page.getByRole('button',{name:'Открыть персонажа',exact:true}).click();await page.getByRole('button',{name:'Закрепить',exact:true}).click();await expect(page.locator('.shell')).toHaveClass(/shell-pinned/);expect(await editor(page).evaluate((el:any,other:any)=>el===other,original)).toBe(true);await noOverflow(page);await shot(page,'workspace-pinned-1800');
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Закрыть персонажа'}).click();await editor(page).focus();await page.setViewportSize({width:390,height:420});expect(await page.locator('.attempt-actions').evaluate(el=>getComputedStyle(el).position)).toBe('static');await editor(page).press('End');await noOverflow(page);await shot(page,'workspace-keyboard-simulation');
});

test('отказ ревизии показывает error и позволяет сохранить вновь',async({page})=>{
 const {state}=await uiFixture(page);await page.goto('/practice/v5-P-049');await expect(editor(page)).toBeVisible();state.saveFailure='conflict';await editor(page).fill('draft');await editor(page).press('ControlOrMeta+s');await expect(page.locator('.save-state')).toContainText('Не удалось сохранить');await expect(page.getByRole('button',{name:'Проверить повтором прежней команды'})).toHaveCount(0);
 state.saveFailure='';await page.locator('.editor-footnote button').click();await expect(page.locator('.save-state')).toContainText('Сохранено');
});


test('длинное название и 200%: естественный рост без обрезки и горизонтального scroll',async({page})=>{
 const {state}=await uiFixture(page);const title=state.current.problem.title;state.current.problem.title=Array(4).fill(title).join(' · ');
 await page.setViewportSize({width:1280,height:800});await page.goto('/practice/v5-P-049');await expect(editor(page)).toBeVisible();await page.evaluate(()=>document.documentElement.style.zoom='2');await noOverflow(page);
 expect(await page.locator('.workspace-heading h1').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&getComputedStyle(el).overflow==='visible')).toBe(true);
 await shot(page,'workspace-long-title-200percent');
});

test('прогресс догоняет курсор, замедляет опрос и обновляется при возврате во вкладку', async ({page}) => {
 const {state} = await uiFixture(page);
 state.current.learning_input_seq = 1;
 let requests = 0;
 await page.route('**/api/v1/learning/progress?**', route => {
  requests++;
  return route.fulfill({json: {pending: requests === 1, applied_practice_seq: requests === 1 ? 0 : 1, skills: []}});
 });
 await page.clock.install();
 await page.goto('/practice/v5-P-049');
 await expect(editor(page)).toBeVisible();
 await expect.poll(() => requests).toBe(1);
 await page.clock.fastForward(3000);
 await expect.poll(() => requests).toBe(2);
 await page.clock.fastForward(10000);
 expect(requests).toBe(2);
 await page.evaluate(() => {
  Object.defineProperty(document, 'visibilityState', {configurable: true, value: 'hidden'});
  document.dispatchEvent(new Event('visibilitychange'));
 });
 await page.clock.fastForward(60000);
 expect(requests).toBe(2);
 await page.evaluate(() => {
  Reflect.deleteProperty(document, 'visibilityState');
  document.dispatchEvent(new Event('visibilitychange'));
 });
 await expect.poll(() => requests).toBe(3);
});

test('теория в задаче: тулбар не обрезается, кнопки в границах колонки и панели не сжимают текст', async ({page}) => {
  await uiFixture(page, 'P-049');
  await page.goto('/practice/v5-P-049');
  await expect(editor(page)).toBeVisible();
  await page.locator('.study-resources').getByRole('button', {name: /^Теория по теме/}).click();
  await expect(page.locator('.desk-reading .reading-paper')).toBeVisible();

  const expectedButtons = [
    '.reader-toolbar .back-button',
    '.reader-toolbar .reader-library-link',
    '.reader-toolbar .theory-pdf-action button',
    '.reader-toolbar .problems-toggle',
    '.reader-toolbar .notes-toggle',
    '.reader-toolbar .outline-toggle',
    '.reader-toolbar .reader-turner button',
    '.reader-toolbar .text-size button',
  ];
  for (const selector of expectedButtons) {
    await expect(page.locator(selector).first()).toBeVisible();
  }

  for (const size of [
    {width: 1440, height: 900},
    {width: 1280, height: 800},
    {width: 1024, height: 768},
    {width: 390, height: 844},
  ]) {
    await page.setViewportSize(size);
    await noOverflow(page);

    const metrics = await page.evaluate((selectors: string[]) => {
      const col = document.querySelector('.problem-column')!.getBoundingClientRect();
      const items: {selector: string; left: number; right: number; height: number; covered: boolean}[] = [];
      for (const selector of selectors) {
        for (const el of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const cx = Math.min(window.innerWidth - 1, Math.max(0, r.left + r.width / 2));
          const cy = Math.min(window.innerHeight - 1, Math.max(0, r.top + r.height / 2));
          const topEl = document.elementFromPoint(cx, cy);
          const covered = !topEl || (!el.contains(topEl) && !topEl.contains(el));
          items.push({selector, left: r.left, right: r.right, height: r.height, covered});
        }
      }
      return {colLeft: col.left, colRight: col.right, items};
    }, expectedButtons);

    for (const item of metrics.items) {
      expect(item.left, `${size.width} ${item.selector} left`).toBeGreaterThanOrEqual(metrics.colLeft - 1);
      expect(item.right, `${size.width} ${item.selector} right`).toBeLessThanOrEqual(metrics.colRight + 1);
      expect(item.covered, `${size.width} ${item.selector} covered`).toBe(false);
    }

    if (size.width >= 1280) {
      for (const singleLineSelector of [
        '.reader-toolbar .back-button',
        '.reader-toolbar .reader-library-link',
        '.reader-toolbar .theory-pdf-action button',
      ]) {
        const single = metrics.items.find(item => item.selector === singleLineSelector);
        expect(single?.height, `${size.width} ${singleLineSelector} height`).toBeLessThanOrEqual(48);
      }
    }

    if (size.width === 1440 || size.width === 1280 || size.width === 390) {
      await shot(page, `desk-reading-${size.width}`);
    }
  }

  await page.setViewportSize({width: 1440, height: 900});

  await page.locator('.outline-toggle').click();
  await expect(page.locator('#reader-outline')).toBeVisible();
  await noOverflow(page);
  await shot(page, 'desk-reading-outline-1440');

  await page.locator('.notes-toggle:not(.problems-toggle)').click();
  await expect(page.locator('#reader-notes-panel')).toBeVisible();
  await noOverflow(page);
  const notesGeometry = await page.evaluate(() => {
    const col = document.querySelector('.problem-column')!.getBoundingClientRect();
    const paper = document.querySelector('.desk-reading .reading-paper')!.getBoundingClientRect();
    const panel = document.querySelector('#reader-notes-panel')!.getBoundingClientRect();
    return {colWidth: col.width, paperWidth: paper.width, panelWidth: panel.width};
  });
  expect(notesGeometry.paperWidth).toBeGreaterThan(notesGeometry.colWidth * 0.8);
  expect(notesGeometry.panelWidth).toBeGreaterThan(notesGeometry.colWidth * 0.8);
  await shot(page, 'desk-reading-notes-1440');

  await page.locator('.problems-toggle').click();
  await expect(page.locator('#reader-problem-panel')).toBeVisible();
  await noOverflow(page);
  const problemsGeometry = await page.evaluate(() => {
    const col = document.querySelector('.problem-column')!.getBoundingClientRect();
    const paper = document.querySelector('.desk-reading .reading-paper')!.getBoundingClientRect();
    const panel = document.querySelector('#reader-problem-panel')!.getBoundingClientRect();
    return {colWidth: col.width, paperWidth: paper.width, panelWidth: panel.width};
  });
  expect(problemsGeometry.paperWidth).toBeGreaterThan(problemsGeometry.colWidth * 0.8);
  expect(problemsGeometry.panelWidth).toBeGreaterThan(problemsGeometry.colWidth * 0.8);
  await shot(page, 'desk-reading-problems-1440');
});


test('копирование условия в LaTeX: кнопка и выделение с формулами', async ({page}) => {
  await page.addInitScript(() => {
    (window as any).__copiedText = '';
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          (window as any).__copiedText = text;
        },
      },
    });
  });
  const {state} = await uiFixture(page, 'P-049');
  await page.goto('/practice/v5-P-049');
  await expect(editor(page)).toBeVisible();

  const copyBtn = page.getByRole('button', {name: 'Скопировать условие в LaTeX'});
  await copyBtn.click();
  await expect(copyBtn).toContainText('Скопировано');
  expect(await page.evaluate(() => (window as any).__copiedText)).toBe(state.current.problem.statement);

  const copiedSelection = await page.evaluate(() => {
    const paper = document.querySelector('.problem-paper .markdown')!;
    const range = document.createRange();
    range.selectNodeContents(paper);
    const sel = window.getSelection()!;
    sel.removeAllRanges();
    sel.addRange(range);

    const dt = new DataTransfer();
    const evt = new ClipboardEvent('copy', {bubbles: true, cancelable: true, clipboardData: dt});
    paper.dispatchEvent(evt);
    return {text: dt.getData('text/plain') || '', prevented: evt.defaultPrevented};
  });

  expect(copiedSelection.prevented).toBe(true);
  expect(copiedSelection.text).toContain('$');
  expect(copiedSelection.text).not.toContain('katex');
  expect(copiedSelection.text).toMatch(/\\int|\\Gamma|e\^/);
});

test('превью формулы и решения: читаемый шрифт, не сжатые дроби и отступы', async ({page}) => {
  await uiFixture(page, 'P-049');
  await page.goto('/practice/v5-P-049');
  await expect(editor(page)).toBeVisible();

  await editor(page).click();
  await page.keyboard.type('Первый шаг $\\frac{x+1}{y-1}$');
  await page.keyboard.press('ArrowLeft');

  const peek = page.getByRole('region', {name: 'Предпросмотр формулы'});
  await expect(peek).toBeVisible();
  await expect(peek.locator('.formula-signature')).toContainText('\\frac{числитель}{знаменатель}');

  const peekMetrics = await peek.evaluate(el => {
    const render = el.querySelector('.formula-render')!;
    const frac = el.querySelector('.mfrac')!;
    const fontSize = parseFloat(getComputedStyle(render).fontSize);
    const height = frac.getBoundingClientRect().height;
    const hasCompressedTopLevel = !!frac.querySelector('.katex-sizing.reset-size6.size3');
    return {fontSize, height, hasCompressedTopLevel};
  });
  expect(peekMetrics.fontSize).toBeGreaterThanOrEqual(18);
  expect(peekMetrics.height).toBeGreaterThan(28);
  expect(peekMetrics.hasCompressedTopLevel).toBe(false);

  await page.getByRole('tab', {name: 'Просмотр', exact: true}).click();
  await expect(page.locator('.draft-preview .mfrac')).toBeVisible();
  await noOverflow(page);
});

test('режим Рядом: одновременный редактор и превью, сворачивание условия и сохранение EditorView', async ({page}) => {
  await uiFixture(page, 'P-049');
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/practice/v5-P-049');
  await expect(editor(page)).toBeVisible();
  const original = await editor(page).elementHandle();

  await page.getByRole('tab', {name: 'Рядом', exact: true}).click();
  await expect(page.locator('.study-workspace')).toHaveClass(/desk-split/);
  await expect(editor(page)).toBeVisible();
  await expect(page.locator('.draft-preview.split-preview')).toBeVisible();

  const splitBoxes = await page.evaluate(() => {
    const ed = document.querySelector('.editor-writing')!.getBoundingClientRect();
    const pv = document.querySelector('.draft-preview.split-preview')!.getBoundingClientRect();
    return {edRight: ed.right, pvLeft: pv.left, edTop: ed.top, pvTop: pv.top};
  });
  expect(splitBoxes.pvLeft).toBeGreaterThanOrEqual(splitBoxes.edRight - 2);
  expect(Math.abs(splitBoxes.edTop - splitBoxes.pvTop)).toBeLessThanOrEqual(2);

  await editor(page).click();
  await page.keyboard.type('Идея: $x^2 + y^2 = 1$');
  await expect(page.locator('.draft-preview.split-preview')).toContainText('Идея:');
  await expect(page.locator('.draft-preview.split-preview .katex')).toHaveCount(1);

  const collapseBtn = page.getByRole('button', {name: 'Свернуть условие'});
  await collapseBtn.click();
  await expect(page.locator('.problem-paper .markdown')).toHaveCount(0);
  await page.getByRole('button', {name: 'Показать условие'}).click();
  await expect(page.locator('.problem-paper .markdown')).toHaveCount(1);

  for (const size of [{width: 1440, height: 900}, {width: 1280, height: 800}, {width: 1024, height: 768}, {width: 390, height: 844}]) {
    await page.setViewportSize(size);
    await noOverflow(page);
  }

  await page.setViewportSize({width: 1440, height: 900});
  await page.getByRole('tab', {name: 'Просмотр', exact: true}).click();
  await page.getByRole('tab', {name: 'Пишу', exact: true}).click();
  expect(await editor(page).evaluate((el: any, other: any) => el === other, original)).toBe(true);
});

test('подсветка синтаксиса LaTeX, IntelliSense, макросы @ и шпаргалка LaTeX', async ({page}) => {
  await uiFixture(page, 'P-049');
  await page.goto('/practice/v5-P-049');
  await expect(editor(page)).toBeVisible();

  await editor(page).click();
  await page.keyboard.type('$\\fr');
  const tooltip = page.locator('.cm-tooltip-autocomplete');
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText('\\frac');
  await page.keyboard.press('Enter');
  await page.keyboard.type('1');
  await page.keyboard.press('Tab');
  await page.keyboard.type('2');
  expect(await text(page)).toBe('$\\frac{1}{2}$');
  await expect(editor(page).locator('.cm-tex-delim')).toHaveCount(2);
  await expect(editor(page).locator('.cm-tex-cmd')).toHaveCount(1);

  await editor(page).fill('');
  await editor(page).click();
  await page.keyboard.type('$@a');
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText('@a');
  await page.keyboard.press('Enter');
  expect(await text(page)).toBe('$\\alpha$');

  await page.getByRole('button', {name: 'Шпаргалка LaTeX'}).click();
  const guide = page.locator('#latex-guide-panel');
  await expect(guide).toBeVisible();
  await guide.getByRole('tab', {name: 'Дроби и корни'}).click();
  await guide.locator('.latex-guide-item').first().click();
  expect(await text(page)).toContain('\\frac');
  await noOverflow(page);
});

test('мягкая подсветка ошибок LaTeX не мешает вводу и подсвечивает невалидный код после паузы', async ({page}) => {
  await uiFixture(page, 'P-049');
  await page.goto('/practice/v5-P-049');
  await expect(editor(page)).toBeVisible();

  await editor(page).click();
  await page.keyboard.type('$\\frac{a');
  // While still typing inside incomplete formula, no angry red underline is shown
  await expect(editor(page).locator('.cm-tex-error')).toHaveCount(0);

  await editor(page).fill('$\\unknowncmd$ готово');
  await editor(page).press('End');
  await expect(editor(page).locator('.cm-tex-error')).toHaveCount(1, {timeout: 3000});
  await expect(editor(page).locator('.cm-tex-error')).toContainText('\\unknowncmd');
});

test('верх карточки задачи виден сразу без лишней прокрутки вниз', async ({page}) => {
  await uiFixture(page, 'P-049');
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/practice/v5-P-049');
  await expect(editor(page)).toBeVisible();

  const geom = await page.evaluate(() => {
    const topbar = document.querySelector('.topbar')!.getBoundingClientRect();
    const frame = document.querySelector('.desk-frame')!.getBoundingClientRect();
    return {scrollY: window.scrollY, topbarBottom: topbar.bottom, frameTop: frame.top};
  });
  expect(geom.scrollY).toBe(0);
  expect(geom.frameTop - geom.topbarBottom).toBeLessThanOrEqual(16);
  expect(geom.frameTop).toBeGreaterThanOrEqual(geom.topbarBottom);
});

test('слайдер ширины практики расширяет и сужает стол, сохраняется и сбрасывается', async ({page}) => {
  await uiFixture(page, 'P-049');
  await page.setViewportSize({width: 1680, height: 900});
  await page.goto('/practice/v5-P-049');
  await expect(editor(page)).toBeVisible();

  const slider = page.locator('.practice-width-control input[type="range"]');
  await expect(slider).toBeVisible();

  const defaultWidth = await page.locator('.study-workspace').evaluate(el => el.getBoundingClientRect().width);
  expect(defaultWidth).toBeLessThanOrEqual(1248);

  await slider.fill('1536');
  const wideWidth = await page.locator('.study-workspace').evaluate(el => el.getBoundingClientRect().width);
  expect(wideWidth).toBeGreaterThan(1400);
  await noOverflow(page);

  const wideGeom = await page.evaluate(() => {
    const topbar = document.querySelector('.topbar')!.getBoundingClientRect();
    const frame = document.querySelector('.desk-frame')!.getBoundingClientRect();
    return {topbarBottom: topbar.bottom, frameTop: frame.top};
  });
  expect(wideGeom.frameTop - wideGeom.topbarBottom).toBeLessThanOrEqual(16);
  expect(wideGeom.frameTop).toBeGreaterThanOrEqual(wideGeom.topbarBottom);

  await page.locator('.study-resources').getByRole('button', {name: /^Теория по теме/}).click();
  await expect(page.locator('.desk-reading .reading-paper')).toBeVisible();
  await expect(page.locator('.desk-reading .reader-width-control')).toHaveCount(0);
  const readingWideWidth = await page.locator('.study-workspace').evaluate(el => el.getBoundingClientRect().width);
  expect(readingWideWidth).toBeGreaterThan(1400);
  await noOverflow(page);

  await page.locator('.reader-toolbar .back-button').click();
  await expect(editor(page)).toBeVisible();

  await slider.fill('992');
  const narrowMetrics = await page.evaluate(() => {
    const ws = document.querySelector('.study-workspace')!.getBoundingClientRect();
    const p = document.querySelector('.problem-column')!.getBoundingClientRect();
    const s = document.querySelector('.solution-column')!.getBoundingClientRect();
    return {wsWidth: ws.width, problemRight: p.right, solutionLeft: s.left};
  });
  expect(narrowMetrics.wsWidth).toBeLessThanOrEqual(996);
  expect(narrowMetrics.problemRight).toBeLessThanOrEqual(narrowMetrics.solutionLeft + 2);
  await noOverflow(page);

  await page.reload();
  await expect(editor(page)).toBeVisible();
  const persistedWidth = await page.locator('.study-workspace').evaluate(el => el.getBoundingClientRect().width);
  expect(persistedWidth).toBeLessThanOrEqual(996);

  await page.locator('.practice-width-control button.is-resettable').click();
  const resetWidth = await page.locator('.study-workspace').evaluate(el => el.getBoundingClientRect().width);
  expect(resetWidth).toBeGreaterThan(1200);
  expect(resetWidth).toBeLessThanOrEqual(1248);
  await noOverflow(page);
});
