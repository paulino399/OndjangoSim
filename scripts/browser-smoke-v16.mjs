import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1500,height:1050}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Academy 3D'))console.log(m.text())});page.on('dialog',d=>d.accept());
const click=(a,id)=>page.locator('[data-eng="'+a+'"]'+(id===undefined?'':'[data-id="'+id+'"]')+':visible').first().click();
const url=process.env.INDUSTRIALLAB_URL||'http://127.0.0.1:5186';
try{
 for(const icon of ['beverage','diesel','sort','mix','parking']){
  await page.goto(url+'/#lab');
  await page.locator('[data-action="create-lab"][data-id="lab-'+icon+':reference"]').click();
  await page.waitForFunction(()=>document.querySelector('#factory-stage canvas')&&document.querySelector('#factory-renderer')?.textContent.includes('célula industrial 3D'),{},{timeout:30000});
  await page.waitForTimeout(500);
  await page.locator('.ac-scene-overlay').evaluate(el=>el.style.visibility='hidden');
  await page.locator('#factory-stage').screenshot({path:'/tmp/il16-'+icon+'.png'});
  await page.locator('.ac-scene-overlay').evaluate(el=>el.style.visibility='visible');
  await click('lab-control','start');await page.waitForTimeout(500);await click('pause');
  await click('lab-tab','hmi');await page.locator('.ac-hmi').waitFor();
  if(icon==='beverage'){
   assert.equal(await page.locator('[data-ac-slot]').count(),24);
   assert.equal(await page.locator('[data-ac-palletslot]').count(),4);
   assert.equal(await page.locator('.ac-station').count(),8);
   await page.locator('select[name=recipe]').selectOption('cuca');await page.locator('[data-eng-form=academy-recipe] button').click();
   await page.waitForFunction(()=>document.querySelector('.ac-bv-detail h3')?.textContent.includes('Cuca'),{},{timeout:5000});
   await page.screenshot({path:'/tmp/il16-hmi.png'});
   const exported=page.waitForEvent('download');await click('academy-export');assert.match((await exported).suggestedFilename(),/producao\.csv$/);
  }
  await click('lab-tab','tests');await click('lab-test');assert.match(await page.locator('.lab-test-summary').textContent(),/9\/9/);
  console.log(icon+' OK: WebGL, HMI, 9/9.');
 }
 await page.setViewportSize({width:390,height:844});await click('lab-tab','hmi');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true);
 assert.deepEqual(errors,[]);console.log('V1.6 browser OK');
}finally{await browser.close();}
