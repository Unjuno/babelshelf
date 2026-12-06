export type SearchModelPreparation=(signal:AbortSignal,onProgress:(value:string)=>void)=>Promise<unknown>;

/** Owns cancellation and progress for one Search model preparation at a time. */
export function createSearchAssetPreparation(reportProgress:(value:string)=>void){
 let active:AbortController|null=null;

 return {
  async run(prepare:SearchModelPreparation):Promise<unknown>{
   if(active)throw Error('Search model preparation is already running');
   const controller=new AbortController();
   active=controller;
   reportProgress('');
   const onProgress=(value:string)=>{
    if(active===controller&&!controller.signal.aborted)reportProgress(value);
   };
   try{
    const result=await prepare(controller.signal,onProgress);
    if(controller.signal.aborted)throw Error('Stopped');
    return result;
   }finally{
    if(active===controller){
     active=null;
     reportProgress('');
    }
   }
  },
  cancel():boolean{
   if(!active)return false;
   active.abort();
   return true;
  },
 };
}
