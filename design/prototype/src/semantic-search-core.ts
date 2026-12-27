import type {MemoryPassageResult} from './memory-search-types.ts';

export type SemanticChunk={noteId:string;revision:number;title:string;path:string;text:string;start:number;end:number};
type CanonicalNote={id:string;state?:string;path?:string;revisions?:Array<{version:number;title:string;body:string}>};
type ProjectedNote={id:string;version?:number;revision?:number;title:string;path?:string;body:string};
type SemanticHit={noteId:string;revision:number;start:number;end:number;quote?:string;score:number};
export type SemanticVectorRecord={modelRevision:string;noteId:string;revision:number;start:number;end:number;quote?:string;vector:readonly number[]|Float32Array};
const MIN_SEMANTIC_COSINE_SCORE=0.75;
const SEMANTIC_TOP_SCORE_MARGIN=0.05;

const isRecord=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const safeBoundary=(text:string,index:number,direction:'left'|'right')=>{
 if(index<=0||index>=text.length)return index;
 const before=text.charCodeAt(index-1),after=text.charCodeAt(index);
 if(before>=0xd800&&before<=0xdbff&&after>=0xdc00&&after<=0xdfff)return direction==='left'?index-1:index+1;
 return index;
};

/** Split canonical text while keeping exact JavaScript UTF-16 source offsets. */
export function chunkSemanticText(note:ProjectedNote,{maxChars=480,overlapChars=80}:{maxChars?:number;overlapChars?:number}={}):SemanticChunk[]{
 if(!isRecord(note)||typeof note.id!=='string'||!note.id||note.id.length>512||typeof note.title!=='string'||typeof note.body!=='string')throw Error('Invalid semantic note');
 if(!Number.isInteger(maxChars)||maxChars<32||maxChars>4096||!Number.isInteger(overlapChars)||overlapChars<0||overlapChars>=maxChars)throw Error('Invalid semantic chunk options');
 const revision=note.version??note.revision;
 if(!Number.isSafeInteger(revision)||revision!<1)throw Error('Invalid semantic note revision');
 const body=note.body;
 if(!body.trim())return [];
 const path=typeof note.path==='string'?note.path:'';
 const chunks:SemanticChunk[]=[];let start=0;
 while(start<body.length){
  let end=Math.min(body.length,start+maxChars);
  end=safeBoundary(body,end,'left');
  if(end<body.length){
   const floor=start+Math.floor(maxChars*0.55);
   // Search only the permitted break window, even for long unbroken text.
   const window=body.slice(floor,end);
   const offset=Math.max(window.lastIndexOf('\n'),window.lastIndexOf(' '),window.lastIndexOf('\t'));
   if(offset>=0)end=safeBoundary(body,floor+offset,'right');
  }
  if(end<=start)end=safeBoundary(body,Math.min(body.length,start+maxChars),'right');
  if(end<=start)throw Error('Unable to create semantic chunk');
  const text=body.slice(start,end);
  if(text.trim())chunks.push({noteId:note.id,revision:revision!,title:note.title,path,text,start,end});
  if(end>=body.length)break;
  let next=overlapChars===0?end:safeBoundary(body,Math.max(start+1,end-overlapChars),'right');
  if(overlapChars>0&&next>=end)next=safeBoundary(body,end-1,'left');
  start=next;
 }
 return chunks;
}

/** Rank only vectors made by the selected embedding revision; revalidate quotes later. */
export function rankSemanticVectors(query:readonly number[]|Float32Array,records:readonly SemanticVectorRecord[],modelRevision:string,{limit=12}:{limit?:number}={}):SemanticHit[]{
 if(typeof modelRevision!=='string'||!modelRevision||modelRevision.length>512||!Number.isInteger(limit)||limit<1||limit>20)throw Error('Invalid semantic ranking options');
 if((!Array.isArray(query)&&!(query instanceof Float32Array))||query.length<1||query.length>4096||!Array.isArray(records))return [];
 const normalize=(vector:readonly number[]|Float32Array)=>{
  if((!Array.isArray(vector)&&!(vector instanceof Float32Array))||vector.length!==query.length)return null;
  let magnitude=0;for(const value of vector){if(typeof value!=='number'||!Number.isFinite(value))return null;magnitude+=value*value;}
  if(!Number.isFinite(magnitude)||magnitude<=0)return null;
  const scale=1/Math.sqrt(magnitude);return vector.map(value=>value*scale);
 };
 const normalizedQuery=normalize(query);if(!normalizedQuery)return [];
 const ranked:SemanticHit[]=[];
 for(const record of records){
  if(!isRecord(record))continue;const candidate=record as unknown as SemanticVectorRecord;
  if(candidate.modelRevision!==modelRevision||typeof candidate.noteId!=='string'||!candidate.noteId||candidate.noteId.length>512||!Number.isSafeInteger(candidate.revision)||candidate.revision<1||!Number.isSafeInteger(candidate.start)||candidate.start<0||!Number.isSafeInteger(candidate.end)||candidate.end<=candidate.start||candidate.quote!==undefined&&(typeof candidate.quote!=='string'||!candidate.quote.trim()||candidate.quote.length!==candidate.end-candidate.start)||candidate.end-candidate.start>4096)continue;
  const rawVector=candidate.vector;
  if((!Array.isArray(rawVector)&&!(rawVector instanceof Float32Array))||rawVector.length!==normalizedQuery.length)continue;
  let dot=0,magnitude=0,valid=true;
  for(let i=0;i<normalizedQuery.length;i++){const value=rawVector[i];if(typeof value!=='number'||!Number.isFinite(value)){valid=false;break;}dot+=normalizedQuery[i]*value;magnitude+=value*value;}
  if(!valid||!Number.isFinite(magnitude)||magnitude<=0)continue;
  const cosine=dot/Math.sqrt(magnitude);
  const score=Math.max(0,Math.min(1,cosine));if(score>0)ranked.push({noteId:candidate.noteId,revision:candidate.revision,start:candidate.start,end:candidate.end,...(candidate.quote!==undefined?{quote:candidate.quote}:{}),score});
 }
 const ordered=ranked.sort((a,b)=>b.score-a.score||a.noteId.localeCompare(b.noteId)||a.start-b.start),best=ordered[0]?.score;
 // Keep only a high-confidence top cohort. This avoids treating every positive
 // cosine as a match: multilingual embeddings often assign positive similarity
 // even to unrelated notes. Near-tied candidates are retained so genuinely
 // competing sources remain visible to downstream conflict handling.
 if(best===undefined||best<MIN_SEMANTIC_COSINE_SCORE)return [];
 return ordered.filter(hit=>hit.score>=best-SEMANTIC_TOP_SCORE_MARGIN).slice(0,limit);
}

/** Rebind candidate passages to current canonical revisions; candidate text/metadata is never trusted. */
export function bindSemanticHits(notes:CanonicalNote[],hits:SemanticHit[],{limit=12}:{limit?:number}={}):MemoryPassageResult[]{
 if(!Number.isInteger(limit)||limit<1||limit>20)throw Error('Invalid semantic search limit');
 if(!Array.isArray(notes)||!Array.isArray(hits))return [];
 const latestById=new Map<string,{note:CanonicalNote;revision:number;title:string;body:string}>();
 for(const note of notes){
  // Only active canonical records may contribute retrieval evidence. Treat
  // withdrawn, deleted, and unknown states as ineligible rather than relying
  // on a consumer to remember to filter them before semantic ranking.
  if(!isRecord(note)||note.state!=='active'||typeof note.id!=='string'||!Array.isArray(note.revisions))continue;
  const latest=note.revisions.at(-1);
  if(!isRecord(latest)||!Number.isSafeInteger(latest.version)||latest.version<1||typeof latest.title!=='string'||typeof latest.body!=='string')continue;
  latestById.set(note.id,{note,revision:latest.version,title:latest.title,body:latest.body});
 }
 const best=new Map<string,MemoryPassageResult>();
 for(const hit of hits){
  if(!isRecord(hit)||typeof hit.noteId!=='string'||hit.noteId.length>512||!Number.isSafeInteger(hit.revision)||!Number.isSafeInteger(hit.start)||!Number.isSafeInteger(hit.end)||hit.quote!==undefined&&typeof hit.quote!=='string'||!Number.isFinite(hit.score)||hit.score<=0||hit.score>1)continue;
  const source=latestById.get(hit.noteId);
  if(!source||source.revision!==hit.revision||hit.start<0||hit.end<=hit.start||hit.end>source.body.length||hit.end-hit.start>4096)continue;
  const quote=source.body.slice(hit.start,hit.end);
  if(!quote.trim()||hit.quote!==undefined&&quote!==hit.quote)continue;
  const key=`${hit.noteId}\u0000${hit.revision}\u0000${hit.start}\u0000${hit.end}`;
  const path=typeof source.note.path==='string'?source.note.path:undefined;
  const result:MemoryPassageResult={kind:'passage',noteId:hit.noteId,revision:hit.revision,title:source.title,...(path?{path}:{}),start:hit.start,end:hit.end,quote,score:hit.score};
  if(!best.has(key)||best.get(key)!.score<hit.score)best.set(key,result);
 }
 return [...best.values()].sort((a,b)=>b.score-a.score||a.noteId.localeCompare(b.noteId)||a.start-b.start).slice(0,limit);
}
