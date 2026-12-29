import {expect,test} from '@playwright/test';

test('first-use chat explains local setup and shows the model download estimate',async({page})=>{
 await page.goto('/');const welcome=page.getByRole('region',{name:'Welcome to BabelShelf',exact:true});
 await expect(welcome).toBeVisible();await expect(welcome).toContainText('saved files stay in this browser');await expect(welcome).toContainText('runs on this device');
 await expect(welcome.getByRole('button')).toBeVisible();await welcome.getByRole('button').click();const prep=page.getByRole('dialog',{name:'Initial preparation'});
 await expect(prep).toBeVisible();await expect(prep).toContainText('Estimated assets');await expect(prep).toContainText('1049.6 MB');
});

test('reload retains a secondary page and its settings section with the app controls',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.reload();await expect(page.getByRole('heading',{name:'Models',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Update app',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:/^(Online|Offline) · Tap to switch/})).toBeVisible();
});

test('Decision settings explain when the selected Text model routes actions itself',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Models',exact:true}).click();
 const decision=page.locator('[data-model-role="decision"]');
 await expect(decision).toContainText('The selected Text model chooses actions itself. A Decision model is not used for chat with this Text model.');
});

test('Vision settings retain the local model and file-management disclosure',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Models',exact:true}).click();
 const vision=page.locator('[data-model-role="vision"]');
 await expect(vision.getByRole('heading',{name:'Image understanding',exact:true})).toBeVisible();
 await expect(vision.getByRole('button',{name:'Vision model',exact:true})).toBeVisible();
 await vision.getByText('More image options',{exact:true}).click();
 await expect(vision.getByRole('button',{name:'Add local LFM2-VL ONNX model',exact:true})).toBeVisible();
 await expect(vision.getByRole('button',{name:'Choose files for selected Vision model',exact:true})).toBeVisible();
 await expect(vision.getByText('LFM2-VL ONNX · WebGPU · Q4F16 · local files only · execution must be tested on this device',{exact:true})).toBeVisible();
});

test('Restore defaults confirmation explains that connection returns to Offline',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.locator('.settings-more > summary').click();
 await page.getByRole('button',{name:'Restore defaults',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Restore defaults?'});
 await expect(dialog).toContainText('Connection returns to Offline.');
 await expect(dialog).toContainText('Turn Online on again before preparing any model or runtime files.');
 await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
 await expect(dialog).toBeHidden();
});

test('a new notice is visible immediately and the previous notice remains available',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Send',exact:true}).click();await expect(page.locator('.preview-toast')).toContainText('Enter a message or add an attachment');
 await page.getByRole('button',{name:/^Offline · Tap to switch/}).click();await expect(page.locator('.preview-toast')).toContainText('Online selected');
 await page.locator('.preview-toast').getByRole('button',{name:'Dismiss'}).click();await expect(page.locator('.preview-toast')).toContainText('Enter a message or add an attachment');
});

test('a previous model error can be dismissed and reopened after reload without deleting its turn',async({page})=>{
 await page.goto('/');const message=page.getByRole('textbox',{name:'Message',exact:true});await message.fill('Say hello in one short sentence.');await page.getByRole('button',{name:'Send',exact:true}).click();
 const turn=page.locator('.sent-message').last();await expect(turn).toContainText('Model not prepared');await turn.getByRole('button',{name:'Dismiss status'}).click();await expect(turn).not.toContainText('Model not prepared');
 await page.reload();const restored=page.locator('.sent-message').last();await expect(restored).toContainText('Say hello in one short sentence.');await restored.getByRole('button',{name:'Show previous status'}).click();await expect(restored).toContainText('Model not prepared');
});

test('an old model-preparation error no longer dominates after a later reply',async({page})=>{
 await page.goto('/');await page.getByRole('textbox',{name:'Message'}).fill('Say hello in one short sentence.');await page.getByRole('button',{name:'Send',exact:true}).click();await expect(page.locator('.sent-message').last()).toContainText('Model not prepared');
 await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const q=indexedDB.open('mlb-memory-v1');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});await new Promise<void>((resolve,reject)=>{const tx=db.transaction('settings','readwrite'),store=tx.objectStore('settings'),q=store.get('ui-v1-dialogue');q.onsuccess=()=>{const d=q.result;d.turns.push({id:'qa-success-after-warning',user:'Next question',answer:'A later answer.'});d.revision++;store.put(d,'ui-v1-dialogue');};tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});db.close();});
 await page.reload();const old=page.locator('.sent-message').first();await expect(old).not.toContainText('Model not prepared');await expect(old.getByRole('button',{name:'Show previous status'})).toBeVisible();await old.getByRole('button',{name:'Show previous status'}).click();await expect(old).toContainText('Model not prepared');await expect(page.locator('.sent-message').last()).toContainText('A later answer.');
});

test('audit: navigation offers a visible route back to chat and preserves the draft',async({page})=>{
 await page.goto('/');const input=page.getByRole('textbox',{name:'Message',exact:true});
 await input.fill('Unsent text');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('button',{name:'Back to chat',exact:true}).click();
 await expect(input).toHaveValue('Unsent text');
});

test('audit: a saved text draft does not block updating and survives reload',async({page})=>{
 await page.goto('/');const input=page.getByRole('textbox',{name:'Message',exact:true});await input.fill('Saved draft after stopping');
 const online=page.getByRole('button',{name:/^Offline · Tap to switch/});if(await online.count())await online.click();
 await expect(page.getByRole('button',{name:'Update app',exact:true})).not.toHaveAttribute('data-blocked','true');
 await page.reload();await expect(input).toHaveValue('Saved draft after stopping');
});

test('audit: Check device produces a result even when a browser storage probe stalls',async({page})=>{
 test.setTimeout(35_000);
 await page.addInitScript(()=>{Object.defineProperty(navigator.storage,'estimate',{value:()=>new Promise(()=>{})});Object.defineProperty(navigator,'gpu',{value:undefined});});
 await page.goto('/');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Models',exact:true}).click();await page.getByRole('button',{name:/^Model set ·/}).click();await page.getByRole('button',{name:/^LFM3 · 1\.7B · QAD Q4_0 Text/}).click();
 const review=page.getByRole('dialog');await review.getByRole('button',{name:'Check device',exact:true}).click();await expect(review.getByText('Checking storage and available processors…',{exact:true})).toBeVisible();
 await expect(review.getByRole('status').filter({hasText:'Storage estimate unavailable'})).toContainText('GPU unavailable',{timeout:12_000});await expect(review.getByRole('button',{name:'Check device',exact:true})).toBeEnabled();
});

test('local Vision file errors stay visible without an installed inference runtime',async({page})=>{
 const remote:string[]=[];page.on('request',request=>{if(/^https?:/.test(request.url())&&!request.url().startsWith('http://127.0.0.1:'))remote.push(request.url());});
 await page.goto('/');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();await page.getByRole('button',{name:'Browse vision models',exact:true}).click();await page.getByRole('button',{name:/^Add LFM2\.5-VL.*450M/}).click();
 const section=page.locator('[data-model-role="vision"]');
 await page.getByLabel('Pinned vision model files',{exact:true}).setInputFiles({name:'config.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await expect(section.getByRole('alert')).toContainText('Vision file size mismatch');
 await page.getByRole('button',{name:'Prepare vision model',exact:true}).waitFor({state:'visible'});
 // Both the error and the earlier model-selection notice expire; the actionable error remains beside its model.
 await expect(page.locator('.preview-toast')).toHaveCount(0,{timeout:10000});
 await expect(section.getByRole('alert')).toContainText('config.json');expect(remote).toEqual([]);
});

test('Settings keeps core categories visible and secondary tools grouped under More',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();

 for(const label of ['Models','Files & media','Appearance','Connection','Local files','Help','Send feedback','Licenses']){
  await expect(page.getByRole('button',{name:label,exact:true})).toBeVisible();
 }
 await expect(page.getByRole('button',{name:'Assistant',exact:true})).toHaveCount(0);
 const more=page.locator('.settings-more');
 const moreDisclosure=more.locator('summary');
 await expect(moreDisclosure.locator('svg')).toBeVisible();
 await moreDisclosure.click();
 await expect(more).toHaveAttribute('open','');
 for(const label of ['Assistant','Tools','Developer','Tool files','Restore defaults']){
  await expect(page.getByRole('button',{name:label,exact:true})).toBeVisible();
 }
});

test('feedback can be drafted in Settings but cannot be sent while app connection is Offline',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Send feedback',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Feedback',exact:true})).toBeVisible();
 const message=page.getByRole('textbox',{name:'Feedback message',exact:true});await expect(message).toBeEnabled();await message.fill('Draft stays local until an explicit online send.');
 await expect(page.getByRole('button',{name:'Send feedback',exact:true})).toBeDisabled();
 await expect(page.getByRole('status')).toContainText('Connect and turn Online on to send');
 await expect(page.getByText(/Do not include private notes or personal information/)).toBeVisible();
});

test('feedback keeps the draft and shows the service response when delivery fails',async({page})=>{
 await page.route('https://babelshelf-feedback-api.unjuno-org.workers.dev/v1/feedback',async route=>{
  if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type'}});
  return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'feedback-unavailable'})});
 });
 await page.goto('/');
 const connection=page.getByRole('button',{name:/^(Online|Offline) · Tap to switch/});
 if((await connection.innerText()).startsWith('Offline'))await connection.click();
 await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Send feedback',exact:true}).click();
 const message=page.getByRole('textbox',{name:'Feedback message',exact:true});await message.fill('Delivery diagnostic fixture');
 await page.getByRole('button',{name:'Send feedback',exact:true}).click();
 await expect(page.locator('section[aria-label="Feedback"]').getByRole('status')).toContainText('503 · feedback-unavailable');
 await expect(message).toHaveValue('Delivery diagnostic fixture');
});

test('Restore backup opens a review for an exported local archive',async({page},testInfo)=>{
 await page.goto('/');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Local files',exact:true}).click();
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export backup',exact:true}).click();
 const download=await downloadPromise,filePath=testInfo.outputPath('restore-flow.brainpack');await download.saveAs(filePath);
 const chooserPromise=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Restore backup',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Choose a backup file. Nothing changes until you confirm a restore.'})).toBeVisible();
 const chooser=await chooserPromise;await chooser.setFiles(filePath);
 const review=page.getByRole('dialog',{name:'Restore backup?'});await expect(review).toBeVisible();await expect(review).toContainText('records');
 await review.getByRole('button',{name:'Cancel',exact:true}).click();
});

test('Restore backup imports a saved file into a separate empty profile',async({page,browser},testInfo)=>{
 const content='Restore round-trip marker R18-7264';
 await page.goto('/');const appUrl=new URL('/',page.url()).toString();
 await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Memory',exact:true}).click();await page.getByRole('button',{name:'Open Inbox'}).click();
 await page.getByRole('button',{name:'New file'}).click();await page.getByRole('textbox',{name:'File name'}).fill('R18 restore round trip');await page.getByRole('textbox',{name:'New file content'}).fill(content);await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('main')).toContainText(content);
 await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Local files',exact:true}).click();
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export backup',exact:true}).click();const download=await downloadPromise,filePath=testInfo.outputPath('restore-round-trip.brainpack');await download.saveAs(filePath);
 const isolated=await browser.newContext();
 try{
  const restored=await isolated.newPage();await restored.goto(appUrl);await restored.getByRole('button',{name:'Input',exact:true}).click();await restored.getByRole('menuitem',{name:'Settings',exact:true}).click();await restored.getByRole('button',{name:'Local files',exact:true}).click();
  const chooserPromise=restored.waitForEvent('filechooser');await restored.getByRole('button',{name:'Restore backup',exact:true}).click();await (await chooserPromise).setFiles(filePath);
  const review=restored.getByRole('dialog',{name:'Restore backup?'});await expect(review).toBeVisible();await expect(review.getByText('New · 1 record',{exact:true})).toBeVisible();const restore=review.getByRole('button',{name:'Restore new',exact:true});await expect(restore).toBeEnabled();await restore.click();
  await expect(restored.getByRole('status')).toContainText('Restored ·');
  await restored.getByRole('button',{name:'Input',exact:true}).click();await restored.getByRole('menuitem',{name:'Memory',exact:true}).click();await restored.getByRole('button',{name:'Open Inbox'}).click();await restored.getByRole('button',{name:'Open R18 restore round trip.md',exact:true}).click();await expect(restored.locator('main')).toContainText(content);
 }finally{await isolated.close();}
});

test('Connection separates cached app readiness from Home Screen launch mode',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Connection',exact:true}).click();
 await expect(page.getByText('App shell',{exact:true})).toBeVisible();
 const shell=page.getByRole('status',{name:'App shell status',exact:true});
 await expect(shell).not.toHaveText('Installed');
 await expect(page.getByRole('status',{name:'Launch mode',exact:true})).toHaveText('Browser tab');
 await expect(page.getByText('Text model files',{exact:true})).toBeVisible();
 await expect(page.getByRole('status',{name:'Text model file status',exact:true})).not.toHaveText('Files present');
 await expect(page.getByRole('status',{name:'Text runtime status',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Open model setup',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Models',exact:true})).toBeVisible();
});

test('Connection endpoint draft saves to local settings and survives reload',async({page})=>{
 const endpoint='https://search.example/api';
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Connection',exact:true}).click();
 const address=page.getByRole('textbox',{name:'RustXNG search address',exact:true});
 await address.fill(endpoint);
 await page.getByRole('button',{name:'Save address',exact:true}).click();
 await expect(page.locator('.preview-toast')).toContainText('RustXNG address saved');
 await expect(page.getByRole('button',{name:'Save address',exact:true})).toBeDisabled();
 await page.reload();
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Connection',exact:true}).click();
 await expect(page.getByRole('textbox',{name:'RustXNG search address',exact:true})).toHaveValue(endpoint);
});

test('pinned LFM3 context window is selectable and persists without loading model weights',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await expect(page.getByRole('button',{name:'Set up text model'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Browse text models'})).toBeVisible();
 await page.getByText('More text options',{exact:true}).click();
 const section=page.getByRole('region',{name:'LFM3 context window',exact:true}),group=section.getByRole('group',{name:'LFM3 context window',exact:true});
 await expect(group).toBeVisible();
 await expect(group.getByRole('button',{name:'8K',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(section.getByRole('status')).toContainText('Matching parts of earlier prompts');
 await group.getByRole('button',{name:'16K',exact:true}).click();
 await expect(section.getByRole('status')).toContainText('Prompt reuse is off at 16K');
 await group.getByRole('button',{name:'256K',exact:true}).click();
 await expect(group.getByRole('button',{name:'256K',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(group.getByRole('button',{name:'16K',exact:true})).toBeVisible();
 await expect(section).toContainText('256K is the model maximum, not a recommended phone setting');
 await expect(section.getByRole('note')).toContainText('try 8K first if model loading is slow');
 await expect(page.getByRole('note',{name:'256K context may need more memory'})).toContainText('not a phone recommendation');
 await expect(page.getByRole('button',{name:'Use 16K',exact:true})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByText('More text options',{exact:true}).click();
 await expect(page.getByRole('group',{name:'LFM3 context window',exact:true}).getByRole('button',{name:'256K',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Use 16K',exact:true}).click();
 await expect(page.getByRole('group',{name:'LFM3 context window',exact:true}).getByRole('button',{name:'16K',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('note',{name:'256K context may need more memory'})).toHaveCount(0);
 await page.reload();
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByText('More text options',{exact:true}).click();
 await expect(page.getByRole('group',{name:'LFM3 context window',exact:true}).getByRole('button',{name:'16K',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByText('Loaded',{exact:true})).toHaveCount(0);
});

test('Developer model tests use a bounded LFM3 context without changing the saved context',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByText('More text options',{exact:true}).click();
 const group=page.getByRole('group',{name:'LFM3 context window',exact:true});
 await group.getByRole('button',{name:'256K',exact:true}).click();
 await page.getByRole('button',{name:'Back to Settings',exact:true}).click();
 await page.locator('.settings-more').filter({hasText:'Developer'}).locator('summary').click();
 await page.getByRole('button',{name:'Developer',exact:true}).click();
 await page.locator('.device-test-steps').first().locator('summary').click();
 await page.getByRole('button',{name:'Performance',exact:true}).click();
 const run=page.getByRole('button',{name:'Run speed sample',exact:true});
 await expect(page.getByText(/unloaded LFM3 tests use at most an 8K context, or the model’s lower configured context/i)).toBeVisible();
 await run.click();
 await expect(page.getByRole('group',{name:'Large context test options',exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Run speed sample',exact:true})).toBeVisible();
});

test('LFM3 runtime has a separate visible prepare or local-check action',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 const text=page.locator('[data-model-role="text"]');
 await expect(text.getByRole('button',{name:'Text model',exact:true})).toContainText('LFM3');
 const runtime=text.locator('.model-preparation').nth(1);
 await expect(runtime).toContainText('Runtime ·');
 await expect(runtime.getByRole('button')).toHaveAttribute('aria-label',/^(Prepare text runtime|Check local text runtime files|Check text runtime)$/);
 await expect(runtime.getByRole('button')).toBeVisible();
});

test('older schema-1 settings keep the selected model until an explicit edit adds a history revision',async({page})=>{
 await page.goto('/');await expect(page.getByRole('button',{name:'Input',exact:true})).toBeVisible();
 const legacyBody=await page.evaluate(async()=>{
  const {KnowledgeStore}=await import('/src/knowledge-store.ts');const store=new KnowledgeStore();
  try{const db=await store.open();return await new Promise<string>((resolve,reject)=>{
   const tx=db.transaction(['notes'],'readwrite'),notes=tx.objectStore('notes'),request=notes.get('settings-models');let body='';
   request.onsuccess=()=>{const record=request.result;if(!record){tx.abort();return;}const revision=record.revisions.at(-1),match=revision.body.match(/^# Models\n\n```json\n([\s\S]+)\n```\n?$/);if(!match){tx.abort();return;}const models=JSON.parse(match[1]);models.schemaVersion=1;models.textModel='2B';for(const key of ['textLibrary','decisionLibrary','transcriptionLanguage','ocrModel','ocrLibrary','ocrLanguage','visionModel','visionLibrary','customModels','customDecisionModels','customSpeechModels','customVisionModels','customSets','lfm3ContextTokens'])delete models[key];body=`# Models\n\n\`\`\`json\n${JSON.stringify(models,null,2)}\n\`\`\`\n`;revision.body=body;notes.put(record);};
   tx.oncomplete=()=>resolve(body);tx.onabort=()=>reject(tx.error??Error('Legacy settings fixture failed'));tx.onerror=()=>reject(tx.error??Error('Legacy settings fixture failed'));
  });}finally{store.close();}
 });
 await page.reload();await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Models',exact:true}).click();
 await expect(page.getByRole('button',{name:'Text model',exact:true})).toContainText('Bonsai 2 · 2B');
 const readBack=async()=>page.evaluate(async()=>{const {KnowledgeStore}=await import('/src/knowledge-store.ts');const store=new KnowledgeStore();try{const db=await store.open();return await new Promise<any>((resolve,reject)=>{const tx=db.transaction(['notes'],'readonly'),request=tx.objectStore('notes').get('settings-models');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}finally{store.close();}});
 const untouched=await readBack();expect(untouched.revisions.at(-1).body).toBe(legacyBody);expect(untouched.revisions).toHaveLength(1);
 await page.getByRole('button',{name:'Browse text models',exact:true}).click();await page.getByRole('button',{name:'Add LFM3 · 1.7B · Q8_0',exact:true}).click();
 const saved=await readBack(),latest=JSON.parse(saved.revisions.at(-1).body.match(/```json\n([\s\S]+)\n```/)[1]);expect(saved.revisions).toHaveLength(2);expect(saved.revisions[0].body).toBe(legacyBody);expect(latest.textModel).toBe('lfm3-1.7b-q8-0');expect(latest.textLibrary).toContain('2B');expect(latest.textLibrary).toContain('lfm3-1.7b-q8-0');
});

test('one malformed settings file can be recovered without restoring the other settings',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('button',{name:'Input',exact:true})).toBeVisible();
 await page.evaluate(async()=>{
  const {KnowledgeStore}=await import('/src/knowledge-store.ts');
  const store=new KnowledgeStore();
  try{
   const db=await store.open();
   await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction(['notes'],'readwrite'),notes=tx.objectStore('notes'),request=notes.get('settings-appearance');
    request.onsuccess=()=>{if(!request.result){tx.abort();reject(Error('Appearance settings missing'));return;}const record=request.result;record.revisions.at(-1).body='invalid settings body';notes.put(record);};
    tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error??Error('Corruption fixture failed'));
   });
  }finally{store.close();}
 });
 await page.reload();
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Settings need recovery');
 await page.getByRole('button',{name:'Recover Appearance settings'}).click();
 await expect(page.getByRole('button',{name:'Recover Appearance settings'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Models',exact:true})).toBeVisible();
});

test('offline initial setup offers a local import path for a missing selected text model',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:'Initial setup',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Initial preparation'})).toBeVisible();
 await expect(page.getByRole('switch',{name:'Allow model downloads'})).not.toBeChecked();
 await expect(page.getByRole('button',{name:'Prepare',exact:true})).toBeDisabled();
 await expect(page.getByRole('dialog',{name:'Initial preparation'})).toContainText('Turn on downloads to prepare missing files.');
 const chooserPromise=page.waitForEvent('filechooser');
 await page.getByRole('button',{name:'Choose local files',exact:true}).click();
 const chooser=await chooserPromise;
 expect(chooser.isMultiple()).toBe(true);
 await chooser.setFiles([]);
});

test('verified LFM3 Q8 candidate can be selected without changing the default or downloading implicitly',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByText('More text options',{exact:true}).click();
 await page.getByRole('button',{name:'Browse text models',exact:true}).click();
 await page.getByRole('button',{name:'Add LFM3 · 1.7B · Q8_0',exact:true}).click();
 await expect(page.getByRole('button',{name:'Text model',exact:true})).toContainText('LFM3 · 1.7B · Q8_0');
 await expect(page.getByRole('button',{name:'Initial setup',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Initial setup',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Initial preparation'});
 await expect(dialog).toContainText('LFM3 · 1.7B · Q8_0');
 await expect(dialog).toContainText('1873.8 MB');
 await expect(dialog.getByRole('switch',{name:'Allow model downloads'})).not.toBeChecked();
 await expect(dialog.getByRole('button',{name:'Prepare',exact:true})).toBeDisabled();
});

test('current model choices can be saved as a Memory-backed model set and remain available after reload',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:/Model set ·/}).click();
 await expect(page.getByRole('heading',{name:'Model set'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Text models',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Compact local set',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:/Compact local media set LFM3 IQ3_M/})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Complete local set',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Save current as set'}).click();
 await page.getByRole('textbox',{name:'Model set name'}).fill('My reading setup');
 await page.getByRole('textbox',{name:'Model set detail'}).fill('Text only');
 await page.getByRole('button',{name:'Save set'}).click();
 await expect(page.getByRole('button',{name:/My reading setup/})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:/Model set ·/}).click();
 await expect(page.getByRole('button',{name:/My reading setup/})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Saved by you',exact:true})).toBeVisible();
});

test('compact LFM3 IQ3_M media set is selectable without preparing model files',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:/Model set ·/}).click();
 await page.getByRole('button',{name:/Compact local media set LFM3 IQ3_M/}).click();
 await expect(page.getByRole('heading',{name:'Review model set'})).toBeVisible();
 await expect(page.getByText(/Applying a set does not prepare files/)).toBeVisible();
 await page.getByRole('button',{name:'Apply set'}).click();
 await expect(page.getByText('Set selected · files are prepared separately')).toBeVisible();
 await expect(page.getByRole('button',{name:'Prepare models'})).toBeVisible();
 await page.getByRole('button',{name:'Done'}).click();
 await expect(page.getByRole('button',{name:'Text model',exact:true})).toContainText('IQ3_M');
 await expect(page.getByRole('button',{name:'Vision model',exact:true})).toContainText(/LFM2\.5-VL.*450M/);
});

test('a model set reviews role changes before applying and never prepares files implicitly',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:/Model set ·/}).click();
 await page.getByRole('button',{name:/Bonsai 2 · 2B/}).click();
 await expect(page.getByRole('heading',{name:'Review model set'})).toBeVisible();
 await expect(page.getByText('Text',{exact:true})).toBeVisible();
 await expect(page.getByText(/Applying a set does not prepare files/)).toBeVisible();
 await page.getByRole('button',{name:'Apply set'}).click();
 await expect(page.getByText('Set selected · files are prepared separately')).toBeVisible();
 await expect(page.getByRole('button',{name:'Prepare models'})).toBeVisible();
 await page.getByRole('button',{name:'Done'}).click();
 await expect(page.getByRole('button',{name:'Text model',exact:true})).toContainText('Bonsai 2 · 2B');
});

test('a named palette edited in Memory appears as an explicit Appearance choice',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Appearance',exact:true}).click();
 await expect(page.getByRole('button',{name:'Default',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Edit appearance file',exact:true}).click();
 await page.getByRole('button',{name:'Edit',exact:true}).click();
 const editor=page.getByRole('textbox',{name:'Markdown content'}),body=await editor.inputValue(),match=body.match(/^# [^\n]+\n\n```json\n([\s\S]+)\n```\n?$/);
 expect(match).not.toBeNull();
 const settings=JSON.parse(match![1]);
 settings.paletteRegistry=[{id:'palette-night-garden',name:'Night garden',canvas:'#101820',text:'#f2f5f7',surface:'#203040',surfaceText:'#f2f5f7',accent:'#76e3c1',accentText:'#102018',muted:'#d1dae1',border:'#506070'}];
 settings.activePaletteId='palette-night-garden';
 await editor.fill(`# Appearance\n\n\`\`\`json\n${JSON.stringify(settings,null,2)}\n\`\`\`\n`);
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Appearance',exact:true}).click();
 await expect(page.getByRole('button',{name:'Night garden',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Default',exact:true}).click();
 await expect(page.getByRole('button',{name:'Default',exact:true})).toHaveAttribute('aria-pressed','true');
});

test('feedback only clears the draft after a server receipt and separates worker refusal from HTTP 405',async({page})=>{
 const requests:unknown[]=[];
 await page.route('https://babelshelf-feedback-api.unjuno-org.workers.dev/v1/feedback',async route=>{
  const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type','access-control-expose-headers':'X-BabelShelf-Failure'};
  if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
  requests.push(route.request().postDataJSON());
  if(requests.length===1)return route.fulfill({status:405,headers:{...headers,'X-BabelShelf-Failure':'method'},body:'Method unavailable'});
  if(requests.length===2)return route.fulfill({status:405,headers,json:{error:'method-not-allowed'}});
  if(requests.length===3)return route.fulfill({status:200,headers,contentType:'text/html',body:'wrong route'});
  return route.fulfill({status:201,headers,json:{ok:true}});
 });
 await page.goto('/');
 const connection=page.getByRole('button',{name:/^(Online|Offline) · Tap to switch/});
 if((await connection.innerText()).startsWith('Offline'))await connection.click();
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Send feedback',exact:true}).click();
 const message=page.getByRole('textbox',{name:'Feedback message',exact:true}),button=page.getByRole('button',{name:'Send feedback',exact:true});
 const status=page.locator('section[aria-label="Feedback"]').getByRole('status');
 const draft='Do not discard my local draft';
 await message.fill(draft);
 for(const detail of ['App blocked feedback (405)','Feedback service returned 405','Delivery unconfirmed']){
  await button.click();
  await expect(status).toContainText(detail);
  await expect(message).toHaveValue(draft);
 }
 await button.click();
 await expect(status).toContainText('Sent · saved for product development');
 await expect(message).toHaveValue('');
 expect(requests).toEqual(Array(4).fill({message:draft,category:'usability',build:expect.stringMatching(/^.{0,64}$/)}));
});
