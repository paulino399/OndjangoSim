# Estação automática de lavagem de veículos (CW-606)

Organizar cinco estações em sequência com tempos PLC e interbloqueio transporte/tratamento.

## Sequência requerida
1. Admitir veículo e posicionar em cada arco.
2. Pré-lavagem, espuma, escovas, enxaguamento e secagem usando temporizadores.
3. Não transportar durante tratamento e não tratar sem veículo.
4. Contar veículos concluídos; diagnosticar falta de água e paragem.

## Entradas
| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | Presença à entrada |
| I1.0 | Presença · Pré-lavagem |
| I1.1 | Presença · Espuma |
| I1.2 | Presença · Escovas |
| I1.3 | Presença · Enxaguamento |
| I1.4 | Presença · Secagem |
| I1.5 | Veículo em transferência |
| I1.6 | Alimentação autorizada |
| I1.7 | Água disponível |

## Saídas
| Endereço | Função |
|---|---|
| Q0.0 | KM · Transporte |
| Q0.1 | Pré-lavagem |
| Q1.0 | Espuma |
| Q1.1 | Escovas |
| Q1.2 | Enxaguamento |
| Q1.3 | Secagem |
| Q0.2 | Alarme proteção |

## Memórias e temporizadores
| Endereço | Função |
|---|---|
| M0.0 | Marcha memorizada |
| T1 | TON · Pré-lavagem |
| T2 | TON · Espuma |
| T3 | TON · Escovas |
| T4 | TON · Enxaguamento |
| T5 | TON · Secagem |

## Programa de referência Ladder

**Rede 1 — Marcha e auto-retenção**

(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

**Rede 2 — Tempo Pré-lavagem**

(M0.0 AND I1.0 AND Q0.1 AND I1.7) OR (M0.0 AND I1.0 AND T1 AND I1.7) → TON T1 (PT = 800 ms)

**Rede 3 — Pré-lavagem**

(M0.0 AND I1.0 AND NOT T1 AND I1.7) → COIL Q0.1

**Rede 4 — Tempo Espuma**

(M0.0 AND I1.1 AND Q1.0 AND I1.7) OR (M0.0 AND I1.1 AND T2 AND I1.7) → TON T2 (PT = 600 ms)

**Rede 5 — Espuma**

(M0.0 AND I1.1 AND NOT T2 AND I1.7) → COIL Q1.0

**Rede 6 — Tempo Escovas**

(M0.0 AND I1.2 AND Q1.1 AND I1.7) OR (M0.0 AND I1.2 AND T3 AND I1.7) → TON T3 (PT = 1000 ms)

**Rede 7 — Escovas**

(M0.0 AND I1.2 AND NOT T3 AND I1.7) → COIL Q1.1

**Rede 8 — Tempo Enxaguamento**

(M0.0 AND I1.3 AND Q1.2 AND I1.7) OR (M0.0 AND I1.3 AND T4 AND I1.7) → TON T4 (PT = 800 ms)

**Rede 9 — Enxaguamento**

(M0.0 AND I1.3 AND NOT T4 AND I1.7) → COIL Q1.2

**Rede 10 — Tempo Secagem**

(M0.0 AND I1.4 AND Q1.3) OR (M0.0 AND I1.4 AND T5) → TON T5 (PT = 900 ms)

**Rede 11 — Secagem**

(M0.0 AND I1.4 AND NOT T5) → COIL Q1.3

**Rede 12 — Transportar entre arcos**

(M0.0 AND I1.5 AND NOT I1.0 AND NOT I1.1 AND NOT I1.2 AND NOT I1.3 AND NOT I1.4) OR (M0.0 AND I0.4 AND I1.6 AND NOT I1.0 AND NOT I1.1 AND NOT I1.2 AND NOT I1.3 AND NOT I1.4) OR (M0.0 AND I1.0 AND T1) OR (M0.0 AND I1.1 AND T2) OR (M0.0 AND I1.2 AND T3) OR (M0.0 AND I1.3 AND T4) OR (M0.0 AND I1.4 AND T5) → COIL Q0.0

**Rede 13 — Sinalização de proteção**

(NOT I0.2) OR (NOT I0.3) → COIL Q0.2

## Operação e ensaios

A máquina virtual transporta um veículo de cada vez por cinco arcos. T1–T5: 800, 600, 1000, 800 e 900 ms. As quatro primeiras estações exigem disponibilidade de água (botão Água disponível), e a secagem não depende da água. O avanço antes de concluir tratamento produz um erro de qualidade. Também disponibilizamos uma demonstração GRAFCET executável, com estados de espera, proteção e recuperação de água.
 
**Ensaios manuais:** desligar água antes da primeira estação; retomar água; STOP durante tratamento, depois START; comparar as quantidades e estados. A água é contabilizada em unidades virtuais.

**Nota:** Endereços virtuais e modelo didático, não programa para máquina real nem circuito de segurança certificado. O programa vazio mantém o mesmo equipamento, sensores, HMI e variáveis.
