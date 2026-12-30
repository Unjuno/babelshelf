import {englishOneSentenceFormat} from './reply-style.ts';

export function requestNamesWorkingFile(question:string){
 return /\b(?:(?:in|from|about|within|inside|on)\s+)?(?:(?:this|that|the|current|currently\s+open(?:ed)?(?:\s+[\w-]+){0,2}|open(?:ed)?)\s+)?(?:(?:input|attached)\s+)?(?:file|note|document|memo)\b/i.test(question)
  ||/(?:この|その|当該|今(?:開いている)?|現在の|開いた)?(?:(?:入力|添付)(?:した|された)?)?(?:ファイル|メモ|ノート|文書|資料)(?:の|に|で|から|について|を|内|中)/.test(question)
  ||/(?:这(?:个|份|篇)?(?:文件|文档|笔记)|(?:文件|文档|笔记)(?:中|里|内))/.test(question)
  ||/\b(?:en|dentro de|sobre|desde)\s+(?:(?:este|esta|ese|esa|el|la|actual)\s+)?(?:archivo|documento|nota)\b/i.test(question)
  ||/\b(?:dans|sur|depuis)\s+(?:(?:ce|cette|le|la)\s+)?(?:fichier|document|note)\b/i.test(question)
  ||/\b(?:aus|über)\s+(?:(?:dieser|diese|dieses|der|die|das|aktuellen)\s+)?(?:datei|dokument|notiz)\b/i.test(question);
}
export function requestNamesEarlierDialogue(question:string){
 // Bare "before" also describes dates and arithmetic; it must not redirect a saved-note question to dialogue history.
 return /\b(?:earlier|previous(?:ly)?|last time|past conversation|conversation history|earlier message|previous message|what did (?:i|we|you) (?:say|ask|tell|decide|mention)|our conversation|chat history|my first message)\b/i.test(question)
  ||/\b(?:as (?:before|above)|same (?:way|thing|format|style)|likewise)\b|(?:同じように|同様に|前と同じ|さっきと同じ)/iu.test(question)
  ||/(?:前に|以前|さっき|先ほど|前回|前の会話|過去の会話|会話履歴|前のメッセージ|以前の発言|私が(?:言った|聞いた|話した)|話した内容|決めたこと)/.test(question)
  ||/(?:之前|以前|刚才|上次|以前的对话|历史对话|之前我说|我们讨论)/.test(question);
}

/** Match one terminal reply-format clause only for classification. Keep the
 * original prompt for generation, evidence checks and stored receipts. */
export function withoutReplyFormat(question:string){
 return question.normalize('NFKC').trim()
  .replace(/(?:[.!?]\s+(?:please\s+)?(?:reply|respond|answer|give)\s+(?:(?:with|in)\s+)?(?:(?:just|only)\s+)?(?:(?:its|the|a|one)\s+)?(?:(?:short|brief|single)\s+)?(?:city\s+name|name|answer|result|value|number|city|phrase|sentence)(?:\s+only)?[.!?]?|[?。!]\s*(?:都市名|地名|名前|答え|数字|数値)(?:だけ|のみ)(?:で)?(?:答えて(?:ください|下さい)?)?[。.!?]?)$/iu,'');
}
export function isAnswerDirective(text:string){
 return /^(?:please\s+)?(?:name|identify|state|list|define|explain|describe)\s+(?:me\s+)?(?:the\s+)?[\p{L}\p{N}][\p{L}\p{N}'’ ,:-]{1,140}[.!?]?$/iu.test(text);
}
export function requestNamesAnswerSource(question:string){
 return /(?:メモ|ノート|ファイル|資料|記録|日記|予定|カレンダー|添付|画像|写真|文書|音声|動画|原文|引用|会話|さっき|先ほど|前に|以前|過去|保存した|書いた|\b(?:attached|attachments?|notes?|files?|documents?|sources?|citations?|excerpts?|records?|memor(?:y|ies)|schedules?|calendars?|images?|photos?|pictures?|recordings?|audio|videos?|previous|earlier|saved)\b|\b(?:selon|d['’]après)\s+(?:mes|les|ces|vos)?\s*(?:notes?|fichiers?|documents?|sources?)\b)/iu.test(question);
}

const plainGreetings=new Set(['hello','hi','hey','hiya','goodbye','bye','farewell','good night','see you','good morning','good afternoon','good evening','hi there','hello there','hey there','how are you','what\'s up','こんにちは','こんばんは','おはよう','おはようございます','やあ','どうも','もしもし']);
const greetingFormatPrefix=new RegExp(String.raw`^in\s+${englishOneSentenceFormat}\s*,?\s+`,'iu');
const greetingFormatSuffix=new RegExp(String.raw`\s+in\s+${englishOneSentenceFormat}[.!?\s]*$`,'iu');
export function plainConversationRoute(question:string,attachments:readonly unknown[]):{action:'chat';query:''}|null{
 if(attachments.length)return null;
 const sourceReferent=requestNamesAnswerSource(question);
 // Small text models can misroute a plainly original writing request into a
 // knowledge search. This narrow grammar contains no file or memory verbs.
 if(!sourceReferent&&/^(?:please\s+)?(?:write|compose|create|invent)\s+(?:(?:one|a|an|some|short|brief|long|detailed|original|creative|fictional|(?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)-(?:sentence|word))\s+)*(?:sentence|poem|story|joke|haiku|fictional dialogue)\b/i.test(question.trim()))return {action:'chat',query:''};
 // Match only explicit Japanese original-writing requests with no source
 // referent. A request about a note, current file or attachment still needs
 // the planner and the usual evidence boundary.
 if(!sourceReferent
  &&/(?:物語|詩|俳句|川柳|短歌|小説|ジョーク)/u.test(question)
  &&/(?:書いて|作って|創作して|考えて)(?:ください|下さい)?[。.!！?？\s]*$/u.test(question))return {action:'chat',query:''};
 // A greeting request has no knowledge target or tool action. Route it to the
 // selected model for actual generation without making a small CPU model first
 // decode an unrelated action plan. Source-dependent greetings still plan.
 const greeting=question.trim().replace(greetingFormatPrefix,'').replace(greetingFormatSuffix,'');
 if(!sourceReferent&&question.length<=80&&(
  /^(?:(?:こんにちは|おはよう(?:ございます)?|こんばんは)[。.!！\s]*)?(?:(?:短い|ひとことの|一文の)\s*)?挨拶を(?:(?:一文で|短く)\s*)?(?:返して|書いて|作って)(?:ください|下さい)?[。.!！?？\s]*$/u.test(question.trim())
  ||/^(?:please\s+)?(?:say\s+(?:hello|hi|goodbye|bye|farewell)(?:\s+(?:briefly|shortly|in\s+(?:one|a)\s+(?:short\s+)?sentence))?|(?:write|give me)\s+(?:(?:a|one)\s+)?(?:(?:short|brief|concise|one-sentence)\s+)?greeting)[.!?\s]*$/i.test(greeting)
  ||/^(?:(?:hello|hi|hey|hiya)[.!?,\s]+)?(?:please\s+)?(?:reply with|respond with)\s+(?:(?:a|one)\s+)?(?:(?:short|brief)\s+)?(?:sentence\s*:\s*)?(?:greeting|say\s+(?:hello|hi|goodbye|bye|farewell))[.!?\s]*$/i.test(question.trim())
 ))return {action:'chat',query:''};
 if(question.length>64)return null;
 const text=question.normalize('NFKC').trim().toLowerCase().replace(/[\s.,!?。！？、…]+$/gu,'').replace(/\s+/gu,' ');
 return plainGreetings.has(text)?{action:'chat',query:''}:null;
}
