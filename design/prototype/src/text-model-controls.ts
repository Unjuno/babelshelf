import type {ProductRuntimeState} from './product-runtime-assets.ts';

type State={selected:boolean;custom:boolean;present:boolean;presenceOnly?:boolean;statusError?:boolean;storageAvailable?:boolean;loaded:boolean;loadedStatus?:string;busy:boolean;downloads:boolean;runtime?:ProductRuntimeState};
// Registration alone never enables execution or acquisition of custom weights.
export function textModelControls(s:State){
 const storageUnavailable=s.storageAvailable===false;
 return {status:!s.selected?'Not configured':s.loaded?s.loadedStatus||'Loaded':storageUnavailable?'Local model storage unavailable in this browser':s.statusError?'Files unavailable':s.present?(s.runtime==='checking'?'Files present · Checking runtime':s.runtime==='missing'?'Files present · Runtime not prepared':s.runtime==='unavailable'?'Files present · Runtime check unavailable':'Files present'):s.custom?'Local files required':'Not prepared',verify:s.selected&&s.present&&!s.statusError&&!storageUnavailable&&!s.busy,prepare:s.selected&&!s.custom&&!s.present&&!s.statusError&&!storageUnavailable&&!s.loaded&&!s.busy&&s.downloads,setup:s.selected&&!s.statusError&&!storageUnavailable&&!s.loaded&&!s.busy&&((!s.custom&&!s.present&&!s.downloads)||(s.present&&s.runtime==='missing')),load:s.selected&&s.present&&!s.statusError&&!storageUnavailable&&!s.loaded&&!s.busy&&(s.runtime===undefined||s.runtime==='ready'),unload:s.loaded&&!s.busy,importFiles:s.selected&&!storageUnavailable&&!s.busy,retry:!!s.selected&&!!s.statusError&&!storageUnavailable&&!s.loaded&&!s.busy};
}
