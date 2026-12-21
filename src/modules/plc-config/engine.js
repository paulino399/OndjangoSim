export const PROFILES={
 siemens:{label:'Siemens · TIA Portal',address:['%I','%Q','%IW','%QW'],protocols:['PROFINET (perfil)','Modbus TCP (perfil)']},
 schneider:{label:'Schneider · Control Expert',address:['%I','%Q','%IW','%QW'],protocols:['Modbus TCP (perfil)','Ethernet industrial (perfil)']},
 codesys:{label:'CODESYS',address:['%IX','%QX','%IW','%QW'],protocols:['Modbus TCP (perfil)','EtherCAT (perfil)']},
 delta:{label:'Delta · ISPSoft',address:['X','Y','AI','AO'],protocols:['Modbus TCP (perfil)','Modbus RTU (perfil)']},
 rockwell:{label:'Rockwell · Studio 5000',address:['Local:I','Local:O','Local:AI','Local:AO'],protocols:['EtherNet/IP (perfil)']},
 omron:{label:'Omron · Sysmac Studio',address:['DI','DO','AI','AO'],protocols:['EtherCAT (perfil)','EtherNet/IP (perfil)']}
};
export const MODULES={DI:{label:'Entradas digitais',count:8},DO:{label:'Saídas digitais',count:8},AI:{label:'Entradas analógicas',count:4},AO:{label:'Saídas analógicas',count:4}};
export const TYPES=Object.keys(MODULES);
export function createConfig(profile='siemens',practice=false){
 if(!PROFILES[profile])throw Error('Perfil desconhecido.');
 return {kind:'ondjango-plc-config-v1',name:'Arranque de motor',profile,cpu:'CPU didática compacta',ip:practice?'':'192.168.10.10',prefix:24,cycle:20,protocol:PROFILES[profile].protocols[0],modules:[{slot:1,type:'DI'},{slot:2,type:'DO'}],tags:practice?[]:[{name:'START',slot:1,channel:0},{name:'STOP_OK',slot:1,channel:1},{name:'PROTECAO_OK',slot:1,channel:2},{name:'MOTOR',slot:2,channel:0}],rungs:practice?[]:[{branches:[[{name:'START',nc:false}],[{name:'MOTOR',nc:false}]],series:[{name:'STOP_OK',nc:false},{name:'PROTECAO_OK',nc:false}],coil:'MOTOR'}]};
}
export function addresses(c){const offsets={DI:0,DO:0,AI:0,AO:0},out=[];for(const m of [...c.modules].sort((a,b)=>a.slot-b.slot)){const prefix=PROFILES[c.profile].address[TYPES.indexOf(m.type)];for(let ch=0;ch<MODULES[m.type].count;ch++){const i=offsets[m.type]+ch;let address=(c.profile==='rockwell'?('Local:'+m.slot+':'+m.type+'.'+ch):['siemens','schneider','codesys'].includes(c.profile)&&['DI','DO'].includes(m.type)?prefix+Math.floor(i/8)+'.'+i%8:prefix+i);out.push({slot:m.slot,channel:ch,type:m.type,address})}offsets[m.type]+=MODULES[m.type].count}return out}
function validIP(ip){return /^\d{1,3}(\.\d{1,3}){3}$/.test(ip)&&ip.split('.').every(x=>Number(x)<=255)}
export function validate(c){
 const errors=[];if(!PROFILES[c.profile])return ['Perfil desconhecido.'];if(!validIP(c.ip))errors.push('Configure o endereço IPv4 da CPU.');if(!Number.isInteger(c.prefix)||c.prefix<1||c.prefix>30)errors.push('Prefixo IPv4 deve ser 1–30.');if(!Number.isInteger(c.cycle)||c.cycle<1||c.cycle>1000)errors.push('Tempo de ciclo deve ser 1–1000 ms.');if(!PROFILES[c.profile].protocols.includes(c.protocol))errors.push('Protocolo não pertence ao perfil didático selecionado.');if(!c.modules.length||c.modules.length>12||new Set(c.modules.map(m=>m.slot)).size!==c.modules.length||c.modules.some(m=>!MODULES[m.type]||!Number.isInteger(m.slot)||m.slot<1||m.slot>12)){errors.push('Slots 1–12 únicos e módulos válidos são obrigatórios.');return errors;}
 const a=addresses(c),names=new Set(),mapped=new Set(),tags=new Map();for(const t of c.tags){if(!/^[A-Za-z_][A-Za-z0-9_]{0,31}$/.test(t.name)||names.has(t.name))errors.push('Nome de variável inválido ou duplicado: '+t.name);names.add(t.name);const key=t.slot+':'+t.channel;if(mapped.has(key))errors.push('Canal já mapeado: '+key);mapped.add(key);const p=a.find(x=>x.slot===t.slot&&x.channel===t.channel);if(!p)errors.push('Canal inexistente: '+t.name);else tags.set(t.name,p.type);}
 if(!c.rungs.length)errors.push('Adicione pelo menos uma rede Ladder.');const coils=new Set();for(const r of c.rungs){if(tags.get(r.coil)!=='DO')errors.push('Bobina deve ser uma saída digital: '+r.coil);if(coils.has(r.coil))errors.push('Bobina escrita em mais de uma rede: '+r.coil);coils.add(r.coil);if(!r.branches.length||r.branches.some(b=>!b.length))errors.push('Cada ramo precisa de pelo menos um contacto.');for(const t of [...r.branches.flat(),...r.series])if(!['DI','DO'].includes(tags.get(t.name)))errors.push('Contacto sem mapeamento digital: '+t.name);}
 return errors;
}
export function scan(c,values){
 const v={...values};const test=t=>t.nc?!v[t.name]:Boolean(v[t.name]);
 for(const r of c.rungs)v[r.coil]=r.branches.some(b=>b.every(test))&&r.series.every(test);return v;
}
export function parseContacts(s){return String(s).split('&').map(v=>v.trim()).filter(Boolean).map(v=>({name:v.replace(/^!/,'').trim(),nc:v.startsWith('!')}))}
export function rungFromText(branches,series,coil){return {branches:String(branches).split('|').map(parseContacts),series:parseContacts(series),coil:String(coil).trim()}}
export function contactsText(c){return c.map(t=>(t.nc?'!':'')+t.name).join(' & ')}
export function validateFile(x){
 if(x?.kind!=='ondjango-plc-config-v1'||!PROFILES[x.profile]||!Array.isArray(x.modules)||!Array.isArray(x.tags)||!Array.isArray(x.rungs)||x.modules.length>12||x.tags.length>100||x.rungs.length>40)throw Error('Ficheiro de configuração inválido.');
 const c=createConfig(x.profile,true);c.name=String(x.name).slice(0,100);c.cpu=String(x.cpu).slice(0,60);c.ip=String(x.ip);c.prefix=Number(x.prefix);c.cycle=Number(x.cycle);c.protocol=String(x.protocol);c.modules=x.modules.map(m=>({slot:Number(m.slot),type:String(m.type)}));if(c.modules.some(m=>!MODULES[m.type]||!Number.isInteger(m.slot)))throw Error('Módulo inválido.');
 c.tags=x.tags.map(t=>({name:String(t.name).slice(0,40),slot:Number(t.slot),channel:Number(t.channel)}));
 c.rungs=x.rungs.map(r=>{if(!Array.isArray(r.branches)||!Array.isArray(r.series)||r.branches.length>12||r.branches.some(b=>!Array.isArray(b)||b.length>20)||r.series.length>20)throw Error('Rede Ladder inválida.');let map=b=>b.map(t=>({name:String(t.name).slice(0,40),nc:t.nc===true}));return {branches:r.branches.map(map),series:map(r.series),coil:String(r.coil).slice(0,40)}});return c;
}
