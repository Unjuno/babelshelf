import assert from 'node:assert/strict';
import test from 'node:test';
import {
 createContractTypeOwnerMap,
 contractTypeOwnerEntries,
 contractTypeOwners,
 protectedContracts,
} from '../scripts/architecture-contract-owners.mjs';

test('canonical contract type owners reject duplicate declarations instead of overwriting them',()=>{
 assert.equal(contractTypeOwners.size,contractTypeOwnerEntries.length);
 assert.throws(()=>createContractTypeOwnerMap([...contractTypeOwnerEntries,contractTypeOwnerEntries[0]]),/Duplicate canonical contract type owner: ScheduleRule/);
});

test('protected leaf-contract modules derive from canonical owners with explicit protocol exceptions',()=>{
 const expected=new Set([
  ...new Set(contractTypeOwnerEntries.map(([,owner])=>owner).filter(owner=>owner.endsWith('-contract.ts'))),
  'transcript-citation.ts',
  'text-worker-protocol.ts',
 ]);
 assert.deepEqual([...protectedContracts].sort(),[...expected].sort());
 assert.equal(protectedContracts.has('captured-note-workflow.ts'),false);
});
