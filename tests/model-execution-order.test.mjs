import test from 'node:test';
import assert from 'node:assert/strict';
import {createModelExecutionManager} from '../design/prototype/src/model-execution.ts';
function setup(){const events=[];let stopped=false;const text={loaded:'',assets:{selected:{filesPresent:true}},manifest:{models:[{id:'selected',engine:'wllama-lfm2'}]},busy:false,async load(){events.push('load');text.loaded='selected';},async unload(){},pin(){events.push('pin');return 'pinned-runtime';}};const decision={loaded:true,enabled:true,ready:true,busy:false,async load(){},async unload(){events.push('release');decision.loaded=false;}};const ports={text,decision,ensureRuntime:async()=>{events.push('verify');}};return {events,ports,check(){if(stopped)throw Error('Stopped');},stop(){stopped=true;}};}
test('Text acquisition verifies locally before releasing competing inference, then loads and pins',async()=>{const f=setup();assert.equal(await createModelExecutionManager(f.ports).text('selected',f.check),'pinned-runtime');assert.deepEqual(f.events,['verify','release','load','pin']);});
test('resident Text is pinned without another asset verification or Load',async()=>{const f=setup();f.ports.text.loaded='selected';assert.equal(await createModelExecutionManager(f.ports).text('selected',f.check),'pinned-runtime');assert.deepEqual(f.events,['release','pin']);});
test('an acknowledged unload with a still resident Decision blocks Text acquisition',async()=>{
 const f=setup();
 f.ports.decision.unload=async()=>{f.events.push('release');};
 await assert.rejects(createModelExecutionManager(f.ports).text('selected',f.check),/Model unload not confirmed/);
 assert.deepEqual(f.events,['verify','release']);
});
test('failed release never loads or pins Text',async()=>{const f=setup();f.ports.decision.unload=async()=>{f.events.push('release');throw Error('Controlled cleanup failure');};await assert.rejects(createModelExecutionManager(f.ports).text('selected',f.check),/cleanup failure/);assert.deepEqual(f.events,['verify','release']);});
test('cancellation after local verification preserves the competing model and prevents loading',async()=>{const f=setup();f.ports.ensureRuntime=async()=>{f.events.push('verify');f.stop();};await assert.rejects(createModelExecutionManager(f.ports).text('selected',f.check),/Stopped/);assert.deepEqual(f.events,['verify']);});

test('unavailable storage is distinct from missing model files and preserves the resident model',async()=>{const f=setup();f.ports.text.assets.selected={filesPresent:false,statusError:true};await assert.rejects(createModelExecutionManager(f.ports).text('selected',f.check),error=>error.message.includes('Model files unavailable')&&error.code!=='not_prepared');assert.deepEqual(f.events,[]);});
