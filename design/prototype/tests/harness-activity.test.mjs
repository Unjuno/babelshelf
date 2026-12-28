import test from 'node:test';import assert from 'node:assert/strict';
import {recordOperation,startActivity,finishActivity,validateActivity,activityLabel} from '../src/harness-activity.ts';
import {AgentToolResultTooLargeError} from '../src/agent-tool-errors.ts';
import {emptyDialogue,appendTurn,dialogueContext,historyPayload,validateDialogue} from '../src/conversation.ts';
import {planDialogue} from '../src/dialogue-planner.ts';
const input={query:'日本語の記録'};
test('folder listing executes and persists an activity receipt',async()=>{
 const entries=[];const result=await recordOperation('memory.list',{path:'Inbox'},async()=>({entries:[]}),async item=>entries.push(item));
 assert.deepEqual(result,{entries:[]});assert.deepEqual(entries.map(item=>item.status),['running','succeeded']);validateActivity([entries[1]]);
});

test('device-clock activity displays a plain action label instead of an internal tool ID',async()=>{
 const {run}=await import('../src/tools/time.now/tool.ts'),entries=[];
 const result=await recordOperation('time.now',{},()=>run({},{check(){}}),async item=>entries.push(item));
 assert.equal(result.source,'device-clock');
 assert.equal(entries.at(-1).status,'succeeded');
 assert.equal(activityLabel(entries.at(-1).tool),'Read time');
});

test('Search model preparation is recorded as a named lifecycle action',()=>{
 const started=startActivity('search.prepare',{role:'search'}),done=finishActivity(started,{output:{completed:true,effect:'verified-assets'}});
 assert.equal(activityLabel(done.tool),'Prepare Search model');
});

test('compatibility agent budget reflects receipt costs and reserves completion plus repairs',async()=>{
 const {activityBoundedToolBudget,MAX_ACTIVITY_EVENTS_PER_TURN,ACTIVITY_EVENTS_PER_AGENT_TOOL,RESERVED_AGENT_REPAIR_EVENTS}=await import('../src/harness-activity.ts');
 assert.equal(MAX_ACTIVITY_EVENTS_PER_TURN,128);
 assert.equal(ACTIVITY_EVENTS_PER_AGENT_TOOL,4);
 assert.equal(RESERVED_AGENT_REPAIR_EVENTS,6);
 assert.equal(activityBoundedToolBudget(0,null),29);
 assert.equal(activityBoundedToolBudget(114,null),1);
 assert.equal(activityBoundedToolBudget(118,null),0);
 assert.equal(activityBoundedToolBudget(122,0),0);
 assert.equal(activityBoundedToolBudget(114,8),1);
 assert.throws(()=>activityBoundedToolBudget(129,null),/budget/i);
});

test('invalid speaker choice persists content-free failure metadata without becoming history or permission',async()=>{
 const {resolveDialogueSubject}=await import('../src/dialogue-subject.ts'),entries=[],raw='{"source":"none","quote":"PRIVATE_SOURCE_SENTINEL"}';
 const a={turnId:'a',turnIndex:0,speaker:'user',quote:'user words',start:0,end:10},b={turnId:'b',turnIndex:1,speaker:'assistant',quote:'answer',start:0,end:6};
 await assert.rejects(recordOperation('dialogue.subject',{question:'which?',a,b},()=>resolveDialogueSubject({manifest:{contextTokens:2048},count:async()=>({prompt_tokens:20}),generate:async()=>({text:raw})},'which?',a,b),async entry=>entries.push(entry)),/Invalid model source/);
 assert.equal(entries.length,2);assert.equal(entries[1].status,'failed');assert.equal(entries[1].output.rawBytes,new TextEncoder().encode(raw).byteLength);assert.equal(entries[1].output.reason,'source');assert.equal(entries[1].output.truncated,false);assert.doesNotMatch(JSON.stringify(entries),/PRIVATE_SOURCE_SENTINEL|\"raw\"/);validateActivity(entries.slice(1));
 const state=appendTurn(emptyDialogue(),{id:'turn',user:'which?',activity:entries.slice(1)});assert.doesNotMatch(JSON.stringify(historyPayload(dialogueContext(state))),/source|dialogue.subject/);
});
test('query failure diagnostics expose only allowlisted categories and no model-authored values',async()=>{
 const {PlannerOutputError}=await import('../src/planner-error.ts');
 for(const [query,type] of [[undefined,'missing'],[null,'null'],[23,'number'],[['PRIVATE'],'array'],[{PRIVATE:'PRIVATE'},'object'],['PRIVATE','string']]){
  const entries=[],raw='```json\n'+JSON.stringify({action:'PRIVATE_ACTION',target:'PRIVATE_TARGET',query})+'\n```';
  await assert.rejects(recordOperation('dialogue.plan',{},async()=>{throw new PlannerOutputError('Invalid model action',raw,'query');},async a=>entries.push(a)));
  assert.deepEqual(entries[1].output.queryShape,{action:'unknown',target:'other',type,...(type==='string'?{empty:false,overLimit:false}:{})});
  assert.doesNotMatch(JSON.stringify(entries),/PRIVATE/);
 }
});

test('invalid planner output persists content-free audit metadata, never accepted or added to model history',async()=>{
 const raw='{"action":"recall","historyIndex":0,"historyPart":"user","quoted":"PRIVATE_PLAN_SENTINEL"}',entries=[];
 const engine={manifest:{contextTokens:2048},count:async()=>({prompt_tokens:10}),generate:async()=>({text:raw})};
 await assert.rejects(recordOperation('dialogue.plan',{question:'first message?'},()=>planDialogue(engine,'first message?',{summary:'',recent:[],refs:[],turnCount:1}),async a=>entries.push(a)),/Invalid model action/);
 assert.deepEqual(entries[1].output.queryShape,{action:'recall',target:'other',type:'missing'});
 assert.equal(entries[1].status,'failed');assert.equal(entries[1].error.code,'planner_protocol');assert.equal(entries[1].output.rawBytes,new TextEncoder().encode(raw).byteLength);assert.equal(entries[1].output.reason,'query');assert.equal(entries[1].output.truncated,false);assert.doesNotMatch(JSON.stringify(entries),/PRIVATE_PLAN_SENTINEL|\"raw\"/);
 const state=appendTurn(emptyDialogue(),{id:'failed',user:'first message?',activity:entries.slice(-1)});assert.doesNotMatch(JSON.stringify(historyPayload(dialogueContext(state))),/historyIndex/);
 engine.generate=async()=>({text:'x'.repeat(20000)});const malformed=[];await assert.rejects(recordOperation('dialogue.plan',{},()=>planDialogue(engine,'q',{summary:'',recent:[],refs:[]}),async a=>malformed.push(a)),/JSON/);assert.equal(malformed[1].output.rawBytes,8192);assert.equal(malformed[1].output.reason,'json');assert.equal(malformed[1].output.truncated,true);assert.equal(Object.hasOwn(malformed[1].output,'raw'),false);
 engine.generate=async()=>({text:raw,stopped:true});const stopped=[];await assert.rejects(recordOperation('dialogue.plan',{},()=>planDialogue(engine,'q',{summary:'',recent:[],refs:[]}),async a=>stopped.push(a)),/Stopped/);assert.equal(stopped[1].output,undefined);
 const forged=Object.assign(Error('Invalid model action'),{diagnostic:{raw:'untrusted'}}),generic=[];await assert.rejects(recordOperation('dialogue.plan',{},async()=>{throw forged},async a=>generic.push(a)));assert.equal(generic[1].output,undefined);
});
test('a stopped planner retains attempt metrics but never its partial generated text',async()=>{
 let observed;const entries=[];
 const engine={manifest:{contextTokens:2048},count:async()=>({prompt_tokens:20}),generate:async()=>({text:'PRIVATE_PARTIAL_PLANNER_TEXT',stopped:true})};
 await assert.rejects(recordOperation('dialogue.plan',{},()=>planDialogue(engine,'Find meeting notes.',{summary:'',recent:[],refs:[],turnCount:0},[],{allowedTools:[],history:[],onInference:metrics=>{observed=metrics;}}),async activity=>entries.push(activity),undefined,undefined,()=>observed?{inference:observed}:undefined),/Stopped/);
 assert.equal(entries[1].status,'stopped');assert.equal(entries[1].output.inference.measuredModelCalls,1);assert.ok(Number.isFinite(entries[1].output.inference.generationWallMs));assert.doesNotMatch(JSON.stringify(entries[1].output),/PRIVATE_PARTIAL_PLANNER_TEXT/);
});
test('read-only attempt is persisted before work and records detached exact input/output once',async()=>{
 const events=[];const args=structuredClone(input),out={count:1,ids:['note1']};const result=await recordOperation('memory.search',args,async()=>{assert.equal(events.length,1);assert.equal(events[0].status,'running');args.query='changed';return out;},async a=>events.push(structuredClone(a)));
 assert.equal(result,out);assert.equal(events[1].status,'succeeded');assert.equal(events[1].input.query,input.query);out.ids.push('late');assert.deepEqual(events[1].output.ids,['note1']);assert.equal(events[0].id,events[1].id);
});
test('failed and stopped operations retain typed errors, and a failed start never runs work',async()=>{
 for(const [message,code,status] of [['Model not configured · Settings','not_prepared','failed'],['Source changed · retry','source_changed','failed'],['Stopped','stopped','stopped'],['Model not prepared · Settings','not_prepared','failed'],['Invalid model JSON · retry','invalid_model_output','failed']]){const entries=[];await assert.rejects(recordOperation('knowledge.answer',{question:'q'},async()=>{throw Error(message);},async e=>entries.push(e)),e=>e.message===message);assert.equal(entries[1].status,status);assert.deepEqual(entries[1].error,{code,message});}
 let ran=false;await assert.rejects(recordOperation('memory.search',input,async()=>{ran=true;},async()=>{throw Error('storage unavailable');}),error=>error.code==='persistence_failure');assert.equal(ran,false);
});
test('failure projections retain bounded numeric measurements without copying thrown content',async()=>{
 const entries=[],error=Error('PRIVATE_PROMPT_OR_OUTPUT_MARKER');
 await assert.rejects(recordOperation('knowledge.answer',{question:'private request'},async()=>{throw error;},async activity=>entries.push(activity),undefined,undefined,()=>({inference:{measuredModelCalls:1,generationWallMs:125.5}})),error);
 assert.deepEqual(entries[1].output,{inference:{measuredModelCalls:1,generationWallMs:125.5}});
 assert.doesNotMatch(JSON.stringify(entries[1].output),/PRIVATE_PROMPT_OR_OUTPUT_MARKER|private request/);
 validateActivity([entries[1]]);
});
test('completion persistence failure never re-executes work or rewrites a completed result as a tool failure',async()=>{
 let calls=0,writes=0;await assert.rejects(recordOperation('memory.search',input,async()=>{calls++;return {count:0};},async()=>{if(++writes===2)throw Error('disk full');}),/receipt|record/i);assert.equal(calls,1);assert.equal(writes,2);
});
test('activity validates lifecycle and immutable terminals, rejects unknown tools and nonportable or oversized payloads',()=>{
 const a=startActivity('memory.search',input),done=finishActivity(a,{output:{count:0}});validateActivity([done]);assert.throws(()=>finishActivity(done,{output:{count:1}}),/finished/i);assert.throws(()=>startActivity('shell.exec',input),/operation/i);assert.throws(()=>startActivity('memory.search',{x:Infinity}),/JSON|payload/i);assert.throws(()=>startActivity('memory.search',{x:'x'.repeat(300001)}),/limit/i);assert.throws(()=>validateActivity([a,a]),/duplicate/i);assert.throws(()=>validateActivity([{...a,status:'succeeded'}]),/result|output/i);assert.throws(()=>validateActivity([{...done,finishedAt:'invalid'}]),/time/i);
});
test('dialogue retains activity but never includes its tool payloads in model history',()=>{
 const a=finishActivity(startActivity('memory.search',{query:'PRIVATE_TRACE_ONLY'}),{output:{raw:'TRACE_RESULT_ONLY'}}),s=appendTurn(emptyDialogue(),{id:'turn',user:'Find a note',activity:[a]});validateDialogue(s);const payload=JSON.stringify(historyPayload(dialogueContext(s)));assert.doesNotMatch(payload,/PRIVATE_TRACE_ONLY|TRACE_RESULT_ONLY/);const bad=structuredClone(s);bad.turns[0].activity[0].tool='shell.exec';assert.throws(()=>validateDialogue(bad),/operation/i);validateDialogue(appendTurn(emptyDialogue(),{id:'legacy',user:'Old turn'}));
});

test('turn activity trace commits its current receipt around work and projects only bounded output',async()=>{
 const {createTurnActivityTracer}=await import('../src/harness-activity.ts');assert.equal(typeof createTurnActivityTracer,'function');
 let current=[];const commits=[],steps=[],started=[],trace=createTurnActivityTracer({check:()=>{},readActivities:()=>current,persistActivities:async value=>{current=value;commits.push(value.map(activity=>activity.status));},onFailureRecorded:()=>assert.fail('successful operation marked failed'),onStepStarted:tool=>{assert.equal(current[0].status,'running');started.push(tool);},onStepCompleted:()=>{assert.equal(current[0].status,'succeeded');steps.push(current[0].status);},diagnosticsEnabled:false,writeDiagnostic:()=>assert.fail('diagnostic written while disabled')});
 const result=await trace('memory.search',input,async()=>({count:1,privateResult:'do not persist'}),value=>({count:value.count}));
 assert.deepEqual(commits,[['running'],['succeeded']]);assert.deepEqual(started,['memory.search']);assert.deepEqual(steps,['succeeded']);assert.deepEqual(current[0].output,{count:1});assert.deepEqual(result,{count:1,privateResult:'do not persist'});
});

test('production turn tracer stores metadata summaries while returning exact private values to the caller',async()=>{
 const {createTurnActivityTracer}=await import('../src/harness-activity.ts');let current=[];
 const trace=createTurnActivityTracer({check:()=>{},readActivities:()=>current,persistActivities:async value=>{current=value;},onFailureRecorded:()=>{},diagnosticsEnabled:false,writeDiagnostic:()=>{}});
 const query='PRIVATE_QUERY_SENTINEL',excerpt='PRIVATE_SAVED_NOTE_SENTINEL',answer='PRIVATE_ANSWER_SENTINEL';
 const result=await trace('memory.read',{query,model:'lfm3-1.7b-qad-q4-0'},async()=>({body:excerpt,answer}),value=>({excerpt:value.body,answer:value.answer,sourceCount:1,inference:{measuredModelCalls:1,generationWallMs:12.5}}));
 assert.deepEqual(result,{body:excerpt,answer});
 const persisted=JSON.stringify(current);assert.doesNotMatch(persisted,/PRIVATE_QUERY_SENTINEL|PRIVATE_SAVED_NOTE_SENTINEL|PRIVATE_ANSWER_SENTINEL/);
 assert.match(persisted,/"query":\{"textBytes":/);assert.match(persisted,/"excerpt":\{"textBytes":/);assert.match(persisted,/"generationWallMs":12.5/);
});

test('production turn tracer retains only the exact runtime-confirmed backend labels in load receipts',async()=>{
 const {createTurnActivityTracer}=await import('../src/harness-activity.ts');let current=[];
 const trace=createTurnActivityTracer({check:()=>{},readActivities:()=>current,persistActivities:async value=>{current=value;},onFailureRecorded:()=>{},diagnosticsEnabled:false,writeDiagnostic:()=>{}});
 await trace('model.load',{model:'lfm3-test'},async()=>({loaded:'lfm3-test',metrics:{executionBackend:'webgpu',gpuFallbackReason:'webgpu-unavailable',verificationSource:'reader',runtimeVariant:'standard',private:'must not persist'}}),value=>({loaded:value.loaded,metrics:value.metrics}));
 assert.deepEqual(current.at(-1).output,{loaded:{textBytes:new TextEncoder().encode('lfm3-test').byteLength},metrics:{executionBackend:'webgpu',gpuFallbackReason:'webgpu-unavailable',verificationSource:'reader',runtimeVariant:'standard',private:{textBytes:new TextEncoder().encode('must not persist').byteLength}}});
 await trace('model.load',{},async()=>({metrics:{verificationSource:'private',runtimeVariant:'PRIVATE'}}),value=>value);
 assert.deepEqual(current.at(-1).output.metrics,{verificationSource:{textBytes:7},runtimeVariant:{textBytes:7}});
});

test('production turn tracer replaces private runtime errors with stable diagnostic labels',async()=>{
 const {createTurnActivityTracer}=await import('../src/harness-activity.ts');let current=[];
 const trace=createTurnActivityTracer({check:()=>{},readActivities:()=>current,persistActivities:async value=>{current=value;},onFailureRecorded:()=>{},diagnosticsEnabled:false,writeDiagnostic:()=>{}});
 await assert.rejects(trace('knowledge.answer',{question:'PRIVATE_USER_QUERY_SENTINEL'},async()=>{throw Error('PRIVATE_MODEL_OR_SOURCE_TEXT_SENTINEL');}),/PRIVATE_MODEL_OR_SOURCE_TEXT_SENTINEL/);
 assert.doesNotMatch(JSON.stringify(current),/PRIVATE_USER_QUERY_SENTINEL|PRIVATE_MODEL_OR_SOURCE_TEXT_SENTINEL/);
 assert.equal(current.at(-1).error.message,'Operation failed');
});

test('production turn tracer preserves only validated calculator expressions required by offline receipts',async()=>{
 const {createTurnActivityTracer}=await import('../src/harness-activity.ts');let current=[];
 const trace=createTurnActivityTracer({check:()=>{},readActivities:()=>current,persistActivities:async value=>{current=value;},onFailureRecorded:()=>{},diagnosticsEnabled:false,writeDiagnostic:()=>{}});
 const {makeDecimalReceipt}=await import('../src/tools/math.calculate/decimal-receipt.ts');
 await trace('math.calculate',{expression:'(12 × 3) + 5',package:'math.calculate'},async()=>[makeDecimalReceipt('(12 × 3) + 5')]);
 assert.equal(current.length,1);assert.equal(current[0].status,'succeeded');assert.equal(current[0].input.expression,'(12 × 3) + 5');
 await trace('math.calculate',{expression:'PRIVATE_MATH_SENTINEL',package:'math.calculate'},async()=>({ok:false}));
 assert.equal(current.length,2);assert.deepEqual(current[1].input.expression,{textBytes:new TextEncoder().encode('PRIVATE_MATH_SENTINEL').byteLength});
 assert.doesNotMatch(JSON.stringify(current),/PRIVATE_MATH_SENTINEL/);
});

test('turn activity trace records cancellation once and emits only the enabled failure diagnostic',async()=>{
 const {createTurnActivityTracer}=await import('../src/harness-activity.ts');assert.equal(typeof createTurnActivityTracer,'function');
 let current=[],checks=0,failed=0;const commits=[],diagnostics=[],steps=[];
 const trace=createTurnActivityTracer({check:()=>{if(++checks===2)throw Error('Stopped');},readActivities:()=>current,persistActivities:async value=>{current=value;commits.push(value.map(activity=>activity.status));},onFailureRecorded:()=>failed++,onStepCompleted:()=>steps.push(current[0].status),diagnosticsEnabled:true,writeDiagnostic:value=>diagnostics.push(value)});
 await assert.rejects(trace('memory.search',input,async()=>({count:9})),/Stopped/);
 assert.deepEqual(commits,[['running'],['stopped']]);assert.deepEqual(steps,[]);assert.equal(failed,1);assert.equal(diagnostics.length,1);assert.deepEqual(diagnostics[0],{tool:'memory.search',status:'stopped',code:'stopped',message:'Stopped'});assert.equal(current[0].output,undefined);
});

test('updating an attempt only appends a new start or completes its original identity once',async()=>{
 const {updateActivity}=await import('../src/harness-activity.ts'),a=startActivity('memory.search',input),list=updateActivity([],a),done=finishActivity(a,{output:{count:0}});assert.equal(updateActivity(list,done)[0].status,'succeeded');assert.equal(list[0].status,'running');assert.throws(()=>updateActivity([],done),/start|unknown/i);assert.throws(()=>updateActivity(list,{...done,input:{query:'changed'}}),/identity/i);assert.throws(()=>updateActivity([done],done),/finished/i);
});

test('a tool-returned failure retains its exact result without pretending success or throwing away its UI receipt',async()=>{
 const entries=[],result={status:'Text not found · original retained',toolCalls:[{name:'text.replace',result:{error:'Text not found',matches:0}}]};const returned=await recordOperation('text.transform',{text:'Original'},async()=>result,async a=>entries.push(a),r=>r,r=>r.status?Error(r.status):undefined);assert.equal(returned,result);assert.equal(entries[1].status,'failed');assert.deepEqual(entries[1].output,result);assert.equal(entries[1].error.code,'not_found');
});

test('an incomplete historical attempt is not shown as running just because another request is active',async()=>{
 const {activityStatus}=await import('../src/harness-activity.ts'),a=startActivity('memory.search',input);assert.equal(activityStatus(a,false),'Incomplete');assert.equal(activityStatus(a,true),'Running');assert.equal(activityStatus(finishActivity(a,{error:Error('Stopped')}),false),'Stopped');
});

test('media extraction attempts share persisted audit lifecycle without entering model history',()=>{
 for(const tool of ['pdf.read','speech.transcribe']){const a=startActivity(tool,{source:{name:'日本語.pdf',bytes:42},language:'ja'});const done=finishActivity(a,{output:{characters:12,reviewRequired:true}});validateActivity([done]);assert.equal(done.tool,tool);assert.equal(done.status,'succeeded');}
});

test('explicit asset management operations have audit labels and lifecycle without implying readiness',()=>{
 for(const tool of ['model.prepare','model.unload','speech.prepare','vision.prepare']){const a=startActivity(tool,{role:tool==='vision.prepare'?'vision':'text',model:tool==='vision.prepare'?'lfm25-vl-450m-q4f16':'4B',allowNetwork:false});const done=finishActivity(a,{output:{completed:true}});validateActivity([done]);assert.equal(done.status,'succeeded');assert.equal(done.input.allowNetwork,false);}
});

test('GPU failure display stays short while original operation diagnostics remain exact',async()=>{
 const {runtimeStatus,needsModelSettings}=await import('../src/runtime-status.ts');const raw='the GPU device was lost (unknown): ID3D12Device::GetDeviceRemovedReason failed with DXGI_ERROR_DEVICE_HUNG (0x887A0006)\n at CheckHRESULTImpl (...D3DError.cpp:121)';
 const receipt=finishActivity(startActivity('dialogue.plan',{question:'Read my local file'}),{error:Error(raw)}),before=structuredClone(receipt);
 assert.equal(runtimeStatus(raw),'GPU unavailable');assert.equal(runtimeStatus('GPU disconnected: device removed'),'GPU unavailable');assert.equal(receipt.error.message,raw);assert.deepEqual(receipt,before);
 for(const value of ['Invalid model JSON','Invalid model JSON · retry','Invalid model action'])assert.equal(runtimeStatus(value),'Could not understand · try again');
 assert.equal(runtimeStatus('No text-generation progress for 300 seconds · model stopped; load it to retry'),'Text generation stalled · any partial answer is unverified');
 for(const reason of ['Generation time budget reached','Text generation timed out after 300 seconds']){
  assert.equal(runtimeStatus(reason),'Generation time limit reached · try a shorter request');
  assert.equal(runtimeStatus('Partial · not verified · '+reason),'Partial · not verified · Generation time limit reached · try a shorter request');
 }
 assert.equal(runtimeStatus('Partial · not verified · No text-generation progress for 300 seconds · model stopped; load it to retry'),'Partial · not verified · Text generation stalled · reload the model to retry');
 assert.equal(runtimeStatus('Partial · not verified · Source changed'),'Partial · not verified · Source changed');
 for(const value of ['Invalid candidate source','Invalid candidate source shape','Invalid candidate source index','Invalid candidate source unit','Candidate quote not found','Candidate quote must be unique','Invalid calculation candidate'])assert.equal(runtimeStatus(value),'Could not prepare calculation · check values');
 assert.equal(runtimeStatus('Invalid model JSON','What is in my note? Delete it.'),'Could not understand · try one request at a time');
 assert.equal(runtimeStatus('Invalid model JSON','What is in my note?'),'Could not understand · try again');
 for(const value of ['Stopped','Source changed · retry','Generating…','Saved · Inbox/notes.md','Saved · Inbox/DXGI_ERROR_DEVICE_HUNG.md',''])assert.equal(runtimeStatus(value),value);
 const unavailable='Model not prepared · Settings',modelReceipt=finishActivity(startActivity('model.load',{model:'4B'}),{error:Error(unavailable)});
 assert.equal(runtimeStatus(unavailable),'Model not prepared');assert.equal(needsModelSettings(unavailable),true);assert.equal(modelReceipt.error.message,unavailable);
 assert.equal(needsModelSettings('Saved · Model not prepared'),false);
});

test('activity receipts preserve explicit planner and tool protocol failure stages',async()=>{
 const {ModelRuntimeError,PlannerOutputError}=await import('../src/planner-error.ts');
 const entries=[];await assert.rejects(recordOperation('dialogue.plan',{step:0},async()=>{throw new PlannerOutputError('Planner output invalid','{}','action');},async item=>entries.push(item)));
 assert.equal(entries[1].error.code,'planner_protocol');
 const {AgentProtocolError}=await import('../src/agent-loop.ts');
 const receipt=finishActivity(startActivity('dialogue.plan',{step:1}),{error:new AgentProtocolError('Tool is not registered or call is invalid')});
 assert.equal(receipt.error.code,'agent_protocol');
 const model=finishActivity(startActivity('dialogue.plan',{step:2}),{error:new ModelRuntimeError(Error('WebGPU device lost'))});
 assert.equal(model.error.code,'model_runtime');
 const {AgentToolExecutionError}=await import('../src/agent-loop.ts');
 const tool=finishActivity(startActivity('memory.search',{query:'meeting'}),{error:new AgentToolExecutionError('memory.search',Error('PRIVATE_PATH_SENTINEL'))});
 assert.equal(tool.error.code,'tool_execution');
 assert.doesNotMatch(JSON.stringify(tool),/PRIVATE_PATH_SENTINEL/);
});

test('receipt persistence failures are typed and never rerun completed work',async()=>{
 let calls=0,writes=0;let failure;
 try{await recordOperation('memory.search',input,async()=>{calls++;return {count:1};},async()=>{if(++writes===2)throw Error('quota exceeded');});}catch(error){failure=error;}
 assert.equal(calls,1);assert.equal(failure?.code,'persistence_failure');
});

test('genuine browser quota failures retain a fixed storage explanation through receipt persistence failures',async()=>{
 const message='Not enough browser storage · free space and try again';
 for(const phase of ['start','failed-work','completed-work','projection']){
  let calls=0,writes=0;
  await assert.rejects(recordOperation('model.prepare',{model:'local'},async()=>{
   calls++;if(phase==='failed-work')throw new DOMException('PRIVATE_WORK_QUOTA_DETAILS','QuotaExceededError');return {completed:true};
  },async()=>{writes++;if(phase==='start'||writes===2)throw new DOMException('PRIVATE_RECEIPT_QUOTA_DETAILS','QuotaExceededError');},result=>{
   if(phase==='projection')throw Error('PRIVATE_PROJECTION_DETAILS');return result;
  }),error=>{
   assert.equal(error.code,'persistence_failure');assert.equal(error.message,message);
   assert.doesNotMatch(JSON.stringify(error),/PRIVATE_/);return true;
  });
  assert.equal(calls,phase==='start'?0:1);assert.equal(writes,phase==='start'?1:2);
 }
});

test('quota-like text and an Error with a spoofed quota name remain generic persistence failures',async()=>{
 for(const failure of [Error('QuotaExceededError · PRIVATE_DETAILS'),Object.assign(Error('PRIVATE_DETAILS'),{name:'QuotaExceededError'})]){
  let calls=0,writes=0;
  await assert.rejects(recordOperation('model.prepare',{},async()=>{calls++;return {};},async()=>{if(++writes===2)throw failure;}),error=>{
   assert.equal(error.code,'persistence_failure');assert.equal(error.message,'Activity record unavailable');assert.doesNotMatch(JSON.stringify(error),/PRIVATE_DETAILS/);return true;
  });
  assert.equal(calls,1);assert.equal(writes,2);
 }
});

test('custom tool receipt projection strips private content without changing the immediate result',async()=>{
 const {projectAgentActivityResult}=await import('../src/agent-evidence.ts'),body='PRIVATE_NOTE_SENTINEL',result={excerpt:body,path:'Notes/private.md'},entries=[];
 const returned=await recordOperation('user.lookup',{query:'private'},async()=>result,async entry=>entries.push(structuredClone(entry)),value=>projectAgentActivityResult('user.lookup',value));
 assert.equal(returned,result);
 assert.equal(entries[1].status,'succeeded');
 assert.deepEqual(entries[1].output,{kind:'custom_tool_result',resultBytes:new TextEncoder().encode(JSON.stringify(result)).byteLength});
 assert.doesNotMatch(JSON.stringify(entries),/PRIVATE_NOTE_SENTINEL|Notes\/private\.md/);
});

test('custom tool result overflow is recorded as a typed failed receipt and remains recoverable',async()=>{
 const {projectAgentActivityResult}=await import('../src/agent-evidence.ts'),entries=[],overflow=new AgentToolResultTooLargeError();
 await assert.rejects(recordOperation('user.lookup',{query:'private'},async()=>({body:'x'.repeat(9000)}),async entry=>entries.push(structuredClone(entry)),value=>projectAgentActivityResult('user.lookup',value)),error=>error instanceof AgentToolResultTooLargeError);
 assert.equal(entries.length,2);assert.equal(entries[1].status,'failed');assert.deepEqual(entries[1].error,{code:'result_too_large',message:overflow.message});validateActivity(entries.slice(1));
});

test('unclassified turn failures add one privacy-safe local diagnostic',async()=>{
 const {recordUnclassifiedTurnFailure}=await import('../src/turn-failure-log.ts');let value=null;const local={getItem:()=>value,setItem:(_key,next)=>{value=next;}};
 assert.equal(recordUnclassifiedTurnFailure(local,true,false,Error('PRIVATE PROMPT AND PATH')),true);
 const rows=JSON.parse(value);assert.equal(rows.length,1);assert.equal(rows[0].tool,'dialogue.turn');assert.equal(rows[0].status,'failed');assert.equal(rows[0].code,'operation_failed');assert.equal(rows[0].message,'The local operation failed.');assert.doesNotMatch(value,/PRIVATE PROMPT|PATH/);
});

test('a stage failure already recorded on the turn is not duplicated',async()=>{
 const {recordUnclassifiedTurnFailure}=await import('../src/turn-failure-log.ts');let value=null;const local={getItem:()=>value,setItem:(_key,next)=>{value=next;}};
 assert.equal(recordUnclassifiedTurnFailure(local,true,true,Error('stage failed')),false);assert.equal(value,null);
});

test('only typed receipt persistence failure and explicit stop get specialized labels',async()=>{
 const {recordUnclassifiedTurnFailure}=await import('../src/turn-failure-log.ts'),{ActivityPersistenceError}=await import('../src/harness-activity.ts');let value=null;const local={getItem:()=>value,setItem:(_key,next)=>{value=next;}};
 recordUnclassifiedTurnFailure(local,true,false,new ActivityPersistenceError());recordUnclassifiedTurnFailure(local,true,false,Error('Stopped'));
 const rows=JSON.parse(value);assert.deepEqual(rows.map(row=>[row.status,row.code]),[['failed','persistence_failure'],['stopped','stopped']]);assert.doesNotMatch(value,/Activity record unavailable/);
});

test('disabled logging leaves local storage untouched',async()=>{
 const {recordUnclassifiedTurnFailure}=await import('../src/turn-failure-log.ts');let value=null;const local={getItem:()=>value,setItem:(_key,next)=>{value=next;}};
 assert.equal(recordUnclassifiedTurnFailure(local,false,false,Error('failed')),false);assert.equal(value,null);
});

test('diagnostic storage failure never replaces the original turn failure',async()=>{
 const {recordUnclassifiedTurnFailure}=await import('../src/turn-failure-log.ts'),local={getItem:()=>null,setItem:()=>{throw Error('disk full');}};
 assert.equal(recordUnclassifiedTurnFailure(local,true,false,Error('original failure')),false);
});
