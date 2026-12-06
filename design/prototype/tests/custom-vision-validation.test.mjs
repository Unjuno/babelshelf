import assert from 'node:assert/strict';
import test from 'node:test';
import {localVisionModelId,validateLocalModel} from '../../../dist/local-models.js';
import {createModelPreferenceDefaults,validateModelPreferences} from '../src/model-preference-contract.ts';
import {validateCustomVisionModel} from '../src/custom-vision-assets.ts';

const visionPaths=[
 'chat_template.jinja','config.json','generation_config.json','preprocessor_config.json',
 'processor_config.json','tokenizer.json','tokenizer_config.json',
 'onnx/decoder_model_merged_q4f16.onnx','onnx/decoder_model_merged_q4f16.onnx_data',
 'onnx/embed_tokens_q4f16.onnx','onnx/embed_tokens_q4f16.onnx_data',
 'onnx/vision_encoder_q4f16.onnx','onnx/vision_encoder_q4f16.onnx_data',
];

function validVisionRecord(overrides={}){
 const files=visionPaths.map((path,index)=>({path,bytes:16+index,sha256:String(index).padStart(64,'a')}));
 const id=localVisionModelId(files);
 return {
  id,
  label:'Local LFM2-VL',
  role:'vision',
  engine:'transformers-lfm2-vl-onnx',
  revision:'sha256:'+id.slice('local-vision-'.length),
  files,
  inspection:{format:'LFM2-VL-ONNX',architecture:'lfm2_vl',device:'webgpu',dtype:'q4f16',maxImageTokens:256,scope:'image-text'},
  ...overrides,
 };
}

test('validateLocalModel canonically validates vision models and returns an independent clone',()=>{
 const source=validVisionRecord();
 const validated=validateLocalModel(source);
 assert.deepEqual(validated,source);
 assert.notEqual(validated,source);
 source.label='Mutated after validation';
 assert.equal(validated.label,'Local LFM2-VL');
 assert.deepEqual(validateCustomVisionModel(validVisionRecord()),validated);
});

test('validateLocalModel rejects lone surrogates, control characters, and mismatched vision identity',()=>{
 assert.throws(()=>validateLocalModel(validVisionRecord({label:'Bad \uD800 label'})),/Invalid local model record/);
 assert.throws(()=>validateLocalModel(validVisionRecord({label:'Bad\nlabel'})),/Invalid local model record/);
 assert.throws(()=>validateLocalModel(validVisionRecord({id:'local-vision-'+'f'.repeat(64)})),/Invalid local model record/);
 assert.throws(()=>validateLocalModel(validVisionRecord({inspection:{format:'LFM2-VL-ONNX',architecture:'lfm2_vl',device:'cpu',dtype:'q4f16',maxImageTokens:256,scope:'image-text'}})),/Invalid local model record/);
});

test('validateModelPreferences accepts valid vision models and rejects wrong-role records in customVisionModels',()=>{
 const prefs=createModelPreferenceDefaults(2);
 const vision=validVisionRecord();
 prefs.customVisionModels=[vision];
 prefs.visionLibrary=[vision.id];
 prefs.visionModel=vision.id;
 const validated=validateModelPreferences(prefs);
 assert.equal(validated.customVisionModels.length,1);
 assert.notEqual(validated.customVisionModels[0],vision);

 const badPrefs=createModelPreferenceDefaults(2);
 badPrefs.customVisionModels=[{...vision,role:'speech'}];
 assert.throws(()=>validateModelPreferences(badPrefs),/Invalid local model record|Duplicate or mismatched custom model/);
});
