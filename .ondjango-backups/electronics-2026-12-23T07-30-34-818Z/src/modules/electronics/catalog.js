export const CATALOG = [
  {
    "id": "esp8266",
    "name": "NodeMCU ESP8266",
    "category": "Microcontroladores",
    "image": "esp8266.webp",
    "visual": "Fotografia fornecida",
    "model": "mcu",
    "pins": [
      "3V3",
      "GND",
      "D1",
      "D2",
      "D5",
      "D6",
      "D7",
      "D8",
      "A0"
    ],
    "defaults": {},
    "description": "Placa Wi-Fi. Modelo educativo de GPIO digital, PWM e entrada analógica."
  },
  {
    "id": "esp-oled",
    "name": "ESP8266 com OLED",
    "category": "Microcontroladores",
    "image": "esp-oled.webp",
    "visual": "Fotografia fornecida",
    "model": "mcu",
    "pins": [
      "3V3",
      "GND",
      "D1",
      "D2",
      "D5",
      "D6",
      "D7",
      "D8",
      "A0"
    ],
    "defaults": {},
    "description": "Placa com ecrã OLED integrado. O texto é atualizado pela IDE simulada."
  },
  {
    "id": "lcd",
    "name": "LCD 20×4 + I²C",
    "category": "Displays",
    "image": "lcd.webp",
    "visual": "Fotografia fornecida",
    "model": "display",
    "pins": [
      "VCC",
      "GND",
      "SDA",
      "SCL"
    ],
    "defaults": {},
    "description": "Módulo de caracteres com interface I²C virtual. O ecrã apresenta o texto enviado pela IDE."
  },
  {
    "id": "relay",
    "name": "Módulo relé 5 V",
    "category": "Atuadores",
    "image": "relay.webp",
    "visual": "Fotografia fornecida",
    "model": "relay",
    "pins": [
      "VCC",
      "GND",
      "IN",
      "COM",
      "NO",
      "NC"
    ],
    "defaults": {},
    "description": "Modelo virtual de relé de entrada ativa em nível alto, contactos isolados ideais."
  },
  {
    "id": "resistor",
    "name": "Resistência",
    "category": "Passivos",
    "image": "resistor.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "resistor",
    "pins": [
      "1",
      "2"
    ],
    "defaults": {
      "ohms": 220
    },
    "description": "Resistência configurável; Lei de Ohm."
  },
  {
    "id": "cap-cer",
    "name": "Condensador cerâmico",
    "category": "Passivos",
    "image": "cap-cer.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Condensador cerâmico. Referência visual para estudo."
  },
  {
    "id": "cap-elec",
    "name": "Condensador eletrolítico",
    "category": "Passivos",
    "image": "cap-elec.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Condensador eletrolítico. Referência visual para estudo."
  },
  {
    "id": "diode",
    "name": "Díodo",
    "category": "Passivos",
    "image": "diode.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "diode",
    "pins": [
      "A",
      "K"
    ],
    "defaults": {
      "vf": 0.7
    },
    "description": "Aproximação de díodo em condução direta."
  },
  {
    "id": "zener",
    "name": "Díodo Zener",
    "category": "Passivos",
    "image": "zener.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Díodo Zener. Referência visual para estudo."
  },
  {
    "id": "inductor",
    "name": "Indutor",
    "category": "Passivos",
    "image": "inductor.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Indutor. Referência visual para estudo."
  },
  {
    "id": "push",
    "name": "Botão de pressão",
    "category": "Passivos",
    "image": "push.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "switch",
    "pins": [
      "1",
      "2"
    ],
    "defaults": {
      "closed": false
    },
    "description": "Contacto ideal normalmente aberto; altere o estado no inspetor."
  },
  {
    "id": "pot",
    "name": "Potenciómetro",
    "category": "Passivos",
    "image": "pot.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "pot",
    "pins": [
      "1",
      "W",
      "2"
    ],
    "defaults": {
      "ohms": 10000,
      "position": 50
    },
    "description": "Divisor resistivo com posição ajustável de 0 a 100%."
  },
  {
    "id": "switch",
    "name": "Interruptor",
    "category": "Passivos",
    "image": "switch.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "switch",
    "pins": [
      "1",
      "2"
    ],
    "defaults": {
      "closed": true
    },
    "description": "Contacto ideal configurável."
  },
  {
    "id": "ldr",
    "name": "Fotoresistência LDR",
    "category": "Sensores",
    "image": "ldr.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "ldr",
    "pins": [
      "1",
      "2"
    ],
    "defaults": {
      "light": 50
    },
    "description": "A resistência diminui à medida que a iluminação virtual aumenta."
  },
  {
    "id": "photodiode",
    "name": "Fotodíodo",
    "category": "Sensores",
    "image": "photodiode.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Fotodíodo. Referência visual para estudo."
  },
  {
    "id": "phototrans",
    "name": "Fototransístor",
    "category": "Sensores",
    "image": "phototrans.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Fototransístor. Referência visual para estudo."
  },
  {
    "id": "flex",
    "name": "Sensor de flexão",
    "category": "Sensores",
    "image": "flex.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor de flexão. Referência visual para estudo."
  },
  {
    "id": "force",
    "name": "Sensor de força",
    "category": "Sensores",
    "image": "force.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor de força. Referência visual para estudo."
  },
  {
    "id": "hall",
    "name": "Sensor magnético",
    "category": "Sensores",
    "image": "hall.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor magnético. Referência visual para estudo."
  },
  {
    "id": "ultra3",
    "name": "Sensor ultrassónico (3 pinos)",
    "category": "Sensores",
    "image": "ultra3.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor ultrassónico (3 pinos). Referência visual para estudo."
  },
  {
    "id": "ultra4",
    "name": "Sensor ultrassónico (4 pinos)",
    "category": "Sensores",
    "image": "ultra4.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor ultrassónico (4 pinos). Referência visual para estudo."
  },
  {
    "id": "pir",
    "name": "Sensor PIR",
    "category": "Sensores",
    "image": "pir.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor PIR. Referência visual para estudo."
  },
  {
    "id": "soil",
    "name": "Sensor de humidade do solo",
    "category": "Sensores",
    "image": "soil.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor de humidade do solo. Referência visual para estudo."
  },
  {
    "id": "vibration",
    "name": "Sensor de vibração",
    "category": "Sensores",
    "image": "vibration.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor de vibração. Referência visual para estudo."
  },
  {
    "id": "tmp",
    "name": "Sensor de temperatura TMP",
    "category": "Sensores",
    "image": "tmp.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor de temperatura TMP. Referência visual para estudo."
  },
  {
    "id": "gas",
    "name": "Sensor de gás",
    "category": "Sensores",
    "image": "gas.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor de gás. Referência visual para estudo."
  },
  {
    "id": "keypad",
    "name": "Teclado matricial",
    "category": "Sensores",
    "image": "keypad.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Teclado matricial. Referência visual para estudo."
  },
  {
    "id": "reflect",
    "name": "Sensor de reflexão",
    "category": "Sensores",
    "image": "reflect.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Sensor de reflexão. Referência visual para estudo."
  },
  {
    "id": "led",
    "name": "LED vermelho",
    "category": "Iluminação",
    "image": "led.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "led",
    "pins": [
      "A",
      "K"
    ],
    "defaults": {
      "vf": 1.9
    },
    "description": "Díodo luminoso. O brilho virtual varia com a corrente calculada."
  },
  {
    "id": "rgb",
    "name": "LED RGB",
    "category": "Iluminação",
    "image": "rgb.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "LED RGB. Referência visual para estudo."
  },
  {
    "id": "lamp",
    "name": "Lâmpada",
    "category": "Iluminação",
    "image": "lamp.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Lâmpada. Referência visual para estudo."
  },
  {
    "id": "neopixel",
    "name": "Módulo LED endereçável",
    "category": "Iluminação",
    "image": "neopixel.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Módulo LED endereçável. Referência visual para estudo."
  },
  {
    "id": "ring12",
    "name": "Anel LED 12",
    "category": "Iluminação",
    "image": "ring12.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Anel LED 12. Referência visual para estudo."
  },
  {
    "id": "ring16",
    "name": "Anel LED 16",
    "category": "Iluminação",
    "image": "ring16.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Anel LED 16. Referência visual para estudo."
  },
  {
    "id": "ring24",
    "name": "Anel LED 24",
    "category": "Iluminação",
    "image": "ring24.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Anel LED 24. Referência visual para estudo."
  },
  {
    "id": "strip",
    "name": "Fita LED",
    "category": "Iluminação",
    "image": "strip.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Fita LED. Referência visual para estudo."
  },
  {
    "id": "strip6",
    "name": "Fita LED 6",
    "category": "Iluminação",
    "image": "strip6.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Fita LED 6. Referência visual para estudo."
  },
  {
    "id": "strip8",
    "name": "Fita LED 8",
    "category": "Iluminação",
    "image": "strip8.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Fita LED 8. Referência visual para estudo."
  },
  {
    "id": "strip10",
    "name": "Fita LED 10",
    "category": "Iluminação",
    "image": "strip10.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Fita LED 10. Referência visual para estudo."
  },
  {
    "id": "strip12",
    "name": "Fita LED 12",
    "category": "Iluminação",
    "image": "strip12.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Fita LED 12. Referência visual para estudo."
  },
  {
    "id": "motor",
    "name": "Motor DC",
    "category": "Atuadores",
    "image": "motor.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "motor",
    "pins": [
      "+",
      "−"
    ],
    "defaults": {
      "ohms": 100
    },
    "description": "Carga resistiva equivalente; velocidade indicativa proporcional à tensão."
  },
  {
    "id": "speaker",
    "name": "Altifalante",
    "category": "Atuadores",
    "image": "speaker.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Altifalante. Referência visual para estudo."
  },
  {
    "id": "servo",
    "name": "Servomotor",
    "category": "Atuadores",
    "image": "servo.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Servomotor. Referência visual para estudo."
  },
  {
    "id": "gear-motor",
    "name": "Motor com redutor",
    "category": "Atuadores",
    "image": "gear-motor.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Motor com redutor. Referência visual para estudo."
  },
  {
    "id": "buzzer",
    "name": "Buzzer piezo",
    "category": "Atuadores",
    "image": "buzzer.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Buzzer piezo. Referência visual para estudo."
  },
  {
    "id": "ir-remote",
    "name": "Comando infravermelho",
    "category": "Atuadores",
    "image": "ir-remote.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Comando infravermelho. Referência visual para estudo."
  },
  {
    "id": "sevenseg",
    "name": "Display de 7 segmentos",
    "category": "Displays",
    "image": "sevenseg.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Display de 7 segmentos. Referência visual para estudo."
  },
  {
    "id": "battery",
    "name": "Pilha 9 V",
    "category": "Alimentação",
    "image": "battery.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "source",
    "pins": [
      "+",
      "−"
    ],
    "defaults": {
      "volts": 9
    },
    "description": "Fonte DC virtual com resistência interna."
  },
  {
    "id": "cell",
    "name": "Pilha 1,5 V",
    "category": "Alimentação",
    "image": "cell.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "source",
    "pins": [
      "+",
      "−"
    ],
    "defaults": {
      "volts": 1.5
    },
    "description": "Pilha 1,5 V. Referência visual para estudo."
  },
  {
    "id": "coin",
    "name": "Pilha botão",
    "category": "Alimentação",
    "image": "coin.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "source",
    "pins": [
      "+",
      "−"
    ],
    "defaults": {
      "volts": 3
    },
    "description": "Pilha botão. Referência visual para estudo."
  },
  {
    "id": "solar",
    "name": "Painel solar",
    "category": "Alimentação",
    "image": "solar.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "source",
    "pins": [
      "+",
      "−"
    ],
    "defaults": {
      "volts": 5
    },
    "description": "Fonte DC simplificada; não modela curva fotovoltaica."
  },
  {
    "id": "breadboard-full",
    "name": "Placa de ensaio grande",
    "category": "Bancadas",
    "image": "breadboard-full.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "board",
    "pins": [
      "A1",
      "B1",
      "C1",
      "A2",
      "B2",
      "C2",
      "+1",
      "+2",
      "−1",
      "−2"
    ],
    "defaults": {},
    "description": "Placa virtual: A1/B1/C1 e A2/B2/C2 agrupados; barramentos + e − independentes."
  },
  {
    "id": "breadboard",
    "name": "Placa de ensaio média",
    "category": "Bancadas",
    "image": "breadboard.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "board",
    "pins": [
      "A1",
      "B1",
      "C1",
      "A2",
      "B2",
      "C2",
      "+1",
      "+2",
      "−1",
      "−2"
    ],
    "defaults": {},
    "description": "Placa virtual: A1/B1/C1 e A2/B2/C2 agrupados; barramentos + e − independentes."
  },
  {
    "id": "breadboard-mini",
    "name": "Mini placa de ensaio",
    "category": "Bancadas",
    "image": "breadboard-mini.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "board",
    "pins": [
      "A1",
      "B1",
      "C1",
      "A2",
      "B2",
      "C2",
      "+1",
      "+2",
      "−1",
      "−2"
    ],
    "defaults": {},
    "description": "Placa virtual: A1/B1/C1 e A2/B2/C2 agrupados; barramentos + e − independentes."
  },
  {
    "id": "microbit",
    "name": "micro:bit",
    "category": "Microcontroladores",
    "image": "microbit.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "micro:bit. Referência visual para estudo."
  },
  {
    "id": "microbit-edge",
    "name": "micro:bit com expansão",
    "category": "Microcontroladores",
    "image": "microbit-edge.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "micro:bit com expansão. Referência visual para estudo."
  },
  {
    "id": "uno",
    "name": "Arduino UNO",
    "category": "Microcontroladores",
    "image": "uno.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "mcu",
    "pins": [
      "5V",
      "GND",
      "D2",
      "D3",
      "D5",
      "D6",
      "D9",
      "D10",
      "D11",
      "D13",
      "A0",
      "SDA",
      "SCL"
    ],
    "defaults": {},
    "description": "GPIO Arduino virtual, lógica 5 V; I²C lógico e entrada analógica."
  },
  {
    "id": "dmm",
    "name": "Multímetro",
    "category": "Bancadas",
    "image": "dmm.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Multímetro. Referência visual para estudo."
  },
  {
    "id": "supply",
    "name": "Fonte de laboratório DC",
    "category": "Alimentação",
    "image": "supply.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": "source",
    "pins": [
      "+",
      "−"
    ],
    "defaults": {
      "volts": 5
    },
    "description": "Fonte regulável de 0 a 12 V na bancada."
  },
  {
    "id": "generator",
    "name": "Gerador de funções",
    "category": "Bancadas",
    "image": "generator.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Gerador de funções. Referência visual para estudo."
  },
  {
    "id": "scope",
    "name": "Osciloscópio",
    "category": "Bancadas",
    "image": "scope.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Osciloscópio. Referência visual para estudo."
  },
  {
    "id": "ne555",
    "name": "NE555",
    "category": "Circuitos integrados",
    "image": "ne555.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "NE555. Referência visual para estudo."
  },
  {
    "id": "ne556",
    "name": "NE556",
    "category": "Circuitos integrados",
    "image": "ne556.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "NE556. Referência visual para estudo."
  },
  {
    "id": "opamp",
    "name": "Amplificador operacional",
    "category": "Circuitos integrados",
    "image": "opamp.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Amplificador operacional. Referência visual para estudo."
  },
  {
    "id": "npn",
    "name": "Transístor NPN",
    "category": "Circuitos integrados",
    "image": "npn.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Transístor NPN. Referência visual para estudo."
  },
  {
    "id": "pnp",
    "name": "Transístor PNP",
    "category": "Circuitos integrados",
    "image": "pnp.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Transístor PNP. Referência visual para estudo."
  },
  {
    "id": "nmos",
    "name": "MOSFET N",
    "category": "Circuitos integrados",
    "image": "nmos.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "MOSFET N. Referência visual para estudo."
  },
  {
    "id": "pmos",
    "name": "MOSFET P",
    "category": "Circuitos integrados",
    "image": "pmos.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "MOSFET P. Referência visual para estudo."
  },
  {
    "id": "nmos-power",
    "name": "MOSFET N de potência",
    "category": "Circuitos integrados",
    "image": "nmos-power.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "MOSFET N de potência. Referência visual para estudo."
  },
  {
    "id": "pmos-power",
    "name": "MOSFET P de potência",
    "category": "Circuitos integrados",
    "image": "pmos-power.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "MOSFET P de potência. Referência visual para estudo."
  },
  {
    "id": "tip120",
    "name": "Darlington TIP120",
    "category": "Circuitos integrados",
    "image": "tip120.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Darlington TIP120. Referência visual para estudo."
  },
  {
    "id": "relay-dp",
    "name": "Relé eletromecânico",
    "category": "Circuitos integrados",
    "image": "relay-dp.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Relé eletromecânico. Referência visual para estudo."
  },
  {
    "id": "relay-dp2",
    "name": "Relé compacto",
    "category": "Circuitos integrados",
    "image": "relay-dp2.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Relé compacto. Referência visual para estudo."
  },
  {
    "id": "reg5",
    "name": "Regulador 5 V",
    "category": "Circuitos integrados",
    "image": "reg5.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Regulador 5 V. Referência visual para estudo."
  },
  {
    "id": "reg33",
    "name": "Regulador 3,3 V",
    "category": "Circuitos integrados",
    "image": "reg33.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Regulador 3,3 V. Referência visual para estudo."
  },
  {
    "id": "l293d",
    "name": "Ponte H L293D",
    "category": "Circuitos integrados",
    "image": "l293d.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "Ponte H L293D. Referência visual para estudo."
  },
  {
    "id": "74hc00",
    "name": "74HC00",
    "category": "Circuitos integrados",
    "image": "74hc00.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC00. Referência visual para estudo."
  },
  {
    "id": "74hc02",
    "name": "74HC02",
    "category": "Circuitos integrados",
    "image": "74hc02.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC02. Referência visual para estudo."
  },
  {
    "id": "74hc08",
    "name": "74HC08",
    "category": "Circuitos integrados",
    "image": "74hc08.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC08. Referência visual para estudo."
  },
  {
    "id": "74hc32",
    "name": "74HC32",
    "category": "Circuitos integrados",
    "image": "74hc32.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC32. Referência visual para estudo."
  },
  {
    "id": "74hc86",
    "name": "74HC86",
    "category": "Circuitos integrados",
    "image": "74hc86.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC86. Referência visual para estudo."
  },
  {
    "id": "74hc04",
    "name": "74HC04",
    "category": "Circuitos integrados",
    "image": "74hc04.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC04. Referência visual para estudo."
  },
  {
    "id": "logic11",
    "name": "74HC11",
    "category": "Circuitos integrados",
    "image": "logic11.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC11. Referência visual para estudo."
  },
  {
    "id": "logic27",
    "name": "74HC27",
    "category": "Circuitos integrados",
    "image": "logic27.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC27. Referência visual para estudo."
  },
  {
    "id": "logic20",
    "name": "74HC20",
    "category": "Circuitos integrados",
    "image": "logic20.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC20. Referência visual para estudo."
  },
  {
    "id": "logic21",
    "name": "74HC21",
    "category": "Circuitos integrados",
    "image": "logic21.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC21. Referência visual para estudo."
  },
  {
    "id": "logic73",
    "name": "74HC73",
    "category": "Circuitos integrados",
    "image": "logic73.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC73. Referência visual para estudo."
  },
  {
    "id": "logic74",
    "name": "74HC74",
    "category": "Circuitos integrados",
    "image": "logic74.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC74. Referência visual para estudo."
  },
  {
    "id": "logic75",
    "name": "74HC75",
    "category": "Circuitos integrados",
    "image": "logic75.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC75. Referência visual para estudo."
  },
  {
    "id": "logic93",
    "name": "74HC93",
    "category": "Circuitos integrados",
    "image": "logic93.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC93. Referência visual para estudo."
  },
  {
    "id": "logic283",
    "name": "74HC283",
    "category": "Circuitos integrados",
    "image": "logic283.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC283. Referência visual para estudo."
  },
  {
    "id": "logic595",
    "name": "74HC595",
    "category": "Circuitos integrados",
    "image": "logic595.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "74HC595. Referência visual para estudo."
  },
  {
    "id": "logic4017",
    "name": "CD4017",
    "category": "Circuitos integrados",
    "image": "logic4017.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "CD4017. Referência visual para estudo."
  },
  {
    "id": "logic4511",
    "name": "CD4511",
    "category": "Circuitos integrados",
    "image": "logic4511.jpg",
    "visual": "Ilustração do catálogo fornecido",
    "model": null,
    "pins": [],
    "defaults": {},
    "description": "CD4511. Referência visual para estudo."
  }
];
export const byId = id => CATALOG.find(x=>x.id===id);
export const CATEGORIES = [...new Set(CATALOG.map(x=>x.category))];
