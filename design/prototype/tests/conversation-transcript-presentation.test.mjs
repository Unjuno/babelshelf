import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('chat transcript has one presentation owner while conversation and source actions stay with the application',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('ConversationTranscript.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 assert.match(screen,/export function ConversationTranscript/);
 assert.match(screen,/className="sent-message"/);
 assert.match(screen,/Earlier attempts/);
 assert.match(screen,/Answer in progress/);
 assert.match(screen,/This citation is kept for this app session/);
 assert.match(screen,/type ConversationTranscriptAction=/);
 assert.match(prototype,/ConversationTranscript view=\{conversationTranscriptView\} actions=\{\{onAction:handleConversationTranscriptAction\}\}/);
 assert.match(prototype,/case 'open-attachment':void showAttachment/);
 assert.match(prototype,/case 'save-note':openAnswerCopy/);
 assert.match(prototype,/case 'inspect-source':inspectSource/);
 assert.match(prototype,/case 'open-search-result':void openSearchResult/);
 for(const presentation of ['className="sent-message"','Earlier attempts','Earlier messages ·','Answer in progress','This citation is kept for this app session'])assert.doesNotMatch(prototype,new RegExp(presentation.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
 assert.doesNotMatch(screen,/KnowledgeStore|indexedDB|useKnowledge|executeSubmission|useBonsai/);
 assert.match(prototype,/const visibleMessages=useMemo/);
});
