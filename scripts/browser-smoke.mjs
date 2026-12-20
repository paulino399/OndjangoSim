// Optional acceptance test; requires npm install --no-save playwright and npx playwright install chromium.
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto(process.env.INDUSTRIALLAB_URL||'http://localhost:5173');
 await page.locator('a[href="#templates"]').first().click();
 await page.locator('[data-action="create-template"][data-id="graph-ld"]').click();
 for(const route of ['graph','analysis','pneumatic','integration']){
   await page.evaluate(r=>location.hash=r,route);
   await page.locator('#workbench .wb-title').waitFor();
   await page.waitForTimeout(100);
 }
 await page.evaluate(()=>location.hash='graph');
 await page.locator('[data-eng="graph-language"][data-id="LD_GRAPH"]').first().click();
 await page.locator('[data-eng-form="plc-manual"] input[name="address"]').fill('I0.0');
 await page.locator('[data-eng-form="plc-manual"] input[name="value"]').fill('1');
 await page.locator('[data-eng-form="plc-manual"] button[type="submit"]').click();
 await page.locator('[data-eng="step"]').click();
 if(await page.locator('#runtime-cycle').textContent()!=='1')throw Error('Scan did not execute');
 await page.reload();await page.locator('#workbench').waitFor();
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Browser smoke OK');
}finally{await browser.close();}
