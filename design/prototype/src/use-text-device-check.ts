import type {TextFileStatus} from './text-file-status.ts';
import {useEffect,useRef,useState} from 'react';
import {checkTextDevice,describeTextDeviceCheck,type TextDeviceCheck} from './text-device-check.ts';
import type {CustomLocalModel} from './model-registry-contract.ts';

/** Owns the selected-model device preflight result and stale-request lifecycle. */
export function useTextDeviceCheck(){
 const [result,setResult]=useState<TextDeviceCheck|null>(null);
 const [checking,setChecking]=useState(false);
 const [error,setError]=useState('');
 const epoch=useRef(0),busy=useRef(false);

 function invalidate(){
  epoch.current++;
  busy.current=false;
  setResult(null);
  setError('');
  setChecking(false);
 }

 useEffect(()=>()=>{epoch.current++;busy.current=false;},[]);

 async function check(candidate:string,customModels:readonly CustomLocalModel[],asset:TextFileStatus|null|undefined,toast:(message:string)=>void){
  if(!candidate||busy.current)return;
  const request=++epoch.current;
  busy.current=true;
  setChecking(true);
  setResult(null);
  setError('');
  toast('Checking device…');
  try{
   const value=await checkTextDevice(candidate,customModels,asset);
   if(epoch.current===request){setResult(value);toast(describeTextDeviceCheck(value));}
  }catch(cause){
   if(epoch.current===request){const message=(cause as Error).message;setError(message);toast(message);}
  }finally{
   if(epoch.current===request){busy.current=false;setChecking(false);}
  }
 }

 return {result,checking,error,check,invalidate};
}
