import type {SourceRef} from './source-reference-contract.ts';

type Excerpt=Partial<Pick<SourceRef,'noteId'|'quote'>>;
type Draft={answer:string;citations:readonly Excerpt[]};
type Assignment={index:number;noteId?:string;quote:string;value:string};
type Field={subject:string;rows:Assignment[]};

const assignment=/^(?:the\s+)?([\p{L}\p{N}][\p{L}\p{N} '-]{2,90}?)\s+(is|was)\s+([\p{L}\p{N}_-]{2,64})[.!]?$/iu;
const normalized=(quote:string)=>quote.normalize('NFKC').trim();
const escaped=(word:string)=>word.replace(/[.*+?^$()|[\]{}\\]/gu,'\\$&');
const wordStart='(?<![\\p{L}\\p{N}_-])';
const wordEnd='(?![\\p{L}\\p{N}_-])';

function asksAbout(question:string,subject:string){
 const words=subject.split(' ').filter(word=>word.length>2&&!['the','for','this','that','and'].includes(word));
 if(!words.length)return false;
 // A short question can refer to a qualified field, but an explicit different
 // qualifier must not combine separate subjects into the same disagreement.
 const head=subject.split(/\s+for\s+/u)[0];
 if(head!==subject){
  const headPattern=wordStart+escaped(head).replace(/\s+/gu,'\\s+');
  if(head.split(' ').filter(word=>word.length>2).length>=2&&new RegExp(headPattern+'(?=\\s*[?？.!]|\\s*$)','u').test(question))return true;
  if(new RegExp(headPattern+'\\s+for\\s+','u').test(question)&&!question.includes(subject.slice(head.length+5)))return false;
 }
 return words.every(word=>question.includes(word));
}

function acknowledges(answer:string,subject:string,values:Set<string>){
 // A named field or literal value is not a statement about the evidence.
 // Reject explicit denials even if the draft also contains a positive cue.
 const text=answer.replace(new RegExp(wordStart+escaped(subject)+wordEnd,'gu'),' ');
 const markers=/\b(?:conflict|contradict|disagree|inconsistent|differ)\w*\b|矛盾|食い違|異な/gu;
 const negativePrefix=/\b(?:no|not|never|without|(?:do|does|is|are|did|was|were)n['’]t)\s+(?:(?:any|a|in|at all|actually|really|necessarily)\s+){0,2}$/u;
 const negativeSuffix=/^(?:は|が|し|してい|ってい|り|ら|わ|いは|いが)?(?:ない|ありません|ません)/u;
 let found=false;
 for(const match of text.matchAll(markers)){
  const cue=match[0];
  if(negativePrefix.test(text.slice(Math.max(0,match.index-64),match.index)))return false;
  if(negativeSuffix.test(text.slice(match.index+cue.length)))return false;
  if(!values.has(cue))found=true;
 }
 return found;
}

function covers(field:Field,values:Set<string>,draft:Draft){
 const answer=normalized(draft.answer).toLocaleLowerCase();
 // A schema-complete string can stop inside the parenthetical explanation.
 // Do not accept both values plus a conflict cue inside an unfinished aside.
 let depth=0;
 for(const char of answer){
  if(char==='(')depth++;
  if(char===')'&&depth>0)depth--;
 }
 if(depth||!acknowledges(answer,field.subject,values))return false;
 for(const value of values){
  if(!new RegExp(wordStart+escaped(value)+wordEnd,'u').test(answer))return false;
  const cited=field.rows.some(row=>row.value===value&&draft.citations.some(ref=>
   ref.noteId===row.noteId&&typeof ref.quote==='string'&&normalized(ref.quote)===row.quote));
  if(!cited)return false;
 }
 return true;
}

/** Return the original positions for the first unresolved named field.
 * With no draft, identify the conflicting excerpts for review. Only complete
 * one-token assignments in distinct records qualify, never arbitrary prose. */
export function unresolvedSourceConflict(question:string,selected:readonly Excerpt[],draft?:Draft):number[]|undefined{
 const query=normalized(question).toLocaleLowerCase();
 const fields=new Map<string,Field>();
 for(const [index,ref] of selected.entries()){
  if(typeof ref.quote!=='string')continue;
  const quote=normalized(ref.quote),match=assignment.exec(quote);
  if(!match)continue;
  const subject=match[1].toLocaleLowerCase().replace(/\s+/gu,' ');
  const key=subject+'\u0000'+match[2].toLocaleLowerCase();
  const field=fields.get(key)??{subject,rows:[]};
  field.rows.push({index,noteId:ref.noteId,quote,value:match[3].toLocaleLowerCase()});
  fields.set(key,field);
 }
 for(const field of fields.values()){
  if(field.rows.length<2)continue;
  const values=new Set(field.rows.map(row=>row.value));
  if(values.size<2||new Set(field.rows.map(row=>row.noteId??row.index)).size<2)continue;
  if(!asksAbout(query,field.subject))continue;
  if(!draft||!covers(field,values,draft))return field.rows.map(row=>row.index);
 }
}
