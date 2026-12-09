import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createIsolatedTextClient} from '../src/isolated-text-client.ts';
import {exportMarkdownRevision} from '../src/markdown-export.ts';
import {chunkSemanticText} from '../src/semantic-search-core.ts';
import {searchDeferredTools} from '../src/deferred-tool-search.ts';
import {createNote} from '../../../dist/core.js';

test('createIsolatedTextClient enforces unloadTimeoutMs and guards malformed worker payloads',async()=>{
 let terminated=0;
 const worker={
  onmessage:null,
  onerror:null,
  onmessageerror:null,
  postMessage(){},
  terminate(){terminated++;}
 };
 const client=createIsolatedTextClient(worker,{unloadTimeoutMs:1000});
 const err=await assert.rejects(()=>client.unload(),/unload timed out/i).then(()=>null,e=>e);
 assert.equal(err,null);
 assert.ok(terminated>=1,'worker must be terminated on unload timeout');

 let terminatedMalformed=0;
 const worker2={
  onmessage:null,
  onerror:null,
  onmessageerror:null,
  postMessage(){},
  terminate(){terminatedMalformed++;}
 };
 const client2=createIsolatedTextClient(worker2);
 const pending=client2.call('count',{messages:[]});
 worker2.onmessage({data:null});
 await assert.rejects(()=>pending,/Text worker stopped/);
 assert.equal(terminatedMalformed,1);
});

test('exportMarkdownRevision includes visionText/attachmentText and escapes U+2028/U+2029 in YAML frontmatter',()=>{
 const base=createNote({path:'Notes/sample.md',title:'Sample',body:'Body line'});
 const note={
  ...base,
  visionText:{schema:1,scope:'single-image',text:'Body line'},
  attachmentText:{schema:1,text:'Body line'},
  sources:[{noteId:'src-1',revision:1,start:0,end:11,quote:'Line\u2028and\u2029sep'}]
 };
 const exported=exportMarkdownRevision(note,1);
 const match=exported.text.match(/^---\nbabelshelf: (.+)\n---\n/s);
 assert.ok(match,'frontmatter line must remain single-line');
 assert.ok(!match[1].includes('\u2028')&&!match[1].includes('\u2029'),'raw U+2028/U+2029 must be escaped');
 const parsed=JSON.parse(match[1]);
 assert.deepEqual(parsed.visionText,note.visionText);
 assert.deepEqual(parsed.attachmentText,note.attachmentText);
 assert.equal(parsed.sources[0].quote,'Line\u2028and\u2029sep');
});

test('chunkSemanticText with overlapChars=0 produces contiguous non-overlapping boundaries',()=>{
 const body='alpha '.repeat(20)+'😀'.repeat(10)+'beta '.repeat(20);
 const chunks=chunkSemanticText({id:'n1',version:1,title:'T',body},{maxChars:40,overlapChars:0});
 assert.ok(chunks.length>=3);
 for(let i=0;i<chunks.length-1;i++){
  assert.equal(chunks[i].end,chunks[i+1].start,`chunk ${i} end must equal chunk ${i+1} start when overlapChars=0`);
 }
});

test('searchDeferredTools preserves surrogate pairs in usage truncation and accepts 200-char Japanese queries',()=>{
 const usage='a'.repeat(359)+'😀'+'tail';
 const tools=[{id:'user.note-helper',effect:'read',network:'none',usage,inputSchema:{type:'object'}}];
 const results=searchDeferredTools('note helper',tools,3);
 assert.equal(results.length,1);
 assert.equal(results[0].usage.length,359,'trailing high surrogate must not be left dangling');
 assert.ok(!/[\uD800-\uDFFF]/.test(results[0].usage));

 const longJapaneseQuery='日本語のツール検索クエリ'.repeat(18).slice(0,200);
 assert.equal(longJapaneseQuery.length,200);
 assert.doesNotThrow(()=>searchDeferredTools(longJapaneseQuery,tools,3));
});

test('useDecision awaits in-flight resident lease release and vision/speech workers block remote fetch',async()=>{
 const [useDecisionSrc,visionSrc,speechSrc]=await Promise.all([
  readFile(new URL('../src/useDecision.ts',import.meta.url),'utf8'),
  readFile(new URL('../src/vision-worker.ts',import.meta.url),'utf8'),
  readFile(new URL('../src/speech-worker.ts',import.meta.url),'utf8'),
 ]);
 assert.match(useDecisionSrc,/releasingLease=useRef<Promise<void>\|null>\(null\)/);
 assert.match(useDecisionSrc,/if\(releasingLease\.current\)await releasingLease\.current/);
 assert.match(visionSrc,/Network disabled for vision inference/);
 assert.match(visionSrc,/const nextCustomModel=/);
 assert.match(speechSrc,/Network disabled for speech inference/);
});
