import {REPLY_STYLES,type ReplyStyle} from './reply-style-contract.ts';

/** One language contract for both agent completion and separate answer generation.
 * Tool guides, application labels and source languages do not choose the reply language. */
export const answerLanguageInstruction='Write in the explicitly requested output language(s), otherwise in the language of the latest user request. English interface labels and tool guides do not change that language. Preserve original quotations and proper names exactly; do not add unrequested translations or guessed romanizations.';
/** Keep implementation vocabulary out of ordinary user-facing answers. */
export const userFacingAnswerInstruction='Use natural wording for the user. Do not expose internal tool names, record IDs, schema fields or diagnostic labels unless the user asks about them.';

const guidance:Record<ReplyStyle,string>={
 balanced:'Answer fully enough to address the request, with useful explanation and context. Do not compress the answer by default; match its depth to the request. Be brief when the request is simple or the user asks for a short answer.',
 concise:'Prefer a brief answer while preserving necessary context.',
 detailed:'Give a thorough, well-organized answer with supporting explanation and useful context when the request allows it.',
};
const explicitLongRequest=/(?:\bin detail\b|\bdetailed\b|\bcomprehensive\b|\bthorough\b|\bstep[- ]by[- ]step\b|\blong[- ]form\b|\bwrite (?:me )?a story\b|^\s*(?:please\s+)?(?:write|compose|create|invent)\s+(?:(?:a|an)\s+)?[1-9]\d*-word\s+(?:(?:short|brief|long|detailed|original|creative|fictional)\s+)*(?:story|poem|fictional dialogue)\b|\b(?:\d+|two|three|four|five|several) paragraphs?\b|詳しく|詳細に|詳細な|網羅的|徹底的|段階的に|長文|物語|\d+段落)/u;
const analyticalRequest=/(?:\b(?:analy[sz](?:e|es|ed|ing)|analysis|evaluat(?:e|es|ed|ing|ion)|review|compare|comparison|assess|pros and cons|trade[- ]offs?|implications)\b|分析|比較|比べ|評価|レビュー|検討|考察|長所と短所|利点と欠点|トレードオフ)/iu;
const additionalStage=/(?:\bthen\b|\bafterwards\b|\bfollowed by\b|その後|そのあと|続けて|その上で)/iu;
// Shared by request formatting and the narrow greeting grammar. Modifiers do
// not change the requested sentence count or imply a separate operation.
export const englishOneSentenceFormat=String.raw`(?:exactly\s+)?(?:one|(?:a\s+)?single)(?:[\s-]+(?:short|brief|concise))?[\s-]+sentence`;
const oneSentenceRequest=new RegExp(String.raw`\b${englishOneSentenceFormat}\b|(?:一文|1文)(?:で|の|に|を|[。.!！?？\s]|$)`,'iu');
export function requestsExtendedReply(question:string){return explicitLongRequest.test(question)||analyticalRequest.test(question);}

/** Fixed presentation guidance only; no free-form setting can alter harness policy. */
export function replyStyleInstruction(value:unknown='balanced',scope:'general'|'dialogue'='general'){
 if(typeof value!=='string'||!REPLY_STYLES.includes(value as ReplyStyle))throw Error('Unsupported reply style');
 const factGuidance=scope==='dialogue'&&value==='balanced'?' For a single fact, answer in one plain sentence without repetition or extra background unless asked. Respect explicit sentence counts exactly.':'';
 return 'Default response style: '+guidance[value as ReplyStyle]+' The user\'s explicit request for language, length or format takes precedence. This preference does not change evidence, citations, permissions, tools or task scope.'+factGuidance;
}

/** Bounded dialogue generation allowance; explicit length requests outrank preferences. */
export function dialogueOutputLimits(style:unknown,question:string,availableTokens:number){
 if(typeof style!=='string'||!REPLY_STYLES.includes(style as ReplyStyle))throw Error('Unsupported reply style');
 if(typeof question!=='string'||!Number.isSafeInteger(availableTokens)||availableTokens<1)throw Error('Invalid dialogue output budget');
 const text=question.toLocaleLowerCase();
 const explicitShort=oneSentenceRequest.test(text)||/(?:\bbriefly\b|\bshort answer\b|\b(?:exactly\s+)?two(?:\s+(?:short|brief|concise))? sentences?\b|\btwo[- ]sentence\b|\bconcise(?:ly)?\b|\btldr\b|簡潔に|短く|一言で|一文で|二文で|2文で|要点だけ)/u.test(text);
 const explicitLong=explicitLongRequest.test(text);
 const analytical=analyticalRequest.test(text);
 let total:number,segment:number;
 if(explicitLong&&explicitShort&&additionalStage.test(text)){total=availableTokens;segment=total;}
 else if(explicitShort){total=256;segment=256;}
 else if(explicitLong){total=availableTokens;segment=total;}
 else if(analytical||style==='detailed'){total=availableTokens;segment=total;}
 else if(style==='concise'){total=256;segment=256;}
 // Ordinary and detailed answers are not capped by a product-wide token
 // preset. The runtime's model limit and the prompt's remaining context are
 // authoritative. If the runtime reports a shorter output cap, generation can
 // continue within the remaining context and the per-Send inference budget.
 else {total=availableTokens;segment=total;}
 total=Math.min(total,availableTokens);
 return {total,segment:Math.min(segment,total)};
}

/** Evidence-backed answers use the same user-facing length policy, bounded by remaining model context. */
export function groundedOutputTokens(style:unknown,question:string,availableTokens:number){
 return dialogueOutputLimits(style,question,availableTokens).total;
}

export function requestsOneSentence(question:string){
 return typeof question==='string'&&!(explicitLongRequest.test(question.toLocaleLowerCase())&&additionalStage.test(question))&&oneSentenceRequest.test(question);
}

function sentenceSegments(text:string){
 if(typeof text!=='string')throw Error('Invalid answer text');
 const segments=Array.from(new Intl.Segmenter(undefined,{granularity:'sentence'}).segment(text),part=>part.segment);
 // Some ICU builds split at common title/Latin abbreviations despite the
 // sentence granularity. Treat the abbreviation plus the following segment as
 // one sentence for both format validation and first-sentence projection.
 if(segments[1]&&/^(?:(?:Dr|Mr|Mrs|Ms|Prof|Sr|Jr|St|vs|etc|No|Fig|e\.g|i\.e)\.|[A-Z]\.)\s*$/iu.test(segments[0].trim()))segments.splice(0,2,segments[0]+segments[1]);
 return segments;
}

/** Keep the user's explicit one-sentence format without another model pass. */
export function firstSentenceOnly(text:string){
 return (sentenceSegments(text)[0]??text).trim();
}

/** Use the same locale-aware boundaries for admission and output projection. */
export function hasMultipleSentences(text:string){
 return sentenceSegments(text).filter(segment=>segment.trim().length>0).length>1;
}
