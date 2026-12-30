import {createHash} from 'node:crypto';
import {cp,mkdir,mkdtemp,readFile,readdir,stat,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';

const maxAssetBytes=25*1024*1024;
const source=resolve('design/prototype/dist/app');
const manifest=JSON.parse(await readFile(join(source,'build.json'),'utf8'));
const routes=new Map();
const oversized=new Map();
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
for(const pin of manifest.files.filter(file=>file.bytes>maxAssetBytes)){
 if(!/^\.\/assets\/[\w.-]+\.wasm$/.test(pin.path)||pin.downloadPath||pin.parts)throw Error('Unsupported oversized asset '+pin.path);
 const raw=await readFile(join(source,pin.path));
 if(raw.length!==pin.bytes||digest(raw)!==pin.sha256)throw Error('Invalid build asset '+pin.path);
 const compressed=gzipSync(raw);
 if(compressed.length>maxAssetBytes)throw Error('Compressed asset exceeds Sites limit '+pin.path);
 const asset='/asset-'+pin.sha256+'.wasm.gz';
 routes.set(pin.path.slice(1),{asset,bytes:raw.length});
 oversized.set(resolve(source,pin.path),{asset,compressed});
}

const stage=await mkdtemp(join(tmpdir(),'babelshelf-sites-product-'));
const client=join(stage,'dist','client'),server=join(stage,'dist','server');
await mkdir(server,{recursive:true});
await cp(source,client,{recursive:true,filter:path=>!oversized.has(resolve(path))});
for(const {asset,compressed} of oversized.values())await writeFile(join(client,asset),compressed,{flag:'wx'});
for(const path of await readdir(client,{recursive:true})){
 if((await stat(join(client,path))).size>maxAssetBytes)throw Error('Sites asset exceeds limit '+path);
}

const worker=`const routes=new Map(${JSON.stringify([...routes])});
function isolated(response){
 const headers=new Headers(response.headers);
 headers.set('Cross-Origin-Opener-Policy','same-origin');
 headers.set('Cross-Origin-Embedder-Policy','require-corp');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
export default {
 async fetch(request,env){
  const url=new URL(request.url),route=routes.get(url.pathname);
  if(!route||!['GET','HEAD'].includes(request.method)){
   const response=await env.ASSETS.fetch(request);
   return isolated(response);
  }
  url.pathname=route.asset;
  const response=await env.ASSETS.fetch(new Request(url,{method:request.method}));
  if(response.status!==200)return new Response(null,{status:response.status});
  const headers=new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('etag');
  headers.delete('accept-ranges');
  headers.set('content-type','application/wasm');
  headers.set('content-length',String(route.bytes));
  const body=request.method==='HEAD'?null:response.body.pipeThrough(new DecompressionStream('gzip'));
  return isolated(new Response(body,{headers}));
 }
};
`;
await writeFile(join(server,'index.js'),worker);
await writeFile(join(stage,'package.json'),'{"private":true,"type":"module"}\n');
console.log(JSON.stringify({stage,build:manifest.build,compressed:routes.size}));
