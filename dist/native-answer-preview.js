// Presentation only. Partial text is never a validated reply or a storage input.
const PREVIEW_TOOLS=new Set(['finish_chat','finish_answer','finish_summary','finish_capturetext']);
const ESCAPE_MAP={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
function parseNativeAnswer(calls){
 if(calls.size!==1)return {answer:'',inAnswer:false,scanned:0,rawAnswer:''};
 const call=[...calls.values()][0];
 if(!PREVIEW_TOOLS.has(call.name))return {answer:'',inAnswer:false,scanned:0,rawAnswer:''};
 const source=call.arguments;let i=0,answer='',rawAnswer='',seen=false,inAnswer=false,scanned=0;const eof=Symbol('incomplete');
 const ws=()=>{while(i<source.length&&/\s/.test(source[i]))i++;};
 const need=()=>{if(i>=source.length)throw eof;};
 function string(capture=false){
  if(source[i++]!=='"')throw Error();let value='',start=i,safeEnd=i,completed=false;
  try{
   for(;;){
    need();const code=source.charCodeAt(i);
    if(code===34){if(i>start)value+=source.slice(start,i);i++;completed=true;return value;}
    if(code===92){
     if(i>start)value+=source.slice(start,i);
     const escStart=i;start=escStart;safeEnd=escStart;
     i++;need();let c=source[i++];
     if(c==='u'){const hex=source.slice(i,i+4);if(!/^[0-9a-fA-F]{0,4}$/.test(hex))throw Error();if(hex.length<4)throw eof;c=String.fromCharCode(parseInt(hex,16));i+=4;}
     else{if(!(c in ESCAPE_MAP))throw Error();c=ESCAPE_MAP[c];}
     value+=c;start=i;safeEnd=i;
    }else if(code<32){throw Error();}
    else{i++;safeEnd=i;}
   }
  }finally{
   if(capture){
    if(!completed&&i>start&&safeEnd>start)value+=source.slice(start,safeEnd);
    rawAnswer=value;
    answer=value.replace(/[\uD800-\uDBFF]$/,'');
    if(!completed){inAnswer=true;scanned=safeEnd;}
   }
  }
 }
 function value(path,depth=0){
  if(depth>32)throw Error();ws();need();const c=source[i];
  if(c==='"'){const capture=path.length===2&&path[0]==='reply'&&path[1]==='answer';if(capture){if(seen)throw Error();seen=true;}string(capture);return;}
  if(c==='{'||c==='['){i++;const object=c==='{',end=object?'}':']',keys=new Set();ws();need();if(source[i]===end){i++;return;}for(;;){ws();need();let key='[]';if(object){key=string();if(keys.has(key))throw Error();keys.add(key);ws();need();if(source[i++]!==':')throw Error();}value([...path,key],depth+1);ws();need();if(source[i]===end){i++;return;}if(source[i++]!==',')throw Error();}}
  else{const start=i;while(i<source.length&&!/[\s,}\]]/.test(source[i]))i++;if(i===source.length)throw eof;JSON.parse(source.slice(start,i));}
 }
 try{value([]);ws();if(i!==source.length)return {answer:'',inAnswer:false,scanned:0,rawAnswer:''};}catch(error){if(error!==eof)return {answer:'',inAnswer:false,scanned:0,rawAnswer:''};}
 return {answer,inAnswer,scanned,rawAnswer};
}
export function nativeAnswerPreview(calls){
 return parseNativeAnswer(calls).answer;
}
export function createNativeAnswerPreview(){
 let activeCall=null,callName='',inAnswer=false,scanned=0,rawAnswer='';
 const reset=()=>{activeCall=null;callName='';inAnswer=false;scanned=0;rawAnswer='';};
 return function nextPreview(calls){
  if(inAnswer&&calls.size===1){
   const call=[...calls.values()][0];
   if(call===activeCall&&call.name===callName&&call.arguments.length>=scanned){
    const source=call.arguments;let i=scanned,start=scanned,safeEnd=scanned;
    while(i<source.length){
     const code=source.charCodeAt(i);
     if(code===34||code<32){reset();break;}
     if(code===92){
      if(i>start)rawAnswer+=source.slice(start,i);
      safeEnd=i;i++;
      if(i>=source.length){scanned=safeEnd;return rawAnswer.replace(/[\uD800-\uDBFF]$/,'');}
      const c=source[i++];
      if(c==='u'){
       const hex=source.slice(i,i+4);
       if(!/^[0-9a-fA-F]{0,4}$/.test(hex)){reset();return '';}
       if(hex.length<4){scanned=safeEnd;return rawAnswer.replace(/[\uD800-\uDBFF]$/,'');}
       rawAnswer+=String.fromCharCode(parseInt(hex,16));i+=4;
      }else{
       if(!(c in ESCAPE_MAP)){reset();return '';}
       rawAnswer+=ESCAPE_MAP[c];
      }
      start=i;safeEnd=i;
     }else{i++;safeEnd=i;}
    }
    if(inAnswer){
     if(safeEnd>start)rawAnswer+=source.slice(start,safeEnd);
     scanned=safeEnd;
     return rawAnswer.replace(/[\uD800-\uDBFF]$/,'');
    }
   }else{reset();}
  }else{reset();}
  const parsed=parseNativeAnswer(calls);
  if(parsed.inAnswer&&calls.size===1){
   const call=[...calls.values()][0];
   activeCall=call;callName=call.name;inAnswer=true;scanned=parsed.scanned;rawAnswer=parsed.rawAnswer;
  }
  return parsed.answer;
 };
}
