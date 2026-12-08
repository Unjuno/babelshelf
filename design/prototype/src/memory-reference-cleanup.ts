import type {StateSnapshot} from './backup-contract.ts';
import type {Dialogue} from './dialogue-contract.ts';
import {validateProcessing} from './processing-history.ts';
import {TURN_ACTIVITY_PAGE_SIZE,turnActivityMetaKey,turnActivityPageKey,turnActivityIndexKey,validateTurnActivityMeta,validateTurnActivityPage,validateTurnActivityIndex,validateTurnActivityBackup,type TurnActivityMeta,type TurnActivityPage,type TurnActivityIndex} from './turn-activity-pages.ts';

const proseFields=new Set(['answer','body','content','error','excerpt','history','label','message','name','path','prompt','quote','summary','text','title','user']);

/** Find structured record links while ignoring ordinary prose that happens to match an ID. */
export function collectMemoryReferences(value:unknown,targets:Set<string>):Set<string>{
 const found=new Set<string>();
 const visit=(node:unknown,field='')=>{
  if(proseFields.has(field))return;
  if(typeof node==='string'){if(targets.has(node))found.add(node);return;}
  if(Array.isArray(node)){for(const child of node)visit(child,field);return;}
  if(node&&typeof node==='object'&&!Array.isArray(node))for(const [key,child] of Object.entries(node as Record<string,unknown>))visit(child,key);
 };
 visit(value);return found;
}

/** Remove activity records linked to permanently deleted memory, rebuilding paged indexes atomically. */
export function removeLinkedActivityEntries(rows:StateSnapshot['runs'],targets:Set<string>,settings:StateSnapshot['settings']){
 validateTurnActivityBackup(settings,rows);let removed=0;const deletedKeys=new Set<string>(),replacements=new Map<string,unknown>();
 for(const row of rows)if(row.key.startsWith('ui-v1-processing-')){validateProcessing(row.key,row.value);if(collectMemoryReferences(row.value.activity,targets).size){deletedKeys.add(row.key);removed++;}}
 const pages=new Map<string,{key:string;value:TurnActivityPage}[]>();
 for(const row of rows)if(row.value&&typeof row.value==='object'&&!Array.isArray(row.value)&&(row.value as {type?:unknown}).type==='turn-activity-page'){
  validateTurnActivityPage(row.key,row.value);const list=pages.get(row.value.turnId)??[];list.push({key:row.key,value:row.value});pages.set(row.value.turnId,list);
 }
 for(const [turnId,items] of pages){
  items.sort((a,b)=>a.value.page-b.value.page);const all=items.flatMap(item=>item.value.items),kept=all.filter(item=>!collectMemoryReferences(item,targets).size);if(kept.length===all.length)continue;removed+=all.length-kept.length;
  for(const row of rows)if(row.value&&typeof row.value==='object'&&!Array.isArray(row.value)&&(row.value as {turnId?:unknown}).turnId===turnId&&['turn-activity-meta','turn-activity-page','turn-activity-index'].includes(String((row.value as {type?:unknown}).type)))deletedKeys.add(row.key);
  if(!kept.length)continue;
  const metaKey=turnActivityMetaKey(turnId),meta:TurnActivityMeta={schema:1,type:'turn-activity-meta',turnId,count:kept.length};validateTurnActivityMeta(metaKey,meta);replacements.set(metaKey,meta);
  for(let offset=0,page=0;offset<kept.length;offset+=TURN_ACTIVITY_PAGE_SIZE,page++){
   const key=turnActivityPageKey(turnId,page),record:TurnActivityPage={schema:1,type:'turn-activity-page',turnId,page,items:kept.slice(offset,offset+TURN_ACTIVITY_PAGE_SIZE)};validateTurnActivityPage(key,record);replacements.set(key,record);
   for(const activity of record.items){const indexKey=turnActivityIndexKey(turnId,activity.id),index:TurnActivityIndex={schema:1,type:'turn-activity-index',turnId,id:activity.id,page};validateTurnActivityIndex(indexKey,index);replacements.set(indexKey,index);}
  }
 }
 const next=new Map<string,unknown>(rows.filter(row=>!deletedKeys.has(row.key)).map(row=>[row.key,row.value]));for(const [key,value] of replacements)next.set(key,value);
 return {rows:[...next].map(([key,value])=>({key,value})),removed,deletedKeys,replacements};
}

/** Strip references without changing unrelated conversation content or file-reading state. */
export function removeConversationMemoryReferences(value:Dialogue,targets:Set<string>):{dialogue:Dialogue;removed:number}{
 let removed=0,changed=false;
 const without=<T,>(items:T[]|undefined,predicate:(item:T)=>boolean):T[]|undefined=>{
  if(!items)return undefined;const kept=items.filter(item=>!predicate(item));removed+=items.length-kept.length;if(kept.length!==items.length)changed=true;return kept;
 };
 const turns=value.turns.map(turn=>{
  const before=removed;
  const refs=without(turn.refs,item=>targets.has(item.noteId)),results=without(turn.results,item=>targets.has(item.noteId)),files=without(turn.files,item=>targets.has(item.noteId));
  const attachments=turn.attachments?.flatMap(item=>{if(targets.has(item.id)||!!item.asset?.id&&targets.has(item.asset.id)){removed++;changed=true;return [];}if(item.reading?.noteId&&targets.has(item.reading.noteId)){const {reading:_removedReading,...rest}=item;removed++;changed=true;return [rest];}return [item];});
  const sourceMetadataGuards=without(turn.sourceMetadataGuards,item=>targets.has(item.noteId));
  const activity=without(turn.activity,item=>collectMemoryReferences(item,targets).size>0),toolCalls=without(turn.toolCalls,item=>collectMemoryReferences(item,targets).size>0);
  if(removed===before)return turn;
  const next={...turn,status:'Source links removed after permanent deletion'};
  if(turn.refs!==undefined)next.refs=refs;if(turn.results!==undefined)next.results=results;if(turn.files!==undefined)next.files=files;
  if(turn.attachments!==undefined)next.attachments=attachments;if(turn.sourceMetadataGuards!==undefined)next.sourceMetadataGuards=sourceMetadataGuards;
  if(turn.activity!==undefined)next.activity=activity;if(turn.toolCalls!==undefined)next.toolCalls=toolCalls;
  return next;
 });
 let currentFile=value.currentFile;
 if(currentFile&&targets.has(currentFile.noteId)){currentFile=undefined;removed++;changed=true;}
 if(!changed)return {dialogue:value,removed:0};
 const {currentFile:_oldCurrentFile,...withoutPointer}=value;
 return {dialogue:{...withoutPointer,revision:value.revision+1,turns,...(currentFile?{currentFile}:{})},removed};
}
