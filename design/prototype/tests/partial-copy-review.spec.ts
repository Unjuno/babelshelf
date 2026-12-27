import {expect,test} from '@playwright/test';

async function openAnswer(page:import('@playwright/test').Page,status:string){
 await page.goto('/');await expect(page.getByRole('textbox',{name:'Message',exact:true})).toBeVisible();
 await page.evaluate(status=>new Promise<void>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('settings','readwrite');tx.objectStore('settings').put({schema:1,revision:1,turns:[{id:'partial-fixture',user:'Compare the reviews',answer:'One review is on Monday.',status}],compaction:null},'ui-v1-dialogue');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};}),status);
 await page.reload();
 await expect(page.locator('.sent-message')).toContainText(status);
 await page.getByRole('button',{name:'Save note',exact:true}).click();
 return page.getByRole('dialog',{name:'New file'});
}

for(const [status,notice] of [
 ['Sources disagree · review the excerpts','Sources disagree. This copy does not include verified citations.'],
 ['Not enough evidence','Not enough evidence. This copy does not include verified citations.']
]){
 test('answer copy review preserves the evidence warning: '+status,async({page})=>{
  const dialog=await openAnswer(page,status);
  await expect(dialog.getByText(notice,{exact:true})).toBeVisible();
  await expect(dialog.getByRole('textbox',{name:'File content'})).toHaveValue('One review is on Monday.');
 });
}

test('saving a partial answer identifies it during review',async({page})=>{
 const dialog=await openAnswer(page,'Partial · incomplete inspection');
 await expect(dialog.getByText('Partial answer',{exact:true})).toBeVisible();
 await expect(dialog.getByRole('textbox',{name:'File content'})).toHaveValue('One review is on Monday.');
 await dialog.getByRole('textbox',{name:'File name'}).fill('Partial review');await dialog.getByRole('button',{name:'Save',exact:true}).click();
 await page.locator('.dialogue-copy-origin > summary').click();await expect(page.getByText('Source answer · partial',{exact:true})).toBeVisible();
 await page.reload();
 await expect.poll(()=>page.evaluate(async()=>{const {KnowledgeStore}=await import('/src/knowledge-store.ts');const store=new KnowledgeStore();try{const note=(await store.all()).find((item:any)=>item.revisions.at(-1).path==='Inbox/Partial review.md');return note?.dialogueCopyCoverage??null;}finally{store.close();}})).toBe('partial');
});

test('a complete answer is not labelled partial during review',async({page})=>{
 await page.goto('/');await expect(page.getByRole('textbox',{name:'Message',exact:true})).toBeVisible();
 await page.evaluate(()=>new Promise<void>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('settings','readwrite');tx.objectStore('settings').put({schema:1,revision:1,turns:[{id:'complete-fixture',user:'What is the time?',answer:'Monday at ten.'}],compaction:null},'ui-v1-dialogue');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};}));
 await page.reload();await expect(page.locator('.sent-message')).toContainText('Monday at ten.');await page.getByRole('button',{name:'Save note',exact:true}).click();
 await expect(page.getByRole('dialog',{name:'New file'}).getByText('Partial answer',{exact:true})).toHaveCount(0);
});
