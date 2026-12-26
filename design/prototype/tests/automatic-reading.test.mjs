import test from 'node:test';
import assert from 'node:assert/strict';
import {OriginalLinkIndex,prepareOriginal,originalRef,originalNote,originalKey} from '../src/original-assets.ts';
import {ocrManifest,ocrModelPins} from '../src/ocr-assets.ts';
import {diagnoseModelIssues} from '../src/model-diagnostics.ts';
import {makeOcrText} from '../src/ocr-text.ts';
import {makePdfText} from '../src/pdf-text.ts';
import {makeTranscript} from '../src/speech-transcript.ts';
import {buildInputReadings,readingRef,validateInputReadings,readingEvidence} from '../src/input-readings.ts';
import {readInputOriginal} from '../src/automatic-reading.ts';
import {recordProcessingOperation} from '../src/processing-history.ts';
import {appendTurn,emptyDialogue} from '../src/conversation.ts';
const policy={ocrModel:'tesseract-7',ocrReady:true,ocrLanguage:'eng',speechModel:'whisper-tiny',speechReady:true,speechLanguage:'en'};
const record=(events,signal)=>(tool,input,work,project)=>recordProcessingOperation(tool,input,work,async a=>{events.push(a);},project,()=>signal.aborted);
const raw=async(name='image.png',type='image/png')=>prepareOriginal(new File(['controlled bytes'],name,{type}));
const image={width:100,height:100,processedWidth:100,processedHeight:100,frame:0,orientation:'browser-decoded'};

test('video Send uses prepared frame vision and otherwise may use explicitly labelled prepared audio only',async()=>{
 const {videoFramePlan}=await import('../src/video-frame-plan.ts'),{makeVideoVisionText}=await import('../src/video-observations.ts');
 const asset=await raw('video.mp4','video/mp4'),controller=new AbortController(),events=[],plan=videoFramePlan({trackId:1,start:0,end:12,width:100,height:100});let described=0,transcribed=0;
 const selected={...policy,visionModel:'lfm25-vl-450m-q4f16',visionReady:true},adapters={vision:async()=>{described++;return makeVideoVisionText(asset,'Describe',plan,plan.timestampsUs.map(requestedUs=>({requestedUs,timestampUs:requestedUs,durationUs:40000,width:100,height:100,imageSha256:'a'.repeat(64),text:'Controlled observation.'})),{status:'not-selected'});},speech:async a=>{transcribed++;return makeTranscript(a,12000,{text:'Controlled spoken words.',chunks:[{text:'Controlled spoken words.',timestamp:[0,12]}]});}};
 const result=await readInputOriginal(asset,selected,adapters,controller.signal,()=>{},record(events,controller.signal));assert.equal(result.reading.kind,'vision');assert.equal(result.reading.value.scope,'sampled-video');assert.match(result.status,/sampled frames/);assert.equal(events[0].tool,'image.describe');assert.equal(described,1);assert.equal(transcribed,0);
 const audioOnly=await readInputOriginal(asset,{...selected,videoAudioOnly:true},adapters,controller.signal,()=>{},record(events,controller.signal));assert.equal(audioOnly.reading.kind,'speech');assert.match(audioOnly.status,/frames not processed/i);assert.equal(events.at(-1).tool,'speech.transcribe');assert.equal(described,1);assert.equal(transcribed,1);
 const noSpeech=await readInputOriginal(asset,{...selected,videoAudioOnly:true,speechReady:false},adapters,controller.signal,()=>{},record(events,controller.signal));assert.equal(noSpeech.reading,undefined);assert.match(noSpeech.status,/not prepared/i);assert.equal(described,1);assert.equal(transcribed,1);
 const partial=await readInputOriginal(asset,{...selected,visionReady:false},adapters,controller.signal,()=>{},record(events,controller.signal));assert.equal(partial.reading.kind,'speech');assert.match(partial.status,/frames not processed/i);assert.equal(events.at(-1).tool,'speech.transcribe');assert.equal(described,1);assert.equal(transcribed,2);
 const missing=await readInputOriginal(asset,{...selected,visionReady:false,speechReady:false},adapters,controller.signal,()=>{},record(events,controller.signal));assert.equal(missing.reading,undefined);assert.match(missing.status,/understanding not prepared/i);assert.equal(described,1);assert.equal(transcribed,2);
});
// Adapter results are controlled metadata for orchestration, not OCR/ASR acceptance.
test('Send auto OCR retains raw identity, returns extracted not reviewed text, and records real operation lifecycle',async()=>{
 const asset=await raw(),controller=new AbortController(),events=[],before=structuredClone(asset);let called=0;
 const value=await readInputOriginal(asset,policy,{ocr:async a=>{called++;return makeOcrText(a,'eng',image,'The code is LIME-7781.',[]);}},controller.signal,()=>{},record(events,controller.signal));
 assert.equal(called,1);assert.equal(value.reading.kind,'ocr');assert.match(value.status,/extracted/i);assert.doesNotMatch(value.status,/reviewed/i);assert.deepEqual(asset,before);assert.equal(events[0].status,'running');assert.equal(events[1].status,'succeeded');assert.equal(events[1].output.automatic,true);assert.equal(events[1].output.reviewRequired,false);
 const notes=[originalNote(asset),...buildInputReadings([value.reading],[{key:originalKey(asset.id),value:asset}])];assert.equal(notes[1].revisions[0].body,'The code is LIME-7781.');
});
test('only a verified empty PDF without OCR can direct the user to prepare Image text',async()=>{
 const asset=await raw('scan.pdf','application/pdf'),signal=new AbortController().signal;
 const page={page:1,text:'',regions:[]};
 const blank=makePdfText(asset,1,[page]);
 const recognized=makePdfText(asset,1,[{...page,ocr:{processor:ocrManifest.processor,language:'eng',modelFiles:ocrModelPins('eng'),width:100,height:100}}]);
 for(const [payload,error,repair] of [
  [null,/^Reading failed$/,false],
  [{text:'   '},/^PDF extraction metadata invalid$/,false],
  [{...blank,pages:[null]},/^PDF page range invalid$/,false],
  [{...blank,original:{...blank.original,sha256:'0'.repeat(64)}},/^Original identity changed$/,false],
  [blank,/^No text layer · OCR required$/,true],
  [recognized,/^No text found$/,false]
 ]){
  const events=[];
  const result=await readInputOriginal(asset,policy,{pdf:async()=>payload},signal,()=>{},record(events,signal));
  assert.equal(result.reading,undefined);
  assert.match(result.status,error);
  assert.deepEqual(events.map(event=>event.status),['running','failed']);
  assert.deepEqual(diagnoseModelIssues('Analysis not prepared',[result]).map(issue=>issue.role),repair?['ocr']:[]);
 }
});

test('missing preparation and unsupported formats never invoke adapters or automatic downloads; empty PDF stays unread',async()=>{
 const asset=await raw(),controller=new AbortController(),events=[];let called=0;const adapters={ocr:async()=>{called++;throw Error('must not run');},pdf:async a=>makePdfText(a,1,[{page:1,text:'',regions:[]}])};
 const missing=await readInputOriginal(asset,{...policy,ocrReady:false},adapters,controller.signal,()=>{},record(events,controller.signal));assert.equal(missing.reading,undefined);assert.match(missing.status,/not prepared/i);assert.equal(called,0);assert.equal(events.at(-1).status,'failed');
 const gif=await raw('image.gif','image/gif'),unsupported=await readInputOriginal(gif,policy,adapters,controller.signal,()=>{},record(events,controller.signal));assert.equal(unsupported.reading,undefined);assert.match(unsupported.status,/unsupported/i);assert.equal(called,0);
 const pdf=await raw('scan.pdf','application/pdf'),blank=await readInputOriginal(pdf,policy,adapters,controller.signal,()=>{},record(events,controller.signal));assert.equal(blank.reading,undefined);assert.match(blank.status,/OCR/i);assert.equal(events.at(-1).status,'failed');
});
test('audio/video extraction becomes separate current text evidence, preserving audio-only video coverage and original source',async()=>{
 for(const [name,mime] of [['voice.wav','audio/wav'],['clip.webm','video/webm']]){
  const asset=await raw(name,mime),controller=new AbortController(),events=[],value=await readInputOriginal(asset,policy,{speech:async a=>makeTranscript(a,2000,{text:'The copper code is Maple 42.',chunks:[{text:'The copper code is Maple 42.',timestamp:[0,2]}]})},controller.signal,()=>{},record(events,controller.signal));
  assert.equal(value.reading.kind,'speech');assert.match(value.status,/extracted/i);if(asset.kind==='video')assert.match(value.status,/frames not processed/i);
  const runs=[{key:originalKey(asset.id),value:asset}],notes=[originalNote(asset),...buildInputReadings([value.reading],runs)],dialogue=appendTurn(emptyDialogue(),{id:'turn',user:'What is the code?',attachments:[{id:asset.id,name:asset.name,kind:asset.kind,status:value.status,asset:originalRef(asset),reading:readingRef(value.reading)}]});validateInputReadings(dialogue,new OriginalLinkIndex(notes,runs));const evidence=readingEvidence(notes,[readingRef(value.reading)],'copper');assert.ok(evidence.length);if(asset.kind==='video')assert.match(evidence[0].coverage,/audio.only/i);
 }
});
test('Stop while extracting or persisting completion propagates and never becomes a normal unread fallback',async()=>{
 const asset=await raw();for(const phase of ['extract','completion']){
  const controller=new AbortController(),events=[];const adapters={ocr:async a=>{if(phase==='extract')controller.abort();return makeOcrText(a,'eng',image,'Text.',[]);}};
  const persist=async a=>{events.push(a);if(phase==='completion'&&a.status==='succeeded')controller.abort();};
  await assert.rejects(readInputOriginal(asset,policy,adapters,controller.signal,()=>{},(tool,input,work,project)=>recordProcessingOperation(tool,input,work,persist,project,()=>controller.signal.aborted)),/Stopped|abort/i);assert.equal(events[0].status,'running');assert.equal(events.at(-1).status,phase==='extract'?'stopped':'succeeded');
 }
});


test('processing ledger write failure aborts Send instead of silently degrading to an unread attachment',async()=>{
 const asset=await raw(),controller=new AbortController();
 for(const phase of ['start','completion','failure']){let count=0;await assert.rejects(readInputOriginal(asset,policy,{ocr:async a=>{if(phase==='failure')throw Error('reader failed');return makeOcrText(a,'eng',image,'Text.',[]);}},controller.signal,()=>{},(tool,input,work,project)=>recordProcessingOperation(tool,input,work,async()=>{count++;if(phase==='start'||count===2)throw Error('disk full');},project,()=>false)),error=>error.code==='persistence_failure');}
});

import {capabilityState,localAdapters,requireCapability,videoCapabilityStatus} from '../src/local-capabilities.ts';
test('shared capability dispatch separates role, engine support and verified assets',()=>{
 assert.equal(capabilityState('image.ocr','tesseract-7',false).status,'Not prepared');
 assert.equal(requireCapability('image.ocr','tesseract-7',true).engine,'tesseract-wasm');
 assert.equal(capabilityState('audio.transcribe','whisper-base',true).status,'Ready');
 assert.equal(capabilityState('audio.transcribe','d1-omni-600M',true).status,'Runtime not connected');
 assert.equal(capabilityState('decision.classify','d1-omni-600M',true).status,'Ready');
 assert.equal(capabilityState('text.generate','lfm25-230m-qad-q4-0',false).status,'Not prepared');
 assert.equal(requireCapability('text.generate','lfm25-230m-qad-q4-0',true).engine,'wllama-cpu-count');
 assert.equal(capabilityState('image.describe','d1-omni-600M',true).status,'Unsupported');
 assert.equal(capabilityState('audio.transcribe','',true).status,'Not configured');
 assert.equal(capabilityState('video.frames','whisper-tiny',true).status,'Unsupported');
 assert.equal(videoCapabilityStatus('whisper-tiny',true),'Ready');
 assert.equal(videoCapabilityStatus('',true),'Speech model required');
 const customSpeech=[{id:'local-whisper',role:'speech',engine:'transformers-whisper-onnx'}];
 assert.equal(videoCapabilityStatus('local-whisper',false,customSpeech),'Speech model not prepared');
 assert.equal(videoCapabilityStatus('local-whisper',true,customSpeech),'Ready');
 assert.equal(capabilityState('pdf.text','',false).status,'Ready');
 for(const c of ['text.embed','text.rerank','audio.synthesize'])assert.equal(capabilityState(c,'4B',true).status,'Unsupported');
 assert.throws(()=>localAdapters[0].capabilities.push('image.describe'),TypeError);
 assert.throws(()=>requireCapability('video.frames','whisper-tiny',true),/Unsupported/);
});
test('only the app-owned D1 text adapter accepts a validated custom Decision registration',()=>{
 const custom=[{id:'local-decision-example',role:'decision',engine:'onnx-d1-text'}];
 assert.equal(capabilityState('decision.classify',custom[0].id,false,custom).status,'Not prepared');
 assert.equal(capabilityState('decision.classify',custom[0].id,true,custom).adapter.engine,'onnx-d1');
 assert.equal(capabilityState('audio.transcribe',custom[0].id,true,custom).status,'Runtime not connected');
 assert.equal(capabilityState('decision.classify','custom-unknown',true,custom).status,'Runtime not connected');
});
test('a different selected role or unsupported model cannot reach a prepared media adapter',async()=>{
 const asset=await raw(),controller=new AbortController();let called=0;
 for(const bad of ['d1-omni-600M','custom-ocr','whisper-tiny']){
  const value=await readInputOriginal(asset,{...policy,ocrModel:bad,ocrReady:true},{ocr:async()=>{called++;throw Error('must not run');}},controller.signal,()=>{},record([],controller.signal));
  assert.equal(value.reading,undefined);assert.match(value.status,/not prepared/);
 }
 assert.equal(called,0);
});

import {recoverSubmittedInput} from '../src/input-recovery.ts';
test('failed submitted input returns only to an empty composer without duplicate originals or automatic replay',()=>{
 const sent={text:'質問',attachments:[{asset:{id:'raw',revision:1,sha256:'pin'},reading:{kind:'ocr',noteId:'derived',revision:1},status:'Image text extracted'}]};
 const recovered=recoverSubmittedInput({text:'',attachments:[]},sent);
 assert.deepEqual(recovered,sent);assert.notEqual(recovered.attachments,sent.attachments);assert.notEqual(recovered.attachments[0],sent.attachments[0]);
 assert.equal(recoverSubmittedInput({text:'new draft',attachments:[]},sent),null);
 assert.equal(recoverSubmittedInput({text:' ',attachments:[]},sent),null);
 assert.equal(recoverSubmittedInput({text:'',attachments:[{}]},sent),null);
 assert.equal(recoverSubmittedInput({text:'',attachments:[]},null),null);
 for(const extra of [{file:{}},{prepared:{}},{reviewedText:{}},{asset:undefined}])assert.throws(()=>recoverSubmittedInput({text:'',attachments:[]},{...sent,attachments:[{...sent.attachments[0],...extra}]}),/originals/);
});

import {processorAssetControls} from '../src/local-capabilities.ts';
test('processor verification stays local even when downloads are enabled; unsupported registrations stay inert',()=>{
 for(const [capability,model] of [['audio.transcribe','whisper-tiny'],['image.ocr','tesseract-7'],['decision.classify','d1-omni-600M']]){
  for(const downloads of [false,true])assert.deepEqual(processorAssetControls(capability,model,true,false,downloads),{label:'Verify',enabled:true,allowNetwork:false,setup:false});
  assert.deepEqual(processorAssetControls(capability,model,false,false,false),{label:'Set up',enabled:true,allowNetwork:false,setup:true});
  assert.equal(processorAssetControls(capability,model,false,false,true).allowNetwork,true);
  assert.equal(processorAssetControls(capability,model,true,true,true).enabled,false);
 }
 assert.equal(processorAssetControls('audio.transcribe','whisper-unknown',true,false,true).enabled,false);
 assert.equal(processorAssetControls('image.describe','d1-omni-600M',true,false,true).enabled,false);
 const localDecision=[{id:'local-d1',role:'decision',engine:'onnx-d1-text'}];
 assert.deepEqual(processorAssetControls('decision.classify','local-d1',false,false,false,localDecision),{label:'Choose model files',enabled:true,allowNetwork:false,setup:false});
 assert.deepEqual(processorAssetControls('decision.classify','local-d1',true,false,true,localDecision),{label:'Verify',enabled:true,allowNetwork:false,setup:false});
});

test('registered local LFM2-VL models enable only image and sampled-frame capabilities through the built-in adapter',()=>{
 const local=[{id:'local-vision-'+('a'.repeat(64)),role:'vision',engine:'transformers-lfm2-vl-onnx'}];
 for(const capability of ['image.describe','video.frames']){
  assert.equal(capabilityState(capability,local[0].id,false,[],[],local).status,'Not prepared');
  const ready=capabilityState(capability,local[0].id,true,[],[],local);assert.equal(ready.status,'Ready');assert.equal(ready.adapter?.id,'lfm-vision');
 }
 assert.equal(capabilityState('audio.transcribe',local[0].id,true,[],[],local).status,'Runtime not connected');
 assert.equal(capabilityState('image.describe',local[0].id,true).status,'Unsupported');
 assert.deepEqual(processorAssetControls('image.describe',local[0].id,false,false,false,[],[],local),{label:'Choose model files',enabled:true,allowNetwork:false,setup:false});
 assert.deepEqual(processorAssetControls('image.describe',local[0].id,true,false,true,[],[],local),{label:'Verify',enabled:true,allowNetwork:false,setup:false});
});

import {prepareSpeech} from '../src/speech-assets.ts';
import {prepareOcr} from '../src/ocr-assets.ts';
test('offline processor verification refuses missing or corrupt local bytes without fetch or replacement',async()=>{
 const saved={caches:globalThis.caches,fetch:globalThis.fetch,location:globalThis.location};let fetches=0,writes=0;
 try{globalThis.location={origin:'http://localhost'};globalThis.fetch=async()=>{fetches++;throw Error('Unexpected network');};
 for(const response of [undefined,new Response('corrupt')]){globalThis.caches={open:async()=>({match:async()=>response?.clone(),put:async()=>{writes++;}})};
 await assert.rejects(prepareSpeech(false,()=>{}),/not prepared/);
 await assert.rejects(prepareOcr('eng',false,new AbortController().signal,()=>{}),/not prepared/);}
 assert.equal(fetches,0);assert.equal(writes,0);
 }finally{for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}}
});

import {makeVisionText} from '../src/vision-text.ts';
import {visionManifest} from '../src/vision-assets.ts';
import {makeStateBackup,parseStateBackup} from '../src/backup-state.ts';import {stateHash} from '../src/backup-hash.ts';

test('prepared selected image understanding enters Send as generated, source-pinned observations and survives backup',async()=>{
 const asset=await raw(),controller=new AbortController(),events=[];let ocrCalls=0;
 const description=makeVisionText(asset,{model:visionManifest.id,revision:visionManifest.revision,runtime:visionManifest.runtime,prompt:'What color is shown?',text:'A green background with white letters.',width:100,height:100});
 const result=await readInputOriginal(asset,{...policy,visionModel:visionManifest.id,visionReady:true},{vision:async()=>description,ocr:async()=>{ocrCalls++;throw Error('Must not silently substitute OCR');}},controller.signal,()=>{},record(events,controller.signal));
 assert.equal(result.reading?.kind,'vision');assert.match(result.status,/generated/i);assert.equal(ocrCalls,0);assert.equal(events[0].tool,'image.describe');
 const runs=[{key:originalKey(asset.id),value:asset}],notes=[originalNote(asset),...buildInputReadings([result.reading],runs)],ref=readingRef(result.reading);
 const dialogue=appendTurn(emptyDialogue(),{id:'vision-input',user:description.prompt,attachments:[{id:asset.id,name:asset.name,kind:'image',status:result.status,asset:originalRef(asset),reading:ref}]});
 const evidence=readingEvidence(notes,[ref],description.prompt);assert.equal(evidence[0].noteId,ref.noteId);assert.match(evidence[0].coverage,/generated.*observation/i);assert.match(evidence[0].coverage,/may.*incorrect/i);
 const pack=await makeStateBackup({notes,settings:[{key:'ui-v1-dialogue',value:dialogue}],runs});const restored=await parseStateBackup(JSON.stringify(pack));assert.deepEqual(restored.notes[1].visionText,description);
 const corrupt=structuredClone(pack);corrupt.payload.settings[0].value.turns[0].attachments[0].reading.kind='ocr';corrupt.sha256=stateHash(corrupt.payload);await assert.rejects(parseStateBackup(JSON.stringify(corrupt)));
});

test('selected but unprepared or failing vision never becomes OCR, fabricated evidence or a download',async()=>{
 const asset=await raw(),controller=new AbortController();let called=0;
 const adapters={vision:async()=>{called++;throw Error('Vision device unavailable');},ocr:async()=>{throw Error('No fallback');}};
 const missing=await readInputOriginal(asset,{...policy,visionModel:visionManifest.id,visionReady:false},adapters,controller.signal,()=>{},record([],controller.signal));assert.equal(missing.reading,undefined);assert.match(missing.status,/understanding not prepared/i);assert.equal(called,0);
 const failed=await readInputOriginal(asset,{...policy,visionModel:visionManifest.id,visionReady:true},adapters,controller.signal,()=>{},record([],controller.signal));assert.equal(failed.reading,undefined);assert.equal(failed.status,'Vision device unavailable');assert.equal(called,1);
});

test('Stop during image observations never commits a late generated reading',async()=>{
 const asset=await raw(),controller=new AbortController(),events=[];
 await assert.rejects(readInputOriginal(asset,{...policy,visionModel:visionManifest.id,visionReady:true},{vision:async()=>{controller.abort();return makeVisionText(asset,{model:visionManifest.id,revision:visionManifest.revision,runtime:visionManifest.runtime,prompt:'Describe',text:'Late output',width:100,height:100});}},controller.signal,()=>{},record(events,controller.signal)),/Stopped/);
 assert.equal(events.at(-1).status,'stopped');assert.equal(events.filter(event=>event.status==='succeeded').length,0);
});
