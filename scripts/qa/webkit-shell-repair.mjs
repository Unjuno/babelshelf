import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {join,resolve} from 'node:path';
import test from 'node:test';
import {chromium,webkit} from '../../design/prototype/node_modules/playwright-core/index.mjs';
import {requiresOfflineInstall} from '../product-worker.mjs';
import {createStaticHandler} from '../serve.mjs';
import {inspectShellAssets} from './shell-assets.mjs';

async function shell(page,type){
 return page.evaluate(type=>new Promise((resolve,reject)=>{
  const channel=new MessageChannel();
  const timer=setTimeout(()=>reject(Error('Worker timed out during '+type)),45000);
  channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data);};
  navigator.serviceWorker.controller.postMessage({type,operationId:'qa-'+type},[channel.port2]);
 }),type);
}

// WebKit's simulated network outage can reject navigation before worker
// interception. Stop the actual origin and require a worker-served document.
for(const engine of [chromium,webkit])test(engine.name()+' repairs one missing license archive and keeps the draft with the origin stopped',async t=>{
 const root=resolve('design/prototype/dist/app');
 const {files,build}=JSON.parse(await readFile(join(root,'build.json'),'utf8'));
 const installed=files.filter(requiresOfflineInstall);
 const archive=installed.find(file=>file.path.endsWith('.tar.gz'));
 assert.ok(archive?.downloadPath);
 const canonical=archive.path.slice(1),transport=archive.downloadPath.slice(1);
 let blockTransport=true;
 const requests=[],serve=createStaticHandler(root);
 const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname;
  requests.push(path);
  if(path===canonical||(blockTransport&&path===transport)){res.writeHead(404);res.end();return;}
  void serve(req,res);
 });
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
 function shutdown(){
  if(!server.listening)return;
  return new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
 }
 t.after(shutdown);
 const base='http://127.0.0.1:'+server.address().port+'/';
 assert.equal((await fetch(new URL(canonical,base))).status,404);
 requests.length=0;
 const browser=await engine.launch();
 t.after(()=>browser.close());
 const errors=[];
 async function start(){
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(60000);
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base);
  await page.getByRole('button',{name:'Offline · Tap to switch Online',exact:true}).click();
  return page;
 }
 let page=await start();
 const failure=page.getByRole('status').filter({hasText:'App file unavailable (HTTP 404)'});
 await failure.waitFor();
 assert.ok(requests.includes(transport));
 assert.ok(!requests.includes(canonical));
 blockTransport=false;
 requests.length=0;
 if(engine===chromium){
  await page.getByRole('button',{name:'Prepare offline app',exact:true}).click();
  await page.getByRole('button',{name:'Prepare offline app',exact:true}).click();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await failure.waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Input',exact:true}).click();
  await page.getByRole('button',{name:'Input',exact:true}).click();
 }else{
  // Windows WebKit loses CacheStorage readback after a failed install.
  // Independently test repair of an installed shell in a fresh context.
  await page.close();
  page=await start();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 }
 const ready={status:'ready',build};
 assert.deepEqual(await shell(page,'check-app-shell'),ready);
 assert.equal(requests.filter(path=>path===transport).length,1);
 assert.ok(!requests.includes(canonical));
 const draft='Unsent draft · 修復テスト';
 const input=page.getByRole('textbox',{name:'Message',exact:true});
 await input.fill(draft);
 // Only mutate the disposable test context's single cache entry.
 assert.equal(await page.evaluate(async({build,canonical})=>{
  const cache=await caches.open('babelshelf-product-'+build);
  return cache.delete(canonical);
 },{build,canonical}),true);
 assert.deepEqual(await shell(page,'check-app-shell'),{status:'missing',build});
 requests.length=0;
 assert.deepEqual(await shell(page,'recover-app-shell'),{status:'ready'});
 assert.deepEqual(await shell(page,'check-app-shell'),ready);
 assert.deepEqual(requests,[transport]);
 await page.getByRole('button',{name:'Online · Tap to switch Offline',exact:true}).click();
 await page.getByRole('button',{name:'Offline · Tap to switch Online',exact:true}).waitFor();
 await shutdown();
 await assert.rejects(fetch(base,{signal:AbortSignal.timeout(5000)}),error=>error.cause?.code==='ECONNREFUSED');
 const response=await page.reload();
 assert.equal(response?.status(),200);
 assert.equal(response.fromServiceWorker(),true);
 await input.waitFor();
 assert.equal(await input.inputValue(),draft);
 assert.deepEqual(await shell(page,'check-app-shell'),ready);
 const receipts=await page.evaluate(inspectShellAssets,{base,files:installed,transport:false});
 assert.deepEqual(receipts.filter(file=>!file.match),[]);
 assert.deepEqual(errors,[]);
});
