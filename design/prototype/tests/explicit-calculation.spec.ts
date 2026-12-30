import {expect,test} from '@playwright/test';
import {prepareOfflineShell} from './pwa-offline-setup.ts';

test('explicit calculator wording keeps parentheses offline without a model',async({page,context})=>{
 await page.goto('/');await prepareOfflineShell(page);
 await context.setOffline(true);await page.reload();
 for(const [question,expression,result,expectedAnswer] of [
  ['Use the calculator to work out (84 + 16) / 5, and give just the result.','(84 + 16) / 5',20,undefined],
  ['🧮 Calculate 3 + 4 & answer with the number only','3 + 4',7,'7'],
  ['Please compute (6 + 4) / 2, return only the answer.','(6 + 4) / 2',5,undefined],
  ['Evaluate −2 × (3 + 4).','−2 × (3 + 4)',-14,undefined],
  ['2+2は？','2+2',4,undefined],
  ['3+3は？','3+3',6,undefined],
 ] as const){
  await page.getByRole('textbox',{name:'Message',exact:true}).fill(question);
  await page.getByRole('button',{name:'Send',exact:true}).click();
  const row=page.locator('.sent-message').last();
  await expect(row).toContainText(expectedAnswer??expression+' = '+result);
  await expect(row.getByText('Calculated',{exact:true})).toBeVisible();
  await row.getByRole('button',{name:'View activity',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Activity',exact:true});
  await expect(dialog.locator('details.activity-entry')).toHaveCount(1);
  const activity=dialog.locator('details.activity-entry').first();await activity.locator(':scope > summary').click();const technical=activity.locator('details.activity-technical-details');await technical.locator(':scope > summary').click();
  const receipt=(await technical.locator('pre').allTextContents()).map(text=>JSON.parse(text));
  expect(receipt.some(value=>value.expression===expression&&value.package==='math.calculate')).toBe(true);
  expect(receipt.some(value=>Array.isArray(value)&&value[0]?.expression===expression&&value[0]?.result===String(result)&&value[0]?.precision==='decimal'&&value[0]?.rounded===false)).toBe(true);
  await dialog.getByRole('button',{name:'Close',exact:true}).click();
 }
 for(const [question,result] of [['0.1 + 0.2','0.3'],['1 / 3','≈ 0.333333333333333333']] as const){
  await page.getByRole('textbox',{name:'Message',exact:true}).fill(question);await page.getByRole('button',{name:'Send',exact:true}).click();
  await expect(page.locator('.sent-message').last().locator('.reply-text')).toContainText(result);
 }
 await page.getByRole('textbox',{name:'Message',exact:true}).fill('1 / 0');await page.getByRole('button',{name:'Send',exact:true}).click();
 const failed=page.locator('.sent-message').last();await expect(failed).toContainText('Cannot divide by zero');await expect(failed.locator('.reply-text')).toHaveCount(0);
 await expect(page.getByRole('textbox',{name:'Message',exact:true})).toHaveValue('1 / 0');
});

test('an English arithmetic question completes offline from Schedule and sends the numeric result',async({page,context})=>{
 const prompt='What is 3 + 3? Reply with only the number.';
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const navigate=async(name:string)=>{
  await button('Input').click();
  await page.getByRole('menuitem',{name,exact:true}).click();
 };
 await page.goto('/');
 await prepareOfflineShell(page);
 await context.setOffline(true);
 await page.reload();
 await navigate('Schedule');
 await button('New schedule').click();
 await page.getByRole('textbox',{name:'Schedule prompt',exact:true}).fill(prompt);
 await page.getByRole('dialog').getByRole('button',{name:'Save',exact:true}).click();

 const row=page.locator('.schedule-row').filter({hasText:prompt});
 await row.getByRole('button',{name:/Schedule actions/}).click();
 await button('Run now').click();
 await expect(row).toContainText('Completed');
 const actions=page.getByRole('dialog',{name:'Schedule'});
 if(await actions.isVisible())await actions.getByRole('button',{name:'Close',exact:true}).click();
 await button('Input').click();
 await button('Input').click();
 await navigate('Notifications');
 await page.getByRole('button',{name:/^Succeeded · What is 3 \+ 3\?/}).click();
 await expect(page.getByRole('dialog').getByText('6',{exact:true})).toBeVisible();
});
