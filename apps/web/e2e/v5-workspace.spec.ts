import {test,expect} from '@playwright/test';
import {uiFixture,publishedProblems,characterFixture} from './v5-fixture';
import {mkdirSync} from 'node:fs';
const folder=new URL('../../../.private/evidence/ui-v5',import.meta.url).pathname;mkdirSync(folder,{recursive:true});
const editor=(page:any)=>page.getByRole('textbox',{name:'Черновик решения'});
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
 await page.getByText('Разбор решения',{exact:true}).click();await page.getByRole('button',{name:'Открыть решение',exact:true}).click();await expect(page.getByRole('dialog',{name:'Открыть готовое решение?'})).toBeVisible();await page.getByRole('button',{name:'Вернуться к задаче',exact:true}).click();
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
