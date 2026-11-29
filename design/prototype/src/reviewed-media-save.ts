export type ReviewedMediaSaveResult<T>={note:T;refreshError?:string};

export async function saveReviewedMedia<T>(options:{
 acquire:()=>boolean;
 release:()=>void;
 flush:()=>Promise<void>;
 commit:()=>Promise<T>;
 afterCommit?:(note:T)=>void;
 refresh:()=>Promise<void>;
}):Promise<ReviewedMediaSaveResult<T>|undefined>{
 if(!options.acquire())return;
 try{
  await options.flush();
  const note=await options.commit();
  options.afterCommit?.(note);
  try{await options.refresh();return {note};}
  catch(error){return {note,refreshError:(error as Error).message};}
 }finally{options.release();}
}
