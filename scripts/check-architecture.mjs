import fs from 'node:fs/promises';
import path from 'node:path';

const sourceRoot=path.resolve('design/prototype/src');
const testRoot=path.resolve('design/prototype/tests');
const qaRoot=path.resolve('scripts/qa');
const extensions=['.ts','.tsx','.js','.jsx','.mjs'];
const protectedContracts=new Set(['knowledge-contract.ts','backup-contract.ts','memory-trash-contract.ts','model-registry-contract.ts','model-preference-contract.ts','harness-preference-contract.ts','reply-style-contract.ts','local-font-contract.ts','appearance-preference-contract.ts','connection-preference-contract.ts','rustxng-search-contract.ts','decision-backend-contract.ts','model-role-contract.ts','preparation-role-contract.ts','source-reference-contract.ts','voice-input-contract.ts','text-transform-contract.ts','transcript-citation.ts','input-reading-contract.ts','dialogue-contract.ts','activity-contract.ts','working-file-contract.ts','file-result-contract.ts','original-ref-contract.ts','source-metadata-contract.ts','device-test-contract.ts','runtime-metrics-contract.ts','task-record-contract.ts','task-run-contract.ts','schedule-editor-contract.ts','inference-measurements-contract.ts','text-backend-contract.ts','text-worker-protocol.ts','text-inference-contract.ts']);
const files=[];
const testFiles=[];
const qaFiles=[];
async function collect(directory,destination){
 for(const entry of await fs.readdir(directory,{withFileTypes:true})){
  const file=path.join(directory,entry.name);
  if(entry.isDirectory())await collect(file,destination);
  else if(extensions.some(extension=>file.endsWith(extension)))destination.push(file);
 }
}
await collect(sourceRoot,files);
await collect(testRoot,testFiles);
await collect(qaRoot,qaFiles);
const fileSet=new Set(files),graph=new Map(files.map(file=>[file,[]])),staticGraph=new Map(files.map(file=>[file,[]]));
const sourceByFile=new Map(await Promise.all(files.map(async file=>[file,await fs.readFile(file,'utf8')])));
const testSourceByFile=new Map(await Promise.all(testFiles.map(async file=>[file,await fs.readFile(file,'utf8')])));
const qaSourceByFile=new Map(await Promise.all(qaFiles.map(async file=>[file,await fs.readFile(file,'utf8')])));
function resolveRelative(from,specifier){
 const base=path.resolve(path.dirname(from),specifier);
 return [base,...extensions.map(extension=>base+extension),...['index.ts','index.tsx'].map(file=>path.join(base,file))].find(candidate=>fileSet.has(candidate));
}
function resolveKnowledgeModule(from,specifier){
 const relative=resolveRelative(from,specifier);
 if(relative)return relative;
 const sourcePath='/design/prototype/src/';
 const normalized=specifier.replaceAll('\\','/');
 const index=normalized.indexOf(sourcePath);
 return index<0?undefined:resolveRelative(path.join(sourceRoot,'__owner_check__.ts'),`./${normalized.slice(index+sourcePath.length)}`);
}
function assertDynamicImportsAreLiteral(file,source){
 const methodDeclarations=new Set([...source.matchAll(/\b(?:async\s+)?import\s*\([^)]*\)\s*\{/g)].map(match=>match.index+match[0].search(/\bimport/)));
 for(const match of source.matchAll(/\bimport\s*\(/g)){
  if(methodDeclarations.has(match.index)||/\.\s*$/.test(source.slice(0,match.index)))continue;
  let argument=match.index+match[0].length;
  while(argument<source.length){
   if(/\s/.test(source[argument])){argument++;continue;}
   if(source.startsWith('//',argument)){const end=source.indexOf('\n',argument+2);argument=end<0?source.length:end+1;continue;}
   if(source.startsWith('/*',argument)){const end=source.indexOf('*/',argument+2);argument=end<0?source.length:end+2;continue;}
   break;
  }
  if(source[argument]!=="'"&&source[argument]!=="\"")throw Error(`Dynamic imports must use a literal module path: ${path.relative(sourceRoot,file)}`);
 }
}
function assertContractHasNoUiFrameworkImport(file,source){
 if(!protectedContracts.has(path.basename(file)))return;
 const framework=/^(?:react|react-dom|react-native)(?:\/|$)/;
 const staticImports=/\b(?:import|export)\s+(?:type\s+)?(?:[^'";\n]+?\s+from\s+)?['"]([^'"]+)['"]/g;
 for(const match of source.matchAll(staticImports))if(framework.test(match[1]))throw Error(`Leaf contracts must not depend on UI frameworks: ${path.relative(sourceRoot,file)} -> ${match[1]}`);
 const dynamicImports=/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
 for(const match of source.matchAll(dynamicImports))if(framework.test(match[1]))throw Error(`Leaf contracts must not depend on UI frameworks: ${path.relative(sourceRoot,file)} -> ${match[1]}`);
}
let importTypeEdges=0,dynamicImportEdges=0;
for(const file of files){
 const source=sourceByFile.get(file);
 assertDynamicImportsAreLiteral(file,source);
 assertContractHasNoUiFrameworkImport(file,source);
 const staticImport=/\b(?:import|export)\s+(?:type\s+)?(?:[^'";\n]+?\s+from\s+)?['"](\.[^'"]+)['"]/g;
 for(const match of source.matchAll(staticImport)){
  const target=resolveRelative(file,match[1]);
  if(target){graph.get(file).push(target);staticGraph.get(file).push(target);}
 }
 const inlineTypeImports=[/\btypeof\s+import\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g,/(?<!typeof )\bimport\s*\(\s*['"](\.[^'"]+)['"]\s*\)\s*\.[A-Z][\w$]*/g];
 for(const pattern of inlineTypeImports)for(const match of source.matchAll(pattern)){
  const target=resolveRelative(file,match[1]);
  if(target){graph.get(file).push(target);staticGraph.get(file).push(target);importTypeEdges++;}
 }
 for(const match of source.matchAll(/\bimport\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g)){
  const before=source.slice(0,match.index),after=source.slice(match.index+match[0].length);
  if(/\btypeof\s*$/.test(before)||/^\s*\.[A-Z][\w$]*/.test(after))continue;
  const target=resolveRelative(file,match[1]);
  if(target){graph.get(file).push(target);dynamicImportEdges++;}
 }
}
const contractTypeOwners=new Map([
 ['ScheduleRule','task-record-contract.ts'],
 ['Task','task-record-contract.ts'],
 ['NoticeData','task-record-contract.ts'],
 ['ScheduleEditorDraft','schedule-editor-contract.ts'],
 ['ScheduleEditorSession','schedule-editor-contract.ts'],
 ['ScheduleEditorPatch','schedule-editor-contract.ts'],
 ['RecoveryBatch','memory-trash-contract.ts'],
 ['RecoveryAction','memory-trash-contract.ts'],
 ['MemoryRecoveryResult','memory-trash-contract.ts'],
 ['PurgeMemoryOptions','memory-trash-contract.ts'],
 ['PurgeRetentionReference','memory-trash-contract.ts'],
 ['PurgeMemoryResult','memory-trash-contract.ts'],
 ['TrashPurgeSummary','memory-trash-contract.ts'],
 ['SourceRef','source-reference-contract.ts'],
 ['NoteView','knowledge-contract.ts'],
 ['VoiceInput','voice-input-contract.ts'],
 ['TextToolReceipt','text-transform-contract.ts'],
 ['AudioRange','transcript-citation.ts'],
 ['InputReadingRef','input-reading-contract.ts'],
 ['CurrentInputRef','input-reading-contract.ts'],
 ['DialogueOutcome','dialogue-contract.ts'],
 ['DialogueTurn','dialogue-contract.ts'],
 ['Dialogue','dialogue-contract.ts'],
 ['DialogueContext','dialogue-contract.ts'],
 ['ActivityRecord','activity-contract.ts'],
 ['TurnActivityPageResult','activity-contract.ts'],
 ['Json','activity-contract.ts'],
 ['WorkingFile','working-file-contract.ts'],
 ['FileResult','file-result-contract.ts'],
 ['OriginalRef','original-ref-contract.ts'],
 ['SourceMetadataGuard','source-metadata-contract.ts'],
 ['Entry','backup-contract.ts'],
 ['StateSnapshot','backup-contract.ts'],
 ['StatePayload','backup-contract.ts'],
 ['RestoreConflict','backup-contract.ts'],
 ['StateRestorePlan','backup-contract.ts'],
 ['RestoreMode','backup-contract.ts'],
 ['BackupNoteRecovery','backup-contract.ts'],
 ['BackupSettingsRecovery','backup-contract.ts'],
 ['BackupRestoreReview','backup-contract.ts'],
 ['CustomToolSourceRecord','custom-tool-types.ts'],
 ['CustomLocalModel','model-registry-contract.ts'],
 ['CustomDecisionModel','model-registry-contract.ts'],
 ['CustomSpeechModel','model-registry-contract.ts'],
 ['CustomVisionModel','model-registry-contract.ts'],
 ['ModelSetSelection','model-registry-contract.ts'],
 ['UserModelSet','model-registry-contract.ts'],
 ['ModelPreferences','model-preference-contract.ts'],
 ['HarnessProfile','harness-preference-contract.ts'],
 ['HarnessPreferences','harness-preference-contract.ts'],
 ['HarnessPreferenceRecord','harness-preference-contract.ts'],
 ['ReplyStyle','reply-style-contract.ts'],
 ['LocalFont','local-font-contract.ts'],
 ['LocalFontFormat','local-font-contract.ts'],
 ['AppearancePreferences','appearance-preference-contract.ts'],
 ['ConnectionPreferences','connection-preference-contract.ts'],
 ['RustXngSearchErrorCode','rustxng-search-contract.ts'],
 ['DecisionBackend','decision-backend-contract.ts'],
 ['ModelRole','model-role-contract.ts'],
 ['PreparationRole','preparation-role-contract.ts'],
 ['TextBackend','text-backend-contract.ts'],
 ['TextWorkerCommand','text-worker-protocol.ts'],
 ['TextWorkerRequest','text-worker-protocol.ts'],
 ['TextWorkerClient','text-worker-protocol.ts'],
 ['GenerationFormat','text-inference-contract.ts'],
 ['NativeToolDefinition','text-inference-contract.ts'],
 ['NativeToolPlanFormat','text-inference-contract.ts'],
 ['EngineGenerationFormat','text-inference-contract.ts'],
 ['GenerationResult','text-inference-contract.ts'],
 ['TextEngine','text-inference-contract.ts'],
 ['TextRuntime','text-inference-contract.ts'],
 ['InputSubmissionAttachment','input-submission.ts'],
 ['ComposerAttachment','submission-workflow.ts'],
 ['DeviceModelTestMode','device-test-contract.ts'],
 ['DeviceTestMode','device-test-contract.ts'],
 ['DiagnosticCheck','device-test-contract.ts'],
 ['ModelGenerationDiagnostic','device-test-contract.ts'],
 ['SelectedModelDiagnostic','device-test-contract.ts'],
 ['WebGpuVendor','device-test-contract.ts'],
 ['WebGpuDiagnostic','device-test-contract.ts'],
 ['WasmThreadDiagnostic','device-test-contract.ts'],
 ['HardwareDiagnostic','device-test-contract.ts'],
 ['OfflineRestartMarker','device-test-contract.ts'],
 ['DeviceDiagnosticReport','device-test-contract.ts'],
 ['SavedDeviceDiagnosticReport','device-test-contract.ts'],
 ['RuntimeLoadMetrics','runtime-metrics-contract.ts'],
 ['RuntimeGenerationMetrics','runtime-metrics-contract.ts'],
 ['RuntimeGenerationProgress','runtime-metrics-contract.ts'],
 ['RuntimeExecutionBackend','runtime-metrics-contract.ts'],
 ['RuntimeGpuFallbackReason','runtime-metrics-contract.ts'],
 ['RunStatus','task-run-contract.ts'],
 ['RunDiagnostic','task-run-contract.ts'],
 ['RunAttemptReceipt','task-run-contract.ts'],
 ['RunData','task-run-contract.ts'],
 ['RunCompletion','task-run-contract.ts'],
 ['ScheduledRunOutput','task-run-contract.ts'],
 ['InferenceMeasurements','inference-measurements-contract.ts'],
 ['CapturedNoteRequest','captured-note-workflow.ts']
]);
for(const contract of protectedContracts){
 const file=path.join(sourceRoot,contract),source=sourceByFile.get(file);
 if(!source)throw Error(`Protected contract module is missing: ${contract}`);
 for(const match of source.matchAll(/\bexport\s+(?:declare\s+)?(?:type|interface)\s+([A-Za-z_$][\w$]*)/g)){
  if(!contractTypeOwners.has(match[1]))throw Error(`Exported leaf contract declarations must have a canonical owner entry: ${contract} (${match[1]})`);
 }
}
const retiredContractTypeNames=new Set(['ToolSourceRecord']);
for(const file of files){const source=sourceByFile.get(file);for(const name of retiredContractTypeNames)if(new RegExp(`\\b(?:export\\s+)?type\\s+${name}(?:<[^>]+>)?\\s*=`).test(source))throw Error(`${name} is retired; use its canonical shared contract`);}
const ownedUtilityReexports=new Map([['agent-loop.ts',new Set(['AgentToolResultTooLargeError'])],['backup-state.ts',new Set(['stateHash'])],['custom-tool-package.ts',new Set(['validateCustomToolPackageSources'])],['knowledge-store.ts',new Set(['assertFolderNamespace','CorrectionConflictError','prepareCorrection','applyCorrection','undoCorrection','resolveCorrectionTarget','canUndoCorrection','loadCorrectionHistory','runReviewedCorrection'])],['model-execution.ts',new Set(['ModelPreparationRequired'])],['device-diagnostics.ts',new Set(['readOfflineRestartMarker','writeOfflineRestartMarker','clearOfflineRestartMarker','claimOfflineRestartAttempt','readSavedDeviceTestReport','writeSavedDeviceTestReport','clearSavedDeviceTestReport'])],['text-inference.ts',new Set(['safeRuntimeMetrics','safeRuntimeLoadMetrics','GenerationFormat','NativeToolDefinition','NativeToolPlanFormat','EngineGenerationFormat','GenerationResult','TextEngine','TextRuntime'])],['grounded-answer.ts',new Set(['AnswerInference'])]]);
for(const file of files){
 const forbidden=ownedUtilityReexports.get(path.basename(file));if(!forbidden)continue;
 const source=sourceByFile.get(file);
 for(const match of source.matchAll(/\bexport\s*\{([^}]+)\}\s*from\s*['"][^'"]+['"]/g)){
  const names=match[1].split(',').map(value=>value.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0]);
  const misplaced=names.filter(name=>forbidden.has(name));
  if(misplaced.length)throw Error(`Import owned utilities from their canonical modules instead of re-exporting them: ${path.relative(sourceRoot,file)} (${misplaced.join(', ')})`);
 }
}
for(const [name,owner] of contractTypeOwners){
 const declarations=[];
 for(const file of files){const source=sourceByFile.get(file);for(const match of source.matchAll(new RegExp(`\\b(?:export\\s+)?(?:type\\s+${name}(?:<[^>]+>)?\\s*=|interface\\s+${name}(?:<[^>]+>)?\\s*\\{)`, 'g')))declarations.push({file,offset:match.index});}
 if(declarations.length!==1||declarations[0].file!==path.join(sourceRoot,owner))throw Error(`${name} must have one declaration in ${owner}`);
}
const contractConsumers=[...files,...testFiles];
for(const file of contractConsumers){
 const source=sourceByFile.get(file)??testSourceByFile.get(file);
 for(const match of source.matchAll(/\b(?:import|export)\s+(?:type\s+)?\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g)){
  const imported=match[1].split(',').map(value=>value.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0]);
  const misplaced=imported.filter(name=>contractTypeOwners.has(name)&&resolveRelative(file,match[2])!==path.join(sourceRoot,contractTypeOwners.get(name)));
  if(misplaced.length)throw Error(`Contract types must be imported directly from their owner: ${path.relative(sourceRoot,file)} (${misplaced.join(', ')})`);
   if(imported.includes('saveReviewedMedia')&&resolveRelative(file,match[2])!==path.join(sourceRoot,'reviewed-media-save.ts'))throw Error(`saveReviewedMedia must be imported directly from reviewed-media-save.ts: ${path.relative(sourceRoot,file)}`);
 }
 for(const match of source.matchAll(/\bimport\s+\*\s+as\s+([A-Za-z_$][\w$]*)\s+from\s*['"]([^'"]+)['"]/g)){
  const namespace=match[1],specifier=match[2],importedFrom=resolveRelative(file,specifier);
  const misplaced=[...contractTypeOwners].find(([name,owner])=>importedFrom!==path.join(sourceRoot,owner)&&new RegExp(`\\b${namespace}\\.${name}\\b`).test(source));
  if(misplaced)throw Error(`Contract types must be imported directly from their owner: ${path.relative(sourceRoot,file)} (${misplaced[0]})`);
 }
 for(const match of source.matchAll(/\bimport\s*\(\s*['"](\.[^'"]+)['"]\s*\)\s*\.([A-Z][\w$]*)/g)){
  const owner=contractTypeOwners.get(match[2]);
  if(owner&&resolveRelative(file,match[1])!==path.join(sourceRoot,owner))throw Error(`Contract types must be referenced directly from their owner: ${path.relative(sourceRoot,file)} (${match[2]})`);
 }
 if(path.basename(file)!=='preference-records.ts'&&/\bPreferences\[['"](?:models|harness|appearance|connection)['"]\]/.test(source))throw Error(`Preference consumers must use their leaf contract instead of reaching through Preferences: ${path.relative(sourceRoot,file)}`);
}
for(const file of files){
 const source=sourceByFile.get(file);
 if(['preference-records.ts','active-tool-registry.ts','builtin-tool-preferences.ts','harness-profile-review.ts'].includes(path.basename(file))&&graph.get(file)?.includes(path.join(sourceRoot,'agent-loop.ts')))throw Error(`Configuration and preference modules must not depend on the agent-loop execution module: ${path.relative(sourceRoot,file)}`);
}
 for(const file of files)if(/\bexport\s+(?:async\s+)?function\s+saveReviewedTranscript\s*\(/.test(sourceByFile.get(file)))throw Error(`Obsolete Transcript save workflow remains in ${path.relative(sourceRoot,file)}`);
for(const [name,owner] of [['requestNamesWorkingFile','dialogue-request.ts'],['requestNamesEarlierDialogue','dialogue-request.ts'],['planningContextForInputs','dialogue-context-projection.ts'],['readOfflineRestartMarker','device-diagnostic-storage.ts'],['writeOfflineRestartMarker','device-diagnostic-storage.ts'],['clearOfflineRestartMarker','device-diagnostic-storage.ts'],['claimOfflineRestartAttempt','device-diagnostic-storage.ts'],['readSavedDeviceTestReport','device-diagnostic-storage.ts'],['writeSavedDeviceTestReport','device-diagnostic-storage.ts'],['clearSavedDeviceTestReport','device-diagnostic-storage.ts'],['safeRuntimeMetrics','runtime-metrics-contract.ts'],['safeRuntimeLoadMetrics','runtime-metrics-contract.ts'],['safeRuntimeGenerationProgress','runtime-metrics-contract.ts'],['saveReviewedMedia','reviewed-media-save.ts'],['decisionBackendConstraintForModel','decision-backend.ts'],['registerImportedCustomModel','custom-model-registration.ts']]){
 const declarations=[];
  for(const file of files){const source=sourceByFile.get(file);for(const match of source.matchAll(new RegExp(`\\bexport\\s+(?:async\\s+)?function\\s+${name}(?:<[^>]+>)?\\s*\\(`,'g')))declarations.push(file);}
 if(declarations.length!==1||declarations[0]!==path.join(sourceRoot,owner))throw Error(`${name} must have one implementation in ${owner}`);
}
const decisionWorker=sourceByFile.get(path.join(sourceRoot,'decision-worker.ts'));
if(!decisionWorker.includes('constraint=decisionBackendConstraintForModel(backendInput)')||!decisionWorker.includes('const probe=constraint?'))throw Error('Decision Worker must apply the canonical model/graph constraint before probing WebGPU');
if(decisionWorker.includes('knownQ8D1||requiresGatherBlockQuantized'))throw Error('Decision Worker must not duplicate WebGPU compatibility rules before probing');
const webGpuLimitsDeclarations=[];
for(const file of files){const source=sourceByFile.get(file);for(const match of source.matchAll(/\bexport\s+const\s+WEBGPU_DIAGNOSTIC_LIMIT_NAMES\s*=/g))webGpuLimitsDeclarations.push(file);}
if(webGpuLimitsDeclarations.length!==1||webGpuLimitsDeclarations[0]!==path.join(sourceRoot,'device-test-contract.ts'))throw Error('WEBGPU_DIAGNOSTIC_LIMIT_NAMES must have one implementation in device-test-contract.ts');

let nextIndex=0;
const stack=[],onStack=new Set(),indices=new Map(),lowLinks=new Map(),components=[];
function visit(file){
 indices.set(file,nextIndex);lowLinks.set(file,nextIndex++);stack.push(file);onStack.add(file);
 for(const target of graph.get(file)){
  if(!indices.has(target)){visit(target);lowLinks.set(file,Math.min(lowLinks.get(file),lowLinks.get(target)));}
  else if(onStack.has(target))lowLinks.set(file,Math.min(lowLinks.get(file),indices.get(target)));
 }
 if(lowLinks.get(file)!==indices.get(file))return;
 const component=[];let member;
 do{member=stack.pop();onStack.delete(member);component.push(member);}while(member!==file);
 if(component.length>1||graph.get(file).includes(file))components.push(component);
}
for(const file of files)if(!indices.has(file))visit(file);
for(const component of components){
 const protectedMembers=component.filter(file=>protectedContracts.has(path.basename(file)));
 if(protectedMembers.length)throw Error(`Architecture contract participates in a source dependency cycle: ${protectedMembers.map(file=>path.relative(sourceRoot,file)).join(', ')}`);
}
if(components.length)throw Error(`Source modules must be acyclic across static, type and literal dynamic imports; found ${components.length} strongly connected component(s): ${components.map(component=>component.map(file=>path.relative(sourceRoot,file).replaceAll(path.sep,'/')).sort().join(' ↔ ')).join(' | ')}`);

const store=path.join(sourceRoot,'knowledge-store.ts'),knowledgeRuntime=path.join(sourceRoot,'knowledge-runtime.ts'),semanticSearchSession=path.join(sourceRoot,'semantic-search-session.ts'),backup=path.join(sourceRoot,'backup-state.ts'),storeSource=sourceByFile.get(store),knowledgeRuntimeSource=sourceByFile.get(knowledgeRuntime),semanticSearchSessionSource=sourceByFile.get(semanticSearchSession);
if(!knowledgeRuntimeSource||!semanticSearchSessionSource)throw Error('The application KnowledgeStore and shared Search session require explicit runtime owners');
const productStoreInstances=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bnew\s+KnowledgeStore\s*\(\s*\)/g))productStoreInstances.push(file);
if(productStoreInstances.length!==1||productStoreInstances[0]!==knowledgeRuntime)throw Error('The app-scoped KnowledgeStore instance must have one owner in knowledge-runtime.ts');
for(const file of files){
 const source=sourceByFile.get(file);
 for(const match of source.matchAll(/\bimport\s+(type\s+)?\{([^}]+)\}\s+from\s*['"]([^'"]+)['"]/g)){
  if(match[1])continue;
  const imported=match[2].split(',').map(value=>value.trim()).filter(value=>!/^type\s+/.test(value)).map(value=>value.split(/\s+as\s+/)[0]);
  if(imported.includes('KnowledgeStore')&&resolveKnowledgeModule(file,match[3])===store&&!new Set([knowledgeRuntime,path.join(sourceRoot,'device-memory-smoke.ts')]).has(file))throw Error(`Only knowledge-runtime.ts and the isolated device-memory diagnostic may import the KnowledgeStore implementation: ${path.relative(sourceRoot,file)}`);
 }
}
for(const [file,source] of qaSourceByFile){
 if(/import\s*\{\s*knowledge\s*\}\s*from\s*['"][^'"]*useKnowledge['"]/.test(source))throw Error(`QA scenarios must import the app KnowledgeStore from knowledge-runtime.ts: ${path.relative(qaRoot,file)}`);
}
const semanticSessionCreators=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bcreateSemanticSearchRuntimeSessions\s*\(/g)){if(/\bfunction\s+$/.test(sourceByFile.get(file).slice(Math.max(0,match.index-24),match.index)))continue;semanticSessionCreators.push(file);}
if(semanticSessionCreators.length!==1||semanticSessionCreators[0]!==knowledgeRuntime)throw Error('The shared semantic Search session must be created only by knowledge-runtime.ts');
if(/\bconfigureSemanticSearchRuntime\b|\bgetSemanticSearchRuntime\b|\bcloseSemanticSearchRuntime\b/.test(semanticSearchSessionSource))throw Error('Semantic Search runtime lifecycle must be instance-scoped, not configured through module globals');
for(const file of files){
 const source=sourceByFile.get(file);
 for(const match of source.matchAll(/\bimport\s+\{([^}]+)\}\s+from\s*['"]([^'"]+)['"]/g)){
  const target=resolveKnowledgeModule(file,match[2]),names=match[1].split(',').map(value=>value.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0]);
  if(target===path.join(sourceRoot,'useKnowledge.ts')&&names.includes('knowledge'))throw Error(`Import the app KnowledgeStore from knowledge-runtime.ts, not the React hook: ${path.relative(sourceRoot,file)}`);
  if(target===semanticSearchSession&&!(file===knowledgeRuntime&&names.includes('createSemanticSearchRuntimeSessions')&&names.length===1))throw Error(`Only knowledge-runtime.ts may construct the semantic Search session owner: ${path.relative(sourceRoot,file)}`);
 }
}
const knowledgeValueOwners=new Map([['projectNote','knowledge-view.ts'],['applyKnowledgeChanges','knowledge-mutations.ts'],['planFolderRename','knowledge-mutations.ts'],['planMemoryRecovery','knowledge-mutations.ts']]);
for(const [name,owner] of knowledgeValueOwners){
 const declarations=[];
 for(const file of files){const source=sourceByFile.get(file);for(const match of source.matchAll(new RegExp(`\\bexport\\s+function\\s+${name}\\s*\\(`,'g')))declarations.push(file);}
 if(declarations.length!==1||declarations[0]!==path.join(sourceRoot,owner))throw Error(`${name} must have one implementation in ${owner}`);
}
for(const file of [...files,...testFiles,...qaFiles]){
 const source=sourceByFile.get(file)??testSourceByFile.get(file)??qaSourceByFile.get(file);
 for(const match of source.matchAll(/\bimport\s+\*\s+as\s+[\w$]+\s+from\s*['"]([^'"]+)['"]/g))if(resolveKnowledgeModule(file,match[1])===store)throw Error(`Knowledge behavior must not be accessed through a KnowledgeStore namespace import: ${path.relative(sourceRoot,file)}`);
 for(const match of source.matchAll(/\b(?:const|let|var)\s+[\w$]+\s*=\s*(?:await\s+)?import\(\s*['"]([^'"]+)['"]\s*\)/g))if(resolveKnowledgeModule(file,match[1])===store)throw Error(`Knowledge behavior must not be accessed through a KnowledgeStore module namespace: ${path.relative(sourceRoot,file)}`);
 for(const match of source.matchAll(/\bimport\s+\{([^}]+)\}\s+from\s*['"]([^'"]+)['"]/g)){
  const imported=match[1].split(',').map(value=>value.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0]);
  const throughStore=imported.filter(name=>knowledgeValueOwners.has(name)&&resolveKnowledgeModule(file,match[2])===store);
  if(throughStore.length)throw Error(`Knowledge views and mutations must be imported from their canonical owner: ${path.relative(sourceRoot,file)} (${throughStore.join(', ')})`);
 }
 for(const match of source.matchAll(/\bconst\s+\{([^}]+)\}\s*=\s*await\s+import\(\s*['"]([^'"]+)['"]\s*\)/g)){
  const imported=match[1].split(',').map(value=>value.trim());
  const throughStore=imported.filter(name=>knowledgeValueOwners.has(name)&&resolveKnowledgeModule(file,match[2])===store);
  if(throughStore.length)throw Error(`Knowledge views and mutations must be loaded from their canonical owner: ${path.relative(sourceRoot,file)} (${throughStore.join(', ')})`);
 }
}
const knowledgeBehaviorModules=new Set(['knowledge-view.ts','knowledge-mutations.ts'].map(file=>path.join(sourceRoot,file)));
for(const match of storeSource.matchAll(/\bexport\s*\{([^}]+)\}(?:\s*from\s*['"]([^'"]+)['"])?/g)){
 const names=match[1].split(',').flatMap(value=>value.trim().split(/\s+as\s+/)).map(value=>value.trim());
 const target=match[2]?resolveKnowledgeModule(store,match[2]):undefined;
 if(names.some(name=>knowledgeValueOwners.has(name))||target&&knowledgeBehaviorModules.has(target))throw Error('KnowledgeStore must not re-export canonical Knowledge view or mutation behavior');
}
for(const match of storeSource.matchAll(/\bexport\s+\*\s*(?:as\s+[\w$]+\s*)?from\s*['"]([^'"]+)['"]/g))if(knowledgeBehaviorModules.has(resolveKnowledgeModule(store,match[1])))throw Error('KnowledgeStore must not re-export canonical Knowledge view or mutation modules');
const reachable=new Set(),pending=[store];
while(pending.length){const file=pending.pop();if(reachable.has(file))continue;reachable.add(file);for(const target of staticGraph.get(file)??[])pending.push(target);}
if(reachable.has(backup))throw Error('KnowledgeStore static dependency graph must defer backup validation to its operation path');
const inputPlan=path.join(sourceRoot,'input-commit-plan.ts'),inputPlanSource=sourceByFile.get(inputPlan);
if(!inputPlanSource)throw Error('Input submission preparation and snapshot planning must have a canonical owner in input-commit-plan.ts');
for(const name of ['prepareInputSubmission','planInputSubmission']){
 const declarations=[];
 for(const file of files)for(const match of sourceByFile.get(file).matchAll(new RegExp(`\\bexport\\s+function\\s+${name}\\s*\\(`,'g')))declarations.push(file);
 if(declarations.length!==1||declarations[0]!==inputPlan)throw Error(`${name} must have one implementation in input-commit-plan.ts`);
}
const submitStart=storeSource.indexOf('async submitInput('),submitEnd=storeSource.indexOf('\n async ',submitStart+1),submitBody=storeSource.slice(submitStart,submitEnd<0?undefined:submitEnd);
if(!submitBody.includes('prepareInputSubmission(')||!submitBody.includes('planInputSubmission(')||!submitBody.includes('this.transaction')||!submitBody.includes('objectStore('))throw Error('KnowledgeStore.submitInput must delegate input planning and keep the IndexedDB write transaction');
for(const policy of ['validateDialogue(','buildInputReadings(','validateOriginalLinks(','validateVoiceInputs(','validateInputReadings(','checkNotes('])if(submitBody.includes(policy))throw Error(`KnowledgeStore.submitInput must not own ${policy.slice(0,-1)} policy`);
const memoryPurge=path.join(sourceRoot,'memory-purge.ts'),purgeStart=storeSource.indexOf('async purgeMemory('),purgeEnd=storeSource.indexOf('\n async ',purgeStart+1),purgeBody=storeSource.slice(purgeStart,purgeEnd<0?undefined:purgeEnd);
const purgeOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+planMemoryPurge\s*\(/g))purgeOwners.push(file);
if(purgeOwners.length!==1||purgeOwners[0]!==memoryPurge)throw Error('planMemoryPurge must have one implementation in memory-purge.ts');
if(!purgeBody.includes("await import('./memory-purge.ts')")||!purgeBody.includes('planMemoryPurge(')||!purgeBody.includes('this.startTransaction')||!purgeBody.includes('objectStore('))throw Error('KnowledgeStore.purgeMemory must lazily plan Trash deletion and keep the atomic IndexedDB writes');
if(staticGraph.get(store)?.includes(memoryPurge))throw Error('Trash purge planning must stay deferred until the user explicitly purges Trash');
for(const policy of ['retentionOwners','collectMemoryReferences(','removeConversationMemoryReferences(','removeLinkedActivityEntries('])if(purgeBody.includes(policy))throw Error(`KnowledgeStore.purgeMemory must not own ${policy.replace('(','')} policy`);
const scheduleEditorContract=path.join(sourceRoot,'schedule-editor-contract.ts'),scheduleEditorHook=path.join(sourceRoot,'use-schedule-editor-draft.ts'),prototype=path.join(sourceRoot,'Prototype.tsx'),scheduleSheet=path.join(sourceRoot,'ScheduleEditorSheet.tsx');
if(!sourceByFile.has(scheduleEditorContract)||!sourceByFile.has(scheduleEditorHook))throw Error('Schedule editor draft contract and state owner are required');
const scheduleHookOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useScheduleEditorDraft\s*\(/g))scheduleHookOwners.push(file);
if(scheduleHookOwners.length!==1||scheduleHookOwners[0]!==scheduleEditorHook)throw Error('Schedule editor state must have one owner in use-schedule-editor-draft.ts');
const prototypeSource=sourceByFile.get(prototype),scheduleSheetSource=sourceByFile.get(scheduleSheet);
const importedCustomModelRegistration=path.join(sourceRoot,'custom-model-registration.ts');
for(const role of ['text','decision','speech','vision'])if(!prototypeSource.includes(`registerImportedCustomModel(m,{role:'${role}',model:review.model})`))throw Error(`Prototype must register imported ${role} models through custom-model-registration.ts`);
for(const field of ['customModels','customDecisionModels','customSpeechModels','customVisionModels'])if(prototypeSource.includes(`${field}:[...m.${field}.filter`))throw Error(`Prototype must not duplicate ${field} registration policy`);
if(!sourceByFile.has(importedCustomModelRegistration))throw Error('Imported custom model registration must have the canonical owner custom-model-registration.ts');
if(!prototypeSource.includes('useScheduleEditorDraft(sheet)')||!prototypeSource.includes('scheduleEditor.open(')||!prototypeSource.includes('scheduleEditor.update')||!prototypeSource.includes('scheduleEditor.isDirty()')||!prototypeSource.includes('scheduleEditor.finish()'))throw Error('Prototype must use the canonical schedule editor draft lifecycle');
for(const name of ['scheduleDraftKey','scheduleIsDirty','setSchedulePrompt','setScheduleRepeat','setScheduleTime','setScheduleNotify','setScheduleDays','setScheduleDate','setScheduleMonthDay','setScheduleInterval','setScheduleUnit','setScheduleExpected','setScheduleCreationId','setScheduleTurn'])if(prototypeSource.includes(name))throw Error(`Prototype must not own schedule draft state or dirty policy: ${name}`);
if(!scheduleSheetSource.includes("import type {ScheduleEditorDraft} from './schedule-editor-contract.ts'")||/export\s+type\s+ScheduleEditorDraft\s*=/.test(scheduleSheetSource))throw Error('Schedule editor views must share the canonical draft contract');
const conversationHook=path.join(sourceRoot,'useConversationSessions.ts'),conversationHookOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useConversationSessions\s*\(/g))conversationHookOwners.push(file);
if(conversationHookOwners.length!==1||conversationHookOwners[0]!==conversationHook)throw Error('Conversation session lifecycle must have one owner in useConversationSessions.ts');
if(!prototypeSource.includes('useConversationSessions(')||!prototypeSource.includes('create:createConversation')||!prototypeSource.includes('switchTo:switchConversation')||!prototypeSource.includes('rename:renameConversation')||!prototypeSource.includes('remove:removeConversation'))throw Error('Prototype must delegate conversation session lifecycle through useConversationSessions');
for(const marker of ['ensureConversationSessions()','createConversation(crypto.randomUUID()','switchConversation(id','renameConversation(id,name','deleteConversation(id,replacementId','settleWrites()','setBusy(true)'])if(!sourceByFile.get(conversationHook).includes(marker))throw Error(`Conversation session owner is missing lifecycle behavior: ${marker}`);
for(const pattern of [/\[\s*conversationSessions\s*,\s*setConversationSessions\s*\]\s*=\s*useState\s*\(/,/\[\s*conversationBusy\s*,\s*setConversationBusy\s*\]\s*=\s*useState\s*\(/,/\bconversationLock\s*=\s*useRef\s*\(/,/knowledge\.ensureConversationSessions\s*\(/,/knowledge\.createConversation\s*\(/,/knowledge\.switchConversation\s*\(/,/knowledge\.renameConversation\s*\(/,/knowledge\.deleteConversation\s*\(/])if(pattern.test(prototypeSource))throw Error(`Prototype must not own conversation session state or persistence lifecycle: ${pattern}`);
const fileEditorHook=path.join(sourceRoot,'useMemoryFileEdit.ts');
const fileEditorHookOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useMemoryFileEdit\s*\(/g))fileEditorHookOwners.push(file);
if(fileEditorHookOwners.length!==1||fileEditorHookOwners[0]!==fileEditorHook)throw Error('Existing Memory file edit state and save workflow must have one owner in useMemoryFileEdit.ts');
if(!prototypeSource.includes('useMemoryFileEdit()')||!prototypeSource.includes('memoryFileEdit.begin(')||!prototypeSource.includes('memoryFileEdit.isDirty()')||!prototypeSource.includes('memoryFileEdit.save('))throw Error('Prototype must route Memory file edit lifecycle and persistence through useMemoryFileEdit');
for(const pattern of [/\beditBase\s*=\s*useRef\s*\(/,/\bdirectSaveLock\s*=\s*useRef\s*\(/,/\[\s*editSaving\s*,\s*setEditSaving\s*\]\s*=\s*useState\s*\(/,/\[\s*editBody\s*,\s*setEditBody\s*\]\s*=\s*useState\s*\(/,/\[\s*editVersion\s*,\s*setEditVersion\s*\]\s*=\s*useState\s*\(/,/\[\s*editPath\s*,\s*setEditPath\s*\]\s*=\s*useState\s*\(/,/\[\s*editing\s*,\s*setEditing\s*\]\s*=\s*useState\s*\(/])if(pattern.test(prototypeSource))throw Error(`Prototype must not own existing Memory file edit state or save lock: ${pattern}`);
const fileEditorSource=sourceByFile.get(fileEditorHook);
if(!fileEditorSource.includes('ops.flush()')||!fileEditorSource.includes('ops.commit(')||!fileEditorSource.includes('ops.refresh()'))throw Error('Memory file edit save owner must preserve flush → CAS commit → refresh ordering');
if(!/memoryFileEdit\.save\([^]*?commit:file=>knowledge\.saveFileEdit\(/.test(prototypeSource))throw Error('Prototype must delegate Memory file persistence through the canonical edit save owner');
const memoryWorkflow=path.join(sourceRoot,'use-memory-workflow.ts'),memoryWorkflowOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useMemoryWorkflow\s*\(/g))memoryWorkflowOwners.push(file);
if(memoryWorkflowOwners.length!==1||memoryWorkflowOwners[0]!==memoryWorkflow)throw Error('Memory mutations must have one workflow owner in use-memory-workflow.ts');
if(!prototypeSource.includes('useMemoryWorkflow(')||!prototypeSource.includes('memoryWorkflow.recover(')||!prototypeSource.includes('memoryWorkflow.purge')||!prototypeSource.includes('memoryWorkflow.renameFolder(')||!prototypeSource.includes('memoryWorkflow.createFolder('))throw Error('Prototype must delegate Memory mutations through use-memory-workflow.ts');
for(const pattern of [/\brecoveryLock\s*=\s*useRef\s*\(/,/\[\s*recoverySaving\s*,\s*setRecoverySaving\s*\]\s*=\s*useState\s*\(/,/async\s+function\s+saveRecovery\s*\(/,/async\s+function\s+purgeTrash\s*\(/,/\bfolderRenameLock\s*=\s*useRef\s*\(/,/async\s+function\s+createFolder\s*\([^)]*\)\s*\{[^}]*knowledge\.createFolder\s*\(/])if(pattern.test(prototypeSource))throw Error(`Prototype must not own Memory mutation lifecycle: ${pattern}`);
const renameStoreBindings=[...prototypeSource.matchAll(/knowledge\.renameFolder\(/g)];
if(renameStoreBindings.length!==1||!prototypeSource.includes('rename:(from,name,expectedNotes,expectedFolders)=>knowledge.renameFolder(from,name,expectedNotes,expectedFolders)'))throw Error('Prototype may only bind the canonical folder rename store operation as a Memory workflow port');
const createFolderStoreBindings=[...prototypeSource.matchAll(/knowledge\.createFolder\(/g)];
if(createFolderStoreBindings.length!==1||!prototypeSource.includes('createFolder:(path,expected)=>knowledge.createFolder(path,expected)'))throw Error('Prototype may only bind the canonical folder creation store operation as a Memory workflow port');
const memoryWorkflowSource=sourceByFile.get(memoryWorkflow);
for(const marker of ['const lock=useRef(false)','[busy,setBusy]=useState(false)','ports.settleWrites()','ports.folderWriter.committed()','ports.trashWriter.committed()','ports.recover(action,folders,trash)','ports.purge(batches,expected,options)','ports.rename(from,name,notes,expected)','ports.createFolder(path,expected)','ports.saveFolder(async()=>','ports.refresh()'])if(!memoryWorkflowSource.includes(marker))throw Error(`Memory workflow owner is missing lifecycle behavior: ${marker}`);
const localFontWorkflow=path.join(sourceRoot,'use-local-font-workflow.ts'),localFontWorkflowOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useLocalFontWorkflow\s*\(/g))localFontWorkflowOwners.push(file);
if(localFontWorkflowOwners.length!==1||localFontWorkflowOwners[0]!==localFontWorkflow)throw Error('Local font selection and file operations must have one workflow owner in use-local-font-workflow.ts');
if(!prototypeSource.includes('useLocalFontWorkflow(')||prototypeSource.includes('localFontStore.')||prototypeSource.includes('applyLocalFont('))throw Error('Prototype must delegate local font storage and application lifecycle through use-local-font-workflow.ts');
const localFontWorkflowSource=sourceByFile.get(localFontWorkflow);
for(const marker of ['localFontStore.read(selected)','localFontStore.import(file)','localFontStore.remove(font)','applyLocalFont(selected, bytes)','flush()'])if(!localFontWorkflowSource.includes(marker))throw Error(`Local font workflow owner is missing its asset lifecycle: ${marker}`);
const pendingNoteWorkflow=path.join(sourceRoot,'use-pending-note-review-workflow.ts'),pendingNoteWorkflowOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+usePendingNoteReviewWorkflow\s*\(/g))pendingNoteWorkflowOwners.push(file);
if(pendingNoteWorkflowOwners.length!==1||pendingNoteWorkflowOwners[0]!==pendingNoteWorkflow)throw Error('Pending generated-note review state and autosave must have one workflow owner in use-pending-note-review-workflow.ts');
if(!prototypeSource.includes('usePendingNoteReviewWorkflow(')||!prototypeSource.includes('updateDraft:updatePendingNoteDraft')||!prototypeSource.includes('flush:flushPendingNoteDraft')||!prototypeSource.includes('waitForWrites:waitForPendingNoteWrites')||!prototypeSource.includes('replace:replacePendingNoteReview'))throw Error('Prototype must delegate pending-note state and autosave through the canonical workflow hook');
for(const marker of ['pendingNoteReviewRawRef','pendingNoteDraftRef','pendingNoteWriteTimer','pendingNoteWrite=useRef'])if(prototypeSource.includes(marker))throw Error(`Prototype must not own pending-note workflow state: ${marker}`);
const pendingNoteWorkflowSource=sourceByFile.get(pendingNoteWorkflow);
for(const marker of ['const writeQueue = useRef(Promise.resolve())','const writeTimer = useRef','validatePendingNoteReview(value)','makePendingNoteReview(draft, prior.turnId, prior.createdAt)','await update(prior, next)','writeQueue.current = write.catch(() => {})'])if(!pendingNoteWorkflowSource.includes(marker))throw Error(`Pending-note workflow owner is missing serialized draft lifecycle: ${marker}`);
const pendingCorrectionWorkflow=path.join(sourceRoot,'use-pending-correction-review.ts'),pendingCorrectionWorkflowOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+usePendingCorrectionReview\s*\(/g))pendingCorrectionWorkflowOwners.push(file);
if(pendingCorrectionWorkflowOwners.length!==1||pendingCorrectionWorkflowOwners[0]!==pendingCorrectionWorkflow)throw Error('Pending correction projection and focus refresh must have one owner in use-pending-correction-review.ts');
if(!prototypeSource.includes('usePendingCorrectionReview(')||!prototypeSource.includes('adoptSaved:adoptSavedReview')||!prototypeSource.includes('refresh:refreshSavedReview')||prototypeSource.includes('setPendingCorrection(')||/function\s+adoptSavedReview\s*\(/.test(prototypeSource)||/function\s+refreshSavedReview\s*\(/.test(prototypeSource))throw Error('Prototype must delegate pending correction validation and projection through its workflow hook');
const pendingCorrectionWorkflowSource=sourceByFile.get(pendingCorrectionWorkflow);
for(const marker of ['validatePendingCorrection(value)','readRef.current()','busyRef.current()','window.addEventListener(\'focus\', readSavedReview)','setError(\'Saved review unavailable\')'])if(!pendingCorrectionWorkflowSource.includes(marker))throw Error(`Pending correction workflow is missing projection/focus behavior: ${marker}`);
const processingActivity=path.join(sourceRoot,'use-processing-activity.ts'),processingActivityOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useProcessingActivity\s*\(/g))processingActivityOwners.push(file);
if(processingActivityOwners.length!==1||processingActivityOwners[0]!==processingActivity)throw Error('Local processing receipt state and persistence must have one workflow owner in use-processing-activity.ts');
if(!prototypeSource.includes('useProcessingActivity(')||!prototypeSource.includes('load:loadProcessingHistory')||!prototypeSource.includes('trace:traceProcessing')||prototypeSource.includes('recordProcessingOperation(')||prototypeSource.includes('setProcessingHistory(')||prototypeSource.includes('activeProcessing.current'))throw Error('Prototype must delegate processing receipt history and tracking through use-processing-activity.ts');
const processingActivitySource=sourceByFile.get(processingActivity);
for(const marker of ['const [records, setRecords] = useState<ActivityRecord[]>([])','const activeIds = useRef(new Set<string>())','const next = await read()','await persist(activity)','recordProcessingOperation(tool, input, work'])if(!processingActivitySource.includes(marker))throw Error(`Processing activity owner is missing receipt lifecycle behavior: ${marker}`);
const backupWorkflow=path.join(sourceRoot,'use-backup-restore-workflow.ts'),backupWorkflowOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useBackupRestoreWorkflow\s*\(/g))backupWorkflowOwners.push(file);
if(backupWorkflowOwners.length!==1||backupWorkflowOwners[0]!==backupWorkflow)throw Error('Backup export, file review and restore sequencing must have one workflow owner in use-backup-restore-workflow.ts');
const backupWorkflowSource=sourceByFile.get(backupWorkflow);
for(const marker of ['ports.settleWrites()','ports.reviewBackup(nextText)','ports.restore(text, review.expected, mode)','ports.restoreNote(text, review.expected, reviewingNote)','ports.restoreSettings(text, review.expected)','operationLock.current'])if(!backupWorkflowSource.includes(marker))throw Error(`Backup restore workflow is missing its serialized lifecycle behavior: ${marker}`);
if(!prototypeSource.includes('useBackupRestoreWorkflow(')||!prototypeSource.includes('onRestoreBackup={backupWorkflow.chooseFile}')||!prototypeSource.includes('backupInputRef={backupWorkflow.inputRef}')||!prototypeSource.includes('onBackupFile={file=>void backupWorkflow.previewFile')||prototypeSource.includes('previewRestore(')||prototypeSource.includes('const restoreFile=useRef'))throw Error('Prototype must delegate backup selection, review and restore to use-backup-restore-workflow.ts and the Local files picker');
const localFileActions=path.join(sourceRoot,'LocalFileActions.tsx'),localFileActionsSource=sourceByFile.get(localFileActions);
if(!localFileActionsSource.includes('ref={backupInputRef}')||!localFileActionsSource.includes("input.addEventListener('cancel',onBackupCancel)"))throw Error('Local files must bind Restore backup to the visible file input and report chooser cancellation');
const customToolInstall=path.join(sourceRoot,'custom-tool-package-install.ts'),customToolInstallOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+async\s+function\s+installCustomToolPackage\s*\(/g))customToolInstallOwners.push(file);
if(customToolInstallOwners.length!==1||customToolInstallOwners[0]!==customToolInstall)throw Error('Validated custom-tool package persistence and active-profile registration must have one owner in custom-tool-package-install.ts');
const customToolInstallSource=sourceByFile.get(customToolInstall);
for(const marker of ['options.settleWrites()','options.refreshSnapshot()','options.readFolders()','options.setNotes(latest=>addToolToActiveProfile([...latest,...created],options.id))','options.flush()'])if(!customToolInstallSource.includes(marker))throw Error(`Custom-tool package install owner is missing persistence behavior: ${marker}`);
if(!prototypeSource.includes('installCustomToolPackage({...toolPackageInstallPorts,files,id})')||!prototypeSource.includes('installCustomToolPackage({...toolPackageInstallPorts,files:review.files,id:verified.id})')||prototypeSource.includes('persistToolPackageFiles(')||prototypeSource.includes('addToolToActiveProfile('))throw Error('Prototype must delegate both custom-tool create/import installation flows to custom-tool-package-install.ts');
const productRuntimeWorkflow=path.join(sourceRoot,'use-product-runtime-assets.ts'),productRuntimeWorkflowOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useProductRuntimeAssets\s*\(/g))productRuntimeWorkflowOwners.push(file);
if(productRuntimeWorkflowOwners.length!==1||productRuntimeWorkflowOwners[0]!==productRuntimeWorkflow)throw Error('Session runtime readiness, progress and cancellation must have one owner in use-product-runtime-assets.ts');
const productRuntimeWorkflowSource=sourceByFile.get(productRuntimeWorkflow);
for(const marker of ['worker?.addEventListener(\'controllerchange\',invalidate)','controller.abort()','canReusePreparedRuntime(readyRef.current[role]===true,forceCheck)','setReady(current=>({...current,[role]:true}))','setReady(current=>({...current,[role]:false}))'])if(!productRuntimeWorkflowSource.includes(marker))throw Error(`Product runtime workflow is missing session lifecycle behavior: ${marker}`);
if(!prototypeSource.includes('useProductRuntimeAssets()')||prototypeSource.includes('prepareProductRuntimeAssets(')||prototypeSource.includes('verifyProductRuntimeAssets(')||prototypeSource.includes('setRuntimeAssetsReady(')||prototypeSource.includes('runtimeAssetAbort='))throw Error('Prototype must delegate runtime readiness, verification, progress and cancellation to use-product-runtime-assets.ts');
if(productRuntimeWorkflowSource.includes('registerAbortController')||productRuntimeWorkflowSource.includes('reportProgress'))throw Error('Product runtime ownership must not accept Search preparation controllers or progress');
const turnActivityPagesHook=path.join(sourceRoot,'use-turn-activity-pages.ts'),turnActivityPagesHookSource=sourceByFile.get(turnActivityPagesHook);
if(!prototypeSource.includes('refresh:refreshActivityPages')||prototypeSource.includes('activityPageVersion')||prototypeSource.includes('refreshVersion:'))throw Error('Prototype must trigger activity page refresh through the page lifecycle owner');
for(const marker of ['const [refreshVersion,setRefreshVersion]=useState(0)','refresh:()=>setRefreshVersion(value=>value+1)'])if(!turnActivityPagesHookSource.includes(marker))throw Error(`Turn activity page hook must own its refresh lifecycle: ${marker}`);
const searchPreparationWorkflow=path.join(sourceRoot,'use-search-asset-preparation.ts'),searchPreparationOwners=[];
for(const file of files)for(const match of sourceByFile.get(file).matchAll(/\bexport\s+function\s+useSearchAssetPreparation\s*\(/g))searchPreparationOwners.push(file);
if(searchPreparationOwners.length!==1||searchPreparationOwners[0]!==searchPreparationWorkflow)throw Error('Search model preparation cancellation and progress must have one owner in use-search-asset-preparation.ts');
const searchPreparationHookSource=sourceByFile.get(searchPreparationWorkflow),searchPreparationCore=sourceByFile.get(path.join(sourceRoot,'search-asset-preparation.ts'));
for(const marker of ['createSearchAssetPreparation(setProgress)','owner.current?.cancel()'])if(!searchPreparationHookSource.includes(marker))throw Error(`Search preparation hook is missing lifecycle ownership: ${marker}`);
for(const marker of ['new AbortController()','active.abort()','reportProgress(value)','reportProgress(\'\')'])if(!searchPreparationCore.includes(marker))throw Error(`Search preparation owner is missing cancellation/progress behavior: ${marker}`);
if(!prototypeSource.includes('useSearchAssetPreparation()')||!prototypeSource.includes('searchAssetPreparation.run(')||!prototypeSource.includes('searchAssetPreparation.cancel()')||/setSearchController:runtimeAssets|onSearchProgress:runtimeAssets/.test(prototypeSource))throw Error('Prototype must route Search preparation through its lifecycle owner, separate from product runtime assets');
const rolePreparation=sourceByFile.get(path.join(sourceRoot,'preparation-role-assets.ts'));
if(rolePreparation.includes('new AbortController()')||rolePreparation.includes('setSearchController')||rolePreparation.includes('onSearchProgress'))throw Error('Configured role dispatch must not own Search operation lifecycle');
const memoryRecoverStart=storeSource.indexOf('async recoverMemory('),memoryRecoverEnd=storeSource.indexOf('\n async ',memoryRecoverStart+1),memoryRecoverBody=storeSource.slice(memoryRecoverStart,memoryRecoverEnd<0?undefined:memoryRecoverEnd);
if(!memoryRecoverBody.includes('this.startTransaction')||!memoryRecoverBody.includes('planMemoryRecovery(')||!memoryRecoverBody.includes('objectStore('))throw Error('KnowledgeStore.recoverMemory must retain CAS validation and atomic IndexedDB writes');
const conversation=path.join(sourceRoot,'conversation.ts');
for(const owner of ['dialogue-planner.ts','dialogue-agent.ts'])if(graph.get(conversation)?.includes(path.join(sourceRoot,owner)))throw Error(`conversation.ts must not re-export or import ${owner}`);
const edgeCount=[...graph.values()].reduce((count,edges)=>count+edges.length,0);
console.log(`Architecture contracts / knowledge owners / deferred backup dependency / acyclic source graph: PASS · ${files.length} source files · ${testFiles.length} test sources checked for contract ownership · ${edgeCount-importTypeEdges-dynamicImportEdges} static imports · ${importTypeEdges} inline type-import edges · ${dynamicImportEdges} literal dynamic imports · 0 cycles`);
