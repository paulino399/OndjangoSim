import {readPDU,tcpFrame,rtuFrame,parseTCP,parseRTU,modbusResponse,parseReadResponse,mqttPublish,parseMQTT,hex} from './protocols.js';
export const PROTOCOLS=['Modbus TCP','Modbus RTU','MQTT','OPC UA','Ethernet TCP/IP'];
export const newNetwork=()=>({enabled:false,localIP:'192.168.10.1',prefix:24,nodes:[]});
export const newNetworkNode=(protocol='Modbus TCP',i=0)=>({id:crypto.randomUUID(),name:'Nó '+(i+1),protocol,ip:'192.168.10.'+(i+10),port:protocol==='Modbus TCP'?502:protocol==='MQTT'?1883:protocol==='OPC UA'?4840:9000,unit:1,register:0,fc:3,topic:'industriallab/value',nodeId:'ns=2;s=Value',serial:'RS485-1',baud:9600,latency:100,timeout:1000,online:true,direction:'read',tag:'',value:0});
export function ipv4(ip){if(typeof ip!=='string'||!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip))return null;const xs=ip.split('.').map(Number);return xs.some(x=>x>255)?null:xs.reduce((a,b)=>(a*256+b)>>>0,0);}
export function sameSubnet(a,b,prefix){const x=ipv4(a),y=ipv4(b);if(x===null||y===null||!Number.isInteger(prefix)||prefix<1||prefix>32)return false;const mask=(0xffffffff<<(32-prefix))>>>0;return (x&mask)===(y&mask);}
const isInt=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
export function validateNetwork(n){
 const errors=[],warnings=[],ids=new Set(),ips=new Set(),serial=new Set(),tags=new Set();
 if(!n||typeof n.enabled!=='boolean'||ipv4(n.localIP)===null||!isInt(n.prefix,1,32)||!Array.isArray(n.nodes)||n.nodes.length>80)return {valid:false,errors:['Configuração de rede inválida.'],warnings};
 for(const d of n.nodes){
  if(typeof d.id!=='string'||!d.id||ids.has(d.id)||typeof d.name!=='string'||!d.name||d.name.length>60||!PROTOCOLS.includes(d.protocol)||ipv4(d.ip)===null||!isInt(d.port,1,65535)||!isInt(d.unit,1,247)||!isInt(d.register,0,65535)||![1,2,3,4].includes(d.fc)||typeof d.topic!=='string'||d.topic.length>256||typeof d.nodeId!=='string'||d.nodeId.length>256||typeof d.serial!=='string'||d.serial.length>60||!isInt(d.baud,1200,115200)||!isInt(d.latency,0,5000)||!isInt(d.timeout,20,10000)||typeof d.online!=='boolean'||!['read','publish'].includes(d.direction)||typeof d.tag!=='string'||d.tag.length>32||!Number.isFinite(d.value)){errors.push('Nó inválido: '+d.name);continue;}
  ids.add(d.id);if(d.protocol==='Modbus RTU'){const key=d.serial+'|'+d.unit;if(serial.has(key))errors.push('Unidade RTU repetida no barramento.');serial.add(key);}else{if(d.ip===n.localIP||ips.has(d.ip))errors.push('Endereço IP duplicado: '+d.ip);ips.add(d.ip);if(!sameSubnet(n.localIP,d.ip,n.prefix))warnings.push(d.name+' fora da sub-rede (sem router).');}
  if(d.protocol==='MQTT'&&(!d.topic||/[+#\u0000]/.test(d.topic)))errors.push('Tópico MQTT inválido.');if(d.protocol==='OPC UA'&&!d.nodeId)errors.push('NodeId OPC UA vazio.');
  if(d.tag){if(d.direction==='read'&&!/^(I|AI)\d{1,3}(?:\.\d{1,3})?$/.test(d.tag)||d.direction==='publish'&&!/^(Q|AQ|M|D|T|C)\d{1,3}(?:\.\d{1,3})?$/.test(d.tag))errors.push('Endereço PLC incompatível: '+d.tag);if(d.direction==='read'){if(tags.has(d.tag))errors.push('Entrada de rede repetida: '+d.tag);tags.add(d.tag);}}
 }
 return {valid:!errors.length,errors,warnings};
}
export function initNetwork(n=newNetwork()){return {time:0,nodes:Object.fromEntries(n.nodes.map(d=>[d.id,{status:'Aguardando',tx:0,rx:0,errors:0,latency:0,last:null,pending:null}])),inputs:{},log:[]};}
export function exchange(d,value,seq=1){
 if(d.protocol.startsWith('Modbus')){const p=readPDU(d.fc,d.register,1),response=modbusResponse(d.fc,value),tcp=d.protocol==='Modbus TCP',req=tcp?tcpFrame(d.unit,p,seq):rtuFrame(d.unit,p),res=tcp?tcpFrame(d.unit,response,seq):rtuFrame(d.unit,response);return {value:parseReadResponse(tcp?parseTCP(res,seq,d.unit):parseRTU(res,d.unit),d.fc)[0],request:hex(req),response:hex(res)};}
 if(d.protocol==='MQTT'){const pkt=mqttPublish(d.topic,value),r=parseMQTT(pkt);return {value:r.value,request:hex(pkt),response:'Broker virtual · '+r.topic};}
 if(d.protocol==='OPC UA'){return {value,request:JSON.stringify({service:'Read',nodeId:d.nodeId}),response:JSON.stringify({status:'Good',value})};}
 const payload=JSON.stringify({tag:d.tag,value});return {value:JSON.parse(payload).value,request:payload,response:'ACK virtual · '+payload};
}
export function stepNetwork(n,s,values,dt){
 if(!n?.enabled)return s;const v=validateNetwork(n);if(!v.valid)throw Error(v.errors.join(' '));s.time+=dt;
 for(const d of n.nodes){const x=s.nodes[d.id]||=( {status:'Aguardando',tx:0,rx:0,errors:0,latency:0,last:null,pending:null});
  const wireTime=d.protocol==='Modbus RTU'?Math.ceil(18.5*11*1000/d.baud):0,latency=d.latency+wireTime;const failed=!d.online?'Offline':d.protocol!=='Modbus RTU'&&!sameSubnet(n.localIP,d.ip,n.prefix)?'Sem rota':latency>d.timeout?'Timeout':'';
  if(x.pending&&s.time>=x.pending.due){
   const p=x.pending;x.pending=null;x.latency=p.delay;
   if(p.error){x.errors++;x.status=p.error;s.log.unshift({time:s.time,node:d.name,status:p.error,request:p.request||'—',response:'—'});if(d.direction==='read'&&d.tag)s.inputs[d.tag]=d.tag.startsWith('AI')?0:false;}
   else {x.rx++;x.status='OK';x.last=p.result.value;s.log.unshift({time:s.time,node:d.name,status:'OK',request:p.result.request,response:p.result.response});if(d.direction==='read'&&d.tag)s.inputs[d.tag]=d.tag.startsWith('AI')?Number(x.last):!!x.last;}
  }
  if(!x.pending){x.tx++;const delay=failed?d.timeout:latency;try{x.pending={due:s.time+delay,delay,error:failed,result:failed?null:exchange(d,d.direction==='read'?d.value:(values[d.tag]??0),x.tx%65536)};}catch(err){x.pending={due:s.time+dt,delay:dt,error:err.message};}}
 }
 s.log=s.log.slice(0,120);return s;
}
export const networkInputs=(n,s)=>n?.enabled&&s?{...Object.fromEntries(n.nodes.filter(d=>d.direction==='read'&&d.tag).map(d=>[d.tag,d.tag.startsWith('AI')?0:false])),...s.inputs}:{};
