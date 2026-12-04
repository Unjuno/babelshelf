import {CaretRight} from '@phosphor-icons/react';
import {KeyboardTextarea} from './mobile';

export type AssistantInstructionsSettingsProps={
 draft:string;
 bytes:number;
 overLimit:boolean;
 disabled:boolean;
 saveDisabled:boolean;
 discardDisabled:boolean;
 conflicted:boolean;
 savedVersion:string;
 dirty:boolean;
 onDraftChange:(value:string)=>void;
 onSave:()=>void;
 onDiscard:()=>void;
};

export function AssistantInstructionsSettings({draft,bytes,overLimit,disabled,saveDisabled,discardDisabled,conflicted,savedVersion,dirty,onDraftChange,onSave,onDiscard}:AssistantInstructionsSettingsProps){
 return <section aria-label="Assistant instructions">
  <h2>Assistant instructions</h2>
  <div className="capability-row"><span>Answer and workflow only · app rules stay fixed</span><span>{bytes} / 2048 bytes</span></div>
  <KeyboardTextarea className="settings-guidance" aria-label="Assistant instructions" maxLength={2048} value={draft} disabled={disabled} onChange={event=>onDraftChange(event.target.value)}/>
  {overLimit&&<div className="source-revision" role="status">Over 2,048 bytes</div>}
  <button className="settings-action" disabled={saveDisabled} onClick={onSave}>Save instructions<CaretRight size={18}/></button>
  {conflicted&&<><p role="status">Changed elsewhere · draft kept</p><details><summary>Saved version</summary><pre className="source-text">{savedVersion}</pre></details></>}
  {dirty&&<button className="settings-action" aria-label="Discard instruction changes" disabled={discardDisabled} onClick={onDiscard}>Discard changes<CaretRight size={18}/></button>}
 </section>;
}
