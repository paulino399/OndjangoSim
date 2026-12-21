export const CATEGORIES=[
 {id:'power',name:'Potência',icon:'bolt'},
 {id:'control',name:'Comando',icon:'switch'},
 {id:'motor',name:'Motores',icon:'motor'},
 {id:'plc',name:'PLC',icon:'chip'},
 {id:'sensor',name:'Sensores',icon:'sensor'}
];
const c=(id,name,category,description,terminals,properties,simulation,symbol)=>({id,name,category,description,terminals:terminals.split(',').map(s=>s.trim()),properties,simulation,symbol});
export const COMPONENTS=[
 c('QF','Disjuntor','power','Proteção contra sobrecorrentes e curto-circuitos.','1,2',['Corrente nominal (A)','Número de polos','Curva de disparo'],['Estado aberto/fechado','Disparo'], 'breaker'),
 c('FU','Fusível','power','Elemento de proteção contra sobrecorrente.','1,2',['Corrente nominal (A)','Tensão nominal (V)'],['Continuidade','Fusão'],'fuse'),
 c('QS','Seccionador','power','Isolamento manual de um circuito.','1,2',['Número de polos','Tensão nominal (V)'],['Estado de contacto'],'contact'),
 c('PS','Fonte de alimentação','power','Conversão e fornecimento de tensão de comando.','L,N,PE,+,−',['Tensão de entrada (V)','Tensão de saída (V)','Corrente (A)'],['Tensão disponível'],'supply'),
 c('T','Transformador','power','Adaptação de tensão em circuitos CA.','P1,P2,S1,S2',['Tensão primária (V)','Tensão secundária (V)','Potência (VA)'],['Relação de transformação'],'transformer'),
 c('G3','Fonte trifásica','power','Alimentação de três fases para circuitos de potência.','L1,L2,L3,N,PE',['Tensão composta (V)','Frequência (Hz)'],['Presença de fases'],'source'),
 c('N','Terminal neutro','power','Ponto de ligação do condutor neutro.','N',['Secção do condutor (mm²)'],['Continuidade'],'terminal'),
 c('PE','Terminal de proteção','power','Ponto de ligação à terra de proteção.','PE',['Secção do condutor (mm²)'],['Continuidade'],'earth'),
 c('NO','Contacto normalmente aberto','control','Passa a conduzir quando acionado.','13,14',['Referência do acionador'],['Estado lógico'],'contact'),
 c('NC','Contacto normalmente fechado','control','Abre quando acionado.','21,22',['Referência do acionador'],['Estado lógico'],'nc'),
 c('SB','Botão de pressão','control','Comando momentâneo por intervenção manual.','13,14',['Tipo de contacto','Cor'],['Acionamento momentâneo'],'button'),
 c('EST','Botão de emergência','control','Representação de botão de paragem de emergência.','21,22',['Tipo de contacto','Retenção'],['Estado retido'],'nc'),
 c('SA','Seletor','control','Comando manual com posições estáveis.','C,1,2',['Número de posições'],['Posição selecionada'],'contact'),
 c('KA','Relé','control','Comutação de contactos através de uma bobina.','A1,A2,13,14',['Tensão da bobina (V)','Número de contactos'],['Bobina energizada'],'coil'),
 c('KM','Contactor','control','Comutação de circuitos de potência.','A1,A2,L1,L2,L3,T1,T2,T3',['Tensão da bobina (V)','Corrente nominal (A)'],['Estado da bobina e contactos'],'coil'),
 c('AUX','Contacto auxiliar','control','Contacto associado a um dispositivo principal.','13,14',['Referência','Tipo NA/NF'],['Estado do dispositivo associado'],'contact'),
 c('FR','Relé térmico','control','Representação de proteção por sobrecarga do motor.','L1,L2,L3,T1,T2,T3,95,96',['Corrente ajustada (A)'],['Disparo térmico'],'breaker'),
 c('KT','Temporizador','control','Comando temporizado por ativação ou desativação.','A1,A2,15,16,18',['Tempo (s)','Modo'],['Tempo decorrido'],'timer'),
 c('HL','Lâmpada sinalizadora','control','Indicação visual de estado do processo.','X1,X2',['Tensão (V)','Cor'],['Acesa/apagada'],'lamp'),
 c('M1','Motor monofásico','motor','Representação de motor elétrico monofásico.','L,N,PE',['Potência (kW)','Tensão (V)','Velocidade (rpm)'],['Rotação','Estado de marcha'],'motor'),
 c('M3','Motor trifásico','motor','Representação de motor assíncrono trifásico.','U1,V1,W1,U2,V2,W2,PE',['Potência (kW)','Tensão (V)','Velocidade (rpm)'],['Rotação','Estado de marcha'],'motor'),
 c('YD','Arranque estrela-triângulo','motor','Conjunto funcional de arranque com três contactores.','L1,L2,L3,U1,V1,W1,U2,V2,W2',['Tempo de comutação (s)'],['Fase de arranque'],'source'),
 c('MP','Disjuntor-motor','motor','Proteção dedicada de motores.','L1,L2,L3,T1,T2,T3',['Corrente ajustada (A)'],['Disparo'],'breaker'),
 c('CPU','CPU PLC','plc','Unidade de processamento do controlador lógico programável.','L+,M,ETH',['Tempo de ciclo (ms)','Capacidade de E/S'],['RUN/STOP','Ciclo de execução'],'plc'),
 c('DI','Módulo de entradas digitais','plc','Aquisição de sinais lógicos.','L+,M,I0,I1,I2,I3',['Tensão lógica (V)','Número de canais'],['Imagem de entradas'],'plc'),
 c('DO','Módulo de saídas digitais','plc','Comando de cargas por sinais lógicos.','L+,M,Q0,Q1,Q2,Q3',['Tensão (V)','Corrente por canal (A)'],['Imagem de saídas'],'plc'),
 c('AI','Módulo de entradas analógicas','plc','Aquisição de grandezas analógicas.','AI+,AI−,M',['Gama de sinal','Resolução (bits)'],['Valor analógico'],'plc'),
 c('AO','Módulo de saídas analógicas','plc','Geração de sinais analógicos.','AO+,AO−,M',['Gama de sinal','Resolução (bits)'],['Valor de saída'],'plc'),
 c('EXP','Módulo de expansão','plc','Extensão modular da capacidade de E/S.','BUS,L+,M',['Tipo de barramento'],['Estado de comunicação'],'plc'),
 c('COM','Módulo de comunicação','plc','Interface de comunicação industrial.','L+,M,COM',['Protocolo','Endereço'],['Ligação'],'plc'),
 c('BI','Sensor indutivo','sensor','Deteção de objetos metálicos sem contacto.','L+,M,Q',['Distância de deteção (mm)','Tipo PNP/NPN'],['Objeto presente'],'sensor'),
 c('BC','Sensor capacitivo','sensor','Deteção de materiais por variação capacitiva.','L+,M,Q',['Distância de deteção (mm)'],['Objeto presente'],'sensor'),
 c('BP','Sensor fotoelétrico','sensor','Deteção por presença ou interrupção de luz.','L+,M,Q',['Alcance (mm)','Modo de deteção'],['Feixe interrompido'],'sensor'),
 c('SQ','Fim de curso','sensor','Deteção mecânica de posição limite.','C,NO,NC',['Tipo de contacto'],['Posição atingida'],'button'),
 c('BT','Sensor de temperatura','sensor','Aquisição da temperatura do processo.','+,−',['Gama (°C)','Tipo de sinal'],['Temperatura (°C)'],'sensor'),
 c('BR','Sensor de pressão','sensor','Aquisição de pressão do processo.','+,−,Q',['Gama (bar)','Tipo de sinal'],['Pressão (bar)'],'sensor'),
 c('BL','Sensor de nível','sensor','Deteção ou medição do nível de líquido.','+,−,Q',['Gama (mm)','Tipo de sinal'],['Nível'],'sensor'),
 c('BE','Encoder','sensor','Medição de movimento e posição incremental.','L+,M,A,B,Z',['Impulsos por rotação'],['Posição','Velocidade'],'sensor')
];
export const componentById=id=>COMPONENTS.find(c=>c.id===id);
export function queryComponents({search='',category='all'}={}){
 const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 return COMPONENTS.filter(c=>(category==='all'||c.category===category)&&norm([c.id,c.name,c.description,...c.terminals].join(' ')).includes(norm(search.trim())));
}
