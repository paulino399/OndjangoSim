# IndustrialLab V1.5 — Linha de enchimento e Ladder em tempo real

## Abrir e experimentar
1. Execute npm install e npm run dev; abra http://localhost:5173.
2. No painel inicial, clique **Simular linha de enchimento**. Também pode escolher Academia prática > Linha de enchimento de garrafas.
3. Na demonstração, clique START. A garrafa inicial já está sob o bico de enchimento. Observe a linha, o volume e o TON na área Ladder.
4. Durante o enchimento, o motor está parado e a válvula aberta. Após o tempo nominal, a válvula fecha e o transportador avança até que a próxima garrafa seja detetada.
5. O quadro de monitorização distingue os comandos PLC e o acionamento virtual. Pausar congela a execução; não equivale a STOP. Ciclo avança o scan. Reiniciar cria um novo estado de simulação.
6. Utilize as opções de câmera, arraste a vista 3D e faça zoom; o botão ⛶ abre a estação em ecrã inteiro. Em janelas pequenas, pode deslocar a área Ladder horizontalmente para ler redes longas. Sem WebGL, a estação apresenta uma vista 2D funcional alternativa.

## Endereços FL-301

| Sinal | Endereço | Semântica |
|---|---|---|
| S1 marcha | I0.0 | Impulso |
| S2 paragem | I0.1 | 1 saudável |
| SR1 segurança virtual | I0.2 | 1 rearmado |
| FR1 proteção motor | I0.3 | 1 saudável |
| B1 presença de garrafa | I0.4 | 1 na zona do bico |
| S3 rearme | I0.5 | Impulso |
| Memória marcha | M0.0 | 1 sistema habilitado |
| T1 | T1 | Saída Q do TON de 3 s |
| KM1 motor | Q0.0 | 1 ordem de marcha |
| YV1 válvula | Q0.1 | 1 ordem de enchimento |
| H2 falha | Q0.2 | 1 indicação |

O endereço B1 é I0.4 para preservar a convenção dos outros laboratórios (I0.1 é o circuito de STOP).

## Programação e testes
A demonstração contém cinco redes Ladder. A primeira retém M0.0 com os permissivos de marcha, a segunda executa TON quando há garrafa, a terceira comanda a válvula antes de T1 ficar verdadeiro, a quarta permite a esteira sem garrafa ou após T1, e a quinta indica proteção. A lógica de contactos é avaliada efetivamente no motor PLC. Os segmentos verdes mostram a continuidade no último scan; a indicação âmbar do temporizador representa o ET real e o seu progresso até PT.

Escolha Programação para modificar contactos, bobinas, blocos e parâmetros. No editor, rede Tempo de enchimento, altere o preset (ms); o ciclo físico seguirá a nova lógica. Um tempo insuficiente irá produzir garrafas rejeitadas. A aplicação classifica volume relativo >=95% como conforme, para tolerar a quantização de 100 ms. Não é uma calibração de máquina real. A estação de referência usa LD porque o subconjunto ST existente não fornece uma instrução TON nativa.

No catálogo, Programar máquina cria um programa vazio; Diagnosticar avaria ativa uma falha inicial. A solução de referência pode ser restaurada mediante confirmação. Os ensaios incluem marcha, enchimento temporizado, avanço, reposição, STOP, emergência, rearme e produção contínua; o CSV regista o resultado.

## Compatibilidade e limites
Os laboratórios CV-101 e RB-201 também usam a nova vista integrada; o HMI PS-101 e os módulos anteriores continuam disponíveis. FL-301 tem uma cena 3D dedicada; não fornece CAD editável, nem simulação física de líquidos. O quadro virtual permite diagnóstico funcional, não utilização elétrica real. Os ensaios são didáticos e não certificam segurança de máquinas ou instalações.
