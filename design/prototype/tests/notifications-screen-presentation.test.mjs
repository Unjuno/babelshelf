import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=new URL('../src/',import.meta.url);

test('notifications screen has one presentation owner while read/delete operations stay with the application',async()=>{
 const [screen,prototype]=await Promise.all([
  readFile(new URL('NotificationsScreen.tsx',source),'utf8'),
  readFile(new URL('Prototype.tsx',source),'utf8'),
 ]);
 assert.match(screen,/export function NotificationsScreen/);
 assert.match(screen,/type NotificationScreenAction=\{type:'open';id:string\}\|\{type:'delete';id:string\}/);
 assert.match(screen,/className="secondary-screen notifications-screen"/);
 assert.match(screen,/No notifications/);
 assert.match(screen,/type:'open'/);
 assert.match(screen,/type:'delete'/);
 assert.match(prototype,/NotificationsScreen notifications=\{notifications\.map/);
 assert.match(prototype,/action\.type==='open'\)void openNotification\(action\.id\)/);
 assert.match(prototype,/void removeRecord\(action\.id\)/);
 assert.doesNotMatch(prototype,/<main className="secondary-screen notifications-screen">/);
 assert.doesNotMatch(screen,/KnowledgeStore|indexedDB|useKnowledge|taskController|openNotification|removeRecord/);
});
