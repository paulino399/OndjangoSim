import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
page.on('dialog',d=>d.accept());
const click=(a,id)=>page.locator('[data-eng="'+a+'"]'+(id===undefined?'':'[data-id="'+id+'"]')).first().click();
try{
 await page.goto(process.env.INDUSTRIALLAB_URL||'http://127.0.0.1:5173');await page.locator('a[href="#lab"]').first().click();await page.locator('.lab-catalog-grid').waitFor();
 await page.locator('[data-action="create-lab"][data-id="lab-conveyor:reference"]').click();await page.locator('#factory-stage canvas').waitFor({timeout:30000});await page.waitForTimeout(500);
 await click('lab-control','start');await page.waitForFunction(()=>document.querySelector('#lab-motor-bit').textContent==='1');await page.waitForTimeout(1800);await page.locator('.lab-machine').screenshot({path:'/tmp/il14-machine.png'});
 await click('lab-camera','top');await click('lab-camera','walk');await click('lab-camera','iso');
 await click('lab-control','emergency');await page.waitForFunction(()=>document.querySelector('#lab-motor-bit').textContent==='0');await click('lab-control','emergency');await click('lab-control','reset');await page.waitForFunction(()=>document.querySelector('#lab-motor-bit').textContent==='0');
 await click('lab-tab','tests');await click('lab-test');assert.match(await page.locator('.lab-test-summary').textContent(),/9\/9/);
 const dl=page.waitForEvent('download');await click('lab-report');assert.match((await dl).suggestedFilename(),/ensaio\.csv$/);
 await click('lab-tab','program');await click('lab-blank');await click('lab-test');assert.equal(await page.locator('.lab-test-summary.passed').count(),0);
 await click('lab-tab','program');await click('plc-language','ST');await page.locator('textarea[name=st]').fill('Q0.0 := (I0.0 OR Q0.0) AND I0.1 AND I0.2 AND I0.3; Q0.1 := Q0.0; Q0.2 := NOT (I0.2 AND I0.3);');await page.locator('[data-eng-form=plc-st] button').click();await click('lab-test');assert.match(await page.locator('.lab-test-summary').textContent(),/9\/9/);
 await page.evaluate(()=>location.hash='lab');await page.locator('[data-action="create-lab"][data-id="lab-robot:diagnostic"]').click();await page.locator('.lab-workspace').waitFor();await click('lab-tab','panel');await click('lab-control','start');
 await page.locator('[data-eng-form=lab-measure] select').selectOption('plc-out');await page.locator('[data-eng-form=lab-measure] button').click();assert.match(await page.locator('#lab-metric').textContent(),/24\.0/);
 await page.locator('[data-eng-form=lab-measure] select').selectOption('contactor');await page.locator('[data-eng-form=lab-measure] button').click();assert.match(await page.locator('#lab-metric').textContent(),/^0\.0/);
 await page.locator('[data-eng-form=lab-repair] select').selectOption('contactor');await page.locator('[data-eng-form=lab-repair] button').click();await page.waitForFunction(()=>document.querySelector('#lab-motor-bit').textContent==='1');assert.match(await page.locator('#lab-repair-msg').textContent(),/correta/);
 await page.screenshot({path:'/tmp/il14-panel.png',fullPage:true});await click('lab-tab','machine');await page.locator('#factory-stage canvas').waitFor({timeout:30000});await page.waitForTimeout(500);await page.locator('.lab-machine').screenshot({path:'/tmp/il14-robot.png'});
 await page.reload();await page.locator('.lab-workspace').waitFor();assert.deepEqual(errors,[]);console.log('V1.4 navegador: catálogo, 3D, câmera, segurança, testes, Ladder/ST, exportação, diagnóstico, reparação e persistência OK.');
}finally{await browser.close();}
