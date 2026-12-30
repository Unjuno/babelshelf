import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {inspectShellAssets} from '../scripts/qa/shell-assets.mjs';

test('delivery checks every runtime part and its position even with a valid whole file',async t=>{
 const requests=[],assets=new Map();
 const server=createServer((req,res)=>{
  requests.push(req.url);
  res.writeHead(assets.has(req.url)?200:404);
  res.end(assets.get(req.url));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>server.close());
 const base='http://127.0.0.1:'+server.address().port+'/';
 function asset(path,body){
  assets.set(path.slice(1),body);
  return {path,bytes:body.length,sha256:createHash('sha256').update(body).digest('hex')};
 }
 const file=asset('./runtime.wasm','abc');
 const part=i=>'./runtime-parts/'+file.sha256+'-000'+i+'.bin';
 file.parts=[asset(part(0),'ab'),asset(part(1),'c')];
 const check=async(transport=true)=>{
  requests.length=0;
  return inspectShellAssets({base,files:[file],transport});
 };
 assert.ok((await check()).every(r=>r.match));
 assert.deepEqual(requests,['/runtime.wasm',part(0).slice(1),part(1).slice(1)]);
 file.parts.reverse();
 assert.ok((await check()).some(r=>!r.match));
 file.parts.reverse();
 assets.delete(part(0).slice(1));
 const failed=(await check()).filter(r=>!r.match);
 assert.deepEqual(failed.map(r=>[r.path,r.status]),[[part(0),404]]);
 assert.equal(requests.at(-1),part(1).slice(1));
 assert.ok((await check(false)).every(r=>r.match));
 assert.deepEqual(requests,['/runtime.wasm']);
 file.parts[0].bytes++;
 await assert.rejects(check(),/Invalid runtime part sizes/);
 file.parts[0].bytes--;
 file.parts[0].path='../outside';
 await assert.rejects(check(),/Invalid shell asset path/);
});

test('delivery limits overlapping file checks and reports in manifest order',async t=>{
 let active=0,peak=0;
 const server=createServer((req,res)=>{
  active++;peak=Math.max(peak,active);
  setTimeout(()=>{res.end(req.url);active--;},req.url==='/one'?40:5);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>server.close());
 const base='http://127.0.0.1:'+server.address().port+'/';
 const files=['one','two','three'].map(name=>({path:'./'+name,bytes:name.length+1,sha256:createHash('sha256').update('/'+name).digest('hex')}));
 const serial=await inspectShellAssets({base,files,transport:true});
 assert.equal(peak,1);
 peak=0;
 const parallel=await inspectShellAssets({base,files,transport:true,concurrency:2});
 assert.deepEqual(parallel,serial);
 assert.ok(parallel.every(receipt=>receipt.match));
 assert.equal(peak,2);
 await assert.rejects(inspectShellAssets({base,files,concurrency:5}),/Invalid shell verification concurrency/);
});
