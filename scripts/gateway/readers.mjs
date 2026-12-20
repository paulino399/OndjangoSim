import net from 'node:net';
import {readPDU,tcpFrame,rtuFrame,parseTCP,parseRTU,parseReadResponse} from '../../src/modules/network/protocols.js';
import {randomInt} from 'node:crypto';
const bounded=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function validateTargets(raw){
 if(!raw||!Array.isArray(raw.targets)||raw.targets.length>20)throw Error('Gateway: configure até 20 destinos.');
 const ids=new Set();
 return raw.targets.map(t=>{
  if(!t||typeof t.id!=='string'||!/^[a-zA-Z0-9_-]{1,32}$/.test(t.id)||ids.has(t.id)||typeof t.name!=='string'||!t.name||t.name.length>60||!['Modbus TCP','Modbus RTU','MQTT','OPC UA','Ethernet TCP/IP'].includes(t.protocol))throw Error('Destino inválido.');ids.add(t.id);
  const x={...t,timeout:t.timeout??2000};if(!bounded(x.timeout,100,10000))throw Error('Timeout inválido.');
  if(t.protocol!=='Modbus RTU'&&(!net.isIP(t.host)||!bounded(t.port,1,65535)))throw Error('Use IP literal e porta explícita autorizados; sem DNS.');
  if(t.protocol.startsWith('Modbus')){if(!bounded(t.unit,1,247))throw Error('Unidade Modbus inválida.');readPDU(t.fc,t.register,t.count??1);}
  if(t.protocol==='Modbus RTU'&&(typeof t.path!=='string'||!(/^(?:COM[1-9]\d*|\/dev\/(?:ttyUSB|ttyACM|ttyS|cu\.)[\w.-]+)$/.test(t.path))||![1200,2400,4800,9600,19200,38400,57600,115200].includes(t.baudRate)))throw Error('Porta série ou baudrate inválidos.');
  if(t.protocol==='MQTT'&&(typeof t.topic!=='string'||!t.topic||t.topic.length>256||/[+#\u0000]/.test(t.topic)))throw Error('Tópico MQTT exato obrigatório.');
  if(t.protocol==='OPC UA'&&(typeof t.nodeId!=='string'||!t.nodeId||t.nodeId.length>256))throw Error('NodeId OPC UA obrigatório.');
  if(['MQTT','OPC UA'].includes(t.protocol)&&!t.labInsecureAcknowledged)throw Error('Confirme explicitamente uso de rede de laboratório isolada no destino '+t.id+'.');
  return x;
 });
}
function host(t){return net.isIP(t.host)===6?'['+t.host+']':t.host;}
export function readModbusTCP(t){
 const transaction=randomInt(1,65536),pdu=readPDU(t.fc,t.register,t.count??1),frame=tcpFrame(t.unit,pdu,transaction);
 return new Promise((resolve,reject)=>{let buf=Buffer.alloc(0),settled=false;const socket=net.createConnection({host:t.host,port:t.port});const timer=setTimeout(()=>done(Error('Timeout TCP')),t.timeout);
  const done=(err,value)=>{if(settled)return;settled=true;clearTimeout(timer);socket.destroy();err?reject(err):resolve(value);};
  socket.on('connect',()=>socket.write(frame));socket.on('error',done);socket.on('close',()=>done(Error('Ligação fechada antes da resposta.')));socket.on('data',data=>{buf=Buffer.concat([buf,data]);if(buf.length>260)return done(Error('Resposta demasiado longa.'));if(buf.length<6)return;const length=buf.readUInt16BE(4)+6;if(length<9||length>260)return done(Error('MBAP inválido.'));if(buf.length>=length){try{done(null,parseReadResponse(parseTCP(buf.subarray(0,length),transaction,t.unit),t.fc,t.count??1));}catch(e){done(e);}}});
 });
}
export async function readModbusRTU(t){
 const {SerialPort}=await import('serialport');const request=rtuFrame(t.unit,readPDU(t.fc,t.register,t.count??1));
 return new Promise((resolve,reject)=>{let data=Buffer.alloc(0),settled=false;const port=new SerialPort({path:t.path,baudRate:t.baudRate,dataBits:8,stopBits:1,parity:'even',autoOpen:false});const timer=setTimeout(()=>done(Error('Timeout RTU')),t.timeout);
 const done=(err,value)=>{if(settled)return;settled=true;clearTimeout(timer);if(port.isOpen)port.close(()=>{});err?reject(err):resolve(value);};
 port.on('error',done);port.on('data',b=>{data=Buffer.concat([data,b]);if(data.length>256)return done(Error('Resposta RTU demasiado longa.'));if(data.length<3)return;const len=data[1]&128?5:3+data[2]+2;if(len>256)return done(Error('Resposta inválida.'));if(data.length>=len){try{done(null,parseReadResponse(parseRTU(data.subarray(0,len),t.unit),t.fc,t.count??1));}catch(e){done(e);}}});
 port.open(err=>{if(settled){if(port.isOpen)port.close(()=>{});return;}if(err)return done(err);port.write(request,err=>{if(err)done(err);});});
 });
}
export async function readMQTT(t){
 const mqtt=await import('mqtt');return new Promise((resolve,reject)=>{const client=mqtt.connect('mqtt://'+host(t)+':'+t.port,{connectTimeout:t.timeout,reconnectPeriod:0,clean:true,keepalive:10});let settled=false;const timer=setTimeout(()=>done(Error('Timeout MQTT: sem publicação no tópico.')),t.timeout);
 const done=(err,value)=>{if(settled)return;settled=true;clearTimeout(timer);client.end(true);err?reject(err):resolve(value);};
 client.on('error',done);client.on('connect',()=>client.subscribe(t.topic,{qos:0},err=>{if(err)done(err);}));client.on('message',(topic,payload)=>{if(topic!==t.topic)return;if(payload.length>4096)return done(Error('Payload MQTT demasiado grande.'));done(null,payload.toString('utf8'));});
 });
}
export async function readOPCUA(t){
 const {OPCUAClient,MessageSecurityMode,SecurityPolicy,AttributeIds}=await import('node-opcua');
 const client=OPCUAClient.create({securityMode:MessageSecurityMode.None,securityPolicy:SecurityPolicy.None,endpointMustExist:true,connectionStrategy:{maxRetry:0,initialDelay:100,maxDelay:100},requestedSessionTimeout:t.timeout,transportTimeout:t.timeout});let session,timer,expired=false;
 const work=(async()=>{try{await client.connect('opc.tcp://'+host(t)+':'+t.port);if(expired)throw Error('Timeout OPC UA');session=await client.createSession();if(expired)throw Error('Timeout OPC UA');const value=await session.read({nodeId:t.nodeId,attributeId:AttributeIds.Value});if(!value.statusCode.isGood())throw Error(String(value.statusCode));const v=value.value?.value;if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)||typeof v==='string'&&v.length<=4096)return v;throw Error('O gateway apenas suporta valores escalares.');}finally{try{await session?.close();}catch{}try{await client.disconnect();}catch{}}})();
 try{return await Promise.race([work,new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;client.disconnect().catch(()=>{});reject(Error('Timeout OPC UA'));},t.timeout);})]);}finally{clearTimeout(timer);}
}
export function probeTCP(t){return new Promise((resolve,reject)=>{const socket=net.createConnection({host:t.host,port:t.port}),timer=setTimeout(()=>finish(Error('Timeout Ethernet TCP')),t.timeout);let settled=false;const finish=err=>{if(settled)return;settled=true;clearTimeout(timer);socket.destroy();err?reject(err):resolve('TCP conectado (sem envio de dados)');};socket.once('connect',()=>finish());socket.on('error',finish);});}
export async function readTarget(t){
 switch(t.protocol){case 'Modbus TCP':return readModbusTCP(t);case 'Modbus RTU':return readModbusRTU(t);case 'MQTT':return readMQTT(t);case 'OPC UA':return readOPCUA(t);case 'Ethernet TCP/IP':return probeTCP(t);default:throw Error('Protocolo não autorizado.');}
}
