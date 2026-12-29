import {AgentNoUsefulEvidenceError,runReadOnlyAgentLoop,type AgentToolCapability,type AgentToolAttempt,type AgentToolCall} from './agent-loop.ts';
import {agentCorrectionTarget} from './agent-correction-target.ts';
import type {DialogueContext} from './dialogue-contract.ts';
import type {TextEngine} from './text-inference-contract.ts';
import {planDialogue,type DialoguePlan,type PlannerInferenceMetrics,type AgentPlannerContext} from './dialogue-planner.ts';
import {PlannerOutputError} from './planner-error.ts';
import {DEFERRED_TOOL_SEARCH_ID} from './deferred-tool-search.ts';
import {requestsImplicitSearchReadAnswer} from './saved-knowledge-reference.ts';
import {validAgentResultAction} from './harness-actions.ts';
import type {ReplyStyle} from './reply-style-contract.ts';
// A read-only tool result does not imply a request to create a note. Apply
// this only when the user affirmatively asks for an answer and has not also
// asked to save or create something; ambiguous requests keep normal planning.
function requestsAnswerWithoutNote(question:string){
 const save=/\b(?:save|store|remember|record|create|make|write|draft|capture|add)\b|\b(?:note|jot)\s+(?:down\b|(?:the|this|that|it|its|your)\b)|\b(?:keep|take)\s+(?:(?:a|the|this|that)\s+)?(?:note|notes|memo)\b|\bas\s+(?:(?:a|the|new)\s+)*(?:note|memo|file)\b|\bcopy\b[^.?!\n]{0,120}\b(?:to|into)\s+(?:(?:a|the|new|my)\s+)*(?:files?|notes?|memos?)\b|(?:コピー|転記|保存(?!済み)|記録(?!済み)|覚え|(?:メモ|ノート)(?:に|を|として)?(?:して|残して|取って)|作成(?!済み)|書き留め|書いて|残して|追加)/iu;
 const answer=/\b(?:answer|respond|reply|report|tell|show|explain|describe|say|what|which|when|where|who|how)\b|[?？]|(?:答え|回答|返答|教えて|知らせて|表示|説明|示して|何|どこ|いつ|だれ|誰|どう)/iu;
 // Remove only explicitly negated actions; another affirmative save request
 // in the same sentence still prevents conversion.
 const affirmative=question.replace(/\b(?:do\s+not|don't|never)\s+(?:save|store|record|create|write|capture|add)\s+(?:(?:it|this|that|the\s+result)\s+)?as\s+(?:(?:a|the|new)\s+)*(?:note|memo|file)\b/giu,'').replace(/\b(?:do\s+not|don't|never)\s+(?:save|store|record|create|write|capture|add|copy)\b/giu,'').replace(/(?:保存|記録|作成|コピー|転記)(?:しないで|しない|しなくて|不要|禁止)/gu,'');
 return answer.test(question)&&!save.test(affirmative);
}
export async function planDialogueAgent(input:{literalLookupTool?:string;onPreview?:(text:string)=>void;engine:TextEngine;question:string;context:DialogueContext;attachments:{name:string;kind:string;status:string}[];allowedTools:readonly AgentToolCapability[];maxToolCalls?:number|null;maxResultChars?:number;userGuidance?:string;replyStyle?:ReplyStyle;readObservedSources?:()=>AgentPlannerContext['observedSources'];readObservedWebSources?:()=>AgentPlannerContext['observedWebSources'];hasUsefulEvidence?:(history:readonly AgentToolAttempt[])=>boolean;selectNextPlan?:(history:readonly AgentToolAttempt[])=>DialoguePlan|null;normalizeToolArguments?:(tool:string,args:Record<string,unknown>,history:readonly AgentToolAttempt[],inBatch:boolean)=>Record<string,unknown>;execute:(call:AgentToolCall,attemptIndex:number)=>Promise<unknown>;check:()=>void;tracePlan?:(step:number,work:()=>Promise<DialoguePlan>,metrics:()=>PlannerInferenceMetrics|undefined)=>Promise<DialoguePlan>;traceTool?:(call:AgentToolCall,work:()=>Promise<unknown>,attemptIndex:number)=>Promise<unknown>}){
 let historyRepairUsed=false,deferredToolRepairUsed=false,protocolRepairUsed=false;
 const loop=await runReadOnlyAgentLoop({allowedTools:input.allowedTools,maxToolCalls:input.maxToolCalls,maxResultChars:input.maxResultChars,check:input.check,
  plan:async (history,dispatchedToolCalls)=>{
   let inference:PlannerInferenceMetrics|undefined;
   // Trace the effective plan. A proposed capture may select a history turn
   // instead of carrying a body, but neither is authority to open a note.
   const recordPlan=(propose:()=>Promise<DialoguePlan>)=>{
    const work=async():Promise<DialoguePlan>=>{
     const plan=await propose();
     const normalize=input.normalizeToolArguments;
     if(normalize&&plan?.action==='tool')return {...plan,arguments:normalize(plan.tool,plan.arguments,history,false)};
     if(normalize&&plan?.action==='tool_batch'){
      return {...plan,calls:plan.calls.map(call=>({...call,arguments:normalize(call.tool,call.arguments,history,true)}))};
     }
     if(plan?.action==='capture'&&history.some(item=>!item.error)&&requestsAnswerWithoutNote(input.question)){
      return {action:'answer',query:input.question,...(plan.reply?{reply:plan.reply}:{})};
     }
     return plan;
    };
    return input.tracePlan?input.tracePlan(history.length,work,()=>inference):work();
   };
   const attempt=(historySelectorRejected=false,deferredToolRejected=false,nativeCallRejected:boolean|'mixed-final'|'source-label-leak'|'implementation-leak'=false,queryRejected=false,targetRejected=false)=>{
    inference=undefined;
    input.onPreview?.('');
    const work=()=>planDialogue(input.engine,input.question,input.context,input.attachments,{literalLookupTool:input.literalLookupTool,allowedTools:input.allowedTools,history,dispatchedToolCalls,observedSources:input.readObservedSources?.(),observedWebSources:input.readObservedWebSources?.(),maxToolCalls:input.maxToolCalls,userGuidance:input.userGuidance,replyStyle:input.replyStyle,historySelectorRejected,deferredToolRejected,nativeCallRejected,queryRejected,targetRejected,onPreview:input.onPreview,onInference:value=>{inference=value;}});
    return recordPlan(work);
   };
   let raw:DialoguePlan;
   const selected=input.selectNextPlan?.(history);
   if(selected){
    raw=await recordPlan(async()=>selected);
   }else{
    try{raw=await attempt();}catch(error){
     input.check();
     // Only the fixed validator category is feedback. Diagnostic/raw model text
     // never becomes a new instruction, inferred selector or execution input.
     if(!(error instanceof PlannerOutputError))throw error;
     if(!historyRepairUsed&&error.diagnostic.reason==='history target'){historyRepairUsed=true;raw=await attempt(true);}
     else if(!deferredToolRepairUsed&&['tool call','tool batch','tool batch call'].includes(error.diagnostic.reason)&&input.allowedTools.some(tool=>tool.id.startsWith('user.'))&&input.allowedTools.some(tool=>tool.id===DEFERRED_TOOL_SEARCH_ID)){deferredToolRepairUsed=true;raw=await attempt(false,true);}
     else if(!protocolRepairUsed&&input.engine.plannerProtocol==='native-tool-calls'&&['native-tool-call','native-final-mixed','agent final action','terminal answer source-label leak','terminal answer implementation leak'].includes(error.diagnostic.reason)){
      protocolRepairUsed=true;
      const repairKind=error.diagnostic.reason==='native-final-mixed'?'mixed-final':error.diagnostic.reason==='terminal answer source-label leak'?'source-label-leak':error.diagnostic.reason==='terminal answer implementation leak'?'implementation-leak':true;
      try{raw=await attempt(false,false,repairKind);}
      catch(repairError){
       if(!(repairError instanceof PlannerOutputError)||!['terminal answer source-label leak','terminal answer implementation leak'].includes(repairError.diagnostic.reason)||!history.some(item=>!item.error&&['memory.search','memory.read','memory.sources','web.search'].includes(item.tool)))throw repairError;
       // A repeated presentation-only failure must not discard verified tool
       // work. Hand the evidence to the ordinary grounded-answer stage, which
       // independently validates citations and user-facing text.
       const fallback:DialoguePlan={action:'answer',query:input.question,target:'knowledge'};
       input.onPreview?.('');
       raw=input.tracePlan?await input.tracePlan(history.length,async()=>fallback,()=>undefined):fallback;
      }
     }
     else if(!protocolRepairUsed&&input.engine.plannerProtocol!=='native-tool-calls'&&['tool arguments','tool batch','tool batch call'].includes(error.diagnostic.reason)){protocolRepairUsed=true;raw=await attempt(false,false,true);}
     else if(!protocolRepairUsed&&input.engine.plannerProtocol!=='native-tool-calls'&&error.diagnostic.reason==='query'){protocolRepairUsed=true;raw=await attempt(false,false,false,true);}
     else if(!protocolRepairUsed&&input.engine.plannerProtocol!=='native-tool-calls'&&['target','target action','file scope','current scope','input scope','explicit scope'].includes(error.diagnostic.reason)){protocolRepairUsed=true;raw=await attempt(false,false,false,false,true);}
     else throw error;
    }
   }
   input.check();
   // The planner's legacy `search` action normally ends in a results preview.
   // When the user also asks for an answer, keep it inside the agent loop as
   // the registered Memory search tool so the coordinator can read and ground
   // the unique hit before answering.
   if(raw?.action==='search'&&requestsImplicitSearchReadAnswer(input.question)&&input.allowedTools.some(tool=>tool.id==='memory.search'))raw={action:'tool',tool:'memory.search',arguments:{query:raw.query}};
   if(raw?.action==='tool'){
    return {kind:'tool' as const,tool:raw.tool,arguments:raw.arguments,...(raw.assistantContent?{assistantContent:raw.assistantContent}:{})};
   }
   if(raw?.action==='tool_batch'){
    const calls=raw.calls.map(call=>({kind:'tool' as const,tool:call.tool,arguments:call.arguments}));
    return {kind:'tools' as const,calls,...(raw.assistantContent?{assistantContent:raw.assistantContent}:{})};
   }
   return {kind:'final' as const,value:raw};
  },
  execute:(call,attemptIndex)=>input.traceTool?input.traceTool(call,()=>input.execute(call,attemptIndex),attemptIndex):input.execute(call,attemptIndex),
  onBudgetExhausted:history=>{
   const useful=input.hasUsefulEvidence?input.hasUsefulEvidence(history):history.some(item=>{
    if(item.error||item.result==null)return false;
    if(Array.isArray(item.result))return item.result.length>0;
    if(typeof item.result==='object')return Object.keys(item.result as object).length>0;
    return typeof item.result==='string'?item.result.length>0:true;
   });
   if(!useful)throw new AgentNoUsefulEvidenceError();
   // Keep already-read, source-pinned evidence and let the answer stage report
   // the incomplete coverage. Never execute the planner's over-budget action.
   return {action:'answer',query:''} as DialoguePlan;
  }
 });
 if(loop.attempts.length&&loop.final?.action==='edit')agentCorrectionTarget(loop.final,loop.calls);
 else if(loop.attempts.length&&!validAgentResultAction(loop.final?.action))throw Error('Read-only tool results require a grounded answer or a source-grounded new note');
 return loop;
}
