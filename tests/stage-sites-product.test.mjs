import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {fileURLToPath,pathToFileURL} from 'node:url';
import test from 'node:test';

test('Sites staging preserves the canonical WASM response and isolation headers',async t=>{
 const cwd=await mkdtemp(join(tmpdir(),'babelshelf-sites-test-'));
 t.after(()=>rm(cwd,{recursive:true,force:true}));
 const source=join(cwd,'design/prototype/dist/app');
 await mkdir(join(source,'assets'),{recursive:true});
 const raw=Buffer.alloc(25*1024*1024+1,42);
 const sha256=createHash('sha256').update(raw).digest('hex');
 const pin={path:'./assets/oversized.wasm',bytes:raw.length,sha256};
 await writeFile(join(source,pin.path),raw);
 await writeFile(join(source,'index.html'),'offline');
 await writeFile(join(source,'build.json'),JSON.stringify({build:'test',files:[pin]}));
 const script=fileURLToPath(new URL('../scripts/stage-sites-product.mjs',import.meta.url));
 const {stdout}=await promisify(execFile)(process.execPath,[script],{cwd});
 const {stage,compressed}=JSON.parse(stdout);
 t.after(()=>rm(stage,{recursive:true,force:true}));
 assert.equal(compressed,1);
 const worker=(await import(pathToFileURL(join(stage,'dist/server/index.js')))).default;
 assert.deepEqual(JSON.parse(await readFile(join(stage,'dist/client/build.json'),'utf8')),{build:'test',files:[pin]});
 await assert.rejects(readFile(join(stage,'dist/client',pin.path)),{code:'ENOENT'});
 const env={ASSETS:{async fetch(request){
  try{
   const body=await readFile(join(stage,'dist/client',new URL(request.url).pathname.slice(1)));
   return new Response(request.method==='HEAD'?null:body,{headers:{etag:'"compressed"'}});
  }catch{return new Response(null,{status:404})}
 }}};
 const fetch=(path,method)=>worker.fetch(new Request(new URL(path,'https://example.invalid/'),{method}),env);
 const wasm=await fetch(pin.path,'GET');
 assert.equal(wasm.headers.get('content-type'),'application/wasm');
 assert.equal(wasm.headers.get('etag'),null);
 assert.equal(createHash('sha256').update(Buffer.from(await wasm.arrayBuffer())).digest('hex'),sha256);
 const head=await fetch(pin.path,'HEAD');
 assert.equal(head.headers.get('content-length'),String(pin.bytes));
 assert.equal(head.body,null);
 const page=await fetch('/index.html','GET');
 assert.equal(page.headers.get('cross-origin-opener-policy'),'same-origin');
 assert.equal(page.headers.get('cross-origin-embedder-policy'),'require-corp');
 assert.equal(await page.text(),'offline');
 assert.equal((await fetch('/missing','GET')).status,404);
});
