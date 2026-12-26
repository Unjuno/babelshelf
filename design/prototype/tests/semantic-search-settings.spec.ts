import {expect,test} from '@playwright/test';

test('Search model selection is explicit and does not download or index files',async({page})=>{
 const external:string[]=[];
 page.on('request',request=>{if(/^https?:/.test(request.url())&&!request.url().startsWith('http://127.0.0.1:'))external.push(request.url());});
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 const section=page.locator('[data-model-role="search"]');
 await expect(section).toContainText('Granite Embedding');
 await expect(section).toContainText('Off');
 await expect(section.getByRole('status').filter({hasText:'Choose a Search model above'})).toBeVisible();
 const picker=section.getByRole('combobox',{name:'Search model'});
 await expect(picker).toBeVisible();
 await expect(picker.locator('option')).toHaveCount(3);
 await picker.selectOption('granite-embedding-97m-multilingual-r2-onnx');
 await expect(section).toContainText('Prepare and load to use semantic matches');
 await expect(section.getByRole('status',{name:'Semantic index status'})).toContainText('Semantic index not built');
 await expect(section.getByRole('status').filter({hasText:'Search model preparation needs downloads enabled'})).toBeVisible();
 await expect(section.getByRole('button',{name:'Turn off',exact:true})).toBeVisible();
 const state=section.locator('.model-preparation');
 await section.getByRole('button',{name:'Check runtime',exact:true}).click();
 await expect.poll(async()=>{const line=await state.innerText();const alert=await section.locator('[role="alert"]').count();return /Runtime ready/.test(line)||alert>0;}).toBe(true);
 const runtimeState=(await state.innerText()).match(/Runtime (ready|not checked)/)?.[0];
 expect(runtimeState).toBeTruthy();
 await section.getByRole('button',{name:'Check files',exact:true}).click();
 await expect(state).toContainText(runtimeState!);
 await expect(section.getByRole('button',{name:'Load',exact:true})).toBeDisabled();
 await picker.selectOption('granite-embedding-311m-multilingual-r2-onnx');
 await expect(section).toContainText('347 MB');
 expect(external).toEqual([]);
 await section.getByRole('button',{name:'Turn off',exact:true}).click();
 await expect(picker).toHaveValue('');
 await expect(section).toContainText('Off');
 expect(external).toEqual([]);
});
test('an immediate Search file check waits for the initial status probe',async({page})=>{
 await page.addInitScript(()=>{const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(message:any,...rest:any[]){if(message?.cmd==='status'){setTimeout(()=>send.call(this,message,...rest),2000);return;}return send.call(this,message,...rest);};});
 await page.goto('/');await page.getByRole('button',{name:'Input',exact:true}).click();await page.getByRole('menuitem',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Models',exact:true}).click();
 const section=page.locator('[data-model-role="search"]');await section.getByRole('combobox',{name:'Search model'}).selectOption('granite-embedding-97m-multilingual-r2-onnx');
 await section.getByRole('button',{name:'Check files',exact:true}).click();
 await expect(section.getByRole('button',{name:'Check files',exact:true})).toBeEnabled();
 await expect(section.locator('.model-preparation')).toContainText('Files not prepared');
 await expect(section.getByRole('alert').filter({hasText:'Embedding operation busy'})).toHaveCount(0);
});

test('offline Search can check retained files and runtime directly from Load after a cold start',async({page})=>{
 const external:string[]=[];
 page.on('request',request=>{if(/^https?:/.test(request.url())&&!request.url().startsWith('http://127.0.0.1:'))external.push(request.url());});
 // Size-only presence is enough to try Load, never a proof of verified assets.
 await page.addInitScript(()=>{
  const send=Worker.prototype.postMessage;
  Worker.prototype.postMessage=function(message:any,...rest:any[]){
   if(message?.cmd==='status'){
    queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'done',id:message.id,value:{filesPresent:true}}})));
    return;
   }
   return send.call(this,message,...rest);
  };
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Input',exact:true}).click();
 await page.getByRole('menuitem',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Models',exact:true}).click();
 const section=page.locator('[data-model-role="search"]');
 await section.getByRole('combobox',{name:'Search model'}).selectOption('granite-embedding-97m-multilingual-r2-onnx');
 const state=section.locator('.model-preparation'),load=section.getByRole('button',{name:'Load',exact:true});
 await expect(state).toContainText('Files present · not verified · Runtime not checked · Model not loaded');
 await expect(load).toBeEnabled();
 await expect(section).toContainText('Load verifies local files and the runtime without downloading');
 await expect(section).not.toContainText('Search model preparation needs downloads enabled');
 await expect(section.getByRole('button',{name:'Prepare model',exact:true})).toBeDisabled();
 await load.click();
 await expect(section.getByRole('alert')).toContainText(/runtime|asset|file/i);
 await expect(state).toContainText('Model not loaded');
 await expect(load).toBeEnabled();
 await expect(section.getByRole('button',{name:'Test Search',exact:true})).toBeDisabled();
 expect(external).toEqual([]);
});
