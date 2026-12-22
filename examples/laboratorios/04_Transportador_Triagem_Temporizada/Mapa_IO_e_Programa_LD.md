# Transportador · Triagem temporizada (TR-604)

Separar caixas por altura com memória entre as estações e paragem da esteira durante o desvio.

## Sequência requerida
1. START e STOP com auto-retenção e permissivos.
2. PE1 deteta caixa, PE2 deteta altura; memorize grandes antes da estação PE3.
3. PE3 recebe uma caixa grande: pare a esteira e comande V1 durante 600 ms.
4. Aguarde a recolha; retire memória após confirmação da saída.
5. Pequenas seguem em frente; verificar contadores e paragem a meio do ciclo.

## Entradas
| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | PE3 · Caixa no expulsor |
| I1.0 | PE2 · Caixa grande |
| I1.1 | FC1 · Cilindro recolhido |
| I1.2 | FC2 · Cilindro estendido |
| I1.3 | B4 · Saída em frente confirmada |
| I1.4 | B5 · Saída lateral confirmada |
| I1.5 | Peça admitida no transportador |
| I1.6 | Alimentação autorizada |
| I1.7 | PE1 · Presença na medição |

## Saídas
| Endereço | Função |
|---|---|
| Q0.0 | KM1 · Transportador |
| Q0.1 | V1 · Expulsor pneumático |
| Q0.2 | H2 · Alarme de proteção |

## Memórias e temporizador
| Endereço | Função |
|---|---|
| M0.0 | Marcha memorizada |
| M0.1 | Memória de caixa grande |
| M0.2 | Ciclo de expulsão memorizado |
| T1 | TON · Impulso 600 ms |

## Programa de referência

**Rede 1 — Marcha e auto-retenção**

(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

**Rede 2 — Memorizar classificação até confirmação**

(M0.0 AND I1.7 AND I1.0 AND NOT I1.4 AND NOT I1.3) OR (M0.1 AND NOT I1.4 AND NOT I1.3) → COIL M0.1

**Rede 3 — Memorizar ciclo de expulsão**

(M0.0 AND I0.4 AND M0.1 AND NOT I1.4) OR (M0.2 AND NOT I1.4) → COIL M0.2

**Rede 4 — Temporizar o impulso de expulsão**

(M0.0 AND M0.2 AND Q0.1) OR (M0.0 AND M0.2 AND T1) → TON T1 (PT = 600 ms)

**Rede 5 — Expulsar com esteira parada**

(M0.0 AND M0.2 AND NOT T1 AND NOT I1.4) → COIL Q0.1

**Rede 6 — Transportar com expulsor recolhido**

(M0.0 AND NOT M0.2 AND I1.1 AND I1.5) OR (M0.0 AND NOT M0.2 AND I1.1 AND I1.6) → COIL Q0.0

**Rede 7 — Alarme proteção**

(NOT I0.2) OR (NOT I0.3) → COIL Q0.2

O temporizador observa a ordem Q0.1 do ciclo anterior, mantendo T1 até à confirmação. Em ciclos de 100 ms, a duração de comando medida é 600 ms. Depois da expulsão, a esteira continua parada até à confirmação da saída lateral e recolha do cilindro. Uma paragem elimina as ordens, mas conserva a classificação e o pedido de expulsão; a mola pode recolher o cilindro no modelo quando os permissivos são restabelecidos, e um novo START retoma a sequência. Um impulso demasiado curto não produz a expulsão, permitindo diagnosticar o erro.

## Correspondência aproximada com o exemplo das imagens

| Endereço | Função |
|---|---|
| I0.0 | I0.0 · START |
| I0.1 | I0.1 · STOP saudável |
| I0.2 (PE1) | I1.7 · presença na medição |
| I0.3 (PE2) | I1.0 · caixa grande |
| I0.4 (PE3) | I0.4 · presença no expulsor |
| Q0.0 | Q0.0 · motor |
| Q0.1 | Q0.1 · expulsor |
| M0.0 / M0.1 | M0.0 / M0.1 · marcha / classificação |
| T1 | T1 PT = 600 ms |

Endereços normalizados do PLC virtual, com sensores de confirmação adicionais para testar a sequência e os interbloqueios. Medição e expulsão ocorrem em posições distintas, com uma única caixa de cada vez. O modelo é de formação, não uma instalação real ou sistema de segurança certificado.
