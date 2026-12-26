import {useEffect,useRef,useState} from 'react';
import {createProductRuntimeSession,type RuntimeSnapshot} from './product-runtime-session.ts';

/** Bind the session to this app's lifetime and its controlling service worker. */
export function useProductRuntimeAssets(){
 const [snapshot,setSnapshot]=useState<RuntimeSnapshot>({status:{},progress:''});
 const session=useRef<ReturnType<typeof createProductRuntimeSession>|null>(null);
 if(!session.current)session.current=createProductRuntimeSession(setSnapshot);
 const {observe,ensure,verify,invalidate,cancel}=session.current;
 useEffect(()=>observe(globalThis.navigator?.serviceWorker),[observe]);
 return {...snapshot,ensure,verify,invalidate,cancel};
}
