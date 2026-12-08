import test from 'node:test';
import assert from 'node:assert/strict';
import {executeScheduledAnswer,ScheduleAnswerError} from '../src/scheduled-answer.ts';

function makeEngine(generateResult){
 const manifest={contextTokens:4096,maxOutputTokens:256,runtime:{revision:'r1'},models:[{id:'m1',revision:'v1'}]};
 return {
  loaded:'m1',
  manifest,
  async count(){return {prompt_tokens:64};},
  async generate(){return generateResult;}
 };
}

test('scheduledConversation rejects truncated responses when finishReason is length',async()=>{
 const engine=makeEngine({text:'This answer was cut off mid-sent',finishReason:'length',outputTokens:256});
 await assert.rejects(
  executeScheduledAnswer(
   {store:{all:async()=>[]},models:{text:async()=>engine}},
   {prompt:'Explain the water cycle briefly',model:'m1',signal:new AbortController().signal,replyStyle:'balanced',userGuidance:''}
  ),
  error=>error instanceof ScheduleAnswerError&&error.diagnostic.stage==='generation'&&/output limit/i.test(error.message)
 );
});

test('scheduledConversation rejects responses that hit output token budget without an explicit stop reason',async()=>{
 const engine=makeEngine({text:'Hit budget without stop',outputTokens:256});
 await assert.rejects(
  executeScheduledAnswer(
   {store:{all:async()=>[]},models:{text:async()=>engine}},
   {prompt:'Explain the water cycle briefly',model:'m1',signal:new AbortController().signal,replyStyle:'balanced',userGuidance:''}
  ),
  error=>error instanceof ScheduleAnswerError&&error.diagnostic.stage==='generation'&&/output limit/i.test(error.message)
 );
});

test('scheduledConversation passes question as userText to implementation-leak checks so technical prompts are not falsely rejected',async()=>{
 const engine=makeEngine({text:'A UUID looks like 123e4567-e89b-12d3-a456-426614174000 and a JSON schema can declare revision: 1.',finishReason:'stop',outputTokens:24});
 const result=await executeScheduledAnswer(
  {store:{all:async()=>[]},models:{text:async()=>engine}},
  {prompt:'Explain how JSON schemas and UUIDs work',model:'m1',signal:new AbortController().signal,replyStyle:'balanced',userGuidance:''}
 );
 assert.match(result.answer,/123e4567-e89b-12d3-a456-426614174000/);
 assert.deepEqual(result.sources,[]);
});
