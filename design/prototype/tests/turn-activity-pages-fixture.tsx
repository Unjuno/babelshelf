import {createRoot} from 'react-dom/client';
import {useCallback,useRef,useState} from 'react';
import type {ActivityRecord} from '../src/activity-contract.ts';
import {useTurnActivityPages} from '../src/use-turn-activity-pages.ts';

const PAGE_SIZE=16;
function record(id:string):ActivityRecord{return {schema:1,id,tool:'memory.search',input:{},startedAt:'2026-12-07T00:00:00.000Z',status:'succeeded',finishedAt:'2026-12-07T00:00:00.001Z'};}

function Fixture(){
 const [records,setRecords]=useState(()=>Array.from({length:17},(_,index)=>record(`receipt-${index+1}`)));
 const recordsRef=useRef(records);recordsRef.current=records;
 const readPage=useCallback(async(turnId:string,page:number)=>{
  if(turnId!=='fixture-turn')throw Error('Unexpected turn');
  const start=page*PAGE_SIZE,items=recordsRef.current.slice(start,start+PAGE_SIZE);
  return {items,nextPage:start+items.length<recordsRef.current.length?page+1:null};
 },[]);
 const activity=useTurnActivityPages({enabled:true,turnId:'fixture-turn',readPage});
 const loaded=activity.pages?.pages.flat()??[];
 return <main>
  <p role="status">{activity.state}</p>
  <output aria-label="Loaded activity receipts">{loaded.map(item=>item.id).join(',')}</output>
  <button onClick={()=>setRecords(current=>[...current,record(`receipt-${current.length+1}`)])}>Add receipt</button>
  <button onClick={activity.refresh}>Refresh activity</button>
  <button onClick={()=>void activity.loadMore()}>Load more</button>
 </main>;
}

createRoot(document.getElementById('root')!).render(<Fixture/>);
