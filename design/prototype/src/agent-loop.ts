// The application owns tool availability and cancellation. The default loop
// has no arbitrary per-turn call ceiling; an optional profile limit is a user
// preference, while context capacity and cancellation remain hard boundaries.
import {AgentToolResultTooLargeError} from './agent-tool-errors.ts';
import {MAX_CONFIGURED_AGENT_TOOLS,MAX_AGENT_RESULT_CHARS} from './agent-limits.ts';

export type AgentToolEffect='read'|'review'|'external';
export type AgentToolCapability={id:string;effect:AgentToolEffect;network:'none'|'explicit-online';usage?:string;inputSchema?:Readonly<Record<string,unknown>>};
export type AgentToolCall={kind:'tool';tool:string;arguments:Record<string,unknown>;assistantContent?:string};
export type AgentToolBatch={kind:'tools';calls:AgentToolCall[];assistantContent?:string};
export type AgentPlan<Final> = AgentToolCall|AgentToolBatch|{kind:'final';value:Final};
export type AgentToolResult={tool:string;arguments:Record<string,unknown>;result:unknown;batchId?:string;assistantContent?:string};
export type AgentToolAttempt=AgentToolResult&{error?:{code:'invalid_tool_input'|'tool_execution'|'search_snapshot_changed'|'result_too_large'|'no_progress_loop'|'batch_not_executed'|'tool_limit'}};
export class AgentSearchSnapshotChangedError extends Error {constructor(){super('Search changed · restart');this.name='AgentSearchSnapshotChangedError';}}

/** Only the trusted pre-execution schema check may issue this recoverable error. */
export class AgentToolInputError extends Error {
 readonly code='invalid_tool_input';
 constructor(){super('Tool arguments do not match the declared schema.');this.name='AgentToolInputError';}
}

/** Stable receipt category for a rejected or malformed model-selected tool plan. */
export class AgentProtocolError extends Error {
 readonly code='agent_protocol';
 constructor(message:string){super(message);this.name='AgentProtocolError';}
}
export class AgentNoUsefulEvidenceError extends AgentProtocolError {
 constructor(){super('Agent could not find useful evidence before the optional call limit or model context capacity');this.name='AgentNoUsefulEvidenceError';}
}

/** Stable receipt category for an exception raised while an approved adapter runs. */
export class AgentToolExecutionError extends Error {
 readonly code='tool_execution';
 constructor(tool:string,_cause:unknown){super('A registered local tool could not complete its operation.');this.name='AgentToolExecutionError';this.tool=tool;}
 readonly tool:string;
}

/** The current model context cannot fit the existing request and tool history. */
export class AgentContextCapacityError extends Error {
 constructor(){super('Input exceeds context capacity');this.name='AgentContextCapacityError';}
}
export class AgentSourceCapacityError extends AgentContextCapacityError {
 constructor(){super();this.message='Context limit · fewer sources';this.name='AgentSourceCapacityError';}
}

function exactKeys(value:Record<string,unknown>,expected:string[]){
 const actual=Object.keys(value).sort(),wanted=[...expected].sort();
 return actual.length===wanted.length&&actual.every((key,index)=>key===wanted[index]);
}
function validRecord(value:unknown):value is Record<string,unknown>{
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null);
}
function stableJson(value:unknown):string|undefined{
 if(Array.isArray(value))return `[${value.map(item=>stableJson(item)??'null').join(',')}]`;
 if(validRecord(value))return `{${Object.keys(value).sort().flatMap(key=>{const serialized=stableJson(value[key]);return serialized===undefined?[]:[`${JSON.stringify(key)}:${serialized}`];}).join(',')}}`;
 return JSON.stringify(value);
}
function sameCall(left:AgentToolCall,right:AgentToolCall){
 try{return left.tool===right.tool&&stableJson(left.arguments)===stableJson(right.arguments);}catch{return false;}
}
function sameSuccessfulOutcome(call:AgentToolCall,result:unknown,item:AgentToolAttempt){
 if(item.error||!sameCall(call,{kind:'tool',tool:item.tool,arguments:item.arguments}))return false;
 // Distinct queries can legitimately have identical or empty results. Only
 // an unchanged call with an unchanged outcome is evidence of repetition.
 try{return stableJson(item.result)===stableJson(result);}catch{return false;}
}
function snapshotBoundedResult(result:unknown,maxChars=MAX_AGENT_RESULT_CHARS):unknown{
 let serialized:string;
 try{
  // JSON.stringify converts NaN and Infinity into null. Reject rather than
  // handing the model a fabricated numerical observation.
  serialized=JSON.stringify(result,(_key,value)=>{
   if(typeof value==='number'&&!Number.isFinite(value))throw new AgentProtocolError('Non-finite tool result');
   return value;
  });
 }catch{throw new AgentProtocolError('Tool result is not serializable');}
 if(typeof serialized!=='string')throw new AgentProtocolError('Tool result is not serializable');
 if(serialized.length>maxChars)throw new AgentToolResultTooLargeError();
 return JSON.parse(serialized);
}
// A later failed continuation proves the earlier pages of that same search
// snapshot are stale. Keep all attempts for audit, but never use them as
// answer evidence or to justify a partial-budget answer.
function usableHistory(history:readonly AgentToolAttempt[]):AgentToolAttempt[]{
 const stale=new Set(history.filter(item=>item.tool==='memory.search'&&item.error?.code==='search_snapshot_changed'&&typeof item.arguments.query==='string'&&typeof item.arguments.snapshot==='string').map(item=>JSON.stringify([item.arguments.query,item.arguments.snapshot])));
 // A failed continuation cannot prove that earlier source metadata remains
 // current. Keep attempts for audit, but do not offer them as answer data.
 const staleSources=new Set(history.filter(item=>item.tool==='memory.sources'&&item.error?.code==='tool_execution'&&typeof item.arguments.id==='string'&&typeof item.arguments.snapshot==='string').map(item=>JSON.stringify([item.arguments.id,item.arguments.revision,item.arguments.snapshot])));
 // A failed revision-checked continuation makes earlier ranges for that
 // record unsafe. Later fresh reads remain usable, including the same version
 // after a transient failure. The audited attempts themselves remain intact.
 const failedReads=history.flatMap((item,index)=>item.tool==='memory.read'&&item.error?.code==='tool_execution'&&typeof item.arguments.query==='string'&&Number.isSafeInteger(item.arguments.expectedRevision)?[{index,query:item.arguments.query,revision:item.arguments.expectedRevision}]:[]);
 const matchesRead=(row:Record<string,unknown>,query:string)=>row.noteId===query||row.path===query||typeof row.path==='string'&&row.path.split('/').at(-1)===query;
 const resolvedFailures=failedReads.map(failure=>({...failure,ids:new Set(history.slice(0,failure.index).flatMap(item=>item.tool==='memory.read'&&!item.error&&Array.isArray(item.result)?item.result.filter(row=>validRecord(row)&&row.revision===failure.revision&&matchesRead(row,failure.query)&&typeof row.noteId==='string').map(row=>row.noteId as string):[]))}));
 return history.filter((item,index)=>{const rows=Array.isArray(item.result)?item.result:validRecord(item.result)&&Array.isArray(item.result.hits)?item.result.hits:[];if(!item.error&&(item.tool==='memory.read'||item.tool==='memory.search')&&rows.some(row=>validRecord(row)&&resolvedFailures.some(failure=>index<failure.index&&(matchesRead(row,failure.query)||typeof row.noteId==='string'&&failure.ids.has(row.noteId))&&row.revision===failure.revision)))return false;if(item.error||!validRecord(item.result)||typeof item.result.snapshot!=='string')return true;if(item.tool==='memory.search')return !stale.has(JSON.stringify([item.arguments.query,item.result.snapshot]));if(item.tool==='memory.sources')return !staleSources.has(JSON.stringify([item.arguments.id,item.arguments.revision,item.result.snapshot]));return true;});
}
function plannerHistory(history:readonly AgentToolAttempt[]):AgentToolAttempt[]{
 const usable=new Set(usableHistory(history));
 return history.map(item=>usable.has(item)?item:{...item,result:null,error:{code:item.tool==='memory.search'?'search_snapshot_changed':'tool_execution'}});
}

/** Run a bounded sequence of registered tools, then return the model's final plan.
 * Tool output is handed back as data; it must be labelled untrusted by the caller.
 */
export async function runReadOnlyAgentLoop<Final>(input:{
 allowedTools:readonly AgentToolCapability[];
 maxToolCalls?:number|null;
 maxResultChars?:number;
 plan:(history:readonly AgentToolAttempt[],dispatchedCalls:number)=>Promise<AgentPlan<Final>>;
 onBudgetExhausted?:(history:readonly AgentToolAttempt[])=>Promise<Final>|Final;
 execute:(call:AgentToolCall,attemptIndex:number)=>Promise<unknown>;
 check:()=>void;
}):Promise<{final:Final;calls:readonly AgentToolResult[];attempts:readonly AgentToolAttempt[];budgetExhausted?:boolean;budgetCause?:'context'|'source-capacity'|'tool-limit'|'no-progress'}>{
 // This loop currently executes read-only local tools. Other effects have
 // explicit types but cannot enter this executor until their review/network
 // adapters enforce their commit/connection boundaries.
 if(!Array.isArray(input.allowedTools)||new Set(input.allowedTools.map(tool=>tool.id)).size!==input.allowedTools.length||input.allowedTools.some(tool=>!tool||typeof tool.id!=='string'||!/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(tool.id)||!(tool.effect==='read'&&tool.network==='none'||tool.id==='web.search'&&tool.effect==='external'&&tool.network==='explicit-online')))throw new AgentProtocolError('Invalid agent tool allowlist');
 const maxToolCalls=input.maxToolCalls??null,maxResultChars=input.maxResultChars??MAX_AGENT_RESULT_CHARS;
 if(maxToolCalls!==null&&(!Number.isSafeInteger(maxToolCalls)||maxToolCalls<0)||!Number.isSafeInteger(maxResultChars)||maxResultChars<256||maxResultChars>MAX_AGENT_RESULT_CHARS)throw new AgentProtocolError('Invalid agent profile budget');
 const allowed=new Set(input.allowedTools.map(tool=>tool.id)),history:AgentToolAttempt[]=[];let budgetExhausted=false,budgetCause:'tool-limit'|undefined;
 // Model-visible history includes skipped placeholders; only dispatched calls
 // consume a user's configured execution limit.
 let dispatchedCalls=0;
 for(;;){
  input.check();
  // A planner must not be able to change evidence from an earlier step.
  let plan:AgentPlan<Final>;
  try{plan=await input.plan(structuredClone(plannerHistory(history)),dispatchedCalls);}
  catch(error){
   input.check();
   if(!(error instanceof AgentContextCapacityError)||!history.length||!input.onBudgetExhausted)throw error;
   const final=await input.onBudgetExhausted(structuredClone(usableHistory(history)));input.check();
   return {final,calls:usableHistory(history).filter(item=>!item.error),attempts:history,budgetExhausted:true,budgetCause:error instanceof AgentSourceCapacityError?'source-capacity':'context'};
  }
  input.check();
  if(!validRecord(plan)||typeof plan.kind!=='string')throw new AgentProtocolError('Invalid agent plan');
  if(plan.kind==='final'){
   if(!exactKeys(plan,['kind','value']))throw new AgentProtocolError('Invalid agent final plan');
   return {final:plan.value as Final,calls:usableHistory(history).filter(item=>!item.error),attempts:history,...(budgetExhausted?{budgetExhausted:true,budgetCause}: {})};
  }
  let calls:AgentToolCall[];
  const contentIsValid=(value:unknown)=>value===undefined||typeof value==='string'&&value.length<=32768;
  const toolKeys=(value:Record<string,unknown>)=>Object.keys(value).filter(key=>key!=='assistantContent').sort();
  if(plan.kind==='tool'&&toolKeys(plan).join(',')==='arguments,kind,tool'&&contentIsValid(plan.assistantContent))calls=[plan as unknown as AgentToolCall];
  else if(plan.kind==='tools'&&toolKeys(plan).join(',')==='calls,kind'&&contentIsValid(plan.assistantContent)&&Array.isArray(plan.calls)&&plan.calls.length>=2&&plan.calls.every(call=>validRecord(call)&&exactKeys(call,['kind','tool','arguments'])&&call.kind==='tool'&&typeof call.tool==='string'&&allowed.has(call.tool)&&validRecord(call.arguments)))calls=plan.calls.map(call=>({...call,...(plan.assistantContent?{assistantContent:plan.assistantContent}:{})}));
  else throw new AgentProtocolError('Tool is not registered or call is invalid');
  if(calls.some(call=>call.kind!=='tool'||typeof call.tool!=='string'||!allowed.has(call.tool)||!validRecord(call.arguments)||!contentIsValid(call.assistantContent)))throw new AgentProtocolError('Tool is not registered or call is invalid');
  const plannedCalls=calls;let overBudgetCalls:AgentToolCall[]=[];
  if(maxToolCalls!==null&&dispatchedCalls+calls.length>maxToolCalls){
   const remaining=maxToolCalls-dispatchedCalls;
   if(remaining<=0){
    if(input.onBudgetExhausted){
     const final=await input.onBudgetExhausted(structuredClone(usableHistory(history)));input.check();
     return {final,calls:usableHistory(history).filter(item=>!item.error),attempts:history,budgetExhausted:true,budgetCause:'tool-limit'};
    }
    throw new AgentProtocolError('Agent tool call limit reached');
   }
   // Calls in a native batch are independent, sequential proposals. Use the
   // remaining user-authorized slots and return the rest as explicit skips.
   overBudgetCalls=calls.slice(remaining);calls=calls.slice(0,remaining);budgetExhausted=true;budgetCause='tool-limit';
  }
  const batchId=plannedCalls.length>1?`batch-${history.length+1}`:undefined;
  let abortedBatchAt:number|undefined;
  for(let callIndex=0;callIndex<calls.length;callIndex++){
   const proposed=calls[callIndex];
   const recordedTool=proposed.tool,recordedArguments=structuredClone(proposed.arguments);
   const call:AgentToolCall={kind:'tool',tool:recordedTool,arguments:structuredClone(recordedArguments),...(proposed.assistantContent?{assistantContent:proposed.assistantContent}:{})};
   // Skipped batch members are protocol placeholders, not failed executions.
   // Look through them so useful unrun work can be retried, while a trailing
   // placeholder cannot hide a no-progress signal for the guarded call.
   // Also scan across an uninterrupted trailing run of failures so alternating
   // failed calls (A -> B -> A -> B) cannot bypass the loop guard, stopping at
   // the most recent completed call where intervening progress occurred.
   let previous:AgentToolAttempt|undefined;
   for(let i=history.length-1,scanned=0;i>=0&&scanned<16;i--){
    const item=history[i];
    if(item.error?.code==='batch_not_executed')continue;
    if(!item.error)break;
    scanned++;
    if(sameCall(call,{kind:'tool',tool:item.tool,arguments:item.arguments})){previous=item;break;}
   }
   if(previous?.error&&sameCall(call,{kind:'tool',tool:previous.tool,arguments:previous.arguments})){
    // Give the planner one explicit recovery step after it ignored a typed
    // failure. Do not execute the failed operation again; if the planner
    // ignores this signal too, stop instead of spinning forever.
    if(previous.error.code==='no_progress_loop'){
     const usable=usableHistory(history);
     if(input.onBudgetExhausted&&usable.some(item=>!item.error&&sameCall(call,{kind:'tool',tool:item.tool,arguments:item.arguments}))){
      try{
       const final=await input.onBudgetExhausted(structuredClone(usable));input.check();
       history.push({tool:recordedTool,arguments:recordedArguments,result:null,error:{code:'no_progress_loop'},...(call.assistantContent?{assistantContent:call.assistantContent}:{}),...(batchId?{batchId}:{})});
       for(const skipped of calls.slice(callIndex+1))history.push({tool:skipped.tool,arguments:structuredClone(skipped.arguments),result:null,error:{code:'batch_not_executed'},...(batchId?{batchId}:{})});
       for(const skipped of overBudgetCalls)history.push({tool:skipped.tool,arguments:structuredClone(skipped.arguments),result:null,error:{code:'tool_limit'},...(batchId?{batchId}:{})});
       return {final,calls:usable.filter(item=>!item.error),attempts:history,budgetExhausted:true,budgetCause:'no-progress'};
      }catch(error){input.check();if(!(error instanceof AgentNoUsefulEvidenceError))throw error;}
     }
     throw new AgentProtocolError('Agent repeated the same failed tool call without changing its arguments');
    }
    history.push({tool:recordedTool,arguments:recordedArguments,result:null,error:{code:'no_progress_loop'},...(call.assistantContent?{assistantContent:call.assistantContent}:{}),...(batchId?{batchId}:{})});
    abortedBatchAt=callIndex;
    break;
   }
   input.check();
   try{
    dispatchedCalls++;
    const result=await input.execute(call,history.length);
    input.check();
    const boundedResult=snapshotBoundedResult(result,maxResultChars);
    // Repeating an unchanged call and outcome is a common small-model loop.
    // Allow two observations, then give the planner one explicit recovery signal.
    // A changed result or arguments can represent useful progress.
    // Only consecutive outcomes for this call count: an intervening changed
    // outcome is progress, even when another tool ran between observations.
    const sameCalls=usableHistory(history).slice(-16).filter(item=>sameCall(call,{kind:'tool',tool:item.tool,arguments:item.arguments}));
    let repeatedOutcomes=0;
    for(let i=sameCalls.length-1;i>=0;i--){if(!sameSuccessfulOutcome(call,boundedResult,sameCalls[i]))break;repeatedOutcomes++;}
    if(repeatedOutcomes>=2){
     history.push({tool:recordedTool,arguments:recordedArguments,result:null,error:{code:'no_progress_loop'},...(call.assistantContent?{assistantContent:call.assistantContent}:{}),...(batchId?{batchId}:{})});
     abortedBatchAt=callIndex;
     break;
    }
    history.push({tool:recordedTool,arguments:recordedArguments,result:boundedResult,...(call.assistantContent?{assistantContent:call.assistantContent}:{}),...(batchId?{batchId}:{})});
   }catch(error){
    input.check();
    // The overflowing operation did not commit a usable result. Keep only
    // earlier completed observations; the host has recorded this failure.
    if(error instanceof AgentSourceCapacityError&&history.length&&input.onBudgetExhausted){
     const final=await input.onBudgetExhausted(structuredClone(usableHistory(history)));input.check();
     return {final,calls:usableHistory(history).filter(item=>!item.error),attempts:history,budgetExhausted:true,budgetCause:'source-capacity'};
    }
    const code=error instanceof AgentToolInputError?'invalid_tool_input':error instanceof AgentSearchSnapshotChangedError?'search_snapshot_changed':error instanceof AgentToolExecutionError?'tool_execution':error instanceof AgentToolResultTooLargeError?'result_too_large':null;
    if(!code)throw error;
    history.push({tool:recordedTool,arguments:recordedArguments,result:null,error:{code},...(call.assistantContent?{assistantContent:call.assistantContent}:{}),...(batchId?{batchId}:{})});
   }
  }
  // A model-proposed batch is one assistant tool-call message. If a loop guard
  // stops it partway through, return one explicit non-execution result for each
  // remaining call so native tool-call/result history stays well-formed.
  if(abortedBatchAt!==undefined)for(const proposed of calls.slice(abortedBatchAt+1))history.push({tool:proposed.tool,arguments:structuredClone(proposed.arguments),result:null,error:{code:'batch_not_executed'},...(proposed.assistantContent?{assistantContent:proposed.assistantContent}:{}),...(batchId?{batchId}:{})});
  for(const proposed of overBudgetCalls)history.push({tool:proposed.tool,arguments:structuredClone(proposed.arguments),result:null,error:{code:'tool_limit'},...(proposed.assistantContent?{assistantContent:proposed.assistantContent}:{}),...(batchId?{batchId}:{})});
 }
}
