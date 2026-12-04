import test from 'node:test';
import assert from 'node:assert/strict';
import {isSchedulePromptEcho,schedulePromptBody} from '../src/scheduled-prompt.ts';

test('schedule echo policy owns saved, model-facing and audit-labelled prompt forms',()=>{
 const prompt='R12 run test 1 — say hello briefly';
 assert.equal(schedulePromptBody(prompt),'say hello briefly');
 assert.equal(isSchedulePromptEcho('  SAY   HELLO BRIEFLY!  ',prompt),true);
 assert.equal(isSchedulePromptEcho('## Prompt\nsay hello briefly.',prompt),true);
 assert.equal(isSchedulePromptEcho(prompt,prompt),true);
 assert.equal(isSchedulePromptEcho('Hello! How can I help?',prompt),false);
});

test('schedule echo policy preserves compatibility normalization and Prompt prefixes',()=>{
 assert.equal(isSchedulePromptEcho('Prompt: ｓａｙ ｈｅｌｌｏ','say hello'),true);
 assert.equal(isSchedulePromptEcho('Prompt:\nsay hello','say hello'),true);
});
