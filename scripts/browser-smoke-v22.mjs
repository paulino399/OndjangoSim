import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const port=18570+Math.floor(Math.random()*500);
const base='http://127.0.0.1:'+port;
const server=spawn(process.execPath,['scripts/server.mjs','--port',String(port)],{stdio:['ignore','pipe','pipe']});
let browser;
try{
 await Promise.race([once(server.stdout,'data'),new Promise((_,reject)=>setTimeout(()=>reject(Error('server timeout')),5000))]);
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[],requests=[];
 page.on('pageerror',err=>errors.push(err.message));
 const user={id:'mock-user',email:'teste@example.invalid'},session={user,access_token:'mock-token',refresh_token:'mock-refresh',expires_in:3600};
 const json=(data,status=200)=>({status,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS'},body:JSON.stringify(data)});
 let confirmed=false,updated=false;
 await page.route('https://test.supabase.co/**',async route=>{
  const req=route.request(),method=req.method(),path=new URL(req.url()).pathname;
  if(method==='OPTIONS'){await route.fulfill(json({}));return;}
  const body=req.postDataJSON();requests.push({path,method,body,headers:req.headers()});
  if(path.endsWith('/signup'))await route.fulfill(json(user));
  else if(path.endsWith('/resend')||path.endsWith('/recover')||path.endsWith('/logout'))await route.fulfill(json({}));
  else if(path.endsWith('/verify')){
   if(body.token==='000000')await route.fulfill(json({error_code:'otp_expired'},403));else{confirmed=true;await route.fulfill(json(session));}
  }else if(path.endsWith('/token'))await route.fulfill(confirmed?json(session):json({error_code:'email_not_confirmed'},400));
  else if(path.endsWith('/user')&&method==='PUT'){updated=true;await route.fulfill(json(user));}
  else if(path.endsWith('/user'))await route.fulfill(json(user));
  else await route.fulfill(json([]));
 });
 const form=id=>page.locator('[data-eng-form="'+id+'"]');
 const fill=async(id,fields)=>{const f=form(id);for(const [k,v] of Object.entries(fields))await f.locator('[name="'+k+'"]').fill(v);await f.locator('[type="submit"]').click();};
 const mode=async id=>page.locator('[data-eng="cloud-mode"][data-id="'+id+'"]').click();
 const expectText=async t=>page.getByText(t,{exact:false}).first().waitFor({timeout:8000});
 await page.goto(base+'/#cloud');
 await fill('cloud-config',{url:'https://test.supabase.co',key:'sb_publishable_test'});
 await mode('signup');await fill('cloud-signup',{email:user.email,password:'PassTest123',confirmation:'PassTest123'});
 await form('cloud-verify').waitFor();
 await fill('cloud-verify',{email:user.email,token:'000000'});await expectText('O link ou código expirou');
 await fill('cloud-resend',{email:user.email});await expectText('receberá um novo email');
 await fill('cloud-verify',{email:user.email,token:'123456'});await form('cloud-login').waitFor();
 await fill('cloud-login',{email:user.email,password:'PassTest123'});await expectText('Sessão iniciada');
 await page.locator('[data-eng="cloud-logout"]').click();await form('cloud-login').waitFor();
 await mode('recover');await fill('cloud-recover',{email:user.email});await form('cloud-recover-verify').waitFor();
 await fill('cloud-recover-verify',{email:user.email,token:'123456'});await form('cloud-reset').waitFor();
 await fill('cloud-reset',{password:'NewPass123',confirmation:'Mismatch123'});await expectText('não coincidem');
 await fill('cloud-reset',{password:'NewPass123',confirmation:'NewPass123'});await expectText('Palavra-passe atualizada');assert.equal(updated,true);
 await page.goto(base+'/#error=access_denied&error_code=otp_expired&error_description=SECRET');await expectText('O link ou código expirou');assert.equal(new URL(page.url()).hash,'#cloud');
 await page.goto(base+'/#access_token=mock-token&refresh_token=secret&type=signup');await expectText('Email confirmado');assert.equal(new URL(page.url()).hash,'#cloud');await form('cloud-login').waitFor();
 await page.goto(base+'/#access_token=mock-token&refresh_token=secret&type=recovery');await form('cloud-reset').waitFor();assert.equal(new URL(page.url()).hash,'#cloud');
 const storage=await page.evaluate(()=>JSON.stringify(localStorage));assert.doesNotMatch(storage,/mock-token|mock-refresh|NewPass123|secret/);
 await page.screenshot({path:'/tmp/il22-auth-reset.png'});
 assert.deepEqual(errors,[]);assert.ok(requests.some(r=>r.path.endsWith('/resend')));console.log('V2.2 browser: signup, invalid OTP, resend, verification, login, recovery, password reset and URL cleanup OK (mock API).');
}finally{await browser?.close();server.kill();}
