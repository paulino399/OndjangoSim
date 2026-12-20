// Optional local integration checks for MQTT and OPC UA (no external endpoints).
import net from 'node:net';
import {once} from 'node:events';
import {readMQTT,readOPCUA} from './readers.mjs';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
const {parser,generate}=await import('mqtt-packet');
const broker=net.createServer(socket=>{
 const p=parser();socket.on('data',data=>p.parse(data));
 p.on('packet',packet=>{
  if(packet.cmd==='connect')socket.write(generate({cmd:'connack',returnCode:0,sessionPresent:false},{protocolVersion:4}));
  if(packet.cmd==='subscribe'){socket.write(generate({cmd:'suback',messageId:packet.messageId,granted:[0]},{protocolVersion:4}));socket.write(generate({cmd:'publish',topic:packet.subscriptions[0].topic,payload:'42',qos:0,retain:false,dup:false},{protocolVersion:4}));}
 });
});
broker.listen(0,'127.0.0.1');await once(broker,'listening');
try{assert.equal(await readMQTT({host:'127.0.0.1',port:broker.address().port,topic:'industriallab/test',timeout:2000}),'42');console.log('MQTT: subscrição real em broker local OK');}finally{broker.close();}
const {OPCUAServer,Variant,DataType,MessageSecurityMode,SecurityPolicy,OPCUACertificateManager}=await import('node-opcua');
const free=net.createServer();free.listen(0,'127.0.0.1');await once(free,'listening');const port=free.address().port;await new Promise(r=>free.close(r));
const temp=await mkdtemp(path.join(tmpdir(),'il-opcua-')),cm=new OPCUACertificateManager({rootFolder:temp,automaticallyAcceptUnknownCertificate:false});await cm.initialize();const cert=path.join(temp,'server-certificate.pem');await cm.createSelfSignedCertificate({applicationUri:'urn:localhost:IndustrialLabTest',dns:['localhost'],ip:['127.0.0.1'],subject:'/CN=IndustrialLabLocalTest',validity:1,outputFile:cert});
const server=new OPCUAServer({certificateFile:cert,privateKeyFile:cm.privateKey,serverCertificateManager:cm,port,hostname:'127.0.0.1',resourcePath:'',securityModes:[MessageSecurityMode.None],securityPolicies:[SecurityPolicy.None],allowAnonymous:true,serverInfo:{applicationName:{text:'IndustrialLab local test'},applicationUri:'urn:localhost:IndustrialLabTest'}});
try{
 await server.initialize();const space=server.engine.addressSpace,namespace=space.getOwnNamespace();const obj=namespace.addObject({organizedBy:space.rootFolder.objects,browseName:'Lab'});namespace.addVariable({componentOf:obj,browseName:'Value',nodeId:'s=Value',dataType:'Double',minimumSamplingInterval:100,value:{get:()=>new Variant({dataType:DataType.Double,value:42})}});
 await server.start();const nodeId='ns='+namespace.index+';s=Value';
 const value=await readOPCUA({host:'127.0.0.1',port,nodeId,timeout:8500});assert.equal(value,42);console.log('OPC UA: leitura real em servidor local OK');
}finally{await server.shutdown(0);await cm.dispose();await rm(temp,{recursive:true,force:true});}
