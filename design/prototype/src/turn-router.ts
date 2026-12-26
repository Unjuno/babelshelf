// Application routing policy for one submitted turn. Model adapters, UI state,
// activity persistence and action execution remain behind caller-owned ports.
import {currentDialogueResult,dialogueContext} from './conversation.ts';
import {contextIndependentConversation,independentSavedKnowledgeContext,type DialoguePlan} from './dialogue-planner.ts';
import {independentDialogueContext} from './dialogue-context-projection.ts';
import type {Dialogue,DialogueContext} from './dialogue-contract.ts';
import {requestNamesEarlierDialogue,requestNamesWorkingFile} from './dialogue-request.ts';
import {explicitInputQuestion,explicitQuoteRequest,bindCurrentInputRequest} from './current-input-scope.ts';
import {routeInputRequest} from './input-readings.ts';
import type {CurrentInputRef} from './input-reading-contract.ts';
import {namedEnglishSavedSubject,namedJapaneseSavedSubject,namedSavedSubject,namesDeicticFile,namesExplicitSavedKnowledge,namesSavedKnowledge,requestsCompoundSearchTask,requestsCrossSource,requestsLocalSearchReadAnswer} from './saved-knowledge-reference.ts';
import {bindExplicitCurrentFileQuestion,bindWorkingFileRequest,scopeLiteralRequest} from './working-file.ts';
import type {WorkingFile} from './working-file-contract.ts';
import {earlierOperationContext} from './dialogue-outcomes.ts';
import {explicitLiteralReplacement,namedCorrectionClause,unquotedCorrectionText} from './correction-request.ts';

/** The user names the current assistant answer, not a Memory search subject.
 * Bind only a single read-only rewrite; the model still performs the rewrite.
 * The canonical dialogue resolver owns its exact turn/speaker and missing target.
 */
export function explicitCurrentAnswerRewrite(question:string){
 const text=question.trim();if(!text||text.length>500||/[\r\n;；"“”「」『』`]/u.test(text))return null;
 if(/\b(?:save|store|record|remember|delete|remove|overwrite|edit|update|schedule|notify|search|find|open|read|compare|tools?|mcp|execute|run|call|files?|notes?|documents?|images?|attachments?|recordings?|videos?)\b|(?:保存|記録|削除|上書|訂正|更新|予定|通知|検索|探して|比較|ツール|実行|呼び出|ファイル|メモ|ノート|文書|画像|添付|録音|動画)/iu.test(text))return null;
 const english=/^(?:(?:please|can you|could you|would you)\s+)?(?:summari[sz]e|translate|rephrase|rewrite|shorten|format|reformat|convert|put|turn|make)\b.*\b(?:your\s+(?:(?:last|previous|latest|current)\s+)?(?:answer|reply|response)|the\s+(?:last|previous|latest|current)\s+(?:answer|reply|response))\b/iu.test(text);
 const japanese=/^(?:今の|直前の|前の)(?:あなたの)?(?:回答|返答|応答)(?:を|について).*(?:まとめ|要約|翻訳|訳して|言い換え|書き直|短く|に(?:して|変えて|変換して)|整形して)/u.test(text);
 return english||japanese?{action:'recall' as const,query:question,target:'current' as const}:null;
}

/** A bound semantic rewrite needs generated prose, not a model-selected literal
 * replacement. Keep the existing lossless list/split path for those requests;
 * summarizing or translating into a list still requires new prose.
 */
export function explicitCurrentAnswerProseRewrite(question:string){
 if(!explicitCurrentAnswerRewrite(question))return false;
 const semantic=/\b(?:summari[sz]e|translate|rephrase|rewrite|shorten|condense)\b|(?:まとめ|要約|翻訳|訳して|言い換え|書き直|短く)/iu.test(question);
 const literal=/\b(?:checklist|bullets?|bulleted|numbered|split|delimiter|separator|newlines?)\b|(?:チェックリスト|箇条書き|番号付き|番号つき|改行|区切|置換|置き換)/iu.test(question);
 return semantic||!literal;
}

// The rest of a question can overwhelm the lexical index. Keep a named saved
// file's descriptor as the query; the full request is still used for answering.
export function savedKnowledgeSearchQuery(question:string){
 return namedEnglishSavedSubject(question)||namedJapaneseSavedSubject(question)||namedSavedSubject(question)?.trim()||question;
}

/** A standalone request without a subject cannot select a search query. */
export function unspecifiedSavedSearch(question:string,currentInputs=false){
 if(currentInputs)return false;
 const text=question.trim();
 return /^(?:保存した|保存済みの?|自分の|私の)(?:メモ|ノート|ファイル|文書)(?:を)?(?:探して|検索して|見つけて)(?:ください|下さい)?[。！!]*$/u.test(text)
  || /^(?:please\s+)?(?:find|search|look for)\s+(?:my|saved|stored)\s+(?:notes?|files?|documents?)[.!]*$/iu.test(text);
}

/** Give a recovery hint only when this exact short search was ambiguous because a file was selected. */
export function searchScopeFailure(status:string,question:string,hasFile:boolean,hasAttachments:boolean){
 if(status==='Insufficient evidence')return 'Could not answer from the selected excerpts';
 if(hasFile&&!hasAttachments&&/^(?:Model not prepared|Model not configured)(?: · Settings)?$/.test(status)&&shortLocalSearch(question))return status.replace(/ · Settings$/, '')+' · remove input file to search Memory';
 return status;
}

function hasPendingSavedSearch(prior:Dialogue,currentInputs:boolean){const previous=prior.turns.at(-1);return !currentInputs&&previous?.status==='What should I search for?'&&unspecifiedSavedSearch(previous.user);}
function socialReply(text:string){return /^(?:ありがとう(?:ございます|ございました)?|どうもありがとう|こんにちは|こんばんは|おはよう(?:ございます)?|thank(?:s| you)(?: very much)?|hello|hi|hey)[.!！。]*$/iu.test(text);}
const assistantAnswerQuestion=/^(?:what (?:was|is) (?:the |your )?(?:answer|response|reply) you (?:just )?(?:gave|sent|provided|returned)(?: me)?|what did you (?:just )?(?:answer|reply|respond)(?: to me)?|what was your (?:last|previous) (?:answer|response|reply)|repeat your (?:last|previous) (?:answer|response|reply))[?!.]*$/iu;
/** Exact answer recall is a local dialogue read; do not spend inference to copy a bounded completed answer. */
function previousAssistantAnswer(question:string,prior:Dialogue,hasInputs:boolean){
 const last=prior.turns.at(-1),text=question.trim();
 if(hasInputs||prior.currentFile||!last?.answer?.trim()||last.answer.length>1000)return null;
 if(/\b(?:partial|incomplete|interrupted|stopped|failed|error|not enough evidence|timed out|model not prepared)\b/iu.test(last.status??''))return null;
 const recallQuestion=text.replace(/[.!?]\s+(?:reply|respond|answer)\s+(?:(?:with|in)\s+)?(?:(?:just|only)\s+)?(?:(?:the|a|one|its)\s+)?(?:name|answer|result|value|number|city|phrase|sentence)(?:\s+only)?[.!?]?$/iu,'').trim();
 if(!assistantAnswerQuestion.test(recallQuestion))return null;
 if(/\bnumber\b/iu.test(text)&&!/^[+-]?(?:\d+(?:[.,]\d+)?|\d+\/\d+)(?:\s*[%‰])?[.!?]?$/u.test(last.answer.trim()))return null;
 return {turn:last,index:prior.turns.length-1,answer:last.answer.trim()};
}
/** A question explicitly about the immediately preceding exchange needs that
 * original turn, not a lossy summary or an empty fresh-chat context. */
function previousUserUtterance(question:string,prior:Dialogue,hasInputs:boolean):DialogueContext|null{
 const last=prior.turns.at(-1),text=question.trim();
 if(hasInputs||!last?.user?.trim()||last.user.length>1000||(last.answer?.length??0)>1000)return null;
 const japanese=/^私が直前に(?:言った|送った|書いた)(?:挨拶|言葉|内容|メッセージ|こと)は何(?:ですか|でしたか)[？?。]?$/u;
 const english=/^what (?:did i (?:just|last) (?:say|send|write)|was my (?:last|previous) message)[?!.]?$/iu;
 const answerQuestion=text.replace(/[.!?]\s+(?:reply|respond|answer)\s+(?:(?:with|in)\s+)?(?:(?:just|only)\s+)?(?:(?:the|a|one|its)\s+)?(?:name|answer|result|value|number|city|phrase|sentence)(?:\s+only)?[.!?]?$/iu,'').trim();
 if(japanese.test(text)||english.test(text))return {summary:'',recent:[last],refs:[],turnCount:1};
 if(last.answer?.trim()&&assistantAnswerQuestion.test(answerQuestion))return {summary:'',recent:[last],refs:[],turnCount:1};
 return null;
}
export function cancelClarifiedSavedSearch(question:string,prior:Dialogue,currentInputs=false){
 return hasPendingSavedSearch(prior,currentInputs)&&/^(?:キャンセル|取り消し|中止|やめる|やめて|cancel|never mind|nevermind)[。.!！]*$/iu.test(question.trim());
}
export function clarifiedSavedSearch(question:string,prior:Dialogue,currentInputs=false){
 const text=question.trim();
 if(!hasPendingSavedSearch(prior,currentInputs)||cancelClarifiedSavedSearch(question,prior,currentInputs)||text.length<2||text.length>80)return null;
 // Conventional social replies are not evidence that a search was intended.
 // An explicit search command remains available for a note with such a title.
 if(socialReply(text))return null;
 if(!/^[\p{L}\p{N}\p{M} _.-]+$/u.test(text)||/(?:探して|検索|開いて|読んで|教えて|保存|削除|変更|修正|要約|見せて|ください|\b(?:find|search|open|read|tell|save|delete|change|summarize|please)\b)/iu.test(text))return null;
 return {action:'search' as const,query:text,target:'knowledge' as const};
}

// Remove one balanced Japanese quotation pair only when it surrounds the
// entire subject. Interior and mismatched marks may be part of a filename.
function savedSubjectQuery(value:string){
 const subject=value.trim(),unquoted=/^(?:「([^「」]+)」|『([^『』]+)』)$/u.exec(subject);
 return (unquoted?(unquoted[1]??unquoted[2]):subject).trim().replace(/^["'“”‘’`]+|["'“”‘’`]+$/gu,'').replace(/^(?:the|a|an)\s+/iu,'').trim();
}

function japaneseAdditionalAction(text:string){return /(?:保存して|削除(?:して|する|しろ|せよ)|消して|消去(?:して|する)|上書(?:きして|きする|して)|訂正(?:して|する)|修正(?:して|する)|変更して|編集して|実行(?:して|する)|送信(?:して|する)|メール(?:して|する)|開いて|要約して|それから|してから)/u.test(text);}

/** A short, unscoped imperative defaults to this local app's Memory. Any
 * reference to another scope or another operation stays on the planner path. */
export function shortLocalSearch(question:string,scoped=false){
 if(scoped)return null;
 const found=/^([\p{L}\p{N}\p{M} _.-]{2,80}?)を(?:探して|検索して)(?:ください|下さい)?[。！!]*$/u.exec(question.trim());
 if(!found)return null;
 const query=found[1].trim();
 if(query.length<2||/(?:これ|それ|あれ|この|その|あの|会話|チャット|さっき|先ほど|前回|ウェブ|ネット|インターネット|オンライン|添付|ファイルから|保存|削除|編集|変更|訂正|修正|実行|送信|メール|検索|探して|開いて|要約|して|ください|それから|\b(?:web|online|internet|search|delete|save|edit|open|read|summarize)\b)/iu.test(query))return null;
 return {action:'search' as const,query,target:'knowledge' as const};
}

/** Only an imperative search that names saved Memory and a concrete topic is
 * deterministic. Questions, writes, attachments and vague searches keep their
 * existing routes so this optimization cannot guess the user's source. */
export function explicitSavedKnowledgeSearch(question:string,currentInputs=false){
 const text=question.trim();if(currentInputs||text.length>300||requestNamesEarlierDialogue(text))return null;
 const english=/^(?:please\s+)?(?:find|search|look\s+(?:for|up))\s+(?:(?:for|in|through)\s+)?(?:(?:my|saved|stored)\s+)?(?:notes?|files?|documents?|records?)\s+(?:about|on|for|containing)\s+(.+?)[?.!]*$/iu;
 const englishReverse=/^(?:please\s+)?(?:find|search|look\s+(?:for|up))\s+(?:for\s+)?(.{2,140}?)\s+in\s+(?:(?:my|saved|stored)\s+)?(?:notes?|files?|documents?|records?)[?.!]*$/iu;
 const japanese=/(?:^|\s)(.{2,120}?)(?:について|に関する)\s*(?:(?:保存した|保存済み|自分の|私の)\s*)?(?:メモ|ノート|ファイル|文書)(?:を)?(?:探して|検索して|検索|見つけて)[。！？?！]*$/u;
 const japaneseReverse=/^(?:(?:保存した|保存済み|自分の|私の)\s*)?(?:メモ|ノート|ファイル|文書)(?:から|で)\s*(.{2,120}?)(?:を)?(?:探して|検索して|見つけて)[。！？?！]*$/u;
 const japanesePossessive=/^(?:保存した|保存済みの|自分の|私の)(.{2,120}?)の(?:メモ|ノート|ファイル|文書)(?:を)?(?:探して|検索して|見つけて)(?:ください|下さい)?[。！？?!]*$/u;
 const named=japanesePossessive.exec(text);if(named&&(/[\r\n\0,、;；。！？?!]/u.test(named[1])||japaneseAdditionalAction(named[1])||/(?:検索して|探して)/u.test(named[1])||/^(?:これ|それ|あれ|この|その|あの)$/u.test(named[1])))return null;
 const found=english.exec(text)??englishReverse.exec(text)??japanese.exec(text)??japaneseReverse.exec(text)??named;if(!found)return null;
 const query=savedSubjectQuery(found[1]);
 if(query.length<2||query.length>140||/[\r\n\0]/u.test(query)||/\s+(?:and|then)\s+(?:summari[sz]e|open|read|answer|explain|tell|show|compare|list|edit|delete|save|write)\b/iu.test(query))return null;
 if(japaneseAdditionalAction(query))return null;
 return {action:'search' as const,query,target:'knowledge' as const};
}

/** An exact saved-file open/read command can go straight to the read-only
 * Memory path. Keep questions and compound requests on the planner route. */
export function explicitSavedKnowledgeOpen(question:string,currentInputs=false){
 const text=question.trim();if(currentInputs||text.length>300||requestNamesEarlierDialogue(text))return null;
 const english=/^(?:please\s+)?(?:open|read|show)\s+(?:(?:my|saved|stored)\s+)?(?:the\s+)?(?:(?:saved|stored)\s+)?(?:notes?|files?|documents?|records?)\s+(?:about|on|for|named|titled)\s+(.+?)[?.!]*$/iu;
 const japanese=/(?:^|\s)(.{2,120}?)(?:について|に関する)\s*(?:(?:保存した|保存済み|自分の|私の)\s*)?(?:メモ|ノート|ファイル|文書)(?:を)?(?:開いて|読んで|表示して)[。！？?！]*$/u;
 const japaneseReverse=/^(?:(?:保存した|保存済み|自分の|私の)\s*)?(?:メモ|ノート|ファイル|文書)(?:から|で|について)?\s*(.{2,120}?)(?:を)?(?:開いて|読んで|表示して)[。！？?！]*$/u;
 const found=english.exec(text)??japanese.exec(text)??japaneseReverse.exec(text);if(!found)return null;
 const query=savedSubjectQuery(found[1]);
 if(query.length<2||query.length>140||/[\r\n\0?？]/u.test(query)||/\s+(?:and|then)\s+(?:summari[sz]e|open|read|answer|explain|tell|show|compare|list|edit|delete|save|write)\b/iu.test(query))return null;
 return {action:'read' as const,query,target:'knowledge' as const};
}

/** A single summary command naming saved Memory needs retrieval and generation,
 * not dialogue planning. The descriptor selects evidence; the full user request
 * still reaches the grounded summarizer. No write or implicit file selection. */
export function explicitSavedKnowledgeSummary(question:string,currentInputs=false){
 const text=question.trim();if(currentInputs||text.length>500||/[\r\n\0;；]/u.test(text)||requestNamesEarlierDialogue(text))return null;
 const englishNamed=/^(?:(?:please|can you|could you|would you)\s+)?(?:(?:briefly|concisely)\s+)?summari[sz]e\s+(?:(?:my|the)\s+)?(?:saved|stored)\s+(.{2,120}?)\s+(?:notes?|files?|documents?|records?)(?:\s+(?:briefly|concisely))?[.!?]*$/iu;
 const englishAbout=/^(?:(?:please|can you|could you|would you)\s+)?(?:(?:briefly|concisely)\s+)?summari[sz]e\s+(?:(?:my|the)\s+)?(?:saved|stored)\s+(?:notes?|files?|documents?|records?)\s+(?:about|on|for|named|titled)\s+(.{2,120}?)(?:\s+(?:briefly|concisely))?[.!?]*$/iu;
 const japanese=/^(?:保存した|保存済みの?|私の|自分の)(.{2,120}?)(?:についての|に関する|の)?(?:メモ|ノート|ファイル|文書)(?:を)?(?:短く|簡潔に|手短に)?(?:要約して|まとめて)(?:ください)?[。！？?!]*$/u;
 const found=englishNamed.exec(text)??englishAbout.exec(text)??japanese.exec(text);if(!found)return null;
 const query=savedSubjectQuery(found[1]);
 if(query.length<2||query.length>140||/[?？。.!！,、]/u.test(query)||/\b(?:and|then|also|send|email|upload|download|install|call)\b|(?:して|ください)/iu.test(query)||/^(?:これ|それ|あれ|この|その|あの|今の)$|^(?:this|that|these|those|it|them|current)\b/iu.test(query)||/\b(?:save|store|delete|remove|edit|update|rewrite|translate|execute|run|search|find|open|read|compare|schedule|notify|tools?|mcp)\b|(?:保存して|削除|上書|訂正|修正|実行|検索|比較|翻訳|ツール)/iu.test(query))return null;
 return {action:'summary' as const,query,target:'knowledge' as const};
}

/** An explicit correction nominates a saved subject, not replacement bytes or
 * permission to save. Discovery/choice and canonical validation own its target. */
export function explicitSavedKnowledgeCorrection(question:string,currentInputs=false){
 const command=unquotedCorrectionText(question);
 if(currentInputs||requestNamesEarlierDialogue(command)||namesDeicticFile(command))return null;
 const parsed=namedCorrectionClause(question);return parsed?{action:'edit' as const,query:parsed.query,target:'path' as const}:null;
}

// A question explicitly anchored to saved knowledge needs only the read-only
// answer path. This narrow route is independent of the selected text engine:
// small models need not choose between unrelated dialogue and write actions.
// The user's full words remain the retrieval query and the grounded answer
// still needs a current source citation. Ambiguous requests keep the planner.
export function explicitSavedKnowledgeQuestion(question:string,currentInputs=false,workingFile=false){
 const text=question.trim();
 const savedSubject=namedSavedSubject(text)||namedEnglishSavedSubject(text)||namedJapaneseSavedSubject(text);
 if(currentInputs||workingFile&&(!(namesExplicitSavedKnowledge(text)||savedSubject)||namesDeicticFile(text))||text.length>500||requestNamesEarlierDialogue(text))return null;
 // Do not turn a multi-action request into an answer while silently dropping
 // a requested write or external action. The normal planner must handle it.
 if(/\b(?:delete|remove|erase|edit|update|change|rewrite|save|store|create|send|email|upload|download|execute|run|schedule|notify)\b|(?:削除|消して|消去|編集|変更|訂正|修正|書き換|保存して|記録して|作成して|送信|実行して|通知して)/iu.test(text))return null;
 const englishQuestion=/\b(?:what|when|where|who|which|how\s+(?:many|much))\b/i;
 const japaneseQuestion=/(?:何|いつ|どこ|誰|どれ|いくつ|何時|何日|何件|何について)/u;
 if((namesSavedKnowledge(text)||savedSubject)&&(englishQuestion.test(text)||japaneseQuestion.test(text))&&/[?？。.]\s*$|\b(?:recorded|written|saved|stored)\s*$|(?:ですか|ますか)\s*$/iu.test(text))return {action:'answer' as const,query:savedKnowledgeSearchQuery(text),target:'knowledge' as const};
 return null;
}

/** Personal factual questions should retrieve from local Memory before asking
 * a model to plan a tool call. This is intentionally limited to first-person
 * subjects and factual question forms; generic conversation, dialogue recall,
 * attachments, open files and compound operations keep their normal routes. */
export function implicitPersonalKnowledgeQuestion(question:string,currentInputs=false,workingFile=false){
 const text=question.trim();
 if(currentInputs||workingFile||!text||text.length>300||requestNamesEarlierDialogue(text)||/[\r\n;]/u.test(text))return null;
 if(/\b(?:delete|remove|erase|edit|update|change|replace|rewrite|save|store|create|send|email|upload|download|execute|run|schedule|notify|compare|calculate)\b|(?:削除|消して|消去|編集|変更|訂正|修正|書き換|置き換|保存して|記録して|作成して|送信|実行して|通知して|比較して|計算して)/iu.test(text))return null;
 const english=/\bmy\s+(?:(?:saved|stored|usual|planned|upcoming|last)\s+)?[\p{L}\p{N}-]+(?:\s+[\p{L}\p{N}-]+){0,5}\b/iu.test(text)
  &&/\b(?:what|when|where|who|which|how\s+(?:many|much)|is|are|was|were|did|does|do)\b|[?]$/iu.test(text);
 const japanese=/(?:私|自分)の[\p{L}\p{N}\p{M}・ー]{1,24}(?:[\p{L}\p{N}\p{M}・ー]{0,24})?(?:は|が|について)?[^。！？!?]{0,60}(?:何|いつ|どこ|誰|どれ|いくつ|何時|何日|何件|ですか|ますか|でしょう|？|\?)/u.test(text);
 return english||japanese?{action:'answer' as const,query:text,target:'knowledge' as const}:null;
}
/** A question that explicitly names the already opened file has one safe
 * evidence scope. Resolve it before Decision/Text planning so unrelated chat
 * history cannot redirect a small model to a recall action. */
export function explicitWorkingFileQuestion(question:string,hasWorkingFile:boolean,hasOtherInput=false){
 const text=question.trim();
 if(!hasWorkingFile||hasOtherInput||!text||text.length>500||requestNamesEarlierDialogue(text)||requestsCrossSource(text)||!requestNamesWorkingFile(text))return null;
 if(namesExplicitSavedKnowledge(text)||namedSavedSubject(text))return null;
 if(explicitQuoteRequest(text))return {action:'answer' as const,query:text,target:'file' as const};
 const asks=/\b(?:what|when|where|who|which|why|how|is|are|does|do|did|can|could|would)\b/iu.test(text)||/[?？]/u.test(text)||/(?:何|いつ|どこ|誰|どれ|なぜ|どう|いくつ|何時|何日|ですか|ますか)/u.test(text);
 // Only a complete, read-only command about this file. Mixed operations
 // remain with the planner and never acquire a new write capability here.
 const answerCommand=(/^(?:この|現在の)(?:入力)?ファイルに(?:書かれた|書かれている)[\p{L}\p{N}と・ー]{1,80}を(?:日本語で)?(?:答えて|教えて)(?:ください)?[。.!！]?$/u.test(text)
  ||/^(?:この|現在の)(?:入力)?ファイルの[\p{L}\p{N}と・ー]{1,60}を(?:日本語で)?教えて(?:ください)?[。.!！]?$/u.test(text))
  &&!/(?:保存|削除|変更|修正|訂正|送信|送って|メール|実行|検索|比較|翻訳|編集|追加|作成|書き換|それから|してから)/u.test(text);
 if(!asks&&!answerCommand)return null;
 return {action:'answer' as const,query:text,target:'file' as const};
}
/** A single summary of the opened file is read-only; the model still writes the
 * answer, and the normal source/revision checks remain authoritative. */
export function explicitWorkingFileSummary(question:string,hasWorkingFile:boolean,hasOtherInput=false){
 const text=question.trim();if(!hasWorkingFile||hasOtherInput||!text||text.length>500||requestNamesEarlierDialogue(text))return null;
 const japanese=/^(?:この|現在の|今開いている)(?:ファイル|メモ|ノート|文書|資料)(?:を|について)(?:一文で|1文で)?(?:短く|簡潔に|手短に)?(?:要約して|まとめて)(?:ください|下さい)?[。.!！]?$/u;
 const english=/^(?:(?:please|can you|could you|would you)\s+)?(?:(?:briefly|concisely)\s+)?summari[sz]e\s+(?:this|the current|the open|the opened)\s+(?:file|note|document|memo)(?:\s+(?:briefly|concisely))?[.!?]?$/iu;
 return japanese.test(text)||english.test(text)?{action:'summary' as const,query:text,target:'file' as const}:null;
}
/** A question about the sole cited source of the immediate answer has a
 * read-only target even when the user has not opened/pinned that file. */
export function explicitCurrentSourceQuestion(question:string,prior:Dialogue,hasInputs=false){
 const text=question.trim();
 if(hasInputs||prior.currentFile||!namesDeicticFile(text)||/["“”「」『』`]/u.test(text)||/(?:^|\s)'[^']+'(?:\s|[?.!]|$)/u.test(text)||/\b(?:other|another|all|files|notes|documents|edit|delete|save|write|replace|change|summari[sz]e|translate|execute|run|search|compare)\b|(?:他の|別の|複数|全部|すべて|全て|削除|保存|変更|訂正|修正|直して|要約|翻訳|実行|検索|比較)/iu.test(text))return null;
 const request=explicitWorkingFileQuestion(text,true);if(!request)return null;
 let result;try{result=currentDialogueResult(prior);}catch{return null;}if(!result)return null;
 const following=prior.turns.slice(result.turnIndex+1);
 if(following.some(turn=>turn.user.trim()!==text||turn.answer?.trim()||!['Invalid model action','Stopped','Model not prepared','Source changed · retry'].includes(turn.status??'')))return null;
 const refs=result.refs.filter(ref=>ref.groundingEligible!==false),pins=new Map(refs.map(ref=>[ref.noteId+':'+ref.revision,{noteId:ref.noteId,revision:ref.revision}]));
 if(pins.size!==1)return null;const file=[...pins.values()][0];
 if(!file.noteId||!Number.isSafeInteger(file.revision)||file.revision<1)return null;
 return {request,file};
}

/** A short follow-up about what to bring to a just-answered location may
 * use the same pinned source. This is read-only and deliberately narrow. */
export function explicitPinnedPlaceFollowup(question:string,prior:Dialogue,hasInputs=false){
 const text=question.trim(),pin=prior.currentFile;
 if(hasInputs||!pin||!/^そこ(?:へ|に)(?:持っていく|持参する)(?:もの|物|荷物)は[？?]$/u.test(text))return null;
 let result;try{result=currentDialogueResult(prior);}catch{return null;}
 if(!result||!/(?:場所|どこ)/u.test(prior.turns[result.turnIndex]?.user??''))return null;
 const following=prior.turns.slice(result.turnIndex+1);
 if(following.some(turn=>turn.user.trim()!==text||turn.answer?.trim()||!['Invalid model action','Stopped','Model not prepared','Source changed · retry'].includes(turn.status??'')))return null;
 const refs=result.refs.filter(ref=>ref.groundingEligible!==false);
 if(!refs.length||refs.some(ref=>ref.noteId!==pin.noteId||ref.revision!==pin.revision))return null;
 return {action:'answer' as const,query:text,target:'file' as const};
}

/** A single explicit correction uses the user's already opened file. This only
 * selects a proposal route; it cannot choose replacement bytes or commit them. */
export function explicitWorkingFileCorrection(question:string,hasWorkingFile:boolean,hasOtherInput=false){
 const text=question.trim();
 if(!hasOtherInput&&!namedCorrectionClause(text)&&explicitLiteralReplacement(text))return {action:'edit' as const,query:question,target:'file' as const};
 if(!hasWorkingFile||hasOtherInput||!text||text.length>500||/[\r\n;；?？]/u.test(text)||requestNamesEarlierDialogue(text)||namesExplicitSavedKnowledge(text)||namedSavedSubject(text))return null;
 if(/\b(?:another|other|different|all)\b|\b(?:files|notes|documents)\b|(?:別の|他の|すべての|全ての)/iu.test(text)||(text.match(/直して|変更して|訂正して|修正して|変えて/gu)?.length??0)>1)return null;
 if(/\b(?:and|then|answer|reply|response|message|timer|alarm|schedule|notification|settings|model|theme|download)\b|(?:回答|返答|応答|発言|メッセージ|タイマー|通知|設定|モデル|テーマ|それから)/iu.test(text)||/[\w.-]+\.(?:md|txt|json)\b|[\\/]/iu.test(text))return null;
 const english=/^(?:(?:in|within)\s+(?:this|the\s+current)\s+(?:file|note|document)[,\s]+)?(?:please\s+)?(?:change|correct|update|set|replace)\s+[^.!?]{1,180}\s+(?:to|with)\s+[^.!?]{1,180}[.!]?$/iu.test(text);
 const preserve=/^([\p{L}\p{N}・ー]{1,32})(?:は|を)(?:変えないで|変更しないで|そのままにして)(?:ください|下さい)?[。！!]?$/u;
 const clauses=text.split('。');const rest=clauses.slice(1).filter(Boolean);
 const safePreserve=rest.length===0||rest.length===1&&preserve.test(rest[0])&&!/(?:削除|保存|送信|実行|検索|追加|作成|上書き)/u.test(rest[0]);
 const japanese=safePreserve&&/^[^。！？!?]{1,160}を[^。！？!?]{1,160}に(?:直して|変更して|訂正して|修正して|変えて)(?:ください|下さい)?[！!]?$/u.test(clauses[0]);
 return english||japanese?{action:'edit' as const,query:question,target:'file' as const}:null;
}
/** A supplied statement plus a separate, literal note command needs no model
 * rewrite. This only opens review; ambiguous references/operations keep planning. */
export function explicitNewTextCapture(question:string,scoped=false){
 if(scoped||question.length>30050||requestNamesEarlierDialogue(question))return null;
 const english=/^remember:\s*([\s\S]+?)\s*$/iu.exec(question.trim());
 if(english){const body=english[1];return body.length<=30000?{action:'capture' as const,query:'',body}:null;}
 const found=/^([\s\S]+[。.!！])\s*(?:メモして|記録して)(?:ください)?[。.!！]?$/u.exec(question.trim());
 if(!found)return null;const body=found[1];
 if(body.length>30000||/(?:これ|それ|この|その|あの|上記|前述|ファイル|添付|回答|返答|ツール|実行|計算|検索|要約|翻訳|修正|直して|削除|置き換|まとめて|調べて|取得|して|ください|教えて|答えて|説明|見せて|表示|作って|作成|比較|探して|読んで|開いて|[?？]|```)|\b(?:explain|calculate|search|summari[sz]e|translate|rewrite|run|execute|open|read|show|compare|create)\b/iu.test(body))return null;
 return {action:'capture' as const,query:'',body};
}

/** An unambiguous request to copy the displayed answer needs no model call. */
export function explicitCurrentAnswerCapture(question:string,scoped=false){
 if(scoped)return null;
 const text=question.trim();
 const japanese=/^(?:今の|この|直前の)(?:回答|返答|答え)を(?:メモに|ノートに)?保存して(?:ください|下さい)?[。！!]?$/u;
 const english=/^save (?:this|the current|the last) (?:answer|response)(?: as a note| to (?:a |my )?notes?)?[.!]?$/iu;
 return japanese.test(text)||english.test(text)?{action:'capture' as const,query:'',target:'current' as const}:null;
}

/** Select one submitted turn's scope before model planning. */
export function resolveSubmittedTurnIntent<LiteralRequest>(input:{
 question:string;
 literalRequest:LiteralRequest|null;
 hasAttachments:boolean;
 hasCurrentInputReadings:boolean;
 prior:Dialogue;
 attachments:{name:string;kind:string;status:string}[];
}){
 const {question,hasAttachments,hasCurrentInputReadings,prior,attachments}=input;
 // A generic literal parser can mistake the first verb in a multi-step agent
 // request for its entire intent. Keep the full request for the tool planner.
 const literalRequest=requestsLocalSearchReadAnswer(question)||(input.literalRequest as {action?:string}|null)?.action==='search'&&requestsCompoundSearchTask(question)?null:input.literalRequest;
 const socialAfterClarification=!literalRequest&&hasPendingSavedSearch(prior,hasAttachments||hasCurrentInputReadings)&&socialReply(question.trim());
 const previousAnswer=previousAssistantAnswer(question,prior,hasAttachments||hasCurrentInputReadings);
 const previousUtterance=!literalRequest?previousUserUtterance(question,prior,hasAttachments||hasCurrentInputReadings):null;
 const operationContext=literalRequest?null:earlierOperationContext(prior,question,hasAttachments||hasCurrentInputReadings);
 const noteCapture=literalRequest?null:explicitNewTextCapture(question,hasAttachments||hasCurrentInputReadings);
 const currentCapture=literalRequest?null:explicitCurrentAnswerCapture(question,hasAttachments||hasCurrentInputReadings);
 const directSavedSearch=explicitSavedKnowledgeSearch(question,hasAttachments||hasCurrentInputReadings)??shortLocalSearch(question,hasAttachments||hasCurrentInputReadings||!!prior.currentFile),directSavedOpen=explicitSavedKnowledgeOpen(question,hasAttachments||hasCurrentInputReadings);
 const explicitSavedRequest=directSavedSearch??directSavedOpen??(literalRequest?null:explicitSavedKnowledgeSummary(question,hasAttachments||hasCurrentInputReadings)??explicitSavedKnowledgeQuestion(question,hasAttachments,!!prior.currentFile)??implicitPersonalKnowledgeQuestion(question,hasAttachments||hasCurrentInputReadings,!!prior.currentFile));
 const source=literalRequest?null:explicitCurrentSourceQuestion(question,prior,hasAttachments||hasCurrentInputReadings),sourceFile=source?.file;
 const explicitFileQuestion=literalRequest?null:explicitWorkingFileSummary(question,!!prior.currentFile,hasAttachments||hasCurrentInputReadings)??explicitWorkingFileQuestion(question,!!prior.currentFile,hasAttachments||hasCurrentInputReadings)??explicitPinnedPlaceFollowup(question,prior,hasAttachments||hasCurrentInputReadings)??source?.request??null;
 const fileCorrection=literalRequest?null:explicitWorkingFileCorrection(question,!!prior.currentFile,hasAttachments||hasCurrentInputReadings);
 const namedCorrection=literalRequest?null:explicitSavedKnowledgeCorrection(question,hasAttachments||hasCurrentInputReadings);
 const inputQuestion=literalRequest?null:explicitInputQuestion(question,hasCurrentInputReadings);
 const answerRewrite=!literalRequest||(literalRequest as {action?:string}).action==='summary'?explicitCurrentAnswerRewrite(question):null;
 const priorContext:DialogueContext=socialAfterClarification?{summary:'',recent:[prior.turns.at(-1)!],refs:[],turnCount:1}:noteCapture||currentCapture||explicitSavedRequest||explicitFileQuestion||fileCorrection||inputQuestion||answerRewrite?independentDialogueContext():independentSavedKnowledgeContext(question,hasAttachments||hasCurrentInputReadings)??dialogueContext(prior,question);
 const contextIndependent=!operationContext&&!literalRequest&&!inputQuestion&&!explicitSavedRequest&&!explicitFileQuestion&&!fileCorrection&&!answerRewrite&&!noteCapture&&!currentCapture?contextIndependentConversation(question,attachments,priorContext):null;
 // All unmatched inputs share the route coordinator's explicit null sentinel.
 // Optional chaining otherwise produces undefined, which is not a selected route.
 const request=(socialAfterClarification?{action:'chat',query:''}:null)??(previousUtterance?{action:'chat',query:question}:null)??noteCapture??currentCapture??answerRewrite??(operationContext?{action:'chat',query:question}:null)??namedCorrection??fileCorrection??(explicitSavedRequest as LiteralRequest)??(scopeLiteralRequest(literalRequest as {action:string;query:string}|null,hasCurrentInputReadings) as LiteralRequest)??(explicitFileQuestion as LiteralRequest)??inputQuestion??contextIndependent?.request??null;
 const context=socialAfterClarification?priorContext:previousUtterance??operationContext??contextIndependent?.context??priorContext;
 return {literalRequest,explicitSavedRequest,explicitFileQuestion,namedCorrection,sourceFile,inputQuestion,priorContext,contextIndependent,previousAnswer,request,context};
}
export type TurnSelection<Request>={request:Request|null;reason:string};
export type TurnRoute<Request>=
 |{request:Request;source:'explicit'}
 |{request:Request;source:'decision';reason:string}
 |{request:Request;source:'planner';decisionReason?:string}
 |{request:null;source:'none';decisionReason?:string};

export async function resolveTurnRoute<Request>(input:{
 current:Request|null|undefined;
 question:string;
 select?:()=>Promise<TurnSelection<Request>>;
 plan?:()=>Promise<Request>;
 prepareContinuation?:(source:'decision'|'planner')=>Promise<void>;
 check:()=>void;
}):Promise<TurnRoute<Request>>{
 input.check();
 if(input.current!=null)return {request:input.current,source:'explicit'};
 if(!input.question)return {request:null,source:'none'};
 let decisionReason:string|undefined;
 if(input.select){
  const selected=await input.select();input.check();decisionReason=selected.reason;
  if(selected.request!==null){if(input.prepareContinuation){await input.prepareContinuation('decision');input.check();}return {request:selected.request,source:'decision',reason:selected.reason};}
 }
 if(!input.plan)return {request:null,source:'none',...(decisionReason?{decisionReason}:{})};
 if(input.prepareContinuation){await input.prepareContinuation('planner');input.check();}
 const request=await input.plan();input.check();return {request,source:'planner',...(decisionReason?{decisionReason}:{})};
}

/** Apply the user-input/file boundaries to a resolved intent before dispatch. */
export function scopeResolvedTurnRequest<Request extends {action:string;query:string;target?:string;historyIndex?:number|null}>(input:{
 request:Request|undefined;
 question:string;
 literal:boolean;
 literalAction?:string;
 inputs:CurrentInputRef[];
 currentFile?:WorkingFile;
 hasCustomToolReply?:boolean;
 }):{request:Request|undefined;inputs:CurrentInputRef[];fileBinding:{request:Request;binding:'explicit'|'default-working-file'|undefined}|undefined}{
 let {request}=input;
 const inputs=['read','search'].includes(input.literalAction??'')?[]:input.inputs;
 const workingLiteral=request?.action==='edit'&&!namedCorrectionClause(input.question)&&explicitLiteralReplacement(input.question);
 const saved=!input.literal&&!workingLiteral&&independentSavedKnowledgeContext(input.question,inputs.length>0);
 if(saved&&request?.target==='file')throw Error('Saved content scope · choose an exact saved file');
 const currentFile=saved?undefined:input.currentFile;
 if(request&&!input.literal&&!inputs.length)request=bindExplicitCurrentFileQuestion(request,input.question,currentFile);
 const crossSource=inputs.length>0&&requestsCrossSource(input.question);
 if(request?.target&&['file','path','knowledge'].includes(request.target)&&inputs.length&&!crossSource)throw Error('Choose the opened file or current attachments');
 if(request&&inputs.length)request=routeInputRequest(request,inputs,input.literal,input.question);
 if(request)request=bindCurrentInputRequest(request,inputs.length>0,input.question);
 let fileBinding:{request:Request;binding:'explicit'|'default-working-file'|undefined}|undefined;
 if(request){fileBinding=bindWorkingFileRequest(request,input.hasCustomToolReply?undefined:currentFile,inputs.length>0);request=fileBinding.request;}
 return {request,inputs,fileBinding};
}
