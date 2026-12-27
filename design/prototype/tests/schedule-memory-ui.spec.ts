import {expect,test} from '@playwright/test';

async function navigate(page:any,destination:string){
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:destination,exact:true}).click();
}

test('audit: blank schedule prompt is identified at the field and remains editable',async({page})=>{
 await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 const prompt=page.getByRole('textbox',{name:'Schedule prompt'});
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(prompt).toHaveAttribute('aria-invalid','true');
 await expect(page.locator('#schedule-prompt-error')).toBeVisible();await expect(prompt).toBeFocused();
 await prompt.fill('Keep this prompt');await expect(prompt).toHaveAttribute('aria-invalid','false');
});

test('audit: permanent deletion requires confirmation and survives reload',async({page})=>{
 test.setTimeout(60_000);
 await page.goto('/');await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 for(const name of ['Purge first','Purge second']){
  await page.getByRole('button',{name:'New file'}).click();await page.getByRole('textbox',{name:'File name'}).fill(name);await page.getByRole('textbox',{name:'New file content'}).fill('Disposable test data');await page.getByRole('dialog',{name:'New file'}).getByRole('button',{name:'Save',exact:true}).click();
  await page.getByRole('button',{name:'File actions',exact:true}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 }
 await page.getByRole('button',{name:'Open Trash'}).click();const trash=page.getByRole('dialog',{name:'Trash'});
 await trash.getByRole('button',{name:'Delete permanently Inbox/Purge first.md',exact:true}).click();await expect(trash).toContainText('This cannot be undone');await trash.getByRole('button',{name:'Cancel',exact:true}).click();
 await expect(trash.getByRole('button',{name:'Restore Inbox/Purge first.md',exact:true})).toBeVisible();
 await trash.getByRole('button',{name:'Delete permanently Inbox/Purge first.md',exact:true}).click();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash.getByRole('button',{name:'Restore Inbox/Purge first.md',exact:true})).toHaveCount(0);await expect(trash).toContainText('Purge second');
 await trash.getByRole('button',{name:'Empty Trash',exact:true}).click();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();await expect(trash).toContainText('Trash is empty');
 await page.reload();await navigate(page,'Memory');await page.getByRole('button',{name:'Open Trash'}).click();await expect(page.getByRole('dialog',{name:'Trash'})).toContainText('Trash is empty');
});

test('permanent deletion can explicitly remove source links from conversation history',async({page})=>{
 test.setTimeout(45_000);
 await page.goto('/');await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 await page.getByRole('button',{name:'New file'}).click();await page.getByRole('textbox',{name:'File name'}).fill('Conversation linked');await page.getByRole('textbox',{name:'New file content'}).fill('Keep this conversation text.');await page.getByRole('dialog',{name:'New file'}).getByRole('button',{name:'Save',exact:true}).click();
 const source=await page.evaluate(async()=>new Promise<any>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('notes','readonly'),query=tx.objectStore('notes').getAll();query.onsuccess=()=>resolve(query.result.find((note:any)=>note.revisions?.at(-1)?.path==='Inbox/Conversation linked.md'));query.onerror=()=>reject(query.error);};}));
 await page.evaluate((note:any)=>new Promise<void>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('settings','readwrite');tx.objectStore('settings').put({schema:1,revision:1,turns:[{id:'linked-turn',user:'What does this source say?',answer:'Keep this conversation text.',refs:[{noteId:note.id,revision:1,start:0,end:'Keep this conversation text.'.length,quote:'Keep this conversation text.'}],attachments:[{id:note.id,name:'Conversation linked.md',kind:'text',status:'Ready'}]}],compaction:null,currentFile:{noteId:note.id,revision:1}},'ui-v1-dialogue');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};}),source);await page.reload();await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();await page.getByRole('button',{name:'Open Conversation linked.md',exact:true}).click();
 await page.getByRole('button',{name:'File actions',exact:true}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 await page.getByRole('button',{name:'Open Trash'}).click();const trash=page.getByRole('dialog',{name:'Trash'});await trash.getByRole('button',{name:'Empty Trash',exact:true}).click();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash.getByRole('status')).toContainText('1 referenced entry was kept in Trash');await expect(trash.getByRole('list',{name:'Trash retention references'})).toContainText('Current conversation');await expect(trash).toContainText('select the items again and check “Also remove selected files from conversation history and delete linked activity records, including schedule runs and notifications. Message text and unrelated activity remain.”');
 await trash.getByRole('button',{name:'Delete permanently Inbox/Conversation linked.md',exact:true}).click();
 await trash.getByLabel('Also remove selected files from conversation history and delete linked activity records, including schedule runs and notifications. Message text and unrelated activity remain.').check();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash).toContainText('3 conversation links removed');await expect(trash.getByRole('button',{name:/Restore Inbox\/Conversation linked\.md/})).toHaveCount(0);
 const dialogue=await page.evaluate(async()=>new Promise<any>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('settings','readonly'),query=tx.objectStore('settings').get('ui-v1-dialogue');query.onsuccess=()=>resolve(query.result);query.onerror=()=>reject(query.error);};}));
 expect(dialogue.currentFile).toBeUndefined();expect(dialogue.turns[0].refs).toEqual([]);expect(dialogue.turns[0].attachments).toEqual([]);expect(dialogue.turns[0].user).toBe('What does this source say?');expect(dialogue.turns[0].status).toBe('Source links removed after permanent deletion');
});

test('Empty Trash purges independent entries and clearly leaves referenced entries',async({page})=>{
 test.setTimeout(60_000);
 await page.goto('/');await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 for(const name of ['Referenced entry','Independent entry']){
  await page.getByRole('button',{name:'New file'}).click();await page.getByRole('textbox',{name:'File name'}).fill(name);await page.getByRole('textbox',{name:'New file content'}).fill('Disposable test data');await page.getByRole('dialog',{name:'New file'}).getByRole('button',{name:'Save',exact:true}).click();
  await page.getByRole('button',{name:'File actions',exact:true}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 }
 await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1',1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});const note=await new Promise<any>((resolve,reject)=>{const tx=db.transaction('notes','readonly'),request=tx.objectStore('notes').getAll();request.onsuccess=()=>resolve(request.result.find((row:any)=>row.revisions?.at(-1)?.path==='Inbox/Referenced entry.md'));request.onerror=()=>reject(request.error);});if(!note)throw Error('Test note was not stored');await new Promise<void>((resolve,reject)=>{const tx=db.transaction('runs','readwrite');tx.objectStore('runs').put({noteId:note.id},'qa-reference');tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});db.close();});
 await page.getByRole('button',{name:'Open Trash'}).click();const trash=page.getByRole('dialog',{name:'Trash'});await trash.getByRole('button',{name:'Empty Trash',exact:true}).click();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash.getByRole('status')).toContainText('1 referenced entry was kept in Trash to preserve linked data');
 await expect(trash.getByRole('list',{name:'Trash retention references'})).toContainText('Referenced by: Local activity data');
 await expect(trash.getByRole('button',{name:'Restore Inbox/Referenced entry.md',exact:true})).toBeVisible();await expect(trash.getByRole('button',{name:'Restore Inbox/Independent entry.md',exact:true})).toHaveCount(0);
});

test('permanent deletion can explicitly remove only the linked local activity receipt',async({page})=>{
 test.setTimeout(45_000);
 await page.goto('/');await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 await page.getByRole('button',{name:'New file'}).click();await page.getByRole('textbox',{name:'File name'}).fill('Activity linked');await page.getByRole('textbox',{name:'New file content'}).fill('Disposable test data');await page.getByRole('dialog',{name:'New file'}).getByRole('button',{name:'Save',exact:true}).click();
 await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1',1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});const note=await new Promise<any>((resolve,reject)=>{const tx=db.transaction('notes','readonly'),request=tx.objectStore('notes').getAll();request.onsuccess=()=>resolve(request.result.find((row:any)=>row.revisions?.at(-1)?.path==='Inbox/Activity linked.md'));request.onerror=()=>reject(request.error);});if(!note)throw Error('Test note was not stored');const activity={schema:1,id:'activity-linked-to-test-note',tool:'model.test',input:{source:{noteId:note.id}},startedAt:new Date().toISOString(),finishedAt:new Date().toISOString(),status:'succeeded',output:{source:{noteId:note.id}}};const receipt={schema:1,type:'media-processing',activity};await new Promise<void>((resolve,reject)=>{const tx=db.transaction('runs','readwrite');tx.objectStore('runs').put(receipt,'ui-v1-processing-'+activity.id);tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});db.close();});
 await page.getByRole('button',{name:'File actions',exact:true}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 await page.getByRole('button',{name:'Open Trash'}).click();const trash=page.getByRole('dialog',{name:'Trash'});await trash.getByRole('button',{name:'Delete permanently Inbox/Activity linked.md',exact:true}).click();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash.getByRole('list',{name:'Trash retention references'})).toContainText('Referenced by: Current conversation, Local activity data');await trash.getByRole('button',{name:'Delete permanently Inbox/Activity linked.md',exact:true}).click();await trash.getByLabel('Also remove selected files from conversation history and delete linked activity records, including schedule runs and notifications. Message text and unrelated activity remain.').check();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash.getByRole('status')).toContainText('1 linked activity entry removed.');await expect(trash.getByText('Trash is empty')).toBeVisible();
});

test('Empty Trash breaks a mutual citation cycle between two trashed files',async({page})=>{
 test.setTimeout(45_000);
 await page.goto('/');await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox'}).click();
 for(const [index,name] of ['Cycle one','Cycle two'].entries()){
  if(index){await page.getByRole('navigation',{name:'Memory path'}).getByRole('button',{name:'Inbox',exact:true}).click();}
  await page.getByRole('button',{name:'New file'}).click();await page.getByRole('textbox',{name:'File name'}).fill(name);await page.getByRole('textbox',{name:'New file content'}).fill(name);await page.getByRole('dialog',{name:'New file'}).getByRole('button',{name:'Save',exact:true}).click();
 }
 await page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1',1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
  const notes=await new Promise<any[]>((resolve,reject)=>{const tx=db.transaction('notes','readonly'),request=tx.objectStore('notes').getAll();request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
  const first=notes.find(note=>note.revisions?.at(-1)?.path==='Inbox/Cycle one.md'),second=notes.find(note=>note.revisions?.at(-1)?.path==='Inbox/Cycle two.md');
  if(!first||!second)throw Error('Cycle test notes were not stored');
  first.sources=[{noteId:second.id,revision:second.revisions.length,start:0,end:9,quote:'Cycle two'}];second.sources=[{noteId:first.id,revision:first.revisions.length,start:0,end:9,quote:'Cycle one'}];
  await new Promise<void>((resolve,reject)=>{const tx=db.transaction('notes','readwrite');tx.objectStore('notes').put(first);tx.objectStore('notes').put(second);tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});db.close();
  const settingsDb=await new Promise<IDBDatabase>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1',1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
  await new Promise<void>((resolve,reject)=>{const tx=settingsDb.transaction('settings','readwrite');tx.objectStore('settings').put({schema:1,revision:1,turns:[{id:'cycle-turn',user:'Read both cycle files',answer:'They cite each other.',refs:[{noteId:first.id,revision:1,start:0,end:9,quote:'Cycle one'},{noteId:second.id,revision:1,start:0,end:9,quote:'Cycle two'}],attachments:[{id:first.id,name:'Cycle one.md',kind:'text',status:'Ready'},{id:second.id,name:'Cycle two.md',kind:'text',status:'Ready'}]}],compaction:null,currentFile:{noteId:first.id,revision:1}},'ui-v1-dialogue');tx.oncomplete=()=>{settingsDb.close();resolve();};tx.onabort=()=>reject(tx.error);});
 });
 await page.reload();await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 for(const name of ['Cycle one','Cycle two']){
  if(name==='Cycle two')await page.getByRole('navigation',{name:'Memory path'}).getByRole('button',{name:'Inbox',exact:true}).click();await page.getByRole('button',{name:`Open ${name}.md`,exact:true}).click();
  await page.getByRole('button',{name:'File actions',exact:true}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 }
 await page.getByRole('button',{name:'Open Trash'}).click();const trash=page.getByRole('dialog',{name:'Trash'});
 await trash.getByRole('button',{name:'Delete permanently Inbox/Cycle one.md',exact:true}).click();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash.getByRole('status')).toContainText('1 referenced entry was kept in Trash');await expect(trash.getByRole('list',{name:'Trash retention references'})).toContainText('Another Trash entry');await expect(trash.getByRole('list',{name:'Trash retention references'})).toContainText('Current conversation');
 await trash.getByRole('button',{name:'Empty Trash',exact:true}).click();await trash.getByLabel('Also remove selected files from conversation history and delete linked activity records, including schedule runs and notifications. Message text and unrelated activity remain.').check();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();await expect(trash).toContainText('Trash is empty');
 const dialogue=await page.evaluate(async()=>new Promise<any>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('settings','readonly'),query=tx.objectStore('settings').get('ui-v1-dialogue');query.onsuccess=()=>resolve(query.result);query.onerror=()=>reject(query.error);};}));
 expect(dialogue.turns[0].user).toBe('Read both cycle files');expect(dialogue.turns[0].answer).toBe('They cite each other.');expect(dialogue.turns[0].refs).toEqual([]);expect(dialogue.turns[0].attachments).toEqual([]);expect(dialogue.currentFile).toBeUndefined();
});

test('Empty Trash retains a schedule with execution history but removes an unrelated file',async({page})=>{
 test.setTimeout(60_000);await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('Calculate 2 + 2');const tomorrow=await page.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;});
 await page.getByRole('textbox',{name:'Schedule date'}).fill(tomorrow);await page.getByRole('textbox',{name:'Schedule time'}).fill('09:00');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Calculate 2 + 2'}).click();await page.getByRole('button',{name:'Run now'}).click();await expect(page.locator('button.schedule-detail',{hasText:'Calculate 2 + 2'})).toContainText('Completed');await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Calculate 2 + 2'}).click();await page.getByRole('button',{name:'Delete schedule'}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox'}).click();await page.getByRole('button',{name:'New file'}).click();await page.getByRole('textbox',{name:'File name'}).fill('Unrelated');await page.getByRole('textbox',{name:'New file content'}).fill('Independent');await page.getByRole('dialog',{name:'New file'}).getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'File actions',exact:true}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 await navigate(page,'Memory');await page.getByRole('button',{name:'Open Trash'}).click();const trash=page.getByRole('dialog',{name:'Trash'});await trash.getByRole('button',{name:'Empty Trash'}).click();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash.getByRole('button',{name:'Restore Inbox/Unrelated.md'})).toHaveCount(0);await expect(trash).toContainText('1 referenced entry was kept');await expect(trash.getByRole('button',{name:/Restore Schedule\//})).toBeVisible();
 await trash.getByRole('button',{name:'Close'}).click();await navigate(page,'Notifications');await page.getByRole('button',{name:'Delete notification Succeeded · Calculate 2 + 2'}).click();
 await navigate(page,'Memory');await page.getByRole('navigation',{name:'Memory path'}).getByRole('button',{name:'Memory',exact:true}).click();await page.getByRole('button',{name:'Open Schedule',exact:true}).click();await page.getByRole('button',{name:'Open Runs',exact:true}).click();await page.locator('.file-row').first().click();
 await page.getByRole('button',{name:'File actions',exact:true}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 await navigate(page,'Memory');await page.getByRole('button',{name:'Open Trash'}).click();const allTrash=page.getByRole('dialog',{name:'Trash'});await allTrash.getByRole('button',{name:'Empty Trash'}).click();await allTrash.getByRole('button',{name:'Delete permanently',exact:true}).click();await expect(allTrash).toContainText('Trash is empty');
});

test('reviewed permanent deletion removes the linked schedule execution and notification chain',async({page})=>{
 test.setTimeout(60_000);await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('Calculate 3 + 4');const tomorrow=await page.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;});
 await page.getByRole('textbox',{name:'Schedule date'}).fill(tomorrow);await page.getByRole('textbox',{name:'Schedule time'}).fill('09:00');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Calculate 3 + 4'}).click();await page.getByRole('button',{name:'Run now'}).click();await expect(page.locator('button.schedule-detail',{hasText:'Calculate 3 + 4'})).toContainText('Completed');await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Calculate 3 + 4'}).click();await page.getByRole('button',{name:'Delete schedule'}).click();await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 await navigate(page,'Memory');await page.getByRole('button',{name:'Open Trash'}).click();const trash=page.getByRole('dialog',{name:'Trash'});await trash.getByRole('button',{name:'Empty Trash'}).click();
 await trash.getByLabel('Also remove selected files from conversation history and delete linked activity records, including schedule runs and notifications. Message text and unrelated activity remain.').check();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();await expect(trash).toContainText('Trash is empty');
 const records=await page.evaluate(async()=>new Promise<string[]>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('notes','readonly'),query=tx.objectStore('notes').getAll();query.onsuccess=()=>{resolve(query.result.filter((note:any)=>['schedule','execution','notification'].includes(note.ui?.recordType)).map((note:any)=>note.ui.recordType));db.close();};query.onerror=()=>reject(query.error);};}));expect(records).toEqual([]);
});

test('a paused calculation runs locally and exposes its calculation in history',async({page})=>{
 test.setTimeout(45_000);
 await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('Calculate 12 + 10');
 const tomorrow=await page.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;});
 await page.getByRole('textbox',{name:'Schedule date'}).fill(tomorrow);await page.getByRole('textbox',{name:'Schedule time'}).fill('09:00');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Calculate 12 + 10'}).click();await page.getByRole('button',{name:'Run now'}).click();
 await expect(page.locator('button.schedule-detail',{hasText:'Calculate 12 + 10'})).toContainText('Completed');await page.getByRole('button',{name:'Close',exact:true}).click();await expect(page.getByRole('switch',{name:'Enable Calculate 12 + 10'})).not.toBeChecked();await expect(page.getByRole('switch',{name:'Enable Calculate 12 + 10'})).toBeDisabled();
 await page.getByRole('button',{name:'Schedule actions for Calculate 12 + 10'}).click();await expect(page.getByText('This occurrence is complete. Run now creates a separate manual execution.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Run now',exact:true}).click();await expect(page.locator('button.schedule-detail',{hasText:'Calculate 12 + 10'})).toContainText('Completed');
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Calculate 12 + 10'}).click();await page.getByRole('button',{name:'History',exact:true}).click();await expect(page.getByRole('button',{name:/succeeded/})).toHaveCount(2);await expect(page.getByRole('button',{name:/succeeded.*Manual run/})).toHaveCount(1);await page.getByRole('button',{name:/succeeded/}).first().click();
 await expect(page.getByRole('dialog',{name:'Execution'})).toContainText('Calculator · 12 + 10');await expect(page.getByRole('dialog',{name:'Execution'})).toContainText('12 + 10 = 22');
 await page.getByRole('button',{name:'Save note'}).click();await page.getByRole('textbox',{name:'File name'}).fill('Calculation result');await page.getByRole('dialog',{name:'New file'}).getByRole('button',{name:'Save',exact:true}).click();
 await navigate(page,'Memory');await page.getByRole('button',{name:'Open Inbox'}).click();await page.getByRole('button',{name:'Open Calculation result.md',exact:true}).click();
 await expect(page.locator('main')).toContainText('12 + 10 = 22');await page.getByText('Sources',{exact:true}).click();await expect(page.locator('main')).toContainText('Schedule/Runs/');await page.getByRole('button',{name:'View saved source 1'}).click();const source=page.getByRole('dialog',{name:'Source'});await expect(source).toContainText('12 + 10 = 22');await expect(source).toContainText('Calculator');await expect(source).not.toContainText('leaseUntil');
 await source.getByRole('button',{name:'Close'}).click();await navigate(page,'Notifications');await expect(page.getByRole('button',{name:'Delete notification Succeeded · Calculate 12 + 10'})).toHaveCount(2);await page.getByRole('button',{name:'Delete notification Succeeded · Calculate 12 + 10'}).first().click();await expect(page.getByText('Deleted · Succeeded · Calculate 12 + 10')).toBeVisible();await page.waitForTimeout(4200);await expect(page.getByRole('button',{name:'Undo',exact:true})).toBeVisible();await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.getByRole('button',{name:/Succeeded · Calculate 12 \+ 10/}).first()).toBeVisible();
});

test('a repeated Run now tap is absorbed before the schedule actions sheet closes',async({page})=>{
 await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('Calculate 12 + 10');
 const tomorrow=await page.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;});
 await page.getByRole('textbox',{name:'Schedule date'}).fill(tomorrow);await page.getByRole('textbox',{name:'Schedule time'}).fill('09:00');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Calculate 12 + 10'}).click();
 const run=page.getByRole('button',{name:'Run now',exact:true});await run.dblclick();
 await expect(page.locator('button.schedule-detail',{hasText:'Calculate 12 + 10'})).toContainText('Completed');
 await expect(run).toBeDisabled();
 await expect(page.getByRole('dialog',{name:'Schedule'}).getByText('Run finished · you can run it again shortly',{exact:true})).toBeVisible();
 await expect(page.getByRole('textbox',{name:'Schedule prompt'})).toBeHidden();
 await expect(run).toBeVisible();
 await expect(run).toBeEnabled({timeout:3000});
 await run.click();await page.getByRole('button',{name:'History',exact:true}).click();await expect(page.getByRole('button',{name:/succeeded/})).toHaveCount(2);
});

test('schedule validation is visible and a schedule can be deleted to recoverable trash',async({page})=>{
 test.setTimeout(45_000);
 await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Enter a prompt');
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('QA schedule to delete');
 const tomorrow=await page.evaluate(()=>{const date=new Date();date.setDate(date.getDate()+1);return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;});
 await page.getByRole('textbox',{name:'Schedule date'}).fill(tomorrow);await page.getByRole('textbox',{name:'Schedule time'}).fill('09:00');
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for QA schedule to delete'}).click();
 await page.getByRole('button',{name:'Delete schedule'}).click();
 const confirmation=page.getByRole('dialog',{name:'Delete?'});await expect(confirmation).toContainText('QA schedule to delete');
 await confirmation.getByRole('button',{name:'Delete',exact:true}).click();
 await expect(page.locator('button.schedule-detail',{hasText:'QA schedule to delete'})).toHaveCount(0);
 await navigate(page,'Memory');await page.getByRole('button',{name:'Open Trash'}).click();
 const trash=page.getByRole('dialog',{name:'Trash'});await expect(trash).toContainText('QA schedule to delete');
 await trash.getByRole('button',{name:/Restore Schedule\//}).click();await expect(page.getByText('Restored',{exact:true})).toBeVisible();
 await trash.getByRole('button',{name:'Close'}).click();await navigate(page,'Schedule');
 await expect(page.locator('button.schedule-detail',{hasText:'QA schedule to delete'})).toBeVisible();
 await page.getByRole('button',{name:'Schedule actions for QA schedule to delete'}).click();await page.getByRole('button',{name:'Delete schedule'}).click();
 await page.getByRole('dialog',{name:'Delete?'}).getByRole('button',{name:'Delete',exact:true}).click();
 await navigate(page,'Memory');await page.getByRole('button',{name:'Open Trash'}).click();
 await trash.getByRole('button',{name:/Delete permanently Schedule\//}).click();await trash.getByRole('button',{name:'Delete permanently',exact:true}).click();
 await expect(trash.getByRole('heading',{name:'Delete permanently?'})).toHaveCount(0);
});

test('deleting an enabled schedule definition explains which data is affected',async({page})=>{
 await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('QA scheduled definition warning');
 const tomorrow=await page.evaluate(()=>{const date=new Date();date.setDate(date.getDate()+1);return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;});
 await page.getByRole('textbox',{name:'Schedule date'}).fill(tomorrow);await page.getByRole('textbox',{name:'Schedule time'}).fill('09:00');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('switch',{name:'Enable QA scheduled definition warning'}).click();
 await navigate(page,'Memory');await page.getByRole('navigation',{name:'Memory path'}).getByRole('button',{name:'Memory',exact:true}).click();await page.getByRole('button',{name:'Open Schedule',exact:true}).click();
 await page.getByRole('button',{name:/Open 2026-.*\.md/}).click();await page.getByRole('button',{name:'File actions'}).click();await page.getByRole('button',{name:'Delete',exact:true}).click();
 const confirmation=page.getByRole('dialog',{name:'Delete?'});await expect(confirmation).toContainText('definition for an enabled schedule');await expect(confirmation).toContainText('Moving it to Trash removes it from Schedule until restored');await expect(confirmation).toContainText('Past run history and notifications are stored separately and stay available');
 await confirmation.getByRole('button',{name:'Cancel',exact:true}).click();
});

test('a schedule edited in Memory updates the Schedule view and notification delivery is clearly in-app',async({page})=>{
 await page.goto('/');
 await navigate(page,'Schedule');
 await expect(page.getByText('Runs while visible',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'New schedule'}).click();
 await expect(page.getByRole('status')).toContainText('New schedules start paused. Turn on Enable after saving to run them.');
 await expect(page.getByRole('note')).toContainText('Scheduled answers run locally and do not browse the web.');
 await expect(page.getByRole('note')).toContainText('add the relevant information to Memory first');
 await expect(page.locator('#schedule-next')).toContainText('Next if enabled ·');
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('Check the emergency kit');
 const tomorrow=await page.evaluate(()=>{const date=new Date();date.setDate(date.getDate()+1);return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;});
 await page.getByRole('textbox',{name:'Schedule date'}).fill(tomorrow);
 await page.getByRole('textbox',{name:'Schedule time'}).fill('09:00');
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.locator('button.schedule-detail',{hasText:'Check the emergency kit'})).toBeVisible();
 await expect(page.getByRole('switch',{name:'Enable Check the emergency kit'})).not.toBeChecked();
 await page.locator('button.schedule-detail',{hasText:'Check the emergency kit'}).click();
 await expect(page.locator('#schedule-next')).toContainText('Next if enabled ·');
 await page.getByRole('button',{name:'Cancel',exact:true}).click();

 await navigate(page,'Memory');
 await page.getByRole('navigation',{name:'Memory path'}).getByRole('button',{name:'Memory',exact:true}).click();
 await page.getByRole('button',{name:'Open Schedule',exact:true}).click();
 await page.locator('.file-row').first().click();
 await page.getByRole('button',{name:'Edit',exact:true}).click();
 const editor=page.getByRole('textbox',{name:'Markdown content'});
 const original=await editor.inputValue();
 expect(original).toContain('## Prompt\nCheck the emergency kit');
 await editor.fill(original.replace(/## Prompt\n[\s\S]*$/,'## Prompt\nUpdated emergency kit reminder'));
 await page.getByRole('button',{name:'Save',exact:true}).click();

 await navigate(page,'Schedule');
 await expect(page.locator('button.schedule-detail',{hasText:'Updated emergency kit reminder'})).toBeVisible();
 await navigate(page,'Notifications');
 await expect(page.getByText('In-app only',{exact:true})).toBeVisible();
});

test('schedule actions expose editing so notification delivery can be changed after creation',async({page})=>{
 await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('Edit from schedule actions');
 const tomorrow=await page.evaluate(()=>{const date=new Date();date.setDate(date.getDate()+1);return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;});
 await page.getByRole('textbox',{name:'Schedule date'}).fill(tomorrow);await page.getByRole('textbox',{name:'Schedule time'}).fill('09:00');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Edit from schedule actions'}).click();await page.getByRole('button',{name:'Edit schedule',exact:true}).click();
 const notify=page.getByRole('switch',{name:'In-app notification'}),initial=await notify.isChecked();await notify.setChecked(!initial);await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Schedule actions for Edit from schedule actions'}).click();await page.getByRole('button',{name:'Edit schedule',exact:true}).click();
 await expect(page.getByRole('switch',{name:'In-app notification'})).toBeChecked({checked:!initial});
});

test.describe('custom schedule across daylight-saving change',()=>{
 test.use({timezoneId:'America/New_York'});
 test('the next day returns to the chosen local time and remains paused',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-03-08T08:00:00Z'));await page.goto('/');await navigate(page,'Schedule');
  await page.getByRole('button',{name:'New schedule'}).click();await page.getByRole('textbox',{name:'Schedule prompt'}).fill('Check supplies');
  await page.getByRole('button',{name:'Repeat',exact:true}).click();await page.getByRole('button',{name:'Custom',exact:true}).click();
  await page.getByRole('textbox',{name:'Schedule date'}).fill('2026-03-08');await page.getByRole('textbox',{name:'Repeat interval'}).fill('1');await page.getByRole('textbox',{name:'Schedule time'}).fill('02:30');
  await expect(page.locator('.next-occurrence')).toContainText('3/9/2026, 2:30:00 AM');await page.getByRole('button',{name:'Save',exact:true}).click();
  await expect(page.locator('button.schedule-detail',{hasText:'Check supplies'})).toContainText('Paused');
 });
});

import {createNote} from '../../../dist/core.js';
import {formatTask,taskDefinition} from '../src/task-records';
test('skipping a schedule from another timezone leaves the occurrence and history intact',async({page})=>{
 const current=Intl.DateTimeFormat().resolvedOptions().timeZone,other=current==='Asia/Tokyo'?'America/New_York':'Asia/Tokyo';
 const task={repeat:'daily',time:'09:00',days:[],date:'2026-10-20',monthDay:1,interval:1,unit:'days',timezone:other,enabled:false,notify:true,prompt:'Timezone skip fixture'};
 const note=createNote({path:'Schedule/zone-fixture.md',body:formatTask(task)});note.ui={recordType:'schedule'};note.taskCursor={definition:taskDefinition(task),nextAt:'2099-01-01T00:00:00.000Z'};
 await page.goto('/');await navigate(page,'Memory');await page.evaluate(async record=>{await new Promise<void>((resolve,reject)=>{const req=indexedDB.open('mlb-memory-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('notes','readwrite');tx.objectStore('notes').put(record);tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};});},note);
 await page.reload();await navigate(page,'Schedule');await expect(page.locator('button.schedule-detail',{hasText:'Timezone skip fixture'})).toContainText('Timezone changed');
 await page.getByRole('button',{name:'Schedule actions for Timezone skip fixture'}).click();await page.getByRole('button',{name:'Skip occurrence'}).click();await expect(page.getByText('Timezone changed · review schedule',{exact:true})).toBeVisible();
 const result=await page.evaluate(async id=>new Promise<any[]>((resolve,reject)=>{const req=indexedDB.open('mlb-memory-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('notes','readonly'),q=tx.objectStore('notes').getAll();q.onsuccess=()=>resolve(q.result.filter((n:any)=>n.id===id||n.ui?.recordType==='execution'||n.ui?.recordType==='notification'));tx.oncomplete=()=>db.close();};}),note.id);
 expect(result).toEqual([note]);
});

test('a due schedule in another timezone does not block local due work',async({page})=>{
 const local=Intl.DateTimeFormat().resolvedOptions().timeZone,other=local==='Asia/Tokyo'?'America/New_York':'Asia/Tokyo';
 const base={repeat:'daily',time:'09:00',days:[],date:'2026-10-20',monthDay:1,interval:1,unit:'days',enabled:true,notify:false};
 const foreign={...base,timezone:other,prompt:'Foreign timezone fixture'},matching={...base,timezone:local,prompt:'Local overdue fixture'};
 const due=new Date(Date.now()-600000).toISOString();
 const make=(task:any,id:string,path:string)=>{const note=createNote({path,body:formatTask(task)});note.id=id;note.ui={recordType:'schedule'};note.taskCursor={definition:taskDefinition(task),nextAt:due};return note;};
 const a=make(foreign,'00000000-0000-4000-8000-000000000001','Schedule/foreign-fixture.md'),b=make(matching,'ffffffff-ffff-4fff-8fff-ffffffffffff','Schedule/local-fixture.md');
 await page.goto('/');await navigate(page,'Memory');await page.evaluate(async records=>{await new Promise<void>((resolve,reject)=>{const req=indexedDB.open('mlb-memory-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('notes','readwrite');for(const record of records)tx.objectStore('notes').put(record);tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};});},[a,b]);
 await page.reload();await navigate(page,'Schedule');await expect(page.locator('button.schedule-detail',{hasText:'Foreign timezone fixture'})).toContainText('Timezone changed');await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await expect(page.locator('button.schedule-detail',{hasText:'Local overdue fixture'})).toContainText('Missed',{timeout:10000});
 const result=await page.evaluate(async()=>new Promise<any[]>((resolve,reject)=>{const req=indexedDB.open('mlb-memory-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('notes','readonly'),q=tx.objectStore('notes').getAll();q.onsuccess=()=>resolve(q.result.filter((n:any)=>n.ui?.recordType==='execution'));tx.oncomplete=()=>db.close();};}));
 expect(result).toHaveLength(1);expect(result[0].revisions.at(-1).body).toContain(b.id);expect(result[0].revisions.at(-1).body).toContain('"status": "missed"');
});

import {claimTaskRun} from '../src/task-records';
test('execution history presents a failed answer check in readable form',async({page})=>{
 const timezone=Intl.DateTimeFormat().resolvedOptions().timeZone;
 const task={repeat:'daily',time:'09:00',days:[],date:'2026-10-20',monthDay:1,interval:1,unit:'days',timezone,enabled:false,notify:false,prompt:'say hello briefly'};
 const schedule=createNote({path:'Schedule/diagnostic-fixture.md',body:formatTask(task)});schedule.ui={recordType:'schedule'};schedule.taskCursor={definition:taskDefinition(task),nextAt:new Date(Date.now()+86400000).toISOString()};
 const startedAt='2026-11-20T00:00:00.000Z',finishedAt='2026-11-20T00:03:08.000Z';
 const runData={taskId:schedule.id,taskRevision:1,definition:taskDefinition(task),dueAt:'2026-11-20T00:00:00.000Z',attempt:1,owner:'fixture-owner',leaseUntil:finishedAt,status:'failed',startedAt,finishedAt,prompt:task.prompt,error:'Could not verify a schedule answer',diagnostic:{stage:'answer-validation',reason:'verbatim-source-recovery',candidate:task.prompt,model:{id:'lfm3-1.7b-qad-q4-0',runtime:'CPU/WASM'},inference:{measuredModelCalls:2,promptTokens:1024,outputTokens:35,runtimePrefillMs:120000,runtimeDecodeMs:24000,runtimeCachedTokens:289}}};
 const nl=String.fromCharCode(10),fence=String.fromCharCode(96,96,96),body='# Execution'+nl+nl+fence+'json'+nl+JSON.stringify(runData,null,2)+nl+fence+nl;const run=createNote({path:'Schedule/Runs/diagnostic-fixture.md',body});run.ui={recordType:'execution'};
 await page.goto('/');await page.evaluate(async records=>{await new Promise<void>((resolve,reject)=>{const req=indexedDB.open('mlb-memory-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('notes','readwrite');for(const record of records)tx.objectStore('notes').put(record);tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};});},[schedule,run]);
 await page.reload();await navigate(page,'Schedule');await page.getByRole('button',{name:'Schedule actions for say hello briefly'}).click();await page.getByRole('button',{name:'History',exact:true}).click();await page.getByRole('button',{name:/failed/}).click();
 const dialog=page.getByRole('dialog',{name:'Execution'});await expect(dialog).toContainText('Could not verify a schedule answer');await expect(dialog).toContainText('Why it did not complete');await expect(dialog).toContainText('The model repeated source text instead of producing a verifiable answer.');await expect(dialog).toContainText('Rejected draft');await expect(dialog).toContainText('lfm3-1.7b-qad-q4-0 · CPU/WASM');await expect(dialog).toContainText('1,024 input tokens');await expect(dialog).toContainText('Input processing 2m 0s');await expect(dialog).toContainText('Text generation 24.000s');
 await expect(dialog.getByText('Technical record',{exact:true})).toBeVisible();await dialog.getByRole('button',{name:'Open current file'}).click();await expect(page.locator('main')).toContainText('The model repeated source text instead of producing a verifiable answer.');await expect(page.locator('main').getByText('Technical record',{exact:true})).toBeVisible();
});
test('a run owned by another tab does not block another local due schedule',async({page})=>{
 const local=Intl.DateTimeFormat().resolvedOptions().timeZone,base={repeat:'daily',time:'09:00',days:[],date:'2026-10-20',monthDay:1,interval:1,unit:'days',enabled:true,notify:false,timezone:local};
 const first={...base,prompt:'Other tab running fixture'},second={...base,prompt:'Second local overdue fixture'},due=new Date(Date.now()-600000).toISOString(),now=new Date();
 const make=(task:any,id:string,path:string)=>{const note=createNote({path,body:formatTask(task)});note.id=id;note.ui={recordType:'schedule'};note.taskCursor={definition:taskDefinition(task),nextAt:due};return note;};
 const a=make(first,'00000000-0000-4000-8000-000000000001','Schedule/other-tab.md'),b=make(second,'ffffffff-ffff-4fff-8fff-ffffffffffff','Schedule/second-local.md'),run=claimTaskRun([a],a.id,'other-tab',now,{manual:true}).run;
 await page.goto('/');await navigate(page,'Memory');await page.evaluate(async records=>{await new Promise<void>((resolve,reject)=>{const req=indexedDB.open('mlb-memory-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('notes','readwrite');for(const record of records)tx.objectStore('notes').put(record);tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};});},[a,b,run]);
 await page.reload();await navigate(page,'Schedule');await expect(page.locator('button.schedule-detail',{hasText:'Other tab running fixture'})).toContainText('Running · check execution');await page.getByRole('button',{name:'Schedule actions for Other tab running fixture'}).click();await expect(page.getByRole('button',{name:'Check execution',exact:true})).toBeVisible();await page.getByRole('button',{name:'Close',exact:true}).click();await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await expect(page.locator('button.schedule-detail',{hasText:'Second local overdue fixture'})).toContainText('Missed',{timeout:10000});
 const result=await page.evaluate(async()=>new Promise<any[]>((resolve,reject)=>{const req=indexedDB.open('mlb-memory-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('notes','readonly'),q=tx.objectStore('notes').getAll();q.onsuccess=()=>resolve(q.result.filter((n:any)=>n.ui?.recordType==='execution'));tx.oncomplete=()=>db.close();};}));
 expect(result).toHaveLength(2);expect(result.find(n=>n.id===run.id)).toEqual(run);expect(result.find(n=>n.id!==run.id).revisions.at(-1).body).toContain(b.id);
});

test('correcting a schedule field clears its stale save error while retaining the draft',async({page})=>{
 await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 await page.getByRole('textbox',{name:'Schedule prompt'}).fill('Check supplies');
 await page.getByRole('button',{name:'Repeat',exact:true}).click();await page.getByRole('button',{name:'Every month',exact:true}).click();
 await page.getByRole('textbox',{name:'Day of month'}).fill('32');await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.getByRole('alert')).toHaveText('Day must be 1–31');
 await page.getByRole('textbox',{name:'Day of month'}).fill('31');
 await expect(page.getByRole('alert')).toHaveCount(0);await expect(page.getByRole('textbox',{name:'Schedule prompt'})).toHaveValue('Check supplies');
 await expect(page.locator('.next-occurrence')).not.toContainText('Day must be 1–31');
});

test('invalid date and time identify the affected input and clear when corrected',async({page})=>{
 await page.goto('/');await navigate(page,'Schedule');await page.getByRole('button',{name:'New schedule'}).click();
 const date=page.getByRole('textbox',{name:'Schedule date'}),time=page.getByRole('textbox',{name:'Schedule time'});
 const validDate=await date.inputValue();
 await date.fill('2026-02-30');await expect(date).toHaveAttribute('aria-invalid','true');
 await expect(page.locator('#schedule-next')).toContainText('Invalid date');await expect(page.locator('#schedule-next')).not.toContainText('Next · Invalid');
 await date.fill(validDate);await expect(date).toHaveAttribute('aria-invalid','false');
 await time.fill('25:00');await expect(time).toHaveAttribute('aria-invalid','true');
 await time.fill('09:00');await expect(time).toHaveAttribute('aria-invalid','false');
});

test('schedule editor previews the source requirement for the entire prompt without running it',async({page})=>{
 await page.goto('/');await navigate(page,'Schedule');
 await page.getByRole('button',{name:'New schedule'}).click();
 const field=page.getByRole('textbox',{name:'Schedule prompt'});
 const note=page.getByRole('note');
 for(const [prompt,hint] of [
  ['What is the capital of Finland? Reply with only the city name.','Text model · No saved source required.'],
  ['What is the capital of Finland according to my notes? Reply with only the city name.','Memory · A matching saved source is required.'],
  ['Run A — say hello briefly','Text model · No saved source required.'],
  ['Run B — 3+3','Calculator · No model or saved source required.'],
  ['What is the largest ocean on Earth? Give just the name.','Text model · No saved source required.'],
  ['日本の首都はどこですか？都市名だけで答えてください。','Text model · No saved source required.'],
  ['🧮 3 + 4 & give only the number','Calculator · No model or saved source required.'],
  ['Which is the largest ocean in my notes?','Memory · A matching saved source is required.'],
  ['Note: keep this locally','Scheduled work is read-only.'],
  ['What is the secret word?','Memory · A matching saved source is required.'],
 ]){
  await field.fill(prompt);
  await expect(note).toContainText(hint);
  await expect(field).toHaveAccessibleDescription(new RegExp(hint.replaceAll('.','\\.')));
 }
 await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await expect(page.getByText('No schedules',{exact:true})).toBeVisible();
});
