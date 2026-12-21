import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const pw=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const chromium=pw.chromium||pw.default.chromium;
const port=18570+Math.floor(Math.random()*500),base='http://127.0.0.1:'+port;
const server=spawn(process.execPath,['scripts/server.mjs','--port',String(port)],{stdio:['ignore','pipe','pipe']});
let browser;
try{
 await Promise.race([once(server.stdout,'data'),new Promise((_,r)=>setTimeout(()=>r(Error('server timeout')),5000))]);
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1440,height:960}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const click=(a,id)=>page.locator('[data-pc="'+a+'"]'+(id===undefined?'':'[data-id="'+id+'"]')).click();
 const nx=(a,id)=>page.locator('[data-nx="'+a+'"]'+(id===undefined?'':'[data-id="'+id+'"]')).click();
 await page.goto(base+'/#plc-config');await page.locator('.sl-lab h1').waitFor();
 await click('compile');await page.getByText('Compilação concluída sem erros.').waitFor();await click('download');await click('signal',1);await click('signal',2);await click('signal',0);assert.match(await page.locator('[data-pc="signal"][data-id="3"]').innerText(),/· 1/);await click('signal',0);assert.match(await page.locator('[data-pc="signal"][data-id="3"]').innerText(),/· 1/);await click('signal',1);assert.match(await page.locator('[data-pc="signal"][data-id="3"]').innerText(),/· 0/);
 await page.screenshot({path:'/tmp/ondjango-plc-config.png',fullPage:true});
 await page.locator('[name=profile]').selectOption('delta');await click('practice');await click('compile');await page.getByText('Compilação rejeitada.').waitFor();
 await page.locator('.nav-link[href="#net-sim"]').click();await page.locator('.sl-topology').waitFor();
 await page.locator('[data-form=ping] button').click();await page.getByText('Resposta ICMP recebida').waitFor();await nx('next');assert.equal(await page.locator('.sl-wire.hot').count(),1);
 await page.screenshot({path:'/tmp/ondjango-net-sim.png',fullPage:true});
 await page.locator('[name=selected]').selectOption('R1');await nx('cli');await page.locator('[name=line]').fill('show ip interface brief');await page.locator('[data-form=cli] button').click();assert.match(await page.locator('.sl-terminal pre').innerText(),/192.168.20.1/);
 await page.locator('[name=scenario]').selectOption('vlan');await nx('demo');await page.locator('[data-form=ping] button').click();await page.getByText('Resposta ICMP recebida').waitFor();await page.locator('[data-form=ping] [name=target]').fill('192.168.10.12');await page.locator('[data-form=ping] button').click();await page.getByText('Comunicação falhou').waitFor();
 await page.locator('[name=scenario]').selectOption('dhcp');await nx('demo');await nx('config');await nx('dhcp');await page.getByText(/DHCP Ack: 192.168.10.100/).waitFor();await page.reload();await page.locator('.sl-topology').waitFor();assert.match(await page.locator('[data-node="Estacao-A"]').textContent(),/192.168.10.100/);
 assert.deepEqual(errors,[]);console.log('Browser smoke: PLC compile/transfer/latch/stop, profile/practice, network route, step, CLI, VLAN, DHCP and persistence OK.');
}finally{await browser?.close();server.kill()}
