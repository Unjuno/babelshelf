declare module '*/dist/local-engines.js' {
 type LocalEngine=Readonly<{id:string;role:'text'|'decision'|'speech'|'ocr';format:string;custom:boolean}>;
 export const LOCAL_ENGINES:readonly LocalEngine[];
 export function localEngine(id:string):LocalEngine|undefined;
 export function eligibleTextEngine(info:unknown):LocalEngine|undefined;
 export const LOCAL_TEXT_CONTEXT_OPTIONS:readonly number[];
 export const LFM3_TEXT_CONTEXT_OPTIONS:readonly number[];
 export const PINNED_LFM3_CONTEXTS:readonly number[];
 export const LFM3_REUSE_LIMIT:number;
 export function textContextOptions(engine?:string):readonly number[];
}
