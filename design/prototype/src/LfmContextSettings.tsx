import {PINNED_LFM3_CONTEXTS,LFM3_REUSE_LIMIT} from '../../../dist/local-engines.js';
type Props={value:number;disabled?:boolean;onChange:(value:number)=>void};
const choices:readonly number[]=PINNED_LFM3_CONTEXTS;
const label=(value:number)=>`${value/1024}K`;

/** Keep high-memory context guidance visible even while the detailed controls are collapsed. */
export function LfmContextNotice({value,disabled=false,onChange}:Props){
 if(value<65536)return null;
 return <div className="model-context-notice" role="note" aria-label={`${label(value)} context may need more memory`}>
  <span>{value>=262144?'256K is the model maximum, not a phone recommendation.':'High memory use · phones: try 16K.'}</span>
  <button type="button" className="quiet-button" disabled={disabled||value===16384} onClick={()=>onChange(16384)}>Use 16K</button>
 </div>;
}

export function LfmContextSettings({value,disabled=false,onChange}:Props){
 return <section aria-label="LFM3 context window">
  <h3 className="model-action-label">Context window</h3>
  <div className="appearance-options" role="group" aria-label="LFM3 context window">
   {choices.map(size=><button key={size} type="button" aria-pressed={value===size} disabled={disabled} onClick={()=>onChange(size)}>{label(size)}</button>)}
  </div>
  <div className="source-revision" role="status">{value>LFM3_REUSE_LIMIT
   ?'Prompt reuse is off at '+label(value)+'. Each reply processes the full input again. Choose '+label(LFM3_REUSE_LIMIT)+' for faster follow-ups when your input fits.'
   :'Matching parts of earlier prompts can be reused for faster follow-ups.'}</div>
  <div className="source-revision">Higher context uses more memory. On phones, start with 8K or 16K. 256K is the model maximum, not a recommended phone setting; it can make loading much slower or fail.</div>
  {value>=131072&&<div className="source-revision" role="note">Large context selected · try 8K first if model loading is slow.</div>}
 </section>;
}
