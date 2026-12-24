// ONDJANGO NIVEL11 REALISTA V2
import {createNivel11Projects} from './nivel11-projects.js';
import {component,empty,colors,clone,end} from './engine.js';
const c=(type,id,x,y,props)=>component(type,id,x,y,props);
const w=(a,b,color=0)=>({a,b,color:colors[color]});
const sketch=(setup,loop)=>'void setup() {\n'+setup.map(x=>'  '+x+';').join('\n')+'\n}\n\nvoid loop() {\n'+loop.map(x=>'  '+x+';').join('\n')+'\n}\n';
const p=(id,title,level,description,items,wires,code,objectives)=>({id,title,level,description,items,wires,code,objectives});
export const PROJECTS=[
p('iot','Estação IoT · ESP8266','Avançado','Programe uma estação de comando: OLED integrado, LCD de estado e módulo relé. Observe o ciclo e o monitor série.',[
 c('esp-oled','ESP1',95,72),c('lcd','LCD1',440,58),c('relay','K1',760,110),c('supply','PS1',95,365,{volts:5}),c('led','LED1',760,385),c('resistor','R1',450,395,{ohms:330})
],[w('ESP1:D1','LCD1:SCL',2),w('ESP1:D2','LCD1:SDA',1),w('ESP1:GND','LCD1:GND',3),w('PS1:−','ESP1:GND',3),w('PS1:+','LCD1:VCC',0),w('PS1:+','K1:VCC',0),w('PS1:−','K1:GND',3),w('ESP1:D5','K1:IN',4),w('PS1:+','K1:COM',0),w('K1:NO','R1:1',2),w('R1:2','LED1:A',2),w('LED1:K','PS1:−',3)],
sketch(['pinMode(D5, OUTPUT)','Serial.begin(115200)'],['display.println("ONDJANGO / ONLINE")','lcd.print("ESTACAO IoT: ON")','digitalWrite(D5, HIGH)','Serial.println("Rele ativo")','delay(1800)','lcd.print("ESTACAO IoT: OFF")','digitalWrite(D5, LOW)','Serial.println("Rele em repouso")','delay(1200)']),['Ligue as massas virtuais em comum.','Ligue SDA/SCL do LCD e alimente o módulo.','Comande K1 por D5 e verifique o LED.','Alterne ON/OFF pelo programa.']),
p('led','LED e resistência','Iniciante','Monte um circuito DC simples e verifique a relação entre corrente, tensão e resistência.',[c('supply','PS1',100,188,{volts:5}),c('resistor','R1',440,90,{ohms:220}),c('led','LED1',775,188)],[w('PS1:+','R1:1'),w('R1:2','LED1:A',2),w('LED1:K','PS1:−',3)],'', ['Feche o circuito com uma resistência em série.','Meça a corrente no LED.']),
p('button','Comando por botão','Iniciante','Utilize um contacto normalmente aberto para acender um LED.',[c('supply','PS1',90,110),c('push','S1',435,90),c('resistor','R1',755,90),c('led','LED1',755,390)],[w('PS1:+','S1:1'),w('S1:2','R1:1',2),w('R1:2','LED1:A',2),w('LED1:K','PS1:−',3)],'', ['Monte o circuito série.','Alterne o estado do botão no inspetor.']),
p('divider','Divisor de tensão','Iniciante','Meça a tensão no ponto central de duas resistências iguais.',[c('supply','PS1',100,220,{volts:10}),c('resistor','R1',460,65,{ohms:1000}),c('resistor','R2',460,355,{ohms:1000})],[w('PS1:+','R1:1'),w('R1:2','R2:1',2),w('R2:2','PS1:−',3)],'', ['Feche o divisor.','Meça R1:2 em relação a PS1:−; espere cerca de 5 V.']),
p('pot','Controlo por potenciómetro','Iniciante','Explore um divisor variável com leitura de tensão no cursor.',[c('supply','PS1',100,200),c('pot','P1',470,200)],[w('PS1:+','P1:1'),w('PS1:−','P1:2',3)],'', ['Alimente os extremos do potenciómetro.','Meça W em relação ao negativo.','Varie a posição no inspetor.']),
p('ldr','Deteção de luz','Intermédio','Construa um divisor resistivo com fotoresistência e observe a tensão.',[c('supply','PS1',110,220),c('ldr','LDR1',470,65),c('resistor','R1',470,360,{ohms:10000})],[w('PS1:+','LDR1:1'),w('LDR1:2','R1:1',2),w('R1:2','PS1:−',3)],'', ['Ligue LDR e resistência em série.','Varie a iluminação no inspetor.','Visualize a tensão de junção.']),
p('blink','Arduino · Blink','Intermédio','Edite o programa para alternar um LED exterior; observe a curva de tensão.',[c('uno','U1',95,196),c('resistor','R1',440,105,{ohms:220}),c('led','LED1',765,196)],[w('U1:D13','R1:1',1),w('R1:2','LED1:A',2),w('LED1:K','U1:GND',3)],sketch(['pinMode(13, OUTPUT)','Serial.begin(9600)'],['digitalWrite(13, HIGH)','Serial.println("ON")','delay(700)','digitalWrite(13, LOW)','Serial.println("OFF")','delay(700)']),['Configure D13 como saída.','Alterne HIGH e LOW na IDE.']),
p('pwm','Arduino · PWM de LED','Intermédio','Altere o duty cycle e observe a corrente média no LED virtual.',[c('uno','U1',100,180),c('resistor','R1',445,100,{ohms:220}),c('led','LED1',780,180)],[w('U1:D9','R1:1',4),w('R1:2','LED1:A',2),w('LED1:K','U1:GND',3)],sketch(['pinMode(9, OUTPUT)'],['analogWrite(9, 60)','delay(1000)','analogWrite(9, 255)','delay(1000)','analogWrite(9, 0)','delay(1000)']),['Use uma saída PWM virtual.','Altere os valores de 0 a 255.']),
p('oled','ESP8266 · OLED e série','Intermédio','Programe texto no OLED integrado e acompanhe o terminal série.',[c('esp-oled','ESP1',415,190)],[],sketch(['Serial.begin(115200)'],['display.println("SISTEMA OPERACIONAL")','Serial.println("Sistema operacional")','delay(1500)','display.println("CICLO DE TESTE")','Serial.println("Ciclo de teste")','delay(1000)']),['Carregue um programa na placa virtual.','Mostre duas mensagens no OLED.']),
p('lcd-i2c','ESP8266 · LCD 20×4','Intermédio','Ligue um ecrã externo ao barramento I²C virtual e altere as mensagens.',[c('esp8266','ESP1',95,195),c('lcd','LCD1',760,130),c('supply','PS1',425,390)],[w('ESP1:D1','LCD1:SCL',2),w('ESP1:D2','LCD1:SDA',1),w('ESP1:GND','LCD1:GND',3),w('PS1:−','ESP1:GND',3),w('PS1:+','LCD1:VCC')],sketch([],['lcd.print("ONDJANGO SIM")','delay(1500)','lcd.print("LCD 20 x 4")','delay(1500)']),['Ligue SDA, SCL e massa virtual.','Alimente o LCD.','Escreva texto com lcd.print.']),
p('relay','Comando de relé','Avançado','Comande os contactos do relé e uma carga DC virtual com a placa ESP8266.',[c('esp8266','ESP1',90,72),c('relay','K1',440,72),c('supply','PS1',90,380),c('resistor','R1',750,100,{ohms:330}),c('led','LED1',750,390)],[w('PS1:+','K1:VCC'),w('PS1:−','K1:GND',3),w('ESP1:GND','PS1:−',3),w('ESP1:D5','K1:IN',1),w('PS1:+','K1:COM'),w('K1:NO','R1:1',2),w('R1:2','LED1:A',2),w('LED1:K','PS1:−',3)],sketch(['pinMode(D5, OUTPUT)'],['digitalWrite(D5, HIGH)','delay(1500)','digitalWrite(D5, LOW)','delay(1500)']),['Separe comando e contacto virtual.','Observe o relé durante o ciclo.']),
p('board','Placa de ensaio · distribuição','Iniciante','Aprenda a distribuir alimentação e a ligar grupos de terminais.',[c('supply','PS1',70,185),c('breadboard','BB1',420,185),c('resistor','R1',770,55),c('led','LED1',770,380)],[w('PS1:+','BB1:+1'),w('BB1:+2','R1:1'),w('R1:2','BB1:A1',2),w('BB1:B1','LED1:A',2),w('LED1:K','BB1:−2',3),w('BB1:−1','PS1:−',3)],'', ['Distribua os positivos e negativos.','Utilize os terminais A1 e B1 do mesmo grupo.']),
p('gpio-input','Arduino · Botão e entrada digital','Intermédio','Leia um botão digital, comande um LED com o programa e acompanhe o estado no monitor série.',[c('uno','U1',95,72),c('push','S1',435,80),c('resistor','R1',760,80,{ohms:10000}),c('resistor','R2',435,390,{ohms:220}),c('led','LED1',760,390)],[w('U1:5V','S1:1'),w('S1:2','U1:D2',1),w('S1:2','R1:1',1),w('R1:2','U1:GND',3),w('U1:D13','R2:1',4),w('R2:2','LED1:A',2),w('LED1:K','U1:GND',3)],sketch(['pinMode(2, INPUT)','pinMode(13, OUTPUT)','Serial.begin(9600)'],['digitalWrite(13, digitalRead(2))','Serial.println(digitalRead(2))','delay(200)']),['Ligue o botão com resistência de pull-down virtual.','Selecione S1 e alterne o contacto.','Verifique a saída D13 e o valor 0/1 no monitor série.']),
p('adc','Arduino · Aquisição analógica','Avançado','Leia um potenciómetro como ADC virtual de 10 bits e acenda o LED quando o limiar for ultrapassado.',[c('uno','U1',95,72),c('pot','P1',435,80),c('resistor','R1',435,390,{ohms:330}),c('led','LED1',760,390)],[w('U1:5V','P1:1'),w('U1:GND','P1:2',3),w('P1:W','U1:A0',2),w('U1:D9','R1:1',4),w('R1:2','LED1:A',2),w('LED1:K','U1:GND',3)],sketch(['pinMode(9, OUTPUT)','Serial.begin(9600)'],['Serial.println(analogRead(A0))','digitalWrite(9, analogRead(A0) > 512 ? HIGH : LOW)','delay(200)']),['Ligue o cursor a A0.','Mude a posição do potenciómetro.','Observe a leitura 0–1023 e altere o limiar.'])
 ,
p('bench-uno','Arduino · Montagem em breadboard','Iniciante','Monte um LED diretamente nos furos da placa de ensaio, com resistência e jumper digital.',[c('uno','U1',95,210),c('breadboard','BB1',550,264),c('resistor','R1',608,309,{ohms:330}),c('led','LED1',698.5,278)],[{...w('R1:1','BB1:B5',2),kind:'mount'},{...w('R1:2','BB1:B14',2),kind:'mount'},{...w('LED1:A','BB1:C14',2),kind:'mount'},{...w('LED1:K','BB1:C15',3),kind:'mount'},w('U1:D13','BB1:A5',1),w('U1:GND','BB1:−1',6),w('BB1:A15','BB1:−15',6),w('U1:5V','BB1:+1',0)],sketch(['pinMode(13, OUTPUT)','Serial.begin(9600)'],['digitalWrite(13, HIGH)','Serial.println("LED ON")','delay(900)','digitalWrite(13, LOW)','Serial.println("LED OFF")','delay(600)']),['Insira os componentes nos furos; A–E da mesma coluna são comuns.','Ligue D13 ao grupo do resistor e GND ao barramento.','Alterne D13 pela IDE.']),
p('generator-lab','Gerador de funções e osciloscópio','Avançado','Ajuste frequência, amplitude e offset. Visualize uma onda e a leitura ADC virtual.',[c('uno','U1',64,220),c('breadboard','BB1',475,300),c('generator','FG1',520,65,{frequency:1000,amplitude:2,offset:2.5,waveform:'sine'}),c('scope','OSC1',910,315)], [w('FG1:+','BB1:+8',1),w('FG1:−','BB1:−8',6),w('BB1:+1','U1:A0',2),w('BB1:−1','U1:GND',6),w('BB1:+29','OSC1:+',1),w('BB1:−29','OSC1:−',6)],sketch(['Serial.begin(115200)'],['Serial.println(analogRead(A0))','delay(100)']),['Configure o sinal do gerador no inspetor.','Observe a forma de onda analítica quando o osciloscópio está ligado ao gerador.','Veja a leitura ADC virtual na IDE.'])
];
const rgbCode=sketch(['pinMode(9, OUTPUT)','pinMode(10, OUTPUT)','pinMode(11, OUTPUT)'],['digitalWrite(9, HIGH)','digitalWrite(10, LOW)','digitalWrite(11, LOW)','delay(800)','digitalWrite(9, LOW)','digitalWrite(10, HIGH)','delay(800)','digitalWrite(10, LOW)','digitalWrite(11, HIGH)','delay(800)','digitalWrite(11, LOW)','delay(200)']);
const toneCode=sketch(['pinMode(8, OUTPUT)'],['tone(8, 262)','delay(500)','tone(8, 294)','delay(500)','tone(8, 330)','delay(500)','tone(8, 349)','delay(500)','tone(8, 392)','delay(500)','tone(8, 440)','delay(500)','tone(8, 494)','delay(500)','noTone(8)','delay(700)']);
const audioItems=(type='buzzer')=>[c('uno','U1',75,215),c(type,'SP1',780,245,type==='buzzer'?{activeBuzzer:false}:{ohms:8})];
const audioWires=[w('U1:D8','SP1:+',1),w('U1:GND','SP1:−',6)];
const rc=(id,title,high=false)=>p(id,title,'Intermédio','Observe atenuação e fase de um sinal de 1 Hz num filtro RC; altere R e C.',[c('generator','FG1',80,150,{frequency:1,amplitude:2,offset:2.5}),c('resistor','R1',505,155,{ohms:1000}),c('cap-elec','C1',680,320,{uf:1000}),c('scope','OSC1',900,265)],high?[w('FG1:+','C1:+'),w('C1:−','R1:1'),w('R1:2','FG1:−',6),w('R1:1','OSC1:+',1),w('FG1:−','OSC1:−',6)]:[w('FG1:+','R1:1'),w('R1:2','C1:+'),w('C1:−','FG1:−',6),w('C1:+','OSC1:+',1),w('FG1:−','OSC1:−',6)],'', [' Monte o filtro e compare a curva de entrada à saída.','Altere R ou C.']);
PROJECTS.push(
p('rgb-traffic','Semáforo RGB programável','Iniciante','Alterne vermelho, verde e azul em sequência através de três GPIO e resistências.',[c('uno','U1',70,180),c('resistor','R1',500,155,{ohms:330}),c('resistor','R2',500,250,{ohms:330}),c('resistor','R3',500,345,{ohms:330}),c('rgb','RGB1',810,235)],[w('U1:D9','R1:1'),w('U1:D10','R2:1',3),w('U1:D11','R3:1',1),w('R1:2','RGB1:R'),w('R2:2','RGB1:G',3),w('R3:2','RGB1:B',1),w('RGB1:K','U1:GND',6)],rgbCode,['Controle os três canais separadamente.','Utilize uma resistência por canal.']),
p('music-scale','Piano · escala musical Arduino','Iniciante','Produza sete notas distintas com tone() e intervalos de silêncio com noTone().',audioItems(),audioWires,toneCode,['Escreva frequências de Dó a Si.','Ligue o buzzer no modo passivo.']),
p('siren','Sirene de emergência','Intermédio','Alterne dois tons audíveis e faça uma pausa periódica.',audioItems(),audioWires,sketch(['pinMode(8, OUTPUT)'],['tone(8, 650)','delay(500)','tone(8, 1050)','delay(500)','noTone(8)','delay(200)']),['Alterne entre 650 e 1050 Hz.','Introduza uma pausa sonora.']),
p('sound-generator','Gerador sonoro de bancada','Iniciante','Ajuste frequência e forma de onda do gerador e ouça um altifalante virtual.',[c('generator','FG1',90,180,{frequency:440,amplitude:2,offset:0}),c('speaker','SP1',690,230),c('scope','OSC1',915,100)],[w('FG1:+','SP1:+',1),w('FG1:−','SP1:−',6),w('SP1:+','OSC1:+',1),w('SP1:−','OSC1:−',6)],'', ['Selecione uma frequência audível.','Compare onda quadrada e senoidal.']),
p('rc-charge','Carga e descarga RC','Iniciante','Carregue um condensador de 1000 µF através de 1 kΩ e observe a constante de tempo.',[c('supply','PS1',70,170,{volts:5}),c('switch','S1',390,130,{closed:true}),c('resistor','R1',525,180,{ohms:1000}),c('cap-elec','C1',755,310,{uf:1000}),c('resistor','R2',550,450,{ohms:10000}),c('scope','OSC1',915,290)],[w('PS1:+','S1:1'),w('S1:2','R1:1'),w('R1:2','C1:+'),w('C1:−','PS1:−',6),w('R2:1','C1:+'),w('R2:2','C1:−',6),w('C1:+','OSC1:+',1),w('C1:−','OSC1:−',6)],'', ['Feche o interruptor e observe a carga.','Abra para descarregar através de R2.']),
p('timer-555','NE555 · temporizador astável','Avançado','Oscilador comportamental NE555 com rede RC de frequência baixa.',[c('supply','PS1',75,180,{volts:5}),c('ne555','U1',500,260),c('resistor','R1',370,130,{ohms:10000}),c('resistor','R2',610,125,{ohms:10000}),c('cap-elec','C1',750,350,{uf:47}),c('resistor','R3',805,180,{ohms:330}),c('led','LED1',1020,230)],[w('PS1:+','U1:VCC'),w('PS1:+','U1:RESET'),w('PS1:−','U1:GND',6),w('PS1:+','R1:1'),w('R1:2','U1:DIS'),w('U1:DIS','R2:1'),w('R2:2','C1:+'),w('C1:+','U1:TRIG'),w('C1:+','U1:THR'),w('C1:−','PS1:−',6),w('U1:OUT','R3:1'),w('R3:2','LED1:A'),w('LED1:K','PS1:−',6)],'', ['Ligue TRIG e THR ao condensador.','Observe a alternância entre carga e descarga.']),
p('audio-amplifier','Amplificador de áudio virtual','Avançado','Explore ganho e saturação do amplificador diferencial comportamental.',[c('generator','FG1',80,120,{frequency:440,amplitude:.15,offset:.2}),c('supply','PS1',80,380,{volts:5}),c('opamp','U1',540,240,{gain:10}),c('speaker','SP1',850,240),c('scope','OSC1',950,405)],[w('FG1:+','U1:IN+'),w('FG1:−','U1:IN−',6),w('FG1:−','PS1:−',6),w('PS1:+','U1:V+'),w('PS1:−','U1:V−',6),w('U1:OUT','SP1:+',1),w('SP1:−','U1:V−',6),w('SP1:+','OSC1:+',1),w('SP1:−','OSC1:−',6)],'', ['Ajuste o ganho e compare a tensão de entrada e saída.','Ouça o sinal quando executa a simulação.']),
rc('rc-lowpass','Filtro RC passa-baixo'),rc('rc-highpass','Filtro RC passa-alto',true),
p('sensor-alarm','Alarme sonoro por sensor de luz','Intermédio','Use o ADC e um buzzer ativo para detetar uma variação de iluminação.',[c('uno','U1',70,200),c('ldr','LDR1',500,115,{light:100}),c('resistor','R1',500,360,{ohms:10000}),c('buzzer','SP1',850,235,{activeBuzzer:true})],[w('U1:5V','LDR1:1'),w('LDR1:2','U1:A0',2),w('LDR1:2','R1:1',2),w('R1:2','U1:GND',6),w('U1:D8','SP1:+',1),w('SP1:−','U1:GND',6)],sketch(['pinMode(8, OUTPUT)','Serial.begin(9600)'],['digitalWrite(8, analogRead(A0) > 512 ? HIGH : LOW)','Serial.println(analogRead(A0))','delay(200)']),['Varie a luz no inspetor para ligar/desligar o alarme.','Defina o limiar no código.'])
);

const parLCD=(type,cols,rows)=>p(type+'-demo','Arduino · LCD '+cols+'×'+rows+' paralelo','Intermédio','Programe um LCD normal sem I²C; ligue seis linhas de controlo/dados, contraste e alimentação.',[c('uno','U1',75,210),c(type,'LCD1',780,175),c('pot','P1',540,390,{position:15}),c('resistor','R1',535,130,{ohms:220})],[w('U1:5V','LCD1:VDD'),w('U1:GND','LCD1:VSS',6),w('U1:GND','LCD1:RW',6),w('U1:5V','P1:2'),w('U1:GND','P1:1',6),w('P1:W','LCD1:VO',3),w('U1:D12','LCD1:RS',1),w('U1:D11','LCD1:E',1),w('U1:D5','LCD1:D4',2),w('U1:D4','LCD1:D5',2),w('U1:D3','LCD1:D6',3),w('U1:D2','LCD1:D7',4),w('U1:5V','R1:1'),w('R1:2','LCD1:A'),w('U1:GND','LCD1:K',6)],'#include <LiquidCrystal.h>\nLiquidCrystal lcd(12, 11, 5, 4, 3, 2);\n'+sketch(['lcd.begin('+cols+', '+rows+')'],['lcd.clear()','lcd.setCursor(0, 0)','lcd.print("ONDJANGO SIM")','lcd.setCursor(0, 1)','lcd.print("LCD PARALELO")',...(rows===4?['lcd.setCursor(0, 2)','lcd.print("SEM I2C")','lcd.setCursor(0, 3)','lcd.print("MODO 4 BITS")']:[]),'delay(1500)']),['Ligue RS, E e D4–D7 (D0–D3 livres).','Ligue RW e VSS à massa, VDD à alimentação.','Regule VO e configure lcd.begin na IDE.']);
const pianoItems=[c('uno','U1',80,215),...Array.from({length:3},(_,i)=>c('push','S'+(i+1),510,90+i*140,{closed:i===0})),...Array.from({length:3},(_,i)=>c('resistor','R'+(i+1),655,110+i*140,{ohms:10000})),c('buzzer','SP1',925,290,{activeBuzzer:false})];
const pianoWires=[...audioWires,...Array.from({length:3},(_,i)=>[w('U1:5V','S'+(i+1)+':1'),w('S'+(i+1)+':2','U1:D'+(i+2),1),w('S'+(i+1)+':2','R'+(i+1)+':1',2),w('R'+(i+1)+':2','U1:GND',6)]).flat()];
PROJECTS.push(parLCD('lcd16-par',16,2),parLCD('lcd20-par',20,4),
p('piano-keys','Piano de três teclas','Intermédio','Selecione os interruptores para tocar Dó, Mi e Sol; solte todos para silenciar.',pianoItems,pianoWires,sketch(['pinMode(2, INPUT)','pinMode(3, INPUT)','pinMode(4, INPUT)','pinMode(8, OUTPUT)'],['if (digitalRead(2) == HIGH) tone(8, 262)','if (digitalRead(3) == HIGH) tone(8, 330)','if (digitalRead(4) == HIGH) tone(8, 392)','if (digitalRead(2) == LOW && digitalRead(3) == LOW && digitalRead(4) == LOW) noTone(8)','delay(100)']),['Use três entradas e um buzzer passivo.','Teste as três teclas separadamente.']),
p('smoke-alarm','Detetor de fumo · alarme simulado','Intermédio','Explore um sensor de gás virtual com saída analógica e buzzer ativo, sem calibração real.',[c('uno','U1',75,220),c('gas','G1',530,170,{sensorLevel:80}),c('buzzer','SP1',850,280,{activeBuzzer:true})],[w('U1:5V','G1:VCC'),w('U1:GND','G1:GND',6),w('G1:AO','U1:A0',2),w('U1:D8','SP1:+',1),w('SP1:−','U1:GND',6)],sketch(['pinMode(8, OUTPUT)','Serial.begin(9600)'],['digitalWrite(8, analogRead(A0) > 512 ? HIGH : LOW)','Serial.println(analogRead(A0))','delay(200)']),['Altere o nível virtual do sensor.','Verifique que o buzzer liga e desliga.'])
);

PROJECTS.push(
p('logic-and','Porta lógica AND · 74HC08','Iniciante','Duas entradas controlam uma saída lógica com LED, sem microcontrolador.',[c('supply','PS1',70,210,{volts:5}),c('switch','S1',380,140,{closed:true}),c('switch','S2',380,320,{closed:true}),c('resistor','R1',465,95,{ohms:10000}),c('resistor','R2',465,465,{ohms:10000}),c('74hc08','U1',690,230),c('resistor','R3',865,120,{ohms:330}),c('led','LED1',1050,230)],[w('PS1:+','U1:VCC'),w('PS1:−','U1:GND',6),w('PS1:+','S1:1'),w('PS1:+','S2:1'),w('S1:2','U1:A1'),w('S2:2','U1:B1'),w('S1:2','R1:1'),w('S2:2','R2:1'),w('R1:2','PS1:−',6),w('R2:2','PS1:−',6),w('U1:Y1','R3:1'),w('R3:2','LED1:A'),w('LED1:K','PS1:−',6)],'', ['Verifique a tabela verdade da porta AND.','O LED só acende com as duas entradas altas.']),
p('servo-position','Posicionamento de servomotor','Intermédio','Programe posições 0°, 90° e 180° usando a instrução educativa servoWrite.',[c('uno','U1',80,215),c('servo','M1',830,220),c('supply','PS1',450,390,{volts:5})],[w('U1:D9','M1:SIG',1),w('PS1:+','M1:VCC'),w('PS1:−','M1:GND',6),w('U1:GND','PS1:−',6)],sketch(['pinMode(9, OUTPUT)'],['servoWrite(9, 0)','delay(900)','servoWrite(9, 90)','delay(900)','servoWrite(9, 180)','delay(900)']),['Observe a rotação e a posição em graus.']),
p('pixel-ring','Anel LED · programação por pixel','Intermédio','Controle individualmente três LEDs do anel com comandos pixelWrite da IDE virtual.',[c('uno','U1',80,215),c('ring12','PX1',760,205),c('supply','PS1',430,390,{volts:5})],[w('U1:D6','PX1:DIN',1),w('PS1:+','PX1:VCC'),w('PS1:−','PX1:GND',6),w('U1:GND','PS1:−',6)],sketch(['pinMode(6, OUTPUT)'],['pixelWrite(6, 0, 255, 0, 0)','pixelWrite(6, 1, 0, 255, 0)','pixelWrite(6, 2, 0, 0, 255)','delay(700)','pixelWrite(6, 0, 0, 0, 0)','pixelWrite(6, 1, 0, 0, 0)','pixelWrite(6, 2, 0, 0, 0)','delay(700)']),['Altere o índice e valores RGB de cada pixel.']),
p('microbit-blink','micro:bit · GPIO e matriz','Iniciante','Exercite GPIO da placa virtual e saída de texto visual.',[c('microbit','U1',110,220),c('resistor','R1',550,180,{ohms:220}),c('led','LED1',780,250)],[w('U1:D0','R1:1'),w('R1:2','LED1:A'),w('U1:GND','LED1:K',6)],sketch(['pinMode(0, OUTPUT)'],['digitalWrite(0, HIGH)','display.println("ON")','delay(700)','digitalWrite(0, LOW)','display.println("OFF")','delay(700)']),['Controle D0 e acompanhe o estado virtual.']),
p('ultrasonic-distance','Sensor ultrassónico e distância','Intermédio','Configure a distância virtual e leia a duração de eco em microssegundos.',[c('uno','U1',80,220),c('ultra4','H1',780,240,{distance:60})],[w('U1:5V','H1:VCC'),w('U1:GND','H1:GND',6),w('U1:D6','H1:TRIG',1),w('U1:D7','H1:ECHO',2)],sketch(['pinMode(6, OUTPUT)','pinMode(7, INPUT)','Serial.begin(9600)'],['digitalWrite(6, HIGH)','Serial.println(pulseIn(7, HIGH))','delay(250)','digitalWrite(6, LOW)','delay(250)']),['Altere a distância simulada.','Leia o eco no monitor série.']),
p('hbridge-motor','Ponte H · inversão de motor','Avançado','Use comando digital de uma ponte H comportamental para trocar a polaridade da carga.',[c('uno','U1',80,170),c('l293d','U2',550,230),c('gear-motor','M1',880,240),c('supply','PS1',400,450,{volts:6})],[w('U1:5V','U2:VCC'),w('U1:5V','U2:EN1'),w('PS1:+','U2:VS'),w('PS1:−','U2:GND1',6),w('U1:GND','U2:GND1',6),w('U1:D9','U2:IN1'),w('U1:D10','U2:IN2',1),w('U2:OUT1','M1:+'),w('U2:OUT2','M1:−',1)],sketch(['pinMode(9, OUTPUT)','pinMode(10, OUTPUT)'],['digitalWrite(9, HIGH)','digitalWrite(10, LOW)','delay(1000)','digitalWrite(9, LOW)','digitalWrite(10, HIGH)','delay(1000)']),['Observe a inversão da tensão no motor.']),
p('decade-counter','CD4017 · contador de década','Avançado','Conte impulsos do Arduino e visualiza as primeiras saídas em LEDs.',[c('uno','U1',65,180),c('logic4017','U2',560,220),...Array.from({length:3},(_,i)=>c('resistor','R'+(i+1),820,100+i*135,{ohms:330})),...Array.from({length:3},(_,i)=>c('led','LED'+(i+1),1030,90+i*135))],[w('U1:5V','U2:VCC'),w('U1:GND','U2:GND',6),w('U2:EN','U1:GND',6),w('U2:RESET','U1:GND',6),w('U1:D8','U2:CLK',1),...Array.from({length:3},(_,i)=>[w('U2:Q'+i,'R'+(i+1)+':1'),w('R'+(i+1)+':2','LED'+(i+1)+':A'),w('LED'+(i+1)+':K','U1:GND',6)]).flat()],sketch(['pinMode(8, OUTPUT)'],['digitalWrite(8, HIGH)','delay(350)','digitalWrite(8, LOW)','delay(350)']),['Observe a sequência de contagem, incluindo as saídas sem LEDs.'])
);

PROJECTS.push(
p('scope-four','Osciloscópio · quatro sinais em simultâneo','Intermédio','Compare um sinal senoidal, um filtro RC, impulsos quadrados e uma tensão contínua nos quatro canais.',[
 c('generator','FG1',45,70,{frequency:40,amplitude:2,offset:0}),
 c('generator','FG2',45,330,{frequency:20,amplitude:1.6,offset:0,waveform:'square'}),
 c('resistor','R1',370,95,{ohms:2200}),c('cap-film','C1',460,190,{uf:4.7}),
 c('supply','PS1',370,420,{volts:3}),
 c('scope4','OSC1',700,160,{timebase:10,scale1:2,scale2:1,scale3:2,scale4:2,shift1:2.5,shift2:.5,shift3:-1.5,shift4:-3.5})
],[w('FG1:+','OSC1:CH1',2),w('FG1:+','R1:1',2),w('R1:2','C1:1',1),w('R1:2','OSC1:CH2',1),w('FG2:+','OSC1:CH3',4),w('PS1:+','OSC1:CH4',3),w('FG1:−','OSC1:GND',6),w('FG2:−','OSC1:GND',6),w('PS1:−','OSC1:GND',6),w('C1:2','OSC1:GND',6)],'',[
 'Ligue CH1 ao gerador senoidal, CH2 à saída do filtro, CH3 ao gerador quadrado e CH4 à fonte DC.',
 'Estude a atenuação do filtro RC. Ajuste V/div, ms/div e o trigger. Compare Vpp e frequência nos canais.']),
p('capacitor-comparison','Condensadores · comparação de carga RC','Iniciante','Compare a carga de condensadores eletrolítico, tântalo, filme e polímero com resistências iguais.',[
 c('supply','PS1',35,220,{volts:5}),...['cap-elec','cap-tantalum','cap-film','cap-polymer'].flatMap((t,i)=>[c('resistor','R'+(i+1),325,65+i*135,{ohms:10000}),c(t,'C'+(i+1),500,70+i*135,{uf:[100,10,4.7,220][i]})]),
 c('scope4','OSC1',720,165,{timebase:500,scale1:2,scale2:2,scale3:2,scale4:2,shift1:1.5,shift2:0,shift3:-1.5,shift4:-3})
 ],[w('PS1:−','OSC1:GND',6),...['+','+','1','+'].flatMap((pin,i)=>[w('PS1:+','R'+(i+1)+':1'),w('R'+(i+1)+':2','C'+(i+1)+':'+pin,i+1),w('R'+(i+1)+':2','OSC1:CH'+(i+1),i+1),w('C'+(i+1)+':'+(pin==='+'?'−':'2'),'OSC1:GND',6)])],'',[
 'Inicie a simulação e observe a carga dos quatro condensadores.',
 'Altere os valores de capacitância e ESR no inspetor. Compare a constante de tempo RC.'])
);

PROJECTS.push(...createNivel11Projects());
export function projectCircuit(id,mode='demo'){const a=PROJECTS.find(x=>x.id===id);if(!a)throw Error('Projeto desconhecido.');const items=clone(a.items);const layout={iot:{ESP1:[80,100],LCD1:[420,80],K1:[930,100],PS1:[100,420],R1:[640,440],LED1:[930,420]},relay:{ESP1:[100,110],K1:[500,120],PS1:[100,405],R1:[850,140],LED1:[925,360]},'lcd-i2c':{ESP1:[100,160],LCD1:[700,120],PS1:[380,390]},led:{PS1:[170,220],R1:[560,180],LED1:[790,270]},button:{PS1:[100,240],S1:[465,180],R1:[645,180],LED1:[830,300]},divider:{PS1:[130,250],R1:[580,170],R2:[580,400]},pot:{PS1:[150,220],P1:[600,260]},ldr:{PS1:[130,250],LDR1:[575,160],R1:[550,400]},blink:{U1:[130,210],R1:[595,170],LED1:[820,270]},pwm:{U1:[130,210],R1:[595,170],LED1:[820,270]},oled:{ESP1:[475,240]},board:{PS1:[80,220],BB1:[490,210],R1:[940,110],LED1:[990,420]},'gpio-input':{U1:[80,190],S1:[510,130],R1:[750,130],R2:[510,440],LED1:[800,410]},adc:{U1:[80,190],P1:[510,120],R1:[600,440],LED1:[840,400]}}[id];if(layout)for(const c of items)if(layout[c.id])[c.x,c.y]=layout[c.id];if(mode==='practice'&&id==='bench-uno'){items.find(x=>x.id==='R1').x=930;items.find(x=>x.id==='R1').y=180;items.find(x=>x.id==='LED1').x=930;items.find(x=>x.id==='LED1').y=300;}return {...empty(a.title),project:a.id,mode,components:items,wires:mode==='practice'?[]:clone(a.wires),code:mode==='practice'?empty().code:a.code||empty().code};}
export function completion(circuit){const p=PROJECTS.find(x=>x.id===circuit.project);if(!p)return null;const sig=w=>[w.a,w.b].sort().join('|');const actual=new Set(circuit.wires.map(sig));const matched=p.wires.filter(w=>actual.has(sig(w))).length;return {matched,total:p.wires.length,objectives:p.objectives,program:!!p.code,codeEdited:circuit.code!==empty().code};}

// ONDJANGO ADDON: scope-rc-control
PROJECTS.push({
  "id": "scope-rc-control",
  "title": "Arduino · Filtros RC e comparação em 4 canais",
  "level": "Avançado",
  "description": "Diagnostique a cadeia de condicionamento de sinal: entrada digital, filtro passa-baixo, filtro passa-alto e regeneração do sinal por comparador; programe o Arduino e use o osciloscópio.",
  "items": [
    {
      "id": "U1",
      "type": "uno",
      "x": 35,
      "y": 220,
      "angle": 0,
      "props": {}
    },
    {
      "id": "R1",
      "type": "resistor",
      "x": 360,
      "y": 75,
      "angle": 0,
      "props": {
        "ohms": 2200
      }
    },
    {
      "id": "C1",
      "type": "cap-elec",
      "x": 500,
      "y": 103,
      "angle": 0,
      "props": {
        "uf": 100,
        "esr": 0.2,
        "ratedV": 25
      }
    },
    {
      "id": "C2",
      "type": "cap-film",
      "x": 380,
      "y": 290,
      "angle": 0,
      "props": {
        "uf": 4.7,
        "esr": 0.05,
        "ratedV": 63
      }
    },
    {
      "id": "R2",
      "type": "resistor",
      "x": 495,
      "y": 320,
      "angle": 0,
      "props": {
        "ohms": 47000
      }
    },
    {
      "id": "P1",
      "type": "pot",
      "x": 370,
      "y": 480,
      "angle": 0,
      "props": {
        "ohms": 10000,
        "position": 50
      }
    },
    {
      "id": "U2",
      "type": "opamp",
      "x": 610,
      "y": 410,
      "angle": 0,
      "props": {
        "gain": 100
      }
    },
    {
      "id": "R3",
      "type": "resistor",
      "x": 805,
      "y": 475,
      "angle": 0,
      "props": {
        "ohms": 330
      }
    },
    {
      "id": "LED1",
      "type": "led",
      "x": 985,
      "y": 510,
      "angle": 0,
      "props": {
        "vf": 1.9,
        "color": "green"
      }
    },
    {
      "id": "OSC1",
      "type": "scope4",
      "x": 715,
      "y": 100,
      "angle": 0,
      "props": {
        "timebase": 300,
        "trigger": 1,
        "triggerLevel": 2.5,
        "falling": false,
        "show1": true,
        "scale1": 5,
        "shift1": 2.2,
        "ac1": false,
        "show2": true,
        "scale2": 5,
        "shift2": 0.4,
        "ac2": false,
        "show3": true,
        "scale3": 5,
        "shift3": -1.3,
        "ac3": false,
        "show4": true,
        "scale4": 5,
        "shift4": -3.5,
        "ac4": false
      }
    }
  ],
  "wires": [
    {
      "a": "U1:D8",
      "b": "R1:1",
      "color": "#f2ca63"
    },
    {
      "a": "U1:D8",
      "b": "OSC1:CH1",
      "color": "#f2ca63"
    },
    {
      "a": "U1:D8",
      "b": "C2:1",
      "color": "#f2ca63"
    },
    {
      "a": "R1:2",
      "b": "C1:+",
      "color": "#599df8"
    },
    {
      "a": "C1:−",
      "b": "U1:GND",
      "color": "#242c32"
    },
    {
      "a": "R1:2",
      "b": "OSC1:CH2",
      "color": "#599df8"
    },
    {
      "a": "R1:2",
      "b": "U2:IN+",
      "color": "#599df8"
    },
    {
      "a": "C2:2",
      "b": "R2:1",
      "color": "#b898fa"
    },
    {
      "a": "C2:2",
      "b": "OSC1:CH3",
      "color": "#b898fa"
    },
    {
      "a": "R2:2",
      "b": "U1:GND",
      "color": "#242c32"
    },
    {
      "a": "U1:5V",
      "b": "U2:V+",
      "color": "#ef696b"
    },
    {
      "a": "U1:GND",
      "b": "U2:V−",
      "color": "#242c32"
    },
    {
      "a": "U1:5V",
      "b": "P1:2",
      "color": "#ef696b"
    },
    {
      "a": "U1:GND",
      "b": "P1:1",
      "color": "#242c32"
    },
    {
      "a": "P1:W",
      "b": "U2:IN−",
      "color": "#f0853c"
    },
    {
      "a": "U2:OUT",
      "b": "OSC1:CH4",
      "color": "#57d7a1"
    },
    {
      "a": "U2:OUT",
      "b": "R3:1",
      "color": "#57d7a1"
    },
    {
      "a": "R3:2",
      "b": "LED1:A",
      "color": "#57d7a1"
    },
    {
      "a": "LED1:K",
      "b": "U1:GND",
      "color": "#242c32"
    },
    {
      "a": "U1:GND",
      "b": "OSC1:GND",
      "color": "#242c32"
    }
  ],
  "code": "void setup() {\n  pinMode(8, OUTPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  digitalWrite(8, HIGH);\n  Serial.println(\"Entrada HIGH\");\n  delay(500);\n  digitalWrite(8, LOW);\n  Serial.println(\"Entrada LOW\");\n  delay(500);\n}\n",
  "objectives": [
    "Programe D8 para gerar uma onda quadrada de 1 Hz (500 ms HIGH e 500 ms LOW).",
    "Observe CH1: entrada digital; CH2: carga/descarga RC; CH3: flancos positivos e negativos; CH4: saída do comparador.",
    "Ajuste a base de tempo para 300 ms/div, o trigger CH1 a 2,5 V e compare as quatro formas de onda.",
    "Altere C1 e o cursor do potenciómetro P1; compare os tempos de resposta e o estado do LED."
  ]
});


// ONDJANGO FILTER LAB V1
import {FILTERS as BODE_MODELS,defaults as bodeDefaults,characteristic as bodeCharacteristic,benchCircuit as bodeBench} from './filters.js';
for(const filter of BODE_MODELS){
 const id='bode-'+filter.id;
 if(PROJECTS.some(p=>p.id===id))continue;
 const params=bodeDefaults(filter.id),ch=bodeCharacteristic(filter.id,params),circuit=bodeBench(filter.id,params,ch.fc||ch.f0);
 PROJECTS.push({id,title:'Bode · '+filter.name,level:filter.group==='1.ª ordem'?'Intermédio':'Avançado',description:filter.description+' Abra Filtros e Bode > Analisar bancada para calcular as curvas da montagem.',items:circuit.components,wires:circuit.wires,code:'',objectives:['Identifique Vin no CH1 e Vout no CH2.','Submeta a montagem à análise de frequência na aba Filtros e Bode.','Varie os valores e interprete o ganho, frequência característica e fase.']});
}
