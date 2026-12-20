// Local test peer: reads only; no physical devices.
import net from 'node:net';
import {parseTCP,tcpFrame,modbusResponse} from '../../src/modules/network/protocols.js';
const port=Number(process.argv[2]||1502);
net.createServer(socket=>{let b=Buffer.alloc(0);socket.on('data',chunk=>{b=Buffer.concat([b,chunk]);if(b.length<6)return;const len=b.readUInt16BE(4)+6;if(len>260||len<9){socket.destroy();return;}if(b.length<len)return;try{const tx=b.readUInt16BE(0),u=b[6],p=parseTCP(b.subarray(0,len),tx,u);if(p.length!==5||![1,2,3,4].includes(p[0])||p[3]!==0||p[4]!==1)throw Error('Pedido não suportado');socket.end(tcpFrame(u,modbusResponse(p[0],42),tx));}catch{socket.destroy();}});}).listen(port,'127.0.0.1',()=>console.log('Modbus simulado em 127.0.0.1:'+port));
