export type ResidentModel={readonly loaded:string|boolean;readonly busy:boolean;unload:()=>Promise<unknown>};
export type PriorModelUnload={priorModelUnloadMs:number};

// A role switch can only release an idle model. Neither the caller nor the
// next model may assume that a resolved unload made the owner vacant.
export async function releaseIdleInference(residents:readonly ResidentModel[],check:()=>void):Promise<PriorModelUnload|undefined>{
 check();
 if(residents.some(model=>model.busy))throw Error('Model busy');
 let started:number|undefined;
 for(const model of residents){
  check();
  if(model.busy)throw Error('Model busy');
  if(!model.loaded)continue;
  started??=performance.now();
  await model.unload();
  check();
  if(model.busy||model.loaded)throw Error('Model unload not confirmed');
 }
 if(started!==undefined)return {priorModelUnloadMs:Math.max(0,performance.now()-started)};
}
