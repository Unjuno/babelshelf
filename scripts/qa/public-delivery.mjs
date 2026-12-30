// Read-only release gate. Compare the deployed manifest with the exact local
// artifact, then diagnose all live paths even when the two builds differ.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {isDeepStrictEqual} from 'node:util';
import {inspectShellAssets} from './shell-assets.mjs';

const base='https://babelshelf.com/';
const candidate=JSON.parse(await readFile('design/prototype/dist/app/build.json','utf8'));
async function manifest(){
 const response=await fetch(new URL('build.json',base),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
 if(response.status!==200)throw Error('Public manifest HTTP '+response.status);
 return response.json();
}
const worker=await readFile('design/prototype/dist/app/sw.js');
const live=await manifest();
const [serviceWorker]=await inspectShellAssets({base,transport:false,files:[
 {path:'./sw.js',bytes:worker.length,sha256:createHash('sha256').update(worker).digest('hex')}
]});
const results=await inspectShellAssets({base,files:live.files,transport:true});
const stable=isDeepStrictEqual(live,await manifest());
const exact=isDeepStrictEqual(live,candidate);
const mismatches=results.filter(result=>!result.match);
const pass=stable&&exact&&serviceWorker.match&&!mismatches.length;
console.log(JSON.stringify({pass,candidate:candidate.build,live:live.build,stable,exact,serviceWorker,manifestEntries:live.files.length,runtimeParts:results.length-live.files.length,checked:results.length,mismatches},null,2));
if(!pass)process.exitCode=1;
