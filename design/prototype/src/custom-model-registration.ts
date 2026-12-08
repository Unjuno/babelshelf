import type {ModelPreferences} from './model-preference-contract.ts';
import type {CustomDecisionModel,CustomLocalModel,CustomSpeechModel,CustomVisionModel} from './model-registry-contract.ts';

type ImportedCustomModel=
 |{role:'text';model:CustomLocalModel}
 |{role:'decision';model:CustomDecisionModel}
 |{role:'speech';model:CustomSpeechModel}
 |{role:'vision';model:CustomVisionModel};

function replaceById<T extends {id:string}>(items:readonly T[],model:T):T[]{
 return [...items.filter(item=>item.id!==model.id),model];
}

function addLibraryId(ids:readonly string[],id:string):string[]{
 return [...new Set([...ids,id])];
}

/** Register an already inspected and imported model in its matching preference role. */
export function registerImportedCustomModel(preferences:ModelPreferences,registration:ImportedCustomModel):ModelPreferences{
 switch(registration.role){
  case 'text':return {...preferences,customModels:replaceById(preferences.customModels,registration.model),textLibrary:addLibraryId(preferences.textLibrary,registration.model.id),textModel:registration.model.id};
  case 'decision':return {...preferences,customDecisionModels:replaceById(preferences.customDecisionModels,registration.model),decisionLibrary:addLibraryId(preferences.decisionLibrary,registration.model.id),decisionModel:registration.model.id};
  case 'speech':return {...preferences,customSpeechModels:replaceById(preferences.customSpeechModels,registration.model),transcriptionLibrary:addLibraryId(preferences.transcriptionLibrary,registration.model.id),transcriptionModel:registration.model.id};
  case 'vision':return {...preferences,customVisionModels:replaceById(preferences.customVisionModels,registration.model),visionLibrary:addLibraryId(preferences.visionLibrary,registration.model.id),visionModel:registration.model.id};
 }
}
