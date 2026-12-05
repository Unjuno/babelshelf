import {expect,test} from '@playwright/test';

async function navigateToMemory(page:any){
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Memory',exact:true}).click();
}

test('folder creation and rename commit through the Memory workflow and survive reload',async({page})=>{
 test.setTimeout(45_000);
 await page.goto('/');await navigateToMemory(page);await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 await page.getByRole('button',{name:'New file',exact:true}).click();
 const create=page.getByRole('dialog');
 await create.getByRole('tab',{name:'Folder',exact:true}).click();
 await create.getByRole('textbox',{name:'Folder name'}).fill('QA Rename');
 await create.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('navigation',{name:'Memory path'}).getByRole('button',{name:'Inbox',exact:true}).click();
 await expect(page.getByRole('button',{name:'Open QA Rename',exact:true})).toBeVisible();

 await page.reload();await navigateToMemory(page);await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 await expect(page.getByRole('button',{name:'Open QA Rename',exact:true})).toBeVisible();

 await page.getByRole('button',{name:'Actions for QA Rename',exact:true}).click();
 await page.getByRole('button',{name:'Rename',exact:true}).click();
 await page.getByRole('textbox',{name:'Folder name'}).fill('QA Renamed');
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.getByRole('button',{name:'Open QA Renamed',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Open QA Rename',exact:true})).toHaveCount(0);

 await page.reload();await navigateToMemory(page);await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 await expect(page.getByRole('button',{name:'Open QA Renamed',exact:true})).toBeVisible();
});
