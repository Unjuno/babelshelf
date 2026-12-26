import test from 'node:test';
import assert from 'node:assert/strict';
import {OriginalLinkIndex,prepareOriginal,originalNote,originalKey,originalRef} from '../src/original-assets.ts';
import {buildPdfPageText,makePdfText,validatePdfText,PDF_MAX_REGIONS} from '../src/pdf-text.ts';
import {videoFramePlan} from '../src/video-frame-plan.ts';
import {makeVideoVisionText} from '../src/video-observations.ts';
import {visionTextNote} from '../src/vision-text.ts';
import {makeTranscript,transcriptNote} from '../src/speech-transcript.ts';
import {makeOcrText} from '../src/ocr-text.ts';
import {buildInputReadings,readingEvidence,readingRef,validateInputReadings} from '../src/input-readings.ts';
import {coordinateAgentTurn} from '../src/agent-coordinator.ts';
import {captureTurnExecutionSnapshot} from '../src/turn-execution-snapshot.ts';
import {AgentNoUsefulEvidenceError} from '../src/agent-loop.ts';

const identityTransform=(_vp,item)=>item;

test('buildPdfPageText sanitizes NUL and lone surrogates, preserves surrogate pairs, and passes validatePdfText',async()=>{
 const asset=await prepareOriginal(new File(['%PDF-test'],'sanitized.pdf',{type:'application/pdf'}),'pdf-sanitized');
 const viewport={width:600,height:800,transform:[1,0,0,1,0,0]};
 const page=buildPdfPageText(1,viewport,[
  {str:'Hello\0World',transform:[12,0,0,12,20,100],width:80,hasEOL:false},
  {str:'A\uD800B\uDC00C😀',transform:[12,0,0,12,20,130],width:80,hasEOL:true},
 ],identityTransform);
 assert.equal(page.text,'HelloWorld A\uFFFDB\uFFFDC😀');
 assert.equal(page.regions.length,2);
 assert.deepEqual(page.regions[0],{start:0,end:10,rect:page.regions[0].rect});
 assert.deepEqual(page.regions[1],{start:11,end:18,rect:page.regions[1].rect});
 const pdf=makePdfText(asset,1,[page]);
 validatePdfText(pdf,asset);
});

test('buildPdfPageText bounds regions to PDF_MAX_REGIONS and skips invalid viewports',async()=>{
 const asset=await prepareOriginal(new File(['%PDF-test'],'dense.pdf',{type:'application/pdf'}),'pdf-dense');
 const viewport={width:600,height:800,transform:[1,0,0,1,0,0]};
 const items=Array.from({length:PDF_MAX_REGIONS+50},(_,i)=>({str:'x',transform:[10,0,0,10,10+(i%500),50],width:8,hasEOL:false}));
 const page=buildPdfPageText(1,viewport,items,identityTransform);
 assert.equal(page.regions.length,PDF_MAX_REGIONS);
 const pdf=makePdfText(asset,1,[page]);
 validatePdfText(pdf,asset);
 const zeroViewportPage=buildPdfPageText(1,{width:0,height:800,transform:[1,0,0,1,0,0]},[{str:'Text',transform:[12,0,0,12,20,100],width:40,hasEOL:false}],identityTransform);
 assert.equal(zeroViewportPage.text,'Text');
 assert.deepEqual(zeroViewportPage.regions,[]);
});

test('buildPdfPageText clamps trailing-whitespace regions instead of dropping them and drops whitespace-only tail regions',async()=>{
 const asset=await prepareOriginal(new File(['%PDF-test'],'tail.pdf',{type:'application/pdf'}),'pdf-tail');
 const viewport={width:600,height:800,transform:[1,0,0,1,0,0]};
 const page=buildPdfPageText(1,viewport,[
  {str:'Total: 100   ',transform:[12,0,0,12,20,100],width:100,hasEOL:false},
  {str:'   ',transform:[12,0,0,12,130,100],width:20,hasEOL:false},
 ],identityTransform);
 assert.equal(page.text,'Total: 100');
 assert.equal(page.regions.length,1);
 assert.equal(page.regions[0].start,0);
 assert.equal(page.regions[0].end,10);
 const pdf=makePdfText(asset,1,[page]);
 validatePdfText(pdf,asset);
});

test('readingEvidence ranks video-audio chunks by question, caps at 4, and excludes visual frame leakage',async()=>{
 const asset=await prepareOriginal(new File(['controlled video bytes'],'long.mp4',{type:'video/mp4'}),'video-long');
 const plan=videoFramePlan({trackId:1,start:0,end:12,width:640,height:360});
 const frames=plan.timestampsUs.map((requestedUs,i)=>({requestedUs,timestampUs:requestedUs,durationUs:40000,width:640,height:360,imageSha256:String(i+1).repeat(64),text:['Visual banner COBALT-999.','A blue card.','A green card.'][i]}));
 const filler=Array.from({length:12},(_,i)=>`Paragraph ${i+1}: `+'routine discussion about weather and schedules. '.repeat(8));
 filler[9]='Paragraph 10: The final reserve code is QUARTZ-4172 for emergency pickup. '+'routine discussion. '.repeat(6);
 const transcriptText=filler.join('\n\n');
 const audio=makeTranscript(asset,60000,{text:transcriptText,chunks:[{text:transcriptText,timestamp:[0,60]}]});
 const value=makeVideoVisionText(asset,'Describe',plan,frames,{status:'processed',value:audio});
 const note=visionTextNote('video-long-obs',asset,value);
 const records=[originalNote(asset),note];

 const hits=readingEvidence(records,[{kind:'video-audio',noteId:note.id,revision:1}],'What is the QUARTZ-4172 emergency reserve code?');
 assert.ok(hits.length>=1&&hits.length<=4,`expected 1..4 hits, got ${hits.length}`);
 assert.match(hits[0].quote,/QUARTZ-4172/);
 for(const hit of hits){
  assert.equal(value.text.slice(hit.start,hit.end),hit.quote);
  assert.ok(hit.start>=value.audioStart);
 }

 const visualOnlyQueryHits=readingEvidence(records,[{kind:'video-audio',noteId:note.id,revision:1}],'COBALT-999');
 assert.ok(visualOnlyQueryHits.length>=1&&visualOnlyQueryHits.length<=4);
 for(const hit of visualOnlyQueryHits){
  assert.ok(hit.start>=value.audioStart);
  assert.doesNotMatch(hit.quote,/COBALT-999/);
 }
});

test('validateInputReadings guards missing asset.id before Map lookup and readingEvidence rejects unknown kind',async t=>{
 const raw=await prepareOriginal(new File(['png'],'page.png',{type:'image/png'}),'image-guard');
 const ocr=makeOcrText(raw,'eng',{width:100,height:100,processedWidth:100,processedHeight:100,frame:0,orientation:'browser-decoded'},'Code AMBER-12',[]);
 const review={kind:'ocr',id:'ocr-guard',value:ocr};
 const runs=[{key:originalKey(''),value:raw},{key:originalKey(raw.id),value:raw}];
 const notes=[originalNote(raw),...buildInputReadings([review],runs)];

 assert.throws(()=>new OriginalLinkIndex(notes,runs),/Original storage identity invalid/);
 const links=new OriginalLinkIndex(notes,runs.slice(1));
 const lookup=t.mock.method(links,'get');
 assert.throws(()=>validateInputReadings({turns:[{attachments:[{reading:readingRef(review),asset:undefined}]}]},links),/Input reading link invalid/);
 assert.throws(()=>validateInputReadings({turns:[{attachments:[{reading:readingRef(review),asset:{...originalRef(raw),id:''}}]}]},links),/Input reading link invalid/);
 assert.equal(lookup.mock.callCount(),0);
 validateInputReadings({turns:[{attachments:[{reading:readingRef(review),asset:originalRef(raw)},{reading:readingRef(review),asset:originalRef(raw)}]}]},links);

 const audio=await prepareOriginal(new File(['audio'],'clip.wav',{type:'audio/wav'}),'audio-guard');
 const tr=makeTranscript(audio,1000,{text:'Spoken line.',chunks:[{text:'Spoken line.',timestamp:[0,1]}]});
 const trNote=transcriptNote('speech-guard',audio,tr);
 assert.throws(()=>readingEvidence([originalNote(audio),trNote],[{kind:'unknown',noteId:trNote.id,revision:1}],'Spoken'),/Input source changed/);
});

test('agent coordinator hasUsefulEvidence recognizes webSourcesByAttempt on budget exhaustion and rejects empty web results',async()=>{
 const webSearchPackage={
  definition:{id:'web.search',version:1,effect:'external',network:'explicit-online',inputSchema:{type:'object',required:['query'],additionalProperties:false,properties:{query:{type:'string',minLength:1,maxLength:2000}}}},
  entry:'Tools/web.search/tool.ts',
  sources:[{path:'Tools/web.search/SKILL.md',body:'Search web only when Online.'},{path:'Tools/web.search/tool.ts',body:'Trusted web adapter.'}],
  run:async(args,host)=>{host.check();if(!host.webSearch)throw Error('Web search unavailable');const r=await host.webSearch(args.query,host.signal);host.check();return r;},
 };
 const prevNav=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}});
 try{
  const makeInput=(webResult)=>{
   let step=0;
   const outputs=[
    JSON.stringify({action:'tool',query:'web.search',body:JSON.stringify({query:'babelshelf release'})}),
    JSON.stringify({action:'tool',query:'web.search',body:JSON.stringify({query:'babelshelf second'})}),
   ];
   const snapshot=captureTurnExecutionSnapshot({
    turnId:'turn-web-budget',textModel:'local',
    textManifest:{models:[{id:'local',revision:'fixture'}],runtime:{revision:'fixture'}},
    decisionModel:'',decisionIdentity:{model:'',revision:''},speechModel:'',ocrModel:'',visionModel:'',
    profile:{id:'test-profile',label:'Test',enabledTools:['web.search'],maxToolCalls:1,maxResultChars:4000},
    replyStyle:'balanced',userGuidance:'',attachments:[],
   });
   return {
    engine:{loaded:'local',assets:{},manifest:{contextTokens:4096,models:[{id:'local',revision:'fixture'}],runtime:{revision:'fixture'}},count:async()=>({prompt_tokens:10}),generate:async()=>({text:outputs[step++]??JSON.stringify({action:'chat',query:''})})},
    snapshot,model:'local',question:'Search the web for the release date.',
    context:{summary:'',recent:[],refs:[]},attachments:[],
    builtinPackages:[webSearchPackage],readToolSources:async()=>[],
    search:async()=>[],webSearch:async()=>webResult,
    views:async()=>[],ensureCustomRuntime:async()=>{},
    check:()=>{},signal:new AbortController().signal,
    trace:async(_tool,_details,work,project)=>{const r=await work();project?.(r);return r;},
   };
  };

  const withSnapshot=await coordinateAgentTurn(makeInput({
   provider:'RustXNG',retrievedAt:'2026-12-09T00:00:00.000Z',
   results:[{url:'https://example.com/release',title:'Release Notes',snippet:'Release summary',rawContentStatus:'ok',rawContentTruncated:false,pageText:'BabelShelf v1.0 released.'}],
  }));
  assert.equal(withSnapshot.final.action,'answer');
  assert.equal(withSnapshot.budgetExhausted,true);
  assert.equal(withSnapshot.budgetReason,'profile-limit');
  assert.equal(withSnapshot.webSnapshots.length,1);
  assert.equal(withSnapshot.webSnapshots[0].url,'https://example.com/release');

  await assert.rejects(
   coordinateAgentTurn(makeInput({
    provider:'RustXNG',retrievedAt:'2026-12-09T00:00:00.000Z',
    results:[{url:'https://example.com/empty',title:'Empty',snippet:'No body',rawContentStatus:'failed',rawContentTruncated:false}],
   })),
   error=>error instanceof AgentNoUsefulEvidenceError
  );
 }finally{
  if(prevNav)Object.defineProperty(globalThis,'navigator',prevNav);
  else delete globalThis.navigator;
 }
});
