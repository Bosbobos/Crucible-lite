import {expect,test} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {characterFixture,uiFixture} from './v5-fixture';

const evidence=new URL('../../../.private/evidence/ui-v7/',import.meta.url).pathname;
mkdirSync(evidence,{recursive:true});
const sizes=[{width:1440,height:1007},{width:1280,height:800},{width:1024,height:768},{width:390,height:844}];

test('единый рабочий лист повторяет расположение элементов референса',async({page})=>{
 await uiFixture(page);
 await page.goto('/practice/v5-P-049');
 await expect(page.getByRole('textbox',{name:'Черновик решения'})).toBeVisible();
 for(const size of sizes){
  await page.setViewportSize(size);
  await page.evaluate(()=>document.fonts.ready);
  const layout=await page.evaluate(()=>{
   const box=(selector:string)=>document.querySelector(selector)!.getBoundingClientRect().toJSON();
   return {
    frame:box('.desk-frame'),header:box('.workspace-heading'),condition:box('.problem-column'),
    editor:box('.solution-column'),footer:box('.attempt-actions'),tools:box('.editor-footnote'),
    navigation:box('.desk-topbar-nav'),overflow:document.documentElement.scrollWidth>innerWidth,
   };
  });
  expect(layout.overflow).toBe(false);
  expect(layout.navigation.bottom).toBeLessThan(layout.frame.top);
  expect(layout.header.top-layout.frame.top).toBeCloseTo(1);
  expect(layout.condition.top-layout.header.bottom).toBeCloseTo(0);
  expect(layout.tools.bottom).toBeLessThanOrEqual(layout.footer.top);
  expect(layout.editor.bottom-layout.footer.top).toBeCloseTo(0);
  expect(layout.frame.bottom-layout.footer.bottom).toBeCloseTo(1);
  if(size.width>=1280){
   expect(layout.frame.width).toBeLessThanOrEqual(1248);
   expect(layout.condition.right-layout.editor.left).toBeCloseTo(0);
   expect(layout.condition.width/(layout.frame.width-2)).toBeCloseTo(.38,3);
  }else{
   expect(layout.editor.top-layout.condition.bottom).toBeGreaterThanOrEqual(0);
   expect(layout.editor.width-layout.condition.width).toBeCloseTo(0);
  }
  await page.screenshot({path:evidence+'workspace-'+size.width+'.png'});
 }
});

test('замок совпадает с разделителем и не занимает место в редакторе',async({page})=>{
 await page.setViewportSize(sizes[0]);
 await uiFixture(page,'P-001');
 await page.goto('/practice/v5-P-001');
 const mark=page.locator('.desk-joint');
 await expect(mark).toBeVisible();
 const bounds=await page.evaluate(()=>{
  const box=(selector:string)=>document.querySelector(selector)!.getBoundingClientRect();
  return {
   x:box('.desk-joint').x+52,y:box('.desk-joint').y+14,
   divider:(box('.problem-column').right+box('.solution-column').left)/2,header:box('.workspace-heading').bottom,
  };
 });
 expect(Math.abs(bounds.divider-bounds.x)).toBeLessThanOrEqual(1);
 expect(Math.abs(bounds.header-bounds.y)).toBeLessThanOrEqual(1);
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:evidence+'workspace-joint.png'});
 await page.setViewportSize(sizes[3]);
 await expect(mark).toBeHidden();
});

test('CodeMirror сохраняет композицию Chromium, undo/redo и прокрутку при resize и экипировке',async({page,context})=>{
 const {state}=await uiFixture(page,'P-049');
 state.current.draft='draft';
 await characterFixture(page);
 await page.setViewportSize(sizes[0]);
 await page.goto('/practice/v5-P-049');
 const editor=page.getByRole('textbox',{name:'Черновик решения'});
 await expect(editor).toBeVisible();
 const instance=await editor.elementHandle();
 await expect(editor).toHaveText('draft');
 await editor.press('End');
 await editor.evaluate(el=>el.addEventListener('compositionstart',e=>{el.dataset.trustedComposition=String(e.isTrusted);},{once:true}));
 const cdp=await context.newCDPSession(page);
 await cdp.send('Input.imeSetComposition',{text:'かな',selectionStart:2,selectionEnd:2});
 await page.setViewportSize(sizes[1]);
 await cdp.send('Input.insertText',{text:'かな'});
 await expect(editor).toHaveAttribute('data-trusted-composition','true');
 await expect(editor).toHaveText('draftかな');
 await editor.press('ControlOrMeta+z');
 await expect(editor).toHaveText('draft');
 const before=await page.evaluate(()=>scrollY);
 const open=page.getByRole('button',{name:'Открыть персонажа',exact:true});
 await open.press('Enter');
 const dock=page.getByRole('dialog',{name:'Экипировка персонажа'});
 const item=dock.locator('.item-toggle').first();
 await item.click();
 await expect(item).toHaveAttribute('aria-pressed','true');
 await dock.getByRole('button',{name:'Закрыть персонажа'}).press('Enter');
 await expect(open).toBeFocused();
 expect(await page.evaluate(()=>scrollY)).toBe(before);
 await editor.focus();
 await editor.press('ControlOrMeta+Shift+z');
 await expect(editor).toHaveText('draftかな');
 expect(await editor.evaluate((element,original)=>element===original,instance)).toBe(true);
 await editor.press('ControlOrMeta+s');
 await expect(page.locator('.save-state')).toHaveText(/Сохранено/);
 expect(state.current.draft).toBe('draftかな');
 await page.screenshot({path:evidence+'workspace-ime-resize.png'});
});
