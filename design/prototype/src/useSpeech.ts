import {useEffect,useRef,useState} from 'react';
import {SpeechClient} from './speech-control';
import type {CustomSpeechModel} from './model-registry-contract.ts';
import {inferenceLeaseManager} from './inference-lease';
export function useSpeech(model:string='whisper-tiny',customModels:readonly CustomSpeechModel[]=[],beforeTranscribe?:(check:()=>void)=>Promise<void>){
 const before=useRef(beforeTranscribe);before.current=beforeTranscribe;
 const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[progress,setProgress]=useState('');
 const client=useRef<SpeechClient|null>(null);client.current??=new SpeechClient(()=>new Worker(new URL('./speech-worker.ts',import.meta.url),{type:'module'}),(active,text)=>{setBusy(active);if(text)setProgress(text);},async check=>{check();await before.current?.(check);check();},()=>inferenceLeaseManager.acquire('Speech'),()=>new Worker(new URL('./speech-assets-worker.ts',import.meta.url),{type:'module'}));
 const custom=customModels.find(item=>item.id===model);
 const epoch=useRef(0),selection=useRef({model,revision:custom?.revision});
 if(selection.current.model!==model||selection.current.revision!==custom?.revision)selection.current={model,revision:custom?.revision};
 const selected=selection.current;
 useEffect(()=>{let alive=true;const statusEpoch=++epoch.current;if(!model){setReady(false);client.current!.stop();return()=>{alive=false;epoch.current++;client.current!.stop();};}setReady(false);client.current!.statusWhenIdle({model,custom},()=>alive&&epoch.current===statusEpoch).then(value=>{if(alive&&epoch.current===statusEpoch)setReady(value);}).catch(()=>{if(alive&&epoch.current===statusEpoch)setReady(false);});return()=>{alive=false;epoch.current++;client.current!.stop();};},[model,custom?.revision]);
 return {ready,busy,progress,stop:()=>client.current!.stop(),prepare:async(allowNetwork:boolean)=>{if(!model)throw Error('Speech model not configured');if(selection.current!==selected)throw Error('Speech selection changed');const own=++epoch.current,wasReady=ready;setReady(false);try{await client.current!.callAfterStatus('prepare',{allowNetwork,model,custom});if(own===epoch.current&&selection.current===selected){setReady(true);setProgress('Verified');}}catch(e){if(own===epoch.current&&selection.current===selected&&e instanceof Error&&e.message==='Stopped')setReady(wasReady);throw e;}},transcribe:async(samples:Float32Array,language:string)=>{if(!model)throw Error('Speech model not configured');if(selection.current!==selected)throw Error('Speech selection changed');const own=epoch.current;const result=await client.current!.callAfterStatus('transcribe',{samples,language,model,custom});if(own!==epoch.current||selection.current!==selected)throw Error('Speech selection changed');return result;}};
}
