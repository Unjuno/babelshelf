import test from 'node:test';
import assert from 'node:assert/strict';
import {planDialogue,contextIndependentConversation} from '../src/dialogue-planner.ts';
import {nativeFinalPlanTools} from '../src/native-output-format.ts';
import {dialogueAnswerMessages,groundedAnswer} from '../src/grounded-answer.ts';
import {dialogueOutputLimits,requestsOneSentence} from '../src/reply-style.ts';
import {resolveSubmittedTurnIntent,resolveTurnRoute} from '../src/turn-router.ts';

const context={summary:'',recent:[],refs:[],turnCount:0};
const manifest={contextTokens:8192,maxOutputTokens:8192,models:[{id:'test',revision:'fixture'}],runtime:{revision:'fixture'}};
const reply={status:'answered',answer:'The blue sky comes from sunlight scattered by the atmosphere.',sources:[]};
const noWork=async()=>{throw Error('Unexpected generation or storage read');};
const engine=(result)=>({plannerProtocol:'native-tool-calls',manifest,count:async()=>({prompt_tokens:300}),generate:async()=>({text:JSON.stringify(result),finishReason:'stop'})});

test('greeting request format modifiers compose without turning source or compound work into fresh chat',()=>{
 for(const question of ['Say hello in one short sentence.','Please say hi in a single brief sentence.','In one sentence, say hello.','Give me a greeting in one concise sentence.','Write a brief greeting in exactly one sentence.']){
  const selected=contextIndependentConversation(question,[],context);
  assert.deepEqual(selected?.request,{action:'chat',query:''},question);
 }
 for(const question of ['Say hello using my saved notes.','Say hello in one short sentence and save it.','Say hello, then search my files.','Say hello based on our previous conversation.'])assert.equal(contextIndependentConversation(question,[],context),null,question);
 assert.equal(contextIndependentConversation('Say hello in one short sentence.',[{name:'a.txt',kind:'text',status:'Text available'}],context),null);
});

test('standalone general questions bypass unrelated long dialogue and history-copy actions',()=>{
 const prior={summary:'Earlier user asked for a note. The assistant answered that LFM3 uses WebAssembly on CPU.',recent:Array.from({length:14},(_,index)=>({id:`old-${index}`,user:index===13?'What is the runtime?':'Please save this answer as a note.',answer:'Old answer that must not be selected or copied.'})),refs:[],turnCount:28,lastAnswerIndex:27};
 for(const question of ['What runtime does this app use?','思ったんだけど、ランタイム何使ってんの？','Why does sunlight scatter in the atmosphere?','Explain what a transformer model is.']){
  const selected=contextIndependentConversation(question,[],prior);
  assert.deepEqual(selected,{request:{action:'chat',query:''},context:{summary:'',recent:[],refs:[],turnCount:0}},question);
 }
 for(const question of ['What did we decide about the workshop?','What is in my saved notes?','Please save the current answer as a note.','Delete the old schedule.','What does this file contain?','What is that?','その水を3人で分けると1人何リットルですか？'])assert.equal(contextIndependentConversation(question,[],prior),null,question);
 assert.equal(contextIndependentConversation('Why does sunlight scatter?', [{name:'photo.jpg',kind:'image',status:'Image text not prepared'}],prior),null);
 assert.equal(prior.recent.length,14,'retained dialogue stays unchanged');
});

test('underspecified advice about an item stays conversational while explicit source inspection still plans',()=>{
 const prior={summary:'Old tool requests and unrelated dialogue.',recent:Array.from({length:20},(_,index)=>({id:`old-${index}`,user:'Search my notes and save the answer.',answer:'An unrelated saved fact.'})),refs:[],turnCount:40};
 const advice='I have a note to organize but I am not sure what action is best.';
 assert.deepEqual(contextIndependentConversation(advice,[],prior),{request:{action:'chat',query:''},context:{summary:'',recent:[],refs:[],turnCount:0}});
 const routed=resolveSubmittedTurnIntent({question:advice,literalRequest:null,hasAttachments:false,hasCurrentInputReadings:false,prior:{schema:1,revision:1,turns:prior.recent.map(turn=>({...turn})),compaction:null},attachments:[]});
 assert.deepEqual(routed.request,{action:'chat',query:''});
 assert.deepEqual(routed.context,{summary:'',recent:[],refs:[],turnCount:0});
 for(const question of [
  'I am not sure what action is best; please read my saved note and advise.',
  'I am unsure what is best based on the attached file.',
  'I am not sure which action is best from the previous note.',
  'Find my saved note and recommend what to do.'
 ])assert.equal(contextIndependentConversation(question,[],prior),null,question);
 assert.equal(contextIndependentConversation(advice,[{name:'note.md',kind:'text',status:'Text available'}],prior),null,'an available attachment remains evidence-aware');
 assert.equal(prior.recent.length,20,'canonical history is not modified');
});

test('advice follow-up about a deictic prior item preserves the bounded dialogue context',()=>{
 const prior={summary:'We compared the blue and green options.',recent:[{id:'choice',user:'Which option is safer?',answer:'The blue option has the stronger evidence.'}],refs:[],turnCount:1,lastAnswerIndex:1};
 const question='I am not sure what to do about that option.';
 const selected=contextIndependentConversation(question,[],prior);
 assert.deepEqual(selected,{request:{action:'chat',query:''},context:prior});
 const routed=resolveSubmittedTurnIntent({question,literalRequest:null,hasAttachments:false,hasCurrentInputReadings:false,prior:{schema:1,revision:1,turns:prior.recent,compaction:{through:1,summary:prior.summary}},attachments:[]});
 assert.deepEqual(routed.request,{action:'chat',query:''});
 assert.ok(routed.context.summary.includes('blue and green options')||routed.context.recalled?.some(item=>item.quote.includes('blue option')),'the selected dialogue answer remains available to the follow-up');
});

test('a question about the immediately preceding assistant answer uses that exchange as direct chat context',()=>{
 const turn={id:'turn-math',user:'What is 2+2? Reply with just the number.',answer:'2'};
 const prior={schema:1,revision:1,turns:[turn],compaction:null};
 const question='What was the answer you just gave me? Reply with the number.';
 const intent=resolveSubmittedTurnIntent({question,literalRequest:null,hasAttachments:false,hasCurrentInputReadings:false,prior,attachments:[]});
 assert.deepEqual(intent.previousAnswer,{turn,index:0,answer:'2'});
 const withOpenFile={...prior,currentFile:{noteId:'unrelated-file',revision:2}};
 const recall=(hasAttachments)=>resolveSubmittedTurnIntent({question:'What was your last response? Reply with the answer only.',literalRequest:null,hasAttachments,hasCurrentInputReadings:false,prior:withOpenFile,attachments:[]});
 assert.deepEqual(recall(false).previousAnswer,{turn,index:0,answer:'2'});
 assert.equal(recall(true).previousAnswer,null);
 assert.deepEqual(intent.request,{action:'chat',query:question});
 assert.deepEqual(intent.context,{summary:'',recent:[turn],refs:[],turnCount:1});
 const messages=dialogueAnswerMessages(question,intent.context);
 assert.ok(messages.some(message=>message.role==='assistant'&&message.content==='2'));
 assert.equal(messages.at(-1).content,question);
 for(const followup of ['What did you just answer?','What was your last response? Reply with the answer only.']){
  const resolved=resolveSubmittedTurnIntent({question:followup,literalRequest:null,hasAttachments:false,hasCurrentInputReadings:false,prior,attachments:[]});
  assert.deepEqual(resolved.context,{summary:'',recent:[turn],refs:[],turnCount:1},followup);
 }
 const independent=resolveSubmittedTurnIntent({question:'What is the answer to 2+2?',literalRequest:null,hasAttachments:false,hasCurrentInputReadings:false,prior,attachments:[]});
 assert.deepEqual(independent.context,{summary:'',recent:[],refs:[],turnCount:0},'an independent question does not inherit stale dialogue');
});

test('plain answer directives bypass long-history planning without consuming file or tool requests',()=>{
 const prior={summary:'Old dialogue and unrelated saved-note instructions.',recent:Array.from({length:14},(_,index)=>({id:`old-${index}`,user:'Save the previous response as a note.',answer:'An unrelated historical response.'})),refs:[],turnCount:28};
 for(const question of ['Name the largest ocean in one word.','Identify the chemical symbol for gold.','State the capital of Portugal briefly.','Name the largest ocean on Earth. Reply with its name only.']){
  assert.deepEqual(contextIndependentConversation(question,[],prior),{request:{action:'chat',query:''},context:{summary:'',recent:[],refs:[],turnCount:0}},question);
  const routed=resolveSubmittedTurnIntent({question,literalRequest:null,hasAttachments:false,hasCurrentInputReadings:false,prior:{schema:1,revision:1,turns:prior.recent.map(turn=>({...turn})),compaction:null},attachments:[]});
  assert.deepEqual(routed.request,{action:'chat',query:''},question);
 }
 for(const question of ['Name the code in this attachment.','Name the number from my previous calculation.','Name three saved notes.','Name the largest ocean and save the answer.','Name the largest ocean. Then describe it in detail.'])assert.equal(contextIndependentConversation(question,[],prior),null,question);
 assert.equal(contextIndependentConversation('Name the largest ocean in one word.',[{name:'qa.txt',kind:'text',status:'Text available'}],prior),null);
 assert.equal(prior.recent.length,14,'retained dialogue stays unchanged');
});

test('submission intent binds a standalone question before decision or planner routing',async()=>{
 const prior={schema:1,revision:22,turns:Array.from({length:14},(_,index)=>({id:`turn-${index}`,user:index===13?'Save the answer to my question.':'Make a note of the runtime.',answer:'The runtime uses WASM.'})),compaction:null};
 const question='What runtime does this app use?';
 const intent=resolveSubmittedTurnIntent({question,literalRequest:null,hasAttachments:false,hasCurrentInputReadings:false,prior,attachments:[]});
 assert.deepEqual(intent.request,{action:'chat',query:''});
 assert.deepEqual(intent.context,{summary:'',recent:[],refs:[],turnCount:0});
 let decisions=0,planners=0;
 const routed=await resolveTurnRoute({current:intent.request,question,select:async()=>{decisions++;return {request:{action:'capture'},reason:'confident-read-only'};},plan:async()=>{planners++;return {action:'capture'};},check:()=>{}});
 assert.deepEqual(routed,{request:{action:'chat',query:''},source:'explicit'});
 assert.equal(decisions+planners,0,'general questions cannot spend long-history route inference or inherit a capture proposal');
 assert.equal(prior.turns.length,14,'canonical conversation remains retained');
});

test('one-sentence formatting accepts shortness modifiers without limiting ordinary or long requests',()=>{
 for(const question of ['Say hello in one short sentence.','Explain rain in a single brief sentence.','Respond in exactly one concise sentence.']){
  assert.equal(requestsOneSentence(question),true,question);
  assert.deepEqual(dialogueOutputLimits('detailed',question,8192),{total:256,segment:256});
 }
 assert.equal(requestsOneSentence('Write two short sentences.'),false);
 assert.deepEqual(dialogueOutputLimits('balanced','Explain the atmosphere.',8192),{total:8192,segment:8192});
 assert.deepEqual(dialogueOutputLimits('balanced','Write one short sentence, then explain in detail.',8192),{total:8192,segment:8192});
});

test('native conversation completion includes its answer and retains dialogue without a second generation',async()=>{
 let calls=0,observed;
 const history={...context,recent:[{id:'earlier',user:'My favorite color is blue.',answer:'I will keep that in mind.'}],turnCount:1};
 const before=structuredClone(history);
 const runtime={...engine({action:'chat',reply}),generate:async(messages,_limit,format)=>{calls++;observed={messages,format};return {text:JSON.stringify({action:'chat',reply}),finishReason:'stop'};}};
 const plan=await planDialogue(runtime,'Why does that color appear in the daytime sky?',history,[],{allowedTools:[],history:[]});
 assert.equal(calls,1);assert.deepEqual(plan,{action:'chat',query:'',reply:{answer:reply.answer,sources:[]}});
 const chat=observed.format.tools.find(tool=>tool.function.name==='finish_chat');
 assert.ok(chat.function.parameters.required.includes('reply'));
 assert.equal(chat.function.parameters.properties.reply.properties.sources.maxItems,0);
 assert.ok(observed.messages.some(message=>message.role==='user'&&message.content.includes('My favorite color is blue.')));
 assert.deepEqual(history,before);
 const delivered=await groundedAnswer({store:{all:noWork,search:noWork},engine:{manifest,count:noWork,generate:noWork}},{model:'test',question:'Why does that color appear in the daytime sky?',mode:'chat',scope:{kind:'conversation'},context:history,reply:plan.reply});
 assert.equal(delivered.answer,reply.answer);assert.deepEqual(delivered.sources,[]);
});

test('native conversation reply cannot replace file, attachment, tool evidence or incomplete output',async()=>{
 const question='Explain the blue sky.';
 const plan=(value,extraContext=context,attachments=[],agent={allowedTools:[],history:[]},overrides={})=>planDialogue({...engine(value),...overrides},question,extraContext,attachments,agent);
 await assert.rejects(plan({action:'chat',reply:{...reply,sources:['S1']}}),error=>error.diagnostic.reason==='terminal reply sources');
 await assert.rejects(plan({action:'chat',reply},{...context,currentFile:{noteId:'file',revision:1}}),error=>error.diagnostic.reason==='terminal reply scope');
 await assert.rejects(plan({action:'chat',reply},context,[{name:'a.txt',kind:'text',status:'Text available'}]),error=>error.diagnostic.reason==='terminal reply scope');
 await assert.rejects(plan({action:'chat',reply},context,[],{allowedTools:[],history:[{tool:'memory.search',arguments:{query:'sky'},result:[]}]}),error=>error.diagnostic.reason==='agent final action');
 await assert.rejects(plan({action:'chat',reply},context,[],undefined,{generate:async()=>({text:JSON.stringify({action:'chat',reply}),finishReason:'length'})}),error=>error.diagnostic.reason==='terminal reply incomplete');
 await assert.rejects(plan({action:'chat',reply},context,[],undefined,{generate:async()=>({text:JSON.stringify({action:'chat',reply}),outputTokens:40,outputTokenLimit:40})}),error=>error.diagnostic.reason==='terminal reply incomplete');
 await assert.rejects(plan({action:'chat',reply},context,[],undefined,{plannerProtocol:'json'}),error=>error.diagnostic.reason==='terminal reply scope');
 await assert.rejects(plan({action:'chat',reply,target:'knowledge'}),error=>error.diagnostic.reason==='terminal reply scope');
 await assert.rejects(plan({action:'answer',reply}),error=>error.diagnostic.reason==='terminal reply scope','unsearched knowledge answers stay forbidden');
 const scope={inputs:false,file:false,current:false,historyCount:0};
 assert.equal(nativeFinalPlanTools(scope,['S1']).find(tool=>tool.function.name==='finish_chat').function.parameters.properties.reply.properties.sources.maxItems,0,'conversation schema never offers source labels');
 assert.ok(!nativeFinalPlanTools(scope,[],true).some(tool=>tool.function.name==='finish_chat'));
 for(const scoped of [{...scope,file:true},{...scope,inputs:true}])assert.equal(nativeFinalPlanTools(scoped).find(tool=>tool.function.name==='finish_chat')?.function.parameters.properties.reply,undefined);
});

test('terminal conversation delivery rechecks empty citations and safe complete user-facing text',async()=>{
 const deliver=(replacement,extra={})=>groundedAnswer({store:{all:noWork,search:noWork},engine:{manifest,count:noWork,generate:noWork}},{model:'test',question:'Explain rain in one short sentence.',mode:'chat',scope:{kind:'conversation'},reply:replacement,...extra});
 await assert.rejects(deliver({...reply,sources:[{noteId:'invented',revision:1,start:0,end:1,quote:'x'}]}));
 await assert.rejects(deliver({...reply,webSources:[{}]}));
 await assert.rejects(deliver({...reply,answer:'Rain falls. Clouds form.'}),/One sentence requested/);
 await assert.rejects(deliver({...reply,answer:'The answer comes from memory.read.'}));
 await assert.rejects(deliver(reply,{toolEvidence:{used:true,refs:[]}}),/Conflicting tool evidence scope/);
 await assert.rejects(deliver(reply,{check:()=>{throw Error('Stopped');}}),/Stopped/);
});

test('native conversation preserves a complete long response within the selected context',async()=>{
 const answer=Array.from({length:80},(_,index)=>`Example ${index+1} explains a different aspect of the atmosphere.`).join('\n');
 const plan=await planDialogue(engine({action:'chat',reply:{status:'answered',answer,sources:[]}}),'Explain the atmosphere in detail.',context,[],{allowedTools:[],history:[]});
 assert.equal(plan.reply.answer,answer);
 const result=await groundedAnswer({store:{all:noWork,search:noWork},engine:{manifest,count:noWork,generate:noWork}},{model:'test',question:'Explain the atmosphere in detail.',mode:'chat',scope:{kind:'conversation'},reply:plan.reply});
 assert.equal(result.answer,answer);
});

test('a complete short format is shared by standalone directives without consuming source requests',()=>{
 const context={summary:'Unrelated earlier task',recent:[],turnCount:6,refs:[]};
 const ask=(text)=>contextIndependentConversation(text,[],context);
 assert.equal(ask('Name the capital of Portugal. Reply with only the city name.')?.request.action,'chat');
 assert.equal(ask('Name the capital in the selected source. Reply with the city name only.'),null);
 assert.equal(ask('Name the capital of Portugal. Reply with only the city name and delete the note.'),null);
});
