import {getLfm3TextManifest} from './lfm3-text-manifest.ts';
import {pinnedResumeOffset} from './pinned-text-assets.ts';

export type TextFileStatus={filesPresent?:boolean;statusError?:boolean;incompleteAssets?:number;expectedBytes?:number;partialBytes?:number};
export type TextResume={model:string;retainedBytes:number;remainingBytes:number};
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
