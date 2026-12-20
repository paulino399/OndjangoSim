// Run with the local server: npm install --no-save playwright; npx playwright install chromium; npm run test:browser
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const base=process.env.INDUSTRIALLAB_URL||'http://127.0.0.1:5173';
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',err=>errors.push(err.message));
 const route=async(id,selector)=>{await page.evaluate(r=>location.hash=r,id);await page.locator(selector).waitFor();await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(100);};
 const click=async(a,id)=>page.locator('[data-eng="'+a+'"]'+(id===undefined?'':'[data-id="'+id+'"]')).first().click();
 await page.goto(base);await page.locator('a[href="#templates"]').first().click();await page.locator('[data-action="create-template"][data-id="factory-scada"]').click();
 await route('hmi','#hmi-canvas');
 const handle=page.locator('[data-hmi-drag]').nth(1);await handle.scrollIntoViewIfNeeded();const rect=await handle.boundingBox();await page.mouse.move(rect.x+20,rect.y+10);await page.mouse.down();await page.mouse.move(rect.x+40,rect.y+20,{steps:5});await page.mouse.up();await page.waitForTimeout(100);
 const position=await page.locator('[data-hmi-node]').nth(1).evaluate(el=>el.style.left);assert.equal(position,'40px');console.log('HMI drag OK');
 await click('hmi-mode');await click('hmi-pulse');assert.equal(await page.locator('[data-hmi-value="Q0.0"]').textContent(),'ON');
 await page.locator('[data-eng-form="hmi-set"] input[name="value"]').fill('90');await page.locator('[data-eng-form="hmi-set"] button').click();await page.locator('[data-eng="hmi-ack"]').waitFor();await click('hmi-ack');assert.match(await page.locator('#hmi-alarm-rows').textContent(),/reconhecido/);
 const downloadPromise=page.waitForEvent('download');await click('hmi-export','history');assert.match((await downloadPromise).suggestedFilename(),/historico\.csv$/);console.log('HMI operation + alarm + CSV OK');
 await route('factory','#factory-stage');await page.waitForFunction(()=>document.querySelector('#factory-renderer')?.textContent.includes('Three.js · WebGL'),{},{timeout:20000});assert.equal(await page.locator('#factory-stage canvas').count(),1);await click('factory-camera','top');await click('factory-camera','orbit');
 await click('run');await page.waitForFunction(()=>Number(document.querySelector('#factory-produced').textContent)>=1,{},{timeout:20000});await click('pause');assert.ok(Number(await page.locator('#factory-produced').textContent())>=1);console.log('Three.js WebGL + production OK');
 await route('network','#network-stats');assert.match(await page.locator('#network-stats').textContent(),/OK/);await click('net-toggle');await click('run');await page.waitForFunction(()=>document.querySelector('#network-stats').textContent.includes('Offline'),{},{timeout:10000});await click('pause');
 await click('gateway-list');await page.waitForFunction(()=>!document.querySelector('#gateway-status').textContent.includes('não consultado'));assert.match(await page.locator('#gateway-status').textContent(),/Gateway desativado|Gateway ativado/);console.log('Network offline + gateway OK');
 await route('factory','#factory-stage');await page.locator('[data-eng-form="factory-add"] select').selectOption('crate');await page.locator('[data-eng-form="factory-add"] button').click();await page.locator('[data-eng-form="factory-edit"] input[name="name"]').fill('Peça personalizada');await page.locator('[data-eng-form="factory-edit"] button').click();await page.waitForFunction(()=>document.querySelector('#workbench').textContent.includes('Peça personalizada'));await page.reload();await page.locator('#factory-stage').waitFor();assert.match(await page.locator('#workbench').textContent(),/Peça personalizada/);
 assert.deepEqual(errors,[]);console.log('Browser V1.2 OK: arrasto HMI, comandos, alarme, CSV, WebGL, produção, rede offline, gateway, edição e persistência.');
}finally{await browser.close();}
