import {customToolPaths,parseCustomToolPath,type CustomToolPackage,type CustomToolSourceRecord} from './custom-tool-types.ts';
import {MAX_CONFIGURED_AGENT_TOOLS} from './agent-limits.ts';
import {builtinToolIds as SAFE_AGENT_TOOL_IDS} from './tools/builtin-tools.ts';
import {createToolRegistry,type ToolPackage} from './tools/tool-registry.ts';


/** Build one explicit profile's registry from protected app modules and paired Memory files. */
export async function buildActiveToolRegistry(records:readonly CustomToolSourceRecord[],enabledIds:readonly string[],builtinPackages:readonly ToolPackage[]=[],register?:(pkg:CustomToolPackage)=>Promise<ToolPackage>){
 if(!Array.isArray(records)||!Array.isArray(enabledIds)||enabledIds.length>MAX_CONFIGURED_AGENT_TOOLS||new Set(enabledIds).size!==enabledIds.length||enabledIds.some(id=>typeof id!=='string'||(!SAFE_AGENT_TOOL_IDS.includes(id as typeof SAFE_AGENT_TOOL_IDS[number])&&!/^user\.[a-z][a-z0-9-]{0,47}$/.test(id))))throw Error('Invalid active tool selection');
 const chosen=enabledIds.filter(id=>id.startsWith('user.'));
 const chosenIds=new Set(chosen);
 const grouped=new Map<string,Map<string,string>>();
 for(const record of records){
  const match=parseCustomToolPath(record?.path);if(!match||!chosenIds.has(match.id))continue;
  if(typeof record.body!=='string')throw Error('Invalid custom tool source');
  const group=grouped.get(match.id)??new Map<string,string>();if(group.has(match.file))throw Error('Duplicate custom tool source');group.set(match.file,record.body);grouped.set(match.id,group);
 }
 // The executable registry and the advertised catalog share the same profile
 // boundary; callers cannot run a disabled built-in by bypassing discovery.
 const packages:ToolPackage[]=builtinPackages.filter(pkg=>enabledIds.includes(pkg.definition.id));
 const customPackageModule=chosen.length?await import('./custom-tool-package.ts'):undefined;
 const customRegistrationModule=chosen.length&&!register?await import('./custom-tool-adapter.ts'):undefined;
 for(const id of chosen){
  const source=grouped.get(id);if(!source?.has('SKILL.md')||!source.has('tool.js'))throw Error(`Custom tool package is incomplete: ${id}`);
  const {skill,entry}=customToolPaths(id);
  const pkg:CustomToolPackage=await customPackageModule!.inspectCustomToolPackage([{path:skill,body:source.get('SKILL.md')!},{path:entry,body:source.get('tool.js')!}]);
  packages.push(await (register??customRegistrationModule!.customToolRegistration)(pkg));
 }
 const registry=createToolRegistry(packages),available=new Set(registry.capabilities().map(tool=>tool.id));
 if(enabledIds.some(id=>!available.has(id)))throw Error('Selected tool is not registered');
 return Object.freeze({registry,capabilities:Object.freeze(registry.capabilities().filter(tool=>enabledIds.includes(tool.id)))});
}
