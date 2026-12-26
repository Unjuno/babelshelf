import type {DialogueContext} from './dialogue-contract.ts';

/** A self-contained request has no implicit references or addressable past
 * turns. Allocate fresh collections so a projection can never leak to another turn. */
export function independentDialogueContext():DialogueContext{
 return {summary:'',recent:[],refs:[],turnCount:0};
}

/** Current submitted inputs own the request scope, so omit an unrelated open-file hint. */
export function planningContextForInputs(context:DialogueContext,currentInputs:boolean):DialogueContext{
 if(!currentInputs)return context;
 const {currentFile,...rest}=context;
 return rest;
}
