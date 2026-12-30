import {bindSemanticHits,chunkSemanticText,rankSemanticVectors,type SemanticVectorRecord} from './semantic-search-core.ts';
import type {SemanticIndexMetadata} from './semantic-index-store.ts';
import type {MemoryPassageResult} from './memory-search-types.ts';

export type SemanticSearchSource={id:string;state:'active'|'withdrawn';revision:number;title:string;body:string;path?:string;protected?:boolean;recordType?:string};
export type SemanticVectorStore={
 replaceNote:(modelRevision:string,noteId:string,revision:number,records:readonly SemanticVectorRecord[],signal?:AbortSignal)=>Promise<number>;
 list:(modelRevision:string,signal?:AbortSignal)=>Promise<SemanticVectorRecord[]>;
 listMetadata?:(modelRevision:string,signal?:AbortSignal)=>Promise<SemanticIndexMetadata[]>;
 removeNote:(modelRevision:string,noteId:string,signal?:AbortSignal)=>Promise<number>;
 removeNotes?:(modelRevision:string,noteIds:readonly string[],signal?:AbortSignal)=>Promise<number>;
};
export type SemanticSearchOptions={modelRevision:string;store:SemanticVectorStore;embed:(texts:readonly string[],signal?:AbortSignal)=>Promise<readonly (readonly number[]|Float32Array)[]>;signal?:AbortSignal;progress?:(completed:number,total:number)=>void;batchSize?:number;maxChunks?:number};
const check=(signal?:AbortSignal)=>{if(signal?.aborted)throw Error('Stopped');};
const identity=(value:string)=>typeof value==='string'&&value.length>0&&value.length<=512&&!/[\u0000-\u001f\u007f]/.test(value);
export function isEligibleSemanticSource(source:SemanticSearchSource){return source.state==='active'&&!source.protected&&!['execution','notification'].includes(source.recordType??'')&&!/^(?:Tools|Settings|Notifications)\/|^Schedule\/Runs\//i.test(source.path??'');}
function validateOptions(options:SemanticSearchOptions){
 if(!identity(options.modelRevision)||!options.store||typeof options.store.replaceNote!=='function'||typeof options.store.list!=='function'||typeof options.store.removeNote!=='function'||typeof options.embed!=='function'||!Number.isInteger(options.batchSize??8)||(options.batchSize??8)<1||(options.batchSize??8)>64||!Number.isInteger(options.maxChunks??10000)||(options.maxChunks??10000)<1||(options.maxChunks??10000)>10000)throw Error('Invalid semantic search options');
}
function checkedVectors(values:readonly (readonly number[]|Float32Array)[],expected:number,expectedDimensions?:number){
 if(!Array.isArray(values)||values.length!==expected)throw Error('Embedding count mismatch');
 const records=values.map(vector=>{
  if((!Array.isArray(vector)&&!(vector instanceof Float32Array))||vector.length<1||vector.length>4096)throw Error('Invalid embedding vector');
  let normSq=0;
  for(let i=0;i<vector.length;i++){const value=vector[i];if(typeof value!=='number'||!Number.isFinite(value))throw Error('Invalid embedding vector');normSq+=value*value;}
  if(!(normSq>0)||!Number.isFinite(normSq))throw Error('Invalid embedding vector');
  return vector instanceof Float32Array?new Float32Array(vector):Float32Array.from(vector);
 });
 const dimensions=expectedDimensions??records[0]?.length;if(records.some(vector=>vector.length!==dimensions))throw Error('Embedding dimensions changed');
 return records;
}
function hasMatchingIndexedChunks(existing:readonly SemanticIndexMetadata[]|undefined,revision:number,chunks:readonly {start:number;end:number}[]){
 if(!existing||existing.length!==chunks.length)return false;
 const expectedKeys=new Set(chunks.map(chunk=>`${chunk.start}:${chunk.end}`));
 if(expectedKeys.size!==existing.length)return false;
 return existing.every(entry=>entry.revision===revision&&expectedKeys.delete(`${entry.start}:${entry.end}`));
}

function sourceChunks({id,revision,title,path,body}:SemanticSearchSource){
 return chunkSemanticText({id,revision,title,path,body});
}

function groupMetadata(previous:readonly SemanticIndexMetadata[]){
 const existingByNote=new Map<string,SemanticIndexMetadata[]>();
 for(const entry of previous){const list=existingByNote.get(entry.noteId);if(list)list.push(entry);else existingByNote.set(entry.noteId,[entry]);}
 return existingByNote;
}

// Status and incremental indexing must agree even when a current revision
// has only some of its expected passages. Never load vectors for this probe.
export function semanticIndexStatus(sources:readonly SemanticSearchSource[],records:readonly SemanticIndexMetadata[]){
 if(!records.length)return {sources:0,chunks:0,needsUpdate:false};
 const remaining=groupMetadata(records);
 let indexed=0,chunks=0,needsUpdate=false;
 for(const source of sources){
  if(!isEligibleSemanticSource(source))continue;
  const entries=remaining.get(source.id);
  if(!entries){
   if(source.body.trim())needsUpdate=true;
   continue;
  }
  remaining.delete(source.id);
  if(!hasMatchingIndexedChunks(entries,source.revision,sourceChunks(source))){
   needsUpdate=true;
   continue;
  }
  indexed++;
  chunks+=entries.length;
 }
 return {sources:indexed,chunks,needsUpdate:needsUpdate||remaining.size>0};
}

/** Build revision-pinned derived vectors without writing to or revising canonical Memory. */
export async function indexSemanticSources(sources:readonly SemanticSearchSource[],options:SemanticSearchOptions){
 validateOptions(options);if(!Array.isArray(sources))throw Error('Invalid semantic sources');check(options.signal);
 const current=new Map<string,SemanticSearchSource>();
 for(const source of sources){if(!source||!identity(source.id)||!Number.isSafeInteger(source.revision)||source.revision<1||typeof source.title!=='string'||typeof source.body!=='string'||current.has(source.id))throw Error('Invalid semantic source');current.set(source.id,source);}
 const planned=[...current.values()].filter(isEligibleSemanticSource)
  .map(source=>({source,chunks:sourceChunks(source)}))
  .filter(item=>item.chunks.length>0);
 const total=planned.reduce((count,item)=>count+item.chunks.length,0);if(total>(options.maxChunks??10000))throw Error('Semantic indexing work limit reached');
 const previous:SemanticIndexMetadata[]=options.store.listMetadata?await options.store.listMetadata(options.modelRevision,options.signal):(await options.store.list(options.modelRevision,options.signal)).map(({noteId,revision,start,end})=>({noteId,revision,start,end}));
 check(options.signal);
 const existingByNote=groupMetadata(previous);
 let completed=0,expectedDimensions:number|undefined;
 options.progress?.(completed,total);
 for(const {source,chunks} of planned){
  check(options.signal);
  if(hasMatchingIndexedChunks(existingByNote.get(source.id),source.revision,chunks)){
   completed+=chunks.length;options.progress?.(completed,total);continue;
  }
  const records:SemanticVectorRecord[]=[];
  for(let offset=0;offset<chunks.length;offset+=options.batchSize??8){
   check(options.signal);const batch=chunks.slice(offset,offset+(options.batchSize??8)),vectors=checkedVectors(await options.embed(batch.map(chunk=>chunk.text),options.signal),batch.length,expectedDimensions);check(options.signal);
   expectedDimensions??=vectors[0]?.length;
   for(let i=0;i<batch.length;i++){const chunk=batch[i];records.push({modelRevision:options.modelRevision,noteId:source.id,revision:source.revision,start:chunk.start,end:chunk.end,vector:vectors[i]});}
   completed+=batch.length;options.progress?.(completed,total);
  }
  // Replace only after the complete note has embedded successfully. A failed
  // or interrupted note keeps its previous derived index intact.
  await options.store.replaceNote(options.modelRevision,source.id,source.revision,records,options.signal);check(options.signal);
 }
 const indexedIds=new Set(planned.map(({source})=>source.id));
 // Derived vectors for empty/withdrawn/protected/system/deleted sources are removed;
 // no canonical note or revision is touched.
 const staleIds=[...existingByNote.keys()].filter(id=>!indexedIds.has(id));
 if(staleIds.length){
  check(options.signal);
  if(options.store.removeNotes)await options.store.removeNotes(options.modelRevision,staleIds,options.signal);
  else for(const id of staleIds){check(options.signal);await options.store.removeNote(options.modelRevision,id,options.signal);}
 }
 return {sources:planned.length,chunks:total,modelRevision:options.modelRevision};
}

/** Query vectors are generated by the selected local adapter; hits are rebound to live canonical notes. */
export async function searchSemanticSources(query:string,readCurrentSources:()=>Promise<readonly SemanticSearchSource[]>,options:SemanticSearchOptions,{limit=12,sourceFilter,onIndexState}:{limit?:number;sourceFilter?:(source:SemanticSearchSource)=>boolean;onIndexState?:(state:'empty'|'stale'|'current')=>void}={}):Promise<MemoryPassageResult[]>{
 validateOptions(options);if(typeof query!=='string'||!query.trim()||query.length>4096||typeof readCurrentSources!=='function'||!Number.isInteger(limit)||limit<1||limit>20)throw Error('Invalid semantic search query');check(options.signal);
 const records=await options.store.list(options.modelRevision,options.signal);check(options.signal);if(records.length===0){onIndexState?.('empty');return [];}
 const vectors=checkedVectors(await options.embed([query.trim()],options.signal),1);check(options.signal);
 const sources=await readCurrentSources();check(options.signal);if(!Array.isArray(sources))throw Error('Invalid semantic search sources');
 if(onIndexState)onIndexState(semanticIndexStatus(sources,records).needsUpdate?'stale':'current');
 const scoped=sources.filter(source=>isEligibleSemanticSource(source)&&(!sourceFilter||sourceFilter(source))),revisions=new Map(scoped.map(source=>[source.id,source.revision]));
 const hits=rankSemanticVectors(vectors[0],records.filter(record=>revisions.get(record.noteId)===record.revision),options.modelRevision,{limit});
 const current=scoped.map(source=>({id:source.id,state:source.state,path:source.path,revisions:[{version:source.revision,title:source.title,body:source.body}]}));
 return bindSemanticHits(current,hits,{limit});
}
