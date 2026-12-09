import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {prepareOriginal,originalNote,originalKey} from '../src/original-assets.ts';
import {videoFramePlan} from '../src/video-frame-plan.ts';
import {makeVideoVisionText} from '../src/video-observations.ts';
import {makeTranscript} from '../src/speech-transcript.ts';
import {buildInputReadings,validateInputReadings,readingEvidence} from '../src/input-readings.ts';
import {readInputOriginal} from '../src/automatic-reading.ts';

test('pdf-engine.ts sanitizes NUL/lone surrogates, bounds regions to 10000, skips whitespace-only regions, clamps trailing whitespace, and short-circuits oversized pages',async()=>{
 const src=await readFile(new URL('../src/pdf-engine.ts',import.meta.url),'utf8');
 assert.match(src,/PDF_MAX_PAGE_REGIONS\s*=\s*10000/);
 assert.match(src,/function sanitizePdfStr\(/);
 assert.match(src,/replace\(\/\\0\/g,''\)/);
 assert.match(src,/\\uD800-\\uDBFF/);
 assert.match(src,/end>start&&str\.trim\(\)&&regions\.length<PDF_MAX_PAGE_REGIONS/);
 assert.match(src,/if\(text\.length>PDF_MAX_TEXT\)break;/);
 assert.match(src,/regions\.filter\(r=>r\.start<text\.length\)\.map\(r=>r\.end>text\.length\?\{\.\.\.r,end:text\.length\}:r\)/);
});

test('readingEvidence ranks and bounds video-audio chunks by question while preserving exact offsets',async()=>{
 const raw=await prepareOriginal(new File(['controlled video bytes'],'clip.mp4',{type:'video/mp4'}),'video-input');
 const plan=videoFramePlan({trackId:1,start:0,end:12,width:640,height:360});
 const frames=plan.timestampsUs.map((requestedUs,i)=>({requestedUs,timestampUs:requestedUs,durationUs:40000,width:640,height:360,imageSha256:String(i+1).repeat(64),text:['Red room.','Blue room.','Green room.'][i]}));
 const filler=Array.from({length:12},(_,i)=>`Segment ${i+1}: routine weather announcement with no secret token.`).join('\n\n');
 const transcriptText=`${filler}\n\nFinal segment: the confirmation code is ORCHID-9421.`;
 const transcript=makeTranscript(raw,12000,{text:transcriptText,chunks:[{text:transcriptText,timestamp:[0,12]}]});
 const vision=makeVideoVisionText(raw,'Describe',plan,frames,{status:'processed',value:transcript});
 const review={kind:'vision',id:'video-reading-1',value:vision};
 const runs=[{key:originalKey(raw.id),value:raw}];
 const notes=[originalNote(raw),...buildInputReadings([review],runs)];

 const hits=readingEvidence(notes,[{kind:'video-audio',noteId:review.id,revision:1}],'What is ORCHID-9421?');
 assert.ok(hits.length>=1&&hits.length<=4,`expected 1..4 hits, got ${hits.length}`);
 assert.ok(hits[0].quote.includes('ORCHID-9421'),'top ranked chunk must contain the queried late token');
 for(const hit of hits){
  assert.equal(vision.text.slice(hit.start,hit.end),hit.quote);
 }
});

test('validateInputReadings rejects malformed dialogue shapes with domain error instead of TypeError',()=>{
 for(const bad of [
  {turns:'not-an-array'},
  {turns:[null]},
  {turns:[{attachments:'not-an-array'}]},
  {turns:[{attachments:[null]}]},
  {turns:[{attachments:[{reading:null}]}]},
  {turns:[{attachments:[{reading:'bad'}]}]},
  {turns:[{attachments:[{reading:{kind:'ocr',noteId:'n1',revision:1},asset:null}]}]},
 ]){
  assert.throws(()=>validateInputReadings(bad,[],[]),/Input reading link invalid/);
 }
 const malformedNote={id:'n1',revisions:[null]};
 assert.throws(
  ()=>validateInputReadings({turns:[{attachments:[{reading:{kind:'ocr',noteId:'n1',revision:1},asset:{id:'a1',revision:1,sha256:'0'.repeat(64)}}]}]},[malformedNote],[]),
  /Input reading link invalid/
 );
});

test('readInputOriginal guards malformed adapter results without leaking TypeError and checks video.frames for video vision',async()=>{
 const src=await readFile(new URL('../src/automatic-reading.ts',import.meta.url),'utf8');
 assert.match(src,/capabilityState\(asset\.kind==='video'\?'video\.frames':'image\.describe'/);

 const raw=await prepareOriginal(new File(['%PDF-1.4'],'sample.pdf',{type:'application/pdf'}),'file-input');
 const policy={ocrModel:'tesseract-eng',ocrReady:false,ocrLanguage:'eng',speechModel:'whisper-tiny',speechReady:false,speechLanguage:'en'};
 const record=async(_tool,_input,work,project)=>{const value=await work();project(value);return value;};
 const resNull=await readInputOriginal(raw,policy,{pdf:async()=>null},new AbortController().signal,()=>{},record);
 assert.equal(resNull.reading,undefined);
 assert.equal(resNull.status,'No text found');

 const resNoPages=await readInputOriginal(raw,policy,{pdf:async()=>({text:'   '})},new AbortController().signal,()=>{},record);
 assert.equal(resNoPages.reading,undefined);
 assert.equal(resNoPages.status,'No text found');
});
