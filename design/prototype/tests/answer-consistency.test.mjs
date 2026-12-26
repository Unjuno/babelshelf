import test from 'node:test';
import assert from 'node:assert/strict';
import {checkAnswerConsistency} from '../src/answer-consistency.ts';

test('exact identifier answers preserve the cited code',()=>{
 const evidence=[{quote:'The emergency water reserve is exactly 24 litres. Identifier: LFM3-COLD-5B1BA5D21A959B33.'}];
 const question='Read the note and tell me its exact amount and identifier.';
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'The reserve is 24 litres. Identifier: LFM3-COLD-5B1BA5D21A959B33.',evidence));
 assert.throws(()=>checkAnswerConsistency(question,'The reserve is 24 litres. Identifier: LFM3-COLD-5B1BA5D21A959B33D.',evidence),/exact source identifier/i);
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'The reserve is 24 litres. Identifier: LFM3-COLD-5B1BA5D21A959B33D.',[{quote:'There is a reserve of 24 litres.'}]));
});

test('color questions reject standalone quantities, including polite answers',()=>{
 for(const answer of ['七リットル','七リットルです。','約 7 L','7 liters.'])assert.throws(()=>checkAnswerConsistency('容器は何色ですか？',answer),/does not match/);
 for(const answer of ['青色です。','容器は青色で、水は七リットルです。','記載がありません。'])assert.doesNotThrow(()=>checkAnswerConsistency('容器は何色ですか？',answer));
 assert.doesNotThrow(()=>checkAnswerConsistency('水は何リットルですか？','七リットルです。'));
});
test('explicit meeting-time questions reject unrelated sourced excerpts while allowing stated times and uncertainty',()=>{
 const question='このファイルに書かれた集合時刻を教えて。';
 for(const answer of ['集合場所は図書館。飲料水は17リットル。','17 litres.'])assert.throws(()=>checkAnswerConsistency(question,answer),/does not match/);
 for(const answer of ['集合時刻は午前10時です。','集合時刻は明日の朝です。','集合時刻の記載はありません。','Neither note mentions a set time; no 集合時刻 is stated in either.','The meeting time is 10 am.','集合时间未注明。'])assert.doesNotThrow(()=>checkAnswerConsistency(question,answer));
 assert.doesNotThrow(()=>checkAnswerConsistency('集合時刻が書いてあるか英語で教えて。','The notes do not state a meeting time.'));
 assert.doesNotThrow(()=>checkAnswerConsistency('集合場所はどこ？','図書館です。'));
});

test('explicit liquid-volume answers cannot contradict the cited amount',()=>{
 const evidence=[{quote:'The saved reserve contains 17 litres of water.'}];
 assert.throws(()=>checkAnswerConsistency('How much water is in the saved reserve?','The reserve contains 18 litres.',evidence),/conflicts with cited quantity/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('How much water is in the saved reserve?','The reserve contains 17 L.',evidence));
 assert.doesNotThrow(()=>checkAnswerConsistency('How much water is in the saved reserve?','The reserve contains 17000 ml.',evidence));
 assert.throws(()=>checkAnswerConsistency('How much water is in the saved reserve?','The reserve contains 18 litres.',[{quote:'The reserve has been prepared for emergencies.'}]),/conflicts with cited quantity/i);
 const japanese=[{quote:'備蓄水は17 Lです。'}];
 assert.throws(()=>checkAnswerConsistency('備蓄水は何リットルですか？','備蓄水は18リットルです。',japanese),/conflicts with cited quantity/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('備蓄水は何リットルですか？','備蓄水は17リットルです。',japanese));
 assert.throws(()=>checkAnswerConsistency('水の備蓄量を教えて。','水は18リットルです。',japanese),/conflicts with cited quantity/i);
 const decimalComma=[{quote:'The reserve contains 1,5 litres of water.'}];
 assert.doesNotThrow(()=>checkAnswerConsistency('How much water is in the reserve?','The reserve contains 1.5 L.',decimalComma));
 assert.throws(()=>checkAnswerConsistency('How much water is in the reserve?','The reserve contains 15 L.',decimalComma),/conflicts with cited quantity/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('How much water is in the reserve?','The reserve contains 1,000 L.',[{quote:'The reserve contains 1,000 litres of water.'}]));
 assert.throws(()=>checkAnswerConsistency('How much water is in the reserve?','The reserve contains 1 L.',[{quote:'The reserve contains 1,000 litres of water.'}]),/conflicts with cited quantity/i);
 assert.throws(()=>checkAnswerConsistency('How much water is in the saved reserve?','The reserve contains 18 litres.',[{quote:'The reserve contains 17 litres of water, and the fuel can contains 18 litres of fuel.'}]),/conflicts with cited quantity/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('How much water is in the saved reserve?','The reserve contains 17 litres.',[{quote:'The reserve contains 17 litres of water, and the fuel can contains 18 litres of fuel.'}]));
});

test('a question naming one cited note checks its value against that note, not another citation',()=>{
 const evidence=[
  {noteId:'alpha',title:'Alpha reserve',quote:'Alpha reserve contains 17 litres of water.'},
  {noteId:'beta',title:'Beta reserve',quote:'Beta reserve contains 29 litres of water.'},
 ];
 assert.doesNotThrow(()=>checkAnswerConsistency('How much water is in Alpha reserve?','Alpha reserve contains 17 litres.',evidence));
 assert.throws(()=>checkAnswerConsistency('How much water is in Alpha reserve?','Alpha reserve contains 29 litres.',evidence),/conflicts with cited quantity/i);
 // A multi-source comparison remains supported when the request names both
 // notes; this guard does not infer which amount belongs to which prose label.
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare Alpha reserve and Beta reserve water volumes.','Alpha reserve contains 17 litres; Beta reserve contains 29 litres.',evidence));
});

test('named notes in a multi-source comparison keep each explicitly labelled quantity with its own source',()=>{
 const evidence=[
  {noteId:'alpha',title:'Alpha reserve',quote:'Alpha reserve contains 17 litres of water.'},
  {noteId:'beta',title:'Beta reserve',quote:'Beta reserve contains 29 litres of water.'},
 ];
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare Alpha reserve and Beta reserve water volumes.','Alpha reserve: 17 litres; Beta reserve: 29 litres.',evidence));
  assert.throws(()=>checkAnswerConsistency('Compare Alpha reserve and Beta reserve water volumes.','Alpha reserve: 29 litres; Beta reserve: 17 litres.',evidence),/conflicts with cited quantity|not bound to their source/i);
 // When the generated prose does not bind a value to a title, do not guess
 // which of the two values belongs to which note.
 assert.throws(()=>checkAnswerConsistency('Compare Alpha reserve and Beta reserve water volumes.','The amounts are 17 litres and 29 litres.',evidence),/not bound to their source/i);
 const japanese=[
  {noteId:'aoba',title:'青葉備蓄',quote:'青葉備蓄の飲料水は17リットルです。'},
  {noteId:'midorikawa',title:'緑川備蓄',quote:'緑川備蓄の飲料水は29リットルです。'},
 ];
  assert.throws(()=>checkAnswerConsistency('青葉備蓄と緑川備蓄の水量を比較してください。','青葉備蓄は29リットル、緑川備蓄は17リットルです。',japanese),/conflicts with cited quantity|not bound to their source/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('青葉備蓄と緑川備蓄の水量を比較してください。','青葉備蓄は17リットル、緑川備蓄は29リットルです。',japanese));
});

test('overlapping cited titles bind a quantity to the longer matching title',()=>{
 const evidence=[
  {noteId:'alpha',title:'Alpha',quote:'Alpha contains 17 litres of water.'},
  {noteId:'alphabet',title:'Alphabet reserve',quote:'Alphabet reserve contains 29 litres of water.'},
 ];
 const question='How much water is in Alphabet reserve?';
 assert.throws(()=>checkAnswerConsistency(question,'Alphabet reserve contains 17 litres.',evidence),/conflicts with cited quantity/i);
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'Alphabet reserve contains 29 litres.',evidence));
});

test('a comparison can bind answer quantities to cited note titles even when the prompt does not name them',()=>{
 const evidence=[
  {noteId:'alpha',title:'Alpha reserve',quote:'Alpha reserve contains 17 litres of water.'},
  {noteId:'beta',title:'Beta reserve',quote:'Beta reserve contains 29 litres of water.'},
 ];
  assert.throws(()=>checkAnswerConsistency('Compare the water volumes in the cited reserves.','Alpha reserve contains 29 litres; Beta reserve contains 17 litres.',evidence),/conflicts with cited quantity|not bound to their source/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the water volumes in the cited reserves.','Alpha reserve contains 17 litres; Beta reserve contains 29 litres.',evidence));
  assert.throws(()=>checkAnswerConsistency('Compare the water volumes in the cited reserves.','Alpha reserve contains 29 litres, while Beta reserve contains 17 litres.',evidence),/conflicts with cited quantity|not bound to their source/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the water volumes in the cited reserves.','Alpha reserve contains 17 litres, while Beta reserve contains 29 litres.',evidence));
 // Separating prose commas must not split grouped numeric values.
 const grouped=[
  {noteId:'alpha',title:'Alpha reserve',quote:'Alpha reserve contains 1,000 litres of water.'},
  {noteId:'beta',title:'Beta reserve',quote:'Beta reserve contains 2,000 litres of water.'},
 ];
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the water volumes in the cited reserves.','Alpha reserve contains 1,000 litres, while Beta reserve contains 2,000 litres.',grouped));
  assert.throws(()=>checkAnswerConsistency('Compare the water volumes in the cited reserves.','Alpha reserve contains 2,000 litres, while Beta reserve contains 1,000 litres.',grouped),/conflicts with cited quantity|not bound to their source/i);
});

test('explicit title-bound water comparisons must agree with unique cited amounts',()=>{
 const evidence=[
  {noteId:'alpha',title:'Alpha reserve',quote:'Alpha reserve contains 17 litres of water.'},
  {noteId:'beta',title:'Beta reserve',quote:'Beta reserve contains 29 litres of water.'},
 ];
 const question='Compare the water volumes in Alpha reserve and Beta reserve.';
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'Alpha reserve contains less water than Beta reserve.',evidence));
 assert.throws(()=>checkAnswerConsistency(question,'Beta reserve contains less water than Alpha reserve.',evidence),/comparison conflicts/i);
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'Beta reserve contains more water than Alpha reserve.',evidence));
 // Negated strict comparisons are non-strict: 17 <= 29 is true, while
 // 29 <= 17 is false. Equal quantities also must not be called "less".
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'Alpha reserve does not contain more water than Beta reserve.',evidence));
 assert.throws(()=>checkAnswerConsistency(question,'Beta reserve does not contain more water than Alpha reserve.',evidence),/comparison conflicts/i);
 const equal=[
  {noteId:'alpha',title:'Alpha reserve',quote:'Alpha reserve contains 17 litres of water.'},
  {noteId:'beta',title:'Beta reserve',quote:'Beta reserve contains 17 litres of water.'},
 ];
 assert.throws(()=>checkAnswerConsistency('Compare the water volumes in Alpha reserve and Beta reserve.','Alpha reserve contains less water than Beta reserve.',equal),/comparison conflicts/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the water volumes in Alpha reserve and Beta reserve.','Alpha reserve does not contain more water than Beta reserve.',equal));
 const japanese=[
  {noteId:'aoba',title:'青葉備蓄',quote:'青葉備蓄の飲料水は17リットルです。'},
  {noteId:'midorikawa',title:'緑川備蓄',quote:'緑川備蓄の飲料水は29リットルです。'},
 ];
 assert.doesNotThrow(()=>checkAnswerConsistency('青葉備蓄と緑川備蓄の水量を比較してください。','緑川備蓄の方が青葉備蓄より多いです。',japanese));
 assert.throws(()=>checkAnswerConsistency('青葉備蓄と緑川備蓄の水量を比較してください。','青葉備蓄の方が緑川備蓄より多いです。',japanese),/comparison conflicts/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('青葉備蓄と緑川備蓄の水量を比較してください。','緑川備蓄より青葉備蓄の方が少ないです。',japanese));
 assert.doesNotThrow(()=>checkAnswerConsistency('青葉備蓄と緑川備蓄の水量を比較してください。','青葉備蓄の方が緑川備蓄より水が多いわけではありません。',japanese));
 assert.throws(()=>checkAnswerConsistency('青葉備蓄と緑川備蓄の水量を比較してください。','緑川備蓄の方が青葉備蓄より水が多いわけではありません。',japanese),/comparison conflicts/i);
 const equalJapanese=[
  {noteId:'aoba',title:'青葉備蓄',quote:'青葉備蓄の飲料水は17リットルです。'},
  {noteId:'midorikawa',title:'緑川備蓄',quote:'緑川備蓄の飲料水は17リットルです。'},
 ];
 assert.throws(()=>checkAnswerConsistency('青葉備蓄と緑川備蓄の水量を比較してください。','青葉備蓄の方が緑川備蓄より少ないです。',equalJapanese),/comparison conflicts/i);
 // Do not guess when either source has multiple distinct cited amounts.
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'Alpha reserve contains more water than Beta reserve.',[
  evidence[0],{...evidence[1],quote:'Beta reserve contains 29 litres and later 31 litres of water.'},
 ]));
});

test('direct English quote requests reject an exact but unrelated heading',()=>{
 const question='From this file, quote the sentence that states the water-cache amount?';
 assert.throws(()=>checkAnswerConsistency(question,'# Temporary evaluation fixture'),/does not match/);
 assert.throws(()=>checkAnswerConsistency(question,'The local water cache contains exactly 18 litres.'),/Quoted answer does not match source/i);
 const evidence=[{quote:'# Temporary evaluation fixture\n\nThe local water cache contains exactly 18 litres.'}];
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'The local water cache contains exactly 18 litres.',evidence));
 assert.throws(()=>checkAnswerConsistency(question,'I cannot find the water-cache amount in this file.',evidence),/does not match source/);
 assert.throws(()=>checkAnswerConsistency(question,'# Temporary evaluation fixture',evidence),/does not match/);
});

test('Japanese verbatim quote requests keep the answer in the relevant original sentence',()=>{
 const question='このメモから「水の備蓄量」について原文を一文そのまま引用して。';
 const evidence=[{quote:'# 防災メモ\n\n水の備蓄量は17リットルです。\n集合場所は緑川公園です。'}];
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'水の備蓄量は17リットルです。',evidence));
 assert.throws(()=>checkAnswerConsistency(question,'水の備蓄量は17リットルです。'),/Quoted answer does not match source/i);
 assert.throws(()=>checkAnswerConsistency(question,'集合場所は緑川公園です。',evidence),/Quoted answer does not match question/i);
 assert.throws(()=>checkAnswerConsistency(question,'水の備蓄量は17 Lです。',evidence),/Quoted answer does not match source/i);
});

test('answers cannot add a location ranking absent from cited excerpts',()=>{
 const question='保存した二つのメモを読み、集合場所と飲料水の量を比較し、新しいノートに保存してください。';
 const evidence=[
  {quote:'集合場所は青葉図書館の東入口です。飲料水は17リットルあります。'},
  {quote:'集合場所は緑川公園の西入口です。飲料水は9リットルあります。'}
 ];
 const unsupported='集合場所は青葉図書館の東入口で、飲料水は17リットルです。集合場所は緑川公園の西入口で、飲料水は9リットルです。青葉図書館の方が近いため、飲料水も17リットルの方が多いです。';
 assert.throws(()=>checkAnswerConsistency(question,unsupported,evidence),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'二つのメモは集合場所が異なり、水量は17リットルと9リットルです。',evidence));
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'どちらが近いかは、引用したメモには距離の情報がなく判断できません。',evidence));
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'青葉図書館の方が緑川公園より近いと原文に書かれています。',[{quote:'青葉図書館の方が緑川公園より近いと記載されています。'}]));
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'青葉図書館の方が近いです。',[{quote:'青葉図書館まで2 km、緑川公園まで5 kmです。'}]));
 assert.throws(()=>checkAnswerConsistency(question,'Aoba Library is closer.',[{quote:'The trip takes 17 minutes to Aoba Library and 9 minutes to Midorikawa Park.'}]),/location (?:comparison|evidence)/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is closer than Midorikawa Park.',[{quote:'Office C is 2 km from home; Park D is 5 km from home.'}]),/location (?:comparison|evidence)/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is closer than Midorikawa Park.',[{quote:'Aoba Library is 2 km away.'},{quote:'Office C is 5 km away.'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is closer than Midorikawa Park.',[{quote:'Aoba Library is 2 km from home and Midorikawa Park is 5 km from home.'}]));
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is closer than Midorikawa Park.',[{quote:'Aoba Library is 5 km from home and Midorikawa Park is 2 km from home.'}]),/location (?:comparison|evidence)/i);
 // A comma can mean either a thousands separator or a decimal separator.
 // Do not turn 1,234 km into 1.234 km and accept a possibly reversed ranking.
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is closer than Midorikawa Park.',[{quote:'Aoba Library is 1,234 km from home and Midorikawa Park is 5 km from home.'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Midorikawa Park is closer than Aoba Library.',[{quote:'Aoba Library is 1,234 km from home and Midorikawa Park is 5 km from home.'}]));
 assert.throws(()=>checkAnswerConsistency('二つの場所を比較してください。','青葉図書館の方が緑川公園より近いです。',[{quote:'青葉図書館まで1,234 km、緑川公園まで5 kmです。'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('二つの場所を比較してください。','緑川公園の方が青葉図書館より近いです。',[{quote:'青葉図書館まで1,234 km、緑川公園まで5 kmです。'}]));
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Park and Library.','Aoba Park is closer than Library.',[{quote:'Park is 2 km away and Library is 5 km away.'}]),/location (?:comparison|evidence)/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations New Aoba Park and Library.','New Aoba Park is closer than Library.',[{quote:'Aoba Park is 2 km away and Library is 5 km away.'}]),/location (?:comparison|evidence)/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations New Aoba Park and Library.','New Aoba Park is closer than Library.',[{quote:'Aoba Park is closer than Library.'}]),/location (?:comparison|evidence)/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Park and Library.','Aoba Park is closer than Library.',[{quote:'Park is closer than Library.'}]),/location (?:comparison|evidence)/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Park and The Park.','The Park is closer than Library.',[{quote:'Park is closer than Library.'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the saved locations Park and The Park.','The Park is closer than Library.',[{quote:'The Park is closer than Library.'}]));
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is closer than Midorikawa Park.',[{quote:'Aoba Library is 2 km from home and Midorikawa Park is 5 km from home.'},{quote:'Aoba Library is 5 km from home and Midorikawa Park is 2 km from home.'}]),/conflicting location evidence/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is closer than Midorikawa Park.',[{quote:'Aoba Library is closer than Midorikawa Park.'},{quote:'Midorikawa Park is closer than Aoba Library.'}]),/conflicting location evidence/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('二つの場所を比較してください。','青葉図書館の方が緑川公園より近いです。',[{quote:'青葉図書館まで2 km、緑川公園まで5 kmです。'}]));
 assert.throws(()=>checkAnswerConsistency('二つの場所を比較してください。','青葉図書館の方が緑川公園より近いです。',[{quote:'青葉図書館まで5 km、緑川公園まで2 kmです。'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('二つの場所を比較してください。','緑川公園より青葉図書館の方が近いです。',[{quote:'青葉図書館まで2 km、緑川公園まで5 kmです。'}]));
 assert.throws(()=>checkAnswerConsistency('二つの場所を比較してください。','緑川公園より青葉図書館の方が近いです。',[{quote:'青葉図書館まで5 km、緑川公園まで2 kmです。'}]),/location (?:comparison|evidence)/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is not closer than Midorikawa Park.',[{quote:'Aoba Library is 2 km from home and Midorikawa Park is 5 km from home.'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is not closer than Midorikawa Park.',[{quote:'Aoba Library is 5 km from home and Midorikawa Park is 2 km from home.'}]));
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is not closer than Midorikawa Park.',[{quote:'Aoba Library is not closer than Midorikawa Park.'}]));
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Midorikawa Park is closer than Aoba Library.',[{quote:'Aoba Library is not closer than Midorikawa Park.'}]),/unsupported location comparison/i);
 assert.throws(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is closer than Midorikawa Park.',[{quote:'Aoba Library is not closer than Midorikawa Park.'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('Compare the saved locations Aoba Library and Midorikawa Park.','Aoba Library is not closer than Midorikawa Park.',[{quote:'Aoba Library is not closer than Midorikawa Park.'},{quote:'Midorikawa Park is not closer than Aoba Library.'}]));
 assert.throws(()=>checkAnswerConsistency('二つの場所を比較してください。','青葉図書館の方が緑川公園より近くありません。',[{quote:'青葉図書館まで2 km、緑川公園まで5 kmです。'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('二つの場所を比較してください。','青葉図書館の方が緑川公園より近くありません。',[{quote:'青葉図書館まで5 km、緑川公園まで2 kmです。'}]));
 assert.doesNotThrow(()=>checkAnswerConsistency('二つの場所を比較してください。','青葉図書館の方が緑川公園より近くありません。',[{quote:'青葉図書館の方が緑川公園より近くありません。'}]));
 assert.throws(()=>checkAnswerConsistency('二つの場所を比較してください。','緑川公園の方が青葉図書館より近いです。',[{quote:'青葉図書館の方が緑川公園より近くありません。'}]),/unsupported location comparison/i);
 assert.throws(()=>checkAnswerConsistency('二つの場所を比較してください。','緑川公園より青葉図書館の方が近くありません。',[{quote:'青葉図書館まで2 km、緑川公園まで5 kmです。'}]),/location (?:comparison|evidence)/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('二つの場所を比較してください。','緑川公園より青葉図書館の方が近くありません。',[{quote:'青葉図書館まで5 km、緑川公園まで2 kmです。'}]));
 assert.doesNotThrow(()=>checkAnswerConsistency('「より近い」とはどういう意味ですか？','「より近い」とは、距離が短いことを表します。',[]));
});

 test('comparison validates stated values without requiring every retrieved source in the answer',()=>{
 const evidence=[
  {noteId:'alpha',title:'Alpha reserve',quote:'Alpha reserve contains 17 litres of water.'},
  {noteId:'beta',title:'Beta reserve',quote:'Beta reserve contains 29 litres of water.'},
  {noteId:'gamma',title:'Gamma reserve',quote:'Gamma reserve contains 40 litres of water.'},
 ];
 const question='Compare Alpha reserve and Beta reserve.';
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'Alpha reserve contains 17 litres; Beta reserve contains 29 litres.',evidence));
 assert.throws(()=>checkAnswerConsistency(question,'Alpha reserve contains 29 litres; Beta reserve contains 17 litres.',evidence),/conflicts with cited quantity|not bound/);
 assert.throws(()=>checkAnswerConsistency(question,'Alpha reserve contains 17 litres; the other reserve contains 29 litres.',evidence),/not bound/);
});

test('a second mixed-title clause cannot smuggle swapped values past correctly labelled clauses',()=>{
 const evidence=[
  {noteId:'alpha',title:'Alpha reserve',quote:'Alpha reserve contains 17 litres of water.'},
  {noteId:'beta',title:'Beta reserve',quote:'Beta reserve contains 29 litres of water.'},
 ];
 const question='Compare the water volumes in the cited reserves.';
 const answer='Alpha reserve contains 17 litres. Beta reserve contains 29 litres. Alpha reserve contains 29 litres and Beta reserve contains 17 litres.';
 assert.throws(()=>checkAnswerConsistency(question,answer,evidence),/conflicts with cited quantity|not bound to their source/i);
 const correctlyLabelled='Alpha reserve contains 17 litres and Beta reserve contains 29 litres.';
 assert.doesNotThrow(()=>checkAnswerConsistency(question,correctlyLabelled,evidence));
 const japanese=[
  {noteId:'aoba',title:'青葉備蓄',quote:'青葉備蓄の飲料水は17リットルです。'},
  {noteId:'midorikawa',title:'緑川備蓄',quote:'緑川備蓄の飲料水は29リットルです。'},
 ];
 assert.doesNotThrow(()=>checkAnswerConsistency('二つの備蓄の水量を比較してください。','青葉備蓄は17リットルで、緑川備蓄は29リットルです。',japanese));
 assert.throws(()=>checkAnswerConsistency('二つの備蓄の水量を比較してください。','青葉備蓄は17リットルで、緑川備蓄は29リットルです。青葉備蓄は29リットルで、緑川備蓄は17リットルです。',japanese),/conflicts with cited quantity|not bound to their source/i);
});

test('a single claimed value cannot conceal conflicting values for the same cited field',()=>{
 const refs=[{noteId:'a',quote:'The secret word for this test is QUOKKA.'},{noteId:'b',quote:'The secret word for this test is BLUEBERRY.'}];
 assert.throws(()=>checkAnswerConsistency('What is the secret word for this test? Check my saved notes.','QUOKKA',refs),/conflicting source values/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the secret word for this test?','The notes conflict: one says QUOKKA and the other says BLUEBERRY.',refs));
 assert.doesNotThrow(()=>checkAnswerConsistency('What are the secret words?','The first secret word is QUOKKA; the second secret word is BLUEBERRY.',[{noteId:'a',quote:'The first secret word is QUOKKA.'},{noteId:'b',quote:'The second secret word is BLUEBERRY.'}]));
});

test('the conflict guard distinguishes unrelated fields and is not specific to secret words',()=>{
 const refs=[{noteId:'a',quote:'The launch code is ALPHA.'},{noteId:'b',quote:'The launch code is BRAVO.'}];
 assert.throws(()=>checkAnswerConsistency('What is the launch code?','ALPHA',refs),/conflicting source values/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the launch code?','The sources disagree: ALPHA versus BRAVO.',refs));
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the launch code?','ALPHA',[{noteId:'a',quote:'The launch code is ALPHA.'},{noteId:'b',quote:'The door code is BRAVO.'}]));
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the launch code?','ALPHA',[{noteId:'a',quote:'The launch code is ALPHA.'},{noteId:'a',quote:'The launch code was BRAVO.'}]));
});

test('present and past field values are not treated as simultaneous conflicting claims',()=>{
 const refs=[{noteId:'a',quote:'The launch code is ALPHA.'},{noteId:'b',quote:'The launch code was BRAVO.'}];
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the launch code?','ALPHA',refs));
});

test('a model cannot hide a conflicting selected excerpt by omitting its citation',()=>{
 const cited=[{noteId:'a',quote:'The launch code is ALPHA.'}],selected=[...cited,{noteId:'b',quote:'The launch code is BRAVO.'}];
 assert.throws(()=>checkAnswerConsistency('What is the launch code?','ALPHA',cited,selected),/conflicting source values/i);
});

test('discussing a conflict still requires citations for both selected values',()=>{
 const cited=[{noteId:'a',quote:'The launch code is ALPHA.'}],selected=[...cited,{noteId:'b',quote:'The launch code is BRAVO.'}];
 assert.throws(()=>checkAnswerConsistency('What is the launch code?','The notes conflict: ALPHA or BRAVO.',cited,selected),/conflicting source values/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the launch code?','The notes conflict: ALPHA or BRAVO.',selected,selected));
});

test('a citation containing a longer similar value does not support the conflicting value',()=>{
 const selected=[{noteId:'a',quote:'The launch code is ALPHA.'},{noteId:'b',quote:'The launch code is BRAVO.'}];
 const cited=[selected[0],{noteId:'b',quote:'The launch code is BRAVO-OLD.'}];
 assert.throws(()=>checkAnswerConsistency('What is the launch code?','The notes conflict: ALPHA or BRAVO.',cited,selected),/conflicting source values/i);
});

test('conflicting exact fields remain visible when the question omits trailing context',()=>{
 const refs=[{noteId:'a',quote:'The secret word for this test is QUOKKA.'},{noteId:'b',quote:'The secret word for this test is BLUEBERRY.'}];
 assert.throws(()=>checkAnswerConsistency('What is the secret word?','QUOKKA',refs,refs),/conflicting source values/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the secret word?','The notes disagree: QUOKKA or BLUEBERRY.',refs,refs));
});

test('shorter field matching does not conflate a different named qualifier',()=>{
 const refs=[{noteId:'a',quote:'The secret word for this test is QUOKKA.'},{noteId:'b',quote:'The secret word for this test is BLUEBERRY.'}];
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the secret word for another test?','QUOKKA',refs,refs));
});

test('short field matching also handles a different qualified code',()=>{
 const refs=[{noteId:'a',quote:'The launch code for mission delta is ALPHA.'},{noteId:'b',quote:'The launch code for mission delta is BRAVO.'}];
 assert.throws(()=>checkAnswerConsistency('What is the launch code?','ALPHA',[refs[0]],refs),/conflicting source values/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the launch code for mission omega?','ALPHA',refs,refs));
});

test('qualified-field coverage is retained when the same qualifier is abbreviated',()=>{
 const refs=[{noteId:'a',quote:'The secret word for this test is QUOKKA.'},{noteId:'b',quote:'The secret word for this test is BLUEBERRY.'}];
 assert.throws(()=>checkAnswerConsistency('For the test, what is the secret word?','QUOKKA',refs,refs),/conflicting source values/i);
});

test('an explicit denial of conflicting values cannot satisfy the disagreement check',()=>{
 const selected=[{noteId:'one',quote:'The access phrase is RAVEN.'},{noteId:'two',quote:'The access phrase is SWAN.'}];
 for(const denial of ['The sources do not conflict','There is no disagreement','The two reports are not different','The records don’t contradict one another','矛盾はありません']){
  assert.throws(()=>checkAnswerConsistency('What is the access phrase?',denial+' — RAVEN or SWAN.',selected),/conflicting source values/i,denial);
 }
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the access phrase?','The sources disagree on RAVEN or SWAN. No choice is justified.',selected));
});

test('a literal value cannot substitute for an acknowledgement of disagreement',()=>{
 const selected=[{noteId:'one',quote:'The status code is CONFLICT.'},{noteId:'two',quote:'The status code is OPEN.'}];
 assert.throws(()=>checkAnswerConsistency('What is the status code?','CONFLICT or OPEN.',selected),/conflicting source values/i);
 assert.doesNotThrow(()=>checkAnswerConsistency('What is the status code?','The notes disagree on CONFLICT versus OPEN.',selected));
});

test('conflict review retains the selected positions of the first unresolved field',()=>{
 const refs=[
  {noteId:'a',quote:'The conflict code is ALPHA.'},
  {noteId:'c',quote:'The code was ALPHA.'},
  {noteId:'a',quote:'The conflict code is BRAVO.'},
  {noteId:'d',quote:'The conflict code is DELTA.'},
  {noteId:'d',quote:'The conflict code was LIMA.'}
 ];
 const question='What is the conflict code?';
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'ALPHA',refs.slice(0,3)));
 assert.throws(()=>checkAnswerConsistency(question,'The conflict code is ALPHA, BRAVO or DELTA.',refs),
  {name:'ConflictingSourceValuesError',sourceIndices:[0,2,3]});
 assert.doesNotThrow(()=>checkAnswerConsistency(question,'The notes conflict on the conflict code. ALPHA, BRAVO or DELTA.',refs));
});

test('a resolved field cannot hide a second unresolved field',()=>{
 const refs=['The gate name is DESERT.','The gate name is LAKE.','The call sign is GREEN.','The call sign is RED.']
  .map((quote,index)=>({noteId:'note-'+index,quote}));
 assert.throws(()=>checkAnswerConsistency('What are the gate name and call sign?','The notes disagree between DESERT and LAKE.',refs),
  {name:'ConflictingSourceValuesError',sourceIndices:[2,3]});
});
