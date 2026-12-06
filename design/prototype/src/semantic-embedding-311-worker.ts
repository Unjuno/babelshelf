/// <reference lib="webworker" />
import wasmURL from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.wasm?url';
import mjsURL from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.mjs?url';
import {semanticEmbeddingManifestFor} from './semantic-embedding-manifest';
import {attachSemanticEmbeddingWorker} from './semantic-embedding-worker-host';

attachSemanticEmbeddingWorker({
 manifest:semanticEmbeddingManifestFor('granite-embedding-311m-multilingual-r2-onnx'),
 directoryName:'babelshelf-semantic-assets-v2',
 wasmURL,
 mjsURL,
});
