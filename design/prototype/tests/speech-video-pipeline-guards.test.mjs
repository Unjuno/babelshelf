import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {OriginalLinkIndex,prepareOriginal,originalKey} from '../src/original-assets.ts';
import {makeTranscript,validateTranscript,validateTranscriptLinks} from '../src/speech-transcript.ts';
import {transcribeOriginal} from '../src/speech-input.ts';
import {videoFramePlan} from '../src/video-frame-plan.ts';
import {makeVideoVisionText,validateVideoVisionText} from '../src/video-observations.ts';
import {describeVideoOriginal} from '../src/video-vision.ts';

const audioAsset = () => prepareOriginal(new File(['audio-bytes'], 'clip.wav', {type: 'audio/wav'}));
const videoAsset = () => prepareOriginal(new File(['video-bytes'], 'clip.mp4', {type: 'video/mp4'}));

test('makeTranscript rejects null start timestamps instead of coercing to 0ms, and guards malformed payloads', async () => {
 const asset = await audioAsset();
 assert.throws(
  () => makeTranscript(asset, 5000, {text: 'Hello', chunks: [{text: 'Hello', timestamp: [null, 2.0]}]}),
  /Transcript time range invalid/
 );
 assert.throws(() => makeTranscript(asset, 5000, null), /Transcript metadata invalid/);
 assert.throws(() => makeTranscript(asset, 5000, {text: 'Hello', chunks: [null]}), /Transcript time range invalid/);

 const valid = makeTranscript(asset, 5000, {text: 'Hello', chunks: [{text: 'Hello', timestamp: [0, 2.0]}]});
 assert.throws(() => validateTranscript({...valid, original: undefined}, asset), /Transcript metadata invalid/);
 assert.throws(() => validateTranscript({...valid, segments: [null]}, asset), /Transcript time range invalid/);
 assert.throws(
  () => validateTranscriptLinks(new OriginalLinkIndex([{id: 'n1', mediaSource: valid.original, transcription: valid, revisions: []}],[{key: originalKey(asset.id), value: asset}])),
  /Transcript original text changed/
 );
});

test('transcribeOriginal aborts during decodeAudioData without masking error from audio.close(), and rejects NaN duration', async () => {
 const asset = await audioAsset();
 const origAudio = globalThis.Audio;
 const origAudioContext = globalThis.AudioContext;
 const origOffline = globalThis.OfflineAudioContext;
 const origCreateUrl = URL.createObjectURL;
 const origRevokeUrl = URL.revokeObjectURL;
 let closed = 0;
 let revoked = 0;
 let offlineConstructed = 0;
 try {
  URL.createObjectURL = () => 'blob:test-audio';
  URL.revokeObjectURL = () => { revoked++; };
  globalThis.Audio = class {
   onloadedmetadata = null;
   onerror = null;
   preload = '';
   set src(_v) { queueMicrotask(() => this.onerror?.()); }
   removeAttribute() {}
   load() {}
  };
  globalThis.OfflineAudioContext = class {
   constructor() { offlineConstructed++; }
  };

  // 1. Abort while decodeAudioData hangs; audio.close() rejects but must not mask 'Stopped'
  globalThis.AudioContext = class {
   decodeAudioData() { return new Promise(() => {}); }
   close() { closed++; return Promise.reject(Error('close failed')); }
  };
  const ac = new AbortController();
  const pending = transcribeOriginal(asset, 'en', ac.signal, async () => ({text: 'x', chunks: []}));
  setTimeout(() => ac.abort(), 10);
  await assert.rejects(pending, /Stopped/);
  assert.equal(closed, 1);
  assert.equal(revoked, 1);

  // 2. NaN decoded duration must fail cleanly before instantiating OfflineAudioContext
  globalThis.AudioContext = class {
   decodeAudioData() { return Promise.resolve({duration: Number.NaN}); }
   close() { return Promise.resolve(); }
  };
  await assert.rejects(
   transcribeOriginal(asset, 'en', new AbortController().signal, async () => ({text: 'x', chunks: []})),
   /Audio too long/
  );
  assert.equal(offlineConstructed, 0);
 } finally {
  globalThis.Audio = origAudio;
  globalThis.AudioContext = origAudioContext;
  globalThis.OfflineAudioContext = origOffline;
  URL.createObjectURL = origCreateUrl;
  URL.revokeObjectURL = origRevokeUrl;
 }
});

test('validateVideoVisionText and describeVideoOriginal reject malformed/null frame entries cleanly', async () => {
 const asset = await videoAsset();
 const plan = videoFramePlan({trackId: 1, start: 0, end: 1, width: 320, height: 180});
 const frames = plan.timestampsUs.map(requestedUs => ({
  requestedUs,
  timestampUs: requestedUs,
  durationUs: 100000,
  width: plan.width,
  height: plan.height,
  imageSha256: 'a'.repeat(64),
  text: 'Scene'
 }));
 const valid = makeVideoVisionText(asset, 'Describe', plan, frames, {status: 'not-selected'});
 assert.throws(() => validateVideoVisionText({...valid, original: undefined}, asset), /Video observation metadata invalid/);
 assert.throws(() => validateVideoVisionText({...valid, frames: [null, ...valid.frames.slice(1)]}, asset), /Video frame observation invalid/);

 const sample = async (_blob, _signal, consume) => {
  for (let i = 0; i < plan.timestampsUs.length; i++) {
   const ts = plan.timestampsUs[i];
   await consume({requestedUs: ts, timestampUs: ts, durationUs: 100000, width: plan.width, height: plan.height, image: new Blob(['jpg'], {type: 'image/jpeg'})}, plan, i);
  }
  return plan;
 };
 await assert.rejects(
  describeVideoOriginal(asset, 'Describe', new AbortController().signal, () => {}, {
   sample,
   describe: async () => null,
   audio: {selected: false, ready: false}
  }),
  /Video observations incomplete/
 );
});

test('useSpeech guards statusWhenIdle epoch and re-verifies selection after transcribe', () => {
 const src = fs.readFileSync(new URL('../src/useSpeech.ts', import.meta.url), 'utf8');
 assert.match(src, /const statusEpoch=\+\+epoch\.current/);
 assert.match(src, /alive&&epoch\.current===statusEpoch/);
 assert.match(src, /const result=await client\.current!\.callAfterStatus\('transcribe'[\s\S]*?if\(own!==epoch\.current\|\|selection\.current!==selected\)throw Error\('Speech selection changed'\)/);
});
