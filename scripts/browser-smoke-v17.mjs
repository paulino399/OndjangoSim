import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1500,height:1000}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Academy 3D'))console.log(m.text());});page.on('dialog',d=>d.accept());
const click=(a,id)=>page.locator('[data-eng="'+a+'"]'+(id===undefined?'':'[data-id="'+id+'"]')+':visible').first().click();
const url=process.env.INDUSTRIALLAB_URL||'http://127.0.0.1:5187';
try{
 for(const icon of ['beverage-pro','diesel-pro','beverage','diesel','sort','mix','parking']){
  await page.goto(url+'/#lab');
  await page.locator('[data-action="create-lab"][data-id="lab-'+icon+':reference"]').click();
  await page.waitForFunction(()=>document.querySelector('#factory-stage canvas')&&document.querySelector('#factory-renderer')?.textContent.includes('célula industrial 3D'),{},{timeout:30000});
  await page.waitForTimeout(300);
  if(icon.endsWith('-pro'))await page.locator('#factory-stage').screenshot({path:'/tmp/il17-'+icon+'.png'});
  await click('lab-tab','hmi');await page.locator('.ac-hmi').waitFor();
  assert.ok(await page.locator('.ac-trend-card').count()>=2);
  if(icon.endsWith('-pro')){
   assert.ok(await page.locator('.ac-trace-panel').count()===1);
   await click('lab-control','start');await page.waitForTimeout(1400);
   if(icon==='diesel-pro'){
    await click('academy-op','filter-block');
    await page.waitForFunction(()=>document.querySelector('[data-ac-alarms]')?.textContent.includes('Filtro virtual saturado'),{},{timeout:5000});
    await click('academy-op','ack-alarms');
    assert.match(await page.locator('[data-ac-alarm-history]').textContent(),/RECONHECIDO/);
   }else{
    assert.equal(await page.locator('[data-ac-slot]').count(),24);
    await click('academy-op','destination');
    await page.waitForFunction(()=>document.querySelector('[data-ac-alarms]')?.textContent.includes('Destino da expedição'),{},{timeout:5000});
    await click('academy-op','ack-alarms');assert.match(await page.locator('[data-ac-alarms]').textContent(),/RECONHECIDO/);
   }
   await click('pause');
   const dl=page.waitForEvent('download');await click('academy-export');assert.match((await dl).suggestedFilename(),/producao\.csv$/);
   await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/il17-hmi-'+icon+'.png'});
   await click('lab-tab','tests');await click('lab-test');assert.match(await page.locator('.lab-test-summary').textContent(),/9\/9/);
  }
  console.log(icon+' OK: WebGL, HMI.');
 }
 await page.goto(url+'/#lab');await page.locator('[data-action="create-lab"][data-id="lab-beverage-pro:reference"]').click();await click('lab-tab','hmi');
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true);
 assert.deepEqual(errors,[]);console.log('V1.7 browser OK');
}finally{await browser.close();}
