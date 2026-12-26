import test from 'node:test';
import assert from 'node:assert/strict';
import {hasExactKeys,isPlainRecord,isRecordArray} from '../src/record-shape.ts';

test('plain-record validation accepts JSON-shaped objects and rejects exotic containers',()=>{
 assert.equal(isPlainRecord({value:1}),true);
 assert.equal(isPlainRecord(Object.assign(Object.create(null),{value:1})),true);
 for(const value of [null,undefined,[],new Date(),new Map(),Object.create({inherited:true})])assert.equal(isPlainRecord(value),false);
});

test('exact-key validation ignores order but rejects missing and extra fields',()=>{
 assert.equal(hasExactKeys({second:2,first:1},['first','second']),true);
 assert.equal(hasExactKeys({first:1},['first','second']),false);
 assert.equal(hasExactKeys({first:1,second:2,extra:3},['first','second']),false);
 assert.equal(hasExactKeys({'first|second':1},['first','second']),false);
});

test('record lists reject holes and non-record items before traversal',()=>{
 for(const list of [[],[{},Object.create(null)]])assert.equal(isRecordArray(list),true);
 for(const value of [new Array(1),[null],[undefined],[[]],[new Date()],'row',{},null])assert.equal(isRecordArray(value),false);
});
