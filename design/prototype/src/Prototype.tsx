import speechLanguages from './speech-languages.json';
function speechLanguageLabel(code:string){const fallback:Record<string,string>={ba:'Bashkir',bo:'Tibetan'};try{const name=new Intl.DisplayNames(['en'],{type:'language'}).of(code);return name&&name!==code?name:fallback[code]??code;}catch{return fallback[code]??code;}}
import {failedStagingNames,leasedStagingNames,retrySessionStaging} from './staging-cleanup';
import {MemoryItem} from './MemoryItem';
import {AppearanceSettings} from './AppearanceSettings';
import {calculationExecutionSource,calculationCitationAnswer} from './execution-source';
import {runCalculationAction} from './calculation-action';
import {CorrectionComparison} from './CorrectionComparison';
import {NoteSources} from './NoteSources';
import {StartupRecovery} from '../product/StartupRecovery';
import {startupGate} from '../product/startup-recovery';
import {useComposerDraft} from './composer-draft';
import {useTurnActivityPages} from './use-turn-activity-pages';
import {PendingCorrectionConflictError,validatePendingCorrection,pendingCorrectionProblem,PENDING_CORRECTION_STATE,type PendingCorrection} from './pending-correction';
import {makePendingNoteReview,validatePendingNoteReview,PENDING_NOTE_REVIEW_STATE,type PendingNoteReview,type PendingNoteDraft} from './pending-note-review';
import {executeDeviceModelTest} from './device-model-test-runner.ts';
import {startDeviceTestSuite} from './device-test-suite';
import {executeScheduledAnswer} from './scheduled-answer';
import {createModelExecutionManager} from './model-execution';
import {createSubmissionController,submissionStageLabel,type SubmissionState} from './submission-controller';
import {executeSubmission,type ComposerAttachment} from './submission-workflow';
import {makeAnswerCopyReview,makeDialogueCopyReview,selectDialogueCopy,reviewedDialogueCopy,type DialogueCopyReview} from './dialogue-copy';
import {DialogueCopySource} from './DialogueCopySource';
import {runtimeStatus} from './runtime-status';
import {useToastQueue} from './useToastQueue';
import {harnessGuidanceBytes,validateHarnessGuidance} from './harness-guidance';
import {useGuidanceDraft} from './useGuidanceDraft';
import {diagnoseModelIssues,modelIssueAction} from './model-diagnostics';
import type {ModelRole} from './model-role-contract.ts';
import {readDialogueRecovery} from './dialogue-recovery';
import {offlineShellStatus,subscribeOfflineShell,initializeOfflineShell,prepareOfflineAppShell,refreshAppVersion,activeAppBuild,enforceOfflineNetwork,checkOfflineAppShell,repairOfflineAppShell,createOfflineShellHealthProbe} from './offline-shell';
import {CorrectionConflictError} from './note-corrections';
import {searchResultRows,searchDisplayStatus} from './search-display';
import {SemanticSearchSettings} from './SemanticSearchSettings';
import {LocalFileActions} from './LocalFileActions';
import {configureSemanticSearchRuntime,getSemanticSearchRuntime} from './semantic-search-session';
import {useMemorySemanticSearch} from './use-memory-semantic-search';
import {orderMemorySearchNotes} from './memory-search-order';
import {shouldShowMemoryEmptyState} from './memory-listing-state';
import type {FileResult} from './file-result-contract';
// @ts-expect-error Shared search folding is JavaScript.
import {normalizeSearchText} from '../../../dist/core.js';
import {readDeviceStorage,requestStorageProtection,storageBytes,type DeviceStorage} from './device-storage';
import {videoCapabilityStatus,processorAssetControls} from './local-capabilities';
import {requireVisionWebGPU} from './vision-webgpu';
import {selectedTextFileGuidance,selectedDecisionFileGuidance,mediaReadingStatus} from './model-file-guidance';
import {canAddModel,modelCatalogStatus,textModelChoiceHint} from './model-catalog-status'; import {describeTextDeviceCheck} from './text-device-check';
import {useTextDeviceCheck} from './use-text-device-check.ts';
import {speechReady as preparedSpeech} from './speech-assets';
import {ocrReady as preparedOcr} from './ocr-assets';
import {initialPreparationPlan,preparationEstimateMayBeTooLarge,preparationRoles,runInitialPreparation,assertPreparationSettings,textPreparationStatus,type InitialPreparation} from './initial-preparation';
import type {PreparationRole} from './preparation-role-contract.ts';
import {textModelControls} from './text-model-controls';
import {ModelLoadFeedback} from './ModelLoadFeedback';
import {requiresLargeContextLoadConfirmation} from './large-context-load';
import {TextModelSettingsSection} from './TextModelSettingsSection.tsx';
import {textExecutionIdentity,textExecutionQuantization,textExecutionRoute} from './text-execution-route';
import type {CustomDecisionModel,CustomLocalModel,CustomSpeechModel,CustomVisionModel} from './model-registry-contract.ts';
import type {HuggingFaceModelFile,HuggingFaceRepository} from './huggingface-models';
import {inspectCustomDecisionModel,importCustomDecisionModel} from './decision-assets';
import {inspectCustomSpeechModel,importCustomSpeechModel} from './custom-speech-assets';
import {inspectCustomVisionModel,importCustomVisionModel} from './custom-vision-assets.ts';
// @ts-expect-error Shared bounded model inspector is JavaScript.
import {inspectLocalModel,localTextContextOptions} from '../../../dist/local-models.js';
import {getSpeechManifest,speechModelProvenance} from './speech-models';
// @ts-expect-error Shared baseline key policy is JavaScript.
import {isSubmitKey} from '../../../dist/input-events.js';
import {createReviewedFileSaver} from './reviewed-file-save';
import {saveCapturedNote,type CapturedNoteRequest} from './captured-note-workflow';
import {currentScheduleExecution,scheduleStatus,scheduleRunAction} from './task-status';
import {executionAtRevision} from './execution-selection.ts';
import {createDialogueWriter} from './dialogue-writer';
import {createFileFocusQueue,withWorkingFile,withoutWorkingFile} from './working-file';
import type {WorkingFile} from './working-file-contract.ts';
import type {Task} from './task-record-contract.ts';
import {useDecision} from './useDecision';
import {readingStatus,type ReviewedText} from './input-readings';
import {useOcr} from './useOcr';
import {OCR_LANGUAGES,ocrLanguageLabel,type OcrLanguage} from './ocr-assets';
import {ocrCitationRegion,type OcrText} from './ocr-text';
import {AssetOperationGate,decisionAssetInput,textAssetInput,speechAssetInput,ocrAssetInput,visionAssetInput,visionDescriptionInput,searchAssetInput,type AssetTool} from './asset-activity';
import {recordProcessingOperation,type ProcessingTool} from './processing-history';
import {appendDiagnosticLog,clearDiagnosticLogs,readDiagnosticLogs,type DiagnosticLog} from './diagnostic-logs';
import {runDeviceDiagnostics,formatDeviceDiagnosticReport,isStandalonePwa,completeOfflineRestartReport,completeInterruptedOfflineRestartReport} from './device-diagnostics';
import {readOfflineRestartMarker,writeOfflineRestartMarker,clearOfflineRestartMarker,claimOfflineRestartAttempt,readSavedDeviceTestReport,isCurrentDeviceTestReport,writeSavedDeviceTestReport,clearSavedDeviceTestReport} from './device-diagnostic-storage';
import type {DeviceTestMode,DeviceModelTestMode,OfflineRestartMarker,DeviceDiagnosticReport} from './device-test-contract';
import {formatDiagnosticHandoff} from './diagnostic-report-copy';
import {resolveToolNotes,listMemoryEntries} from './tools/tool-host';
import type {CustomToolCapability,CustomToolPackage,CustomToolSourceRecord} from './custom-tool-types';
import {CUSTOM_TOOL_CAPABILITIES} from './custom-tool-types';
import {ToolImportReview} from './ToolImportReview';
import {ToolPackageDraftSheet,type ToolPackageDraftFieldPatch,type ToolPackageDraftView} from './ToolPackageDraftSheet';
import {addToolToActiveProfile,hasLegacyStandardDefault,prepareHarnessProfileChange,prepareLegacyStandardReview,prepareToolLimitReview} from './harness-profile-review';
import {HarnessProfileReview,profileToolsLabel} from './HarnessProfileReview';
import {BuiltinToolSettings} from './BuiltinToolSettings';
import {setBuiltinToolEnabled} from './builtin-tool-preferences';
import {copyDiagnosticReport,revealAndSelectDiagnosticReport} from './diagnostic-report-copy';
import {prepareProductRuntimeAssets,verifyProductRuntimeAssets,productRuntimeAssetInput,productRuntimeProgressLabel,runtimeRoleForModelEngine,runtimeRoleForPreparation,prepareTextAssets,canReusePreparedRuntime,type ProductRuntimeRole,type ProductRuntimeProgress,type ProductRuntimeResult} from './product-runtime-assets';
import {prepareRoleAssets,type PreparedRole,type PreparationRoleServices} from './preparation-role-assets.ts';
import {isPdf,pdfCitationPage,type PdfText} from './pdf-text';
import {AttachmentPreviewSheet} from './AttachmentPreviewSheet';
import {MediaSettingsScreen} from './MediaSettingsScreen';
import type {ActivityRecord} from './activity-contract.ts';
import {ProcessingHistorySheet} from './ProcessingHistorySheet';
import {TurnActivitySheet} from './TurnActivitySheet';
import {VersionHistorySheet} from './VersionHistorySheet';
import {LiveTextWork} from './LiveTextWork';
import {shouldShowLiveTextWork} from './live-text-work';
import {TrashSheet} from './TrashSheet';
import {ConversationSessionsSheet} from './ConversationSessionsSheet';
import {voicePrompt,bindVoice} from './voice-input';
import {transcriptCitationRange} from './transcript-citation';
import {startRecording} from './recording-session';
import {createOriginalLoader} from './original-loader';
import {MicrophoneGate} from './speech-control';
import {saveReviewedMedia} from './reviewed-media-save';
import {useSpeech} from './useSpeech';
import {useVision} from './useVision';
import {makeTranscript,type Transcript} from './speech-transcript';
import {MetadataWriter} from './metadata-writer';
import {PreviewSelection} from './preview-selection';
import {stateHash} from './backup-hash';
import {canUndoCorrection,loadCorrectionHistory,runReviewedCorrection,type CorrectionProposal,type CorrectionReceipt} from './note-corrections';
import type {TextToolReceipt} from './text-transform-contract';
import {emptyDialogue,validateDialogue,completeTurn,dialogueTurnStatus,groupRepeatedFailedTurns,type DialogueDisplayGroup} from './conversation';
import type {Dialogue,DialogueTurn} from './dialogue-contract.ts';
import type {SourceRef} from './source-reference-contract';
import type {ConversationSessions} from './conversation-sessions';
import {useTasks,type TaskView} from './useTasks';
import {ScheduleScreen} from './ScheduleScreen';
import {ScheduleTaskActionsSheet} from './ScheduleTaskActionsSheet';
import {ScheduleEditorSheet} from './ScheduleEditorSheet';
import {ScheduleRunDetails} from './ScheduleRunDetails';
import {SettingsHomeScreen} from './SettingsHomeScreen';
import {AssistantInstructionsSettings} from './AssistantInstructionsSettings';
import {ConnectionSettingsScreen} from './ConnectionSettingsScreen';
import {FeedbackPanel} from './FeedbackPanel';
import type {RecoveryAction,RecoveryBatch,PurgeMemoryOptions,TrashPurgeSummary} from './memory-trash-contract.ts';
import type {NoteView} from './knowledge-contract';
import {createNewNoteView,newNoteSourceRef} from './note-creation';
import {prepareOriginal,TEXT_ATTACHMENT_ACCEPT,originalMime,originalKind,originalText,readOriginal,originalRef,checkAttachmentBatch,type OriginalAsset} from './original-assets';
import type {OriginalRef} from './original-ref-contract';
import {makeVisionText,type VisionText} from './vision-text';
import {videoVisionCitationRange} from './video-observations';
import {taskDefinition,parseTask} from './task-records';
import {useBonsai} from './useBonsai';
import {knowledge,useKnowledge} from './useKnowledge';
// @ts-expect-error Shared baseline is plain JavaScript.
import {localRequest} from '../../../dist/requests.js';
import { ReferenceCard } from './ReferenceCard';
import {SourceCitationPreview,type SourceCitationPreviewModel} from './SourceCitationPreview';
import type {WebCitation} from './web-evidence';
import {CitationReview} from './CitationReview';
import { nextScheduleOccurrence, nextDefaultScheduleDate, repeatOptions, localDate } from './schedule-time';
import type {ScheduleRule} from './task-record-contract.ts';
import { initialPreferenceNotes, readPreferenceWithFallback, updatePreference, recoverPreferenceRecord, type PreferenceGroup } from './preference-records';
import { builtinToolNotes } from './tool-definitions';
import { builtinPackageNotes,builtinToolPackages,builtinToolRegistry } from './tool-package-records';
import { settings } from './app-settings';
import {modelSetsFor,matchingModelSet,modelSetAssetBytes,modelSetGroup,type ModelSetId} from './model-sets';
import {useModelSetWorkflow} from './use-model-set-workflow.ts';
import {ModelSetSheets,type ModelSetSheetsView} from './ModelSetSheets';
import { deletionContents, canRestore, trashLocation } from './memory-trash';
import { memoryFilePath as filePath, memoryFolderPath as folderPath, suggestedNoteName, SYSTEM_FOLDERS, isSystemFolder, MAX_FOLDER_DEPTH } from './memory-paths';
import { memoryBreadcrumbs, memoryFolderEntries, memoryNoteMatchesScope, memoryCreationFolder, type MemoryScope } from './memory-navigation';
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {DeferredViewBoundary} from './DeferredViewBoundary';
import {applyLocalFont,localFontStore} from './local-fonts';
import type {LocalFont} from './local-font-contract.ts';
import {appearancePaletteStyle} from './appearance-palette';
import {runDeviceMemorySmokeTest} from './device-memory-smoke';
import {readViewLocation,saveViewLocation,type Page,type SettingsPanel} from './view-location';
import { FolderSimple, Camera, Microphone, PaperPlaneTilt, FileText, CaretRight, CaretDown, ArrowLeft, ArrowClockwise, WifiHigh, WifiSlash, X, Plus, Check, Clock, Bell, DotsThree, Trash, Play } from '@phosphor-icons/react';
import {CorrectionTargetSheet,useCorrectionTargetChoice} from './CorrectionTargetSheet';
import {SourcedCalculationSheet,useSourcedCalculationReview} from './SourcedCalculationSheet';
import {MemoryCreationSheet} from './MemoryCreationSheet';
import {BackupRestoreSheet} from './BackupRestoreSheet';
import {FanNavigation} from './FanNavigation';
import { BottomSheet, KeyboardInput, KeyboardTextarea, MobileScroll, useKeyboard, useKeyboardInsets } from './mobile';

type Schedule = TaskView;
type Attachment = ComposerAttachment;
type Message = {turnId:string;text:string;attachments:Attachment[];results?:SourceRef[];files?:FileResult[];status?:string;answer?:string;refs?:SourceRef[];toolCalls?:TextToolReceipt[];activity?:ActivityRecord[];earlierAttempts?:Pick<DialogueTurn,'id'|'status'|'activity'>[]};
type ItemTarget = {kind:'file'|'folder';value:string;label:string;revision?:number};
type Note = NoteView;

const HuggingFacePicker=lazy(()=>import('./HuggingFacePicker').then(module=>({default:module.HuggingFacePicker})));
const DiagnosticsSettings=lazy(()=>import('./DiagnosticsSettings').then(module=>({default:module.DiagnosticsSettings})));
const ToolTestPanel=lazy(()=>import('./ToolTestPanel').then(module=>({default:module.ToolTestPanel})));
const HelpPage=lazy(()=>import('./HelpPage').then(module=>({default:module.HelpPage})));
const LicensesPage=lazy(()=>import('./LicensesPage').then(module=>({default:module.LicensesPage})));
const customToolStarterCode='({ input }) => ({ value: input.query })';
const customToolStarterInstructions='Use this tool when its purpose matches the request.';
const customToolStarterInputSchema=JSON.stringify({type:'object',required:['query'],additionalProperties:false,properties:{query:{type:'string',minLength:1,maxLength:2000}}},null,2);
const RECENT_CHAT_TURNS=24;

const builtInDecisionModels=settings.models.decision;
const initialNotes: Note[] = [
  ...builtinToolNotes,
  ...builtinPackageNotes,
  ...initialPreferenceNotes,
];


configureSemanticSearchRuntime(modelId=>knowledge.createSemanticSearchRuntime(modelId));

function TurnStatus({turnId,children,stale=false}:{turnId:string;children:ReactNode;stale?:boolean}){
 const key='babelshelf-hidden-turn-status:'+turnId;
 const [hidden,setHidden]=useState(()=>{try{return stale||sessionStorage.getItem(key)==='1';}catch{return stale;}});
 useEffect(()=>{if(stale)setHidden(true);},[stale]);
 function setVisibility(next:boolean){setHidden(next);try{if(next)sessionStorage.setItem(key,'1');else sessionStorage.removeItem(key);}catch{/* Status remains available for this page. */}}
 return hidden?<button className="quiet-button" onClick={()=>setVisibility(false)}>Show previous status</button>:<div className="turn-status">{children}<button className="quiet-button" onClick={()=>setVisibility(true)}>Dismiss status</button></div>;
}

export default function Prototype() {
 const assetGate=useRef(new AssetOperationGate()),assetCancelled=useRef(false),runtimeAssetAbort=useRef<AbortController|null>(null),[assetAction,setAssetAction]=useState<AssetTool|null>(null);
 const [textTestStatus,setTextTestStatus]=useState('');
 const microphoneGate=useRef(new MicrophoneGate()),transcriptLock=useRef(false);const [permissionPending,setPermissionPending]=useState(false);
  const speechEpoch=useRef(0),recorder=useRef<MediaRecorder|null>(null);const cancelRecording=useRef<(()=>void)|null>(null);
 const ocrController=useRef<AbortController|null>(null),ocrLock=useRef(false),[ocrReading,setOcrReading]=useState(false),[ocrProgress,setOcrProgress]=useState(''),[ocrReview,setOcrReview]=useState<{id:string;asset:OriginalAsset;value:OcrText;fresh:boolean;url:string}|null>(null);
 const pdfController=useRef<AbortController|null>(null),pdfLock=useRef(false),[pdfReading,setPdfReading]=useState(false),[pdfProgress,setPdfProgress]=useState(''),[pdfReview,setPdfReview]=useState<{id:string;asset:OriginalAsset;value:PdfText;fresh:boolean}|null>(null);
 const speechDecodeLock=useRef(false);const [speechReading,setSpeechReading]=useState(false),[speechError,setSpeechError]=useState('');
 const [visionPrompt,setVisionPrompt]=useState('Describe this image.'),[visionOutput,setVisionOutput]=useState(''),[visionError,setVisionError]=useState(''),[visionReceipt,setVisionReceipt]=useState<{id:string;asset:OriginalAsset;fresh:boolean;value:VisionText}|null>(null),[visionSaving,setVisionSaving]=useState(false);const visionSaveLock=useRef(false),visionStopped=useRef(false);
 const [recording,setRecording]=useState(false),[transcript,setTranscript]=useState<{id:string;asset:OriginalAsset;value:Transcript;fresh:boolean;url:string}|null>(null),[transcriptSaving,setTranscriptSaving]=useState(false);
 const keyboard=useKeyboard(), {bottomInset,availableHeight,keyboardHeight}=useKeyboardInsets();
 const [initialView]=useState(readViewLocation);const [page,setPage]=useState<Page>(initialView.page);const [draft,setDraft,draftError]=useComposerDraft();
 const [deviceStorage,setDeviceStorage]=useState<DeviceStorage|null>(null),[storageProtectionBusy,setStorageProtectionBusy]=useState(false),[storageProtectionMessage,setStorageProtectionMessage]=useState('');
 const textDeviceDiagnostic=useTextDeviceCheck(),{result:textDeviceCheck,checking:textDeviceChecking,error:textDeviceError}=textDeviceDiagnostic;
 const [messages,setMessages]=useState<DialogueDisplayGroup[]>([]),[visibleMessageCount,setVisibleMessageCount]=useState(RECENT_CHAT_TURNS),[opened,setOpenedState]=useState<string|null>(null);
 const lastRenderedTurnCount=useRef(0);
 const historyEpoch=useRef(0);function setOpened(id:string|null){previewSelection.current.cancel();historyEpoch.current++;setOpenedState(id);}
 const previewSelection=useRef(new PreviewSelection()),previewMounted=useRef(true);
 const dialogue=useRef<Dialogue>(emptyDialogue()),storedDialogue=useRef<Dialogue|undefined>(undefined),sendLock=useRef(false),liveAttachments=useRef(new Map<string,Attachment>()),conversationLock=useRef(false);
 const [conversationSessions,setConversationSessions]=useState<ConversationSessions|null>(null);
 const conversationElement=useRef<HTMLElement>(null),composerElement=useRef<HTMLDivElement>(null);const [composerHeight,setComposerHeight]=useState(0);
 const [dialogueReady,setDialogueReady]=useState(false),[dialogueError,setDialogueError]=useState('');
 const {notes,setNotes,ready:storageReady,pending:storagePending,error:storageError,flush:flushStorage,refresh:refreshStorage,refreshSnapshot}=useKnowledge(initialNotes);
 const [recoveringGroup,setRecoveringGroup]=useState<PreferenceGroup|null>(null),preferenceRecoveryLock=useRef(false);
 function renderDialogue(value:Dialogue){
  setMessages(groupRepeatedFailedTurns(value.turns));
  if(value.turns.length>lastRenderedTurnCount.current)setVisibleMessageCount(RECENT_CHAT_TURNS);
  lastRenderedTurnCount.current=value.turns.length;
 }
 useEffect(()=>{if(!storageReady)return;let alive=true;knowledge.ensureConversationSessions().then(async sessions=>{if(!alive)return;setConversationSessions(sessions);const value=await knowledge.getState<Dialogue>('dialogue');if(!alive)return;storedDialogue.current=value;dialogue.current=value?validateDialogue(value):emptyDialogue();renderDialogue(dialogue.current);setDialogueReady(true);}).catch(e=>{if(alive)setDialogueError(e.message);});return()=>{alive=false;};},[storageReady]);
 const writeDialogue=async(value:Dialogue,refs?:SourceRef[],metadata?:import('./source-metadata-contract').SourceMetadataGuard[])=>{if(refs?.length||metadata?.length)await knowledge.compareGroundedDialogue(storedDialogue.current,value,refs??[],metadata);else await knowledge.compareState('dialogue',storedDialogue.current,value);storedDialogue.current=value;dialogue.current=value;renderDialogue(value);};
 const dialogueWriter=useRef<ReturnType<typeof createDialogueWriter>|null>(null);if(!dialogueWriter.current)dialogueWriter.current=createDialogueWriter(()=>dialogue.current,writeDialogue);
 async function saveDialogue(value:Dialogue){await dialogueWriter.current!.replace(value);}
 async function finishTurn(id:string,value:Partial<Omit<DialogueTurn,'id'|'user'>>,guardSources?:SourceRef[],metadata?:import('./source-metadata-contract').SourceMetadataGuard[]){await dialogueWriter.current!.update(current=>completeTurn(current,id,{...value,...(metadata?.length&&value.answer?{sourceMetadataGuards:structuredClone(metadata)}:{})}),guardSources,metadata);}
 const fileFocusQueue=useRef<ReturnType<typeof createFileFocusQueue>|null>(null);if(!fileFocusQueue.current)fileFocusQueue.current=createFileFocusQueue(()=>dialogue.current,(value,remove)=>dialogueWriter.current!.update(current=>remove?withoutWorkingFile(current,remove):withWorkingFile(current,value.currentFile!)));
 const inputFile=dialogue.current.currentFile,inputFileNote=inputFile?notes.find(note=>note.id===inputFile.noteId):undefined;
 const inputFilePath=inputFileNote&&inputFile?(inputFileNote.paths?.[inputFile.revision-1]??inputFileNote.path):'File';
 const inputFileStatus=!inputFileNote?'Unavailable':inputFileNote.version!==inputFile?.revision?'Changed':'';
 const [dialogueReloading,setDialogueReloading]=useState(false);const dialogueReloadLock=useRef(false);
 async function reloadConversation(){
  if(dialogueReloadLock.current||sendLock.current||backupLock.current||page!=='input'||sheet||editing||taskController.active||bonsai.busy||decision.busy)return;
  dialogueReloadLock.current=true;sendLock.current=true;setDialogueReloading(true);
  try{
   const recovered=await readDialogueRecovery([fileFocusQueue.current!.settled(),dialogueWriter.current!.settled()],()=>knowledge.getState<Dialogue>('dialogue'));
   storedDialogue.current=recovered.stored;dialogue.current=recovered.value;pendingWorkingFile.current=undefined;
   dialogueWriter.current=createDialogueWriter(()=>dialogue.current,writeDialogue);
   fileFocusQueue.current=createFileFocusQueue(()=>dialogue.current,(value,remove)=>dialogueWriter.current!.update(current=>remove?withoutWorkingFile(current,remove):withWorkingFile(current,value.currentFile!)));
   renderDialogue(recovered.value);setDialogueError('');setLastDirectSave(null);
  }catch(e){setDialogueError((e as Error).message);}finally{sendLock.current=false;dialogueReloadLock.current=false;setDialogueReloading(false);}
 }
 const pendingWorkingFile=useRef<WorkingFile|undefined>(undefined);
 const submissionController=useRef<ReturnType<typeof createSubmissionController>|null>(null);
 submissionController.current??=createSubmissionController();
 const [submissionState,setSubmissionState]=useState<SubmissionState>(submissionController.current.state);
 const sending=submissionState.phase==='running'||submissionState.phase==='stopping',chatProgress=submissionState.progress,inputReadProgress=submissionState.reading;
 useEffect(()=>{const controller=submissionController.current!;return controller.subscribe(state=>{sendLock.current=controller.busy;setSubmissionState(state);});},[]);
 function stopInput(){if(!submissionController.current!.stop())return;speech.stop();vision.stop();bonsai.stop();decision.stopIfBusy();}
 useEffect(()=>()=>{submissionController.current!.stop();},[]);
 const [offlineApp,setOfflineApp]=useState(offlineShellStatus);useEffect(()=>{setOfflineApp(offlineShellStatus());return subscribeOfflineShell(()=>setOfflineApp(offlineShellStatus()));},[]);
 const [appRefreshing,setAppRefreshing]=useState(false);
 const appRefreshLock=useRef(false),appRefreshState=useRef({blocked:true,online:false});
 const observedController=useRef(navigator.serviceWorker?.controller??null),pageNeedsReload=useRef(false);
 const [diagnosticBuild,setDiagnosticBuild]=useState('Not checked'),[runtimeAssetsReady,setRuntimeAssetsReady]=useState<Partial<Record<ProductRuntimeRole,boolean>>>({});
 useEffect(()=>{const worker=navigator.serviceWorker,invalidate=()=>setRuntimeAssetsReady({});worker?.addEventListener('controllerchange',invalidate);return()=>worker?.removeEventListener('controllerchange',invalidate);},[]);
 const [deviceTestRunning,setDeviceTestRunning]=useState(false),[deviceModelTesting,setDeviceModelTesting]=useState(false),[deviceTestReport,setDeviceTestReport]=useState(()=>readSavedDeviceTestReport(localStorage)),[offlineRestartMarker,setOfflineRestartMarker]=useState<OfflineRestartMarker|null>(null),offlineResumeAutoRun=useRef(false),deviceModelTestAbort=useRef<AbortController|null>(null);
 const deviceTestReportText=useMemo(()=>deviceTestReport?formatDeviceDiagnosticReport(deviceTestReport):'',[deviceTestReport]);
 const deviceSuiteLock=useRef(false);const [deviceTestMode,setDeviceTestMode]=useState<DeviceTestMode>(()=>typeof navigator!=='undefined'&&isStandalonePwa(typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches,(navigator as Navigator&{standalone?:boolean}).standalone)?'quick':'app');
 const [deviceTestStage,setDeviceTestStage]=useState('');
 const [deviceTestContextTokens,setDeviceTestContextTokens]=useState<number>();
 const [deviceTestElapsedMs,setDeviceTestElapsedMs]=useState(0),deviceTestStartedAt=useRef<number|null>(null);
 useEffect(()=>{if(!deviceTestRunning&&!deviceModelTesting)return;const started=deviceTestStartedAt.current??Date.now();const tick=()=>setDeviceTestElapsedMs(Date.now()-started);tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer);},[deviceTestRunning,deviceModelTesting]);
 const offlineRestartStartedInPage=useRef(false);
 const customFile=useRef<HTMLInputElement>(null),customDecisionFile=useRef<HTMLInputElement>(null),customSpeechFile=useRef<HTMLInputElement>(null),customVisionFile=useRef<HTMLInputElement>(null),customAbort=useRef<AbortController|null>(null),hfAbort=useRef<AbortController|null>(null);const [customReview,setCustomReview]=useState<{model:CustomLocalModel;files:File[];remove?:()=>Promise<void>}|null>(null),[customDecisionReview,setCustomDecisionReview]=useState<{model:CustomDecisionModel;files:File[]}|null>(null),[customSpeechReview,setCustomSpeechReview]=useState<{model:CustomSpeechModel;files:File[];status:'execution-not-tested'}|null>(null),[customVisionReview,setCustomVisionReview]=useState<{model:CustomVisionModel;files:File[];status:'execution-not-tested'}|null>(null),[customProgress,setCustomProgress]=useState(''),[customBusy,setCustomBusy]=useState(false),[hfBusy,setHfBusy]=useState(false),[hfProgress,setHfProgress]=useState(''),[hfError,setHfError]=useState('');
 const cleanupRetries=useRef<(()=>Promise<void>)[]>([]),[cleanupPending,setCleanupPending]=useState(()=>{try{return failedStagingNames(localStorage).length>0||leasedStagingNames(localStorage).length>0;}catch{return true;}}),[cleanupBusy,setCleanupBusy]=useState(false);
 function rememberCleanup(remove:()=>Promise<void>){if(!cleanupRetries.current.includes(remove))cleanupRetries.current.push(remove);setCleanupPending(true);}
 useEffect(()=>{const sync=(event:StorageEvent)=>{if(event.key!==null&&!event.key.startsWith('babelshelf.model-cleanup.v1:')&&!event.key.startsWith('babelshelf.model-staging.v1:'))return;try{setCleanupPending(cleanupRetries.current.length>0||failedStagingNames(localStorage).length>0||leasedStagingNames(localStorage).length>0);}catch{setCleanupPending(true);}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
 async function retryModelCleanup(){if(cleanupBusy)return;setCleanupBusy(true);try{const pending=cleanupRetries.current.splice(0);try{const result=await retrySessionStaging(pending,localStorage,navigator.storage);cleanupRetries.current.push(...result.pending);const remains=result.failed||cleanupRetries.current.length>0;setCleanupPending(remains);toast(remains?'Files still in use or cleanup failed':'Temporary files removed');}catch{cleanupRetries.current.push(...pending);setCleanupPending(true);toast('Temporary model file not removed');}}finally{setCleanupBusy(false);}}
 const [initialPrep,setInitialPrep]=useState<InitialPreparation|null>(null),[initialPrepBusy,setInitialPrepBusy]=useState(false),[initialPrepStatus,setInitialPrepStatus]=useState('');
 const modelImport=useRef<HTMLInputElement>(null),decisionImport=useRef<HTMLInputElement>(null),visionImport=useRef<HTMLInputElement>(null);const restoreFile=useRef<HTMLInputElement>(null);const [restoreText,setRestoreText]=useState(''),[restoreReview,setRestoreReview]=useState<Awaited<ReturnType<typeof knowledge.reviewBackup>>|null>(null),[backupBusy,setBackupBusy]=useState(false),[backupPickerStatus,setBackupPickerStatus]=useState('');const backupLock=useRef(false);const [reviewingSettings,setReviewingSettings]=useState(false),[reviewingNote,setReviewingNote]=useState<string|null>(null);
 const [operation,setOperation]=useState<TextToolReceipt|null>(null);
 const [processingHistory,setProcessingHistory]=useState<ActivityRecord[]>([]);const activeProcessing=useRef(new Set<string>());
 const [webCitations,setWebCitations]=useState<Record<string,WebCitation[]>>({});
 const [activityTurn,setActivityTurn]=useState<string|null>(null);
 const [correctionStale,setCorrectionStale]=useState(false);const [correction,setCorrection]=useState<CorrectionProposal|null>(null),[correctionTurn,setCorrectionTurn]=useState<string|null>(null),[correctionError,setCorrectionError]=useState(''),[correctionSaving,setCorrectionSaving]=useState(false),[correctionReceipts,setCorrectionReceipts]=useState<CorrectionReceipt[]>([]);const [settingsRecoveryHistory,setSettingsRecoveryHistory]=useState<Awaited<ReturnType<typeof knowledge.settingsRecoveryHistory>>>([]);
 const [pendingCorrection,setPendingCorrection]=useState<PendingCorrection|null>(null),[pendingCorrectionRaw,setPendingCorrectionRaw]=useState<unknown>(undefined),[pendingCorrectionError,setPendingCorrectionError]=useState('');
  const [pendingNoteReview,setPendingNoteReview]=useState<PendingNoteReview|null>(null),[pendingNoteReviewRaw,setPendingNoteReviewRaw]=useState<unknown>(undefined),[pendingNoteReviewError,setPendingNoteReviewError]=useState('');
  const pendingNoteReviewRawRef=useRef<PendingNoteReview|null>(null),pendingNoteDraftRef=useRef<PendingNoteDraft|null>(null),pendingNoteWrite=useRef(Promise.resolve()),pendingNoteWriteTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  function adoptSavedNoteReview(value:unknown){pendingNoteReviewRawRef.current=value===undefined?null:(value as PendingNoteReview);setPendingNoteReviewRaw(value);if(value===undefined){setPendingNoteReview(null);setPendingNoteReviewError('');pendingNoteDraftRef.current=null;return;}try{const review=validatePendingNoteReview(value);pendingNoteReviewRawRef.current=review;pendingNoteDraftRef.current=structuredClone(review.note);setPendingNoteReview(review);setPendingNoteReviewError('');}catch{pendingNoteReviewRawRef.current=null;setPendingNoteReview(null);setPendingNoteReviewError('Saved note review unavailable');}}
  async function refreshSavedNoteReview(){const value=await knowledge.getState<unknown>(PENDING_NOTE_REVIEW_STATE);adoptSavedNoteReview(value);return value;}
 function adoptSavedReview(value:unknown){setPendingCorrectionRaw(value);if(value===undefined){setPendingCorrection(null);setPendingCorrectionError('');return;}try{setPendingCorrection(validatePendingCorrection(value));setPendingCorrectionError('');}catch{setPendingCorrection(null);setPendingCorrectionError('Saved review unavailable');}}
 async function refreshSavedReview(){const value=await knowledge.getState<unknown>(PENDING_CORRECTION_STATE);adoptSavedReview(value);return value;}
 const correctionLock=useRef(false),correctionReview=useRef(false),taskReview=useRef(false),scheduleSaveLock=useRef(false);
 const [scheduleTurn,setScheduleTurn]=useState<string|null>(null),[scheduleCreationId,setScheduleCreationId]=useState<string|undefined>();
 const [source,setSource]=useState<SourceCitationPreviewModel|null>(null);
 const editBase=useRef<{body:string;path:string}|null>(null),pendingDiscard=useRef<(()=>void)|null>(null);
 const [discardLabel,setDiscardLabel]=useState<string|null>(null);
 const directSaveLock=useRef(false);const [editSaving,setEditSaving]=useState(false);const [editing,setEditing]=useState(false),[editBody,setEditBody]=useState(''),[editVersion,setEditVersion]=useState(0),[editPath,setEditPath]=useState(''),[query,setQuery]=useState('');
 const correctionTargetChoice=useCorrectionTargetChoice();
 const sourcedCalculationReview=useSourcedCalculationReview();
  const [partialModelDiscardBusy,setPartialModelDiscardBusy]=useState(false);
  const [sheet,setSheetState]=useState<'ocr-reading'|'ocr-review'|'ocr-model'|'ocr-library'|'ocr-language'|'speech-language'|'vision-model'|'vision-library'|'vision-result'|'processing-history'|'pdf-reading'|'pdf-review'|'transcript'|'correction'|'voice'|'history'|'schedule'|'file'|'folder'|'tool-package'|'tool-test'|'source'|'activity'|'operation'|'initial-preparation'|'custom-model'|'custom-decision-model'|'custom-speech-model'|'custom-vision-model'|'text-model'|'decision-model'|'item-actions'|'delete'|'trash'|'rename'|'notification'|'attachment'|'attachment-source'|'speech-model'|'speech-library'|'schedule-repeat'|'text-library'|'decision-library'|'huggingface'|'restore-backup'|'restore-defaults'|'model-sets'|'model-set-review'|'model-set-save'|'harness-profile'|'task-actions'|'executions'|'execution'|'conversations'|'app-update'|'model-prepare'|null>(null);const toastQueue=useToastQueue();const noticeQueue=toastQueue.notices;const notice=toastQueue.active?.text??'';const toastElement=useRef<HTMLDivElement|null>(null),[toastHeight,setToastHeight]=useState(0);const activityMinimized=useRef(false);
 const [sheetError,setSheetError]=useState(''),[scheduleRunCooldown,setScheduleRunCooldown]=useState(false),scheduleRunGuard=useRef(false),scheduleRunCooldownTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(scheduleRunCooldownTimer.current)clearTimeout(scheduleRunCooldownTimer.current);},[]);
 const [activityPageVersion,setActivityPageVersion]=useState(0);
 const readActivityPage=useCallback((turnId:string,pageNumber:number)=>knowledge.turnActivityPage(turnId,pageNumber),[]);
 const {pages:pagedActivity,state:pagedActivityState,loadMore:loadMoreActivity}=useTurnActivityPages({enabled:sheet==='activity',turnId:activityTurn,refreshVersion:activityPageVersion,readPage:readActivityPage});
 const sourceReturn=useRef<'execution'|null>(null),attachmentReturn=useRef<'source'|null>(null);
 useEffect(()=>{if(!storageReady||sheet==='correction')return;let alive=true;const read=()=>{if(correctionLock.current)return;void knowledge.getState<unknown>(PENDING_CORRECTION_STATE).then(value=>{if(alive)adoptSavedReview(value);}).catch(()=>{if(alive)setPendingCorrectionError('Could not read saved review');});};read();window.addEventListener('focus',read);return()=>{alive=false;window.removeEventListener('focus',read);};},[storageReady,sheet]);
 useEffect(()=>{if(!storageReady||sheet==='file')return;let alive=true;const read=()=>{void knowledge.getState<unknown>(PENDING_NOTE_REVIEW_STATE).then(value=>{if(alive)adoptSavedNoteReview(value);}).catch(()=>{if(alive)setPendingNoteReviewError('Could not read saved note');});};read();window.addEventListener('focus',read);return()=>{alive=false;window.removeEventListener('focus',read);};},[storageReady,sheet]);
 function reportSheetError(message:string){if(sheet)setSheetError(message);else toast(message);}
  function setSheet(next:typeof sheet,confirmed=false){if(sheet==='harness-profile'&&correctionLock.current&&next!=='correction')return;if(restoreDefaultsLock.current&&next!==sheet)return;if(sheet==='model-set-review'&&modelSetWorkflow.isSaving()&&next!==sheet)return;if(sheet==='custom-model'&&next!==sheet&&customReview?.remove)void customReview.remove().catch(()=>{rememberCleanup(customReview.remove!);toast('Temporary model file not removed');});if(sheet==='tool-package'&&toolPackageDrafting&&next!==sheet)return;if((sheet==='file'||sheet==='folder'||sheet==='tool-package')&&fileSaver.current.busy&&next!==sheet)return;
  if(!confirmed&&next!==sheet&&creationIsDirty()){if(sheet==='file'&&pendingCaptureTurn.current){void flushPendingNoteDraft().then(()=>setSheet(next,true)).catch(error=>setCreationError((error as Error).message));return;}reviewDiscard(sheet==='file'?(fileName||'New file'):(folderName||'New folder'),()=>setSheet(next,true));return;}
   if(confirmed&&next!==sheet&&creationIsDirty()){if(sheet==='file'&&pendingCaptureTurn.current){/* Keep the saved review for explicit resume or discard. */}else if(sheet==='file'){setFileName('');setFileBody('');setDialogueCopyReview(null);setFileSources([]);setFileKind('original');}else setFolderName('');}
  correctionReview.current=next==='correction';taskReview.current=next==='schedule'||next==='schedule-repeat';if(sheet==='task-actions'&&next!=='task-actions'&&scheduleRunGuard.current){if(scheduleRunCooldownTimer.current)clearTimeout(scheduleRunCooldownTimer.current);scheduleRunCooldownTimer.current=null;scheduleRunGuard.current=false;setScheduleRunCooldown(false);}if(sheet==='ocr-reading'&&next!=='ocr-reading')ocrController.current?.abort();if(sheet==='vision-result'&&next!=='vision-result'&&vision.busy)stopVision();if(sheet==='pdf-reading'&&next!=='pdf-reading')pdfController.current?.abort();previewSelection.current.cancel();if(sheet==='voice'&&next!=='voice'){speechEpoch.current++;microphoneGate.current.cancel();setPermissionPending(false);if(speech.busy)speech.stop();cancelRecording.current?.();cancelRecording.current=null;recorder.current=null;setRecording(false);}if(next!==sheet)setSheetError('');if((sheet==='file'||sheet==='folder')&&next!=='file'&&next!=='folder'&&!(sheet==='file'&&pendingCaptureTurn.current))setDialogueCopyReview(null);setSheetState(next);}
 const modelRead=readPreferenceWithFallback('models',notes),appearanceRead=readPreferenceWithFallback('appearance',notes),connectionRead=readPreferenceWithFallback('connection',notes),harnessRead=readPreferenceWithFallback('harness',notes);
 const settingsState=[['models',modelRead],['appearance',appearanceRead],['connection',connectionRead],['harness',harnessRead]] as const;
 const recoveryGroups:PreferenceGroup[]=settingsState.filter(([,state])=>!state.valid).map(([group])=>group);
 const modelPreferences=modelRead.value,appearancePreferences=appearanceRead.value,connectionPreferences=connectionRead.value,harnessPreferences=harnessRead.value,activeHarnessProfile=harnessPreferences.profiles.find(profile=>profile.id===harnessPreferences.activeProfileId)!,settingsNeedRecovery=recoveryGroups.length>0,legacyStandardReviewAvailable=hasLegacyStandardDefault(notes.find(note=>note.id==='settings-harness'));
 const bonsai=useBonsai(modelPreferences.customModels,storageReady,modelPreferences.textModel,modelPreferences.lfm3ContextTokens);
 const textModels=[...settings.models.text,...modelPreferences.customModels.map(m=>({value:m.id,label:m.label}))];const decisionModels=[...builtInDecisionModels,...modelPreferences.customDecisionModels.map(m=>({value:m.id,label:m.label}))];const speechModels=[...settings.models.transcription,...modelPreferences.customSpeechModels.map(m=>({value:m.id,label:m.label}))];const visionModels=[...settings.models.vision,...modelPreferences.customVisionModels.map(m=>({value:m.id,label:m.label}))];
 const ocrModel=modelPreferences.ocrModel,ocrLanguage=modelPreferences.ocrLanguage,ocr=useOcr(ocrLanguage,ocrModel==='tesseract-7');
 const model=modelPreferences.textModel,decisionModel=modelPreferences.decisionModel,speechModel=modelPreferences.transcriptionModel,visionModel=modelPreferences.visionModel,speechLibrary=modelPreferences.transcriptionLibrary,downloads=connectionPreferences.downloads;
 const selectedModelManifest=(bonsai.manifest.models as any[]).find(item=>item.id===model),selectedModelAssetBytes=selectedModelManifest?.file?.bytes??selectedModelManifest?.files?.reduce?.((sum:number,file:any)=>sum+(Number.isSafeInteger(file?.bytes)?file.bytes:0),0);
 useEffect(()=>{if(!storageReady)return;void initializeOfflineShell(navigator.serviceWorker,downloads);},[storageReady,downloads]);
 useEffect(()=>{if(!storageReady||downloads)return;const container=navigator.serviceWorker,enforce=()=>{void enforceOfflineNetwork(container?.controller);};enforce();container?.addEventListener('controllerchange',enforce);return()=>container?.removeEventListener('controllerchange',enforce);},[storageReady,downloads]);
 useEffect(()=>setTextTestStatus(''),[model]);
 useEffect(()=>{textDeviceDiagnostic.invalidate();},[model]);  const selectedCustomDecision=modelPreferences.customDecisionModels.find(m=>m.id===decisionModel);
 const decision=useDecision(decisionModel,modelPreferences.customDecisionModels);
 const modelExecution=createModelExecutionManager({text:bonsai,decision,ensureRuntime:ensureProductRuntime});
 const modelRuntimeProgress=bonsai.busy?bonsai.progress:'';
 const modelLoadStagePinned=sending&&/^loading model…?$/i.test(chatProgress.trim());
 const submissionStatusBase=(sending&&bonsai.work?`${chatProgress||'Text model'} · ${bonsai.work.phase}`:'')||(modelLoadStagePinned&&modelRuntimeProgress?modelRuntimeProgress:chatProgress)||(sending?submissionStageLabel(submissionState.stage):'')||(decision.busy&&!!assetAction?decision.progress:modelRuntimeProgress);
 const submissionStatus=submissionState.completedSteps>0&&sending?`${submissionStatusBase||'Working…'} · ${submissionState.completedSteps} ${submissionState.completedSteps===1?'step':'steps'}`:submissionStatusBase;
 const modelLoading=(sending||bonsai.busy)&&/(?:loading model|verifying model|streaming weights|compiling kernels|warmup)/i.test(submissionStatusBase);
 const modelLoadPercentMatch=submissionStatusBase.match(/\b(\d{1,3})\s*%/);
 const modelLoadPercent=modelLoadPercentMatch?Math.min(100,Number(modelLoadPercentMatch[1])):undefined;
 const selectedCustomSpeech=modelPreferences.customSpeechModels.find(m=>m.id===speechModel),speechSupported=!!getSpeechManifest(speechModel)||!!selectedCustomSpeech,speech=useSpeech(speechModel,modelPreferences.customSpeechModels,check=>modelExecution.releaseForReader(check));
 const vision=useVision(visionModel,modelPreferences.customVisionModels,check=>modelExecution.releaseForReader(check));
 const [visionPreparationError,setVisionPreparationError]=useState('');
 useEffect(()=>{let current=true;setVisionPreparationError('');setRuntimeAssetsReady(value=>({...value,vision:false}));if(visionModel)void verifyProductRuntimeAssets('vision').then(()=>{if(current)setRuntimeAssetsReady(value=>({...value,vision:true}));}).catch(()=>{});return()=>{current=false;};},[visionModel]);
 const visionAvailable=vision.ready&&runtimeAssetsReady.vision===true,visionNeedsRuntime=vision.ready&&!visionAvailable;
 const textRuntimeRole=selectedTextRuntimeRole(model);
 const [textRuntimeCheck,setTextRuntimeCheck]=useState<{model:string;role:ProductRuntimeRole;state:'checking'|'ready'|'missing'|'unavailable'}|null>(null);
 const [textRuntimeRetry,setTextRuntimeRetry]=useState(0);

 const textRuntimeState=textRuntimeRole?(textRuntimeCheck?.model===model&&textRuntimeCheck.role===textRuntimeRole?textRuntimeCheck.state:'checking'):undefined;
 const offlineTextFilesStatus=!model?'Not configured':bonsai.assets[model]?.statusError?'Check status':bonsai.assets[model]?.filesPresent?'Files present':'Not prepared';
 const offlineTextRuntimeStatus=!textRuntimeRole?'Check on load':textRuntimeState==='ready'?'Prepared':textRuntimeState==='missing'?'Not prepared':textRuntimeState==='unavailable'?'Check unavailable':textRuntimeState==='checking'?'Checking':'Not checked';
 const textControls=textModelControls({selected:!!model,custom:modelPreferences.customModels.some(m=>m.id===model),present:!!bonsai.assets[model]?.filesPresent,presenceOnly:!!bonsai.assets[model]?.presenceOnly,statusError:!!bonsai.assets[model]?.statusError,storageAvailable:typeof navigator.storage?.getDirectory==='function',loaded:!!model&&bonsai.loaded===model,loadedStatus:bonsai.loaded===model?bonsai.loadedStatus:undefined,busy:bonsai.busy||!!assetAction,downloads,runtime:textRuntimeState});
 const preparationEngine=assetAction==='model.prepare'?bonsai:assetAction==='speech.prepare'?speech:assetAction==='decision.prepare'?decision:assetAction==='ocr.prepare'?ocr:assetAction==='vision.prepare'?vision:null;
 const [runtimeProgress,setRuntimeProgress]=useState('');
  const preparationProgress=initialPrepBusy?(runtimeProgress||(preparationEngine?.busy&&!['Verified','Loaded','Unloaded'].includes(preparationEngine.progress)?preparationEngine.progress:'')):'';
  const assetActionLabel:Record<AssetTool,string>={'decision.prepare':'Preparing decision model','decision.load':'Loading decision model','decision.unload':'Unloading decision model','ocr.prepare':'Preparing image text reader','vision.prepare':'Preparing image model','search.prepare':'Preparing Search model','model.prepare':'Preparing text model','model.load':'Loading text model','model.unload':'Unloading text model','speech.prepare':'Preparing speech model','runtime.prepare':'Preparing runtime'};
 const processorBusy=bonsai.busy||speech.busy||ocr.busy||decision.busy||vision.busy||!!assetAction||sending;
 const modelSetWorkflow=useModelSetWorkflow({modelPreferences,storagePending,settingsNeedRecovery,processorBusy,setNotes,flushStorage,refreshSnapshot,showError:setSheetError,showSaved:()=>{setSheet('model-sets');toast('Model set saved');},returnToList:()=>setSheetState('model-sets')});
 const mediaStatus=mediaReadingStatus({pdfReady:runtimeAssetsReady.pdf,ocrSelected:!!ocrModel,ocrReady:ocr.ready,visionSelected:!!visionModel,visionReady:visionAvailable,speechStatus:videoCapabilityStatus(speechModel,speech.ready,modelPreferences.customSpeechModels)});
 const selectedCustomVision=modelPreferences.customVisionModels.find(m=>m.id===visionModel);
 const decisionAssets=processorAssetControls('decision.classify',decisionModel,decision.ready,processorBusy,downloads,modelPreferences.customDecisionModels),speechAssets=processorAssetControls('audio.transcribe',speechModel,speech.ready,processorBusy,downloads,modelPreferences.customDecisionModels,modelPreferences.customSpeechModels),ocrAssets=processorAssetControls('image.ocr',ocrModel,ocr.ready,processorBusy,downloads),visionAssets=processorAssetControls('image.describe',visionModel,vision.ready,processorBusy,downloads,[],[],modelPreferences.customVisionModels);
  function openModelSets(){keyboard.hide();textDeviceDiagnostic.invalidate();modelSetWorkflow.open();setSheet('model-sets');}
  function reviewModelSet(id:ModelSetId){if(!modelSetWorkflow.review(id))return;textDeviceDiagnostic.invalidate();setSheet('model-set-review');}
 function updateModelRole(role:ModelRole,value:string,add=false){
  setNotes(a=>updatePreference('models',a,m=>{const selection=role==='text'?'textModel':role==='decision'?'decisionModel':role==='ocr'?'ocrModel':role==='vision'?'visionModel':'transcriptionModel';const library=role==='text'?'textLibrary':role==='decision'?'decisionLibrary':role==='ocr'?'ocrLibrary':role==='vision'?'visionLibrary':'transcriptionLibrary';return {...m,[selection]:value,...(add?{[library]:[...new Set([...m[library],value])]}:{})};}));
 }
 const modelRole=sheet?.startsWith('text-')?'text':sheet?.startsWith('decision-')?'decision':sheet?.startsWith('ocr-')?'ocr':sheet?.startsWith('vision-')?'vision':'speech';
 const roleCatalog=modelRole==='text'?textModels:modelRole==='decision'?decisionModels:modelRole==='ocr'?settings.models.ocr:modelRole==='vision'?visionModels:speechModels;
 const roleLibrary=modelRole==='text'?modelPreferences.textLibrary:modelRole==='decision'?modelPreferences.decisionLibrary:modelRole==='ocr'?modelPreferences.ocrLibrary:modelRole==='vision'?modelPreferences.visionLibrary:speechLibrary;
 const roleSelected=modelRole==='text'?model:modelRole==='decision'?decisionModel:modelRole==='ocr'?ocrModel:modelRole==='vision'?visionModel:speechModel;
 const modelSheet=sheet==='text-model'||sheet==='decision-model'||sheet==='speech-model'||sheet==='ocr-model'||sheet==='vision-model';
 const librarySheet=sheet==='text-library'||sheet==='decision-library'||sheet==='speech-library'||sheet==='ocr-library'||sheet==='vision-library';
 const roleChoices=roleCatalog.filter(m=>m.value&&(librarySheet?canAddModel(modelRole,m.value,modelPreferences.customModels,modelPreferences.customDecisionModels,modelPreferences.customSpeechModels,modelPreferences.customVisionModels)&&!roleLibrary.includes(m.value):roleLibrary.includes(m.value)));
 const [connectionSaving,setConnectionSaving]=useState(false),[offlinePreparationBusy,setOfflinePreparationBusy]=useState(false),[rustxngEndpointDraft,setRustxngEndpointDraft]=useState(connectionPreferences.rustxngEndpoint);
 const [browserNetworkOnline,setBrowserNetworkOnline]=useState(()=>navigator.onLine);useEffect(()=>{const refresh=()=>setBrowserNetworkOnline(navigator.onLine);window.addEventListener('online',refresh);window.addEventListener('offline',refresh);return()=>{window.removeEventListener('online',refresh);window.removeEventListener('offline',refresh);};},[]);
 async function setDownloads(value:boolean){
  if(connectionSaving||storagePending||!storageReady||settingsNeedRecovery)return;
  setConnectionSaving(true);
  try{setNotes(a=>updatePreference('connection',a,current=>({...current,downloads:value})));await flushStorage();
   if(!value){hfAbort.current?.abort();const enforced=await enforceOfflineNetwork(navigator.serviceWorker?.controller);toast(enforced?'Offline':'Offline saved · app update required');}
   else toast(browserNetworkOnline?'Online selected · browser signal online':'Online selected · browser signal offline');
  }catch(e){toast((e as Error).message);}finally{setConnectionSaving(false);}
 }
 async function saveRustXngEndpoint(){
  if(connectionSaving||storagePending||!storageReady||settingsNeedRecovery)return;
  setConnectionSaving(true);
  try{setNotes(a=>updatePreference('connection',a,current=>({...current,rustxngEndpoint:rustxngEndpointDraft.trim()})));await flushStorage();toast(rustxngEndpointDraft.trim()?'RustXNG address saved':'RustXNG address cleared');}
  catch(e){toast((e as Error).message);}finally{setConnectionSaving(false);}
 }
 async function prepareOfflineApp(){
  if(offlinePreparationBusy||connectionSaving||storagePending||!storageReady||settingsNeedRecovery)return;
  if(!browserNetworkOnline&&!(offlineApp==='Installed'&&shellHealth==='missing'))return toast('Connect to prepare offline app');
  setOfflinePreparationBusy(true);
  try{if(offlineApp==='Installed'&&shellHealth==='missing'){shellHealthProbe.current.cancel();await repairOfflineAppShell(navigator.serviceWorker?.controller,browserNetworkOnline);const verified=await shellHealthProbe.current.check();if(verified!=='ready')throw Error('App repair could not be verified');toast('Offline app files verified');}else{await prepareOfflineAppShell(navigator.serviceWorker,browserNetworkOnline);toast('Offline app installed · check files and models');}}
  catch(error){toast((error as Error).message||'App preparation failed · retry');}
  finally{setOfflinePreparationBusy(false);}
 }
 async function saveHarnessGuidance(){
  if(storagePending||!storageReady||settingsNeedRecovery||guidanceDraft.conflicted)return;
  if(!validateHarnessGuidance(harnessGuidanceDraft))return toast('Guidance limit · 2,048 UTF-8 bytes');
  const submitted=harnessGuidanceDraft,base=guidanceDraft.base;
  try{setNotes(a=>updatePreference('harness',a,current=>{
   if(current.userGuidance!==base)throw new Error('Guidance changed elsewhere · draft kept');
   return {...current,userGuidance:submitted};
  }));await flushStorage();guidanceDraft.accept(submitted);toast('Instructions saved');}
  catch(error){toast((error as Error).message);}
 }
 const [settingsPanel,setSettingsPanel]=useState<SettingsPanel|null>(initialView.panel);
 useEffect(()=>saveViewLocation(page,settingsPanel),[page,settingsPanel]);
 useEffect(()=>{if(settingsPanel==='connection')setRustxngEndpointDraft(connectionPreferences.rustxngEndpoint);},[settingsPanel,connectionPreferences.rustxngEndpoint]);
 const [shellHealth,setShellHealth]=useState<'checking'|'ready'|'missing'|'unknown'>('unknown');
 const shellHealthProbe=useRef(createOfflineShellHealthProbe(()=>checkOfflineAppShell(navigator.serviceWorker?.controller),setShellHealth));
 useEffect(()=>{
  if(settingsPanel!=='connection'||offlineApp!=='Installed'){setShellHealth('unknown');return;}
  const container=navigator.serviceWorker;
  const check=()=>{void shellHealthProbe.current.check();};
  container?.addEventListener('controllerchange',check);check();
  return()=>{shellHealthProbe.current.cancel();container?.removeEventListener('controllerchange',check);};
 },[settingsPanel,offlineApp]);
 useEffect(()=>{let current=true;if(!(settingsPanel==='models'||settingsPanel==='connection')||!model||!textRuntimeRole||!storageReady)return;
  const selectedModel=model,role=textRuntimeRole;
  if(canReusePreparedRuntime(runtimeAssetsReady[role]===true)){setTextRuntimeCheck({model:selectedModel,role,state:'ready'});return()=>{current=false;};}
  setTextRuntimeCheck({model:selectedModel,role,state:'checking'});
  void verifyProductRuntimeAssets(role).then(()=>{if(current){setRuntimeAssetsReady(value=>({...value,[role]:true}));setTextRuntimeCheck({model:selectedModel,role,state:'ready'});}}).catch(error=>{if(current){setRuntimeAssetsReady(value=>({...value,[role]:false}));setTextRuntimeCheck({model:selectedModel,role,state:error instanceof Error&&error.message.includes('Runtime not prepared')?'missing':'unavailable'});}});
  return()=>{current=false;};
 },[settingsPanel,model,textRuntimeRole,storageReady,runtimeAssetsReady[textRuntimeRole??'text-wllama'],textRuntimeRetry]);
 const guidanceDraft=useGuidanceDraft(harnessPreferences.userGuidance);
 const {value:harnessGuidanceDraft,setValue:setHarnessGuidanceDraft}=guidanceDraft;
 const [diagnosticLogs,setDiagnosticLogs]=useState<DiagnosticLog[]>([]);
 const speechCandidate=speechModels.find(m=>m.value===speechModel);
 const [speechLanguageQuery,setSpeechLanguageQuery]=useState('');const [speechLanguageDraft,setSpeechLanguageDraft]=useState(modelPreferences.transcriptionLanguage);useEffect(()=>setSpeechLanguageDraft(modelPreferences.transcriptionLanguage),[modelPreferences.transcriptionLanguage]);
 const [scheduleId,setScheduleId]=useState<string|null>(null),[schedulePrompt,setSchedulePrompt]=useState(''),[scheduleRepeat,setScheduleRepeat]=useState('daily'),[scheduleTime,setScheduleTime]=useState('09:00'),[scheduleNotify,setScheduleNotify]=useState(true),[scheduleDays,setScheduleDays]=useState<number[]>([new Date().getDay()]),[scheduleDate,setScheduleDate]=useState(localDate()),[scheduleMonthDay,setScheduleMonthDay]=useState('1'),[scheduleInterval,setScheduleInterval]=useState('1'),[scheduleUnit,setScheduleUnit]=useState('days');
 const localTimezone=Intl.DateTimeFormat().resolvedOptions().timeZone;
 const timezoneDisplay=new Intl.DateTimeFormat('en',{timeZone:localTimezone,timeZoneName:'shortOffset'}).formatToParts(new Date()).find(p=>p.type==='timeZoneName')?.value??localTimezone;
 const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 const scheduleRule:ScheduleRule={repeat:scheduleRepeat,time:scheduleTime,days:scheduleDays,date:scheduleDate,monthDay:Number(scheduleMonthDay),interval:Number(scheduleInterval),unit:scheduleUnit};
 let nextScheduleLabel='',scheduleError='';try{nextScheduleLabel=nextScheduleOccurrence(scheduleRule).toLocaleString();}catch(e){scheduleError=(e as Error).message;}
 const fileSaver=useRef(createReviewedFileSaver()),[fileSaving,setFileSaving]=useState(false),[fileSaveWarningId,setFileSaveWarningId]=useState<string|null>(null);
 const [lastDirectSave,setLastDirectSave]=useState<{id:string;version:number}|null>(null);
 const [fileSources,setFileSources]=useState<SourceRef[]>([]),[fileKind,setFileKind]=useState<'original'|'generated'>('original');
 const [dialogueCopyReview,setDialogueCopyReview]=useState<DialogueCopyReview|null>(null);
 const pendingCaptureTurn=useRef<string|null>(null);
 const [creationError,setCreationError]=useState('');const [creationConflict,setCreationConflict]=useState<{path:string;name:string}|null>(null);const [fileName,setFileName]=useState(''),[fileBody,setFileBody]=useState(''),[activeFolder,setActiveFolder]=useState(''),[extraFolders,setExtraFolders]=useState<string[]>([]),[folderName,setFolderName]=useState('');
  function updatePendingNoteDraft(patch:Partial<PendingNoteDraft>){const current=pendingNoteDraftRef.current;if(!current)return;const next={...current,...structuredClone(patch)};for(const key of ['dialogueCopy','dialogueCopyCoverage'] as const)if(Object.hasOwn(patch,key)&&patch[key]===undefined)delete (next as any)[key];pendingNoteDraftRef.current=next;if(pendingNoteWriteTimer.current)clearTimeout(pendingNoteWriteTimer.current);pendingNoteWriteTimer.current=setTimeout(()=>{pendingNoteWriteTimer.current=null;void flushPendingNoteDraft().catch(error=>setPendingNoteReviewError((error as Error).message||'Could not save note draft'));},300);}
  async function flushPendingNoteDraft(){if(pendingNoteWriteTimer.current){clearTimeout(pendingNoteWriteTimer.current);pendingNoteWriteTimer.current=null;}const write=pendingNoteWrite.current.then(async()=>{const prior=pendingNoteReviewRawRef.current,draft=pendingNoteDraftRef.current;if(!prior||!draft)return;const next=makePendingNoteReview(draft,prior.turnId,prior.createdAt);if(JSON.stringify(next.note)===JSON.stringify(prior.note))return;const saved=await knowledge.updateNoteReview(prior,next);pendingNoteReviewRawRef.current=saved;setPendingNoteReviewRaw(saved);setPendingNoteReview(saved);setPendingNoteReviewError('');});pendingNoteWrite.current=write.catch(()=>{});return write;}
  function updateCaptureFileName(value:string){setFileName(value);const note=pendingNoteDraftRef.current;if(note){const parent=note.path.split('/').slice(0,-1).join('/');updatePendingNoteDraft({path:`${parent}/${value.trim()||'note'}.md`});}}
  function updateCaptureFileBody(value:string){setFileBody(value);if(dialogueCopyReview){try{const copy=reviewedDialogueCopy(dialogue.current,dialogueCopyReview,value);updatePendingNoteDraft({body:value,kind:copy.kind,sources:copy.sources,dialogueCopy:copy.dialogueCopy,dialogueCopyCoverage:copy.dialogueCopyCoverage});}catch{updatePendingNoteDraft({body:value});}}else updatePendingNoteDraft({body:value});}
 const creationBase=useRef<{kind:string;name:string;body:string;review:DialogueCopyReview|null}|null>(null),scheduleBase=useRef(''),lastFormSheet=useRef<typeof sheet>(null);
 function scheduleDraftKey(){return JSON.stringify([scheduleId,schedulePrompt,scheduleRepeat,scheduleTime,scheduleNotify,scheduleDays,scheduleDate,scheduleMonthDay,scheduleInterval,scheduleUnit]);}
 // A confirmation changes only discardLabel, so the form and its pinned copy/task
 // provenance stay intact. Returning from Repeat must not rebase the task draft.
 useLayoutEffect(()=>{
  if(sheet==='file')creationBase.current={kind:sheet,name:fileName,body:fileBody,review:dialogueCopyReview};
  if(sheet==='folder')creationBase.current={kind:sheet,name:folderName,body:'',review:null};
  if(sheet==='schedule'&&lastFormSheet.current!=='schedule-repeat')scheduleBase.current=scheduleDraftKey();
  lastFormSheet.current=sheet;
 },[sheet]);
 function creationIsDirty(){const base=creationBase.current;if(!base||base.kind!==sheet)return false;return sheet==='file'?pendingCaptureTurn.current!==null||fileName!==base.name||fileBody!==base.body||dialogueCopyReview!==base.review:sheet==='folder'&&folderName!==base.name;}
 function scheduleIsDirty(){return (sheet==='schedule'||sheet==='schedule-repeat')&&scheduleBase.current!==scheduleDraftKey();}
 function reviewDiscard(label:string,action:()=>void){pendingDiscard.current=action;keyboard.hide();setDiscardLabel(label);}
 function keepDraft(){pendingDiscard.current=null;setDiscardLabel(null);}
 function discardChanges(){const action=pendingDiscard.current;keepDraft();action?.();}
 const [toolTest,setToolTest]=useState<{pkg:CustomToolPackage;sources:import('./custom-tool-test').ToolTestSource[]}|null>(null),[toolImportReview,setToolImportReview]=useState<{pkg:CustomToolPackage;files:CustomToolSourceRecord[]}|null>(null);
  const [toolPackageId,setToolPackageId]=useState('user.my-tool'),[toolPackageTitle,setToolPackageTitle]=useState('My tool'),[toolPackageInstructions,setToolPackageInstructions]=useState(customToolStarterInstructions),[toolPackageInputSchema,setToolPackageInputSchema]=useState(customToolStarterInputSchema),[toolPackageCode,setToolPackageCode]=useState(customToolStarterCode),[toolPackageCapabilities,setToolPackageCapabilities]=useState<CustomToolCapability[]>([]),[toolPackageSuggestedCapabilities,setToolPackageSuggestedCapabilities]=useState<CustomToolCapability[]>([]),[toolPackageIdea,setToolPackageIdea]=useState(''),[toolPackageDrafting,setToolPackageDrafting]=useState(false);
 const markdownExportLock=useRef(false),[markdownExporting,setMarkdownExporting]=useState(false);
 const folderRenameLock=useRef(false),[folderRenaming,setFolderRenaming]=useState(false),recoveryLock=useRef(false),[recoverySaving,setRecoverySaving]=useState(false);
 const [itemTarget,setItemTarget]=useState<ItemTarget|null>(null),[trash,setTrash]=useState<RecoveryBatch[]>([]),[rename,setRename]=useState('');
 const unavailableInputPath=inputFile?trash.flatMap(batch=>batch.notes).find(note=>note.id===inputFile.noteId)?.path:undefined;
 const [scheduleExpected,setScheduleExpected]=useState<number|undefined>(),[selectedTask,setSelectedTask]=useState<string|null>(null),[selectedExecution,setSelectedExecution]=useState<string|null>(null),[selectedExecutionRevision,setSelectedExecutionRevision]=useState<number|undefined>();
  const taskController=useTasks(notes,storageReady,()=>fileSaver.current.busy||assetGate.current.busy||correctionReview.current||correctionLock.current||taskReview.current||scheduleSaveLock.current||pdfLock.current||bonsai.busy||decision.busy||storagePending||sendLock.current||sending||backupBusy||sheet==='restore-backup'||sheet==='restore-defaults',refreshSnapshot,(prompt,signal)=>executeScheduledAnswer({store:knowledge,models:modelExecution,calculate:async(expression,check)=>{const result=await runCalculationAction(expression,builtinToolRegistry,{search:async()=>{throw Error('Unavailable');},resolve:async()=>{throw Error('Unavailable');},check},async(_tool,_input,work)=>work());return result[0];}},{prompt,model,signal,replyStyle:harnessPreferences.replyStyle,userGuidance:harnessPreferences.userGuidance}),()=>bonsai.stop());
 const {tasks:schedules,notifications,executions}=taskController;
 const deletingSchedule=itemTarget?.kind==='file'?schedules.find(task=>task.id===itemTarget.value):undefined;
  const elapsedDeviceTestSeconds=Math.floor(deviceTestElapsedMs/1000),elapsedDeviceTestLabel=elapsedDeviceTestSeconds>=3600?`${Math.floor(elapsedDeviceTestSeconds/3600)}h ${String(Math.floor(elapsedDeviceTestSeconds%3600/60)).padStart(2,'0')}m`:`${Math.floor(elapsedDeviceTestSeconds/60)}m ${String(elapsedDeviceTestSeconds%60).padStart(2,'0')}s`;
  const activeOperationLabel=sending?(submissionStatus||'Working…'):deviceTestRunning||deviceModelTesting?`Device check · ${deviceTestStage||'Running'}`:offlinePreparationBusy?'Preparing offline files':hfBusy?`Adding model · ${hfProgress||'Starting'}`:customBusy?`Checking model files · ${customProgress||'Starting'}`:initialPrepBusy?`${initialPrepStatus||'Preparing models'}${preparationProgress?' · '+preparationProgress:''}`:runtimeProgress?runtimeProgress:assetAction?`${assetActionLabel[assetAction]}${preparationEngine?.progress&&preparationEngine.progress!==assetActionLabel[assetAction]?` · ${preparationEngine.progress}`:''}`:bonsai.busy?bonsai.progress||'Loading text model':decision.busy?decision.progress||'Working with decision model':speech.busy?speech.progress||'Preparing speech model':ocr.busy?ocr.progress||'Preparing image text reader':vision.busy?vision.progress||'Preparing image model':speechReading?'Transcribing audio':ocrReading?`Reading image text${ocrProgress?' · '+ocrProgress:''}`:pdfReading?`Reading PDF${pdfProgress?' · '+pdfProgress:''}`:permissionPending?'Waiting for microphone permission':recording?'Recording audio':visionSaving||transcriptSaving?'Saving media result':fileSaving?'Saving file':taskController.busy?`${taskController.finishing?'Saving scheduled result':taskController.stopping?'Stopping scheduled task':'Running scheduled task'}${taskController.active?' · '+(schedules.find(item=>item.id===taskController.active)?.title??'') :''}`:'';
  const activeOperation=!!activeOperationLabel;
  const backgroundOperationMessage=!sheet&&hfError?hfError:!sheet&&initialPrep&&!initialPrepBusy&&initialPrepStatus?initialPrepStatus:!sheet&&!customBusy&&!customReview&&customProgress&&!['Checking','Files checked'].includes(customProgress)?customProgress:'';
 const [attachments,setAttachments]=useState<Attachment[]>([]),[selectedAttachment,setSelectedAttachment]=useState<Attachment|null>(null),[selectedNotification,setSelectedNotification]=useState<string|null>(null);
 const [conversationBusy,setConversationBusy]=useState(false);
 const canSwitchConversations=!!conversationSessions&&!conversationBusy&&!storagePending&&!draft.trim()&&attachments.length===0&&!sending&&!taskController.busy&&!bonsai.busy&&!decision.busy&&!assetGate.current.busy&&!backupBusy;
 function adoptConversation(next:{sessions:ConversationSessions;dialogue:Dialogue},resetComposer:boolean){
  setConversationSessions(next.sessions);storedDialogue.current=next.dialogue;dialogue.current=next.dialogue;lastRenderedTurnCount.current=0;setVisibleMessageCount(RECENT_CHAT_TURNS);renderDialogue(next.dialogue);setOpened(null);setWebCitations({});liveAttachments.current.clear();for(const url of assetURLs.current)URL.revokeObjectURL(url);assetURLs.current.clear();
  if(resetComposer){setDraft('');setAttachments([]);}
 }
 async function createConversation(){
  if(!conversationSessions||conversationLock.current)return;if(!canSwitchConversations){toast('Clear the current draft and remove unsent attachments before changing conversations');return;}
  conversationLock.current=true;setConversationBusy(true);try{await settleKnowledgeWrites();const next=await knowledge.createConversation(crypto.randomUUID(),new Date().toISOString(),conversationSessions,dialogue.current);adoptConversation(next,true);toast('New conversation created');}catch(error){toast((error as Error).message);}finally{conversationLock.current=false;setConversationBusy(false);}
 }
 async function switchConversation(id:string){
  if(!conversationSessions||conversationLock.current||id===conversationSessions.activeId)return;if(!canSwitchConversations){toast('Clear the current draft and remove unsent attachments before changing conversations');return;}
  conversationLock.current=true;setConversationBusy(true);try{await settleKnowledgeWrites();const next=await knowledge.switchConversation(id,new Date().toISOString(),conversationSessions,dialogue.current);adoptConversation(next,true);toast('Conversation opened');}catch(error){toast((error as Error).message);}finally{conversationLock.current=false;setConversationBusy(false);}
 }
 async function renameConversation(id:string,name:string){
  if(!conversationSessions||conversationLock.current)return;conversationLock.current=true;setConversationBusy(true);try{const next=await knowledge.renameConversation(id,name,new Date().toISOString(),conversationSessions);setConversationSessions(next);toast('Conversation renamed');}catch(error){toast((error as Error).message);}finally{conversationLock.current=false;setConversationBusy(false);}
 }
 async function removeConversation(id:string,replacementId?:string){
  if(!conversationSessions||conversationLock.current)return;if(id===conversationSessions.activeId&&!canSwitchConversations){toast('Clear the current draft and remove unsent attachments before deleting this conversation');return;}
  conversationLock.current=true;setConversationBusy(true);try{await settleKnowledgeWrites();const next=await knowledge.deleteConversation(id,replacementId,conversationSessions,dialogue.current,new Date().toISOString());if(id===conversationSessions.activeId)adoptConversation(next,true);else setConversationSessions(next.sessions);toast('Conversation deleted');}catch(error){toast((error as Error).message);}finally{conversationLock.current=false;setConversationBusy(false);}
 }
 const composerSnapshot=useRef({text:draft,attachments});composerSnapshot.current={text:draft,attachments};
 const theme=appearancePreferences.theme,background=appearancePreferences.background,material=appearancePreferences.glass,activePalette=appearancePreferences.paletteRegistry.find(palette=>palette.id===appearancePreferences.activePaletteId)??null;
 const fontRegistryKey=appearancePreferences.fonts.map(font=>font.id+':'+font.sha256).join('|');
 useEffect(()=>{let active=true;const selected=appearancePreferences.fonts.find(font=>font.id===appearancePreferences.fontFamily);if(!selected){applyLocalFont(undefined);return()=>{active=false;};}void localFontStore.read(selected).then(bytes=>{if(active)applyLocalFont(selected,bytes);}).catch(()=>{if(active)applyLocalFont(undefined);});return()=>{active=false;};},[appearancePreferences.fontFamily,fontRegistryKey]);
 async function importLocalFont(file?:File){if(!file)return;try{const font=await localFontStore.import(file);setNotes(a=>updatePreference('appearance',a,current=>({...current,fonts:[...current.fonts.filter(item=>item.id!==font.id),font],fontFamily:font.id})));await flushStorage();toast('Font imported · saved on this device');}catch(error){toast((error as Error).message);}}
 async function removeLocalFont(font:LocalFont){try{setNotes(a=>updatePreference('appearance',a,current=>({...current,fonts:current.fonts.filter(item=>item.id!==font.id),fontFamily:current.fontFamily===font.id?'system':current.fontFamily})));await flushStorage();await localFontStore.remove(font);toast('Font removed');}catch(error){toast((error as Error).message);}}
 const setTheme=(value:string)=>setNotes(a=>updatePreference('appearance',a,p=>({...p,theme:value,activePaletteId:''})));
 const setBackground=(value:string)=>setNotes(a=>updatePreference('appearance',a,p=>({...p,background:value,activePaletteId:''})));
 const setMaterial=(value:string)=>setNotes(a=>updatePreference('appearance',a,p=>({...p,glass:value,activePaletteId:''})));
 const setPalette=(id:string)=>setNotes(a=>updatePreference('appearance',a,p=>({...p,activePaletteId:id})));
 const [restoringDefaults,setRestoringDefaults]=useState(false),restoreDefaultsLock=useRef(false),defaultsReview=useRef<NoteView[]>([]);
 function reviewDefaults(){defaultsReview.current=structuredClone(notes.filter(n=>['settings-models','settings-appearance','settings-connection','settings-harness'].includes(n.id)));keyboard.hide();setSheet('restore-defaults');}
 async function restoreDefaults(){
  if(restoreDefaultsLock.current)return;if(!storageReady||storagePending||sending||bonsai.busy||decision.busy||speech.busy||ocr.busy||taskController.busy||backupBusy||!!assetAction)return reportSheetError('Finish current work first');
  restoreDefaultsLock.current=true;setRestoringDefaults(true);setSheetError('');let committed=false;
  try{await flushStorage();await knowledge.restoreDefaults(defaultsReview.current);committed=true;await refreshStorage();restoreDefaultsLock.current=false;setSheet(null);toast('Defaults restored');}
  catch(error){reportSheetError(committed?'Defaults restored · reopen app to view':(error as Error).message);}
  finally{restoreDefaultsLock.current=false;setRestoringDefaults(false);}
 }
 async function recoverSettingsGroup(group:PreferenceGroup){
  if(preferenceRecoveryLock.current)return;
  if(!storageReady||storagePending||sending||bonsai.busy||decision.busy||speech.busy||ocr.busy||taskController.busy||backupBusy||!!assetAction||fileSaving||correctionSaving)return reportSheetError('Finish current work first');
  preferenceRecoveryLock.current=true;setRecoveringGroup(group);setSheetError('');let changed=false;
  const expected=notes.find(note=>note.id==='settings-'+group);
  try{
   await flushStorage();
   setNotes(current=>{
    const actual=current.find(note=>note.id==='settings-'+group);
    if(JSON.stringify(actual)!==JSON.stringify(expected)){changed=true;return current;}
    return recoverPreferenceRecord(group,current);
   });
   await flushStorage();
   if(changed){await refreshSnapshot();throw Error('Settings changed · retry recovery');}
   await refreshStorage();toast(group[0].toUpperCase()+group.slice(1)+' settings recovered');
  }catch(error){reportSheetError((error as Error).message||'Settings could not be recovered');}
  finally{preferenceRecoveryLock.current=false;setRecoveringGroup(null);}
 }

 const [metadataReady,setMetadataReady]=useState(false),[metadataError,setMetadataError]=useState('');
 const folderWriter=useRef(new MetadataWriter<string[]>((before,next)=>knowledge.compareState('folders',before,next))),trashWriter=useRef(new MetadataWriter<RecoveryBatch[]>((before,next)=>knowledge.compareState('trash',before,next)));
 async function flushMetadata(){await Promise.all([folderWriter.current.flush(),trashWriter.current.flush()]);}
  async function settleKnowledgeWrites(options:{metadata?:boolean}={}){
   const fileQueue=fileFocusQueue.current;if(!fileQueue)throw Error('File save queue is unavailable');
   await fileQueue.settled();
   const writer=dialogueWriter.current;if(!writer)throw Error('Conversation save queue is unavailable');
   await writer.settled();
   await flushStorage();
   if(options.metadata)await flushMetadata();
  }
 useEffect(()=>{if(!storageReady)return;let alive=true;Promise.all([knowledge.getState<string[]>('folders'),knowledge.getState<RecoveryBatch[]>('trash'),knowledge.all()]).then(([folders,batches,raw])=>{if(!alive)return;folderWriter.current.hydrate(folders,folders??[]);setExtraFolders(folders??[]);const recovered=[...(batches??[])];for(const n of raw.filter((n:any)=>n.state==='withdrawn'))if(!recovered.some(b=>b.notes.some(v=>v.id===n.id)))recovered.push({id:'recovered-'+n.id,label:n.revisions.at(-1).path??n.id,notes:[{id:n.id,path:n.revisions.at(-1).path??n.id,body:n.revisions.at(-1).body,version:n.revisions.length,history:n.revisions.slice(0,-1).map((r:any)=>r.body)}],folders:[]});trashWriter.current.hydrate(batches,recovered);setTrash(recovered);setMetadataReady(true);}).catch(e=>setMetadataError(e.message));return()=>{alive=false;};},[storageReady]);
 useEffect(()=>{if(metadataReady)folderWriter.current.save(extraFolders).catch(e=>toast(e.message));},[metadataReady,extraFolders]);
 useEffect(()=>{if(metadataReady)trashWriter.current.save(trash).catch(e=>toast(e.message));},[metadataReady,trash]);
 const toolPackageDirty=toolPackageId!=='user.my-tool'||toolPackageTitle!=='My tool'||toolPackageInstructions!==customToolStarterInstructions||toolPackageInputSchema!==customToolStarterInputSchema||toolPackageCode!==customToolStarterCode||toolPackageCapabilities.length>0||toolPackageSuggestedCapabilities.length>0||toolPackageIdea!=='';
 const appRefreshBlocked=()=>Boolean(toolPackageDirty||guidanceDraft.dirty||!!draftError&&draft.length>0||attachments.length>0||sending||bonsai.busy||decision.busy||vision.busy||speech.busy||ocr.busy||speechReading||recording||visionSaving||transcriptSaving||taskController.active||taskController.busy||storagePending||!storageReady||storageProtectionBusy||backupBusy||fileSaving||editSaving||editing||recoverySaving||assetAction||deviceTestRunning||deviceModelTesting||connectionSaving||offlinePreparationBusy||sheet&&sheet!=='app-update');
 const selectedAssetState=model?bonsai.assets[model]:undefined,appUpdateDetail=(model&&selectedAssetState&&!selectedAssetState.filesPresent&&Number.isSafeInteger(selectedModelAssetBytes)?`Selected model files are currently missing (${(selectedModelAssetBytes!/1_000_000).toFixed(1)} MB). Updating the app does not fetch model files. Preparing this model later will ask before downloading them; the app runtime may also be needed.`:'Your local model files and runtimes are stored separately from the app update and are not deleted by this update.')+' The update may need additional browser storage. If there is not enough room, the current app stays in place; it does not delete your notes, backups, prepared models, or older app caches.';
 const textModelPrepareDisclosure=model&&selectedAssetState&&!selectedAssetState.filesPresent&&Number.isSafeInteger(selectedModelAssetBytes)?`Preparing ${model} will download about ${(selectedModelAssetBytes!/1_000_000).toFixed(1)} MB to this device. Its runtime may need a separate download.`:`Preparing ${model||'the selected Text model'} stores model files on this device. Its runtime may need a separate download.`;
 async function refreshApp(confirmed=false){
  if(appRefreshLock.current||appRefreshBlocked())return toast(draftError&&draft.length?'Save or copy the draft before updating':attachments.length?'Remove attachments before updating':'Finish or save current work before updating');
  if(!downloads)return toast('Select Online to refresh app');
  if(!confirmed){setSheet('app-update');return;}
  appRefreshLock.current=true;
  const draftAtStart=composerSnapshot.current.text;
  setAppRefreshing(true);
  try{
   setSheet(null);
   const registration=await navigator.serviceWorker.getRegistration();
   if(!registration){
    if(appRefreshState.current.blocked||!appRefreshState.current.online)return toast('Update paused · finish current work and select Online');
    await initializeOfflineShell(navigator.serviceWorker,true);
    const status=offlineShellStatus();
    return toast(status==='Preparation failed'||status==='Unavailable'?'App preparation failed · try again':status==='Installed'?'App prepared · update again to reopen':'Preparing app · check Connection');
   }
   await settleKnowledgeWrites({metadata:true});
   if(appRefreshState.current.blocked||!appRefreshState.current.online)return toast('Update paused · finish current work and select Online');
   if(pageNeedsReload.current){try{sessionStorage.setItem('babelshelf.update-notice.v1','App updated');}catch{}window.location.reload();return;}
   const outcome=await refreshAppVersion(registration,navigator.serviceWorker);
   // Read current render state: the user may type, start work or select Offline
   // while the browser verifies assets. Never reload using the click's snapshot.
   if(appRefreshState.current.blocked||!appRefreshState.current.online||composerSnapshot.current.text!==draftAtStart)return toast('Update checked · save current work, then update again');
   if(outcome==='Up to date')return toast('Up to date');
   try{sessionStorage.setItem('babelshelf.update-notice.v1','App updated');}catch{}
   window.location.reload();
  }catch(error){toast((error as Error).message||'Could not refresh app');}
  finally{appRefreshLock.current=false;setAppRefreshing(false);}
 }
 useEffect(()=>{const container=navigator.serviceWorker;if(!container)return;const changed=()=>{const current=container.controller;if(!observedController.current){observedController.current=current;return;}if(current&&current!==observedController.current)pageNeedsReload.current=true;observedController.current=current;};container.addEventListener('controllerchange',changed);changed();return()=>container.removeEventListener('controllerchange',changed);},[]);
 useEffect(()=>{let message:string|null=null;try{message=sessionStorage.getItem('babelshelf.update-notice.v1');if(message)sessionStorage.removeItem('babelshelf.update-notice.v1');}catch{}if(message)toast(message);},[]);
 async function refreshDiagnosticBuild(){setDiagnosticBuild(await activeAppBuild(navigator.serviceWorker));}
 async function collectDeviceReport():Promise<DeviceDiagnosticReport>{
  const build=await activeAppBuild(navigator.serviceWorker);setDiagnosticBuild(build);
  const script=document.querySelector<HTMLScriptElement>('script[type="module"][src]'),gpu=(navigator as Navigator&{gpu?:{requestAdapter:()=>Promise<unknown>}}).gpu,selectedModelInfo=textExecutionIdentity(model,modelPreferences.customModels);
  const iosStandalone=(navigator as Navigator&{standalone?:boolean}).standalone;
  const selectedContextTokens=bonsai.manifest.models.find((entry:any)=>entry.id===model)?.contextTokens;
  return runDeviceDiagnostics({isSecureContext,platform:navigator.platform,userAgent:navigator.userAgent,hardwareConcurrency:navigator.hardwareConcurrency,deviceMemoryGiB:(navigator as Navigator&{deviceMemory?:number}).deviceMemory,standalone:isStandalonePwa(matchMedia('(display-mode: standalone)').matches,iosStandalone),online:navigator.onLine,serviceWorker:navigator.serviceWorker,appBuild:build,bundle:script?.src.split('/').at(-1)??'Unknown',cacheStorage:typeof caches==='undefined'?null:caches,storage:localStorage,indexedDB:typeof indexedDB==='undefined'?null:indexedDB,applicationSmoke:()=>runDeviceMemorySmokeTest(),gpu:gpu??null,crossOriginIsolated:globalThis.crossOriginIsolated===true,sharedArrayBuffer:typeof SharedArrayBuffer!=='undefined',selectedModel:model||undefined,selectedModelRevision:selectedModelInfo?.revision??(model?'custom':'unknown'),selectedModelEngine:selectedModelInfo?.engine,selectedModelBackend:selectedModelInfo?.backend,selectedModelContextTokens:selectedContextTokens,selectedModelQuantization:textExecutionQuantization(model,modelPreferences.customModels),runtimeRevision:selectedModelInfo?.runtimeRevision??(model?'unknown':bonsai.manifest.runtime.revision),modelFilesPresent:!!bonsai.assets[model]?.filesPresent,modelLoaded:!!model&&bonsai.loaded===model,connectionMode:downloads?'online':'offline'});
 }
 async function runDeviceTest(completeOfflineRestart=false){
   if(deviceTestRunning)return;deviceTestStartedAt.current=Date.now();setDeviceTestElapsedMs(0);setDeviceTestRunning(true);setDeviceTestReport(null);
  try{let report=await collectDeviceReport();const marker=completeOfflineRestart?readOfflineRestartMarker(localStorage):null;
   if(marker)report=completeOfflineRestartReport(report,marker);
   if(marker?.modelTestRequested){
    if(model&&model===marker.modelTestModel&&bonsai.assets[model]?.filesPresent){const modelReport=await runDeviceModelTest(report,marker.modelTestMode??'quick');if(modelReport){clearOfflineRestartMarker(localStorage);setOfflineRestartMarker(null);return;}const identity=textExecutionIdentity(model,modelPreferences.customModels),largeContext=requiresLargeContextLoadConfirmation(model,modelPreferences.customModels.some(item=>item.id===model),modelPreferences.lfm3ContextTokens);report.modelGeneration={status:'not-run',model,modelRevision:identity?.revision??'custom',runtimeRevision:identity?.runtimeRevision??'unknown',failureType:decision.loaded?'another-model-loaded':largeContext?'large-context-confirmation-required':'model-test-not-run'};report.scope.push(decision.loaded?'The selected model test was not run because the Decision model is already loaded; no other model was unloaded.':largeContext?'The model test was not resumed because a large context now requires explicit confirmation in Developer. No model was loaded.':'The requested model test could not start; no model was loaded or changed.');}
    else {const requested=marker.modelTestModel??model??'unknown',identity=textExecutionIdentity(requested,modelPreferences.customModels);report.modelGeneration={status:'not-run',model:requested,modelRevision:identity?.revision??'custom',runtimeRevision:identity?.runtimeRevision??'unknown',failureType:!model?'no-model-selected':model!==requested?'selected-model-changed':'model-files-not-ready'};report.scope.push('A model test was explicitly requested before restart but the exact selected model was unavailable; no model was loaded.');}
   }
   const saved=writeSavedDeviceTestReport(localStorage,report);setDeviceTestReport(saved);if(marker){clearOfflineRestartMarker(localStorage);setOfflineRestartMarker(null);}
  }catch(error){toast((error as Error).message||'Device test failed');}finally{setDeviceTestRunning(false);}
 }
  async function runDeviceModelTest(baseReport?:DeviceDiagnosticReport,testMode:DeviceModelTestMode='quick',runStartedAt=performance.now()):Promise<DeviceDiagnosticReport|null>{
   if(deviceModelTesting||!model)return null;
   const descriptor=(bonsai.manifest.models as any[]).find(item=>item.id===model)??{},identity=textExecutionIdentity(model,modelPreferences.customModels),route=textExecutionRoute(model,modelPreferences.customModels);
   const bytes=descriptor.file?.bytes??descriptor.files?.reduce((sum:number,file:any)=>sum+(Number.isSafeInteger(file?.bytes)?file.bytes:0),0);
   let activeTestController:AbortController|null=null;
   return executeDeviceModelTest({
    model,mode:testMode,runStartedAt,customModel:modelPreferences.customModels.some(item=>item.id===model),filesPresentAtStart:!!bonsai.assets[model]?.filesPresent,loadedAtStart:bonsai.loaded===model,
    decisionLoaded:!!decision.loaded,busy:bonsai.busy||sending||!!assetAction||decision.busy||speech.busy||ocr.busy||vision.busy,downloads,online:navigator.onLine,
    role:selectedTextRuntimeRole(model),descriptor:{contextTokens:descriptor.contextTokens,...(Number.isSafeInteger(bytes)&&bytes>0?{bytes}:{})},
    identity:{revision:identity?.revision??'custom',runtimeRevision:identity?.runtimeRevision??'unknown',engine:route?.engine,quantization:textExecutionQuantization(model,modelPreferences.customModels)},baseReport,
    runtime:{
     runExclusive:run=>assetGate.current.run(run),prepare:(id,force)=>bonsai.prepare(id,force),verify:id=>bonsai.verify(id),
     refreshStatus:async id=>!!(await bonsai.refreshStatus())?.[id]?.filesPresent,
     ensureProductRuntime:(role,force,progress,result,signal)=>ensureProductRuntime(role,force,progress,result,signal),
     load:(id,contextTokens)=>bonsai.load(id,contextTokens?{testContextTokens:contextTokens}:undefined),unload:()=>bonsai.unload(),
     count:(messages,format)=>bonsai.count(messages,format),generate:(messages,maxTokens,format,onFirstText)=>bonsai.generate(messages,maxTokens,format,onFirstText),
    },
    collectReport:collectDeviceReport,
    saveReport:async report=>{const saved=writeSavedDeviceTestReport(localStorage,report);setDeviceTestReport(saved);},
    setStage:setDeviceTestStage,setAssetAction,setContextTokens:setDeviceTestContextTokens,setDiagnosticBuild,
    toast,onStart:(controller,stage)=>{activeTestController=controller;if(deviceTestStartedAt.current===null){deviceTestStartedAt.current=Date.now();setDeviceTestElapsedMs(0);}deviceModelTestAbort.current=controller;setDeviceModelTesting(true);setDeviceTestStage(stage);},
    onFinish:()=>{if(deviceModelTestAbort.current===activeTestController)deviceModelTestAbort.current=null;setDeviceModelTesting(false);setDeviceTestStage('');setDeviceTestContextTokens(undefined);},
   });
  } function stopDeviceModelTest(){deviceModelTestAbort.current?.abort();bonsai.stop();}
 async function copyDeviceTestReport(){if(!deviceTestReport)return;let reportText=formatDeviceDiagnosticReport(deviceTestReport);if(deviceTestRunning||deviceModelTesting){try{const stage=deviceTestStage.replace(/[\r\n\u0000-\u001f]/g,' ').slice(0,120)||'Model test running';reportText=formatDeviceDiagnosticReport({...deviceTestReport,scope:[...(deviceTestReport.scope??[]),`Snapshot copied while the test was still running. Current stage: ${stage}. Elapsed time is for the whole test so far, not the model-load duration: ${Math.max(0,Math.floor(deviceTestElapsedMs/1000))} seconds.`],manualSteps:['This is an in-progress snapshot; it does not claim model loading or generation completed.','Stop the test to save its final stage and elapsed measurements.']});}catch{/* Keep the previously saved baseline if snapshot annotation fails. */}}const handoff=formatDiagnosticHandoff(reportText),result=await copyDiagnosticReport(handoff,navigator.clipboard,document);if(result==='copied'){toast(deviceTestRunning||deviceModelTesting?'Current diagnostic copied':'Codex handoff copied');return;}toast(revealAndSelectDiagnosticReport(document,window,handoff)?'Handoff selected · Copy':'Could not select report');}
 function finishInterruptedDeviceTest(marker:OfflineRestartMarker){
  try{const saved=readSavedDeviceTestReport(localStorage);if(!saved||!isCurrentDeviceTestReport(saved))throw Error('Baseline report unavailable');const completed=completeInterruptedOfflineRestartReport(saved,marker),report=writeSavedDeviceTestReport(localStorage,completed);setDeviceTestReport(report);clearOfflineRestartMarker(localStorage);setOfflineRestartMarker(null);toast('Device test interrupted · not repeated');}
  catch{try{clearOfflineRestartMarker(localStorage);}catch{}setOfflineRestartMarker(null);toast('Device test interrupted · start a new check when ready');}
 }
 async function runAllDeviceTests(){
  if(deviceSuiteLock.current||deviceTestRunning||deviceModelTesting)return;
  deviceSuiteLock.current=true;setDeviceTestReport(null);setDeviceTestRunning(true);setDeviceTestStage('Checking device…');const runStartedAt=performance.now();
  try{
   const result=await startDeviceTestSuite({collect:collectDeviceReport,
    save:async report=>{const saved=writeSavedDeviceTestReport(localStorage,report);setDeviceTestReport(saved);},
    arm:async marker=>{writeOfflineRestartMarker(localStorage,marker);offlineRestartStartedInPage.current=true;setOfflineRestartMarker(marker);},
    testModel:(report,mode)=>decision.loaded?Promise.resolve(null):runDeviceModelTest(report,mode,runStartedAt),
   },deviceTestMode);
   toast(result.marker?'Checks saved · restart the Home Screen app':'Tests complete · copy report');
  }catch(error){toast((error as Error).message||'Device test failed');}
  finally{deviceSuiteLock.current=false;setDeviceTestRunning(false);setDeviceTestStage('');}
 }
 function cancelDeviceTest(){clearOfflineRestartMarker(localStorage);setOfflineRestartMarker(null);toast('Restart check cancelled');}

 async function protectStorage(){if(storageProtectionBusy)return;setStorageProtectionBusy(true);try{const result=await requestStorageProtection();setDeviceStorage(result.state);setStorageProtectionMessage(result.outcome==='unsupported'?'Unsupported':result.outcome==='not-granted'?'Not granted':'Request completed');}finally{setStorageProtectionBusy(false);}}
 async function exportBackup(){if(backupLock.current)return;backupLock.current=true;setBackupBusy(true);try{await settleKnowledgeWrites({metadata:true});const [{stateBackupBlob},pack]=await Promise.all([import('./backup-state'),knowledge.backup()]),url=URL.createObjectURL(stateBackupBlob(pack)),link=document.createElement('a');link.href=url;link.download='babelshelf-'+localDate()+'.brainpack';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}catch(e){toast((e as Error).message);}finally{backupLock.current=false;setBackupBusy(false);}}
 function chooseBackupFile(){if(backupBusy||backupLock.current)return;backupLock.current=true;setBackupBusy(true);setBackupPickerStatus('Choose a backup file. Nothing changes until you confirm a restore.');try{restoreFile.current?.click();}finally{backupLock.current=false;setBackupBusy(false);}}
 async function previewRestore(file:File){if(backupLock.current)return;if(sending||bonsai.busy||taskController.active){setBackupPickerStatus('Stop generation first · no data changed');return;}setBackupPickerStatus('Checking backup… nothing changes until you confirm a restore.');backupLock.current=true;setBackupBusy(true);try{if(file.size>200000000)throw Error('Backup too large · 200 MB limit');await settleKnowledgeWrites({metadata:true});const text=await file.text(),review=await knowledge.reviewBackup(text);setRestoreText(text);setRestoreReview(review);setReviewingSettings(false);setReviewingNote(null);keyboard.hide();setSheet('restore-backup');setBackupPickerStatus('');}catch(e){const reason=(e as Error).message||'Backup could not be checked';setBackupPickerStatus(reason.includes('nothing changed')?reason:reason+' · nothing changed');}finally{backupLock.current=false;setBackupBusy(false);}}
 useEffect(()=>{const input=restoreFile.current;if(!input)return;const onCancel=()=>{setBackupPickerStatus('No backup selected · nothing changed');backupLock.current=false;setBackupBusy(false);};input.addEventListener('cancel',onCancel);return()=>input.removeEventListener('cancel',onCancel);},[]);
 async function restoreBackup(mode:'strict'|'new-only'='strict'){
  if(backupLock.current||!restoreReview||(mode==='strict'?restoreReview.conflicts.length:!restoreReview.newOnly))return;backupLock.current=true;setSheetError('');setBackupBusy(true);let committed=false;
  try{await settleKnowledgeWrites({metadata:true});const result=await knowledge.restore(restoreText,restoreReview.expected,mode);if(!result.restored){setRestoreReview(await knowledge.reviewBackup(restoreText));return;}committed=true;
   const restored=await knowledge.snapshot(),state=(key:string)=>restored.settings.find(s=>s.key==='ui-v1-'+key)?.value;
   const value=state('dialogue');storedDialogue.current=value;dialogue.current=value?validateDialogue(value):emptyDialogue();renderDialogue(dialogue.current);setDialogueError('');setDialogueReady(true);
   folderWriter.current.hydrate(state('folders'),state('folders')??[]);setExtraFolders(state('folders')??[]);const batches:RecoveryBatch[]=[...(state('trash')??[])];for(const n of restored.notes.filter(n=>n.state==='withdrawn'))if(!batches.some(b=>b.notes.some(v=>v.id===n.id)))batches.push({id:'recovered-'+n.id,label:n.revisions.at(-1).path??n.id,notes:[{id:n.id,path:n.revisions.at(-1).path??n.id,body:n.revisions.at(-1).body,version:n.revisions.length,history:n.revisions.slice(0,-1).map((r:any)=>r.body)}],folders:[]});trashWriter.current.hydrate(state('trash'),batches);setTrash(batches);await refreshStorage();
   const added=result.added.notes+result.added.settings+result.added.runs;setSheet(null);setRestoreText('');setRestoreReview(null);toast((added?'Restored · '+added+' records':'No new records')+(mode==='new-only'?' · Existing kept':''));
  }catch(e){reportSheetError(committed?'Restored · reopen app to refresh':(e as Error).message);}finally{backupLock.current=false;setBackupBusy(false);}
 }
 async function restoreNoteBackup(){
  if(backupLock.current||!restoreReview||!reviewingNote)return;backupLock.current=true;setSheetError('');setBackupBusy(true);let committed=false;
  try{await settleKnowledgeWrites({metadata:true});await knowledge.restoreNote(restoreText,restoreReview.expected,reviewingNote);committed=true;await refreshStorage();setSheet(null);setRestoreText('');setRestoreReview(null);setReviewingNote(null);toast('Restored as new revision');}catch(e){reportSheetError(committed?'Restored · reopen app to refresh':(e as Error).message);}finally{backupLock.current=false;setBackupBusy(false);}
 }
 async function restoreSettingsBackup(){
  if(backupLock.current||!restoreReview||!reviewingSettings||!restoreReview.settingsRecovery.length)return;
  backupLock.current=true;setSheetError('');setBackupBusy(true);let committed=false;
  try{await settleKnowledgeWrites({metadata:true});const count=await knowledge.restoreSettings(restoreText,restoreReview.expected);committed=true;await refreshStorage();setSheet(null);setRestoreText('');setRestoreReview(null);setReviewingSettings(false);toast('Settings restored · '+count);}
  catch(e){reportSheetError(committed?'Restored · reopen app to refresh':(e as Error).message);}
  finally{backupLock.current=false;setBackupBusy(false);}
 }
 const [systemDark,setSystemDark]=useState(()=>window.matchMedia('(prefers-color-scheme: dark)').matches);
 const assetURLs=useRef(new Set<string>());
 useEffect(()=>{const media=window.matchMedia('(prefers-color-scheme: dark)');const update=()=>setSystemDark(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 useEffect(()=>{previewMounted.current=true;return()=>{previewMounted.current=false;previewSelection.current.cancel();assetURLs.current.forEach(url=>URL.revokeObjectURL(url));};},[]);
 const effectiveTheme=theme==='system'?(systemDark?'dark':'light'):theme;
 const activeTask=schedules.find(t=>t.id===selectedTask),activeExecution=selectedExecution?executionAtRevision(notes,selectedExecution,selectedExecutionRevision):undefined;
 const pendingExecution=activeTask?currentScheduleExecution(activeTask,executions):undefined;
 const activeNotification=notifications.find(n=>n.id===selectedNotification);
 async function openNotification(id:string){try{keyboard.hide();home.current?.focus({preventScroll:true});setSelectedNotification(id);await taskController.read(id);setSheet('notification');}catch(e){toast((e as Error).message);}}
 async function removeRecord(id:string){const note=notes.find(n=>n.id===id);if(note)await deleteMemoryTarget({kind:'file',value:id,label:notifications.find(item=>item.id===id)?.title??note.path.split('/').at(-1)!});}
 async function addAttachments(list:File[]){
  if(sendLock.current)return toast('Saving originals');
  try{checkAttachmentBatch([...attachments,...list]);}catch(e){toast((e as Error).message);return;}
  const added=list.map(file=>{const url=URL.createObjectURL(file);assetURLs.current.add(url);const mime=originalMime(file.type),kind=originalKind(file.name,mime);return {file,item:{id:crypto.randomUUID(),name:file.name,mime,url,kind,size:file.size,file,status:kind==='text'?(file.size<=settings.media.maxTextBytes?'Reading':'Text too large'):kind==='file'?(isPdf({name:file.name,mime,kind})?'PDF original':'Unsupported'):kind==='image'&&['image/png','image/jpeg'].includes(mime)?'Image original':'Analysis not prepared'} as Attachment};});
  setAttachments(a=>[...a,...added.map(x=>x.item)]);
  await Promise.all(added.filter(x=>x.item.kind==='text'&&x.file.size<=settings.media.maxTextBytes).map(async({file,item})=>{try{const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(text.includes('\0'))throw Error('Unsupported text');setAttachments(a=>a.map(x=>x.id===item.id?{...x,text,status:'Text available'}:x));}catch{setAttachments(a=>a.map(x=>x.id===item.id?{...x,status:'Read failed'}:x));}}));
 }
 const originalLoader=useRef<ReturnType<typeof createOriginalLoader<Attachment>>|null>(null);if(!originalLoader.current)originalLoader.current=createOriginalLoader<Attachment>(readOriginalPreview);
 async function loadOriginal(ref:OriginalRef):Promise<Attachment>{return originalLoader.current!.load(ref);}
 async function readOriginalPreview(ref:OriginalRef):Promise<Attachment>{const cached=liveAttachments.current.get(ref.id);if(cached?.asset?.id===ref.id&&cached.asset.revision===ref.revision&&cached.asset.sha256===ref.sha256&&cached.url&&assetURLs.current.has(cached.url))return cached;const asset=await knowledge.original(ref);if(!previewMounted.current)throw Error('Preview closed');const bytes=readOriginal(asset,ref),url=URL.createObjectURL(new Blob([new Uint8Array(bytes).buffer],{type:asset.mime}));assetURLs.current.add(url);const item:Attachment={id:asset.id,name:asset.name,mime:asset.mime,kind:asset.kind,size:asset.bytes,url,asset:ref,...originalText(asset,bytes)};liveAttachments.current.set(item.id,item);return item;}
 async function showAttachment(item:Attachment){keyboard.hide();home.current?.focus({preventScroll:true});try{const loaded=await previewSelection.current.load(async()=>item.asset&&(!item.url||!assetURLs.current.has(item.url))?await loadOriginal(item.asset):item);if(!loaded)return;attachmentReturn.current=sheet==='source'?'source':null;setSelectedAttachment({...loaded,...(item.range?{range:item.range}:{}),...(item.pdfPage?{pdfPage:item.pdfPage}:{}),...(item.imageRegion?{imageRegion:item.imageRegion}:{})});setVisionOutput('');setVisionError('');setVisionReceipt(null);setVisionPrompt('Describe this image.');setSheet('attachment');renderDialogue(dialogue.current);}catch(e){toast((e as Error).message);}}
 const visionReadLock=useRef(false);
 function stopVision(){visionStopped.current=true;vision.stop();}
 async function askAboutSelectedImage(){
  if(!selectedAttachment||selectedAttachment.kind!=='image'||!visionModel||!visionAvailable||vision.busy||visionReadLock.current||!visionPrompt.trim())return;
  if(processorBusy||assetGate.current.busy||sendLock.current||taskController.busy||pdfLock.current||ocrLock.current||speechDecodeLock.current)return toast('Model busy');
  visionReadLock.current=true;
  setVisionOutput('');setVisionError('');setVisionReceipt(null);visionStopped.current=false;
  try{
   let asset:OriginalAsset,fresh:boolean;
   if(selectedAttachment.asset){asset=await knowledge.original(selectedAttachment.asset);fresh=false;}
   else if(selectedAttachment.prepared){asset=selectedAttachment.prepared;fresh=true;}
   else if(selectedAttachment.file){asset=await prepareOriginal(selectedAttachment.file,selectedAttachment.id);fresh=true;}
   else throw Error('Local image unavailable');
   const value=await traceProcessing('image.describe',visionDescriptionInput(visionModel,{...originalRef(asset),name:asset.name},visionPrompt,selectedCustomVision),async()=>{await ensureProductRuntime('vision',false);const result=await vision.describe(new Blob([readOriginal(asset).slice().buffer],{type:asset.mime}),visionPrompt);return makeVisionText(asset,{...result,prompt:visionPrompt});},result=>({original:originalRef(asset),model:result.model,revision:result.revision,runtime:result.runtime,scope:'single-image',width:result.width,height:result.height,characters:result.text.length,textStateHash:stateHash(result.text)}),()=>visionStopped.current);
   setVisionReceipt({id:crypto.randomUUID(),asset,fresh,value});setVisionOutput(value.text);
  }catch(error){setVisionError((error as Error).message);}finally{visionReadLock.current=false;}
 }
 async function saveVisionToMemory(){
  const receipt=visionReceipt;if(!receipt||visionSaveLock.current)return;setVisionError('');
  try{
   const result=await saveReviewedMedia({
    acquire:()=>{if(visionSaveLock.current)return false;visionSaveLock.current=true;setVisionSaving(true);return true;},
    release:()=>{visionSaveLock.current=false;setVisionSaving(false);},
    flush:flushStorage,
    commit:()=>knowledge.saveVisionText(receipt.id,receipt.value,receipt.fresh?receipt.asset:undefined),
    afterCommit:()=>{
     setAttachments(items=>items.map(item=>item.id===receipt.asset.id?{...item,asset:originalRef(receipt.asset),file:undefined,prepared:undefined,status:'Original saved'}:item));
     setVisionReceipt(null);setSheet(null);
    },
    refresh:refreshStorage
   });
   if(!result)return;
   if(result.refreshError){toast('Image notes saved · reopen app to view');return;}
   navigate('memory');openNote(result.note.id);toast('Image notes saved');
  }catch(error){setVisionError((error as Error).message);}
 }
 async function openOriginal(ref:OriginalRef){await showAttachment({id:ref.id,asset:ref,name:'Original',kind:'file',size:0,url:'',status:'Reading'});}
 function attachmentCard(item:Attachment,removable=false){return <div className="media-card" key={item.id}><button type="button" className="media-open" onClick={()=>showAttachment(item)}>{item.kind==='image'&&item.url?<img src={item.url} alt=""/>:item.kind==='video'&&item.url?<span className="attachment-video"><video className="attachment-video-thumb" src={item.url} muted playsInline preload="metadata"/><Play size={18}/></span>:<span className="media-kind">{item.kind==='audio'?<><Microphone size={18}/>Listen</>:item.kind==='text'?'Text':item.kind==='image'?'Image':item.kind==='video'?'Video':'File'}</span>}<span className="media-info"><strong>{item.name}</strong><small>{Math.max(1,Math.ceil(item.size/1024))} KB · {inputReadProgress?.id===item.id?inputReadProgress.label:item.status}</small></span></button>{removable&&<button type="button" className="icon-button" aria-label={'Remove '+item.name} disabled={sending} onClick={()=>{if(sendLock.current)return;setAttachments(a=>a.filter(x=>x.id!==item.id));URL.revokeObjectURL(item.url);assetURLs.current.delete(item.url);}}><X size={18}/></button>}</div>;}
 const [memoryScope,setMemoryScope]=useState<MemoryScope>('home');
 const {hits:semanticMemoryHits,state:semanticMemorySearchState}=useMemorySemanticSearch({enabled:page==='memory',query,modelId:modelPreferences.searchModel,scope:memoryScope,folder:activeFolder,notes});
 function browseMemory(scope:MemoryScope,path=''){requestEditorExit(()=>{keyboard.hide();setMemoryScope(scope);setActiveFolder(path);setOpened(null);setEditing(false);setQuery('');});}
 const files=useRef<HTMLInputElement>(null), mediaFiles=useRef<HTMLInputElement>(null), cameraFiles=useRef<HTMLInputElement>(null), toolPackageImport=useRef<HTMLInputElement>(null);
 const home=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(sheet)keyboard.hide();},[sheet]);
 const current=notes.find(n=>n.id===opened);
 const editorDirty=editing&&(!editBase.current||editBody!==editBase.current.body||editPath!==editBase.current.path);
 // Register unsaved-file protection in the commit phase. A passive effect can
 // run after the new attachment is already visible, leaving a short window in
 // which an immediate reload loses it without showing the browser warning.
 useLayoutEffect(()=>{if(!editing&&!attachments.length&&!['file','folder','schedule','schedule-repeat'].includes(sheet??''))return;const protect=(event:BeforeUnloadEvent)=>{if(!editorDirty&&!attachments.length&&!creationIsDirty()&&!scheduleIsDirty())return;event.preventDefault();event.returnValue='';};window.addEventListener('beforeunload',protect);return()=>window.removeEventListener('beforeunload',protect);});
 function requestEditorExit(action:()=>void){
  if(directSaveLock.current){toast('Saving · wait');return;}
  if(editorDirty){reviewDiscard(editBase.current?.path??'File',action);return;}
  action();
 }
 function beginEdit(note:Note){editBase.current={body:note.body,path:note.path};setEditBody(note.body);setEditPath(note.path);setEditVersion(note.version);setEditing(true);}
 useEffect(()=>{
  if(current){const pin={noteId:current.id,revision:current.version},previous=dialogue.current.currentFile;pendingWorkingFile.current=pin;if(previous?.noteId!==pin.noteId||previous.revision!==pin.revision)toast(`Input file changed · ${current.path} · v${pin.revision}`);}
  if(!dialogueReady||sendLock.current||sending||!pendingWorkingFile.current)return;
  const pin=pendingWorkingFile.current;pendingWorkingFile.current=undefined;
  void fileFocusQueue.current!.select(pin).catch(e=>setDialogueError(e.message));
 },[current?.id,current?.version,dialogueReady,sending]);
 function toast(text:string,undoId?:string){toastQueue.enqueue(runtimeStatus(text),undoId);} function dismissNotice(){toastQueue.dismissActive();}
 function navigate(next:Page){requestEditorExit(()=>{previewSelection.current.cancel();keyboard.hide();setPage(next);if(next==='settings')setSettingsPanel(null);if(next==='memory'){setMemoryScope('home');setActiveFolder('');setQuery('');}setOpened(null);setEditing(false);home.current?.focus({preventScroll:true});});}
 function chooseMediaFiles(accept:string){keyboard.hide();if(!mediaFiles.current)return;toast('Choose files to attach');mediaFiles.current.accept=accept;mediaFiles.current.click();}
 function openModelSettings(role:ModelRole){requestEditorExit(()=>{
  previewSelection.current.cancel();keyboard.hide();setPage('settings');setSettingsPanel('models');setOpened(null);setEditing(false);
  requestAnimationFrame(()=>{const section=document.querySelector<HTMLElement>(`[data-model-role="${role}"]`);section?.scrollIntoView({block:'center',behavior:'smooth'});section?.focus({preventScroll:true});});
 });}
 function openNote(id:string,path?:string){requestEditorExit(()=>{keyboard.hide();setPage('memory');setOpened(id);setEditing(false);setMemoryScope('folder');setActiveFolder((path??notes.find(n=>n.id===id)?.path)?.split('/').slice(0,-1).join('/')??'');});}
 async function openSearchResult(id:string){
  try{const current=await previewSelection.current.load(async()=>{const fresh=await refreshSnapshot();return fresh.find(note=>note.id===id)??null;});
   if(current===undefined)return;if(!current){toast('File unavailable');return;}openNote(current.id,current.path);
  }catch{toast('Could not open file');}
 }
 function editSchedule(s?:Schedule,proposal?:Task,turn?:string){const fields=s??proposal;keyboard.hide();setScheduleTurn(turn??null);setScheduleCreationId(s?undefined:crypto.randomUUID());setScheduleId(s?.id??null);setScheduleExpected(s?.version);setSchedulePrompt(fields?.prompt??'');setScheduleRepeat(fields?.repeat??'once');setScheduleTime(fields?.time??'09:00');setScheduleNotify(fields?.notify??true);setScheduleDays(fields?.days??[new Date().getDay()]);setScheduleDate(fields?.date??(fields?localDate():nextDefaultScheduleDate()));setScheduleMonthDay(String(fields?.monthDay??new Date().getDate()));setScheduleInterval(String(fields?.interval??1));setScheduleUnit(fields?.unit??'days');setSheet('schedule');}
 async function cancelSchedule(confirmed=false){if(scheduleSaveLock.current)return;if(!confirmed&&scheduleIsDirty()){reviewDiscard('Schedule',()=>void cancelSchedule(true));return;}const turn=scheduleTurn;setScheduleTurn(null);setScheduleCreationId(undefined);keyboard.hide();setSheet(null,true);if(turn)try{await finishTurn(turn,{status:'Schedule cancelled · nothing saved'});}catch(e){toast((e as Error).message);}}
 async function saveSchedule(){
  if(scheduleSaveLock.current)return;scheduleSaveLock.current=true;setSheetError('');
  try{if(!schedulePrompt.trim())throw Error('Enter a prompt');if(!scheduleId)nextScheduleOccurrence(scheduleRule);const task={...scheduleRule,days:[...scheduleDays],prompt:schedulePrompt,timezone:localTimezone,enabled:schedules.find(s=>s.id===scheduleId)?.enabled??false,notify:scheduleNotify},turn=scheduleTurn;
   const result=await taskController.save(task,scheduleId??undefined,scheduleExpected,scheduleCreationId);keyboard.hide();setScheduleTurn(null);setScheduleCreationId(undefined);setSheet(null,true);if(turn)try{await finishTurn(turn,{status:'Saved schedule · '+result.note.path+' · Paused'});}catch{toast('Saved · conversation status unavailable');return;}if(!result.refreshError)navigate('schedule');toast(result.refreshError?'Saved · reopen app to view':'Saved');
  }catch(e){reportSheetError((e as Error).message);}finally{scheduleSaveLock.current=false;}
 }
 function taskStateLabel(s:Schedule){return scheduleStatus(s,executions,taskController.active,localTimezone);}
 function scheduleActions(id:string){keyboard.hide();setSelectedTask(id);setSheet('task-actions');}
 function requestDeleteSchedule(){if(!activeTask)return;setItemTarget({kind:'file',value:activeTask.id,label:activeTask.title,revision:activeTask.version});setSheet('delete');}
 async function runSchedule(id:string,retry=false){if(scheduleRunGuard.current||scheduleRunCooldown)return toast('Run already started');if(assetGate.current.busy||taskController.active||taskController.busy)return toast('Model busy');if(scheduleRunCooldownTimer.current)clearTimeout(scheduleRunCooldownTimer.current);scheduleRunGuard.current=true;setScheduleRunCooldown(true);try{await taskController.run(id,retry);}catch(e){toast((e as Error).message);}finally{scheduleRunCooldownTimer.current=setTimeout(()=>{scheduleRunCooldownTimer.current=null;scheduleRunGuard.current=false;setScheduleRunCooldown(false);},600);}}
 function openExecution(id:string,revision?:number){try{if(!executionAtRevision(notes,id,revision))throw Error('Execution unavailable');keyboard.hide();setSelectedExecution(id);setSelectedExecutionRevision(revision);setSheet('execution');}catch(e){toast((e as Error).message);}}

 function operationMarks(items?:TextToolReceipt[]){return Array.isArray(items)?items.map((item,j)=><button className="source-inline" key={j} aria-label={'View operation '+(j+1)} onClick={()=>{keyboard.hide();setOperation(item);setSheet('operation');}}><DotsThree size={18}/></button>):null;}
 function operationOriginal(){const turn=dialogue.current.turns.find(t=>t.id===operation?.target.turnId);return operation?.target.speaker==='assistant'?turn?.answer:turn?.user;}
 function selectedTextRuntimeRole(id:string){const entry=(bonsai.manifest.models as any[]).find(item=>item.id===id);return runtimeRoleForModelEngine(entry?.engine);}
 async function discardIncompleteTextDownload():Promise<boolean>{if(!model||partialModelDiscardBusy||bonsai.busy||bonsai.loaded)return false;setPartialModelDiscardBusy(true);try{const result=await bonsai.discardIncomplete(model);toast(result.discardedBytes?`Incomplete model data removed · ${storageBytes(result.discardedBytes)} · complete model files kept`:'No incomplete model data found');return true;}catch(error){toast((error as Error).message||'Incomplete model data could not be removed');return false;}finally{setPartialModelDiscardBusy(false);}}
 async function ensureProductRuntime(role:ProductRuntimeRole,acquire:boolean,onProgress?:(progress:ProductRuntimeProgress)=>void,onPrepared?:(result:ProductRuntimeResult)=>void,signal?:AbortSignal,forceCheck=false):Promise<void>{if(canReusePreparedRuntime(runtimeAssetsReady[role]===true,forceCheck)&&!onProgress&&!onPrepared&&!signal)return;setRuntimeProgress(`${acquire?'Preparing':'Checking'} ${role} runtime`);try{let result:ProductRuntimeResult;if(acquire){const controller=new AbortController();runtimeAssetAbort.current=controller;const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});try{if(signal?.aborted)throw Error('Stopped');if(role==='vision')await requireVisionWebGPU((globalThis.navigator as Navigator&{gpu?:{requestAdapter:(options?:{powerPreference?:'low-power'|'high-performance'})=>Promise<unknown|null>}}|undefined)?.gpu,8000,controller.signal);result=await prepareProductRuntimeAssets(role,{signal:controller.signal,onProgress:progress=>{setRuntimeProgress(productRuntimeProgressLabel(progress));onProgress?.(progress);}});}finally{signal?.removeEventListener('abort',abort);if(runtimeAssetAbort.current===controller)runtimeAssetAbort.current=null;}}else result=await verifyProductRuntimeAssets(role,{signal,onProgress:progress=>{setRuntimeProgress(productRuntimeProgressLabel(progress));onProgress?.(progress);}});setRuntimeAssetsReady(current=>({...current,[role]:true}));onPrepared?.(result);}catch(error){setRuntimeAssetsReady(current=>({...current,[role]:false}));throw error;}finally{setRuntimeProgress('');}}
 const preparationRoleServices:PreparationRoleServices={
  ensureRuntime:(role,allowNetwork)=>ensureProductRuntime(role,allowNetwork),
  prepareSpeech:allowNetwork=>speech.prepare(allowNetwork),
  prepareOcr:(allowNetwork,language)=>ocr.prepare(allowNetwork,language),
  prepareDecision:(allowNetwork,files)=>decision.prepare(allowNetwork,files),
  prepareVision:(allowNetwork,files)=>vision.prepare(allowNetwork,files),
  prepareSearch:async(model,allowNetwork,files,signal,onProgress)=>{const runtime=await getSemanticSearchRuntime(model);await runtime.prepareModel(allowNetwork,files??[],signal,(type,value)=>{if(type==='progress'&&typeof value==='string')onProgress(value);});},
 };
 function prepareConfiguredRole(role:PreparedRole,options:{allowNetwork:boolean;files?:File[];searchModel?:string;ocrLanguage?:OcrLanguage;runtimeReady?:boolean}){
  return prepareRoleAssets({...options,role,check:()=>{if(assetCancelled.current)throw Error('Stopped');},setSearchController:controller=>{runtimeAssetAbort.current=controller;},onSearchProgress:setRuntimeProgress},preparationRoleServices);
 }
 async function loadSelectedTextModel(selectedModel:string|undefined,check:()=>void=()=>{}){return modelExecution.loadText(selectedModel,check,{allowNetwork:downloads});}
 async function manageAssets(tool:AssetTool,files?:File[],verifyOnly=false,runtimeRole?:ProductRuntimeRole,confirmed=false){
   if(bonsai.busy||speech.busy||ocr.busy||decision.busy||vision.busy||ocrLock.current||pdfLock.current||sendLock.current||taskController.busy||speechDecodeLock.current||recorder.current||microphoneGate.current.pending)return toast('Model busy');
  try{const selected=tool==='model.unload'?bonsai.loaded:model,customDecision=modelPreferences.customDecisionModels.find(m=>m.id===decisionModel);if(tool==='runtime.prepare'&&!runtimeRole)throw Error('Runtime role missing');if(tool.startsWith('decision.')&&decisionModel!=='d1-omni-600M'&&!customDecision)throw Error('Decision runtime not connected');if(tool==='speech.prepare'&&!speechSupported)throw Error('Speech model not configured');if(tool==='ocr.prepare'&&ocrModel!=='tesseract-7')throw Error('Image reader not configured');if(tool==='vision.prepare'&&visionModel!=='lfm25-vl-450m-q4f16'&&!selectedCustomVision)throw Error('Vision model not configured');
    if(tool==='model.prepare'&&!verifyOnly&&!files?.length&&downloads&&selected&&!bonsai.assets[selected]?.filesPresent&&!confirmed){keyboard.hide();setSheet('model-prepare');return;}
    if(tool==='search.prepare'&&!modelPreferences.searchModel)throw Error('Search model not configured');const input=tool==='runtime.prepare'?productRuntimeAssetInput(runtimeRole!,downloads&&!verifyOnly):tool==='search.prepare'?searchAssetInput(downloads&&!verifyOnly,modelPreferences.searchModel):tool.startsWith('decision.')?decisionAssetInput(tool==='decision.prepare'&&downloads&&!verifyOnly&&!files,customDecision,files):tool==='ocr.prepare'?ocrAssetInput(ocrLanguage,downloads&&!verifyOnly):tool==='vision.prepare'?visionAssetInput(downloads&&!verifyOnly&&!files,files,selectedCustomVision):tool==='speech.prepare'?speechAssetInput(downloads&&!verifyOnly,selectedCustomSpeech,speechModel):textAssetInput(selected,tool==='model.prepare'&&!verifyOnly&&!files&&downloads&&!modelPreferences.customModels.some(m=>m.id===selected),files,modelPreferences.customModels);
   await assetGate.current.run(async()=>{assetCancelled.current=false;setAssetAction(tool);if(tool==='model.prepare'||tool==='model.load'||tool==='model.unload')bonsai.clearProgress();try{await traceProcessing(tool,input,async()=>{
    if(tool==='runtime.prepare'){await ensureProductRuntime(runtimeRole!,downloads&&!verifyOnly,undefined,undefined,undefined,true);toast('Runtime files verified');return {completed:true,effect:'verified-assets',role:runtimeRole};}
     if(tool==='search.prepare')return prepareConfiguredRole('search',{allowNetwork:input.allowNetwork,files,searchModel:modelPreferences.searchModel});
     if(tool==='decision.prepare')return prepareConfiguredRole('decision',{allowNetwork:input.allowNetwork,files});
    if(tool==='decision.load'){await modelExecution.decision(()=>{if(assetCancelled.current)throw Error('Stopped');});return {loaded:true,effect:'loaded',role:'decision'};}
    if(tool==='decision.unload')return {...await decision.unload(),effect:'unloaded',role:'decision'};
     if(tool==='ocr.prepare')return prepareConfiguredRole('ocr',{allowNetwork:input.allowNetwork,ocrLanguage});
     if(tool==='vision.prepare'){setVisionPreparationError('');return prepareConfiguredRole('vision',{allowNetwork:input.allowNetwork,files});}
     if(tool==='speech.prepare')return prepareConfiguredRole('speech',{allowNetwork:input.allowNetwork});
    if(tool==='model.prepare'){await prepareTextAssets({role:selectedTextRuntimeRole(selected),downloads,verifyOnly,hasLocalFiles:!!files?.length,ensureRuntime:ensureProductRuntime,verify:()=>bonsai.verify(selected),prepare:()=>bonsai.prepare(selected,input.allowNetwork,files)});taskController.dismissError();return {completed:true,effect:'verified-assets',role:'text'};}
    if(tool==='model.load'){const result=await loadSelectedTextModel(selected,()=>{if(assetCancelled.current)throw Error('Stopped');});taskController.dismissError();return {completed:true,effect:'loaded',loadedModel:result.loaded};}
    await bonsai.unload();return {completed:true,effect:'unloaded',loadedModel:bonsai.loaded};
   },r=>r,()=>assetCancelled.current);}finally{setAssetAction(null);}});
  }catch(e){if(tool==='vision.prepare')setVisionPreparationError(runtimeStatus((e as Error).message));toast((e as Error).message);}
 }
  function stopAssets(){const customOperation=!!customAbort.current,runtimeOperation=!!runtimeAssetAbort.current;hfAbort.current?.abort();customAbort.current?.abort();runtimeAssetAbort.current?.abort();runtimeAssetAbort.current=null;assetCancelled.current=true;if(runtimeOperation)return;if(assetAction?.startsWith('decision.')){if(!customOperation)decision.stop();}else if(assetAction==='ocr.prepare')ocr.stop();else if(assetAction==='vision.prepare')vision.stop();else if(assetAction==='speech.prepare')speech.stop();else bonsai.stop();}
 async function checkTextCandidate(candidate:string){await textDeviceDiagnostic.check(candidate,modelPreferences.customModels,!!bonsai.assets[candidate]?.filesPresent,toast);}
 function checkSelectedTextDevice(){return checkTextCandidate(model);}
 const initialPrepRole=useRef<PreparationRole|undefined>(undefined);
 async function openInitialPreparation(role?:PreparationRole){
   if(!storageReady||bonsai.busy||speech.busy||ocr.busy||decision.busy||vision.busy||assetGate.current.busy||sendLock.current||taskController.busy)return toast('Model busy');
  initialPrepRole.current=role;
  try{await assetGate.current.run(async()=>{setInitialPrep(null);setInitialPrepBusy(true);assetCancelled.current=false;setInitialPrepStatus('Checking local files');keyboard.hide();setSheet('initial-preparation');try{
     const roles=preparationRoles(modelPreferences,role),checkText=roles.includes('text'),textRuntimeRole=checkText?selectedTextRuntimeRole(model):null;const [textAssets,speechFiles,ocrFiles,visionFiles,searchStatus,space]=await Promise.all([checkText?bonsai.refreshStatus():Promise.resolve(null),roles.includes('speech')?preparedSpeech(selectedCustomSpeech??speechModel):false,roles.includes('ocr')?preparedOcr(ocrLanguage):false,roles.includes('vision')?vision.checkFiles():false,roles.includes('search')?(await getSemanticSearchRuntime(modelPreferences.searchModel)).status():Promise.resolve(null),readDeviceStorage()]);
    let textRuntimeReady=textRuntimeRole?runtimeAssetsReady[textRuntimeRole]===true:true;if(textRuntimeRole&&runtimeAssetsReady[textRuntimeRole]===undefined){try{await verifyProductRuntimeAssets(textRuntimeRole);textRuntimeReady=true;setRuntimeAssetsReady(value=>({...value,[textRuntimeRole]:true}));}catch{textRuntimeReady=false;setRuntimeAssetsReady(value=>({...value,[textRuntimeRole]:false}));}}
     if(assetCancelled.current)throw Error('Stopped');const text=checkText?textPreparationStatus(textAssets!,model):{text:false,textStatusError:false};setDeviceStorage(space);setInitialPrep(initialPreparationPlan(modelPreferences,{...text,speech:speechFiles,ocr:ocrFiles,decision:roles.includes('decision')&&decision.ready,vision:visionFiles,search:searchStatus?.filesPresent===true,runtime:textRuntimeReady},role));setInitialPrepStatus('');
  }finally{setInitialPrepBusy(false);}});}catch(e){setInitialPrepStatus((e as Error).message);}
 }

 async function prepareInitial(){
  const plan=initialPrep;if(!plan)return;if(plan.bytes&&!downloads)return toast('Downloads are off');
  if(bonsai.busy||speech.busy||ocr.busy||decision.busy||vision.busy||sendLock.current||taskController.busy||ocrLock.current||pdfLock.current||speechDecodeLock.current||recorder.current||microphoneGate.current.pending)return toast('Model busy');
   try{await assetGate.current.run(async()=>{setInitialPrepBusy(true);assetCancelled.current=false;const check=()=>{if(assetCancelled.current)throw Error('Stopped');};try{
     await flushStorage();check();await runInitialPreparation(plan,async role=>{check();const tool:AssetTool=role==='text'?'model.prepare':role==='speech'?'speech.prepare':role==='decision'?'decision.prepare':role==='vision'?'vision.prepare':role==='search'?'search.prepare':'ocr.prepare';setAssetAction(tool);setInitialPrepStatus(role==='text'?'Preparing text model':role==='speech'?'Preparing speech model':role==='decision'?'Preparing decision model':role==='vision'?'Preparing image understanding':role==='search'?'Preparing Search model':'Preparing image text');const textStep=plan.steps.find(step=>step.role==='text'),modelReady=textStep?.modelReady??textStep?.ready??false;const input=role==='text'?textAssetInput(plan.models.textModel,modelReady?false:downloads,undefined,plan.models.customModels):role==='speech'?speechAssetInput(downloads,plan.models.customSpeechModels.find(m=>m.id===plan.models.transcriptionModel),plan.models.transcriptionModel):role==='decision'?decisionAssetInput(downloads,plan.models.customDecisionModels.find(m=>m.id===plan.models.decisionModel)):role==='vision'?visionAssetInput(downloads,undefined,plan.models.customVisionModels.find(model=>model.id===plan.models.visionModel)):role==='search'?searchAssetInput(downloads,plan.models.searchModel):ocrAssetInput(plan.models.ocrLanguage,downloads);
      const runtimeRole=role==='text'?selectedTextRuntimeRole(plan.models.textModel):runtimeRoleForPreparation(role);if(runtimeRole)await traceProcessing('runtime.prepare',productRuntimeAssetInput(runtimeRole,downloads),async()=>{check();setRuntimeProgress('Runtime · Checking');try{await ensureProductRuntime(runtimeRole,downloads,progress=>{const label=productRuntimeProgressLabel(progress);setRuntimeProgress(current=>current===label?current:label);});}finally{setRuntimeProgress('');}check();return {completed:true,effect:'verified-assets',role:runtimeRole};},r=>r,()=>assetCancelled.current);await traceProcessing(tool,input,async()=>{check();if(role==='text'){await prepareTextAssets({role:selectedTextRuntimeRole(plan.models.textModel),downloads,verifyOnly:modelReady,hasLocalFiles:false,ensureRuntime:async()=>{},verify:()=>bonsai.verify(plan.models.textModel),prepare:()=>bonsai.prepare(plan.models.textModel,input.allowNetwork)});}else await prepareConfiguredRole(role,{allowNetwork:input.allowNetwork,searchModel:plan.models.searchModel,ocrLanguage:plan.models.ocrLanguage,runtimeReady:true});check();return {completed:true,effect:'verified-assets',role};},r=>r,()=>assetCancelled.current);
     },async()=>{check();setNotes(a=>updatePreference('models',a,current=>{if(JSON.stringify(current)!==plan.expected)throw Error('Model settings changed · review again');return plan.models;}));await flushStorage();setInitialPrepStatus('Files prepared');setInitialPrep(null);setSheetState(null);toast('Models prepared');},check,async step=>assertPreparationSettings(plan,await knowledge.preparationSettings(),step));
  }finally{setAssetAction(null);setInitialPrepBusy(false);}});}catch(e){
   const message=(e as Error).message;
   if(message==='Model settings changed · review again'){setInitialPrep(null);try{await refreshStorage();setInitialPrepStatus(message);}catch{setInitialPrepStatus('Could not refresh model settings · close and reopen');}}
   else setInitialPrepStatus(message);
  }
 }
 async function inspectCustom(files:File[]){
  if(bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy||pdfLock.current||ocrLock.current||speechDecodeLock.current||recorder.current||microphoneGate.current.pending)return toast('Model busy');
  try{await assetGate.current.run(async()=>{const controller=new AbortController();customAbort.current=controller;setCustomBusy(true);setAssetAction('model.prepare');setCustomReview(null);setCustomProgress('Checking');setSheet('custom-model');try{
   const weights=files.filter(f=>f.name.toLowerCase().endsWith('.gguf'));if(weights.length!==1)throw Error('Choose one GGUF model');
   const value=await inspectLocalModel(weights[0],{signal:controller.signal,progress:(n:number,total:number)=>setCustomProgress('Checking · '+Math.round(n/total*100)+'%')});controller.signal.throwIfAborted();setCustomReview({model:value,files});setCustomProgress('Files checked');
  }finally{customAbort.current=null;setCustomBusy(false);setAssetAction(null);}});}catch(e){setCustomProgress((e as Error).name==='AbortError'?'Stopped':(e as Error).message);}
 }
 async function addCustom(){
  const review=customReview;if(!review)return;
  if(bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy||pdfLock.current||ocrLock.current||speechDecodeLock.current||recorder.current||microphoneGate.current.pending)return toast('Model busy');
  try{await assetGate.current.run(async()=>{assetCancelled.current=false;setCustomBusy(true);setAssetAction('model.prepare');try{
   const input=textAssetInput(review.model.id,false,review.files,[review.model]);await traceProcessing('model.prepare',input,async()=>{await bonsai.importCustom(review.model,review.files);return {completed:true,effect:'verified-assets',role:'text'};},r=>r,()=>assetCancelled.current);
   if(assetCancelled.current)throw Error('Stopped');setNotes(a=>updatePreference('models',a,m=>({...m,customModels:[...m.customModels.filter(x=>x.id!==review.model.id),review.model],textLibrary:[...new Set([...m.textLibrary,review.model.id])],textModel:review.model.id})));await flushStorage();let cleanupFailed=false;try{await review.remove?.();}catch{cleanupFailed=true;if(review.remove)rememberCleanup(review.remove);}setCustomReview(null);setSheetState(null);toast(cleanupFailed?'Model added · temporary file not removed':'Model added · files verified');
  }finally{setCustomBusy(false);setAssetAction(null);}});}catch(e){setCustomProgress((e as Error).message);}
 }
 async function addHuggingFaceModel(repository:HuggingFaceRepository,file:HuggingFaceModelFile){
  if(!downloads)return toast('Downloads are off');
  if(customBusy||hfBusy||bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy)return toast('Model busy');
  type StagedModel={file:File;source:{provider:'huggingface';repo:string;revision:string;file:string;license:string|null};remove:()=>Promise<void>};let staged:StagedModel|undefined;
  try{await assetGate.current.run(async()=>{const controller=new AbortController();hfAbort.current=controller;activityMinimized.current=false;setHfBusy(true);setHfError('');setAssetAction('model.prepare');setHfProgress('Checking model compatibility');try{
   const {downloadHuggingFaceModel,expectedTextEngineForArchitecture}=await import('./huggingface-models');let lastDownload=-1;staged=await downloadHuggingFaceModel(repository,file,{signal:controller.signal,progress:(bytes,total)=>{const percent=Math.floor(bytes/total*100);if(percent!==lastDownload){lastDownload=percent;setHfProgress('Downloading · '+percent+'%');}}});controller.signal.throwIfAborted();setHfProgress('Checking model file');
   let lastCheck=-1;const model=await inspectLocalModel(staged.file,{signal:controller.signal,progress:(bytes:number,total:number)=>{const percent=Math.floor(bytes/total*100);if(percent!==lastCheck){lastCheck=percent;setHfProgress('Checking · '+percent+'%');}}});controller.signal.throwIfAborted();const expected=expectedTextEngineForArchitecture(repository.architecture);if(expected&&model.engine!==expected)throw Error('GGUF architecture does not match repository configuration');
   const review={model:{...model,source:staged.source},files:[staged.file],remove:staged.remove};setCustomReview(review);setCustomProgress('Files checked');if(!activityMinimized.current)setSheet('custom-model');else toast('Model files ready to review');staged=undefined;
  }finally{hfAbort.current=null;setHfBusy(false);setAssetAction(null);setHfProgress('');}});}catch(error){const retry=(error as {retryCleanup?:unknown})?.retryCleanup;if(typeof retry==='function')rememberCleanup(retry as ()=>Promise<void>);setHfError((error as Error).name==='AbortError'?'Stopped':(error as Error).message);}finally{try{await staged?.remove();}catch{if(staged)rememberCleanup(staged.remove);setHfError(current=>current?current+' · temporary file not removed':'Temporary model file not removed');}}
 }
 async function inspectCustomDecision(files:File[]){
  if(bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy||pdfLock.current||ocrLock.current||speechDecodeLock.current)return toast('Model busy');
  try{await assetGate.current.run(async()=>{const controller=new AbortController();customAbort.current=controller;setCustomBusy(true);setAssetAction('decision.prepare');setCustomDecisionReview(null);setCustomProgress('Checking local files');setSheet('custom-decision-model');try{const review=await inspectCustomDecisionModel(files,{signal:controller.signal,progress:setCustomProgress});controller.signal.throwIfAborted();setCustomDecisionReview(review);setCustomProgress('Files checked · execution not tested');}finally{customAbort.current=null;setCustomBusy(false);setAssetAction(null);}});}catch(e){setCustomProgress((e as Error).name==='AbortError'?'Stopped':(e as Error).message);}
 }
 async function addCustomDecision(){
  const review=customDecisionReview;if(!review)return;if(bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy)return toast('Model busy');
  try{await assetGate.current.run(async()=>{const controller=new AbortController();customAbort.current=controller;setCustomBusy(true);setAssetAction('decision.prepare');try{const input=decisionAssetInput(false,review.model);await traceProcessing('decision.prepare',input,async()=>{await importCustomDecisionModel(review,controller.signal,setCustomProgress);return {completed:true,effect:'verified-assets',role:'decision'};},r=>r,()=>controller.signal.aborted||assetCancelled.current);if(controller.signal.aborted||assetCancelled.current)throw Error('Stopped');setNotes(a=>updatePreference('models',a,m=>({...m,customDecisionModels:[...m.customDecisionModels.filter(x=>x.id!==review.model.id),review.model],decisionLibrary:[...new Set([...m.decisionLibrary,review.model.id])],decisionModel:review.model.id})));await flushStorage();setCustomDecisionReview(null);setSheetState(null);toast('Decision model added · files verified');}finally{customAbort.current=null;setCustomBusy(false);setAssetAction(null);}});}catch(e){setCustomProgress((e as Error).message);}
 }
 async function inspectCustomSpeech(files:File[]){
  if(bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy||pdfLock.current||ocrLock.current||speechDecodeLock.current||recorder.current||microphoneGate.current.pending)return toast('Model busy');
  try{await assetGate.current.run(async()=>{const controller=new AbortController();customAbort.current=controller;setCustomBusy(true);setAssetAction('speech.prepare');setCustomSpeechReview(null);setCustomProgress('Checking local files');setSheet('custom-speech-model');try{const review=await inspectCustomSpeechModel(files,{signal:controller.signal,progress:setCustomProgress});controller.signal.throwIfAborted();setCustomSpeechReview(review);setCustomProgress('Files checked · execution not tested');}finally{customAbort.current=null;setCustomBusy(false);setAssetAction(null);}});}catch(e){setCustomProgress((e as Error).name==='AbortError'?'Stopped':(e as Error).message);}
 }
 async function addCustomSpeech(){
  const review=customSpeechReview;if(!review)return;if(bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy)return toast('Model busy');
  try{await assetGate.current.run(async()=>{const controller=new AbortController();customAbort.current=controller;setCustomBusy(true);setAssetAction('speech.prepare');try{const input=speechAssetInput(false,review.model);await traceProcessing('speech.prepare',input,async()=>{await importCustomSpeechModel(review,controller.signal,setCustomProgress);return {completed:true,effect:'verified-assets',role:'speech',execution:'not-tested'};},r=>r,()=>controller.signal.aborted||assetCancelled.current);if(controller.signal.aborted||assetCancelled.current)throw Error('Stopped');setNotes(a=>updatePreference('models',a,m=>({...m,customSpeechModels:[...m.customSpeechModels.filter(x=>x.id!==review.model.id),review.model],transcriptionLibrary:[...new Set([...m.transcriptionLibrary,review.model.id])],transcriptionModel:review.model.id})));await flushStorage();setCustomSpeechReview(null);setSheetState(null);toast('Speech model added · files verified');}finally{customAbort.current=null;setCustomBusy(false);setAssetAction(null);}});}catch(e){setCustomProgress((e as Error).message);}
 }
 async function inspectCustomVision(files:File[]){
  if(bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy||vision.busy||pdfLock.current||ocrLock.current||speechDecodeLock.current)return toast('Model busy');
  try{await assetGate.current.run(async()=>{const controller=new AbortController();customAbort.current=controller;setCustomBusy(true);setAssetAction('vision.prepare');setCustomVisionReview(null);setCustomProgress('Checking local files');setSheet('custom-vision-model');try{const review=await inspectCustomVisionModel(files,{signal:controller.signal,progress:setCustomProgress});controller.signal.throwIfAborted();setCustomVisionReview(review);setCustomProgress('Files checked · execution not tested');}finally{customAbort.current=null;setCustomBusy(false);setAssetAction(null);}});}catch(error){setCustomProgress((error as Error).name==='AbortError'?'Stopped':(error as Error).message);}
 }
 async function addCustomVision(){
  const review=customVisionReview;if(!review)return;if(bonsai.busy||sending||taskController.busy||speech.busy||decision.busy||ocr.busy||vision.busy)return toast('Model busy');
  try{await assetGate.current.run(async()=>{const controller=new AbortController();customAbort.current=controller;setCustomBusy(true);setAssetAction('vision.prepare');try{const input=visionAssetInput(false,review.files.map(file=>({name:file.name,size:file.size,type:file.type})),review.model);await traceProcessing('vision.prepare',input,async()=>{await importCustomVisionModel(review,controller.signal,setCustomProgress);controller.signal.throwIfAborted();return {completed:true,effect:'verified-assets',role:'vision',execution:'not-tested'};},result=>result,()=>controller.signal.aborted||assetCancelled.current);if(controller.signal.aborted||assetCancelled.current)throw Error('Stopped');setNotes(a=>updatePreference('models',a,m=>({...m,customVisionModels:[...m.customVisionModels.filter(item=>item.id!==review.model.id),review.model],visionLibrary:[...new Set([...m.visionLibrary,review.model.id])],visionModel:review.model.id})));await flushStorage();setCustomVisionReview(null);setSheetState(null);toast('Vision model added · files verified · execution not tested');}finally{customAbort.current=null;setCustomBusy(false);setAssetAction(null);}});}catch(error){setCustomProgress((error as Error).message);}
 }
 function processingInput(input:File|OriginalRef,name?:string){return input instanceof File?{source:{name:input.name,bytes:input.size,mime:input.type}}:{source:{...input,...(name?{name}:{})}};}
 async function showProcessingHistory(){keyboard.hide();try{const items=await previewSelection.current.load(()=>knowledge.processingHistory());if(!items)return;setProcessingHistory(items);setSheet('processing-history');}catch(e){toast((e as Error).message);}}
 function refreshDiagnosticLogs(){try{setDiagnosticLogs(readDiagnosticLogs(localStorage));}catch{setDiagnosticLogs([]);toast('Diagnostic logs unavailable');}}
 function clearDiagnostics(){try{clearDiagnosticLogs(localStorage);setDiagnosticLogs([]);toast('Diagnostic logs cleared');}catch{toast('Could not clear diagnostic logs');}}
 async function setDiagnosticLogging(value:boolean){try{setNotes(a=>updatePreference('connection',a,current=>({...current,diagnosticLogs:value})));await flushStorage();toast(value?'Detailed logs enabled · next operation':'Detailed logs disabled');}catch(error){toast((error as Error).message);}}
 function askModelToReviewLogs(){if(!diagnosticLogs.length)return;setDraft('Diagnose these local operation failures. Explain the likely cause and suggest a user-reviewed fix. Do not claim certainty beyond the recorded evidence.\n\n'+JSON.stringify(diagnosticLogs.slice(-20),null,2));setSettingsPanel(null);navigate('input');}
 useEffect(()=>{
  if(page==='settings'&&settingsPanel==='diagnostics')refreshDiagnosticLogs();
  let marker:OfflineRestartMarker|null=null;try{marker=readOfflineRestartMarker(localStorage);}catch{setOfflineRestartMarker(null);}
  if(page==='settings'&&settingsPanel==='diagnostics')setOfflineRestartMarker(previous=>JSON.stringify(previous)===JSON.stringify(marker)?previous:marker);
  if(!marker||offlineRestartStartedInPage.current||offlineResumeAutoRun.current)return;
  if(marker.returnAttempted){offlineResumeAutoRun.current=true;navigate('settings');setSettingsPanel('diagnostics');finishInterruptedDeviceTest(marker);return;}
  if(!storageReady||storagePending||sending||bonsai.busy||deviceTestRunning||deviceModelTesting)return;
  // Resume once after the OS returns to the installed PWA; do not require the user
  // to find Diagnostics and tap a second button after the manual airplane-mode step.
  // Claim the persisted one-shot before probes/model execution, so an app crash
  // cannot cause a costly model test to run again on the next launch.
  offlineResumeAutoRun.current=true;
  if(!claimOfflineRestartAttempt(localStorage,marker)){offlineResumeAutoRun.current=false;return;}
  setOfflineRestartMarker({...marker,returnAttempted:true});setDeviceTestMode(marker.modelTestMode??'quick');navigate('settings');setSettingsPanel('diagnostics');void runDeviceTest(true);
 },[page,settingsPanel,storageReady,storagePending,sending,bonsai.busy,deviceTestRunning,deviceModelTesting]);
 async function traceProcessing<T>(tool:ProcessingTool,input:unknown,work:()=>Promise<T>,project:(result:T)=>unknown,stopped:()=>boolean):Promise<T>{
  let id:string|undefined;try{return await recordProcessingOperation(tool,input,work,async a=>{await knowledge.recordProcessing(a);id=a.id;if(a.status==='running')activeProcessing.current.add(a.id);else activeProcessing.current.delete(a.id);if(connectionPreferences.diagnosticLogs&&(a.status==='failed'||a.status==='stopped'))try{appendDiagnosticLog(localStorage,{tool:a.tool,status:a.status,code:a.error?.code??a.status,message:a.error?.message??a.status});}catch{/* Diagnostics must never change the operation result. */}},project,stopped);}finally{if(id)activeProcessing.current.delete(id);}
 }
 async function testTextGeneration(){if(!model||bonsai.loaded!==model||bonsai.busy||sending||assetGate.current.busy)return;const started=performance.now();assetCancelled.current=false;setTextTestStatus('Generating locally…');try{await assetGate.current.run(async()=>{setAssetAction('model.load');try{const result=await traceProcessing('model.test',{model,revision:bonsai.manifest.models.find((x:{id:string;revision:string})=>x.id===model)?.revision??'custom'},async()=>{const generated=await bonsai.generate([{role:'system',content:'Return a JSON object with a nonempty answer string.'},{role:'user',content:'Say READY in the answer field.'}],64,'dialogue-answer');if(!generated.text.trim())throw Error('Empty model response');let answer:unknown;try{answer=JSON.parse(generated.text).answer;}catch{throw Error('Invalid model JSON');}if(typeof answer!=='string'||!answer.trim())throw Error('Empty model answer');return {completed:true,nonEmpty:true,characters:answer.length};},result=>result,()=>assetCancelled.current);setTextTestStatus(`Generated locally · ${result.characters} characters · ${Math.round((performance.now()-started)/1000)} s`);toast('Generation succeeded · local');}finally{setAssetAction(null);}});}catch(error){const message=(error as Error).message;setTextTestStatus(message==='Stopped'?'Stopped':`Generation failed · ${message}`);toast(message);}}
 async function readImage(input:File|OriginalRef,pendingId?:string,name?:string){
  if(assetGate.current.busy)return toast('Model busy');if(sendLock.current)return toast('Input busy');if(pdfLock.current)return toast('Reading PDF');if(ocrLock.current)return;ocrLock.current=true;setOcrReading(true);setOcrReview(null);setOcrProgress('Reading image');const controller=new AbortController();ocrController.current=controller;setSheet('ocr-reading');
  try{const result=await traceProcessing('image.read',{...processingInput(input,name),language:ocrLanguage,model:ocrModel},async()=>{if(ocrModel!=='tesseract-7'||!ocr.ready)throw Error('OCR model not prepared');await ensureProductRuntime('ocr',false);const fresh=input instanceof File,asset=fresh?await prepareOriginal(input,pendingId):await knowledge.original(input);const {extractImageText}=await import('./ocr-engine');const value=await extractImageText(asset,ocrLanguage,controller.signal,setOcrProgress);return {asset,value,fresh};},r=>({original:originalRef(r.asset),processor:r.value.processor,modelFiles:r.value.modelFiles,language:r.value.language,image:r.value.image,characters:r.value.text.length,regions:r.value.regions.length,textStateHash:stateHash(r.value.text),reviewRequired:true}),()=>controller.signal.aborted);
   if(controller.signal.aborted)return;const url=URL.createObjectURL(new Blob([readOriginal(result.asset).slice().buffer],{type:result.asset.mime}));assetURLs.current.add(url);setOcrReview({id:crypto.randomUUID(),...result,url});setSheet('ocr-review');
  }catch(e){const message=(e as Error).message;if(!controller.signal.aborted){toast(message);setSheet(null);}else if(/record unavailable/.test(message))toast(message);}finally{ocrLock.current=false;setOcrReading(false);}
 }
 function useReadText(kind:'ocr'|'pdf'){
  const review=kind==='ocr'?ocrReview:pdfReview;if(!review||sendLock.current||ocrLock.current||pdfLock.current)return;
  const reading={kind,id:review.id,value:review.value} as ReviewedText;
  const item:Attachment={id:review.asset.id,name:review.asset.name,mime:review.asset.mime,kind:review.asset.kind,size:review.asset.bytes,url:'',status:readingStatus(reading),reviewedText:reading,...(review.fresh?{prepared:review.asset}:{asset:originalRef(review.asset)})};
  const next=[...attachments.filter(a=>a.id!==item.id),item];try{checkAttachmentBatch(next);}catch(e){toast((e as Error).message);return;}
  item.url=kind==='ocr'?ocrReview!.url:URL.createObjectURL(new Blob([readOriginal(review.asset).slice().buffer],{type:review.asset.mime}));assetURLs.current.add(item.url);setAttachments(next);setOcrReview(null);setPdfReview(null);setSheet(null);navigate('input');
 }
 async function saveOcrText(){
  if(!ocrReview||ocrLock.current)return;
  const reviewed=ocrReview;setSheetError('');
  try{
   const result=await saveReviewedMedia({
    acquire:()=>{if(ocrLock.current)return false;ocrLock.current=true;setOcrReading(true);return true;},
    release:()=>{ocrLock.current=false;setOcrReading(false);},
    flush:flushStorage,
    commit:()=>knowledge.saveOcrText(reviewed.id,reviewed.value,reviewed.fresh?reviewed.asset:undefined),
    afterCommit:()=>{
     setAttachments(items=>items.map(a=>a.id===reviewed.asset.id?{...a,asset:originalRef(reviewed.asset),file:undefined,prepared:undefined}:a));
     setOcrReview(null);setSheet(null);
    },
    refresh:refreshStorage
   });
   if(!result)return;
   if(result.refreshError){toast('Text saved · reopen app to view');return;}
   navigate('memory');openNote(result.note.id);toast('Text saved');
  }catch(error){reportSheetError((error as Error).message);}
 }
 useEffect(()=>()=>ocrController.current?.abort(),[]);
 function pdfOcrOptions(progress:(s:string)=>void,beforeOcr?:()=>Promise<void>){return ocrModel==='tesseract-7'&&ocr.ready?{language:ocrLanguage,progress,...(beforeOcr?{beforeOcr}:{})}:undefined;}
 async function readPdf(input:File|OriginalRef,pendingId?:string,name?:string){
  if(assetGate.current.busy||bonsai.busy||decision.busy||taskController.busy)return toast('Model busy');if(sendLock.current)return toast('Input busy');if(ocrLock.current||speechDecodeLock.current||speech.busy||recorder.current||microphoneGate.current.pending)return toast('Reading attachments');if(pdfLock.current)return;pdfLock.current=true;setPdfReading(true);setPdfProgress('Reading');setPdfReview(null);const controller=new AbortController();pdfController.current=controller;setSheet('pdf-reading');
  try{const result=await traceProcessing('pdf.read',{...processingInput(input,name),ocrPolicy:{model:ocrModel,prepared:ocr.ready,language:ocrLanguage}},async()=>{
   if(controller.signal.aborted)throw Error('Stopped');await ensureProductRuntime('pdf',false);if(ocr.ready)await ensureProductRuntime('ocr',false);const fresh=input instanceof File,asset=fresh?await prepareOriginal(input,pendingId):await knowledge.original(input);const {extractPdf}=await import('./pdf-engine');const value=await extractPdf(asset,controller.signal,(page,total)=>setPdfProgress('Page '+page+' / '+total),pdfOcrOptions(setPdfProgress,()=>modelExecution.releaseForReader(()=>{if(controller.signal.aborted)throw Error('Stopped');})));if(controller.signal.aborted)throw Error('Stopped');return {asset,value,fresh};
  },r=>({original:originalRef(r.asset),processor:r.value.processor,totalPages:r.value.totalPages,pagesRead:r.value.pages.length,ocrPages:r.value.pages.filter(p=>p.ocr).map(p=>({page:p.page,...p.ocr})),coverage:r.value.status,characters:r.value.text.length,textStateHash:stateHash(r.value.text),reviewRequired:true}),()=>controller.signal.aborted);
   if(controller.signal.aborted)return;setPdfReview({id:crypto.randomUUID(),...result});setSheet('pdf-review');
  }catch(e){const message=(e as Error).message;if(!controller.signal.aborted){toast(message);setSheet(null);}else if(/record unavailable/.test(message))toast(message);}finally{pdfLock.current=false;setPdfReading(false);}
 }
 async function savePdfText(){
  if(!pdfReview||pdfLock.current)return;
  const reviewed=pdfReview;setSheetError('');
  try{
   const result=await saveReviewedMedia({
    acquire:()=>{if(pdfLock.current)return false;pdfLock.current=true;setPdfReading(true);return true;},
    release:()=>{pdfLock.current=false;setPdfReading(false);},
    flush:flushStorage,
    commit:()=>knowledge.savePdfText(reviewed.id,reviewed.value,reviewed.fresh?reviewed.asset:undefined),
    afterCommit:()=>{
     setAttachments(items=>items.map(a=>a.id===reviewed.asset.id?{...a,asset:originalRef(reviewed.asset),file:undefined,prepared:undefined}:a));
     setPdfReview(null);setSheet(null);
    },
    refresh:refreshStorage
   });
   if(!result)return;
   if(result.refreshError){toast('Text saved · reopen app to view');return;}
   navigate('memory');openNote(result.note.id);toast('Text saved');
  }catch(error){reportSheetError((error as Error).message);}
 }
 useEffect(()=>()=>pdfController.current?.abort(),[]);
 async function transcribeAudio(input:File|OriginalRef,pendingId?:string,name?:string){
  if(assetGate.current.busy)return toast('Model busy');if(sendLock.current)return toast('Input busy');if(pdfLock.current)return toast('Reading PDF');if(speechDecodeLock.current||speech.busy)return;speechDecodeLock.current=true;setSpeechReading(true);setSpeechError('');
  const epoch=++speechEpoch.current,language=speechLanguageDraft.trim().toLowerCase();setTranscript(null);keyboard.hide();setSheet('voice');
  const check=()=>{if(epoch!==speechEpoch.current)throw Error('Stopped');};
  try{const processed=await traceProcessing('speech.transcribe',{...processingInput(input,name),language,model:speechModel},async()=>{
   check();if(!speechSupported||!speech.ready)throw Error('Speech model not prepared');setNotes(a=>updatePreference('models',a,m=>({...m,transcriptionLanguage:language})));
   const fresh=input instanceof File,asset=fresh?await prepareOriginal(input,pendingId):await knowledge.original(input);check();if(asset.kind!=='audio'&&asset.kind!=='video')throw Error('Audio or video required');
   const audio=new AudioContext();let decoded:AudioBuffer;try{decoded=await audio.decodeAudioData(readOriginal(asset).slice().buffer);}finally{await audio.close();}check();
   if(decoded.duration<=0||decoded.duration>120)throw Error('Audio too long · maximum 2 minutes');
   const offline=new OfflineAudioContext(1,Math.ceil(decoded.duration*16000),16000),node=offline.createBufferSource();node.buffer=decoded;node.connect(offline.destination);node.start();const mono=await offline.startRendering();check();
   await ensureProductRuntime('speech',false);const result=await speech.transcribe(mono.getChannelData(0),language);check();const value=makeTranscript(asset,Math.ceil(decoded.duration*1000),result,language,undefined,speechModelProvenance(speechModel,modelPreferences.customSpeechModels));return {asset,value,fresh};
  },r=>({original:originalRef(r.asset),model:r.value.model,language:r.value.language,durationMs:r.value.durationMs,segments:r.value.segments.length,characters:r.value.text.length,textStateHash:stateHash(r.value.text),reviewRequired:true,scope:r.asset.kind==='video'?'video-audio':'audio'}),()=>epoch!==speechEpoch.current);
   check();const {asset,value,fresh}=processed,url=URL.createObjectURL(new Blob([readOriginal(asset).slice().buffer],{type:asset.mime}));assetURLs.current.add(url);setTranscript({id:crypto.randomUUID(),asset,value,fresh,url});setSheet('transcript');
  }catch(e){const message=(e as Error).message;if(epoch===speechEpoch.current||/record unavailable/.test(message)){setSpeechError(message);toast(message);}}finally{speechDecodeLock.current=false;setSpeechReading(false);}
 }
 function useTranscriptText(){
  if(!transcript||transcriptLock.current||sendLock.current)return;
  const reviewed=transcript,item:Attachment={id:reviewed.asset.id,name:reviewed.asset.name,kind:reviewed.asset.kind,url:reviewed.url,size:reviewed.asset.bytes,status:reviewed.asset.kind==='video'?'Audio transcript reviewed · frames not processed':'Transcript reviewed',voice:bindVoice(reviewed.value,''),...(reviewed.fresh?{prepared:reviewed.asset}:{asset:originalRef(reviewed.asset)})};
  const next=[...attachments.filter(a=>a.id!==item.id),item];try{checkAttachmentBatch(next);}catch(e){toast((e as Error).message);return;}
  transcriptLock.current=true;setDraft(value=>voicePrompt(value,reviewed.value));setAttachments(next);setTranscript(null);setSheet(null);navigate('input');queueMicrotask(()=>{transcriptLock.current=false;});
 }
 async function saveTranscript(){
  if(!transcript)return;const reviewed=transcript;setSheetError('');
   try{const result=await saveReviewedMedia({
    acquire:()=>{if(transcriptLock.current)return false;transcriptLock.current=true;setTranscriptSaving(true);return true;},
    release:()=>{transcriptLock.current=false;setTranscriptSaving(false);},
    flush:flushStorage,
    commit:()=>knowledge.saveTranscript(reviewed.id,reviewed.value,reviewed.fresh?reviewed.asset:undefined),
    refresh:refreshStorage
   });
   if(!result)return;setAttachments(items=>items.map(a=>a.id===reviewed.asset.id?{...a,asset:originalRef(reviewed.asset),file:undefined,prepared:undefined}:a));setTranscript(null);setSheet(null);if(result.refreshError){toast('Transcript saved · reopen app to view');return;}navigate('memory');openNote(result.note.id);toast('Transcript saved');
  }catch(e){reportSheetError((e as Error).message);}
 }
 function openVoiceInput(){
  keyboard.hide();setSpeechError('');setSheet('voice');
  if(speechSupported&&speech.ready)void recordSpeech();
 }
 async function recordSpeech(){
  if(assetGate.current.busy)return toast('Model busy');if(sendLock.current)return toast('Input busy');if(pdfLock.current)return toast('Reading PDF');if(!speechSupported||!speech.ready)return toast('Speech model not prepared');if(recording||speech.busy||speechDecodeLock.current||microphoneGate.current.pending)return;setPermissionPending(true);const epoch=++speechEpoch.current;setSpeechError('');let stream:MediaStream|undefined;
  try{stream=await microphoneGate.current.acquire(()=>navigator.mediaDevices.getUserMedia({audio:true}));if(!stream)return;if(epoch!==speechEpoch.current){stream.getTracks().forEach(t=>t.stop());return;}const r=new MediaRecorder(stream);recorder.current=r;setRecording(true);
   cancelRecording.current=startRecording(r,{complete:audio=>{cancelRecording.current=null;recorder.current=null;setRecording(false);if(epoch!==speechEpoch.current)return;const type=audio.type.split(';')[0],extension=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';void transcribeAudio(new File([audio],'Recording-'+Date.now()+'.'+extension,{type}));},error:message=>{cancelRecording.current=null;recorder.current=null;if(epoch===speechEpoch.current){setRecording(false);setSpeechError(message);}}});
  }catch(e){cancelRecording.current?.();cancelRecording.current=null;recorder.current=null;stream?.getTracks().forEach(t=>t.stop());if(epoch===speechEpoch.current){setRecording(false);setSpeechError((e as Error).message);}}finally{if(epoch===speechEpoch.current)setPermissionPending(false);}
 }
 useEffect(()=>()=>{speechEpoch.current++;microphoneGate.current.cancel();cancelRecording.current?.();cancelRecording.current=null;recorder.current=null;},[]);
 async function inspectSource(ref:SourceRef){try{const selected=await previewSelection.current.load(async()=>{await flushStorage();const n=(await knowledge.all()).find((n:any)=>n.id===ref.noteId),v=n?.revisions.find((v:any)=>v.version===ref.revision);if(!v||v.body.slice(ref.start,ref.end)!==ref.quote)throw Error('Source unavailable');const assetRef=n.originalAsset??n.mediaSource;const original=assetRef?{...await loadOriginal(assetRef)}:undefined;if(original&&n.transcription){original.range=transcriptCitationRange(n.transcription,v.body,ref.revision,ref.start,ref.end,ref.citedQuote);if(original.kind==='video')original.range.label+=' · Audio only';}if(original&&n.visionText?.scope==='sampled-video')original.range=videoVisionCitationRange(n.visionText,v.body,ref.revision,ref.start,ref.end);if(original&&n.pdfText)original.pdfPage=pdfCitationPage(n.pdfText,v.body,ref.revision,ref.start,ref.end,ref.citedQuote);if(original&&n.ocrText)original.imageRegion=ocrCitationRegion(n.ocrText,v.body,ref.revision,ref.start,ref.end,ref.citedQuote);return {...ref,currentAvailable:n.state==='active',currentRevision:n.revisions.at(-1)?.version,path:v.path??n.revisions[0].path??n.id,body:v.body,calculationAnswer:calculationCitationAnswer(n,v,ref),original,...(n.visionText?{vision:{model:n.visionText.model,revision:n.visionText.revision,prompt:n.visionText.prompt}}:{})};});if(!selected)return;sourceReturn.current=sheet==='execution'?'execution':null;setSource(selected);keyboard.hide();setSheet('source');}catch(e){toast((e as Error).message);}}
 async function openCurrentSource(){
  const selected=source;if(!selected)return;
  try{const current=await previewSelection.current.load(async()=>{const fresh=await refreshSnapshot();return fresh.find(note=>note.id===selected.noteId)??null;});if(current===undefined)return;
   if(!current){setSource(value=>value&&value.noteId===selected.noteId?{...value,currentAvailable:false}:value);toast('Source unavailable');return;}
   setSheet(null);openNote(current.id,current.path);
  }catch(error){toast((error as Error).message);}
 }
 async function presentCorrection(proposal:CorrectionProposal,turnId?:string,signal?:AbortSignal){
  try{const pending=await knowledge.stageCorrection(proposal,turnId,signal);adoptSavedReview(pending);if(signal?.aborted)return;setCorrectionStale(false);setCorrection(proposal);setCorrectionTurn(turnId??null);setCorrectionError('');keyboard.hide();setSheet('correction');}
  catch(error){try{await refreshSavedReview();}catch{}throw error;}
 }
 async function resumeCorrection(){
  if(correctionLock.current||sending||storagePending||!storageReady)return;correctionLock.current=true;setCorrectionSaving(true);
  try{const value=await refreshSavedReview();if(value===undefined)return;const pending=validatePendingCorrection(value),problem=pendingCorrectionProblem(pending,await knowledge.all());setCorrection(pending.proposal);setCorrectionTurn(pending.turnId??null);setCorrectionStale(!!problem);setCorrectionError(problem);keyboard.hide();setSheet('correction');}
  catch(error){toast((error as Error).message);}finally{correctionLock.current=false;setCorrectionSaving(false);}
 }
 async function cancelCorrection(){
  if(correctionLock.current)return;correctionLock.current=true;setCorrectionSaving(true);const turn=correctionTurn??pendingCorrection?.turnId;
  try{await knowledge.discardCorrection(pendingCorrectionRaw);adoptSavedReview(undefined);setCorrection(null);setCorrectionTurn(null);setCorrectionError('');setSheet(null);if(turn)try{await finishTurn(turn,{status:'Correction cancelled · original retained'});}catch(error){toast((error as Error).message);}}
  catch(error){if(error instanceof PendingCorrectionConflictError){setCorrection(null);setCorrectionTurn(null);setSheet(null);}else setCorrectionError((error as Error).message);toast((error as Error).message);try{await refreshSavedReview();}catch{}}
  finally{correctionLock.current=false;setCorrectionSaving(false);}
 }
 async function reviewHarnessProfile(profileId:string){
  if(correctionLock.current||storagePending||!storageReady||sending||settingsNeedRecovery)return;
  if(profileId===activeHarnessProfile.id){setSheet(null);return;}
  correctionLock.current=true;setCorrectionSaving(true);
  try{
   await flushStorage();
   const proposal=await prepareHarnessProfileChange(await knowledge.all(),profileId,builtinToolPackages);
   await presentCorrection(proposal);
  }catch(error){toast((error as Error).message);}
  finally{correctionLock.current=false;setCorrectionSaving(false);}
 }
 async function reviewToolLimit(){
  if(correctionLock.current||storagePending||!storageReady||sending||settingsNeedRecovery)return;
  correctionLock.current=true;setCorrectionSaving(true);
  try{await flushStorage();const proposal=await prepareToolLimitReview(await knowledge.all());await presentCorrection(proposal);}
  catch(error){toast((error as Error).message);}
  finally{correctionLock.current=false;setCorrectionSaving(false);}
 }
 async function reviewLegacyStandard(){
  if(correctionLock.current||storagePending||!storageReady||sending||settingsNeedRecovery)return;
  correctionLock.current=true;setCorrectionSaving(true);
  try{await flushStorage();const proposal=await prepareLegacyStandardReview(await knowledge.all());await presentCorrection(proposal);}
  catch(error){toast((error as Error).message);}
  finally{correctionLock.current=false;setCorrectionSaving(false);}
 }
 async function approveCorrection(){
  if(!correction||!pendingCorrection||pendingCorrection.proposal.id!==correction.id||correctionStale||correctionLock.current)return;correctionLock.current=true;setCorrectionSaving(true);setCorrectionError('');
  try{await flushStorage();const result=await runReviewedCorrection(()=>knowledge.approveCorrection(correction,pendingCorrection),refreshStorage),applied=result.receipt;adoptSavedReview(undefined);setCorrection(null);setSheet(null);if(!result.refreshError&&correctionTurn)openNote(applied.noteId);
   let status=applied.status==='undone'?'Already undone':result.refreshError?'Saved · reopen file':'Saved';
   if(correctionTurn)try{await finishTurn(correctionTurn,{status:applied.status==='undone'?'Already undone · '+applied.path:'Updated · '+applied.path+' · v'+applied.afterVersion});}catch{status=applied.status==='undone'?'Already undone · conversation status unavailable':'Saved · conversation status unavailable';}
   setCorrectionTurn(null);toast(status);
  }catch(e){setCorrectionError((e as Error).message);if(e instanceof CorrectionConflictError||e instanceof PendingCorrectionConflictError)setCorrectionStale(true);}
  finally{correctionLock.current=false;setCorrectionSaving(false);}
 }
 async function openHistory(){
  const id=current?.id,epoch=++historyEpoch.current;if(!id)return;
  try{await flushStorage();const [rows,recovered]=await Promise.all([loadCorrectionHistory(()=>knowledge.corrections(id),id,()=>historyEpoch.current===epoch),Promise.all([knowledge.settingsRecoveryHistory(id),knowledge.noteRecoveryHistory(id)]).then(values=>values.flat())]);if(!rows||historyEpoch.current!==epoch)return;setCorrectionReceipts(rows);setSettingsRecoveryHistory(recovered);keyboard.hide();setSheet('history');}catch(e){if(historyEpoch.current===epoch)toast((e as Error).message);}
 }
 async function undoNoteCorrection(receipt:CorrectionReceipt){
  if(correctionLock.current||!canUndoCorrection(receipt,current))return;correctionLock.current=true;setCorrectionSaving(true);
  try{await flushStorage();const result=await runReviewedCorrection(()=>knowledge.revertCorrection(receipt.id),refreshStorage);setCorrectionReceipts(rows=>rows.map(r=>r.id===result.receipt.id?result.receipt:r));toast(result.refreshError?'Restored · reopen file':'Restored as a new revision');}catch(e){toast((e as Error).message);}finally{correctionLock.current=false;setCorrectionSaving(false);}
 }
 function editPromptForResend(text:string){if(sending)return;const apply=()=>{setDraft(text);toast('Prompt copied to input · original kept in chat');queueMicrotask(()=>document.querySelector<HTMLTextAreaElement>('[aria-label="Message"]')?.focus());};if(draft&&draft!==text){reviewDiscard('Replace the current message draft?',apply);return;}apply();}
 async function send(){
  if(assetGate.current.busy)return toast('Model busy');
  const text=draft;if(!text.trim()&&!attachments.length)return toast('Enter a message or add an attachment');if(sendLock.current||submissionController.current!.busy)return;
  if(bonsai.busy||decision.busy||vision.busy||visionSaveLock.current||taskController.active)return toast('Model busy');
  if(ocrLock.current||pdfLock.current||speechDecodeLock.current||speech.busy||recorder.current||microphoneGate.current.pending||attachments.some(a=>a.status==='Reading'))return toast('Reading attachments');
  if(!storageReady||!dialogueReady||storagePending)return toast('Saving');
  await submissionController.current!.run(run=>executeSubmission({text,attachments},{
   knowledge,builtinToolRegistry,builtinToolPackages,bonsai,decision,ocr,speech,vision,model,ocrModel,ocrLanguage,speechModel,visionModel,visionAvailable,decisionModel,modelPreferences,harnessPreferences,activeHarnessProfile,settingsRevisions:{models:notes.find(record=>record.id==='settings-models')?.version??null,harness:notes.find(record=>record.id==='settings-harness')?.version??null},connectionPreferences,diagnostics:localStorage,...(modelPreferences.searchModel?{semanticSearch:async(query:string,signal?:AbortSignal)=>{const runtime=await getSemanticSearchRuntime(modelPreferences.searchModel);signal?.throwIfAborted();return runtime.loaded?runtime.search(query,12,signal):null;}}:{}),
   currentDialogue:()=>dialogue.current,storedDialogue:()=>storedDialogue.current,
   settled:async()=>{await fileFocusQueue.current!.settled();await dialogueWriter.current!.settled();},
   saveDialogue,finishTurn,flushStorage,refreshStorage,refreshSnapshot,ensureProductRuntime,traceProcessing,
  },{
   adopt:(next,sent)=>{storedDialogue.current=next;dialogue.current=next;sent.forEach(a=>liveAttachments.current.set(a.id,a));renderDialogue(next);},
   consume:text=>{composerSnapshot.current={text:composerSnapshot.current.text===text?'':composerSnapshot.current.text,attachments:[]};setDraft(current=>current===text?'':current);setAttachments([]);keyboard.hide();},
   composer:()=>composerSnapshot.current,restore:recovered=>{setDraft(recovered.text);setAttachments(recovered.attachments);toast('Unfinished prompt restored for editing');},
   toast,failure:setDialogueError,openNote,startToolPackageFromChat,activityChanged:()=>setActivityPageVersion(value=>value+1),showWebCitations:(turnId,citations)=>setWebCitations(current=>({...current,[turnId]:[...citations]})),
   reviewSchedule:(task,id)=>editSchedule(undefined,task,id),
   chooseCorrectionTarget:options=>correctionTargetChoice.choose(options,run.signal),
   reviewSourcedCalculation:candidate=>sourcedCalculationReview.review(candidate,run.signal),
   reviewCorrection:(proposal,id)=>presentCorrection(proposal,id,run.signal),
   saveCapture,
  },run));
 }

 function openAnswerCopy(turnId:string,expectedBody:string){
  if(fileSaver.current.busy)return;
  if(webCitations[turnId]?.length){toast('Web citations are temporary and cannot be saved with this note yet');return;}
  try{const review=makeAnswerCopyReview(dialogue.current,turnId,expectedBody);setDialogueCopyReview(review);setFileKind('generated');setFileSources(review.source.refs);setFileBody(review.source.quote);setFileName('Answer-'+localDate());setActiveFolder('Inbox');setMemoryScope('folder');setCreationError('');keyboard.hide();setSheet('file');}catch(error){toast((error as Error).message);}
 }
 function chooseCopySource(index:number,speaker:'user'|'assistant'){
  if(!dialogueCopyReview||fileSaver.current.busy)return false;
  try{
   const review=selectDialogueCopy(dialogue.current,dialogueCopyReview,index,speaker);
   if(JSON.stringify(review.source)===JSON.stringify(dialogueCopyReview.source))return true;
   const apply=()=>{
     const name=fileName===suggestedNoteName(dialogueCopyReview.source.quote)?suggestedNoteName(review.source.quote):fileName,copy=reviewedDialogueCopy(dialogue.current,review,review.source.quote);
     if(name!==fileName)updateCaptureFileName(name);setDialogueCopyReview(review);setFileBody(copy.body);setFileSources(copy.sources);setFileKind(copy.kind);updatePendingNoteDraft({body:copy.body,kind:copy.kind,sources:copy.sources,dialogueCopy:copy.dialogueCopy,dialogueCopyCoverage:copy.dialogueCopyCoverage});setCreationError('');
   };
   if(fileBody!==dialogueCopyReview.source.quote){reviewDiscard('Change source',apply);return false;}
   apply();return true;
  }catch(error){setCreationError((error as Error).message);return false;}
 }
 function copySourceControls(){
  return <>
   {dialogueCopyReview&&<DialogueCopySource dialogue={dialogue.current} review={dialogueCopyReview} body={fileBody} busy={fileSaving} onSelect={chooseCopySource}/>}
   <CitationReview sources={fileSources} notes={notes}/>
  </>;
 }
 async function createFile(){
  if(fileSaver.current.busy)return;if(!storageReady)return toast('Saving');setCreationError('');setCreationConflict(null);setFileSaving(true);let attemptedPath='';
  try{const result=await fileSaver.current.save(async()=>{
    await flushStorage();const path=filePath(memoryCreationFolder(memoryScope,activeFolder,'file'),fileName,[...notes.map(n=>n.path),...allFolders]);attemptedPath=path;
    const copy=dialogueCopyReview?reviewedDialogueCopy(dialogue.current,dialogueCopyReview,fileBody):{body:fileBody,kind:fileKind,sources:fileSources};
    if(pendingCaptureTurn.current){await flushPendingNoteDraft();const prior=pendingNoteReviewRawRef.current;if(!prior)throw Error('Saved note review unavailable');const finalReview=makePendingNoteReview({id:prior.note.id,path,...copy},prior.turnId,prior.createdAt),updated=await knowledge.updateNoteReview(prior,finalReview);pendingNoteReviewRawRef.current=updated;setPendingNoteReviewRaw(updated);pendingNoteDraftRef.current=structuredClone(updated.note);const saved=await knowledge.saveReviewedNote(updated,updated);try{await refreshStorage();}catch{setFileSaveWarningId(saved.id);}return saved;}
    const n=createNewNoteView({id:crypto.randomUUID(),path,...copy});setNotes(a=>[...a,n]);await flushStorage();return n;
  },async note=>{const turnId=pendingCaptureTurn.current;if(!turnId)return;await finishTurn(turnId,{...(note.dialogueCopy?{readTurn:{turnId:note.dialogueCopy.turnId,index:note.dialogueCopy.turnIndex,speaker:note.dialogueCopy.speaker}}:{}),status:'Saved · '+note.path,refs:note.body.length?[newNoteSourceRef(note)]:[]});});
   if(!result)return;const n=result.note;if(pendingCaptureTurn.current){pendingCaptureTurn.current=null;adoptSavedNoteReview(undefined);}if(result.acknowledgementError!==undefined)setFileSaveWarningId(n.id);setPage('memory');setOpened(n.id);setActiveFolder(n.path.split('/').slice(0,-1).join('/'));setMemoryScope('folder');setSheet(null,true);keyboard.hide();toast('Saved');
  }catch(e){let message=(e as Error).message;try{if(message==='Markdown path conflict'&&attemptedPath){const records=await knowledge.all();if(records.some(n=>n.state==='withdrawn'&&n.revisions.at(-1)?.path?.toLowerCase()===attemptedPath.toLowerCase())){message='Name used by a deleted file · choose another name or restore it from Trash';setCreationConflict({path:attemptedPath,name:fileName});}}await refreshStorage();}catch{}setCreationError(message);}finally{setFileSaving(false);}
 }

  async function resumePendingNoteCapture(){
   if(sending||storagePending||fileSaver.current.busy||!storageReady)return;
   try{const value=await refreshSavedNoteReview();if(value===undefined)return;const review=validatePendingNoteReview(value),note=review.note;await pendingNoteWrite.current;pendingCaptureTurn.current=review.turnId;setFileName(note.path.split('/').at(-1)!.replace(/\.md$/i,''));setFileBody(note.body);setFileKind(note.kind);setFileSources(structuredClone(note.sources));setDialogueCopyReview(note.dialogueCopy?makeDialogueCopyReview(dialogue.current,{target:'history',historyIndex:note.dialogueCopy.turnIndex,historyPart:note.dialogueCopy.speaker}):null);setActiveFolder(note.path.split('/').slice(0,-1).join('/'));setMemoryScope('folder');setCreationError('');setCreationConflict(null);keyboard.hide();setSheet('file');}
   catch(error){setCreationError((error as Error).message||'Could not reopen note draft');toast((error as Error).message||'Could not reopen note draft');}
  }
  async function discardPendingNoteCapture(){
   if(fileSaver.current.busy)return;try{await flushPendingNoteDraft();const expected=pendingNoteReviewRawRef.current??pendingNoteReviewRaw;if(expected===undefined)return;await knowledge.discardNoteReview(expected);let turn:string|undefined;try{turn=validatePendingNoteReview(expected).turnId;}catch{}adoptSavedNoteReview(undefined);pendingCaptureTurn.current=null;if(sheet==='file')setSheet(null,true);if(turn)try{await finishTurn(turn,{status:'Draft discarded'});}catch{toast('Draft discarded · conversation status unavailable');}}
   catch(error){setPendingNoteReviewError((error as Error).message);toast((error as Error).message||'Could not discard note draft');try{await refreshSavedNoteReview();}catch{}}
  }
 async function saveCapture(capture:CapturedNoteRequest){
  if(fileSaver.current.busy)throw Error('Saving');if(!storageReady)throw Error('Memory is not ready');
  const outcome=await saveCapturedNote(capture,{
    dialogue:dialogue.current,
    availablePaths:async()=>{
     const stored=await knowledge.all(),occupied=[...notes.map(note=>note.path),...allFolders],withdrawn:string[]=[];
     for(const record of stored){if(record.path)occupied.push(record.path);if(record.state==='withdrawn'&&record.revisions.at(-1)?.path)withdrawn.push(record.revisions.at(-1)!.path!);for(const revision of record.revisions??[])if(revision.path)occupied.push(revision.path);}
     return {occupied,withdrawn};
    },
    commitOriginal:async(create,acknowledge)=>{setFileSaving(true);try{return await fileSaver.current.save(async()=>{const note=await create();setNotes(current=>[...current,note]);await flushStorage();return note;},acknowledge);}finally{setFileSaving(false);}},
    stageReview:value=>knowledge.stageNoteReview(value),
    finishTurn,
  });
  if(outcome.kind==='saved'){
   if(outcome.acknowledgementError!==undefined)setFileSaveWarningId(outcome.note.id);
   toast('Saved · '+outcome.note.path);return;
  }
  const saved=outcome.review,note=saved.note;
  adoptSavedNoteReview(saved);pendingCaptureTurn.current=saved.turnId;setDialogueCopyReview(outcome.source);setFileKind(note.kind);setFileSources(structuredClone(note.sources));setFileBody(note.body);setFileName(note.path.split('/').at(-1)!.replace(/\.md$/i,''));setActiveFolder(note.path.split('/').slice(0,-1).join('/'));setMemoryScope('folder');setCreationError('');setCreationConflict(null);setSheet('file');
 }

 async function createFolder(){if(fileSaver.current.busy)return;if(!metadataReady)return toast('Saving');setCreationError('');setFileSaving(true);try{const result=await fileSaver.current.save(async()=>{await settleKnowledgeWrites({metadata:true});const path=folderPath(memoryCreationFolder(memoryScope,activeFolder,'folder'),folderName,[...allFolders,...notes.map(n=>n.path)]);const created=await knowledge.createFolder(path,await folderWriter.current.committed());folderWriter.current.hydrate(created.folders,created.folders);return {path:created.path,next:created.folders};},async()=>{});if(!result)return;setExtraFolders(result.note.next);setActiveFolder(result.note.path);setMemoryScope('folder');setFolderName('');keyboard.hide();setSheet(null,true);}catch(e){setCreationError((e as Error).message);}finally{setFileSaving(false);}}
 async function openToolTest(id:string){keyboard.hide();try{await flushStorage();const [{toolTestSources},{inspectCustomToolPackage}]=await Promise.all([import('./custom-tool-test'),import('./custom-tool-package')]);const sources=toolTestSources(await knowledge.views(),id),pkg=await inspectCustomToolPackage(sources);setToolTest({pkg,sources});setSheet('tool-test');}catch(error){toast((error as Error).message||'Tool files unavailable');}}
 function clearToolPackageDraft(){setToolPackageId('user.my-tool');setToolPackageTitle('My tool');setToolPackageInstructions(customToolStarterInstructions);setToolPackageInputSchema(customToolStarterInputSchema);setToolPackageCode(customToolStarterCode);setToolPackageCapabilities([]);setToolPackageSuggestedCapabilities([]);setToolPackageIdea('');}
 function updateToolPackageDraft(patch:ToolPackageDraftFieldPatch){if(patch.id!==undefined)setToolPackageId(patch.id);if(patch.title!==undefined)setToolPackageTitle(patch.title);if(patch.instructions!==undefined)setToolPackageInstructions(patch.instructions);if(patch.inputSchema!==undefined)setToolPackageInputSchema(patch.inputSchema);if(patch.code!==undefined)setToolPackageCode(patch.code);if(patch.idea!==undefined)setToolPackageIdea(patch.idea);}
 function toggleToolPackageCapability(capability:CustomToolCapability,enabled:boolean){setToolPackageCapabilities(current=>enabled?(current.includes(capability)?current:[...current,capability]):current.filter(value=>value!==capability));}
 function startToolPackage(){setToolImportReview(null);setCreationError('');keyboard.hide();setSheet('tool-package');}
 function startToolPackageFromChat(idea:string){startToolPackage();if(toolPackageDirty){toast('Draft kept · save or discard it first');return;}setToolPackageIdea(idea);}
 async function draftToolPackage(){
  if(!toolPackageIdea.trim())return setCreationError('Describe what the tool should do');
  if(!model||bonsai.loaded!==model)return setCreationError('Load the selected Text model before drafting');
  if(bonsai.busy||assetGate.current.busy||sending||assetAction)return setCreationError('Model busy');
  setCreationError('');setToolPackageDrafting(true);
  try{await assetGate.current.run(async()=>{setAssetAction('model.load');const selected=model,engine=bonsai.pin?.()??bonsai,{draftCustomToolPackage}=await import('./custom-tool-draft.ts');const draft=await draftCustomToolPackage(engine,toolPackageIdea);if(model!==selected||bonsai.loaded!==selected)throw Error('Selected model changed · retry');setToolPackageId(draft.id);setToolPackageTitle(draft.title);setToolPackageInstructions(draft.instructions);setToolPackageInputSchema(JSON.stringify(draft.inputSchema,null,2));setToolPackageCode(draft.code);setToolPackageSuggestedCapabilities(draft.capabilities);toast('Draft ready · review every field before saving');});}
  catch(error){setCreationError((error as Error).message==='Stopped'?'Draft stopped':(error as Error).message||'Could not draft tool');}
  finally{setAssetAction(null);setToolPackageDrafting(false);}
 }
 function stopToolPackageDraft(){if(toolPackageDrafting)bonsai.stop();}
 async function persistToolPackageFiles(files:{path:string;body:string}[],id:string){return fileSaver.current.save(async()=>{
  await settleKnowledgeWrites({metadata:true});const before=await refreshSnapshot(),folder=`Tools/${id}`,key=folder.toLowerCase();
  if(before.some(note=>note.path.toLowerCase()===key||note.path.toLowerCase().startsWith(key+'/'))||allFolders.some(path=>path.toLowerCase()===key||path.toLowerCase().startsWith(key+'/')))throw Error('Tool folder already exists · choose another ID');
  const created:Note[]=files.map(file=>({id:crypto.randomUUID(),path:file.path,body:file.body,version:1,history:[],kind:'original',sources:[]}));
  setNotes(current=>addToolToActiveProfile([...current,...created],id));await flushStorage();return created[0];
 },async()=>{});}
 async function saveToolPackage(){
  if(fileSaver.current.busy||!storageReady)return;if(!metadataReady)return toast('Saving');setCreationError('');setFileSaving(true);
  try{
   const {createCustomToolPackageFiles,inspectCustomToolPackage}=await import('./custom-tool-package.ts');
   let inputSchema:unknown;try{inputSchema=JSON.parse(toolPackageInputSchema);}catch{throw Error('Input schema must be valid JSON');}
   const files=createCustomToolPackageFiles({id:toolPackageId.trim(),title:toolPackageTitle,instructions:toolPackageInstructions,code:toolPackageCode,capabilities:toolPackageCapabilities,inputSchema});
   await inspectCustomToolPackage(files);
   const id=toolPackageId.trim(),result=await persistToolPackageFiles(files,id);
   if(!result)return;clearToolPackageDraft();await refreshStorage();setSheet(null);navigate('memory');openNote(result.note.id,result.note.path);toast('Tool saved · ready in '+activeHarnessProfile.label);
  }catch(error){try{await refreshStorage();}catch{}setCreationError((error as Error).message);}
  finally{setFileSaving(false);}
 }
 async function importToolPackage(files:File[]){
  if(fileSaver.current.busy||!storageReady||!files.length)return;if(!metadataReady)return toast('Saving');setCreationError('');setFileSaving(true);
  try{
   if(files.length!==2)throw Error('Select exactly SKILL.md and tool.js');
   const selected=await Promise.all(files.map(async file=>{const limit=file.name==='SKILL.md'?12_000:file.name==='tool.js'?32_000:0;if(!limit)throw Error('Select exactly SKILL.md and tool.js');if(file.size>limit)throw Error('Tool package source too large');return {name:file.name,body:await file.text()};}));
   const {inspectImportedCustomToolFiles}=await import('./custom-tool-package.ts'),pkg=await inspectImportedCustomToolFiles(selected);
   setToolImportReview({pkg,files:pkg.files.map(file=>({...file}))});setSheet('tool-package');
  }catch(error){try{await refreshStorage();}catch{}toast((error as Error).message||'Tool package could not be imported');}
  finally{setFileSaving(false);if(toolPackageImport.current)toolPackageImport.current.value='';}
 }
 function cancelToolImport(){setToolImportReview(null);setSheet(null,true);}
 async function confirmToolImport(){
  const review=toolImportReview;if(!review||fileSaver.current.busy||!storageReady)return;if(!metadataReady)return toast('Saving');setCreationError('');setFileSaving(true);
  try{
   const {inspectCustomToolPackage}=await import('./custom-tool-package.ts'),verified=await inspectCustomToolPackage(review.files);
   if(verified.sha256!==review.pkg.sha256)throw Error('Tool package changed · select the files again');
   const result=await persistToolPackageFiles(review.files,verified.id);if(!result)return;setToolImportReview(null);await refreshStorage();setSheet(null,true);navigate('memory');openNote(result.note.id,result.note.path);toast('Tool imported · ready in '+activeHarnessProfile.label);
  }catch(error){try{await refreshStorage();}catch{}setCreationError((error as Error).message||'Tool package could not be imported');}
  finally{setFileSaving(false);}
 }
 function startFile(){requestEditorExit(()=>{setEditing(false);setCreationError('');setDialogueCopyReview(null);setFileSources([]);setFileKind('original');keyboard.hide();setSheet('file');setOpened(null);setFileName('');setFileBody('');setFolderName('');});}
 async function save(){if(directSaveLock.current||!current)return;if(current.version!==editVersion)return toast('Version conflict · reopen editor');const target=current.id,expectedVersion=editVersion,path=editPath.trim(),body=editBody;directSaveLock.current=true;setEditSaving(true);let committed=false;try{await flushStorage();const saved=await knowledge.saveFileEdit(target,expectedVersion,path,body);committed=true;setLastDirectSave({id:target,version:saved.version});setActiveFolder(saved.path.split('/').slice(0,-1).join('/'));setMemoryScope('folder');setEditing(false);keyboard.hide();await refreshStorage();toast('Saved');}catch(e){toast(committed?'Saved · reopen app to refresh':(e as Error).message);}finally{directSaveLock.current=false;setEditSaving(false);}}
 async function exportNoteMarkdown(id:string,revision:number,closeMenu=false){
  if(markdownExportLock.current)return;markdownExportLock.current=true;setMarkdownExporting(true);if(closeMenu)setSheet(null);
  try{await flushStorage();const file=await knowledge.exportMarkdown(id,revision),url=URL.createObjectURL(new Blob([file.text],{type:file.path.endsWith('.ts')?'text/plain;charset=utf-8':'text/markdown;charset=utf-8'})),link=document.createElement('a');
   try{link.href=url;link.download=file.filename;document.body.append(link);link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
   toast('Exported · v'+revision);
  }catch(e){toast((e as Error).message);}finally{markdownExportLock.current=false;setMarkdownExporting(false);}
 }
 function itemActions(target:ItemTarget){const note=target.kind==='file'?notes.find(n=>n.id===target.value):undefined;keyboard.hide();home.current?.focus({preventScroll:true});setItemTarget({...target,revision:note?.version});setSheet('item-actions');}
 async function saveRecovery(action:RecoveryAction){
  if(recoveryLock.current||folderRenameLock.current)return false;recoveryLock.current=true;setSheetError('');setRecoverySaving(true);let committed=false;
  try{await settleKnowledgeWrites({metadata:true});const expectedFolders=await folderWriter.current.committed(),expectedTrash=await trashWriter.current.committed();
   const result=await knowledge.recoverMemory(action,expectedFolders,expectedTrash);committed=true;
   const displayed=[...result.trash,...trash.filter(b=>b.id.startsWith('recovered-')&&!(action.kind==='restore'&&b.id===action.batch.id)&&!result.trash.some(real=>real.notes.some(n=>b.notes.some(old=>old.id===n.id))))];
   folderWriter.current.hydrate(result.folders,result.folders);trashWriter.current.hydrate(result.trash,displayed);setExtraFolders(result.folders);setTrash(displayed);await refreshStorage();return true;
  }catch(e){reportSheetError(committed?'Saved · reopen app to refresh':(e as Error).message);return false;}finally{recoveryLock.current=false;setRecoverySaving(false);}
 }
 async function deleteMemoryTarget(target:ItemTarget){
  const id=crypto.randomUUID(),saved=await saveRecovery({kind:'delete',target,expectedNotes:notes,id,label:target.label});if(!saved)return;
  if(target.kind==='folder'&&(activeFolder===target.value||activeFolder.startsWith(target.value+'/')))browseMemory('folder',target.value.split('/').slice(0,-1).join('/'));
  setOpened(null);setSheet(null);toast('Deleted',id);
 }
 async function deleteItem(){if(itemTarget)await deleteMemoryTarget(itemTarget);}
 async function purgeTrash(batches:RecoveryBatch[],options:PurgeMemoryOptions={}):Promise<false|TrashPurgeSummary> {
  if(recoveryLock.current||storagePending||!metadataReady){reportSheetError(!metadataReady?'Trash is still loading · try again shortly':'Storage is busy · wait for the current save, then try again');return false;}
  recoveryLock.current=true;setRecoverySaving(true);setSheetError('');let committed=false;
  try{await settleKnowledgeWrites({metadata:true});const expected=await trashWriter.current.committed();
     const result=await knowledge.purgeMemory(batches,expected,{removeConversationLinks:options.removeConversationLinks,removeActivityLinks:options.removeActivityLinks});committed=true;if(result.dialogue){storedDialogue.current=result.dialogue;dialogue.current=result.dialogue;pendingWorkingFile.current=undefined;renderDialogue(result.dialogue);}const selected=new Set(batches.map(batch=>batch.id)),retained=new Set(result.retainedBatchIds);
     const displayed=[...result.trash,...trash.filter(batch=>batch.id.startsWith('recovered-')&&(!selected.has(batch.id)||retained.has(batch.id))&&!result.trash.some(saved=>saved.notes.some(note=>batch.notes.some(old=>old.id===note.id))))];
      trashWriter.current.hydrate(result.trash,displayed);setTrash(displayed);await refreshStorage();return {purged:result.purgedBatchIds.length,retained:result.retainedBatchIds.length,retainedReferences:result.retainedReferences,...(result.dialogueLinksRemoved?{dialogueLinksRemoved:result.dialogueLinksRemoved}:{}),...(result.activityEntriesRemoved?{activityEntriesRemoved:result.activityEntriesRemoved}:{})};
    }catch(error){reportSheetError(committed?'Deleted permanently · reopen the app to view':(error as Error).message||'Could not delete items');return false;}
  finally{recoveryLock.current=false;setRecoverySaving(false);}
 }
 async function restoreItem(batch:RecoveryBatch){keyboard.hide();home.current?.focus({preventScroll:true});if(await saveRecovery({kind:'restore',batch})){toastQueue.removeUndo(batch.id);toast('Restored');}}
 async function restoreCreationConflict(batch:RecoveryBatch){
  if(batch.notes.length!==1||batch.folders.length||!canRestore(batch,notes,allFolders))return;
  if(await saveRecovery({kind:'restore',batch})){setCreationConflict(null);setCreationError('Restored · choose another name for this new file');}
 }
 async function renameFolder(){
  if(folderRenameLock.current||recoveryLock.current||!itemTarget||itemTarget.kind!=='folder')return;folderRenameLock.current=true;setSheetError('');setFolderRenaming(true);
  const from=itemTarget.value,name=rename,expectedNotes=notes;let committed=false;
  try{await settleKnowledgeWrites({metadata:true});const expectedFolders=await folderWriter.current.committed();
   const result=await knowledge.renameFolder(from,name,expectedNotes,expectedFolders);committed=true;
   folderWriter.current.hydrate(result.folders,result.folders);setExtraFolders(result.folders);await refreshStorage();
   setActiveFolder(path=>path===from||path.startsWith(from+'/')?result.to+path.slice(from.length):path);setSheet(null);keyboard.hide();toast('Renamed');
  }catch(e){reportSheetError(committed?'Renamed · reopen app to refresh':(e as Error).message);}finally{folderRenameLock.current=false;setFolderRenaming(false);}
 }
 const memoryQuery:string=normalizeSearchText(query);
 const visible=notes.filter(n=>normalizeSearchText(n.path+' '+n.body).includes(memoryQuery));
 const semanticRows=semanticMemoryHits.filter(hit=>!visible.some(note=>note.id===hit.noteId));
 const allFolders=[...new Set([...SYSTEM_FOLDERS,...extraFolders,...notes.map(n=>n.path.split('/').slice(0,-1).join('/'))].flatMap(path=>path?path.split('/').map((_,i,a)=>a.slice(0,i+1).join('/')):[]))].sort((a,b)=>{const ai=SYSTEM_FOLDERS.indexOf(a),bi=SYSTEM_FOLDERS.indexOf(b);return (ai<0?5:ai)-(bi<0?5:bi)||a.localeCompare(b);});
 const crumbs=memoryBreadcrumbs(memoryScope,activeFolder);
 const folderEntries=memoryFolderEntries(memoryScope,activeFolder,allFolders);
 const scopedNotes=visible.filter(n=>memoryNoteMatchesScope(memoryScope,activeFolder,n.path,memoryQuery));
 const orderedScopedNotes=orderMemorySearchNotes(scopedNotes,semanticMemoryHits.map(hit=>hit.noteId),semanticMemorySearchState==='ready');
 const visibleFolders=memoryQuery?folderEntries.filter(f=>normalizeSearchText(f.label).includes(memoryQuery)):folderEntries;
 const creationParent=memoryCreationFolder(memoryScope,activeFolder,sheet==='folder'?'folder':'file');
 const historyCorrections=correctionReceipts.filter(receipt=>receipt.noteId===current?.id).map(receipt=>({...receipt,canUndo:current?canUndoCorrection(receipt,current):false}));
 const historyRecovery=settingsRecoveryHistory.filter(record=>record.source.id===current?.id).map(record=>({id:record.id,revisions:record.source.revisions.map((revision:{version:number;path?:string;body:string})=>({version:revision.version,path:revision.path??'',body:revision.body??''}))}));
 const historyRevisions=current?[...current.history,current.body].map((body,index)=>({version:index+1,path:current.paths?.[index]??current.path,body,canEdit:index<current.history.length&&!current.protected&&!current.readOnly})):[];
 const deletionUndoBatch=trash.find(batch=>batch.id===noticeQueue[0]?.undoId);
 const directSaveWarning=!!(current&&lastDirectSave&&current.id===lastDirectSave.id&&current.version===lastDirectSave.version&&dialogueError);
 const fileSaveWarning=!editing&&(current?.id===fileSaveWarningId||directSaveWarning)?'Saved · conversation status unavailable':'';
 const toastVisible=!!(fileSaveWarning||(dialogueError&&(page!=='input'||sheet!==null))||taskController.error||activeOperation||customReview&&!sheet||backgroundOperationMessage||storagePending||storageError||notice);
 const toastBottom=bottomInset+(page==='input'?Math.max(86,composerHeight+24):editing?86:16);
 useLayoutEffect(()=>{const node=toastElement.current;if(!toastVisible||!node){setToastHeight(0);return;}const measure=()=>{const next=Math.ceil(node.getBoundingClientRect().height);setToastHeight(current=>current===next?current:next);};measure();const observer=new ResizeObserver(measure);observer.observe(node);return()=>observer.disconnect();},[toastVisible]);
 const toastScrollOffset=toastVisible?Math.max(0,toastBottom-keyboardHeight)+toastHeight+8:0;
 useLayoutEffect(()=>{const scroll=document.querySelector<HTMLElement>('.mobile-page .mobile-scroll');if(!scroll)return;const previous=scroll.style.bottom;scroll.style.bottom=toastScrollOffset?`calc(var(--keyboard-height) + ${toastScrollOffset}px)`:'var(--keyboard-height)';return()=>{scroll.style.bottom=previous;};},[page,settingsPanel,sheet,toastScrollOffset]);
 useEffect(()=>{
  if(!notice||activeOperation||customReview&&!sheet||backgroundOperationMessage||storageError||dialogueError&&(page!=='input'||sheet!==null)||taskController.error||fileSaveWarning||storagePending)return;
  const deadline=notice==='Deleted'&&deletionUndoBatch?noticeQueue[0]?.expiresAt:undefined;
  const timer=setTimeout(dismissNotice,deadline===undefined?3500:Math.max(0,deadline-Date.now()));return()=>clearTimeout(timer);
 },[notice,noticeQueue,deletionUndoBatch,activeOperation,customReview,sheet,backgroundOperationMessage,storageError,dialogueError,page,taskController.error,fileSaveWarning,storagePending]);
 const deletionUndoVisible=notice==='Deleted'&&!!deletionUndoBatch&&!dialogueError&&!storageError&&!taskController.error&&!fileSaveWarning&&!submissionStatus&&!sending&&!bonsai.busy&&!storagePending;
 const renderBreadcrumbs=()=> <nav className="memory-breadcrumbs" aria-label="Memory path">{crumbs.map((crumb,i)=><span className="crumb" key={crumb.scope+crumb.path}>{i>0&&<CaretRight size={13}/>}<button aria-current={i===crumbs.length-1?'location':undefined} onClick={()=>browseMemory(crumb.scope,crumb.path)}>{crumb.label}</button></span>)}</nav>;
 const renderListing=()=> <>{visibleFolders.map(entry=><MemoryItem key={entry.scope+entry.path} label={entry.label} folder protectedItem={entry.scope!=='folder'||isSystemFolder(entry.path)} onOpen={()=>browseMemory(entry.scope,entry.path)} onActions={()=>itemActions({kind:'folder',value:entry.path,label:entry.label})}/>)}{orderedScopedNotes.map(n=><MemoryItem key={n.id} label={memoryQuery?n.path:n.path.split('/').at(-1)!} folder={false} protectedItem={n.protected} pathProtected={n.managed} onOpen={()=>openNote(n.id)} onActions={()=>itemActions({kind:'file',value:n.id,label:n.path.split('/').at(-1)!})}/>)}{semanticMemorySearchState==='searching'&&<div className="source-revision" role="status">Searching saved passages…</div>}{semanticMemorySearchState==='not-ready'&&<div className="source-revision" role="status">Load the selected Search model and build its index to include meaning matches · showing word matches</div>}{semanticMemorySearchState==='error'&&<div className="source-revision" role="status">Semantic search unavailable · showing word matches</div>}{semanticRows.map(hit=><button className="source-link" key={hit.noteId} onClick={()=>openNote(hit.noteId,hit.path)}>{hit.path??notes.find(note=>note.id===hit.noteId)?.path??'Saved file'}<span className="result-excerpt">{hit.quote}</span><small>Meaning match</small></button>)}{shouldShowMemoryEmptyState({visibleFolderCount:visibleFolders.length,visibleNoteCount:orderedScopedNotes.length,semanticHitCount:semanticRows.length,searchState:semanticMemorySearchState})&&<div className="empty-state">No files</div>}</>;

 useEffect(()=>{if(page!=='settings'||settingsPanel!=='files')return;let alive=true;void readDeviceStorage().then(value=>{if(alive)setDeviceStorage(value);});return()=>{alive=false;};},[page,settingsPanel]);
 useEffect(()=>{const node=composerElement.current;if(!node)return;const update=()=>setComposerHeight(Math.ceil(node.getBoundingClientRect().height+Math.max(0,Number.parseFloat(getComputedStyle(node).marginBottom)||0)));update();const observer=new ResizeObserver(update);observer.observe(node);return()=>observer.disconnect();},[page,sheet,storageReady,metadataReady,dialogueReady]);
 useEffect(()=>{if(page!=='input'||!storageReady||!metadataReady||!dialogueReady)return;const scroller=conversationElement.current?.closest('.native-scroll');if(scroller)scroller.scrollTop=scroller.scrollHeight;},[messages,page,availableHeight,storageReady,metadataReady,dialogueReady]);
 const modelSetSheetsView:ModelSetSheetsView|null=(()=>{
  if(sheet==='model-sets')return {
   screen:'list',
   items:modelSetsFor(modelPreferences).map(set=>({
    id:set.id,group:modelSetGroup(set.id),label:set.label,detail:set.detail,
    storage:String(storageBytes(modelSetAssetBytes(modelPreferences,set.id))),
    textFilesPresent:!!bonsai.assets[set.models.textModel]?.filesPresent&&!bonsai.assets[set.models.textModel]?.statusError,
   })),
   canSave:!storagePending&&!settingsNeedRecovery&&modelPreferences.customSets.length<32&&!!modelPreferences.textModel,
   onSelect:reviewModelSet,
   onSaveCurrent:()=>{modelSetWorkflow.beginSave();setSheet('model-set-save');},
   onCancel:()=>setSheet(null),
  };
  if(sheet==='model-set-save')return {
   screen:'save',name:modelSetWorkflow.name,detail:modelSetWorkflow.detail,saving:modelSetWorkflow.applying,storagePending,
   onNameChange:modelSetWorkflow.setName,onDetailChange:modelSetWorkflow.setDetail,
   onBack:()=>setSheet('model-sets'),onSave:()=>void modelSetWorkflow.save(),
  };
  if(sheet==='model-set-review'){
   const set=modelSetsFor(modelPreferences).find(item=>item.id===modelSetWorkflow.draft);
   if(!set)return null;
   const names=(role:ModelRole,id:string)=>!id?'Off':(
    role==='text'?textModels:role==='decision'?decisionModels:role==='speech'?speechModels:role==='vision'?visionModels:settings.models.ocr
   ).find(item=>item.value===id)?.label??'Unavailable';
   return {
    screen:'review',detail:set.detail,
    rows:([['Text','text','textModel'],['Decision','decision','decisionModel'],['Speech to text','speech','transcriptionModel'],['Image text','ocr','ocrModel'],['Image understanding','vision','visionModel']] as const).map(([label,role,key])=>({label,current:names(role,modelPreferences[key]),next:names(role,set.models[key])})),
    applied:modelSetWorkflow.applied,checking:textDeviceChecking,deviceError:textDeviceError,
    deviceStatus:textDeviceCheck?.modelId===set.models.textModel?describeTextDeviceCheck(textDeviceCheck):null,
    canCheck:!textDeviceChecking&&!processorBusy&&!storagePending,
    canBack:!storagePending&&!modelSetWorkflow.applying,
    canApply:!storagePending&&!modelSetWorkflow.applying&&!settingsNeedRecovery&&!processorBusy,
    canPrepare:!processorBusy&&!storagePending,
    onCheck:()=>void checkTextCandidate(set.models.textModel),onDone:()=>setSheet(null),
    onPrepare:()=>void openInitialPreparation(),onBack:()=>setSheet('model-sets'),onApply:()=>void modelSetWorkflow.apply(),
   };
  }
  return null;
 })();
 appRefreshState.current={blocked:appRefreshBlocked(),online:downloads};
 const earlierMessageCount=Math.max(0,messages.length-visibleMessageCount);
 const activeDialogueTurnId=sending?submissionState.id:undefined;
 const visibleMessages=useMemo(()=>messages.slice(-visibleMessageCount).map(({turn:t,earlierAttempts}):Message=>({turnId:t.id,text:t.user,answer:t.answer,status:dialogueTurnStatus(t,activeDialogueTurnId),refs:t.refs,results:t.results,files:t.files,toolCalls:t.toolCalls,activity:t.activity,earlierAttempts,attachments:(t.attachments??[]).map(a=>{const cached=liveAttachments.current.get(a.id);return {...cached,...a,voice:a.voice,range:undefined,kind:a.kind as Attachment['kind'],url:cached?.url&&assetURLs.current.has(cached.url)?cached.url:'',size:a.size??cached?.size??0,status:a.asset?a.status:'Preview unavailable · select original file'};})})),[messages,visibleMessageCount,activeDialogueTurnId]);
 if(!storageReady||!metadataReady||!dialogueReady){const gate=startupGate(storageError,metadataError,dialogueError);return gate.recoverable?<StartupRecovery message={gate.message}/>:<div className="storage-gate" role="status">{gate.message}</div>;}
 return <>

  <div className={activePalette?'custom-appearance':''} style={{display:'contents',...appearancePaletteStyle(activePalette)}}>
  <MobileScroll key={page==='settings'?`settings:${settingsPanel??'home'}`:page} className={'knowledge-scroll appearance-'+effectiveTheme+' background-'+background+' material-'+material+(activePalette?' custom-appearance':'')}>
   {page==='input'?<main ref={conversationElement} className="conversation" style={{minHeight:availableHeight,'--composer-reserve':(composerHeight+48)+'px'} as CSSProperties} aria-label="Input and results">

    {messages.length===0&&!sending&&<section className="first-use-welcome" aria-label="Welcome to BabelShelf"><h1>Welcome to BabelShelf</h1><p>A private assistant for local chat and saved Memory. Your saved files stay in this browser; the selected Text model runs on this device.</p>{!model||!bonsai.assets[model]?.filesPresent?<><p>Chat needs a Text model. First setup downloads the selected model{selectedModelAssetBytes?` · about ${storageBytes(selectedModelAssetBytes)}`:''} and may download a separate runtime. Setup shows the full download estimate before it starts. It can take several minutes; speed depends on your device. After setup, you can use Offline mode.</p><button type="button" className="solid-button" onClick={()=>{if(!model){navigate('settings');setSettingsPanel('models');}else void openInitialPreparation('text');}}>{!model?'Choose a text model':'Review model setup'}</button></>:<><p>{bonsai.loaded===model?'Text model loaded on this device.':textRuntimeState==='ready'?'Text model files and runtime are ready. The model will load when needed.':textRuntimeState==='missing'?'Text model files are saved. Open model setup to prepare the runtime.':'Text model files are saved. Open model setup to check the runtime.'} Replies may take longer on CPU-only devices. Select Offline in the header to turn off network features.</p><button type="button" className="quiet-button" onClick={()=>{navigate('settings');setSettingsPanel('models');}}>Open model setup</button></>}</section>}
    {earlierMessageCount>0&&<button className="quiet-button" onClick={()=>setVisibleMessageCount(count=>Math.min(messages.length,count+RECENT_CHAT_TURNS))}>Earlier messages · {earlierMessageCount}</button>}
    {visibleMessages.map((message,messageIndex)=><div className="sent-message" key={message.turnId}>{message.earlierAttempts?.length?<details className="retry-history"><summary>Earlier attempts · {message.earlierAttempts.length}</summary><div className="retry-history-list">{message.earlierAttempts.map((attempt,index)=><div className="retry-history-row" key={attempt.id}><span>Attempt {index+1} · {dialogueTurnStatus(attempt)??'Stopped'}</span>{attempt.activity?.length?<button className="source-inline" aria-label={'View attempt '+(index+1)+' activity'} onClick={()=>{setActivityTurn(attempt.id);keyboard.hide();setSheet('activity');}}><DotsThree size={18}/></button>:null}</div>)}</div></details>:null}{message.text&&<><div className="user-bubble added-message">{message.text}</div>{!sending&&!message.attachments.length&&<button className="quiet-button prompt-resend-action" aria-label="Edit and resend prompt" onClick={()=>editPromptForResend(message.text)}>Edit &amp; resend</button>}</>}{message.attachments.map(item=><ReferenceCard key={item.id} source={{name:item.name,kind:item.kind,url:item.url,excerpt:item.text?.slice(0,220),location:'Attachment · '+item.status}} onOpen={()=>showAttachment(item)}/>)}{sending&&submissionState.id===message.turnId&&!message.answer&&submissionState.preview&&<div className="reply-text" aria-label="Answer in progress" aria-busy="true">{submissionState.preview}</div>}{message.answer&&<div className="reply-text">{message.answer}{operationMarks(message.activity?.length?undefined:message.toolCalls)}{message.refs?.map((ref,j)=><button className="source-inline" key={j} aria-label={'View source '+(j+1)} onClick={()=>inspectSource(ref)}><FileText size={18}/></button>)}<button className="quiet-button" onClick={()=>openAnswerCopy(message.turnId,message.answer!)}>Save note</button>{webCitations[message.turnId]?.map((citation,j)=><details className="retrieved-result web-citation" key={citation.snapshotId+'-'+j}><summary>{citation.title}</summary><p className="result-excerpt">{citation.quote}</p><a href={citation.url} target="_blank" rel="noreferrer">Open source</a><small className="source-revision">Retrieved {new Date(citation.retrievedAt).toLocaleString()}</small><small className="source-revision">This citation is kept for this app session.</small></details>)}</div>}{message.activity?.length?<button className="quiet-button" aria-label="View activity" onClick={()=>{setActivityTurn(message.turnId);keyboard.hide();setSheet('activity');}}>View activity</button>:null}{message.status&&<TurnStatus turnId={message.turnId} stale={diagnoseModelIssues(message.status,message.attachments).some(issue=>issue.role==="text")&&(bonsai.loaded===model||visibleMessages.slice(messageIndex+1).some(later=>!!later.answer))}><span>{searchDisplayStatus(runtimeStatus(message.status,message.text),message.results,message.files)}</span>{diagnoseModelIssues(message.status,message.attachments).map(issue=><button key={issue.role} className="quiet-button" onClick={()=>openModelSettings(issue.role)}>{modelIssueAction(issue)}</button>)}{message.text&&!message.attachments.length&&diagnoseModelIssues(message.status,message.attachments).some(issue=>issue.role==='text')&&<button className="quiet-button" onClick={()=>navigate('memory')}>Open Memory</button>}{!message.answer&&operationMarks(message.activity?.length?undefined:message.toolCalls)}</TurnStatus>}{message.files?.map(file=><div className="retrieved-result retrieved-file" key={file.noteId}><button className="source-link" onClick={()=>void openSearchResult(file.noteId)}><FileText size={18}/>{file.path}</button></div>)}{searchResultRows(message.results).map((ref,j)=><div className="retrieved-result" key={j}><button className="source-link" onClick={()=>void openSearchResult(ref.noteId)}><FileText size={18}/>{notes.find(n=>n.id===ref.noteId)?.path??ref.title}</button><span className="result-excerpt">{ref.quote}</span>{ref.groundingEligible===false&&<small className="source-revision result-source-state">No current source</small>}<button className="source-inline" aria-label="View source" onClick={()=>inspectSource(ref)}><FileText size={18}/></button></div>)}</div>)}
   </main>:page==='memory'?<main className="secondary-screen">
    {current?<>
     {renderBreadcrumbs()}
     {editing?<div className="edit-form"><label>Path<KeyboardInput disabled={editSaving} value={editPath} onChange={e=>setEditPath(e.target.value)} aria-label="Markdown path" readOnly={current.managed}/></label><KeyboardTextarea aria-label="Markdown content" disabled={editSaving} value={editBody} onChange={e=>setEditBody(e.target.value)} rows={13}/></div>:<><div className="file-heading"><FileText size={20}/><span>{current.path}</span></div>{current.vision&&<div className="source-revision">Vision · {current.vision.model} · {current.vision.revision.slice(0,8)}<br/>{current.vision.prompt}</div>}{(current.originalAsset??current.mediaSource)&&<button className="settings-action" onClick={()=>void openOriginal((current.originalAsset??current.mediaSource)!)}>Open original<FileText size={20}/></button>}{current.recordType==='execution'?<ScheduleRunDetails body={current.body}/>:<div className="file-body">{current.body}</div>}{(current.sources?.length||current.kind==='generated')?<NoteSources key={current.id+'@'+current.version} noteId={current.id} revision={current.version} count={current.sources?.length??0} snapshot={notes} read={()=>knowledge.all()} onInspect={ref=>void inspectSource(ref)}/>:null}{current.dialogueCopy&&<details className="dialogue-copy-origin"><summary>Copied from chat</summary>{current.dialogueCopyCoverage==='partial'&&<div className="source-revision">Source answer · partial</div>}<div className="source-revision">{current.dialogueCopy.speaker==='assistant'?'Assistant':'You'} · Message {current.dialogueCopy.turnIndex+1} · {current.dialogueCopy.edited?'Edited copy':'Original copy'} · v1</div><div className="file-body">{current.dialogueCopy.quote}</div></details>}<div className="file-footer"><span>v{current.version}{current.protected?' · Built-in':current.readOnly?' · Log':''}</span><button className="icon-button" aria-label="File actions" onClick={()=>itemActions({kind:'file',value:current.id,label:current.path.split('/').at(-1)!})}><DotsThree size={23}/></button><button className="quiet-button" onClick={openHistory}>History</button>{/^Tools\/user\.[a-z][a-z0-9-]{0,47}\/(SKILL\.md|tool\.js)$/.test(current.path)&&<button className="quiet-button" disabled={sending||!!assetAction||storagePending} onClick={()=>void openToolTest(current.path.split('/')[1])}>Test tool</button>}<button disabled={current.protected||current.readOnly} className="quiet-button" onClick={()=>{beginEdit(current);}}>Edit</button></div></>}
    </>:<><div className="page-heading"><h1>Memory</h1><div className="memory-actions"><button className="quiet-button" aria-label="Open Trash" onClick={()=>{keyboard.hide();setSheet('trash');}}>Trash{trash.length?` · ${trash.length}`:''}</button><button className="icon-button" aria-label="New file" title={memoryScope==='root'?'Open a folder':'Add'} disabled={memoryScope==='root'} onClick={startFile}><Plus size={22}/></button></div></div>{renderBreadcrumbs()}<KeyboardInput className="file-search" aria-label="Find files or text" placeholder="Find files or text…" value={query} onChange={e=>setQuery(e.target.value)}/><div className="file-tree">{renderListing()}</div></>}

   </main>:page==='schedule'?<ScheduleScreen schedules={schedules} active={taskController.active} stopping={taskController.stopping} finishing={taskController.finishing} saving={taskController.saving} errors={taskController.errors} statusLabel={taskStateLabel} onNew={()=>editSchedule()} onEdit={schedule=>editSchedule(schedule)} onToggle={(schedule,enabled)=>{const note=notes.find(item=>item.id===schedule.id);if(!note)return;const task=parseTask(note.body);taskController.save({...task,enabled},schedule.id,schedule.version).then(result=>{if(result.refreshError)toast('Saved · reopen app to view');}).catch(error=>toast(error.message));}} onActions={scheduleActions} onStop={taskController.stop}/>:page==='notifications'?<main className="secondary-screen notifications-screen"><div className="page-heading"><h1>Notifications</h1></div><div className="schedule-scope">In-app only</div><div className="schedule-group">{notifications.length?notifications.map(n=><div className="notification-row" key={n.id}><button className={'notification-open'+(n.read?'':' unread')} onClick={()=>openNotification(n.id)}><span>{n.title}</span><small>{n.read?'Read':'Unread'} · {new Date(n.createdAt).toLocaleString()}</small></button><button className="icon-button danger-button" aria-label={'Delete notification '+n.title} onClick={()=>removeRecord(n.id)}><Trash size={19}/></button></div>):<div className="schedule-empty"><Bell size={27}/><span>No notifications</span></div>}</div></main>:<main className="secondary-screen settings-screen"><header className="settings-header">{settingsPanel&&<button className="icon-button" aria-label="Back to Settings" onClick={()=>{keyboard.hide();setSettingsPanel(null);}}><ArrowLeft size={22}/></button>}<h1>{settingsPanel?({models:'Models',media:'Files & media',appearance:'Appearance',connection:'Connection',files:'Local files',agent:'Assistant',tools:'Tools',feedback:'Feedback',diagnostics:'Developer',help:'Help',licenses:'Licenses'}[settingsPanel]):'Settings'}</h1>{!settingsPanel?<button className="icon-button" aria-label="Open settings files" onClick={()=>{navigate('memory');browseMemory('folder','Settings');}}><FolderSimple size={22}/></button>:settingsPanel!=='files'&&settingsPanel!=='diagnostics'&&settingsPanel!=='media'&&settingsPanel!=='help'&&settingsPanel!=='licenses'&&settingsPanel!=='feedback'?<button className="icon-button" aria-label="Open settings file" onClick={()=>openNote(settingsPanel==='agent'?'settings-harness':'settings-'+settingsPanel)}><FileText size={22}/></button>:<span className="settings-header-spacer" aria-hidden="true"/>}</header>{settingsPanel?<>{settingsPanel==='help'?<DeferredViewBoundary onClose={()=>setSettingsPanel(null)} closeLabel="Back"><Suspense fallback={<div role='status'>Loading help…</div>}><HelpPage open={destination=>{keyboard.hide();setSettingsPanel(destination);}}/></Suspense></DeferredViewBoundary>:settingsPanel==='licenses'?<DeferredViewBoundary onClose={()=>setSettingsPanel(null)} closeLabel="Back"><Suspense fallback={<div role='status'>Loading licenses…</div>}><LicensesPage/></Suspense></DeferredViewBoundary>:settingsPanel==='media'?<MediaSettingsScreen status={mediaStatus} pdfReader={{checking:assetAction==='runtime.prepare',prepared:runtimeAssetsReady.pdf,downloadsAllowed:downloads,disabled:!!assetAction}} actions={{chooseFiles:chooseMediaFiles,openModelSettings,checkPdfReader:()=>void manageAssets('runtime.prepare',undefined,!downloads,'pdf')}}/>:settingsPanel==='feedback'?<FeedbackPanel onlineMode={downloads}/>:settingsPanel==='models'?<><button className="settings-action" disabled={!!assetAction||processorBusy||storagePending||settingsNeedRecovery} onClick={openModelSets}><span>Model set · {matchingModelSet(modelPreferences)?.label??'Custom'}</span><CaretRight size={18}/></button><button className="settings-action" disabled={!!assetAction||bonsai.busy||speech.busy||ocr.busy||decision.busy||sending} onClick={()=>openInitialPreparation()}>Initial setup<CaretRight size={18}/></button><button className="settings-action" onClick={()=>setSettingsPanel('media')}>Files &amp; media<CaretRight size={18}/></button><TextModelSettingsSection view={{model:{id:model,label:textModels.find(item=>item.value===model)?.label??'Not configured',custom:modelPreferences.customModels.some(item=>item.id===model),lfm3:model.startsWith('lfm3-1.7b-')&&!modelPreferences.customModels.some(item=>item.id===model),contextTokens:modelPreferences.lfm3ContextTokens,loaded:!!model&&bonsai.loaded===model,filesPresent:!!bonsai.assets[model]?.filesPresent,statusError:!!bonsai.assets[model]?.statusError,incompleteAssets:Number(bonsai.assets[model]?.incompleteAssets??0),partialBytes:Number(bonsai.assets[model]?.partialBytes??0)},controls:textControls,runtime:{role:textRuntimeRole,state:textRuntimeState,downloads,checking:textRuntimeState==='checking',preparing:assetAction==='runtime.prepare'},busy:{storage:storagePending,recovery:settingsNeedRecovery,asset:!!assetAction,engine:bonsai.busy,processor:processorBusy,sending,customModel:customBusy,discard:partialModelDiscardBusy,deviceCheck:textDeviceChecking},progress:bonsai.progress??'',device:{error:textDeviceError??'',result:textDeviceCheck?.modelId===model?textDeviceCheck:null,testStatus:textTestStatus},fileGuidance:selectedTextFileGuidance(model,modelPreferences.customModels)}} actions={{browse:()=>{keyboard.hide();setSheet('text-library');},select:()=>{keyboard.hide();setSheet('text-model');},changeContext:value=>{setNotes(a=>updatePreference('models',a,current=>({...current,lfm3ContextTokens:value})));void flushStorage().catch(error=>toast((error as Error).message));},setEightKContext:()=>{setNotes(a=>updatePreference('models',a,current=>({...current,lfm3ContextTokens:8192})));void flushStorage().then(()=>toast('8K context saved · Load to start')).catch(error=>toast((error as Error).message));},discardIncomplete:discardIncompleteTextDownload,retryCheck:()=>void bonsai.refreshStatus().catch(error=>toast((error as Error).message)),checkRuntime:()=>setTextRuntimeRetry(value=>value+1),verify:()=>void manageAssets('model.prepare',undefined,true),unload:()=>void manageAssets('model.unload'),setup:()=>openInitialPreparation('text'),load:()=>void manageAssets('model.load'),prepare:()=>void manageAssets('model.prepare'),stopAssets,prepareRuntime:()=>void manageAssets('runtime.prepare',undefined,!downloads,textRuntimeRole??undefined),addModel:()=>customFile.current?.click(),installFiles:()=>modelImport.current?.click(),checkDevice:()=>void checkSelectedTextDevice(),testGeneration:()=>void testTextGeneration(),stopTest:stopAssets}}/><section className="model-settings" data-model-role="decision" tabIndex={-1}><div className="speech-heading"><h2>Decision model</h2><button type="button" className="icon-button" aria-label="Browse decision models" onClick={()=>{keyboard.hide();setSheet('decision-library');}}><Plus size={20}/></button></div><button className="model-picker" aria-label="Decision model" aria-haspopup="dialog" onClick={()=>{keyboard.hide();setSheet('decision-model');}}><span>{decisionModels.find(m=>m.value===decisionModel)?.label}</span><CaretDown size={17}/></button><div className="model-preparation"><span>{decision.enabled?(decision.busy?decision.progress||'Checking':decision.loaded?'Loaded · '+decision.device:decision.ready?'Files verified · text decisions':'Not prepared · text decisions'):decisionModel?'Runtime not connected':'Not configured'}</span><button className="quiet-button" aria-label={selectedCustomDecision&&!decision.ready?'Import selected decision model files':'Prepare decision model'} disabled={!decisionAssets.enabled} onClick={()=>decisionAssets.setup?openInitialPreparation('decision'):selectedCustomDecision&&!decision.ready?customDecisionFile.current?.click():void manageAssets('decision.prepare',undefined,!decisionAssets.allowNetwork)}>{decisionAssets.label}</button></div>{!decisionModel&&<p className="source-revision">Optional for chat. The Text model can respond without a Decision model.</p>}{textExecutionRoute(model,modelPreferences.customModels)?.engine==='wllama-lfm3'&&<p className="source-revision">The selected Text model chooses actions itself. A Decision model is not used for chat with this Text model.</p>}<details className="settings-more"><summary>More decision options<CaretRight size={18}/></summary><h3 className="model-action-label">Add or choose model</h3><button className="settings-action" disabled={customBusy||!!assetAction||decision.busy} onClick={()=>customDecisionFile.current?.click()}>Add new D1 decision model from ONNX<Plus size={18}/></button><div className="source-revision">New model · D1 text ONNX package with config and tokenizer</div><h3 className="model-action-label">Files for selected model</h3>{decisionModel==='d1-omni-600M'&&<button className="settings-action" aria-label="Supply files for selected Open d1 Omni 600M" disabled={customBusy||!!assetAction||decision.busy||sending} onClick={()=>decisionImport.current?.click()}>Supply files to selected D1 model<FileText size={18}/></button>}<div className="source-revision">{selectedDecisionFileGuidance(!!selectedCustomDecision,!!decisionModel)}</div>{decision.enabled&&<div className="action-row"><button className="quiet-button" aria-label={decision.loaded?'Unload decision model':'Load decision model'} disabled={decision.busy||!!assetAction||sending} onClick={()=>void manageAssets(decision.loaded?'decision.unload':'decision.load')}>{decision.loaded?'Unload':'Load'}</button></div>}</details></section><section className="model-settings speech-settings" data-model-role="speech" tabIndex={-1}><div className="speech-heading"><h2>Speech to text</h2><button className="icon-button" aria-label="Add transcription model" onClick={()=>{keyboard.hide();setSheet('speech-library');}}><Plus size={21}/></button></div><button className="model-picker" aria-label="Transcription model" aria-haspopup="dialog" onClick={()=>{keyboard.hide();setSheet('speech-model');}}><span>{speechCandidate?.label??'Not configured'}</span><CaretDown size={17}/></button><button className="model-picker" aria-label="Speech language" aria-haspopup="dialog" onClick={()=>{keyboard.hide();setSpeechLanguageQuery('');setSheet('speech-language');}}><span>Language · {speechLanguageLabel(modelPreferences.transcriptionLanguage)}</span><CaretDown size={17}/></button><div className="model-preparation"><span>{selectedCustomSpeech?(speech.busy?(speech.progress||'Checking'):speech.ready?'Files verified · execution untested':'Local files required'):getSpeechManifest(speechModel)?(speech.busy?(speech.progress||'Checking'):speech.ready?'Files verified · '+storageBytes(getSpeechManifest(speechModel)!.files.reduce((n,f)=>n+f.bytes,0)):'Not prepared'):speechModel?'Runtime not connected':'Not configured'}</span><button className="quiet-button" aria-label={selectedCustomSpeech&&!speech.ready?'Import speech model files':'Prepare transcription model'} disabled={!speechAssets.enabled} onClick={()=>speechAssets.setup?openInitialPreparation('speech'):selectedCustomSpeech&&!speech.ready?customSpeechFile.current?.click():void manageAssets('speech.prepare',undefined,!speechAssets.allowNetwork)}>{selectedCustomSpeech&&!speech.ready?'Use local speech files':speechAssets.label}</button>{assetAction==='speech.prepare'&&<button className="quiet-button" onClick={stopAssets}>Stop</button>}</div><details className="settings-more"><summary>More speech options<CaretRight size={18}/></summary><button className="settings-action" disabled={customBusy||!!assetAction||speech.busy} onClick={()=>{keyboard.hide();setSheet("speech-library");}}>Add new speech model (Whisper ONNX)<Plus size={18}/></button><div className="source-revision">New model · compatible Whisper ONNX package only</div></details></section><section className="model-settings" data-model-role="ocr" tabIndex={-1}><div className="speech-heading"><h2>Image text</h2><button className="icon-button" aria-label="Browse image text models" onClick={()=>{keyboard.hide();setSheet('ocr-library');}}><Plus size={21}/></button></div><button className="model-picker" aria-label="Image text model" aria-haspopup="dialog" onClick={()=>{keyboard.hide();setSheet('ocr-model');}}><span>{settings.models.ocr.find(m=>m.value===ocrModel)?.label??'Not configured'}</span><CaretDown size={17}/></button><button className="model-picker" aria-label="Image text language" aria-haspopup="dialog" disabled={!!assetAction||ocrReading} onClick={()=>{keyboard.hide();setSheet('ocr-language');}}><span>{ocrLanguageLabel(ocrLanguage)}</span><CaretDown size={17}/></button><div className="model-preparation"><span>{ocrModel?(ocr.busy?ocr.progress:ocr.checking?'Checking':ocr.ready?'Files verified':'Not prepared'):'Not configured'}</span><button className="quiet-button" aria-label="Prepare image text model" disabled={!ocrAssets.enabled} onClick={()=>ocrAssets.setup?openInitialPreparation('ocr'):void manageAssets('ocr.prepare',undefined,!ocrAssets.allowNetwork)}>{ocrAssets.label}</button>{assetAction==='ocr.prepare'&&<button className="quiet-button" onClick={stopAssets}>Stop</button>}</div><div className="source-revision">Tesseract adapter only · custom OCR models unavailable</div></section><section className="model-settings" data-model-role="vision" tabIndex={-1}><div className="speech-heading"><h2>Image understanding</h2><button className="icon-button" aria-label="Browse vision models" onClick={()=>{keyboard.hide();setSheet("vision-library");}}><Plus size={21}/></button></div><button className="model-picker" aria-label="Vision model" aria-haspopup="dialog" onClick={()=>{keyboard.hide();setSheet("vision-model");}}><span>{visionModels.find(m=>m.value===visionModel)?.label??"Not configured"}</span><CaretDown size={17}/></button><div className="model-preparation"><span>{vision.busy?vision.progress:vision.ready?visionNeedsRuntime?'Files verified · Set up':selectedCustomVision?'Files verified · execution not tested':'Files verified':visionModel?"Not prepared":"Not configured"}</span><button className="quiet-button" aria-label={selectedCustomVision&&!vision.ready?'Choose selected Vision model files':'Prepare vision model'} disabled={!visionAssets.enabled} onClick={()=>visionNeedsRuntime?openInitialPreparation('vision'):selectedCustomVision&&!vision.ready?visionImport.current?.click():visionAssets.setup?openInitialPreparation('vision'):void manageAssets("vision.prepare",undefined,!visionAssets.allowNetwork)}>{visionNeedsRuntime?'Set up':selectedCustomVision&&!vision.ready?'Choose files':visionAssets.label}</button>{assetAction==="vision.prepare"&&<button className="quiet-button" onClick={stopAssets}>Stop</button>}</div>{visionPreparationError&&<div className="speech-runtime-status" role="alert">{visionPreparationError}</div>}<details className="settings-more"><summary>More image options<CaretRight size={18}/></summary><button className="settings-action" disabled={customBusy||!!assetAction||vision.busy||sending} onClick={()=>customVisionFile.current?.click()}>Add local LFM2-VL ONNX model<Plus size={18}/></button><button className="settings-action" disabled={!visionModel||!!assetAction||vision.busy||sending} onClick={()=>visionImport.current?.click()}>Choose files for selected Vision model<FileText size={18}/></button><div className="source-revision">LFM2-VL ONNX · WebGPU · Q4F16 · local files only · execution must be tested on this device</div></details></section><SemanticSearchSettings modelId={modelPreferences.searchModel} downloads={downloads} disabled={storagePending||settingsNeedRecovery||processorBusy||sending||!!assetAction} onSelect={modelId=>{setNotes(a=>updatePreference('models',a,current=>({...current,searchModel:modelId,searchLibrary:modelId?[...new Set([...current.searchLibrary,modelId])]:current.searchLibrary})));void flushStorage().catch(error=>toast((error as Error).message));}}/></>:String(settingsPanel)==='diagnostics'?<><DeferredViewBoundary onClose={()=>setSettingsPanel(null)} closeLabel="Back"><Suspense fallback={<div role="status">Loading diagnostics…</div>}><DiagnosticsSettings
 selectedModel={model||undefined}
 modelAssetBytes={Number.isSafeInteger(selectedModelAssetBytes)?selectedModelAssetBytes:undefined}
 modelFilesPresent={!!bonsai.assets[model]?.filesPresent}
 downloads={downloads}
 testStage={deviceTestStage}
 diagnosticBuild={diagnosticBuild}
 bundle={document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src.split('/').at(-1)??'Unknown'}
 deviceTestRunning={deviceTestRunning}
 testMode={deviceTestMode}
 onTestModeChange={setDeviceTestMode}
 deviceModelTesting={deviceModelTesting}
 deviceTestElapsedMs={deviceTestElapsedMs}
 onRunDeviceTest={()=>void runAllDeviceTests()}
 onStopModelTest={stopAssets}
 offlineRestartMarker={offlineRestartMarker}
 onCancelDeviceTest={cancelDeviceTest}
 deviceTestReport={deviceTestReport} deviceTestReportText={deviceTestReportText}
 onCopyDeviceTestReport={()=>void copyDeviceTestReport()}
 onClearDeviceTestReport={()=>{clearSavedDeviceTestReport(localStorage);setDeviceTestReport(null);}}
 diagnosticLogging={connectionPreferences.diagnosticLogs}
 onDiagnosticLoggingChange={enabled=>void setDiagnosticLogging(enabled)}
 onRefresh={()=>{refreshDiagnosticLogs();void refreshDiagnosticBuild();}}
 onReviewLogsInChat={askModelToReviewLogs}
 onClearLogs={()=>{if(window.confirm('Delete all diagnostic logs?'))clearDiagnostics();}}
 diagnosticLogs={diagnosticLogs}
/></Suspense></DeferredViewBoundary></>:settingsPanel==='appearance'?<AppearanceSettings
  preferences={appearancePreferences}
  onThemeChange={setTheme}
  onBackgroundChange={setBackground}
  onGlassChange={setMaterial}
  onPaletteChange={setPalette}
  onEditFile={()=>{navigate('memory');openNote('settings-appearance');}}
  onFontChange={fontFamily=>setNotes(a=>updatePreference('appearance',a,current=>({...current,fontFamily})))}
  onFontRemove={font=>void removeLocalFont(font)}
  onFontImport={file=>void importLocalFont(file)}
  onReset={()=>setNotes(a=>updatePreference('appearance',a,current=>({...current,theme:settings.defaults.theme,background:settings.defaults.background,glass:settings.defaults.glass,fontFamily:'system',activePaletteId:''})))}
/>:settingsPanel==='agent'?<><section aria-label='Assistant profile'><h2>Profile</h2><button className='model-picker' aria-label='Harness profile' aria-haspopup='dialog' disabled={settingsNeedRecovery||storagePending||!storageReady||sending||correctionSaving} onClick={()=>{keyboard.hide();setSheet('harness-profile');}}><span>{activeHarnessProfile.label}</span><CaretDown size={17}/></button><div className='source-revision'>{profileToolsLabel(activeHarnessProfile)}</div><div className='capability-row'><span>Tool call limit</span><span>{activeHarnessProfile.maxToolCalls===null?'No profile limit':activeHarnessProfile.maxToolCalls}</span></div><div className='capability-row'><span>Text model tokens</span><span>{activeHarnessProfile.maxGenerationTokens==null?'No profile limit':activeHarnessProfile.maxGenerationTokens.toLocaleString('en')}</span></div><div className='capability-row'><span>Text generation time</span><span>{activeHarnessProfile.maxGenerationMs==null?'No profile limit':Math.ceil(activeHarnessProfile.maxGenerationMs/1000)+' s'}</span></div><div className='source-revision'>Limits cover Text generation only · not Decision, model loading or tools.</div>{activeHarnessProfile.maxToolCalls===null&&<div className='source-revision'>Context and storage still apply</div>}{activeHarnessProfile.maxToolCalls===3&&<button className='settings-action' disabled={settingsNeedRecovery||storagePending||!storageReady||sending||correctionSaving} onClick={()=>void reviewToolLimit()}>Review call limit<CaretRight size={18}/></button>}{legacyStandardReviewAvailable&&activeHarnessProfile.id==='standard'&&<><div className='source-revision'>Older default · 3 tools · 3 calls</div><button className='settings-action' disabled={settingsNeedRecovery||storagePending||!storageReady||sending||correctionSaving} onClick={()=>void reviewLegacyStandard()}>Review old Standard defaults<CaretRight size={18}/></button></>}</section><BuiltinToolSettings profile={activeHarnessProfile} disabled={settingsNeedRecovery||storagePending||!storageReady||sending||correctionSaving} onChange={(id,enabled)=>setNotes(value=>updatePreference('harness',value,current=>setBuiltinToolEnabled(current,activeHarnessProfile.id,id,enabled)))}/><section aria-label='Response style'><h2>Response style</h2><div className='appearance-options' role='group' aria-label='Default response style'>{(['balanced','concise','detailed'] as const).map(style=><button key={style} aria-pressed={harnessPreferences.replyStyle===style} disabled={settingsNeedRecovery||storagePending} onClick={()=>setNotes(value=>updatePreference('harness',value,current=>({...current,replyStyle:style})))}>{style[0].toUpperCase()+style.slice(1)}</button>)}</div></section><AssistantInstructionsSettings draft={harnessGuidanceDraft} bytes={harnessGuidanceBytes(harnessGuidanceDraft)} overLimit={harnessGuidanceBytes(harnessGuidanceDraft)>2048} disabled={settingsNeedRecovery||storagePending||!storageReady} saveDisabled={settingsNeedRecovery||storagePending||!storageReady||!validateHarnessGuidance(harnessGuidanceDraft)||!guidanceDraft.dirty||guidanceDraft.conflicted} discardDisabled={storagePending} conflicted={guidanceDraft.conflicted} savedVersion={harnessPreferences.userGuidance||'(Empty)'} dirty={guidanceDraft.dirty} onDraftChange={setHarnessGuidanceDraft} onSave={()=>void saveHarnessGuidance()} onDiscard={guidanceDraft.discard}/><button className='settings-action' onClick={()=>{const profile=notes.find(note=>note.path==='Settings/harness.md');if(profile)openNote(profile.id,profile.path);else toast('Harness profile unavailable');}}>Edit harness file<CaretRight size={18}/></button></>:settingsPanel==='tools'?<><section aria-label='Custom tools'><div className='capability-row'><span>Runtime</span><span role='status'>{runtimeAssetsReady['custom-tools']?'Prepared · verified':'Not prepared'}</span></div><button className='settings-action' disabled={!!assetAction||settingsNeedRecovery} onClick={()=>void manageAssets('runtime.prepare',undefined,!downloads,'custom-tools')}>{downloads?'Prepare runtime':'Check local files'}<CaretRight size={18}/></button><button className='settings-action' disabled={settingsNeedRecovery||storagePending} onClick={startToolPackage}>{toolPackageDirty?'Resume tool draft':'Create tool package'}<CaretRight size={18}/></button><button className='settings-action' disabled={settingsNeedRecovery||storagePending||fileSaving} onClick={()=>toolPackageImport.current?.click()}>Import SKILL.md + tool.js<CaretRight size={18}/></button><button className='settings-action' onClick={()=>{navigate('memory');browseMemory('folder','Tools');}}>Open tool files<CaretRight size={18}/></button></section></>:settingsPanel==='connection'?<ConnectionSettingsScreen view={{shellStatus:offlineApp==='Installed'?(shellHealth==='ready'?'Files verified':shellHealth==='missing'?'Files missing':shellHealth==='checking'?'Checking':'Not checked'):offlineApp,launchMode:isStandalonePwa(matchMedia('(display-mode: standalone)').matches,(navigator as Navigator&{standalone?:boolean}).standalone===true)?'Home Screen app':'Browser tab',showPrepareOfflineApp:offlineApp!=='Installed'||shellHealth==='missing',prepareOfflineAppAriaLabel:shellHealth==='missing'?'Repair offline app':'Prepare offline app',prepareOfflineAppButtonText:offlinePreparationBusy||offlineApp==='Checking'||offlineApp==='Installing'?'Preparing…':shellHealth==='missing'?'Repair offline app':'Prepare offline app',prepareOfflineAppDisabled:(!browserNetworkOnline&&!(offlineApp==='Installed'&&shellHealth==='missing'))||offlinePreparationBusy||connectionSaving||storagePending||!storageReady||settingsNeedRecovery||offlineApp==='Checking'||offlineApp==='Installing',showPrepareOfflineNotice:!browserNetworkOnline&&offlineApp!=='Installed',showCheckAppFiles:offlineApp==='Installed'&&shellHealth==='unknown',checkAppFilesDisabled:offlinePreparationBusy,textModelFilesStatus:offlineTextFilesStatus,textRuntimeStatus:textRuntimeRole?offlineTextRuntimeStatus:null,online:downloads,modeDisabled:connectionSaving||storagePending||!storageReady||settingsNeedRecovery,endpointDraft:rustxngEndpointDraft,endpointInputDisabled:connectionSaving||storagePending||settingsNeedRecovery,endpointSaveDisabled:connectionSaving||storagePending||settingsNeedRecovery||rustxngEndpointDraft.trim()===connectionPreferences.rustxngEndpoint,endpointSaving:connectionSaving,browserNetworkSignal:browserNetworkOnline?'Online signal':'Offline signal',refreshDisabled:!downloads||appRefreshing||appRefreshBlocked(),refreshLabel:appRefreshing?'Refreshing…':'Refresh app',refreshExplanation:appRefreshBlocked()?'Finish current work before refreshing':downloads?'Checks for updates, then reopens the app':'Select Online to refresh'}} actions={{prepareOfflineApp:()=>void prepareOfflineApp(),checkAppFiles:()=>void shellHealthProbe.current.check(),openModelSetup:()=>setSettingsPanel('models'),setOnline:online=>void setDownloads(online),setEndpointDraft:setRustxngEndpointDraft,saveEndpoint:()=>void saveRustXngEndpoint(),refreshApp:()=>void refreshApp()}}/>:String(settingsPanel)==='diagnostics'?<><DeferredViewBoundary onClose={()=>setSettingsPanel(null)} closeLabel="Back"><Suspense fallback={<div role="status">Loading diagnostics…</div>}><DiagnosticsSettings
 selectedModel={model}
 modelAssetBytes={selectedModelAssetBytes}
 modelFilesPresent={!!bonsai.assets[model]?.filesPresent}
 downloads={downloads}
 testStage={deviceTestStage}
 diagnosticBuild={diagnosticBuild}
 bundle={document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src.split('/').at(-1)??'Unknown'}
 deviceTestRunning={deviceTestRunning}
 testMode={deviceTestMode}
 onTestModeChange={setDeviceTestMode}
 deviceModelTesting={deviceModelTesting}
 deviceTestElapsedMs={deviceTestElapsedMs}
 onRunDeviceTest={()=>void runAllDeviceTests()}
 onStopModelTest={stopDeviceModelTest}
 offlineRestartMarker={offlineRestartMarker}
 onCancelDeviceTest={cancelDeviceTest}
 deviceTestReport={deviceTestReport} deviceTestReportText={deviceTestReportText}
 onCopyDeviceTestReport={()=>void copyDeviceTestReport()}
 onClearDeviceTestReport={()=>{clearSavedDeviceTestReport(localStorage);setDeviceTestReport(null);}}
 diagnosticLogging={connectionPreferences.diagnosticLogs}
 onDiagnosticLoggingChange={enabled=>void setDiagnosticLogging(enabled)}
 onRefresh={()=>{refreshDiagnosticLogs();void refreshDiagnosticBuild();}}
 onReviewLogsInChat={askModelToReviewLogs}
 onClearLogs={()=>{if(window.confirm('Delete all diagnostic logs?'))clearDiagnostics();}}
 diagnosticLogs={diagnosticLogs}
/></Suspense></DeferredViewBoundary></>:<><section aria-label="Device storage"><h2>Storage</h2><div className="capability-row"><span>Used · estimate</span><span>{storageBytes(deviceStorage?.usage??null)}</span></div><div className="capability-row"><span>Available · estimate</span><span>{storageBytes(deviceStorage?.available??null)}</span></div><div className="capability-row"><span>Protection</span><span>{deviceStorage?.persistent===true?'Persistent':deviceStorage?.persistent===false?'Best effort':'Unknown'}</span></div>{deviceStorage?.canRequest&&deviceStorage.persistent!==true&&<button className="settings-action" disabled={storageProtectionBusy} onClick={()=>void protectStorage()}>{storageProtectionBusy?'Requesting':'Protect storage'}</button>}{storageProtectionMessage&&<div role="status">{storageProtectionMessage}</div>}</section><LocalFileActions trashCount={trash.length} backupBusy={backupBusy} backupPickerStatus={backupPickerStatus} onTrash={()=>{keyboard.hide();home.current?.focus({preventScroll:true});setSheet('trash');}} onProcessingHistory={()=>void showProcessingHistory()} onExportBackup={()=>void exportBackup()} onRestoreBackup={chooseBackupFile} onBackupFile={file=>void previewRestore(file)}/></>}</>:<SettingsHomeScreen recoveryNeeded={settingsNeedRecovery} recoveryGroups={recoveryGroups} recoveringGroup={recoveringGroup} onRecoverGroup={group=>void recoverSettingsGroup(group)} onOpenPanel={panel=>{keyboard.hide();setSettingsPanel(panel);}} onOpenDeveloper={()=>{keyboard.hide();setSettingsPanel("diagnostics");void refreshDiagnosticBuild();}} onOpenToolFiles={()=>{keyboard.hide();navigate("memory");browseMemory("folder","Tools");}} onRestoreDefaults={reviewDefaults}/>}</main>}
  </MobileScroll>
  {sheet===null&&<div className="app-header-actions"><button type="button" className="app-refresh-button" aria-label="Update app" aria-busy={appRefreshing} title={!downloads?'Switch Online to check for app updates':appRefreshBlocked()?'Finish or save current work before updating':'Check for and apply app updates'} data-blocked={downloads&&appRefreshBlocked()||undefined} disabled={!downloads||appRefreshing} onClick={()=>void refreshApp()}><ArrowClockwise size={18} className={appRefreshing?'is-spinning':undefined}/><span aria-live="polite">{appRefreshing?'Updating…':'Update'}</span></button><button type="button" className={'connection-status'+(downloads?'':' is-offline')} aria-label={`${downloads?'Online':'Offline'} · Tap to switch ${downloads?'Offline':'Online'}`} aria-pressed={downloads} title={`Tap to switch ${downloads?'Offline':'Online'}`} disabled={connectionSaving||storagePending||!storageReady||settingsNeedRecovery} onClick={()=>void setDownloads(!downloads)}>{downloads?<WifiHigh size={17} aria-hidden="true"/>:<WifiSlash size={17} aria-hidden="true"/>}<span>{downloads?'Online':'Offline'}</span></button></div>}
  {page==='memory'&&editing&&<div className="editor-actions" style={{bottom:bottomInset+8}}><div className="action-row"><button className="quiet-button" disabled={editSaving} onClick={()=>requestEditorExit(()=>{keyboard.hide();setEditing(false);})}>Cancel</button><button className="solid-button" disabled={editSaving||storagePending} onClick={save}><Check size={18}/>Save</button></div></div>}
  <FanNavigation page={page} unreadCount={notifications.filter(notification=>!notification.read).length} homeRef={home} onOpen={()=>keyboard.hide()} onNavigate={navigate}/>
  {page==='input'&&sheet===null&&<div ref={composerElement} className="composer-dock" style={{bottom:bottomInset+12}}>
   <div className="conversation-manage"><button type="button" className="quiet-button" aria-label={`Manage conversations · ${conversationSessions?.sessions.length??0}`} disabled={!dialogueReady||!conversationSessions||storagePending||sending||taskController.busy||backupBusy} onClick={()=>setSheet('conversations')}>Conversations · {conversationSessions?.sessions.length??'…'}</button></div>
   {storageReady&&dialogueReady&&(offlineApp==='Not prepared'||offlineApp==='Preparation failed')&&<div className="input-file-context"><button type="button" className="quiet-button" onClick={()=>{keyboard.hide();navigate('settings');setSettingsPanel('connection');}}>Prepare offline app</button></div>}
   {draftError&&<div className="input-file-context" role="alert">{draftError==='read'?'Draft unavailable':'Draft not saved'}</div>}
   {dialogueError&&<div className="conversation-warning" role="alert"><span>{dialogueError}</span><button type="button" disabled={dialogueReloading||sending||bonsai.busy||decision.busy||editing||backupBusy||!!taskController.active} onClick={()=>void reloadConversation()}>{dialogueReloading?'Loading…':'Reload conversation'}</button></div>}
   {(pendingCorrection||pendingCorrectionError)&&<div className="input-file-context" role="group" aria-label="Pending changes">{pendingCorrection?<button type="button" className="quiet-button" aria-label="Review pending changes" disabled={sending||correctionSaving||storagePending||!storageReady} onClick={()=>void resumeCorrection()}>Review changes</button>:<><span role="alert">{pendingCorrectionError}</span><button type="button" className="quiet-button danger-button" disabled={correctionSaving||storagePending} onClick={()=>void cancelCorrection()}>Discard saved review</button></>}</div>}
   {(pendingNoteReview||pendingNoteReviewError)&&<div className="input-file-context" role="group" aria-label="Pending note draft">{pendingNoteReview?<button type="button" className="quiet-button" disabled={sending||fileSaving||storagePending||!storageReady} onClick={()=>void resumePendingNoteCapture()}>Review note · {pendingNoteReview.note.path.split('/').at(-1)}</button>:<><span role="alert">{pendingNoteReviewError}</span><button type="button" className="quiet-button danger-button" disabled={fileSaving||storagePending} onClick={()=>void discardPendingNoteCapture()}>Discard saved note</button></>}</div>}
   {inputFile&&attachments.length===0&&<div className="input-file-context" role="group" aria-label="Input file"><FileText size={18} aria-hidden="true"/>{inputFileNote?<button type="button" className="input-file-open" title={inputFilePath} aria-label={(inputFileStatus?'Open latest input file ':'Open input file ')+inputFilePath} disabled={sending||bonsai.busy||storagePending||!dialogueReady} onClick={()=>openNote(inputFile.noteId)}>{inputFilePath.split('/').at(-1)} · v{inputFile.revision}{inputFileStatus?' · Changed · Open latest before sending':''}</button>:<span title={unavailableInputPath??inputFilePath}>{(unavailableInputPath??inputFilePath).split('/').at(-1)} · v{inputFile.revision} · Unavailable · {unavailableInputPath?'Restore from Trash or remove':'Remove from input'}</span>}<button type="button" className="icon-button" aria-label="Remove file from input" title="Remove file from input" disabled={sending||bonsai.busy||storagePending||!dialogueReady} onClick={()=>void fileFocusQueue.current!.clear(inputFile).catch(error=>setDialogueError(error.message))}><X size={18}/></button></div>}
   {attachments.length>0&&<div className="pending-attachments">{attachments.map(item=>attachmentCard(item,true))}</div>}
   <form className="compact-composer" onSubmit={e=>{e.preventDefault();send();}}><button type="button" className="icon-button" aria-label="Add attachment" disabled={sending} onClick={()=>{keyboard.hide();if(window.matchMedia('(pointer: coarse)').matches){home.current?.focus({preventScroll:true});setSheet('attachment-source');}else files.current?.click();}}><Plus size={22}/></button><KeyboardTextarea rows={1} placeholder="Write…" aria-label="Message" value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(isSubmitKey(e.nativeEvent)){e.preventDefault();send();}}}/><button type="button" className="icon-button" aria-label={recording?'Stop voice input':'Voice input'} aria-pressed={recording} disabled={sending||permissionPending} onClick={()=>{if(recording)recorder.current?.stop();else openVoiceInput();}}><Microphone size={22}/></button><button className="send-button" type="submit" aria-label="Send" disabled={sending||bonsai.busy||decision.busy||!!taskController.active||!!assetAction}><PaperPlaneTilt size={21}/></button></form>
  </div>}
  <input ref={toolPackageImport} type="file" multiple accept=".md,.js,text/markdown,text/javascript" aria-label="Custom tool source files" hidden onChange={e=>{const selected=[...(e.target.files??[])];e.target.value='';if(selected.length)void importToolPackage(selected);}}/><input ref={files} type="file" multiple accept={'image/*,audio/*,video/*,.pdf,'+TEXT_ATTACHMENT_ACCEPT} hidden onChange={e=>{const selected=Array.from(e.target.files??[]);e.target.value='';void addAttachments(selected);}}/><input ref={mediaFiles} type="file" multiple hidden onChange={e=>{const selected=Array.from(e.target.files??[]);e.target.value='';if(selected.length){navigate('input');void addAttachments(selected);}}}/>
  <input ref={cameraFiles} type="file" accept="image/*" capture="environment" hidden onChange={e=>{const selected=Array.from(e.target.files??[]);e.target.value='';void addAttachments(selected);}}/>
   {toastVisible&&<div ref={toastElement} className={'preview-toast'+(modelLoading?' is-model-loading':'')+(activeOperation?' is-operation':'')} role="status" aria-live="polite" aria-atomic="true" style={{bottom:toastBottom}}><span className="preview-toast-message">{activeOperation?activeOperationLabel:customReview&&!sheet?'Model files ready to review':backgroundOperationMessage||storageError||(dialogueError&&(page!=='input'||sheet!==null)&&(fileSaveWarning?fileSaveWarning+' · '+dialogueError:dialogueError))||taskController.error||fileSaveWarning||(storagePending?'Saving…':notice==='Deleted'&&deletionUndoBatch?'Deleted · '+deletionUndoBatch.label:notice)}</span>{shouldShowLiveTextWork(bonsai.work,sending,taskController.busy)&&<LiveTextWork work={bonsai.work!} backend={bonsai.loadedStatus} maxTokens={activeHarnessProfile.maxGenerationTokens} maxMs={activeHarnessProfile.maxGenerationMs} operationStartedAt={sending?submissionState.startedAt:taskController.activeStartedAt??undefined} operationLabel={sending?'Chat turn':'Schedule run'}/>} {(deviceTestRunning||deviceModelTesting)&&<time className='preview-toast-elapsed' aria-live='off'>{elapsedDeviceTestLabel} elapsed</time>}{modelLoading&&<ModelLoadFeedback percent={modelLoadPercent} stage={submissionStatusBase} contextTokens={deviceModelTesting?deviceTestContextTokens:modelPreferences.lfm3ContextTokens} isLfm3={(bonsai.manifest.models as any[]).some(item=>item.id===model&&item.engine==='wllama-lfm3')} />}{taskController.error&&<button onClick={taskController.dismissError}>Dismiss</button>}{(deviceModelTesting||sending||assetGate.current.busy||hfBusy||customBusy||speechReading||ocrReading||pdfReading||taskController.busy||vision.busy||permissionPending||recording)&&<button disabled={sending&&chatProgress==='Stopping…'||taskController.stopping} onClick={()=>{if(deviceModelTesting)stopDeviceModelTest();else if(sending)stopInput();else if(taskController.busy)taskController.stop();else if(speechReading){speechEpoch.current++;speech.stop();setSpeechError('Stopped');}else if(ocrReading)ocrController.current?.abort();else if(pdfReading)pdfController.current?.abort();else if(vision.busy)stopVision();else if(permissionPending){microphoneGate.current.cancel();setPermissionPending(false);}else if(recording){cancelRecording.current?.();recorder.current?.stop();}else stopAssets();}}>{deviceModelTesting?'Stop test':sending&&chatProgress==='Stopping…'||taskController.stopping?'Stopping…':'Stop'}</button>}{(deviceTestRunning||deviceModelTesting)&&<button aria-label='Copy current device test snapshot' onClick={()=>void copyDeviceTestReport()}>Copy snapshot</button>}{activeOperation&&sheet&&<button onClick={()=>{activityMinimized.current=true;setSheet(null,true);}}>Minimize</button>}{customReview&&!sheet&&<button onClick={()=>setSheet('custom-model')}>Review</button>}{backgroundOperationMessage&&!activeOperation&&<button onClick={()=>{setHfError('');setInitialPrepStatus('');setCustomProgress('');}}>Dismiss</button>}{!activeOperation&&notice&&!backgroundOperationMessage&&!taskController.error&&<button onClick={dismissNotice}>Dismiss</button>}{backgroundOperationMessage&&!sheet&&<button onClick={()=>setSheet(hfError?'huggingface':initialPrep&&initialPrepStatus?'initial-preparation':'custom-model')}>Details</button>}{deletionUndoVisible&&<button onClick={()=>{if(deletionUndoBatch){const batch=deletionUndoBatch;dismissNotice();void restoreItem(batch);}}}>Undo</button>}</div>}
  <input ref={customDecisionFile} type="file" multiple hidden accept=".json,.onnx,.onnx_data" aria-label="Custom D1 model files" onChange={e=>{const selected=[...(e.target.files??[])];e.target.value='';if(selected.length)void inspectCustomDecision(selected);}}/><input ref={customSpeechFile} type="file" multiple hidden accept=".json,.onnx" aria-label="Custom Whisper model files" onChange={e=>{const selected=[...(e.target.files??[])];e.target.value='';if(selected.length)void inspectCustomSpeech(selected);}}/>
  <input ref={customFile} type="file" multiple hidden accept=".gguf,.js" aria-label="Custom model files" onChange={e=>{const files=[...(e.target.files??[])];e.target.value='';if(files.length)void inspectCustom(files);}}/><input ref={customVisionFile} type="file" multiple hidden accept=".jinja,.json,.onnx,.onnx_data" aria-label="Custom LFM2-VL model files" onChange={e=>{const files=[...(e.target.files??[])];e.target.value='';if(files.length)void inspectCustomVision(files);}}/><input ref={visionImport} type="file" multiple hidden accept=".jinja,.json,.onnx,.onnx_data" aria-label="Pinned vision model files" onChange={e=>{const selected=[...(e.target.files??[])];e.target.value="";if(selected.length)void manageAssets("vision.prepare",selected);}}/><input ref={decisionImport} type="file" multiple hidden aria-label="Pinned Decision model files" onChange={e=>{const selected=[...(e.target.files??[])];e.target.value='';if(selected.length)void manageAssets('decision.prepare',selected);}}/><input ref={modelImport} type="file" multiple hidden accept=".gguf,.js,.json,.onnx,.onnx_data" onChange={e=>{if(e.target.files?.length)void manageAssets('model.prepare',[...e.target.files]);e.target.value='';}}/><input ref={restoreFile} type="file" accept=".brainpack,application/json" hidden onChange={e=>{const file=e.target.files?.[0];if(file)previewRestore(file);else setBackupPickerStatus('No backup selected · nothing changed');e.target.value='';}}/>{backupPickerStatus&&<div className="source-revision" role="status">{backupPickerStatus}</div>}<SourcedCalculationSheet candidate={sourcedCalculationReview.candidate} onApprove={sourcedCalculationReview.approve} onCancel={sourcedCalculationReview.cancel}/><CorrectionTargetSheet choice={correctionTargetChoice.choice} onPick={correctionTargetChoice.pick} onCancel={correctionTargetChoice.cancel}/><BottomSheet open={sheet!==null||discardLabel!==null} onOpenChange={open=>{if(!open){if(toolImportReview){cancelToolImport();return;}if(discardLabel!==null){keepDraft();return;}if((sheet==='custom-model'||sheet==='custom-decision-model'||sheet==='custom-speech-model'||sheet==='custom-vision-model')&&customBusy)return;if(sheet==='ocr-review'&&ocrLock.current||sheet==='pdf-review'&&pdfLock.current||sheet==='transcript'&&transcriptLock.current)return;if((sheet==='file'||sheet==='folder'||sheet==='tool-package')&&fileSaver.current.busy)return;if(sheet==='tool-package'&&toolPackageDrafting)return;if(recoveryLock.current)return;if(sheet==='model-set-review'&&modelSetWorkflow.isSaving())return;if(sheet==='rename'&&folderRenameLock.current)return;if((sheet==='schedule'||sheet==='schedule-repeat')&&scheduleSaveLock.current)return;if(sheet==='schedule'){void cancelSchedule();return;}if(sheet==='correction'){if(!correctionLock.current)setSheet(null);return;}setSheet(sheet==='schedule-repeat'?'schedule':sheet==='source'?sourceReturn.current:sheet==='attachment'?attachmentReturn.current:null);}}} title={discardLabel!==null?'Unsaved changes':sheet==='harness-profile'?'Profile':sheet==='tool-test'?'Test tool':sheet==='tool-package'?(toolImportReview?'Review tool import':'Create tool package'):sheet==='huggingface'?'Hugging Face model':sheet==='model-sets'?'Model set':sheet==='model-set-review'?'Review model set':sheet==='model-set-save'?'Save model set':sheet==='initial-preparation'?'Initial preparation':sheet==='custom-model'||sheet==='custom-decision-model'||sheet==='custom-speech-model'||sheet==='custom-vision-model'?'Add model':sheet==='ocr-reading'?'Reading image':sheet==='ocr-review'?'Review text':sheet==='speech-language'?'Speech language':sheet==='ocr-language'?'Image text language':sheet==='ocr-model'?'Image text':sheet==='processing-history'?'Processing history':sheet==='pdf-reading'?'Reading PDF':sheet==='pdf-review'?'Review text':sheet==='transcript'?'Review transcript':sheet==='correction'?'Review changes':sheet==='task-actions'?'Schedule':sheet==='executions'?'Executions':sheet==='execution'?'Execution':sheet==='restore-backup'?'Restore backup?':sheet==='model-prepare'?'Prepare text model':sheet==='app-update'?'App update':sheet==='restore-defaults'?'Restore defaults?':librarySheet?'Add model':sheet==='schedule-repeat'?'Repeat':sheet==='speech-model'?'Speech to text':sheet==='attachment-source'?'Add attachment':sheet==='attachment'?'Attachment':sheet==='vision-result'?'Ask about image':sheet==='vision-model'?'Image understanding':sheet==='notification'?'Notification':sheet==='item-actions'?(itemTarget?.label??'Actions'):sheet==='conversations'?'Conversations':sheet==='trash'?'Trash':sheet==='delete'?'Delete?':sheet==='rename'?'Rename folder':sheet==='text-model'?'Text model':sheet==='decision-model'?'Decision model':sheet==='source'?'Source':sheet==='activity'?'Activity':sheet==='operation'?'Details':sheet==='file'?'New file':sheet==='folder'?'New folder':sheet==='voice'?'Voice input':sheet==='schedule'?(scheduleId?'Edit schedule':'New schedule'):'History'}>
   {sheetError&&!(sheet==='schedule'&&sheetError==='Enter a prompt')&&<div className="sheet-operation-error" role="alert">{sheetError}</div>}
   {discardLabel!==null?<div className="model-choice-sheet"><div className="file-heading">{discardLabel}</div><div className="action-row"><button type="button" className="quiet-button" onClick={keepDraft}>Keep editing</button><button type="button" className="quiet-button danger-button" onClick={discardChanges}>Discard changes</button></div></div>:sheet==='tool-test'&&toolTest?<DeferredViewBoundary onClose={()=>setSheet(null)} closeLabel="Close"><Suspense fallback={<div role="status">Loading test…</div>}><ToolTestPanel pkg={toolTest.pkg} sources={toolTest.sources} loadSources={()=>knowledge.views()} ensureRuntime={()=>ensureProductRuntime('custom-tools',false)} host={{search:(query,signal)=>knowledge.search(query,false,signal),list:(path,offset,limit,signal)=>knowledge.views(signal).then(notes=>listMemoryEntries(path,notes,[...SYSTEM_FOLDERS,...allFolders],offset,limit)),resolve:async(query,signal)=>resolveToolNotes(await knowledge.views(signal),query)}} close={()=>{setToolTest(null);setSheet(null);}}/></Suspense></DeferredViewBoundary>:sheet==='harness-profile'?<div className='model-choice-sheet'><div className='model-options' role='group' aria-label='Harness profiles'>{harnessPreferences.profiles.map(profile=><button className='model-choice' key={profile.id} aria-label={profile.label} aria-pressed={profile.id===activeHarnessProfile.id} disabled={correctionSaving} onClick={()=>void reviewHarnessProfile(profile.id)}><span><strong>{profile.label}</strong><small>{profileToolsLabel(profile)}</small></span>{profile.id===activeHarnessProfile.id&&<Check size={21}/>}</button>)}</div><button className='quiet-button' disabled={correctionSaving} onClick={()=>setSheet(null)}>Cancel</button></div>:((sheet==='model-sets'||sheet==='model-set-save'||sheet==='model-set-review')&&modelSetSheetsView)?<ModelSetSheets view={modelSetSheetsView}/>:sheet==='model-prepare'?<div className="delete-confirm"><p>{textModelPrepareDisclosure}</p><p>Nothing downloads until you choose Prepare model.</p><div className="action-row"><button className="quiet-button" onClick={()=>setSheet(null)}>Cancel</button><button className="solid-button" onClick={()=>{setSheet(null);void manageAssets('model.prepare',undefined,false,undefined,true);}}>Prepare model</button></div></div>:sheet==='app-update'?<div className="delete-confirm"><p>{appUpdateDetail}</p><div className="action-row"><button className="quiet-button" onClick={()=>setSheet(null)}>Cancel</button><button className="solid-button" onClick={()=>{setSheet(null);void refreshApp(true);}}>Update app</button></div></div>:sheet==='restore-defaults'?<div className="delete-confirm"><p>Model registrations, selections, appearance, harness profiles and downloads return to their defaults. Memory, correction history, tools and local model files stay.</p><p>Connection returns to Offline. Turn Online on again before preparing any model or runtime files.</p><div className="action-row"><button className="quiet-button" disabled={restoringDefaults} onClick={()=>setSheet(null)}>Cancel</button><button className="quiet-button danger-button" disabled={restoringDefaults||storagePending} onClick={()=>void restoreDefaults()}>{restoringDefaults?'Restoring':'Restore defaults'}</button></div></div>:sheet==='ocr-reading'?<div className="source-preview"><div role="status">{ocrProgress}</div><button className="quiet-button" onClick={()=>setSheet(null)}>Stop</button></div>:sheet==='ocr-review'?<div className="schedule-form creation-form schedule-form--task"><div className="task-fields">{ocrReview&&<><div className="file-heading">{ocrReview.asset.name}</div><img className="ocr-review-original" src={ocrReview.url} alt="Original image"/><div className="source-revision">OCR · {ocrLanguageLabel(ocrReview.value.language)}</div>{ocrReview.value.image.processedWidth!==ocrReview.value.image.width&&<div className="source-revision">Resized · {ocrReview.value.image.processedWidth} × {ocrReview.value.image.processedHeight}</div>}<div className="file-body">{ocrReview.value.text||'No text found'}</div></>}</div><div className="action-row reading-review-actions"><button className="quiet-button" disabled={ocrReading} onClick={()=>setSheet(null)}>Cancel</button><button className="quiet-button" disabled={ocrReading||!ocrReview?.value.text.trim()} onClick={()=>useReadText('ocr')}>Use text</button><button className="solid-button" disabled={ocrReading||!ocrReview?.value.text.trim()} onClick={()=>void saveOcrText()}>Save note</button></div></div>:sheet==='speech-language'?<div className="model-choice-sheet"><KeyboardInput className="file-search" aria-label="Find speech language" placeholder="Find language" value={speechLanguageQuery} onChange={event=>setSpeechLanguageQuery(event.target.value)}/><div className="model-options">{speechLanguages.filter(language=>speechLanguageLabel(language).toLowerCase().includes(speechLanguageQuery.trim().toLowerCase())||language.includes(speechLanguageQuery.trim().toLowerCase())).sort((a,b)=>speechLanguageLabel(a).localeCompare(speechLanguageLabel(b),'en')).map(language=><button className="model-choice" key={language} aria-pressed={modelPreferences.transcriptionLanguage===language} onClick={()=>{setNotes(a=>updatePreference('models',a,m=>({...m,transcriptionLanguage:language})));setSheet(null);}}><span>{speechLanguageLabel(language)}</span>{modelPreferences.transcriptionLanguage===language&&<Check size={21}/>}</button>)}</div><button className="quiet-button" onClick={()=>setSheet(null)}>Cancel</button></div>:sheet==='ocr-language'?<div className="model-choice-sheet"><div className="model-options">{OCR_LANGUAGES.map(language=><button className="model-choice" key={language} aria-pressed={ocrLanguage===language} onClick={()=>{setNotes(a=>updatePreference('models',a,m=>({...m,ocrLanguage:language})));setSheet(null);}}><span>{ocrLanguageLabel(language)}</span>{ocrLanguage===language&&<Check size={21}/>}</button>)}</div><button className="quiet-button" onClick={()=>setSheet(null)}>Cancel</button></div>:sheet==='processing-history'?<ProcessingHistorySheet records={processingHistory} activeIds={activeProcessing.current} onRefresh={()=>void showProcessingHistory()} onClose={()=>setSheet(null)}/>:sheet==='pdf-reading'?<div className="source-preview"><div role="status">{pdfProgress}</div><button className="quiet-button" onClick={()=>setSheet(null)}>Stop</button></div>:sheet==='pdf-review'?<div className="schedule-form creation-form schedule-form--task"><div className="task-fields">{pdfReview&&<><div className="file-heading">{pdfReview.asset.name}</div><div className="source-revision">{pdfReview.value.pages.length} / {pdfReview.value.totalPages} pages · {pdfReview.value.status}</div><div className="source-revision">{pdfReview.value.schema===2?'Text + OCR':'Text layer only'}</div>{pdfReview.value.pages.map(p=><details key={p.page} open={p.page===1}><summary>Page {p.page}{p.ocr?' · OCR':''}</summary><div className="file-body">{p.text||(p.ocr?'No text found':'No text · OCR not prepared')}</div></details>)}</>}</div><div className="action-row reading-review-actions"><button className="quiet-button" disabled={pdfReading} onClick={()=>setSheet(null)}>Cancel</button><button className="quiet-button" disabled={pdfReading||!pdfReview?.value.text.trim()} onClick={()=>useReadText('pdf')}>Use text</button><button className="solid-button" disabled={pdfReading||!pdfReview?.value.text.trim()} onClick={()=>void savePdfText()}>Save note</button></div></div>:sheet==='transcript'?<div className="source-preview">{transcript&&<><div className="file-heading">{transcript.asset.name}</div><>{transcript.asset.kind==='video'?<><video controls playsInline preload="metadata" src={transcript.url}/><div className="source-revision">Audio only · frames not processed</div></>:<audio controls preload="metadata" src={transcript.url}/>}</><div className="source-revision">{speechCandidate?.label??"Speech model"} · {Math.round(transcript.value.durationMs/1000)}s · {transcript.value.language}</div><div className="file-body">{transcript.value.text}</div><div className="source-revision">{transcript.asset.kind==='video'?'Audio track timing · video alignment unavailable':'Estimated timing'}</div>{transcript.value.segments.map((segment,i)=><div className="source-revision" key={i}>{(segment.startMs/1000).toFixed(1)}–{(segment.endMs/1000).toFixed(1)}s · {segment.text}</div>)}</>}<div className="action-row"><button className="quiet-button" disabled={transcriptSaving} onClick={()=>setSheet(null)}>Cancel</button><button className="quiet-button" disabled={!transcript||transcriptSaving||sending} onClick={useTranscriptText}>Use text</button><button className="solid-button" disabled={!transcript||transcriptSaving} onClick={()=>void saveTranscript()}>Save note</button></div></div>:sheet==='correction'?<div className="schedule-form creation-form schedule-form--task"><div className="task-fields">{correction&&<><div className="file-heading"><FileText size={20}/><span>{correction.path} · v{correction.expected.revisions.at(-1).version}</span></div>{correction.operation.name==='settings.patch'&&correction.operation.arguments.group==='harness'&&correction.operation.arguments.fields.length===1&&['activeProfileId','profiles'].includes(correction.operation.arguments.fields[0])?<HarnessProfileReview proposal={correction}/>:<CorrectionComparison before={correction.before} after={correction.after}/>}</>}{correction&&/^Tools\/user\.[a-z][a-z0-9-]{0,47}\/(?:SKILL\.md|tool\.js)$/.test(correction.path)&&<p className="source-revision">Saving does not execute or test this source. If this tool is selected in the active harness, the reviewed change may run on a later matching request.</p>}{correctionError&&<div className="turn-status" role="alert">{correctionError}</div>}</div><div className="action-row"><button className="quiet-button" disabled={correctionSaving} onClick={()=>void cancelCorrection()}>Cancel</button><button className="solid-button" disabled={!correction||correctionStale||correctionSaving||!pendingCorrection||pendingCorrection.proposal.id!==correction?.id} onClick={()=>void approveCorrection()}>Save</button></div></div>:sheet==='activity'?<TurnActivitySheet
    activities={[...(dialogue.current.turns.find(turn=>turn.id===activityTurn)?.activity??[]),...(pagedActivity?.turnId===activityTurn?pagedActivity.pages.flat():[])]}
    liveWork={sending&&submissionState.id===activityTurn&&bonsai.work?<LiveTextWork work={bonsai.work} backend={bonsai.loadedStatus} maxTokens={activeHarnessProfile.maxGenerationTokens} maxMs={activeHarnessProfile.maxGenerationMs} operationStartedAt={sending?submissionState.startedAt:taskController.activeStartedAt??undefined} operationLabel={sending?'Chat turn':'Schedule run'}/>:null}
    active={sending&&submissionState.id===activityTurn}
    pageState={pagedActivityState}
    hasMore={pagedActivity?.turnId===activityTurn&&pagedActivity.nextPage!==null}
    onLoadMore={()=>void loadMoreActivity()}
    onClose={()=>setSheet(null)}
   />:sheet==='operation'?<div className="source-preview">{operation&&<><div className="source-revision">Original</div><div className="file-body">{operationOriginal()??'Original unavailable'}</div>{operation.name==='text.format_lines'?<><div className="source-revision">Format</div><div className="file-body">{operation.arguments.format}</div></>:<><div className="source-revision">Find</div><div className="file-body">{operation.name==='text.split_lines'?operation.arguments.delimiter:operation.arguments.find}</div><div className="source-revision">Replacement</div><div className="file-body">{operation.name==='text.split_lines'||operation.arguments.with==='\n'?'↵':operation.arguments.with}</div></>}<div className="source-revision">{operation.result.error?'Error':'Result'}</div><div className="file-body">{operation.result.error??operation.result.text}</div></>}<div className="action-row"><button className="quiet-button" onClick={()=>setSheet(null)}>Close</button></div></div>:sheet==='task-actions'?<ScheduleTaskActionsSheet
    task={activeTask?{id:activeTask.id,title:activeTask.title,nextAt:activeTask.nextAt}:null}
    run={{label:scheduleRunAction(pendingExecution),disabled:scheduleRunCooldown||(!activeTask?.nextAt&&activeTask?.repeat!=='once')||!!activeTask?.requiresReview||!!taskController.active||taskController.busy||bonsai.busy||!!assetAction,status:scheduleRunCooldown&&!taskController.active?(taskController.error||'Run finished · you can run it again shortly'):undefined,context:activeTask?.nextAt&&pendingExecution?.status!=='running'?'Uses the next scheduled occurrence':activeTask&&!activeTask.nextAt?'This occurrence is complete. Run now creates a separate manual execution.':undefined}}
    actions={{editDisabled:taskController.saving||!!taskController.active,skipDisabled:!activeTask?.nextAt||!!taskController.active,deleteDisabled:!!taskController.active||taskController.saving}}
    onRun={id=>void runSchedule(id,!!pendingExecution)}
    onEdit={()=>{if(activeTask)editSchedule(activeTask);}}
    onSkip={()=>{if(activeTask)taskController.skip(activeTask.id).then(()=>setSheet(null)).catch(e=>toast(e.message));}}
    onHistory={()=>setSheet('executions')}
    onOpenFile={()=>{if(activeTask){setSheet(null);openNote(activeTask.id);}}}
    onDelete={requestDeleteSchedule}
    onClose={()=>setSheet(null)}
   />:sheet==='executions'?<div className="execution-list">{executions.filter(r=>r.taskId===selectedTask).map(run=><button className="settings-action execution-row" key={run.id} onClick={()=>openExecution(run.id)}><span>{run.status}<small>{run.manualRerun?'Manual run · ':''}{new Date(run.dueAt).toLocaleString()} · Attempt {run.attempt}</small></span><CaretRight size={18}/></button>)}{!executions.some(r=>r.taskId===selectedTask)&&<div className="empty-state">No executions</div>}<button className="quiet-button" onClick={()=>setSheet(null)}>Close</button></div>:sheet==='execution'?<div className="execution-detail">{activeExecution&&<><div className="execution-status">{activeExecution.status} · Attempt {activeExecution.attempt} · v{activeExecution.version}</div><div className="execution-time">{activeExecution.manualRerun?'Requested':'Due'} · {new Date(activeExecution.dueAt).toLocaleString()}<br/>Started · {new Date(activeExecution.startedAt).toLocaleString()}</div>{activeExecution.calculation&&<div className="source-revision">Calculator · {activeExecution.calculation.expression}</div>}<ScheduleRunDetails body={(()=>{const note=notes.find(item=>item.id===activeExecution.id);return note?(activeExecution.version===note.version?note.body:note.history[activeExecution.version-1]??''):'';})()}/>{activeExecution.sources?.map((ref,i)=><button className="source-inline" key={i} aria-label={'View source '+(i+1)} onClick={()=>inspectSource(ref)}><FileText size={18}/></button>)}<div className="action-row"><button className="quiet-button" onClick={()=>{setSheet(null);openNote(activeExecution.id);}}>Open current file</button>{activeExecution.answer&&<button className="quiet-button" onClick={()=>{const calculationSource=activeExecution.calculation?calculationExecutionSource(notes.find(n=>n.id===activeExecution.id),activeExecution):null;if(activeExecution.calculation&&!calculationSource){toast('Execution changed · reopen it');return;}setFileKind('generated');setFileSources(calculationSource?[calculationSource]:activeExecution.sources??[]);setFileBody(activeExecution.answer!);setFileName('Result-'+localDate());setActiveFolder('Inbox');setMemoryScope('folder');setSheet('file');}}>Save note</button>}</div></>}<button className="quiet-button" onClick={()=>setSheet(null)}>Close</button></div>:sheet==='restore-backup'?<BackupRestoreSheet review={restoreReview} reviewingNote={reviewingNote} reviewingSettings={reviewingSettings} busy={backupBusy} onAction={(action,noteId)=>{if(action==='review-note'){if(noteId)setReviewingNote(noteId);return;}if(action==='review-settings'){setReviewingSettings(true);return;}if(action==='back'){setReviewingNote(null);setReviewingSettings(false);return;}if(action==='cancel'){setSheet(null);setRestoreText('');setRestoreReview(null);return;}if(action==='restore-note'){void restoreNoteBackup();return;}if(action==='restore-settings'){void restoreSettingsBackup();return;}if(action==='restore-new'){void restoreBackup('new-only');return;}void restoreBackup('strict');}}/>:sheet==='schedule-repeat'?<div className="model-choice-sheet"><div className="model-options" role="group" aria-label="Repeat choices">{repeatOptions.map(option=><button className="model-option" key={option.value} aria-pressed={scheduleRepeat===option.value} onClick={()=>{setScheduleRepeat(option.value);setSheet('schedule');}}><span>{option.label}</span>{scheduleRepeat===option.value&&<Check size={21}/>}</button>)}</div><div className="action-row"><button className="quiet-button" onClick={()=>setSheet('schedule')}>Cancel</button></div></div>:sheet==='initial-preparation'?<div className="model-choice-sheet">{initialPrep?.textStatusError&&<div className="speech-runtime-status" role="status">File status unknown · Prepare checks again</div>}{initialPrep?.steps.map(step=>step.modelBytes!==undefined&&step.runtimeBytes!==undefined?<div key={step.role}><div className="capability-row"><span>{step.label} · model</span><span className="capability-status">{step.modelReady?step.readyLabel:step.modelBytes?(step.modelBytes/1e6).toFixed(1)+' MB':'Local files'}</span></div><div className="capability-row"><span>LFM3 runtime</span><span className="capability-status">{step.runtimeReady?'Prepared':step.runtimeBytes?(step.runtimeBytes/1e6).toFixed(1)+' MB':'Check local files'}</span></div></div>:<div className="capability-row" key={step.role}><span>{step.label}</span><span className="capability-status">{step.ready?step.readyLabel:step.bytes?(step.bytes/1e6).toFixed(1)+' MB':'Check local files'}</span></div>)}{initialPrep&&preparationEstimateMayBeTooLarge(initialPrep.bytes,deviceStorage?.available)&&<div className="speech-runtime-status" role="status">Available storage estimate is below selected files · setup may fail.</div>}{initialPrep&&<div className="speech-runtime-status">{initialPrep.bytes>0&&<>Estimated assets · {(initialPrep.bytes/1e6).toFixed(1)} MB<br/></>}<span>Extra runtime space may be needed.</span></div>}{initialPrep?.models.textModel==="9B"&&initialPrep.steps.some(step=>step.role==="text")&&<><button className="quiet-button" disabled={textDeviceChecking||initialPrepBusy} onClick={()=>void checkSelectedTextDevice()}>{textDeviceChecking?"Checking…":"Check device for 9B"}</button>{textDeviceError&&<div className="creation-error" role="alert">{textDeviceError}</div>}{textDeviceCheck?.modelId==="9B"&&<div className="speech-runtime-status" role="status">{describeTextDeviceCheck(textDeviceCheck)}</div>}</>}<div className="speech-runtime-status">Available · estimate · {storageBytes(deviceStorage?.available??null)}</div><label className="setting-row"><span>Downloads &amp; updates</span><input type="checkbox" role="switch" aria-label="Allow model downloads" checked={downloads} disabled={initialPrepBusy||connectionSaving||storagePending||!storageReady||settingsNeedRecovery} onChange={e=>setDownloads(e.target.checked)}/></label>{!downloads&&(!!initialPrep?.bytes||!!initialPrep?.steps.some(step=>step.role==='text')&&textRuntimeState==='missing')&&<div className="speech-runtime-status" role="status">Turn on downloads to prepare missing files.</div>}{initialPrep?.steps.some(step=>step.role==='text'&&(step.modelReady===false||step.modelReady===undefined&&!step.ready))&&<button type="button" className="settings-action" disabled={initialPrepBusy||customBusy||!!assetAction||!textControls.importFiles} aria-label="Choose local files" onClick={()=>{setInitialPrep(null);modelImport.current?.click();}}>Choose local files<FileText size={18}/></button>}{initialPrepStatus&&<div className="speech-runtime-status" role="status">{initialPrepStatus}</div>}{preparationProgress&&<div className="speech-runtime-status" role="status" aria-label="Preparation progress">{preparationProgress}</div>}<div className="action-row">{initialPrepBusy?<button className="quiet-button" onClick={stopAssets}>Stop</button>:<><button className="quiet-button" onClick={()=>{setInitialPrep(null);setSheet(null);}}>Cancel</button><button className="solid-button" disabled={(!!initialPrep?.bytes||!!initialPrep?.steps.some(step=>step.role==='text')&&textRuntimeState==='missing')&&!downloads||storagePending} onClick={()=>void (initialPrep?prepareInitial():openInitialPreparation(initialPrepRole.current))}>{!initialPrep?'Review again':'Prepare'}</button></>}</div></div>:sheet==='custom-decision-model'?<div className="model-choice-sheet"><div className="speech-runtime-status" role="status">{customBusy?customProgress:customProgress||'Choose the five D1 text adapter files'}</div>{customDecisionReview&&<><div className="file-heading">{customDecisionReview.model.label}</div><div className="source-revision">D1-ONNX · 16,384 context · text decisions only</div><div className="source-revision">{customDecisionReview.model.files.length} files · {(customDecisionReview.model.files.reduce((n,f)=>n+f.bytes,0)/1e6).toFixed(1)} MB · execution not tested</div></>}<div className="action-row">{customBusy?<button className="quiet-button" onClick={stopAssets}>Stop</button>:<><button className="quiet-button" onClick={()=>{setCustomDecisionReview(null);setSheet(null);}}>Cancel</button><button className="solid-button" disabled={!customDecisionReview} onClick={()=>void addCustomDecision()}>Add</button></>}</div></div>:sheet==='custom-speech-model'?<div className="model-choice-sheet"><div className="speech-runtime-status" role="status">{customBusy?customProgress:customProgress||'Choose the eight Whisper ONNX model files'}</div>{customSpeechReview&&<><div className="file-heading">{customSpeechReview.model.label}</div><div className="source-revision">Whisper · ONNX · WASM · maximum 2 minutes</div><div className="source-revision">{customSpeechReview.model.files.length} files · {(customSpeechReview.model.files.reduce((n,f)=>n+f.bytes,0)/1e6).toFixed(1)} MB · execution not tested</div></>}<div className="action-row">{customBusy?<button className="quiet-button" onClick={stopAssets}>Stop</button>:<><button className="quiet-button" onClick={()=>{setCustomSpeechReview(null);setSheet(null);}}>Cancel</button><button className="solid-button" disabled={!customSpeechReview} onClick={()=>void addCustomSpeech()}>Add</button></>}</div></div>:sheet==='custom-vision-model'?<div className="model-choice-sheet"><div className="speech-runtime-status" role="status">{customBusy?customProgress:customProgress||'Choose thirteen compatible LFM2-VL ONNX model files'}</div>{customVisionReview&&<><div className="file-heading">{customVisionReview.model.label}</div><div className="source-revision">LFM2-VL · ONNX · WebGPU · Q4F16 · 256 image tokens maximum</div><div className="source-revision">{customVisionReview.model.files.length} files · {(customVisionReview.model.files.reduce((n,f)=>n+f.bytes,0)/1e6).toFixed(1)} MB · execution not tested</div><div className="source-revision">Package files are stored locally. The model cannot add executable code to BabelShelf.</div></>}{<div className="action-row">{customBusy?<button className="quiet-button" onClick={stopAssets}>Stop</button>:<><button className="quiet-button" onClick={()=>{setCustomVisionReview(null);setSheet(null);}}>Cancel</button><button className="solid-button" disabled={!customVisionReview} onClick={()=>void addCustomVision()}>Add model</button></>}</div>}</div>:sheet==='custom-model'?<div className="model-choice-sheet"><div className="speech-runtime-status" role="status">{customBusy?(bonsai.busy?bonsai.progress:customProgress):customProgress}</div>{customReview&&<><div className="file-heading">{customReview.model.label}</div><div className="source-revision">GGUF · {customReview.model.engine==="webml-qwen35"?"Qwen3.5":customReview.model.engine==="wllama-qwen3"?"Qwen3":customReview.model.engine==="wllama-lfm3"?"LFM3":"LFM2"} · {(customReview.model.file.bytes/1e6).toFixed(1)} MB</div>{customReview.model.engine!=="webml-qwen35"&&<label>Context window<select aria-label="Context window" value={customReview.model.contextTokens} disabled={customBusy} onChange={e=>setCustomReview(current=>current?{...current,model:{...current.model,contextTokens:Number(e.target.value)}}:current)}>{localTextContextOptions(customReview.model.inspection.contextLength,customReview.model.engine).map((tokens:number)=><option key={tokens} value={tokens}>{tokens.toLocaleString()} tokens</option>)}</select><small>Higher context uses more memory.</small></label>}<div className="source-revision">Execution not tested</div></>}<div className="action-row">{customBusy?<button className="quiet-button" onClick={stopAssets}>Stop</button>:<><button className="quiet-button" onClick={()=>{void customReview?.remove?.().catch(()=>{});setCustomReview(null);setSheet(null);}}>Cancel</button><button className="solid-button" disabled={!customReview} onClick={()=>void addCustom()}>Add</button></>}</div></div>:sheet==='huggingface'?<DeferredViewBoundary onClose={()=>setSheet(null)} closeLabel="Close"><Suspense fallback={<div role="status">Loading model import…</div>}><HuggingFacePicker downloads={downloads} busy={hfBusy} progress={hfProgress} error={hfError} onDownload={addHuggingFaceModel} onStop={()=>hfAbort.current?.abort()} onClose={()=>setSheet(null)} cleanupPending={cleanupPending} cleanupBusy={cleanupBusy} onRetryCleanup={()=>void retryModelCleanup()}/></Suspense></DeferredViewBoundary>:modelSheet||librarySheet?<div className="model-choice-sheet"><div className="model-options" role="group" aria-label={librarySheet?'Available models':'Added models'}>{modelSheet&&<button className="model-option" aria-pressed={!roleSelected} onClick={()=>{updateModelRole(modelRole,'');setSheet(null);}}><span>Not configured</span>{!roleSelected&&<Check size={21}/>}</button>}{roleChoices.map(m=>{const connection=modelCatalogStatus(modelRole,m.value,modelPreferences.customModels,modelPreferences.customDecisionModels,modelPreferences.customSpeechModels,modelPreferences.customVisionModels),connected=connection!=='Runtime not connected'&&connection!=='Unsupported';return <button key={m.value} className="model-option" disabled={!connected} aria-label={!connected?'Unavailable · '+m.label:(librarySheet?'Add ':'Select ')+m.label} aria-pressed={modelSheet?roleSelected===m.value:undefined} onClick={()=>{updateModelRole(modelRole,m.value,librarySheet);setSheet(null);if(librarySheet)toast('Model selected');}}><span>{m.label}{modelRole==='text'&&<small className="model-option-status">{textModelChoiceHint(m.value,modelPreferences.customModels)}</small>}{!connected&&<small className="model-option-status">{connection}</small>}</span>{librarySheet?(connected?<Plus size={21}/>:null):roleSelected===m.value&&<Check size={21}/>}</button>})}</div>{sheet==='vision-library'&&<button className="settings-action" disabled={customBusy||!!assetAction||vision.busy||sending} onClick={()=>customVisionFile.current?.click()}>Add local LFM2-VL ONNX model<Plus size={18}/></button>}{librarySheet&&roleChoices.length===0&&<div className="empty-state">All listed models added</div>}{modelSheet&&<button className="settings-action" onClick={()=>setSheet(modelRole==='speech'?'speech-library':modelRole==='text'?'text-library':modelRole==='ocr'?'ocr-library':modelRole==='vision'?'vision-library':'decision-library')}>Add model<Plus size={21}/></button>}{librarySheet&&modelRole==='text'&&<button className="settings-action" disabled={hfBusy||customBusy||!!assetAction||bonsai.busy} onClick={()=>setSheet('huggingface')}>Find on Hugging Face<Plus size={21}/></button>}{librarySheet&&modelRole==='text'&&<button className="settings-action" disabled={customBusy||!!assetAction||bonsai.busy} onClick={()=>customFile.current?.click()}>Add a new GGUF text model<Plus size={21}/></button>}{librarySheet&&modelRole==='decision'&&<button className="settings-action" disabled={customBusy||!!assetAction||decision.busy} onClick={()=>customDecisionFile.current?.click()}>Add a new D1 decision model<Plus size={21}/></button>}{librarySheet&&modelRole==='speech'&&<button className="settings-action" disabled={customBusy||!!assetAction||speech.busy} onClick={()=>customSpeechFile.current?.click()}>Add a new Whisper speech model<Plus size={21}/></button>}{librarySheet&&<div className="speech-runtime-status" role="status">{modelRole==='text'?'New model · one compatible GGUF with tokenizer metadata':modelRole==='decision'?'New model · D1 text adapter · five files including tokenizer.json':modelRole==='speech'?'New model · Whisper adapter · eight files including tokenizer.json':modelRole==='vision'?'Built-in and local Vision models':'Built-in OCR adapter only · custom import unavailable'}</div>}<div className="action-row"><button className="quiet-button" onClick={()=>setSheet(null)}>Cancel</button></div></div>:sheet==='attachment-source'?<div className="item-menu attachment-source-menu"><button className="settings-action" onClick={()=>{keyboard.hide();setSheet(null);cameraFiles.current?.click();}}><span>Take photo</span><Camera size={22}/></button><button className="settings-action" onClick={()=>{keyboard.hide();setSheet(null);files.current?.click();}}><span>Choose files</span><FolderSimple size={22}/></button><div className="action-row"><button className="quiet-button" onClick={()=>setSheet(null)}>Cancel</button></div></div>:sheet==='attachment'?<AttachmentPreviewSheet attachment={selectedAttachment} readers={{ocr:{model:ocrModel,ready:ocr.ready,reading:ocrReading},pdf:{reading:pdfReading},speech:{supported:speechSupported,ready:speech.ready,busy:speech.busy,reading:speechReading,permissionPending},assetAction:!!assetAction}} onAskAboutImage={()=>{setVisionOutput('');setVisionError('');setSheet('vision-result');}} onSetupImageText={()=>{setSheet(null);openModelSettings('ocr');}} onReadImageText={attachment=>void readImage(attachment.asset??attachment.file!,attachment.id,attachment.name)} onPreparePdfReader={()=>{keyboard.hide();setSheet(null);navigate('settings');setSettingsPanel('media');}} onReadPdfText={attachment=>void readPdf(attachment.asset??attachment.file!,attachment.id,attachment.name)} onSetupSpeech={()=>{setSheet(null);openModelSettings('speech');}} onTranscribe={attachment=>void transcribeAudio(attachment.asset??attachment.file!,attachment.id,attachment.name)} onClose={()=>setSheet(attachmentReturn.current)}/>:sheet==='vision-result'?<div className="original-attachment creation-form"><div className="file-heading">{selectedAttachment?.name??'Image'}</div><label>Question<KeyboardTextarea aria-label="Question about image" rows={3} value={visionPrompt} onChange={e=>setVisionPrompt(e.target.value)}/></label>{visionOutput&&<><div className="source-revision">Generated locally · {visionReceipt?.value.model} · {visionReceipt?.value.revision.slice(0,8)}</div><div className="file-body">{visionOutput}</div>{visionReceipt&&<button className="solid-button" disabled={visionSaving||vision.busy} onClick={()=>void saveVisionToMemory()}>{visionSaving?'Saving':'Save to memory'}</button>}</>}{visionError&&<div className="creation-error" role="alert">{visionError}</div>}<div className="speech-runtime-status" role="status">{vision.busy?vision.progress:visionError||(visionAvailable?'Ready':visionNeedsRuntime?'Set up runtime':'Not prepared')}</div>{vision.busy?<button className="quiet-button" onClick={stopVision}>Stop</button>:<button className="solid-button" disabled={!selectedAttachment||selectedAttachment.kind!=='image'||!visionAvailable||!visionPrompt.trim()||!!assetAction} onClick={()=>void askAboutSelectedImage()}>{visionOutput?'Ask again':'Ask'}</button>}{!visionModel&&<button className="quiet-button" onClick={()=>{setSheet(null);navigate('settings');setSettingsPanel('models');}}>Add vision model</button>}{visionModel&&!visionAvailable&&<button className="quiet-button" onClick={()=>{setSheet(null);navigate('settings');setSettingsPanel('models');}}>Open model settings</button>}<button className="quiet-button" onClick={()=>setSheet(null)}>Close</button></div>:sheet==='notification'?<div className="notification-detail">{activeNotification&&<><h3>{activeNotification.title}</h3><div className="action-row"><button className="quiet-button" disabled={!executions.some(r=>r.id===activeNotification.runId)} onClick={()=>openExecution(activeNotification.runId,activeNotification.runRevision)}>{activeNotification.runRevision?'Open result':'Open current result'}</button><button className="quiet-button" onClick={()=>{setSheet(null);openNote(activeNotification.id);}}>Open file</button></div><small>{new Date(activeNotification.createdAt).toLocaleString()}</small><p>{activeNotification.body}</p><div className="action-row"><button className="quiet-button" disabled={!schedules.some(s=>s.id===activeNotification.scheduleId)} onClick={()=>{const item=schedules.find(s=>s.id===activeNotification.scheduleId);if(item)editSchedule(item);}}>Open schedule</button><button className="quiet-button danger-button" onClick={()=>removeRecord(activeNotification.id)}>Delete notification</button></div></>}<div className="action-row"><button className="quiet-button" onClick={()=>setSheet(null)}>Close</button></div></div>:sheet==='item-actions'?<div className="item-menu">{itemTarget?.kind==='file'&&<button className="settings-action" disabled={markdownExporting||!itemTarget.revision} onClick={()=>void exportNoteMarkdown(itemTarget.value,itemTarget.revision!,true)}>Export file</button>}<button className="settings-action" disabled={!!notes.find(n=>n.id===itemTarget?.value)?.readOnly||!!notes.find(n=>n.id===itemTarget?.value)?.protected} onClick={()=>{if(itemTarget?.kind==='file'){openNote(itemTarget.value);const n=notes.find(n=>n.id===itemTarget.value);if(n){beginEdit(n);}setSheet(null);}else{setRename(itemTarget?.label??'');setSheet('rename');}}}>{itemTarget?.kind==='folder'?'Rename':'Edit'}</button><button className="settings-action danger-button" disabled={!!notes.find(n=>n.id===itemTarget?.value)?.protected||!!notes.find(n=>n.id===itemTarget?.value)?.managed} onClick={()=>setSheet('delete')}>Delete<Trash size={19}/></button><button className="quiet-button" onClick={()=>setSheet(null)}>Cancel</button></div>:sheet==='delete'?<div className="delete-confirm"><p className="delete-target">{itemTarget?.label}</p>{deletingSchedule&&<p className="delete-explanation">{deletingSchedule.enabled?'This is the definition for an enabled schedule. ':'This is a schedule definition. '}Moving it to Trash removes it from Schedule until restored. Past run history and notifications are stored separately and stay available.</p>}{itemTarget?.kind==='folder'&&<p>{deletionContents(itemTarget,notes,allFolders).notes.length} files · {deletionContents(itemTarget,notes,allFolders).folders.length} folders</p>}<div className="action-row"><button className="quiet-button" disabled={recoverySaving} onClick={()=>setSheet(null)}>Cancel</button><button className="quiet-button danger-button" disabled={recoverySaving} onClick={deleteItem}>Delete</button></div></div>:sheet==='conversations'&&conversationSessions?<ConversationSessionsSheet sessions={conversationSessions} busy={conversationBusy} canSwitch={canSwitchConversations} onCreate={()=>void createConversation()} onSelect={id=>void switchConversation(id)} onRename={(id,name)=>void renameConversation(id,name)} onDelete={(id,replacement)=>void removeConversation(id,replacement)} onClose={()=>setSheet(null)}/>:sheet==='trash'?<TrashSheet trash={trash} notes={notes} folders={allFolders} busy={recoverySaving} onRestore={batch=>void restoreItem(batch)} onPurge={purgeTrash} onClose={()=>setSheet(null)}/>:sheet==='rename'?<form className="schedule-form" onSubmit={e=>{e.preventDefault();renameFolder();}}><label>Name<KeyboardInput aria-label="Folder name" disabled={folderRenaming} value={rename} onChange={e=>setRename(e.target.value)}/></label><div className="action-row"><button type="button" className="quiet-button" disabled={folderRenaming} onClick={()=>setSheet(null)}>Cancel</button><button className="solid-button" disabled={storagePending||folderRenaming} type="submit">Save</button></div></form>:sheet==='source'?<SourceCitationPreview source={source} onClose={()=>setSheet(sourceReturn.current)} onOpenFile={()=>void openCurrentSource()} onOpenTrash={()=>setSheet('trash')} onOpenOriginal={()=>void showAttachment(source!.original!)} canOpenFile={!!source&&(source.currentAvailable??notes.some(n=>n.id===source.noteId))} canOpenTrash={source?.currentAvailable===false&&trash.some(batch=>batch.notes.some(note=>note.id===source.noteId))} openFileLabel={source?.currentAvailable!==false&&source?.currentRevision!==undefined&&source.currentRevision!==source.revision?'Open current file':'Open file'}/>:sheet==='tool-package'?toolImportReview?<ToolImportReview pkg={toolImportReview.pkg} files={toolImportReview.files} profile={activeHarnessProfile.label} saving={fileSaving} error={creationError} onCancel={cancelToolImport} onConfirm={()=>void confirmToolImport()}/>:<ToolPackageDraftSheet
    draft={{id:toolPackageId,title:toolPackageTitle,instructions:toolPackageInstructions,inputSchema:toolPackageInputSchema,code:toolPackageCode,capabilities:toolPackageCapabilities,suggestedCapabilities:toolPackageSuggestedCapabilities,idea:toolPackageIdea}}
    status={{model:model?(bonsai.loaded===model?'Selected Text model · loaded':'Load selected Text model in Models first'):'No Text model selected',canDraft:!!model&&bonsai.loaded===model&&!bonsai.busy&&!assetGate.current.busy&&!sending&&!toolPackageDrafting&&!!toolPackageIdea.trim(),saving:fileSaving,drafting:toolPackageDrafting,canSave:storageReady&&!storagePending&&!fileSaving&&!toolPackageDrafting,dirty:toolPackageDirty,error:creationError}}
    onChange={updateToolPackageDraft}
    onCapabilityToggle={toggleToolPackageCapability}
    onDraft={()=>void draftToolPackage()}
    onStopDraft={stopToolPackageDraft}
    onClose={()=>{keyboard.hide();setSheet(null);}}
    onDiscard={()=>{clearToolPackageDraft();keyboard.hide();setSheet(null);}}
    onSave={()=>void saveToolPackage()}
   />:sheet==='file'||sheet==='folder'?<MemoryCreationSheet mode={sheet} saving={fileSaving} ready={storageReady} storagePending={storagePending} canCreateFolder={creationParent.split('/').filter(Boolean).length<MAX_FOLDER_DEPTH} draft={sheet==='file'&&!!pendingCaptureTurn.current} name={sheet==='file'?fileName:folderName} content={fileBody} location={memoryBreadcrumbs('folder',creationParent).slice(1).map(c=>c.label).join(' / ')} depth={`${creationParent.split('/').length}/${MAX_FOLDER_DEPTH}`} error={creationError} sourceControls={sheet==='file'?copySourceControls():null} restoreConflicts={creationError.startsWith('Name used by a deleted file')&&creationConflict&&creationConflict.name===fileName?trash.filter(batch=>batch.notes.length===1&&!batch.folders.length&&batch.notes[0].path.toLowerCase()===creationConflict.path.toLowerCase()).map(batch=>({id:batch.id,disabled:recoverySaving||!canRestore(batch,notes,allFolders),onRestore:()=>void restoreCreationConflict(batch)})):[]}  onModeChange={mode=>{keyboard.hide();setSheet(mode);}} onNameChange={value=>{if(sheet==='file'){if(pendingCaptureTurn.current)updateCaptureFileName(value);else setFileName(value);}else setFolderName(value);setCreationError(error=>error==='Enter a name without slashes'||error==='Markdown path conflict'||error.startsWith('Name used by a deleted file')?'':error);setCreationConflict(null);}} onContentChange={value=>{if(pendingCaptureTurn.current)updateCaptureFileBody(value);else setFileBody(value);}} onSave={()=>{if(fileSaver.current.busy)return;if(sheet==='file')createFile();else createFolder();}} onCancel={()=>{keyboard.hide();setSheet(null);}} onDiscard={discardPendingNoteCapture}/>:sheet==='schedule'?<ScheduleEditorSheet draft={{id:scheduleId,prompt:schedulePrompt,repeat:scheduleRepeat,time:scheduleTime,notify:scheduleNotify,days:scheduleDays,date:scheduleDate,monthDay:scheduleMonthDay,interval:scheduleInterval,unit:scheduleUnit}} enabled={schedules.find(item=>item.id===scheduleId)?.enabled??false} saving={taskController.saving} storagePending={storagePending} error={sheetError||scheduleError} nextOccurrence={nextScheduleLabel} timezone={timezoneDisplay} onDraftChange={patch=>{if(patch.prompt!==undefined)setSchedulePrompt(patch.prompt);if(patch.repeat!==undefined)setScheduleRepeat(patch.repeat);if(patch.time!==undefined)setScheduleTime(patch.time);if(patch.notify!==undefined)setScheduleNotify(patch.notify);if(patch.days!==undefined)setScheduleDays(patch.days);if(patch.date!==undefined)setScheduleDate(patch.date);if(patch.monthDay!==undefined)setScheduleMonthDay(patch.monthDay);if(patch.interval!==undefined)setScheduleInterval(patch.interval);if(patch.unit!==undefined)setScheduleUnit(patch.unit);}} onRepeatOpen={()=>{keyboard.hide();setSheet('schedule-repeat');}} onFormEdit={()=>setSheetError('')} onCancel={()=>void cancelSchedule()} onSave={()=>void saveSchedule()}/>:sheet==='history'?<VersionHistorySheet corrections={historyCorrections} recovery={historyRecovery} revisions={historyRevisions} correctionSaving={correctionSaving} markdownExporting={markdownExporting} onUndo={id=>{const receipt=correctionReceipts.find(item=>item.id===id);if(receipt)void undoNoteCorrection(receipt);}} onExport={version=>{if(current)void exportNoteMarkdown(current.id,version);}} onEdit={body=>{if(!current)return;beginEdit(current);setEditBody(body);setSheet(null);}} onClose={()=>setSheet(null)}/>:sheet==='voice'?<div className="voice-preview"><Microphone size={32}/><div className="speech-runtime-status" role="status">{speechError||(permissionPending?'Waiting for microphone':recording?'Recording':speech.busy?speech.progress:speechReading?'Transcribing':speechSupported&&speech.ready?'Ready':'Not prepared')}</div><div className="speech-runtime-status">Language · {speechLanguageLabel(speechLanguageDraft)}</div>{recording?<button className="solid-button" onClick={()=>recorder.current?.stop()}>Stop recording</button>:!speechSupported||!speech.ready?<button className="solid-button" onClick={()=>{setSheet(null);navigate('settings');setSettingsPanel('models');}}>Set up speech</button>:!speech.busy&&!speechReading&&!permissionPending?<button className="solid-button" disabled={!!assetAction} onClick={()=>void recordSpeech()}>Record</button>:null}{(speech.busy||speechReading)&&<button className="quiet-button" onClick={()=>{speechEpoch.current++;speech.stop();setSpeechError('Stopped');}}>Stop</button>}<button className="quiet-button" onClick={()=>setSheet(null)}>Close</button></div>:null}
  </BottomSheet>
  </div>
 </>;
}
