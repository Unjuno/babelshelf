import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {inspectCustomSpeechModel,importCustomSpeechModel,readCustomSpeechFile} from '../src/custom-speech-assets.ts';
import {inspectCustomVisionModel,importCustomVisionModel,readCustomVisionFile,readCustomVisionRawFile,customVisionRuntimeResponse} from '../src/custom-vision-assets.ts';
import {inspectCustomDecisionModel,importCustomDecisionModel,readCustomDecisionFile} from '../src/decision-assets.ts';
import {originalText} from '../src/original-assets.ts';
import {parseStateBackupEnvelope,parseStateBackup} from '../src/backup-state.ts';
import {KnowledgeStore} from '../src/knowledge-store.ts';
import {projectNote} from '../src/knowledge-view.ts';
import {createNote,reviseNote,checkNotes,searchStoredNotes,makeBackup} from '../../../dist/core.js';

function createOpfsMock({failWriteKey,corruptKey}={}){
 const stored=new Map(),removed=[];
 if(corruptKey)stored.set(corruptKey,new File([],corruptKey));
 return {
  stored,
  removed,
  io:{
   directory:async()=>({
    async getFileHandle(key,options){
     if(!options?.create){
      const file=stored.get(key);
      if(!file){const err=Error('Missing');err.name='NotFoundError';throw err;}
      return {getFile:async()=>file};
     }
     if(!stored.has(key))stored.set(key,new File([],key));
     return {
      async createWritable(){
       const chunks=[];
       return {
        async write(value){
         if(failWriteKey===key){const err=Error('Quota exceeded');err.name='QuotaExceededError';throw err;}
         chunks.push(value);
        },
        async close(){stored.set(key,new File(chunks,key));},
        async abort(){}
       };
      }
     };
    },
    async removeEntry(key){removed.push(key);stored.delete(key);}
   }),
   fetch:async()=>{throw Error('Unexpected network');}
  }
 };
}

const json=(value,name)=>new File([JSON.stringify(value)],name);

const speechFiles=()=>[
 json({model_type:'whisper',architectures:['WhisperForConditionalGeneration'],_name_or_path:'Local Whisper'},'config.json'),
 json({model_type:'whisper'},'generation_config.json'),
 json({feature_extractor_type:'WhisperFeatureExtractor'},'preprocessor_config.json'),
 json({model:{type:'BPE',vocab:{a:0}}},'tokenizer.json'),
 json({tokenizer_class:'WhisperTokenizer'},'tokenizer_config.json'),
 json({},'special_tokens_map.json'),
 new File([new Uint8Array([1,2,3])],'encoder_model_quantized.onnx'),
 new File([new Uint8Array([4,5,6])],'decoder_model_merged_quantized.onnx')
];

const visionFiles=()=>[
 new File(['{{ fixed }}'],'chat_template.jinja'),
 json({model_type:'lfm2_vl',architectures:['Lfm2VlForConditionalGeneration'],text_config:{model_type:'lfm2'},vision_config:{model_type:'siglip2_vision_model'},_name_or_path:'Local LFM2-VL'},'config.json'),
 json({eos_token_id:7},'generation_config.json'),
 json({image_processor_type:'Lfm2VlImageProcessor',max_image_tokens:256,processor_class:'Lfm2VlProcessor'},'preprocessor_config.json'),
 json({processor_class:'Lfm2VlProcessor',image_processor:{image_processor_type:'Lfm2VlImageProcessor',max_image_tokens:256}},'processor_config.json'),
 json({model:{type:'BPE',vocab:{hello:0}}},'tokenizer.json'),
 json({processor_class:'Lfm2VlProcessor',tokenizer_class:'TokenizersBackend',chat_template:'bounded'},'tokenizer_config.json'),
 ...['decoder_model_merged_q4f16.onnx','decoder_model_merged_q4f16.onnx_data','embed_tokens_q4f16.onnx','embed_tokens_q4f16.onnx_data','vision_encoder_q4f16.onnx','vision_encoder_q4f16.onnx_data'].map((name,i)=>new File([new Uint8Array([i+1,2,3])],name))
];

const decisionFiles=()=>[
 json({model_type:'d1_omni',max_length:16384,_name_or_path:'Local D1'},'config.json'),
 json({model:{type:'BPE',vocab:{a:0}}},'tokenizer.json'),
 json({},'tokenizer_config.json'),
 new File([new Uint8Array([1,2,3])],'model_quantized.onnx'),
 new File([new Uint8Array([4,5,6])],'model_quantized.onnx_data')
];

test('OPFS write failures remove newly created 0-byte orphan files and existing corrupt files are repaired on retry',async()=>{
 for(const [label,inspect,importer,reader,files] of [
  ['speech',inspectCustomSpeechModel,importCustomSpeechModel,readCustomSpeechFile,speechFiles],
  ['vision',inspectCustomVisionModel,importCustomVisionModel,readCustomVisionFile,visionFiles],
  ['decision',inspectCustomDecisionModel,importCustomDecisionModel,readCustomDecisionFile,decisionFiles]
 ]){
  const review=await inspect(files());
  const targetPin=review.model.files[1];
  const failMock=createOpfsMock({failWriteKey:targetPin.sha256});
  await assert.rejects(importer(review,new AbortController().signal,()=>{},failMock.io),/Quota exceeded/);
  assert.ok(failMock.removed.includes(targetPin.sha256),`${label}: should remove orphan`);
  assert.equal(failMock.stored.has(targetPin.sha256),false,`${label}: orphan must not remain`);

  const corruptMock=createOpfsMock({corruptKey:targetPin.sha256});
  await importer(review,new AbortController().signal,()=>{},corruptMock.io);
  const verified=await reader(review.model,targetPin.path,new AbortController().signal,()=>{},corruptMock.io);
  assert.equal(verified.size,targetPin.bytes,`${label}: corrupt 0-byte file should be repaired`);
 }
});

test('readCustomVisionRawFile reads without hashing and customVisionRuntimeResponse verifies once',async()=>{
 const review=await inspectCustomVisionModel(visionFiles());
 const mock=createOpfsMock();
 await importCustomVisionModel(review,new AbortController().signal,()=>{},mock.io);
 const raw=await readCustomVisionRawFile(review.model,'config.json',new AbortController().signal,mock.io);
 assert.equal(raw.size,review.model.files[1].bytes);
 const resp=await customVisionRuntimeResponse('/vision-model/'+review.model.id+'/config.json',[review.model],(p,m)=>readCustomVisionRawFile(m,p,new AbortController().signal,mock.io));
 assert.equal(resp.status,200);
 const body=new Uint8Array(await resp.arrayBuffer());
 assert.equal(createHash('sha256').update(body).digest('hex'),review.model.files[1].sha256);
});

test('originalText skips readOriginal for non-text assets',()=>{
 const badBinary={schema:1,type:'original-asset',id:'orig-1',revision:1,name:'photo.png',mime:'image/png',kind:'image',bytes:999,sha256:'0'.repeat(64),createdAt:new Date().toISOString(),data:'INVALID!'};
 assert.deepEqual(originalText(badBinary),{status:'Image original'});
});

test('parseStateBackupEnvelope returns sha256 and schema-1 strict restore aborts on conflict without partial writes',async()=>{
 const existing=createNote({path:'inbox/existing.md',title:'Existing',body:'local'});
 const conflicting={...existing,revisions:[{...existing.revisions[0],body:'remote'}]};
 const fresh=createNote({path:'inbox/fresh.md',title:'Fresh',body:'new'});
 const backup=await makeBackup([conflicting,fresh]);
 const text=JSON.stringify(backup);
 const env=await parseStateBackupEnvelope(text);
 assert.equal(env.sha256,backup.sha256);
 const direct=await parseStateBackup(text);
 assert.equal(direct.notes.length,2);

 const written=[];
 const fakeStore=Object.create(KnowledgeStore.prototype);
 fakeStore.startTransaction=async()=>({
  objectStore:()=>({
   getAll(){const req={result:[],onsuccess:null};queueMicrotask(()=>{if(req.onsuccess)req.onsuccess();});return req;},
   add(value){written.push(value);}
  }),
  set oncomplete(fn){this._done=fn;queueMicrotask(()=>fn());},
  set onabort(_fn){},
  set onerror(_fn){}
 });
 // Use real snapshot via readSnapshot path: stub startTransaction with notes/settings/runs
 const stores={notes:[existing],settings:[],runs:[]};
 fakeStore.startTransaction=async()=>{
  const tx={
   objectStore(name){
    return {
     getAll(){const req={result:stores[name]};queueMicrotask(()=>req.onsuccess?.());return req;},
     getAllKeys(){const req={result:[]};queueMicrotask(()=>req.onsuccess?.());return req;},
     openCursor(){const req={result:null};queueMicrotask(()=>req.onsuccess?.({target:req}));return req;},
     add(value){written.push({name,value});}
    };
   },
   abort(){},
   oncomplete:null,
   onabort:null,
   onerror:null
  };
  setTimeout(()=>tx.oncomplete?.(),10);
  return tx;
 };
 const res=await fakeStore.restore(text);
 assert.equal(res.restored,false);
 assert.equal(res.conflicts.length,1);
 assert.equal(res.added.notes,0);
 assert.equal(written.length,0);
});

test('projectNote paths, checkNotes source refs, and searchStoredNotes behave identically after optimization',()=>{
 let note=createNote({path:'folder/a.md',title:'Alpha',body:'hello world alpha'});
 note=reviseNote(note,{title:'Alpha 2',body:'hello world alpha beta',path:'folder/b.md'},1);
 const view=projectNote(note);
 assert.deepEqual(view.paths,['folder/a.md','folder/b.md']);
 const target=createNote({path:'folder/target.md',title:'Target',body:'quoted text here'});
 const citing=createNote({path:'folder/cite.md',title:'Cite',body:'uses target',sources:[{noteId:target.id,revision:1,start:0,end:6,quote:'quoted'}]});
 assert.equal(checkNotes([target,citing]),true);
 assert.throws(()=>checkNotes([target,{...citing,sources:[{noteId:target.id,revision:1,start:0,end:6,quote:'wrong!'}]}]),/Invalid source reference/);
 const hits=searchStoredNotes([note,target],'alpha',5);
 assert.equal(hits[0].noteId,note.id);
});
