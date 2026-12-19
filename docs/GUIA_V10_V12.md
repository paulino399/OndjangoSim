# Guia IndustrialLab — V1.0, V1.1 e V1.2

As três fases estão consolidadas numa única aplicação V1.2.0. O módulo PLC existente continua a comandar o processo, juntamente com as novas fontes de entrada. O ciclo lê a imagem de sensores/entradas, executa o PLC, atualiza os equipamentos, rede e histórico. A leitura de sensores de processo e comunicação reflete o estado do scan anterior.

## V1.0 — Fábrica virtual Three.js

- Crie **Célula de produção 3D** ou **Fábrica integrada 3D + PLC + SCADA** na página de exemplos.
- Abra **Fábrica 3D**. No exemplo de produção, as peças atravessam o transportador e são detetadas pelo sensor. Acione Marcha pelo botão virtual (na tabela) e execute. No exemplo integrado use também HMI.
- Configure a largura e profundidade do piso, entre 4–50 m. Ative a fábrica. Adicione e posicione qualquer dos dez tipos: transportador, peça, sensor, empurrador, barreira, alimentador, recolha, motor, sinalizador e botão.
- Arraste o fundo para orbitar. A roda do rato altera o zoom; use Vista superior e Rodar. Clique numa máquina para ver as propriedades. Ative **Arrastar máquinas**, arraste uma máquina sobre o piso (modo Three.js), solte para guardar a nova posição. Também pode configurar X/Z numericamente, dimensão e rotação ortogonal. O modo arrasto pausa a simulação.
- Atribua Q ou AQ a atuadores, I a sensores e botões. Sem endereço, use a ativação manual nas propriedades de atuadores. AQ regula velocidade do transportador/empurrador na escala 0–100%. O alimentador gera caixas com a cadência indicada e espaço disponível; a recolha remove as caixas.
- Coloque uma barreira na trajetória de uma peça. O modelo impede que a caixa a atravesse e apresenta colisões do último ciclo. Os contadores de produção e colisões são de sessão.
- A física é um modelo horizontal determinístico (AABB, subpassos de até 20 ms), não dinâmica volumétrica real. As peças são renderizadas em altura sobre transportadores. WebGL Three.js é a vista principal; se WebGL não funcionar, a vista isométrica interativa permite selecionar equipamentos e editar coordenadas, mas não orbitar/arrastar 3D.

## V1.1 — Redes e comunicação

### Rede virtual
- Crie **Laboratório de redes**. Configure IP do PLC e prefixo CIDR (1–32). Cada dispositivo Ethernet tem IP distinto; unidade RTU é distinta no mesmo barramento.
- Adicione Modbus TCP, Modbus RTU, MQTT, OPC UA ou Ethernet TCP/IP. Preencha endereço de registo base 0 e função de leitura, barramento RTU, tópico MQTT ou NodeId OPC UA conforme protocolo.
- **Entrada PLC a partir do nó**: o valor remoto virtual é transmitido para I/AI. **Telemetria PLC → nó**: a imagem da variável PLC é publicada/representada no transporte virtual, sem escrever dispositivos reais.
- Configure latência e timeout (RTU acrescenta tempo estimado de transmissão conforme baudrate); clique Executar, o diagnóstico apresenta TX, RX, erros, RTT e valores. Desligue um dispositivo ou altere o seu IP para fora da sub-rede, ou defina latência superior ao timeout. Observe falha após o prazo. Entradas de rede regressam a 0/falso após erro no modelo didático.
- O monitor mostra MBAP para Modbus TCP, quadro CRC16 para Modbus RTU e PUBLISH QoS 0 para MQTT. OPC UA e TCP/IP apresentam pedidos/respostas abstratos. Exporte o CSV da janela de tráfego (até 120 eventos).

### Comunicação real experimental
O gateway é independente da simulação virtual: lê um destino de laboratório previamente configurado, mostra a leitura ao operador, não liga automaticamente o valor ao PLC e não escreve hardware. Veja GATEWAY.md para etapas, parâmetros e limites.

## V1.2 — HMI/SCADA

- Crie **Estação HMI / SCADA** ou o projeto integrado.
- Em modo edição, adicione botão de pulso, interruptor, LED, valor numérico, medidor, tendência, setpoint ou texto. Arraste pelo cabeçalho; selecione o elemento (⋯) para editar posição, tamanho, etiqueta, endereço, unidade e intervalo. Guarde. Use Desfazer/Refazer para corrigir o layout. Em ecrãs pequenos, o sinótico dispõe de deslocamento horizontal.
- Entre em operação para ativar os comandos. Marcha é um pulso I0.0, paragem I0.1, AI0 é o setpoint e AQ0 a velocidade comandada. Os botões HMI só alteram entradas virtuais não mapeadas a outra fonte. Um pulso é consumido por um scan; com PLC parado o comando executa um ciclo. A marcha é retida pelo programa ST de exemplo.
- Defina 90 no setpoint. O alarme AI0 > 80 entra em estado ativo; reconheça-o. Aplique receita Produção lenta, confirme retorno normal. Crie novo alarme com comparação numérica e prioridade.
- Crie receitas com uma entrada por linha (AI0=50, I0.0=1). A aplicação verifica todos os parâmetros antes de alterar o estado; não permite comandos diretos Q/AQ nem origens duplicadas. Exporte o histórico CSV, alarmes CSV e relatório HTML.
- Tendências amostram a imagem PLC a cada 100 ms simulados ou mais, até 600 amostras (as 120 mais recentes desenhadas). Histórico de alarmes mantém 400 eventos. As receitas e configuração do painel são guardadas no projeto; dados de execução permanecem em memória. Exporte antes de STOP/reset, troca de projeto ou atualização do navegador.
