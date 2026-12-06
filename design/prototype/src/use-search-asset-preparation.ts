import {useEffect,useRef,useState} from 'react';
import {createSearchAssetPreparation} from './search-asset-preparation.ts';

/** React owner for Search model preparation progress and cancellation. */
export function useSearchAssetPreparation(){
 const [progress,setProgress]=useState('');
 const owner=useRef<ReturnType<typeof createSearchAssetPreparation>|null>(null);
 if(!owner.current)owner.current=createSearchAssetPreparation(setProgress);
 useEffect(()=>()=>{owner.current?.cancel();},[]);
 return {progress,...owner.current};
}
