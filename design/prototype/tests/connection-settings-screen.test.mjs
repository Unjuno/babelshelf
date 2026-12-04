import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('connection settings screen owns controls while Prototype supplies runtime and policy state',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('ConnectionSettingsScreen.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 assert.match(screen,/export function ConnectionSettingsScreen/);
 for(const label of ['Connection options','App shell','Launch mode','Text model files','Text runtime','App connection mode','RustXNG search address','Browser network signal','Refresh app and check for updates'])assert.ok(screen.includes(label),`missing ${label}`);
 for(const action of ['prepareOfflineApp','checkAppFiles','openModelSetup','setOnline','setEndpointDraft','saveEndpoint','refreshApp'])assert.match(screen,new RegExp(`actions\\.${action}`),`missing action ${action}`);
 assert.doesNotMatch(screen,/offlineApp===|shellHealth|navigator\.storage|shellHealthProbe|setDownloads\(|KnowledgeStore|indexedDB/);
 assert.match(prototype,/<ConnectionSettingsScreen view=\{/);
 assert.match(prototype,/actions=\{\{prepareOfflineApp:/);
 assert.match(prototype,/prepareOfflineAppDisabled:/);
 assert.match(prototype,/refreshDisabled:!downloads\|\|appRefreshing\|\|appRefreshBlocked\(\)/);
 assert.doesNotMatch(prototype,/settingsPanel==='connection'\?<>?<section aria-label="Connection options"/);
});
