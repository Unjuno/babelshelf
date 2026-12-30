// Runs both in Node (direct HTTP, outside any worker) and via Playwright evaluate.
// Keep this function self-contained. The caller selects which files are required.
export async function inspectShellAssets({base,files,transport}){
 const origin=new URL(base).origin;
 if(!files.length)throw Error('Empty shell manifest');
 const results=[];
 async function inspect(file,path,canonical){
  const url=new URL(path,base);
  if(url.origin!==origin||!path.startsWith('./')||url.search||url.hash||url.username||url.password)throw Error('Invalid shell asset path');
  const result={path,canonical,match:false};
  results.push(result);
  try{
   const response=await fetch(url,{cache:'no-store',redirect:'error',credentials:'same-origin',signal:AbortSignal.timeout(30000)});
   result.status=response.status;
   const bytes=new Uint8Array(await response.arrayBuffer());
   result.bytes=bytes.byteLength;
   const hash=await crypto.subtle.digest('SHA-256',bytes);
   result.sha256=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
   result.match=result.status===200&&result.bytes===file.bytes&&result.sha256===file.sha256;
   if(result.match)return {result,bytes};
  }catch(error){result.error=error.name;}
  return {result};
 }
 for(const file of files){
  const path=transport?(file.downloadPath??file.path):file.path;
  const {bytes:whole}=await inspect(file,path,file.path);
  // Installed workers serve the assembled file. Fresh preparation requests
  // individual parts, even when the whole file also exists on the server.
  if(!transport||!file.parts?.length)continue;
  const parts=file.parts;
  if(!Array.isArray(parts)||parts.length>4096||parts.some(p=>!Number.isSafeInteger(p.bytes)||p.bytes<1)||
     parts.reduce((sum,p)=>sum+p.bytes,0)!==file.bytes)throw Error('Invalid runtime part sizes');
  let offset=0;
  for(const part of parts){
   if(!/^\.\/runtime-parts\/[a-f0-9]{64}-\d{4}\.bin$/.test(part.path))throw Error('Invalid shell asset path');
   const {bytes,result}=await inspect(part,part.path,file.path);
   if(whole&&bytes&&!bytes.every((value,i)=>value===whole[offset+i])){
    Object.assign(result,{match:false,error:'Runtime part differs from assembled file',offset});
   }
   offset+=part.bytes;
  }
 }
 return results;
}
