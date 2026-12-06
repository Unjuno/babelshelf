export class ConflictingSourceValuesError extends Error {
 readonly sourceIndices:number[];
 constructor(sourceIndices:number[]){super('Conflicting source values · describe the disagreement');this.name='ConflictingSourceValuesError';this.sourceIndices=sourceIndices;}
}
/** Reject an obvious type mismatch without claiming to verify semantic entailment. */
export function checkAnswerConsistency(question:string,answer:string,sourceEvidence:readonly {quote?:string;noteId?:string;title?:string}[]=[],selectedEvidence:readonly {quote?:string;noteId?:string;title?:string}[]=sourceEvidence){
 const q=question.normalize('NFKC'),a=answer.normalize('NFKC').trim();
 // Respect a small set of explicit "leave this out" instructions. This is a
 // lexical scope guard, not a general-purpose interpretation of user intent.
 const placeTerm='(?:集合場所|待ち合わせ場所|会場|場所|meeting\\s+(?:place|location|venue)|location|place|venue|address)';
 const exclusionTerm="(?:含めない|書かない|省(?:いて|く)|除外|触れない|不要|いらない|do\\s+not\\s+include|don't\\s+include|omit|exclud(?:e|ing)|leave\\s+out|skip|not\\s+include)";
 const negatedEnglishExclusion="(?:do\\s+not|don't|does\\s+not|doesn't|never)(?:\\s+want)?\\s+(?:to\\s+)?(?:exclude|omit|leave\\s+out|skip)";
 const negatedJapaneseExclusion='(?:除外|省略|省(?:く|いて|か)|抜(?:く|いて|か))(?:する)?(?:必要(?:は|が)?(?:ありません|ない)|しない(?:でください)?|しません|ないでください|ず)';
 const nonExclusion=new RegExp(`${negatedEnglishExclusion}.{0,24}${placeTerm}|${placeTerm}.{0,16}${negatedJapaneseExclusion}`,'giu');
 const exclusionPrompt=q.replace(nonExclusion,' ');
 const excludedMeetingPlace=new RegExp(`${placeTerm}.{0,24}${exclusionTerm}|${exclusionTerm}.{0,24}${placeTerm}`,'iu').test(exclusionPrompt);
 if(excludedMeetingPlace){
  const placeLabels=new RegExp(placeTerm,'iu');
  if(placeLabels.test(a))throw Error('Answer includes an explicitly excluded detail · try again');
  const sourceRowsForPlace=(sourceEvidence??[]).filter(item=>typeof item?.quote==='string').map(item=>item.quote!.normalize('NFKC'));
  const placeValues=sourceRowsForPlace.flatMap(source=>{
   const values:string[]=[];
   const patterns=[/(?:集合場所|待ち合わせ場所|会場|住所|場所)\s*(?:は|が|:|：)\s*([^。.!！?？,，;；\n]{1,48})/gu,/(?:meeting\s+(?:place|location|venue)|location|place|venue|address)\s*(?:(?:is|was)\s+|[:：])\s*([^.!?;\n]{1,48})/giu];
   for(const pattern of patterns)for(const match of source.matchAll(pattern))if(match[1])values.push(match[1].trim().replace(/(?:です|でした|となります|になります)[。.!！?？]?$/u,'').trim());
   return values;
  }).filter(value=>value.length>1);
  const normalizedAnswer=a.toLocaleLowerCase().replace(/[「」『』“”"'’]/gu,'');
  if(placeValues.some(value=>normalizedAnswer.includes(value.toLocaleLowerCase().replace(/[「」『』“”"'’]/gu,''))))throw Error('Answer includes an explicitly excluded detail · try again');
 }
 // This is a narrow contradiction guard, not general semantic entailment. A
 // live model run compared two locations even though neither excerpt contained
 // a distance or a proximity relation. Permit the claim only when the source
 // states that comparison, or contains two comparable measured distances.
 const sourceRows=(sourceEvidence??[]).filter(item=>typeof item?.quote==='string').map(item=>({...item,quote:item.quote!.normalize('NFKC')}));
 const evidence=sourceRows.map(item=>item.quote!);
 // When a user asks for an exact identifier, validate code-like values against
 // the cited excerpts. A citation alone does not make a one-character-mutated
 // ID correct. This narrow lexical check is not general claim entailment.
 if(/\b(?:identifier|code|serial(?:\s+number)?|reference\s+(?:number|code)|tracking\s+(?:number|code)|(?:record\s+)?id)\b|(?:識別子|コード|管理番号|追跡番号|参照番号)/iu.test(q)){
  const identifiers=(text:string)=>[...text.matchAll(/\b(?=[A-Z0-9-]*[A-Z])(?=[A-Z0-9-]*\d)[A-Z0-9]+(?:-[A-Z0-9]+)+\b/gu)].map(match=>match[0]);
  const sourceIdentifiers=new Set(sourceRows.flatMap(row=>identifiers(row.quote)));
  if(sourceIdentifiers.size===1){
   const [expected]=sourceIdentifiers;
   if(!a.includes(expected)||identifiers(a).some(identifier=>!sourceIdentifiers.has(identifier)&&!q.includes(identifier)))throw Error('Answer does not preserve the exact source identifier · try again');
  }
 }
 // Narrowly detect conflicting one-token values for the exact same named
 // field in different cited records. This does not establish general semantic
 // consistency; ambiguous prose and differing field names are left alone.
 const assignments=new Map<string,Map<string,Set<string>>>();
 const assignment=(quote:string)=>quote.normalize('NFKC').trim().match(/^(?:the\s+)?([\p{L}\p{N}][\p{L}\p{N} '-]{2,90}?)\s+(is|was)\s+([\p{L}\p{N}_-]{2,64})[.!]?$/iu);
 for(const [index,row] of selectedEvidence.entries()){
  if(typeof row.quote!=='string')continue;
  const match=assignment(row.quote);
  if(!match)continue;
  const subject=match[1].toLocaleLowerCase().replace(/\s+/gu,' '),value=match[3].toLocaleLowerCase(),fieldKey=subject+'\u0000'+match[2].toLocaleLowerCase();
  const meaningful=subject.split(' ').filter(word=>word.length>2&&!['the','for','this','that','and'].includes(word));
  const question=q.toLocaleLowerCase();
  // When the user asks only for a field (for example, “secret word?”),
  // retain conflicting records that agree on the full qualified field. Do
  // not match a question specifying another qualifier to this shorter head.
  const head=subject.split(/\s+for\s+/u)[0],headWords=head.split(' ').filter(word=>word.length>2);
  const genericHead=head!==subject&&headWords.length>=2&&new RegExp(`(?<![\\p{L}\\p{N}_-])${head.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/gu,'\\s+')}(?=\\s*[?？.!]|\\s*$)`,'u').test(question);
  const qualifier=head!==subject?subject.slice(head.length+5):'';
  const headPattern=head.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/gu,'\\s+');
  const otherQualifier=!!qualifier&&new RegExp(`(?<![\\p{L}\\p{N}_-])${headPattern}\\s+for\\s+`,'u').test(question)&&!question.includes(qualifier);
  const fullMatch=meaningful.every(word=>question.includes(word))&&!otherQualifier;
  if(meaningful.length===0||!fullMatch&&!genericHead)continue;
  const values=assignments.get(fieldKey)??new Map<string,Set<string>>(),owners=values.get(value)??new Set<string>();
  owners.add(row.noteId??`source-${index}`);values.set(value,owners);assignments.set(fieldKey,values);
 }
 for(const [fieldKey,values] of assignments){
  if(values.size<2||new Set([...values.values()].flatMap(owners=>[...owners])).size<2)continue;
  const normalized=a.toLocaleLowerCase();
  const mentionsAll=[...values.keys()].every(value=>new RegExp(`(?<![\\p{L}\\p{N}_-])${value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![\\p{L}\\p{N}_-])`,'u').test(normalized));
  const citesAll=[...values.entries()].every(([value,owners])=>selectedEvidence.some(selected=>{
   if(typeof selected.quote!=='string')return false;
   const quote=selected.quote.normalize('NFKC').trim(),match=assignment(quote);
   if(!match||(match[1].toLocaleLowerCase().replace(/\s+/gu,' ')+'\u0000'+match[2].toLocaleLowerCase())!==fieldKey||match[3].toLocaleLowerCase()!==value||selected.noteId&&!owners.has(selected.noteId))return false;
   return sourceRows.some(cited=>cited.noteId===selected.noteId&&cited.quote!.trim()===quote);
  }));
  const acknowledges=/(?:\b(?:conflict|contradict|disagree|different|inconsistent|differ)\w*\b|矛盾|食い違|異な)/iu.test(a);
  if(!mentionsAll||!citesAll||!acknowledges){
   const sourceIndices=selectedEvidence.flatMap((row,index)=>{const match=typeof row.quote==='string'?assignment(row.quote):null;return match&&(match[1].toLocaleLowerCase().replace(/\s+/gu,' ')+'\u0000'+match[2].toLocaleLowerCase())===fieldKey&&values.has(match[3].toLocaleLowerCase())?[index]:[];});
   throw new ConflictingSourceValuesError(sourceIndices);
  }
 }
 // Exact citation spans prove where text came from, not that a numeric answer
 // copied the cited value correctly. Guard the narrow, explicit liquid-volume
 // case where both question and answer identify the quantity and unit.
 const volumeQuestion=/(?:\bhow\s+(?:much|many)\b.{0,80}\b(?:water|liquid|lit(?:er|re)s?|millilit(?:er|re)s?|ml)\b|\b(?:water|liquid)\s+(?:amount|volumes?|quantit(?:y|ies))\b|\b(?:compar(?:e|ison))\b.{0,60}\b(?:water|liquid)\s+volumes?\b|水量|水の量|水の備蓄量|水量.{0,16}(?:比較|比べ)|水の量.{0,16}(?:比較|比べ)|(?:水|飲料水|備蓄水).{0,24}(?:何\s*(?:リットル|リッター|ミリリットル|ml|l)|どれくらい|どのくらい|量)|何\s*(?:リットル|リッター|ミリリットル|ml|l).{0,12}(?:水|飲料水|備蓄水))/iu.test(q);
 const volumeMeasures=(text:string,preferWaterEvidence=false)=>{
  const parseJapanese=(raw:string)=>{
   if(!/[十百千万零〇一二三四五六七八九]/u.test(raw))return Number(raw.replace(/,/gu,''));
   const digit:Record<string,number>={零:0,〇:0,一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};let total=0,section=0,current=0;
   for(const char of raw){if(char in digit){current=digit[char];continue;}const unit=char==='十'?10:char==='百'?100:char==='千'?1000:char==='万'?10000:0;if(!unit)continue;if(unit===10000){section=(section+current||1)*unit;total+=section;section=0;current=0;}else section+=(current||1)*unit,current=0;}
   return total+section+current;
  };
  const parseArabic=(raw:string)=>{
   const comma=raw.lastIndexOf(',');
   // A one- or two-digit comma suffix is an unambiguous decimal-comma form
   // for the supported measurements. Three digits remain grouped thousands
   // (1,234), since that form cannot be distinguished lexically from 1.234.
   if(comma>=0&&!raw.includes('.')&&raw.length-comma-1<=2)return Number(`${raw.slice(0,comma).replace(/,/gu,'')}.${raw.slice(comma+1)}`);
   return Number(raw.replace(/,/gu,''));
  };
  const values:{value:number;start:number;end:number}[]=[];
  const pattern=/((?:[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+,[0-9]{1,2}|[零〇一二三四五六七八九十百千万]+))\s*(millilit(?:er|re)s?|ml|lit(?:er|re)s?|l|ミリリットル|リットル|リッター|ℓ)(?![A-Za-z])/giu;
  const matches=[...text.matchAll(pattern)].flatMap(match=>{
   const amount=/[0-9]/u.test(match[1])?parseArabic(match[1]):parseJapanese(match[1]),unit=match[2].toLocaleLowerCase();
   if(!Number.isFinite(amount)||amount<0||match.index===undefined)return[];
   return[{value:/^(?:ml|millilit|ミリ)/u.test(unit)?amount/1000:amount,start:match.index,end:match.index+match[0].length}];
  });
  if(!preferWaterEvidence)return matches;
  // A citation can contain several liquid quantities. Prefer a measurement
  // whose nearest explicit substance is water over a nearby fuel/oil amount.
  const waterTerms=[...text.matchAll(/\b(?:water|liquid)\b|水|飲料水|備蓄水/giu)].flatMap(match=>match.index===undefined?[]:[{start:match.index,end:match.index+match[0].length}]);
  const otherLiquidTerms=[...text.matchAll(/\b(?:fuel|gasoline|petrol|diesel|kerosene|oil)\b|燃料|燃油|ガソリン|軽油|灯油|重油|油/giu)].flatMap(match=>match.index===undefined?[]:[{start:match.index,end:match.index+match[0].length}]);
  if(!waterTerms.length&&!otherLiquidTerms.length)return matches;
  const distance=(a:{start:number;end:number},b:{start:number;end:number})=>a.end<b.start?b.start-a.end:b.end<a.start?a.start-b.end:0;
  return matches.filter(measure=>{
   const nearestWater=Math.min(Infinity,...waterTerms.map(term=>distance(measure,term)));
   const nearestOther=Math.min(Infinity,...otherLiquidTerms.map(term=>distance(measure,term)));
   if(!waterTerms.length)return false;
   return nearestWater<=nearestOther;
  });
 };
 const hasMeasuredWaterEvidence=sourceRows.some(source=>volumeMeasures(source.quote!,true).length>0);
 const comparisonQuestion=/(?:\bcompar(?:e|ison)\b|比較|比べ|比べて)/iu.test(q);
 if(volumeQuestion||comparisonQuestion&&hasMeasuredWaterEvidence){
  const titleCandidates=new Map<string,{noteId:string;title:string;values:number[]}[]>();
  for(const source of sourceRows){
   if(!source.noteId||!source.title?.trim())continue;
   const title=source.title.normalize('NFKC').trim(),key=title.toLocaleLowerCase();
   const candidates=titleCandidates.get(key)??[];
   let candidate=candidates.find(item=>item.noteId===source.noteId);
   if(!candidate){candidate={noteId:source.noteId,title,values:[]};candidates.push(candidate);titleCandidates.set(key,candidates);}
   candidate.values.push(...volumeMeasures(source.quote!,true).map(item=>item.value));
  }
  const titleSpans=(text:string)=>{
   const matches=[...titleCandidates.entries()].flatMap(([key,candidates])=>{
    const title=candidates[0].title,escaped=title.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
    const expression=new RegExp(escaped,'giu'),candidate=candidates.length===1?candidates[0]:undefined;
    return [...text.matchAll(expression)].flatMap(match=>match.index===undefined?[]:[{start:match.index,end:match.index+match[0].length,key,candidate}]);
   });
   // If one title is a substring of another, retain the longest matching title
   // at that location. Keeping the short match would make the source binding
   // ambiguous (for example, “Alpha” inside “Alphabet reserve”).
   return matches.filter(span=>!matches.some(other=>other!==span&&other.start<=span.start&&other.end>=span.end&&other.end-other.start>span.end-span.start)).sort((left,right)=>left.start-right.start||right.end-left.end);
  };
  // When the user names exactly one cited note, compare against that note's
  // measurements. A matching number in another cited note must not mask a
  // value accidentally assigned to the requested note. Multiple named notes
  // intentionally keep the general comparison behavior below.
  const normalizedQuestion=q.toLocaleLowerCase();
  const namedNoteIds=new Set(titleSpans(normalizedQuestion).flatMap(span=>span.candidate?[span.candidate.noteId]:[]));
  const quantitySources=namedNoteIds.size===1?sourceRows.filter(item=>item.noteId&&namedNoteIds.has(item.noteId)):sourceRows;
  const citedVolumes=quantitySources.flatMap(item=>volumeMeasures(item.quote!,true)),answerMeasures=volumeMeasures(a),answerVolumes=answerMeasures.map(item=>item.value);
  const sameVolume=(value:number,cited:number)=>Math.abs(value-cited)<=Math.max(1e-9,Math.abs(cited)*1e-9);
  if(evidence.length&&answerVolumes.some(value=>!citedVolumes.some(cited=>sameVolume(value,cited.value))))throw Error('Answer quantity conflicts with cited quantity · try again');
  // For comparisons, an exact cited title in the answer can bind a quantity
  // even when the user refers to the files generically. The prompt may name
  // only one source for a direct question; title candidates still include all
  // citations so conflicting values from another note cannot mask its value.
  // The generated answer may introduce exact titles while comparing files
  // that the user referred to generically, so bind against all cited titles,
  // not only titles repeated in the question.
  const answerClauses=(text:string)=>{
   const protectedTitles=titleSpans(text),clauses:string[]=[];let start=0;
   for(const match of text.matchAll(/[,，.!?。！？;；、\n]/gu)){
    if(match.index===undefined)continue;
    const index=match.index,separator=match[0],insideTitle=protectedTitles.some(span=>span.start<=index&&index<span.end),numericSeparator=(separator===','||separator==='，'||separator==='.')&&/\d/u.test(text[index-1]??'')&&/\d/u.test(text[index+1]??'');
    if(insideTitle||numericSeparator)continue;
    clauses.push(text.slice(start,index));start=index+separator.length;
   }
   clauses.push(text.slice(start));return clauses.map(value=>value.trim()).filter(Boolean);
  };
  const sentenceMatches=answerClauses(a).map(text=>({text,start:0}));
  // A comparison that lists multiple distinct source values without naming
  // which note each value belongs to is not verifiably ordered. Ask the model
  // to label the values instead of silently accepting a potentially swapped
  // comparison merely because both numbers occur somewhere in the citations.
  const distinctNamedVolumes=new Set([...titleCandidates.values()].flatMap(candidates=>candidates.length===1&&new Set(candidates[0].values).size===1?candidates[0].values:[]));
  if(comparisonQuestion&&titleCandidates.size>1&&distinctNamedVolumes.size>1&&new Set(answerVolumes).size>1){
   const boundVolumes:number[]=[];
   for(const clause of sentenceMatches.map(sentence=>sentence.text)){
    const spans=titleSpans(clause),measures=volumeMeasures(clause);
     if(!measures.length||!spans.length)continue;
     if(spans.length===1){
      const candidate=spans[0].candidate;
      if(!candidate)throw Error('Comparison values are not bound to their source notes · try again');
      const uniqueValue=[...new Set(candidate.values)];
      if(uniqueValue.length!==1||measures.some(measure=>!sameVolume(measure.value,uniqueValue[0])))throw Error('Answer quantity conflicts with cited quantity · try again');
      boundVolumes.push(...measures.map(measure=>measure.value));
      continue;
     }
     // A mixed-title clause may contain more than one independently labelled
     // value. Bind only values in the text after one title and before the next;
     // if a segment has duplicate source values or no unique source identity,
     // fail closed rather than letting a correctly labelled clause elsewhere
     // mask a contradictory value here.
     const assigned=new Set<typeof measures[number]>();
     for(let index=0;index<spans.length;index++){
      const span=spans[index],candidate=span.candidate,end=spans[index+1]?.start??clause.length;
      const segmentMeasures=measures.filter(measure=>measure.start>=span.end&&measure.end<=end);
      if(!segmentMeasures.length)continue;
      if(!candidate)throw Error('Comparison values are not bound to their source notes · try again');
      const uniqueValue=[...new Set(candidate.values)];
      if(uniqueValue.length!==1||segmentMeasures.some(measure=>!sameVolume(measure.value,uniqueValue[0])))throw Error('Answer quantity conflicts with cited quantity · try again');
      for(const measure of segmentMeasures)assigned.add(measure);
      boundVolumes.push(...segmentMeasures.map(measure=>measure.value));
     }
     if(assigned.size!==measures.length)throw Error('Comparison values are not bound to their source notes · try again');
   }
   // Retrieval may include additional notes. Require bindings for the values
   // actually stated, not an exhaustive summary of every retrieved source.
   if(answerVolumes.some(value=>!boundVolumes.some(bound=>sameVolume(value,bound))))throw Error('Comparison values are not bound to their source notes · try again');
  }
  for(const sentence of sentenceMatches){
   const spans=titleSpans(sentence.text),measures=volumeMeasures(sentence.text);
   const [first,second]=spans;
   // Exact cited titles can also anchor a non-numeric comparative claim. Only
   // enforce it when both notes have one unambiguous cited water volume and the
   // answer uses a small, explicit comparison form. General paraphrases remain
   // outside this lexical check.
   if(spans.length===2&&first.candidate&&second.candidate&&first.candidate.noteId!==second.candidate.noteId){
    const uniqueVolume=(candidate:NonNullable<typeof first.candidate>)=>{
     const values=[...new Set(candidate.values)];
     return values.length===1?values[0]:undefined;
    };
    const firstVolume=uniqueVolume(first.candidate),secondVolume=uniqueVolume(second.candidate);
    if(firstVolume!==undefined&&secondVolume!==undefined&&first.end<=second.start){
     const between=sentence.text.slice(first.end,second.start).toLocaleLowerCase();
     const english=between.match(/\b(more|greater|higher|larger|less|fewer|lower|smaller)\b.{0,36}\b(?:water|liquid|amount|volume|quantity)\b.{0,16}\bthan\b/iu);
     type VolumeRelation='gt'|'lt'|'ge'|'le';
     let assertedRelation:VolumeRelation|undefined;
     if(english){
      const saysMore=/^(?:more|greater|higher|larger)$/iu.test(english[1]);
      const negated=/(?:\b(?:do|does|did|is|are|was|were|has|have|had)\s+not\b|\bnot\b|\bnever\b|n't)/iu.test(between.slice(0,english.index));
      assertedRelation=saysMore?(negated?'le':'gt'):(negated?'ge':'lt');
     }else{
      const afterSecond=sentence.text.slice(second.end);
      const firstThenSecond=/の方が\s*$/u.test(between)&&/^より/u.test(afterSecond);
      const secondThenFirst=/より.{0,32}の方が\s*$/u.test(between);
      const endsGreater=/(?:多い|多く|上回る|大きい)/u.test(afterSecond);
      const endsLess=/(?:少ない|少なく|下回る|小さい)/u.test(afterSecond);
      const negated=/(?:わけではありません|わけではない|ではありません|ではない|くありません|くない(?:です)?)/u.test(afterSecond);
      if((endsGreater||endsLess)&&(firstThenSecond||secondThenFirst)){
       const saysFirstGreater=endsGreater===firstThenSecond;
       assertedRelation=saysFirstGreater?(negated?'le':'gt'):(negated?'ge':'lt');
      }
     }
     if(assertedRelation!==undefined){
      const equal=sameVolume(firstVolume,secondVolume),actualFirstGreater=firstVolume>secondVolume&&!equal,actualFirstLess=firstVolume<secondVolume&&!equal;
      const matches=assertedRelation==='gt'?actualFirstGreater:assertedRelation==='lt'?actualFirstLess:assertedRelation==='ge'?actualFirstGreater||equal:actualFirstLess||equal;
      if(!matches)throw Error('Answer quantity comparison conflicts with cited quantities · try again');
     }
    }
   }
   // Multiple titles in one clause need a stronger parser than nearest-word
   // distance: the next title can be closer to a value that belongs to the
   // previous one. Prose commas delimit clauses above, while grouped numeric
   // commas remain intact. Bind only one unambiguous cited title per clause.
   if(spans.length!==1||!spans[0].candidate)continue;
   for(const measure of measures){
    const {candidate}=spans[0];
    if(candidate.values.length&&!candidate.values.some(value=>sameVolume(measure.value,value)))throw Error('Answer quantity conflicts with cited quantity · try again');
   }
  }
 }
 const placeKey=(value:string)=>value.normalize('NFKC').replace(/^[\s,，、:：]+|[\s,，、:：]+$/gu,'').replace(/\s+/gu,' ').toLocaleLowerCase();
 const distancePattern='((?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\\.[0-9]+)?|[0-9]+,[0-9]+)\\s*(km|kilomet(?:er|re)s?|mi|miles?|meters?|metres?|m|キロメートル|キロ|メートル)(?![A-Za-z])';
 const distanceInMeters=(amount:string,unit:string)=>{
  const numeric=/^[0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]+)?$/u.test(amount)?amount.replace(/,/gu,''):amount.replace(',','.');
  const value=Number(numeric),normalized=unit.toLocaleLowerCase();
  if(!Number.isFinite(value)||value<=0)return null;
  if(/^(?:km|kilomet|キロ)/u.test(normalized))return value*1000;
  if(/^(?:mi|mile)/u.test(normalized))return value*1609.344;
  return value;
 };
 const measuredPlaces=(text:string)=>{
  const found:{name:string;meters:number}[]=[];
  const add=(name:string,amount:string,unit:string)=>{
   const meters=distanceInMeters(amount,unit),normalized=placeKey(name);
   if(meters!==null&&normalized.length>1)found.push({name:normalized,meters});
  };
  // Only bind distances that are explicitly attached to a named place. A
  // pair of numbers somewhere in the citations is not comparison evidence.
  // Preserve commas between digits because they can be thousands separators
  // (for example, "1,234 km"). Commas used as prose separators still split
  // clauses; the distance parser then distinguishes grouped and decimal forms.
  for(const clause of text.split(/(?<!\d)[,，]|[,，](?!\d)|[;；、。\n]|\band\b/giu)){
   const japanese=new RegExp(`([\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{N}A-Za-z・ー]{2,40}?)(?:まで|は|が|から)\\s*(?:約|およそ)?${distancePattern}`,'giu');
   for(const match of clause.matchAll(japanese))add(match[1],match[2],match[3]);
   const english=new RegExp(`([\\p{L}\\p{N}][\\p{L}\\p{N}'’ -]{1,48}?)\\s+(?:is\\s+)?(?:about\\s+)?${distancePattern}`,'giu');
   for(const match of clause.matchAll(english))add(match[1].replace(/\\s+is$/iu,''),match[2],match[3]);
   const afterUnit=new RegExp(`${distancePattern}\\s+(?:from|to)\\s+([\\p{L}\\p{N}][\\p{L}\\p{N}'’ -]{1,48})`,'giu');
   for(const match of clause.matchAll(afterUnit))add(match[3],match[1],match[2]);
  }
  return found;
 };
 const comparisonPlaces=(sentence:string)=>{
  const places:string[]=[];
   for(const match of sentence.matchAll(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}A-Za-z・ー]{2,32}?)の方が([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}A-Za-z・ー]{2,32}?)より(?:(?:ずっと|もっと)\s*)?近/gu))places.push(match[1],match[2]);
   for(const match of sentence.matchAll(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}A-Za-z・ー]{2,32}?)より([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}A-Za-z・ー]{2,32}?)の方が(?:(?:ずっと|もっと)\s*)?近/gu))places.push(match[2],match[1]);
   if(places.length)return [...new Set(places.map(value=>value.normalize('NFKC').replace(/[\s。.!！?？,，、:：]/gu,'').toLocaleLowerCase()).filter(value=>value.length>1))];
  for(const match of sentence.matchAll(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}A-Za-z・ー]{2,32}?)(?:の方が|のほうが)(?:(?:ずっと|もっと)\s*)?近/gu))places.push(match[1]);
  for(const match of sentence.matchAll(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}A-Za-z・ー]{2,32}?)より(?:(?:ずっと|もっと)\s*)?近/gu))places.push(match[1]);
  for(const match of sentence.matchAll(/([\p{L}\p{N}][\p{L}\p{N}'’ -]{1,40}?)\s+(?:is\s+)?(?:closer|nearer|nearest)\s+than\s+([\p{L}\p{N}][\p{L}\p{N}'’ -]{1,40})/giu))places.push(match[1].replace(/\s+is$/iu,''),match[2]);
  for(const match of sentence.matchAll(/([\p{L}\p{N}][\p{L}\p{N}'’ -]{1,40}?)\s+(?:is\s+)?(?:closer|nearer|nearest)\b/giu))places.push(match[1].replace(/\s+is$/iu,''));
  return [...new Set(places.map(placeKey).filter(value=>value.length>1))];
 };
 const normalizeClaim=(value:string)=>value.normalize('NFKC').replace(/[\s。.!！?？,，、:：]/gu,'').toLocaleLowerCase();
 const comparativeLocationSentences=a.split(/[。.!！?？\n]+/u).map(value=>value.trim()).filter(Boolean).filter(value=>/(?:の方が|のほうが|より)\s*(?:ずっと|もっと)?近(?:い|く|かった|いです|かったです)|\b(?:closer|nearer|nearest)\b/iu.test(value));
 for(const sentence of comparativeLocationSentences){
  const claims=sentence.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}A-Za-z・ー]{1,28}(?:の方が|のほうが|より)(?:ずっと|もっと)?近(?:い|く|かった|いです|かったです)?/gu)??[];
  const englishClaims=sentence.match(/\b[\p{L}\p{N}][\p{L}\p{N}'’ -]{0,32}\b(?:closer|nearer|nearest)\b(?:\s+than\s+[\p{L}\p{N}][\p{L}\p{N}'’ -]{0,32})?/giu)??[];
  if(!claims.length&&!englishClaims.length)continue;
  const uncertainty=/(?:どちら|どっち|どの場所|どの地点).{0,24}近.{0,60}(?:分から|わから|判断でき|特定でき|記載.{0,6}(?:ない|ありません)|書かれて.{0,6}(?:ない|いません)|不明|cannot determine|can't determine|unable to determine|not stated|no distance)/iu.test(sentence);
  if(uncertainty)continue;
  const negated=/(?:\b(?:not|never)\s+(?:closer|nearer|nearest)\b|\b(?:isn't|aren't|wasn't|weren't)\s+(?:closer|nearer|nearest)\b|\bno\s+(?:closer|nearer)\s+than\b|近(?:く|い)(?:は|が)?(?:ありませんでした|ありません|なかったです|なかった|ないです|ない))/iu.test(sentence);
  const operandSentence=sentence.replace(/\b(?:is|are|was|were)\s+not\s+(?=(?:closer|nearer|nearest)\b)/giu,'').replace(/\b(?:isn't|aren't|wasn't|weren't)\s+(?=(?:closer|nearer|nearest)\b)/giu,'').replace(/\bno\s+(?=(?:closer|nearer)\s+than\b)/giu,'');
  const operands=comparisonPlaces(operandSentence);
   const assertedLeftIsCloser=!negated;
   const samePlace=(left:string,right:string)=>placeKey(left)===placeKey(right);
   const sourceRelation=(sourceSentence:string)=>{
    const sourceNegated=/(?:\b(?:not|never)\s+(?:closer|nearer|nearest)\b|\b(?:isn't|aren't|wasn't|weren't)\s+(?:closer|nearer|nearest)\b|\bno\s+(?:closer|nearer)\s+than\b|近(?:く|い)(?:は|が)?(?:ありませんでした|ありません|なかったです|なかった|ないです|ない))/iu.test(sourceSentence);
    const sourceOperandSentence=sourceSentence.replace(/\b(?:is|are|was|were)\s+not\s+(?=(?:closer|nearer|nearest)\b)/giu,'').replace(/\b(?:isn't|aren't|wasn't|weren't)\s+(?=(?:closer|nearer|nearest)\b)/giu,'').replace(/\bno\s+(?=(?:closer|nearer)\s+than\b)/giu,'');
    const sourceOperands=comparisonPlaces(sourceOperandSentence);
    if(sourceOperands.length!==operands.length||!operands.length)return null;
    if(operands.length===1)return samePlace(sourceOperands[0],operands[0])?!sourceNegated:null;
    if(samePlace(sourceOperands[0],operands[0])&&samePlace(sourceOperands[1],operands[1]))return !sourceNegated;
    if(samePlace(sourceOperands[0],operands[1])&&samePlace(sourceOperands[1],operands[0]))return sourceNegated?null:false;
    return null;
   };
   // Direct quoted comparison evidence must name the same parsed entities.
   // Substring matching a clipped claim ("Aoba Park is closer") incorrectly
   // accepted a different full entity ("New Aoba Park").
   const supported=evidence.some(source=>source.split(/[。.!！?？\n]+/u).map(value=>value.trim()).filter(Boolean).some(sourceSentence=>sourceRelation(sourceSentence)===assertedLeftIsCloser));
   const observedRelations:boolean[]=[];
   if(operands.length>1){
    for(const source of evidence){
     for(const sourceSentence of source.split(/[。.!！?？\n]+/u).map(value=>value.trim()).filter(Boolean)){
      const relation=sourceRelation(sourceSentence);
      if(relation!==null)observedRelations.push(relation);
     }
    }
   }
   let supportedByMeasuredDistances=false;
   for(const source of evidence){
   const measurements=measuredPlaces(source),byPlace=new Map<string,number[]>();
   for(const measurement of measurements){const values=byPlace.get(measurement.name)??[];values.push(measurement.meters);byPlace.set(measurement.name,values);}
   const matching=(name:string)=>[...byPlace].find(([candidate])=>placeKey(candidate)===placeKey(name));
    const left=matching(operands[0]);if(!left||left[1].length!==1)continue;
   if(operands.length>1){
     const right=matching(operands[1]);
     if(!right||right[0]===left[0]||right[1].length!==1)continue;
     const leftIsCloser=left[1][0]<right[1][0];observedRelations.push(leftIsCloser);if(leftIsCloser===assertedLeftIsCloser)supportedByMeasuredDistances=true;
     continue;
   }
    if(negated)continue;
    if([...byPlace].filter(([name,values])=>name!==left[0]&&values.length===1).length>0&&[...byPlace].filter(([name,values])=>name!==left[0]&&values.length===1).every(([,values])=>left[1][0]<values[0]))supportedByMeasuredDistances=true;
   }
   if(observedRelations.some(relation=>relation!==assertedLeftIsCloser))throw Error('Answer contains conflicting location evidence · try again');
  if(!supported&&!supportedByMeasuredDistances)throw Error('Answer contains unsupported location comparison · try again');
 }
 const colorQuestion=/(?:何色|どんな色|何の色|what colou?r|which colou?r)/iu.test(q);
 const onlyQuantity=/^(?:(?:約|およそ)\s*)?(?:[0-9０-９.,]+|[零〇一二三四五六七八九十百千万]+)\s*(?:リットル|リッター|ミリリットル|キログラム|グラム|メートル|lit(?:er|re)s?|millilit(?:er|re)s?|kilograms?|grams?|meters?|metres?|l|ml|kg|g|m)(?:\s*です)?[。.!！\s]*$/iu.test(a);
 if(colorQuestion&&onlyQuantity)throw Error('Answer does not match question · try again');
 // A meeting-time request cannot be satisfied by returning only an unrelated
 // location or supply quantity. This check does not establish entailment.
 const meetingTime=/(?:集合時刻|集合時間|何時に集合|集合は何時)/u.test(q);
 const timeOrUncertainty=/(?:\d{1,2}\s*[:：]\s*\d{2}|[0-9一二三四五六七八九十]+\s*時|午前|午後|正午|真夜中|朝|昼|夕方|夜|日の出|日没|不明|未定|記載.{0,5}(?:ない|ありません)|書かれて.{0,5}(?:ない|いません)|見つからない)/u.test(a);
 // Recognizing a few Japanese time phrases is not a language-independent
 // completeness check. Reject only an explicitly recognized non-time answer;
 // an English/multilingual statement of missing evidence is not a mismatch.
 const statements=a.split(/[。.!！\n]+/u).map(text=>text.trim()).filter(Boolean);
 const onlyOtherFacts=statements.length>0&&statements.every(text=>/^(?:集合場所|飲料水|水の量|備蓄量)\s*(?:は|:|：)/u.test(text));
 if(meetingTime&&!timeOrUncertainty&&(onlyQuantity||onlyOtherFacts))throw Error('Answer does not match question · try again');
 // Exact substring validation proves provenance, not relevance. For explicit
 // quote requests in English or Japanese, bind the answer to a relevant source
 // sentence; Japanese topic hints use small character n-grams after removing
 // common request words because this browser build has no Japanese segmenter.
 const englishQuoteRequest=/\b(?:quote|copy|extract)\b/iu.test(q)&&/\b(?:file|document|pdf|text|attachment|image|audio|video)\b/iu.test(q);
 const japaneseQuoteRequest=/(?:原文|一文|文章|箇所|部分|引用文).{0,20}(?:引用|そのまま|抜き出|書き写)|(?:引用|抜き出|書き写).{0,20}(?:原文|一文|文章|箇所|部分|引用文)|(?:引用|抜き出|書き写).{0,12}(?:して|ください|ほしい|くれ|もらえ)|そのまま.{0,12}(?:引用|抜き出|書き写)/u.test(q);
 if(englishQuoteRequest||japaneseQuoteRequest){
  const ignored=new Set(['quote','copy','extract','sentence','passage','paragraph','this','that','these','those','the','from','using','only','attached','current','file','document','pdf','text','attachment','image','audio','video','that','states','state','gives','give','contains','contain','about','with','which','what','where','when','who','why','how','is','are','was','were','in','on','of','and','for','to']);
  const terms=(value:string)=>new Set((value.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).filter(word=>word.length>2&&!ignored.has(word)));
  const topics=terms(q),quoted=terms(a);
  const requestWords=/(?:この|その|あの|どの|ファイル|文書|テキスト|メモ|内容|書いてある|書かれている|書かれた|記載された|中から|について|に関する|原文|一文|文章|箇所|部分|引用文|引用|そのまま|抜き出して|抜き出す|書き写して|書き写す|してください|してほしい|教えて|ですか|でしたか|です|ます|する|して|されて|として|ある|いる|こと|もの|これ|あれ|どれ|から|まで|より|の|は|が|を|に|で|と|へ|も|や|など)/gu;
  const japaneseNgrams=(value:string)=>{
   const cleaned=value.normalize('NFKC').toLocaleLowerCase().replace(requestWords,' ');
   const grams=new Set<string>();
   for(const run of cleaned.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{N}]{2,}/gu)??[]){const chars=Array.from(run);for(let index=0;index+1<chars.length;index++)grams.add(chars.slice(index,index+2).join(''));}
   return grams;
  };
  const japaneseTopicGrams=japaneseNgrams(q);
  const hasTopic=(value:string)=>[...terms(value)].some(word=>topics.has(word))||[...japaneseNgrams(value)].some(gram=>japaneseTopicGrams.has(gram));
  if((topics.size||japaneseTopicGrams.size)&&!hasTopic(answer))throw Error('Quoted answer does not match question · try again');
  const normalize=(value:string)=>value.normalize('NFKC').replace(/[“”„]/gu,'"').replace(/[‘’]/gu,"'").replace(/\s+/gu,' ').trim().toLocaleLowerCase();
  const response=normalize(answer),relevant=(sourceEvidence??[]).flatMap(item=>typeof item?.quote==='string'?item.quote.split(/\r?\n+/u).flatMap(line=>line.match(/[^.!?。！？]+[.!?。！？]?/gu)??[]):[]).map(sentence=>sentence.trim()).filter(sentence=>sentence&&hasTopic(sentence));
  // A quote request must reproduce a complete matching sentence that is
  // present in the scoped evidence. Echoing the request with an unrelated
  // citation is provenance-valid text, but not an answer to the request.
  if(!relevant.length||!relevant.some(sentence=>response.includes(normalize(sentence))))throw Error('Quoted answer does not match source · try again');
 }
}
