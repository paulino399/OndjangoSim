export const TYPES={pc:'PC',server:'Servidor',switch:'Switch',router:'Router',plc:'PLC',hmi:'HMI'};
export const clone=x=>JSON.parse(JSON.stringify(x));
export function ipNumber(s){if(typeof s!=='string'||!/^\d{1,3}(\.\d{1,3}){3}$/.test(s)||s.split('.').some(x=>+x>255))throw Error('IPv4 inválido: '+s);return s.split('.').reduce((n,x)=>n*256+Number(x),0)>>>0}
export function formatIP(n){return [24,16,8,0].map(b=>(n>>>b)&255).join('.')}
export function maskPrefix(s){if(/^\d{1,2}$/.test(String(s))&&+s>=0&&+s<=32)return +s;const bits=ipNumber(s).toString(2).padStart(32,'0');if(!/^1*0*$/.test(bits))throw Error('Máscara não contígua');return bits.indexOf('0')<0?32:bits.indexOf('0')}
export function sameSubnet(a,b,p){const m=p===0?0:(0xffffffff<<(32-p))>>>0;return ((ipNumber(a)&m)>>>0)===((ipNumber(b)&m)>>>0)}
const host=(d)=>d.type!=='switch'&&d.type!=='router';
export function makeDevice(type,id,x=130,y=140){if(!TYPES[type])throw Error('Tipo desconhecido');let n=type==='switch'?8:type==='router'?4:1;return {id,name:TYPES[type]+' '+id,type,x,y,ports:Array.from({length:n},(_,i)=>({id:type==='switch'?'Fa0/'+(i+1):type==='router'?'Gi0/'+i:'eth0',up:true,mode:'access',vlan:1,allowed:[1,10,20,30],ip:'',prefix:24})),gateway:'',routes:[],vlans:[1],dhcp:{enabled:false,start:'',end:'',prefix:24,gateway:''}}}
export function emptyNetwork(){return {kind:'ondjango-network-v1',name:'Nova topologia',devices:[],links:[]}}
const get=(n,id)=>n.devices.find(d=>d.id===id);
const port=(d,id)=>d?.ports.find(p=>p.id===id);
export function linkDevices(n,a,ap,b,bp){if(a===b||!port(get(n,a),ap)||!port(get(n,b),bp))throw Error('Selecione duas portas válidas de equipamentos distintos.');if(n.links.some(l=>(l.a===a&&l.ap===ap)||(l.b===a&&l.bp===ap)||(l.a===b&&l.ap===bp)||(l.b===b&&l.bp===bp)))throw Error('Porta já ocupada.');n.links.push({a,ap,b,bp})}
export function removeDevice(n,id){n.devices=n.devices.filter(d=>d.id!==id);n.links=n.links.filter(l=>l.a!==id&&l.b!==id)}
const live=(n,l)=>port(get(n,l.a),l.ap)?.up&&port(get(n,l.b),l.bp)?.up;
function allows(s,p,v){return s.vlans.includes(v)&&(p.mode==='trunk'?p.allowed.includes(v):p.vlan===v)}
// An Ethernet frame starts untagged on an endpoint, remains associated with a VLAN inside switches,
// and crosses a switch-to-switch link only when access/tagged membership is compatible.
export function layer2(n,from,fp,to,tp){
 const start=get(n,from),end=get(n,to);if(!start||!end||!port(start,fp)?.up||!port(end,tp)?.up)return null;
 const queue=[{id:from,egress:fp,v:null,path:[]}],seen=new Set();
 while(queue.length){const q=queue.shift(),key=q.id+'|'+q.egress+'|'+q.v;if(seen.has(key))continue;seen.add(key);const d=get(n,q.id),p=port(d,q.egress);if(!p?.up)continue;
  const l=n.links.find(z=>(z.a===q.id&&z.ap===p.id)||(z.b===q.id&&z.bp===p.id));if(!l||!live(n,l))continue;
  const f=l.a===q.id,other=get(n,f?l.b:l.a),op=port(other,f?l.bp:l.ap),path=[...q.path,{from:q.id,port:p.id,to:other.id,inPort:op.id,vlan:q.v}];
  let tag=null;if(d.type==='switch'){if(!allows(d,p,q.v))continue;if(p.mode==='trunk')tag=q.v;}
  if(other.type!=='switch'){if(tag===null&&other.id===to&&op.id===tp)return path;continue}
  const v=op.mode==='trunk'?tag:tag===null?op.vlan:null;if(v===null||!allows(other,op,v))continue;
  for(const out of other.ports)if(out.id!==op.id&&out.up&&allows(other,out,v))queue.push({id:other.id,egress:out.id,v,path});
 }
 return null;
}
function findIP(n,ip){return n.devices.flatMap(d=>d.ports.filter(p=>p.ip===ip&&p.up&&d.type!=='switch').map(p=>({d,p})))}
function travel(n,source,target,initialPort){
 let cur=source,at=initialPort||cur.ports.find(p=>p.ip&&p.up),steps=[],routers=[],visited=new Set();
 if(!at?.ip)return {ok:false,steps,routers,error:'Origem sem endereço IPv4 ativo.'};
 for(let i=0;i<32;i++){
  if(visited.has(cur.id))return {ok:false,steps,routers,error:'Loop de encaminhamento (TTL expirado).'};visited.add(cur.id);
  if(cur.ports.some(p=>p.up&&p.ip===target)){return {ok:true,steps,routers};}
  let out,nextIP;
  if(host(cur)){out=at;nextIP=sameSubnet(out.ip,target,out.prefix)?target:cur.gateway;if(!nextIP||!sameSubnet(out.ip,nextIP,out.prefix))return {ok:false,steps,routers,error:'Gateway ausente ou fora da sub-rede em '+cur.name};}
  else if(cur.type==='router'){
   const choices=cur.ports.filter(p=>p.up&&p.ip&&sameSubnet(p.ip,target,p.prefix)).map(p=>({prefix:p.prefix,p,next:target}));
   for(const r of cur.routes)if(sameSubnet(r.network,target,r.prefix)){const p=cur.ports.filter(p=>p.up&&p.ip&&sameSubnet(p.ip,r.next,p.prefix)).sort((a,b)=>b.prefix-a.prefix)[0];if(p)choices.push({prefix:r.prefix,p,next:r.next});}
   choices.sort((a,b)=>b.prefix-a.prefix);if(!choices.length)return {ok:false,steps,routers,error:'Sem rota em '+cur.name+' para '+target};out=choices[0].p;nextIP=choices[0].next;
  }else return {ok:false,steps,routers,error:'Selecione um equipamento com IPv4.'};
  const matches=findIP(n,nextIP);if(matches.length!==1)return {ok:false,steps,routers,error:matches.length?'Conflito de IP '+nextIP:'ARP sem resposta para '+nextIP};
  const {d,p}=matches[0],path=layer2(n,cur.id,out.id,d.id,p.id);if(!path)return {ok:false,steps,routers,error:'Sem percurso Ethernet / VLAN até '+nextIP};
  steps.push(...path);if(p.ip===target)return {ok:true,steps,routers};if(d.type!=='router')return {ok:false,steps,routers,error:'O próximo salto não é um router.'};cur=d;at=p;routers.push({name:d.name,ip:p.ip});
 }
 return {ok:false,steps,routers,error:'TTL expirado.'}
}
export function ping(n,sourceId,target){
 try{ipNumber(target);const source=get(n,sourceId);if(!source||source.type==='switch')throw Error('Selecione PC, servidor, router, PLC ou HMI.');const origin=source.ports.find(p=>p.up&&p.ip);if(!origin)throw Error('Configure um IPv4 na origem.');if(findIP(n,origin.ip).length!==1)throw Error('Conflito no IP de origem.');
 const forward=travel(n,source,target,origin);if(!forward.ok)return {...forward,log:['ICMP Echo Request','Falha: '+forward.error]};const dest=findIP(n,target);if(dest.length!==1)throw Error('IP de destino ambíguo.');const back=travel(n,dest[0].d,origin.ip,dest[0].p);
 return {ok:back.ok,steps:[...forward.steps,...back.steps],routers:forward.routers,error:back.error,log:['ICMP Echo Request: '+origin.ip+' → '+target,...forward.steps.map(s=>get(n,s.from).name+' '+s.port+' → '+get(n,s.to).name+' '+s.inPort),'ICMP Echo Reply: '+(back.ok?'recebido':'sem percurso de retorno'),...(back.ok?[]:[back.error])]};
 }catch(e){return {ok:false,steps:[],routers:[],error:e.message,log:[e.message]}}
}
export function dhcp(n,id){
 const client=get(n,id);if(!client||!host(client))throw Error('DHCP requer equipamento terminal.');const p=client.ports[0];
 for(const d of n.devices.filter(d=>d.type==='server'&&d.dhcp.enabled)){
  if(!layer2(n,id,p.id,d.id,d.ports[0].id))continue;
  const pool=d.dhcp,start=ipNumber(pool.start),end=ipNumber(pool.end);if(end<start||end-start>4096||!sameSubnet(pool.start,pool.end,pool.prefix)||!d.ports[0].ip||!sameSubnet(d.ports[0].ip,pool.start,pool.prefix)||pool.gateway&&!sameSubnet(pool.gateway,pool.start,pool.prefix))throw Error('Intervalo DHCP inválido ou fora da rede do servidor.');
  const existing=p.ip?ipNumber(p.ip):null;const candidates=existing!==null&&existing>=start&&existing<=end?[existing,...Array.from({length: end-start+1},(_,i)=>start+i).filter(i=>i!==existing)]:Array.from({length:end-start+1},(_,i)=>start+i);const hostBits=32-pool.prefix;for(const i of candidates){const ip=formatIP(i),hostPart=i%(2**hostBits);if(hostBits<2||hostPart===0||hostPart===2**hostBits-1)continue;if(ip!==pool.gateway&&!findIP(n,ip).some(m=>m.d.id!==id)){p.ip=ip;p.prefix=pool.prefix;client.gateway=pool.gateway;return ['DHCP Discover','DHCP Offer: '+ip,'DHCP Request','DHCP Ack: '+ip+'/'+p.prefix]}}
  throw Error('Pool DHCP esgotado.');
 }
 throw Error('Nenhum servidor DHCP alcançável na VLAN (sem relay).');
}
export function validateNetwork(raw){
 if(raw?.kind!=='ondjango-network-v1'||!Array.isArray(raw.devices)||!Array.isArray(raw.links)||raw.devices.length>60||raw.links.length>120)throw Error('Ficheiro de rede inválido.');
 const n=emptyNetwork();n.name=String(raw.name||'Topologia').slice(0,100);
 for(const d of raw.devices){if(typeof d.id!=='string'||!/^[-\w]{1,30}$/.test(d.id)||get(n,d.id)||!TYPES[d.type])throw Error('Equipamento inválido.');const t=makeDevice(d.type,d.id,Math.max(5,Math.min(900,Number(d.x)||100)),Math.max(5,Math.min(500,Number(d.y)||100)));t.name=String(d.name).slice(0,45);t.gateway=d.gateway||'';if(t.gateway)ipNumber(t.gateway);
 if(!Array.isArray(d.ports)||d.ports.length!==t.ports.length)throw Error('Portas inválidas.');
 for(const p of t.ports){const v=port(d,p.id);if(!v)throw Error('Porta em falta.');p.up=v.up===true;p.mode=v.mode==='trunk'?'trunk':'access';p.vlan=validVlan(v.vlan);p.allowed=[...new Set(v.allowed.map(validVlan))];p.ip=v.ip||'';if(p.ip)ipNumber(p.ip);p.prefix=maskPrefix(v.prefix);}
 t.vlans=[...new Set(d.vlans.map(validVlan))];t.routes=d.routes.map(r=>{ipNumber(r.network);ipNumber(r.next);return {network:r.network,next:r.next,prefix:maskPrefix(r.prefix)}}).slice(0,100);t.dhcp={...t.dhcp,...d.dhcp};for(const k of ['start','end','gateway'])if(t.dhcp[k])ipNumber(t.dhcp[k]);t.dhcp.prefix=maskPrefix(t.dhcp.prefix);n.devices.push(t);
 }for(const l of raw.links)linkDevices(n,l.a,l.ap,l.b,l.bp);return n;
}
export function validVlan(v){v=Number(v);if(!Number.isInteger(v)||v<1||v>4094)throw Error('VLAN deve ser 1–4094.');return v}
export function exampleNetwork(kind='routed',practice=false){
 const n=emptyNetwork();n.name={lan:'Rede local',routed:'Duas sub-redes',vlan:'VLAN e trunk',dhcp:'Servidor DHCP',industrial:'Rede industrial',static:'Encaminhamento estático'}[kind]||'Rede';
 const add=(type,id,x,y,ip='',gw='')=>{let d=makeDevice(type,id,x,y);d.name=id;d.ports[0].ip=ip;d.gateway=gw;n.devices.push(d);return d};
 const cable=(a,ai,b,bi)=>linkDevices(n,a.id,a.ports[ai].id,b.id,b.ports[bi].id);
 const a=add(kind==='industrial'?'hmi':'pc','Estacao-A',80,120,'192.168.10.10','192.168.10.1'),s=add('switch','SW1',340,125);cable(a,0,s,0);
 if(kind==='static'){const r1=add('router','R1',540,125,'192.168.10.1'),r2=add('router','R2',750,235,'10.0.0.2'),b=add('pc','Estacao-B',750,430,'192.168.20.10','192.168.20.1');r1.ports[1].ip='10.0.0.1';r2.ports[1].ip='192.168.20.1';r1.routes=[{network:'192.168.20.0',prefix:24,next:'10.0.0.2'}];r2.routes=[{network:'192.168.10.0',prefix:24,next:'10.0.0.1'}];cable(s,1,r1,0);cable(r1,1,r2,0);cable(r2,1,b,0);
 }else if(kind==='routed'||kind==='industrial'){
  const r=add('router','R1',560,210,'192.168.10.1'),s2=add('switch','SW2',750,350),b=add(kind==='industrial'?'plc':'pc','Estacao-B',200,390,'192.168.20.10','192.168.20.1');r.ports[1].ip='192.168.20.1';cable(s,1,r,0);cable(r,1,s2,0);cable(s2,1,b,0);
 }else if(kind==='vlan'){
  const s2=add('switch','SW2',640,125),b=add('pc','Estacao-B',800,300,'192.168.10.11'),c=add('pc','Estacao-C',340,350,'192.168.10.12');s.vlans=[1,10,20];s2.vlans=[1,10,20];s.ports[0].vlan=10;s.ports[2].vlan=20;s2.ports[1].vlan=10;s.ports[1].mode=s2.ports[0].mode='trunk';cable(s,1,s2,0);cable(s2,1,b,0);cable(s,2,c,0);
 }else{const b=add(kind==='dhcp'?'server':'pc',kind==='dhcp'?'Servidor':'Estacao-B',650,250,'192.168.10.20');cable(s,1,b,0);if(kind==='dhcp'){a.ports[0].ip='';b.dhcp={enabled:true,start:'192.168.10.100',end:'192.168.10.150',prefix:24,gateway:'192.168.10.1'};}}
 if(practice)for(const d of n.devices){d.gateway='';d.routes=[];d.vlans=[1];d.dhcp.enabled=false;for(const p of d.ports){p.ip='';p.vlan=1;p.mode='access';p.allowed=[1];}}
 return n;
}
