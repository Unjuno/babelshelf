import {expect,test} from '@playwright/test';

test('shows a startup status while the local workspace bundle is loading',async({page})=>{
 let releaseBundle!:()=>void;
 let bundleRequested!:()=>void;
 const bundleGate=new Promise<void>(resolve=>{releaseBundle=resolve;});
 const requestSeen=new Promise<void>(resolve=>{bundleRequested=resolve;});

 await page.route('**/assets/Prototype-*.js',async route=>{
  bundleRequested();
  await bundleGate;
  await route.continue();
 });

 await page.goto('/');
 await requestSeen;
 await expect(page.getByRole('status')).toContainText('Opening your local workspace…');
 await expect(page.locator('#app-screen')).toHaveCount(0);

 releaseBundle();
 await expect(page.locator('#app-screen')).toBeVisible();
});
