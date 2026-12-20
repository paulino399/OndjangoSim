import {cellPresets,installPreset} from '../modules/factory/construction.js';
import {makeActuation} from '../modules/factory/actuation.js';
import {createObject,newFactory} from '../modules/factory/index.js';
import {V2_ST,V2_INPUTS,V2_OUTPUTS,V2_CONTROLS} from '../modules/factory/campus-v2.js';
import {CAMPUS_ST,CAMPUS_INPUTS,CAMPUS_OUTPUTS,CAMPUS_FAULTS} from '../modules/factory/campus.js';
import {boosterConfig,BOOSTER_ST} from '../modules/booster/index.js';
import {factoryExample,industrialFactoryExample,beverageFactoryExample,fluidFactoryExample,campusFactoryExample,campusFactoryV2} from '../modules/factory/index.js';
import {newNetwork,newNetworkNode,PROTOCOLS} from '../modules/network/index.js';
import {hmiExample,newHMI,newWidget} from '../modules/hmi/index.js';
import {emptyModules} from './project.js';
import {addComponent,connect} from '../modules/electrical/index.js';
import {rung,contact,makeVariable} from '../modules/plc/index.js';
import {newEquipment} from '../modules/simulation/index.js';
import {mapIO} from '../modules/io/index.js';
import {circuitTemplate} from '../modules/analysis/index.js';
import {exampleGraph,exampleGrafcet} from '../modules/graph/index.js';
import {newPneumatic} from '../modules/pneumatic/index.js';
import {addBridge} from '../modules/integration/index.js';
import {addRail,placeAssembly} from '../modules/assembly/index.js';
export const TEMPLATES=[
 ['factory-builder','Nova fábrica · construtor V2.1','Piso industrial vazio de 24 × 18 m, construção em escala, biblioteca de equipamentos e módulos instaláveis.'],
 ['factory-actuation','Bancada de atuação e mecânica · IL-2100','Circuitos pneumático e hidráulico com comandos PLC, sensores, guias, transmissões e HMI.'],
 ['factory-campus-v2','Campus industrial IL-2000 · V2.0','72 × 48 m: dez setores, tratamento de água, CIP, receção, manutenção, biblioteca GLB e física de transporte.'],
 ['factory-campus','Complexo industrial integrado · IL-901','48 × 38 m: preparação de bebidas, linha de engarrafamento, utilidades, diesel, paletização, armazém, expedição, PLC e SCADA.'],
 ['motor','Motor — arranque e paragem','Comando 24 V CC ideal, Ladder com auto-retenção, emergência simulada, motor e sinalização.'],
 ['conveyor','Transportador com dois sensores','Marcha com sensor de origem, paragem no sensor de fim e animação de deslocação.'],
 ['pump','Depósito com bomba','Controlo de nível baixo/alto com histerese, bomba e consumo.'],
 ['timer','Temporizador TON','Ativa T0 após um segundo e comanda uma lâmpada.'],
 ['counter','Contador CTU','Conta três impulsos; entrada de reset independente.'],
 ['reverse','Inversão de marcha','Dois contactores com interbloqueio lógico e carga trifásica equivalente.'],
 ['star-delta','Arranque estrela-triângulo','Sequência temporizada com intervalo neutro e interbloqueio virtual.'],
 ['pneumatic','Cilindro eletropneumático','Avanço e recuo, sensores de fim de curso e pressão analógica.'],
 ['graph-ld','Ladder gráfico','Auto-retenção gráfica com contactos, alimentação e bobina.'],
 ['graph-fbd','FBD gráfico','Fluxo de sinais com portas lógicas e bobina.'],
 ['grafcet','GRAFCET paralelo','Divergência e convergência AND, temporização e reinício.'],
 ['analog','Comando analógico ST','Regulação demonstrativa de velocidade em função de uma entrada analógica.'],
 ['bridge','Esquema ligado ao PLC','Botão elétrico virtual comanda uma saída e um atuador.'],
 ['factory-3d','Célula de produção 3D','Alimentador, transportador, sensor, recolha, botões e marcha PLC.'],
 ['network-lab','Laboratório de redes','Cinco protocolos, leitura virtual, monitor de tráfego e falhas.'],
 ['scada','Estação HMI / SCADA','Sinótico, setpoint analógico, tendência, alarmes e receitas.'],
 ['factory-scada','Fábrica integrada 3D + PLC + SCADA','Célula automatizada, rede virtual, produção de peças e supervisão HMI.'],
 ['factory-bottles','Linha de bebidas personalizável','Lavagem, inspeção, enchimento, capsulagem, rotulagem e grades de 24 garrafas editáveis.'],
 ['factory-fluids','Terminal de transferência personalizável','Tanques, níveis, bomba, válvula, tubagens e controlo PLC.'],
 ['robot-cell','Célula robotizada de paletização','Robô articulado, caixas, transportadores de rolos, sensores, armário e vedação industrial.'],
 ['booster-pro','Estação de pressurização · HMI profissional','Três bombas, regulação de pressão, sinótico de processo, tendências e alarmes em tempo real.']
];
export function templateModules(id){
 const m=emptyModules();
 const network=(name,branches,address,type='COIL',extra={})=>({...rung(address),name,branches,action:{...rung(address).action,type,address,...extra}});
 const no=a=>contact(a),nc=a=>contact(a,'NC');
 const eq=(type,name,address,extra={})=>{const e={...newEquipment(type,name),...extra};m.simulation.equipment.push(e);if(address)mapIO(m,e.id,address);return e;};
 const vars=(entries)=>m.plc.variables=entries.map(([a,n])=>makeVariable(a,n,false));
 const d=m.electrical.control;
 const part=(type,x,y,label)=>{const c=addComponent(d,type,x,y);c.label=label||c.label;return c;};
 const wire=(a,ta,b,tb)=>connect(d,{component:a.id,terminal:ta},{component:b.id,terminal:tb});
 if(id==='factory-builder'){
  m.factory={...newFactory(),enabled:true,width:24,depth:18,environment:'warehouse',construction:true,physics:{acceleration:5,congestionSeconds:1.5},actuation:[]};
  m.plc.language='ST';m.plc.st='';return m;
 }else if(id==='factory-actuation'){
  const f=m.factory={...newFactory(),enabled:true,width:24,depth:18,environment:'warehouse',construction:true,actuationDemo:true,visualQuality:'high',physics:{acceleration:5,congestionSeconds:1.5},actuation:[]};
  const p=installPreset(f,'pneumatic',1,1,createObject);f.objects.push(...p.objects);
  const h=installPreset(f,'hydraulic',13,1,createObject);f.objects.push(...h.objects);
  const mech=installPreset(f,'mechanical',5,9,createObject);f.objects.push(...mech.objects);
  const get=id=>f.objects.find(o=>o.id===id);get(p.circuit.source).tag='Q20.0';get(p.circuit.valve).tag='Q20.1';get(h.circuit.source).tag='Q20.2';get(h.circuit.valve).tag='Q20.3';
  for(const o of mech.objects)if(['motor','gearbox','belt-drive','linear-slide','lift-table'].includes(o.type))o.tag='Q20.4';
  f.actuation.push(makeActuation(p.circuit,{homeTag:'I21.0',endTag:'I21.1',pressureTag:'AI50',positionTag:'AI51'}),makeActuation(h.circuit,{homeTag:'I21.2',endTag:'I21.3',pressureTag:'AI52',positionTag:'AI53'}));
  const inputs=[['I20.0','Marcha'],['I20.1','Paragem'],['I20.2','Avançar pneumática'],['I20.3','Avançar hidráulica'],['I20.4','Marcha mecânica'],['I21.0','Pneumática recuado'],['I21.1','Pneumática avançado'],['I21.2','Hidráulica recuado'],['I21.3','Hidráulica avançado']];
  const outputs=[['M0','Sistema ativo'],['Q20.0','Compressor'],['Q20.1','Distribuidor ar'],['Q20.2','Central hidráulica'],['Q20.3','Distribuidor óleo'],['Q20.4','Transmissões mecânicas']];
  vars([...inputs,...outputs]);m.plc.variables.push(...[['AI50','Pressão pneumática (bar)'],['AI51','Posição pneumática (%)'],['AI52','Pressão hidráulica (bar)'],['AI53','Posição hidráulica (%)']].map(([a,n])=>makeVariable(a,n,0)));
  m.plc.language='ST';m.plc.st=`M0 := (M0 OR I20.0) AND NOT I20.1;
Q20.0 := M0;
Q20.1 := M0 AND I20.2;
Q20.2 := M0;
Q20.3 := M0 AND I20.3;
Q20.4 := M0 AND I20.4;`;
  m.plc.watch=['M0','Q20.0','Q20.1','Q20.2','Q20.3','Q20.4','I21.0','I21.1','I21.2','I21.3','AI50','AI51','AI52','AI53'];
  const hm=m.hmi={...newHMI(),width:1080,height:670},add=(type,label,tag,x,y,width=192,height=94,extra={})=>hm.widgets.push({...newWidget(type),label,tag,x,y,width,height,...extra});
  add('label','IL-2100 · BANCADA DE ATUAÇÃO E MECÂNICA','',16,12,1048,55);
  add('button','Marcha','I20.0',16,75);add('button','Paragem','I20.1',224,75);add('indicator','Sistema','M0',432,75);add('toggle','Mecânica','I20.4',640,75);add('indicator','Transmissões','Q20.4',848,75,216,94);
  add('label','PNEUMÁTICA','',16,174,510,55);add('label','HIDRÁULICA','',554,174,510,55);
  add('gauge','Pressão de ar','AI50',16,235,248,112,{max:10,unit:'bar'});add('gauge','Curso de ar','AI51',278,235,248,112,{max:100,unit:'%'});add('gauge','Pressão de óleo','AI52',554,235,248,112,{max:150,unit:'bar'});add('gauge','Curso hidráulico','AI53',816,235,248,112,{max:100,unit:'%'});
  add('indicator','Recuado','I21.0',16,359,160,84);add('indicator','Avançado','I21.1',184,359,160,84);add('toggle','Avançar','I20.2',352,359,174,84);
  add('indicator','Recuado','I21.2',554,359,160,84);add('indicator','Avançado','I21.3',722,359,160,84);add('toggle','Avançar','I20.3',890,359,174,84);
  add('trend','Curso pneumático','AI51',16,457,510,190,{max:100,unit:'%'});add('trend','Curso hidráulico','AI53',554,457,510,190,{max:100,unit:'%'});
  hm.historyTags=['AI50','AI51','AI52','AI53','Q20.0','Q20.1','Q20.2','Q20.3'];
  return m;
 }else if(id==='factory-campus-v2'){
  const base=templateModules('factory-campus');base.factory=campusFactoryV2();base.plc.st=V2_ST(CAMPUS_ST);base.plc.variables.push(makeVariable('M1','Retorno CIP',false),...[...V2_CONTROLS,...V2_OUTPUTS,...V2_INPUTS].map(([a,n])=>makeVariable(a,n,a.startsWith('AI')?0:false)));base.plc.watch.push('I4.0','Q3.0','Q3.3','Q3.5','Q4.0','AI34','AI35','AI36','AI37','AI38');
  const h=base.hmi;h.height=1200;h.widgets[0].label='IL-2000 · SUPERVISÃO DO CAMPUS INDUSTRIAL';const add=(type,label,tag,x,y,width=178,height=100,extra={})=>h.widgets.push({...newWidget(type),label,tag,x,y,width,height,...extra});
  add('label','ÁGUA · CIP · MATERIAIS · ENERGIA','',18,842,1164,55);
  const metrics=[['gauge','Água bruta','AI30',6500,'L'],['gauge','Retorno CIP','AI33',1000,'L'],['numeric','Garrafas vazias','AI34',1200,'un'],['numeric','Grades vazias','AI35',80,'un'],['numeric','Potência estimada','AI36',150,'kW'],['numeric','Energia estimada','AI37',100,'kWh']];
  for(const [i,[type,label,tag,max,unit]] of metrics.entries())add(type,label,tag,18+i*194,904,184,100,{max,unit});
  for(const [i,[tag,label]] of V2_CONTROLS.entries())add('toggle',label,tag,18+i*294,1016,278,100);
  add('indicator','Filtro ativo','Q3.2',18,1128,270,60);add('indicator','CIP em curso','Q3.7',312,1128,270,60);add('indicator','Receção','Q4.0',606,1128,270,60);add('indicator','Congestionamento','I13.1',900,1128,282,60);
  h.historyTags.push('AI30','AI31','AI32','AI33','AI34','AI35','AI36','AI37','AI38','AI39','AI40','AI41');
  for(const [tag,label] of [['I4.1','Receção indisponível'],['I4.2','Filtro indisponível'],['I12.7','Sem garrafas vazias'],['I13.0','Sem grades vazias'],['I13.1','Congestionamento da linha']])h.alarms.push({id:crypto.randomUUID(),tag,label,priority:'warning',op:'==',threshold:1});
  return base;
 }else if(id==='factory-campus'){
  m.factory=campusFactoryExample();m.plc.language='ST';m.plc.st=CAMPUS_ST;
  vars([['I0.0','Marcha física'],['I0.1','Paragem física'],['I2.0','Marcha HMI'],['I2.1','Paragem HMI'],['M0','Sistema em marcha'],...CAMPUS_FAULTS,...CAMPUS_INPUTS.filter(([a])=>!a.startsWith('AI')),...CAMPUS_OUTPUTS]);
  m.plc.variables.push(makeVariable('AI0','Receita virtual',0),...CAMPUS_INPUTS.filter(([a])=>a.startsWith('AI')).map(([a,n])=>makeVariable(a,n,0)));
  m.plc.watch=['M0','I10.5','I10.4','I10.6','I11.5','Q0.0','Q0.3','Q0.6','Q0.7','Q1.5','Q2.2','Q2.5','Q2.6','AI10','AI11','AI12','AI13','AI14','AI15','AI17','AI18','AI20'];
  const h=m.hmi={...newHMI(),width:1200,height:840},add=(type,label,tag,x,y,width=178,height=100,extra={})=>h.widgets.push({...newWidget(type),label,tag,x,y,width,height,...extra});
  add('label','IL-901 · SUPERVISÃO DO COMPLEXO','',18,12,1164,55);
  add('button','Marcha','I2.0',18,80);add('button','Paragem','I2.1',210,80);add('indicator','Sistema','M0',402,80);add('indicator','Engarrafamento','Q0.0',594,80);add('gauge','Ar comprimido','AI11',786,80,196,100,{max:8,unit:'bar'});add('numeric','Garrafas','AI12',996,80,186,100,{unit:'un'});
  add('label','PREPARAÇÃO · LINHA · PRODUÇÃO','',18,198,1164,55);
  add('gauge','Preparação','AI21',18,259,178,100,{max:180,unit:'L'});add('gauge','Pulmão bebida','AI10',210,259,178,100,{max:140,unit:'L'});add('numeric','Grades de 24','AI13',402,259,178,100,{unit:'un'});add('numeric','Embalagem (volume)','AI20',594,259,178,100,{unit:'L'});add('numeric','Rejeições','AI19',786,259,196,100,{unit:'un'});add('numeric','Paletes expedidas','AI15',996,259,186,100,{unit:'un'});
  add('label','DIESEL · LOGÍSTICA','',18,380,1164,55);
  add('gauge','Diesel tratado','AI16',18,440,178,100,{max:1500,unit:'L'});add('gauge','Diesel carregado','AI17',210,440,178,100,{max:1700,unit:'L'});add('gauge','Diesel rejeitado','AI18',402,440,178,100,{max:350,unit:'L'});add('indicator','Centrifugadora','Q2.2',594,440);add('numeric','Paletes no stock','AI14',786,440,196,100,{unit:'un'});add('indicator','AGV','Q2.5',996,440,186,100);
  add('trend','Nível de bebida','AI10',18,559,573,150,{max:140,unit:'L'});add('trend','Pressão virtual','AI11',609,559,573,150,{max:8,unit:'bar'});
  for(const [i,[tag,label]] of CAMPUS_FAULTS.entries())add('toggle',label,tag,18+i*234,725,222,102);
  h.alarms=[['I3.0','Falha de ar comprimido','critical'],['I3.1','Centrifugadora indisponível','critical'],['I3.2','Encaixotadora bloqueada','warning'],['I3.3','Expedição indisponível','warning'],['I10.7','Armazém cheio','warning'],['I10.4','Produto insuficiente','warning'],['I11.1','Reservatório de rejeitado cheio','warning']].map(([tag,label,priority])=>({id:crypto.randomUUID(),tag,label,priority,op:'==',threshold:1}));
  h.recipes=[['Garrafa 330 mL',0],['Garrafa 500 mL',1],['Garrafa 750 mL',2]].map(([name,value])=>({id:crypto.randomUUID(),name,values:[{tag:'AI0',value}]}));h.historyTags=['AI10','AI11','AI12','AI13','AI14','AI15','AI16','AI17','AI18','AI19','AI20','AI21','AI25','M0','Q0.0','Q0.3','Q2.2','Q2.6'];
  m.network={...newNetwork(),enabled:true};for(const [i,protocol] of PROTOCOLS.entries()){const n=newNetworkNode(protocol,i);n.name=['PLC · Linha','PLC · Diesel','SCADA · Produção','Supervisão · Logística','Sala de controlo'][i]||protocol;n.direction='publish';n.tag=['Q0.0','Q2.2','Q1.5','Q2.6','M0'][i]||'M0';m.network.nodes.push(n);}
  m.assembly.cabinet={width:850,height:900,depth:260};const rail=addRail(m.assembly,160),rail2=addRail(m.assembly,360);for(const ref of ['QF','PS','CPU','DI','DO','AI','AO','COM'])placeAssembly(m.assembly,ref,rail.id);for(const ref of ['KM','FR','N','PE'])placeAssembly(m.assembly,ref,rail2.id);
 }else if(id==='motor'){
  const ps=part('PS',100,200,'PS1'),stop=part('NC',300,120,'S0'),start=part('SB',500,120,'S1'),aux=part('AUX',500,260,'K1-AUX'),coil=part('KM',720,120,'K1');
  aux.params.linkedTo=coil.id;
  wire(ps,'+',stop,'21');wire(stop,'22',start,'13');wire(stop,'22',aux,'13');wire(start,'14',coil,'A1');wire(aux,'14',coil,'A1');wire(coil,'A2',ps,'−');
  m.electrical.analysis=circuitTemplate('starter');
  const power=m.electrical.power,g=addComponent(power,'G3',100,180),q=addComponent(power,'MP',300,180),k=addComponent(power,'KM',500,180),mot=addComponent(power,'M3',720,180);
  for(const [i,t] of ['U1','V1','W1'].entries()){connect(power,{component:g.id,terminal:'L'+(i+1)},{component:q.id,terminal:'L'+(i+1)});connect(power,{component:q.id,terminal:'T'+(i+1)},{component:k.id,terminal:'L'+(i+1)});connect(power,{component:k.id,terminal:'T'+(i+1)},{component:mot.id,terminal:t});}
  vars([['I0.0','Marcha'],['I0.1','Paragem'],['I0.2','Emergência'],['Q0.0','Motor'],['Q0.1','Lâmpada']]);
  m.plc.networks=[network('Auto-retenção',[[no('I0.0'),nc('I0.1'),nc('I0.2')],[no('Q0.0'),nc('I0.1'),nc('I0.2')]],'Q0.0'),network('Sinalização',[[no('Q0.0')]],'Q0.1')];
  eq('button','Marcha','I0.0');eq('button','Paragem','I0.1');eq('emergency','Emergência','I0.2');eq('motor','Motor M1','Q0.0',{rate:65});eq('lamp','Lâmpada H1','Q0.1');
  const a=m.assembly,rail=addRail(a,160),rail2=addRail(a,360);for(const ref of ['QF','PS','CPU','DI','DO'])placeAssembly(a,ref,rail.id);for(const ref of ['KM','FR','N','PE'])placeAssembly(a,ref,rail2.id);
 }else if(id==='conveyor'){
  const belt=eq('conveyor','Transportador','Q0.0',{rate:12});
  eq('button','Marcha','I0.0');eq('button','Paragem','I0.1');eq('sensor','Sensor de origem','I0.2',{source:belt.id,mode:'below',threshold:5});eq('sensor','Sensor de fim','I0.3',{source:belt.id,mode:'above',threshold:85});
  vars([['I0.0','Marcha'],['I0.1','Paragem'],['I0.2','Origem'],['I0.3','Fim'],['Q0.0','Transportador']]);
  m.plc.networks=[network('Marcha até fim',[[no('I0.0'),no('I0.2'),nc('I0.3'),nc('I0.1')],[no('Q0.0'),nc('I0.3'),nc('I0.1')]],'Q0.0')];
 }else if(id==='pump'){
  const tank=eq('tank','Depósito',null,{initial:20,rate:2});
  eq('pump','Bomba','Q0.0',{source:tank.id,rate:20});eq('sensor','Nível baixo','I0.0',{source:tank.id,mode:'below',threshold:25});eq('sensor','Nível alto','I0.1',{source:tank.id,mode:'above',threshold:80});eq('level','Nível (%)','I0.2',{source:tank.id});
  vars([['I0.0','Nível baixo'],['I0.1','Nível alto'],['Q0.0','Bomba']]);m.plc.variables.push(makeVariable('I0.2','Nível analógico',0));
  m.plc.networks=[network('Histerese de nível',[[no('I0.0'),nc('I0.1')],[no('Q0.0'),nc('I0.1')]],'Q0.0')];
 }else if(id==='timer'){
  eq('button','Comando','I0.0');eq('lamp','Lâmpada','Q0.0');vars([['I0.0','Comando'],['T0','Tempo atingido'],['Q0.0','Lâmpada']]);
  m.plc.networks=[network('Atraso 1000 ms',[[no('I0.0')]],'T0','TON',{preset:1000}),network('Sinalização',[[no('T0')]],'Q0.0')];
 }else if(id==='counter'){
  eq('button','Impulso','I0.0');eq('button','Reset','I0.1');eq('lamp','Lâmpada','Q0.0');vars([['I0.0','Impulso'],['I0.1','Reset'],['C0','Meta'],['Q0.0','Lâmpada']]);
  m.plc.networks=[network('Conta três flancos',[[no('I0.0')]],'C0','CTU',{preset:3,reset:'I0.1'}),network('Meta atingida',[[no('C0')]],'Q0.0')];
 }else if(id==='reverse'){
  m.electrical.analysis=circuitTemplate('starter-rev');vars([['I0.0','Direto'],['I0.1','Inverso'],['I0.2','Stop'],['Q0.0','KF'],['Q0.1','KR']]);
  m.plc.networks=[network('Direto',[[no('I0.0'),nc('I0.1'),nc('I0.2'),nc('Q0.1')]],'Q0.0'),network('Inverso',[[no('I0.1'),nc('I0.0'),nc('I0.2'),nc('Q0.0')]],'Q0.1')];
  for(const [a,n] of [['Q0.0','Direto'],['Q0.1','Inverso']])eq('lamp',n,a);m.plc.watch=['Q0.0','Q0.1'];
 }else if(id==='star-delta'){
  m.electrical.analysis=circuitTemplate('starter-yd');vars([['I0.0','Marcha'],['I0.1','Stop'],['Q0.0','KM'],['Q0.1','KY'],['Q0.2','KD'],['T0','Tempo estrela'],['T1','Intervalo']]);
  m.plc.networks=[network('Marcha',[[no('I0.0'),nc('I0.1')],[no('Q0.0'),nc('I0.1')]],'Q0.0'),network('Tempo estrela',[[no('Q0.0')]],'T0','TON',{preset:1000}),network('Estrela',[[no('Q0.0'),nc('T0'),nc('Q0.2')]],'Q0.1'),network('Intervalo',[[no('Q0.0'),no('T0'),nc('Q0.1')]],'T1','TON',{preset:300}),network('Triângulo',[[no('Q0.0'),no('T1'),nc('Q0.1')]],'Q0.2')];
  m.plc.watch=['Q0.0','Q0.1','Q0.2','T0','T1'];for(const [a,n] of [['Q0.0','KM'],['Q0.1','KY'],['Q0.2','KD']])eq('lamp',n,a);
 }else if(id==='pneumatic'){
  m.pneumatic={...newPneumatic(),enabled:true};vars([['I0.0','Avançar'],['I0.1','Recuar'],['I0.2','Fim avanço'],['I0.3','Fim recuo'],['Q0.0','Avanço'],['Q0.1','Recuo']]);m.plc.variables.push(makeVariable('AI0','Pressão',0));
  m.plc.networks=[network('Avanço',[[no('I0.0'),nc('I0.1')]],'Q0.0'),network('Recuo',[[no('I0.1'),nc('I0.0')]],'Q0.1')];m.plc.watch=['Q0.0','Q0.1','I0.2','I0.3','AI0'];
 }else if(id==='graph-ld'||id==='graph-fbd'){
  const l=id==='graph-ld'?'LD_GRAPH':'FBD_GRAPH';m.plc.language=l;m.plc.graphs={[l]:exampleGraph(l)};m.plc.watch=['I0.0','I0.1','Q0.0'];eq('lamp','Lâmpada','Q0.0');
 }else if(id==='grafcet'){
  m.plc.language='GRAFCET';m.plc.grafcet=exampleGrafcet();m.plc.watch=['Q0.0','Q0.1','Q0.2'];eq('motor','Motor A','Q0.0');eq('motor','Motor B','Q0.1');eq('lamp','Fim','Q0.2');
 }else if(id==='analog'){
  m.plc.language='ST';m.plc.st='IF %IW0 > 100 THEN %QW0 := 100; ELSIF %IW0 < 0 THEN %QW0 := 0; ELSE %QW0 := %IW0; END_IF;';m.plc.variables=[makeVariable('AI0','Comando (%)',0),makeVariable('AQ0','Velocidade (%)',0)];m.plc.watch=['AI0','AQ0'];eq('motor','Motor com comando 0–100%','AQ0',{rate:40});
 }else if(id==='bridge'){
  const ps=part('PS',100,200,'PS1'),start=part('SB',330,120,'S1'),coil=part('KM',580,120,'K1');wire(ps,'+',start,'13');wire(start,'14',coil,'A1');wire(coil,'A2',ps,'−');
  addBridge(m,start.id,'I0.0','input');addBridge(m,coil.id,'I0.1','input','energized');vars([['I0.0','Botão'],['I0.1','Bobina'],['Q0.0','Atuador']]);
  m.plc.networks=[network('Ligação',[[no('I0.0'),no('I0.1')]],'Q0.0')];eq('lamp','Atuador','Q0.0');m.plc.watch=['I0.0','I0.1','Q0.0'];addRail(m.assembly,160);
 }else if(id==='factory-3d'||id==='factory-scada'){
  m.factory=factoryExample();const integrated=id==='factory-scada';
  if(integrated){m.factory.objects.filter(o=>o.type==='button').forEach((o,i)=>o.tag=i===0?'I0.3':'I0.4');m.factory.objects.find(o=>o.type==='conveyor').tag='AQ0';}
  m.plc.language='ST';m.plc.st=integrated?'IF I0.1 OR I0.4 THEN Q0.0 := FALSE; ELSIF I0.0 OR I0.3 THEN Q0.0 := TRUE; END_IF; Q0.1 := I0.2; IF Q0.0 THEN IF AI0 > 100 THEN AQ0 := 100; ELSIF AI0 < 0 THEN AQ0 := 0; ELSE AQ0 := AI0; END_IF; ELSE AQ0 := 0; END_IF;':'Q0.0 := (I0.0 OR Q0.0) AND NOT I0.1; Q0.1 := I0.2;';
  vars([['I0.0','Marcha HMI / botão'],['I0.1','Paragem HMI / botão'],['I0.2','Sensor 3D'],['Q0.0','Marcha'],['Q0.1','Sensor ativo']]);m.plc.watch=['I0.0','I0.1','I0.2','Q0.0','Q0.1'];
  if(integrated){m.plc.variables.push(makeVariable('AI0','Setpoint',60),makeVariable('AQ0','Velocidade',0));m.plc.watch.push('AI0','AQ0','AI6');m.hmi=hmiExample();m.network={...newNetwork(),enabled:true};for(const [i,p] of PROTOCOLS.entries()){const d=newNetworkNode(p,i);d.name=p;d.direction=i===0?'read':'publish';d.tag=i===0?'AI6':i===1?'AQ0':'Q0.0';d.value=42;m.network.nodes.push(d);}}
 }else if(id==='network-lab'){
  m.network={...newNetwork(),enabled:true};for(const [i,p] of PROTOCOLS.entries()){const d=newNetworkNode(p,i);d.name=p;d.direction=i===0?'read':'publish';d.tag=i===0?'AI6':'Q0.0';d.value=42;m.network.nodes.push(d);}m.plc.language='ST';m.plc.st='Q0.0 := AI6 >= 40;';m.plc.watch=['AI6','Q0.0'];
 }else if(id==='scada'){
  m.hmi=hmiExample();m.plc.language='ST';m.plc.st='Q0.0 := (I0.0 OR Q0.0) AND NOT I0.1; IF Q0.0 THEN IF AI0 > 100 THEN AQ0 := 100; ELSIF AI0 < 0 THEN AQ0 := 0; ELSE AQ0 := AI0; END_IF; ELSE AQ0 := 0; END_IF;';
  m.plc.variables=[makeVariable('AI0','Setpoint',60),makeVariable('AQ0','Comando',0)];m.plc.watch=['AI0','AQ0','Q0.0'];eq('motor','Motor','AQ0',{rate:40});
 }else if(id==='factory-bottles'||id==='factory-fluids'){
  const bottles=id==='factory-bottles';m.factory=bottles?beverageFactoryExample():fluidFactoryExample();m.plc.language='ST';m.plc.st='Q0.0 := (I0.0 OR Q0.0) AND NOT I0.1'+(bottles?'':' AND NOT I0.2')+'; '+Array.from({length:bottles?6:1},(_,i)=>'Q0.'+(i+1)+' := Q0.0;').join(' ');
  vars([['I0.0','Marcha'],['I0.1','Paragem'],['I0.2',bottles?'Presença':'Nível alto'],...Array.from({length:bottles?7:2},(_,i)=>['Q0.'+i,bottles?['Transporte','Lavagem','Inspeção','Enchimento','Capsulagem','Rotulagem','Encaixotamento'][i]:['Bomba','Válvula'][i]])]);m.plc.watch=m.plc.variables.map(v=>v.address);
 }else if(id==='robot-cell'){
  m.factory=industrialFactoryExample();m.plc.language='ST';m.plc.st='Q0.0 := (I0.0 OR Q0.0) AND NOT I0.1; Q0.1 := Q0.0;';
  vars([['I0.0','Marcha'],['I0.1','Paragem'],['I0.2','Caixa na recolha'],['Q0.0','Transporte'],['Q0.1','Robô']]);m.plc.watch=['I0.0','I0.1','I0.2','Q0.0','Q0.1'];
 }else if(id==='booster-pro'){
  m.booster=boosterConfig();m.plc.language='ST';m.plc.st=BOOSTER_ST;
  vars([['I0.0','Marcha'],['I0.1','Paragem'],['I0.2','Inibir bomba 1'],['I0.3','Inibir bomba 2'],['I0.4','Inibir bomba 3'],['M0','Sistema em marcha'],['M10','Pressão baixa'],['M11','Pressão alta'],['M12','Sem bombas disponíveis'],['Q0.0','Bomba 1'],['Q0.1','Bomba 2'],['Q0.2','Bomba 3']]);
  for(const [a,n,v] of [['AI0','Setpoint (bar)',6],['AI1','Demanda (%)',60],['AI10','Pressão (bar)',0],['AI11','Caudal (m³/h)',0],['AI12','Demanda',60],['AI13','Tempo pressão baixa',0],['AQ0','Velocidade 1',0],['AQ1','Velocidade 2',0],['AQ2','Velocidade 3',0]])m.plc.variables.push(makeVariable(a,n,v));
  m.plc.watch=['M0','Q0.0','Q0.1','Q0.2','AI0','AI10','AI11','AQ0','AQ1','AQ2'];
  const h=m.hmi=newHMI();
  const add=(type,label,tag,x,y,extra={})=>h.widgets.push({...newWidget(type),label,tag,x,y,...extra});
  add('button','Marcha','I0.0',20,20);add('button','Paragem','I0.1',230,20);add('gauge','Pressão','AI10',440,20,{max:10,unit:'bar'});add('numeric','Caudal','AI11',650,20,{unit:'m³/h'});add('setpoint','Setpoint','AI0',20,150,{min:3,max:8,unit:'bar'});add('setpoint','Demanda','AI1',230,150,{unit:'%'});add('trend','Pressão','AI10',440,150,{max:10,unit:'bar',width:400});add('indicator','Bomba 1','Q0.0',20,280);add('indicator','Bomba 2','Q0.1',230,280);add('indicator','Bomba 3','Q0.2',440,350);
  h.alarms=[['M10','Pressão insuficiente','warning'],['M11','Pressão de descarga elevada','critical'],['M12','Nenhuma bomba disponível','critical']].map(([tag,label,priority])=>({id:crypto.randomUUID(),tag,label,priority,op:'==',threshold:1}));
  h.historyTags=['AI0','AI1','AI10','AI11','AQ0','AQ1','AQ2','M10','M11','M12'];
  h.recipes=[{id:crypto.randomUUID(),name:'Baixa procura',values:[{tag:'AI0',value:4.5},{tag:'AI1',value:25}]},{id:crypto.randomUUID(),name:'Turno normal',values:[{tag:'AI0',value:6},{tag:'AI1',value:60}]},{id:crypto.randomUUID(),name:'Pico de procura',values:[{tag:'AI0',value:6.5},{tag:'AI1',value:95}]}];
 }else throw Error('Modelo desconhecido.');
 return m;
}
