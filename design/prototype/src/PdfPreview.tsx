import {useEffect,useRef,useState} from 'react';
import {knowledge} from './knowledge-runtime.ts';
import {verifyProductRuntimeAssets} from './product-runtime-assets';
import {prepareOriginal,type OriginalAsset} from './original-assets';
import type {OriginalRef} from './original-ref-contract';
const EMPTY_REGIONS:number[][]=[];
export function PdfPreview({input,initialPage=1,regions=EMPTY_REGIONS,onPrepare}:{input:File|OriginalAsset|OriginalRef;initialPage?:number;regions?:number[][];onPrepare?:()=>void}){
 const [zoom,setZoom]=useState(1),[page,setPage]=useState(initialPage),[result,setResult]=useState<{image:string;pages:number}|null>(null),[error,setError]=useState('');
 const sourceRef=useRef({input,initialPage});
 const sourceChanged=sourceRef.current.input!==input||sourceRef.current.initialPage!==initialPage;
 const activePage=sourceChanged?initialPage:page;
 useEffect(()=>{if(sourceChanged){sourceRef.current={input,initialPage};setPage(initialPage);setZoom(1);}},[input,initialPage,sourceChanged]);
 useEffect(()=>{const controller=new AbortController();setResult(null);setError('');void(async()=>{const asset=input instanceof File?await prepareOriginal(input):'data' in input?input:await knowledge.original(input);await verifyProductRuntimeAssets('pdf',{signal:controller.signal});if(controller.signal.aborted)return;const {renderPdfPage}=await import('./pdf-engine');const value=await renderPdfPage(asset,activePage,activePage===initialPage?regions:[],controller.signal);if(!controller.signal.aborted)setResult(value);})().catch(e=>{if(!controller.signal.aborted)setError(e.message);});return()=>controller.abort();},[input,activePage,initialPage,regions]);
 return <div className="pdf-preview"><div className="source-revision">Page {activePage}{result?' / '+result.pages:''}</div><div className="action-row"><button className="quiet-button" disabled={!result||activePage<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><button className="quiet-button" disabled={!result||activePage>=result.pages} onClick={()=>setPage(p=>p+1)}>Next</button><button className="quiet-button" disabled={!result} onClick={()=>setZoom(z=>z===1?2:1)}>{zoom===1?'Zoom in':'Fit page'}</button></div>{error?<div><div role="alert">{error}</div>{onPrepare&&error.startsWith('Runtime not prepared')&&<button className="quiet-button" onClick={onPrepare}>PDF settings</button>}</div>:result?<div className="pdf-page-scroll"><img style={{width:zoom*100+'%'}} src={result.image} alt={'PDF page '+activePage}/></div>:<div role="status">Reading PDF</div>}</div>;
}
