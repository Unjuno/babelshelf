import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('schedule action sheet owns action presentation while Prototype retains schedule policy',async()=>{
 const [sheet,prototype]=await Promise.all([
  readFile(new URL('ScheduleTaskActionsSheet.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 assert.match(sheet,/export function ScheduleTaskActionsSheet/);
 for(const label of ['Edit schedule','Skip occurrence','History','Open file','Delete schedule','Close'])assert.ok(sheet.includes(label),`missing ${label}`);
 assert.match(sheet,/>\{run\.label\}<Play/);
 assert.match(sheet,/type ScheduleTaskActionsSheetProps/);
 assert.doesNotMatch(sheet,/taskController|runSchedule\(|requestDeleteSchedule|openNote\(|indexedDB|KnowledgeStore|setSheet\(/);
 assert.match(prototype,/sheet==='task-actions'\?<ScheduleTaskActionsSheet/);
 assert.match(prototype,/run=\{\{label:scheduleRunAction\(pendingExecution\)/);
 assert.match(prototype,/onRun=\{id=>void runSchedule\(id,!!pendingExecution\)\}/);
 assert.match(prototype,/onSkip=\{\(\)=>\{if\(activeTask\)taskController\.skip/);
 assert.match(prototype,/onDelete=\{requestDeleteSchedule\}/);
 assert.doesNotMatch(prototype,/sheet==='task-actions'\?<div className="item-menu">/);
});
