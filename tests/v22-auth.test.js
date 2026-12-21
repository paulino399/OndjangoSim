import test from 'node:test';
import assert from 'node:assert/strict';
import {CloudClient} from '../src/modules/cloud/index.js';
import {parseAuthRedirect,authError,checkedOtp,checkedPassword} from '../src/modules/cloud/auth.js';
import {cloudAuthPanel,cloudView} from '../src/ui/workbench/advanced.js';
const config={url:'https://test.supabase.co',key:'sb_publishable_test'};
const user={id:'u',email:'teste@example.invalid'};
const session={access_token:'fake-token',refresh_token:'fake-refresh',user,expires_in:3600};
const response=(data,status=200)=>({ok:status<400,status,text:async()=>JSON.stringify(data)});
test('V2.2: signup, resend, recovery redirect, OTP and password change use correct endpoints',async()=>{
 const calls=[];const c=new CloudClient(config,async(url,opt)=>{
  calls.push({url,opt,body:opt.body?JSON.parse(opt.body):undefined});
  return response(url.endsWith('/verify')?session:url.endsWith('/user')?user:{user});
 });
 const redirect='http://localhost:5173/';
 await c.signup(user.email,'Password!42',redirect);
 await c.resendSignup(user.email,redirect);
 await c.sendRecovery(user.email,redirect);
 await c.verifyOtp(user.email,'123456','recovery');
 await c.updatePassword('newPassword42','newPassword42');
 assert.equal(new URL(calls[0].url).searchParams.get('redirect_to'),redirect);
 assert.equal(new URL(calls[1].url).pathname,'/auth/v1/resend');
 assert.deepEqual(calls[1].body,{type:'signup',email:user.email});
 assert.equal(new URL(calls[2].url).pathname,'/auth/v1/recover');
 assert.deepEqual(calls[3].body,{type:'recovery',email:user.email,token:'123456'});
 assert.equal(calls[4].opt.method,'PUT');assert.equal(calls[4].opt.headers.Authorization,'Bearer fake-token');assert.deepEqual(calls[4].body,{password:'newPassword42'});
 assert.equal(calls[1].opt.headers.Authorization,undefined);assert.equal(calls[2].opt.headers.Authorization,undefined);
});
test('V2.2: callback only consumes auth fragments; URL failures do not expose server text or refresh tokens',()=>{
 assert.equal(parseAuthRedirect('#cloud'),null);
 assert.equal(parseAuthRedirect('#project/abc'),null);
 const failure=parseAuthRedirect('#error=access_denied&error_code=otp_expired&error_description=SECRET');
 assert.equal(failure.kind,'error');assert.match(failure.message,/expirou/);assert.doesNotMatch(failure.message,/SECRET/);
 assert.deepEqual(parseAuthRedirect('#access_token=abc.def.ghi&refresh_token=secret&type=recovery'),{kind:'recovery',token:'abc.def.ghi'});
 assert.equal(parseAuthRedirect('#access_token=abc&type=signup').kind,'confirmed');
 assert.equal(parseAuthRedirect('#access_token=abc&type=unknown').kind,'error');
 assert.equal(parseAuthRedirect('','?code=not-supported').kind,'error');
});
test('V2.2: recovery link identity is server-verified; ordinary cloud client remains separate',async()=>{
 const normal=new CloudClient(config,async()=>response([]));normal.session=session;
 const recovery=new CloudClient(config,async(url,opt)=>{assert.match(url,/auth\/v1\/user$/);assert.equal(opt.headers.Authorization,'Bearer different-token');return response(user);});
 await recovery.acceptRedirect('different-token');assert.equal(recovery.session.user.email,user.email);
 assert.equal(recovery.session.refresh_token,undefined);assert.equal(normal.session.access_token,'fake-token');
});
test('V2.2: OTP and password rejected locally and auth errors translated',async()=>{
 assert.throws(()=>checkedPassword('password1','password2'),/coincidem/);
 assert.throws(()=>checkedPassword('short'),/8 caracteres/);
 assert.throws(()=>checkedOtp('not-code'),/numérico/);
 assert.equal(checkedOtp(' 123456 '),'123456');
 assert.match(authError({error_code:'otp_expired',msg:'secret'},403).message,/expirou/);
 assert.doesNotMatch(authError({error_code:'unknown',msg:'secret'},400).message,/secret/);
 const c=new CloudClient(config,async()=>response({error_code:'email_not_confirmed'},400));
 await assert.rejects(()=>c.login(user.email,'Password!42'),err=>err.code==='email_not_confirmed');
});
test('V2.2: account panels expose forms and escape untrusted content',()=>{
 for(const [mode,form] of [['login','cloud-login'],['signup','cloud-signup'],['verify','cloud-verify'],['recover','cloud-recover'],['recover-code','cloud-recover-verify'],['reset','cloud-reset']]){
  const html=cloudAuthPanel({authMode:mode,authEmail:'<script>alert(1)</script>',authError:'<img onerror=alert(1)>',recoveryClient:{session:{user}}});
  assert.match(html,new RegExp('data-eng-form="'+form+'"'));assert.doesNotMatch(html,/<script>|<img onerror/);
 }
 assert.match(cloudView(null,{cloudConfig:config,cloud:{session},cloudRows:[],shares:[]},[]),/Sincronizar para nuvem/);
});
