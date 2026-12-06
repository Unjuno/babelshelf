import {KnowledgeStore} from './knowledge-store.ts';
import {createSemanticSearchRuntimeSessions} from './semantic-search-session.ts';

/** Application-scoped local data and its shared optional Search session. */
export const knowledge=new KnowledgeStore();
export const semanticSearchRuntime=createSemanticSearchRuntimeSessions(modelId=>knowledge.createSemanticSearchRuntime(modelId));
