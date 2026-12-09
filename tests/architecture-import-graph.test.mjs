import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import {collectSourceImportGraph} from '../scripts/architecture-import-graph.mjs';

const extensions=['.ts','.tsx','.js','.jsx','.mjs'];
const file=(name)=>path.resolve('architecture-fixture',name);
function scan(entries){
 const files=entries.map(([name])=>file(name)),fileSet=new Set(files),sourceByFile=new Map(entries.map(([name,source])=>[file(name),source]));
 const resolveRelative=(from,specifier)=>{
  const base=path.resolve(path.dirname(from),specifier);
  return [base,...extensions.map(extension=>base+extension),...['index.ts','index.tsx'].map(name=>path.join(base,name))].find(candidate=>fileSet.has(candidate));
 };
 return collectSourceImportGraph({files,sourceByFile,resolveRelative});
}

test('architecture import graph reads real imports and ignores examples in comments and strings',()=>{
 const result=scan([
  ['source.ts',String.raw`
   // import './comment-only';
   const example = "import './string-only'";
   import type {Value} from './types';
   export {other} from './reexport';
   type ImportedValue = typeof import('./types').Value;
   const load = () => import(/* literal import */ './lazy');
   import Common = require('./commonjs');
   const required = require('./required');
   const helper = {import(value: string) { return value; }};
   helper.import('./method-call');
  `],
  ['types.ts','export type Value = string;'],
  ['reexport.ts','export const other = true;'],
  ['lazy.ts','export const loaded = true;'],
  ['commonjs.ts','export const common = true;'],
  ['required.ts','export const required = true;'],
 ]);
 const source=file('source.ts');
 assert.deepEqual(result.graph.get(source),[file('types.ts'),file('reexport.ts'),file('types.ts'),file('lazy.ts'),file('commonjs.ts'),file('required.ts')]);
 assert.deepEqual(result.staticGraph.get(source),[file('types.ts'),file('reexport.ts'),file('types.ts'),file('commonjs.ts'),file('required.ts')]);
 assert.equal(result.importTypeEdges,1);
 assert.equal(result.dynamicImportEdges,1);
});

test('architecture import graph rejects a non-literal dynamic import expression',()=>{
 assert.throws(()=>scan([['source.ts',"const load = (name: string) => import('./modules/' + name);"]]),/Dynamic imports must use a literal module path: .*source\.ts/);
});

test('architecture import graph rejects repeated static imports from one module',()=>{
 assert.throws(()=>scan([['source.ts',String.raw`
  import {run} from './shared';
  import type {Result} from './shared';
 `],['shared.ts','export const run = () => {}; export type Result = string;']]),/Combine repeated static imports from '\.\/shared' in .*source\.ts/);
 const combined=scan([['source.ts',String.raw`import {run,type Result} from './shared';`],['shared.ts','export const run = () => {}; export type Result = string;']]);
 assert.deepEqual(combined.graph.get(file('source.ts')),[file('shared.ts')]);
});

test('architecture import graph permits external imports without adding repository edges',()=>{
 const result=scan([['source.ts',String.raw`
  // import React from 'react';
  const example = "import React from 'react'";
  import React from 'react';
  const load = () => import('external-package');
 `]]);
 assert.deepEqual(result.graph.get(file('source.ts')),[]);
 assert.deepEqual(result.moduleSpecifiersByFile.get(file('source.ts')),['react','external-package']);
 assert.equal(result.dynamicImportEdges,0);
});

test('architecture import inventory includes framework dependencies in each supported import form',()=>{
 const result=scan([['knowledge-contract.ts',String.raw`
  import type {Node} from 'react';
  export {Fragment} from 'react-dom';
  type Element = import('react-native').View;
  const load = () => import('react/jsx-runtime');
  import React = require('react');
  const runtime = require('react-dom/client');
 `]]);
 const forbiddenFrameworkImport=/^(?:react|react-dom|react-native)(?:\/|$)/;
 const violations=result.moduleSpecifiersByFile.get(file('knowledge-contract.ts')).filter(specifier=>forbiddenFrameworkImport.test(specifier));
 assert.deepEqual(violations,['react','react-dom','react-native','react/jsx-runtime','react','react-dom/client']);
});
