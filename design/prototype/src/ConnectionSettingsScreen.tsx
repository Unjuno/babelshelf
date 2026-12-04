import {CaretRight} from '@phosphor-icons/react';

export type ConnectionSettingsScreenView = {
 shellStatus:string;
 launchMode:string;
 showPrepareOfflineApp:boolean;
 prepareOfflineAppAriaLabel:string;
 prepareOfflineAppButtonText:string;
 prepareOfflineAppDisabled:boolean;
 showPrepareOfflineNotice:boolean;
 showCheckAppFiles:boolean;
 checkAppFilesDisabled:boolean;
 textModelFilesStatus:string;
 textRuntimeStatus:string|null;
 online:boolean;
 modeDisabled:boolean;
 endpointDraft:string;
 endpointInputDisabled:boolean;
 endpointSaveDisabled:boolean;
 endpointSaving:boolean;
 browserNetworkSignal:string;
 refreshDisabled:boolean;
 refreshLabel:string;
 refreshExplanation:string;
};

export type ConnectionSettingsScreenActions = {
 prepareOfflineApp:()=>void;
 checkAppFiles:()=>void;
 openModelSetup:()=>void;
 setOnline:(online:boolean)=>void;
 setEndpointDraft:(value:string)=>void;
 saveEndpoint:()=>void;
 refreshApp:()=>void;
};

export function ConnectionSettingsScreen({view,actions}:{view:ConnectionSettingsScreenView;actions:ConnectionSettingsScreenActions}){
 return <section aria-label="Connection options">
  <div className="capability-row"><span>App shell</span><span role="status" aria-label="App shell status">{view.shellStatus}</span></div>
  <div className="capability-row"><span>Launch mode</span><span role="status" aria-label="Launch mode">{view.launchMode}</span></div>
  {view.showPrepareOfflineApp&&<button className="settings-action" aria-label={view.prepareOfflineAppAriaLabel} disabled={view.prepareOfflineAppDisabled} onClick={actions.prepareOfflineApp}>{view.prepareOfflineAppButtonText}<CaretRight size={18}/></button>}
  {view.showPrepareOfflineNotice&&<div className="source-revision" role="status">Connect to prepare offline app</div>}
  {view.showCheckAppFiles&&<button className="settings-action" disabled={view.checkAppFilesDisabled} onClick={actions.checkAppFiles}>Check app files<CaretRight size={18}/></button>}
  <div className="capability-row"><span>Text model files</span><span role="status" aria-label="Text model file status">{view.textModelFilesStatus}</span></div>
  {view.textRuntimeStatus&&<div className="capability-row"><span>Text runtime</span><span role="status" aria-label="Text runtime status">{view.textRuntimeStatus}</span></div>}
  <button className="settings-action" aria-label="Open model setup" onClick={actions.openModelSetup}>Model setup<CaretRight size={18}/></button>
  <div className="setting-row"><span>Mode</span><div className="appearance-options" role="group" aria-label="App connection mode">{([false,true] as const).map(online=><button key={String(online)} aria-pressed={view.online===online} disabled={view.modeDisabled} onClick={()=>actions.setOnline(online)}>{online?'Online':'Offline'}</button>)}</div></div>
  <form className="runtime-inline-form" onSubmit={event=>{event.preventDefault();actions.saveEndpoint();}}>
   <label>RustXNG search address<input aria-label="RustXNG search address" type="url" placeholder="https://search.example" maxLength={2048} value={view.endpointDraft} onChange={event=>actions.setEndpointDraft(event.target.value)} disabled={view.endpointInputDisabled}/></label>
   <button className="quiet-button" type="submit" disabled={view.endpointSaveDisabled}>{view.endpointSaving?'Saving…':'Save address'}</button>
   <p className="source-revision">Address for RustXNG search. Web search sends the query to this server only when Online and the selected tools include Web search. Local Memory search works in both modes.</p>
  </form>
  <div className="capability-row"><span>Browser network signal</span><span role="status">{view.browserNetworkSignal}</span></div>
  <button className="settings-action" aria-label="Refresh app and check for updates" disabled={view.refreshDisabled} onClick={actions.refreshApp}>{view.refreshLabel}<CaretRight size={18}/></button>
  <div className="source-revision" role="status">{view.refreshExplanation}</div>
 </section>;
}
