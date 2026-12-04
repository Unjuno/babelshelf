import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('Decision settings own presentation while Prototype retains model and asset policy',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('DecisionModelSettingsSection.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 for(const label of ['Decision model','Browse decision models','Prepare decision model','More decision options','Add new D1 decision model from ONNX','Supply files to selected D1 model','Load decision model'])assert.ok(screen.includes(label),`missing ${label}`);
 for(const action of ['browse','select','prepare','addModel','supplyD1Files','toggleLoad'])assert.match(screen,new RegExp(`actions\\.${action}\\b`),`missing action ${action}`);
 assert.match(screen,/textModelChoosesActions/);
 assert.match(screen,/data-model-role="decision"/);
 assert.doesNotMatch(screen,/manageAssets|setNotes\(|flushStorage|KnowledgeStore|indexedDB|navigator\.storage|customDecisionFile|decisionImport/);
 assert.match(prototype,/<DecisionModelSettingsSection\s+view=\{\{/);
 assert.match(prototype,/actions=\{\{browse:/);
 assert.match(prototype,/selectedDecisionFileGuidance\(!!selectedCustomDecision,!!decisionModel\)/);
 assert.doesNotMatch(prototype,/data-model-role="decision"/);
});
