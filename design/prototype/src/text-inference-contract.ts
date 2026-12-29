import type {StructuredFormat} from './structured-grammar.ts';
import type {RuntimeLoadMetrics,RuntimeGenerationMetrics,RuntimeGenerationProgress} from './runtime-metrics-contract.ts';

/** Formats accepted by the application-owned local text inference port. */
export type GenerationFormat=StructuredFormat|'prose';
export type NativeToolDefinition={type:'function';function:{name:string;description:string;parameters:Record<string,unknown>}};
export type NativeToolPlanFormat={type:'native-tool-plan';skipThinking?:boolean;tools:NativeToolDefinition[]};
export type EngineGenerationFormat=GenerationFormat|NativeToolPlanFormat;
export type GenerationResult={text:string;stopped?:boolean;finishReason?:string;outputTokens?:number;/** Effective max-token allowance passed to the runtime for this call. */outputTokenLimit?:number;metrics?:RuntimeGenerationMetrics;toolCalls?:{id?:string;name:string;arguments:Record<string,unknown>}[];/** Bounded, transient assistant content accompanying a native tool call. Never shown as the final answer. */assistantContent?:string};
export type TextEngine={pin?:()=>TextEngine;plannerProtocol?:'json'|'native-tool-calls';manifest:{contextTokens:number;maxOutputTokens?:number};count:(messages:any[],format?:EngineGenerationFormat)=>Promise<{prompt_tokens:number}>;generate:(messages:any[],maxTokens?:number,format?:EngineGenerationFormat,onPreview?:(text:string)=>void,onProgress?:(progress:RuntimeGenerationProgress)=>void)=>Promise<GenerationResult>};
export type TextRuntime=Omit<TextEngine,'pin'>&{pin?:()=>TextRuntime;protocolForModel?:(model:string)=>'json'|'native-tool-calls';manifest:TextEngine['manifest']&{models:{id:string;revision:string;contextTokens?:number}[];runtime:{revision:string}};readonly loaded:string;readonly assets:Record<string,{filesPresent?:boolean;statusError?:boolean}>;refreshStatus?:()=>Promise<unknown>;load:(model:string,options?:{testContextTokens?:number})=>Promise<RuntimeLoadMetrics|void>;stop:()=>void};

/** Classify a non-stopped generation. Explicit completion wins over a token
 * count at the limit. A turn can lower the allowance of an individual call. */
export function generationReachedLimit(result:Pick<GenerationResult,'finishReason'|'outputTokens'|'outputTokenLimit'>,requestedTokens:number){
 switch(result.finishReason){
  case 'length':
  case 'max_tokens':
  case 'max_new_tokens':return true;
  case 'stop':
  case 'eos_token':return false;
 }
 return result.outputTokens!==undefined&&result.outputTokens>=(result.outputTokenLimit??requestedTokens);
}
