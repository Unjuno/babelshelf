import {expect,test,type Page} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import {createNote,makeBackup,reviseNote} from '../../../dist/core.js';
import {makeStateBackup,parseStateBackup} from '../src/backup-state.ts';
import {appendTurn,emptyDialogue} from '../src/conversation.ts';
import {stateHash} from '../src/backup-hash.ts';
import {originalKey,originalNote,prepareOriginal,readOriginal} from '../src/original-assets.ts';
import {formatPreference,parsePreference} from '../src/preference-records.ts';

async function openLocalFiles(page:Page){
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Local files',exact:true}).click();
}

async function exportState(page:Page){
 const pending=page.waitForEvent('download');
 await page.getByRole('button',{name:'Export backup',exact:true}).click();
 const payload=await parseStateBackup(await readFile(await (await pending).path(),'utf8'));
 return {notes:payload.notes,settings:payload.settings??[],runs:payload.runs??[]};
}

test('Restore backup can be selected directly without opening the scripted chooser',async({page})=>{
 await page.goto('/');
 await openLocalFiles(page);
 const input=page.getByLabel('Choose backup file',{exact:true});
 await expect(input).toBeVisible();
 await expect(input).toBeEnabled();
 const note=createNote({path:'Inbox/direct-backup-restore.md',body:'Direct local file selection restored'});
 note.id='direct-backup-restore';
 const archive=await makeBackup([note]);
 await input.setInputFiles({name:'direct-backup.brainpack',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(archive))});
 const review=page.getByRole('dialog',{name:'Restore backup?'});
 await expect(review).toContainText('1 record · 0 originals');
 await review.getByRole('button',{name:'Restore',exact:true}).click();
 await expect(review).toHaveCount(0);
 await expect(page.getByRole('status').getByText('Restored · 1 record',{exact:true})).toBeVisible();
});

test('Restore backup opens a review and restores its note through the Settings file picker',async({page})=>{
 await page.goto('/');
 const note=createNote({path:'Inbox/audit20-restore-roundtrip.md',body:'Restore UI roundtrip · preserved local record'});
 note.id='audit20-restore-roundtrip';
 const archive=await makeBackup([note]);
 await openLocalFiles(page);
 const chooserPromise=page.waitForEvent('filechooser');
 await page.getByRole('button',{name:'Restore backup',exact:true}).click();
 const chooser=await chooserPromise;
 expect(chooser.isMultiple()).toBe(false);
 await chooser.setFiles({name:'audit20-roundtrip.brainpack',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(archive))});
 const dialog=page.getByRole('dialog',{name:'Restore backup?'});
 await expect(dialog).toContainText('1 record · 0 originals');
 await dialog.getByRole('button',{name:'Restore',exact:true}).click();
 await expect(dialog).toHaveCount(0);
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Memory',exact:true}).click();
 await page.getByRole('button',{name:'Open Inbox',exact:true}).click();
 await expect(page.getByText('audit20-restore-roundtrip.md',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Open audit20-restore-roundtrip.md',exact:true}).click();
 await expect(page.locator('.file-body')).toContainText('Restore UI roundtrip · preserved local record');
});

test('cancelling Restore backup selection explains that nothing changed',async({page})=>{
 await page.goto('/');
 await openLocalFiles(page);
 const chooserPromise=page.waitForEvent('filechooser');
 await page.getByRole('button',{name:'Restore backup',exact:true}).click();
 const chooser=await chooserPromise;
 await chooser.element().dispatchEvent('cancel');
 await expect(page.getByRole('status')).toContainText('No backup selected · nothing changed');
 await expect(page.getByRole('button',{name:'Restore backup',exact:true})).toBeEnabled();
 await expect(page.getByRole('dialog',{name:'Restore backup?'})).toHaveCount(0);
});

test('Restore backup keeps invalid-file errors visible in Local files and leaves storage unchanged',async({page})=>{
 await page.goto('/');
 await openLocalFiles(page);
 const chooserPromise=page.waitForEvent('filechooser');
 await page.getByRole('button',{name:'Restore backup',exact:true}).click();
 const chooser=await chooserPromise;
 await chooser.setFiles({name:'invalid.brainpack',mimeType:'application/json',buffer:Buffer.from('{"not":"a backup"}')});
 const alert=page.getByRole('alert');
 await expect(alert).toContainText('Backup verification failed');
 await expect(alert).toContainText('nothing changed');
 await expect(page.getByRole('dialog',{name:'Restore backup?'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Restore backup',exact:true})).toBeEnabled();
 const nativeInput=page.getByLabel('Choose backup file',{exact:true});
 await expect(nativeInput).toBeVisible();
 const archive=await makeBackup([createNote({path:'Inbox/fallback.md',body:'Native file selection'})]);
 await nativeInput.setInputFiles({name:'fallback.brainpack',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(archive))});
 const review=page.getByRole('dialog',{name:'Restore backup?'});
 await expect(review).toContainText('1 record · 0 originals');
 await review.getByRole('button',{name:'Cancel',exact:true}).click();
 await expect(review).toHaveCount(0);
});

test('a checksummed backup with malformed attachments stops before review and keeps local data',async({page})=>{
 await page.goto('/');
 await openLocalFiles(page);
 const before=await exportState(page);
 const dialogue=appendTurn(emptyDialogue(),{id:'local-turn',user:'Private text must not appear in errors'});
 const pack=await makeStateBackup({notes:[],runs:[],settings:[{key:'ui-v1-dialogue',value:dialogue}]});
 pack.payload.settings[0].value.turns[0].attachments=[null];
 pack.sha256=stateHash(pack.payload);
 const picker=page.getByLabel('Choose backup file',{exact:true});
 await picker.setInputFiles({name:'invalid-turn.brainpack',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))});
 await expect(page.getByRole('alert')).toHaveText('Invalid dialogue attachments · nothing changed');
 await expect(page.getByRole('dialog',{name:'Restore backup?'})).toHaveCount(0);
 await expect(picker).toBeEnabled();
 expect(await exportState(page)).toEqual(before);
});

test('a conflicting backup is reviewed without overwriting a later file edit',async({page},testInfo)=>{
 test.setTimeout(60_000);
 await page.goto('/');
 const navigate=async(label:string)=>{await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:label,exact:true}).click();};
 await navigate('Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();await page.getByRole('button',{name:'New file',exact:true}).click();
 await page.getByRole('textbox',{name:'File name',exact:true}).fill('backup-conflict-ui');await page.getByRole('textbox',{name:'New file content',exact:true}).fill('Original before backup');await page.getByRole('dialog',{name:'New file'}).getByRole('button',{name:'Save',exact:true}).click();
 await navigate('Settings');await page.getByRole('button',{name:'Local files',exact:true}).click();const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export backup',exact:true}).click();const path=testInfo.outputPath('conflict.brainpack');await (await download).saveAs(path);
 const payload=await parseStateBackup(await readFile(path,'utf8'));const dialogue=payload.settings?.find(entry=>entry.key==='ui-v1-dialogue');expect(dialogue).toBeTruthy();const originalDialogue=dialogue!.value;dialogue!.value=appendTurn(originalDialogue,{id:'backup-conflicting-turn',user:'Incoming conflicting conversation'});const extra=createNote({path:'Inbox/backup-new-only.md',body:'Imported new record'}),mixedPath=testInfo.outputPath('mixed-conflict.brainpack');await writeFile(mixedPath,JSON.stringify(await makeStateBackup({notes:[...payload.notes,extra],settings:payload.settings??[],runs:payload.runs??[]})));
 const currentDialogue=appendTurn(originalDialogue,{id:'current-existing-turn',user:'Existing conversation must remain'});await page.evaluate(value=>new Promise<void>((resolve,reject)=>{const request=indexedDB.open('mlb-memory-v1');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('settings','readwrite');tx.objectStore('settings').put(value,'ui-v1-dialogue');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};}),currentDialogue);await page.reload();await page.getByRole('button',{name:'Input',exact:true}).waitFor();
 await navigate('Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();await page.getByRole('button',{name:'Open backup-conflict-ui.md',exact:true}).click();await page.getByRole('button',{name:'Edit',exact:true}).click();await page.getByRole('textbox',{name:'Markdown content',exact:true}).fill('Later local edit must remain');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('main')).toContainText('Later local edit must remain');
 await navigate('Settings');await page.getByRole('button',{name:'Local files',exact:true}).click();const chooser=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Restore backup',exact:true}).click();await (await chooser).setFiles(path);
 const review=page.getByRole('dialog',{name:'Restore backup?'});await expect(review.getByRole('alert')).toHaveText('2 conflicts · Existing kept');await expect(review).toContainText('Messages');await expect(review).toContainText('backup-conflict-ui.md');await expect(review.getByRole('button',{name:'Restore',exact:true})).toBeDisabled();await review.getByRole('button',{name:'Cancel',exact:true}).click();
 const mixedChooser=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Restore backup',exact:true}).click();await (await mixedChooser).setFiles(mixedPath);const mixed=page.getByRole('dialog',{name:'Restore backup?'});await expect(mixed.getByRole('alert')).toHaveText('2 conflicts · Existing kept');await expect(mixed).toContainText('Messages');await mixed.getByRole('button',{name:'Restore new',exact:true}).click();await expect(mixed).toHaveCount(0);await page.reload();await page.getByRole('button',{name:'Input',exact:true}).waitFor();
 await navigate('Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();await page.getByRole('button',{name:'Open backup-conflict-ui.md',exact:true}).click();await expect(page.locator('main')).toContainText('Later local edit must remain');
 await navigate('Memory');await page.getByRole('button',{name:'Open Inbox',exact:true}).click();await page.getByRole('button',{name:'Open backup-new-only.md',exact:true}).click();await expect(page.locator('main')).toContainText('Imported new record');
 await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('button',{name:'Input',exact:true}).click();await expect(page.locator('main')).toContainText('Existing conversation must remain');await expect(page.locator('main')).not.toContainText('Incoming conflicting conversation');
});

test('Restore new counts linked originals separately and applies settings only after a second review',async({page})=>{
 await page.goto('/');
 await openLocalFiles(page);
 const baseline=await exportState(page);
 const appearance=baseline.notes.find(note=>note.id==='settings-appearance');
 const theme=parsePreference('appearance',appearance.revisions.at(-1).body);
 const nextTheme=theme.theme==='dark'?'light':'dark';
 const incoming=reviseNote(appearance,{body:formatPreference('appearance',{...theme,theme:nextTheme})},appearance.revisions.length);
 const previous=baseline.settings.find(row=>row.key==='ui-v1-dialogue')!.value;
 const conflict=appendTurn(previous,{id:'incoming-backup',user:'Keep the local conversation instead'});
 const bytes=new Uint8Array(1024*1024);
 for(let i=0;i<bytes.length;i++)bytes[i]=(i*31+17)%251;
 const file=await prepareOriginal(new File([bytes],'attachment.dat',{type:'application/octet-stream'}),'backup-original');
 const pack=await makeStateBackup({
  notes:[originalNote(file),incoming],
  settings:[{key:'ui-v1-dialogue',value:conflict}],
  runs:[{key:originalKey(file.id),value:file}]
 });
 const review=page.getByRole('dialog',{name:'Restore backup?'});
 async function choose(){
  const chooser=page.waitForEvent('filechooser');
  await page.getByRole('button',{name:'Restore backup',exact:true}).click();
  await (await chooser).setFiles({name:'mixed.brainpack',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))});
  await expect(review.getByText('2 records · 1 original',{exact:true})).toBeVisible();
  await expect(review.getByRole('alert')).toHaveText('2 conflicts · Existing kept');
  await expect(review).toContainText('Settings/appearance.md');
  await expect(review).toContainText('Messages');
 }
 await choose();
 await review.getByRole('button',{name:'Cancel',exact:true}).click();
 expect(stateHash(await exportState(page))).toBe(stateHash(baseline));
 await choose();
 await expect(review).toContainText('New · 1 record · 1 linked entry');
 await review.getByRole('button',{name:'Restore new',exact:true}).click();
 await expect(page.getByRole('status').getByText('Restored · 1 record · 1 linked entry · Existing kept',{exact:true})).toBeVisible();
 const restored=await exportState(page);
 const original=restored.runs.find(row=>row.key===originalKey(file.id))!.value;
 expect(Buffer.compare(Buffer.from(readOriginal(original)),Buffer.from(bytes))).toBe(0);
 expect(restored.settings.find(row=>row.key==='ui-v1-dialogue')!.value).toEqual(previous);
 expect(restored.notes.find(note=>note.id===appearance.id)).toEqual(appearance);
 await choose();
 await expect(review.getByRole('button',{name:'Restore',exact:true})).toBeDisabled();
 await review.getByRole('button',{name:'Review settings',exact:true}).click();
 await expect(page.getByRole('dialog')).toContainText('History retained · Downloads off · No model preparation');
 await page.getByRole('button',{name:'Apply settings',exact:true}).click();
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.reload();
 await openLocalFiles(page);
 const reopened=await exportState(page);
 const updated=reopened.notes.find(note=>note.id===appearance.id);
 expect(updated.revisions.slice(0,-1)).toEqual(appearance.revisions);
 expect(parsePreference('appearance',updated.revisions.at(-1).body).theme).toBe(nextTheme);
 expect(reopened.runs.some(row=>row.value?.type==='settings-restore')).toBe(true);
 expect(reopened.settings.find(row=>row.key==='ui-v1-dialogue')!.value).toEqual(previous);
 expect(stateHash(reopened.runs.find(row=>row.key===originalKey(file.id))!.value)).toBe(stateHash(file));
});
