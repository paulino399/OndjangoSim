import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const base=process.env.INDUSTRIALLAB_URL||'http://127.0.0.1:5173';
try{
 const page=await browser.newPage({viewport:{width:1600,height:1050}}),errors=[];page.on('pageerror',err=>{errors.push(err.message);console.log('Error',err.message)});
 const click=async(a,id)=>page.locator('[data-eng="'+a+'"]'+(id===undefined?'':'[data-id="'+id+'"]')).first().click();
 await page.goto(base);await page.locator('a[href="#templates"]').first().click();await page.locator('[data-action="create-template"][data-id="booster-pro"]').click();await page.locator('#booster-console').waitFor();
 await click('booster-command','start');await page.waitForFunction(()=>Number(document.querySelector('[data-bs-text=pnum]').textContent.replace(',','.'))>4,{},{timeout:20000});await click('booster-fullscreen');await page.waitForTimeout(600);await page.locator('#booster-console').screenshot({path:'/tmp/il13-hmi.png'});await page.evaluate(()=>document.exitFullscreen());console.log('HMI process running');
 await click('booster-tab','trends');assert.equal(await page.locator('[data-bs-trend]').count(),4);await click('booster-tab','settings');await page.locator('[name=setpoint]').fill('5');await page.locator('[name=demand]').fill('75');await page.locator('[data-eng-form=booster-settings] button').click();await click('booster-tab','overview');await page.waitForFunction(()=>document.querySelector('[data-bs-text=setpoint]').textContent.includes('5,0'));
 for(let i=0;i<3;i++)await click('booster-command','disable-'+i);
 await page.waitForFunction(()=>Number(document.querySelector('[data-bs-text=alarmcount]').textContent)>0);await click('booster-tab','alarms');await click('booster-command','ack');assert.match(await page.locator('[data-bs-alarms]').textContent(),/Reconhecido/);await click('booster-tab','overview');await click('booster-command','stop');await page.waitForFunction(()=>document.querySelector('[data-bs-text=system]').textContent==='PARADO');
 await click('booster-mode');await page.locator('#hmi-canvas').waitFor();await click('booster-mode');await page.locator('#booster-console').waitFor();console.log('HMI tabs, setpoint, faults, ack, stop and editor OK');
 await page.evaluate(()=>location.hash='templates');await page.locator('[data-action="create-template"][data-id="robot-cell"]').click();await page.locator('#factory-stage canvas').waitFor({timeout:30000});await page.waitForTimeout(1000);await page.locator('#factory-stage').screenshot({path:'/tmp/il13-factory.png'});console.log('3D screenshot captured');
 await click('factory-process','start');await page.waitForFunction(()=>Number(document.querySelector('#factory-robot-cycles').textContent)>0,{},{timeout:40000});await click('pause');console.log('Robot palletization OK',await page.locator('#factory-robot-cycles').textContent());await page.locator('#factory-stage').screenshot({path:'/tmp/il13-factory-run.png'});
 assert.deepEqual(errors,[]);console.log('Browser V1.3 OK');
}finally{await browser.close();}
