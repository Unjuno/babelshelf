import {useEffect,useState} from 'react';
import type {MemoryPassageResult} from './memory-search-types.ts';
import {memoryNoteMatchesLocation, type MemoryScope} from './memory-navigation.ts';
import {getSemanticSearchRuntime} from './semantic-search-session.ts';

type SearchableNote={id:string;version:number;path:string};
export type MemorySemanticSearchState='idle'|'not-ready'|'searching'|'ready'|'error';

/** Owns Memory's debounced semantic query, cancellation and revision-safe projection. */
export function useMemorySemanticSearch(input:{enabled:boolean;query:string;modelId:string;scope:MemoryScope;folder:string;notes:readonly SearchableNote[]}){
 const [hits,setHits]=useState<MemoryPassageResult[]>([]);
 const [state,setState]=useState<MemorySemanticSearchState>('idle');
 const {enabled,query,modelId,scope,folder,notes}=input;
 useEffect(()=>{
  setHits([]);
  if(!enabled||!query.trim()||!modelId){setState('idle');return;}
  const controller=new AbortController();let active=true;
  const timer=setTimeout(()=>{
   void (async()=>{
    setState('searching');
    try{
     const runtime=await getSemanticSearchRuntime(modelId);controller.signal.throwIfAborted();
     if(!runtime.loaded){if(active){setHits([]);setState('not-ready');}return;}
     const results=await runtime.search(query.trim(),12,controller.signal,undefined,source=>memoryNoteMatchesLocation(scope,folder,source.path??''),true);
     if(active)setHits(results.filter(hit=>notes.some(note=>note.id===hit.noteId&&note.version===hit.revision&&memoryNoteMatchesLocation(scope,folder,note.path))));
     if(active)setState('ready');
    }catch{
     if(active&&!controller.signal.aborted){setHits([]);setState('error');}
    }
   })();
  },240);
  return()=>{active=false;clearTimeout(timer);controller.abort();};
 },[enabled,query,modelId,scope,folder,notes]);
 return {hits,state};
}
