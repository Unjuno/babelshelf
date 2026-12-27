import {readFileSync} from 'node:fs';
import {expect,test} from '@playwright/test';

const pinned=JSON.parse(readFileSync(new URL('../src/lfm3-manifest.json',import.meta.url),'utf8')) as {file:{sha256:string;bytes:number}};

test('partial pinned model download is visibly discarded only after confirmation',async({page})=>{
 await page.goto('/tests/runtime-fixture.html');
 await page.evaluate(async({digest})=>{
  const root=await navigator.storage.getDirectory(),directory=await root.getDirectoryHandle('babelshelf-text-lfm3-v1',{create:true}),handle=await directory.getFileHandle(digest,{create:true}),writer=await handle.createWritable();
  await writer.write(new Uint8Array([1,2,3,4,5]));await writer.close();
 },{digest:pinned.file.sha256});
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 const discard=page.getByRole('button',{name:/Discard incomplete download/});await expect(discard).toBeVisible();
 await discard.click();const confirmation=page.getByRole('alertdialog',{name:'Discard incomplete model download'});
 await expect(confirmation).toContainText('only the incomplete download');await expect(confirmation).toContainText('Complete model files and saved data are not touched.');
 await confirmation.getByRole('button',{name:'Cancel'}).click();
 await expect(page.getByRole('button',{name:/Discard incomplete download/})).toBeVisible();
 await page.getByRole('button',{name:/Discard incomplete download/}).click();
 await page.getByRole('alertdialog',{name:'Discard incomplete model download'}).getByRole('button',{name:'Discard incomplete data'}).click();
 await expect(page.getByRole('button',{name:/Discard incomplete download/})).toHaveCount(0);
 expect(await page.evaluate(async({digest})=>{const root=await navigator.storage.getDirectory(),directory=await root.getDirectoryHandle('babelshelf-text-lfm3-v1');try{await directory.getFileHandle(digest);return true;}catch(error){return (error as DOMException).name!=='NotFoundError';}},{digest:pinned.file.sha256})).toBe(false);
});

test('a setup review budgets only committed ranges and leaves an interrupted file untouched',async({page})=>{
 const committed=16*1024*1024,size=committed+173;
 await page.addInitScript(({quota,usage})=>{
  Object.defineProperty(navigator.storage,'estimate',{value:async()=>({quota,usage})});
 },{quota:pinned.file.bytes+1024,usage:size});
 await page.goto('/tests/runtime-fixture.html');
 await page.evaluate(async({digest,size})=>{
  const directory=await (await navigator.storage.getDirectory()).getDirectoryHandle('babelshelf-text-lfm3-v1',{create:true});
  const writer=await (await directory.getFileHandle(digest,{create:true})).createWritable();
  await writer.truncate(size);
  await writer.close();
 },{digest:pinned.file.sha256,size});
 await page.goto('/');
 const kept=(committed/1e6).toFixed(1)+' MB';
 const left=((pinned.file.bytes-committed)/1e6).toFixed(1)+' MB';
 const welcome=page.getByRole('region',{name:'Welcome to BabelShelf'});
 await expect(welcome).toContainText(kept+' of the selected model is saved');
 await welcome.getByRole('button',{name:'Review model setup'}).click();
 const review=page.getByRole('dialog',{name:'Initial preparation'});
 await expect(review).toContainText(kept+' saved on this device. The download size shown excludes saved ranges.');
 await expect(review.getByText(left,{exact:true})).toBeVisible();
 await expect(review).toContainText('The full file will be verified before use.');
 await expect(review.getByRole('switch',{name:'Allow model downloads'})).not.toBeChecked();
 await review.getByRole('button',{name:'Cancel'}).click();
 await page.getByRole('button',{name:'Offline · Tap to switch Online'}).click();
 await page.getByRole('button',{name:'Update app'}).click();
 const update=page.getByRole('dialog',{name:'App update'});
 await expect(update).toContainText(kept+' of the selected model is saved');
 await update.getByRole('button',{name:'Cancel'}).click();
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 const text=page.locator('[data-model-role="text"]');
 await text.getByText('More text options',{exact:true}).click();
 await text.getByRole('button',{name:'Check device',exact:true}).click();
 await expect(text.getByRole('status').filter({hasText:'Browser storage estimate'})).toContainText('estimate covers the remaining '+left);
 expect(await page.evaluate(async digest=>{
  const directory=await (await navigator.storage.getDirectory()).getDirectoryHandle('babelshelf-text-lfm3-v1');
  return (await (await directory.getFileHandle(digest)).getFile()).size;
 },pinned.file.sha256)).toBe(size);
});

test('an interrupted worker refreshes the displayed balance before leaving setup',async({page})=>{
 // Reproduce a committed range and a subsequent storage failure. No model
 // request or inference is needed to check the OPFS-to-UI handoff.
 await page.addInitScript(({digest})=>{
  const controller={postMessage:(message:any,ports:MessagePort[])=>{
   if(message.type==='prepare-product-assets')ports[0].postMessage({
    status:'prepared',role:message.role,assets:1,bytes:1,downloadedBytes:0,
   });
  }};
  Object.defineProperty(navigator.serviceWorker,'controller',{configurable:true,get:()=>controller});
  window.Worker=new Proxy(window.Worker,{construct(Target,args){
   if(!String(args[0]).includes('lfm3-assets-worker'))return Reflect.construct(Target,args);
   return {onmessage:null as null|((event:MessageEvent)=>void),terminate(){},async postMessage(message:any){
    const directory=await (await navigator.storage.getDirectory()).getDirectoryHandle('babelshelf-text-lfm3-v1',{create:true});
    const writer=await (await directory.getFileHandle(digest,{create:true})).createWritable();
    await writer.truncate(16*1024*1024);await writer.close();
    this.onmessage?.(new MessageEvent('message',{data:{
     id:message.id,code:'storage-quota-exceeded',error:'The browser stopped accepting model data.',
    }}));
   }};
  }});
 },{digest:pinned.file.sha256});
 await page.goto('/');
 await page.getByRole('button',{name:'Offline · Tap to switch Online'}).click();
 await page.getByRole('button',{name:'Review model setup'}).click();
 const review=page.getByRole('dialog',{name:'Initial preparation'});
 await review.getByRole('button',{name:'Prepare',exact:true}).click();
 await expect(review).toContainText('The browser stopped accepting model data');
 await expect(review.getByRole('button',{name:'Review again'})).toBeVisible();
 await expect(review).not.toContainText('1049.6 MB');
 await review.getByRole('button',{name:'Cancel'}).click();
 await expect(page.getByRole('region',{name:'Welcome to BabelShelf'})).toContainText('16.8 MB of the selected model is saved');
 await page.getByRole('button',{name:'Update app'}).click();
 await expect(page.getByRole('dialog',{name:'App update'})).toContainText('16.8 MB of the selected model is saved');
});
