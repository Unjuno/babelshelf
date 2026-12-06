import {useEffect,useRef,useState} from 'react';
import type {ActivityRecord,TurnActivityPageResult} from './activity-contract.ts';

type ActivityPages={turnId:string;pages:ActivityRecord[][];nextPage:number|null};
type ReadPage=(turnId:string,pageNumber:number)=>Promise<TurnActivityPageResult>;
export type TurnActivityPageState='idle'|'loading'|'error';

/** Owns the selected turn's paged activity reads and stale-request fencing. */
export function useTurnActivityPages(input:{enabled:boolean;turnId:string|null;readPage:ReadPage}){
 const [pages,setPagesState]=useState<ActivityPages|null>(null);
 const [state,setState]=useState<TurnActivityPageState>('idle');
 const [refreshVersion,setRefreshVersion]=useState(0);
 const pagesRef=useRef<ActivityPages|null>(null),loadEpoch=useRef(0);
 const setPages=(value:ActivityPages|null)=>{pagesRef.current=value;setPagesState(value);};
 const {enabled,turnId,readPage}=input;

 useEffect(()=>{
  const epoch=++loadEpoch.current;
  if(!enabled||!turnId){setPages(null);setState('idle');return;}
  let active=true;
  const prior=pagesRef.current?.turnId===turnId?pagesRef.current:null;
  const index=prior?prior.pages.length-1:0;
  setState('loading');
  readPage(turnId,index).then(result=>{
   if(active&&epoch===loadEpoch.current){setPages({turnId,pages:[...(prior?.pages.slice(0,index)??[]),result.items],nextPage:result.nextPage});setState('idle');}
  }).catch(()=>{
   if(active&&epoch===loadEpoch.current){setPages(null);setState('error');}
  });
  return()=>{active=false;};
 },[enabled,turnId,refreshVersion,readPage]);

 async function loadMore(){
  const prior=pagesRef.current;
  if(!prior||prior.nextPage===null||state==='loading')return;
  const epoch=++loadEpoch.current,index=prior.nextPage;
  setState('loading');
  try{
   const result=await readPage(prior.turnId,index);
   if(epoch===loadEpoch.current&&pagesRef.current===prior){setPages({...prior,pages:[...prior.pages,result.items],nextPage:result.nextPage});setState('idle');}
  }catch{
   if(epoch===loadEpoch.current)setState('error');
  }
 }
 return {pages,state,loadMore,refresh:()=>setRefreshVersion(value=>value+1)};
}
