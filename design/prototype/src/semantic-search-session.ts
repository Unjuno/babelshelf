import type {KnowledgeStore} from './knowledge-store.ts';

type Runtime=Awaited<ReturnType<KnowledgeStore['createSemanticSearchRuntime']>>;

/** Share one optional Search Worker between Settings and the agent turn. */
export function createSemanticSearchSession(create:()=>Promise<Runtime>){
 let runtime:Promise<Runtime>|null=null;
 return {
  get(){
   if(runtime)return runtime;
   const pending=create().catch(error=>{if(runtime===pending)runtime=null;throw error;});
   return runtime=pending;
  },
  async close(){const current=runtime;runtime=null;const instance=current?await current.catch(()=>null):null;if(instance)await instance.close();},
 };
}

/** Owns the single resident Search runtime for an application instance. */
export function createSemanticSearchRuntimeSessions(create:(modelId:string)=>Promise<Runtime>){
 let session:ReturnType<typeof createSemanticSearchSession>|null=null,activeModelId='',generation=0,switching:Promise<void>=Promise.resolve();
 async function get(modelId:string){
  if(!modelId)throw Error('Search model is not configured');
  if(activeModelId!==modelId){
   activeModelId=modelId;
   const target=modelId,gen=++generation;
   switching=switching.catch(()=>{}).then(async()=>{
    if(generation!==gen)return;
    const previous=session;session=null;
    await previous?.close();
    if(generation===gen)session=createSemanticSearchSession(()=>create(target));
   });
  }
  const observedGen=generation;
  try{await switching;}catch(error){if(generation!==observedGen)return get(activeModelId);switching=Promise.resolve();throw error;}
  if(generation!==observedGen)return get(activeModelId);
  if(!session)session=createSemanticSearchSession(()=>create(modelId));
  return session.get();
 }
 async function close(){
  activeModelId='';
  const gen=++generation;
  switching=switching.catch(()=>{}).then(async()=>{
   if(generation!==gen)return;
   const previous=session;session=null;
   await previous?.close();
  });
  await switching;
 }
 return {get,close};
}
