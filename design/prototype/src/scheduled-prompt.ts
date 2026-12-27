import {isAnswerDirective,plainConversationRoute,requestNamesAnswerSource,requestNamesEarlierDialogue,withoutReplyFormat} from './dialogue-request.ts';
import {explicitCalculationInput} from './explicit-calculation.ts';
// @ts-expect-error Shared literal request parser is JavaScript.
import {localRequest} from '../../../dist/requests.js';

/** Remove only the bounded audit labels used when replaying a schedule test.
 * These labels are metadata, not part of the model's requested task. */
export function schedulePromptBody(prompt:string){
 const trimmed=prompt.trim();
 const labelled=trimmed.match(/^(?:R\d{1,3}\s+)?run\s+(?:test\s+\d{1,3}|[a-z])\s*[—–:-]\s*(.{1,160})$/iu)
  ??trimmed.match(/^(?:R\d{1,3}\s*[—–:-]\s*)(.{1,160})$/iu);
 return labelled?.[1]?.trim()||prompt;
}

/** Recognize a saved prompt echoed back as an answer in either persisted or model-facing form. */
export function isSchedulePromptEcho(answer:string,prompt:string){
 const comparable=(value:string)=>value.normalize('NFKC').replace(/^#{1,6}\s*Prompt\s*\n/iu,'').replace(/^Prompt\s*:\s*/iu,'').replace(/\s+/gu,' ').trim().replace(/[.!?。！？]+$/gu,'').toLowerCase();
 const output=comparable(answer);
 return output===comparable(prompt)||output===comparable(schedulePromptBody(prompt));
}

/** The schedule has no implicit working file or conversation. A matching
 * source is required unless the full request is unambiguously standalone. */
function allowsUnsourcedAnswer(question:string){
 if(plainConversationRoute(question,[]))return true;
 const text=question.normalize('NFKC').trim();
 if(requestNamesAnswerSource(text)||requestNamesEarlierDialogue(text)||/\b(?:my|our)\b/iu.test(text))return false;
 const subject=withoutReplyFormat(text);
 // A bounded geographic comparison can stand alone. Unqualified questions
 // about people, events, codes and other local facts still require evidence.
 return isAnswerDirective(subject)
  ||/^(?:what(?: is|'s)|which is) the (?:largest|smallest|highest|tallest|deepest|longest|widest) (?:ocean|continent|island|mountain|river|lake|desert|country|waterfall|sea)(?: on earth| in the world)?[?.!]?$/iu.test(subject)
  ||/^(?:(?:what is|what's) the capital of|where is (?:the )?capital of|name (?:the )?capital of|state (?:the )?capital of) [\p{L}][\p{L} .'-]{0,60}[?.!]?$/iu.test(subject)
  ||/^(?:quelle est|quelle ville est) la capitale de [\p{L}][\p{L} .'-]{0,60}[?.!]?$/iu.test(subject)
  ||/^[\p{L}][\p{L}・ー .'-]{0,40}の首都は(?:どこ|何処)?[ですか?。.!]*$/u.test(subject)
  ||/^(?:(?:.{1,20}について|.{1,20}をテーマに)\s*)?(?:(?:短い|ひとことの|一文の|一つの)\s*)?(?:文|文章|一文)(?:(?:を|で)?(?:書いて|作って|考えて)(?:ください|下さい)?)?[。.!！?？\s]*$/u.test(text);
}

/** One read-only decision for the editor, execution and receipt validation.
 * Labels may be removed once. They never remove source or action clauses. */
export function scheduledPromptRoute(prompt:string){
 const question=schedulePromptBody(prompt);
 const request=localRequest(question);
 if(request?.action==='capture')return {kind:'capture',question} as const;
 const calculation=explicitCalculationInput(question);
 if(calculation)return {kind:'calculation',question,calculation} as const;
 if(!request&&allowsUnsourcedAnswer(question))return {kind:'conversation',question} as const;
 return {kind:'memory',question,query:String(request?.query??question),mode:request?.action==='summary'?'summary':'answer'} as const;
}
