# Public Site v429 — A114 PWA debug candidate (2026-12-06 JST)

Product main `25e25aa1b1c718f0983eb8e902ed9d4da64c53ce` includes PR #333/A114, which shares the 97M/311M embedding workers, cleans up aborted model loads, and rejects unknown model IDs. Post-merge main quality workflow [47635911623](https://github.com/Unjuno/babelshelf/actions/runs/47635911623) passed all 20 stages. Product build `37c8e49d6dff0939` contains 173 verified assets; entry `index-D1XYdbwJ.js` is 265,921 bytes with SHA-256 `0b977c4bd77c95b9b26900ece22f61f29ed4ee4b4529e528b8f6a91933e1477a`.

Site source commit `a285657ee4fa8c2c1246e53c2b1f309388a33227`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_78ec0ad6e7888191978ef55ee07e90d8`; deployment `appgdep_6b1535e0eef48191add5f686926dc037` succeeded at [https://babelshelf.com](https://babelshelf.com). The Site audience remained public. Local tar SHA-256 `1C1BF37A8C042CF6A9B4E350C0E997743581261914300A801B3D22D8827F3C96` (232 tar entries; 119,787,520 bytes); Sites reported 223 uploaded files and stored content hash `sha256:4263e3befa0044d3500fc4c5c9fefafbd28bffacf750d816e01e8d9f9ff9691d`. Local delivery checks passed before publication. No-cache public checks found build `37c8e49d6dff0939`, 173 assets, `/sw.js` HTTP 200, and entry `/assets/index-D1XYdbwJ.js` HTTP 200 with the manifest size/hash. An Edge browser tab loaded the welcome/onboarding UI; no model preparation or inference was performed in that tab.

This remains a public debug candidate, not a general release. The last real Q4 local-origin generation was on v428 and is not post-A114 evidence. Muse's exact Decision/custom-tool path, backup/feedback profile failures, public-origin model retention, effective-quota first acquisition, broad semantic/retrieval and schedule behavior, long-generation outcome and physical-device PWA acceptance remain open.

# Public Site v425 — D1 Q4 Decision loader debug candidate (2026-11-28 JST)

Product PR [#179](https://github.com/Unjuno/babelshelf/pull/179) merged as main commit `5f75ee99c1b656fa32c766a1b248e7f869f5f8b1`; product commit `a6040b2c`. Exact-head workflow [46050970471](https://github.com/Unjuno/babelshelf/actions/runs/46050970471) and post-merge main workflow [46052812930](https://github.com/Unjuno/babelshelf/actions/runs/46052812930) passed all 20 quality stages. Product build `896f26aa9f05c915` has 170 verified assets and entry `index-D0E4KyjK.js` (265,834 bytes; SHA-256 `2fb0017ecb61e4621c2e490b7559822a20c18b86de4dffdd202183b162cf043a`).

Site source commit `2bbd67b6a20df10e2690cc4c71b8a2d9285efca0`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_8a956587a80c81918eaaa4f9d6a0f50e`; deployment `appgdep_6b09d6afb8ac819194935db1a0847400` succeeded to [https://babelshelf.com](https://babelshelf.com). Archive SHA-256 `1592c32904a4a6abc6ed7362d0946c4fe76b42e01007ecfc7851853cbf0cc61d` (210 files, 120,033,280 bytes). No-cache public checks found build `896f26aa9f05c915`, 170 assets, `/sw.js` HTTP 200, and entry `/assets/index-D0E4KyjK.js` HTTP 200 with 265,834 bytes and matching SHA-256.

The candidate parses the external-data location declared by the official D1 Omni Q4 graph and accepts its Q4 filenames through content-hash verification. A pinned real graph/weights import, real ONNX Runtime JSEP/WASM Decision session and statement classification passed in isolated Chromium. This does not verify Muse's exact audited model hash, integrated Decision→tool→answer/save, or any physical device. General release remains DO-NOT-SHIP because Audit 20 P0s remain open. Local full-quality WebKit failures passed isolated reruns; exact-head and main CI passed.

# Public Site v424 — stalled-generation feedback (2026-11-28 JST)

Product PR [#177](https://github.com/Unjuno/babelshelf/pull/177) merged to
`main` as `97cbfebc50d6e7c1ede270cf3bf7d8a65c264cd8`. Exact-head GitHub quality
run [46032457905](https://github.com/Unjuno/babelshelf/actions/runs/46032457905)
and post-merge main run
[46034816419](https://github.com/Unjuno/babelshelf/actions/runs/46034816419)
passed all 20 stages. Product build `07645f7087323ce1` contains 170 verified
assets; entry `index-DW0AACoE.js` is 265,834 bytes with SHA-256
`cf2c28f685f75ec644db349a182c6971c0c682373c5e9b055f65432ae8899ebd`.

The product maps the isolated client's no-progress timeout to a readable stalled
state and retains an emitted ordinary-prose preview as `Partial · not verified`.
The timeout path is regression-tested; this does not establish Muse's routed Q4
or no-preview behavior. It remains a debugging build, and general release is
DO-NOT-SHIP.

Site source commit `00623da647d61b1b9850a0490167d28132f84711` contains the
release manifest for the exact main commit/build. Sites saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_3b1144fec5948191bb83dae8c032e6a9`
(v424) and deployed it successfully as
`appgdep_6b09b606009c819192c166aa2eaf81bb`. Existing public audience and custom
domain `https://babelshelf.com/` were retained. The Site archive SHA-256 is
`2635bf0a1e634fae25e7e1bdab0cf5469a33035be33b8b194e341b3319c477a9` (209
files; 119,050,240 bytes).

No-cache requests to the custom domain `/`, `/build.json`, `/sw.js` and the
entry returned HTTP 200. The manifest reported build `07645f7087323ce1` and 170
assets. Public entry size/hash matched the local manifest. Local delivery
checks verified exact decompressed ONNX WASM bytes for gzip/identity, offline
shell transport, mutable shell cache policy and POST rejection. No real model
inference or physical-device acceptance was run for this deployment. Remaining
P0 release gates are tracked in `REMAINING-GATES.md`.

# Debug Site v421 — Memory semantic-scope correction (2026-11-27 JST)

Product PR #165 merged to `main` as
`580415048e5cf725f32b2026f33c3806c2d72f48`. Exact-head full GitHub quality
run [45948808500](https://github.com/Unjuno/babelshelf/actions/runs/45948808500)
and post-merge main run
[45950681824](https://github.com/Unjuno/babelshelf/actions/runs/45950681824)
passed. App build `773647acc07b502d` contains 170 verified assets and entry
`index-BcFSI7F6.js`. Site source commit
`b40c07c2a49f33bae4fc583f7fb7dff8376ff341` records the product commit/build;
saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_13b1094953bc8191a60897ce052beb7c`
(v421) deployed successfully as
`appgdep_6b0920d84ab48191a298e6fe2774d291`. The existing public audience and
`https://babelshelf.com/` were preserved.

The correction prevents semantic Memory candidates from being filtered out
unless they also lexically match the query; semantic results are restricted by
Memory location and exact lexical matches remain available. Site delivery
checks passed exact ONNX WASM gzip/identity bytes, POST method handling,
offline-shell transport and mutable shell cache policy. Public `/build.json`
returned build `773647acc07b502d` and 170 entries; the declared 265,834-byte
entry bundle SHA-256 matched the public response. No real embedding UI replay,
integrated Decision/tool chat, Muse-profile restore/Repair path, or physical
device test was performed. This is a public debugging candidate; general
release remains DO-NOT-SHIP.

# Public Site v351 — chat, local database and schedule recovery (2026-11-12 JST)

Product PR #60 merged to `main` as
`222e9af263216004292465166f689d5e4ebe0c81`. The exact PR candidate passed
GitHub quality workflow
[43211141048](https://github.com/Unjuno/babelshelf/actions/runs/43211141048);
the post-merge main workflow
[43212839012](https://github.com/Unjuno/babelshelf/actions/runs/43212839012)
also passed. App build `5e56fbffe17d2bfc` contains 167 verified assets.
Site source commit `403be964aa379e14043f51e2e6fed6cef6faf017` records the
product commit and build. Saved Site version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_857ec8e7215c81919ca68c1f72891c06`
(v351) deployed successfully as
`appgdep_6af5aa0c8d2c81919b11daafaf439763`. The existing public audience
and `https://babelshelf.com/` were preserved. The archive was 108,206,080
bytes /181 files with SHA-256
`fc2aaa6ff5731e42b86011da0603b79996c92cc8224016e7620609424e90e646`.

Delivery checks passed ONNX WASM gzip/identity byte equivalence, offline-shell
transport bytes and headers, mutable shell cache policy and method handling.
The public `/build.json` returned HTTP 200 with build `5e56fbffe17d2bfc` and
167 file entries. The local Windows Installed PWA test could not start its
Playwright Chromium process, but both complete GitHub quality workflows passed
that acceptance stage. No model/runtime was downloaded or run, and no user
browser data was cleared. This verifies the public build and CI acceptance,
not physical-phone behavior or actual model quality.

# Public Site v350 — model-load status feedback (2026-11-11 JST)

Product PR #54 merged to `main` as
`07dd29817963d3b445438bd66a11ec316ffe9ffa`; full GitHub quality workflow
[42987533321](https://github.com/Unjuno/babelshelf/actions/runs/42987533321)
passed. App build `f67c08d029cd7b0f` contains 167 verified assets. Site source
commit `c766900a53625a77c07f89f68503912cdf838313` records the product commit
and build. Saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_cfefeedb6f2481919ff215cae65cbf1f`
deployed successfully as `appgdep_6af42c3c574881918f223c500f938771`. The
public audience and `https://babelshelf.com/` were preserved. The archive was
110,499,840 bytes /207 files with SHA-256
`2b8f2d3320af7ff71a75dbbccabf47fa086102093d9b8e0b288e6e5ca437786c`.

Delivery checks passed ONNX WASM gzip/identity byte equivalence, offline-shell
transport bytes and headers, mutable shell cache policy and method handling.
The public `/build.json` returned HTTP 200 with build `f67c08d029cd7b0f` and
167 file entries. In the existing sidebar browser, the Update action completed
and connection mode was returned to Offline. This verifies public delivery
and the browser update path, not a separately read active worker ID, actual
model inference, phone compatibility or sustained loading. No model/runtime
was downloaded or run, and no app data was cleared.

# Public Site v349 — bound the local model-load wait (2026-11-11 JST)

Application source: `Unjuno/babelshelf` `main` at
`bbdecf78f42e34b8cff97689dfd4bdba38c22190` (PR #52). App build
`6f888cdfd547b9f3` contains 167 verified assets. The PR workflow
[42958990196](https://github.com/Unjuno/babelshelf/actions/runs/42958990196)
and post-merge main workflow
[42960411229](https://github.com/Unjuno/babelshelf/actions/runs/42960411229)
passed.

Site source commit `3f3fb71bbf8cccda843a9a05af4cad55dba83ebe`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_dfb4999d91488191af35107a3055b9da`
(v349); deployment `appgdep_6af421fc6348819190c9ab2143d279bf` succeeded. The
public audience and `https://babelshelf.com/` were retained. The archive
contained 207 files /110,499,840 bytes. Delivery checks verified compressed
and identity ONNX WASM bytes, offline-shell transport and shell cache policy.

The change reduces the default maximum text-model load wait from 30 to 10
minutes while retaining the 5-minute no-progress watchdog. Timeout stops the
worker and preserves prepared model assets. In the existing sidebar browser,
Developer reported active worker build `6f888cdfd547b9f3` and bundle
`index-BwvnQddk.js`; a no-cache public manifest request returned that build and
167 assets. The Online/Offline control remained Online because browser input
timed out during restoration; its final state was observed as Online. No model
was loaded or run and no app storage was cleared. This establishes release
delivery and current worker adoption on PC, not model-load completion, phone
compatibility or model inference.

# Public Site v348 — selectable local Search profiles (2026-11-11 JST)

Application source: `Unjuno/babelshelf` `main` at
`0c31cf0a0351282e21701f522da7729b3cc47cdc` (PR #50). App build
`47ab430e4c500b76`; the sidebar bundle was `index-B8dAQvmm.js`. GitHub's full
`Local PWA quality` workflow [42952224733](https://github.com/Unjuno/babelshelf/actions/runs/42952224733)
passed.

Site source was updated from the merged product source; saved Site version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_695d6cc0521081919aa23e38353511ff`
(v348); deployment `appgdep_6af3e3fdb3608191b4a18fc1f1b8e8a2` succeeded.
The public audience and `https://babelshelf.com/` were retained. The existing
Codex sidebar browser reported active worker build `47ab430e4c500b76` and the
Models settings showed keyword search, Granite Embedding 97M, and Granite
Embedding 311M. Connection mode was restored to Offline. The delivery archive
contained 209 files (111,052,800 unpacked bytes); its compressed archive was
37,369,886 bytes. Delivery checks verified identity/gzip ONNX WASM bytes,
offline-shell transport, and cache policy.

No 311M weights were downloaded or executed. This verifies deployment,
worker adoption, and option presentation only; it does not establish model
quality, runtime performance, or physical-device compatibility. User data,
credentials, and model weights are excluded from the Site package.

# Public Site v347 — remove unconnected Decision choice (2026-11-11 JST)

Application source: `Unjuno/babelshelf` `main` at
`32e3e52dd04c6d95e1ffdf23d86cdf1cf053d7f3` (PR #48). App build
`4e5ad43db1fd6622` contains 166 verified assets. GitHub quality runs
[42942063032](https://github.com/Unjuno/babelshelf/actions/runs/42942063032)
and [42943286139](https://github.com/Unjuno/babelshelf/actions/runs/42943286139)
passed. Focused model/settings checks passed 111/111; the full local quality
workflow passed before merge.

Site source commit `1c406adf20ee37390feceb0a1e9ff20ad7b84171`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f0de937ca60481919c389a92f1b4c311`
(v347); deployment `appgdep_6af3d0caf0c0819180924945bb40ad3f` succeeded at
`https://babelshelf.com`. Archive hash `sha256:4606876460b775840418438f2076edea88a7c86129f53cd86e376388734e0bd5`
(111,011,840 bytes /205 files). The existing sidebar tab was refreshed and
rendered the app; the public manifest returned the matching build hash and
166 assets. No model weights or user data are in the package. This verifies
shell delivery, not phone inference or model fit.

The unsupported D1 3B decision option was removed, schema-7 preferences now
clear that invalid selection in memory, and the service-worker policy accepts
schema 7. LFM3 IQ3_M remains available as a catalog choice but was not run in
this release. Site audience remains public.

# Public Site v345 — deploy merged JSON planner web search (2026-11-11 JST)

Application source: `Unjuno/babelshelf` `main` at
`53c832ca54f294ac6d71505683909c88492c399e`; PR #44 enabled explicitly
configured `web.search` for the JSON planner. Its exact candidate and merged
main revision both passed the full local-quality workflow. App build
`3abccd8a21db2a9e` contains 166 assets.
Site source commit `46a1b91afbc6762cd2ececfd0835d78d911a847b`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_174dce1b23b48191abae5049613ee17f`
(v345); deployment `appgdep_6af3b08e3fdc8191b4aaf09ee332859c` succeeded at
`https://babelshelf.com`.

The public build manifest returned build `3abccd8a21db2a9e` and 166 assets.
The existing sidebar PWA adopted worker `3abccd8a21db2a9e` / bundle
`index-so1TIJvZ.js`; connection mode was restored to Offline. This verifies
delivery and worker adoption only. No model was downloaded or loaded, and the
live Web Search workflow was not exercised. Web citations remain scoped to the
current answer; they are not persisted as knowledge records.

# Public Site v344 — merge planner fallback and validate offline LFM3 Q4 (2026-11-11 JST)

Application source: `Unjuno/babelshelf` `main` at
`597bfd3d0bc746267ef0950cf51eb4c7648a0c9c`; PR #42's exact candidate passed
full Local PWA quality workflow [42916481371](https://github.com/Unjuno/babelshelf/actions/runs/42916481371).
App build `0af7a307c3ec79d6` contains 166 verified assets. Site source commit
`0e97c7dc7634f1cc65de59ebb0c6028dd63b850f`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_540153e2703481918247a9b8ef882096`
(v344); deployment succeeded at `https://babelshelf.com`.

The existing sidebar PWA applied the new build: Developer reported active
worker `0af7a307c3ec79d6` / bundle `index-CgcxseBR.js`. Settings → Models
showed LFM3 IQ3_M 3-bit (869 MB), Q8_0 and Bonsai 4B/9B as catalog candidates.
The text model and runtime remained not prepared; no weights were downloaded
or loaded in the public browser. Connection mode was restored to Offline.

An isolated Windows Chrome 157 PC run imported the pinned local LFM3 QAD Q4_0
GGUF and verified one cold offline restart, exact cited answer, reviewed save,
and multi-step Memory search/read/answer. The bounded 8K-context performance
sample reported 12,894 ms load and 11.37 generated tokens/s overall (runtime
decode 13.44 tokens/s, 84 output tokens); runtime reported 25/25 GPU layers.
These are one-run PC results only, not sustained performance or iPhone/Android
compatibility. Archive SHA-256 is
`afdebabd554f5decaa7ab79d4a5579c0966bd08e9d131029da01475256ceff83`
(111,011,840 bytes /205 files). User knowledge, backups, credentials and model
weights are excluded.

# Public Site v341 — include Search in selected model-set preparation (2026-11-11 JST)

Product source: `Unjuno/babelshelf` `main` at
`0e2be9077f805c173db6db0009f345a69353cd2c`; PR #39 passed the exact-candidate
Local PWA quality workflow [42875405317](https://github.com/Unjuno/babelshelf/actions/runs/42875405317)
before merge. Product app build `22b6ac0a34f1dcea` contains 166 verified
assets. Site source commit `4017cf02571b115bdc0be54e6abc4ae771af2c0f`; saved
version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f251d1149acc819188df61c46bad8ae8`
(v341); production deployment `appgdep_6af36796f6808191968d5557fe790614`
succeeded. The public Site remains at `https://babelshelf.com`.

The existing sidebar PWA applied the deployment: Settings → Developer showed
active worker `22b6ac0a34f1dcea` / bundle `index-PNo-3Zm4.js`. Settings → Models
showed LFM3 Q4_0, community IQ3_M 3-bit, and Q8_0 candidates; Compact media,
Text + image + audio Q8, and Full local sets each identify Search. Selecting
Initial setup for the default text-only set summarized the model and runtime
together as 1,077.2 MB; Search remains optional in this set. The app was
returned to Offline. No model or runtime was downloaded or loaded, so this
confirms deployment and preparation-plan presentation, not model execution or
device performance.

The Site archive has SHA-256
`914cece22d8c25e6b9891adb353ea01d0b99f4ac5ae5b22bac217a0790b92958`
(110,970,880 bytes /205 files). Delivery checks verified exact ONNX WASM bytes
through gzip and identity responses, offline-shell transport, and mutable
shell cache policy. No user knowledge or model weights are included.

# Public Site v340 — deploy latest verified main (2026-11-11 JST)

Product source: `Unjuno/babelshelf` `main` at
`ac73f46b89605f17b21a00d66af4aba505c23cc6`; main-target Quality workflow
[42855494413](https://github.com/Unjuno/babelshelf/actions/runs/42855494413)
passed all gates on this exact commit. Product app build
`ed965b009644e4b0` contains 166 verified assets. Site source commit
`e6859cbaf2e70491730915bb9c8422ec6772c58f`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_49a88e4a46b88191ab6a922cce1dadb4`
(v340); production deployment
`appgdep_6af34c2390f0819191d912d12f346b16` succeeded. The Site remains public
at `https://babelshelf.com`. Live `/build.json` returned build
`ed965b009644e4b0` /166 assets. The existing sidebar browser showed the
LFM3 IQ3_M community model candidate (869 MB); current active Service Worker
adoption was not independently confirmed in that tab.

Delivery checks passed exact ONNX WASM bytes through gzip and identity
responses, offline-shell transport, and mutable-shell cache policy. The
archive content hash is
`sha256:9e499447056926463781bcbbe868273b7c522e73b7a70a2c4b830421ad5d3470`
(111,534,080 bytes /206 files). No model weights or user data were included.
No model was downloaded, loaded, or run; this release does not establish
iPhone/Android model compatibility or performance.

# Public Site v339 — expose model catalogs and Vision imports (2026-11-11 JST)

Product source: `Unjuno/babelshelf` `main` at
`f50ebc6b4b4f35fb5caf8420ecfa830d0e62e758`; PR #34 and post-merge Quality
workflow [42837307748](https://github.com/Unjuno/babelshelf/actions/runs/42837307748)
passed. App build `1ff8951205bf764d` contains 166 verified assets. Site source
commit `b3386f27a6f9c501645f94f23fc0ae1c6046fa9d`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_14c55349c32c8191bcadeb34505ef5be`
(v339); deployment succeeded. The Site remains public at
`https://babelshelf.com`.

In the existing sidebar PWA, the explicit Update action applied the new build
and Offline mode was restored. The model catalog exposed LFM3 IQ3_M as a
selectable 3-bit community candidate (869 MB), alongside LFM3 QAD Q4_0 and
Q8_0. No model or runtime was downloaded or loaded. This verifies deployment
and catalog visibility, not model generation, GPU use, iPhone fit, or
performance.

# Public Site v336 — merge Activity privacy and receipt fixes (2026-11-10 JST)

Product source: `Unjuno/babelshelf` `main` at
`d4bdbee8dd882ca9c4fb789bcffb26b40c140cc2`; PR #31 and full Quality workflow
[42805551555](https://github.com/Unjuno/babelshelf/actions/runs/42805551555)
passed. Product build `1effe00c90b651b8` contains 166 verified assets. Site
source commit `1ff995b00cb80c2eec00e27768c28994fc4aa58b`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_b676ee7c38c4819198b48de5a518418c`
(v336); deployment `appgdep_6af301a43fcc8191b926e4210d1cc169` succeeded.
The Site remains public at `https://babelshelf.com`. Saved archive content hash
is `sha256:814392ef51d84f4298234b1452cfcbaaed4e6590a480880bb0ef6a5989a13bdc`
(110,970,880 bytes /205 files).

Current repository `main` is `b748a7ff` after documentation/CI PR #32. That
merge changed no product code, so the v336 app bundle remains the same product
source state; no redeployment was needed.

Site staging retained current and previous app-build assets and pruned 27 older
hashed assets. Delivery checks passed exact ONNX WASM bytes over gzip and
identity responses, offline-shell transport, mutable-shell caching and HTTP
method handling. In the existing sidebar PWA, the old bundle initially remained
active; switching Online and using Update applied `index-DMIP4Ijk.js`. The app
was returned to Offline. No model was added, downloaded, prepared or run. This
verifies public delivery and code adoption, not iPhone model compatibility or
performance.

# Public Site v335 — clarify LFM3 IQ3_M quantization (2026-11-10 JST)

Product source: `Unjuno/babelshelf` `main` at
`33b713a09e31f09be7af14e6dec88e9df835ced8`; PR #29 and full quality workflow
[42786193013](https://github.com/Unjuno/babelshelf/actions/runs/42786193013)
passed. App build `eab907c5290f44b8` contains 166 verified assets. Site source
commit `aa79f9c932a138e56861604e8a26eda79f50f57e`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_2dbbcbb608f08191b877c6960882dc3c`
(v335); production deployment `appgdep_6af2dff26b2c81918beb8242f81084b5`
succeeded. Public audience retained at `https://babelshelf.com`.

The Site host returned build `eab907c5290f44b8` /166 assets. In the existing
Codex sidebar browser, the PWA first showed the previous worker; its Update
action then applied worker `eab907c5290f44b8` and bundle
`index-C1XD0SK5.js`. Settings → Models showed the selectable LFM3 1.7B IQ3_M
community entry as 869 MB, approximately 3.66 bits/weight, GPU preferred with
CPU fallback, and not tested on this device. Offline mode was restored.
No model was added, downloaded, loaded or run. This confirms release delivery
and catalog visibility, not iPhone model compatibility or performance.

The local archive content hash is
`sha256:a205ea9addbd572099fde18bd720c673039f9b16574409c8e5a77b8ba1ce96d0`
(207 files). Staging retained current and previous app builds; delivery checks
passed exact compressed/identity ONNX WASM bytes, offline shell transport and
mutable-shell cache policy.

# Public Site v333 — include Search assets in model-set capacity (2026-11-10 JST)

Product source: `Unjuno/babelshelf` `main` at
`1eec2f9ef78e02936ec6c8d2417b4b2b396a465f`; app build
`e36a284460869a61` /166 verified assets. Site source commit
`5023231902fe813aecd90070832c39be046e56d6`; saved Site version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_43738ebd0e508191b8e9714e5b5224c2`
(v333); deployment `appgdep_6af2c477ac18819182403e2b71b71b45` succeeded.
The Site remains public at `https://babelshelf.com`. Both the custom domain
and Site hostname return build `e36a284460869a61` /166 assets. The local
archive SHA-256 is
`b0dcf52a0cc775a452831b3b4b527d47812ba2a584b1eceb799183e2abb1b9aa`
(110,960,640 uncompressed bytes /205 files); the saved Site content hash is
`sha256:6815f27be6f9b5227522b0d279450c73ac106b0a05e28b57f88a5eeb014877b5`.

PR #26 corrects model-set storage estimates by adding the selected local Search
model package and rejecting unregistered Search model IDs. Its size regression
passed locally (14/14 model-set tests), as did the prototype suite (1,942),
`npm run check`, TypeScript, app build, app acceptance (9/9), and settings UI
acceptance (23/23). Clean-checkout CI passed before merge in workflow
[42769292331](https://github.com/Unjuno/babelshelf/actions/runs/42769292331)
and after merge in [42772375064](https://github.com/Unjuno/babelshelf/actions/runs/42772375064).

Site packaging retained current and previous app-version assets and pruned 25
older unused assets. Verification confirmed the exact pinned ONNX WASM bytes
through identity and gzip delivery (SHA-256
`49871f5a4409519797e127440868a6d1923339d9185907f301a5b2a1d90af082`), plus
the offline shell transport and no-store response headers. The sidebar PWA
refreshed to the active v333 worker and was returned to Offline. This is a PC
sidebar update/offline-toggle check only. No model/runtime was downloaded or
prepared; iOS cold-offline, model-generation, and physical-device behavior
remain unverified. No model weights or user data are part of the Site archive.

# Public Site v332 — skip query inference for empty semantic index (2026-11-10 JST)

Product source: `Unjuno/babelshelf` `main` at
`39e96129b362c1a65a1400ec9f0657c5350c3b98`; app build
`00aeca0a0b576e46` /166 verified assets. Site source commit
`06de74b6f0f574be17a837f22b724602c12a7c1d`; saved Site version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_4919a17768808191ac3fa86da81f8de7`
(v332); deployment `appgdep_6af2a098b528819189b2090583a0dc38` succeeded.
The Site remains public at `https://babelshelf.com`. Both the custom domain
and Site hostname return build `00aeca0a0b576e46` /166 assets. The archive
SHA-256 is `054bee23021fadd1e67cba3da9076800d106a35f1ed9ea4af16529a5549bf890`
(110,981,120 bytes /206 files).

This app source contains PR #19's fix to skip semantic embedding inference
when the local derived index is empty. The product shell build and acceptance
passed (`npm run test:app`, 9/9). Site delivery verification confirmed exact
WASM bytes through gzip and identity responses, the offline-shell transport,
and no-store shell headers. Only verified app-shell assets were packaged; no
model weights or user data are included. This does not establish indexed
canonical Memory search, answer/citation quality, offline cold model load, or
phone model compatibility.

# Public Site v322 — visible LFM3 context guidance (2026-11-05 JST)

Product source: `codex/ui-design-handoff` at
`be9c8eb32e77bdc9489678575ad901554002bda1`; app build
`038691e668978b4e` /163 verified assets. Site source commit
`11f52f49133bfa3f13a5606e03f44d3526fb7623`; saved Site version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_0cb7f3714a5881918f761a9a440649f5`
(v322); deployment `appgdep_6aeb6e58306481919ebce4cd49f9ac36` succeeded.
The Site remains public at `https://babelshelf.com`. The live build manifest
returns `038691e668978b4e` /163 assets. Archive SHA-256 is
`cbf219bf98b49ba366fd9281b0fca4161070c13765d327a8e78b33ebdf734287`
(110,438,400 bytes).

Model settings now keep a high-memory LFM3 context warning visible above the
collapsed options, with an explicit `Use 16K` action. It does not silently
change a stored context choice. The settings UI acceptance suite passed 13
tests, the production shell acceptance passed 9 tests, and `npm run check`
passed. The existing public sidebar tab was refreshed and retained its saved
conversation. The supplied iPhone report was from build `bae57d2542fed742`,
before v321; this release does not claim iPhone model-load validation.

On 2026-11-05, the existing public PWA was confirmed Offline and still showed
the pre-IQ3_M model catalog. Switching Online and using its Update action
refreshed the client to v322; Models → Browse text models then showed
`LFM3 · 1.7B · IQ3_M · Community · 869 MB`. The chat history and selected
QAD Q4_0 model remained unchanged, and the app was returned to Offline. This
is a PC sidebar UI/update check only; no model was selected, downloaded, or
run, and it does not establish iPhone model compatibility.

# Public Site v321 — selectable model candidates and LFM3 IQ3_M (2026-11-05 JST)

Product source: `codex/ui-design-handoff` at
`1bf47af1cce68e60f1990d6acda32d093e20c4f8`; app build
`3c9fc57aca4e8553` /163 verified assets. Site source commit
`ea4711aa38043c1e5cfea36ada19c6585543765b`; saved Site version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_fc07dfc262f08191bd7ca1eb99bc754f`
(v321); deployment `appgdep_6aeb6a2145288191a61c3df1a6987651` succeeded.
The Site remains public at `https://babelshelf.com`. The exact deployed build
manifest returns `3c9fc57aca4e8553` /163 assets. Archive SHA-256 is
`7654e435f25b0cf00a18bc4a06eaab10727f4d9c0ba8533c8e6134ca67b2c2d7`
(113,233,920 bytes /208 files).

This release contains the model-picker fixes, selectable LFM3 IQ3_M preset,
and clearer supported model roles. Local model-discovery and UI acceptance
passed; clean-checkout CI job [126729482515](https://github.com/Unjuno/babelshelf/actions/runs/41874319143/job/126729482515)
passed. The existing Codex sidebar tab loaded the updated public application;
the model settings page showed LFM3 1.7B, Decision, Speech to text, Image text,
and Image understanding sections. No model weights, knowledge, backups, or
browser data were part of the Site archive.

# Public Site v315 — deployment observed before source reconciliation (2026-11-04 JST)

The Sites project reports version 315 deployed successfully to the existing
public URL. The deployed archive is 84,633,600 bytes /196 files with recorded
source SHA `f7688865dfa6d828ac24a220da88efa5d754dcf0`; the live
`https://babelshelf.com/build.json` currently returns app build
`2f47f2bc1bca02d3` /165 assets. The deployment status is `succeeded`, and the
site remains public. The recorded source SHA is not present in this GitHub
repository (`gh api repos/Unjuno/babelshelf/commits/f7688865dfa6d828ac24a220da88efa5d754dcf0`
returned HTTP 422), so this observation does not establish which repository
tree produced the live build. No deployment was performed in this verification.
Reconcile the source provenance before publishing another build; do not replace
the live v315 with a different artifact based on asset count alone.

Read-only artifact follow-up: manifest entry `./assets/Prototype-D1ijNXYd.js`
declares 733,285 bytes and SHA-256
`fe99385b0b5e61fac25f051a06f3ad4f0b47e1f37b513b2fe4f4d75fc1fe387d`. Fetching
that exact URL returned text whose SHA-256 matched and included the maximum
runtime-preparation deadline, idle timeout, visibility-resume deadline check,
and `runtime-timeout` diagnostic. This establishes code presence in the live
artifact; it does not prove the iPhone execution behavior or source-tree identity.

# Public Site v311 — bounded inference-runtime preparation (2026-11-04 JST)

Product source commit `d581f5f664288822e3e091c9c1878b85c3139885`; product
build `871ece8c087af8f9` /165 verified app assets. Site source commit
`57e02ae4b56b6b3c791d10e6f086399843a05fc9`; saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_ed9a1d3a95bc8191b287ce3da2f2f2a4`
(v311); deployment `appgdep_6aea2966c0788191b9bcd2fa44dd5122` succeeded and
retained public access. Delivery verification passed. Both
`https://babelshelf.com/build.json` and
`https://babelshelf-device-check.unjuno.chatgpt.site/build.json` returned
`871ece8c087af8f9`. The application adds absolute runtime-preparation
deadlines and avoids reacquisition after timeout or generic failure. CI
[41692622706](https://github.com/Unjuno/babelshelf/actions/runs/41692622706)
passed all stages. This deployment does not prove iPhone runtime or model
execution; see [REMAINING-GATES.md](REMAINING-GATES.md).

# Public Site v310 — publish current diagnostic UX and generation-budget wording (2026-11-04 JST)

Product source commit `c77dfd5697e72a0ce0c11b46d6b7120fb72d4dae`; product build `4eafc309b4e5a18e` /165 verified app assets. Site source commit `f530f0e3779fa205bb30999a9fe670bee05430d7`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_8f9e562caccc819190a4709bf123d032` (v310); deployment `appgdep_6aea2394f4308191b54b88ad556cef0b` succeeded at the public Site, preserving the public audience. Delivery verification passed exact compressed/identity WASM bytes, method checks, and offline-shell transport. Both `https://babelshelf.com/build.json` and the Site hostname return build `4eafc309b4e5a18e` /165 assets. The UI labels the Send budget `Text generation time` to distinguish generation from model loading, Decision work and tools.

The supplied iPhone report predates the newer safe runtime failure category and read/download counters. It failed before model asset preparation or inference; v310 enables a future installed-PWA run to provide more diagnostic detail but does not establish the cause or LFM3 compatibility. Clean-checkout CI [41689016571](https://github.com/Unjuno/babelshelf/actions/runs/41689016571) passed all stages. No model weights, knowledge, backups, or browser data were included.

# Public Site v309 — retain runtime read progress in device reports (2026-11-04 JST)

Product code source `69813fb0a42377e907794f5b02097f7fdca2b28b`; product build `b483c588fa337fcb` /165 verified app assets. Site source commit `95ad7f7c4252bf94f48c7e647421197ac8e04c6a`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f6498571b5688191946b472912511d4f` (v309); deployment `appgdep_6aea1e0cc59c8191a73f36d861251422` succeeded at `https://babelshelf.com/`, preserving its public audience. The archive contains the staged product bundle and required current/previous PWA assets; staging retained current and previous builds and pruned 26 obsolete assets. Delivery verification passed the exact compressed/identity WASM responses, method checks and offline-shell transport. Live `https://babelshelf.com/build.json` returns build `b483c588fa337fcb`.

The app-repository change retains bounded runtime bytes read in the Developer report, separately from downloaded bytes, so a later iPhone failure can show whether runtime stream progress occurred. CI [41685474836](https://github.com/Unjuno/babelshelf/actions/runs/41685474836) passed all stages. This release does not diagnose the earlier generic iPhone `Error`: that Safari-tab run had no model assets and stopped before asset preparation, model load or generation. An installed Home Screen rerun is still required for that evidence. No model was downloaded or executed for this publication.

# Public v308 — expanded response allowance and validated harness restore (2026-11-03 JST)

Product code source `719a40ac77af3fac1a48052d579db65e5760c9ed`; build `48777327b2d5c402` /165 verified assets. The subsequent app-repository commit `e0aad94` records verification only and contains no product-code changes. Site source `a88cd6305b65aeb6b37c406a0ace1763cfcf38ed`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_22fdcfd5dfa48191a38bdad4c28effe1` (v308); deployment `appgdep_6ae9e6b7f72c8191aae6b3e60e0d69ec` succeeded at `https://babelshelf.com/`, with public audience retained. Archive SHA-256 `4f389794682b7b55f2f5ebf9d7e5bffcf1b05e5bbb70cdba05c2ef9b2a28785e`, 84,684,800 bytes /197 files. Delivery adapter verification passed compressed/identity ONNX WASM bytes, method handling and offline-shell transport. Live `build.json` returned `48777327b2d5c402` /165 files. Existing sidebar tab discovery succeeded, but direct Codex UI tab control returned `browser.user is unavailable`; visual adoption/update in that tab was not verified. No model was downloaded or run; no physical-device or real-model answer-length claim is made. The generated archive is retained at `outputs/babelshelf-public-v304.tar`.

# Public v303 — complete model preparation and performance cycle (2026-11-03 JST)

App source `83f9c3908a5c612af4474a4dacf94e0c57454e7c`; product build `3202fe6b94704f2c` /165 verified assets. Site source `829921666abbb8051ced09d537b7642d7ec0d6f5`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_3f4a353186f881918bd3888e7bb51afa`; deployment `appgdep_6ae92fee4dec81918796bc89b01905b3` succeeded and retained the public audience at `https://babelshelf.com/`. Archive SHA-256 `ba745eacb37fc0f8fcd3676de4ffcf2b9e4be39a0fdf39eaf25f747356b28690`, 82,268,160 bytes /171 files. Site delivery verification passed exact current and previous PWA shell retention, compressed/identity WASM responses and offline-shell transport. Live `build.json` returned `3202fe6b94704f2c` /165 files; the Developer diagnostics chunks returned HTTP 200 and matched their manifest SHA-256 hashes. This supersedes v302 after its CI caught cumulative stream-byte overcount; the incremental byte-counter correction is in this version. No model was downloaded or run during publication; live model performance and physical-device behavior remain unverified. Clean-checkout GitHub Actions [41555914747](https://github.com/Unjuno/babelshelf/actions/runs/41555914747) passed all stages in 11m16s on documentation commit `acfafd0` (including app correction `83f9c39`).

# Public v289 — generation budget and cancellation (2026-11-02 JST)

App86c2c2ce24c6e32fef91584fe16a33d588329bf7 passed full CI41335227459. Build2e32709bcc9aad04/index-__9IIVr2.js. Source400f5eb24853c303260304e110b3fd6b73bd08e5; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_1df7d7dc8f208191a87d3ef2588862c4; deployment appgdep_6ae7830c71cc8191bb4a1a9c5770399c succeeded2026-11-01T18:21:16.122429+00:00. Public audience preserved. ArchiveSHA25641ea9cacc540a87ef54f87bb76914300b29fb48f5994638b4422d39986d746b2;84449280bytes/193files. Delivery checks passed; reused stage/archive and pruned24obsolete assets. Sidebar Update adopted matching entry without storage reset; history retained and appOffline restored. No new live model run or speed measurement in this delivery check.

# Public v288 — context-scaled history (2026-11-02 JST)

App e2202f20d9c4ef792e469c40b63029161d8c8407 passed complete CI41333230189 in9m17s. Build546f0f1936500d52/index-DmgXQouA.js. Site source c3bbc42f9840f76284ac30eeba40d94273b4186e; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_2ce00a0751e8819196b5db94549ba169; deployment appgdep_6ae77d7ac5b08191ad34a40b12eb18d6 succeeded2026-11-01T17:57:29.018895+00:00. Public audience preserved. ArchiveSHA2566f62055cf477450648c65c66f091e2cc97b6b0e94a65e9ac26229481d78b9e51,84449280bytes/193files. Reused stage/archive,pruned24olderassets; delivery checks passed. Existing sidebar Update adopted exact entry, retained history, returned appOffline; only our stopped QA draft was cleared before update. No new model inference or speedup measurement in this delivery check.

# Public v287 — WebML prose preview bridge (2026-11-02 JST)
App6bf8fe9c834647f2e4102b15b5c374d69f93d64f; build4d72faea1076cff2; entry index-CmzM1_EI.js. Source da40f6aeb19f2261dcbeddb23756aeb8cc542aa8; version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_b2eb1e1bc50481919a0a199000f6688d; deployment appgdep_6ae7792120648191b761b0a59e4932e1 succeeded2026-11-01T17:38:56.750038+00:00. Public audience preserved. ArchiveSHA256 5acc2f5e9a3d6da1b971a3a366d644ab95ba09b0fb4b9e0f5153c72deee3cb6d,84449280bytes,193files. Delivery checks passed; reused staging/archive and pruned24obsolete assets. Sidebar adopted exact entry without storage reset and returned app Offline. Model replay and CI41332393009 tracked separately.

# Public v286 — consumer-aware dialogue recall (2026-11-02 JST)
App3ef90d2e4ecd69504404fae9bd6f454b279c6ca4; build a28f3f5459d4261e; entry index-B_V3pUXb.js. Source3daed1bf17c4ee6ed0872678a7e767f84f232b8e; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_4c9fb9626e1c8191811e9af8e7060104; deployment appgdep_6ae77668a8cc8191b1fa6a4bfa7a073f succeeded2026-11-01T17:27:19.700579+00:00. Public audience preserved at https://babelshelf.com/. Archive SHA256 ebf0555a4cae99f5444598a2d57f4f42a21e1ab7eddbcbee53c77fd91b0700ff,84449280bytes,193files. Reused staging/archive;24obsolete assets pruned; delivery checks passed. Existing sidebar adopted exact entry and returned app Offline without data deletion. Actual-model replay/CI recorded separately.

# Public v285 — complete summary rewrite reserve (2026-11-02 JST)
App e19482765b4abf7cbcd79c14a4923c36a9540828; build e225e08bb30685ab; entry index-DNCAi47s.js. Source 2c578be2c8e10afc7c644b08b4aa21b5bd4b6d34; saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_0bd0072558ec8191ba7e919422e578e0; deployment appgdep_6ae7738de2a8819190aa83115b593518 succeeded 2026-11-01T17:15:11.608250+00:00. Public audience unchanged at https://babelshelf.com/. Archive SHA256 d529d32ac43f14da047f773c7ebc5880b00dc5d15195f76b3a13d63bfe40b623,84449280 bytes,193 files. Reused current staging/archive;24 obsolete assets pruned. Delivery checks passed. Existing sidebar Update adopted exact entry; retained data and returned app Offline. Actual-model replay and CI41330331452 were still running at this publication observation; see TEST-RESULTS.txt for terminal evidence.

# Public v284 — summary-only compaction recovery (2026-11-02 JST)

Build `ff03e4651d043cfb`, entry `index-DH2DTzXl.js`, application `fe42c1bde7d9dc49b9d375bf8ed4303c191a2240`. Site source `eef85e78f915fc6e8d630b4e9525b369aaf2d3e4`; deployment `appgdep_6ae7709746cc81919ad466389e1a6507` succeeded. Public audience retained. Local prototype/product/build/delivery checks passed; CI41329161708 was still running at publication. Existing sidebar Update adopted the exact entry, retained dialogue, and returned Offline. Actual model evidence is recorded separately in TEST-RESULTS.txt. Previous entries are historical.

# Public v283 — prose streaming and generation budget (2026-11-02 JST)

Build `6eeb45f414830f1d`, entry `index-BokLdPEt.js`, application `ac1a6aec044b388425f3c64a164e6975407c1aee`. Site source `3b9ce8d43b5fde4981616a23260f08d69b95fc2b`; deployment `appgdep_6ae76dc917d08191bfc00590919da9ac` succeeded. Public audience retained. Local prototype1735/product8/build/delivery checks passed; CI41328153600 was still running at publication. Existing sidebar Update adopted the exact entry and retained dialogue/input-file v1 before the conversation-stream check. Actual model evidence is recorded separately in TEST-RESULTS.txt. Previous entries are historical.

# Public v282 — separate evidence and request (2026-11-02 JST)

Build `e9b502c70a25b449`, entry `index-BC_B3b6b.js`; complete CI41326118763 passed at `a1bd300ec2e603ae846c7b89700ff46447599808`. Site source `df28548e2e731bb2d69b1a8a3a28369c0951b8b7`; deployment `appgdep_6ae76a4ca9848191a71a613fb84dbeb3` succeeded. Public audience retained. The grounded prompt separates reference data from the final user request. Actual sidebar outcome is recorded in TEST-RESULTS.txt; publication alone does not establish improved model compliance. Previous entries are historical.

# Public v281 — WebML execution feedback compatibility (2026-11-02 JST)

Build `5f70fe584d1e43ae`, entry `index-Dx_IaVF3.js`; complete CI41324494187 passed at `ace89ed797ff76439708e372898214f78f7e7783`. Site source `c0702695c0ae14b89f4646afbe9d90cdca632433`; deployment `appgdep_6ae7657f5fa48191a97ef224c0ead68a` succeeded. Public audience retained. WebML now places plain application system blocks at the beginning consistently for count/generation; other engines retain late execution feedback. Actual sidebar outcome is recorded separately in TEST-RESULTS.txt. Previous entries are historical.

# Public v280 — model template compatibility (2026-11-02 JST)

Build `06ff65f17c5d3bd0`, entry `index-CGFW8Qsy.js`; complete CI41323093767 passed at app/test checkpoint `0f78a11`. Application code `8325f8a` combines consecutive leading system messages consistently for counting and generation and preserves the selected answer budget in protocol recovery. Site source `e6ee935948cb73efa0e6e8277c63756e09842a4c`; deployment `appgdep_6ae761919b9c8191a42e83fd9d997d57` succeeded. Public audience retained. Existing sidebar Update adopted the exact bundle and retained conversation/input-file v1; returned Offline. Actual model outcome is recorded separately in TEST-RESULTS.txt. Previous entries are historical.

# Public v279 — evidence packing and source freshness (2026-11-02 JST)

Build `9d9e744be5885155`, entry `index-BdGjcEBK.js`; app633a89b passed complete CI41321353608 in8m12s. Site source `541aaf743b65249f65c000778cd509169f11f55b`; deployment `appgdep_6ae75c8abf1081918182dfb0e83b9f98` succeeded. Public audience retained. Existing sidebar Update adopted the exact bundle, retained conversation and input-file v1, then returned Offline. This verifies delivery/adoption, not actual inference performance. Saved v278 was superseded before publication. Previous entries are historical.

# Public v277 — isolated Worker communication failure (2026-11-02 JST)

Build `fbd03eca57ef9cf3`, entry `index-DCzMAMR-.js`; app3c223e2 passed complete CI41319218387 in10m45s. Site source `5910c7cf199bc2892db197eaefcb8e4220b02382`; deployment `appgdep_6ae7577a437881918f1a546bf1d34af3` succeeded. Public audience retained. Existing sidebar Update adopted the exact bundle, retained conversation and input-file v1, then returned Offline. This checks delivery/adoption, not actual inference failure or device performance. Previous entries are historical.

# Public v276 — ONNX request tensor ownership (2026-11-02 JST)

Build `4815c523c6047863`, entry `index-BsG08iPS.js`; code f0841de passed complete CI41317933354. Site source `e23f532175a5552821b5086392746d5a3fc45b0d`; deployment `appgdep_6ae753dccad481919322e3a9d8ce07a6` succeeded. Public audience retained. Existing sidebar Update adopted the exact bundle, retained conversation and input-file state, then returned Offline. No new model inference, measured speedup or physical-device verification is claimed. Older sections are historical.

# Public v275 — live Decision residency (2026-11-01)

Build `d90b81baebc851b5`, entry `index-B8RbomAb.js`; code c552e6a passed complete CI41316702597. Site source `380b6c6aae8d1b3a5733f1ae426a3941cb1c79ba`; deployment `appgdep_6ae7500273c88191a4bf44bb3827b859` succeeded. Public audience retained. Existing sidebar Update adopted the exact bundle with dialogue and input-file state retained, then returned Offline. No real-model or physical-device speedup is established. Previous entries are historical.

# Public v274 — inference acquisition and evidence-read reuse (2026-11-01)

Build `aee507b9537b143e`, entry `index-qiMBeED6.js`; complete CI41315315703 passed at `c1e7d5155117408a22007d6355c619bb6b86abd5`. Site source `bd1bee0a1adab3b13be244251530e8d7fbd1498b`; deployment `appgdep_6ae74c41d02081919956393465699392` succeeded. Public audience preserved. Existing sidebar Update adopted the exact bundle, preserved conversation/input-file state and returned Offline. This verifies update adoption, not physical-device inference or a measured GPU speedup. Previous sections are historical.

# Public v273 — runtime ownership, native preview timing and saved-material scope (2026-11-01)

Build `5f0d165f57588d35`, entry `index-Bh-2D-TL.js`; verified code `b9a2e82` passed complete CI41312571454. Site source `159265271ad08a2a36be125bb7e433dff3270739`; deployment `appgdep_6ae745b9e03c8191a8236c9cb731d287` succeeded. Existing public audience retained. Sidebar Update adopted the exact bundle and returned Offline with previous conversation and model selection visible. This is publication/update verification, not new public model inference or physical-device acceptance. Full immutable version/archive details are in TEST-RESULTS.txt, “Public Site273 update adoption”. Older entries below are historical.

# Public v218 — foreground schedule fairness (2026-10-27)

App 39cfcc3 on codex/ui-design-handoff delivers build 21da013a02aed19e /135 verified assets, entry index-Bh8iTPOU.js. Site source 102f776e0bff68f785516cd1d0307d89b69f02e4; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_904792a162e8819194a4b33363caff5f, deployment appgdep_6adffc8ece5881918d7fd8fdce3174e8 succeeded 2026-10-27T01:21:36.189821+00:00. Native tar sha256:cdd0a996f335d8785e1e4ba41979e18bd9b83f22d84aa4a6cf19c74f5854e68e, 57210880 bytes/160 files. Public audience retained; v217 assets retained. Delivery gzip/identity, method and offline-shell checks passed.

Controlled PC browser fixtures reproduced a foreign-timezone task and a live occurrence owned by another tab each blocking a second overdue local task. Foreground polling now omits mismatched timezones and, after an atomic live-lease refusal, attempts the next candidate. The ownership claim, expired-lease interruption, user review, visibility and model-busy boundaries are retained. Chromium2/2 and Windows WebKit3/3 include the two starvation scenarios; prototype956/956, product6/6 and static/build pass. The test uses seeded local records and overdue missed outcomes, not model inference. Public sidebar Update adopted matching worker/page and returned Offline; no public schedule created. Physical iOS, live multi-device inference and background delivery remain unverified.

# Public v217 — schedule timezone transition safeguards (2026-10-27)

App fa26467 on codex/ui-design-handoff delivers build 586a5e2cf2a5b7d6 /135 verified assets, entry index-DPvEjN-E.js. Site source 3359a4479332ae4d9816ea14b7d7f3e16b4ce868; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_0d33b307d54c8191b3a7768523ef4263, deployment appgdep_6adffab6ec0c81918361fd080bebddb9 succeeded 2026-10-27T01:13:54.542416+00:00. Native tar sha256:43ade3aa4bc3c03bb4ee644faf745dd5612cbe74341f6e3e7dcea6f1076bcc2b, 57210880 bytes/160 files. Public audience retained; v216 assets retained. Delivery gzip/identity, method and offline-shell checks passed.

Controlled cross-zone tests reproduced Skip advancing a cursor in the wrong timezone and a completion doing the same after a timezone change during execution. Skip now rejects without changing the occurrence/run/notification; a recurring completed run retains its result and marks the schedule for review rather than recomputing in a different zone. One-off completion clears its cursor. A review-required schedule is also rejected by the canonical claim function even for manual calls. Focused Node16/16, prototype956/956, product6/6, static/build; PC Chromium and Windows WebKit simulated skip flow each pass. Tests include successful completion and explicit review recovery. Public sidebar normal Update adopted matching worker/page and restored Offline; no public task or run was created. Physical iOS, real timezone change during model generation, and closed-app execution are unverified.

# Public v216 — custom recurrence after daylight-saving gaps (2026-10-27)

App ecfe4fb on codex/ui-design-handoff delivers build 26ed8086c2d4d7af /135 verified assets, entry index-CuJ7NQwL.js. Site source 56155cc9665ada0b3e36473619706eb0bc7e5659; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_cfebe421a7688191a76b508f58005de3, deployment appgdep_6adff93881248191abd9820116536ba6 succeeded 2026-10-27T01:07:22.117566+00:00. Native tar sha256:b13072a512174ef18a06e2fe583d92cc773a1c764eb2c30a5a3079acf8950baa, 57210880 bytes/160 files. Public audience retained; v215 assets retained. Delivery gzip/identity, method and offline-shell checks passed.

In America/New_York a custom 02:30 daily rule anchored at or before 2026-03-08 incorrectly retained normalized 03:30 on March 9. Each candidate now reapplies requested wall time using its calendar date. Node isolated timezone17/17 and prototype953/953; product6/6 and static/build pass. Controlled PC Chromium and Windows WebKit timezone UI verified March 9 02:30 and paused save; schedule UI4/4. Actual public sidebar adopted matching worker/page, returned Offline, opened Custom showing Tokyo next occurrence and discarded the unsaved draft. This is not actual scheduled generation or physical-device evidence. Existing pending cursors are retained and not silently migrated; next computations use the fixed rule. Gap-day normalization and foreground-only scheduling are unchanged.

# Public v215 — mixed filename and body discovery (2026-10-27)

App 7a173d5 on codex/ui-design-handoff delivers build 202445c909c7c82e /135 verified assets, entry index-S76gmo42.js. Site source adada7c27de713de5bff199d283a783f17416260; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7f04cf8e21ec81919d7004d440676aaa, deployment appgdep_6adff804aa9c8191b0da4827d7f2178b succeeded 2026-10-27T01:02:34.434298+00:00. Native tar sha256:39707ecc53a771bdea3f4f77a0c3d01fdd0eeeb83b201a83916691e8ec6fbc62, 57210880 bytes/160 files. Public audience retained; v214 assets retained. Gzip/identity, method and offline-shell checks passed.

Controlled browser fixture reproduced 12 filename-only matches excluding another note's matching body. Discovery now alternates ranked file and passage matches within the existing cap, preferring the passage for duplicate IDs while keeping metadata-only results non-citable. Chromium and Windows WebKit2/2 mixed/long-note flows, prototype951/951 before the additional pure merge test, merge3/3, product6/6, build/static passed. Actual public sidebar Offline search MAPLE-6381 returned five existing files and opened the exact v2 source. Normal Update adopted matching worker/page, logs Off, existing report and file selection retained. No new model inference or knowledge write. Broader ranking/recall and physical iOS remain unverified.

# Public v214 — stored-file search diversity (2026-10-27)

App c89bb2f / legacy shell hashes 3a428be on codex/ui-design-handoff deliver build f2116df38f478d5f /135 verified assets, entry index-B897K8hV.js. Site source 40497afb87bddfad6f9d32a03ac97659f5e3387b; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_e4d11b7cc0c081919f006340f8fc66e2, deployment appgdep_6adff70154088191b736be4b4478a43f succeeded 2026-10-27T00:57:54.057098+00:00. Native tar sha256:19478e74a395791ad115a44dac4635dfc2b73a48263deef23d0bdee150aeb3c2, 57231360 bytes/161 files. Public audience retained; current and v213 assets retained. Delivery gzip/identity, method and offline-shell checks passed.

A controlled long-note example reproduced 12 top passages from one file hiding another matching file after UI grouping. Stored-file discovery now picks the best ranked passage from each file before filling remaining slots. Grounded search retains original ranking and citation ranges; normal result limits remain. Node root170/170, prototype951/951, product6/6, build/static, Chromium and Windows WebKit end-to-end one each passed. Actual Windows sidebar Offline search: 水 returned QA-星見.md and QA-星見要約.md, with the latter's No current source status preserved; no knowledge write or inference. Public normal Update adopted matching worker/page and restored Offline. Physical iOS and general recall/ranking quality remain open.

# Public v213 — historical citation version context (2026-10-27)

App 9468a1e on codex/ui-design-handoff delivers build 048529bf547b6658 /135 verified assets, entry index-C9GGE7nj.js. Site source 043cb6793682a506160c82e0757f117783068046; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_ecfbb4d113e08191a3cac834e9b2e5c1, deployment appgdep_6adff5fa05288191976d75dac862a178 succeeded 2026-10-27T00:53:30.132608+00:00. Native tar sha256:8dc89791d087588cf684a2cbcab1267b738d870590a3426905586487a5b83e96, 57210880 bytes/160 files. Public audience retained and v212 assets retained. Gzip/identity, method and offline-shell checks pass.

Actual Windows sidebar local Offline: old QA星見 answer opens exact v1 text and shows Current file · v6, without a data write or model inference. Input draft and Offline restored. Public normal Update adopted active worker 048529bf547b6658 and matching page; Offline and retained older diagnostic report. Controlled Chromium and Windows WebKit2/2 each cover revised and removed sources; product6/6, static and build pass. Status is the direct-file snapshot at viewer opening, not a guarantee against later changes or validation of source ancestry. Physical devices, arbitrary model behavior and cold offline remain separate.

# Public v212 — clear device performance rates (2026-10-27)

App 1f453ff on codex/ui-design-handoff delivers build 9896221827f17e08 /135 byte/hash-verified assets, entry index-ClZ9j-GD.js. Site source 94059a7726854d4030b6bbce7dbd800f2ee6838f; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_b7a3501c00808191a42bb658745daa1e, deployment appgdep_6adff4f00b188191964d592092e567dd succeeded 2026-10-27T00:49:04.650008+00:00. Native tar sha256:265dcd3d1a92ba356fff485e34bd921f74ac0464f69907ecddba66e8ad3f379b, 57210880 bytes/160 files. Public audience retained; current and v211 assets retained. Delivery gzip/identity, method and offline-shell checks pass.

Sidebar normal Update adopted matching active worker/page; app Offline restored, previous 0aa313 Not prepared report remains, diagnostic logs Off. Limits visibly explains overall includes input processing, and runtime decode appears only when supplied. No new model load or measurement. PC Chromium and Windows WebKit controlled performance UI cases3/3 each; product6/6, static and build pass. This is not a physical iOS, model speed, quality, sustained or thermal result.

# Public v211 — saved provenance and fresh current-source navigation (2026-10-27)

App 39ceadb on codex/ui-design-handoff delivers build 5ad28cdd368689cf /135 independently byte/hash-verified assets, entry index-2kMzhcWr.js. Site source 99a436c37bba270f8b226ceb04fffb873adec782 retains new and previous public d2f assets;20 older generated assets pruned. Delivery gzip/identity, methods and offline-shell checks pass. One current archive reused. Saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_e89f6e0784e48191b228d713de53c7cd (v211); deployment appgdep_6adff3715af48191be45f9de651e57af succeeded 2026-10-27T00:42:43.365581+00:00. Native uncompressed tar sha256:94b87b4a1d5e4175bcc8b7d4453b2f9434491bb5de3a5f3608c4efa8138e70f5, 57210880 bytes/160 files. Public audience preserved.

Sidebar normal Update adopted both active worker 5ad28cdd368689cf and page index-2kMzhcWr.js. Offline restored; logs Off and old 0aa313 Performance report retained. Existing QA-draft-v179.md remains blue notebook/v1. Existing QA-public-Vision-v174.md v1 opens Sources, original Vision v1, then Open file refreshes and opens the current Vision note, retaining its original-image action. No public knowledge write or new inference/acquisition. Performance selection and Run control are visible; selected public4B is unprepared, so no speed claim. PC browser performance-control regressions2/2, editor/review26/26, source WebKit2/2, Node951/951 and product6/6 pass. Physical iPhone/performance/thermal acceptance remains separate.

v210 was the preceding provenance release: app c425401, build d2f79027be9bbd35/index-CTohdqaZ.js, Site source749024e4a9ab5db0c02838c117043d9d748aa945; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_6db0a3fb851081918ad125b371771037, deployment appgdep_6adff02c15e4819192176ae22a48b0a0 succeeded2026-10-27T00:28:43.728724Z. Native tar sha256:93de337c915269c2e4623adb1a486bed3575ce61ce05ba22b0dd18901fe1c325 /57,262,080 bytes/161 files. Its public original-image preview was inspected without new generation. v211 closes the independently reproduced stale active-file action race.

# Public v209 — exact quoted correction without inference (2026-10-27)

App603a89e042c2e874404f93d19cef6282bea83db2 on codex/ui-design-handoff delivers4e6a1b6ab6c75b73 /135 independently byte/hash-verified assets, entry index-D_NkC3Hx.js. Site source57c4105d0849da9c575f0dd98c17ec3206a3290a retains current and previous publicb707 assets;19 older generated assets pruned. Delivery adapter gzip/identity, method and offline-shell checks passed. One current compressed archive reused.

Saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_979274ebce2c81918da73da51db37426(v209), deployment appgdep_6adfe7573c148191966b9bda2437a957 succeeded2026-10-26T23:51:04.700329Z. Native uncompressed tar SHA256a3ed8ce9d0e26d0fd6baa6fcbb6e46b68107254a8818fc95e3c30a4b78e46948,57,200,640bytes/160files. Existing public audience preserved.

Existing babelshelf.com sidebar normal Update adopted index-D_NkC3Hx.js; Developer confirms active worker4e6a1b6ab6c75b73 and retained prior0aa313 Performance report/logsOff. Offline, original QA-draft-v179.md v1 displayed blue notebook. Replace "blue" with "green" in this file. opened exact Before/After review despite the unprepared text model. Activity contained only Read file/Review changes with source=literal. Explicit Cancel produced Correction cancelled · original retained; reload and opening the file confirmed unchanged blue notebook/v1 and empty composer. No public knowledge write, model load/generation/acquisition or new performance report. Local8b0 exactJapanese Savev5/Undov6 scope and final local no-file guard evidence are recorded separately. No phone/general semantic-quality claim.

# Public v208 — saved correction discovery and review (2026-10-27)

App f6c4a206effa582dffc94347143b0bbe15db7eaa on codex/ui-design-handoff delivers b707f38d8c61407c /135 independently byte/hash-verified assets, entry index-BgupePQP.js. Site source 0fa07106e59845c7787e1ecebfb7b29c70dd41a6 retains current and previous public63f79 assets;19 older generated assets pruned. Delivery gzip/identity, method and offline-shell transport checks passed; one compressed archive reused.

Saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_dba4fd30558c81919a059773823e7381(v208), deployment appgdep_6adfe33fee1881919dfcf9e0da9783ba succeeded2026-10-26T23:33:35.062231Z. Native uncompressed tar SHA25670178c2ccbb0cc867f39955e20fa8b0b219f5e001c31bad5148fee00b95571d8,57,190,400bytes/160files. Existing public audience preserved.

Existing babelshelf.com sidebar normal Update adopted index-BgupePQP.js; Developer confirms active worker b707f38d8c61407c and retained prior0aa313 Performance report/logsOff. AppOffline correction request for NoSuchFile84917Z returned No matching file; Activity contained only Search Done with no model load, compaction, action selection or proposal. The unrelated QA-draft-v179v1 pin was not substituted. Recovered test input cleared and reload retained original empty composer/pin. No public model acquisition/generation/knowledge writes. Local real4B choice/proposal/Save/Undo and final local choice/Cancel evidence retain their exact build scopes in SAVED-FILE-PLANNING/TEST-RESULTS; no public positive generation or phone claim.

# Public v207 — recorded operation outcomes (2026-10-27)

App commit c6a36a4647b8ba9521c4614322e935c2366a6c4a on codex/ui-design-handoff delivers build 63f791c359c69515 /135 assets, entry index-DfHobCvQ.js. Site source 6c0176701a057f9276dfd4d11c6154b0e715e04f retains current and previous public assets. Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f110a2366e708191b671c474e8d7a8de (v207), deployment appgdep_6adfdd57795481919ae0974e64212902 succeeded 2026-10-26T23:08:24.920106Z. Native uncompressed tar SHA256 c36a74d8542d422e896777dab07fc636712c48148ff46c573fc33531c05deda3, 57,180,160 bytes /160 files. Existing public audience preserved.

The existing babelshelf.com sidebar tab adopted index-DfHobCvQ.js through normal Update. Returned to app Offline, the earlier-cancel question produced a completed Read earlier message receipt with the original QA cancellation request and Save cancelled outcome. Other partial records were also explicitly visible. The unprepared public model stopped with Model not prepared; this is no public generation or performance result. No model acquisition or knowledge writes. The unrelated QA-draft-v179.md v1 pin and empty composer survived reload; the test attempt remains in dialogue. Local actual prepared Bonsai4B generation on the preceding candidate returned the correct cancellation answer; see OPERATION-OUTCOMES.md for exact scope.

# Public v206 — explicit named saved-note summaries (2026-10-27)

App6182053 on codex/ui-design-handoff deliversa0c72540045ce084 /135 independently byte/hash-verified assets, entry index-CmYF7nMi.js. Site source48d987986fb4c126c2a0133d8500914138a986db retains current and actual previous publicd10ea assets;19 older generated delivery assets pruned. Delivery adapter verification passed; one current compressed archive reused.

Saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_727b78fec1588191ae2dc4a09d2d6800(v206), deployment appgdep_6adfd693e44c8191852d498657b1aa98 succeeded2026-10-26T22:39:31.896845Z. Native uncompressed tar SHA256e2765026cd2629aa5a78428b110a6f68346b4eb766cf02d1799ccaccb34c6888,57,180,160bytes/160files. Existing public audience preserved.

Existing babelshelf.com sidebar normalUpdate adopted matchinga0c725 worker/index-CmYF7nMi.js. Restored appOffline; with existing QA-draft-v179v1 input pin, 保存したQASUMMARY-NO-SUCH-7491のメモを短く要約して。 returned No matching notes. Activity showed only Answer Failed, queryQASUMMARY-NO-SUCH-7491/modesummary, no Load/Context/Select action. Thus the unrelated selected file was not substituted. One explicit failed dialogue attempt retained; no public model acquisition/generation or knowledge writes. Cleared recovered test input and reloaded; original emptycomposer/pin/prior0aa313 Performance report/logsOff retained.

Final local a0c725 missing-topic check also stopped before model acquisition, with AnswerFailed-only activity. Positive real4B summary/v2source/exactSave/generatedexport evidence is localad728 candidate scope described in TEST-RESULTS/USABILITY-EVALUATION, not a public-profile generation or phone result. Final guards and protocol937/intent29/focused41/product6/build/static pass; general language/compaction quality and device gates remain open.

# Public v205 — tab-local unsent composer recovery (2026-10-27)

App72e007a on codex/ui-design-handoff deliversd10ea4867f33bb11 /135 independently byte/hash-verified assets, entry index-BLOF13Ot.js. Site source6482960f5691962739d312bfcf70dd1413e4d80b retains current and actual previous public6ab4ec assets;20 older generated delivery assets pruned. Delivery adapter verification passed; one current compressed archive reused.

Saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7fe9356ee5a88191a44bc5c2d6982ff7(v205), deployment appgdep_6adfd225f3548191ae5aad94c6b17ea2 succeeded2026-10-26T22:20:37.651194Z. Native uncompressed tar SHA256b214ac1b5413750743f897f191bf768594c2d6217c6d851ec209b428c80a24c1,57,180,160bytes/160files. Existing public audience preserved.

Existing babelshelf.com sidebar normalUpdate adopted matchingd10ea worker/index-BLOF13Ot.js. Restored appOffline, typed synthetic multilineJapanese/English text and ordinary reload retained it exactly. Explicitly emptied the input and reloaded: remained empty, preserving original public composer state. Existing QA-draft-v179v1 pin/dialogue/prior0aa313 Performance report/logsOff retained. No sending, model acquisition/generation or knowledge writes. Actual localOffline reload additionally retained originalああ. Per-tab isolation/Send/newer-message/clear/denial/attachment guards are PC controlled Chromium/WebKit scope. This is not evidence of phone force-close, closed-tab/browser-session recovery, session eviction or binary attachment persistence.

# Public v204 — direct selected-file opening (2026-10-27)

Appda5b746 on codex/ui-design-handoff delivers6ab4ecd0d9287ae6 /135 independently byte/hash-verified assets, entry index-CBc9vYDk.js. Site source3d0c1e695aee732a477f61b3acb042c0ad83ab71 retains current and actual previous publicb0f690 assets;20 older generated delivery assets pruned. Delivery adapter verification passed; one current compressed archive reused.

Saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_4b06391303dc8191b6caebb79013f7bd(v204), deployment appgdep_6adfcf445fe8819194cf08f5cd45f5ce succeeded2026-10-26T22:08:22.174676Z. Native uncompressed tar SHA2560a89f9a2cd59bf5613eab3841645ace26af9f495e9424b2a248975e6d44cb6d9,57,231,360bytes/161files. Existing public audience preserved.

Existing babelshelf.com sidebar normalUpdate adopted matching6ab4ecd0 worker/index-CBc9vYDk.js. Restored appOffline, clicked existing Open input file Inbox/QA-draft-v179.md and read unchanged originalv1. Returned Input with the same pin/emptycomposer/dialogue; Developer retained prior0aa313 Performance report and logsOff. No public knowledge writes/model acquisition/inference. Full delete/restore/Changed/Openlatest/v1history flow is actual local profile plus PC controlled editor21/WindowsWebKit1 evidence, not a public-profile deletion or phone test. Unsent composer text still does not survive ordinary reload; that separate finding remains in REMAINING-GATES.

# Public v203 — multilingual Memory search (2026-10-27)

App390db7c on codex/ui-design-handoff deliversb0f6903b0a193479 /135 independently byte/hash-verified assets, entry index-BcrYSCqA.js. Site source55cda764896ff4c267967cbfc7248968f4db83a9 retains current and actual previous public0aa313 assets;19 older generated delivery assets pruned. Delivery adapter verification passed; one current compressed archive reused.

Saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_b3247cedc0108191ae55b752fe016ec8(v203), deployment appgdep_6adfcca986488191bbce90578a277f7f succeeded2026-10-26T21:57:12.230215Z. Native uncompressed tar SHA2568d677c4de0c9288f581192593317dcf953056bbea1c4d8b406aae9268529724c,57,200,640bytes/161files. Existing public audience preserved.

Existing babelshelf.com sidebar normalUpdate adopted matchingb0f690 worker/index-BcrYSCqA.js. Restored appOffline; full-width ＱＡ found existing files across Home user roots. Opened QA-draft-v179.md with exact original body atv1, preserving original input pin/emptycomposer/dialogue. Developer retained prior Performance report at2026-10-26T21:46:42.172Z/build0aa313 and logsOff; no new diagnostic run, acquisition, inference or knowledge writes. Actual local old0aa313 failure and corrected candidate are documented in USABILITY-EVALUATION; controlled PC editor20 and targeted WindowsWebKit1 passed. This tests character-width handling, not physical phone IME composition or general multilingual relevance.

# Public v202 — direct device Performance (2026-10-27)

App00e1631 on codex/ui-design-handoff delivers0aa313bfd5e3ff08 /135independently byte/hash-verified assets, entry index-zOBPBjo3.js. Site sourceb78172c418387bca5d0df8c4841d4d813a34ee90 retains current and actual previous public78000 assets;19 older generated delivery assets pruned. Delivery adapter verification passed. One current compressed archive reused.

Saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_641386a8f7248191a2fc62f2e07ce047(v202), deployment appgdep_6adfc9f828208191978cc448fbdc41fc succeeded2026-10-26T21:45:42.816703Z. Native uncompressed tar SHA2562454303fdfbef2c0d30af0f3c26e2aa32760d9cf7fbe30c1a9814314308bcae5,57,169,920bytes/160files. Existing public audience preserved.

Existing babelshelf.com sidebar normalUpdate adopted matching0aa313 worker/index-zOBPBjo3.js. Restored appOffline. Explicit Performance Run completed locally with4B Not prepared, not-run/performance/model-files-not-ready; no timing rows, acquisition or model execution. Report createdAt2026-10-26T21:46:42.172Z persisted after ordinary reload and reopening Developer. Prior report intentionally replaced by this explicit run. Existing QA-draft-v179.md v1 input pin/dialogue/emptycomposer/logsOff retained. Browser run is Windows Chrome156, not an installed or physical-iPhone measurement. The generic report still records browser-tab/Home-Screen cold-restart availability separately; Performance scope explicitly states no restart scheduled. Physical-device performance and OS-isolated offline cold restart remain unverified.

# Public v201 — immediate cited-source follow-ups (2026-10-27)

Appa0372ca on codex/ui-design-handoff packages78000fcf335235b7 /135verified assets, entry index-BD02r2lQ.js. Site source68a41377657541904de399517eb6a25ff184ce40 retained current and actual previous public4e640 assets;20 older delivery assets pruned. Adapter and independently recomputed135 byte/hash entries passed.

Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_b6fc1b9c73988191917238bf53564f40(v201), deployment appgdep_6adfc665d5a481918ba1f59c1bae2615 succeeded2026-10-26T21:30:32.310514Z. Native uncompressed tar SHA256e8dcde5beae69cc898aa6f3c1e2f64ba80e25f953faf9cd532d5c6bca9b10c1f,57,169,920bytes/160files. Public audience retained; one current compressed archive reused.

Existing babelshelf.com sidebar normalUpdate adopted matching78000 worker/index-BD02r2lQ.js. RestoredOffline, opened retained QA-draft-v179.md v1 Original from its existing source control; exact body remained. Original pin/emptycomposer/logsOff/priorreport retained, no new public model acquisition/inference or knowledge writes. Actual new source-follow-up inference/citation/save-preview evidence is local candidate4c4 scope described in TEST-RESULTS, not public-profile generation. Final guards/protocol tests934/intent27/product6/build/static passed. Physical phones/OS-isolated cold offline and broad ambiguous-source reasoning remain open.

# Public v200 — history/list caption contrast (2026-10-27)

App458e549 on codex/ui-design-handoff packages4e640fa6037c076a /135 verified assets, entry index-B7XLhosE.js, CSSindex-DkoiGQYq.css. Site sourcef779386aa0f35718e08c32ccbb6033f25c11c60d retains current and actual previous public7961 assets;20 older delivery assets pruned. Adapter and independently recomputed135 byte/hash entries passed.

Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_446fd217af9081918e3a92d9f2319a8d(v200), deployment appgdep_6adfc23e6df4819191db61fa9c190563 succeeded2026-10-26T21:12:45.263245Z. Native uncompressed tar SHA256fdc59c22fb64b66133103ef72b4cc2f0120a23087b153730e62f8f718286c31b,57,231,360bytes/161files. Public audience retained; one compressed current archive reused.

Existing babelshelf.com sidebar normal Update adopted matching4e640 worker/index-B7XLhosE.js and index-DkoiGQYq.css. Browser CSSOM confirmed .trash-item small color:inherit. RestoredOffline; existing dialogue/filepin/emptycomposer/logsOff/priorreport retained, no model acquisition/inference or knowledge writes. Actual rendered History contrast11.519:1 and before2.077:1 were measured on the local PC profile's existing correction receipt, not a new public-profile correction or physical-phone measurement. DefaultLight/Dark and all19 editor/review browser tests passed; product6/build/static passed. No universal custom-palette/glass-background accessibility claim.

# Public v199 — persisted capture cancellation (2026-10-27)

App1dee4c9 on codex/ui-design-handoff packages7961a4952ed69fa0 /135 verified assets, entry index-MuFj3Yry.js. Site sourceac21e0cebe744efaee6f56f8b6a3b5623b1494f8 retains current and actual previous publicc08dc assets;19 older delivery assets pruned. Adapter verification and independently recomputed135 byte/hash entries passed.

Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_fcc2f6237bd081918d2447f5d931fbad(v199), deployment appgdep_6adfc01c85f4819198d163b7d78c5d15 succeeded2026-10-26T21:03:39.469237Z. Native uncompressed tar SHA256a73a6aa3e124a211e0773a3c765dc400aa09f9a3f4ef53ee4078212bfda58242,57,190,400bytes/161files. Public audience retained; one current compressed archive reused.

Existing babelshelf.com sidebar normal Update adopted matching7961 worker/index-MuFj3Yry.js. RestoredOffline. Exact new capture review->unchangedCancel produced Save cancelled; ordinary reload retained it. No new knowledge/model acquisition/inference. Original QA-draft-v179.md v1 pin, emptycomposer, logsOff and older device report retained. Old stale Review before saving turn remains historical, not silently rewritten. Local dirtyDiscard/reload and PC17 browser cases cover the other exit/save flows. Node932/product6/strict build/static passed. Physical-phone/OS-termination draft recovery remains unverified.

# Public v198 — literal new-note review without model/history work (2026-10-27)

App52536f5 on codex/ui-design-handoff packagesc08dc70a4f07d7ad /135 verified assets, entry index-C5y1AUui.js. Site sourced529a60123fab3f83429ee2beb86b95a5c9148f4 retains current and actual previous publicc821 assets;19 older delivery assets pruned. Adapter and independently recomputed135 byte/hash entries passed.

Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_cbd5914c28c4819182cb99be39460bed(v198), deployment appgdep_6adfbde8b2288191b55da38f8c630e5a succeeded2026-10-26T20:54:16.900167Z. Native uncompressed tar SHA25676cfbad8a79506a86e72d49289f59bd5aac9080493623ef431e3acaf30cf80de,57,169,920bytes/160files. Public audience retained; one current compressed archive reused.

Existing babelshelf.com sidebar normal Update adopted matching c08dc worker/index-C5y1AUui.js. Offline, unprepared4B and existing QA-draft-v179.md v1 pin: natural Japanese supplied-text note command opened New file with exact body, no model preparation/generation. Cancel performed no note write and left the old file pin/composer empty/logsOff/prior diagnostic report intact. One test dialogue turn retained. Local real4B Save/read/citation/correction/v1-v2 evidence is candidatebbb scope; public test proves final pinned-file capture review/Cancel only. After Cancel the turn still says Review before saving; this stale outcome is an observed open UX issue, not a durable pending-review claim.

# Public v197 — current-build cache diagnostic identity (2026-10-27)

App159e100 on codex/ui-design-handoff packagesc821024468a405c0 /135 verified assets, entry index-Djf--NnK.js. Site sourceb95bd8a92d288257ef05b404e0b6df1fe2deb7c5 retained current and actual previous public9706 assets;19 old delivery assets pruned. Adapter and independently recomputed135 byte/hash entries passed.

Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f90e80a7b5c8819181a07cb8a024a928(v197), deployment appgdep_6adfbaf7ef48819187940350021ccc8c succeeded2026-10-26T20:41:42.081399Z. Native uncompressed tar SHA256935f03701be6ae5966ac3c77c207fc217cda26c4e1ed04ab92e694c7a14a2b6e,57,169,920bytes/160files. Public audience retained; one compressed current archive reused.

Existing babelshelf.com sidebar normal Update adopted matching page/worker. RestoredOffline, actual Quick yielded Current build cache listed;141 other app build(s);offline restart not proven.4B remained unprepared/not-run; no model acquisition. No cache or knowledge deletion. Existing dialogue/input filev1/logsOff retained. Diagnostic report replaced by the explicit new run. PC prototype930/product6/diagnostic-browser18 and strict build/static checks passed. The recorded count is name-level evidence, not bytes or safe-reclamation proof; no physical-device or full cold-offline claim.

# Public v196 — correct browser diagnostic next steps (2026-10-27)

App cf5f019 on codex/ui-design-handoff packages9706bf0d93208521 /135 verified assets, entry index-Ww9FE1hc.js. Site source696a0e35d96f7b0fe9c695433148dd9376a2c4a2 retains current and actual previous publice52f assets;19 older assets pruned. Adapter verification and independently recomputed135 asset byte/hash entries passed.

Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_c6bcd1ddee30819199abb89a957789d3(v196) deployed successfully as appgdep_6adfb94619bc8191aab283c5920fdc46 at2026-10-26T20:34:28.876705Z. Native uncompressed tar SHA256ec995cbb31c8d7510988d68891d2cac2449148ceca6e2e10b83e225995a9bc5f,57,169,920bytes/160files. One current compressed archive reused; public audience retained.

Existing babelshelf.com sidebar normal Update adopted matching9706 worker/index-Ww9FE1hc.js. Dialogue and input filev1 remained; restoredOffline. Actual public Quick then completed without model acquisition:4B not prepared/not-run, no restart marker, and manualSteps now Review results/Copy report. This intentionally replaced the older diagnostic report with the new run; knowledge/dialogue were not rewritten. Logs remainOff. Local prepared4B Stop/retry and warm timing evidence is separate4950 scope. Diagnostic browser suite18/18, prototype929, product6, strict build/static checks passed. No physical-phone/thermal/cold-model claim.

# Public v195 — bounded current-answer list formatting (2026-10-27)

App implementation b16f6bf on codex/ui-design-handoff packages product e52f3b4847d79846 /135 verified assets, entry index-DZgcaSe1.js. Site source344df894d366279deef757e8a6f4d535640f912c retained the current shell and actual previous public6010 assets;19 obsolete/intermediate assets were pruned. Delivery adapter and independently recomputed135 byte/hash entries passed.

Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_b4d33f6fcff08191835af96fa93ae7ee (v195), deployment appgdep_6adfb78b85108191ab9303f7ff3f9399 succeeded2026-10-26T20:27:09.748314Z. Native uncompressed tar metadata: SHA25661288c80e3ac14100b9391c678e2d26748c6063746d85a0e8fbb0e3344d82718,57,169,920bytes,160files. One local current-site.tar.gz was reused; native tar metadata does not identify compressed bytes. Audience remains public.

Actual existing babelshelf.com sidebar tab: temporarily Online -> normal Update -> new entry index-DZgcaSe1.js and active worker e52f3b4847d79846. Retained old dialogue, input file QA-draft-v179.md v1, empty composer, previous device report and logsOff; restored Offline. New Developer UI still exposes Quick/Performance and Run tests. No new public-profile inference/model acquisition or replacement of its existing report occurred. Actual4B format/source/save-preview evidence is the local4950 candidate described in TEST-RESULTS, not a public-profile or phone result.

## Latest publication — pending review preflight, Site v194, 2026-10-27

Public audience/domain retained. Product `6010c76359fe6111`, entry `index-8XaDHaIS.js`,135 independent asset size/hash and delivery checks passed. App `5d46377` pushed to `codex/ui-design-handoff`. Site source `d04e6b34921b32c6bf3783cb0e46781aa1c14e87`; saved `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_0ac48f7929dc8191bb0a1a2c1cb908c2`; deployment `appgdep_6adfaf84d08c8191b7efcee9f8114314` succeeded `2026-10-26T19:52:52.315734+00:00`. Native tar SHA256 `31938256ded68c5a9965bf2997c7d7213841544cb683bd684b4ec3859413db58`,57,159,680 uncompressed bytes/160 files. Reused stage/archive, retained actualv193 predecessor and pruned19 obsolete generated assets.

Existing public sidebar retained the pending Standard -> Source first proposal through normal Update. Verification initially typed before update adoption, leaving another old-build Model not prepared attempt; after waiting for update completion, script index-8XaDHaIS.js was confirmed before the final submission. Same correction request then returned Review pending changes first and restored the exact input without model load/generation. Resume preserved Settings/harness.md v1 Before Standard / After Source first. Explicit Cancel removed only this test proposal; Assistant still Standard. No knowledge/settings revision was approved. Original input file pin, old dated report and logsOff retained; empty composer/Offline restored. Developer confirms current worker/page. Screenshots current-review-preflight-before.png/after.png; resumed proposal text current-review-preflight-resumed.txt. No model or phone acceptance added.

## Latest publication — opened-file corrections and admission, Site v193, 2026-10-27

Public audience/domain retained. Product `b3a08696d9373d68`, entry `index-WDPtQb-2.js`,135 independently verified asset sizes/hashes and delivery transport. App commit `65c03c3` pushed to `codex/ui-design-handoff`. Source `f9aab1992dba3ec79d9ca0f8208f1c2f34188c20`; saved `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_4ba72ae57e8c819184a89c8f74da14b5`; deployment `appgdep_6adfad737a448191b1c436a81abbe0d9` succeeded `2026-10-26T19:44:02.198361+00:00`. Native tar SHA256 `d05d916a5231def0d3f8c305c49050791430dde602a073bd048cf19bafc2c804`,57,159,680 uncompressed bytes/160 files. Stage/archive reused; actualv192 predecessor retained,19 obsolete generated assets pruned in final stage.

Existing public sidebar normal Update adopted current page/worker; Developer confirms both. Same natural correction request against the original pinned Inbox/QA-draft-v179.md v1 reads that file and returns Model not prepared, restoring its draft, without model loading, generation or acquisition. Activity contains only Read file. This adds one failed attempt (36 retained rows/21 answers); no note/revision was saved. Empty composer, originalv1 pin, old dated report, logsOff and Offline restored. Local actual4B correction proposal is separate candidate182 evidence documented in USABILITY-EVALUATION.md. No public-profile generation or new physical-device acceptance. Evidence: current-public-verification.txt/current-public-correction-preparation.txt and .png.

## Latest publication — reviewed answer source UX, Site v192, 2026-10-27

Public audience/domain retained. Product `1785f67c18da0c98`, entry `index-DnKy4VRm.js`,135 independently verified asset sizes/hashes and delivery transport. Application commit `b7ab20c` pushed to `codex/ui-design-handoff`. Source `96cf3fb4f6a7db8c2463d556998d168ef491855b`; saved `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_3cbb4e11c614819199bf5b5d13e7a1be`; deployment `appgdep_6adfa974dc4c8191b32a23f0e6cd8f80` succeeded `2026-10-26T19:27:00.131627+00:00`. Native tar SHA256 `f3ccd04a7dc144c1f9207f6bcae73eb73566a62df2ba38500633094efdf390ef`,57,221,120 uncompressed bytes/161 files. Current stage/archive reused; actualv191 predecessor retained,19 obsolete generated assets pruned.

Existing public sidebar normal Update adopted the current page and worker. Saved video answer preview remains exactly Maple 42; Change shows original previews and same-source selection/cancel does not create a file. Original file pin, empty composer,35 rows/21 answers, logsOff and older dated diagnostic report retained; Offline restored. Developer shows exact current worker/bundle and both Quick/Performance choices. No model download or new public inference. Current screenshots: current-public-save-source.png, current-public-performance-options.png. Local actual4B performance is separate evidence below and is not phone acceptance.

## Latest publication — bound file context preparation, Site v191, 2026-10-27

Developer confirms active worker `75e86dfed2ea2f8d` and page `index-DAeg0HSQ.js`. Detailed logsOff and the older253f report/date were retained; no device check was rerun simply to refresh its attribution.

Public audience/domain retained. Product `75e86dfed2ea2f8d`,135 verified assets, entry `index-DAeg0HSQ.js`; app `48ecbce` pushed to `codex/ui-design-handoff`. Site source `3ff4010545f1f1b840802d8812ace79c8dda46cf`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_9266489150088191a8344f5be98a3ed8`; deployment `appgdep_6adfa4c917988191b110cf607597cd6c` succeeded at `2026-10-26T19:07:03.669107+00:00`. Native archive SHA256 `cb443bf6a447ff0f523dfe664b0ae053662cf7f97de75790cc3b013ba8ed222b`,57,159,680 uncompressed bytes/160 files. Reused stage/archive; retained actualv190 predecessor and pruned19 obsolete generated assets. Independent135-file size/hash and delivery transport passed.

Existing public sidebar normal Update adopted `index-DAeg0HSQ.js`, retaining35 rows/21 answers and the original file pin/empty composer; app returned Offline without data clearing or model acquisition. Actual prepared4B local same-file/same-question absence answer, exactv3 citation and cancelled Save preview are separate evidence in USABILITY-EVALUATION.md. Final prototype921, focused119, intent24, product6, strict build/TypeScript/static/runtime28 passed. No controlled speedup percentage, universal absence/semantic quality, physical-device or full-offline acceptance.

## Prior publication — selected original message boundary, Site v190, 2026-10-27

Developer confirms active worker `05dd34af511e167c` and page `index-C5qfd_Jz.js` after public adoption. Detailed logsOff and the older253f report remain unchanged and correctly identified; no device test was rerun to relabel it.

Public audience/domain retained. Product `05dd34af511e167c`,135 verified assets, entry `index-C5qfd_Jz.js`; app `a2b4f00` pushed to `codex/ui-design-handoff`. Site source `c46dc68dfc48522f25beb377b7188161ab11aa5e`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_29da2c85633881918f3431bc4ec38714`; deployment `appgdep_6adfa172e8388191842232ce367cbda5` succeeded at `2026-10-26T18:52:50.661562+00:00`. Native archive SHA256 `cbca1b07e2464c5cf25d1e6a942a839cb04b7e9fbe8a66eed185ba7e8258968a`,57,159,680 uncompressed bytes/160 files. Reused stage/archive; retained actualv189 predecessor and pruned19 obsolete generated assets. Independent135-file size/hash and delivery transport passed.

Existing public sidebar normal Update adopted `index-C5qfd_Jz.js`;35 history rows/21 answers retained and the prior stale-completed-marker fix remained at0. Offline restored, original pin/empty composer and old diagnostic report retained; no data clearing, model acquisition or public-profile inference. Actual prepared4B local before/after greeting rewrite and exact target receipt are separate evidence in USABILITY-EVALUATION.md. Prototype920, related conversation/workflow118, intent24, product6, strict build/TypeScript/static/runtime28 passed. No broad paraphrase/Japanese quality, other-model, physical-phone, thermal or speedup acceptance.

## Prior publication — retained dialogue outcome, Site v189, 2026-10-27

Post-reload Developer confirms active worker `d21fe8cdbe422c9d` and page `index-ClGRBCtC.js`; original253f diagnostic report/date and logsOff remain. Public Input was left Offline at the repaired older image-answer row; local draft `ああ` restored.

Public audience/domain retained. Product `d21fe8cdbe422c9d`,135 verified assets, entry `index-ClGRBCtC.js`; app `2001955` pushed to `codex/ui-design-handoff`. Site source `20f9dc81c35a759600691ef057c29c8d7f581de4`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_4e12516e83508191bee53d0d20fb2dd8`; deployment `appgdep_6adf9e1d92a8819187ebecef9a71cad0` succeeded at `2026-10-26T18:38:35.117581+00:00`. Native archive SHA256 `723795171ad79cae909fc4bc832ddfe99af912d79abcf65d87aa335610023d90`,57,159,680 uncompressed bytes/160 files. Reused stage/archive; retained actualv188 predecessor, pruned19 obsolete generated assets. Independent135-file size/hash and delivery transport passed.

Existing public sidebar normal Update adopted `index-ClGRBCtC.js`. Before/after:35 history rows and21 answers retained; stale completed interruption1→0, truly unfinished1→1. App Offline ordinary reload retained35/21/0/1. Old image answer still opened its Visionv1 citation and original `vision-marker.png` preview. No model download/inference, canonical-history migration, note edits, Save or storage clearing. Original pin and empty composer retained; detailed logging unchangedOff and older253f device report retained. This is Windows sidebar UI evidence, not physical-phone or OS-isolated offline acceptance. Final prototype919, focused124, product6, strict build/TypeScript/static/runtime28 passed. Evidence: outputs/current-legacy-status-public.json, current-legacy-status-public.png and current-legacy-status-original.png.

## Prior publication — bounded citation repair, Site v188, 2026-10-27

After final local adoption off039, actual4B repeated the original broad question successfully with citation-retry and exactv3 Original source. Final local source/receipt screenshots are separate from public adoption proof; no public-profile model generation was performed.

Public audience/domain retained. Product `f039acbf948ac644`,135 verified assets, entry `index-C5sY-4Uo.js`; app `a6d36ca` pushed to `codex/ui-design-handoff`. Site source `cfa04ce3146678b68d484360c2e74c3c44607ca3`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_e38fad81ad3481919a775025962153a3`; deployment `appgdep_6adf9bd1c54881918febd4456cf8f28c` succeeded at `2026-10-26T18:28:49.230087+00:00`. Native archive SHA256 `d1f0a6202307e1e846c651b0ec942344a6b6b1f7eca2b5e6e9a70466b31b2c77`,57,159,680 uncompressed bytes/160 files. One stage/archive reused; actualv187 predecessor retained and19 obsolete generated assets pruned. Independent135-file size/hash and delivery transport passed. Temporary local QA page/parser probe excluded.

Existing public sidebar applied normal Update and showed matching page `index-C5sY-4Uo.js` / active worker `f039acbf948ac644`. Offline restored, detailed logsOff; original file pin and empty composer retained, no storage purge or model acquisition. Previous253f test report remains explicitly dated/build-labelled. Public selected4B unprepared; no new public inference is claimed. Final prototype918, focused conversation/workflow116, intent24, product6, strict build/TypeScript/static/runtime28 passed. Actual local citation-retry output and exactv3 source evidence are documented in USABILITY-EVALUATION.md. No whole-quality, phone, sustained performance or speedup acceptance.

## Prior publication — retrieval-bound evidence, Site v187, 2026-10-27

Public audience/domain retained. Product `969979612954f800`, 135 verified assets, entry `index-Cpq5kgQ_.js`; app commit `2467f79` pushed to `codex/ui-design-handoff`. Site source `8e4cd1683772f5eafc749341c8944e9f7cf654e0`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_458ea72320f08191a0fb133e2433b53f`; deployment `appgdep_6adf9718bf208191b6ce091ead719867` succeeded at `2026-10-26T18:08:44.223793+00:00`. Native saved archive SHA256 `c3b73cf63dd3ffd0ca7ff88fb3974130c9ced985e5b75f147f56835e2accf99e`, 57,149,440 uncompressed bytes /160 files. One stage/archive reused; actual v186 predecessor retained and19 obsolete generated assets pruned. Independent asset hashes/sizes and delivery transport checks passed.

Normal Update in the existing public sidebar adopted matching page and active worker without deleting storage. App Offline, logs Off and original `Inbox/QA-draft-v179.md` v1 pin were retained. Synthetic absent-subject `answer: QACANOE9360ZXF` returned **No matching notes**; Activity contained only Answer failed, with no model load/compaction. Composer restored empty. The current Models screen confirms selected4B Not prepared; no acquisition or public inference was attempted. Developer retains its older253f result with its original date/build, while App build identifies9699. Performance options and Run tests are present in the public UI; changing/viewing options does not execute or relabel the older report. Evidence: `outputs/current-public-evidence-missing.png`, `current-public-evidence-activity.txt`, `current-public-verification.txt` and `current-public-performance-options.png`.

Final local actual4B single-file question produced the correct place and opened the exactv3 source. Broad Memory retrieval still produced Citation mismatch; no broad quality pass is claimed. Prototype916, targeted conversation/workflow114, intent24, product6, build/strict TypeScript/static/runtime28 passed. Own-device diagnostic/model/report Node regression48 passed on follow-up. No whole-quality, phone, thermal or speedup claim.

## Prior publication — current-answer rewrite binding, Site v186, 2026-10-27

Public audience/domain retained. Productc7e3174232b68299 /135 verified assets, entry index-Db-EIzIJ.js; app1723787 pushed to codex/ui-design-handoff. Site source4f17096d1cd5ea27f5c0c996f0eb1096a2180142; saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_af69dddfaa84819180a0aea63f3ea5a7; deployment appgdep_6adf90394da881919be495afc83ed6d0 succeeded2026-10-26T17:39:21.646549+00:00. Saved archive SHA256dc76cbeab76c759d016ddfc58757beb864393428606f7ae1d4940a0e1ec3f404,57149440 bytes/160 files. Reused stage/archive, retained actual publicv185 predecessor and pruned21 obsolete generated assets. Independent135-file sizes/hash and delivery transport passed.

Existing public sidebar normal Update adopted matching page index-Db-EIzIJ.js and active workerc7e3174232b68299, without clearing storage. Prior report retained; appOffline/logsOff and original file pin/empty composer preserved. Public profile selected4B remains unprepared, so no new public inference is claimed. Actual final-build local4B greeting/current-answer Japanese rewrite/target receipt passed and preserved previous failures; role-prefix and broader semantic citation quality remain open. Prototype912, intent/scope24, workflow/intent24, product6, build/strict TypeScript/static/runtime28 passed. No whole-quality, physical-phone or measured speedup claim. Source/target evidence in USABILITY-EVALUATION.md and current-answer-scope outputs; public AX proof current-public-verification.txt.

## Prior publication — preserved load phases, Site v185, 2026-10-27

Public audience/domain retained. Producta10914e317199055 /135 verified assets, entry index-BuqPxned.js; app6812842 pushed to codex/ui-design-handoff. Site source2ef8d146f5734415499a519c9a9cedd457fc0cba; saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_0c7beeee21588191ac27c0b94e4de925; deployment appgdep_6adf8b56b6c08191af388527e1992183 succeeded2026-10-26T17:18:29.937719+00:00. Saved archive SHA2565a0a9e7e7e2c52ae58687a58040949f93c714e55d32e497429125a4b5b47b7aa,58060800 bytes/162 files. Reused one stage/archive, retained actual publicv184 predecessor and pruned19 obsolete generated assets. Independent135-file sizes/hash and delivery transport checks passed.

Existing sidebar public profile updated through normal Update: entry index-BuqPxned.js and active workera10914e317199055 matched. Existing253f diagnostic report remained readable with its original date/build/4B Not prepared status. AppOffline/logsOff restored; original input pin/empty composer retained, no storage purge or public model acquisition/inference. Actual final-build local4B Performance retained phase counters and generated128 tokens; see DEVICE-DIAGNOSTICS.md. Prototype911, Chromium diagnostic18, product6, strict build/TypeScript/static/runtime28 passed; no whole-quality/phone or measured speedup claim. Screenshot outputs/current-public-verification.png; local report outputs/current-load-phase-measured.json.

## Prior publication — attributed own-device test results, Site v184, 2026-10-27

Actual existing public sidebar adopted page index-CR65vYm1.js and active worker253fe078ed542759 through normal Update, without storage clearing. Restored appOffline and retained file pin/empty composer and detailed logsOff. Old0557 timing/report attribution was visible as the old build. One new public Quick run finished on253f with no failed app checks; selected4B remained not-run/model-files-not-ready and UI4B · Not prepared, with current time/build. No model download or inference was requested for this unprepared model. Local4B performance sample is separate. Evidence: outputs/current-public-diagnostic-after.json and current-public-verification.png. Public/local browser UI retained.

Public audience/domain retained. Product253fe078ed542759 /135 verified assets, entry index-CR65vYm1.js. Site source9b718b5f0a7f247591dbd7fe12bd74dfe0007405; saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7367cf2539d081918f40861c98dfc422; deployment appgdep_6adf882d2e4c81919e8cbd7bad8b99e2 succeeded2026-10-26T17:05:00.799556+00:00. Saved archive SHA256f674410b8837068b63785e4ba47aabce02ac1e7abf954bf50a3131c2f60e5169,57149440 bytes/160 files. Reused staging/archive, retained actual publicv183 predecessor and pruned19 obsolete generated assets; independent135-file hash/size and delivery transport checks passed. Diagnostic browser18/18 Chromium and18/18 Windows WebKit, Node43, product6, runtime28, strict build/TypeScript/static checks passed. Actual local sidebar4B timing and attribution evidence is in DEVICE-DIAGNOSTICS.md; not a new speedup or phone result.

## Prior publication — reviewed saved-answer recovery, Site v183, 2026-10-27

Public audience/domain retained. Product106af75337a630e1 /135 verified assets, entry index-_PYokBcc.js. Site source ef06668ece37a23a3f5c340e74aca7def5ef99c1; saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_080246da7a08819191f6864310519b7a; deployment appgdep_6adf85a025248191bd895e5367362b64 succeeded2026-10-26T16:54:06.979368+00:00. Saved archive SHA256172db0f0f4b9f0f132c75929a508941cac8e122232d4f90d1532e170a1a4c31a,57149440 bytes/160 files. Reused current staging/archive; retained actual publicv182 predecessor and pruned19 older assets. Independent135-file sizes/hash and delivery transport checks passed.

Existing sidebar public profile updated normally without clearing storage. Developer showed active worker106af75337a630e1 and matching page entry. Quick/Performance choices, Run tests and local report actions are visible. Restored appOffline; detailed logs remainOff, selected models and input file retained. This profile's selected model is not prepared, so no public generation speed is claimed. Actual reviewed generated recovery was verified locally with unchanged backend; final local conflict preview showed Messages and disabled strict Restore. PC prototype907, real IDB2, product6, offline enlarged Help1, runtime28, strict product build/TypeScript/static check passed. No physical phone or sustained performance acceptance.

## Prior publication — source provenance and one rejected-history replan, Site v182, 2026-10-27

Public audience/domain retained. Product23ae43723e1c44af /135 verified assets, entry index-Bx_EYrcy.js; application172ab7e pushed to codex/ui-design-handoff. Site source5b1a0c85ddda74c8156f9e6d8479053c7308347e; saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7b5e8c582e50819185a3c6deb6833acd; deployment appgdep_6adf7bb39dd0819183fc5a0eb2fe2048 succeeded2026-10-26T16:11:46.847261+00:00. Saved tar SHA-25642c0b11aa55e71a33d2249f1748855df379c569c10cd958a8eaea36ca7fc4dbf,57139200 bytes/160 files. Exact135 byte/hash and delivery-transport checks passed. Retains actual publicv181 assets and prunes19 obsolete generated assets; one stage/archive reused.

Sidebar normal Update adopted matching page/active worker, restoredOffline and opened old QA-draft-v179.md v1 original text from its existing result. LogsOff, prior data/pin/defaults retained. Public models remain unprepared; actual4B follow-up/replan/answer/source/reload was verified on the same final build at localhost. No new public inference/download or phone acceptance. Prototype905/coordinator15/combined146/product6, strict product TypeScript/build/check/runtime28 passed; whole quality chain not rerun. Source screenshots in outputs/followup-source.png (local real answer) and current-public-verification.png (public retained source). Slow prefill, extra retry cost, broad language/semantic quality and cross-record disambiguation remain open.

## Prior publication — search completion, Site v181, 2026-10-27

Public audience/domain retained. Product100d2301fc13e22d /135 verified assets, entry index-CLW7y54T.js; application65afc87 pushed to codex/ui-design-handoff. Site source7389df88ce19104df7cc1b64a45b266547239e1d; saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_51ae8cf74a2481919be98304c86ab582; deployment appgdep_6adf75ea4adc8191b89264837c572466 succeeded2026-10-26T15:47:06.947994+00:00. Saved tar SHA-2563485aecce670cd6e24bb9e1f3bf7858d39f956294a932c1daaa0c4d612b92dc1,57139200 bytes/160 files. Delivery verifies exact135 asset bytes/hash and transport; retains actual publicv180 assets, prunes20 older generated assets. One staging/archive reused.

Existing sidebar adopted matching active worker/page through normal Update, returnedOffline, and executed literal search without a prepared model. Old QA-draft-v179.md v1 original Japanese/English text opened from the result source. LogsOff, prior dialogue/attachments/file pin retained. Public source screenshot outputs/current-public-verification.png. Actual search-completion/real4B answer/citation/exactSave was verified separately on the same final build at localhost; no public generation/download or physical-device acceptance claimed. Prototype904/submission25/product6, check/build/strict TS/runtime28 and delivered135 hashes passed. Slow inference and broad semantic quality remain open.

## Prior publication — durable correction review, Site v180, 2026-10-27

Public audience/domain retained. Product `78571b1e36c3e0d6` /135 verified assets, entry `index-DRAd2Xff.js`; application commit `0309d18` pushed to `codex/ui-design-handoff`. Site source `38a8b23962dbe69ef4a014e8c75706ded37fb750`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_262fccd85cfc819197a951708358d788`; deployment `appgdep_6adf6d43e13481919b4ef34f5184f375` succeeded at2026-10-26T15:10:22.148635Z. Saved tar SHA-256 `7a9e466091bf14e246c6bf27c5dae238f211ff1d0f5b03d873e50acc291b9203`,57,159,680 bytes/161 files. All135 size/hash and transport checks passed. Final staging explicitly retained actual public v179 assets rather than either unpublished review candidate.

Existing sidebar profile adopted the release through normal Update after temporary Online, then returned Offline. Standard -> Source first opened a real unapproved profile correction. Escape/normal reload retained it; Input > Review changes reopened identical Before/After at Settings/harness.md v1. Explicit Cancel followed by reload removed the proposal while Standard/Balanced/empty guidance remained. No profile revision was approved in this public trial. Old dialogue/originals retained; detailed logsOff. Developer active worker and page both matched78571b1e36c3e0d6. Screenshot: task-root outputs/current-public-verification.png. Local actual prepared4B correction/reload/Save/history/Undo evidence and final regression scopes are in TEST-RESULTS.txt and PENDING-REVIEWS.md; public trial used the shared profile-review path without inference/download. No physical-device or OS force-close acceptance.

## Prior publication — creation and schedule drafts, Site v179, 2026-10-26

Public audience/domain retained. Product `e9b520a1d40fb091` /135 verified assets, entry `index-CTjwxKtj.js`; application commit `bd6b933` pushed to `codex/ui-design-handoff`. Site source `274d78cca7850aca28045caa553719a5233834ca`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_359c757496b08191939be67bd93c0885`; deployment `appgdep_6adf61b102b48191a42e99c172886914` succeeded at2026-10-26T14:20:51.998466Z. Saved tar SHA-256 `6f5720d6051b2b1ffe26ae5ca8d04fda38c714f71346f8df5b34ef3949bc90ac`,57,128,960 bytes/160 files. Exact135-asset size/hash and delivery gzip/identity/method/offline-shell checks passed. Retained actual public v178 assets; pruned19 obsolete generated assets.

Existing sidebar profile: normal Update after temporary Online, then restored Offline. New file QA-draft-v179.md retained its name and Japanese/English body after Escape/Keep editing; explicit Save createdv1 and ordinary reload/Memory search reopened its exact text. A new weekly schedule retained prompt, weekday and Repeat through Cancel/Keep editing; explicit discard left No schedules. No schedule execution or model acquisition/inference occurred. Developer active worker and page matched the new build; detailed logsOff and existing dialogue/originals retained. Screenshot: task-root outputs/current-public-verification.png. Chromium8/WebKit8 built flow tests and Node/product checks are scoped in TEST-RESULTS.txt; no physical-device or OS-force-close draft recovery claim.

## Prior publication — protect direct-edit drafts, Site v178, 2026-10-26

Public audience/domain retained. Product `6178c8ec9ee2f989` /135 verified assets, entry `index-BKaVmK83.js`; application commit `895824e` pushed to `codex/ui-design-handoff`. Site source `a39f704168b0d9867128cdc2f785768018fea9d8`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_238c432625dc81919ffa6caf6cb36dcb`; deployment `appgdep_6adf5cf495348191bbc3958d828bbb7d` succeeded at2026-10-26T14:00:39.745240Z. Saved tar SHA-256 `e59fc1164e8a82f77c061592d0a04d6d8a2729e084beb4fea23798b82ae8ccaf`,57,128,960 bytes/160 files. Delivery verified all135 exact asset hashes/sizes plus gzip/identity/method/offline-shell checks. Retained actual public v177 assets; pruned19 obsolete generated assets.

Existing sidebar public profile updated through normal Update after temporarily switching Online; restored Offline. Both page and Developer active worker matched6178c8ec9ee2f989. Actual Offline flow created QA-editor-guard-v178.md, edited09:00 to10:00, retained the draft after breadcrumb/Keep editing, and savedv2. A later draft was explicitly discarded; History contained onlyv1/v2 and original09:00. Normal reload, Memory search and reopen retained10:00/v2. Old dialogue/attachments retained; detailed logsOff. No model download/inference or private-data upload. Screenshot: task-root outputs/current-public-verification.png. PC sidebar evidence does not establish physical-device, OS-termination draft recovery or general usability acceptance. See USABILITY-EVALUATION.md and TEST-RESULTS.txt.

## Prior publication — own-device performance and architecture review, Site v177, 2026-10-26

Public audience/domain retained. Product `0557d8f0a3f5ebe7` /135 verified assets, entry `index-BXu_3Y7K.js`; GitHub application commit `a42abef` pushed to `codex/ui-design-handoff`. Site source `f6eefb8832808cfbecfe514536b625789e2a38e8`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_5944056b06bc81918a42ab02a37301f2`; deployment `appgdep_6adf113507c8819188e62a13ea196f79` succeeded at2026-10-26T08:37:26.723275Z. Saved tar SHA-256 `9d3df0e77d9859c14fad64aeb280f28245a8af9c89921e333fbecf44f827eb32`,57,118,720 bytes/160 files. Exact staging hash/size and delivery transport checks passed; retained actual public v176 assets as predecessor.

Existing sidebar public profile: temporarily switched Online, applied Update, verified page bundle and Developer active worker both0557d8f0a3f5ebe7, and restored Offline. Existing dialogue and attachments remained. Settings > Developer > Test options > Performance > Run tests completed baseline checks and explicitly reported selected4B model-files-not-ready; no download, model change or claimed generation throughput. Copy report became available. Detailed logs remain Off. Screenshot: task-root outputs/current-public-verification.png.

Actual prepared4B performance was measured separately in the local sidebar, not on the public origin: 60 input/128 output tokens,42192ms load,3012.515ms first token,17245ms generation,7.42 end-to-end tokens/s. This single development-PC run does not establish quiet-device, thermal, quality, iPhone or sustained performance. See TEST-RESULTS.txt and ARCHITECTURE-REVIEW.md for bounded evidence and remaining architecture work. Final root169, prototype897, product6, Chromium Developer17 and Windows WebKit17 checks passed; no physical-device acceptance claimed.

## Prior publication — public sidebar audio/PDF/video, Site v176, 2026-10-26

Public audience/domain retained. Product `9258580d6a72e027` /135 assets, entry `index-BaxdO8IF.js`; GitHub application `b7da76a`. Site source `261e5486fa0e0f58180b6eaaa26fd5ba8072338c`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_e8fac0d47d7c81919f46499e924e19b3`; deployment `appgdep_6aded94e46d08191bf4213b34688f6ec` succeeded at2026-10-26T04:38:53.237595Z. Local gzip archive22,874,150 bytes, SHA-256 `005c8299ab938b66a16debee205045e120b282eef96afd53ee7ee74e976054dc`; saved tar57,108,480 bytes/160 files. One stage/archive reused. Final staging explicitly retained the actual public v175 manifest rather than the unpublished intermediate PDF-only build. Exact delivery transport verification passed. Server build, sidebar page and Developer active worker matched the new build.

Actual existing Codex sidebar profile: explicitly prepared Whisper tiny43.6MB and selected the already local LFM350M for testing. v174 audio extraction succeeded but its final model answer failed shape validation. v175 (`1f7ff35f9250e901`, source `aa7913a538255bf8a3ab2c45f2ddb23810b025a8`, deployment `appgdep_6aded65bad688191bd4d993e1c8b1477`) added bounded single-input verbatim recovery; actual audio answered `472`, with transcript revision1/estimated00:00–00:03 citation and a playable original WAV. Reviewed Save kept exactly472. The audio execution code is unchanged in v176; its saved file was reopened there.

v175 PDF reading extracted all3 pages, but `this PDF` missed the direct-input noun recognizer and planning failed with Competing dialogue target. v176 fixes this scope binding. The same original/question now generated `FIR-2958`, cited Page1 and opened the rendered original PDF page. Reviewed Save preserved the exact answer. Optional PDF assets were explicitly prepared for the active build; missing assets were not fetched during Offline inference. This is text-layer PDF evidence; scanned-page OCR was not selected or accepted by this run.

The real v175 video attempt exposed frame-reply scope overwriting sampled-video provenance. v176 projects only model identity. Actual v176 repeated the original WebM, processed3 frames at2.300/7.100/11.800s plus Whisper audio, and generated `Maple 42` from the speech. Source preview showed the bounded coverage/model revision and transcript; original video opened at5.001s, duration14.2s, and keyboard playback yielded5.011672s/pausedfalse/no media error. Frame replies in this audio-question trial were the unhelpful `CU`; visual-description accuracy is not accepted. Do not treat processing3 frames as understanding the whole video. Reviewed Save preserved exactly Maple42.

After ordinary reload, Memory/Home/Inbox reopened all3 files with exact bodies: QA-public-audio-v175.md=472, QA-public-PDF-v176.md=FIR-2958, QA-public-video-v176.md=Maple42 (with the original space between Maple and42). Old dialogue/workshop/QA notes retained; no storage purge. Text4B/DecisionOmni600M/Whisper tiny/VisionNone selections restored, appOffline, detailed logsOff. Native CUA pointer/AX/screenshot delivery became unreliable after video generation; DOM-based CUA UI interactions in a fresh sidebar tab completed citation/playback/Save/reopen checks without changing origin/profile or using an external browser. Screenshots were available for audio source/Save and PDF source/page; final video capture remained unavailable. This capture/control issue has no confirmed product-code cause.

Regression: red/green answer recovery, PDF binding and video metadata cases; final full app863/863, turn-intent23/23, focused input7/7 and video10/10, product6/6, static/pins/build and TypeScript passed. This does not repeat the whole test:quality chain. Local evidence: task-root outputs/sidebar-media-saved-checks.json and sidebar-media-*.png. App Offline is not OS network isolation; no iPhone/Android, general ASR/visual quality, arbitrary-codec, timing or sustained-performance acceptance is claimed.

## Prior publication — public sidebar Vision acceptance, Site v174, 2026-10-26

Public audience/domain retained. Product `b0a183e26d92300b` /135 assets, entry `index-MdpYbWpr.js`; GitHub application commit `eb3d3786c2712783ec9f05a3d174304b28e43899`. Site source `7d5baa3a263cfd7905b738b2c5864ea20d299e5a`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_845f5dca48d4819193f37ad3cbccb26b`; deployment `appgdep_6aded325cb848191ae16780cb21c6eb2` succeeded at2026-10-26T04:12:38.621238Z. Local gzip archive22,874,258 bytes, SHA-256 `e90910e49f3f94d5e27987bb4cf6562539940c10b60c61188f65ae77e965e34a`; saved tar57,108,480 bytes/160 files. One stage/archive reused;25 older generated assets pruned with current/previous builds retained. Exact delivery transport checks and server build/entry passed.

Actual existing Codex sidebar profile: on v173 imported13 pinned local Vision files, explicitly prepared the missing optional runtime, returned app Offline, generated `MAPLE-6381` from the synthetic image, opened the current observation/model revision and original PNG through the citation, reviewed the identical generated content before Save, and reopened the saved file after ordinary reload. This exposed a stale recovery-status defect and misleading preparation labels. v174 clears only the submitted interruption placeholder on successful answer completion; intermediate updates/explicit statuses remain. Preparation now says Files verified/Prepare rather than implying runtime readiness. Red regression then focused133/133, app860/860, Settings browser8/8, check/build and product6/6 passed.

After one normal sidebar Update, page bundle matched v174. Another attachment ran real Vision and returned `MAPLE-6381`, with a new revision1 observation and the same pinned model revision. Citation preview and exact Save passed again; after ordinary reload the latest answer retained its citation and had no interruption label. Memory/Home/Inbox reopened `QA-public-Vision-v174.md` containing exactly `MAPLE-6381`. Prior dialogue and notes retained; no storage purge. Original text/decision selections unchanged. Local screenshots: `outputs/sidebar-vision-final-source.png`, `outputs/sidebar-vision-final-saved.png`. This is a real public PC sidebar workflow in app Offline mode; no OS network blocking, iOS execution, exact latency, token throughput or general visual-quality claim. Prior v173's false status remains historical data; no old conversation was rewritten.

## Prior publication — offline Vision import, Site v173, 2026-10-26

Public audience and babelshelf.com retained. Product `9873e37317e6a138` /135 assets, entry `index-ByTqck4w.js`; canonical GitHub application commit `b5d6e80c134d0834f47d7c17921a386d31e4c490` on `codex/ui-design-handoff`. Site source `e41e8140e5e3c99043651dd0454f16ada594cd4b`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_cf67430aa2c481919db497f93f983a6a`; deployment `appgdep_6adebe31ad0881918b2dd791b3d94653` succeeded at2026-10-26T02:43:19.197667Z. Local gzip archive SHA-256 `ed0cd87e8e826a1adde120d7e05b78e646a3e63dea3717903747ac4d8bdefdb7`,23,413,396 bytes; saved uncompressed archive58,664,960 bytes/166 files. Current stage/archive reused,19 obsolete generated assets pruned, current and immediately previous public asset sets retained. Exact delivery transport verification passed before packaging; public build.json confirmed the new build/135 assets/entry.

Actual Codex sidebar browser verification: switched temporarily Online, clicked Update once, and Developer showed active worker `9873e37317e6a138` with page `index-ByTqck4w.js`. Old dialogue and prior workshop note remained. Returned Offline. Calculator `(84 + 16) / 5` returned20. Created a clearly marked local QA note through the review form; ordinary reload retained dialogue, selected file and saved note. Reopened it through Memory/Home/Inbox, directly edited only this QA note, and History displayed unchanged v1 plus corrected v2. Removed only its input pin afterward; no original/user data was deleted. Models retained Bonsai2 4B/Open d1 Omni600M; the new local LFM2-VL model/file actions were present. Detailed logs remained Off. Screenshots are local `outputs/sidebar-public-build.png` and `outputs/sidebar-public-history.png`.

Root Node regression169/169 passed in this publication turn. Exact application artifact's prior focused checks: app859/859, intent/scope/open23/23, product6/6, Settings browser8/8 and build/static/runtime checks passed. Real offline Vision generation/source-preview/unchanged Save/cold reload was verified separately on Windows Chrome before publication; it was not rerun in the existing public sidebar profile and its model selections were preserved. Sidebar app Offline is not physical network disconnection; ordinary reload is not a phone cold-start test. iOS/Android, sustained GPU behavior and broad media/model quality remain open.

## Prior publication — exact planner preparation, Site v172, 2026-10-23

Public audience retained. Product `a79683ee005b5cca` /134 assets, entry `index-BoWqGznP.js`; source `af5dffc070563e499751818054caab830e6f30c6`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_a8b8edc9338881919969fb27a677eef6`; deployment `appgdep_6adb478e27848191a992996312551a26` succeeded at2026-10-23T11:40:17.331129Z. Saved tar SHA-256 `df55006137cac1adb1f401f27b910ec50a41cfc6e6341b59ded518cb178a3ffd`,57,036,800 bytes/159 files. Stage/archive reused;19 obsolete generated assets pruned, current/previous builds retained, exact transport verification passed.

Public server build and SW matched before one explicit sidebar Update. Developer verified active worker `a79683ee005b5cca` and page `index-BoWqGznP.js`, with dialogue retained and app Offline. The first real LFM350M retry reached Compacting, then Context Incomplete after page restart; cause unknown. One follow-up completed actual compaction through20 of21 prior turns and planner generation, ending No matching notes. Planner selected read/path rather than search;1468 input/24 output,114009.670ms wall,111095.469ms prefill,0 cache, runtime threads4. Context overflow reproduction is resolved for this flow; semantic quality, product speed and phone acceptance remain open. Test LFM unloaded, original4B/Open d1 Omni600M selections restored, detailed logsOff. Controlled regressions116/116, prototype788/788, product5/5, built context1/1 and check/runtime/build passed.

## Prior publication — input-file context and status spacing, Site v171, 2026-10-23

Public audience retained. Product `9a42522701bd33b0` /134 assets, entry `index-BNxYuw7y.js`; source `a360ea9df4641815513b49a8e8b0dec42f516129`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_fa7c42b110848191b2e32335645aee46`; deployment `appgdep_6adb4305f90c81918ae379324cb70e01` succeeded at2026-10-23T11:20:53.099566Z. Saved tar SHA-256 `6efd6ae2c43a0cfa5905e6be4eb45dcec4ae5625b5540a435be81941eb2f681d`,57,026,560 bytes/159 files. Current stage/archive reused;20 obsolete assets pruned, current/previous builds retained; exact delivery checks passed. Server build/SW matched before sidebar update.

v170 (`7d5d52aee0ffb0b6`, index-CxZiumtn.js) introduced visible, removable input-file context. Source `5654e5ac4c39e7890c85eefde1ac8a8cf9849e06`; deployment `appgdep_6adb41267bb081918053d45d7b5f9ec1` succeeded at2026-10-23T11:12:54.846054Z. Its actual public screenshot exposed status-toast overlap with the new row; v171 uses measured composer height plus computed bottom margin. The overlap regression failed before the fix and passed afterward, alongside44px/200%/offline draft/context/file-preservation and arithmetic checks2/2. Working-file19/19, prototype784/784, root159/159, check/runtime/build and product5/5 passed; Help/Licenses offline+200% passed before the final spacing-only follow-up. No protected mobile runtime changed or physical-device acceptance claimed.

## Prior publication — stable planner history layout, Site v169, 2026-10-23

Public audience retained. Product `206c22a1979f9135` /134 assets, entry `index--W34LfZz.js`; source `e85d7ea23c044a408d4f392f6eebfae42438601a`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_0f28bd607c448191900bf4453d5bc9ed`; deployment `appgdep_6adb3cd614748191a46a4e52a1e06f8a` succeeded at2026-10-23T10:54:31.153895Z. Saved tar SHA-256 `bdef85b8807664b0e7c6a89ceb244bb5535e65b3bbdc8c076cefa8ac5a7f9ae7`,57,026,560 bytes/159 files. Current archive/stage reused;19 obsolete generated assets pruned with current/previous builds retained; delivery checks passed. Public server build and SW matched before explicit update.

The planner serializes complete retained dialogue ahead of volatile selectors, preserving every field/role/scope/constraint and canonical original. Red prefix regression followed by conversation90/90, root159/159, prototype782/782, static/runtime/build and product5/5 passed. The actual local prompt/schema/adapter comparison reused718/868 tokens with exact plan parity; original QA overconstraint and subsequent unchanged-output parser validation remain recorded in TEST-RESULTS.txt. It does not prove a complete product-flow speedup or physical-device acceptance. Site-source push remains separate from the dirty main GitHub checkout.

## Prior publication — explicit arithmetic grouping, Site v168, 2026-10-23

Sidebar adoption completed on one Refresh. Developer reported Active worker `358e8a513f5911ca` and Page bundle `index-DiTQivgI.js`. App Offline; original4B/D1 choices restored, test LFM unloaded, detailed logs Off. Repeating the exact failed question returned `(84 + 16) / 5 = 20` with only Calculate activity and the unchanged v2 package fingerprint. Existing notes/dialogue, including the earlier wrong answer, remained. Screenshot and bounded before/after evidence reuse task-root outputs/current-public-verification.png and current-product-prompt-cache.json.

Public audience retained. Product `358e8a513f5911ca` /134 assets, entry `index-DiTQivgI.js`; source `96056d5d5c6a7573c0c64b5a1e7975a00e6074e5`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_bb366a43b44881918f4b1cd32931ac2e`; deployment `appgdep_6adb38b36b008191a8d3493029a04f69` succeeded at2026-10-23T10:36:49.630108Z. Saved tar SHA-256 `46d0e9040c79e13d7ddf09194ed3a15b58e10c4a189da2793879e0e1728abb2f`,57,026,560 bytes/159 files. Reused current archive/stage;21 obsolete generated assets pruned, current/previous builds retained; delivery byte/gzip/method/offline-shell checks passed. Server build and SW matched before the explicit sidebar update.

The v167 real product loop had0 reused tokens despite synthetic cache reuse, and one model-selected arithmetic expression lost grouping. v168 preserves this fully explicit expression at the input boundary and keeps calculation execution in the existing trusted package. Controlled parser/tool14/14, prototype781/781, built Chromium network-offline three-case browser flow1/1, static/runtime/build and product5/5 passed. The root159/159 result precedes this app-only follow-up. This does not prove generic planner quality, product cache speedup or physical-device performance. Main GitHub checkout remains separate from the pushed Site source.

## Prior publication — resident LFM prompt reuse, Site v167, 2026-10-23

Public audience retained. Product `4b1f5391a84e9868` /134 assets, entry `index-C8gB6Er2.js`; source `223673cb95777e4e7f87ec8189612e94d6c04303`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_1d988a785cf08191909dd9938be546fd`; deployment `appgdep_6adb3542b05081918de1a241a812f5f1` succeeded at2026-10-23T10:22:10.933504Z. Saved tar SHA-256 `eb864650101034fbf468bc93ee0ab7614bc3607fe4d07c97522f5f9b9877272a`,57,927,680 bytes/161 files. Current stage/archive reused;21 obsolete generated assets pruned while current/previous build assets remained. Exact delivery byte/gzip/method/offline-shell checks passed.

Server build/SW matched before one explicit sidebar Refresh; the live page then used `index-C8gB6Er2.js` and retained earlier dialogue. Returned to app Offline. Real product tool-flow evidence is recorded in TEST-RESULTS.txt when complete. The synthetic actual-runtime prefix QA found matching cached/fresh outputs and reuse, but retains its failed uppercase-format assertion; separate actual Stop/reload passed. Root159/159, prototype780/780, adapter19/19, product5/5, static/runtime/build passed. No physical-device or memory/thermal result. Site-source push is separate from the dirty main GitHub checkout.

## Prior publication — native inference measurements, Site v166, 2026-10-23

Public audience retained. Product `23a13fec8b12a77b` /134 assets, entry `index-N6wME9fY.js`; source `fe36ba01ef02e00352018e0972ed35edb7c83648`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_8f688e0bd3f48191af3c144c974bfd0b`; deployment `appgdep_6adb2e9ddc5c81919c3ad82e84b8b5dd` succeeded at2026-10-23T09:53:48.283643Z. Saved tar SHA-256 `137becdf9c1d3946dbf18159c2ce5953a84b941ff8bf9fb2c07d6bb89eb46ce3`,57,927,680 bytes/161 files. Current archive/stage reused; delivery checks passed.

Server build and worker verified before one sidebar Refresh. Developer confirmed the matching active worker and entry. Actual D1/text/calculator request returned25 with native prefill95.338s, decode2.165s,1524/22 input/output tokens,0 cached tokens and requested/reported threads4. App Offline and original4B selection restored; test text model unloaded; existing dialogue and notes retained. This is Windows IAB evidence, not iOS, thermal, CPU utilization or broad model-quality verification. See TEST-RESULTS.txt and current-site-release.json. Site source pushed; main GitHub tree remains separate.

## Prior publication — bounded planner metrics and compact instructions, Site v165, 2026-10-23

Public audience retained. Product `adc364fa479d9880` /134 assets, entry `index-DcawB4OH.js`; Site source `fe43ad29baea4d77d34f0269a5b4ce1b141a49ca`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_3e15959009d08191829d97d8779a9527`; deployment `appgdep_6adb2b147d8081919bd5b3a3270ccffc` succeeded at2026-10-23T09:38:44.298936Z. Saved tar SHA-256 `2093ebda574c02903ced347a6f1b40cf35e80ea01b0f5f1fb582738a19b07057`,57,026,560 bytes/159 files. Reused current archive/stage, pruned21 obsolete generated assets, retained current/previous builds; delivery checks passed.

Server build and worker verified, then one sidebar Update adopted the matching active worker/page, retaining dialogue. Offline restored. Actual custom LFM2 planner and math.calculate v2 returned25. Generation wall time was92.647s at1484 input/22 output tokens, versus v164's101.006s at1589/22; this single run with growing retained dialogue is not a controlled benchmark. Original4B selection restored and test text model unloaded. Help and Licenses pages rechecked. PC regression and limitations are in TEST-RESULTS.txt. Main GitHub work is separate from the pushed Site source.

Prior v164 (`7a77ddfb729fa4bb`, index-B70wVPJv.js) introduced bounded planner metrics; Site source `861c6a98217eaf01e71c702d3fb845036a87ad89`, deployment `appgdep_6adb2806dd7c8191861855e3d8556f12` succeeded at2026-10-23T09:25:44.021209Z. Actual baseline first-content time98.621s versus90.480s after; neither is an isolated prefill measurement.

## Prior publication — complete Decision context budget, Site v163, 2026-10-23

Public audience retained. Product `58fd59bdd40588d9` /134 assets; Site source `6ab3f4931595782b5df51ea6cd86bdb64d8df048`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_2412e7fc58148191b2e9fe556d0653c3`; deployment `appgdep_6adb2485d4ec8191aa581792e9080c6c` succeeded at2026-10-23T09:11:01.426014Z. Archive SHA-256 `6e39130198c0b8a9e93be197e6f83a4c53c52405d8e61d902a453513b0f61009`,57,702,400 bytes/160 files. Reused staging/current archive and pruned19 obsolete assets, preserving current/previous builds. Delivery checks passed.

Server build/worker verified before one sidebar Refresh. Active worker and `index-fznAPmpb.js` matched; existing dialogue remained and app returned Offline. Actual prepared D1 successfully classified the standard arithmetic request (273 tokens,2759.295ms, reported WebGPU), then the actual custom LFM2 text planner selected calculation and math.calculate v2 returned25. Planner activity took approximately101 seconds and remains a latency issue. Original4B selection restored and test text model unloaded. This is Windows IAB functional evidence, not a physical-device or comprehensive performance result. See TEST-RESULTS.txt and task-root outputs/current-site-release.json.

## Prior publication — unresolved intent routing, Site v162, 2026-10-23

Product `e95627d86ff31f72` /134 assets, entry `index-DcpF1tqX.js`; Site source `4c13abe3213c7fcae498917d2d2ba8ab66927d32`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_bd5c6fabd2488191a8f821788dc4d277`. First deployment `appgdep_6adb2126e670819188c39d8a0d384217` failed Unauthorized. After owner/public verification the same saved artifact retry `appgdep_6adb21833e8c8191ada11c99ecd68bd3` succeeded at2026-10-23T08:57:55.387904Z. Archive SHA-256 `c3cdfaf08c7c9e8c26526f24c733790030f87ea2b025762fe659ce37617b2916`,57,026,560 bytes/159 files. One sidebar Refresh adopted it. Actual custom LFM2 calculator request succeeded through the text planner; the preceding D1 option-budget failure prompted v163. No browser data reset.

## Prior publication — bounded tool argument recovery, Site v161, 2026-10-23

Public audience retained. Product `8cd1e8a1a6d0adfd` /134 assets; Site source commit `773143c20f8c98202bd89c2b61126ad429dc907b`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_ff03d513ffc481918d850b61f1eab316`; deployment `appgdep_6adb1ec8e9dc81918f666cda77fbf586` succeeded at2026-10-23T08:46:21.686650Z. Archive SHA-256 `92d72fceb0c2c74041acf5e728c42349c9e1e114ed60fc8d6bb61a1415c3b19d` /57,026,560 bytes /159 files. Reused staging and current archive; current and immediately previous hashed assets retained; delivery checks passed.

Server build and worker were verified before one sidebar Refresh. Active worker `8cd1e8a1a6d0adfd`, page `index-DpjCQww_.js` and retained earlier dialogue were observed. Returned Offline; actual Calculate17*19 produced323 with matching math.calculate v2 package receipt. Public-origin isolated PC-browser trial passed after network-disabled reload, including real custom code, schema rejection, Stop and timeout. Coordinator9/9, prototype775/775, root157/157, focused loop/adapter/activity33/33, product5/5 and custom runtime/UI28/28 passed locally. The controlled planner recovery tests are not evidence of real-model repair quality; no physical-device test occurred. See TEST-RESULTS.txt. Main repository work remains separate from the pushed Site source.

## Prior publication — isolated offline Worker delivery, Site v160, 2026-10-23

Public audience retained. Product `d3494e4bcd97663b` /134 assets; Site source commit `370f59eacc2d7cf84bcfdfd0fcbc72b47ee7bdd6`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_9e1018bc800081919a9b40be2c2198b7`; deployment `appgdep_6adb19e85d9481918e28a557882558a4` succeeded at2026-10-23T08:26:35.039329Z. Archive SHA-256 `09c9b125ebb8090580ca8e94d13f85f94abe0fb1d8caede4adfbb30271c60da8` /54,384,640 bytes /140 files. Reused current archive/staging;21 obsolete generated assets pruned; delivery checks passed.

Sidebar browser CDP recorded `Network.loadingFailed` for `/assets/custom-tool-worker-fnrkIEsr.js`: `net::ERR_BLOCKED_BY_RESPONSE`, blockedReason `coep-frame-resource-needs-coep-header`. The production service worker wrapped cached navigation with COOP/COEP but returned cached Worker entry responses without COEP. The previous isolated PC-browser test meant an isolated test profile, not a cross-origin-isolated page: it prepared assets and disabled networking but never reloaded. Adding a network-disabled reload and checking crossOriginIsolated reproduced the real failure locally before the fix.

The fix centralizes the isolation response wrapper after current/shared/historical local cache resolution, for navigation and worker/sharedworker destinations. Ordinary subresources and external-request policy are unchanged; verified cached bytes are not rewritten and missing files are not fetched. Node coverage checks all three cache sources for both Worker destinations. A temporary test-fixture hash-length mistake in the shared-cache case was corrected to the existing8-character asset contract; it was not an application defect. Root157/157, product-worker24/24, product acceptance5/5, static/runtime integrity/build, and update-retention/offline-reload1/1 passed. The strengthened built offline-reload tool trial passed locally1/1 and against the real public origin1/1, including actual code, absent fetch, schema rejection, Stop and bounded runaway code. Existing build chunk-size warning remains.

Server build and SW verified at08:26:51GMT. One explicit sidebar Refresh adopted Active worker `d3494e4bcd97663b`, page `index-2X20R2D8.js`. Returned Offline; Check local files verified the existing QuickJS assets without preparation/download; the restored synthetic user.runtime-check pair then returned actual length3 and network undefined. The prior public IAB failure is resolved for this flow. Screenshot at outputs/current-public-verification.png shows the result. The synthetic pair was returned to recoverable Trash afterward. No new external browser UI, cache purge, phone test or model/GPU performance claim. Actual browser-network blocking/reload is covered by PC Chromium; IAB run used app Offline policy. Site-source push remains separate from main repository changes.

## Prior publication — custom-tool startup errors, Site v159, 2026-10-23

Public audience retained. Product `86f365df82ee2078` /134 assets; Site source commit `7fce35d7bfe3fa4279984b0329cde258790aeed1`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_98b74bd72c208191a7ead7fad15e7912`; deployment `appgdep_6adb169031c08191822ac6f9fb36deee` succeeded at2026-10-23T08:12:20.780319Z. Archive SHA-256 `1266e361897b2f51b9ce4a3338c62704d0b116dbf1ccbe2ffeaa4b9600b6229a` /57,088,000 bytes /161 files. Current staging/archive reused and17 obsolete generated assets pruned. Delivery checks passed.

Interpreter initialization was outside the worker's try/finally: a failed WASM request waited for the10s outer timeout. It now returns a fixed startup error and releases allocated resources. Worker module errors before the execution signal also report startup failure instead of blaming package code. No raw exception text is exposed. Actual fault-injection browser regressions first failed for these two cases and passed after the fix. Node root156/156, focused runtime/trial12/12, custom-tool browser28/28, product acceptance5/5, build/static checks and built offline trial1/1 passed. Existing chunk-size warnings remain.

Server build and SW verified at08:12:33GMT before one explicit Refresh. Sidebar IAB then showed Active worker `86f365df82ee2078` and page `index-2X20R2D8.js`. Verified custom-tool assets again, restored Offline, and ran a saved no-capability tool with synthetic JSON. Public IAB still fails with `Custom tool runtime could not start`; this proves failure before the execution signal, not its underlying browser cause. The exact built tool succeeds through the same sidebar at http://localhost:4197/ (length3; fetch undefined). Public-origin isolated PC Chromium also passes the full offline trial/Stop/retry/timeout workflow1/1. Do not confuse the three environments or call public IAB fixed. Old127.0.0.1:4187 and:4197 cached shells were observed; their storage was preserved, and the former's temporary connection toggle was returned Offline.

Only the agent-created public user.runtime-check pair was moved to recoverable Trash. Screenshot/current release metadata preserve the actual failure. No physical phone, GPU benchmark, model quality test or user-data purge. Site-source push is separate from the main dirty repository.

## Prior publication — saved tool trials, Site v158, 2026-10-23

Public audience retained. Product `7ab96501873ac962` /134 assets; Site source commit `cb03e40713debde92b1ba44970509993ced407e8`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7d5d4fefee348191bf0638cb4bb4ff8c`; deployment `appgdep_6adb11122f9c8191b5dfc342c0d32be3` succeeded at2026-10-23T07:48:06.704012Z. Archive SHA-256 `c8378b1173f708b62ea8d534111bcf02c3afb2f12b78a71f8edc50b7b71c46b7` /57,016,320 bytes /157 files. Current archive/staging reused;17 obsolete generated assets pruned; transport/binary checks passed.

Saved custom source files now offer an explicit Test tool sheet. It reuses production package validation, source identity, local-only runtime verification and disposable QuickJS execution; no active profile or knowledge changes. Declared capabilities are shown before Run test. Source changes invalidate results; inputs/results are ephemeral. Read TOOL-PACKAGES.md for the exact boundary.

PC root156/156, prototype775/775, custom-tool/runtime/UI26/26, production acceptance5/5, local built offline trial1/1 and Help/Licenses1/1 passed. A separate isolated Chromium run against the real public origin also passed the trial flow with browser network disabled after preparation: real code result, absent fetch, schema rejection, Stop/retry and infinite-loop timeout. Existing chunk/dynamic-import warnings remain.

Direct server build/SW confirmed before update (07:48:33GMT). Sidebar IAB adopted matching worker and `index-DZfVx8ji.js` on one Refresh, but its actual simple code trial failed with `Custom tool failed · inspect package source and selected capabilities` after verified runtime preparation. IAB console had only an unrelated Model worker stopped message; the actual failure cause remains unproven. Do not call this IAB execution compatible. The exact public origin succeeds in isolated PC Chromium, narrowing but not solving the difference. Screenshot/current release metadata preserve the failure. Only the agent-created user.trial-check source pair was moved to recoverable Trash afterward; no existing user records were deleted. Returned Offline. No physical phone or model/GPU benchmark performed. Site-source push is separate from the dirty main repository branch.

## Prior publication — tool draft retention, Site v157, 2026-10-23

Public audience retained. Product `b03f260cda30b3dd` /132 verified assets; Site source commit `b4bee6810ec22187e08f22a8dad94f44ac29b803`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_2700ef74ae2c8191bf690eb06c336070`; deployment `appgdep_6adb0d255f308191970f60c4418486b5` succeeded at2026-10-23T07:31:18.626840Z. Archive SHA-256 `766c110a7e04bcc92e5c75c59b5b9b263161192c331f464de5a4d49edbd90f06` /57,006,080 bytes /155 files. Reused current archive/staging, pruned17 obsolete generated assets, and passed binary/offline-shell delivery checks. No knowledge/model storage cleanup.

Tool creation now retains its unsaved in-session draft across sheet dismissal/navigation. Resume and explicit Discard are separate; a new chat request does not overwrite an existing draft. In-app refresh is blocked while a draft remains. Successful Save clears the draft after committing the inert source pair; enabling still requires profile selection. Help states the in-session boundary. Browser crash/external reload recovery remains absent.

Regression first reproduced source loss on reopening. After fix: root Node156/156, PC custom-tool/runtime/UI25/25, static/runtime checks, production build, acceptance5/5 and rebuilt offline Help/Licenses1/1 passed. No real-model generation, physical phone or performance claim. Existing large-chunk/dynamic-import warnings remain.

Direct server build/SW verified before update (07:31:48GMT). Sidebar IAB adopted page `index-LG4UTX0Z.js` and Active worker `b03f260cda30b3dd` after one explicit Refresh. Typed synthetic draft source, closed/reopened it, verified unchanged code and blocked refresh, then discarded only that unsaved synthetic draft. Returned Offline. Evidence reuses outputs/current-public-verification.png and current-site-release.json. Main repository remains separately uncommitted; Site-source push is not a GitHub main merge.

## Prior publication — shared proposal budget, Site v156, 2026-10-23

Product `ad8546cd5655b0ba` /132 assets; source commit `de46dacd978749d26de2b587496e7e99289f036f`; deployment `appgdep_6adb0a1c4d50819192dad80409f7dcdf` succeeded. Shared output allowances replaced inconsistent fixed limits for reviewed proposals and inert tool drafts; exact selected-engine counts,160-token margin,256 minimum and4096 cap remain. Root156/156, prototype772/772, focused PC UI3/3, static/build and acceptance5/5 passed. This did not establish model output quality. The subsequent get_site confirmed version156 before the v157 publication.

## Prior publication — paired tool source review, Site v155, 2026-10-23

Public audience retained. Product `511d8b21dac29c5e` /132 assets; Site source commit `f17c8de67f4072ddce9ddc4be4048c03cbd4eaf0`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_eba333e2a3548191bdaf32e44ac301b2`; deployment `appgdep_6adb07b8cd888191904e8c2c07c851fe` succeeded at2026-10-23T07:07:57.167844Z. Stored archive SHA-256 `04478e732688a173dea6e7651b81a461e319a4237cde7525f8dba7a7db5268a9` /57,006,080 bytes /155 files. Exact shell/binary delivery checks passed. Reused current staging/archive paths and pruned17 older generated assets; no model/user storage cleanup.

Tool source proposals include the unchanged paired source as untrusted reference and pin its canonical version before inference. Approval refuses a valid concurrent companion edit, preserving atomic notes/receipt writes. Root Node156/156, prototype768/768, focused source/profile/semantic23/23, static checks, build and product acceptance5/5 passed. PC Chromium existing custom tool/runtime/UI23 passed; the new integration's initial test-navigation timeout was corrected and its focused rerun passed1/1. That integration verifies Memory companion edits, rejected approval with no writes, fresh approval and Undo. No new real-model generation, physical phone, GPU performance or thermal claim.

Before requesting the sidebar app update, direct no-cache build.json/sw.js responses both identified511d8b21dac29c5e (server Date07:08:14GMT). The existing IAB app then adopted page `index-6jMQhtqQ.js` and Developer Active worker `511d8b21dac29c5e` after one explicit Refresh. Returned Connection to Offline, without clearing data. Screenshot/release metadata reuse outputs/current-public-verification.png and current-site-release.json. This successful observation does not explain the earlier v154 stale first refresh. Main GitHub worktree remains separately uncommitted; Site-source commit/push must not be reported as a GitHub main merge.

## Prior publication — Memory tool discovery and fault isolation, Site v154, 2026-10-23

Public Site v154 preserves its audience. Product `65cc0a76c2e0f41e` /132 assets; source commit `de4e2d3728afc1ee7084bf22dda0dcbb182a85c4`; version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f883d166cecc81919714be1a4a517b67`; deployment `appgdep_6adb022091b4819182a3c69913f80aa7` succeeded. Stored archive SHA-256 `3c31deaa7afebf2123222259cb10f0dc5856af71054e8846c6d7b894f9c9b94a` /57,006,080 bytes /155 files. Delivery checks passed; current staging/archive paths reused and17 older generated assets pruned.

Harness proposals discover inert custom tool metadata from snapshotted Memory sources; selected source dependencies remain pinned for approval. Unselected invalid packages no longer block the active registry. Focused Node27/27, prototype766/766, Windows Chromium actual QuickJS/Settings23/23, product acceptance5/5, static check and build passed. These are PC contract/runtime checks, not LLM planning quality, iOS or GPU performance proof. The sidebar initially remained on v153 after Refresh. Direct server build/SW reads then confirmed v154; a second explicit Refresh adopted Active worker `65cc0a76c2e0f41e` and bundle `index-BgUsRfsH.js`. Dialogue remained present and connection was returned to Offline. The first stale-update cause remains unproven; no browser data was cleared.

## Latest publication — bounded settings proposal context, Site v153, 2026-10-23

Public Site v153 preserves the existing audience. Build `2b90787cef535b69` /132 assets, source commit `45fe83527f882fdcec3bcaa455d4c051a5c05cb0`, version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_47c65d3611c88191a73aab6f8e071b65`, deployment `appgdep_6adaffa63b608191952b0b12fe00db21` succeeded. Stored archive SHA-256 `63c5af61cba81aee99b2bae1424016b70a0f889970f48d34d278a9324247a5aa`,56,995,840 bytes /155 files. Staging/archive paths reused;17 older generated assets pruned; delivery byte/transport checks passed.

Setting proposals use editable-only context, registered model labels/IDs/language choices and a bounded context-aware generation allowance. Canonical metadata, approval, history and CAS remain intact. Focused Node20/20, prototype763/763, product acceptance5/5, static check and build passed. No new device/model generation or measured speed/quality result. The retained sidebar IAB tab applied the update through Online > Refresh, loaded `index-Kqos_dM6.js`, retained existing dialogue, and returned to Offline. No browser data was cleared.

## Latest publication — Assistant guidance draft safety, Site v152, 2026-10-23

Public Site v152 preserves the existing audience. Build `c7eba87efb7f6dad` /132 assets, Site-source commit `6dcf972606d489c5f4463c7d22d8d30634c9b63c`, saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_69a481eaa8388191aff384ce0f4207a4`, deployment `appgdep_6adafd6b0444819194706797cc2acddb` succeeded. Stored archive SHA-256 `5323d29c366ce62ffc2eb90d5b57f6f179f7603125512e4d37b780ffc7e92b9f` /56,995,840 bytes /155 files. Current archive/staging paths reused;16 obsolete generated assets pruned.

Unsaved Assistant guidance survives navigation, blocks app refresh, and stays visible on a conflicting save. Conflict UI exposes the saved value and explicit Discard; canonical expected-record checks/history are retained. Windows custom-tools UI11/11 and rebuilt offline Help/Licenses1/1 passed, plus static/runtime integrity/path checks and production build. No iOS/model performance claim. The existing sidebar IAB tab applied the update with Online > Refresh, loaded `index-DBS0RvYK.js`, then returned to Offline. Help/Licenses entries and license search/package expansion were verified without clearing existing browser data.

## Latest publication — Offline Help and Licenses, Site v151, 2026-10-23

Public Site v151 preserves the Public audience at `https://babelshelf.com`. Source commit `9893cad830e93fa91bd8997cba381cddf334989b` packages product build `9263e3940a3cc9c9` /132 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7963ff5f6fdc8191a1111b1f8706f8a8`; deployment `appgdep_6adafac140f08191b4dab96241098b4f` succeeded. Stored tar SHA-256 `6888da28fad09d073c56e2d692b0260a2a4bb528934b01508b4bcce81103b984` (55,910,400 bytes;154 files).

Separate Settings entries expose concise Help and searchable package/bundled license notices. Both lazy page chunks belong to the verified offline shell. The Windows Chromium product test passed their first use after browser-network isolation and reload, including reading full license text at enlarged text size. Build/static checks and seven Memory path/navigation regressions passed. This does not establish iOS, OS Airplane Mode or license clearance for the unconfirmed upstream runtime.

The existing source checkout and single current package were reused; staging pruned15 older assets and retained the current/immediate previous build assets. Exact WASM compression/delivery and offline HTML transport checks passed.

Actual retained Codex sidebar public tab: one explicit Online → Refresh applied entry `index-KSrIHWg9.js`, matching this build; existing dialogue remained. Returned to Offline, opened Help and its instruction topics, then Licenses, searched React and opened its full19.2.7 MIT notice with copyright text. Finished on Settings with both entries visible. This is app-Offline PC/sidebar evidence; the separate automated test supplies browser-network isolation. Screenshot paths reuse `outputs/current-public-verification.png` and `outputs/current-help-verification.png`.

## Latest publication — Update draft protection, Site v150, 2026-10-23

Public Site v150 preserves the Public audience at `https://babelshelf.com`. Source commit `5490313265ff5202b1dde618fdd535a6d0fc307d` packages product build `7be02546a64e95c4` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_279801f2095481919560e7d53fa794d8`; deployment `appgdep_6adaf72805188191b4913c0f6c604df3` succeeded. Stored tar SHA-256 `aff72f467ca31b1dbf3d43004dc74063764dec14ff2cc1206d918a35f977b189` (54,691,840 bytes;150 files).

Refresh now rechecks current work before reloading and bounds its check/install/activation wait. Controlled PC browser tests retain a newly typed draft or a new Offline selection during a pending update. Lifecycle tests cover timeout, listener cleanup, late-response suppression and explicit retry. The existing interrupted-return regression used networkidle despite an already usable page; its prerequisite now uses the hydrated Message field. See TEST-RESULTS.txt for the failed run and focused recovery.

The retained Codex sidebar public tab explicitly switched Online, applied this update once and loaded `index-CxOZZ63M.js`, the exact entry emitted for this build. Previous dialogue remained visible; the app was returned to Offline. The controlling-worker build ID was not separately queried in this run. This verifies public delivery/entry adoption and retained dialogue, not iOS, model execution or an offline cold launch. Existing Site checkout/package paths were reused; staging pruned16 superseded assets and retained only the current and immediately previous build assets. The sole current release package remains `outputs/current-site.tar.gz`.

## Latest publication — Reviewed harness profiles and Settings cleanup, Site v149, 2026-10-23

Public Site v149 is deployed at `https://babelshelf.com`; the Public audience is unchanged. Site-source commit `e643409405188d1f0ef668109bf4171fb33995c3` packages product build `3559d57a2900b5a3` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_1157221715f081919b15af459e1359ce`; deployment `appgdep_6adaf2ea66b4819190079fab11965c35` succeeded. Saved archive SHA-256 `19e5c79596a1118d7f2d7378578d7af71e947da4fb32e8cba6d3e601e752bfa9` (54,743,040 bytes;151 files). The custom-domain build.json reports the exact build. Packaging verified ONNX WASM delivery bytes and the binary offline HTML transport, retained current/previous assets and pruned15 older assets.

The retained sidebar public client was explicitly switched Online and refreshed. Its first immediate post-publication update still showed worker `0bf51c301c0d3234`; a second explicit refresh adopted worker `3559d57a2900b5a3` and page bundle `index-C6yy5Hcp.js`. The cause of the initial stale adoption was not established. Existing dialogue remained visible. The updated Settings → More → Assistant → Profile chooser and Standard → Conversation Before/After review were inspected in the actual public page; Cancel retained Standard and the app was returned to Offline. No knowledge files were edited, models loaded or tool code executed. This is PC/sidebar/public-delivery evidence, not physical-device or offline cold-start certification.

Local focused regressions: prototype758/758; QuickJS Worker/tool UI21/21, followed by tool UI9/9 after fixing nested Assistant cards and adopting the shared keyboard-aware guidance input; static checks and product build passed. Existing >500KB entry chunk warning remains. Source/build output paths and the Site checkout were reused; the current release archive is retained at the single `outputs/current-site.tar.gz` path.

## Previous publication — Send failure diagnostics and app refresh, Site v146, 2026-10-22

Public Site v146 is deployed at `https://babelshelf.com`; its Public audience is unchanged. Site-source commit `7a08f40418bed2a5009001204e6d2744a9a35ff6` packages product build `c1b08700e877b840` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_9484e8c8cf94819199d8eeaec5fbcf60`; deployment `appgdep_6ad9993636a08191b9d16ec64b6c9d43` succeeded. Archive SHA-256 `7cc167a610782eb0046af8199bb82dd93f5dea37ad8f721d1e2d18ac3118bb83` (54,661,120 bytes; 150 files). Both the custom domain and Site origin report the same build. Delivery verification passed exact compressed/uncompressed ONNX WASM bytes and offline-shell transport.

Send failures occurring outside a stage receipt now get one opt-in, privacy-safe fallback diagnostic; existing stage receipts suppress duplicates. PC sidebar-browser testing explicitly switched Online, applied v146 with Refresh app, confirmed the current build and retained dialogue/saved Memory, then returned the same tab to Offline. A client older than the refresh UI still needed one manual reload before the new control became available. This is PC/browser and public-delivery evidence, not physical iOS/Android or actual model/GPU inference evidence.

## Latest publication — persistent connection mode, Site v144, 2026-10-22

Public Site v144 is deployed at `https://babelshelf.com`; its Public audience is unchanged. Site-source commit `e1536a9086abbf5b58075f5019437e0ee73fa79c` packages product build `ced57e46809d324d` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_4f2a0ed3b83481919ac279eb422e5973`; deployment `appgdep_6ad98f7cb0fc8191826deb45f422c1f9` succeeded. Delivery verification passed exact compressed/uncompressed ONNX WASM bytes and offline-shell transport.

The startup initializer no longer overwrites a saved Online setting with Offline on every launch. Offline remains the default; explicit connection choice now survives reload/restart. Windows mobile-sized Chromium verified Online → reload → Online. The complete Developer diagnostics UI suite passed 11/11 and `npm run check` passed. Existing user browser storage was not reset. These are PC/browser and Sites deployment checks, not physical iPhone tests.

## Previous publication — Chat connection control, Site v141, 2026-10-22

Public Site v141 is deployed at `https://babelshelf.com`; the existing public audience is unchanged. Site-source commit `9ab93ac2400357a374f72054f28893b4c39287f8` packages product build `365b24910b6c8f38` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_fe285d84fdf08191aa25ad951ac35257`; deployment `appgdep_6ad9845b6bfc8191a0812f02b48e5d81` succeeded. Both `https://babelshelf.com/build.json` and `https://babelshelf-device-check.unjuno.chatgpt.site/build.json` report build `365b24910b6c8f38` /129 assets. The package retained v140 as the immediate previous asset set; delivery verification passed exact compressed/uncompressed ONNX WASM bytes and offline-shell transport.

The chat page now has an Online/Offline control at top right, bound to the same stored connection preference as Settings → Connection. Switching Online grants app-owned network permission but does not start downloads, remote inference, or data uploads; switching Offline uses the existing cancellation/isolation path. The Windows Chromium handoff suite passed 9/9, the Windows WebKit suite passed 9/9, and `npm run check` passed. Existing sidebar client remains v140 and Offline; it was not modified or forced to adopt the update. These are PC/browser and server delivery results, not iPhone device evidence.

## Latest publication — Developer diagnostics entry, Site v140, 2026-10-22

Public Site v140 is deployed at `https://babelshelf.com`; its existing public audience is unchanged. Site-source commit `4f98156081642e5e28025001da961cdc4bf9a40e` packages product build `a16031697116cf29` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_9f4f69369b048191b1d377dab182906e`; deployment `appgdep_6ad98191395c8191a6d6a00f4161a8c9` succeeded. Archive SHA-256 `f76e09d9d5c8ef3617b5d2e308810a3190f1af5309a834613ca9bcbe20cff250` (54,794,240 bytes; 150 files). Both the custom domain and Site origin returned product build `a16031697116cf29` /129 assets. Delivery verification passed exact compressed/uncompressed ONNX WASM bytes and offline-shell transport.

Settings → Developer is the single diagnostics entry. The existing shared `DiagnosticsSettings` component is reused; there is no separate duplicate implementation for product shells. The changed entry-point/page heading passed Windows Chromium handoff UI8/8, Windows WebKit handoff UI8/8, and `npm run check`. This focused run is not a full quality gate and is not physical iOS or model-inference acceptance.
## Current publication — bounded dialogue output, Site v137, 2026-10-22

The public Site v137 is saved and deployed at `https://babelshelf.com`; its public audience is unchanged. Site-source commit `be3fff9a572300793de1bd7b5649e869ac92606f` packages product build `cf34bec4f4c4fbb1` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f40c914cace08191b2c51d1eda33da56`; deployment `appgdep_6ad979665b4881918b4cbbbfb6bae316` succeeded. Archive SHA-256 `1e90e530c86090bc088cb7c09a1f5da9d07bd51899d679b80f080dc167365d40` (55,552,000 bytes; 152 files). Both `https://babelshelf.com/build.json` and `https://babelshelf-device-check.unjuno.chatgpt.site/build.json` return build `cf34bec4f4c4fbb1` /129 assets. Staging verification passed exact gzip/identity ONNX WASM bytes and offline-shell transport.

Dialogue generation now shares a total token ceiling across continuations, with concise/balanced/detailed defaults and explicit length requests taking precedence within remaining context. `npm run test:quality` passed before publication, including the Settings iOS handoff suites and installed-PWA cold-offline checks. These are PC/Node/browser results; no iPhone inference, response-quality, speed, heat or battery result is claimed. The existing sidebar client was left in its Offline preference and was not reset or forced to adopt v137.

## Previous publication — diagnostic report-copy hardening, Site v136, 2026-10-22

The public Site v136 is saved and deployed at `https://babelshelf.com`; its public audience remains unchanged. The Site-source commit is `b9183bfa7f69514a6ad75bbea47684e44725e630`; the archive packages product build `199005d48a116e82` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_72ba9b6b378c819196908e6402cb0501`; deployment `appgdep_6ad96f9946348191bd2ac564d941b95b` succeeded. The saved Site archive SHA-256 is `2c5a95763f00c36a6689f9d2263d4031fea4f31b137c6bf71a1ffec478af39e5` (54,640,640 bytes; 150 files). `https://babelshelf.com/build.json` and `https://babelshelf-device-check.unjuno.chatgpt.site/build.json` both return build `199005d48a116e82` and 129 assets. Staging verification passed compressed/uncompressed ONNX WASM identity and exact offline-shell bytes.

The diagnostic handoff now validates bounded values, reconstructs allowlisted fields, derives shared-WASM readiness, checks WebGPU/model field types and escapes Markdown code fences. The Settings one-run iPhone diagnostic uses fixed app code, requires explicit report copy, and cannot toggle Airplane Mode or force-close the PWA. The full `npm run test:quality` gate passed on this exact build; this is PC/Node/browser evidence, not a physical iPhone result. Existing client tabs' Offline settings and local data were not changed.

Both public origins were checked after deployment with `build.json`; the custom domain and Site origin serve the same product build. Browser adoption by an existing offline client is a separate state from publication.

## Previous publication — single-run diagnostics and turn-routing preflight, Site v131, 2026-10-22

The public Site v131 is saved and deployed at `https://babelshelf.com`; the public audience is unchanged. The Site-source workflow commit is `200f137551337bb00e28b4b838dbbd888d476f2e`; it packages local product build `2172989c841ee877` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_98a55fb5e550819199536dfff07636f8`; deployment `appgdep_6ad958e9b684819189783f9c0b474e49` succeeded. The archive SHA-256 is `25fe0ee2cc4d67b144ed89a027f55218e333b183e084596b2ccd05db603cacf1` (54,609,920 bytes; 150 files). Public `build.json` reports the same build. The release delivery verifier passed compressed/uncompressed ONNX WASM byte identity and exact offline-shell bytes.

Local `npm run test:quality` passed on this build, including the one-run diagnostic in mobile-sized Windows Chromium10/10 and Windows WebKit10/10, and installed-PWA cold-offline tests. These are PC/Node/browser checks, not physical iOS evidence. The one-run report remains an explicit user action in Settings → Diagnostics; it runs fixed app-owned checks and copies an allowlisted report/context for this conversation. It does not evaluate or execute scripts supplied by users or fetched from a server. Airplane Mode and force-close/reopen are still OS actions that the PWA cannot automate. The existing app tab's update adoption is separate from Site publication; no stored Memory or connection setting was changed.

## Previous publication — verified Site version 129, 2026-10-22

The existing public Site currently reports version 129, source commit `2a220a5698eb299f4fafb31ad094755579464c74`, archive SHA-256 `a724f093f9412977e65014a123dba4cd0656b4cc66f6649d1ac5b1e1dd61ba45`, 152 files / 55,592,960 bytes. Its deployment `appgdep_6ad9423425f4819197bb04e3078f2d52` is `succeeded`; the Site's current live URL is `https://babelshelf.com` and its canonical Site URL is `https://babelshelf-device-check.unjuno.chatgpt.site`. These facts were read from the Sites version and deployment records on 2026-10-22. This does not mean the current unpublished local build is included in version 129.
## Current publication — iOS report engine identity, 2026-10-22

Public Site v128 is saved and deployed to `https://babelshelf.com`; its public audience is unchanged. Site-source commit `92b3313b440ef0ba9619b92d302ccb8430ddc810` packages product build `173d0895aaa16474` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_9767d850d58881918af205d73afeb671`; deployment `appgdep_6ad91ccc72448191b97f35539f21f1b4` succeeded. Both `https://babelshelf.com/build.json` and the Site origin return the exact build; the lazy Diagnostics module returns HTTP 200. Staging retained the current and previous client assets. Delivery checks passed ONNX WASM gzip/identity byte equality and exact offline-shell transport.

The copied device report now includes the registered model engine ID when available, next to model/runtime revisions. That identifies the app adapter only; it does not claim a specific hardware backend was used. PC preflight passed mobile-sized Windows Chromium 8/8 and Windows WebKit 8/8. No physical iPhone or backend measurement occurred. The retained Codex sidebar client was not updated or inspected as part of this publication; preserve its local data and Offline preference.

## Previous publication — one-run iOS handoff and diagnostic-log privacy, 2026-10-22

Public Site v127 is saved and deployed to `https://babelshelf.com`; public audience unchanged. Site-source commit `8586b931340775a5d9934b0af554efab3c67fab5` packages product build `de6946bf78064c94` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_8c372b44c1408191a59b55e04762bbca`; deployment `appgdep_6ad9174ef0948191bfb136bff7739444` succeeded. `https://babelshelf.com/build.json` and the Site origin both return build `de6946bf78064c94` /129, and the lazy Diagnostics module returns HTTP 200. Delivery checks passed gzip/identity WASM byte equality and exact offline-shell transport.

The existing Codex sidebar client still reports worker `20fb1108e8aaff14` and Settings → Connection = Offline; `Check for updates` is disabled. This tab therefore has not adopted v127, and it does not show the new one-run Diagnostics flow. Its saved knowledge and Offline preference were left unchanged. A client can opt into Online, check/apply the update, then return to Offline before the iPhone handoff; the new iPhone build can also be installed directly from the current origin.

Settings → Diagnostics provides a one-run iPhone check: start once, enable Airplane Mode, force-close, reopen from the Home Screen, and copy `Copy test + context for Codex` into this conversation. App checks resume automatically after reopen; only OS Airplane Mode and process close/reopen remain manual because a PWA cannot perform those controls. PC Chromium and Windows WebKit each passed 8/8 preflight checks; they do not establish iOS Safari behavior. Diagnostic logs now store fixed allowlisted explanations rather than exception text, and legacy schema-1 logs are redacted before display/model handoff. No physical-device run is claimed.

## Current publication — custom-tool failure redaction, 2026-10-22

Public Site v126 is saved and deployed to `https://babelshelf.com`; the public audience is unchanged. Site-source commit `e0e4e738530926a447e7456e14594f728991675a` packages product build `b23e9e8242d84477` / 129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7625e26e16d08191a979967aa2e14087`; deployment `appgdep_6ad9154dc31481918bdc068adc357c31` succeeded. The custom domain and Site origin both return the same build manifest; the lazy Diagnostics module returns HTTP 200. The Site delivery verifier passed compressed ONNX WASM byte identity for gzip/identity clients, rejected non-GET worker forwarding, and verified exact offline-shell transport. `npm run test:ios-handoff` passed mobile-sized Windows Chromium 8/8 and Windows WebKit 8/8 on this build. This remains PC/browser evidence only; the one-run iPhone handoff and physical iOS behavior are not verified by deployment.

The one-run iPhone instructions from v125 still apply. On this v126 build, the generated report also follows the custom-tool error redaction changes. Copy it into the development conversation for diagnosis before deciding whether any targeted iOS rerun is necessary.

## Current publication — diagnostics handoff and video-frame model access, 2026-10-22

Public Site v125 was saved and deployed successfully to `https://babelshelf.com`; the Site remains public. Site-source commit `fc58159a280816bea781e6f2de508f638b1abc95` packages product build `28f66ce600736c92` / 128 verified assets. The archive-backed version is `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f83259bf3d0881918adffcc1e79e1ccd`; deployment `appgdep_6ad90968719c819181a941976bc2f9ec` succeeded. Public `/build.json` returned that build, the app bundle returned HTTP 200, and the lazy Diagnostics chunk returned HTTP 200 with the one-run start, copy-handoff and offline-step controls. Delivery checks passed for compressed ONNX WASM and the exact offline shell. PC handoff preflight was rerun on the released product: mobile-sized Windows Chromium 8/8 and desktop Windows WebKit 8/8. Neither is iOS Safari evidence.

The iPhone flow is intentionally one physical run: Settings → Diagnostics → Start one-run iPhone check; turn on Airplane Mode; force-close; reopen from the Home Screen; then Copy test + context for Codex and paste it into this development conversation. App/browser checks and report generation resume automatically. The clipboard handoff is local and excludes prompts, notes, original files and generated answer text. iOS does not expose enough control to a PWA to toggle Airplane Mode or force-close itself, so those two OS actions stay manual. The generated handoff tells Codex to work from the pasted evidence, fix and PC-regress first, and ask for another iPhone run only for an identified iOS-only verification need. A physical iPhone pass is still outstanding.

Public Site v124 was saved and deployed successfully to `https://babelshelf.com` with the public audience unchanged. Site-source commit `02aaef6b30c80945c1accb973505ef328512454c` packages product build `49481a4fbf06fad8` / 128 verified assets. Delivery verification passed, including exact compressed ONNX WASM transport and offline shell delivery. The retained sidebar client was left in its existing Offline mode and continued to show its previous installed shell; update controls were unavailable, so visual adoption of v124 was not verified. Its preference and stored data were left unchanged. No claim is made that a physical iPhone, model generation or iOS media execution passed.

The product includes an opt-in, one-run iOS diagnostic handoff. PC preflight is `npm run test:ios-handoff`; the actual iPhone sequence is start once, enable Airplane Mode, force-close, reopen from Home Screen, then copy the bounded test report and Codex context. Only that OS transition is manual. It does not silently toggle network settings or include private knowledge content. Mobile-sized Chromium can test the UI and persistence protocol, but cannot certify iOS Safari behavior.

## Current publication — creative route and Stop acknowledgment, 2026-10-20

Public Site v71 serves product `eb4a0252fdfc0dbd` / 118 verified assets from canonical source `6c2fb0d` and Site source `af436482ff16ef1a1ea371c196964e0224b8bbe4`. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_76f81dd3c2d88191a289cb61dab9ff25`; deployment `appgdep_6ad6c7bdc91c8191a08a8b8b2c56f2fd` succeeded with public access unchanged. `https://babelshelf.com/build.json` returned that exact build and its main JS asset returned HTTP 200. Both established gzip-WASM delivery routes and offline HTML transport passed source checks. The Windows Sites helper again pushed source before failing its Bash path conversion; the installed preparer and native tar packaged that same clean commit as `outputs/site-v71-routing-stop.tar.gz`. This release adds a narrow direct conversation route for explicit creative writing even when a prior file remains selected, and immediately shows `Stopping…` after Stop is pressed. The real PC 9B planner Stop on the preceding build settled only after a long delay; v71 has not been exercised with real 9B generation or Stop in a browser. No model weights, runtime pins or personal data were packaged. Retained clients may need Check/Apply update and reopen without clearing data.

Follow-up on the Codex sidebar PC browser: the public origin initially showed an older compiled Models screen despite the current v71 Site deployment. In Settings > Connection, Downloads & updates was temporarily enabled, Check for updates reported Update ready, Apply update reported Updated · reopen app, and Downloads & updates was restored OFF before reloading the same tab. The reloaded screen displayed the current Add new text model from GGUF, Install files for Bonsai 2 · 4B, Add new D1 decision model from ONNX, and separate PDF/image/audio/video Media reading actions. The PDF OCR-model action opened the corresponding Image text settings. No data was cleared, model was imported, or external Chrome was launched. This verifies the existing-client update and visible controls, not custom-model execution or phone behavior.

## Previous publication — captured-note filename correction, 2026-10-20

Public Site v70 serves product `07ed9c8d43f98bb3` / 118 verified assets from canonical source `dd11d86` and Site source `d4574eb09191abc49bf8a12268d3ce44bf3e9295`. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_37a0594648dc8191b9837064bab05a30`; deployment `appgdep_6ad6c404e97c8191b51a7765a0afeccb` succeeded with public access unchanged. `https://babelshelf.com/build.json` returned the exact new build, and its main JS asset returned HTTP 200. Source delivery checks passed for both existing gzip-WASM routes and offline HTML transport. The Windows Sites helper pushed the exact Site source but again failed at its Bash-path packager; the installed preparer and native tar packaged that same clean commit. Archive: `outputs/site-v70-note-name.tar.gz`. The only product behavior change is the suggested filename on new reviewed captures; existing knowledge paths and model/runtime pins are untouched. The 9B PC generation evidence in MODEL-RUNTIME-VERIFICATION.md used a retained older shell and does not certify v70 inference or physical phones. Existing clients may need the explicit Check/Apply update and reopen flow without clearing data.

## Previous publication — model intake and media clarity, 2026-10-20

Public Site v69 serves product `057f0b7c51720033` / 118 verified assets from canonical source `dbd1d52ee1507362e13ebab7cfce9484468c6e02` and Site source `8357bcfdbee42e3e288344071e382ddb7d66c519`. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_e8a0d0b7b4ac8191b4079253ee142827`; deployment `appgdep_6ad6beca883881919eb196695caf7ada` succeeded with the public audience unchanged. `https://babelshelf.com/build.json` returned the exact new build and its main JS asset contained the new model and media labels. Source delivery verification passed for the existing two gzip-WASM routes and exact offline HTML transport. The Windows Sites packager's Bash-path failure occurred after a successful source push; the installed staging preparer and native tar packaged that same commit. Archive: `outputs/site-v69-model-clarity.tar.gz`. Older hashed assets remain for open clients. No personal knowledge, backups, model weights or separate WebML runtime were added to the package. A retained open PWA page may need Settings > Connection > Check for updates > Apply update and reopen; that existing-page interaction was not verified on v69.

## Previous publication — media capability authority, 2026-10-20

Public Site v67 serves product `fff896b4648891fe` / 118 verified assets from canonical source `d4de8d3` and Site source `166038200ed0da8b9436121b98d4ef7d51fdc4cb`. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_9bc5f5eea3fc8191beebbcc4f1b5f103`; deployment `appgdep_6ad6b6b392ec8191847d0b6e6f70bf1e` succeeded. Both public-domain and Site-alias `/build.json` returned the exact build. The audience remains public. This release removes the unused Media capability list from bundled settings; the UI and inference adapters are otherwise unchanged. The Site delivery verifier passed and the Windows helper's Bash-path packaging failure was handled by packaging the same pushed source with the installed preparer and native tar. No retained public tab was updated or exercised on v67; the v66 browser evidence below remains scoped to v66.

## Previous publication — model-file actions and media setup, 2026-10-20

Public Site v66 serves product `56525c36cca8f47f` / 118 verified assets from canonical source `7cd268b` and Site source `fe8f7ea5fc86ad4368473b86fb89e4b7c6972698`. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_b133e04390fc81919cd8802ab25b8273`; deployment `appgdep_6ad6b3ea216c8191a4e88c9777aa4c97` succeeded. Both public-domain and Site-alias `/build.json` returned the exact build. The public audience and data origin are unchanged. Site package archive: `outputs/site-v66-media-model-paths.tar.gz` in the canonical checkout; the Windows packaging helper's known Bash-path failure was bypassed with the bundled staging preparer and native tar after verified Site-source push.

The retained Codex sidebar PC browser completed explicit Check/Apply update, returned Downloads & updates to OFF and reloaded. The new Media reading screen displayed separate PDF/Image/Audio/Video rows; clicking Image description's Vision model path opened the Image understanding settings card. This is a navigation and display check, not media processing or model inference. The UI distinguishes a new compatible custom model from importing or repairing the exact selected model's files. Custom OCR/Vision architectures and video-frame understanding remain unavailable; phone and full offline media cold-start verification remain open.

## Previous publication — optional image and audio set, 2026-10-20

Public Site v65 serves product `a9887e31ae26fe0c` / 118 verified assets from canonical source `f2d63df` and Site source `1d3ac4de01e70a061d54069e8b6229b16f0eab07`. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_1f932dbab04481919df4476e3fed2dea`; deployment `appgdep_6ad6af0a633881918553d3b47300de5c` succeeded. Both `https://babelshelf.com/build.json` and the Site alias returned the exact build and 118 entries. The Site audience remains public. The package contains the app shell and adapters, not model weights, private knowledge or the separately licensed upstream WebML runtime. The Site source was pushed before the version was saved; a Windows packaging-path failure in the helper was handled by packaging the same pushed source through the bundled preparer into `outputs/site-v65-image-audio-dist.tar.gz`.

This release adds the optional `Text + image + audio` selection preset. It does not download or execute a model on selection. A subsequent Codex sidebar PC check explicitly turned Downloads & updates ON, ran Check for updates and Apply update, restored OFF, and reloaded the retained public tab without clearing data. Settings > Models then showed `Text + image + audio` in the Model set list. This confirms the visible v65 selection in that tab; no model files were prepared, no Vision inference was run, and frame reading, physical phone use and offline cold launch remain unverified. Other controlled pages may need the same explicit update flow without clearing data.

## Previous publication — model-set preparation handoff, 2026-10-20

Public Site v48 serves product `95fd87079e9dde99` / 118 verified assets from Site source `1ea45fe8583c9869d60095eed0410909e795003f`. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f97569691140819184c5dcaf34475b91`; deployment `appgdep_6ad681d9c958819182b5ac95ee452b57` succeeded. `https://babelshelf.com/build.json` returned the exact build and its served entry includes `Prepare models`. Publication preserves the existing public audience and older hashed assets; model weights, private knowledge and the separately licensed WebML runtime are not packaged. Source packaging archive: `outputs/model-set-preparation-site-v48.tar.gz` in the task wrapper. The Codex sidebar browser was not operable through the available automation target in this turn; no visual/click, installed-update, inference or phone claim follows. Existing clients may need Settings > Connection > Check/Apply update, then reopen, without clearing data.

## Current publication — model import and media status, 2026-10-20

Public Site v39 serves product `02cce605d18f1246` / 118 verified assets from canonical source `9ce11ac`. Site source `c58e3f5f6cf7e1601d0ee80a5b710d92e8296bdb`, saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_1397fada2030819183d0544f29b018ed`, deployment `appgdep_6ad66c2067fc8191b3645e5ce6ffedb0` succeeded. `https://babelshelf.com/build.json` returned the exact build. The Codex sidebar public PWA completed explicit Check/Apply update, reload, and showed the concise PDF/Image/Audio/Video capability rows. Downloads & updates was returned to OFF. The v38 predecessor contained the model-import controls; v39 adds the concise processor wording. No browser model file submission, D1 generation, video-frame reading, phone operation, or offline cold restart was verified for this release. Archive: `outputs/model-import-media-final-site.tar.gz` in the task wrapper. Older static assets and existing local records were retained.

## Previous publication — pinned Vision file import, 2026-10-20

Public Site v37 serves product `6632659ba2238abd` /118 verified assets from canonical source `5584cab`. Site source `09cd950e2b5340047c29ca4d9136a9e0f23b6a69`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f54f2f7690388191948e3cdf2974ae41`; deployment `appgdep_6ad666c4e84c81919fef31580bbace13` succeeded. `https://babelshelf.com/build.json` returned the exact build. In the Codex sidebar, the retained public PWA completed Check/Apply update and reload displayed the Vision fixed-package import action. No browser file import, full Vision inference, offline cold reload or phone operation was tested on this release. The archive is `outputs/unit-vision-import-site.tar.gz` in the task wrapper. Older static assets remain to support retained clients; no canonical data was cleared.

## Previous publication — Bonsai 2 9B set, 2026-10-20

Public Site v25 serves product `28745382126db9ac` /118 verified assets from canonical source `b828d1b`. Site source `9808faac54d290483cfb178c05d59a31c10eb90b`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_fd750c43d3648191a7c60ed6e8fed815`; deployment `appgdep_6ad64c2a70fc819180bf76c3d1ad9995` succeeded. Public `https://babelshelf.com/build.json` returned the exact new build and the served entry contains `bonsai-9b-text`. Packaging archive: `outputs/bonsai-2-9b-site.tar.gz`. Existing client data and older static assets were preserved. The user must apply an available PWA update to replace an already controlled old worker; no site data clearing. This is publication and catalog evidence, not 9B weight download, WebGPU generation, offline reload or iPhone acceptance.

## Previous publication — Unit45, 2026-10-19

Public Site v23 serves product `20fdc87873f1aa11` /118 assets from canonical source `ec4d213`. Site source `0a48f5c97fe424b12cefa86b01ce5ef244ded7b4`; deployment `appgdep_6ad6295251a48191a29952786aaa234f` succeeded. The Video reading settings row now opens the existing Speech to text model chooser and identifies audio-only video handling. Browser interaction verified without changing model settings or preparing assets. See TEST-RESULTS Unit45.

## Current publication — Unit44, 2026-10-19

Public Site v22 serves product `09913024bec5dcaa` /118 assets from canonical source `8d2cb7b`. Site source `a2abefd5a71bceba749e49d87700ffe98d566416`; deployment `appgdep_6ad62729eaa48191983cb4f0030646f6` succeeded. The input submission coordinator separates preparation/commit/recovery from UI. Public PC interaction and data-preservation checks passed with the limits in TEST-RESULTS Unit44. Earlier publication sections below are historical.

# Sites publication

Latest user authorization permits public access and continued adjustments on the published Site; earlier local-only/no-deploy instructions are superseded. The canonical repository is pushed to branch `codex/ui-design-handoff`; `main` is unchanged.

## Current publication (Unit40, 2026-10-19)

Public https://babelshelf.com, audience unchanged public. Version21: `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_e7161337e09c819190eaf294078289fa`. Deployment `appgdep_6ad623a00dc88191b39f10130d525a0d` succeeded. Site source `a64d8e6fbc3f69f3f805ec0576fcc4dcb081dfbf` contains canonical source `ea7a40064c2f6ff457ddc98ee370cb3e97cf1428`, product build `55b466cb7c95a837` / 118 verified assets. Touch navigation opens after an 80 ms hold; sliding to a destination and releasing selects it. Releasing without a destination leaves the menu open for tap selection. Desktop click navigation remains unchanged. Public PC browser pointer simulation passed; this is not phone or physical-touch acceptance. No model weights, WebML runtime, notes, backups or browser profiles are included. Runtime and model licenses remain separate.

## Historical publication (Unit198)

Public https://babelshelf.com, audience unchanged public. Version5: appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_361e77b8379481918e5a46778db16b5a. Deployment appgdep_6ad4a66675f0819180f9b6ad4985301b succeeded. Sites sourcec27efa2cc0b681fc990efd869e7f35177ab7910c contains the canonical8e25b5b product4c7edb10dfc00ba5/113. This aligns the published UI/harness with the tested local source, including Unit179-187 corrections and the redirected-shell fix plus visible initial-preparation progress. Earlier inference evidence keeps its original build scope. Old static assets remain for existing pages; no model weights, WebML upstream runtime, notes, backups or browser profiles were packaged. The existing verified gzip delivery adapter remains unchanged.

Actual `node scripts/qa/published-progress.mjs ../../outputs/unit197-public-preparation ../../outputs/unit198-public-progress` passes. It uses the dedicated already-prepared public test profile, explicitly checks/applies the update, disables Downloads and closes Chrome, then cold-opens browser-offline. Exact new build is confirmed. Use models runs actual prepared-only verification with visible Verifying model1% progress; after completion the transient progress disappears. Notes except the explicitly toggled connection record, settings and prior processing receipts are exact. Zero external requests in this flow; screenshot inspected. No repeat model download or inference was used to validate this presentation change. No physical/OS-isolation or whole-MVP claim. Existing users should use Settings > Connection > Check for updates > Apply update; never clear local data.

## Historical publication (Unit195)

- Public URL: https://babelshelf.com (original generated hostname remains an alias).
- Audience: public, Sites access revision2; no login or service token needed.
- Saved version4: appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_ba6528bb49208191952251a4ff478100.
- Deployment appgdep_6ad4a2bd0b1081918c89b44c924e5a65: succeeded.
- Sites source commit4c06403d55df955ba517c8441d3401fa87e13285.
- Published build984769124c99c80b/112. This release changes only the worker's redirected-shell response handling, retaining the preceding published UI assets. Current local product is separately620d24121bb7cfc5/113.
- Domain A records162.159.143.30 and172.66.3.26 plus Sites verification TXT; existing MX/SPF/wildcard/ACME records preserved. Custom-domain and TLS status active.

The earlier owner-private access and service-header SW failure below are historical. A credential-free public browser run now installs the worker successfully, but exposed a separate redirected-shell cold-start defect; see PWA-UPDATE-CONTRACT.md and TEST-RESULTS.txt Unit195. No end-user records, downloaded model weights or WebML runtime were deployed.

## Historical initial publication

- URL: https://babelshelf-device-check.unjuno.chatgpt.site
- Audience: owner-private, confirmed by Sites; access policy unchanged.
- Site: appgprj_6ad46c7eb3a88191b67b5fded25711d5
- Deployment: appgdep_6ad46e84293c8191b2260117855e2a7d (succeeded)
- Saved version: appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7d615b702ef0819191aa4647cb5639ed
- Site source commit: a3b1deacde83368c2e98b3fa36042aa6d7991627
- Canonical source: 555f622; product build776c70a284785c23/112.
- Sanitized Site checkout: ../babelshelf-sites-device-check (separate Sites source repository).

Only built application assets and required licensed browser runtime assets were included. No user notes, local backups, downloaded model weights, browser profiles, TLS keys or credentials were copied. WebML remains explicitly acquired from pinned upstream. Runtime-specific license limits are not replaced by the model license.

Sites rejects individual static assets above26214400bytes. One26861777byte ONNX WASM is stored as a6625019byte gzip asset. A delivery-only Worker serves its original URL using gzip or streaming decompression, Content-Type application/wasm. Decoded SHA-256 remains49871f5a4409519797e127440868a6d1923339d9185907f301a5b2a1d90af082. The app's original asset manifest/SW verification remain unchanged. This Worker provides no inference, upload, personal-data persistence or external API route; only GET/HEAD static delivery. Node adapter tests verify both encodings and405 for POST.

The first deployment failed on the25MiB file limit; retained failure deployment appgdep_6ad46dc0d6d881918866ebe19e59a9e5. Windows source helper packaging also required a task-local copy fixing Git Bash path handling and tar --force-local; installed plugin files were not edited. Successful archive: outputs/babelshelf-device-check-worker.tar.gz in the task wrapper. Publication was confirmed by native Sites succeeded response; this is not a physical-device acceptance result.

Computer Use attempted to open the local app in Edge, but state capture was stopped by its safety control because it could not confidently determine the browser URL. No visual/manual flow PASS follows from that attempt. Existing actual browser QA retains its separately recorded scope. Do not bypass browser authentication or safety interstitials. User should open the private Site with the owning ChatGPT account for initial device preparation. A new Site origin starts with separate local storage; existing PC notes are not automatically transferred.

## Live deployment correction and PC verification (Unit177)

Current deployment: appgdep_6ad471c58db081919e074b911fb88b2a (succeeded).
Saved version: appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_368f2a46a8248191840ed7ee4f0e2283.
Sites source: 2336c4cbc778ef2f0cbcb4f229ed4a658cc862c4. Product build remains776c70a284785c23/112; audience remains owner-private.

Actual deployed Chrome fetches found one real delivery defect: the large ONNX WASM arrived as6625019 compressed bytes rather than26861777 decoded bytes. The prior local adapter encoding test did not prove the hosted response encoding. All other111 assets matched. The delivery Worker now always streams gzip decompression at the original WASM URL without Content-Encoding. Both Accept-Encoding variants pass local exact-byte checks, and all112 actual hosted assets now match their declared sizes and SHA-256, including49871f5a4409519797e127440868a6d1923339d9185907f301a5b2a1d90af082 for that WASM. No model, UI, canonical storage or user records were changed by this fix.

Actual isolated PC Chrome390x844 on the deployed HTTPS origin: reviewed new-note Save; complete browser close/reopen with same profile; search; source sheet/Open file; direct edit23 to25; History retainingv1/v2; ordered arithmetic500; Memory/Schedule/Notifications/Settings navigation PASS, with no page JavaScript exceptions. Screenshot history.png was visually inspected. This exercises real UI/storage/tools, with no model inference or mocked answers.

Reproducible helper: scripts/qa/deployed-site.mjs ABSOLUTE_NEW_OUTPUT online-only. Supply the official Site service-access JSON through hidden stdin only, never command arguments or tracked files. It uses a fresh isolated browser profile and a CONNECT allowlist for this exact Site, preventing the authorization header from reaching other hosts. Evidence is in task-wrapper outputs/unit177-site-stream-check/evidence.json; original failure retained in outputs/unit177-deployed-online-corrected/evidence.json. No credentials are included in these artifacts.

Important limit: service-access authorization opens the app and regular fetches, but does not accompany Chromium's internal Service Worker registration. /sw.js returns401 and the Offline app status is Preparation failed under this fixture. Normal owner-cookie login is a different condition and has not been verified here. Do not claim hosted cold-offline acceptance or change audience/embed credentials to make the test pass. Live hosted model preparation/generation/stop and physical-device checks also remain unverified in this unit. The user's existing in-app browser login and automated Chrome use separate sessions.


## Public custom-domain cold restart verified (Unit195)

Actual `node scripts/qa/deployed-site.mjs ABSOLUTE_OUTPUT public` passes at outputs/unit195-public-fixed/evidence.json. Fresh synthetic persistent Chrome profile, no authorization header/cookie,390x844. Phase1 reports Installed and984769124c99c80b/112, saves Japanese23-litre fixture through reviewed Save. After complete browser-context closure, a new persistent Chrome process starts browser-offline before navigation. It loads the same build, searches the retained marker, opens exact source, edits23->25 litres, displays both v1/v2, calculates500 with the actual local tool and navigates Memory/Schedule/Notifications/Settings. Both phases report no page errors, failed requests or HTTP errors. history.png visually inspected. Earlier public cold-start failure is retained separately in unit195-public-cold-run; native red/green redirect fixtures retain the causal reproduction. This closes only the public shell/storage/tool flow; no hosted real-model, physical device, OS isolation, or full MVP acceptance claim.

Existing visitors need an explicit online app update from Settings > Connection and the prompted reopen to receive the new worker. Do not clear site data or reinstall by deleting local knowledge. The domain's local storage is separate from the old generated hostname and localhost.


## Public-domain offline inference (Unit196)

On published984769124c99c80b/112, the dedicated synthetic Chrome profile imports pinned Bonsai4B/runtime from local files, closes and cold-opens browser-offline. A new natural question returns25litres with exact v2 source; reviewed Save retains exact generated bytes without another generation. Same-process explicit Unload->Load then actual cited summary succeeds. A third offline process opens the saved answer; previous notes/history/settings/runs remain intact. All three processes record zero external requests. See TEST-RESULTS.txt and outputs/unit196-public-text. This is PC ordinary browser mode, not installed/phone/OS-airplane. Direct upstream preparation and hosted Stop are untested; the one-line summary does not establish general quality. No default/runtime/model bytes changed, no redistribution or personal-data upload.


## Public first-time preparation (Unit197)

A fresh credential-free PC Chrome profile on published984769124c99c80b/112 now completes the ordinary Initial preparation flow directly from the pinned upstream assets. Prepare is disabled until explicit downloads permission; review lists the roughly1GB standard set. Bonsai4B/runtime, Whisper tiny and eng+jpn Tesseract prepare in sequence with real size/hash checks. After DownloadsOFF and browser closure, another browser-offline process reads the same shell, shows Files present/Verified and completes Use models with zero external requests. Prepared notes/settings/prior processing receipts are retained. See TEST-RESULTS.txt and outputs/unit197-public-preparation. This supersedes Unit196's direct-upstream preparation gap only; it is not inference/media/device/OS-isolation or interrupted-download acceptance. Runtime redistribution remains unapproved; direct preparation is not redistribution by the Site.


## Published combined media (Unit199)

Public4c7edb10dfc00ba5/113, prepared-only PC Chrome/browser-offline: one ordinary Send processes TXT/MD/PNG/PDF/WAV using actual OCR/PDF/Whisper, then actual Bonsai answers from the new text and image with validated citations. All5raw originals match input bytes; exact answer Save, index rebuild and separate cold search/original retention pass. Another offline process opens the cited image's region, changes original PDF pages and starts native original-audio playback. Canonical records are unchanged by previews; an export-timestamp comparison error and its read-only revalidation are preserved. See TEST-RESULTS.txt and outputs/unit199-public-media. This is not physical sensors/audibility, video vision, broad accuracy, OS isolation or whole-MVP acceptance.


## Unit201 publication and rejected update (2026-10-18)
Sites version6 publication succeeded: source9cecf3abf2c7d21512584a62c8abef08319074b5, saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_6488e358581081919a3d4dea8d4dabf6, deployment appgdep_6ad4a9b4840881918f579c9310fcb050. Audience remains public, URL https://babelshelf.com. Archive outputs/unit201-public-schedule.tar.gz contains the localc6b70e91d9f67ab1/113 product built from canonical7c0556b. Delivery WASM decompression verification passed; GitHub was not pushed.

Actual retained-profile `node scripts/qa/published-update.mjs ../../outputs/unit197-public-preparation ../../outputs/unit201-public-update c6b70e91d9f67ab1` FAILED waiting120seconds for Apply update. Do not call this a successful update/offline test. The saved before.brainpack remains; no data clearing or model preparation occurred. Subsequent real Chrome inspection retains active4c7edb10dfc00ba5 and no waiting worker. Direct browser HTTP response reads currentc6b70e91d9f67ab1 build.json.

Independent actual public response verification checks all113files:112match size/SHA, index.html fails (773expected versus1711received). The retained mismatched-index.html contains an injected Cloudflare challenge-platform/jsd iframe script absent from canonical HTML. Its dynamic challenge payload changes between responses. This establishes a delivery-byte mismatch that the strict worker must reject; do not weaken hashes, strip arbitrary injected scripts into trusted bytes, or mark Installed as proof of the latest update. Fresh preparation/current-build cold restart remains unverified. Prior publicv5 acceptance retains its original scope. An auxiliary Python urllib request returned403; real Chrome request returned200 and the actual bytes above, so the urllib response is not app content evidence.

Next: preserve exact offline-shell bytes through a delivery path not subject to HTML injection, retaining normal online navigation and immutable source validation; verify actual deployment bytes, retained-profile update and cold restart. Publicv6 is published but this update-delivery defect is unresolved. Evidence outputs/unit201-public-update/evidence.json, asset-check.json, inspection*.json and mismatched-index.html; diagnostic source retained there. Do not repeat model generation to diagnose this HTML delivery issue.


## Unit202 public shell update recovery (2026-10-18)
Product build a834b3c08c84e2da/113, canonical implementation c24a416 (includes Unit200 task failure fix). Offline shell uses a content-addressed .bin companion containing exact index.html bytes; the generated worker checks the original size/SHA before storing a text/html response. Sites delivery sets application/octet-stream/nosniff/no-transform on this companion. Normal online HTML and all existing caches/data remain. Model/runtime delivery is unchanged.

Node product-worker12/12, product acceptance2/2, protected runtime28/28 and app build pass. Site delivery verification passes exact shell bytes/MIME/no-transform plus unchanged WASM decompression. Sites source1fb616cc482d59588f6a88cdb82b65867975f783, version7 appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_6c3949591aa8819197cd0d4a751b0789, deployment appgdep_6ad4abb6faa8819185e1c81f78d804d2 succeeded, public https://babelshelf.com. Archive outputs/unit202-public-shell.tar.gz. No GitHub push.

Actual `node scripts/qa/published-update.mjs ../../outputs/unit197-public-preparation ../../outputs/unit202-public-update a834b3c08c84e2da` exits0/pass:true. It reuses the exact prepared synthetic profile whose Unit201 update failed. Direct public companion response has application/octet-stream,773bytes and SHAa9b1004f11ec198349fe17f7bbdb29fce7e08cfeba8957106fea3c7f798b9ac7, equal to original HTML. Normal UI Check/Apply update succeeds; downloadsOFF, complete context closure, separate Chrome process browser-offline launch gets activea834b3c08c84e2da/113. Before/after production-parsed backups retain prior notes except explicit connection preference revisions, exact auxiliary settings and prior runs; external origins0. cold-restart.png visually inspected. Unit201 failed receipts remain unchanged.

This closes the observed modified-HTML update delivery failure, including release of Unit200's fix to the retained app. It is PC ordinary Chrome/browser-offline update/data-retention evidence, not model inference, installed-mode/physical phone, OS-level isolation or full MVP acceptance. No asset hash verification was weakened and no model preparation/generation was repeated.


Unit203 publication/visual follow-up: Sitesv8 source dcd4e8f154e60591ac4ce296c297a6e71337a31e, saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_76e85eb482e48191aec9055db4dbccfb, deployment appgdep_6ad4acd5b2f4819180c8ee619fa0525d succeeded. Local/public95b9f63a8e38bc1c/113. `published-update.mjs ../../outputs/unit197-public-preparation ../../outputs/unit203-public-update 95b9f63a8e38bc1c` passes exact773-byte binary shell, retained-profile Check/Apply update, cold browser-offline restart and prior canonical data retention; external0. `published-long-answer.mjs ../../outputs/unit203-composer-fixed 95b9f63a8e38bc1c` passes native public offline Save-review/Cancel reachability for390x844,320x640,root16/32px and Light/Dark. Computed draft colors are light rgb21,33,42 on opaque248,252,250 and dark239,248,243 on opaque36,56,48. Both enlarged screenshots visually inspected: behind-text bleed removed, existing glass outer controls retained. Theme restored through normal UI; no answer saved or model called. CSS text enlargement is not OS zoom/physical phone/IME certification. Original before-fix screenshots preserved separately at outputs/unit203-long-answer.


## Unit224 public ordinary-use fixes (2026-10-19)
Public v14/a92625a5ee269875/117, source26dd05dfeaf08b88a2079201b21f6876c8712503. Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_56eefc73d3748191a57613e6cce63b32; deployment appgdep_6ad5747bbc9c81919783e7f1347194cc succeeded. Archive outputs/unit224-public.tar.gz SHA25616b7d3545689d67758d1686ea1a575b86ae9bc3c28d69c77da0170cfb6ecbc77,112035840bytes/214files. Audience stays public; no GitHub push.
Delivery verifier passes. published-update.mjs uses retained unit197-public-preparation profile, normal Check/Apply, exact773-byte shell companion and subsequent cold browser-offline process; build a92625a5ee269875/117, prior records retained, external origins0, pass (outputs/unit224-public-update). model-recovery.mjs public fresh390x844 profile passes missing-model settings navigation/draft retention, explicit Japanese multiline note review/Save/reload/search/original/History, external origins0 (outputs/unit224-public-final-flow). Screenshots inspected. No new physical-device or OS-isolation claim.


## Unit226 cache failure reporting (2026-10-19)
Public v15/0502cc98fb69d7bc/117, source79fbbe4e3e485e6bbaa408068fa23a6b21f5ce43, saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_655d786c1c7c8191beeeab898a7c47a0, deployment appgdep_6ad5777dcc0c819198690e5177183db7 succeeded. Archive outputs/unit226-public.tar.gz SHA256cd5b6bdc665181bdcd85092c0848f679fe92141143617d9c8681e95d9792a1cc,112035840bytes/214files. Audience public; no GitHub push.
Actual retained prepared-profile published-update.mjs -> unit226-public-update passes Check/Apply, exact773-byte shell transport, complete browser close and cold browser-offline new process with0502cc98fb69d7bc/117, all previous records retained and external requests empty. This verifies deployment/update/data-retention scope, not that the original user screenshot's unknown cause was fixed. User confirmed recovery before v15. Cache-read controlled RED/GREEN is in PWA-UPDATE-CONTRACT.md and TEST-RESULTS.txt.


## Unit227 action-specific capture fields (2026-10-19)
Publicv16/4c2e600b15b12701/117, source1df972aace0d173ade41fca2770b0db1b2d88982; saved appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f882dc92f7388191bfe305445ecd7165; deployment appgdep_6ad579e1f918819186da20daed970f64 succeeded. Archive outputs/unit227-public.tar.gz SHA2561eb6655f3a489ca13522007f3fd4a954cecbbf25b031ecfc7d5e256e164f104a,115363840bytes/227files. Audience public; no GitHub push.
Delivery verifier and actual retained-profile Check/Apply update, browser close and cold browser-offline launch pass with current4c2e600b15b12701/117, exact773-byte shell companion, prior data retained and external requests empty (outputs/unit227-public-update). Actual Bonsai natural capture was tested separately on the updated prepared local origin with its server stopped; see TEST-RESULTS.txt. No repeated public model run, general semantic, OS-isolation or phone claim.

## v49 model files and media clarity (2026-10-20)

Public v49 product build 401a2fcab0fd023c / 118 verified assets, Site source f97a2680bbd42a0df27fb5056f890494c3fe1d4c, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_57f5aa3062f88191ad780d92515b0b0c, deployment appgdep_6ad6843496d08191a0c95f31d4e905c5 succeeded. The existing public audience and custom domain https://babelshelf.com/ are unchanged. Local stage and delivery verifier passed exact offline-shell transport and both compressed ONNX WASM assets. Direct public build.json returned 401a2fcab0fd023c / 118, and the served entry contains the Media link, selected-model file label and unsupported-frame status. The Codex sidebar browser handoff was queued, so this is static delivery verification only, not an interactive in-app or phone check. Existing user data was not cleared.

## v50 model-set acquisition sizes (2026-10-20)

Public v50 product build 27c8ce44c17df147 / 118 verified assets, Site source e61b390193c8abc9b8e33409176ea03645d04f07, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_3e5eb580c5f08191a1c3fb99953e69a7, deployment appgdep_6ad685b610e081918d4c7731578a7652 succeeded. Audience and https://babelshelf.com/ are unchanged. Site stage/delivery verification passed the exact offline shell and both compressed ONNX WASM assets. Direct public build.json returned 27c8ce44c17df147 / 118, and the served entry contains Full model assets. This is static delivery verification; no current-sidebar click, model download, inference or phone check is claimed. No user data was deleted.

## v51 selected-model file action wording (2026-10-20)

Public v51 product build 9666a5583c72ae04 / 118 verified assets, Site source faf0726e08ce3e8b329d2ab70253855203b9a8cb, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_bca1edbdae648191acfefa48b55dd07b, deployment appgdep_6ad687558d00819184c0d8291a55186c succeeded. Audience and https://babelshelf.com/ are unchanged. Site stage/delivery verification passed; direct public build.json returned 9666a5583c72ae04 / 118 and the served entry includes Choose model files and Media reading. Static delivery is verified; the existing sidebar PWA, model inference and phone were not interacted with for this release. Existing data was not cleared.

## v52 model library choices (2026-10-20)

Public v52 product build df2062252cec3e0d / 118 verified assets, Site source 1be4ecf0feba5f8b29a195933a6bfdd19a26b0b9, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_735c115aad788191be77bb6dc3d274c0, deployment appgdep_6ad689d30ab08191aadaad2a03446228 succeeded. Audience and https://babelshelf.com/ are unchanged. Stage/delivery verification passed exact shell and adapter transport. Direct public build.json returned df2062252cec3e0d / 118 and the served entry contains the Add-sheet empty state and corrected selection message. This is static delivery, not current-sidebar interaction, inference or phone verification; no user data was cleared.

## v53 media reader states and model-status isolation (2026-10-20)

Public v53 product build f5c7ae7894fcfe2c / 118 verified assets, Site source 39ae045fa549f5fdd071d0908b19c64d7a704e79, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_6a872540892c81918613b6c6608ffa87, deployment appgdep_6ad68e6c4d5881918c07c24ff45277ed succeeded. Audience and https://babelshelf.com/ are unchanged. Delivery verification passed the exact offline shell and two compressed ONNX WASM assets. Direct public build.json returned f5c7ae7894fcfe2c / 118 and the entry includes separated PDF/image/audio/video capability labels, selected-model file actions, Decision add and Retry check. These are static delivery checks; the current sidebar PWA, actual model loading, media import and phone were not operated for v53. Existing browser data was not cleared.

## v54 initial preparation status (2026-10-20)

Public v54 product build 7abc572d1ab4f081 / 118 verified assets, Site source 84b1b6b474ea4fe1a12493ac69177910d2152034, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_b5e2df2e2a248191b7c7484b7e5b8a1e, deployment appgdep_6ad68f731f44819182a2230db8c6098a succeeded. Public audience and custom domain are unchanged. Local delivery verification passed exact shell and compressed ONNX WASM transport. Direct public build.json returned 7abc572d1ab4f081 / 118 and served entry contains the unavailable-status error. This is static delivery only; no current-sidebar or physical-device interaction, model download or inference was performed. Existing knowledge was not cleared.

## v55 PWA update activation confirmation (2026-10-20)

Public v55 product build ab84205704b81d8d / 118 verified assets, Site source aa84688f49d79f9fea1696ec239f30b10d0c180e, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_c92132cc4a60819187992adeb6a84319, deployment appgdep_6ad6909610d481919a43a7168e5c1cfa succeeded. Audience and https://babelshelf.com/ remain unchanged. Stage/delivery checks passed exact offline-shell and compressed ONNX WASM transport. Public build.json returned ab84205704b81d8d / 118; the served entry contains the activation-confirmation error. This is static delivery only; current-sidebar update/visual state and physical devices were not operated. Existing user data was not cleared.

## v56 selected Text worker lifecycle (2026-10-20)

Public v56 product build 2a4dd6abe45af506 / 118 verified assets, Site source d98d6a34933fb787469b32cc552479f9bfa83a93, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_a5e6e596763081919441251145432eeb, deployment appgdep_6ad692ab403881918c7ac9872c4b6e78 succeeded. Audience and https://babelshelf.com/ remain unchanged. Stage/delivery verification passed the exact offline shell and compressed ONNX WASM transport. Both public custom domain and returned Site URL served build.json with 2a4dd6abe45af506 / 118. Archive outputs/site-v56-lazy-text.tar.gz, SHA-256 b5a77434107ec2941b22d79757269ff662db3fddc25ff10b52bfba5495f9ff7d. This is static delivery and router test evidence; the existing in-app browser tab, physical phone, actual inference and cold offline restart were not exercised for v56. User data was not cleared.

## v57 model-set device preflight (2026-10-20)

Public v57 product build 95da9c8d431c766d / 118 verified assets, Site source 6a101711de1d91ef74a5f11ece62ac04d63fc737, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_51739543c2c48191b88450ea7fd1aeda, deployment appgdep_6ad693ab5c088191bb19296a1fb2c909 succeeded. Audience and https://babelshelf.com/ remain unchanged. Stage/delivery verification passed exact shell and compressed ONNX WASM transport. The public custom domain and returned Site URL both served build.json with 95da9c8d431c766d / 118; the entry contains the candidate Check device action and its untested-load warning. Archive outputs/site-v57-model-preflight.tar.gz, SHA-256 644124b665ceab3cd659de048402e47cb790ff4c82d00f8f959b5f67de4bce1e. Static delivery is verified; current-sidebar interaction, actual 9B load/generation and physical phone tests remain open. User data was not cleared.

## v58 selected-model file and media reader clarity (2026-10-20)

Public v58 product build 8a46bbc3b01e6573 / 118 verified assets, Site source d88736a8a1ce1f9e01e2f5e5eced149d29673fe7, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_87dbfb8770988191a9500e344cf7e831, deployment appgdep_6ad69585dee08191baebf9d15d1ad028 succeeded. Audience and https://babelshelf.com/ remain unchanged. Stage and delivery checks passed; both public build.json endpoints returned the exact build, and served entry contains custom GGUF/D1 add, selected-file import, Media readers and unavailable video-frame labels. Archive outputs/site-v58-model-media-clarity.tar.gz has SHA-256 b0921e3a2870264b8a31919cbb3056733f3fffb8d75d73b4c86770d83ac23167. The Site workflow pushed the exact source, then its Windows packaging step failed on a Bash path; the unchanged pushed source was packaged with the retained portable packager and saved successfully. This is static delivery verification, not operation of the current sidebar tab or physical device. No knowledge/model data was cleared.

## v58 existing sidebar tab update (2026-10-20)

After v58 static publication, the existing Codex sidebar browser tab still ran an older compiled Models screen; a normal reload did not switch it. In that same tab, the app's explicit Connection update flow produced Update ready and Updated · reopen app, with Downloads & updates temporarily ON and then restored OFF. A further reload showed v58's custom GGUF and D1 add actions, selected-model file import, and the separate Media reading states. This confirms the in-app update path for this PC embedded tab and explains the user's stale-UI observation; it does not imply automatic updates while network access is OFF. The user-selected Text model remained Bonsai 2 · 4B, no model set was applied, and no data-clear action occurred.

## v59 model-file actions and media status (2026-10-20)

Public v59 product build 93dc34fa88e4e97b / 118 verified assets, Site source b69fc58baedc7e47f9ee456101128dfb91cfef48, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_301d376aea90819189ad80545fc3838f, deployment appgdep_6ad698a149b481918a129c9cb6f91130 succeeded. Audience and https://babelshelf.com/ remain unchanged. Both the custom domain and generated Site hostname served build.json with the exact new build. The staged gzip/identity WASM and offline-shell transport checks passed. The retained portable Windows package at outputs/site-v59-model-file-clarity.tar.gz has SHA-256 d7d29dac86b4d9f274f8c6b3be7774233a2d5c858359361d8fa57c010a29e743. The Sites workflow pushed the exact source before its known Windows Bash-path package failure; native tar packaged the unchanged pushed dist/ tree.

In the already open Codex sidebar tab, explicit Connection > Check for updates > Apply update returned Updated · reopen app. Downloads & updates was restored OFF before reloading the same tab. After reload, Settings showed Media · PDF, image, audio, video; Models showed Add custom GGUF text model, Supply files for selected Bonsai 2 · 4B, Add compatible D1 text model, Supply files for selected D1, and Add compatible Whisper ONNX model. Media reading showed PDF text/OCR, image OCR/description, audio transcription, and separate video preview/audio/frame statuses with frames unsupported. Connection after reload showed Offline app Installed and Downloads OFF. One native D1 file picker was opened during UI inspection and cancelled without choosing files. No model selection, import, download, inference or knowledge write was performed; no browser storage was cleared. This is public PC sidebar UI/update evidence, not iPhone or model compatibility proof.

## v61/v62 model intake and file-action clarity (2026-10-20)

Public v61 product build d2afcee52b508f95 / 118 verified assets, Site source b6fcf70f7ec1e352ce9824d4eee0076f10c0ae4f, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_a3294dc70b288191a98cc914e26d5c8e, deployment appgdep_6ad69e996d3c8191b1d09fddc8f01ae1 succeeded. Local unsupported Qwen3/Q2_0 intake now fails before whole-file hashing. Public custom domain and Site origin returned that build. The existing sidebar tab's update to v61 was not completed during that turn.

Public v62 product build 0446fadda294f968 / 118 verified assets, Site source 867bff77f676663e6a0c3d22e903c3afe084fbbf, saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_fe60cadad59c819181f0df10f3973391, deployment appgdep_6ad6a0b03bc881919de31edc6b2dd757 succeeded. Audience public and https://babelshelf.com/ remain unchanged. The two public build.json endpoints returned the exact build and 118 files; local staging/delivery checks passed. The current Codex sidebar tab displayed PDF, image, audio and video under Settings > Media reading, but that observation may be an older compiled page. In its Connection screen, enabling Downloads & updates left Saving… and Check for updates disabled for more than three minutes. Reloading the same tab restored OFF with no data clear, so that attempted write had not committed. Its precise cause and in-tab activation of v62 remain unverified. No model was downloaded, imported or run, and no iPhone test occurred.

Follow-up: the same existing sidebar tab subsequently completed an explicit Check for updates / Apply update / Downloads OFF / reload flow. The Models screen then displayed v62's new Text, Decision and Speech labels and selected-file guidance. The initial prolonged Saving… attempt remains unexplained; the subsequent successful path does not establish general settings-write reliability. No storage was cleared and no model was imported or executed.

## v64 diagnostic-stop correction (2026-10-20)

Public v64 product build d66052736a38990d / 118 verified assets was built from canonical source commit da4c3a9 and Site source commit 51da5d2f0e06ca082ee87c9992c3f8a4edb2eed9. Sites version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_7c70fe3ccc7c8191ade19c08f4f90525 deployed as appgdep_6ad6ab1e895481918826d98fefe91a45. The public custom domain and Site origin both served build.json with d66052736a38990d and 118 files. Stage delivery verified the offline shell and compressed WASM. The 77,246,358-byte archive outputs/site-v64-model-stop.tar.gz has SHA-256 FFCD1047D6221C8996BFF5756E49DD36B446EF0C6AEA1A450789EA1ADCAD7DAA. The usual Windows Bash packaging path failed after source push; the retained portable packager built the same source and the native Sites save/deploy succeeded. This is static public delivery, not a claim that the existing public sidebar tab adopted v64, stopped a generation, or ran on a phone. No browser data was cleared.

## v64 public Codex sidebar observation (2026-10-20)

On the already open Codex window, the in-app browser at https://babelshelf.com/ navigated from Input to Settings, Models and Media reading. The current model screen visibly separated new compatible GGUF registration from supplying matching files for selected Bonsai 2 · 4B; Decision exposed new D1 ONNX registration. The Media screen showed PDF, image, audio and video as distinct selectable rows with their actual readiness and video-frame-unsupported labels. This verifies current public PC presentation after the v64 static delivery, without importing files, preparing assets, running inference or testing a phone. No data was cleared and no external Chrome process was launched.

## v79 saved-note harness and sidebar verification (2026-10-20)

Canonical source dbf8eb2; product build 13d80c501c28abfe with 118 verified assets. Site source af0d9578161884c18c315298013da22a5e229572 was pushed and packaged as outputs/site-v79-architecture.tar.gz. The delivery adapter passed exact WASM gzip/identity and offline-shell checks. Public v79 deployment appgdep_6ad70b22d42081918f81bfc202f67881 succeeded with the existing public audience and custom domain. Both the custom domain and Site hostname returned the expected build.json. In the Codex sidebar browser, explicit Check/Apply update and a tab reopen retained the earlier calculator turn, Downloads & updates was returned OFF, and a new `Calculate 8 + 5` returned `8 + 5 = 13` and survived reload. This is PC public-origin shell/tool/persistence evidence; local Bonsai 2B inference was tested separately on http://127.0.0.1:4215/, not on the public origin. No browser data was cleared or external Chrome process used.

## v80 read-only tool evidence snapshot (2026-10-20)

Canonical source e92cc0e; product build 4edd820110f51441 with 118 verified assets. Site source 6e7aadc2110aa9e023e74907433a6c01b2f51ad0 was pushed and packaged as outputs/site-v80-tool-evidence.tar.gz. Delivery verification passed exact offline shell and compressed WASM checks. Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_35f2a56e352881918f86633461511395 deployed successfully as appgdep_6ad70fd13988819183c97eb6fe6a4eba. Both the Site hostname and https://babelshelf.com/build.json returned build 4edd820110f51441 / 118 assets. In the existing Codex sidebar browser, Check/Apply update completed, Downloads & updates returned OFF, and closing only that public tab then opening the public URL retained the prior calculator turns. A new public-origin `Calculate 13 * 7` returned `13 * 7 = 91`. This checks public PC delivery, navigation and a model-free tool route; it does not establish public-origin local-model inference, full OS-offline cold restart, or iPhone behavior. No browser data was cleared or external Chrome process launched.

## v81 Q2_0 layout admission boundary (2026-10-20)

Canonical source 80404ec; product build e3b22780fa2a2855 with 118 verified assets. Site source 5b772d3739b431c0b4c61fab84b93d1fbb9d9f64 was pushed and packaged as outputs/site-v81-q2-layout.tar.gz. The delivery adapter verified exact offline shell bytes and gzip/identity WASM responses. Saved version appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_3081663ac14081918d622439438f6dfb deployed successfully as appgdep_6ad714fd5b408191b74773f22b75b5d6. Both public build.json endpoints returned e3b22780fa2a2855 / 118 assets. In the existing Codex sidebar browser, Settings > Connection permitted Check/Apply update; Downloads & updates was restored OFF. Closing only the active public tab and reopening https://babelshelf.com/ retained all three prior calculator turns. The sidebar observation confirms data retention and normal UI startup, but it does not prove a new 8B inference engine, loaded model bytes, phone support, or complete offline cold start. No browser data was cleared or external Chrome process launched.
## v122 developer QA bundle exclusion (2026-10-21)

Public Site v122 serves product build `667414a9d8409a90` with 123 verified app assets. Source commit `1a9e0771bd75e4b2d25c03b6859614327122bedb`; deployment `appgdep_6ad8c3b3d7988191a2e501f9b4dcf35c` succeeded. The remote Site source advanced from `642ed932bb43e5d9342860059f093c63a2207b8e` to `b1b4af06278d3c02a1d465fdace7afd49165cd22`; the candidate was rebased onto that public source before pushing, with no force push. Delivery checks verified the offline shell and compressed WASM identity/gzip responses. Both `https://babelshelf.com/build.json` and `https://babelshelf-device-check.unjuno.chatgpt.site/build.json` returned the same build and 123 files, with no `LfmCheck`, `HarnessCheck`, `SpeechCheck`, or `DecisionCheck` chunks. This removes developer-only QA routes from install/offline assets; Settings > Diagnostics and its one-run iOS handoff remain. No physical iOS or model inference acceptance is implied.
## Current publication — diagnostics handoff and video-frame model access, 2026-10-21

Public Site v123 deployment `appgdep_6ad8ddd0b888819198467c5d1be29e36` succeeded at the existing public `https://babelshelf.com` Site. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_6d08d61624e88191b91bf7b1431123d1` points to exact Site-source commit `53ac7d6b2bf53e02436371d7586f273f4e6d7ba4`; the package contains product build `9625d385321bc5a0` /126 verified assets. The staged delivery verifier confirmed the pinned ONNX WASM gzip/identity response bytes and offline-shell transport before packaging; no knowledge, backups, model weights or user-generated content were included. This release adds a direct Media → Vision model action for sampled video frames and retains the one-run iOS diagnostics handoff.

The deployed version record and deployment status are authoritative. The existing Codex sidebar browser continued to report active worker `20fb1108e8aaff14`, and its app connection mode was `Offline`; Check for updates was disabled. We left that user setting unchanged and did not clear or migrate browser data, so this is **not** evidence that the retained browser adopted v123. The PWA's Diagnostics page had already shown the previous worker when checked. New browser/app adoption can be verified after the user enables app updates through its normal Connection setting. This release therefore has successful Site deployment evidence plus PC-side build/UI tests, not a visual or execution acceptance of the new published bundle in that existing client.

## Previous publication — creative route and Stop acknowledgment, 2026-10-20

## Public Site v142 — Memory-backed user guidance (2026-10-22)

Site-source commit `4cd6486e0f98a8916af89f351207fe3f1dd330d1` packaged app build `1ce81f1ddef42b4e` /129 verified assets. Saved Site version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f9cd1157913c8191be4e7732337b20b1` deployed successfully as `appgdep_6ad98912ed8c81918b83665c2a62e7fe`. Delivery verification passed the offline shell and compressed/identity ONNX WASM integrity checks. Both public `/build.json` endpoints returned build `1ce81f1ddef42b4e`.

This release adds a bounded Memory-backed user guidance field under Settings → Assistant. It is a user preference only; registered tool permissions, evidence validation, review boundaries, and application policy remain fixed. Windows PC `npm run test:quality` passed, including the new settings save/reload browser flow and offline PWA checks. This is not physical iPhone or actual model inference evidence.

## Public Site v143 — One-step app refresh (2026-10-22)

Site-source commit `44145e69e39c71cf83b8b2163833d3ce4b7b57a8` packages product build `5f2c5d881b1293ce` /129 verified assets. Saved Site version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_d0e8609db3288191b77409bb69ce40f6` deployed successfully as `appgdep_6ad98cc62be8819191a1ca7e85876e2e`. Both public `/build.json` endpoints return the v143 build. The deploy archive includes the v143 shell and immediate v142 assets for update adoption.

Settings → Connection now performs update check, waiting-worker activation, local queue flush, and reload from one Refresh app action. It is disabled Offline or while unsent input/attachments, inference, reads, task work, or writes are active. Browser tests cover availability and draft-loss prevention. For a v142 client, first use its existing Check for updates → Apply update controls and reopen once; the v143 action is then available for later refreshes. The original `babelshelf.com` tab was left untouched during manual verification; UI update testing used the isolated device-check origin.

## Public Site v145 — Chat header refresh action (2026-10-22)

Site-source commit `f066c72edd8413987693f96d150e6017b0e99ab5` packages app build `4962620059853b5a` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_8b47e9c27bc48191ba3eaebde36ee836` deployed successfully as `appgdep_6ad991e4c7988191a4c93f1eb6b0d003` to the existing public Site. `https://babelshelf.com/build.json` returns build `4962620059853b5a`.

The chat header now exposes the existing one-step Refresh app flow beside Online/Offline. It remains disabled Offline and while unsent or active work could be lost. On the public PC sidebar tab, an older v144 client refreshed to v145 and retained existing dialogue and a saved note; the tab was restored to Offline. This is PC-only evidence; it does not establish iPhone behavior, model inference, or app update checks while Offline.

## Public Site v147 — raised connection control and labeled refresh (2026-10-22)

Site-source commit `1aad190188f9e64697ad6728e331ceac9da3a9ce` packages app build `0bf51c301c0d3234` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_54a43a844a3481919ef5b62a6a97192e` deployed successfully as `appgdep_6ad99bbe3ba881918a9eb00b5f167005` to the existing public Site.

The Online/Offline pill sits higher in the chat header and names the next state; Refresh is a separate labeled button. PC browser regression tests cover placement within the app viewport, state persistence, the refresh label, and unsent-draft blocking.

## Public Site v148 — device report launch-context warning (2026-10-22)

Site-source commit `31fd0e03bd7d586736ac3e8544a9122f8e17731c` packages app build `76913ce02dccb567` /129 verified assets. Saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_4dc17e6104a881919ce5005829c63d8d` deployed successfully as `appgdep_6ad99d23d4cc8191b04555672db17a6a`. The public build manifest returned 66 install-time assets whose byte counts and SHA-256 hashes were verified against the live URLs from the PC.

One supplied device report was from v145 with `standalone:false`, so it came from a browser tab and did not represent a Home Screen app launch. v148 adds an explicit warning and Home Screen guidance. On the existing Codex sidebar PC tab, Refresh app returned “Update verification failed” and Developer still showed the v147 active worker. Public asset verification passed; adoption of v148 by that existing client is unresolved and must not be represented as successful. No storage was cleared. No additional physical iPhone run has been performed.

## Public Site v329 — bounded LFM3 diagnostic context (2026-11-10)

The public Site packages app source commit `3f659f1e4cfead4233475cb48bcfb1034bfb7a34`, build `c1c03d10e7ebec85`, with 163 verified assets. Site source commit `82ed98d7f38d0e0e733f14a1d96b253d69b9977b`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_ab502609eeec8191a1389ea8d3eff612`; production deployment `appgdep_6af23aceea488191b806542c037646cb` succeeded. The existing public audience and `https://babelshelf.com/` were retained.

The update applies the bounded 8K context only to an unloaded LFM3 model in Developer model checks. It records the saved context separately and leaves normal chat settings unchanged. The public sidebar's new verification tab reported active worker build `c1c03d10e7ebec85` and bundle `index-9n0tia0c.js`; the app was returned to Offline. The original tab and its open model-set selection were left untouched. The test tab showed model files and runtime as Not prepared; no weights or runtime were downloaded and no model was run.

This is PC browser update evidence only. It does not establish iPhone loading, model memory fit, inference, speed, or quality. An iPhone test is still needed to evaluate the 8K diagnostic against the prior prolonged model-load report.

## Public Site v334 — persistent device-test controls (2026-11-10 JST)

Product source: `Unjuno/babelshelf` `main` at
`2e6f670b17cc81ffcde2f2ce416d7ceeb83f9b89`; PR #27 passed all CI stages in
[workflow 42776970035](https://github.com/Unjuno/babelshelf/actions/runs/42776970035)
and was merged. App build `443a34209a1462e3` contains 166 verified assets.
Site source commit `adc74fde778f7732b02eb9f68faea4116d508ea9`; saved Site
version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_1294c84063c08191b0fcf303f5bdb8c2`;
production deployment `appgdep_6af2cf7dda0c81918fe56225aacf372b` succeeded.
The public audience and `https://babelshelf.com/` were retained.

The app keeps the running Developer test's elapsed time visible after screen
navigation, provides Copy snapshot during app/model checks, and provides Stop
test during model execution. Focused Developer UI tests passed 35/35,
diagnostic/report/suite tests passed 60/60, `npm run check` passed, and the
app production build passed. Delivery checks verified compressed WASM bytes
through gzip and identity, offline shell transport, and cache policy. The
staged archive has content hash
`sha256:345c28b1a1204abd11d1d8783e724430718c98c01d23247ac1e6db44a50a0c14`
(111,042,560 bytes / 206 files).

In the existing Codex sidebar tab, after applying the update, Settings →
Developer showed active worker `443a34209a1462e3` and bundle
`index-CGIr1-9U.js`. Connection was restored to Offline. This verifies the
public PC app shell and diagnostic controls' release build; it does not prove
real LFM3 loading, iPhone performance, or phone compatibility. No model/runtime
was downloaded, no model was loaded, and no app storage was cleared.

## Public Site v338 — Vision catalog local import clarity (2026-11-10 JST)

Product source `Unjuno/babelshelf` branch `codex/ui-design-handoff`, commit
`a43ac41e275ecb741d03b93f5c9f5d2546204dcd`; app build `04f76abf91fd65da`
with 166 verified assets. The full GitHub quality workflow
[42826425370](https://github.com/Unjuno/babelshelf/actions/runs/42826425370)
passed. Site source commit `bf26cf7c0447c062d0a99d61fd8a3cfc3fb0fb77`;
saved version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_c6fa102fef5081918d95e13b2eb460b9`;
production deployment `appgdep_6af31ef8655c8191bd4de167b3ce0d7c` succeeded.
The existing public audience and custom domain `https://babelshelf.com/` were
retained. Archive content hash was
`sha256:c54493f97e2f63d2870d2ab25c6e85794775c9aae47091d21ae6548016956cdb`
(110,970,880 bytes / 205 files).

The Vision catalog now offers the built-in model and direct local LFM2-VL ONNX
import, and its helper text accurately describes both paths. The PC sidebar
PWA applied worker build `04f76abf91fd65da`, showed the import action and
corrected label, and was returned to Offline. Staged delivery verification
passed WASM identity/gzip bytes and offline-shell transport. No model was
imported, downloaded, loaded, or run; no physical iPhone validation was done.

## Public Site v379 — full elapsed-time reporting (2026-11-20 JST)

Product source `Unjuno/babelshelf` PR #110 merged to `main` as
`684b5c773d8d986835895dbceabc41c16ed00c9a`. Exact-head GitHub Actions run
[44707352356](https://github.com/Unjuno/babelshelf/actions/runs/44707352356)
succeeded. The merged app build is `4844b1b70599ee68` with 166 verified
assets. Site v379 was saved from Site-source commit
`8a43c6447dda20954f234239970179c8f7c98914` (version
`appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_bd0fc2ea06c88191a430b3ab7f37cde6`)
and deployed successfully as
`appgdep_6b00110051888191bd811503d976ad26`. Archive SHA-256 is
`beca18af0162da35db07a7bcac93bd01b5ddc509eb1b781b9aec43e108244a64`;
205 archived files, 110,602,240 bytes. The public audience and custom domain
`https://babelshelf.com` were retained. Direct requests to `/`, `/sw.js`,
`/build.json` and the referenced entry bundle returned HTTP 200; the manifest
reported the expected build and 166 files.

An Update click in the side-panel browser did not yield an observable active
worker/build change in that check, so PWA adoption is unverified. No real-model
transfer bytes were captured. Current P0 follow-up evidence and limitations are
tracked in `REMAINING-GATES.md`; the later local diagnostics-only candidate is
not included in this Site version.

## Public Site v386 — Memory Home Schedule navigation (2026-11-22 JST)

Product candidate commit `1ba2e02ef9b1748210ba346f3e72c77e3eb7f82e` on PR #113 builds as `95335123c7a30b70` with 168 verified app assets and main bundle `index-CW6wWGKo.js`. Exact-head GitHub Actions run [45017476496](https://github.com/Unjuno/babelshelf/actions/runs/45017476496) passed all stages. The navigation change adds Schedule to Memory Home while retaining the existing Memory-root folder. Navigation unit tests passed 3/3, the full local quality workflow passed, and an isolated local side-panel browser opened Memory Home → Schedule.

Site source commit `960618fbb116def0cb4aae06e534910416920d56` was saved as version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_f8e59a048bc48191a079239dbb5d92f9` and deployed successfully as `appgdep_6b02d8ff93588191939c02d18335d597`. The existing public audience and custom domain `https://babelshelf.com` were retained. The archive has SHA-256 `31a9ffd3486e0c1ee5b3278bbba00bae4e34045678cb3a1e237868e3204a511f` (182 archived files, 109,424,640 bytes uncompressed). WASM gzip/identity byte equivalence, request-method handling, offline-shell byte identity/headers and mutable-shell cache policy passed. A no-cache request to the public manifest returned build `95335123c7a30b70` with 168 app assets; the referenced entry bundle returned HTTP 200.

The existing side-panel PWA still showed its persisted previous session after reload; it did not prove adoption of the new worker. The published server artifact is verified, but PWA update adoption in that profile remains unverified. Audit 19's schedule answer failures, restore/feedback reports, update/model persistence uncertainty and physical-device gates remain open. This is a debugging deployment, not general-release approval; the release gate remains DO-NOT-SHIP.

## Public Site v420 — explicit enabled-tool routing debug candidate (2026-11-27)

Product PR [#164](https://github.com/Unjuno/babelshelf/pull/164) merged to `main` as `53ec69e2b1699083c8e9a7b44761cd7f0c2ef5b9`. Exact-head full-quality workflow [45942158375](https://github.com/Unjuno/babelshelf/actions/runs/45942158375) and post-merge main workflow [45943739112](https://github.com/Unjuno/babelshelf/actions/runs/45943739112) passed all 17 stages. Product build `fd1a5f5d44412608` contains 170 verified assets; entry bundle `index-Cn-NEkSo.js`.

The Site-source commit is `6aaab43912d5accb69074b584c7f0573b47f3707`; saved version `appgprj_6ad46c7eb3a88191b67b5fded25711d5~appgver_bc2e3c4c92948191a0b1c8122bcc3af9`; final successful deployment `appgdep_6b0913e41e108191923c0a3cf037a058`. The same saved version was also deployed successfully once as `appgdep_6b09132dd4388191bc8d0d63ff5adc1b`; both records reference the identical v420 archive and the later deployment is the final publication. Existing public audience and `https://babelshelf.com/` were retained. The uploaded archive contains 209 files / 119,040,000 uncompressed bytes; local tar SHA-256 is `E82A30D74AB64BA3B29D8E5496132767632294A82BE4000B9AD6B19EFB1072DC`.

The published Site was opened in an isolated Playwright browser. Welcome UI loaded with zero console messages/errors; `/build.json`, the expected entry bundle and `/sw.js` returned HTTP 200. Manifest build and count were `fd1a5f5d44412608` and 170. After explicit Prepare offline app, Connection showed `Files verified` and `navigator.serviceWorker.controller` was `https://babelshelf.com/sw.js`. The public asyncify WASM response matched 26,861,777 bytes and SHA-256 `49871f5a4409519797e127440868a6d1923339d9185907f301a5b2a1d90af082`; JSEP WASM matched 28,352,885 bytes and SHA-256 `62ff86b2f2fa3a79eb87a7e4720e8ea9051942bf975f314181bf7dcef2feac06`. No model weights or runtimes were downloaded or loaded and no inference was performed in that browser session.

This is a debug deployment. The change skips the optional read-only Decision classifier for requests that explicitly name an enabled tool. Its deterministic fixture passed, but this deployment does not prove Muse's historical Q4 ONNX operator path, real-model Decision→tool→saved-answer behavior, Muse backup restore, model retention through Muse's Repair path, broad search consistency, schedule-answer validation, Q4 quota-limited acquisition, or long-generation completion. General release remains DO-NOT-SHIP.
