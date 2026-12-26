import {useEffect,useState,type CSSProperties,type Ref,type ReactNode} from 'react';
import {DotsThree,FileText} from '@phosphor-icons/react';
import type {ActivityRecord} from './activity-contract.ts';
import type {ComposerAttachment} from './submission-workflow';
import type {DialogueTurn} from './dialogue-contract.ts';
import type {FileResult} from './file-result-contract.ts';
import {diagnoseModelIssues,modelIssueAction} from './model-diagnostics';
import type {ModelRole} from './model-role-contract.ts';
import {dialogueTurnStatus} from './conversation';
import {ReferenceCard} from './ReferenceCard';
import type {SourceRef} from './source-reference-contract';
import {runtimeStatus} from './runtime-status';
import {searchDisplayStatus,searchResultRows} from './search-display';
import type {TextToolReceipt} from './text-transform-contract';
import type {WebCitation} from './web-evidence';
import {storageBytes} from './device-storage';

export type ConversationMessage={
 turnId:string;
 text:string;
 attachments:ComposerAttachment[];
 results?:SourceRef[];
 files?:FileResult[];
 status?:string;
 answer?:string;
 refs?:SourceRef[];
 toolCalls?:TextToolReceipt[];
 activity?:ActivityRecord[];
 earlierAttempts?:Pick<DialogueTurn,'id'|'status'|'activity'>[];
};

export type ConversationWelcome={
 kind:'choose-model'|'prepare-model'|'model-loaded'|'runtime-ready'|'runtime-missing'|'runtime-check';
 selectedModelAssetBytes?:number;
 remainingDownload?:string;
};

export type ConversationTranscriptAction=
 |{type:'choose-model'}
 |{type:'open-model-setup'}
 |{type:'prepare-model'}
 |{type:'show-earlier'}
 |{type:'edit-resend';text:string}
 |{type:'open-attachment';attachment:ComposerAttachment}
 |{type:'open-operation';operation:TextToolReceipt}
 |{type:'inspect-source';source:SourceRef}
 |{type:'save-note';turnId:string;answer:string}
 |{type:'view-activity';turnId:string}
 |{type:'open-model-settings';role:ModelRole}
 |{type:'open-memory'}
 |{type:'open-search-result';noteId:string};

export type ConversationTranscriptView={
 availableHeight:number;
 composerReserve:number;
 welcome:ConversationWelcome|null;
 messages:ConversationMessage[];
 earlierMessageCount:number;
 sending:boolean;
 preview?:{turnId:string|undefined;text:string};
 textModelLoaded:boolean;
 notePaths:ReadonlyMap<string,string>;
 webCitations:Readonly<Record<string,readonly WebCitation[]|undefined>>;
};

type ConversationTranscriptActions={onAction:(action:ConversationTranscriptAction)=>void};

function TurnStatus({turnId,children,stale=false}:{turnId:string;children:ReactNode;stale?:boolean}){
 const key='babelshelf-hidden-turn-status:'+turnId;
 const [hidden,setHidden]=useState(()=>{try{return stale||sessionStorage.getItem(key)==='1';}catch{return stale;}});
 useEffect(()=>{if(stale)setHidden(true);},[stale]);
 function setVisibility(next:boolean){setHidden(next);try{if(next)sessionStorage.setItem(key,'1');else sessionStorage.removeItem(key);}catch{/* Status remains available for this page. */}}
 return hidden?<button className="quiet-button" onClick={()=>setVisibility(false)}>Show previous status</button>:<div className="turn-status">{children}<button className="quiet-button" onClick={()=>setVisibility(true)}>Dismiss status</button></div>;
}

/** Owns the rendered chat history; model, source, navigation and persistence decisions remain with the application. */
export function ConversationTranscript({view,actions,elementRef}:{view:ConversationTranscriptView;actions:ConversationTranscriptActions;elementRef?:Ref<HTMLElement>}){
 const emit=actions.onAction;
 function operationMarks(items?:TextToolReceipt[]){return Array.isArray(items)?items.map((operation,index)=><button className="source-inline" key={index} aria-label={'View operation '+(index+1)} onClick={()=>emit({type:'open-operation',operation})}><DotsThree size={18}/></button>):null;}
 function renderWelcome(){
  if(!view.welcome)return null;
  const welcome=view.welcome;
  return <section className="first-use-welcome" aria-label="Welcome to BabelShelf">
   <h1>Welcome to BabelShelf</h1>
   <p>A private assistant for local chat and saved Memory. Your saved files stay in this browser; the selected Text model runs on this device.</p>
   {welcome.kind==='choose-model'||welcome.kind==='prepare-model'?<>
    {welcome.remainingDownload?<p>{welcome.remainingDownload} Review setup to resume. A separate runtime may also be needed.</p>:<p>Chat needs a Text model. First setup downloads the selected model{welcome.selectedModelAssetBytes?` · about ${storageBytes(welcome.selectedModelAssetBytes)}`:''} and may download a separate runtime. Setup shows the full download estimate before it starts. It can take several minutes; speed depends on your device. After setup, you can use Offline mode.</p>}
    <button type="button" className="solid-button" onClick={()=>emit({type:welcome.kind==='choose-model'?'choose-model':'prepare-model'})}>{welcome.kind==='choose-model'?'Choose a text model':'Review model setup'}</button>
   </>:<>
    <p>{welcome.kind==='model-loaded'?'Text model loaded on this device.':welcome.kind==='runtime-ready'?'Text model files and runtime are ready. The model will load when needed.':welcome.kind==='runtime-missing'?'Text model files are saved. Open model setup to prepare the runtime.':'Text model files are saved. Open model setup to check the runtime.'} Replies may take longer on CPU-only devices. Select Offline in the header to turn off network features.</p>
    <button type="button" className="quiet-button" onClick={()=>emit({type:'open-model-setup'})}>Open model setup</button>
   </>}
  </section>;
 }

 return <main ref={elementRef} className="conversation" style={{minHeight:view.availableHeight,'--composer-reserve':view.composerReserve+'px'} as CSSProperties} aria-label="Input and results">
  {renderWelcome()}
  {view.earlierMessageCount>0&&<button className="quiet-button" onClick={()=>emit({type:'show-earlier'})}>Earlier messages · {view.earlierMessageCount}</button>}
  {view.messages.map((message,messageIndex)=><div className="sent-message" key={message.turnId}>
   {message.earlierAttempts?.length?<details className="retry-history"><summary>Earlier attempts · {message.earlierAttempts.length}</summary><div className="retry-history-list">{message.earlierAttempts.map((attempt,index)=><div className="retry-history-row" key={attempt.id}><span>Attempt {index+1} · {dialogueTurnStatus(attempt)??'Stopped'}</span>{attempt.activity?.length?<button className="source-inline" aria-label={'View attempt '+(index+1)+' activity'} onClick={()=>emit({type:'view-activity',turnId:attempt.id})}><DotsThree size={18}/></button>:null}</div>)}</div></details>:null}
   {message.text&&<><div className="user-bubble added-message">{message.text}</div>{!view.sending&&!message.attachments.length&&<button className="quiet-button prompt-resend-action" aria-label="Edit and resend prompt" onClick={()=>emit({type:'edit-resend',text:message.text})}>Edit &amp; resend</button>}</>}
   {message.attachments.map(item=><ReferenceCard key={item.id} source={{name:item.name,kind:item.kind,url:item.url,excerpt:item.text?.slice(0,220),location:'Attachment · '+item.status}} onOpen={()=>emit({type:'open-attachment',attachment:item})}/>)}
   {view.preview?.turnId===message.turnId&&!message.answer&&<div className="reply-text" aria-label="Answer in progress" aria-busy="true">{view.preview.text}</div>}
   {message.answer&&<div className="reply-text">{message.answer}{operationMarks(message.activity?.length?undefined:message.toolCalls)}{message.refs?.map((ref,index)=><button className="source-inline" key={index} aria-label={'View source '+(index+1)} onClick={()=>emit({type:'inspect-source',source:ref})}><FileText size={18}/></button>)}<button className="quiet-button" onClick={()=>emit({type:'save-note',turnId:message.turnId,answer:message.answer!})}>Save note</button>{view.webCitations[message.turnId]?.map((citation,index)=><details className="retrieved-result web-citation" key={citation.snapshotId+'-'+index}><summary>{citation.title}</summary><p className="result-excerpt">{citation.quote}</p><a href={citation.url} target="_blank" rel="noreferrer">Open source</a><small className="source-revision">Retrieved {new Date(citation.retrievedAt).toLocaleString()}</small><small className="source-revision">This citation is kept for this app session.</small></details>)}</div>}
   {message.activity?.length?<button className="quiet-button" aria-label="View activity" onClick={()=>emit({type:'view-activity',turnId:message.turnId})}>View activity</button>:null}
   {message.status&&<TurnStatus turnId={message.turnId} stale={diagnoseModelIssues(message.status,message.attachments).some(issue=>issue.role==='text')&&(view.textModelLoaded||view.messages.slice(messageIndex+1).some(later=>!!later.answer))}><span>{searchDisplayStatus(runtimeStatus(message.status,message.text),message.results,message.files)}</span>{diagnoseModelIssues(message.status,message.attachments).map(issue=><button key={issue.role} className="quiet-button" onClick={()=>emit({type:'open-model-settings',role:issue.role})}>{modelIssueAction(issue)}</button>)}{message.text&&!message.attachments.length&&diagnoseModelIssues(message.status,message.attachments).some(issue=>issue.role==='text')&&<button className="quiet-button" onClick={()=>emit({type:'open-memory'})}>Open Memory</button>}{!message.answer&&operationMarks(message.activity?.length?undefined:message.toolCalls)}</TurnStatus>}
   {message.files?.map(file=><div className="retrieved-result retrieved-file" key={file.noteId}><button className="source-link" onClick={()=>emit({type:'open-search-result',noteId:file.noteId})}><FileText size={18}/>{file.path}</button></div>)}
   {searchResultRows(message.results).map((ref,index)=><div className="retrieved-result" key={index}><button className="source-link" onClick={()=>emit({type:'open-search-result',noteId:ref.noteId})}><FileText size={18}/>{view.notePaths.get(ref.noteId)??ref.title}</button><span className="result-excerpt">{ref.quote}</span>{ref.groundingEligible===false&&<small className="source-revision result-source-state">No current source</small>}<button className="source-inline" aria-label="View source" onClick={()=>emit({type:'inspect-source',source:ref})}><FileText size={18}/></button></div>)}
  </div>)}
 </main>;
}
