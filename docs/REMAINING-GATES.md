## Current PWA completion status · 2026-12-30 JST

General release remains **DO-NOT-SHIP**. The [public manifest](https://babelshelf.com/build.json) still reported `37c8e49d6dff0939` with 173 entries. Its license archive returned HTTP 404. A467–A468 verified the local candidate against the same distribution constraint, including an offline restart and a one-file repair. After building the intended artifact, run `npm run check:public-delivery` to check every public transport path, compare the worker bytes with the candidate and detect a manifest change during the run. For a local preview, run the same check with `npm run check:public-delivery -- --preview http://127.0.0.1:4180/`. With the old archive URL forced to return 404, A510 verified 185 preview paths plus the worker. This read-only check exits nonzero on any difference. It does not install the app. A509 checked 173 entries plus eight runtime parts on December 30. Only the license archive failed. Isolated Chrome retained Q4 and prior dialogue through both normal and recovery-screen upgrades from a local v429 mirror. Public delivery remains open. A492 passed in-place retry after an initial HTTP failure in Chromium and WebKit. Windows Playwright WebKit persistent installation still fails storage readback. A493 reproduced this in a blank page without a worker. See A491–A493 in [test results](TEST-RESULTS.txt).

The integration checkpoint is [#515](https://github.com/Unjuno/babelshelf/pull/515) at `ceb3265f`. All 20 [PR workflow steps](https://github.com/Unjuno/babelshelf/actions/runs/52704850614) passed and the merged tree matched the tested candidate. See the [main workflow](https://github.com/Unjuno/babelshelf/actions/runs/52707732586) for the post-merge run and [open PRs](https://github.com/Unjuno/babelshelf/pulls) for work awaiting integration.

Sites v432 is saved without a deployment. Its product build is `3bbbdee419560d0c` from `e4750894`, and its Sites source is `fe76e75d`. The submitted archive passed the local delivery gate. The preceding `c6e7287ab28cc7fe` build also passed a Windows Chrome installed restart with the fixture server stopped. See A527 and A539 in [test results](TEST-RESULTS.txt). The newer local archive for `1be35659a5031f26` passed delivery checks and a real Q4 answer on installed Windows Chromium with the server stopped. See A546–A547 for the exact archive and device results. Public delivery and physical-device acceptance remain open.

Windows testing covered real Q4 answers, model switching, semantic retrieval, source conflicts, archive recovery, partial Q4 download resumption and installed offline operation. The pinned tool-guide comparison covered one fixed workload in 30 pairs. See A433–A483 in [test results](TEST-RESULTS.txt) for distinct builds and environments. Public Repair, delivery of feedback, storage on constrained devices and installed physical iPhone and Android acceptance remain unverified. The active [release checklist](../NEXT-REQUIREMENTS.md) keeps those separate from local evidence.

## Prior PWA completion status · 2026-12-26 JST

The integration baseline is `e782b44f` from [#459](https://github.com/Unjuno/babelshelf/pull/459). All 20 [PR workflow steps](https://github.com/Unjuno/babelshelf/actions/runs/51898246229) passed, the local quality suite passed and the merged tree matched the tested tree. Track the [main workflow](https://github.com/Unjuno/babelshelf/actions/runs/51900286952) separately. The public [build manifest](https://babelshelf.com/build.json) still reported `37c8e49d6dff0939` and 173 entries during the 2026-12-26 no-cache check. GitHub integration and public deployment are tracked separately.

Windows Chrome retained the default Q4 model across an update, saved reviewed tool results after D1 Q4 and Q8 classification and completed an interrupted model download after the test quota was lifted. A439 applied an update in one confirmation with D1 enabled. A441 recovered a changed optional Decision worker with one explicitly approved 986,024-byte request, then loaded D1 Q4 offline in a new process. The model files remained present. A442 retained an unverified partial and measured input and output on a CPU timeout. A443 retained the input fraction on an interrupted tool selection. See A433–A443 in [test results](TEST-RESULTS.txt) for measurement scope and [next work](../NEXT-REQUIREMENTS.md) for open tasks.

General release remains **DO-NOT-SHIP**. Open checks include fresh public asset and offline installation, model availability under constrained quota and after public Repair, backup recovery in the affected profile, optional runtime availability after updates, source validation, long generation and physical iPhone and Android operation.

## Prior PWA completion status · 2026-12-09 JST

This 2026-12-09 review records product/source baseline `e2ea4d0454934014fda786208322e2807ac6f222` on GitHub `main`. PR #407 refreshed architecture/release branch accounting; PR #408 refreshed the post-merge branch inventory and this release ledger. Both were documentation-only. PR #408 merged as `c95b5523420022be0bddb934455b58367210a107`, and its post-merge main workflow [48130955516](https://github.com/Unjuno/babelshelf/actions/runs/48130955516) passed all 17 stages. Product candidate source commit `671b7d2e` remains on `main` through PR #360, merged as `e5650c9dc933ace74dfe0c8c84f9011ed831d27b`; the exact product candidate passed `npm run test:quality` on build `0a378e2103e90f40` (173 assets), including Node, architecture, Chromium/WebKit UI, backup/restore, update/recovery, storage-startup, offline-process and standalone installed-PWA checks. A no-cache public-origin check on 2026-12-09 JST returned build `37c8e49d6dff0939` with 173 manifest files; HTML, entry `index-D1XYdbwJ.js` (265,921 bytes; SHA-256 `0b977c4bd77c95b9b26900ece22f61f29ed4ee4b4529e528b8f6a91933e1477a`) and `/sw.js` returned HTTP 200, and the entry hash matched `build.json`. No product deployment occurred as part of either documentation-only PR. These are PC browser checks, not physical-device acceptance. General release remains **DO-NOT-SHIP** for the unresolved gates below.

2026-12-07 · Pre-rebase candidate build `0bb2dcd1dc4b35cb` added recognition of a terminal number-only answer directive after a complete arithmetic expression, routing `3 + 3. Reply with the number only.` to the local calculator instead of Memory search. Unit tests cover the accepted grammar and reject appended actions/date-like text. The exact prompt passed offline in a real-Q4 profile, with a persisted successful History row and `Calculator · 3 + 3` / answer `6` execution detail. This closes only this exact schedule route.

2026-12-07 · On the rebased candidate build `0a378e2103e90f40`, the isolated Chrome profile confirmed Update from worker `0bb2dcd1dc4b35cb`; the dialog explained prepared model files are stored separately. The new worker became active after a subsequent launch, and the exact Q4 file (hash-named path, 1,049,615,680 bytes) remained present without a model-weight request. A read-only History follow-up also verified the decorated arithmetic route again in that candidate. This establishes one local-origin Update with Q4 and one exact calculation route, not public-origin Update/Repair, other prepared roles or broad schedule reliability. The candidate has since been integrated through PR #360; it has not been deployed to the public Site.

On the same product source, the opt-in pinned D1 Omni Q4 integration passed 1/1 in isolated Chromium (20.8 s): it imported the hash-checked 244 MB graph/weights, created an actual ONNX Runtime JSEP/WASM session and classified the pinned true statement. This narrows the Q4 import/operator concern but does not prove the Muse graph hash or app-level Decision→custom-tool→answer/save. Main includes archive transport fix `b2f5fe3c` and the storage-capacity disclosure; this is the fix previously described below as a local candidate. A no-cache check of the public Site still reports build `37c8e49d6dff0939` (v429, 173 assets); its entry JS size and SHA-256 match `build.json`, and `/sw.js` returns HTTP 200. The public v429 still lacks the archive transport asset, so deployment and public install verification remain open along with the other release gates.

On the exact candidate, isolated Windows Chrome 158 imported and loaded the pinned LFM3 QAD Q4_0 model from a local 1,049,615,680-byte GGUF, reported `Loaded · GPU active`, cold-restarted offline, answered “Exactly 24 litres.” with the exact source revision/citation, and saved the unchanged answer. A second multi-step turn searched Memory, read the exact note and answered with the exact identifier; it used no model reload. A fresh repeat on 2026-12-07 independently passed the same flow and the 84-token multi-step route. Its bounded Performance sample passed at 10.15 tok/s, 1.56 s visible TTFT and 25/25 observed GPU layers (the earlier sample was 10.18 tok/s, 1.55 s). External requests and page/console errors were zero. These are two PC samples, not a quality or sustained-performance guarantee; the repeat used an installed-shell-controlled browser tab, not standalone display mode. On build `0a378e2103e90f40`, a separate isolated Chrome offline chat answered a new source-backed question with `The emergency water reserve is exactly 24 litres.` and a v1 citation to the exact note. Activity reported 12,661 prompt tokens, 966 generated tokens, 4 text model attempts, 176.7 s generation, 95.2 s runtime prefill, 81.3 s runtime decode, 7,502 cache tokens, and one failed Read file followed by a successful retry. No external requests or observed page/console errors. This one long-history sample passes answer/citation behavior but demonstrates material latency and retries; it does not close broader long-generation reliability. The exact identifier guard only addresses a cited identifier copied incorrectly by one or more characters; broad semantic consistency remains open.

General release remains **DO-NOT-SHIP**. PR #360 is merged into `main`; the public Site remains v429, so public-origin behavior is still unverified. Open evidence includes the Muse same-profile backup and feedback failures, public-origin Update/Repair model retention, constrained first acquisition/quota behavior, broad semantic and schedule-answer reliability, long-generation partial-answer behavior, pinned WebML runtime redistribution provenance, and physical-device PWA acceptance. Earlier local build `2d3b48b928c76c43` produced a real-Q4 offline chat answer and real-Q4 schedule answer; candidate build `0a378e2103e90f40` passes deterministic quality and the exact offline arithmetic schedule route but does not replace the remaining real-world gates. An opt-in real-model Search UI integration on build `2d3b48b928c76c43` loaded Granite Embedding 97M via WASM, indexed a fixed four-note corpus, returned the correct Japanese paraphrase note with Search on and no result with Search off, and returned QUOKKA then BLUEBERRY in the same order across four secret-word queries. It does not exercise a final Q4 answer to conflicting sources or larger corpora. Android/iOS native app work is deferred.

At this status checkpoint, the product code in the public build is commit `25e25aa1b1c718f0983eb8e902ed9d4da64c53ce` (PR #333/A114: shared 97M/311M embedding workers, cancellation-safe load cleanup and unknown model-ID rejection). GitHub `main` has since advanced through documentation-only PRs #334 (`be567f8a`), #335 (`ccee5300`), #336 (`36a48b8a`), and #338 (v429 Q4/quota evidence), product PR #337/A115 (inference metrics on budget rejection), and product PR #339/A116 (reported runtime phase and cache totals in turn summaries). PR #333 exact-head workflow 47634450194 and post-merge main workflow [47635911623](https://github.com/Unjuno/babelshelf/actions/runs/47635911623) both passed all 20 stages. PR #336 exact-head workflow [47640843819](https://github.com/Unjuno/babelshelf/actions/runs/47640843819) and post-merge main workflow [47642543532](https://github.com/Unjuno/babelshelf/actions/runs/47642543532) both passed all 20 stages. A116 exact-head workflow [47648176007](https://github.com/Unjuno/babelshelf/actions/runs/47648176007) and post-merge main workflow [47650193132](https://github.com/Unjuno/babelshelf/actions/runs/47650193132) both passed all 20 stages. PR #338 exact-head workflow [47651515952](https://github.com/Unjuno/babelshelf/actions/runs/47651515952) passed all 20 stages and merged to main as `5ac8392929429c25e87707e980cedf7be1ba676a`; its post-merge main workflow [47653005610](https://github.com/Unjuno/babelshelf/actions/runs/47653005610) passed all 20 stages. Documentation PR #340 then corrected A116 evidence; its exact-head workflow [47653262338](https://github.com/Unjuno/babelshelf/actions/runs/47653262338) passed all 20 stages and it merged as `f983c81a309954e84cc5d48ca4c33365c78cbe56`. The post-merge main workflow [47654889208](https://github.com/Unjuno/babelshelf/actions/runs/47654889208) completed successfully. Product build `37c8e49d6dff0939` (173 verified assets; entry `index-D1XYdbwJ.js`) is public as Site v429. A later no-cache static audit of the exact public manifest fetched 172/173 assets: `./licenses/mediabunny-1.61.6-source.tar.gz` returned 404 (expected 442,324 bytes, SHA-256 `7f09b9a712cca7a18584329e77093cef186ea69df93007adedd0b1f49f444b9a`), and a fresh worker install reported `http-response` at asset index 69. The app's content-addressed `offline-shell-<sha>.bin` does return the exact 765-byte HTML payload; `/index.html` is intentionally transformed by Sites. A local candidate now assigns `.tar.gz` assets a content-addressed `.bin` download path while retaining the canonical cache key. The rebased candidate build `5b1ba5d21a959b33` serves all 173/173 manifest assets at exact size/hash from a clean isolated Chromium context; its Service Worker reports `check-app-shell: ready`, and the canonical archive URL returns the expected 442,324 bytes/hash from cache. The full local quality workflow, including offline-process and standalone installed-PWA checks, passed on that exact build. Its model setup disclosure now states that browser storage estimates are not a capacity guarantee and committed model ranges remain available after quota interruption. At the time of this historical entry, this candidate was local-only and unmerged; the archive transport fix was later merged to main as b2f5fe3c. The public v429 finding remains open until deployment and public install verification.

Current public Site is v429, build `37c8e49d6dff0939` (173 verified assets), from product source commit `25e25aa1b1c718f0983eb8e902ed9d4da64c53ce`. Site source commit `a285657ee4fa8c2c1246e53c2b1f309388a33227`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_78ec0ad6e7888191978ef55ee07e90d8`; deployment `appgdep_6b1535e0eef48191add5f686926dc037` succeeded. The public audience and custom domain [https://babelshelf.com](https://babelshelf.com) were preserved. Public no-cache `build.json` reported 173 files and build `37c8e49d6dff0939`; entry `./assets/index-D1XYdbwJ.js` returned HTTP 200, 265,921 bytes, SHA-256 `0b977c4bd77c95b9b26900ece22f61f29ed4ee4b4529e528b8f6a91933e1477a`, matching the local manifest. `/sw.js` returned HTTP 200. Local package delivery verification passed before publication. Exact evidence is in [TEST-RESULTS.txt](TEST-RESULTS.txt).

On build `e2dea65eefe4e110`, isolated Windows Chrome 158 real-Q4 testing imported the local pinned LFM3 QAD Q4_0 file (1,049,615,680 bytes; SHA-256 `43a7d09a0e9cba91b63eb7052488b9564569bddfd65754d2e426465e572a7452`), verified and loaded all 25/25 layers on WebGPU, cold-restarted offline, returned “Exactly 24 litres.” with the exact note revision/quote, and saved that unchanged answer. A multi-step Memory search/read/answer cited the current note without reloading the resident model. No external requests or page/console errors occurred. The Developer Performance flow saved pass; one 84-token prose-128-v2 sample took 7.316 seconds (11.48 tok/s; 1.450 s visible TTFT). This is one desktop sample, not a general speed or quality guarantee, and the flow used a browser tab rather than installed standalone mode. Detailed evidence is in `TEST-RESULTS.txt` and the local QA report `C:\Users\junny\AppData\Local\Temp\babelshelf-pwa-q4-2026-12-06-a113-run\evidence.json`.

On the previous public product build `2fc673427cc65983` (Site v428), an isolated Windows Chromium profile updated in-app from an older local build, retained its prepared LFM3 Q4 asset without re-downloading it, verified the model, loaded it as `Loaded · GPU active`, and asked a new question against two deliberately conflicting local notes. In 57.2 s it displayed `Sources disagree · review the excerpts` and showed both exact excerpts; it did not invent a winner. External requests, page errors and console errors were zero. This was a local-origin run with an existing model cache, not public-origin Update/Repair retention, first acquisition, installed standalone, broad retrieval quality or physical-device acceptance. Exact prompt and scope are in `TEST-RESULTS.txt`.



General release remains **DO-NOT-SHIP**. Open gates include the public v429 missing archive, Muse's exact Decision graph and integrated Decision/custom-tool path, same-profile backup/feedback failures, actual model retention through public-origin Update/Repair, constrained first acquisition under the effective per-origin quota, broad retrieval/conflict and schedule-answer behavior, long-generation/partial-answer behavior, and physical-device PWA acceptance. The v429 shell smoke and one v429 local-origin real-model reply do not close these gates.

## Last product release-gate snapshot · 2026-11-28 JST

Status reviewed 2026-12-04: this remains the latest recorded product-level release-gate evidence. Architecture-only batches A74–A78 changed presentation boundaries and documentation ownership; they do not close or revalidate these model, backup, update-retention, search, schedule, or long-generation gates. Keep the product at **DO-NOT-SHIP** until those gates receive newer evidence; do not interpret the date of this review as a new product audit.

**Last verified published debug candidate (2026-11-28):** Product PR [#179](https://github.com/Unjuno/babelshelf/pull/179), product commit `a6040b2c`, merged as main commit `5f75ee99c1b656fa32c766a1b248e7f869f5f8b1`. The exact PR head (`bf0eed18`) passed all 20 quality stages in [46050970471](https://github.com/Unjuno/babelshelf/actions/runs/46050970471); post-merge main passed all 20 stages in [46052812930](https://github.com/Unjuno/babelshelf/actions/runs/46052812930). Build `896f26aa9f05c915` contains 170 verified assets; entry `index-D0E4KyjK.js` is 265,834 bytes with SHA-256 `2fb0017ecb61e4621c2e490b7559822a20c18b86de4dffdd202183b162cf043a`. Deployment state has not been rechecked as part of this documentation update.

The Decision worker now reads the single safe external-data location declared by the ONNX graph and custom import accepts the pinned D1 Omni Q4 filenames through existing hash verification. Isolated Chromium imported the official Q4 weights and graph, created a real ONNX Runtime JSEP/WASM session, and classified a statement (1/1). Public Site v425 at [https://babelshelf.com](https://babelshelf.com) matches this build; public `build.json` reports 170 assets and no-cache checks matched the worker and entry bytes/hash. Full delivery identifiers and test limits are in [TEST-RESULTS.txt](TEST-RESULTS.txt).

Audit 20 remains **DO-NOT-SHIP**. Open P0s: Muse's exact graph hash and integrated Decision→tool→answer/save path; same-profile backup restore; real-model retention through Update/Repair and constrained first acquisition; broad semantic/conflicting-source consistency; schedule answer validation and diagnostics; and long-generation completion/partial-answer behavior. Local full `npm run test:quality` had three transient WebKit failures which passed on isolated rerun, while both required GitHub full-quality runs passed. No general release claim is made.

## Previous snapshot · v424 and pre-Q4 diagnosis · 2026-11-28

Detailed v424 build, Site and continuation evidence is retained in [TEST-RESULTS.txt](TEST-RESULTS.txt). It is historical context and does not override the latest published v425 candidate above.

## Prior release snapshot · 2026-11-27 JST

Debug candidate build `f38890f9d8fb7b71` (170 assets; `index-C8PmR8Hh.js`) is main commit `2fbcb440b3104b78d4e15c16833c66f1e76066fc` via PR [#170](https://github.com/Unjuno/babelshelf/pull/170). PR exact-head workflow [45974912189](https://github.com/Unjuno/babelshelf/actions/runs/45974912189) and post-merge main workflow [45977084622](https://github.com/Unjuno/babelshelf/actions/runs/45977084622) passed all 17 stages. The change routes ONNX graphs containing `GatherBlockQuantized` to pinned JSEP/WASM before WebGPU session creation; a valid UINT4 operator fixture executed in isolated Chromium. Follow-up PR [#172](https://github.com/Unjuno/babelshelf/pull/172), its exact-head workflow, and post-merge main workflow [45991472899](https://github.com/Unjuno/babelshelf/actions/runs/45991472899) passed all 17 stages. An opt-in real D1 Omni 600M Q8 Chromium integration created a JSEP/WASM session, classified statements and deferred an ambiguous route. This does not verify Muse's exact Q4 graph, WebGPU execution, or integrated tool invocation. Public Site v422 is live at https://babelshelf.com from Site source `b2786f38c35ea028fc541320346c9feaeac00c87`, saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_8dfd2694cd708191b4334197d64b3397`, deployment `appgdep_6b0957c23e3c81918cd5a371dc09f7f7`. The public `/build.json` returned build `f38890f9d8fb7b71` with 170 assets; public entry JS and JSEP WASM bytes, sizes and SHA-256 matched the candidate manifest. A real Granite embedding UI replay passes only on a four-note fixed corpus. Backup restore browser acceptance and synthetic Update-retention tests pass. In the current side-panel profile, Restore backup opened the browser file chooser; no backup was selected, and this is not confirmed to be Muse's audit profile, so the same-profile restore failure remains open. Real-model Repair retention remains unverified. Broad search stability, schedule answer validation, quota-limited Q4 acquisition and long-generation behavior remain open P0s. General release remains DO-NOT-SHIP.

A current-source real Granite 97M Memory Search UI replay passed on a fixed four-note corpus: a Japanese paraphrase returned the matching note and excerpt with Search enabled, and returned `No files` when Search was disabled. QUOKKA/BLUEBERRY candidate ordering repeated 4/4 at the runtime query layer. This does not establish broad-corpus relevance or answer-level handling of conflicting sources. Backup restore UI acceptance passed 4/4 and synthetic OPFS retention through Update passed 5/5. A separate live v422 two-profile restore round-trip also passed: one new note was selected from a backup with 30 expected conflicts and its exact body persisted in target IndexedDB after reload. Conversely, a live v422 isolated Chromium profile reproduced Q4 first-acquisition failure at 84%/889 MB with `QuotaExceededError`, despite a 11.66 GB storage estimate; resumable partial ranges remained stored but immediate retry hit the same cap. This profile could not proceed to model load/reply or retention checks. PR #175 now publishes incomplete pinned-model byte reporting and a confirmed cleanup action; it improves recovery but does not fix the effective write ceiling or prove a full Q4 reply. Muse's reported same-profile restore failure and real-model Repair retention remain unresolved. See [TEST-RESULTS.txt](TEST-RESULTS.txt) for exact build and delivery evidence.





Audit 20 P0 gates remain open: Muse's complete Q4 Decision graph and integrated Decision/tool call; restore failure in Muse's browser profile; real model retention through Update/Repair and constrained first acquisition; broad semantic and conflicting-source consistency; schedule answer validation/diagnostics; and long-generation timeout/partial-answer behavior. The operator-level JSEP/WASM fixture and synthetic/profile-isolated checks narrow these issues but do not close the Muse-specific cases. General release remains DO-NOT-SHIP. The user's side-panel profile and data were not changed.

## Historical deployment · 2026-11-24 JST

Audit 20 debug candidate is deployed to the existing public Site as v395. Product commit `8619a33fa4c12a277dbb708d1579bbb351db7a37` is merged to `main`; exact-head full GitHub quality run [45268941677](https://github.com/Unjuno/babelshelf/actions/runs/45268941677) passed all 20 stages. Local product build `77b1049a051523d5` has 170 assets and entry `index-C5mJU5ak.js`. Site source commit `0c1720b41e39f0bac310c7db188a2827ae41160d` was packaged as version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_8b7e59c93ccc81918582ed612b372b69`; deployment `appgdep_6b04b3fb66cc819192d9fd9faae79242` succeeded. `get_site` confirms the existing public project remains active at `https://babelshelf.com`; a fresh isolated browser context loaded build `77b1049a051523d5` and `index-C5mJU5ak.js`. The existing side-panel profile was then switched Online, updated in-app, and showed `App updated`; it loaded `index-C5mJU5ak.js` while its prior assistant turn, attached `Inbox/Buy milk.md`, and `Conversations · 1` remained visible. The profile was returned to Offline. Its text model was `Not prepared` both before and after, so this does not test model-asset retention. Prior v394 evidence remains below. A separate isolated first-acquisition stop at 480 MiB and the Repair/model-role retention gaps remain open.

The same product artifact's current source and deployment state is recorded above. This candidate also corrects the opt-in real-Decision browser test boundary and fail-closed expectation; the real D1 Q8 integration run passed 1/1. One offline-shell browser case under the Vite test configuration timed out waiting for `navigator.serviceWorker.controller`; it remains recorded as a failed precondition check, not a pass. The publication is for Muse/debugging and is not general release approval.

Follow-up source candidate `codex/offline-build-manifest` fixes a concrete controlled-worker bug found during the v395 profile recheck: `build.json` was not an ordinary cached asset, so controlled requests returned a false 503 even with a healthy current shell. The worker now serves its own build-pinned `{build, files}` manifest without network access. The generated build is `825dd06e8bbcd5e2` (170 assets, entry `index-C5mJU5ak.js`); focused product-worker tests passed 61/61, `npm run check` passed, and isolated Chrome fetched the exact manifest both Online and with DevTools network Offline while controlled by the real built worker. This source candidate has not yet passed exact-head GitHub CI or been published. It does not address the open model retention/Repair, Muse restore, Decision/tool integration, search-conflict, or schedule-validation P0s.

On 2026-11-24, another isolated public-site profile prepared, verified, and loaded the real Granite multilingual embedding model, then indexed four synthetic notes. In the Memory UI, Search ON returned `meeting-location.md` for Japanese paraphrase `会議の集合場所は駅のどの入口ですか？`; the conflict query `What is the secret word?` returned QUOKKA and BLUEBERRY as Meaning matches after the async search settled. With Search OFF, that same conflict query showed `No files`. This confirms the control changes UI retrieval in one four-note corpus/profile. It does not establish broad semantic quality, answer-level conflict handling, large corpora, revisions, offline behavior, or other browsers. No production profile was altered. Decision/Muse dispatch, Muse backup restore, schedule correctness, long-generation handling and feedback 405 remain open. General release remains DO-NOT-SHIP.

Product commit `bf2def4327ef52aec0956ee197b1e2f0f0e3cf17` is pushed to branch `codex/nov21-contextual-chat-followup` / PR #113. Product code commit `bf2def4327ef52aec0956ee197b1e2f0f0e3cf17` passed exact-head GitHub Actions run [45231520129](https://github.com/Unjuno/babelshelf/actions/runs/45231520129) on ledger head `9f688e965ff7fc7170a8518dad6ec754128c4ead`. This following documentation-only correction leaves the product artifact unchanged; exact-head workflow on ledger commit `c8b1e70be229c5505480340620314875ff5f4c9c` is tracked by run [45234904583](https://github.com/Unjuno/babelshelf/actions/runs/45234904583) and was in progress at last check. Debug Site v393 is deployed from source commit `db939dc4e2b2728efe95c2f800e5c1f005a4e92f`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_ce3863a53a408191a54f4d56a10815a1`; deployment `appgdep_6b047b66916081919297563c2d0707ff`. Sites reported archive-storage content hash `sha256:5066f33123a41443db1532f98da246a75bb3206dc9efc5d755da2c511e4693f2` (211 files /119,971,840 expanded bytes). The local `.tar.gz` file is 44,679,183 bytes with SHA-256 `8d5334981473614bed92612ff8bd078df1a6d3e1e82e898a7a772f28b591a913`. No-cache checks of `https://babelshelf.com` and the Site origin both return build `ed68b874e90f8927`, 170 assets, entry `index-CPwlzJLY.js` (265,834 bytes; SHA-256 `72f6eb7b32b0624d393360237dc1937f858893b0d6c089f5ebd46ccef24a5531`). This is a public debugging candidate, not general release approval.

Audit 20 debug follow-up candidate: product commit `4200b8bd29062c2294ac8f1489b9c1c12c0d82a4` is pushed to `codex/nov21-contextual-chat-followup`; latest ledger commit `4c7619837605a61588e6b39893e1727a38c6c027`; PR [#113](https://github.com/Unjuno/babelshelf/pull/113) remains open and unmerged. Product-head Actions run [45209738621](https://github.com/Unjuno/babelshelf/actions/runs/45209738621) and ledger-head run [45215626171](https://github.com/Unjuno/babelshelf/actions/runs/45215626171) passed all stages. Full local `npm run test:quality` completed successfully with exit code 0; build `37c10d6035042df3` has 170 assets and entry `index-OZVeikiu.js`. `npm run check` and `git diff --check` also passed. This change catches an optional Decision model load failure, leaves the failed `decision.load` activity visible, and continues the request through the Text planner unless the selection changed or the run was cancelled. A deterministic regression simulates the reported `GatherBlockQuantized`/`embed/Gather_Q4` load error and confirms a Text answer.

New opt-in real-model evidence on 2026-11-24: isolated Playwright Chromium downloaded the pinned D1 Q8 ONNX weights (405,883,392 bytes), verified the model, loaded a real ONNX session through the explicitly selected JSEP WASM backend, and classified the Paris statement as true (1/1). The worker intentionally skipped WebGPU because the pinned WebGPU runtime does not implement D1 Q8 `MatMulNBits`. This proves the current pinned D1 graph can load and classify through WASM; it does not validate the older Audit 20 `GatherBlockQuantized`/`embed/Gather_Q4` model/runtime pair, successful integrated chat/custom-tool dispatch, WebGPU execution, Muse's profile, or all data-preservation gates. Backup restore in Muse's matching profile, Search parity, model reacquisition/Repair paths, and schedule answer validation remain open. Keep general release at DO-NOT-SHIP.

The same day, the existing public BabelShelf browser profile was opened read-only to Settings → Local files. Clicking Restore backup raised the single-file chooser event and displayed “Choose a backup file. Nothing changes until you confirm a restore.” The chooser was dismissed without selecting a file, so no restore was attempted and no data changed. This confirms the entry point responds in this profile; it does not reproduce Muse's reported 16/16 failure or prove the import/restore stages in Muse's profile.

Public debug Site v392 was saved from Site source commit `8e3c3d5070d18fa9db6a85f9bfd2708ed24e9dc6` and deployed as `appgdep_6b045f939b3081919709d2d49cae6e65`. The exact 170-asset package (archive SHA-256 `ec65af9ebee23274ec51f00985f4bbf83d3868243123313992e4e028409bb0fe`, 118,988,800 bytes) serves build `37c10d6035042df3` and entry `index-OZVeikiu.js` with HTTP 200 from both `https://babelshelf.com` and the Site origin. The existing side-panel profile applied Update and Developer showed active worker `37c10d6035042df3`; its selected Text model still showed `Files present` and `Verified`. This is a single local profile check, not proof of all model roles or all Repair paths.

The earlier v391 candidate improved Restore backup error/cancel feedback and exposes whether the persistent semantic index is ready; Memory folder scope is applied before semantic ranking. This follow-up adds a user-visible Text fallback when the optional Decision model cannot load. Deterministic and full local quality checks are green, but they do not close Muse's matching-profile Restore 16/16 no-response, Search ON/OFF parity/conflict, model reacquisition, or remaining model/schedule gates. Exact test scope and current open gates follow; prior dated evidence below is retained as history.

### Prior snapshots and dated evidence (historical)

Audit 20 debug candidate product source commit `4fbc881ba2344b51b846bbce83815e490647088f` and latest pushed ledger commit `72ae5ff3af77b2a931be147074c7eae51b528e3d` on `codex/nov21-contextual-chat-followup` are in PR [#113](https://github.com/Unjuno/babelshelf/pull/113), which remains open and unmerged. Exact-head GitHub Actions run [45155177211](https://github.com/Unjuno/babelshelf/actions/runs/45155177211) targets `72ae5ff3` and is still running at browser system dependency installation; no CI pass is claimed. Local `npm run test:quality`, `npm run check` and `git diff --check` passed on build `400813a209347f37` (170 verified assets; entry `index-CgkLis6I.js`). Public debug Site v389 is live at `https://babelshelf.com`; Site source commit `45d778f6a9757069751b9b469fb1dfeecb881234`, saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_fe4bf530cd7c81919536e8097ab8aeb5`, deployment `appgdep_6b040d4cc5f88191a294298516bfdae9`, archive SHA-256 `b531778425a5615be4c2c7730569c092ad1ab1b65b58ed58396561afad859a6d` (211 files, 119,961,600 bytes). A fresh deployment-origin manifest returned the exact build; the existing `babelshelf.com` tab applied Update and Developer reported active worker `400813a209347f37` / `index-CgkLis6I.js`. Preserve the DO-NOT-SHIP status while any P0 remains.

The candidate avoids a known unsupported WebGPU attempt for the pinned built-in D1 Q8 route and reports its WASM choice. In Edge 158 with an actual WebGPU adapter, the pinned 405.9 MB D1 files prepared and hash-verified; before the change, WebGPU session creation failed on unsupported MatMulNBits, then WASM created a session and classified a true statement. After the change, the same real D1 model graph created a direct JSEP WASM session and classified the statement. This demonstrates a working session for the graph that includes `GatherBlockQuantized`; Audit20's `embed/Gather_Q4` error was on older build `95335123c7a30b70`, before the current v389 candidate's Q8-WASM route. It does not prove that WebGPU can run D1 or that the current chat/custom-tool path invokes Decision successfully. In the live side-panel profile, Text Q4 was `Files present` / `Verified`; Decision was `Not configured` and explicitly unused by the selected LFM3 native-tool model, so that profile cannot reproduce a Decision-selected turn without changing its text model. The Restore backup regression now clicks the visible control, observes the actual browser filechooser event, and completes generated-backup review/restore/reopen 1/1 in an isolated profile; Muse's 16/16 no-response remains unexplained. In the existing public app profile, Q4 remained `Files present` after v389 Update and Verify completed as `Verified`. This confirms Q4 file retention over one ordinary Update in that profile, but does not cover Repair, all model roles or exact network byte accounting; the three Muse reacquisition reports remain unexplained.

On 2026-11-23, an opt-in rerun of the real D1 worker test was attempted twice in its isolated Playwright profile. The model asset download was aborted by the Hugging Face Xet CDN (`net::ERR_ABORTED`) during preparation, before ONNX session creation; the worker correctly failed preparation rather than claiming a load. A third run with downloads disabled correctly reported `Downloads are off` because this profile has no D1 assets. Focused deterministic Decision/backend/routing/search/Coordinator regressions passed 108/108, `npm run check` passed, and the generated-backup chooser→review→restore→reopen browser flow passed 1/1. The ordinary opt-in D1 test skipped as designed. These runs do not contradict the separate successful 2026-11-23 real-D1 WASM session/classification evidence above, but no current real Decision-selected chat/custom-tool turn was verified. No product source was changed by these attempts.

Audit 20's four-phase follow-up adds decisive user-profile evidence but does not close the remaining gates: restore still had no response in 16/16 attempts and no alternate import path; restoring a trashed schedule definition restored its enabled schedule, and citation-note delete/restore preserved its expected behavior. A fixed-corpus semantic query succeeded when only QUOKKA was returned, but when retrieval also returned the stale BLUEBERRY fixture, the model rejected the conflicting evidence and emitted `S1:` / `S2:` internal labels that answer validation rejected. The same question had succeeded in an earlier run, so candidate selection remains nondeterministic at the product level. Test Search passing does not establish that Memory UI Search uses embeddings: ON/OFF produced identical results for four queries, and Japanese `フランスの首都` returned zero. Decision model session creation failed at ONNX `GatherBlockQuantized` / `embed/Gather_Q4`; custom-tool chat failed 2/2. These were observed on auditor build `95335123c7a30b70`; current build `400813a209347f37` successfully loads and runs the D1 graph through JSEP WASM, but actual Decision-selected chat/custom-tool dispatch remains unverified. Update/reload again showed model roles Not prepared, but the auditor did not capture before/after OPFS identity or transfer traces, so this remains a repeated symptom rather than proven deletion. Healthy in this audit: edited note revisions were followed with v2 citations; offline chat/schedule, schedule once-disable, same-minute serialized runs, notifications, and Restore defaults matched expectations. Feedback remains HTTP 405; long chat still timed out at 300 seconds without a partial answer. General release remains DO-NOT-SHIP.

Full local quality workflow passed with exit code 0 on the exact candidate build: Settings 38/38; editorial 38/38; device handoff Chromium and WebKit 38/38 each; app update/recovery 3/3; storage-startup 1/1; offline process and installed-PWA passed, along with all earlier workflow stages. Synthetic OPFS retention and offline checks do not establish actual model-file retention across a public update. Audit 20's four-query Memory UI Search parity, Japanese no-result and BLUEBERRY/QUOKKA conflict remain open pending a repeated fixed-corpus UI comparison. Schedule greeting/no-note knowledge failures, 300-second long-chat timeout with no partial answer, feedback HTTP 405, quota-constrained Q4 preparation, and physical iPhone/Android acceptance also remain open. General release remains DO-NOT-SHIP.

Product candidate `1ba2e02ef9b1748210ba346f3e72c77e3eb7f82e` on `codex/nov21-contextual-chat-followup` (PR [#113](https://github.com/Unjuno/babelshelf/pull/113), open) builds as `95335123c7a30b70` (168 verified assets; main bundle `index-CW6wWGKo.js`). Exact-head GitHub Actions run [45017476496](https://github.com/Unjuno/babelshelf/actions/runs/45017476496) passed all stages. Public debug Site v386 packages that build; direct no-cache requests to `https://babelshelf.com/build.json` and its entry bundle report build `95335123c7a30b70`, 168 files, and HTTP 200. Site version is `appgver_f8e59a048bc48191a079239dbb5d92f9`, source commit `960618fbb116def0cb4aae06e534910416920d56`, deployed as `appgdep_6b02d8ff93588191939c02d18335d597`. This is a debugging deployment; general release remains DO-NOT-SHIP.

The candidate passed the full local `npm run test:quality` workflow and `npm run check`. It includes two follow-up corrections: deictic advice about a prior option retains the bounded dialogue needed to understand it, and copying an unverified partial answer into Memory preserves its partial provenance. New regressions cover both. The separate-profile backup restore UI test exports a note, restores it through the file chooser, confirms `Restore new`, and opens the exact restored body; it passed within Settings 38/38 and the full quality workflow. This proves one ordinary restore-new case, not Muse's reported 8/8 no-response or every backup shape. Audit 18's exact schedule failure record was not retained, and Muse-specific feedback/restore failures remain unreproduced. The candidate is deployed as a debugging build, not approved as a general release. Physical-device evidence is also incomplete; general release remains DO-NOT-SHIP.

After Audit 19, the follow-up candidate `95335123c7a30b70` was built with 168 assets (`index-CW6wWGKo.js`). It adds Schedule to Memory Home while preserving the existing Memory-root entry. Navigation tests pass 3/3, the full local quality workflow passes, and exact-head GitHub Actions run 45017476496 passes. Site v386 is deployed; a fresh isolated local-browser flow confirmed the Memory Home → Schedule route. The existing public side-panel PWA retained its prior session and was not forced to adopt the new worker; server artifact delivery is verified independently through the live build manifest and bundle. The app Update click/build adoption in that existing profile remains unverified.

Audit 19 on public v385 reconfirms source-free schedule failures: greeting failed with `The model repeated the schedule prompt`; France-capital failed 0/2 without a note and succeeded when the matching note was restored; `3+3` failed immediately with `No matching notes`. A prior activity-summary claim of France 2/2 improvement was erroneous; the detailed runs were 0/2. The exact France prompt, feedback request/response trace, and restore interaction trace were not retained. Muse reports Restore backup no-response (4/4 this audit, 12/12 cumulative), feedback HTTP 405 (0/2), and all models unprepared after update with Q4 reacquisition (~1,049.6 MB / ~7 min); the latter is observed after updates, but causation is unproven. An earlier safe endpoint probe established that GET returns 405 while OPTIONS and an invalid POST are accepted as 204 and 400 respectively; it does not reproduce Muse's browser POST failure. Long chat again timed out at 300 s without a partial answer. Schedule definition deletion now shows an impact warning in confirmation, but follow-up operation/toast feedback remains silent. The Schedule navigation issue is fixed in the deployed debug candidate; no other Audit 19 blocker is declared fixed by this change. General release remains DO-NOT-SHIP.

On public v384 in the existing side-panel browser, one real-model `What is the capital of France?` Run now completed in 3 seconds and answered Paris, but its saved answer contained a raw `</think>` marker and duplicated sentence. The exact prefix and suffix matched. The local fix strips that prefix only when the post-marker prose is the same answer; distinct prose on both sides remains. Regression tests cover both. This one v384 output is not a general model-quality test, and the local fix has not yet been replayed against a real model. The temporary QA schedule was moved to recoverable Trash; no permanent deletion occurred.

### Audit 19 · public Site v385 · 2026-11-22 JST

Muse confirmed build `064f6378b888213a` / `index-DOB_F15s.js` three times. Update was performed from the app UI; no Repair screen appeared. The auditor corrected the earlier France summary: its two detailed no-note runs both failed (`Not enough evidence`), so the actual result is 0/2, not 2/2. A matching Paris note allowed the same question to succeed. Greeting failed after 2m41 with `The model repeated the schedule prompt`; `3+3` failed immediately with `No matching notes`. The exact failed schedule prompts and run records are unavailable. Do not weaken source validation or treat the free-knowledge schedule path as accepted.

Restore backup produced no visible response in 4/4 attempts (12/12 cumulative). Feedback failed 0/2 with `Feedback service returned 405`; this specific browser request was not retained. A GET to the configured Worker endpoint returns 405 by design; OPTIONS returns 204 and an invalid POST returns 400, so the live endpoint's generic GET behavior does not explain a failed browser POST. No valid feedback was submitted in this follow-up. All models appeared unprepared after the two latest updates and Q4 had to be reacquired (~1,049.6 MB / ~7 minutes), but the old worker's Repair failure and lack of a before-update storage measurement leave causation unknown. Do not claim that the update deleted model assets.

The 300-second chat timeout without a partial answer recurred. Decision still unloads Text and does not show Loaded status; `Select action` appeared only in a long failed turn. Schedule-definition delete confirmation now explains the enabled schedule impact, while subsequent operation feedback remains silent. The report says `Schedule` is absent from Memory Home and definitions are reachable only through Schedule UI. The audit also records the post-run control lock did not recur (controls returned within 37 seconds). These are independent observations; do not re-open that closed UI issue without a new reproduction. General release remains DO-NOT-SHIP.

The public debug Site was advanced from v384 to v385 using product build `064f6378b888213a` and 168 verified assets. Site source commit `9fe2dfe86fda1c34735ebafb29e12821f2f1b31e` was pushed to the Site's configured source branch, saved as version `appgver_29fb99f331ec819194d8f9d185820a5b`, and deployed successfully as deployment `appgdep_6b02868a6af881918a01212fc1a7d594`. The public custom URL remains [https://babelshelf.com](https://babelshelf.com), Site access remains public, and `get_site` reports latest version 385. The deployment is for debugging; schedule answer quality, other P0s and physical-device acceptance remain open, so general release remains DO-NOT-SHIP. The schedule-definition deletion impact warning had been fixed and deployed in v384.

On v384 in the existing side-panel browser, loaded built-in Decision `Open d1 · 600M · Text decision` on WebGPU, then switched back to the LFM3 Text model; role residency evicted and reloaded as designed. An ambiguous LFM3 request with Decision selected still ran the native tool planner instead of Decision classification: no `Decide` phase, 8 Select-action attempts, 30,737 prompt tokens, 893 generated tokens, 192.6 seconds and 7 tool calls before Stop. Code inspection confirms native-tool-call LFM3 explicitly bypasses the optional Decision classifier. Added a Models-screen disclosure and a regression test; Settings passed 37/37. This clarifies the supported routing contract but does not prove Decision inference on a compatible JSON-planner model or fix the observed long tool loop. v385 deploys that disclosure, but it does not add live compatible-planner inference evidence.

The current full-quality pass is deterministic PC/browser evidence, not full real-model or device acceptance. In the side-panel browser on v384, the existing LFM3 Q4 model was already present; after a local verify/load it ran on GPU (25/25 layers). A manual rerun of the existing `say hello briefly` schedule returned `Hello! How can I help you today?` in 10 seconds, with 1 model call and no recovery. A later explicit D1 preparation downloaded 405.9 MB of weights plus a 27.4 MB runtime, verified the files, and loaded Decision as `Loaded · webgpu`; Text changed to `Unloaded`. Loading Text restored `Loaded · GPU active` and left Decision unloaded/loadable, confirming role-switch eviction and reload in this browser. With D1 selected and loaded, an explicit note request bypassed Decision and produced `Saved · Inbox/TANGERINE-5842.md` rather than the requested title; a factual question took the direct Text answer path. An ambiguous follow-up request produced no `Decide`/`decision.classify` phase: LFM3 Text `Select action`/search/list-folder work repeated to 8 attempts, 30,737 prompt tokens, 893 generated tokens, 192.6 s generation and 7 tool calls before manual Stop; the draft was restored. Code inspection explains the bypass: built-in LFM3 registers `native-tool-calls`, and `decisionMayRouteRequest` excludes that protocol. This is intentional architecture, but the UI did not disclose the limitation; added a visible Models notice and regression (focused test 1/1 passed). Decision inference remains unverified on a compatible JSON-planner model. Decision selection was restored to `Not configured`, Text was reloaded to GPU, and the test note was moved to Trash (recoverable); downloaded D1 assets remain in the local browser profile. This is one successful current-candidate schedule replay, not a resolution of Muse's intermittent failures. The exact failed schedule prompt and per-run Activity/answer were not retained, so that failure cannot be replayed exactly. Open gates include source-free schedule answer correctness, verified Decision inference/result correctness, real 300-second partial-answer retention, Muse-specific backup and feedback failure reproduction, constrained-profile Q4 acquisition and physical iPhone acceptance. One synthetic QA feedback row remains in the development D1 database; one isolated backup restore succeeded. These do not explain Muse's repeated failures. Product source is pushed to `Unjuno/babelshelf` on the focused branch and PR #113; it is not merged. Site source commit for debug v385 is recorded above; this deployment does not change the product PR merge or general release gate. Current-candidate focused browser rerun passed 48/48 (`settings-home.spec.ts` and `schedule-memory-ui.spec.ts`); deterministic scheduled-answer, task-record, task-status and backup-state tests passed 76/76.
The startup path now bounds both normal and recovery IndexedDB opens. A pending
database open displays a recovery page after 15 seconds, closes a connection
that succeeds late, and does not delete or reset saved data. This resolves the
known indefinite database-open wait in focused deterministic and browser tests.
It does not explain the separate intermittent WebKit batch failure seen once:
trace showed all app resources returned HTTP 200, the page briefly rendered the
storage gate, then the React root became empty. No console/page error or failed
request appeared in that isolated trace; the same case passed three times
alone and the complete 38-test WebKit handoff then passed. Keep this recorded as
an intermittent risk until further runs establish stability. See the latest
dated entry in [TEST-RESULTS.txt](TEST-RESULTS.txt).

This candidate routes source-free scheduled requests through bounded plain-text
answering, retains source-backed schedules on the evidence-aware path, rejects
prompt echoes/internal output, and preserves the bounded rejected candidate and
aggregated retry measurements. Search readiness is now reported independently
for files, runtime and loaded model; Check runtime gives visible feedback. The
product-worker/cache changes cover immutable-asset quota fallback and preserve
historical caches; isolated update, offline process and installed-PWA acceptance
all passed on this build. The side-panel Chrome page also showed the expected
visible Search runtime failure when runtime files were not prepared.

Release remains DO-NOT-SHIP for general release. No real-model generation was
run on the exact local candidate in the preserved isolated profile: its partial
LFM3 Q4 file is
989,855,744 bytes, preparation returned `QuotaExceededError` despite a 10.7 GB
`navigator.storage.estimate()` availability estimate, and the quota-enforcing
layer is unknown. Before the v382 debug deployment, the public side-panel app
in an existing Windows Chrome profile had the exact pinned Q4 asset already
present, passed Verify, loaded as `GPU active`, and answered `4` in a new chat;
this did not exercise a new download or the local candidate. Thus Q4 is not
generally unsavable, but first-acquisition reliability in constrained profiles
remains open. That pre-v382 public profile showed active worker
`4844b1b70599ee68` and page bundle `index-BNrCVlks`. Existing model/OPFS data and browser profiles were not cleared
or deleted. The iPhone was unavailable; `phoneuse status` showed HID active but
Bluetooth disconnected and screen mirroring stopped. Therefore physical iPhone,
CPU/WASM schedule replay, real-model schedule quality, Muse-specific feedback
failure reproduction,
production prepared-model transfer accounting, public-client adoption and the
reported 25-item Trash graph remain open. At the user's request, Site v383 was
deployed as a public debugging candidate for Muse; its public `build.json`
matches the candidate exactly. This does not close those gates or change the
DO-NOT-SHIP assessment. The Site source repository is separate from the product
GitHub repo; no product-repo source push or PR was made in this deployment.
Older dated observations below remain tied to their stated builds. PR
[#111](https://github.com/Unjuno/babelshelf/pull/111) was merged to `main` as
`d4583efe9ffa8ed4b2b70d2cab13166ed6f47b9a` after its exact-head quality run
passed. The post-merge `main` run
[#44882483220](https://github.com/Unjuno/babelshelf/actions/runs/44882483220)
also passed all stages in 13m50s. This updates product source and CI only; it
does not close the model, physical-device, or schedule-quality gates.

### Debug deployment · Site v382 · 2026-11-22 JST

At the user's request, the exact local candidate build `e856b3e336bc171e` (168
verified assets) was deployed to the existing public BabelShelf Site so Muse
could audit it. The Site version is 382; its Site-source repository commit is
`39d5ef26f248995dc07746b54399ce552b4ec009` on that repository's `main` branch.
The saved version is
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_a3375b5978c88191878048ddc3301439`
and the successful production deployment is
`appgdep_6b01c024872481918118124c1070e650`. The current public custom URL
remains [https://babelshelf.com](https://babelshelf.com).

Before saving, the Site staging script copied `design/prototype/dist/app`,
retained current and previous build assets, and the delivery verifier confirmed
ONNX WASM gzip/identity bytes, method handling, offline-shell byte
identity/headers, and mutable-shell cache policy. The Sites deployment returned
`succeeded`. In the side-panel browser, the normal app Update flow was invoked;
Settings → More → Developer then showed active worker `e856b3e336bc171e` and
page bundle `index-CN26EzvF`. The saved Developer report was marked as belonging
to another build and was not treated as current evidence.

This is a public debugging deployment, not a release-gate pass. The P0 gates
for constrained-profile Q4 acquisition, current-candidate real-model and
schedule acceptance, and physical-device behavior remain open. No product
source was pushed to `Unjuno/babelshelf`, no PR or merge was made, and no
candidate real-model inference was run during this deployment.

### Audit 18 follow-up · local changes · 2026-11-22 JST

Muse confirmed that schedule-answer behavior depends on whether supporting
Memory exists: the same France-capital prompt failed without a note (0/3) and
passed with a note, while greetings and `3+3` also failed. The current source
already routes a bounded set of source-free prompts and explicit calculations
away from Memory search; deterministic schedule tests cover those cases, but
they do not explain the conflicting live observation. The exact failed
France-capital prompt was not recorded; routing now also strips a bounded
trailing instruction such as “Reply in one short sentence” before classifying
the capital question. A focused regression passes, but this is not proof that
it matches Muse's prompt. The schedule editor now
discloses that schedules do not browse the web and that personal-record prompts
need matching Memory sources. The focused schedule browser test passed, and this
candidate is included in public debug Site v383; it is not general-release
acceptance.

The backup Restore button was exercised through the normal file chooser on the
live v383 Site in an isolated browser profile. A 29-record archive was
exported, its synthetic QA note was removed from the isolated database, then
`Restore new` committed that note; its body token was read back successfully.
The test note and Trash entry were then removed. One existing-record conflict
was reported and kept. This verifies a normal single-new-file restore, but does
not reproduce Muse's 8/8 no-response or cover all restore conflict scopes.
The deployed feedback Worker answered the synthetic QA POST with HTTP 201 and
the UI reported `Sent · saved for product development`. A narrow read-only
remote D1 query found the matching synthetic row (`category=bug`,
`app_build=NULL`); this expected row remains in the development database.
This confirms one valid feedback delivery, not the auditor's specific failures
or all error cases. The UI keeps a failed draft and surfaces an HTTP
status/service error code; a browser test with a mocked 503 passed.
Decision/Text eviction is the current explicit
memory-protection policy; Decision model load/use still lacks current real-model
acceptance. When generation fails after streaming prose, the latest preview is
now saved as a dialogue answer marked `Partial · not verified`; explicit Stop
does not retain partial text. This has a deterministic workflow regression,
and `npm run test:submission` passes 120/120. After a schedule run settles, the
action sheet now reports its completion/error and explains why Run now remains
disabled until the sheet is reopened; the repeated-run browser test passes. A
real 300-second model timeout and live post-run behavior have not been repeated.
At first these product changes were local; the candidate was later published
as debug-only Site v383 described below. The follow-up live-browser restore
and feedback checks above were run against v383. This does not mean a P0
real-model gate passed.

### Muse Audit 18 report · Site v383 · 2026-11-22 JST

Muse reports (and confirms that the exact prompt and per-run record were not retained) the France-capital schedule failed 0/3 without a Memory note and
succeeded with a note containing `Paris is the capital of France.`; a separate
PLUM-4821 note-reference prompt also succeeded. Greetings and `3+3` failed.
This supports the observed distinction between source-grounded and
source-free runs, but the exact France prompt text is unknown, so the reported
source-free classifier path cannot yet be reproduced from the audit record.
The candidate already warns that schedules do not browse and that
personal-record requests need matching Memory. Do not change evidence
validation or route heuristics solely to match an unrecorded prompt.

The following candidate fixes were confirmed by synthetic/local tests only,
not by Muse's live-model run: update preserves the prepared model; a second
Run now tap is ignored; Search model Prepare and standalone Prepare text model
respond; Once schedules turn off after success; Restore defaults warns that
Online becomes Offline. Schedule source-free real-model correctness remains
unresolved. Backup restore was verified for one isolated new-record case, and
feedback delivery plus its D1 row were verified with one synthetic QA record;
broader restore conflict behavior and Muse's reported feedback failure remain
open. Decision-model execution and Text return, real 300-second partial-answer
persistence and live post-run retry controls remain open. The active-schedule-definition deletion warning was reproduced on v383 and fixed in v384. Audit 18's prior long-running generation issue and answer/history/
notification consistency need exact prompt/model/route evidence from v383.
Muse confirmed the exact failed prompt and per-run Activity/answer candidate were not retained, so the schedule mismatch cannot currently be mapped to an exact route. The general release remains DO-NOT-SHIP.

### Debug deployment · Site v383 · 2026-11-22 JST · build `dd4af0ed569fa915`

At the user's request, the exact local app artifact `dd4af0ed569fa915` (168
verified assets) was deployed to the existing public BabelShelf Site so Muse
can test the candidate. Site source commit `c08c7f6465b51849e7c8e4d15cb7c82e16d0dda6`
was pushed to the Site's separate source repository `main`; product repository
`Unjuno/babelshelf` was not pushed or merged. Version 383 is saved as
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_0f7c8d4583a08191b6b5dc0dc6fc5dcc`.
Production deployment `appgdep_6b01e357263c81918f57ef1e2db4325c` returned
`succeeded`; `get_site` then reported version 383 and live URL
`https://babelshelf.com`. A direct GET of `/build.json` reported build
`dd4af0ed569fa915`, 168 assets and `index-COrGjEFZ.js`.

The archive contains 208 files, size 111,790,080 bytes, with content hash
`sha256:2d199c4a9204340215fe29fab93fca8eb7472f54fd0e79e057208bed30e68202`.
Before saving, the delivery verifier passed ONNX WASM gzip/identity bytes,
method handling, offline-shell byte identity/headers and mutable-shell cache
policy. `release-source.json` records the product base commit
`964778a1e8ec4ce1c770ad0d645065094ba95c5e`, that the product working tree was
modified, and purpose `debug-candidate-do-not-ship`; this avoids presenting the
uncommitted product changes as a GitHub commit. No real-model inference was
performed after deployment. Q4 first-acquisition, scheduled answer quality,
Decision execution, feedback delivery, long-generation timeout, physical
device and other P0 gates remain open. General release remains DO-NOT-SHIP.

### Q4 saved-model verification · 2026-11-21

On public app worker `4844b1b70599ee68` / page bundle `index-BNrCVlks`, the
side-panel Windows Chrome profile already contained the exact Q4 asset at the
manifest SHA-256 filename and full 1,049,615,680-byte size. Storage Estimate
reported quota 11,834,850,882 bytes and usage 1,097,432,642 bytes. Verify
completed as `Verified`; Load completed as `Loaded · GPU active`; then a new
conversation returned `4` to `What is 2 + 2? Reply with one digit.` Activity
recorded 1 model attempt, 300 prompt tokens, 2 generated tokens, 59 ms token
counting and 11.0 seconds text generation. No model download occurred during
this verification because the pinned asset was already present. The browser's
Developer panel also held an older test report, explicitly marked as a
different build; the acceptance above is from direct interaction on the
current page, not that report.

This establishes that the default model is valid and can be saved, verified,
loaded and used in at least one real browser profile. It does not reproduce a
new download in this profile. Earlier isolated-profile downloads failed with
`QuotaExceededError` near 0.86–0.99 GB despite about 10.7 GB reported available;
the app received the browser storage error, but available evidence does not
identify whether an automation-profile limit or another browser quota caused
the discrepancy. Retained model partials and user data were not modified.

### Candidate follow-up · b1a23f2fd12b9f98 · 2026-11-21

Final candidate verification (2026-11-21): build `b1a23f2fd12b9f98` contains
168 verified assets. The exact built app passed the full `npm run test:quality`
command with exit code 0, including root/prototype suites, Chromium and WebKit
acceptance, app update 3/3, offline-process, and installed-PWA (`pass: true`).
The prototype suite was rerun after its final diagnostic regression was added
and passed 2,099/2,099; scheduled-answer passed 20/20. The updated direct
source-free scheduled-answer path keeps source-backed prompts on grounded
validation, and a repeated prompt echo is a failed run with its bounded
candidate and aggregate call/token/timing evidence retained. This final path has
deterministic coverage but no real-model replay on the candidate because the
browser cannot finish model asset storage. In the side-panel browser, Search
Check runtime returned the visible state `Search runtime is not prepared ·
choose Prepare runtime`; no 123 MB Search model download was started.
`phoneuse status` reported HID active, Bluetooth disconnected and not mirroring;
no physical phone input occurred. The release remains DO-NOT-SHIP and the public
Site was not changed.

OPFS concurrency and error-report follow-up (2026-11-21), current local
candidate `4b4cdd5c39e56392`: a code review identified that a stale range writer
could truncate a larger committed prefix after observing an outdated start
offset. The OPFS writer now checks the committed file size after acquiring its
exclusive handle and refuses a stale offset without writing or rolling back a
range it does not own. Pinned-asset truncation and recovery trimming similarly
check expected size while holding the writer lock. The LFM3 asset Worker now
preserves bounded download error metadata (`code`, completed bytes and asset
count), so the UI can report the progress that was already retained on disk.
Focused OPFS, Worker protocol, schedule-answer and model-control tests passed
45/45. `npm run check`, `npm run build:app` and `git diff --check` passed; build
contains 168 verified assets. The full quality command stopped at two browser
startup flakes; all following stages passed when run separately, and both
failed cases passed in isolated reruns. This is not a single-invocation green
quality result.

The isolated local browser still cannot complete the pinned real-model write:
the Q4 preparation UI reports a storage error despite a 10.7 GB Storage Estimate
available reading. No model integrity verification, load or inference was
completed on this candidate. `navigator.storage.estimate()` is an estimate;
it does not establish the effective write limit. The model, OPFS partials,
browser data and QA context were left intact. No public GitHub or Site update
was made because the real-model, physical-device and other release gates remain
open.

Service Worker self-script follow-up (2026-11-21): a read-only check in the
isolated audit Chrome tab confirmed that its active worker returned HTTP 503
for `fetch('/sw.js')` with `Local app asset missing...`. The fetch handler now
leaves requests for its own script URL to the browser/network. The worker unit
regression passed, and the isolated Chromium app-update workflow passed 3/3,
including a legacy worker that blocks the script before update and a new worker
that serves the current server script after activation. The same existing audit
tab attempted installation of build `46ff3aed8bf61509`, but its installing
worker became `redundant`; there is no captured install reason, so real-profile
update remains unverified. A direct HTTP check independently fetched every one
of the candidate's 94 install-shell assets and verified status, exact byte
length and SHA-256 (94/94); this does not prove the browser's install-time cache
write. A separate clean Chrome profile installed the candidate after the user
explicitly selected Prepare offline app: its active worker reported build
`46ff3aed8bf61509`, and `fetch('/sw.js')` returned HTTP 200. This confirms the
fresh-install path, but not migration of an existing worker. The existing audit
profile's OPFS contains a 419,430,400-byte pinned
model prefix and a 266,211,217-byte `.crswap` tail in
`babelshelf-text-lfm3-v1`; neither was changed. No site data was cleared.

Real-model preparation attempt (2026-11-21): on a separate clean Chrome isolated
context, the exact 1,049,615,680-byte LFM3 Q4 asset was approved in the UI and
downloaded through the built dedicated OPFS worker. At 855,638,016 bytes the
browser returned a storage error although `navigator.storage.estimate()` still
reported 10,737,418,240 bytes available (quota 11,630,379,348; usage
892,961,108).
The file remained at the completed 16 MiB boundary, with no `.crswap`; the UI
said completed ranges remain. This reproduces the write limit in a fresh
profile and confirms the new direct writer avoids a second staged file, but
does not allow integrity verification, model loading or an answer. The
downloaded partial model remains local in its isolated QA profile and was not
deleted. The prior audit profile's 419,430,400-byte model and `.crswap` were
also preserved.

LFM3 OPFS range-write follow-up (2026-11-21): the audit Chrome profile retained
419,430,400 bytes of a pinned model and a 266,211,217-byte `.crswap` staging
file after a download attempt failed. `navigator.storage.estimate()` reported
11.6 GB quota and 888 MB origin usage, but a subsequent OPFS write was refused
with `QuotaExceededError`. The existing `createWritable({keepExistingData:true})`
range path can stage a second large copy. Pinned LFM3 downloads now run in a
dedicated module worker and use `FileSystemSyncAccessHandle` for direct writes;
retry truncates only a partial trailing range to the prior 16 MiB boundary and
preserves committed ranges. A 16 MiB+37-byte interruption fixture verified that
retry fetched/wrote only the final 37 bytes and preserved the first range.
The packaged worker was smoke-checked in Chromium (`allowNetwork:false` returned
the expected `Downloads are off`). No model bytes were removed. The browser
still could not allocate a small probe file, so the 1GB download and model answer
remain unverified.

Feedback delivery follow-up (2026-11-21): the feedback Worker was run locally
against its local D1 binding. After applying the existing migration, the valid
POST received 201 and a local read-only count saw one row; the CORS preflight
returned 204. The QA row was deleted and verified absent. API unit tests passed
3/3. This validates local Worker/D1 handling only: a valid write was not sent to
the public D1 service, so the audit's deployed feedback delivery failure remains
unresolved. The temporary Wrangler state is local and ignored.

`npm run test:quality` passed on candidate `5556a90380450fbc` (168 verified
assets): root tests 278/278, prototype tests 2,089/2,089, product acceptance
9/9, editor 28/28, schedule/Memory/toast UI 26/26, Settings UI 33/33, editorial
38/38, iOS-handoff UI 38/38 in Chromium and 38/38 in WebKit, and remaining
quality commands including offline process and installed PWA. Focused
pinned-assets and scheduled-answer tests passed 32/32. These are deterministic
and browser UI checks; they do not establish live model quality, storage write
capacity, feedback delivery or physical iPhone behavior. Release remains
DO-NOT-SHIP and no deployment/publication was made.

Audit 17 follow-up, PC-only local candidate (2026-11-21): model preparation and
app update now use visible in-app confirmation sheets with model-size/retention
disclosure; cancelling Text model preparation was verified not to start a
download. Search settings now explain that a model must be selected and that
downloads must be enabled before Prepare can run. Restore defaults confirmation
now says Connection returns to Offline. Run now keeps its action sheet open
after an attempt and leaves the action disabled until the user closes and
reopens the sheet, so a second tap cannot reach another schedule;
completed one-off schedules are projected as off/disabled without rewriting the
canonical schedule. Source-free scheduled echoes receive one bounded repair and
retain a rejected candidate/reason if still invalid; general capital questions
are routed to source-free prose. Build `6a3c4424b42ea633` has 166 verified
assets; `npm run check` passed. Focused UI checks passed for app update (3/3),
Text preparation confirmation (1/1), Search model explanation (1/1), Restore
defaults disclosure (1/1), one-off schedule status (1/1), and repeated Run now
tap guard (1/1); scheduled-answer and task unit tests passed 41/41. No real-model or physical iPhone verification
was performed in this follow-up. Phone Use currently reports Bluetooth
disconnected and not mirroring. The remaining audit blockers, full quality
workflow, GitHub publication and Site deployment are still open; this local
candidate is not a release approval.

Audit 17's public-build report (`8b2112c83968872f`) still marks the release
DO-NOT-SHIP. It reports intermittent schedule answer validation, a second Run
now tap opening a different schedule, silent Restore backup / Search / model
preparation controls, failed feedback submissions, and a once schedule left
enabled. The local follow-up fixes a confirmed Search worker packaging defect:
Vite had copied the two conditional TypeScript embedding workers as `.ts`
assets, which the browser could not execute as module workers. They are now
explicitly compiled as worker bundles, and the product build rejects
non-JavaScript embedding workers. The exact local PC browser build starts the
worker and returns a runtime-not-prepared result instead of `Embedding worker
stopped`; model/runtime acquisition and semantic search success remain
unverified. The Run now action sheet remains open and disabled after an attempt
until the user closes and reopens it; its focused Playwright regression passes.
A bare `3+3` schedule has a local calculator regression and passes without
model or Memory search.

The isolated PC Chrome profile reproduced model-storage quota failure after
406.3 MB had already been committed, despite `navigator.storage.estimate()`
reporting about 11.2 GB available. The new UI reports storage pressure and
states that committed download ranges remain. Retrying on the exact candidate
showed this message; no browser data was cleared. This is evidence about this
remote browser profile, not a general browser or iPhone storage limit. Local
candidate build `b61280113935cb2c` has 166 verified assets; `npm run build:app`,
`npm run check`, focused unit tests, and the repeated-Run-now Playwright case
passed. The candidate is not deployed. Schedule greeting / general-knowledge
results on the external audit and physical iPhone WebGPU load remain open; no
real-model reply was run in this follow-up.

The local LFM3 adapter now reuses a verified OPFS snapshot marker across page
and worker restarts, keyed to the selected model revision, expected SHA-256,
size, and file modification time. Explicit Verify remains a full SHA-256 check;
uncertain/mismatched metadata falls back to hashing. On the public Windows
Chrome 157 profile, build `8b2112c83968872f` reduced the Performance sample's
model-load display from 50.1 s on the first run to 14.3 s after a page restart.
The second run's report records 8.675 ms verification, 14,226 ms runtime load,
WebGPU and 25/25 observed GPU layers; its 50-token sample produced 84 tokens
at 7.06 tokens/s (11.40 decode tokens/s). This is one browser profile and one
bounded sample, not an inference-kernel, CPU/WASM, mobile, quality or sustained
performance claim. Full local quality workflow and the post-deploy real-model
timing sample passed. Site v381 is live with this exact app build.

The product candidate is local on `codex/nov21-release-gates`, seven commits
ahead of its existing remote counterpart. Project guidance specifies
`codex/ui-design-handoff` as the only push target, but that remote branch is
absent. No source push, PR, merge, or matching-head GitHub CI was performed;
`main` remains unchanged. Site v381 is live from the verified artifact. Source
publication and physical iPhone model acceptance remain open.

Windows-side permission was granted for Phone Use and the physical iPhone
session resumed. The public Site v380 Quick model test reached the LFM3
`model-load` stage with prepared files/runtime and no download, but failed near
the ten-minute hard limit before generation. The persisted handoff identifies
the stage but not the detailed failure code; do not infer that the timeout
itself proves WebGPU allocation failure. The client intentionally treats a
silent LFM3 load as active for up to that hard limit because the pinned runtime
has no load heartbeat. Existing CPU fallback only handles explicit, allowlisted
WebGPU failures after confirmed cleanup; it cannot safely recover an opaque
silent timeout. No timeout increase or silent CPU fallback was made. This is a
reproduced physical-device release blocker and requires a diagnostic that
distinguishes WebGPU preflight, tensor transfer/allocation, and runtime load,
followed by an actual iPhone model reply before closure.

The product candidate also contains the earlier Site v380 changes; see the
latest follow-up above for current GitHub and Site state.

### Latest release · Site v380

PR [#110](https://github.com/Unjuno/babelshelf/pull/110) remains the latest
merge to the product repository's `main`, at
`684b5c773d8d986835895dbceabc41c16ed00c9a`. Its exact-head Local PWA quality
workflow [44707352356](https://github.com/Unjuno/babelshelf/actions/runs/44707352356)
completed successfully in 14m36s. The product candidate containing the
Japanese schedule-answer fixes is locally committed as
`a3021b7a360a19a9815bb6ef6949269b87e0c3c9` on `codex/nov21-release-gates`;
it has not been pushed to the product GitHub repository because the required
remote branch `codex/ui-design-handoff` is absent. Its app build
`a684409fdab5774b` has 166 verified assets and passed the full local quality
workflow. Site v380 was built from Site-source commit
`0e651dba74ebe750f2d7570ecb6adc811dd68f81` (version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_2b6decc6ae0c81918e709fdb70d128b2`)
and deployed as `appgdep_6b008c7bcf548191bb29824209131602`. Archive SHA-256 is
`750db6e8efc1e014c346a0c4430f0a62ab7c20584c6ad1bf3344f41f4713ae20`;
206 archived files, 110,684,160 bytes. The public audience and custom domain
`https://babelshelf.com` were retained. Direct requests to `/`, `/build.json`
and the referenced entry bundle returned HTTP 200; the manifest reports build
`a684409fdab5774b` and 166 files. This deploys the verified product candidate
to Site while product GitHub publication and matching-head CI remain pending.

On 2026-11-21, after the user granted Windows-side Phone Use permission, the
public app was opened in iPhone Safari 27.2 on iPhone 18,4. The v380 browser
bundle `index-CYwtwqXs.js` loaded and Developer app checks reported build
`a684409fdab5774b`, 9 ready, 2 need review and 2 not checked. Model reply was
not run by that check; GPU capability only established browser availability,
not model GPU placement. A previous v379 Quick request had failed in
`model-load` after 311,613 ms with `text_model_load_stalled`, before generation.
On the v380 follow-up, Models showed the selected LFM3 Q4_0 files as `Files
present` and the runtime as `Prepared`. Developer Quick explicitly said “No
download”; it then remained in model-load for roughly 10 minutes before
failing. The saved result says `Model result · Failed · model-load`, with
0 ready, 1 need review and 2 not checked; Model files is Failed and Model reply
is `Failed · model-load`. No answer was generated. The 5-minute idle-stop did
not recur, but the physical load still did not complete. Safari reported
`standalone:false`; this was not a Home Screen PWA or offline restart test. The
bounded report lists configured engine/backend as `wllama-lfm3` / `webgpu`,
which does not prove GPU execution. No model acquisition or user-data/Trash
change was made.

In the side-panel Windows Chrome 157 profile on public v379, a fresh setup
downloaded the 1,049,615,680-byte model in 63 HTTP 206 range responses; summed
Resource Timing `encodedBodySize` matched the asset byte length. Cross-origin
`transferSize` was unavailable (reported as zero), and no prepared-model update
was applied, so update retention/transfer is still unmeasured. The real model
returned `Hello!` in chat, then a `say hello briefly` schedule completed with
“Hello! How can I help you today?”; the notification body matched that saved
answer. Activity recorded 293 prompt tokens, 10 generated tokens, 11.1 s text
generation, 21.6 s model load, and 26 ms token counting. The page displayed
`GPU active`, but runtime GPU layer placement was not independently verified.
This PC browser result does not change the separate iPhone failure above.

The latest local candidate is app build `a684409fdab5774b` with 166 verified
assets. It routes standalone Japanese original-writing prompts such as
`海について一文` through prose answering, recognizes the one-sentence
constraint, and trims excess generated sentences. Source/history/attachment
requests remain evidence-aware. The actual LFM3 Q4 model was run from the
side-panel Windows Chrome browser after applying the candidate update: the
manual schedule completed in 32 seconds and its saved answer was one sentence.
The test schedule, execution records, and notification were then deleted using
the linked-record control; Trash was verified empty. Focused reply-style,
schedule-answer and chat-terminal tests passed 41/41; `npm run check` passed.
The final `npm run test:quality` workflow passed through installed-PWA
acceptance: prototype 2,073/2,073; Editor 28/28; review-store 6/6; offline
calculation 1/1; working-file 2/2; Help 1/1; Tools 16/16; Markdown 4/4; SHA
1/1; custom tools 38/38; MCP 8/8 on Chromium and WebKit; Schedule/Trash/Toast
25/25; Settings 32/32; Editorial 38/38; iOS handoff UI 37/37 on Chromium and
WebKit; app update 3/3; offline-process `pass: true`; installed-PWA
`pass: true`. Earlier attempts had intermittent WebKit timeouts; the affected
tests passed in isolation and the final complete workflow passed. Matching-head
GitHub CI remains pending. The required push target `codex/ui-design-handoff`
does not exist in remote refs, so no product push or PR update has been made;
`main` remains unchanged. Site v380 was deployed independently from the exact
verified artifact as recorded above. The iPhone timeout correction has not
completed on the phone: it now survives the previous 5-minute boundary but
reaches the 10-minute run limit without completing model-load. Physical iPhone
model readiness remains a release gate.
Existing release gates remain open: CPU/WASM schedule replay, production
prepared-model update-transfer accounting, comparison against the auditor's
anonymized 25-item Trash graph, and physical iPhone/Android PWA checks. The
single Windows Chrome real-model result does not establish broad prompt
reliability or actual GPU layer placement.

After that deployment, local commit `0ef49727` added a readable schedule-run
diagnostic view in Execution history and Memory. Focused component tests passed
3/3; the history-to-Memory Playwright route passed 1/1; Schedule/Trash/Toast
passed 25/25; prototype tests passed 2,062/2,062; app acceptance passed 9/9;
`npm run check` and the production build passed. This local candidate shows the
failed candidate/reason and inference metrics when they exist, while preserving
the complete JSON under a collapsed disclosure. It is not on `main` or Site.
No browser records or Trash entries were modified.

Local follow-up commit `69c2b632` fixes a persistence gap: when schedule-run
finalization rejects an echoed answer or verbatim-source recovery, inference
call counts, token totals and timing now remain in the failure diagnostic.
Focused task-record tests passed 21/21, the prototype suite 2,062/2,062,
Schedule/Trash/Toast browser coverage 25/25, and the production build/check
passed. The local commit is not pushed or deployed. Real-model prompt reliability
and the reported Trash graph still require separate acceptance evidence.

An isolated fake-IndexedDB test at `design/prototype/tests/trash-purge-graph.test.mjs`
now constructs 25 related records (10 schedules, 11 execution records and 4
notifications), adds a conversation source/attachment link, and confirms reviewed
purge removes the selected dependency graph while preserving an unrelated file
byte-for-byte. The prototype suite passes 2,063/2,063 with this case. This
synthetic graph has not been compared with an anonymized copy of the auditor's
exact records, so that P0 gate remains partial. Separately, on public v379 a
fresh test schedule with one run and one notification was moved to Trash; using
the explicit linked-record checkbox permanently removed the definition and
both activity records, leaving Trash empty. The one-schedule delete-confirm
dialog named the schedule but did not explain the linked records it would
affect. This validates that bounded dependency path, not the 25-item graph.

On 2026-11-20, the local release candidate was rebuilt as app build
`1b9220a37e0a05bf` with 166 verified assets. The full `npm run test:quality`
workflow completed with exit code 0, including Node/prototype tests, production
build and acceptance, Editor, review-store, offline calculation, Help, Tools,
Markdown, hash, custom tools, MCP on Chromium and WebKit, device-memory,
inference leases, 25 Schedule/Trash/Toast browser cases, Settings, Editorial,
iOS handoff UI on Chromium and WebKit, app-update recovery, a persistent offline
process, and installed-PWA acceptance. The update fixture retained its synthetic
OPFS model sentinel, IndexedDB record and draft through an offline restart and
observed zero model asset requests. This remains synthetic model retention and
PC browser evidence. The public Site is still v379; this local candidate has
not been pushed, merged, or deployed. The side-panel public page rendered, but
navigation actions did not respond to CUA or DOM-driven clicks, so no fresh
real-model schedule matrix was collected. Real production model byte accounting,
GPU/CPU-WASM schedule prompts, the auditor's exact 25-entry Trash graph and
physical iPhone/Android behavior remain open. Detailed run evidence is in
[`TEST-RESULTS.txt`](TEST-RESULTS.txt).

The next local candidate now builds as `ab24395037bcd18a` with 166 verified
assets. It gives empty names, reserved filename characters and trailing path
characters specific validation errors, and anchors deletion Undo to a fixed
30-second deadline even while notices are queued. The path/queue unit suites
passed 9/9, filename validation browser checks passed 2/2, the queued-Undo
browser check passed 1/1, `npm run check` passed, and the production build
passed. The full `npm run test:quality` workflow then completed with exit code
0 on this exact candidate: Node/prototype tests, app build/acceptance, Editor,
review-store, offline calculation, Help, Tools, Markdown, SHA, custom tools,
MCP Chromium/WebKit, device-memory, inference leases, Schedule/Trash/Toast,
Settings, Editorial, iOS-handoff UI Chromium/WebKit, app-update, persistent
offline-process and installed-PWA acceptance all passed. The app-update and
installed-PWA evidence remains synthetic/PC-browser evidence. The three P0
external-evidence gates above remain open; the candidate has not been pushed,
merged, or deployed.

After that candidate was brought up to date with `origin/main` at
`684b5c773d8d986835895dbceabc41c16ed00c9a`, the integrated local head
`db2b485a9e027167b4e2871842db939973ff91fa` rebuilt to the same app build
`ab24395037bcd18a` with 166 verified assets and completed `npm run
test:quality` through its final installed-PWA step. The run included 2,066 root
tests, app acceptance 9/9, Editor 28/28, Schedule/Trash/Toast 25/25, Settings
32/32, Editorial 38/38, iOS-handoff UI 37/37 on Chromium and WebKit, app-update
3/3, offline-process `pass: true`, and installed-PWA `pass: true`. These remain
local automated and synthetic fixture results. The latest side-panel browser
attempt again left both the navigation and conversation-manager controls
unchanged; no current-build real-model schedule or update-byte trace could be
collected. The required push branch `codex/ui-design-handoff` is absent from
the refreshed remote, and the P0 external-evidence gates remain open, so no
GitHub publication or Site deployment was made.

On 2026-11-20, a further regression was reproduced in one-time schedule
reruns: after a completed one-off schedule was manually run and stopped or
failed, the list still showed `Completed`, and Retry created a new execution
record rather than preserving the failed attempt. The local fix now reports
`Stopped · Manual run` / `Failed · Manual run` and retries the same execution
record with incremented attempt history. The focused task status/record suites
pass 26/26, and focused schedule/Trash browser checks pass 22/22. The exact
candidate `b70d009826374c9e` completed `npm run test:quality` with exit code 0,
including Chromium/WebKit schedule UI, update recovery, offline process and
installed-PWA checks. Update/offline model retention is still synthetic; this
candidate has not been published. Current-build real-model schedule prompts,
the real prepared-model byte trace, the auditor's exact Trash graph and physical
iPhone/Android acceptance remain open.

### Release-readiness follow-up · Site v378

PR [#108](https://github.com/Unjuno/babelshelf/pull/108) was merged to
`main` as `bab1b98327972195394bc4f3c2827ff01a262d0e`. Exact-PR quality run
[44694445549](https://github.com/Unjuno/babelshelf/actions/runs/44694445549)
passed all 17 workflow stages on retry (attempt 2). The merged-main run
[44699436749](https://github.com/Unjuno/babelshelf/actions/runs/44699436749)
was still running when this entry was written.

The merged source rebuilt as app build `6bd762f2184afc33` with 166 verified
assets. The existing public Site was updated to v378, retaining public access.
Its Site-source commit is `1fe18485766179137a0942620342cf8c3ccf1ef2`; the
release manifest pins product `main` at `bab1b98327972195394bc4f3c2827ff01a262d0e`.
The Site staging check verified the current and previous asset manifests and
the WASM gzip/identity and offline-shell delivery paths. Public requests to
`/`, `/index.html`, `/sw.js`, `/manifest.webmanifest`, `/build.json` and the
referenced JavaScript bundle returned HTTP 200; `/build.json` reported the
expected build and 166 assets. This confirms public deployment, not a fresh
physical-device update.

After deployment, the existing side-panel PWA applied the update and reported
Active worker `6bd762f2184afc33` / bundle `index-hLG6c4hh.js`. App & storage
checks passed 9 ready / 2 need review / 2 not checked. The current-build Quick
check then passed with local `lfm3-1.7b-qad-q4-0` on Windows Chrome 157: 43
input tokens, 11 generated tokens, 5.23 s generation, 2.1 aggregate tokens/s,
WebGPU execution backend and 25/25 runtime-observed GPU layers. The local test
loaded the selected model, returned a short structured result, discarded its
text and unloaded it afterward. This is one inference sample, not a normal
chat-turn, schedule, sustained-rate or physical-device result. The model files
were available after update, but actual transfer bytes were not captured.

On the same v378 browser session, one manual run of the existing paused QA
schedule `say hello briefly` completed as `succeeded · Attempt 1` and its
execution detail showed `Hello! How can I help you today?`. Opening the new
notification showed the same answer. The app marked it read on open. This
reproduces the previously failing greeting-shaped schedule on the current
build and confirms this run's notification body, but covers only one run and
does not close the emoji/ampersand, Japanese, source-backed, retry/Stop or
CPU/WASM cases.

The P0 acceptance gaps below remain open: byte-level transfer measurement for
an already prepared real model during update; real-model schedule prompts on
the deployed build across GPU and CPU/WASM, including the reported failure
shapes; and an isolated replay of the external 25-item Trash graph. Existing
user/browser records were not purged. Physical iPhone/Android, storage-pressure
and remaining P2 checks also remain separate gates.

### Release-readiness follow-up · candidate app build `6bd762f2184afc33`

The product source was at `aa14faffaa9da739e75f588b12e504ac0501b111` before this
candidate. A first-visit runtime request could time out after 10 seconds while
the browser was still installing the app-shell worker. The controller wait now
defaults to 30 seconds and remains caller-bounded to at most 60 seconds; Stop,
offline checks and requests with an already controlling worker keep their prior
behavior. A focused simulated 12-second first-install regression passed.

Added an isolated Chromium regression around the production service worker and
refresh helper. It installs and updates synthetic app shells, then checks
offline restart and preservation of a synthetic LFM3-directory OPFS sentinel,
an IndexedDB record and a draft. The observed server request log contained no
`.gguf` or model-path requests. This tests the app-update boundary; it is not a
byte-level trace of the public site's real model server or a measurement of a
1 GB transfer. The real browser's prepared model and QA schedule were left
intact.

The existing public Site browser's current schedule detail showed a successful
real LFM3 result, `Hello! How can I help you today?`, rather than a prompt echo.
This is one prompt/device/profile result. The reported emoji/ampersand,
Japanese, source-backed, CPU/WASM and retry/Stop matrix still needs separate
real-model verification. The auditor's original 25-entry Trash data was not
copied or changed. The isolated Schedule/Trash/Toast browser suite passed
24/24, covering mutual citation cycles, conversation/activity links,
schedule/run/notification deletion and unrelated-entry retention.

The full local quality workflow was completed stage by stage after the pinned
Playwright Chromium 149.0.7827.55 and WebKit 26.5 binaries were installed. The
first `npm run test:quality` invocation halted at WebKit because its executable
was absent; the failed WebKit stage was rerun and passed, and all remaining
stages were then resumed. The workflow included
2,057 Node/prototype unit tests, the production build (`6bd762f2184afc33`, 166
verified assets), app acceptance (9/9), Editor (28/28), Schedule/Trash/Toast
(24/24), Settings (32/32), Editorial (38/38), iOS handoff Chromium/WebKit
(37/37 each), app-update (3/3), offline process and installed-PWA acceptance.
The WebKit binaries were missing on the first attempt; its 8 MCP and 37 device
handoff checks passed after the pinned binaries were installed. These are
automated browser checks, not physical iOS/Android inference acceptance.

GitHub PR/CI and a Site deployment for this candidate are not yet complete.
The previous published build remains Site version 377 (`b8a7e77bba9539e3`).
The user-authorized release sequence is exact-head CI, merge, build from the
merged commit, Site deployment from that artifact and public build verification.
No existing Memory/Trash records were permanently deleted.

### Audit 13 follow-up · PR #106 · Site version 377

PR [#106](https://github.com/Unjuno/babelshelf/pull/106) merged to `main` as
`ab855107c476ea8716a90621d31c2bb86bbbcfea`. Exact-head quality run
[43897947297](https://github.com/Unjuno/babelshelf/actions/runs/43897947297)
and merged-main run
[43900922784](https://github.com/Unjuno/babelshelf/actions/runs/43900922784)
passed all 17 stages.

Update now explains that app-shell refresh is separate from model acquisition,
asks before applying an update, and reports the selected model size if its
files are missing. The explicit model-preparation flow also warns before
fetching missing weights. Permanent deletion can remove only the selected
schedule's linked execution and notification records as one reviewed group;
it refuses an active run and leaves unrelated records alone. Failed scheduled
answers retain a bounded diagnostic (stage, reason, candidate, model and
inference metrics); rejected echoes are not reported as successful answers,
and retries keep prior attempt summaries. A successful local model load clears
the stale “Model not prepared” task error.

Site version 377 is live at [https://babelshelf.com](https://babelshelf.com).
Its Site-source commit is `e8129d3629dac7716a13afa22c60e51590aa54f5`; the
release manifest pins product main `ab855107c476ea8716a90621d31c2bb86bbbcfea`
and app build `b8a7e77bba9539e3` (166 verified assets). Staging and delivery
verification passed, including the worker's WASM gzip/identity responses and
mutable-shell cache policy. The public `/build.json` and home page returned the
new build. In the existing side-panel browser, the app updated to Active worker
`b8a7e77bba9539e3` / bundle `index-DVv_Rp-j.js`; selected LFM3 files still read
`Files present` and its runtime `Prepared`. This was not a byte-level network
capture, so the earlier approximate 1 GB report was not directly measured.

After releasing, the existing `R12 run test 9 — say hello briefly` QA schedule
was run with the real local LFM3 model. The first manual attempt correctly
reported that the model was active in another BabelShelf tab; after unloading
it there, retry verified the model and completed with
`Hello! How can I help you today?`, not a prompt echo. This is one Windows / Chrome
profile result, not broad schedule-quality or physical-phone evidence. The
profile now contains one failed record from the cross-tab conflict and one new
successful manual run plus their notifications; they were left intact. The
previous model was unloaded and remains unloaded in that second tab. No Trash
records were changed. The auditor's exact 25-item dependency graph was not
purged or replayed; linked schedule/run/notification deletion and active-run
refusal are covered with isolated fixtures in CI. Physical iOS/Android
acceptance remains open.

### Audit 12 follow-up · PR #105 · Site version 376

GitHub PR [#105](https://github.com/Unjuno/babelshelf/pull/105) merged to
`main` as `71ea612de85f967ef310a9d6c8f8f89c77919c70`. Exact-head quality run
[43742579549](https://github.com/Unjuno/babelshelf/actions/runs/43742579549)
and merged-main run
[43743853410](https://github.com/Unjuno/babelshelf/actions/runs/43743853410)
both passed all 17 stages.
Conversation management now supports creating, opening, renaming and deleting
sessions, with unsent-draft protection and independent message/activity storage.
IndexedDB, backup validation and browser UI coverage were added.

Site version 376 was published from the matching Site-source commit
`ce26aaa0e162c00ea994a6fddc4fdf0fcc0f3e59`, whose `release-source.json` records
the exact merged GitHub commit and app build `81d85330289c33b6`. Archive staging
and delivery verification passed. The side-panel browser on both the deployment
URL and [https://babelshelf.com](https://babelshelf.com) applied the update and
showed active worker `81d85330289c33b6` with bundle `index-CexTAS7m.js`.
Developer App & storage reported 9 ready, 2 need review, 2 not checked; this
check did not run a model reply. The existing public browser Trash data was
left intact. The current model-download byte count was not instrumented during
the update, so this is not a measured network-transfer comparison.

After that check, the same public build ran the existing QA schedule
`R12 run test 9 — say hello briefly` using the real selected LFM3 model. It
verified the saved model, loaded with GPU layers 25/25 and completed a manual
Run now. The saved execution answer and the corresponding in-app notification
both read `Hello! How can I help you today?`; neither copied the prompt. This
is one prompt on one Windows/Chrome profile and does not establish broad answer
quality. No Trash records were deleted.

The greeting-shaped scheduled-answer fix was exercised on the preceding public
release with the actual LFM3 model: “say hello briefly” produced “Hello! How can
I help you today?” with no recovery/fallback echo. The new answer-shape and
prompt-echo rejection tests are part of the passing CI. Cyclic Trash reference
resolution is covered by the browser acceptance test using disposable fixtures;
the auditor's external 25-item Trash graph was not purged or independently
replayed. Physical iOS/Android acceptance and broad schedule-answer quality
remain unverified.

### Audit follow-up · linked local Activity records in Trash

Current-main review found that the permanent-delete dependency check could keep
a file in Trash when paged turn Activity or media-processing history referenced
it. There was no user-facing way to remove those specific links. The explicit
Trash confirmation now offers to remove conversation references and delete
only linked Activity entries; message text and unrelated Activity remain.
Paged Activity metadata, pages and indexes are rebuilt together in the same
IndexedDB transaction. Without that checkbox, the file remains protected.

PR #103 was merged to `main` as `42428f087cdffc5688f6a7d34956f7c393a3c819`.
Its clean-VM quality run [43730864285](https://github.com/Unjuno/babelshelf/actions/runs/43730864285)
passed all 17 stages. The merged-main run [43732183681](https://github.com/Unjuno/babelshelf/actions/runs/43732183681)
also passed all 17 stages. Memory purge plus paged-Activity tests passed 30/30; schedule
submission tests passed 108/108; Schedule/Trash/Toast browser acceptance passed
22/22, including a regression that creates a linked media-processing receipt,
sees the retention reason, then permanently deletes the file only after
explicit confirmation. Unrelated conversation text and Activity remain.

Site version 375 is deployed to [https://babelshelf.com](https://babelshelf.com)
from the merged main app source. Public `/build.json` serves app build
`6215847c9ed1b0c7` and bundle `index-BKOXN7DD.js`; the fetched bundle SHA-256
matches the manifest and returns HTTP 200. The Site archive excludes model
weights. The auditor's exact 25-entry Trash fixture remains untouched and
unverified.

### Previous product release verification · PR #101 · Site build eafeda33b3b0360b

At that release, the product source was main commit `7eeda32f2cb58560316433ed89f7d5913995a765` (PR #101). Exact-head GitHub quality run [43708494206](https://github.com/Unjuno/babelshelf/actions/runs/43708494206) passed all 17 stages; merged-main run [43709802267](https://github.com/Unjuno/babelshelf/actions/runs/43709802267) also passed. The canonical public Site at [https://babelshelf.com](https://babelshelf.com) served build `eafeda33b3b0360b`, bundle `index-SjBzl9PP.js`, and 166 manifest assets. The Audit 12 worker `4916f688e797d4db` / bundle `index-CrmAZHu2.js` is not the current public worker.

The side-panel Windows / Chrome 157 browser ran Developer > Quick on the selected local model `lfm3-1.7b-qad-q4-0`; Model files were Ready and Model reply Passed. Quick explicitly reports that it performs no download. A new paused one-off QA schedule with prompt `R12 run test 9 — say hello briefly` then ran through Schedule > Run now on this public build. The run visibly verified the saved model file, loaded the model (GPU layers 25/25), and completed. The execution detail answer and the in-app notification body both read `Hello! How can I help you today?`; neither copied the prompt. This also exercised schedule-side local model acquisition without requiring a separate Prepare/Load action. It is one prompt on one Windows browser profile, not broad answer-quality or phone evidence.

Focused source tests passed 65/65 across scheduled-answer, task-record, memory-purge and model-execution suites; the Schedule/Trash/Toast browser UI suite passed 21/21; `npm run check` passed. Coverage includes rejecting answer-shape recovery and original/model-facing prompt echoes, breaking mutually cited Trash cycles, removing selected conversation links, and removing dependent schedule records after reviewing the group. The side-panel profile's existing Trash data was not changed or permanently purged. The exact external 25-entry Trash graph remains unverified. The QA schedule, its execution record and its notification remain in that profile as test evidence.

The reported approximately 1 GB transfer during Update was not reproduced. On the current build, the Quick screen says no download; the side-panel browser retained Files present across the earlier update to this worker. Source inspection also shows app Update refreshes the service-worker shell, while model preparation is a separate explicit path. This does not establish what happened in the auditor's other profile or on another device.

Physical iPhone/Android execution, cold force-closed offline restart, broad schedule-answer quality, and the external Trash fixture remain open. Older historical status sections below are not current release evidence; use this section and the dated [TEST-RESULTS.txt](TEST-RESULTS.txt) entry for the current state.

### Historical release verification · PR #92 · Site build ca4983cf208c66a4

The deployed product-code baseline remains PR #92 at
`ab8c85add9e7b736e959752a8f86793b6e35a584`, with merged-main quality CI
[43683314412](https://github.com/Unjuno/babelshelf/actions/runs/43683314412)
passing. Evidence/test-only PRs #96–#98 are also merged; #98 added the cyclic
Trash browser regression and passed all 17 Local PWA quality stages at exact
head in run [43699152712](https://github.com/Unjuno/babelshelf/actions/runs/43699152712).
These follow-ups did not change product runtime code, so no Site redeployment
was needed. The public Site manifest returns HTTP 200 and build
`ca4983cf208c66a4` / 166 assets. The report below describes that release; older
historical status sections are superseded by the dated evidence at the end of
`TEST-RESULTS.txt`.

On 2026-11-15, the side-panel browser ran the Audit 12 labelled prompt
`R12 run test 1 — say hello briefly` through Schedule > Run now using the actual
LFM3 1.7B QAD Q4_0 model on GPU. The run succeeded with
`Hello! How can I help you today?`; its execution receipt had no
`recovery`/`recoveryReason`, one measured model call, 289 prompt tokens, 10
output tokens and about 1.5 seconds generation wall time. This directly checks
the reported greeting/answer-shape case on the current public build. The
verification-only schedule was soft-deleted to recoverable Trash; its
execution record and notification remain linked there. No existing entry was
permanently deleted.

The same live browser retained its loaded model and prepared runtime after the
explicit Update check; the reported approximately 1 GB transfer was not
reproduced in this profile. Current-source inspection confirms `refreshApp()`
calls only `refreshAppVersion()` for a service-worker shell update. The public
shell manifest has 166 same-origin assets and its largest file is 26,861,777
bytes; model weights are separately stored in OPFS and the pinned-model
`prepare` path is not called by app Update. This explains why a 1 GB transfer
is not expected from Update alone on the current code. It does not explain what
the auditor's older build/profile did, or exclude a separate preparation action
after reload. The exact 25-entry Trash graph, physical iPhone/Android behavior,
and broad schedule-answer quality remain unverified. Conversation
creation/rename/delete controls are outside the accepted product spec (which
explicitly defines one conversation and no New chat), not a release gate.

The fresh local `npm run test:quality` run on 2026-11-15 exited 0 after the
final Installed PWA stage. It included 2,049 root tests and the full product,
browser, WebKit, update, offline and PWA gates. This does not replace physical
device acceptance or the unavailable external Trash fixture.

After that entry, the same current Site was reloaded in the side-panel Chrome
profile. Settings showed the selected LFM3 files present and its runtime
Prepared while the model itself was unloaded. A newly created paused QA
schedule then ran without a preparation/download step: the first prefixed QA
prompt was rejected as `Could not verify a schedule answer` and was not saved
as success; editing it to the exact reported `say hello briefly` prompt and
running again produced `Hello! How can I help you today?` with a succeeded
execution record. This supplies the missing schedule-after-reload observation
on this PC profile. It is one successful prompt and does not prove all answer
shapes. The test schedule and its two execution records/notifications remain
as local QA data; pre-existing Trash entries were left untouched. Focused
checks on current main passed: `test:submission` 108/108 and the combined
task-record/Memory-purge suites 39/39. The complete main quality CI remains the
PR #95 run above; no product source changed in this follow-up.

### Audit 12 follow-up · PR #92 · Site build ca4983cf208c66a4

The external audit targeted worker `4916f688e797d4db` / bundle `index-CrmAZHu2.js` and
reported prompt-echo schedule success, Trash dependency cycles and a model
readiness regression after update/reload. Current `main` is
`07a780c8c9688472eaf0941fad35c146b293d317` after PRs #93–#95's
documentation-only follow-ups; PR #95's exact-head GitHub quality CI
[43691683830](https://github.com/Unjuno/babelshelf/actions/runs/43691683830)
passed all 17 stages. The product fixes are in PR #92 at
`ab8c85add9e7b736e959752a8f86793b6e35a584`; its merged-main quality CI
[43683314412](https://github.com/Unjuno/babelshelf/actions/runs/43683314412)
passed. The existing public Site at [https://babelshelf.com](https://babelshelf.com)
serves product build `ca4983cf208c66a4` with 166 manifest assets. Its public
`build.json` and the side-panel Developer page agree on that build.

The side-panel browser (Windows / Chrome 157) retained the selected LFM3
1.7B QAD Q4_0 files through page reload. After releasing an already-loaded
model lease in another BabelShelf tab, Run now automatically verified the
local model and started GPU inference without another model or runtime
download. The real model completed the existing `say hello briefly` schedule;
its execution detail read `Hello! How can I help you today?`, not the prompt,
and status was `succeeded`. The first attempt was correctly blocked by the
other tab's active model lease and showed an actionable message. This proves
one bounded prompt after reload on this browser, not all schedules or devices.

The exact public Update flow was then verified without clearing data. Before
the explicit Update click, Developer showed page bundle `index-C_7oYmXu.js`,
which was absent from the current manifest and returned 404. After Update and
reload, the active worker remained `ca4983cf208c66a4` and the page bundle became
the manifest entry `index-BU9E1LOs.js` (HTTP 200). LFM3 remained `Loaded · GPU
active`, Runtime `Prepared`, and the existing schedule list remained present;
no model-preparation or download progress appeared. A subsequent check visibly
showed `Up to date`. This confirms the update path on this browser, not the
separate older browser profile used for the reported 1 GB transfer.

Current Trash in this browser showed 12 QA records, not the audit's separate
25-entry dependency graph. No existing Trash entry was changed or permanently
deleted. Current `schedule-memory-ui` acceptance covers grouped cyclic Trash
references and conversation links; exact resolution of the audit's graph is
therefore still unverified. Physical iPhone/Android behavior and broad schedule
answer quality also remain unverified. See the dated evidence in
`TEST-RESULTS.txt`; do not generalize the single real-model run beyond its
stated prompt, browser and build.

### Audit eleven scheduled answer routing

Audit 11 on public v361 (`f0639dbe0341a7b0` / `index-bcjn863r.js`) reported
two scheduled prompts completing with a verbatim copy of their own prompt,
tagged `recovery: verbatim-source` and `recoveryReason: answer-shape`. The
reproduced prompt used a run label followed by a plain greeting request. The
shared conversation classifier previously rejected that whole string and
sent it through knowledge retrieval and grounded-answer recovery.

The source-free schedule route now recognizes only a bounded `R<n> run test
<n> — <greeting>` or `R<n> — <greeting>` label form, strips that metadata from
the model input, and uses the normal generated prose path. Regression coverage
checks that this exact class does not read or search Memory, and that labelled
knowledge requests and arbitrary prefixed instructions remain on the prior
path. The related scheduled-answer / input-reading tests pass (23/23).

No real model was run against the corrected build yet. The earlier one-off
v361 real-model check covered the unlabelled prompt `say hello briefly` only;
it does not verify this new route. Audit 11's 23 older Trash records remain
untouched. File-question Select action behavior and other Audit 11 findings
remain open. Runtime optimization claims are deferred until the requested
same-device traces and controlled benchmarks exist.

On 2026-11-15, a complete `npm run test:quality` run exited after passing all
stages, including both MCP browsers, Schedule/Trash/Toast UI, Settings,
Editorial, Chromium and WebKit iOS handoff, update recovery, offline process,
and Installed PWA acceptance. The earlier time-sensitive failures passed in
this full rerun; the schedule UI cases were given larger per-test timeouts
without changing assertions. This is local CI evidence; the GitHub PR workflow
and public Site release are still required. The corrected run-label path has
not yet been exercised with a live model on the changed public bundle.

### Audit nine side-panel verification · Site v361

The ChatGPT side-panel browser initially controlled Site v360 (`2a1a51cfeb2d93da` /
`index-DVHWx343.js`) while public `/build.json` already advertised Site v361
(`f0639dbe0341a7b0`). Using the app's explicit Update action moved that same
browser to v361 (`index-bcjn863r.js`); Developer then showed the v361 worker and
bundle. The browser profile is Windows / Chrome 157. No existing Trash entry
was restored or permanently deleted.

On v361, App & storage checks reported 9 areas Ready, Installed launch as Check,
Model files as Check, and Model reply as Not run. A new, local one-time
`say hello briefly` schedule was run with the selected LFM3 1.7B QAD Q4_0
model. It reached Completed / `succeeded · Attempt 1`; the execution detail
showed `Hello! How can I help you today?` and no internal-source-label error.
This verifies that short source-free scheduled prompt on the current public
build and this browser profile. It does not cover evidence-grounded schedule
prompts or the earlier 2/2 failure on v370. The test schedule was then soft
deleted through the regular UI and left recoverable in Trash; the existing
Trash contents were preserved.

The Developer page also contained a saved Full cycle report from the previous
v360 run, with an Incomplete output result. After the Update action the app
explicitly marked it as a different-build report; it was not treated as a v361
model test. The current v361 App & storage check completed independently.
The long-history chat test was not repeated in this profile: its chat was
empty, and the UI has no conversation deletion control, so sending would leave
an extra persistent turn. Conversation management and broader attachment
lifecycle therefore remain open. No v361 Full cycle diagnostic was run.

### Audit nine toast-layout fix · PR #76 · Site v361

Main is `fd771f5a203ef4e0a1bca1449738a6df46af4366`. PR #76 exact-head quality CI
[43586324454](https://github.com/Unjuno/babelshelf/actions/runs/43586324454)
and merged-main CI
[43587466713](https://github.com/Unjuno/babelshelf/actions/runs/43587466713)
both passed. The product build is `f0639dbe0341a7b0` with 166 verified
assets. Site v361 is live at the existing public
[https://babelshelf.com](https://babelshelf.com); its HTTP build manifest and a
fresh isolated browser show the same build. Existing public access was retained.
The source repo commit is `ebcd8b52f290705d2c0336f7d6f1fe773da90584`; saved
version is `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_d70a850df0d08191834bb16eda00628d`;
deployment `appgdep_6af84364ce548191bb2f0ef73430265c` succeeded. The exact
archive has SHA-256 `0908041df73de931e7f2ebfb707e8cb1bf6020acb73f78a9150e4f2837cd7829`
and is retained locally at `.site-publish-work/babelshelf-v361.tar.gz`.

A narrow-screen Playwright regression reproduced a long deletion Undo toast
covering the last Help control by about 3.7 px at 390×844. The app now measures
the active toast and reduces the content scroll viewport by its actual height;
the last Help action ended about 81 px above the toast. The regression is part
of `test:quality:schedule-ui`. Site packaging also verified compressed/identity
WASM bytes, offline-shell transport, and mutable-shell cache headers. A fresh
public browser loaded the chat screen without a Repair dead end, but its model
was not prepared; no v361 inference was run. Site v360's prior real LFM3
`say hello briefly` schedule success remains the available model evidence.

The latest external audit reports two v370e5ac8 schedule failures with
`Answer contains an internal source label`. The current main source includes
the narrow source-free schedule route, its regression tests pass, and v360 had
a successful real-model Run now; this does not yet disprove the reported
failure on the audited build. A direct v361 rerun was attempted after updating
an isolated browser to bundle `index-bcjn863r.js`, but that profile had no
model. Preparing the 1,049.6 MB LFM3 model stopped at 385.9 MB with a browser
storage-quota error, so no v361 inference ran. The partial test download
remains in that isolated QA profile; no user browser storage was modified.

The source-free scheduled-answer fix predates this release and is covered by
`scheduled-answer.test.mjs`; v360 separately completed the real-model Run now
in under 30 seconds. PR #78's browser regression confirmed that a later save
notice queues behind the deletion Undo toast, and Undo restores the schedule
after navigating to Memory and saving a file. The queueing test passed in the
full quality suite; this required no product-code change or new deployment.
Conversation create/rename/delete UI remains open. Attachment recovery and
dismissible/stale model-notice behavior have browser regressions in the current
full suite, but physical mobile-device behavior is not claimed. No existing
browser data was cleared or permanently purged for v361 verification.

### Audit nine follow-up · PR #74 · Site v360

### Audit nine follow-up · PR #74 · Site v360

Main is `5f1742ebd0b63fdc5be04cb22f562efda9c63716`. PR #74's exact full
quality workflow [43574209652](https://github.com/Unjuno/babelshelf/actions/runs/43574209652)
and merged-main workflow
[43575455297](https://github.com/Unjuno/babelshelf/actions/runs/43575455297)
both succeeded. The product build is `2a1a51cfeb2d93da` with 166 verified
assets. Site v360 is live at the existing public
[https://babelshelf.com](https://babelshelf.com); public HTTP and a fresh
isolated browser confirm the same build.

The selected LFM3 1.7B QAD Q4_0 model was prepared, verified and loaded in the
isolated public browser (`GPU active`). A new `say hello briefly` schedule
completed with Run now in under 30 seconds and did not show
`Answer contains an internal source label`. Before loading the model, the same
run correctly failed as `Model not prepared`; that attempt did not exercise
generation. The synthetic schedule and its notifications were soft-deleted
afterward. No user content or Trash data was permanently purged.

Targeted scheduled-answer and Trash-purge regressions passed 20/20 locally.
The synthetic Trash dependency chain covered ten schedules, one execution and
its notification: independent entries purge, linked entries remain protected
when selected alone, and selecting the full chain together allows deletion.
This does not establish the contents of the external auditor's browser storage.
The 10-second deletion Undo window passed the PR #74 browser regression after a
4.2-second wait; Undo is not guaranteed after the full window. Toast overlap and
queuing remain open.

Other follow-up observations remain: conversation creation/rename/delete
controls, attachment lifecycle and recovery presentation, stale model notices
after reload, toast overlap/queuing, and terminology. This release's short
schedule run does not establish broad schedule-prompt coverage, CPU/WASM
performance or physical-device behavior.

### Audit nine original release · PR #72 · Site v359

PR #72 merged to `main` as `155be299df97f1cfef2a7bbe30fd2a82fc398fd3`.
The exact candidate's full GitHub Actions run [43493161193](https://github.com/Unjuno/babelshelf/actions/runs/43493161193)
and the merged-main run [43495667426](https://github.com/Unjuno/babelshelf/actions/runs/43495667426)
both succeeded. Full local `npm run test:quality` also passed on app build
`b152f85ae19397dd` with 166 verified assets.

Site v359 was deployed successfully to the existing public
[https://babelshelf.com](https://babelshelf.com), preserving its public access.
The version archive SHA-256 is
`79c76f47f2f85afb39f54065b72939fefdd6737dd8ea35fa47f1390b1ba75bcb`;
deployment `appgdep_6af76dd929dc81918f78820203d33407` succeeded. Direct public
HTTP returned the expected build manifest, bundle `index-UGkqZsgd.js`, and
stylesheet `index-CDmSf9la.css`; all 166 current assets and 112 retained
predecessor assets matched their manifest hashes. A fresh isolated public
Chrome context reached the chat, explicitly prepared the offline shell, and
received active service-worker control for build `b152f85ae19397dd`.

The scheduled-run failure `Answer contains an internal source label` was
reproduced for a source-free greeting and fixed by routing narrowly classified
greeting/original-prose requests through the shared source-free conversation
path. Factual questions and saved-material requests remain citation-grounded.
The real local Text model completed `say hello briefly`; the schedule and
Activity both showed success, with zero citations and no unexpected file.

After release, a dedicated QA Chrome profile with eight retained turns and a
previous context measurement of 3,678 tokens sent “What makes the daytime sky
appear blue?” to the actual LFM3 model. On the exact current bundle it generated
a substantive answer in 16.914 seconds: `knowledge.answer` in chat mode, 294
current prompt tokens and 144 output tokens. The transcript grew from eight to
nine turns; note count remained 41, with no planner/file action or new-file
dialog. This verifies long-history direct routing with real inference on the
local GPU profile; it does not establish CPU/WASM or physical-device latency or
broad answer quality.

Trash dependency tests use synthetic records for ten schedules, one execution
and its notification. Independent records purge while a linked chain remains
protected; selecting its notification, execution and definition together
allows the chain to purge. Selected-file admission distinguishes deleted,
trashed, changed-revision and unavailable files before model acquisition,
with recovery guidance and no mutation. No external audit or user browser
storage was accessed, cleared or purged. Physical-device testing is not claimed.

Separate lower-priority audit observations remain follow-up work: conversation
creation/rename/delete controls, some attachment lifecycle cases, old model
status notices after reload, toast placement/Undo timing, and consistent
terminology. Their presence does not invalidate the specific routing, schedule,
Trash and selected-file fixes verified in this release.

### Audit six release · PR #69 · Site v357

The candidate requests native LFM3 prompt-processing progress and renews the
inactivity watchdog only on advancing validated token counters. Standalone
farewells share the existing source-free social route; source-based requests
retain planning. Edit & resend reviews replacement of an existing draft.
Trash refusal is visible inside its confirmation, Check device reports start
and result, empty Send is explained, completed occurrences have an explanation,
and Activity counts are labelled attempts rather than successful replies.

Dedicated local Chrome GPU checks returned Hello! then Goodbye! through the
product UI (293 and 294 prompt tokens). A general third question retained both
turns, used 3,722 prompt tokens and completed in 151 seconds. A separate direct
CPU/WASM adapter check completed a 3,433-token prompt with 29 real input-progress
events, but required about 22 minutes. That check has no product profile time
budget; configured product limits remain enforced. Neither timing certifies
the audit VM, physical phones, general quality or sustained performance.

Ordinary, referenced and deleted-schedule Trash flows passed dedicated browser
checks; the external audit's unresponsive purge has not been reproduced. No
external audit data was accessed. The candidate improves visible failure
reporting but does not prove the external storage state can be purged. Remaining
audit observations (reload navigation/runtime lifecycle, old status notices,
attachment lifecycle, toast queue/layout, conversation management and wording)
remain follow-up work; no schema reset or session UI was introduced.

PR #69 merged as 729cfb0b33a553fccecc052a6ebaddee769ce17e after exact-head full
quality CI [43408099937](https://github.com/Unjuno/babelshelf/actions/runs/43408099937)
passed on attempt 2. Attempt 1 had one WebKit initial-navigation timeout;
the same local WebKit test and unchanged full retry passed. No gate was weakened.
Site v357 serves build 85437b6c8ab43e01 /166 assets and index-CDSGaKRC.js at
https://babelshelf.com/, preserving public access. A fresh dedicated public
Chrome context passed normal entry, file creation/deletion/Empty Trash and
Check device result display, with zero page-script errors. Exact delivery hashes
passed for all166 current assets and112 retained predecessor assets. Detailed
model measurements and release provenance are in docs/TEST-RESULTS.txt.

### Latest release and third-audit verification · 2026-11-13

PR #66 merged as 36825d1f30753ea98b7f7572fcefafa4f3a165be. Its exact final
candidate passed the full quality workflow
[43268047634](https://github.com/Unjuno/babelshelf/actions/runs/43268047634),
and merged main passed
[43270669796](https://github.com/Unjuno/babelshelf/actions/runs/43270669796).
Public Site v354 serves build 3ea813a61b69552a /166 assets at
https://babelshelf.com/ with the existing public audience.

The public app completed real offline LFM3 QAD Q4_0 chat on CPU/WASM with
Decision unconfigured. After Stop, Update preserved the draft; Edit & resend
with Say hello in one short sentence. returned Hello! in93.2s generation.
The same prompt sent with the resident model returned Hello! in4.4s, without
another model load/hash. Both replies survived a browser-offline reload.
Running work now shows its phase, backend, elapsed time and configured limits;
completed calls remain separate. Five minutes without actual generation
progress stops the worker; active progress is not an implicit wall-time cap.

Public narrow-screen checks verified first entry, Back to chat, focused inline
empty-Prompt validation, Check device feedback, confirmed Trash purge across
reload, and a non-overlapping header at320px/200% text. Local root277,
prototype2020, schedule/settings32, editorial37, device35, review-store6 and
built-assets9 checks passed. Detailed evidence is in the dated third-audit
and Site v354 entries of docs/TEST-RESULTS.txt.

Limits: the cold public CPU greeting spent89.6s processing its prompt; the4.4s
warm result reused289 cached tokens from the same prompt. A general question
on the local Intel GPU candidate still took120.4s. These PC runs do not certify
sustained performance, general answer quality, the audit VM or physical phones.
Reload still unloads the runtime and verifies retained model bytes once at the
next load. Model/profile choices and inference data remain local.

### Previous release and real-model verification · 2026-11-13

PR #64 merged as `b52d5e13f9159fc270c51d67413fc1c34abc5d11` after its exact
candidate passed the full quality workflow
[43243575108](https://github.com/Unjuno/babelshelf/actions/runs/43243575108).
The post-merge main workflow is
[43246327095](https://github.com/Unjuno/babelshelf/actions/runs/43246327095).
Public Site v353 serves build `430a24e0b828000a` /167 assets at
`https://babelshelf.com/`; the existing public audience is unchanged.

The public app completed real LFM3 1.7B QAD Q4_0 replies in a dedicated
persistent Windows Chrome 157 profile, with both browser networking and the
app's Online mode disabled. The Decision role remained unconfigured. Update
preserved the conversation, model and runtime; all 25 layers loaded on Intel
WebGPU. A short sky-writing request completed in 7.7 seconds of generation.
The previously failing Japanese rewrite returned `今日の空は青く澄んでいた。`
in 5.2 seconds /one model call. Neither send reloaded the model, and no
external requests were observed. A fresh 390px-wide public browser opened
the normal composer with no page-script errors or horizontal overflow.

Semantic current-answer rewrites now preserve their exact dialogue source
and use generation instead of the literal replacement classifier. The release
also distinguishes download from verification progress, retains a safe quota
explanation when Activity persistence fails, and briefly awaits the existing
worker when explicit preparation races first-launch activation. No implicit
registration, acquisition retry, model substitution or data reset was added.
Local checks passed 275 root tests, 1,994 prototype tests, nine built-asset
checks and the protected runtime check. Actual local Stop/Edit & resend and
missing-model draft retention also passed. See the dated real-model and v353
release entries in `docs/TEST-RESULTS.txt` for exact evidence.

Limits remain: the initial general question on v352 took 167.0 seconds of
generation, and the sky-writing response repeated its sentence on both local
and public candidates. Successful real replies establish PC execution;
general answer quality, sustained speed and physical iOS/Android acceptance
are not certified by this run.

### Previous integration and deployment · 2026-11-12

PR #62 merged as `c3dd64f6d9846a2d9197a8a66cffff6992a5d26d`. Missing or
corrupt app-shell caches now lead to a standalone Repair app screen instead
of a one-line dead end or an unbootable page. Repair/Update are explicit,
app-only downloads; user data and model-download preferences remain intact.
A verified update can replace an unavailable legacy worker without reloading
live drafts. All 22 specialized KnowledgeStore transaction paths now share
the bounded transaction-start reconnect policy, preserving CAS and refusing
to replay a write after it starts.

The exact PR candidate passed the full quality workflow
[43226135204](https://github.com/Unjuno/babelshelf/actions/runs/43226135204).
The integration workflow is
[43228368680](https://github.com/Unjuno/babelshelf/actions/runs/43228368680).
Local verification passed 275 root tests, 1,982 prototype tests, nine built
asset checks and three Chromium update/recovery scenarios. See the dated
startup-recovery entry in `docs/TEST-RESULTS.txt` for scope and evidence.

Public Site v352 serves build `f7a5a5fd3fd47685` /167 assets. Deployment
`appgdep_6af5c0b366fc81919a63c9abffab4085` succeeded with the existing public
audience and custom domain. At `https://babelshelf.com/`, a new isolated
Chromium context loaded the app, explicitly prepared its shell, then lost
only its disposable app caches. The repair screen remained usable, explained
offline recovery, and repaired the app in 9.2 seconds online. Its unsent draft
and Offline preference survived, as did a subsequent offline reload. No user
browser data or model assets were touched. The Site retains the immediate
predecessor's pinned assets and shell transport for existing clients.

The reported entrance regression is fixed and released. Prior schedule
validation/deletion/paused guidance and secondary header controls passed
built-app/CI checks. Model routing, deadlines and resident-model reuse have
code-level regression evidence. The later real-model check above verifies PC
inference on this public build; phone performance and physical iOS/Android
acceptance remain unverified.

### Previous integration and deployment · 2026-11-12

PR #60 merged as `222e9af263216004292465166f689d5e4ebe0c81`. It recovers
closed IndexedDB connections, explains unavailable chat decision-model setup
and stalled work, and improves schedule validation/deletion, paused-state
guidance, runtime check feedback and notification layering. Both the exact PR
candidate and merged main passed the full GitHub `Local PWA quality`
workflows [43211141048](https://github.com/Unjuno/babelshelf/actions/runs/43211141048)
and [43212839012](https://github.com/Unjuno/babelshelf/actions/runs/43212839012).

Public Site v351 serves app build `5e56fbffe17d2bfc` /167 assets. Site source
commit `403be964aa379e14043f51e2e6fed6cef6faf017`, saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_857ec8e7215c81919ca68c1f72891c06`,
and deployment `appgdep_6af5aa0c8d2c81919b11daafaf439763` succeeded while
preserving the public audience and `https://babelshelf.com/`. The public
manifest returned HTTP 200 with the expected build. The local Windows
Installed PWA test could not start its Chromium process; both complete GitHub
workflows passed that acceptance stage. No model/runtime was downloaded or
loaded, and no user browser data was cleared.

The product is not yet release-complete. Real-model loading and sustained
performance on target phones, iOS offline cold restart, cross-device data
recovery, and broader answer/tool quality acceptance remain open. PC/CI and
public-shell evidence are not device or model-runtime acceptance.

### Previous integration and deployment · 2026-11-11

PR #50 (`40bfed17`) merged as `0c31cf0a0351282e21701f522da7729b3cc47cdc`.
It adds a selectable local Granite Embedding 311M Search profile while keeping
the 97M profile and keyword-only mode available. Selecting a profile does not
download model files or rebuild the index. Existing settings are projected
through the current schema without rewriting stored preferences. Main passed
the full GitHub `Local PWA quality` workflow
[42952224733](https://github.com/Unjuno/babelshelf/actions/runs/42952224733).

Public Site v348 serves app build `47ab430e4c500b76` and bundle
`index-B8dAQvmm.js`; deployment `appgdep_6af3e3fdb3608191b4a18fc1f1b8e8a2`
succeeded. In the existing sidebar browser, Settings → Developer reported the
active worker build, and Settings → Models exposed Granite Embedding 311M
alongside 97M and keyword search. Connection mode was restored to Offline. No
311M model weights were downloaded or run. This verifies delivery, current
worker adoption and model-choice presentation, not embedding quality, device
performance, or physical-phone compatibility. The Site package excludes user
data and model weights.

### Previous integration · 2026-11-11

PR #44 (`a7fa2c0e`) merged as `53c832ca54f294ac6d71505683909c88492c399e`.
The JSON planner can call the explicitly enabled `web.search` tool when Online
mode and a search endpoint are available; tool execution rechecks the network
signal, and results stay attached to the active answer as citations. The exact
PR candidate and merged main revision passed the full local-quality workflow.

Public Site v345 served app build `3abccd8a21db2a9e` (166 assets). The existing
sidebar PWA adopted the matching worker and was returned to Offline mode. This
confirmed deployment/update behavior, not model inference or live search. No
model assets were downloaded during that release.

### Latest integration and model evidence · 2026-11-11

PR #42 was merged as `597bfd3d0bc746267ef0950cf51eb4c7648a0c9c` after its
exact candidate (`132acce9f2d03fef5aaa2cfa5082b7ccbec9ece0`) passed the full
Local PWA quality workflow [42916481371](https://github.com/Unjuno/babelshelf/actions/runs/42916481371).
It includes attempt-bound Web citations and a narrow planner presentation-leak
fallback that reuses completed retrieval evidence through the normal grounded
answer validator. Invalid planner text is not returned or saved.

Public Site v344 is deployed at `https://babelshelf.com`, serving app build
`0af7a307c3ec79d6` (166 verified assets). The existing sidebar PWA applied
that exact worker. Settings showed LFM3 IQ3_M 3-bit (869 MB) as a selectable
candidate; it was not selected, downloaded or run in the live browser.

Windows Chrome 157 PC validation loaded the pinned local LFM3 QAD Q4_0 GGUF,
then passed an offline cold browser restart, local answer, exact citation,
reviewed save, and multi-step Memory search/read/answer. The one Performance
sample reported 12.9 s model load, 84 output tokens in 7.39 s (11.37 tok/s;
runtime decode 13.44 tok/s), with runtime-reported 25/25 GPU layers. These are
single-run PC measurements; they do not establish sustained performance or
iPhone/Android execution. The next device gate remains a current-build iPhone
Home Screen run. Detailed scope and timings are in `TEST-RESULTS.txt`.

### Development branch and public release · 2026-11-11

The focused development branch `codex/rustxng-agent-search` is pushed at
`ec246b745b8b85ce2a48bd47d389593a1ec06b79`. GitHub's full quality workflow
[42907548465](https://github.com/Unjuno/babelshelf/actions/runs/42907548465)
passed. The change binds each Web citation to snapshots observed by the same
search attempt, avoiding attribution to stale fetched text when a URL/title is
repeated. See the matching dated entry in [TEST-RESULTS.txt](TEST-RESULTS.txt).

Public Site v343 serves app build `074714f8e10de7a4` with 166 verified app
assets. Deployment succeeded; the existing sidebar PWA refreshed and its
Developer panel reported that build as the active worker. Connection mode was
restored to Offline after this check. The release inherits the model catalog
and model sets recorded for v341 below; no model/runtime was downloaded or
loaded during v343 verification. This verifies source delivery and active
worker adoption, not model generation or iPhone compatibility/performance.

Post-deployment PC regressions verified the user-facing LFM3 IQ3_M add/select
path and that the Compact local set requires a separate explicit preparation
action (3 Playwright checks passed). Settings migration/recovery tests passed
44/44; model catalog, set and execution-route tests passed 30/30. These confirm
preservation of old settings bytes/history and registered adapter routing;
they do not verify actual IQ3_M inference, GPU placement or device fit.

The Send/agent orchestration regression group then passed 215/215 across the
read-only tool loop, coordinator, model execution, submission controller and
submission workflow. Coverage includes hiding Web search without an explicitly
available Online adapter, freezing the send-time tool/profile snapshot,
distinguishing profile and receipt-capacity exhaustion, retaining useful
partial evidence, stopping late model results, and keeping generated note/save
actions behind review. These are controlled PC regressions, not a live-model
search-and-save quality result.

PR #39's v341 product tree came from merge commit
`0e2be9077f805c173db6db0009f345a69353cd2c`. Its exact candidate passed the
full `Local PWA quality` workflow
[42875405317](https://github.com/Unjuno/babelshelf/actions/runs/42875405317).
Settings → Models lists LFM3 Q4_0, community IQ3_M 3-bit, Q8_0, and model sets
that include local Search (Compact media, Text + image + audio Q8, and Full
local). The selected default LFM3 text-only set remains Search-free; Initial
setup estimated its model plus runtime at 1,077.2 MB. No model/runtime was
downloaded or loaded. This verifies selectable catalog and preparation-plan
metadata, not model execution or device fit.

The supplied iPhone report was created on 2026-11-04 by older build
`bae57d2542fed742` in a Safari tab (`standalone:false`). Its selected model was
LFM3 QAD Q4_0 with a saved 262,144-token context; the run stopped during model
load. That report does not include the effective test context and cannot
establish whether the phone is defective or whether the current build fails.
Current code bounds an unloaded LFM3 Developer test to 8,192 tokens, leaves the
saved model setting unchanged, and reports configured and effective contexts
separately. The load-feedback UI identifies unavailable runtime percentages,
elapsed time, navigation-safe progress and Stop; it cannot invent an exact
percentage when Wllama emits no progress. The remaining iPhone gate is one
current-build Home Screen PWA run of the selected model. A WebGPU adapter probe
is not proof the model ran on that adapter or fits memory.

The Developer test limit is enforced for custom LFM3 registrations inside the
Worker too; it uses the lower of the selected model's configured context and
2K/4K/8K test context. PC regressions pass (1,948 prototype tests); the
physical iPhone runtime gate is still open.

### Previously verified implementation milestones · 2026-11-10

The development branch's Activity privacy projection now retains only
calculator expressions accepted unchanged by the closed arithmetic parser;
other arbitrary text remains a byte-count summary. This keeps the offline
calculator receipt usable without reopening general prompt/query retention.
Local targeted and full regressions passed, and GitHub Quality run
[42805551555](https://github.com/Unjuno/babelshelf/actions/runs/42805551555)
passed every gate on PR #31. PR #32 then corrected browser dependency setup
timeouts in CI and was merged with documentation-only changes. Both its full
PR run [42812616863](https://github.com/Unjuno/babelshelf/actions/runs/42812616863)
and post-merge main run
[42814319175](https://github.com/Unjuno/babelshelf/actions/runs/42814319175)
passed every gate. GitHub `main` is now `b748a7ff`. The public Site remains
v336 with app build `1effe00c90b651b8` /166 verified assets, whose product code
is identical to the merged main code; PR #32 changed only docs and CI timing.
Detailed evidence is in [TEST-RESULTS.txt](TEST-RESULTS.txt) and
[SITES-DEPLOYMENT.md](SITES-DEPLOYMENT.md).

The title-bound water comparison guard now checks explicit strict and
non-strict relations instead of reducing every comparison to a greater/not-
greater boolean. It covers a narrow set of English and Japanese comparative
forms, their supported negations, and equal amounts. This fixes cases such as
17 L `does not contain more than` 29 L and prevents 17 L from being described
as `less than` an equal 17 L. It remains a lexical contradiction check, not
general semantic verification. Local answer-consistency, complete prototype,
root, static, production acceptance, and full GitHub quality workflow passed;
no model or Memory data was read or changed. Current iPhone inference and
model quality remain unverified.

Decision routing now sends the exact current request to the selected local
classifier as before, but its persisted Activity receipt stores only the
UTF-8 input size, attachment count, prior-context flag, finite routing label,
confidence, device route, token count and elapsed time. It omits the question,
attachment names/statuses and full probability distribution. This fixes a
local audit-retention leak without changing model routing. Historical Activity
records are not rewritten; future Decision receipts use the bounded projection.

PR #31 integrates the receipt projection and Activity privacy fixes. Public
v336 was built from that main state and delivered to `https://babelshelf.com`.
The existing sidebar PWA applied bundle `index-DMIP4Ijk.js`; Offline mode was
restored. No model was added, downloaded, loaded or run. Existing model assets,
runtime sources and QA browser data remain preserved.

The first PR #30 CI run timed out while waiting for the `beforeunload` dialog
after an attachment was shown. The component registered its guard in a passive
effect, which can run after the committed UI is visible. Registration now runs
in the commit phase, closing that lifecycle window. Root
tests (271/271), prototype tests (1,942/1,942), static checks, app acceptance
(9/9), production build (166 verified assets), and built editor acceptance
(28/28) passed locally; the targeted regression passed three consecutive
runs. GitHub workflow [42789509707](https://github.com/Unjuno/babelshelf/actions/runs/42789509707)
passed on rerun after an initial one-off timeout in the same browser test.

The persistent Developer operation toast now keeps elapsed time visible after
navigation, exposes Copy snapshot during app/model checks, and exposes Stop
test during model execution through the existing abort/report path. Focused
Developer UI coverage passed 35/35, diagnostic logic passed 60/60,
`npm run check` passed, and `npm run build:app` produced the deployed build.
This improves recoverability and report access; it does not explain or reduce
the iPhone's reported 18m23s model load. Physical-device timing remains open.

Sidebar browser check after v335: the live Models page showed LFM3 QAD Q4_0
selected but `Not prepared`; Decision, Speech, Image text, and Image
understanding were `Not configured`; semantic Search was `Off`. The Add model
dialog showed LFM3 IQ3_M as `3-bit IQ3_M · Community · 869 MB`, with the
approximately 3.66 bits/weight note, GPU preferred/CPU fallback, and
not-tested-on-this-device status. The Decision catalog showed Open D1 600M and
a custom D1 import path. No model was added or prepared; optional role weights
remain explicit downloads. This establishes catalog visibility only, not
quality or device fit.

The deployed text catalog exposes `LFM3 · 1.7B · 3-bit IQ3_M · Community · 869 MB`,
with the `~3.66 bits/weight` note and `not tested on this device` status. It is
addable but remains unprepared and untested; no model weights were downloaded
or run during release verification. iPhone compatibility and generation
performance remain unverified. The PWA initially retained its old worker after
the host deployment; using its explicit Update action applied the new worker.

The current product catalog exposes Text, Decision, Speech, OCR, Vision and
optional semantic Search roles. LFM3 IQ3_M is a built-in, selection-only
community candidate at 869 MB; it has no real-model load/generation acceptance
and must not be described as phone-compatible. Existing text/decision/model-set
selectors and separate model role catalogs are present in source. Their code
presence alone does not prove the current browser has refreshed its app shell.

Semantic Search is an optional local embedding role with explicit
asset/runtime preparation, revision-keyed derived storage, and deterministic
lexical fallback. PR #15 connected the selected, loaded Search runtime to the
normal Send/agent path before its registered `memory.search`. Its coordinator
integration regression retrieves a semantic hit, reads the current note
revision and checks exact citation evidence. Focused local results: 77/77
coordinator tests, 65/65 semantic/settings/model-set tests, and `npm run check`
pass; PR quality passed and the app is included in public Site v331. These are
controlled integration and delivery checks, not evidence that Granite was
used on a physical phone, that semantic ranking over indexed canonical Memory
works in a live turn, or that the normal agent produces a correctly cited
answer from those ranked results. Those product-flow/device gates remain open.

2026-11-10 public app smoke: the sidebar browser initially ran old bundle
`index-9n0tia0c.js`; the Site served build `46dc9d2ee209691a`. The app's
Online refresh applied `index-BaMBGDee.js` and exposed the Search model setup.
The app-owned flow downloaded and verified its 27.4 MB runtime and 123 MB
Granite int8 model, then loaded the model Worker. “Test Search” ranked the
matching synthetic passage first. After switching the app to Offline, the
same already-loaded model passed the smoke test again. Settings were restored
to the original LFM3 model set and Offline mode; Search was turned off, and a
subsequent local-file check reported “Files verified.” No canonical Memory
notes were indexed or changed. This is real browser/runtime inference evidence,
not an offline cold load, canonical-Memory search, agent answer/citation,
phone-fit, or sustained-performance result.

The current text-model load path has a five-minute no-progress deadline and a
30-minute absolute deadline, retires its inference Worker on timeout, and
ignores late replies. These prevent an indefinite app-level wait when the
runtime stops reporting progress; they do not make a suspended iOS page execute
or prove the model fits. The supplied iPhone reports are from 2026-11-04 build
`bae57d2542fed742` in Safari tabs (`standalone:false`): one performance run was
stopped during model load after 18m, and later readiness runs did not generate.
They do not establish current-build LFM3 failure or success. A targeted current
installed-PWA run remains required for iPhone behavior.

Historical store follow-up (before the public app smoke above): the app-owned pinned asset store now downloads any
manifest asset larger than 16 MiB in durable OPFS HTTP ranges, rather than
limiting resumable acquisition to `.gguf` files. The interrupted-range
regression now uses a large ONNX asset and confirms retry requests only the
uncommitted final bytes. This is store-level fault-injection coverage; it does
not prove CDN range behavior under interruption or indexed-Memory integration.

2026-11-10 adapter preflight: `semantic-embedding-worker.ts` and its client
use the exact pinned Granite package, verified OPFS reads, local-only
Transformers.js/ONNX WASM execution, CLS pooling, L2 normalization, bounded
8-text batches, a five-minute model-load deadline with retryable Worker
termination, and progress during asset verification. `semantic-search-runtime.ts`
coordinates explicit runtime/model preparation with revision-keyed derived
indexing and live-source citation rebinding. Prototype build, app build
(166 verified assets), `npm run check`, all 1,931 prototype tests and product
acceptance (9/9) passed at that preflight checkpoint. The public app smoke above
later downloaded and loaded the model in its Worker, while canonical Memory
indexing and normal agent answer/citation remain unverified.

### 2026-11-10 · reconcile model roles before expanding the catalog

At this earlier checkpoint, GitHub branch `codex/ui-design-handoff` was at
`2c57bcf`; the retained untracked QA directories and benchmark artifacts were
left untouched. The preceding release already includes the
LFM3 IQ3_M model, its selection-only compact media set, and discoverable Text,
Decision, Speech, OCR and Vision model catalogs. IQ3_M is pinned to a community
GGUF revision and remains an unverified runtime/device candidate; selection or
download metadata is not proof that it loads or generates on a phone.

`memory.search` remains a deterministic local tool rather than a model slot.
PR #15 added an optional, separately prepared embedding route for ranking
search results, while retaining deterministic search as the offline and
not-prepared fallback. Stored vectors are derived data keyed to exact note and
embedding-model revisions; they can be rebuilt or discarded without changing
original Memory files. Search hits do not establish citations: the host reads
and binds the current source revision, then applies exact source-reference
validation.

Transformers.js supports feature-extraction models. A concrete compact
candidate is [Granite Embedding 97M Multilingual R2 ONNX](https://huggingface.co/onnx-community/granite-embedding-97m-multilingual-r2-ONNX): its card lists 97M parameters, 384-dimensional output, Apache-2.0, 52 explicitly enhanced languages including Japanese, and describes 200+ language pretraining. The card's retrieval scores and throughput are upstream benchmark claims, not BabelShelf or target-device measurements. At inspected revision
`536a9f241cb3f02a9c5995a1e708c784bd274859`, the selected `onnx/model_int8.onnx` is 97,858,099 bytes (LFS SHA-256 `704c1ebca5fbb7cd83ced41827658ac4c9990c64f7f2874d22b78044e5022e22`) and `tokenizer.json` is 25,301,671 bytes (LFS SHA-256 `51947676cae1f991fa51c6b9a24e14ee5460e5f0b9f692f13bb3159829d1592a`); adding config and tokenizer metadata gives an approximately 123 MB package. The repository contains other larger variants, so preparation must pin only the selected files rather than acquire the full repository.

PC preflight before the product adapter used the exact revision/int8 file and the Transformers.js tokenizer. Direct ONNX Runtime Node CPU and ONNX Runtime Web WASM CPU sessions both loaded the verified file bytes and produced 384-dimensional CLS-pooled, normalized embeddings; the same small Japanese query ranked its related passage above an unrelated passage (cosines 0.916/0.737 and 0.913/0.740 respectively). One run including tokenizer/session setup took 1.847 s for Node CPU and 1.938 s for ONNX Runtime Web WASM. This is a smoke sample, not a retrieval-quality benchmark. Transformers.js `pipeline('feature-extraction', ... device:'cpu')` on Node still fails when ONNX Runtime Node loads the cached model by path, even though that file exists and its SHA-256 matches; direct session-from-bytes succeeds. Since the PWA uses ONNX Runtime Web, the direct WASM pass reduces concern about the candidate graph but does not validate the app's browser Worker, Vite packaging, GPU provider, cancellation, cache or indexing path. Model acquisition remains explicit and resumable. The selector, model preparation, derived index and semantic ranking were added after this preflight; their current evidence and open real-model/device gates are listed above.

2026-11-10 implementation preflight (historical stage before PR #15): added `semantic-search-core.ts` as a small, runtime-independent boundary. It creates exact UTF-16 source ranges with bounded overlap and binds proposed semantic hits only when note ID, current revision, range and exact quoted text match the current canonical note; result metadata comes from that note and results are capped. The focused four-case suite and full prototype suite (1,909/1,909 before the added configuration case) passed, `npm run check` passed, and the prototype TypeScript/Vite/Sites build passed with the protected mobile runtime integrity check. At that stage the model preparation UI, browser inference worker, derived embedding index, semantic ranking and Search role were absent. PR #15 subsequently connected these pieces to normal agent `memory.search`; see the current status at the top of this file. Do not treat this earlier snapshot as the current feature state.

Citation-boundary follow-up (pre-product integration): `bindSemanticHits` was changed to admit only canonical records whose state is exactly `active`. A regression reproduced that a higher-ranked `withdrawn` note could otherwise win semantic retrieval; withdrawn and state-unknown records are now excluded before citation binding. This protects the canonical-source boundary but does not establish semantic relevance.

Semantic ranking preflight (before product integration): `rankSemanticVectors` normalizes array and Float32 query/candidate vectors, ranks by cosine similarity, filters stale embedding-model revisions and malformed vectors, and caps candidates. The focused semantic suite passed 6/6 and the full prototype suite passed 1,913/1,913 at that checkpoint.

Derived-index storage preflight (before product integration): added a separate versioned IndexedDB for vectors keyed by model revision and note revision. Stored vectors are normalized to Float32, using half the payload size of Float64 numbers. Per-note replacement is atomic, stale model data can be removed, and malformed records fail before the existing snapshot can be replaced. Tests cover revision replacement, model isolation, cancellation before write, Float32 persistence, and unchanged canonical Memory data (3/3). The combined prototype suite passed 1,916/1,916; `npm run check`, protected-runtime integrity (28 files), and the prototype production build passed.

Search-role schema preflight on `codex/semantic-search-foundation` (before PR #15): the code change added empty `searchModel`/`searchLibrary` fields through an in-memory schema migration and extended saved model-set records. The root PWA connection-policy reader accepted schema 6 while still failing closed on unknown schemas and malformed values. Migration/model-set/settings-correction tests passed (74/74), root tests passed (271/271), the prototype suite passed (1,911/1,911), `npm run check` passed, the production app packaged 163 verified assets, and product acceptance passed (9/9). At that historical stage this was configuration only and publication was deferred; PR #15 later completed the product wiring. Actual model inference and product-level retrieval remain unverified.

Semantic-search orchestration preflight on `codex/semantic-search-foundation` (2026-11-10): `semantic-search-service.ts` now batches caller-provided embeddings, atomically replaces per-note derived vectors only after successful embedding, prunes derived vectors for deleted/withdrawn/protected/system notes, and reloads the current source list after query embedding before binding ranked hits. New derived entries store ranges and vectors, not duplicate passage text; citations are reconstructed from current Memory. Indexing preflights its chunk budget before embedding and materializes text for one note at a time. Service/store/core tests pass (16/16), the complete prototype suite passes (1,924/1,924), `npm run check`, TypeScript and prototype production builds pass.

Embedding-package pin preflight (2026-11-10; historical stage before the app adapter): `semantic-embedding-manifest.json` freezes the inspected Granite multilingual revision's config, tokenizer, and int8 ONNX files, with exact byte counts and SHA-256 values. A runtime guard verifies ModernBERT, CLS pooling, and 384-dimensional output metadata. The package totals 123,174,716 bytes (about 123 MB decimal); this is transfer size only, not memory use or device fit. Manifest/config tests passed (2/2). The app-owned asset/runtime adapter and Search settings were added after this snapshot; actual app asset acquisition and inference remain unverified.

Historical preflight notes above describe stages before the PR #15 integration. Current code now registers the embedding adapter, exposes model/runtime preparation and connects prepared semantic retrieval to normal `memory.search`; do not use those older “not available” statements as current status. Still unverified: actual app-owned Granite asset acquisition and inference, background/explicit indexing behavior in a live product flow, semantic retrieval and citation in an installed browser, and physical-device memory/performance. The optional role should remain unprepared by default until those flows are accepted.

After that reconciliation, the IQ3_M selection path was rechecked on the
current branch: 80 focused model/catalog/runtime unit cases passed, and 17
Settings/model-discovery browser cases passed, including selecting the compact
media set without preparing weights. `npm run check`, the 163-asset production
package (`830a89c6832b09e4`), and app acceptance (9/9) also passed. The app
package matches the one already recorded for public Site v328, so this check
found no new application code to deploy. These are Windows/Chromium checks;
they do not establish model loading, generation, or runtime speed on iPhone.
At that checkpoint the branch was at `fc14995`; the next implementation task
remained the optional Search adapter described above, not another model
catalog entry.

### 2026-11-10 · publish and verify compact IQ3_M model set

The model-set sheet previously omitted the `Compact local set` group even though
the registered LFM3 IQ3_M media preset was available. Added the group to the
rendered model-set list and covered both its visibility and selection-only
behavior. Local regression checks passed: model-set unit tests 13/13, focused
browser checks 2/2, `npm run check`, app packaging (build
`830a89c6832b09e4`, 163 assets), and app acceptance 9/9. GitHub clean-checkout
quality workflow [42658884497](https://github.com/Unjuno/babelshelf/actions/runs/42658884497)
passed all stages. Public Site v328 was deployed from Site source commit
`27fa1d32f5870ca2165303824611f7e63406112b`, carrying app source commit
`0c7e392dddd5d3d3374cc20fdb138a084460a1ea`. In the sidebar browser, Developer
reported active worker build `830a89c6832b09e4` / bundle `index-Cej1lY_B.js`,
and the model-set sheet displayed the Compact local set with LFM3 IQ3_M,
Whisper tiny, Tesseract 7, and LFM2.5-VL 450M. The selected QAD Q4_0 model
remained selected; the set was not applied and no model/runtime assets were
downloaded. The in-app refresh action remained busy until a normal reload; that
reload applied the new worker. This observation is recorded for follow-up if it
reproduces, not treated as a proven refresh-path regression.

### 2026-11-10 · publish observed GPU layer placement (v327)

App build `d18ac58c757bff40` was deployed as Site v327 from source commit
`4a4df7ab001773e3c93c2751e98264f0ff0f0e5c` after GitHub quality workflow
[42655817920](https://github.com/Unjuno/babelshelf/actions/runs/42655817920)
passed. The sidebar browser applied and verified that build, then restored
Offline mode. GPU layer placement remains runtime-log evidence, not a model-load
percentage or proof of device performance.

### 2026-11-10 · surface observed GPU layer placement during model load

Pinned Wllama 3.12.0 does not define a model-load percentage callback in
`LoadModelParams`; its documented byte progress applies to download APIs. The
app previously showed only “Loading model” after file verification. The LFM
adapter now forwards its existing selected-runtime log `load_tensors: offloaded
N/T layers to GPU` while `loadModel` is pending. The UI shows “GPU layer
placement · N/T” and keeps the overall bar indeterminate. This is runtime log
evidence of layer placement, not a completion percentage, total load progress or
proof that every device uses the same GPU. CPU routes and runtime builds that do
not emit this log remain indeterminate.

The focused LFM adapter suite passed 41/41; large-context Developer UI passed
1/1; product acceptance passed 9/9; `npm run check` passed; build
`d18ac58c757bff40` verified 163 assets. These checks validate log forwarding and
packaging, not real-model timing or iPhone/Android GPU execution. Device/model
performance evidence remains open.

### 2026-11-10 · publish the current app build and verify the installed update path

The exact app source at `98f2b669f6653b5da741f01771df4506368c15d3` passed clean-checkout
GitHub quality workflow [42646089873](https://github.com/Unjuno/babelshelf/actions/runs/42646089873).
Site v325 served a stale prior build despite the newer release source. Updated the
Site Worker cache policy for mutable shell routes and deployed Site v326 from
source commit `070dadfa9bb88e2c4953432b7d7f7ce3b6043d9e`, carrying app build
`50a5094377aebc7a` and 163 assets. Both public domains returned HTTP 200 and the
expected build manifest; the public JavaScript bundle SHA-256 matched the local
build. In the sidebar browser, the app Update action applied the new worker and
bundle; after switching back to Offline, Developer still reported active worker
`50a5094377aebc7a` and page bundle `index-B9_FUZkj.js`.

The Worker requests `no-store` on mutable shell routes, while the public edge
normalized the observed response to `Cache-Control: public, must-revalidate,
max-age=0` and reported `CF-Cache-Status: HIT`. The update path worked in this
run; the edge’s effective cache behavior remains a delivery check to retain.
The model catalog shows LFM3 IQ3_M as an 869 MB community candidate that must be
added before it appears in the active Text selector; it remains untested on this
device. Open d1 and LFM2.5-VL are discoverable; OCR is Tesseract-only, and there
is no separate Search-text model role (local retrieval is deterministic).
No model assets were downloaded, Memory data was not changed, Offline mode was
restored, and physical-device inference remains unverified.

The supplied iPhone Performance report used a configured 262,144-token context;
its model test was stopped during `model-load`, and the accompanying screen
showed 18m23s elapsed without runtime progress. This proves a long, unreported
load was experienced at that setting; it does not distinguish slow context
initialization, device memory pressure, runtime behavior or user Stop. Local
preflight passed 42 LFM3-adapter/context cases and one browser test confirming
the large-context warning and explicit confirmation. The adapter suite proves
selected context forwarding at 16K/32K only, not successful model load or 256K
fit. A single same-device 16K Performance run is the targeted evidence needed
to determine whether the 256K setting materially contributes.

### 2026-11-10 · keep grounded citation records typed through finalization

The grounded-answer adapter previously represented parsed source references as
`any[]` and cast them again at its return boundary. It now keeps the host's
`SourceRef[]` contract through normal parsing, citation repair, source freshness
checks and result construction. The verbatim recovery parser treats model JSON
as `unknown` and validates object shape and answer/status fields before binding
the returned phrase to an exact excerpt. This is a type/data-shape integrity
improvement; it does not prove that a cited passage semantically entails every
claim. The existing narrow consistency guards and their explicit limits remain.
Focused answer-consistency, citation-presentation, conversation and verbatim
recovery suites passed 249/249; `npm run check`, the 163-asset app build
(`50a5094377aebc7a`), product acceptance 9/9 and `git diff --check` passed.
No Memory data or model files were read or changed. Cross-device inference
remains open.

### 2026-11-10 · expose Decision model discovery and reconcile the deployed build

The Decision model catalog was only reachable inside the collapsed “More” section,
while the Text, OCR and Vision catalogs had visible entry points. The standard
Decision catalog action now sits beside its role heading; adding a custom ONNX
model and file-management details remain in More. The public app’s current active
worker is build `e17e92a9db1a5984`, and the Site release source records GitHub
commit `ff152bf95499c44c2bddc8bef910f255e1235c37` with that same build. This
reconciles the public shell with the latest pre-change GitHub commit; it was not
an outdated deployment. The current browser profile has LFM3 Q4 selected but
neither its weights nor runtime prepared. IQ3_M is listed as a community
candidate and explicitly untested on this device; model listing is not runtime
acceptance. Role/catalog regressions passed 71/71 Node tests and 2/2 browser tests;
`npm run check` passed; local app build `1e9173b97ab3cd7e` verified 163 assets.
The exact app commit `a2f167a0974ed8c11193842ba4efa7348dbb1883` passed all
stages of clean-checkout GitHub quality workflow
[42642015536](https://github.com/Unjuno/babelshelf/actions/runs/42642015536).
Public Site v324 was then deployed from that app commit. A read-only request to
`https://babelshelf.com/build.json` returned HTTP 200, build
`1e9173b97ab3cd7e`, and 163 assets. The sidebar browser observation above was
the pre-deployment baseline; it was not reloaded after deployment. No model was
downloaded, no Memory content was changed, and no physical-device inference was
tested.

### 2026-11-09 · hard-stop model-count and worker-session invalidation

The current GitHub head merged the verified Worker termination guard. Its latest
GitHub quality workflow passed all stages on `ff152bf95499c44c2bddc8bef910f255e1235c37`
([run 42633357328](https://github.com/Unjuno/babelshelf/actions/runs/42633357328)).
The Decision-catalog visibility change above is now covered by its own passing
CI run and is included in public Site v324. The unresolved product gate is
model/runtime preparation and real inference on supported devices; listing a
catalog item or serving a build does not establish that gate.

### 2026-11-04 · make LFM3 runtime preparation visible on its own

Models now shows the selected text engine's runtime state and a separate
runtime-only Prepare / Check action, with Stop while it runs. This uses the
existing pinned runtime cache operation and does not fetch model weights. The
Initial setup flow remains available for users who want the selected set
prepared together. The LFM3 runtime is 27,562,631 bytes across four optional,
hash-pinned assets; the selected Q4 model file is about 1.05 GB. Production
acceptance confirms the runtime worker is included in the app shell while the
runtime itself stays on demand and its retry chunks reassemble to the pinned
asset. Settings browser coverage passed 12/12; full prototype tests passed
1,883/1,883; root check passed; production app build verified 165 assets; app
acceptance passed 9/9. This validates preparation UX and packaging, not a fresh
LFM3 generation or iPhone runtime success. The supplied iPhone report stopped
before model-weight preparation and generation.

### 2026-11-04 · verify a real model load across an app-screen change

On the public Windows/Chrome PWA (active build `76f88c05662d96e0`), the
already-prepared Bonsai 2 · 4B model was loaded from Models. While the UI
reported `Compiling kernels (warmup)`, navigation to Memory completed and the
global operation indicator and Stop action remained visible. After returning
to Models, the model reported `Loaded · GPU unconfirmed`. It was then unloaded
to restore the prior in-memory state. No model was downloaded, no model
selection or preference changed, and no Memory content was created or edited.
This is one observed PC run and confirms model-load continuity across SPA
navigation; `GPU unconfirmed` does not prove GPU execution. Generation or
tool execution continuing across screen navigation, browser reload, app close,
and physical iOS behavior remain separate, unverified gates.

### 2026-11-04 · distinguish LFM3 model-load time from runtime setup

The supplied screenshot shows LFM3 context `256K` selected. The application
default and the fresh Q4/Q8 manifests are `8K`; the selected context is passed
through the LFM3 manifest as `n_ctx` to Wllama `loadModel`. The settings UI
already warns that 256K is the model maximum, uses more memory, and can make
phone loading slower or fail. This makes the selected context a plausible
load-time contributor, but the screenshot contains no device memory, elapsed
stage breakdown or load metrics that establish it as the cause of a 30-minute
load.

The pinned Wllama `loadModel` API emits no incremental model-load progress;
the adapter reports the phase name only. The current UI therefore shows an
indeterminate bar, elapsed time and Stop instead of inventing a percentage.
Stop routes through `TextEngineRouter.abort`, which retires the selected
inference Worker; local engine-loss and adapter cancellation tests cover the
contract, but this has not been confirmed on the reported iPhone. The next
useful device comparison is one cold 8K load with its phase/timing report,
after current build and installed Home Screen status are confirmed. Do not
interpret the earlier `runtime-setup` report as a model-load measurement.

### 2026-11-04 · keep installed-PWA diagnostics acceptance aligned

The offline-process acceptance opened the Developer screen but did not open
its collapsed Test options section. It also assumed the browser-tab default
(`App & storage`) inside the installed PWA, whose default is `Quick`. The
acceptance now expands the section and checks the mode-appropriate action.
Local `npm run test:quality:offline` and `npm run test:quality:installed-pwa`
passed; clean-checkout GitHub Actions [41777291794](https://github.com/Unjuno/babelshelf/actions/runs/41777291794)
passed all stages on `1687f0e`. This confirms the PC browser and installed-PWA
acceptance script path, not physical iOS offline behavior or model execution.

### 2026-11-04 · fail closed on incomplete current settings

Preference parsing previously supplied known legacy defaults even when a
current schema-v3 record was missing the field. A partially written current
record could therefore appear valid and allow a subsequent save to normalize
away the damaged shape. Legacy projection now runs only for older schemas;
current-schema omissions are invalid and remain untouched until the existing
explicit, history-preserving recovery action. The regression covers Models,
Appearance, Connection, and Harness read and save paths. The browser migration
fixture now explicitly declares schema 1 instead of carrying schema 3 while
omitting current fields. Settings UI acceptance passed 19/19 locally after
correcting the fixture; the prior CI failure was this mislabeled fixture, not
the current-schema rejection. Clean-checkout GitHub Actions
[41749613966](https://github.com/Unjuno/babelshelf/actions/runs/41749613966)
then passed every stage on `b754d25`, including core/build, tool/MCP, device,
settings, editorial/iOS handoff, and offline/installed-PWA acceptance. This
confirms the migration guard and correctly labeled legacy fixture in CI; it
does not prove recovery behavior against a real user's existing database.

### 2026-11-04 · identify saved diagnostics from another app build

Developer previously showed a report's build ID but did not compare it with
the active service-worker build. Old device results could therefore look like
current-build evidence. The report summary now says when the saved report came
from a different app build and directs the user to rerun the check. A UI
regression covers the mismatch; the complete diagnostic UI suite passed
34/34, `npm run check` passed, and the product build completed with 165
verified assets. This is an explicit freshness cue, not a claim that the
current build behaves the same on that physical device. Clean-checkout CI
[41752323522](https://github.com/Unjuno/babelshelf/actions/runs/41752323522)
passed all stages on `fcf56c1`; system dependency install took 33 seconds and
pinned browser install 13 seconds in this run. This single fast run does not
show that the previously observed APT delay cannot recur.

### 2026-11-04 · keep complete graphemes in source excerpts

The core knowledge chunker uses UTF-16 offsets so citations map directly to
JavaScript string ranges. A boundary at code unit 700 could split an emoji's
surrogate pair, leaving an invalid half in one search excerpt and the other
half in the next. Chunk boundaries now use grapheme segmentation when the
runtime supports it, keeping combining marks and joined emoji intact; the
fallback still protects surrogate pairs. An oversized single grapheme is kept
whole to guarantee progress. Source text and UTF-16 citation offsets remain
unchanged. Regression checks cover exact slicing, search citations, combining
marks, and family emoji.
The regression suite passed 264/264, prototype tests passed 1,875/1,875,
static checks passed, and the rebuilt shell verified 165 assets with app
acceptance 8/8.

### 2026-11-04 · let planner replies use model/context output capacity

The final planner generation had hidden product ceilings: 2,048 tokens for the
JSON planner path and 3,072 tokens when a native-tool model omitted a separate
output limit. Those were generation maxima, not a guarantee that every reply
would be that long, but they could stop an otherwise continuing answer while
model context remained. Final planner output now uses the remaining selected
context up to the registered model output limit, then applies the existing
reply-style policy. The smaller 2,048-token planning reserve remains only in
preflight/history-compaction decisions, where it protects room for tool
planning without forcing history to be discarded to reserve the entire reply
window. Conversation tests passed 233/233, grounded-answer/reply-style and
planner-evidence tests passed 21/21, static checks passed, and the production
shell built with 165 verified assets; app acceptance passed 8/8. This removes a
harness-side cap; it does not guarantee the model will produce longer answers
or prove quality on every runtime. The first clean CI run exposed one activity
assertion pinned to the old 2,048-token maximum; it now derives the expected
limit from the 32,000-token test context minus its 123-token prompt. Focused
agent-coordinator/conversation tests passed 308/308, and the full local
prototype suite, root suite and static check passed after that correction.
Clean-checkout CI [41741611062](https://github.com/Unjuno/babelshelf/actions/runs/41741611062)
passed every stage in 9m54s on commit `855f5c7`.

### Live deployment provenance check

The supplied iPhone failure report is from public app build
`48777327b2d5c402` (historical Site v308), while the current public endpoint
now serves build `2f47f2bc1bca02d3` (Sites v315, deployment status `succeeded`).
The current Sites record's source SHA is `f7688865dfa6d828ac24a220da88efa5d754dcf0`,
which does not resolve in this GitHub repository. This confirms the reported
29-minute failure belongs to an older public build and that the currently live
artifact's source provenance is not yet tied to the checked-out branch. The
live manifest's `Prototype-D1ijNXYd.js` entry (733,285 bytes,
`fe99385b0b5e61fac25f051a06f3ad4f0b47e1f37b513b2fe4f4d75fc1fe387d`) matched
the fetched artifact's byte count and SHA-256. That bundle contains the maximum
runtime-preparation deadline, idle timeout, `visibilitychange` resume check,
and `runtime-timeout` category. This verifies the code is in the served
artifact, not that it runs correctly on the reported iPhone. No product code or
deployment was changed during this provenance check. See
[SITES-DEPLOYMENT.md](SITES-DEPLOYMENT.md) for the Sites version and artifact
metadata.

### 2026-11-04 · diagnose the supplied iPhone Full cycle report

The supplied report is from the older public build `48777327b2d5c402`, not the
currently served v315 build. It records a Full cycle failure in `runtime-setup`
after 1,764,321 ms, with `assetState: not-run` and `filesPresent: false`. This
run therefore did not measure model download, model load, generation, or GPU
execution; it stopped before model asset preparation. Its `standalone: false`
signal means it ran in a browser tab, and it contains no evidence that Airplane
Mode or force-close occurred. Current code already bounds runtime preparation,
cancels it on timeout, and rejects late worker replies; the public v315 bundle
contains that implementation. Focused runtime/device regressions passed 25/25
locally, covering timeout, cancellation, resume deadlines, stable error
classification, and the rule that a timeout does not trigger an automatic
second download. No source fix is justified by this old report alone. A current
Home Screen Full cycle is still needed to validate the runtime behavior on this
specific iPhone and, if it gets past runtime setup, model acquisition and
generation.

### 2026-11-04 · validate internal details on the plain-dialogue route

An existing public-page conversation displayed tool syntax and source
identifiers in an older retained answer. That historical turn is not proof of
current-model behavior, but inspection found that the ordinary `mode: chat`
path returned generated prose without the internal-implementation validator
used by grounded and native-agent answers. Plain dialogue now checks the
completed answer, clears a flagged streaming preview, retries once against the
same dialogue without the rejected answer, and fails closed if the rewrite
still leaks. The regression failed before the fix and passes after it; it also
checks preview clearing and the one-retry limit. Conversation tests passed
234/234, the full prototype suite passed 1,877/1,877, root tests passed
264/264, static checks passed, and the production shell built with 165 verified
assets (`56675ea2af9c9039`); product acceptance passed 8/8. This is a bounded
protocol-leak guard, not semantic correctness or live-model repair evidence.
The historical dialogue was left unchanged; real-model behavior on the rebuilt
app remains unverified.

### 2026-11-04 · split CI browser prerequisites for failure attribution

Clean-checkout CI for `2194fc0` passed every stage in 21m52s
([41727447976](https://github.com/Unjuno/babelshelf/actions/runs/41727447976)).
Its combined Playwright `install --with-deps` step took 10m16s; completed logs
show the APT dependency stage consumed about 10 minutes, while pinned browser
downloads took about 14 seconds. A previous run completed the same combined
step in 41 seconds. Split the same Playwright 1.61.1 operation into named
`install-deps` and `install` steps so the next run identifies which phase
varies. Browser versions, Chromium/WebKit coverage and acceptance commands are
unchanged; no retries, cache or timeout relaxation was added. The verification
run [41731098851](https://github.com/Unjuno/babelshelf/actions/runs/41731098851)
has reported 27s for system dependencies and 14s for browser downloads; the
remaining acceptance stages passed, including tool/MCP, settings, editorial,
iOS handoff, offline, and installed-PWA acceptance. The clean run completed in
11m40s. Markdown acceptance also passed locally (4/4). This is one split-run
sample, not evidence that the earlier APT delay cannot recur; the delay's
origin is now attributable to the system-dependency step if it returns.

### 2026-11-04 · use remaining finite tool budget for native batches

A native batch longer than a user-selected finite per-turn budget previously
failed before executing any member, even when unused call slots remained. The
agent now runs only the allowed prefix, records each omitted member as
`tool_limit`, and carries the exhausted-budget state into answer grounding.
The planner is explicitly told that omitted calls never ran and have no
evidence. The default profile remains unlimited. Focused loop/coordinator/
conversation/submission suites passed 425/425, TypeScript and static checks
passed, and commit `2194fc0` is pushed. Clean-checkout CI passed at
[41727447976](https://github.com/Unjuno/babelshelf/actions/runs/41727447976).
This verifies the finite-batch accounting contract, not model compliance with
the resulting partial-evidence instruction.

### 2026-11-04 · bind numeric values in mixed-title comparison clauses

A reproduced water-comparison gap let a second clause assign the cited values
to the wrong titles when earlier clauses had already bound both values. The
consistency guard now binds quantities only inside each exact title's following
segment; conflicting or unassignable values fail closed and use the existing
single consistency-repair attempt. Regression was observed failing before the
fix and passing after it, including through `groundedAnswer`. Root tests passed
262/262, prototype tests 1,872/1,872, static checks passed, the app built with
165 verified assets, and product acceptance passed 8/8. This is a narrow
liquid-volume comparison guard, not general semantic entailment; live-model
repair quality remains unverified. Details are in [TEST-RESULTS.txt](TEST-RESULTS.txt).

### 2026-11-04 · expire silent runtime setup when the page resumes

The absolute runtime deadline was already checked by the watchdog and before
accepting a worker reply. A suspended page whose runtime worker never replied
could still leave the caller waiting after resume until another event arrived.
Runtime setup now checks the deadline on `visibilitychange` and `focus`, sends
the existing worker cancellation, and settles with the bounded timeout error.
The regression advances wall time and dispatches page visibility without
delivering any worker response. Runtime tests passed 21/21, the full prototype
suite passed 1,870/1,870, `npm run check` passed, the production app built with
165 verified assets, and app acceptance passed 8/8. This proves the event and
cancellation contract in local browser/runtime tests; it does not prove iOS
will deliver those lifecycle events in every suspended state or that LFM3
loads or runs on the phone. A targeted installed-PWA run is still required.

### 2026-11-04 · surface model-preparation storage pressure

The initial-preparation sheet now warns when the browser's available-space
estimate is below the selected assets and disables the download switch while
settings cannot accept changes. The estimate is advisory: it is not a quota
reservation, physical free-space measurement, or proof that a later write will
succeed. A browser regression simulates a low estimate without downloading
assets or changing the setting. Unit tests passed 27/27; the focused browser
suite passed 3/3; the full prototype suite passed 1,869/1,869; the production
app built and acceptance passed 8/8. Commit `fb96fcb` is pushed, and clean
GitHub Actions [41709690237](https://github.com/Unjuno/babelshelf/actions/runs/41709690237)
passed every stage.

The supplied iPhone report still records `runtime-setup` failure before asset
preparation (`filesPresent:false`, `assetState:not-run`) and generation. Its
generic `Error` after 1,764,321 ms does not isolate a cause. It is from a
Safari tab (`standalone:false`), not an installed Home Screen launch. The
wall-clock deadline guard rejects a late worker reply after page suspension,
but cannot run while iOS suspends the PWA. No real quota exhaustion, model
download, model load, or inference was observed in this report. A targeted
current-build installed-PWA run remains necessary to validate that specific
deadline behavior on iOS.

### 2026-11-04 · bound runtime preparation and verify public v311

The iPhone Full cycle report stopped in runtime setup after 1,764,321 ms
(29m24s), before model asset preparation, model load, or generation. The
selected model was absent (`filesPresent:false`); `expectedModelBytes` is a
manifest estimate, not measured transfer. WebGPU and shared-WASM signals are
capability prerequisites only. The generic `Error` does not identify a
device-specific cause.

Added an absolute runtime preparation deadline (10 minutes for acquisition,
3 minutes for cached verification), so repeated progress cannot keep the
operation alive indefinitely. Full cycle retries acquisition only for the
explicit `runtime-not-prepared` cache-miss result; a timeout or generic failure
is reported without a second download attempt. Focused runtime checks passed
19/19; root tests passed 262/262; `npm run check`, `npm run build:app`, and
product acceptance (8/8) passed. Clean-checkout CI
[41692622706](https://github.com/Unjuno/babelshelf/actions/runs/41692622706)
passed all stages. Public Site v311 serves build `871ece8c087af8f9`; both
`babelshelf.com/build.json` and the Site hostname returned the same build.
Actual iPhone runtime setup, model acquisition, generation, GPU use, and
installed-PWA behavior still require a targeted device run.

Follow-up `f421937` closes a deadline race after page suspension: the client
checks the absolute wall-clock deadline before accepting each Service Worker
reply, not only when the page timer fires. A controlled regression simulates a
late success after that deadline; focused runtime/device tests (24), the full
prototype suite, production build, product acceptance (8/8), and clean-checkout
CI [41706145383](https://github.com/Unjuno/babelshelf/actions/runs/41706145383)
passed. This rejects late success; it cannot keep the PWA running while iOS has
suspended it and does not diagnose the old generic runtime `Error` or prove
LFM3 compatibility. No device rerun is requested without a current-build
failure that this guard is intended to address.

### 2026-11-04 · interpret the earlier iPhone Full cycle report

The supplied report is from app build `48777327b2d5c402` in an iOS Safari tab
(`standalone:false`). Runtime setup failed after 1,764,321 ms with only a generic
`Error`; `filesPresent:false`, `assetState:not-run`, and `loadState:not-loaded`
show that model preparation, loading, and generation were never reached. The
1,049,615,680-byte `expectedModelBytes` value is manifest metadata, not evidence
that those model bytes were downloaded. Browser WebGPU/WASM capability signals
do not prove the configured runtime used the GPU. This report cannot identify
the runtime failure cause or establish iPhone model compatibility.

The current app has since added bounded runtime failure categories and separate
runtime bytes-read/downloaded counters; the old report predates those fields.
PC preflight passed 109 focused unit checks and 33 Developer UI browser checks;
clean-checkout CI [41689016571](https://github.com/Unjuno/babelshelf/actions/runs/41689016571)
passed all stages. Public Site v310 serves app build `4eafc309b4e5a18e`.
One installed-Home-Screen Full cycle rerun is needed to capture an actionable
runtime failure on this phone; because model files are absent, that test may
also prepare the selected model. No model was downloaded in this PC session.

### 2026-11-04 · retain runtime read progress in failed device reports

The supplied iPhone report stopped during runtime setup after 1,764,321 ms,
before model-file preparation or generation. It came from Safari, not the
installed Home Screen app, and gives no specific exception cause. Full-cycle
reports now retain runtime bytes read separately from network bytes downloaded,
and Developer shows that distinction after a run. Read bytes can include cache
and partial streams; they do not imply integrity success. Local regressions and
clean-checkout CI passed; public Site v309 serves app build
`b483c588fa337fcb`. Request one installed-PWA rerun to capture this field and
the exact runtime failure category. The old report does not identify the
device-side cause or establish model compatibility.

### 2026-11-04 · show byte movement during long runtime preparation

The Full cycle Developer view already shows its active step and elapsed time.
It now adds cumulative verified MB read to the live runtime preparation label,
so a single large runtime asset does not appear stuck at `0/1`. This may include
cached reads and is not a network-transfer measurement. Local TypeScript/build and
static check passed; Developer UI browser coverage passed 33/33, and the full
prototype suite passed 1,864/1,864. The provided iPhone run still failed before
model files, load, or generation; it reported no runtime transfer count. No
device-specific cause is established. Clean-checkout CI
[41679044952](https://github.com/Unjuno/babelshelf/actions/runs/41679044952)
passed every stage on `27f72ba`. This PC regression does not verify the download
on iPhone; the old report does not warrant asking for a rerun yet.

### 2026-11-04 · revalidate the proposal-to-approval boundary

The selected model can discover and read local evidence, then return a typed
correction proposal. The app persists that proposal as inert review state; only
the explicit Save action performs a revision-checked transaction and receipt.
Focused submission tests, 144 agent/evidence/coordinator tests, 7 correction UI
browser tests, and 6 review-store browser tests passed. They cover dismissal,
restart, explicit Cancel/Save, cross-tab races and bounded activity receipts.
The model cannot write through its read-only tool loop. This confirms the
existing approval boundary; it does not test live-model decision quality,
real-browser storage exhaustion, or device behavior.

### 2026-11-04 · classify runtime acquisition interruption at its source

Commit `93ef56b` limits runtime network classification to fetch failures and
preserves explicit Stop/Offline-switch outcomes; non-network `TypeError`s no
longer appear as network errors. Root tests 262/262, focused worker/runtime/
diagnostic tests 107/107, build, app acceptance 8/8, and clean-checkout CI
[41674310774](https://github.com/Unjuno/babelshelf/actions/runs/41674310774)
passed. This improves failure diagnosis only. The earlier iPhone `runtime-setup`
failure remains unexplained because its report contains only a sanitized generic
`Error` and no runtime transfer count; the model files were absent and inference
never ran. Do not claim LFM3 works on that device. A new device run is not yet
requested because the available evidence does not isolate a device-only cause.

### 2026-11-04 · diagnose runtime preparation failures without exposing private errors

An iPhone Full cycle report stopped at runtime setup before model acquisition or generation; selected-model files were absent, and its generic `Error` cannot identify the cause. The device report now records a bounded, validated runtime failure code and stage, and the Developer result shows an actionable category without retaining raw exception text. Focused local regression checks passed 92/92 across citation evidence, tool preferences, runtime preparation and device diagnostics. Clean-checkout CI [41670932817](https://github.com/Unjuno/babelshelf/actions/runs/41670932817) passed every stage on code commit `2cd989a`. The original iPhone cause, actual model generation, Home Screen launch, GPU use, offline cold restart and physical-device behavior remain unverified. No model was downloaded and no device rerun was requested. Detailed implementation/check evidence is in [TEST-RESULTS.txt](TEST-RESULTS.txt).

### 2026-11-03 · use the full standard answer allowance

The ordinary balanced answer allowance is up to 3,072 tokens, bounded by the selected model and remaining context. Planner headroom stays separate; a consistency retry is recounted and receives only the output budget that fits its revised prompt. This preserves evidence and revision checks while avoiding an unnecessary short-by-default cap. Focused tests, all 1,860 prototype tests, all 259 root tests, static check, 165-asset production build, app acceptance 8/8, and clean-checkout CI [41651902680](https://github.com/Unjuno/babelshelf/actions/runs/41651902680) passed. Real-model answer quality and physical-device behavior remain unmeasured; the public site was not redeployed for this change.


### 2026-11-03 · preserve late touch-click guards across repeated navigation

The curved touch navigation retained only the previous gesture's compatibility-click location; beginning a subsequent hold discarded it. If the browser delivered that click after the next slide selection, it could reopen navigation. A bounded, short-lived location queue now consumes only a matching touch/pen compatibility click and preserves earlier completed gestures across cancellation; mouse and keyboard activation remain separate. The reproduced out-of-order click sequence and the full editorial browser suite passed 34/34; production build and `npm run check` passed. Commit `fd69801` is pushed to `codex/ui-design-handoff`, and clean-checkout GitHub Actions [41629549504](https://github.com/Unjuno/babelshelf/actions/runs/41629549504) passed all stages. This is PC browser touch emulation, not physical iOS verification.

### 2026-11-03 · clarify LFM3 mobile execution policy

Current code uses desktop `auto` fallback to CPU/WASM only after classified WebGPU failures and confirmed cleanup; mobile user-agent/touch hints choose strict WebGPU. The model picker says `GPU route required on mobile`. This means LFM3 will not run on a mobile browser if WebGPU cannot initialize. The supplied iPhone report found an adapter but stopped generation before model loading, so it proves neither phone fit nor successful inference. No backend behavior or default was changed; matched device evidence remains required.

### 2026-11-03 · add focused Developer diagnostics and consistent overviews

Developer test options now include Offline readiness, Storage health and Runtime support alongside App & storage, Model readiness and the three model tests. Each option explains its checks before running; saved results show the same scope with ready/review counts. Result areas were split into 13 clearer categories, including separate secure-context, service-worker and installed-launch signals. All diagnostics remain local and do not load a model; offline launch, actual GPU execution and model fit are still stated as unproven where appropriate. The focused unit group passed 68/68, Developer UI passed 32/32, `npm run check` passed, and the product build verified 165 assets (shell `35aedf1d8372164b`). Physical-device validation remains open.

### 2026-11-03 · distinguish end-to-end and runtime first-text timings

The Full cycle result can report both elapsed time from Run to first text (including app checks, preparation and loading) and the inference runtime's `visibleTextTtftMs`. The latter was labeled only `First text`, which obscured that these are different intervals. It is now labeled `Runtime · first text`; a browser regression proves a 12 s end-to-end value and 0.84 s runtime value remain distinct. Developer diagnostic UI passed 31/31, `npm run check` passed, production packaging verified 165 assets (shell `b5094f783a4ad13b`), and app acceptance passed 8/8. These remain one-run measurements, not sustained speed or cross-device evidence.

### 2026-11-03 · report decision work separately from text generation

Activity summaries previously labeled measured Text-model generation calls as `Agent model calls` and omitted the completed Decision classifier's receipt interval. The summary now counts completed Decision checks separately and shows their measured receipt time; labels distinguish Text generation from decision work, and the panel says these are recorded phases rather than total turn time. The summary unit suite passed 8/8, Activity browser suite 2/2, `npm run check`, production build verified 165 assets (shell `b001af3ee0141b1b`), and app acceptance passed 8/8. Build, component tests, and receipt timing do not measure unrecorded orchestration or real model latency. Existing data and model assets were not changed.

### 2026-11-03 · check decimal-comma quantities against cited values

The source-value guard recognized grouped thousands such as `1,000 L`, but skipped decimal-comma values such as `1,5 L`; that could let an answer change the cited value without triggering this narrow consistency check. Arabic measurements now accept one- and two-digit comma decimals while three-digit comma groups remain thousands (the ambiguous `1,234` convention is deliberately not reinterpreted). Regressions prove `1,5 L` matches `1.5 L`, rejects `15 L`, and preserves `1,000 L` behavior. Answer-consistency tests passed 12/12; the full prototype suite passed 1,856/1,856; `npm run check` passed; production build verified 165 assets (shell `a37ce9525018163f`); app acceptance passed 8/8. Clean-checkout CI [41610502767](https://github.com/Unjuno/babelshelf/actions/runs/41610502767) passed every stage in 10m19s on `edd17d1`, including the repeated-touch navigation regression recorded below. These are deterministic parser/build checks, not real-model semantic entailment or live locale coverage. No original, Memory record, or model asset was changed.

### 2026-11-03 · expose diagnostic results beyond Full cycle

Developer diagnostics now include a Model readiness check that reads the selected-model file-presence signal and browser runtime prerequisites without loading, generating, preparing, or downloading a model. Each completed diagnostic report displays 11 result areas directly, including PWA access, build identity, cache, storage, Memory, model coordination, WASM, GPU capability, model files, reply, and offline restart. Reports without a mode label but containing checks receive the App & storage overview for backward-compatible readability. The diagnostic suite passed 65/65, the Developer UI suite 30/30, all prototype tests 1,856/1,856, `npm run check`, production build (165 verified assets), and product acceptance 8/8. Clean-checkout CI [41605085273](https://github.com/Unjuno/babelshelf/actions/runs/41605085273) passed every stage in 9m4s for code commit `17c46f5`, pushed to `codex/ui-design-handoff`. This is PC/build evidence and does not claim physical-device diagnostics or model execution from Model readiness.

### 2026-11-03 · bind each inference deadline to its generation

`TurnInferenceBudget` previously let a delayed timeout callback from a completed generation call `stop()` during the next generation. A regression with a deliberately queued old callback reproduced the cross-generation stop before the fix. Each call now has a monotonically increasing identity; deadline callbacks act only while their own generation remains active. The regression passes after the fix. All prototype tests passed 1,855/1,855, product acceptance passed 8/8, `npm run check` passed, and the production build verified 165 assets (`3ccd42ef42429f7a`). Clean-checkout CI [41595265292](https://github.com/Unjuno/babelshelf/actions/runs/41595265292) passed every stage on commit `e7f7025`. Site v306 is live; `https://babelshelf.com/build.json` returns build `3ccd42ef42429f7a`, and the served app JS hash matches the manifest. This covers the budget wrapper contract, not actual runtime timer scheduling on every browser or physical model cancellation behavior.

### 2026-11-03 · bind each touch hold timer to its own gesture

The 80 ms hold callback previously checked only whether any pointer press was active. If a cancelled callback was already queued when the next touch began, that stale callback could mark the new gesture held and open the navigation menu early. The timer now closes over its gesture object and only updates state when that exact object is still active. The regression deliberately replays a cancelled timer during the next touch: it failed on a rebuilt pre-fix application and passed on the rebuilt fix. The ordinary five-destination repeated touch flow and this cancellation/restart case pass; `npm run check` and the 165-asset build pass. Commit `a47e3de` is pushed and public Site v305 serves build `369c930423204e9d`. Clean-checkout CI [41593178034](https://github.com/Unjuno/babelshelf/actions/runs/41593178034) passed every stage on `ccb8ea5`, including editorial (31/31), Chromium iOS handoff (30/30), WebKit iOS handoff (30/30), and installed-PWA acceptance. Chromium/WebKit emulation is not physical iOS Safari verification; keep the iPhone interaction gate open.

### 2026-11-03 · recheck Send, tool-loop and activity receipt boundaries

The current Send and agent execution paths were rechecked with 222 focused tests. Coverage includes current-revision search/read evidence, stale paged-search invalidation, bounded protocol repair, Stop without late publish/save, one recovery opportunity after a tool failure without rerunning the same operation, storage-derived partial-work signaling when receipt capacity is the limit, paged activity concurrency, backup/restore validation, and quota rollback without repeating completed tool work. This verifies controlled coordinator and persistence contracts; it does not establish that every real small-model sequence will choose efficient tools, nor does it add a default total-call or task-time ceiling. Long varied live-model sequences remain unmeasured.

### 2026-11-03 · verify settings migration and targeted recovery in the browser

The settings contract was rechecked against current schema code and run on PC. Legacy schemas project known defaults in memory and keep the original bytes until an explicit save; unsupported future schema versions reject ordinary reads/writes, while explicit single-record recovery appends the untouched body to history. The browser recovery flow corrupts one real IndexedDB Appearance record, then restores that record without changing Models or Harness. Preference migration/recovery tests passed 40/40 and Settings/model-picker browser tests passed 18/18. This verifies the current settings boundary in controlled PC/browser flows, not cross-device storage retention or arbitrary future schemas. No user data or model assets were changed.

### 2026-11-03 · align LFM3 picker guidance with the selected device route

The LFM3 model picker always said `CPU fallback`, while the registered runtime intentionally selects strict WebGPU on iPhone/iPad/Android and refuses CPU retry there. The picker now shows `GPU route required on mobile` on those platforms and keeps `GPU preferred · CPU fallback` for desktop automatic routing, for built-in and custom LFM3 entries. This is a truthful route-policy hint, not model-fit or GPU-use evidence. Model-catalog tests passed 14/14; text-device policy, preflight, execution-route and LFM runtime tests passed 55/55; `npm run check` passed; production app build verified 165 assets. Clean-checkout CI [41587442471](https://github.com/Unjuno/babelshelf/actions/runs/41587442471) passed every stage. No physical-device run or model benchmark was performed. Commit `212e7f6` is on `codex/ui-design-handoff`.

### 2026-11-03 · keep touch navigation active across repeated gestures

The curved left navigation had several repeat-interaction failure paths. A focus-out `blur` could previously clear an active gesture; a delayed compatibility click could also arrive after a short suppression window. The subsequent pending-click counter fixed the delayed click but could accumulate when a cancelled touch emitted no click, then consume a later intentional mouse activation. The current guard instead binds suppression to the completed gesture's location and input type; keyboard activations (`detail=0`) and mouse pointer clicks are not consumed. The hold timer remains bound to its own gesture identity. The full editorial browser suite passed 33/33, including five destinations across successive touch gestures, delayed touch `PointerEvent` compatibility clicks, a cancelled hold timer, and the directly reproduced cancelled-touch → mouse-click sequence; the targeted cancellation regression passed 1/1. `npm run check`, the production app build (165 verified assets; shell `57e85be6437f4fbd`), and product acceptance 8/8 passed. Clean-checkout GitHub Actions [41610502767](https://github.com/Unjuno/babelshelf/actions/runs/41610502767) passed every stage in 10m19s on `edd17d1`, including this final regression-only test. This is browser-simulation and PC build evidence, not physical iOS touch-controller evidence; device acceptance remains open.

Follow-up: a second, independent race was reproduced: a delayed `pointercancel` or `lostpointercapture` from the previous pointer could cancel a newer active press because the handlers did not compare `pointerId`. `cancelHold` now only cancels the active gesture when event and gesture pointer IDs match. The regression replays both stale events during a second touch, then verifies the current hold still opens and selects Schedule. It failed against the unguarded implementation and passed against the rebuilt fix. Current rebuilt app: shell `d102574147be8d4d`; editorial suite 33/33, `npm run check`, and app acceptance 8/8 pass. Physical iOS touch testing remains open.

### 2026-11-03 · measure the complete selected-model path

Developer diagnostics now offer a separate Full cycle: verify or reuse the selected model/runtime, prepare missing assets only when Downloads is enabled and the browser reports Online, load the model, record time to first visible text and full bounded generation, then measure a warm response. The report distinguishes expected model size from bytes actually transferred for model and runtime, including partial failed transfers, plus load/setup time and per-stage failures. It uses the selected local model and retains its files; Quick and Performance remain no-download checks. Offline restart remains a separate PWA lifecycle check. `npm run test:prototype` passed 1,849/1,849; focused Developer UI 29/29; root tests 259/259; `npm run check`; production app build `3202fe6b94704f2c` verified 165 assets; product acceptance 8/8. These are PC code/browser checks: no model was downloaded or run during this verification, so model generation, time/quality, memory fit, thermal behavior, GPU use and cross-device performance remain unmeasured. Run Full cycle once on each target with Downloads explicitly enabled and the desired model selected; retain the bounded report for comparison. See [TEST-RESULTS.txt](TEST-RESULTS.txt).

### 2026-11-03 · keep installed-app restart guidance platform-accurate

Clean-checkout CI [41547946010](https://github.com/Unjuno/babelshelf/actions/runs/41547946010) exposed stale handoff assertions after the platform-neutral copy change. Review of its captured Linux browser report also found real iPhone-specific Airplane Mode/Home Screen directions in the generic restart path. The diagnostic now uses iOS instructions only when the bounded platform/UA identifies iOS; Windows and other platforms get installed-app/network wording, and post-restart reports use OS-neutral limits. Existing schema-1 reports remain readable; old platform-only check IDs are not rewritten in saved data. Chromium and WebKit device-diagnostic UI suites pass 28/28 each; targeted diagnostic/device-suite tests pass 46/46; root tests 258/258; prototype tests 1,844/1,844; `npm run check`; production build with 165 verified assets; product acceptance 8/8. Clean-checkout GitHub Actions [41550272524](https://github.com/Unjuno/babelshelf/actions/runs/41550272524) passed every stage in 10m23s on `c058fc8`. These checks validate wording and app behavior, not Windows model speed.

### 2026-11-03 · distinguish WebGPU absence from diagnostic failure

Developer diagnostics previously used a separate timeout race around adapter discovery. A timed-out or rejected request was recorded as `Adapter unavailable or timed out`, and the un-aborted request could make a late default-adapter retry after the report had finished. Diagnostics now use the same abortable 8-second preflight as model setup and record `available`, `unavailable`, `failed`, or `timed-out` separately. Timeout/error reports say availability is unknown and can be retried; a confirmed null adapter remains a warning that CPU/WASM may still be supported. Existing schema-1 reports without the optional status remain readable. Diagnostic tests passed 39/39; Developer browser UI 27/27; root tests 257/257; prototype tests 1,841/1,841; `npm run check`; production build with 165 verified assets; product acceptance 8/8. This improves diagnostic truth and avoids a late fallback request; it does not prove model fit, GPU use, or device performance. Clean-checkout CI is pending.

### 2026-11-03 · do not treat an inconclusive WebGPU preflight as unavailable

The bounded WebGPU preflight previously assigned `webgpu_unavailable` to both a definitive missing/null adapter and a rejected or timed-out request. LFM3 interprets only `webgpu_unavailable` as permission to retry on CPU/WASM, so transient probe failures could silently send a large model down the slower route. Missing API/null adapter remain definitive and may use the registered CPU fallback; request errors and timeouts now have separate retryable codes and remain visible instead of selecting CPU. Regression tests cover the error taxonomy, late completion after timeout, and the `auto` route refusing CPU fallback for retryable failures while avoiding model-file reads. Focused tests (48/48), root tests (257/257), full prototype tests (1,839/1,839), static check, 165-asset production build, app acceptance (8/8), and clean-checkout GitHub Actions [41530267810](https://github.com/Unjuno/babelshelf/actions/runs/41530267810) all passed on commit `0fbedec`. This corrects fallback selection and UX; it does not establish GPU availability, model fit, performance or device behavior.

### 2026-11-03 · distinguish negated location exclusions

The lexical location guard treated any nearby `exclude` / `omit` or Japanese `除外` as a request to omit the location, so `don't exclude the location` and `場所は除外しないでください` could wrongly reject an answer that included it. The guard now removes these bounded, explicit negated-exclusion phrases before checking for a positive exclusion instruction. Regressions reproduce the original false positive in English and Japanese, cover common negated variants, and retain the positive exclusion cases. Conversation plus focused exclusion tests passed 234/234; root tests 257/257; full prototype tests 1,838/1,838; `npm run check`; production shell `2b279e4479e99d82` with 165 verified assets; app acceptance 8/8. Clean-checkout GitHub Actions [41527674002](https://github.com/Unjuno/babelshelf/actions/runs/41527674002) passed every stage in 10m26s. This remains a small lexical grammar and does not interpret arbitrary negation or establish semantic entailment. No saved Memory, model assets or retained QA artifacts were changed.

### 2026-11-03 · cover generic explicit location exclusions

The prior citation/answer guard recognized meeting-place labels, but missed generic English `location` / `place` and Japanese `場所` when the user explicitly excluded them. The shared lexical guard now catches these terms in either order with explicit exclusion language and extracts matching labeled source values (`Location:`, `place is`, `場所：`) for paraphrase checks. Integration coverage confirms one correction keeps the exact citation, repeated violations fail before a saveable answer is returned, and a native terminal answer cannot bypass the same check. Ordinary positive location questions and allowed item-only answers still pass. The new case reproduced the English omission before the fix. Root tests passed 257/257; conversation tests 230/230; prototype tests 1,837/1,837; `npm run check`; production shell `ee2a79b06ca71921` with 165 verified assets; app acceptance 8/8. Clean-checkout GitHub Actions [41525306012](https://github.com/Unjuno/babelshelf/actions/runs/41525306012) passed every stage in 12m3s. This remains a narrow lexical safeguard: it does not establish general semantic exclusion/entailment, live-model quality, or device behavior. No stored Memory, model assets, or retained QA artifacts were changed.

### 2026-11-03 · enforce an explicitly excluded meeting location

A Windows Chrome Bonsai 4B run repeated a cited meeting location after the user asked for supplies only; this was reproduced on two public builds. The shared answer-consistency boundary now rejects meeting-location labels and exact location values extracted from explicitly labeled source lines when Japanese or English prompts explicitly exclude that detail. Regressions cover direct labels, copied place values, a paraphrased “meet at” form, allowed answers, a positive location question without an exclusion, one bounded repair retaining the exact source, failure on a repeated violation, and rejection of a native terminal answer. Root tests passed 257/257; prototype tests 1,835/1,835; `npm run check`; production app build (165 verified assets); app acceptance 8/8; `git diff --check`. Clean-checkout GitHub Actions [41517534275](https://github.com/Unjuno/babelshelf/actions/runs/41517534275) passed every stage in 11m45s. This is a narrow lexical scope guard, not semantic entailment: indirect aliases, implicit exclusions and unsupported claims in general remain open. No model download, stored-data mutation, deployment or live-model rerun was performed.

### 2026-11-03 · clarify the scope of Assistant generation budgets

Assistant settings previously labelled the optional limits `Generated tokens` and `Generation time`, although the implementation wraps only the Text model's generation calls. The separate Decision classifier, model acquisition/loading, token counting and registered tool work are outside this budget. Settings and before/after profile review now say `Text model tokens` / `Text model time` and state that scope explicitly. A focused Settings browser regression checks both the profile and review surfaces. This clarifies the existing contract; it does not add a task wall-time, Decision-model or tool-execution budget.

### 2026-11-03 · reject output truncated by the shared Send budget

The shared per-Send token budget could reduce a later generation allowance (for example, 256 requested tokens to 56 remaining) without exposing that effective limit to completion validation. Runtimes that return token usage but omit `finishReason` could therefore return an unfinished prose or native terminal reply as complete. The budget wrapper now attaches the effective per-call output allowance, and both grounded prose and native terminal reply validation use it. Regressions reproduce both paths at the shortened 56-token boundary and confirm the partial text cannot be accepted. Focused conversation/budget tests passed 238/238; root tests 257/257; full prototype tests 1,832/1,832; `npm run check`; production shell `f79a867a278bf352` with 165 verified assets; app acceptance 8/8; `git diff --check`. This enforces the configured token budget and completion contract; it does not measure live-model response quality or device performance. The patch is on `codex/ui-design-handoff` as commit `7d811f3`; clean-checkout GitHub Actions [41501175922](https://github.com/Unjuno/babelshelf/actions/runs/41501175922) passed every workflow stage in 11m7s. This confirms reproducibility for this change, not live-model semantic quality or physical-device behavior.

### 2026-11-03 · use locale-aware one-sentence validation

Grounded answers and native terminal replies used a punctuation regex to enforce explicit one-sentence requests. It rejected valid English answers after titles such as `Dr.` and Japanese sentences whose final punctuation was inside a closing quote. That caused avoidable regeneration or immediate refusal while preserving the same valid source. Both paths now use the existing `Intl.Segmenter` sentence boundaries; the known abbreviation-only segment is joined with the following segment. Cited answer text and source ranges remain byte-exact; no source label or citation check was relaxed. Regressions cover generated and native replies for both examples, as well as true multi-sentence detection. Focused conversation/reply tests passed 244/244, full prototype tests 1,830/1,830, root tests 257/257, `npm run check`, production build with 165 verified assets, app acceptance 8/8 and `git diff --check`. Clean-checkout GitHub Actions [41497843587](https://github.com/Unjuno/babelshelf/actions/runs/41497843587) passed every stage in 11m10s. This fixes a deterministic format false rejection; it does not prove live-model semantic grounding or platform performance.

### 2026-11-03 · preserve custom legacy harness limits

Schema-1 preference projection previously removed `maxToolCalls` from the `standard` and `source-first` profiles when their tool list and numeric cap matched an old factory default, even if the user had renamed the profile. The cap is part of the user configuration, so migration now recognizes those legacy defaults only when the canonical built-in label also matches. Regression coverage reproduces both renamed profiles, confirms their tools/caps and stored body/version/history remain unchanged, and passes the migrated two-call limit into the agent loop to verify a third call is stopped before execution. Focused preference tests passed 40/40; root tests 257/257; prototype tests 1,828/1,828; `npm run check`; the 165-asset production build and app acceptance 8/8. Clean-checkout GitHub Actions [41494897209](https://github.com/Unjuno/babelshelf/actions/runs/41494897209) passed all stages in 10m43s. This restores old user-selected budgets; it does not change current-schema behavior or grant additional tools.

### 2026-11-03 · report visible-answer TTFT for native tool turns

Commit `f3ca743` separates hidden ordinary content from the first native answer preview. When a generation contains native tool calls, the Developer report now measures TTFT to the visible answer preview; a tool-only turn reports no visible-answer TTFT instead of counting hidden preface content. Focused LFM adapter tests passed 41/41, root tests 257/257, prototype tests 1,827/1,827, `npm run check`, the 165-asset production build and app acceptance 8/8. Clean-checkout GitHub Actions [41492239936](https://github.com/Unjuno/babelshelf/actions/runs/41492239936) passed every stage, including Chromium/WebKit, iOS handoff and installed-offline acceptance. This corrects a diagnostic metric; it does not change model execution or demonstrate an inference-speed improvement. Real-model semantic quality and matched Windows/macOS/iPhone/Android performance remain unverified.

### 2026-11-03 · resolve exact saved-note citations by canonical identity

Commit `f4ee624` fixes an exact-note lookup that resolved a UUID/path, then discarded that record during a second fuzzy-match filter. Canonical paths now come from the latest saved revision, and an explicit exact match scopes the cited answer to that record. A regression covers a UUID and full path alongside a near-match decoy. Local conversation tests passed 224/224, prototype tests 1,827/1,827, `npm run check`, the 165-asset production build and app acceptance 8/8. Clean-checkout GitHub Actions [41489380684](https://github.com/Unjuno/babelshelf/actions/runs/41489380684) passed all stages, including WebKit handoff and offline/installed-PWA acceptance. This verifies exact host-side note resolution and quotation provenance; semantic entailment and live-model citation quality remain open.

### 2026-11-03 · allocate more answer room to analytical requests

Balanced replies now reserve up to 1,536 output tokens for explicit analysis, comparison, review, assessment, and equivalent Japanese requests; generation remains streamed in 768-token segments and can continue only within the total allowance. Direct short requests still receive 256 tokens, explicit long requests up to 3,072, and every budget remains bounded by the selected model's output cap and the remaining context. Focused reply-style tests passed 18/18; the prototype suite passed 1,826/1,826, `npm run check`, the 165-asset production build and app acceptance 8/8 passed locally. Clean-checkout GitHub Actions [41485398609](https://github.com/Unjuno/babelshelf/actions/runs/41485398609) passed every workflow stage. This changes available capacity, not answer quality; real-model response quality and device-specific latency remain unverified.

### 2026-11-03 · keep reviewed note proposals resumable without applying them

Commit `259cd26` stores a bounded pending note proposal as inert local review data, restores it after reload, and preserves exact source/version details for the approval screen. Editing the draft does not touch canonical notes; approval revalidates the frozen target and uses compare-and-swap with the existing atomic save/delete boundary. Explicit discard removes only that pending proposal, and backups preserve it as inert data. Focused note-review checks passed 12/12; the full prototype suite passed 1,826/1,826; `npm run check`, the production build and app acceptance 8/8 passed. Clean-checkout GitHub Actions [41478977545](https://github.com/Unjuno/babelshelf/actions/runs/41478977545) passed all stages, including WebKit, offline and installed-PWA acceptance. This closes review-draft interruption on the tested PC/browser path; it does not prove physical-device storage survival, broad live-model correction quality or iOS/Android behavior.

### 2026-11-03 · cancel a timed-out late WebGPU retry

The bounded adapter preflight now aborts its internal fallback chain when the timeout fires or the caller presses Stop. A browser adapter request itself is not cancellable, so this specifically prevents a late `null` or rejection from starting an unnecessary default-adapter request after the preflight has already ended. Regression coverage resolves and rejects the preferred request after timeout and confirms only one request in either case. Focused WebGPU preference/preflight/Decision checks passed 21/21; root tests 256/256; prototype tests 1,822/1,822; `npm run check`; production build shell `28333d6f69e17f43` with 165 verified assets; app acceptance 8/8. This improves setup/cancellation reliability and prevents redundant GPU setup work, not model token throughput. Platform-matched Windows/macOS/iPhone/Android speed, memory-fit and thermal measurements remain open.

Clean-checkout CI [41468987575](https://github.com/Unjuno/babelshelf/actions/runs/41468987575) passed every stage on commit `81027af9e7a2aa978954a13808a068b733f15f47`, including tools/MCP, device/inference/settings, editorial/iOS handoff, and offline/installed-PWA acceptance. This validates packaging and regression coverage; it is not a physical-device or real-model performance measurement.

The local Developer performance handoff now includes a coarse WebGPU vendor category and sanitized architecture hint when the browser exposes them. The label is explicitly a separate browser probe, not the inference adapter; the device name is discarded. This should make Windows/macOS/Android/iOS performance samples easier to group without claiming actual GPU placement. The short label appears in expanded technical details and in the user-requested copied report. Focused diagnostic/copy tests (50/50), the full prototype suite (1,818/1,818), `npm run check`, and the 165-asset production build passed locally. No runtime or GPU speed change was made; physical-platform model comparisons remain open.

Acceptance follow-up: the added built-app UI regression initially used an invalid saved-report fixture and timed out because the application correctly rejected it. After correcting the fixture to the schema, the focused Playwright case passed locally (1/1), and clean-checkout Actions [41461924478](https://github.com/Unjuno/babelshelf/actions/runs/41461924478) passed every stage, including WebKit handoff and installed-offline acceptance, on `e760d35`. This verifies diagnostics integration in CI, not a local-to-public deployment, a physical-device run, or faster inference.

The one-run performance summary now surfaces the runtime's Standard or Compatibility WASM mode beside the executed backend and observed GPU layers. This makes browser-specific execution-path differences visible without opening Technical details; it changes no runtime selection or inference setting and claims no speed gain. Focused Developer UI acceptance (26/26), `npm run check`, and a 165-asset production build passed locally. Physical Safari/Android/macOS measurements remain unverified.

GPU fallback diagnosis now retains only a bounded reason (`WebGPU unavailable` or `GPU model load failed`) through the LFM worker, runtime boundary and local Developer performance report. This distinguishes adapter availability from model allocation/load trouble when CPU/WASM succeeds; it records no raw runtime error and changes no backend choice or tuning. Focused fallback, metric allowlist, worker bridge and Developer UI checks pass. This improves diagnosis, not generation speed; matched Windows/macOS/iPhone/Android measurements remain required before changing platform settings.

Developer performance results now label a valid short response **Sample complete** rather than **Passed**, show runtime-reported GPU layer counts in the main result, and name the full-call tokens/s metric **Overall speed** to distinguish it from runtime decode speed. Legacy reports with a recorded performance workload but no `testMode` are also interpreted as performance samples, so they do not appear as ordinary **Passed** checks. The focused Developer UI suite (26/26) and TypeScript check passed; no inference setting or model execution path changed.

Earlier performance-result checkpoint: commit `32af507` (`Preserve legacy performance report meaning`), following `24c3385` (`Clarify overall inference timing`). Developer performance results show **Sample complete** for a valid short generation, **Overall speed** for the full-call rate, and runtime GPU-layer counts without opening Technical details; legacy reports with a performance workload but no `testMode` retain the same meaning. The focused Developer UI suite (26/26), TypeScript check and `git diff --check` passed. Inference routing and tuning remain unchanged. Cross-platform matched device performance and thermal evidence remain open.

Local experiment review: the untracked `design/prototype/lfm3-backend-bench.html` / `design/prototype/src/lfm3-backend-bench.ts` pair is a user-owned QA prototype, not product or CI coverage. Its `Run WebGPU sample` sets a sample status after nonempty generation even when `gpuOffloadLogObserved` is false; it records GPU-layer evidence but does not require it for that status. Until the prototype is explicitly reviewed and corrected, treat its timing as a generation sample only, not proof of WebGPU execution or a valid GPU-vs-CPU comparison. The files and retained QA outputs were left untouched.

### Cross-platform performance approach

Use feature and runtime evidence for routing, not OS-name guesses. The app requests a high-performance WebGPU adapter, retries the browser's default adapter selection if that preference is unsupported, verifies actual runtime execution when logs expose it, and falls back to CPU/WASM when the registered route permits it. `n_threads` is derived from shared-WASM availability and browser-reported concurrency, capped at four; this is a conservative policy, not a measured optimum. Keep a model resident between turns and reuse exact valid prompt prefixes where the selected runtime supports them.

| Target | Current route expectation | Evidence still needed |
|---|---|---|
| Windows | WebGPU through the browser's native backend when exposed; CPU/WASM fallback | Same-model GPU/CPU comparison, load/first-text/decode, memory and sustained run on representative Windows browser/driver combinations |
| Mac | WebGPU through the browser's native backend when exposed; CPU/WASM fallback | Same-model comparison on Apple Silicon and Intel Macs; browser, backend evidence, memory and sustained run |
| iPhone/iPad | WebGPU when the installed iOS browser exposes it and the pinned runtime loads; otherwise CPU/WASM where supported | Installed PWA cold/warm runs, memory pressure, interruption/recovery and sustained thermal behavior on the target iPhone/iOS version |
| Android | WebGPU on supported browser/GPU/driver combinations; CPU/WASM fallback | Same-model runs across representative GPU vendors, browser versions, memory availability and sustained thermal behavior |

These are browser-capability expectations, not guarantees for every device. Safari 26 lists WebGPU support; Chrome documents Android support from Chrome 121 on Android 12+ devices with supported Qualcomm/ARM GPUs. WebGPU does not let this web app call Metal, D3D12 or Vulkan directly; the browser/runtime selects its own backend. [Safari 26 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes), [Chrome WebGPU overview](https://developer.chrome.com/docs/web-platform/webgpu/overview/), [Chrome Android support announcement](https://developer.chrome.com/blog/new-in-webgpu-121).

Do not change thread caps, batch sizes, context defaults, quantization, or model admission by platform until a matched run shows a repeatable benefit without quality, memory, battery/thermal or stability regressions. The next implementation step is to use the existing one-button Performance report on real Windows, Mac, iPhone, and Android devices with the same pinned model, prompt/output allowance, runtime revision, and app mode, then tune only the bottleneck the report identifies. PC/CI results cannot establish phone thermals or cross-device model fit.

Text model status now distinguishes `Loaded · GPU active` (runtime offload evidence was observed), `Loaded · GPU unconfirmed` (the requested route is GPU-capable but the runtime did not report layer placement), and `Loaded · CPU/WASM` (runtime confirmed CPU execution or the registered CPU route). This improves diagnosis and avoids presenting a configured WebGPU route as proof of GPU execution. It is status UX, not a performance optimization or an adapter/vendor identification; users still need the Developer performance report for timing and actual layer observations.

The performance-result hierarchy change above was pushed in `1cda963` and passed clean-checkout CI. It surfaces only metrics that were actually collected and keeps configured route separate from runtime-confirmed execution. No inference implementation or measured speed changed. Cross-platform matched device performance and thermal evidence remain open.

Cross-platform WebGPU adapter-selection follow-up, code commit `3713518` plus regression-test updates through `b3e8b24`: request the high-performance adapter first, then retry the browser's default selection once when that hint returns null or rejects. The shared policy covers GGUF/LFM3, Transformers.js, Decision, Vision and Developer diagnostics; explicit low-power requests remain unchanged, and cancellable probes do not start the retry after Stop. Local checks passed: root tests 255/255, prototype tests 1,803/1,803, focused GPU/runtime tests 98/98, Developer UI 25/25, static check and production build. Clean-checkout GitHub Actions [41406171044](https://github.com/Unjuno/babelshelf/actions/runs/41406171044) passed every stage in 10m55s. This improves GPU-path compatibility and setup UX; it is not a measured inference-speed gain. Matched model speed, memory and sustained-use measurements on Windows, macOS, iPhone and Android remain open.

Decision GPU-preflight follow-up, code commit `e22b97e`: the Decision worker now bounds its high-performance WebGPU availability probe at eight seconds and lets Stop interrupt the wait. Missing, rejected, or timed-out probes proceed to the packaged WASM path; a successful adapter probe is still only a hint, and ONNX session creation can still fall back independently. Focused Decision tests (18/18), full prototype suite (1,794/1,794), static check and 163-asset production build passed locally. Clean-checkout GitHub Actions [41400916820](https://github.com/Unjuno/babelshelf/actions/runs/41400916820) passed all stages in 9m11s. This removes an indefinite wait path but does not claim faster inference. Platform-matched Windows/iPhone/Android/macOS latency, memory-fit and sustained-use measurements remain open.

Previous branch head: `70ddcff` (`Report selected WASM runtime resources`). Clean-checkout GitHub Actions [41402864271](https://github.com/Unjuno/babelshelf/actions/runs/41402864271) passed all stages in 8m57s. This commit records Wllama's actually selected standard/compatibility WASM resource mode in the one-button Developer performance report and safe diagnostic handoff. It separates that resource choice from the configured backend and observed GPU layer offload; unknown modes remain absent. This improves cross-platform diagnosis, not inference speed. No Windows/macOS/iPhone/Android model throughput, memory, or sustained-run comparison has been completed.

Latest pushed commit: `add8181` (`fix: report observed LFM GPU execution accurately`); clean-checkout workflow [41399403153](https://github.com/Unjuno/babelshelf/actions/runs/41399403153) passed all stages in 11m59s. WebGPU is now reported as the executed backend only when the pinned runtime log confirms a sane nonzero layer-offload count; explicit CPU remains CPU/WASM, while zero, missing or inconsistent GPU evidence is “Not confirmed.” The evidence carries across warm model reuse, and arbitrary metadata/model text no longer counts as an offload log. Focused adapter/runtime tests (77/77), Developer diagnostics UI (25/25), static check and the 163-asset production build passed locally. This corrects observability; it does not speed up inference. No physical Windows, iPhone, Android or Mac benchmark was run. Platform-specific matched speed, fit, memory and sustained-run evidence remain open.

Latest pushed commit: `e4a9d2c` (`fix: bound LFM3 WebGPU adapter preflight`); clean-checkout workflow [41396758534](https://github.com/Unjuno/babelshelf/actions/runs/41396758534) passed all stages in 9m49s, including device memory/inference/settings, editorial/iOS handoff, and offline/installed-PWA acceptance. Previous head `daa3321` also passed workflow [41393843034](https://github.com/Unjuno/babelshelf/actions/runs/41393843034). Windows/iPhone/Android/macOS matched performance, model fit and sustained-run comparisons remain open.

The LFM3 WebGPU adapter preflight is bounded to eight seconds; missing/null/rejected/timed-out adapter outcomes are normalized for the existing CPU fallback, and Stop aborts the pending check. Stop remains a terminal cancellation, not a fallback trigger. Local `npm run check`, prototype tests (1,788/1,788), product acceptance (8/8), focused preflight/runtime/model/device checks (59/59), production build (163 verified assets), and `git diff --check` passed. This improves startup reliability and recovery UX; it is not a measured speedup. The separate Qwen3 GPU rebuild did not complete because the pinned upstream submodule transfer stalled; no experimental runtime was registered or shipped. Cross-platform actual model speed and fit remain unverified.

Image-model setup UX follow-up: the bundled and custom LFM2-VL route requires WebGPU. Before acquiring the built-in Vision runtime/model assets, the app now requests a high-performance adapter with an 8-second bound; missing API/adapter, request failure and timeout return distinct retryable messages. Stop aborts the preflight and prevents the subsequent runtime acquisition. The Vision worker uses the same bounded check before session creation, so a capability probe is not treated as proof that model loading or inference will work. Focused Vision/automatic-reading checks (29/29), root static check, and the 163-asset product build passed locally. This avoids needless large downloads on unsupported browsers; it is not an inference-speed improvement, and platform-specific model fit/performance remains unverified.

Latest cross-platform CPU-fallback checkpoint: commit `be146c0` removes the pinned single-thread setting from the D1 ONNX worker and lets its pinned runtime apply its cross-origin-isolation-aware thread policy. The focused decision tests (9/9), prototype suite (1,775/1,775), root check and app build passed locally. Clean-checkout GitHub Actions run [41384082884](https://github.com/Unjuno/babelshelf/actions/runs/41384082884) passed all stages, including device/settings, iOS handoff, and offline/installed-PWA acceptance. This is configuration and CI evidence only: no latency gain is measured, and Windows/iPhone/Android/macOS matched model runs remain open. Existing dirty and untracked QA artifacts were preserved.

Runtime-policy regression follow-up: the D1 asset test now also inspects the pinned ONNX WebGPU bundle for the runtime's default WASM thread policy (one without cross-origin isolation; otherwise at most four, based on half the reported logical cores). This will flag a pinned runtime upgrade that changes that policy for explicit review. Focused decision tests (9/9), full prototype tests (1,775/1,775), root check, and `git diff --check` pass locally. Clean-checkout GitHub Actions [41385248922](https://github.com/Unjuno/babelshelf/actions/runs/41385248922) passed every stage in 10m30s. This static contract test does not measure actual runtime threads or performance.

Tool-documentation contract follow-up: the regression suite now checks that the current protected Tools README names every capability in the custom-tool allowlist and states the actual no-network/no-direct-write/no-permission boundary. This prevents the visible guide from drifting as the QuickJS capability set changes. Built-in migration and QuickJS clock tests (10/10), full prototype suite (1,775/1,775), root check and `git diff --check` pass locally; clean-checkout GitHub Actions [41386321953](https://github.com/Unjuno/babelshelf/actions/runs/41386321953) passed every stage in 8m15s. No runtime/tool behavior changed.

Public v301: application commit `542bd5d` / build `84d4d575338b7300`; CI41366532048 passed all stages. Deployment `appgdep_6ae7d99f41dc8191b07d6764665235da` succeeded and Site reports `https://babelshelf.com` public. The app commit rejects incomplete device performance samples instead of counting truncated output as a pass. Real-model speed and physical-device behavior remain unverified. See TEST-RESULTS.txt.

Cross-platform CPU fallback follow-up, 2026-11-02: removed the app-wide `numThreads=1` override for Transformers.js/ONNX Runtime WASM. The pinned ONNX Runtime now selects its built-in policy: one thread when cross-origin isolation is unavailable, otherwise up to four from the browser's logical-core count. This affects text, speech and image workers that share this runtime helper; it does not alter WebGPU routing, model files, or saved data. Focused worker/runtime checks (4/4), all prototype tests (1,775/1,775), root static check, and production build pass. No model-speed gain is claimed; matched Windows, iPhone, Android, and macOS runtime samples remain necessary before platform-specific tuning.

Decision CPU-fallback follow-up, 2026-11-02: removed the separate `numThreads=1` override from the D1 ONNX worker. The pinned D1 ONNX Runtime uses the same adaptive default (one thread without cross-origin isolation; up to four based on browser concurrency when available). WebGPU remains the preferred route when the adapter/session works; this only changes its CPU/WASM fallback. Decision asset/runtime tests (9/9), prototype suite (1,775/1,775), root static check, and production build pass. This aligns fallback behavior; no D1 speedup has been measured on a target device.

Developer performance UX follow-up, 2026-11-02: the one-run report now displays runtime-reported thread counts as requested vs reported values when the engine provides them, alongside the already separated configured backend, executed backend, GPU layers, prompt processing, first token, and decode speed. This is diagnostic disclosure, not proof of CPU utilization or a speedup. Developer UI checks passed 24/24; root static check and app build passed.

Repository HEAD `5b93514` passed clean-checkout CI [41373012895](https://github.com/Unjuno/babelshelf/actions/runs/41373012895). It fixes the transient service-worker registration state that blocked an isolated Q8 preparation flow before model discovery; the updated offline-shell lifecycle test and PC build pass. Public Site remains v301; Q8 model import/generation after the fix and physical-device performance remain unverified. Detailed evidence is in [TEST-RESULTS.txt](TEST-RESULTS.txt).

Current workspace follow-up: the first-install failure observer now retains a `redundant` worker's failure after the browser clears `registration.installing`. Before the fix, the new lifecycle regression reproduced `Checking` instead of `Preparation failed`; afterward the two offline-shell suites passed 27/27. `npm run check` passed and the production app packaged 163 verified shell assets. This does not claim a GPU speedup or physical-device acceptance; cross-platform runtime performance remains an open gate.

Current workspace follow-up: the built-in tool audit SHA now includes the frozen tool definition (effect, network declaration and input schema) as well as entry/source files, using canonical JSON key order. Regressions reproduce the old identical fingerprint for changed contracts and the key-order instability, then pass after the fix. This closes provenance gaps in tool receipts; it is not an inference-speed optimization. The shared WebGPU/CPU routing and runtime-reported measurements remain capability-driven; platform-specific tuning still needs matched Windows, iPhone, Android and macOS runs. No device speedup is claimed.

Current workspace follow-up: commit `5108eb7` makes explicit offline-app preparation retry registration when a previous first install left an unusable registration with no active, installing, or waiting worker. A healthy existing worker is reused. Offline-shell lifecycle checks (28/28), Settings UI checks (11/11), root check, production build (163 verified assets), and `git diff --check` passed locally. Clean-checkout CI [41387632055](https://github.com/Unjuno/babelshelf/actions/runs/41387632055) passed every stage. This fixes a retry path; it does not establish offline cold-restart acceptance on a physical device. GPU optimization remains capability-based, and matched Windows/iPhone/Android/macOS speed, memory and sustained-run data are still open.

Current GPU routing follow-up: commit `6a10a8f` makes the shared Transformers.js runtime explicitly request `powerPreference: high-performance` for ONNX WebGPU profiles, including text and vision. Source inspection confirms pinned Transformers.js 4.3.0 already sets this preference internally, so the app-level assignment codifies the current policy and protects it from a future dependency-default change; it does not improve this pinned runtime's current behavior. Speech is currently WASM-only, so the preference does not accelerate its current route. Initial CI [41388917887](https://github.com/Unjuno/babelshelf/actions/runs/41388917887) caught a Vision source test pinned to the former inline assignment; commit `01b5978` updates it to verify use of the shared runtime plus the explicit adapter preflight. Local focused checks (10/10), all prototype checks (1,776/1,776), root checks (254/254), static check and production build pass. Clean-checkout CI [41389185820](https://github.com/Unjuno/babelshelf/actions/runs/41389185820) passed every stage. This does not identify the adapter selected by the browser, change models to WebGPU automatically, or establish a speed gain. Matched device benchmarks and actual WebGPU-vs-WASM comparisons remain open on Windows, iPhone, Android and Mac.

Current diagnostics follow-up: when the selected runtime supplies `runtimePrefillMs`, Settings → Developer → Performance now shows `Prompt processing · runtime` beside first-token and decode speed. It remains hidden if the runtime does not report it. This separates prompt-processing delay from token decoding for diagnosis; it changes no model execution policy and claims no speed improvement. The UI regression, 163-asset product build, and static check pass locally; the clean-checkout workflow is pending for the combined branch head.

Cross-platform performance follow-up, 2026-11-02: reran `npm --prefix design/prototype run test:runtime -- tests/device-diagnostics-ui.spec.ts --workers=1`; all 23 cases passed, including configured route vs executed backend, runtime GPU-layer evidence, first-token/prefill/decode reporting, and the one-run local diagnostic flow. GitHub Actions run [41377578841](https://github.com/Unjuno/babelshelf/actions/runs/41377578841) then completed successfully for the corresponding code commit `dea42c2`; the later `d8020e2` change is documentation-only. The existing in-app sidebar browser could not be claimed by the computer-control session, so no live Windows model timing was collected in this follow-up. Current code remains capability-driven across Windows, iPhone/iOS, Android and macOS; do not add platform-name-specific GPU tuning until a matched runtime measurement shows a benefit. Real GPU speed, model fit, and sustained behavior on each physical platform remain open gates.

Repository checkpoint 2026-11-02: commit `4609691` gives device-test output-limit and empty-output failures stable diagnostic codes, and displays the output-limit case as `Incomplete output` in Developer settings. Performance instructions now say `May use more battery`. The focused model-test checks (2/2), diagnostics UI (23/23), Settings UI (16/16), full prototype suite (1,766/1,766), app build, and root check passed locally. GitHub Actions run [41368020756](https://github.com/Unjuno/babelshelf/actions/runs/41368020756) passed every clean-checkout stage in 10m28s; no public deployment was made for this follow-up. Device-specific WebGPU tuning remains gated on matching device measurements; Windows/sidebar runtime evidence is in `LFM3-RUNTIME-SPIKE.md`, while iPhone/Safari, Android, and macOS remain unverified. Do not infer GPU support or performance from OS names or adapter availability alone.

Repository checkpoint 2026-11-02: commits `28e5e55` and `5220b80` request the browser's `high-performance` WebGPU preference in the LFM3 and Developer diagnostic paths, and label that as a preference request rather than proof of hardware selection. The full prototype suite (1,766/1,766), `npm run check`, and production build passed locally; focused diagnostic/device checks passed 37/37. Clean-checkout GitHub Actions run [41371180146](https://github.com/Unjuno/babelshelf/actions/runs/41371180146) passed every stage, including offline and installed-PWA acceptance. This is a routing/diagnostic correctness improvement, not a measured speedup. The registered LFM3 route requests WebGPU/all layers and can fall back to CPU/WASM after confirmed cleanup; browser-selected graphics APIs remain implementation-dependent. Windows has limited single-device measurements in `LFM3-RUNTIME-SPIKE.md` and `DEVICE-DIAGNOSTICS.md`; matched model/backend comparisons, sustained thermal behavior, and physical iPhone, Android, and Mac measurements remain open. Keep each platform on the common capability-based route until device evidence supports a specific tuning change; do not add OS-name heuristics or claim Metal/D3D12/Vulkan use from WebGPU availability.

Platform compatibility reference checked 2026-11-02: WebKit lists WebGPU as a Safari 26 feature for Apple platforms ([Safari 26 release notes](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)). Chrome's WebGPU overview documents desktop Chrome support for Windows devices with D3D12, macOS, and Android 12+ devices with Qualcomm or ARM GPUs ([Chrome WebGPU overview](https://developer.chrome.com/docs/web-platform/webgpu/overview/)). These are browser/adapter availability conditions, not LFM3-runtime, PWA, model-memory, generation, or performance acceptance. Keep the diagnostic capability-driven and test the exact browser/device combination; an unsupported or unavailable adapter must retain the registered CPU/WASM path where compatible. The implementation has no verified native Metal, D3D12, or Vulkan selector: those are browser/runtime implementation details, not app-level platform promises.

Previous Public v298: application a0c4962/build06ed16be77948f25/index-B2O0rWzh.js. CI41352040901 passed all stages. Deployment appgdep_6ae7b12f7e30819188101b3614407037 succeeded; sidebar Update adopted the exact entry and retained conversation and QA-LFM3-source-check input reference. Consecutive identical planner-fit checks are reused within one preparation only; Context19, conversation/planner222, root check/build and app8 pass. Real-model latency benefit remains unmeasured. Previous v297 shared reply guidance and full cached-input accounting remain included.

Latest v298 LFM3 replay: original-ID read → answer → original-v1 citation → exact save preview passed; cancelled save to avoid duplicate QA data. 2model calls280.5s,9135input/1398output,1408cache tokens on secondcall. Full input accounting confirmed. Internal IDs/tool syntax remain in prose; response latency still unacceptable. It reused a source ID in history, not new search/provenance traversal. See dated evidence.

Prior public v296 sidebar LFM3 QAD Q4_0 sample completed memory.sources → memory.read → native answer → original-v1 citation → approved exact save. One QA note retained; original model selection restored. Three model calls383.3s; 1408 cached tokens on calls2/3, runtime reports25/25 GPU layers. Slow input processing and verbose internal IDs in the reply remain defects; this is not search-discovery or cross-device acceptance. See the dated LFM3 provenance entry in TEST-RESULTS.txt.

## Earlier checkpoints (historical; not the current status)

Public v296: build d44a00bdc3bc531f / index-D5Q4vgV3.js; CI41347653011 passed all stages on 8f03f3f. Deployment appgdep_6ae7a534c64c81918f024f0eea6da9c2 succeeded. Sidebar Update adopted the exact entry, preserved conversation, and returned to app Offline. Actual-model replay failed: both planner attempts chose recall/current with missing query; no tools, answer or save. See v296 replay in TEST-RESULTS.txt.

Included in v296 (cc41077): text.inspect records inference metrics on success/failure and contributes to Turn work summary. The planner now distinguishes dialogue recall from verification of saved-note sources; memory.sources guidance applies only when that tool is offered. Controlled workflow/summary checks: 75 passed; routing/harness/workflow checks: 73 passed; static check passed; latest build d44a00bdc3bc531f has 163 verified assets. Actual model routing and latency improvement remain unverified. Commit f91b775 avoids cancelling code verification for push updates limited to the two evidence reports; PR/manual checks remain unfiltered.

Public v295: applicationd83bd7b/build ebdec491d8c26b9b/index-9pe-xlNI.js; CI41344827895 all stages passed. Deploymentappgdep_6ae79d3b057c81918662a50eaa625677 succeeded. Sidebar Update verified exact entry and retained history; restored appOffline. Regenerated dialogue and literal replacement no longer inherit unread factual citations; exact-copy save and lossless formatting retain refs. Controlled regression/build checks pass. Actual post-update generation remains unverified; prior performance/provenance failures below remain open.

Public v294: application60a15d2/build98e853bd7470f99a/index-Cmkr6sV6.js; CI41343063954 all stages passed. Source11d104dac54377d280eb7ba0c040d9702d0aa696; deploymentappgdep_6ae798bcdfd88191aa7a6024211d0524 succeeded. Sidebar Update verified exact entry, retained history and returned appOffline. Compact standard guides and exact protected-guide migration are deployed; prototype1757/app8/build/check pass.

Actual v294 replay completed without context error but did not follow original provenance: selected recall/current, not memory.sources. Planner1797prompt/20output/82.777s, TTFT80.677s, decode9.057tok/s,cached0. Recorded partial total: 2 calls, 2116 prompt tokens, 25 output tokens and 91.0s; this excludes the then-uninstrumented text inspection call. Final reply says original could not be verified; UI source opens earlier saved answer v1, not primary original. Exact final text and one source reached save review; cancelled without creating a QA note. Compared with v2931881prompt this run used84 fewer planner tokens, but history differs and latency worsened: no controlled speed gain or provenance acceptance. Investigate planning/context overhead and actual runtime execution before claiming GPU optimization.

Historical v293 failed invalid target followed by context overflow during bounded repair. Its receipts remain in TEST-RESULTS.txt.

Historical v292 replay passes preflight but fails model target validation: turn d8c427f8-a9b5-497a-870c-a29b45e01fef, Bonsai4B/context2048. Compaction3calls/887input/194output/49.382s; planner1882input/14output/max166/45.523s, TTFT44.036s,cached0. Invalid target, no tool execution, answer or save. Tool profile retained3calls with source details enabled. This is not provenance acceptance or a demonstrated speed gain. Fixed protocol leaves too little headroom; inspect target-contract clarity and recovery without bypassing validation.

Changes: fresh Standard/Source first include memory.sources; stored profiles remain unchanged. JSON-planner guidance is shorter without removing schemas, validators or budgets. Prototype1754/app8/build/check passed. Existing sidebar profile has search/read/calculator/source details and three-call limit (only Source details was enabled through UI for testing).

Performance evidence: latest completed v289 saved-material replay used cached Bonsai4B, three calls2249prompt/79output,101.3s aggregate generation; final630prompt/38output,19.077s generation,15.266sTTFT,3.810sdecode,cached0; search45ms. It cited a saved answer, not the primary original. Model/session reuse exists; repeated loading or GPU bottleneck is not established. Investigate planner/prefill overhead without changing trusted-message semantics merely for cache hits.

Remaining: model-selected provenance navigation, grounded instruction following, latency, physical-device performance/offline restart and real quota/eviction behavior. Not release-complete. Detailed dated receipts are in TEST-RESULTS.txt; reuse existing QA artifacts and preserve data.

Public v289 follow-up: prose continuations now respect custom-model output caps and reject invalid tokenizer counts before generation. Shared count validation also covers evidence packing and citation repairs. Late router generation completions after abort/unload are also rejected. Prototype1751/app8/build2e32709bcc9aad04 pass; CI41335227459 passed all stages. Site289 is public; sidebar Update adopted index-__9IIVr2.js/build2e32709bcc9aad04 with retained history and returned appOffline. This is not a measured speed improvement.

Public v288 follow-up: generic dialogue history now scales to 42% of the selected context instead of min(850,42%). Exact total counting and 512-token reply reserve remain. Controlled 8192-context test avoids unnecessary model compaction above850 tokens; no real-model speedup is claimed. Prototype1747/1747, app8/8 and build546f0f1936500d52 pass. CI41333230189 passed all stages. Site288 is deployed; sidebar Update adopted index-DmgXQouA.js without storage reset, retained dialogue and returned app Offline. Site287 measurements below remain historical, not a v288 speed measurement.

Application 6bf8fe9 is public in Site 287: build 4d72faea1076cff2 / index-CmzM1_EI.js. Existing sidebar updated without data deletion and returned to app Offline (not OS network isolation).

Actual cached Bonsai 4B / context 2048 completed the observatory story: 4 model calls, 2,694 observed prompt tokens, 378 output tokens, 108.6 s aggregate generation. Final answer: 307 prompt / 231 output tokens, TTFT 7.933 s, decode 23.837 s, generation 31.771 s. Unchanged final text reached save review; cancelled to avoid a duplicate QA note.

A subsequent desert-library story visibly streamed from “The sun” to a growing paragraph while Generating and Stop remained available. Stop removed partial output, restored the request draft and controls, and offered no partial-answer save. This verifies real WebML prose preview and cancellation on this Windows sidebar. Error/late-event paths have controlled regression coverage, not a newly induced live GPU failure. Current-run citation and committed-save persistence were not retested. Prototype 1745/1745, app 8/8 and production build passed; CI 41332393009 is tracked in TEST-RESULTS.txt.

Latency remains inadequate: repeated context/planning calls dominate this sample. No intervention-based GPU speedup or physical iPhone/Android/macOS acceptance is established. Prior grounded-answer instruction-following failures remain open. Next work should reduce avoidable orchestration/compaction work, then measure runtime optimizations separately from task latency. Preserve existing data and do not repeat fixture-specific prompt tuning.

This is not release-complete. Use dated receipts below for historical evidence.

Earlier sidebar save-review run adopted build59393616b2cea3cd/index-CXv6ShF1.js; the newer5f0d165f57588d35 timing run is recorded in TEST-RESULTS.txt. With no selected file, cached LFM3 Q4 and app Offline, a natural saved-material question completed search → answer → exact cited-v1 preview → unchanged save review. Unrelated history compaction no longer blocked this request. The source was an existing saved answer, not a newly verified chain to the first original. Save review was cancelled to avoid duplicate QA notes. Activity measured2 model calls and129.8s aggregate generation; latency remains inadequate. LFM3 Q4 remains selected. Earlier original-citation → approved-save → reopen evidence is historical, not a claim that this latest replay persisted a new file. Physical offline restart, device compatibility and broad quality are still unverified.

Unresolved Bonsai real-model gate: local build44804e8720f47b1d (6c890cc) failed the one-sentence Japanese summary request on the existing QA-agent-current v1. Bonsai4B returned an English insufficient-evidence refusal despite summarizable content; summary routing was confirmed. The receipt measured two calls totaling99.7s, with21.362s in final answer. These are partial measurements: the then-unmeasured read/search completion classifier is excluded, so this is not total inference time. No answer was saved. The public excluded-detail failure also remains unresolved. Do not repeat fixture-specific prompt tuning or treat earlier successful samples as superseding these failures. Physical iPhone/Android/macOS performance and broad acceptance remain open. Conditions and immutable model/runtime revisions are in TEST-RESULTS.txt.

Latest focused regression: completion accounting ec18b4b passed conversation/resolved-actions219/219; subsequent proposal accounting passed resolved-actions/work-summary22/22. TypeScript/product build f59fd4c1af91d26d and app packaging8/8 passed locally. Both classifier and proposal metrics now use the shared bounded observer; old receipts are unchanged. These accounting changes are public in Site272. Runtime cache benefit from prefix separation remains unmeasured.

- Implemented: optional cumulative per-Send text-generation token/time budgets (unlimited defaults), schema-2 profile projection without stored-byte rewriting, revision-aware approval, and bounded grounded-answer consistency repair. Comparison checking now validates stated values without requiring every retrieved note in the answer. These lexical checks do not establish general semantic entailment.
- Earlier broad regression scope (before current focused changes): full prototype 1,685 passed and root static check passed after the settings fix. Schema-2 tool selections and call limits survive projection and explicit save with old bytes retained in history. The shared prepared backend preserves bounded runtime-reported execution route on initial load and reuse. A controlled late model response at the Send deadline cannot publish an answer or open save review. These are Node/controlled-inference checks, not real-model quality, GPU-placement or physical-device evidence.
- Earlier sidebar acceptance (historical build, not latest): existing in-app browser only, with retained data. Local build `a7b89e70cae4a207` / `index-DobGHT8z.js` was adopted through Update and returned to app Offline. Earlier natural-language Memory search → grounded answer → original-v1 citation → reviewed exact save passed for one Bonsai 4B sample. On that earlier build, the same bound-file question produced the correct answer: cold-after-update generation 35.960s, followed without reload by 5.764s with 470 cached tokens; both used 584 input and 26 output tokens. This demonstrates existing session reuse, not an intervention-based speedup or general performance. Exact phase measurements and revisions are in [TEST-RESULTS.txt](TEST-RESULTS.txt), entry “Sidebar runtime TTFT receipt (f093433)”. Broad task quality, physical iPhone/Android inference and offline restart, genuine storage exhaustion, runtime redistribution review, and public-build adoption remain open.
- Cleanup: desktop shortcuts are absent. On 2026-11-01, 372 obsolete QA result/fixture directories were archived locally with per-file SHA-256 verification and removed, leaving 370 Temp directories. Regenerable GPU/shader/code caches were removed from inactive QA profiles; net logical size reduction was 1,870,746,253 bytes. Models, IndexedDB, OPFS, Local Storage, CacheStorage and HTTP cache were preserved. Remaining directories include 367 storage-bearing profiles, two recent failure reports and one Git deployment checkout. Archive and exact path inventory stay local outside the repository; do not upload them. The standard installed-PWA QA lifecycle already cleans its owned temporary artifacts.

This is not release-complete. Use the acceptance matrix and dated evidence below to distinguish implementation from verified behavior.

Earlier clean-checkout verification: repository commit `b3176b60b0a427996dbb756d87796479291c9ee4` passed every staged GitHub Actions gate in run **41280182608**: https://github.com/Unjuno/babelshelf/actions/runs/41280182608. It includes the code state from `bda8818dc4cc2aef8883da432d9731ad0f12a339`; `b3176b6` only marks the historical completion audit as superseded and links current acceptance gates. These checks do not verify actual model generation, fallback on a physical device, or real storage exhaustion. Earlier toolchain reproducibility runs are preserved in [TEST-RESULTS.txt](TEST-RESULTS.txt). A fresh Windows Temp scan on 2026-11-01 found 742 direct BabelShelf-named temporary directories: 327 names containing `profile`, 303 containing `results`, and 112 other names. Their descendants total 35,001,050,772 bytes by summed file lengths (logical size, not measured physical disk allocation); large directories contain local model-cache files. This broader name-based inventory supersedes the earlier installed-PWA-only counts below. No profile, model cache, or evidence data was deleted.

Citation repair follow-up (2026-11-01): multi-source numeric water comparisons now require each distinct cited value to be bound to exactly one source title in its sentence/clause; an unlabelled list of otherwise valid values is rejected as ambiguous. The grounded-answer route makes one bounded correction attempt against the same source excerpts and citation protocol, then fails closed if the second draft still conflicts or remains ambiguous. Prompt guidance asks for exact source-title/value pairing. Windows PC root tests passed 250/250, prototype 1,676/1,676, answer/conversation 209/209, submission 86/86, app acceptance 8/8, `npm run check`, and production build (163 verified assets). These checks do not establish live-model correction quality or general semantic entailment; the original sources remain unchanged and the retry does not save automatically.

PC offline Memory-create follow-up (2026-11-01): in the existing isolated Chrome QA profile, build `07fbf22e5baf85cc` was cold-opened with browser networking disabled (`navigator.onLine === false`) while its service worker controlled the page. The explicit `Remember:` flow displayed `Saved · Inbox/...md`; a read-only IndexedDB inspection confirmed the exact synthetic QA body and path. No external requests or page errors were observed. An initial UI assertion expected a `History` control after save, which is not present on that screen; the saved status and persisted record were independently confirmed. This proves one Windows PC browser offline create/save path only, not iOS/Android behavior, model inference, or full offline workflows. QA profile retained.

Citation consistency follow-up (2026-11-01): Exact-title water comparisons now reject an explicit English/Japanese more/less claim that conflicts with one unique cited volume per note, including when answer title order differs from citation order. Overlapping titles bind to the longest matching title; duplicate titles and ambiguous multi-volume sources remain unchecked rather than guessed. Focused and full PC checks are recorded in [TEST-RESULTS.txt](TEST-RESULTS.txt); general semantic entailment and live-model retry behavior remain unverified.


Citation distance parsing follow-up (2026-11-01): grouped thousands separators are preserved during clause splitting and parsed distinctly from decimal commas. English/Japanese regressions cover correct and reversed location rankings. Full clean-checkout CI **41265716951** passed on `a070e2721ce64d7e2ef07f34c09bb4f9731e829a`. General semantic entailment remains an open gate.

Legacy backup schema hardening (2026-11-01): schema 1 is the historical note-only backup format. `parseStateBackup` rejects extra payload fields such as settings/runs at the schema-1 boundary, even when the payload checksum is valid; this prevents unsupported state from reaching restore review through the permissive legacy note parser. Valid note-only schema-1 backups remain readable. Follow-up validation also requires the exact historical outer wrapper keys. Clean-checkout CI **41262141210** passed all stages for branch HEAD `4f1902f6ec47e2da36b7f55ab2c1f53e8a80f612`. No user backup or local data was changed.

Current backup schema boundary (2026-11-01): schema-2 restore now rejects unknown wrapper or payload keys rather than silently ignoring fields that the current restore planner cannot preserve. The exact schema-2 exporter shape and existing schema-1 note-only reader remain supported. Focused, root, prototype, static, production build, app acceptance and real IndexedDB review-store checks passed locally; clean-checkout CI **41261376687** passed all stages. No user backup or local data was opened or modified.

Activity work-summary accuracy (2026-11-01): the rollup now counts model calls only when a receipt explicitly records `measuredModelCalls`; a successful plan receipt or token-count timing alone does not imply a generation occurred. Prompt/output/timing and registered-tool totals remain separately reported when measured. Root tests 250/250, prototype tests 1,665/1,665, static check, product build (`2f01916be6bd2376`, 163 verified assets), app acceptance 8/8, and review-store/Activity browser acceptance 6/6 passed locally. Clean-checkout CI run **41263749120** passed all staged gates in 11m25s on commit `f20623bca3db9d852031cb033d54888d2ae27b6a`. These are PC/CI checks, not real device performance evidence; cumulative per-turn compute-budget enforcement was unimplemented at that checkpoint (superseded by `e375dd0`, recorded below).

Activity receipt privacy change: malformed model plan/source output remains available to the transient in-turn repair handler, but is not copied into durable Activity receipts. Receipts keep the validation reason, raw byte count and truncation flag; historical receipts are not rewritten. Commit `25b7b9542a1aad4daa7fecf974b5e022d7cf9ebd` passed complete clean-checkout CI **41240158216**. This does not establish physical-device or live-model quality.

QA shortcut cleanup: commit `2c237913bb96679d7f02c9c82d6d3b754480fa34` passed complete clean-checkout run **41238375715** in 10m35s. Desktop and Chrome/Chromium Start Menu scans found zero remaining BabelShelf QA links after removal of 134 verified QA shortcuts. No personal profile was targeted. The 101 isolated QA profiles and 106 result folders were preserved; the local automatic approval review rejected their deletion.

Interrupted-QA shortcut cleanup follow-up (2026-11-01): a generated UUID-named temporary Chrome profile could remain after process interruption; the old scanner removed its app shortcut only after that profile had disappeared. Cleanup now removes the precisely named QA `.lnk` while preserving its profile and all profile contents. The focused Windows path-ownership suite passes 6/6 and the actual installed-PWA run passes with the app unregistered, fixture server stopped, and its temporary test profile removed by that test's own lifecycle. No broad Temp cleanup was run. This does not prove cleanup after abrupt process termination on every Windows configuration; a subsequent installed-PWA QA run is the recovery point.

Citation hardening commit `7dce0e33a033fd7a61cb814bde67af17c2cfe942` passed clean-checkout CI run **41235492468** in 10m59s. It binds a named answer quantity to its uniquely nearest cited note title in English and Japanese. This narrow deterministic guard does not establish semantic entailment or close physical-device/live-model limitations.

Citation follow-up (2026-11-01): A generic “compare the cited reserves” request previously bypassed title-to-amount binding if the model introduced file titles only in its answer. The guard now binds exact titles for single-title answer clauses and splits semicolon/Japanese-comma clauses. A 2026-11-04 regression found that a later mixed-title clause could contradict those bindings; numeric values are now assigned within each title-anchored segment and ambiguous/unassigned values fail closed. General multi-source entailment remains unresolved.

The verification-record commit `f57227b5bf54eabdf2b7f3ec8d2c9c1eb708a8aa` also passed clean-checkout CI run **41227207361** in 8m21s. All workflow gates passed on the pushed branch; device and live-model caveats above remain unchanged.

Latest clean-checkout CI run **41226345432** passed in 10m19s on the documentation follow-up commit `8f3e21292c9fba0c62123e81b018ad5eb64c81fe`. All workflow stages passed: core/build/acceptance, review and offline calculation, tools/MCP/Markdown, device/settings, editorial/iOS handoff, and app-update/offline/installed-PWA. The implementation change is `57a28430a14ce2116462667667969177c023e9ab`; its dedicated full rerun **41224873205** also passed. These PC/CI results do not establish live-model mobile inference, physical offline cold start, or exhaustive migration behavior for every historic backup.

Preference migration follow-up commits `5edc3d7` and `897391f`, plus the regenerated offline shell `4488cfb`, passed full clean-checkout CI **41214132530** in 9m05s. Local `npm test` passed 246/246 after those changes. Schema-2 settings preserve explicit current values while projecting v0/v1 records in memory; the service-worker network authority accepts schemas 1 and 2 and rejects future or malformed versions. These checks establish the current code path, not an exhaustive audit of every deployed user backup.

Latest citation hardening commit `9dcb50ce1ea578af2a801c0c479d945be88a1de9` passed complete clean-checkout CI **41210762301** in 9m26s. The deterministic comparison-identity change is covered by CI; this does not establish general semantic entailment or live-model/device behavior.

Product commit `21b7901055cb54587d69895b6e037d6077978320` passed GitHub Actions Local PWA quality run **41195575429** in 9m30s. The subsequent QA PWA cleanup fix at `6a7ac8fe596795599e54510f7f2d31b8dfd0a4bc` passed complete clean-checkout run **41197340797** in 10m53s, covering core/build/acceptance, review/offline calculation, tools/MCP/Markdown, device/settings, editorial/iOS handoff, app update, offline and installed-PWA gates. Local verification for the product state passed root 246/246, submission 85/85 and `npm run test:agent-coordinator`; the exact named-note route has deterministic coverage and one post-fix offline Q8 product flow through answer, citation and reviewed save. These are PC/CI findings only.

Earlier source commit `1e2314b77f5842fe2c13008a2f4aefc191d82767` passed complete clean-checkout CI run **41202048972**, attempt 2, in 10m31s. Attempt 1 hit one timeout while a Settings menu item detached during navigation; the same focused settings test passed five consecutive PC runs, then the complete CI rerun passed every stage. This is a transient UI-test race signal, not evidence that the timeout can never recur.

Latest QA cleanup commit `873f5a75292ca5b0d54830cf4ad7fb5efebbebde` passed complete clean-checkout CI run **41205041282** in 10m37s, including the installed-PWA acceptance stage. The user confirms the removed Desktop `Memory` shortcuts were created during this BabelShelf work; the exact individual QA run cannot be attributed from the deleted links. The current cleanup unregisters a QA-installed PWA after an install attempt and removes only links that point to the active or specifically named QA profiles, preserving unrelated Chrome profiles and their data. The focused path-ownership regression passes 6/6; no BabelShelf shortcut is currently present on the Desktop.

Follow-up commit `0e29059f33a632b4fc9cd14f0f189d5dd9aba264` passed complete clean-checkout CI run **41205898103** in 10m45s. This validates the QA cleanup CI record and the current code state; the docs-only correction below is separate.

Documentation correction commit `9091e06d96dcb8724d3203dc42528eab98394190` passed complete clean-checkout CI run **41206782859** in 8m06s. This includes all staged acceptance gates; it does not change code or close the remaining runtime/device gates.

Documentation follow-up commit `b38b2a2f235c4de23c21518b6020dbaf32bce55e` passed complete clean-checkout CI run **41207444882** in 8m29s. The installed-PWA acceptance log records `appUninstalled: true` after offline standalone checks; this verifies the QA registration cleanup path in CI, not the historical origin of shortcuts previously removed from the user's desktop.

Manual file edits now enter `KnowledgeStore.saveFileEdit`, which performs an IndexedDB compare-and-swap against the expected revision and routes through canonical path/managed-file rules while preserving prior body and path history. This removes the UI's storage-wide write diff. Harness profiles now optionally cap cumulative generated tokens and text-generation wall time across every text generation in one Send; fresh defaults are unlimited, and known older profile records gain null limits in memory without rewriting stored bytes. A focused Send integration proves a second generation is narrowed to the remaining token allowance and a third is refused without saving an answer. The time cap interrupts the active text engine with `stop()` and reports a typed budget boundary; it does not count model loading, token counting or tool execution. The runtime must report `outputTokens` for precise accounting; if it omits that metric, the wrapper conservatively charges the call's requested output allowance, including for failed calls. The 128-event limit is only for inline `turn.activity`; the normal production route stores later audit receipts in transactional IndexedDB pages, so it does not derive a 29-call ceiling from the inline limit. A controlled submission test crosses that boundary with 70 distinct searches; live-model long-sequence behavior and actual storage-quota failure remain open. The build retains an existing chunk-size advisory. Broad live-model grounding quality, semantic entailment guarantees, actual iPhone/Android inference and cold-offline operation, full compiled-runtime redistribution review, and public-build adoption remain open. Pre-existing untracked QA artifacts remain untouched. See the [acceptance matrix](MVP-ACCEPTANCE.md); this is not release-complete.

- **Agent contract:** native function instructions and legacy JSON routing are separate, with shared host/source/review checks. Prior dialogue keeps its user/assistant roles. An exact enabled custom-tool ID named in the current request prepares its current guide through the existing audited read operation; it does not execute the package. Unknown IDs use discovery. After accepted guide retrieval, the model receives the callable schema and chooses the next operation. Duplicate pending-execution reminders were removed. Native LFM3 reasoning stays transient and uses the selected output/context budget instead of the short visible-answer style cap. Repeated-character degeneration aborts the stream and invalidates prompt reuse. Source review now highlights the exact selected citation phrase when it has one unambiguous location within the verified excerpt; repeated phrases retain the full excerpt rather than inventing a location. Citation consistency rejects some unsupported/contradictory Japanese and English claims; explicit verbatim quote requests also require the full relevant source sentence, including Japanese requests. These bounded lexical checks do not establish general claim-level entailment.
- **Model route disclosure:** the custom-model picker and `selectedModel.backend` label the registered adapter mapping as a configured route, separately from execution status. After an explicit local model diagnostic, `modelGeneration.loadMetrics.executionBackend` records the runtime-reported execution backend when that runtime supplies it, including a CPU fallback. Desktop LFM3 `auto` retries CPU/WASM after a typed WebGPU model-load failure only after runtime cleanup is confirmed; mobile LFM3 uses strict WebGPU and does not retry on CPU. Arbitrary setup errors and unconfirmed cleanup do not trigger a second load. If CPU/WASM preflight or loading also fails, both route failures remain attached to the surfaced error rather than being hidden. The UI reports the fallback attempt, and the completed load records the actual backend. Bounded runtime-reported layer counts can provide evidence of offload, but do not identify a physical adapter/Metal device or independently validate the runtime's claim. These fields distinguish a requested WebGPU route from a runtime-reported CPU fallback; they do not establish model memory fit or guarantee sustained performance. The built-in LFM3 hint therefore says “Configured route: WebGPU first” and keeps CPU fallback/device execution limits visible. Actual iPhone model fit and sustained behavior remain unverified.
- **Settings migration:** current preference schema is v3. Known v0/v1/v2 records are projected to the current shape in memory; reading them does not rewrite persisted bytes. Only older schemas receive recognized default-value projections, so explicit current-schema values that match a former factory default remain user choices. The historical schema-1 Standard default from the 3-tool/3-call era is now detected only by an exact fingerprint and offered as a reviewed correction; custom Standard profiles and current-schema values are left alone. Approval uses the ordinary version check, revision history and Undo. Other implicit schema projections remain in-memory until a user saves a setting. Present invalid values and future schema versions remain errors. The Playwright migration flow verifies legacy role/model selection and stored bytes/revision count survive reload, then verifies explicit registration appends a revision. Deployed real-user backups from every app build have not been exhaustively sampled.
- **Actual PC evidence:** after network-emulated offline reload, current Q8 completed a guide-only Japanese explanation with one guide read, no package execution and no write. A separate explicit execution request then completed guide read → real user.read-pair → Japanese comparison. Correct locations, 17/9 liters, absent gathering time, two original v1/range 0..37 citations, no repair/repeat or unsolicited save. Both citation buttons opened the correct originals; Save note review contained the exact answer and two sources. Cancelled this review to avoid a duplicate fixture. Committed save and saved-source navigation were verified on prior f7756bfc3e388dab. That earlier model run leaked internal S1/S2 labels in prose and overstated the read tool's role. Current code rejects internal labels in terminal prose and permits one content-only retry; live retry quality remains unverified. A later Q8 run loaded the model but returned insufficient evidence for a question naming its saved note ID; investigation showed the fixture had been created with `Remember` without the required colon, so the malformed note did not contain the claimed fact. The ID-aware selector now has deterministic retrieval/citation tests. A corrected post-fix run used the normal Memory file form to create an exact source, restarted the updated app with browser networking disabled, loaded persisted Q8 assets, generated “Exactly 24 litres.” for an exact named-file question, opened the citation to verify the original sentence, and saved the unchanged answer through the review form. No external request occurred. Evidence is in the isolated profile `babelshelf-q8-postfix-final-343530f/resume-evidence.json`; this is one Windows PC Chrome flow, not broad quality or phone evidence. Earlier failures remain in the history.
- **Performance:** pinned native runtime suffix -checkpoints-2 keeps bounded recurrent checkpoints, including early shared prefixes. Same-input Q4 long-catalog test reused768tokens and reduced prefill103.58s→86.96s (16.0%) and total105.80s→89.81s (15.1%) in that sample. Current Q8 comparison used two model generations:2980/3417input,98/1039output,128/2048cached; aggregate prefill75.92s and generation193.10s, final decode9.69tokens/s. Guide-only generation took208.29s after about31s load. Reasoning improves these observed decisions but adds decode latency; the current product flow is not faster than every earlier flow. Different step counts/outputs are not a matched model benchmark. Runtime25/25GPU-layer logs do not establish adapter identity, peak memory, phone fit or thermal stability.
- **Checks:** on commit `6986b28d05cbed9e9a08578d57d00bb8fe38cf13`, the Windows Settings UI suite passed 16/16, the focused legacy tool-limit review passed 2/2, `npm run check` passed, production build verified 163 assets, and product acceptance passed 8/8. Clean-checkout CI **41248968672** then passed every staged gate in 10m26s. These PC/CI checks do not establish physical network isolation, iOS Home Screen behavior, actual model generation offline or phone acceptance. See the dated [TEST-RESULTS.txt](TEST-RESULTS.txt).
- **Scope and organization:** offline QA removes only the temporary profile/output paths it generated; explicit evidence paths remain caller-owned. Installed-PWA QA unregisters its OS-level test app after success and failure, and removes QA-owned links from Desktop plus Chrome/Chromium Start Menu app folders. Shortcut cleanup recognizes the exact active profile, generated UUID profiles (even if an interrupted QA profile itself remains), the legacy `BabelShelf-lfm230-<32 hex>` QA profile, and numbered unit-test fixtures; an arbitrary `babelshelf-*` Temp profile is preserved. It deletes only shortcut files and never the referenced profile data. A Windows audit removed 134 historical QA-only `Memory` shortcuts after validating each target profile argument; post-run Desktop/Start Menu scan found zero matching links, and the installed-PWA acceptance passes with `appUninstalled: true`. No BabelShelf shortcut remains on the Desktop. Historical QA temporary directories still include browser profiles, local model caches, and evidence output; the 2026-11-01 name-based inventory found 742 direct BabelShelf-named Temp directories totaling 35,001,050,772 bytes by summed descendant file lengths. This is logical file size, not verified physical disk use; no profile, model cache, evidence, or unrelated untracked QA data was deleted. Prototype chunk611.96kB remains.

## Next acceptance task

The post-fix Q8 named-note offline answer/citation/reviewed-save flow and one longer clean-dialogue offline Q8 flow are recorded above. The earlier invalid-answer result came from the same QA profile while it contained synthetic prior turns; after preserving notes/model assets and resetting only that synthetic dialogue, a detailed answer, exact original citation, and reviewed unchanged save all passed on Windows PC Chrome. This remains one PC sample; GPU adapter use, phone compatibility, physical offline operation, long-run performance, contradictory-evidence handling and ordinary tool discovery remain open. Inspect Activity and terminal payloads when extending live-model checks before changing retry, validation, or tool-loop policy. Prioritize cold prefill and reasoning latency under matched request/context conditions while preserving requested answer detail and exact citation checks. Verify that a live model responds correctly to the bounded internal-label repair, with exact source identity retained; never silently rewrite saved answer bytes. Do not add another retry/prompt layer without a distinct demonstrated failure. Keep failures in the same evidence file and reuse existing fixtures. Exact-artifact delivery review and PC preflight precede one targeted device run.

## Open gates

- **Real model and grounding:** Q4 has a passing offline grounded-answer/citation/save flow. Q8 initially failed named-saved-note retrieval on 2026-10-31; after fixing the discarded note-ID selector, one isolated Windows Chrome offline flow returned the exact named-note answer, opened the original citation, and saved the unchanged answer through review (`%TEMP%\\babelshelf-q8-postfix-final-343530f\\resume-evidence.json`). This is one PC sample, not broad quality, GPU-placement, or phone evidence. Extend real-model checks to longer/missing/contradictory evidence and requested detail. Test Q4/Q8 quality and performance under matching conditions, warm reuse, Stop/retry and model switching. Valid citations alone do not prove that the generated claims follow from them. Deterministic guards reject some contradictory water quantities, direct cited water/fuel confusion, named-note quantity mismatches, explicitly titled multi-note amount swaps (including when the prompt refers to sources generically), and unsupported proximity comparisons; direct distance comparisons require exact normalized place identity without automatic article or substring aliases. English prose-comma clauses, grouped numeric commas, and mixed-title value segments are handled for this narrow water-value check. Ambiguous bindings fail closed. These remain narrow pattern checks, not general semantic entailment or general multi-source entity/value matching. This follow-up has deterministic and product acceptance coverage; live-model response behavior remains unverified.
- **Runtime and devices:** complete Wllama/llama.cpp/Emscripten/Dawn compiled-dependency and redistribution review. Text routing is capability-driven across phone and desktop: WebGPU is requested first, with a single browser-default adapter retry when the high-performance hint is unavailable; CPU/WASM remains available for routes that register it. LFM3 desktop `auto` permits CPU/WASM fallback after typed WebGPU unavailability or model-load failure, with cleanup confirmed before retry; mobile LFM3 selects strict WebGPU. Arbitrary setup errors and unconfirmed cleanup do not trigger model fallback. Validate actual GPU placement, load and first-response latency, output speed, memory use and sustained stability. iPhone and Android execution remain unverified; do not equate adapter availability with inference success.
- **Offline:** verify explicit preparation, force-closed installed-PWA cold restart, model generation, imports, source review, saving, and backup/restore under physical device network isolation. PC emulation does not establish iOS Airplane Mode or force-close.
- **Agent and tools:** validate live-model multi-step tool selection, source provenance, bounded failure/retry and configured prompt handling. New built-in Memory Activity receipts retain source IDs/versions/ranges and counts but omit query/path/title/quote/excerpt text; existing historical receipts remain byte-for-byte unchanged and may contain the older verbose payloads. Activity detail exposes available planner and final-answer inference measurements plus registered-tool receipt intervals; final-answer activity omits answer/citation content. The normal production route pages receipts after the 128 inline-event threshold; a controlled IndexedDB integration test completed 70 distinct search selections, crossed 128 receipts and produced a cited answer. A new isolated fake-indexeddb fault-injection test verifies rollback when receipt writes hit a quota exception before tool start, and verifies a completed operation is not replayed if finish-receipt persistence fails. This is not real-browser storage exhaustion. There is no arbitrary default call limit when the profile limit is unset, but an optional user-profile limit, cumulative per-Send text-generation token/time budgets, context/source capacity, cancellation, result bounds and no-progress checks remain. The generation limits default to unlimited; live-model behavior when either configured limit is reached remains unverified. Storage quota/persistence failure can also end work, and actual quota failure is unverified. Custom tools currently use constrained local read-only/compute capabilities; external MCP transport is not established.
- **Data and UX:** preserve original content, IDs, revisions, attachments, conflict checks and approval contracts. Final prompts discourage internal tool names and record metadata in ordinary prose; host validation now detects protocol-shaped leakage and allows one answer-only rewrite against unchanged evidence. Tests verify citation identity and literal quotations survive; explicit implementation questions remain answerable. Live-model correction quality still needs confirmation. Verify binary-original backup/restore and touch navigation on device. Review navigation, preparation, diagnostics and accessibility as real user flows.
- **Delivery:** GitHub main `7eeda32f2cb58560316433ed89f7d5913995a765` passed merged-main quality CI run `43709802267`; the public Site currently serves build `eafeda33b3b0360b` with the matching side-panel active worker. Runtime redistribution review and physical-device gates remain open; verify future updates without clearing user storage.

2026-11-01: Added optional cumulative text-generation token and wall-time budgets per Send in commit `e375dd0357b4679a957e1fd62f58193286cd6bdb`. Defaults remain unlimited. Legacy schema-2 profiles are projected without rewriting their stored bytes; the Settings panel and proposal review display limits. Local PC checks passed: root 250/250, prototype 1,676/1,676, Settings UI 16/16, custom-tool runtime/UI 38/38, production shell 163 verified assets and app acceptance 8/8. Clean-checkout GitHub Actions run [41282977095](https://github.com/Unjuno/babelshelf/actions/runs/41282977095) passed all workflow stages in 9m41s. No model files were downloaded and no public deployment was made. This verifies configured budget accounting and release packaging on PC/CI; real-model limit-hit behavior, iPhone/Android behavior and physical offline execution remain unverified.

2026-11-02: Commit `d38922b` coalesces streamed answer-preview state to the browser animation frame, limiting presentation updates to display cadence and discarding pending previews on Stop or terminal outcomes. Submission-controller tests pass 11/11; `npm run check` and the production build pass. Clean-checkout GitHub Actions run [41391802693](https://github.com/Unjuno/babelshelf/actions/runs/41391802693) passed every workflow stage in 10m38s. This reduces UI update work; it does not claim faster model decoding. Existing Windows evidence confirms all 25/25 LFM3 layers offloaded in the pinned Chrome runtime and shows a short prompt-prefix reuse win; iPhone, Android and macOS matched performance remain unmeasured. No device-specific batch or thread tuning was inferred from that PC run.

2026-11-02: The one-button Developer report includes the selected model's registered context limit, bounded to 1–262,144 tokens, and the Wllama runtime's standard/compatibility WASM resource choice. Settings labels context as configured metadata and resource mode as runtime metadata; neither claims allocated memory or GPU use. Both values pass through the safe one-tap diagnostic handoff. Related diagnostic, report-copy and runtime tests, the 25-case Developer UI suite, `npm run check`, and production build passed locally. Clean-checkout CI [41402864271](https://github.com/Unjuno/babelshelf/actions/runs/41402864271) passed every stage. A local attempt to serve the experimental benchmark page was intercepted by the existing app service worker; no bypass was attempted and existing browser storage was not changed. This improves measurement/reporting support, not GPU speed; matched on-device runs and runtime memory/thermal evidence remain open.

2026-11-02: The CI rerun for `60be588` reached the existing GPU-fallback UI assertion and failed because the text locator resolved a hidden node. The regression now scopes the assertion to the visible fallback row inside Device test and checks its explanation text. The targeted test passed; all 26 built-app handoff tests passed in Chromium and all 26 passed in WebKit. Clean-checkout GitHub Actions run [41433270271](https://github.com/Unjuno/babelshelf/actions/runs/41433270271) passed every workflow stage for follow-up commit `16adc36`. This is test-selector robustness, not a runtime or speed change.

## Evidence location

Dated runs and the exact prior status document are preserved in [TEST-RESULTS.txt](TEST-RESULTS.txt). The prior status snapshot has SHA-256 8637016ccf264fc474c89ea9e25864fb8e773d3eebe20f4fae3e53071637695b. Search it by build or feature; add detailed runs there, and keep this file limited to current state and unresolved gates. Runtime-specific findings remain in [LFM3-RUNTIME-SPIKE.md](LFM3-RUNTIME-SPIKE.md).

2026-11-01: Clean-checkout GitHub Actions run **41233232875** passed every stage on commit 61c45394a25ea1b3c0d3d361363eb727e158961d in 10m59s. Core/build/acceptance, review/offline calculation, tools/MCP/Markdown, device memory/inference/schedule/settings, editorial/iOS handoff, and app-update/offline/installed-PWA acceptance all passed. This verifies the named-note citation guard in clean CI, not live-model response quality, physical iPhone/Android inference, or real-device offline cold restart.

2026-11-01: A two-note comparison could cite both originals yet swap their water quantities in prose. Added a conservative claim-binding check that associates an amount with a note only when the question and answer both contain that note's exact title and the amount has one unique nearest title in the same sentence. It refuses overlapping-title and equal-distance cases rather than guessing. English and Japanese regressions exercise both the checker and the actual groundedAnswer route; unlabeled multi-value answers retain the existing aggregate behavior. Focused answer/conversation tests passed 205/205, the full prototype suite passed 1,656/1,656, TypeScript and npm run check passed, product shell 6952bcbb06e7dddc verified 163 assets, and product acceptance passed 8/8. GitHub Actions Local PWA quality run 41235492468 passed every clean-checkout workflow stage on Ubuntu in 10m59s for commit 7dce0e33a033fd7a61cb814bde67af17c2cfe942. This does not solve general multi-source entity/value assignment or semantic entailment.

WebGPU selection follow-up (2026-11-02): runtime adapter preference installation is now idempotent, and bounded capability checks call the underlying adapter method directly so there is one high-performance request and at most one browser-default retry. Stop prevents a pending probe from starting its fallback request. Controlled tests cover null/rejected adapter results, original receiver/options, repeated installation and abort. Root 256/256, prototype 1,821/1,821, static check, 165-asset production build and app acceptance 8/8 passed locally. This reduces avoidable setup work on retry paths; generation speed on the primary-adapter-success path is unchanged. Windows/macOS/iPhone/Android matched model runs remain open.

WebGPU adapter retry CI follow-up (2026-11-03 JST): clean-checkout Actions [41465845149](https://github.com/Unjuno/babelshelf/actions/runs/41465845149) passed every workflow stage for `a2ee09c`. This verifies the deduplicated preferred/default adapter selection in CI and packaging, not GPU inference speed. Windows/Mac/iPhone/Android matched model runs remain open. The Windows host identified for a future run is i7-1250U / Intel Iris Xe / Windows 11; these hardware identifiers do not establish browser-selected adapter, actual offload, or speed. No local test server was running and the existing side-browser control endpoint was unavailable, so no model was launched and browser state was left unchanged.

WebGPU late-response regression follow-up (2026-11-03 JST): clean-checkout Actions [41471192540](https://github.com/Unjuno/babelshelf/actions/runs/41471192540) passed all workflow stages for `2e219fb`, including model/runtime packaging, device diagnostics and inference acceptance, iOS handoff, and offline installed-PWA acceptance. This validates the preflight cancellation contract in CI. It does not demonstrate faster inference or platform compatibility/performance; matched real-model runs on Windows, macOS, iPhone and Android remain open.

Answer identity-leak follow-up (2026-11-03 JST): final-answer validation now rejects the exact host-bound Memory record ID when a model includes it in ordinary prose, including managed slugs such as `settings-harness` that the UUID-only detector could not recognize. It allows IDs explicitly present in the current request, literal cited source text, and distinct near-match identifiers. Citation binding, evidence bytes and answer text are otherwise unchanged. Focused agent-evidence tests passed 29/29; full prototype tests 1,822/1,822; `npm run check`, production build and product acceptance 8/8 passed. This reduces user-visible implementation leakage; real-model compliance and answer-repair behavior remain unverified.

Clean-checkout GitHub Actions [41473834084](https://github.com/Unjuno/babelshelf/actions/runs/41473834084) passed every workflow stage on commit `4e11c00b57b67159a6234dbb06e757b0d43f08ca` in 10m36s. This confirms the new answer validator and packaging across the repository CI matrix; it does not establish live-model compliance or platform performance.


2026-11-03: New-note proposals now persist as bounded inert review data while the editor is open or closed. Save revalidates the exact pending snapshot and commits the reviewed note plus pending-review removal in one IndexedDB transaction; Discard is compare-and-delete, and backup/restore labels the entry as “Pending note”. Prototype suite 1,826/1,826, targeted note review/creation 12/12, `npm run check`, and the 165-asset production build passed on Windows. This improves interrupted-review recovery and does not grant model write authority. Device-specific GPU tuning remains deferred until matched real-runtime runs are collected; see INFERENCE-OPTIMIZATION.md.

WebGPU diagnostic failure classification follow-up (2026-11-03 JST): Developer reports now distinguish a confirmed missing adapter from probe failure and timeout, use the inference preflight's abortable bounded request, and prevent a late probe from triggering an extra fallback request. Legacy schema-1 reports remain readable. Focused diagnostics tests (39/39), root tests (257/257), prototype tests (1,841/1,841), `npm run check`, 165-asset production build, app acceptance (8/8), and targeted browser diagnostics (27/27) passed locally. Clean-checkout Actions [41539032548](https://github.com/Unjuno/babelshelf/actions/runs/41539032548) passed every stage in 11m9s. The current Windows host reports Core i7-1250U / Intel Iris Xe; this identifies the test host only. This run does not measure model speed, prove actual WebGPU inference, or establish iPhone/Android/macOS compatibility. The in-app browser control endpoint was unavailable in this session, so no live model diagnostic was started and no browser storage was touched.

Developer report handoff follow-up (2026-11-03 JST): the copy-to-Codex guidance now stays platform-neutral and describes offline/force-close evidence according to the reported environment, so a Windows speed sample no longer receives iOS-only instructions. The report remains bounded and excludes prompts, notes, original files, and answer text. Focused report tests passed 14/14, root tests 258/258, prototype tests 1,844/1,844, `npm run check` passed, the production shell verified 165 assets, and product acceptance passed 8/8. No model was loaded and no live performance values were added; Windows model performance still requires a report from Settings → Developer → Performance → Run speed sample.

Audit 12 release follow-up (2026-11-15 JST): merged follow-up PR [#86](https://github.com/Unjuno/babelshelf/pull/86) at `2bb9e56395a83eb75a99b12ce715a877daa81978`. GitHub Actions Local PWA quality [43660367921](https://github.com/Unjuno/babelshelf/actions/runs/43660367921) and a clean local `npm run test:quality` passed. Site version 367 was built from Site source `63d1f6e2e637f79b736dd125819c54823911a3c3`, using app main `2bb9e56395a83eb75a99b12ce715a877daa81978` and build `8be9cde074f77d53`; it deployed successfully to the existing public BabelShelf Site, with `https://babelshelf.com` retained as its live custom URL. The side-panel browser confirmed active worker `8be9cde074f77d53` / bundle `index-NC6p4Uaz.js`. The selected LFM3 model files remained present and runtime was Prepared after the update; Quick reported Model reply Passed without a model download. A real scheduled run of `say hello briefly` completed on that Site build: its execution record and notification both contain `Hello! How can I help you today?`, and no verbatim-source recovery. This closes the reported prompt-copy and Schedule Run now failure for the tested case; it does not establish correctness for every greeting or every prompt shape. Automated transactional tests cover Trash dependency groups, conversation-link removal while preserving message text, and rollback; existing browser Trash records were preserved, so no real-device permanent purge was attempted. The stale model-status retry is local-only and regression-tested, but a Schedule run immediately after a fresh page reload was not separately observed on the deployed build. Other audit-12 readiness findings (first-use explanation, generation-stage progress, raw developer diagnostics, conversation management, and remaining UI consistency issues) are outside these three blockers and remain open for release polish. No iPhone/Android or shared low-resource VM run was performed.

### Audit 18 follow-up · schedule definition deletion disclosure · 2026-11-22 JST

In an isolated Playwright profile on public Site v383, an enabled one-time schedule was created for a future date. Opening Delete from its definition file showed only the filename and did not explain that the schedule would disappear from Schedule; the confirmation was canceled, so no schedule data was deleted. The local change in `Prototype.tsx` explains that moving the definition to Trash removes it from Schedule until restored and that run history/notifications remain separately stored. A Playwright regression covers an enabled definition and cancels the delete.

On exact local build `b8a7e77bba9539e3` (166 verified shell assets; main bundle `index-DVv_Rp-j.js`), the Schedule/Memory/Toast suite passed 27/27, `npm run check` passed, and `npm run build:app` completed. The full `npm run test:quality` workflow was not rerun on this exact candidate. It has not been deployed. The previously published debug Site v383 remains on `dd4af0ed569fa915`.

Muse's Audit 18 follow-up confirms that the precise source-free failed prompt and its per-run Activity/answer candidate are unavailable. The reported no-note France-capital failures (0/3), success with a matching Memory note, greeting failures and arithmetic failures remain valuable observations but cannot be mapped to one exact route/request. No weakening of evidence validation was made based only on that incomplete record. General release remains DO-NOT-SHIP.
### Debug deployment · Site v384 · 2026-11-22 JST · build `b492f04c696e4119`

At the user's prior request for a Muse debugging candidate, the exact local artifact `b492f04c696e4119` (168 verified assets) was staged and delivered. Site source commit `39c0d75a52545018bb6872fcd95d33c564387a90` was pushed to the separate Site source repository `main`; product GitHub repository `Unjuno/babelshelf` was not pushed or merged. The Site archive SHA-256 is `1d31700fb2d04794b2b80c10d447eb6dbc400c12d0407b207154c61116feba1b` (111,790,080 bytes; 208 files). Version 384 was saved as `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_fc1f2a48241c8191994e91b25560bd08` and production deployment `appgdep_6b01f1eec3708191ad36b7f7f33354c1` succeeded. `get_site` confirms latest version 384 and custom live URL `https://babelshelf.com`; direct GET of `/build.json` confirms build `b492f04c696e4119`, 168 assets and main bundle `index-OAqy6WQA.js`.

Site audience remains public, as before. This is a debug candidate for Muse, not a general release. Real-model schedule correctness, Decision execution/return to Text, the live long-generation timeout, Muse-specific Restore/Feedback failure reproduction, Q4 acquisition in constrained profiles and physical iPhone acceptance remain open. No product-source push/merge was made.
