import type {ToolInputSchema} from './tools/tool-input.ts';
export type {ToolInputField as CustomInputField,ToolInputSchema as CustomInputSchema} from './tools/tool-input.ts';
type CustomInputSchema=ToolInputSchema;
export const CUSTOM_TOOL_CAPABILITIES=Object.freeze(['memory.search','memory.list','memory.read','math.calculate','time.now'] as const);
export type CustomToolCapability=typeof CUSTOM_TOOL_CAPABILITIES[number];
export function isCustomToolCapability(value:unknown):value is CustomToolCapability{return typeof value==='string'&&(CUSTOM_TOOL_CAPABILITIES as readonly string[]).includes(value);}
export type CustomToolPackage={id:string;version:number;title:string;entry:string;capabilities:readonly CustomToolCapability[];inputSchema:CustomInputSchema;skill:string;skillSource:string;code:string;sha256:string};
export type CustomToolSourceRecord={path:string;body:string};

export function customToolPaths(id:string){
 const directory=`Tools/${id}`;
 return {directory,skill:`${directory}/SKILL.md`,entry:`${directory}/tool.js`};
}

/** Only a canonical package member identifies a custom tool in Memory. */
export function parseCustomToolPath(path:unknown){
 if(typeof path!=='string')return;
 const match=/^Tools\/(user\.[a-z][a-z0-9-]{0,47})\/(SKILL\.md|tool\.js)$/.exec(path);
 if(!match)return;
 return {id:match[1],file:match[2],...customToolPaths(match[1])};
}
