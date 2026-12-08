import test from 'node:test';
import assert from 'node:assert/strict';
import {createModelPreferenceDefaults} from '../src/model-preference-contract.ts';
import {registerImportedCustomModel} from '../src/custom-model-registration.ts';

const roles=[
 {role:'text',models:'customModels',library:'textLibrary',selected:'textModel'},
 {role:'decision',models:'customDecisionModels',library:'decisionLibrary',selected:'decisionModel'},
 {role:'speech',models:'customSpeechModels',library:'transcriptionLibrary',selected:'transcriptionModel'},
 {role:'vision',models:'customVisionModels',library:'visionLibrary',selected:'visionModel'},
];

for(const {role,models,library,selected} of roles){
 test(`registerImportedCustomModel updates only the ${role} role`,()=>{
  const preferences=createModelPreferenceDefaults(1);
  preferences.textLibrary=['base-text'];
  const model={id:`custom-${role}`,role,label:`Custom ${role}`};
  const updated=registerImportedCustomModel(preferences,{role,model});

  assert.notEqual(updated,preferences);
  assert.deepEqual(updated[models],[model]);
  assert.deepEqual(updated[library],[...preferences[library],model.id]);
  assert.equal(updated[selected],model.id);
  assert.deepEqual(preferences[models],[]);
  assert.deepEqual(updated.customModels,role==='text'?[model]:[]);
 });
}

test('registration replaces a matching ID and keeps the model library unique',()=>{
 const preferences=createModelPreferenceDefaults(1);
 preferences.customModels=[{id:'same',label:'old',role:'text'},{id:'other',label:'Other',role:'text'}];
 preferences.textLibrary=['base','same','same'];
 const replacement={id:'same',label:'new',role:'text'};

 const updated=registerImportedCustomModel(preferences,{role:'text',model:replacement});

 assert.deepEqual(updated.customModels,[{id:'other',label:'Other',role:'text'},replacement]);
 assert.deepEqual(updated.textLibrary,['base','same']);
 assert.equal(updated.textModel,'same');
 assert.deepEqual(preferences.customModels,[{id:'same',label:'old',role:'text'},{id:'other',label:'Other',role:'text'}]);
});
