import {expect,test,type Page} from '@playwright/test';

test('initial preparation does not present a partial asset estimate as a maximum',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:'Initial setup',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Initial preparation'});
 await expect(dialog.getByText(/Estimated assets · .* MB/)).toBeVisible();
 await expect(dialog.getByText("Storage is a browser estimate, not a capacity guarantee. Completed model download ranges stay on this device if the browser's storage limit interrupts setup.",{exact:true})).toBeVisible();
 await expect(dialog.getByRole('switch',{name:'Allow model downloads'})).not.toBeChecked();
});

test('a worker change revokes runtime readiness, ignores old replies and checks locally',async({page})=>{
 await page.addInitScript(()=>{
  const requests:{acquire:boolean;port:MessagePort;id:string}[]=[],canceled:string[]=[];
  function controller(){
   return {postMessage:(message:any,ports:MessagePort[])=>{
    if(message.type==='prepare-product-assets'&&message.role==='text-lfm3'){
     requests.push({acquire:message.acquire,port:ports[0],id:message.operationId});
    }else if(message.type==='cancel-product-assets')canceled.push(message.operationId);
   }};
  }
  const worker=navigator.serviceWorker;
  let current=controller();
  Object.defineProperty(worker,'controller',{configurable:true,get:()=>current});
  (window as any).runtimeProbe={
   change(){current=controller();worker.dispatchEvent(new Event('controllerchange'));},
   replies:()=>requests.map(({acquire,id})=>({acquire,canceled:canceled.includes(id)})),
   complete(index:number,ok:boolean){
    requests[index].port.postMessage(ok?{status:'prepared',role:'text-lfm3',assets:1,bytes:42}:
      {status:'failed',error:'No local runtime',code:'runtime-not-prepared'});
   },
  };
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 const text=page.locator('[data-model-role="text"]');
 const calls=()=>page.evaluate(()=>(window as any).runtimeProbe.replies());
 await expect.poll(calls).toEqual([{acquire:false,canceled:false}]);
 await expect(text.getByText('Runtime · Checking',{exact:true})).toBeVisible();
 await page.evaluate(()=>(window as any).runtimeProbe.change());
 await expect.poll(calls).toEqual([{acquire:false,canceled:true},{acquire:false,canceled:false}]);
 await page.evaluate(()=>{(window as any).runtimeProbe.complete(0,true);(window as any).runtimeProbe.complete(1,false);});
 await expect(text.getByText('Runtime · Not prepared',{exact:true})).toBeVisible();
 await text.getByRole('button',{name:'Check local text runtime files'}).click();
 await expect.poll(calls).toHaveLength(3);
 await page.evaluate(()=>(window as any).runtimeProbe.complete(2,true));
 await expect(text.getByText('Runtime · Prepared',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Offline · Tap to switch Online'}).click();
 await text.getByRole('button',{name:'Check text runtime'}).click();
 await expect.poll(calls).toHaveLength(4);
 await expect(text.getByRole('button',{name:'Stop',exact:true})).toBeVisible();
 await text.getByRole('button',{name:'Stop',exact:true}).click();
 await expect.poll(async()=>(await calls())[3]).toEqual({acquire:false,canceled:true});
 await expect(text.getByText('Runtime · Check unavailable',{exact:true})).toBeVisible();
 await text.getByRole('button',{name:'Check runtime',exact:true}).click();
 await expect.poll(calls).toHaveLength(5);
 await page.evaluate(()=>(window as any).runtimeProbe.complete(4,false));
 await expect(text.getByText('Runtime · Not prepared',{exact:true})).toBeVisible();
 expect((await calls()).every((call:{acquire:boolean})=>!call.acquire)).toBe(true);
});

test('LFM3 initial setup shows model weights and runtime as separate assets',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:'Initial setup',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Initial preparation'});
 await expect(dialog.getByText('LFM3 · 1.7B · QAD Q4_0 · model',{exact:true})).toBeVisible();
 await expect(dialog.getByText('LFM3 runtime',{exact:true})).toBeVisible();
});

test('a low browser quota estimate is clear without changing the download setting',async({page})=>{
 await page.addInitScript(()=>{
  const storage=navigator.storage;
  Object.defineProperty(navigator,'storage',{configurable:true,value:new Proxy(storage,{get(target,key){if(key==='estimate')return async()=>({usage:900_000_000,quota:1_000_000_000});const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;}})});
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:'Initial setup',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Initial preparation'});
 await expect(dialog.getByText('Available storage estimate is below selected files · setup may fail.',{exact:true})).toBeVisible();
 await expect(dialog.getByRole('switch',{name:'Allow model downloads'})).not.toBeChecked();
 await expect(dialog.getByRole('button',{name:'Prepare',exact:true})).toBeDisabled();
});

test('the Q8 image and audio set persists without an implicit download',async({page})=>{
 const remote:string[]=[];page.on('request',request=>{if(/^https?:/.test(request.url())&&!request.url().startsWith('http://127.0.0.1:'))remote.push(request.url());});
 await page.goto('/');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();await page.getByRole('button',{name:/Model set ·/}).click();
 await page.getByRole('button',{name:/^Text \+ image \+ audio · Q8/}).click();
 await expect(page.getByText(/LFM3 Q8_0 · Whisper tiny · Tesseract 7/)).toBeVisible();
 await page.getByRole('button',{name:'Apply set',exact:true}).click();
 await expect(page.getByText('Set selected · files are prepared separately',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Done',exact:true}).click();await page.reload();
 await expect(page.getByRole('heading',{name:'Models',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Model set · Text + image + audio · Q8',exact:true})).toBeVisible();
 await expect.poll(()=>page.evaluate(async()=>{const {KnowledgeStore}=await import('/src/knowledge-store.ts');const {parsePreference}=await import('/src/preference-records.ts');const store=new KnowledgeStore();try{const note=(await store.all()).find((item:any)=>item.id==='settings-models');if(!note)return null;const value=parsePreference('models',note.revisions.at(-1).body);return {selected:[value.textModel,value.transcriptionModel,value.ocrModel,value.visionModel],original:parsePreference('models',note.revisions[0].body).textModel,revisionCount:note.revisions.length};}finally{store.close();}})).toEqual({selected:['lfm3-1.7b-q8-0','whisper-tiny','tesseract-7','lfm25-vl-450m-q4f16'],original:'lfm3-1.7b-qad-q4-0',revisionCount:2});
 expect(remote).toEqual([]);
});

test('Decision setup reviews its own runtime while offline, before any deferred worker or download',async({page})=>{
 const workers:string[]=[];
 page.on('worker',worker=>workers.push(worker.url()));
 await page.addInitScript(()=>{
  const probes:boolean[]=[];
  (window as any).decisionProbes=probes;
  const controller={postMessage:(message:any,ports:MessagePort[])=>{
   if(message.type!=='prepare-product-assets')return;
   if(message.role==='decision')probes.push(message.acquire);
   ports[0].postMessage({status:'failed',error:'No local runtime',code:'runtime-not-prepared',totalBytes:29388000});
  }};
  Object.defineProperty(navigator.serviceWorker,'controller',{configurable:true,get:()=>controller});
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:'Browse decision models',exact:true}).click();
 await page.getByRole('button',{name:/Add Open d1.*600M/}).click();
 const section=page.locator('[data-model-role="decision"]');
 await expect(section.getByRole('status')).toHaveText('Decision runtime required · model files not checked');
 await section.getByText('More decision options',{exact:true}).click();
 await expect(section.getByRole('button',{name:'Load decision model'})).toBeDisabled();
 await expect(section.getByRole('button',{name:/Supply files for selected Open d1/})).toBeDisabled();
 await section.getByRole('button',{name:'Set up decision runtime'}).click();
 const sheet=page.getByRole('dialog',{name:'Initial preparation'});
 await expect(sheet.getByText('Decision runtime',{exact:true})).toBeVisible();
 await expect(sheet.getByText('29.4 MB',{exact:true})).toBeVisible();
 await expect(sheet.getByText('LFM3 runtime')).toHaveCount(0);
 await expect(sheet.getByRole('switch',{name:'Allow model downloads'})).not.toBeChecked();
 await expect(sheet.getByRole('button',{name:'Prepare',exact:true})).toBeDisabled();
 await expect(sheet.getByRole('button',{name:'Prepare runtime only'})).toBeDisabled();
 await sheet.getByRole('button',{name:'Cancel'}).click();
 await expect(sheet).toBeHidden();
 const probes=await page.evaluate(()=>(window as any).decisionProbes as boolean[]);
 expect(probes.length).toBeGreaterThan(0);
 expect(probes).not.toContain(true);
 expect(workers.some(url=>url.includes('decision-worker'))).toBe(false);
});

async function holdDecisionCheck(page:Page){
 // Allow the local role check but hold its status reply. This exercises
 // controls only, independently of the machine's model files or GPU.
 await page.addInitScript(()=>{
  const controller={postMessage:(message:any,ports:MessagePort[])=>{
   if(message.type!=='prepare-product-assets')return;
   ports[0].postMessage(message.role==='decision'
    ?{status:'prepared',role:message.role,assets:1,bytes:1,downloadedBytes:0}
    :{status:'failed',error:'Not installed',code:'runtime-not-prepared'});
  }};
  Object.defineProperty(navigator.serviceWorker,'controller',{configurable:true,get:()=>controller});
  window.Worker=new Proxy(window.Worker,{construct(Target,args){
   if(!String(args[0]).includes('decision-worker'))return Reflect.construct(Target,args);
   return {onmessage:null as null|((event:MessageEvent)=>void),terminate(){},postMessage(message:any){
    if(message.type!=='status')throw Error('Unexpected Decision operation');
    const send=(value:object)=>this.onmessage?.(new MessageEvent('message',{data:{id:message.id,...value}}));
    (window as any).finishD1Status=()=>send({value:{loaded:false,prepared:false,bytes:0}});
    queueMicrotask(()=>send({progress:'Checking local D1 files'}));
   }};
  }});
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 await page.getByRole('button',{name:'Browse decision models',exact:true}).click();
 await page.getByRole('button',{name:/Add Open d1.*600M/}).click();
 const decision=page.locator('[data-model-role="decision"]');
 await expect(decision.getByRole('status')).toHaveText('Checking local D1 files');
 return decision;
}

test('a cold native planner leaves Decision idle until Models is opened',async({page})=>{
 const decision=await holdDecisionCheck(page);
 await page.evaluate(()=>(window as any).finishD1Status());
 await expect(decision.getByRole('status')).toHaveText('Not prepared · text decisions');
 await expect(decision.getByText(/The selected Text model chooses actions itself/)).toBeVisible();
 await decision.getByText('More decision options',{exact:true}).click();
 await expect(decision.getByText(/Loading Decision unloads Text/)).toBeVisible();
 const input=page.getByRole('button',{name:'Input',exact:true});
 await input.click();
 await input.click();
 const draft=page.getByRole('textbox',{name:'Message',exact:true});
 await expect(draft).toBeVisible();
 await page.reload();
 await draft.fill('Keep this draft through a local check.');
 await expect(page.getByRole('button',{name:'Send',exact:true})).toBeEnabled();
 await input.click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 const models=page.getByRole('button',{name:'Models',exact:true});
 await expect(models).toBeVisible();
 expect(await page.evaluate(()=>typeof (window as any).finishD1Status)).toBe('undefined');
 await models.click();
 await expect(decision.getByRole('status')).toHaveText('Checking local D1 files');
 await page.evaluate(()=>(window as any).finishD1Status());
 await expect(decision.getByRole('status')).toHaveText('Not prepared · text decisions');
 await input.click();
 await input.click();
 await expect(draft).toHaveValue('Keep this draft through a local check.');
 // Returning to chat retains the last Settings panel in memory. A controller
 // change must not turn that hidden panel into a new model check.
 await page.evaluate(()=>{
  delete (window as any).finishD1Status;
  navigator.serviceWorker.dispatchEvent(new Event('controllerchange'));
 });
 await input.click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await expect(models).toBeVisible();
 expect(await page.evaluate(()=>typeof (window as any).finishD1Status)).toBe('undefined');
 await models.click();
 await expect(decision.getByRole('status')).toHaveText('Checking local D1 files');
 await page.evaluate(()=>(window as any).finishD1Status());
});

test('model pickers wait for the same Decision check as their import handlers',async({page})=>{
 const decision=await holdDecisionCheck(page);
 const text=page.locator('[data-model-role="text"]');
 await text.getByText('More text options',{exact:true}).click();
 const add=text.getByRole('button',{name:'Add new text model from GGUF'});
 for(const name of ['More speech options','More image options','More decision options']){
  await page.getByText(name,{exact:true}).click();
 }
 const pickers=[
  add,
  text.getByRole('button',{name:/Install local files for selected text model/}),
  page.getByRole('button',{name:'Add new speech model (Whisper ONNX)'}),
  page.getByRole('button',{name:'Add local LFM2-VL ONNX model'}),
  decision.getByRole('button',{name:'Add new D1 decision model from ONNX'}),
 ];
 for(const picker of pickers)await expect(picker).toBeDisabled({timeout:2000});
 await page.evaluate(()=>(window as any).finishD1Status());
 for(const picker of pickers)await expect(picker).toBeEnabled();
 const [chooser]=await Promise.all([page.waitForEvent('filechooser'),add.click()]);
 expect(await chooser.element().getAttribute('aria-label')).toBe('Custom model files');
 await chooser.setFiles([]);
});

test('a newly activated worker does not start a passive model check that blocks the confirmed update',async({page})=>{
 const decision=await holdDecisionCheck(page);
 await page.evaluate(()=>(window as any).finishD1Status());
 await expect(decision.getByRole('status')).toHaveText('Not prepared · text decisions');
 await page.getByRole('button',{name:'Offline · Tap to switch Online'}).click();
 await page.evaluate(()=>{
  const container=navigator.serviceWorker;
  const prior=container.controller!;
  let checks=0;
  const next=Object.assign(new EventTarget(),{
   state:'installed',
   postMessage(message:any,ports:MessagePort[]){
    if(message.type!=='activate-update'){
     if(message.type==='prepare-product-assets'&&message.role==='decision')checks++;
     prior.postMessage(message,ports);
     return;
    }
    this.state='activating';
    Object.defineProperty(container,'controller',{configurable:true,get:()=>next});
    container.dispatchEvent(new Event('controllerchange'));
    (window as any).activate=()=>{
     this.state='activated';
     this.dispatchEvent(new Event('statechange'));
    };
   },
  });
  (window as any).checks=()=>checks;
  Object.defineProperty(container,'getRegistration',{configurable:true,value:async()=>({
   active:prior,waiting:next,installing:null,update:async()=>{},
  })});
 });
 const update=page.getByRole('button',{name:'Update app'});
 await expect(update).not.toHaveAttribute('data-blocked','true');
 await update.click();
 await page.getByRole('dialog',{name:'App update'}).getByRole('button',{name:'Update app'}).click();
 await page.waitForFunction(()=>typeof (window as any).activate==='function');
 await expect(decision.getByRole('status')).toHaveText(/Checking/);
 await page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 expect(await page.evaluate(()=>(window as any).checks())).toBe(0);
 await Promise.all([
  page.waitForEvent('domcontentloaded',{timeout:10000}),
  page.evaluate(()=>(window as any).activate()),
 ]);
 // The newly loaded page should now check its own files. Let that
 // foreground status finish before looking for the queued notice.
 await expect(decision.getByRole('status')).toHaveText('Checking local D1 files');
 await page.evaluate(()=>(window as any).finishD1Status());
 await expect(page.getByText('App updated',{exact:true})).toBeVisible();
});

test('the text review uses the verified balance without acquiring on behalf of the user',async({page})=>{
 await page.addInitScript(()=>{
  const attempts:boolean[]=[];
  (window as any).runtimeDownloads=attempts;
  const controller={postMessage:(message:any,ports:MessagePort[])=>{
   if(message.type!=='prepare-product-assets')return;
   attempts.push(message.acquire);
   ports[0].postMessage({status:'failed',error:'Worker changed',code:'runtime-not-prepared',totalBytes:27500000,missingBytes:986024});
  }};
  Object.defineProperty(navigator.serviceWorker,'controller',{configurable:true,get:()=>controller});
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Review model setup'}).click();
 const dialog=page.getByRole('dialog',{name:'Initial preparation'});
 await expect(dialog.getByText('LFM3 runtime',{exact:true})).toBeVisible();
 await expect(dialog.getByText('1.0 MB',{exact:true})).toBeVisible();
 await expect(dialog.getByText('27.5 MB',{exact:true})).toHaveCount(0);
 await expect(dialog.getByRole('switch',{name:'Allow model downloads'})).not.toBeChecked();
 const attempts=await page.evaluate(()=>(window as any).runtimeDownloads as boolean[]);
 expect(attempts.length).toBeGreaterThan(0);
 expect(attempts).not.toContain(true);
});
