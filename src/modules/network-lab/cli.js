import {maskPrefix,ipNumber,validVlan,ping,dhcp} from './engine.js';
export function command(n,d,s,line){
 const text=line.trim(),w=text.split(/\s+/),l=text.toLowerCase(),p=d.ports.find(p=>p.id.toLowerCase()===String(s.port).toLowerCase());if(!text)return '';
 if(l==='help'||l==='?')return 'enable | configure terminal | hostname NOME | interface ID | ip address IP PREFIXO/MÁSCARA | shutdown | no shutdown | vlan N | switchport mode access/trunk | switchport access vlan N | switchport trunk allowed vlan N,N | ip route REDE PREFIXO/MÁSCARA NEXT-HOP | ip default-gateway IP | end | exit | show ip interface brief | show ip route | show vlan brief | show interfaces trunk | ipconfig | ipconfig /renew | ping IP | traceroute IP';
 if(l==='enable'){s.mode='exec';return 'Modo privilegiado.'}if(l==='configure terminal'||l==='conf t'){if(!['switch','router'].includes(d.type))throw Error('Configuração CLI disponível em router/switch.');s.mode='config';return 'Modo configuração.'}
 if(l==='end'){s.mode='exec';s.port='';return ''}if(l==='exit'){s.mode=s.mode==='interface'?'config':'exec';s.port='';return ''}
 if(l==='show ip interface brief'||l.startsWith('ipconfig')&&l!=='ipconfig /renew')return d.ports.map(p=>p.id+'  '+(p.ip?p.ip+'/'+p.prefix:'sem IP')+'  '+(p.up?'UP':'DOWN')).join('\n')+'\nGateway: '+(d.gateway||'—');
 if(l==='show ip route')return [...d.ports.filter(p=>p.ip&&p.up).map(p=>'C  '+p.ip+'/'+p.prefix+'  '+p.id),...d.routes.map(r=>'S  '+r.network+'/'+r.prefix+' via '+r.next)].join('\n')||'Sem rotas';
 if(l==='show vlan brief')return d.vlans.map(v=>v+'  '+d.ports.filter(p=>p.mode==='access'&&p.vlan===v).map(p=>p.id).join(', ')).join('\n');
 if(l==='show interfaces trunk')return d.ports.filter(p=>p.mode==='trunk').map(p=>p.id+'  VLANs '+p.allowed.join(',')).join('\n')||'Sem trunks';
 if(l==='ipconfig /renew')return dhcp(n,d.id).join('\n');
 if(w[0].toLowerCase()==='ping'||['traceroute','tracert'].includes(w[0].toLowerCase())){const r=ping(n,d.id,w[1]);return w[0].toLowerCase()==='ping'?r.log.join('\n'):[...r.routers.map((h,i)=>(i+1)+'  '+h.ip+'  '+h.name),r.ok?'Destino '+w[1]:'Falha: '+r.error].join('\n')}
 if(!['config','interface'].includes(s.mode))throw Error('Entre em configure terminal primeiro.');
 if(l.startsWith('hostname ')&&w[1]){d.name=w.slice(1).join(' ').slice(0,45);return ''}
 if(l.startsWith('interface ')){const port=d.ports.find(p=>p.id.toLowerCase()===w[1]?.toLowerCase());if(!port)throw Error('Porta inexistente.');s.port=port.id;s.mode='interface';return ''}
 if(l.startsWith('ip route ')&&d.type==='router'&&w.length===5){ipNumber(w[2]);ipNumber(w[4]);const prefix=maskPrefix(w[3]);d.routes.push({network:w[2],prefix,next:w[4]});return ''}
 if(l.startsWith('ip default-gateway ')&&w.length===3){ipNumber(w[2]);d.gateway=w[2];return ''}
 if(l.startsWith('vlan ')&&d.type==='switch'){const v=validVlan(w[1]);if(!d.vlans.includes(v))d.vlans.push(v);return ''}
 if(s.mode!=='interface'||!p)throw Error('Selecione uma interface.');
 if(l==='shutdown'||l==='no shutdown'){p.up=l==='no shutdown';return ''}
 if(l.startsWith('ip address ')&&w.length===4&&d.type!=='switch'){ipNumber(w[2]);p.prefix=maskPrefix(w[3]);p.ip=w[2];return ''}
 if(d.type==='switch'){if(l==='switchport mode access'||l==='switchport mode trunk'){p.mode=w[2].toLowerCase();return ''}if(l.startsWith('switchport access vlan ')){p.vlan=validVlan(w[3]);return ''}if(l.startsWith('switchport trunk allowed vlan ')){p.allowed=w[4].split(',').map(validVlan);return ''}}
 throw Error('Comando não suportado neste simulador. Use help.');
}
