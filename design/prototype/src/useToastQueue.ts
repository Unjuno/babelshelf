import {useCallback,useEffect,useState} from 'react';
import {expireUndoNotices,nextUndoExpiry,type ToastNotice} from './toast-queue';

export const UNDO_NOTICE_LIFETIME_MS=30_000;

/** Owns queued notices and the absolute expiry clock for every Undo action. */
export function useToastQueue(){
 const [notices,setNotices]=useState<ToastNotice[]>([]);
 const enqueue=useCallback((text:string,undoId?:string)=>{
  const now=Date.now();
  setNotices(queue=>[{text,...(undoId?{undoId,expiresAt:now+UNDO_NOTICE_LIFETIME_MS}:{})},...queue]);
 },[]);
 const dismissActive=useCallback(()=>setNotices(queue=>queue.slice(1)),[]);
 const removeUndo=useCallback((undoId:string)=>setNotices(queue=>queue.filter(notice=>notice.undoId!==undoId)),[]);

 useEffect(()=>{
  const expiry=nextUndoExpiry(notices);
  if(expiry===undefined)return;
  const timer=setTimeout(()=>setNotices(queue=>expireUndoNotices(queue)),Math.max(0,expiry-Date.now()));
  return()=>clearTimeout(timer);
 },[notices]);

 return {notices,active:notices[0],enqueue,dismissActive,removeUndo};
}
