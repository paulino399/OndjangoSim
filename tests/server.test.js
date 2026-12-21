import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
test('servidor local entrega HTML, CSS, JS e protege caminhos não públicos',async()=>{
 const port=17519+Math.floor(Math.random()*1000);
 const child=spawn(process.execPath,['scripts/server.mjs','--port',String(port)],{stdio:['ignore','pipe','pipe']});
 try{
  await Promise.race([once(child.stdout,'data'),new Promise((_,reject)=>setTimeout(()=>reject(Error('Timeout ao iniciar servidor')),2500))]);
  const root='http://127.0.0.1:'+port;
  const html=await fetch(root);assert.equal(html.status,200);assert.match(await html.text(),/IndustrialLab/);
  const css=await fetch(root+'/src/ui/styles.css');assert.equal(css.status,200);assert.match(css.headers.get('content-type'),/text\/css/);
  const js=await fetch(root+'/src/main.js');assert.equal(js.status,200);assert.match(js.headers.get('content-type'),/javascript/);
  assert.equal((await fetch(root+'/package.json')).status,404);
 }finally{child.kill();}
});
