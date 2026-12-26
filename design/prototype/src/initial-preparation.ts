import {getQwen3TextManifest} from './qwen3-text-manifest.ts';
import {getLfm3TextManifest,lfm3RuntimeBytes} from './lfm3-text-manifest.ts';
import {pinnedResumeOffset} from './pinned-text-assets.ts';
import {decisionManifest} from './decision-assets.ts';
import {capabilityState} from './local-capabilities.ts';
import {isOnnxText} from './text-model-manifest.ts';
import {combinedLocalTextManifest as combinedTextManifest,isLfmText} from './lfm-text-manifest.ts';
import type {ModelPreferences} from './model-preference-contract.ts';
import textManifest from '../../../dist/model-manifest.json' with {type:'json'};
// @ts-expect-error Shared strict manifest builder is JavaScript.
import {withLocalModels} from '../../../dist/local-model-manifest.js';
import {getSpeechManifest,speechModelLabel} from './speech-models.ts';
import {ocrFiles} from './ocr-assets.ts';
import {visionManifest} from './vision-assets.ts';
import {semanticEmbeddingManifestFor,semanticEmbeddingAssetBytesFor} from './semantic-embedding-manifest.ts';
import type {ConnectionPreferences} from './connection-preference-contract.ts';
import type {PreparationRole} from './preparation-role-contract.ts';
import type {RuntimeSetupEstimate} from './product-runtime-assets.ts';
type Role=PreparationRole;
/** Browser quota estimates are advisory; they are not a hard install gate. */
export function preparationEstimateMayBeTooLarge(requiredBytes:number,availableBytes:number|null|undefined){
 return Number.isSafeInteger(requiredBytes)&&requiredBytes>0&&typeof availableBytes==='number'&&Number.isFinite(availableBytes)&&availableBytes>=0&&availableBytes<requiredBytes;
}
export function preparationRoles(value:ModelPreferences,onlyRole?:PreparationRole):PreparationRole[]{
 const selections=[['text','textModel'],['speech','transcriptionModel'],['ocr','ocrModel'],['decision','decisionModel'],['vision','visionModel'],['search','searchModel']] as const;
 return selections.filter(([role,key])=>(!onlyRole||role===onlyRole)&&!!value[key]).map(([role])=>role);
}
type TextFileStatus={filesPresent?:boolean;statusError?:boolean;incompleteAssets?:number;expectedBytes?:number;partialBytes?:number};
type TextResume={model:string;retainedBytes:number;remainingBytes:number};
/** Only the built-in LFM3 downloader uses a direct range writer here.
 * Other models can have multiple files, different writers or local-only weights. */
export function textResumeEstimate(model:string,status?:TextFileStatus|null):TextResume|undefined{
 if(!status||status.filesPresent!==false||status.statusError||status.incompleteAssets!==1)return;
 const pin=getLfm3TextManifest(model);
 if(!pin||status.expectedBytes!==pin.file.bytes)return;
 const retainedBytes=pinnedResumeOffset(status.partialBytes??0,pin.file.bytes,true);
 if(retainedBytes)return {model,retainedBytes,remainingBytes:pin.file.bytes-retainedBytes};
}
export function textPreparationStatus(assets:Record<string,TextFileStatus|null>,model:string){
 // The owning worker returns an explicit null for a known model with no local
 // metadata yet. An absent key means its status was never checked.
 if(!Object.hasOwn(assets,model)||assets[model]===undefined)throw Error('Text file status unavailable · retry check in Models');
 const status=assets[model],resume=textResumeEstimate(model,status);
 return {...(resume?{textResume:resume}:{}),text:status?.filesPresent===true&&status?.statusError!==true,textStatusError:status?.statusError===true};
}
export function initialPreparationPlan(value:ModelPreferences,ready:Record<'text'|'speech'|'ocr',boolean>&{decision?:boolean;decisionFilesPresent?:boolean;decisionRuntime?:RuntimeSetupEstimate;vision?:boolean;search?:boolean;textRuntime?:RuntimeSetupEstimate;textStatusError?:boolean;textResume?:TextResume},onlyRole?:PreparationRole){
 const models=structuredClone(value),roles=preparationRoles(value,onlyRole),text=roles.includes('text')?combinedTextManifest(withLocalModels(textManifest,value.customModels),'',value.customModels).models.find((m:{id:string})=>m.id===value.textModel):undefined;
 if(roles.includes('text')&&!text)throw Error('Text runtime not connected');
 const selectedSpeech=value.customSpeechModels.find(model=>model.id===value.transcriptionModel);
 const builtinSpeech=getSpeechManifest(value.transcriptionModel);
 if(roles.includes('speech')&&value.transcriptionModel&&!builtinSpeech&&!selectedSpeech)throw Error('Speech runtime not connected');
 if(roles.includes('ocr')&&value.ocrModel&&value.ocrModel!=='tesseract-7')throw Error('Image text runtime not connected');
 if(roles.includes('decision')&&value.decisionModel&&capabilityState('decision.classify',value.decisionModel,false,value.customDecisionModels).status==='Runtime not connected')throw Error('Decision runtime not connected');
 const selectedVision=value.customVisionModels.find(model=>model.id===value.visionModel);
 if(roles.includes('vision')&&value.visionModel&&capabilityState('image.describe',value.visionModel,false,[],[],value.customVisionModels).status==='Unsupported')throw Error('Vision runtime not connected');
 if(roles.includes('vision')&&selectedVision&&!ready.vision)throw Error('Import local Vision files first');
 const selectedSearch=roles.includes('search')?semanticEmbeddingManifestFor(value.searchModel):null;
 if(text?.localModel&&!ready.text)throw Error('Import local text model files first');
 // A reviewed model set may deliberately select text alone. Preparation must
 // never add readers or spend storage on roles that were left unselected.
 // Custom packages are imported locally and contribute no network bytes.
 const steps:{role:Role;label:string;readyLabel:string;ready:boolean;bytes:number;modelReady?:boolean;runtimeReady?:boolean;modelBytes?:number;runtimeBytes?:number;runtimeLabel?:string;retainedBytes?:number}[]=[];
 function withRuntime(role:Role,label:string,readyLabel:string,modelReady:boolean,modelBytes:number,runtimeLabel:string,runtimeReady:boolean,runtimeBytes:number,retainedBytes=0){
  steps.push({role,label,readyLabel,ready:modelReady&&runtimeReady,bytes:(modelReady?0:modelBytes-retainedBytes)+(runtimeReady?0:runtimeBytes),modelReady,modelBytes,runtimeReady,runtimeBytes,runtimeLabel,...(retainedBytes?{retainedBytes}:{})});
 }
 if(text){
  const lfm3=!!getLfm3TextManifest(text.id,value.customModels);
  if(lfm3){
   const modelBytes=text.localModel?0:text.file.bytes,modelReady=ready.text;
   const runtimeReady=ready.textRuntime?.ready??ready.text,runtimeBytes=ready.textRuntime?.bytes||lfm3RuntimeBytes;
   const resume=ready.textResume;
   const retained=!modelReady&&modelBytes>0&&!ready.textStatusError&&resume&&resume.model===text.id
    ?pinnedResumeOffset(resume.retainedBytes,modelBytes,true):0;
   withRuntime('text',text.name,'Files present',modelReady,modelBytes,'LFM3 runtime',runtimeReady,runtimeBytes,retained);
  }else steps.push({role:'text',label:text.name,readyLabel:'Files present',ready:ready.text,modelReady:ready.text,bytes:text.file.bytes+(isOnnxText(text.id)||isLfmText(text.id,value.customModels)||getQwen3TextManifest(text.id,value.customModels)?0:textManifest.runtime.file.bytes)});
 }
 if(roles.includes('speech'))steps.push({role:'speech',label:selectedSpeech?.label??speechModelLabel(models.transcriptionModel),readyLabel:'Files verified',ready:ready.speech,bytes:selectedSpeech?0:builtinSpeech?.files.reduce((n,f)=>n+f.bytes,0)??0});
 if(roles.includes('ocr'))steps.push({role:'ocr',label:'Tesseract 7 · '+models.ocrLanguage,readyLabel:'Files verified',ready:ready.ocr,bytes:ocrFiles(models.ocrLanguage).reduce((n,f)=>n+f.bytes,0)});
 if(roles.includes('decision')){
  const custom=models.customDecisionModels.find(m=>m.id===models.decisionModel);
  const runtime=ready.decisionRuntime??{ready:true,bytes:0};
  const modelBytes=custom?0:decisionManifest.files.reduce((n,f)=>n+f.bytes,0);
  // Presence avoids budgeting another download. Only the worker verifies model content.
  const local=ready.decision===true||!runtime.ready&&ready.decisionFilesPresent===true;
  withRuntime('decision',custom?custom.label+' · text decisions':'Open d1 · text decisions',ready.decision?'Files verified':'Files present',local,modelBytes,'Decision runtime',runtime.ready,runtime.bytes);
 }
 if(roles.includes('vision'))steps.push({role:'vision',label:selectedVision?.label??'LFM2.5-VL 450M · image understanding',readyLabel:'Files verified',ready:ready.vision===true,bytes:selectedVision?0:visionManifest.files.reduce((n,f)=>n+f.bytes,0)});
 if(selectedSearch)steps.push({role:'search',label:selectedSearch.name,readyLabel:'Files verified',ready:ready.search===true,bytes:ready.search?0:semanticEmbeddingAssetBytesFor(selectedSearch)});
 const selected=steps;
 if(!selected.length)throw Error(onlyRole?'Choose a '+onlyRole+' model':'Choose a model');
 return {expected:JSON.stringify(value),models,steps:selected,bytes:selected.filter(s=>!s.ready).reduce((n,s)=>n+s.bytes,0),textStatusError:roles.includes('text')&&ready.textStatusError===true};
}
export type InitialPreparation=ReturnType<typeof initialPreparationPlan>;
type PreparationStep=InitialPreparation['steps'][number];
export function assertPreparationSettings(plan:InitialPreparation,current:{models:ModelPreferences;connection:Pick<ConnectionPreferences,'downloads'>},step?:PreparationStep){
 if(JSON.stringify(current.models)!==plan.expected)throw Error('Model settings changed · review again');
 if(step&&!step.ready&&(step.bytes>0||step.runtimeReady===false)&&!current.connection.downloads)throw Error('Downloads are off');
}
export async function runInitialPreparation(plan:InitialPreparation,prepare:(role:Role)=>Promise<unknown>,commit:()=>Promise<unknown>,check=()=>{},review:(step?:PreparationStep)=>Promise<void>=async()=>{}){
 const reviewed=async(step?:PreparationStep)=>{check();await review(step);check();};
 check();for(const step of plan.steps){await reviewed(step);await prepare(step.role);check();}await reviewed();await commit();
}
