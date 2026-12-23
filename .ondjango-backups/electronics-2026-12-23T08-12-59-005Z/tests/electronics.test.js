import test from 'node:test';
import assert from 'node:assert/strict';
import {CATALOG,byId} from '../src/modules/electronics/catalog.js';
import {solve,compile,runtime,normalize,end,empty} from '../src/modules/electronics/engine.js';
import {PROJECTS,projectCircuit,completion} from '../src/modules/electronics/projects.js';
const approx=(a,b,t=.05)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
test('94 references, each project valid and practice has no wiring',()=>{assert.equal(CATALOG.length,94);for(const p of PROJECTS){const c=normalize(projectCircuit(p.id));assert.equal(c.components.length,p.items.length);assert.equal(completion(c).matched,p.wires.length);assert.equal(projectCircuit(p.id,'practice').wires.length,0);assert.ok(c.components.every(x=>byId(x.type).model));}});
test('LED current and open button',()=>{const l=solve(projectCircuit('led'));assert.ok(l.values.LED1.active);approx(l.values.LED1.mA,12.89,.1);const c=projectCircuit('button');assert.ok(!solve(c).values.LED1.active);c.components.find(x=>x.id==='S1').props.closed=true;assert.ok(solve(c).values.LED1.active);});
test('voltage divider and potentiometer',()=>{const d=projectCircuit('divider');approx(solve(d).voltage('R1:2','PS1:−'),5);const p=projectCircuit('pot');p.components[1].props.position=25;approx(solve(p).voltage('P1:W','PS1:−'),3.75);});
test('LDR changes divider voltage',()=>{let p=projectCircuit('ldr');let ldr=p.components[1];ldr.props.light=0;let a=solve(p).voltage('R1:1','PS1:−');ldr.props.light=100;let b=solve(p).voltage('R1:1','PS1:−');assert.ok(b>a+2);});
test('ESP OLED, LCD I2C and relay program respond to code',()=>{const p=projectCircuit('iot'),m=p.components[0],logs=[],r=runtime(compile(p.code,m),m.id,x=>logs.push(x));r.step(0);let v=solve(p,r.out,r.texts);assert.ok(v.values.K1.active&&v.values.LED1.active);assert.match(v.values.LCD1.text,/ON/);assert.match(v.values.ESP1.text,/ONLINE/);for(let i=0;i<19;i++)r.step(100);v=solve(p,r.out,r.texts);assert.ok(!v.values.LED1.active&&!v.values.K1.active);assert.match(v.values.LCD1.text,/OFF/);assert.ok(logs.length>=2);});
test('disconnected LCD does not display text',()=>{const p=projectCircuit('lcd-i2c'),m=p.components[0],r=runtime(compile(p.code,m),m.id,()=>{});r.step(0);p.wires=p.wires.filter(w=>w.a!=='ESP1:D1');assert.equal(solve(p,r.out,r.texts).values.LCD1.text,'');});
test('breadboard internally joins groups',()=>{const p=projectCircuit('board');const r=solve(p);assert.ok(r.same('BB1:A1','BB1:B1'));assert.ok(r.values.LED1.active);});
test('all example programs compile; unsupported command rejected',()=>{for(const p of PROJECTS.filter(x=>x.code)){const c=projectCircuit(p.id);assert.doesNotThrow(()=>compile(c.code,c.components.find(x=>byId(x.type).model==='mcu')));}assert.throws(()=>compile('void loop(){evil();}',projectCircuit('blink').components[0]),/não suportado/i);});
test('import rejects unknown component and invalid connection',()=>{let p=projectCircuit('led');p.wires[0].a='X:no';assert.throws(()=>normalize(p));p=empty();p.components=[{id:'H',type:'unknown'}];assert.throws(()=>normalize(p));});
test('short source reports overload',()=>{let p=projectCircuit('led');p.wires.push({a:'PS1:+',b:'PS1:−'});assert.ok(solve(p).warnings.some(x=>x.includes('curto')));});
test('read GPIO and ADC threshold via educational firmware',()=>{for(const id of ['gpio-input','adc']){const c=projectCircuit(id),m=c.components[0],logs=[];let r=runtime(compile(c.code,m),m.id,x=>logs.push(x),(pin,analog)=>{const p=solve(c,r.out,r.texts).values.U1.pins;const d=(p[pin]||0)-(p.GND||0);return analog?Math.round(Math.max(0,Math.min(1,d/5))*1023):Number(d>2.75);});r.step(0);if(id==='gpio-input')c.components[1].props.closed=true;else c.components[1].props.position=10;for(let i=0;i<3;i++)r.step(100);assert.ok(solve(c,r.out).values.LED1.active);assert.ok(logs.length>=2);}});

import {readFileSync,existsSync} from 'node:fs';
import {GEOMETRY} from '../src/modules/electronics/geometry.js';
import {bounds,pinWorld,groupPins,snapToBoard,waveValue} from '../src/modules/electronics/physical.js';
import {schematic} from '../src/modules/electronics/schematic.js';
import {component} from '../src/modules/electronics/engine.js';
test('all 94 models have local render files and terminal anchors',()=>{
 assert.equal(CATALOG.filter(x=>x.model).length,24);
 for(const d of CATALOG){
  const g=GEOMETRY[d.id];assert.ok(g?.w>0&&g?.h>0,d.id);
  const a=new URL('../public/electronics/'+d.render,import.meta.url);
  assert.ok(existsSync(a),d.id);
  const buf=readFileSync(a);assert.equal(buf.toString('ascii',8,12),'WEBP');
  for(const p of d.pins){const q=g.pins[p];assert.ok(q&&q[0]>=0&&q[0]<=g.w&&q[1]>=0&&q[1]<=g.h,d.id+':'+p);}
 }
});
test('breadboards have individual holes and correct internal groups',()=>{
 for(const [type,n,col] of [['breadboard',420,30],['breadboard-full',882,63],['breadboard-mini',238,17]]){
  const d=byId(type);assert.equal(d.pins.length,n);
  const groups=groupPins(d.pins);assert.equal(groups.length,col*2+4);
  const c=empty();c.components.push(component(type,'BB',20,40));
  const s=solve(c);
  assert.ok(s.same('BB:A1','BB:E1'));assert.ok(s.same('BB:F1','BB:J1'));
  assert.ok(!s.same('BB:E1','BB:F1'));assert.ok(!s.same('BB:A1','BB:A2'));assert.ok(!s.same('BB:+1','BB:−1'));
  assert.ok(s.same('BB:+1','BB:+'+col));assert.ok(!s.same('BB:+1','BB:+B1'));
 }
});
test('physical pin transforms and resistor insertion are aligned',()=>{
 const b=component('breadboard','BB',550,264),r=component('resistor','R',608,309);
 const fit=snapToBoard(r,b,['1','2']);
 assert.deepEqual(fit.leads,[{pin:'1',hole:'B5'},{pin:'2',hole:'B14'}]);
 const p=pinPointWithRotation(r);assert.deepEqual(p,{x:r.x+15,y:r.y+6});
 function pinPointWithRotation(c){c.angle=90;assert.deepEqual(bounds(c),{w:30,h:110});return pinWorld(c,'1');}
});
test('function generator waveform and linked scope solve at phase samples',()=>{
 const p={frequency:1000,amplitude:2,offset:2.5,waveform:'sine'};
 approx(waveValue(p,0),2.5);approx(waveValue(p,.00025),4.5);approx(waveValue(p,.00075),.5);
 p.waveform='square';approx(waveValue(p,0),4.5);approx(waveValue(p,.00075),.5);
 p.waveform='triangle';approx(waveValue(p,0),.5);approx(waveValue(p,.0005),4.5);
 const c=projectCircuit('generator-lab');const s=solve(c,{}, {},.00025);
 assert.ok(s.same('FG1:+','OSC1:+'));assert.ok(s.same('FG1:−','OSC1:−'));approx(s.voltage('OSC1:+','OSC1:−'),4.5);
});
test('schematic consolidates breadboard and keeps circuit title escaped',()=>{
 const c=projectCircuit('bench-uno');c.title='<Circuito & teste>';const xml=schematic(c);
 assert.match(xml,/&lt;Circuito &amp; teste&gt;/);assert.match(xml,/R1:1 · U1:D13/);
 assert.match(xml,/REDES ELÉTRICAS/);assert.match(xml,/<svg /);
 const copied=normalize(c);assert.equal(copied.wires.filter(w=>w.kind==='mount').length,4);
});
