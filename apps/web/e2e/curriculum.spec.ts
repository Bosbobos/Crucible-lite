import {execFileSync} from 'node:child_process';
import {test,expect} from '@playwright/test';
import {uiFixture} from './v5-fixture';

const root=new URL('../../../',import.meta.url);
const data=JSON.parse(execFileSync(new URL('scripts/python',root).pathname,
  ['-c',[
    'import json',
    'from scripts.bundle_content import bundle',
    'b = bundle()',
    'print(json.dumps({"topics": {k:b["topics"][k] for k in ("DS-C01","LA-C04","X-C01")}, "extension": [p for p in b["problems"] if p["pool"] == "extension"]}))',
  ].join('\n')],{cwd:root,env:{...process.env,CRUCIBLE_LOCAL_PYTHON:'1'},stdio:['ignore','pipe','ignore']}).toString());

test.beforeEach(async({page})=>{
  await uiFixture(page,null);
  await page.route('**/api/v1/content/catalog**',async route=>{
    const url=new URL(route.request().url());
    const extension=url.searchParams.get('pool')==='extension';
    await route.fulfill({json:{
      content_release_id:'curriculum-test',
      topics:Object.values(data.topics).map((topic:any)=>({
        id:topic.id,title:topic.title,skill_ids:topic.skill_ids,materials:{core:true,theory:true,widget:topic.widget},
      })),
      problems:extension?data.extension.map(({statement,solution,hints,remember,...metadata}:any)=>metadata):[],
    }});
  });
  await page.route('**/api/v1/content/topics/**',async route=>{
    const [id,section]=new URL(route.request().url()).pathname.split('/').slice(-2);
    const topic=data.topics[id];
    await route.fulfill({json:{id,title:topic.title,text:topic[section],section,widget:topic.widget,content_release_id:'curriculum-test'}});
  });
});

test('ядро открывает полную теорию, вопросы видны, ответы раскрываются отдельно',async({page})=>{
  await page.goto('/materials/DS-C01');
  const active=page.locator('.reader-chapter:not([hidden])');
  await expect(active.getByText('Задача для начала',{exact:false})).toBeVisible();
  const check=page.getByRole('button',{name:/Самопроверка/,exact:false});
  if(!await check.first().isVisible())await page.getByRole('button',{name:'Содержание',exact:true}).click();
  await page.getByRole('navigation',{name:'Разделы теории'}).getByRole('button',{name:'Самопроверка'}).click();
  await expect(active.locator('.source-callout.quiz')).toHaveCount(3);
  await expect(active.getByText('Eight people are assigned',{exact:false})).toBeVisible();
  const exercise=active.locator('.source-callout.quiz').first();
  await expect(exercise.getByText('Encode each assignment',{exact:false})).toBeHidden();
  await exercise.getByText('Ответ',{exact:true}).click();
  await expect(exercise.getByText('Encode each assignment',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Предыдущий раздел',exact:true}).click();
  await active.getByRole('link',{name:'Открыть полную теорию'}).click();
  await expect(page).toHaveURL(/material=theory/);
});

test('лаборатория SVD работает с клавиатуры и показывает прямоугольную матрицу',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/materials/LA-C04?part=core&view=lab');
  await expect(page.getByRole('heading',{name:'Знак собственного значения и сингулярное значение'})).toBeVisible();
  await page.getByText('с нулевой строкой',{exact:false}).click();
  const slider=page.getByRole('slider');
  await slider.press('Home');
  await page.getByRole('button',{name:'Проверить прогноз'}).click();
  const output=page.getByRole('definition').allTextContents();
  expect((await output).some(value=>value==='1')).toBe(true);
  await page.getByText('Полное разложение',{exact:true}).scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('расширение загружается только при явном открытии банка C',async({page})=>{
  const reads:string[]=[];
  page.on('request',request=>reads.push(request.url()));
  await page.route('**/api/v1/content/problems/P-210?**',async route=>{
    const url=new URL(route.request().url());
    expect(url.searchParams.get('pool')).toBe('extension');
    const {statement}=data.extension.find((problem:any)=>problem.id==='P-210');
    await route.fulfill({json:{statement}});
  });
  await page.goto('/materials');
  const switcher=page.getByText('Продвинутые задачи · уровень C',{exact:true});
  await expect(switcher).toBeVisible();
  expect(reads.some(url=>url.includes('pool=extension'))).toBe(false);
  await switcher.click();
  await page.getByRole('button',{name:'Посмотреть задачу P-210',exact:true}).click();
  await expect(page.getByRole('dialog').getByText('Use d’Alembert’s formula',{exact:false})).toBeVisible();
});
