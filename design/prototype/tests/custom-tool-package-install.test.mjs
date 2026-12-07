import test from 'node:test';
import assert from 'node:assert/strict';
import {installCustomToolPackage} from '../src/custom-tool-package-install.ts';
import {createReviewedFileSaver} from '../src/reviewed-file-save.ts';
import {initialPreferenceNotes,parsePreference} from '../src/preference-records.ts';

const files=[
 {path:'Tools/user.lookup/SKILL.md',body:'---\n{"id":"user.lookup"}\n---\nSearch local notes.\n'},
 {path:'Tools/user.lookup/tool.js',body:'({input})=>input'},
];
function setup({folders=[],extra=[]}={}){
 const replaced=new Set(extra.map(note=>note.id));
 let notes=[...structuredClone(initialPreferenceNotes).filter(note=>!replaced.has(note.id)),...extra],folderPaths=[...folders],writes=[];
 const saver=createReviewedFileSaver();
 return {saver,writes,get notes(){return notes;},set folderPaths(value){folderPaths=value;},async install(id='user.lookup'){
  return installCustomToolPackage({files,id,saver,settleWrites:async()=>writes.push('settle'),refreshSnapshot:async()=>{writes.push('snapshot');return notes;},readFolders:async()=>{writes.push('folders');return folderPaths;},setNotes:change=>{writes.push('set');notes=typeof change==='function'?change(notes):change;},flush:async()=>writes.push('flush')});
 }};
}

test('package files, active-profile registration and local persistence share one ordered save',async()=>{
 const app=setup(),result=await app.install();
 assert.equal(result.note.path,'Tools/user.lookup/SKILL.md');
 assert.deepEqual(app.notes.filter(note=>note.path.startsWith('Tools/user.lookup/')).map(note=>note.path),files.map(file=>file.path));
 const harness=app.notes.find(note=>note.id==='settings-harness');
 assert.ok(parsePreference('harness',harness.body).profiles.find(profile=>profile.id==='standard').enabledTools.includes('user.lookup'));
 assert.deepEqual(app.writes,['settle','snapshot','folders','set','flush']);
});

test('package namespace collision checks include case-insensitive files, descendants and folders',async()=>{
 for(const state of [
  {extra:[{id:'collision',path:'tools/USER.LOOKUP/old.md',body:'',version:1,history:[]}]},
  {extra:[{id:'collision',path:'Tools/user.lookup/old.md',body:'',version:1,history:[]}]},
  {folders:['TOOLS/USER.LOOKUP/child']},
 ]){
  const app=setup(state);
  await assert.rejects(app.install(),/Tool folder already exists/);
  assert.deepEqual(app.writes,['settle','snapshot','folders']);
 }
});

test('profile activation failure does not publish package files',async()=>{
 const app=setup({extra:[{id:'settings-harness',path:'Settings/harness.md',body:'broken',version:1,history:[],managed:true}]});
 await assert.rejects(app.install(),/Use one JSON block/);
 assert.deepEqual(app.writes,['settle','snapshot','folders','set']);
 assert.equal(app.notes.some(note=>note.path==='Tools/user.lookup/SKILL.md'),false);
});

test('installation accepts only the exact validated source pair for the selected ID',async()=>{
 const app=setup();
 await assert.rejects(installCustomToolPackage({files:[files[0]],id:'user.lookup',readFolders:async()=>[],saver:app.saver,settleWrites:async()=>{},refreshSnapshot:async()=>app.notes,setNotes:()=>{},flush:async()=>{}}),/Invalid tool package files/);
 assert.deepEqual(app.writes,[]);
});
