import test from 'node:test';
import assert from 'node:assert/strict';
import {CloudClient} from '../src/modules/cloud/index.js';

test('CloudClient preserves the browser Window receiver for native fetch during signup, login and list',async()=>{
 const original=globalThis.fetch,calls=[];
 // Reproduce the Window/WebIDL receiver check that Node fetch alone does not enforce.
 globalThis.fetch=async function(url,options){
  if(this!==globalThis)throw TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation");
  calls.push({url,options});
  const data=url.includes('/auth/v1/')?{access_token:'test-jwt',refresh_token:'test-refresh',expires_in:3600,user:{id:'test-id'}}:[];
  return {ok:true,text:async()=>JSON.stringify(data)};
 };
 try{
  const c=new CloudClient({url:'https://abc.supabase.co',key:'sb_publishable_test'});
  await c.signup('test@example.invalid','not-a-real-password');
  await c.login('test@example.invalid','not-a-real-password');
  await c.list();
  assert.equal(calls.length,3);
  assert.match(calls[0].url,/\/auth\/v1\/signup$/);
  assert.equal(calls[0].options.method,'POST');
  assert.match(calls[1].url,/\/auth\/v1\/token\?grant_type=password$/);
  assert.equal(calls[2].options.headers.Authorization,'Bearer test-jwt');
  assert.equal(calls[2].options.headers.apikey,'sb_publishable_test');
 }finally{globalThis.fetch=original;}
});
