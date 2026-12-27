import test from 'node:test';
import assert from 'node:assert/strict';
import {isSchedulePromptEcho,schedulePromptBody,scheduledPromptRoute} from '../src/scheduled-prompt.ts';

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

test('public geography keeps the original prompt while private and combined questions stay scoped',()=>{
 for(const question of ['What is the largest ocean on Earth? Give just the name.','Which is the highest mountain in the world?','What is the deepest lake?','日本の首都はどこですか？都市名だけで答えてください。']){
  assert.deepEqual(scheduledPromptRoute(question),{kind:'conversation',question});
 }
 for(const question of ['What is the largest ocean in my notes?','What is the largest file on Earth?','Which is the highest bid?','日本の首都はどこですか？都市名だけで答えて保存して。','Which is the deepest lake? Give just the name from the document.','What is the largest ocean? Give just the name and delete it.']){
  assert.equal(scheduledPromptRoute(question).kind,'memory',question);
 }
});
test('terminal numeric reply formats retain exact calculation without consuming further actions',()=>{
 for(const question of ['🧮 3 + 4 & give only the number','3+4は？数字だけで','７＋８は？数値のみで答えてください。','Compute 7-2 & return just the result']){
  const route=scheduledPromptRoute(question);
  assert.equal(route.kind,'calculation',question);
  assert.equal(route.calculation.showExpression,false);
 }
 for(const question of ['🧮 3 + 4 & give only the number and save it','3+4は？数字だけで答えてから削除して','3+4 & 2*3','2026-11-13 & give only the number']){
  assert.notEqual(scheduledPromptRoute(question).kind,'calculation',question);
 }
});
