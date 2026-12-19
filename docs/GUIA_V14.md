# IndustrialLab V1.4 — Guia da Academia prática

## 1. Abrir o laboratório
Abra a aplicação local e selecione **Academia prática**. Existem dois cenários de comissionamento: CV-101 (transportador de caixas) e RB-201 (célula robotizada de paletização). O cartão PS-101 abre o sinótico HMI de pressurização já disponível na V1.3.

- **Programar máquina** cria um programa vazio, com endereços definidos. Escreva o PLC para satisfazer a missão.
- **Demonstração** começa com a solução de referência funcional. Observe o comportamento; pode editar o programa.
- **Diagnosticar avaria** inicia com uma avaria virtual e o programa de referência. Utilize o monitor e o multímetro.
- **Sessões guardadas** permite voltar ao projeto persistido localmente. Os estados instantâneos da simulação não são persistidos.

## 2. Operar e observar
Selecione Máquina. Execute a simulação. Use START, STOP, E-STOP e RESET no quadro de comando integrado. START é momentâneo; programa correto mantém marcha depois de libertado. STOP é uma paragem momentânea. O botão E-STOP alterna engate/libertação; depois de libertar, RESET rearma o permissivo virtual sem arrancar sozinho quando o programa é correto. Pause para inspecionar, Ciclo para avançar um scan e Reiniciar para reiniciar a simulação.
Escolha Planta 2D (câmera superior), Vista 3D (orbital), Ao nível do chão, zoom ou ecrã inteiro. Clique num equipamento para identificar a etiqueta. A edição detalhada da implantação abre o módulo Fábrica 3D.

## 3. Endereçamento virtual
| Endereço | Sinal | Estado |
|---|---|---|
| I0.0 | S1 Marcha | 1 no impulso |
| I0.1 | S2 Paragem NF | 1 saudável |
| I0.2 | SR1 Permissivo de segurança | 1 rearmado |
| I0.3 | FR1 Proteção térmica | 1 saudável |
| I0.4 | B1 Presença de caixa | 1 deteção |
| I0.5 | S3 Rearme | 1 no impulso |
| Q0.0 | KM1 Comando transportador | 1 ordem |
| Q0.1 | H1 Marcha (CV-101) / Y1 Autorização robô (RB-201) | 1 ordem |
| Q0.2 | H2 Falha | 1 indicação |

O monitor distingue estes valores da atuação física KM1. Os modelos usam permissivos virtuais e são exclusivamente didáticos.

## 4. Programar
Abra Programação. Edite o Ladder ou selecione ST, escreva o código e guarde. O botão Solução de referência carrega a solução, enquanto Limpar programa permite recomeçar. Consulte PLC.md para as construções suportadas. Não é necessário instalar um ambiente PLC externo. O motor de scan é partilhado com a restante aplicação.

## 5. Diagnosticar
Abra Quadro elétrico. O painel funcional mostra a alimentação, proteção, PLC, relé e contactor. Use o seletor de pontos e Medir tensão virtual para comparar os sinais de alimentação, STOP, segurança, proteção térmica, saída PLC, contactor e sensor. Analise a diferença entre ordem PLC e atuação física. Escolha a causa da avaria e confirme a reparação. Podem ser inseridas falhas virtuais no circuito STOP, proteção térmica, contactor e sensor de presença. A página guarda as medições da sessão.
O separador Esquema mostra a cadeia funcional de comando simplificada. Não se trata de um esquema de cablagem ou de segurança para execução em campo.

## 6. Validar e exportar
Abra Ensaios e relatório, execute os nove testes e reveja os resultados. Os ensaios executam uma cópia do programa atual com entradas controladas em simuladores isolados. Verificam repouso, arranque, retenção, paragem, ausência de rearranque, emergência, rearme, proteção e produção. Corrija a lógica e repita. A exportação CSV conserva os resultados do ensaio.

## 7. Limites
Os dois laboratórios são educativos, com modelos procedurais e cinemática demonstrativa. A vista 3D não é um projeto CAD industrial fotorealista, o instrumento não mede tensões reais e os ensaios não certificam segurança. A estação HMI PS-101 é um cenário separado. Não ligue o laboratório a máquinas reais. Os módulos prévios mantêm os limites documentados em LIMITES.md.
