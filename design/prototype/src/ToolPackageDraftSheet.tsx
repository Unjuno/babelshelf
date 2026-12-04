import {KeyboardInput,KeyboardTextarea} from './mobile';
import {CUSTOM_TOOL_CAPABILITIES,type CustomToolCapability} from './custom-tool-types';

export type ToolPackageDraftView={
 id:string;
 title:string;
 instructions:string;
 inputSchema:string;
 code:string;
 capabilities:CustomToolCapability[];
 suggestedCapabilities:CustomToolCapability[];
 idea:string;
};
export type ToolPackageDraftFieldPatch=Partial<Pick<ToolPackageDraftView,'id'|'title'|'instructions'|'inputSchema'|'code'|'idea'>>;

export type ToolPackageDraftSheetProps={
 draft:ToolPackageDraftView;
 status:{model:string;canDraft:boolean;saving:boolean;drafting:boolean;canSave:boolean;dirty:boolean;error:string};
 onChange:(patch:ToolPackageDraftFieldPatch)=>void;
 onCapabilityToggle:(capability:CustomToolCapability,enabled:boolean)=>void;
 onDraft:()=>void;
 onStopDraft:()=>void;
 onClose:()=>void;
 onDiscard:()=>void;
 onSave:()=>void;
};

export function ToolPackageDraftSheet({draft,status,onChange,onCapabilityToggle,onDraft,onStopDraft,onClose,onDiscard,onSave}:ToolPackageDraftSheetProps){
 return <form className="schedule-form creation-form" onSubmit={event=>{event.preventDefault();onSave();}}>
  <div className="task-fields">
   <p className="source-revision">Creates SKILL.md and tool.js in Memory. Saving makes this tool available in the current profile.</p>
   <label>Describe the tool<KeyboardTextarea aria-label="Tool idea" disabled={status.saving||status.drafting} rows={3} maxLength={1600} value={draft.idea} onChange={event=>onChange({idea:event.target.value})}/></label>
   <div className="action-row"><span className="source-revision">{status.model}</span><button type="button" className="quiet-button" disabled={!status.canDraft} onClick={onDraft}>{status.drafting?'Drafting…':'Draft with selected model'}</button>{status.drafting&&<button type="button" className="quiet-button" onClick={onStopDraft}>Stop</button>}</div>
   <p className="source-revision">Uses the loaded local model only · no automatic download. Review and edit the draft before saving.</p>
   <label>Tool ID<KeyboardInput aria-label="Tool ID" disabled={status.saving||status.drafting} value={draft.id} onChange={event=>onChange({id:event.target.value})}/></label>
   <label>Title<KeyboardInput aria-label="Tool title" disabled={status.saving||status.drafting} value={draft.title} onChange={event=>onChange({title:event.target.value})}/></label>
   <label>Usage<KeyboardTextarea aria-label="Tool instructions" disabled={status.saving||status.drafting} rows={3} value={draft.instructions} onChange={event=>onChange({instructions:event.target.value})}/></label>
   <fieldset><legend>Local access</legend><p className="source-revision">{draft.suggestedCapabilities.length?'Suggested by model · '+draft.suggestedCapabilities.join(', ')+' · not selected':'No model-suggested access'}</p>{CUSTOM_TOOL_CAPABILITIES.map(capability=><label className="setting-row" key={capability}><span>{capability}</span><input type="checkbox" checked={draft.capabilities.includes(capability)} disabled={status.saving||status.drafting} onChange={event=>onCapabilityToggle(capability,event.target.checked)}/></label>)}</fieldset>
   <label>Input schema (JSON)<KeyboardTextarea aria-label="Tool input schema" disabled={status.saving||status.drafting} rows={8} spellCheck={false} value={draft.inputSchema} onChange={event=>onChange({inputSchema:event.target.value})}/></label>
   <p className="source-revision">Closed object · 1–8 fields · validated before use.</p>
   <label>JavaScript entry<KeyboardTextarea aria-label="Tool code" disabled={status.saving||status.drafting} rows={8} spellCheck={false} value={draft.code} onChange={event=>onChange({code:event.target.value})}/></label>
   <p className="source-revision">Code runs locally when the active profile calls this tool. Save the package to make it available.</p>
  </div>
  {status.error&&<div className="creation-error" role="alert">{status.error}</div>}
  <div className="action-row"><button type="button" className="quiet-button" disabled={status.saving||status.drafting} onClick={onClose}>Close</button>{status.dirty&&<button type="button" className="quiet-button danger-button" disabled={status.saving||status.drafting} onClick={onDiscard}>Discard draft</button>}<button type="submit" className="solid-button" disabled={!status.canSave}>Save files</button></div>
 </form>;
}
