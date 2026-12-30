// Read-only release gate. Check the public origin by default or a local preview
// with --preview URL. Compare the served bytes against the exact local artifact.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {isDeepStrictEqual} from 'node:util';
import {inspectShellAssets} from './shell-assets.mjs';

const args=process.argv.slice(2);
let base='https://babelshelf.com/';
if(args.length){
 if(args.length!==2||args[0]!=='--preview')throw Error('Usage: check:public-delivery [--preview http://127.0.0.1:4180/]');
 const preview=new URL(args[1]);
 if(!['http:','https:'].includes(preview.protocol)||!['localhost','127.0.0.1','[::1]'].includes(preview.hostname)||
    preview.username||preview.password||preview.search||preview.hash||preview.pathname!=='/')throw Error('Preview URL must be a loopback origin');
 base=preview.href;
}
const candidate=JSON.parse(await readFile('design/prototype/dist/app/build.json','utf8'));
async function manifest(){
 const response=await fetch(new URL('build.json',base),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
 if(response.status!==200)throw Error('Served manifest HTTP '+response.status);
 return response.json();
}
const worker=await readFile('design/prototype/dist/app/sw.js');
const live=await manifest();
const [serviceWorker]=await inspectShellAssets({base,transport:false,files:[
 {path:'./sw.js',bytes:worker.length,sha256:createHash('sha256').update(worker).digest('hex')}
]});
const results=await inspectShellAssets({base,files:live.files,transport:true,concurrency:4});
const stable=isDeepStrictEqual(live,await manifest());
const exact=isDeepStrictEqual(live,candidate);
const mismatches=results.filter(result=>!result.match);
const pass=stable&&exact&&serviceWorker.match&&!mismatches.length;
console.log(JSON.stringify({pass,origin:base,candidate:candidate.build,live:live.build,stable,exact,serviceWorker,manifestEntries:live.files.length,runtimeParts:results.length-live.files.length,checked:results.length,mismatches},null,2));
if(!pass)process.exitCode=1;
