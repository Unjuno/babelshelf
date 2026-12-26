import {FileText} from '@phosphor-icons/react';
import {preparationEstimateMayBeTooLarge,type InitialPreparation} from './initial-preparation.ts';
import {storageBytes} from './device-storage.ts';

type Props={
 plan:InitialPreparation|null;
 busy:boolean;
 progress:string;
 status:string;
 available:number|null;
 pending:boolean;
 downloads:{allowed:boolean;required:boolean;locked:boolean;change:(value:boolean)=>void};
 device:{checking:boolean;error:string;description:string|null;check:()=>void};
 actions:{
  canImportText:boolean;
  importText:()=>void;
  prepareDecisionRuntime:()=>void;
  prepare:()=>void;
  cancel:()=>void;
  stop:()=>void;
 };
};

const megabytes=(bytes:number)=>(bytes/1e6).toFixed(1)+' MB';

function AssetRows({step}:{step:InitialPreparation['steps'][number]}){
 if(step.modelBytes===undefined||step.runtimeBytes===undefined){
  return <div className="capability-row">
   <span>{step.label}</span>
   <span className="capability-status">{step.ready?step.readyLabel:step.bytes?megabytes(step.bytes):'Check local files'}</span>
  </div>;
 }
 return <div>
  <div className="capability-row">
   <span>{step.label} · model</span>
   <span className="capability-status">{step.modelReady?step.readyLabel:step.modelBytes?megabytes(step.modelBytes-(step.retainedBytes??0)):'Local files'}</span>
  </div>
  {step.retainedBytes!==undefined&&<div className="speech-runtime-status">
   {megabytes(step.retainedBytes)} saved on this device. The estimate covers the remaining download. The full file will be verified before use.
  </div>}
  <div className="capability-row">
   <span>{step.runtimeLabel}</span>
   <span className="capability-status">{step.runtimeReady?'Prepared':step.runtimeBytes?megabytes(step.runtimeBytes):'Download size unavailable'}</span>
  </div>
 </div>;
}

/** Present one reviewed plan. The app owns permission changes, file pickers
 * and execution so dismissing or reviewing the sheet cannot acquire files. */
export function InitialPreparationSheet({plan,busy,progress,status,available,pending,downloads,device,actions}:Props){
 const text=plan?.steps.find(step=>step.role==='text');
 const decision=plan?.steps.length===1&&plan.steps[0].role==='decision'?plan.steps[0]:undefined;
 const needsDownload=downloads.required&&!downloads.allowed;
 return <div className="model-choice-sheet">
  {plan?.textStatusError&&<div className="speech-runtime-status" role="status">File status unknown · Prepare checks again</div>}
  {plan?.steps.map(step=><AssetRows key={step.role} step={step}/>)}
  {plan&&preparationEstimateMayBeTooLarge(plan.bytes,available)&&<div className="speech-runtime-status" role="status">Available storage estimate is below selected files · setup may fail.</div>}
  {plan&&<div className="speech-runtime-status">
   {plan.bytes>0&&<>Estimated assets · {megabytes(plan.bytes)}<br/></>}
   <span>Storage is a browser estimate, not a capacity guarantee. Completed model download ranges stay on this device if the browser's storage limit interrupts setup.</span>
  </div>}
  {text&&plan?.models.textModel==='9B'&&<>
   <button className="quiet-button" disabled={device.checking||busy} onClick={device.check}>{device.checking?'Checking…':'Check device for 9B'}</button>
   {device.error&&<div className="creation-error" role="alert">{device.error}</div>}
   {device.description&&<div className="speech-runtime-status" role="status">{device.description}</div>}
  </>}
  <div className="speech-runtime-status">Available · estimate · {storageBytes(available)}</div>
  <label className="setting-row">
   <span>Downloads &amp; updates</span>
   <input type="checkbox" role="switch" aria-label="Allow model downloads" checked={downloads.allowed} disabled={busy||downloads.locked} onChange={event=>downloads.change(event.target.checked)}/>
  </label>
  {needsDownload&&<div className="speech-runtime-status" role="status">Turn on downloads to prepare missing files.</div>}
  {text&&!(text.modelReady??text.ready)&&<button type="button" className="settings-action" disabled={busy||!actions.canImportText} aria-label="Choose local files" onClick={actions.importText}>Choose local files<FileText size={18}/></button>}
  {decision?.runtimeReady===false&&!decision.modelReady&&!!decision.modelBytes&&<>
   <div className="speech-runtime-status">Have the D1 files? Prepare the runtime first, then choose Supply files under More decision options.</div>
   <button type="button" className="settings-action" disabled={busy||pending||!downloads.allowed||downloads.locked} onClick={actions.prepareDecisionRuntime}>Prepare runtime only</button>
  </>}
  {status&&<div className="speech-runtime-status" role="status">{status}</div>}
  {progress&&<div className="speech-runtime-status" role="status" aria-label="Preparation progress">{progress}</div>}
  <div className="action-row">
   {busy?<button className="quiet-button" onClick={actions.stop}>Stop</button>:<>
    <button className="quiet-button" onClick={actions.cancel}>Cancel</button>
    <button className="solid-button" disabled={needsDownload||pending} onClick={actions.prepare}>{plan?'Prepare':'Review again'}</button>
   </>}
  </div>
 </div>;
}
