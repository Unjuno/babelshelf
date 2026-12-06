/// <reference lib="webworker" />
import wasmURL from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.wasm?url';
import mjsURL from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.mjs?url';
import {semanticEmbeddingManifest as manifest} from './semantic-embedding-manifest';
import {attachSemanticEmbeddingWorker} from './semantic-embedding-worker-host';

attachSemanticEmbeddingWorker({manifest,directoryName:'babelshelf-semantic-assets-v1',wasmURL,mjsURL});
