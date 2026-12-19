import {test, expect} from '@playwright/test';

test('Вход не загружает учебные модули, «Сегодня» не ждёт каталог, прогресс и вопросы', async ({page})=>{
  const scripts:string[]=[];
  const errors:string[]=[];
  const delayed=new Set<string>();
  let resume!:()=>void;
  const gate=new Promise<void>(resolve=>{resume=resolve;});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(request.resourceType()==='script')scripts.push(request.url());});
  await page.route('**/api/**',async route=>{
    const url=new URL(route.request().url()).pathname;
    const respond=(json:unknown,status=200)=>route.fulfill({status,json});
    if(url.endsWith('/auth/session'))return respond({},401);
    if(url.endsWith('/auth/login'))return respond({csrf:'test'});
    if(url.endsWith('/practice/current'))return respond({attempt:null,learning_input_seq:0});
    if(url.endsWith('/practice/attempts'))return respond({attempts:[]});
    if(url.endsWith('/learning/today'))return respond({plan:null,catalog_available:false,settings:{timezone:'Europe/Moscow'}});
    if(/\/(catalog|progress|review-queue)$/.test(url)&&url.startsWith('/api/v1/')){
      delayed.add(url);
      await gate;
    }
    return respond({},503);
  });
  await page.goto('/');
  await expect(page.locator('.login-screen')).toBeVisible();
  expect(scripts.some(url=>/vendor-(katex|markdown)|\/main[-.]/.test(url))).toBe(false);
  await page.locator('.login-field input').fill('test');
  await page.locator('.login-primary').click();
  try{
    await expect.poll(()=>delayed.size).toBe(3);
    await expect(page.getByText('План недоступен. Задачу можно выбрать в материалах.')).toBeVisible();
    await page.evaluate(()=>window.dispatchEvent(new Event('vite:preloadError')));
    await expect(page.locator('#module-warning')).toBeVisible();
    await expect(page.locator('.today-v8')).toBeVisible();
    expect(errors).toEqual([]);
  }finally{resume();}
});
