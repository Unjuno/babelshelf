import assert from 'node:assert/strict';
import test from 'node:test';
import {customSpeechRuntimeResponse,inspectCustomSpeechModel,importCustomSpeechModel,readCustomSpeechRawFile} from '../src/custom-speech-assets.ts';

const paths=['config.json','generation_config.json','preprocessor_config.json','tokenizer.json','tokenizer_config.json','special_tokens_map.json','onnx/encoder_model_quantized.onnx','onnx/decoder_model_merged_quantized.onnx'];
const json=(value,name)=>new File([JSON.stringify(value)],name);
const packageFiles=()=>[
 json({model_type:'whisper',architectures:['WhisperForConditionalGeneration'],_name_or_path:'Local Whisper'},'config.json'),
 json({model_type:'whisper'},'generation_config.json'),
 json({feature_extractor_type:'WhisperFeatureExtractor'},'preprocessor_config.json'),
 json({model:{type:'BPE',vocab:{hello:0}}},'tokenizer.json'),
 json({tokenizer_class:'WhisperTokenizer'},'tokenizer_config.json'),
 json({},'special_tokens_map.json'),
 new File([new Uint8Array([1,2,3,4])],'encoder_model_quantized.onnx'),
 new File([new Uint8Array([5,6,7,8])],'decoder_model_merged_quantized.onnx'),
];

test('customSpeechRuntimeResponse verifies raw OPFS file once via hashLocalModel and rejects tampered bytes with 404',async()=>{
 const review=await inspectCustomSpeechModel(packageFiles());
 const stored=new Map();
 const io={
  directory:async()=>({
   async getFileHandle(key,options){
    if(!options?.create){
     const file=stored.get(key);
     if(!file)throw Error('Missing');
     return {getFile:async()=>file};
    }
    return {
     createWritable:async()=>{
      const chunks=[];
      return {
       write:async value=>chunks.push(value),
       close:async()=>stored.set(key,new File(chunks,key)),
       abort:async()=>{},
      };
     },
    };
   },
  }),
 };
 await importCustomSpeechModel(review,new AbortController().signal,()=>{},io);
 const pin=review.model.files.find(f=>f.path==='config.json');

 // Track how many times stream() is called: 1 for hashLocalModel verification + 1 for Response body = 2 total (not 3).
 let streamCalls=0;
 const raw=await readCustomSpeechRawFile(review.model,'config.json',new AbortController().signal,io);
 const trackedFile=new Proxy(raw,{
  get(target,prop,receiver){
   if(prop==='stream')return ()=>{streamCalls++;return target.stream();};
   const value=Reflect.get(target,prop,receiver);
   return typeof value==='function'?value.bind(target):value;
  },
 });
 const ok=await customSpeechRuntimeResponse(`/asr-model/${review.model.id}/config.json`,[review.model],async()=>trackedFile);
 assert.equal(ok.status,200);
 assert.equal(streamCalls,2);

 // Tampered bytes of identical length must be rejected with terminal 404.
 const tampered=new File([new Uint8Array(pin.bytes)],'config.json');
 const bad=await customSpeechRuntimeResponse(`/asr-model/${review.model.id}/config.json`,[review.model],async()=>tampered);
 assert.equal(bad.status,404);
});
