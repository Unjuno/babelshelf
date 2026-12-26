import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFERRED_TOOL_READ_SKILL_CAPABILITY,DEFERRED_TOOL_SEARCH_CAPABILITY,deferredToolReferences,directToolReport,explicitDeferredToolIds,readDeferredToolSkill,searchDeferredTools} from '../src/deferred-tool-search.ts';

const enabled=[
 {id:'memory.search',effect:'read',network:'none',usage:'Search saved notes.'},
 {id:'user.weather',effect:'read',network:'none',usage:'Find weather observations saved in Memory.'},
 {id:'user.recipe',effect:'read',network:'none',usage:'Find local recipes and ingredient notes.'},
 {id:'user.calendar',effect:'read',network:'none',usage:'Memoryからカレンダーのエクスポートを検索する。'},
];

test('explicit guide preparation matches enabled IDs, not filenames, prefixes or unknown packages',()=>{
 assert.deepEqual(explicitDeferredToolIds('Explain `user.weather`; do not run it.',enabled),['user.weather']);
 assert.deepEqual(explicitDeferredToolIds('user.calendar と user.weather、user.calendar',enabled),['user.calendar','user.weather']);
 for(const query of ['user.weather-extra','other.user.weather','Notes/user.weather.md','user.missing','memory.search'])assert.deepEqual(explicitDeferredToolIds(query,enabled),[]);
 assert.deepEqual(explicitDeferredToolIds('user.weather',enabled.slice(0,1)),[]);
});

test('deferred search discovers matching enabled custom tools only',()=>{
 assert.equal(DEFERRED_TOOL_SEARCH_CAPABILITY.id,'tools.search');
 assert.deepEqual(searchDeferredTools('weather observations',enabled),[{id:'user.weather',usage:'Find weather observations saved in Memory.'}]);
 assert.deepEqual(searchDeferredTools('カレンダーの書き出し',enabled).map(item=>item.id),['user.calendar']);
 assert.deepEqual(searchDeferredTools('missing capability',enabled),[]);
});

test('discovery is bounded and never returns executable source or authority',()=>{
 const many=Array.from({length:10},(_,index)=>({id:`user.tool-${index}`,effect:'read',network:'none',usage:'weather tool'}));
 const result=searchDeferredTools('weather',many);
 assert.equal(result.length,3);
 assert.ok(result.every(item=>Object.keys(item).sort().join(',')==='id,usage'));
 for(const query of ['', 'x'.repeat(481), null, {query:'weather'}])assert.throws(()=>searchDeferredTools(query,enabled));
});

test('only exact IDs from the active custom registry can be revealed',()=>{
 assert.deepEqual(deferredToolReferences([{id:'user.weather'},{id:'memory.search'},{id:'user.weather'}],enabled),['user.weather']);
 assert.deepEqual(deferredToolReferences([{id:'user.weather'}],enabled.slice(0,1)),[]);
 assert.deepEqual(deferredToolReferences([{id:'user.weather'}],enabled),['user.weather']);
 assert.deepEqual(deferredToolReferences('user.weather',enabled),[]);
});

test('full skill guidance is available for an exact enabled tool without a prerequisite search and is byte bounded',()=>{
 assert.equal(DEFERRED_TOOL_READ_SKILL_CAPABILITY.id,'tools.read-skill');
 const skill={id:'user.weather',usage:'Use the weather lookup with a concise query.'};
 assert.deepEqual(readDeferredToolSkill('user.weather',[skill]),{id:'user.weather',title:'weather',instructions:skill.usage});
 assert.throws(()=>readDeferredToolSkill('user.recipe',[skill]),/unavailable/);
 assert.throws(()=>readDeferredToolSkill('user.weather',[]),/unavailable/);
 assert.throws(()=>readDeferredToolSkill('user.weather',[{...skill,usage:'あ'.repeat(3_000)}]),/context limit/);
});

test('a direct lookup may resolve exactly one enabled guide without granting execution',()=>{
 const tool={id:'user.qa-colour',effect:'read',network:'none',usage:'Look up a colour by passing a query.'};
 const question='Use my colour lookup tool with {"query":"colour"} and report the result.';
 const expected={tool:tool.id,literal:false,arguments:{query:'colour'}};
 assert.deepEqual(directToolReport(question,[tool]),expected);
 assert.deepEqual(directToolReport(question.replace('my colour lookup tool',tool.id),[tool]),{...expected,literal:true});
 assert.deepEqual(directToolReport(question.replace('my colour lookup tool',tool.id).replace('colour"}','user.recipe"}'),[tool,...enabled]),{tool:tool.id,literal:true,arguments:{query:'user.recipe'}});
 for(const tools of [[],enabled,[tool,{...tool,id:'user.colour-guide'}],[{...tool,id:'user.other'}],[{...tool,effect:'external'}],[{...tool,network:'explicit-online'}]]){
  assert.equal(directToolReport(question,tools),undefined);
 }
 for(const input of [question.replace('colour lookup','colour and calendar'),question.replace('colour lookup','!'),question.replace('my colour lookup tool','user.unknown'),question.replace('report','save'),question+' Compare two results.']){
  assert.equal(directToolReport(input,[tool]),undefined);
 }
});
