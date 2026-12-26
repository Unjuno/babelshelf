import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ReaderOperationClient} from '../src/reader-operation-client.ts';
import {OriginalLinkIndex,prepareOriginal,originalKey} from '../src/original-assets.ts';
import {ocrManifest,ocrModelPins} from '../src/ocr-assets.ts';
import {ocrRegions,makeOcrText,validateOcrText,validateOcrLinks} from '../src/ocr-text.ts';
import {buildPdfPageText,makePdfText,validatePdfText,validatePdfLinks,pdfCitationPage} from '../src/pdf-text.ts';

class FakeWorker {
 onmessage = null;
 onerror = null;
 onmessageerror = null;
 terminated = false;
 messages = [];
 postMessage(msg) { this.messages.push(msg); }
 terminate() { this.terminated = true; }
}

test('ReaderOperationClient isolates idle worker faults, checks stopGeneration in callAfterStatus, and clears worker on error response', async () => {
 const workers = [];
 const client = new ReaderOperationClient(
  'Speech',
  'transcribe',
  () => { const w = new FakeWorker(); workers.push(w); return w; },
  () => {}
 );

 // 1. Error payload in onmessage must clear cached worker so next call gets a fresh worker
 const p1 = client.call('status', {});
 assert.equal(workers.length, 1);
 workers[0].onmessage({data: {id: 1, error: 'boom'}});
 await assert.rejects(p1, /boom/);
 assert.equal(workers[0].terminated, true);

 // 2. Idle worker fault retires worker without breaking subsequent calls
 const p2 = client.call('status', {});
 assert.equal(workers.length, 2);
 workers[1].onmessage({data: {id: 2, value: true}});
 assert.equal(await p2, true);
 workers[1].onerror();
 assert.equal(workers[1].terminated, true);

 const p3 = client.call('status', {});
 assert.equal(workers.length, 3);
 workers[2].onmessage({data: {id: 3, value: false}});
 assert.equal(await p3, false);

 // 3. callAfterStatus must reject with Stopped if stop() is called while waiting on status
 const p4 = client.call('status', {});
 const queued = client.callAfterStatus('transcribe', {});
 client.stop();
 await assert.rejects(p4, /Stopped/);
 await assert.rejects(queued, /Stopped/);
});

test('ocr-engine.ts guards abort before readOcrData, non-bootstrap jobId, progress callback errors, and null result', () => {
 const src = fs.readFileSync(new URL('../src/ocr-engine.ts', import.meta.url), 'utf8');
 assert.match(src, /try\{\s*signal\.throwIfAborted\(\);\s*const langs=await readOcrData\(language\)/);
 assert.match(src, /if\(!pending\|\|!pending\.jobId\|\|pending\.jobId!==data\.jobId\)return;/);
 assert.match(src, /try\{currentProgress\(/);
 assert.match(src, /if\(!result\|\|typeof result!=='object'\|\|typeof result\.text!=='string'/);
});

test('ocrRegions caps at 10000 regions and validateOcrText / validateOcrLinks reject malformed inputs', async () => {
 const asset = await prepareOriginal(new File(['png'], 'scan.png', {type: 'image/png'}));
 const lines = Array.from({length: 10005}, (_, i) => ({
  text: `L${i}`,
  bbox: {x0: 1, y0: 1, x1: 10, y1: 10}
 }));
 const text = lines.map(l => l.text).join(' ');
 const regions = ocrRegions(text, [{paragraphs: [{lines}]}], 100, 100);
 assert.equal(regions.length, 10000);
 assert.deepEqual(ocrRegions('hi', [{paragraphs: [{lines: [{text: 'hi', bbox: {x0: 1, y0: 1, x1: 2, y1: 2}}]}]}], 0, 100), []);

 const valid = makeOcrText(asset, 'eng', {width: 100, height: 100, processedWidth: 100, processedHeight: 100, frame: 0, orientation: 'browser-decoded'}, 'hello', []);
 assert.throws(() => validateOcrText({...valid, original: undefined}, asset), /OCR extraction metadata invalid/);
 assert.throws(() => validateOcrText({...valid, regions: [null]}, asset), /OCR text region invalid/);
 assert.throws(
  () => validateOcrLinks(new OriginalLinkIndex([{id: 'n1', mediaSource: valid.original, ocrText: valid, visionText: {}, revisions: [{body: 'hello'}]}],[{key: originalKey(asset.id), value: asset}])),
  /OCR original unavailable/
 );
 assert.throws(
  () => validateOcrLinks(new OriginalLinkIndex([{id: 'n1', mediaSource: valid.original, ocrText: valid, revisions: []}],[{key: originalKey(asset.id), value: asset}])),
  /OCR original text changed/
 );
});

test('pdf-text guards malformed viewports, null pages/regions, visionText exclusion, and multi-page OCR label', async () => {
 const asset = await prepareOriginal(new File(['pdf'], 'doc.pdf', {type: 'application/pdf'}));
 const page = buildPdfPageText(1, {width: 100, height: 100, transform: null}, [{str: 'Hello', width: 10, transform: [1, 0, 0, 1, 0, 10]}], () => [1, 0, 0, 1, 0, 10]);
 assert.equal(page.text, 'Hello');
 assert.equal(page.regions.length, 0);

 const valid = makePdfText(asset, 2, [
  {page: 1, text: 'Page one', regions: []},
  {page: 2, text: 'Page two', regions: [], ocr: {processor: ocrManifest.processor, language: 'eng', modelFiles: ocrModelPins('eng'), width: 100, height: 100}}
 ]);
 assert.throws(() => validatePdfText({...valid, original: undefined}, asset), /PDF extraction metadata invalid/);
 assert.throws(() => validatePdfText({...valid, schema: 1, totalPages: 1, status: 'complete', pages: [null]}, asset), /PDF page range invalid/);
 assert.throws(
  () => validatePdfLinks(new OriginalLinkIndex([{id: 'n1', mediaSource: valid.original, pdfText: valid, visionText: {}, revisions: [{body: valid.text}]}],[{key: originalKey(asset.id), value: asset}])),
  /PDF original unavailable/
 );

 const cited = pdfCitationPage(valid, valid.text, 1, 0, valid.text.length);
 assert.equal(cited.label, 'Pages 1–2 · OCR');
});
