import type {CustomToolCapability} from './custom-tool-types.ts';

export const CUSTOM_TOOL_STARTER_ID='user.my-tool';
export const CUSTOM_TOOL_STARTER_TITLE='My tool';
export const CUSTOM_TOOL_STARTER_INSTRUCTIONS='Use this tool when its purpose matches the request.';
export const CUSTOM_TOOL_STARTER_CODE='({ input }) => ({ value: input.query })';
export const CUSTOM_TOOL_STARTER_INPUT_SCHEMA={type:'object',required:['query'],additionalProperties:false,properties:{query:{type:'string',minLength:1,maxLength:2000}}};
export const CUSTOM_TOOL_STARTER_INPUT_SCHEMA_TEXT=JSON.stringify(CUSTOM_TOOL_STARTER_INPUT_SCHEMA,null,2);

export type ToolPackageDraftView={
 id:string;
 title:string;
 instructions:string;
 inputSchema:string;
 code:string;
 capabilities:CustomToolCapability[];
 suggestedCapabilities:CustomToolCapability[];
 idea:string;
};

export type ToolPackageDraftFieldPatch=Partial<Pick<ToolPackageDraftView,'id'|'title'|'instructions'|'inputSchema'|'code'|'idea'>>;
