// Runs both in Node (direct HTTP, outside any worker) and via Playwright evaluate.
// Keep this function self-contained. The caller selects which files are required.
export async function inspectShellAssets({base,files,transport}){
 const origin=new URL(base).origin;
 if(!files.length)throw Error('Empty shell manifest');
 const results=[];
 for(const file of files){
  const path=transport?(file.downloadPath??file.path):file.path;
  const url=new URL(path,base);
  if(url.origin!==origin||!path.startsWith('./')||url.search||url.hash||url.username||url.password)throw Error('Invalid shell asset path');
  const result={path,canonical:file.path,match:false};
  try{
   const response=await fetch(url,{cache:'no-store',redirect:'error',credentials:'same-origin',signal:AbortSignal.timeout(30000)});
   result.status=response.status;
   const bytes=await response.arrayBuffer();
   result.bytes=bytes.byteLength;
   const hash=await crypto.subtle.digest('SHA-256',bytes);
   result.sha256=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
   result.match=result.status===200&&result.bytes===file.bytes&&result.sha256===file.sha256;
  }catch(error){result.error=error.name;}
  results.push(result);
 }
 return results;
}
