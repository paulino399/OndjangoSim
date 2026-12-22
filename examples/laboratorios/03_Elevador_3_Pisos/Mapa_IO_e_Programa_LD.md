# Elevador de três pisos

Atender pedidos dos três pisos com retenção do destino e interbloqueio motor/portas.

## Sequência requerida
1. START habilita o comando. Selecione pisos 0, 1 e 2.
2. Memorizar o destino até chegar; não comandar subida e descida em simultâneo.
3. Abrir só em nível de piso; motor apenas com portas fechadas.
4. Temporizar porta aberta durante 1,5 s e fechar.
5. Obstrução impede fecho e reabre; emergência exige rearme e START.

### Entradas

| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | Sensor nível piso 0 |
| I1.0 | Sensor nível piso 1 |
| I1.1 | Sensor nível piso 2 |
| I1.2 | Portas fechadas / bloqueadas |
| I1.3 | Portas completamente abertas |
| I1.4 | Barreira de obstrução |
| I1.5 | Pedido piso 0 |
| I1.6 | Pedido piso 1 |
| I1.7 | Pedido piso 2 |
| I2.0 | Posição abaixo de piso 1 |
| I2.1 | Posição acima de piso 1 |

### Saídas

| Endereço | Função |
|---|---|
| Q0.0 | KM1 · Subir |
| Q0.1 | KM2 · Descer |
| Q0.2 | H2 · Falha |
| Q1.0 | M3 · Abrir portas |
| Q1.1 | M4 · Fechar portas |

## Programa de referência (expressões de redes LD)

Rede 1 — Marcha e auto-retenção
(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

Rede 2 — Memorizar destino piso 0
(M0.0 AND I1.5 AND M1.0) OR (M0.0 AND I1.5 AND NOT M1.1 AND NOT M1.2) → COIL M1.0

Rede 3 — Memorizar destino piso 1
(M0.0 AND I1.6 AND M1.1) OR (M0.0 AND I1.6 AND NOT M1.0 AND NOT M1.2) → COIL M1.1

Rede 4 — Memorizar destino piso 2
(M0.0 AND I1.7 AND M1.2) OR (M0.0 AND I1.7 AND NOT M1.0 AND NOT M1.1) → COIL M1.2

Rede 5 — Porta aberta 1,5 s
(M0.0 AND I1.3) → TON T1 (1500 ms)

Rede 6 — Memorizar fecho
(M0.0 AND T1 AND NOT I1.2 AND NOT I1.4) OR (M0.0 AND M2.1 AND NOT I1.2 AND NOT I1.4) → COIL M2.1

Rede 7 — Ciclo de abertura
(M0.0 AND I0.4 AND M1.0 AND NOT M2.1 AND NOT T1) OR (M0.0 AND I1.0 AND M1.1 AND NOT M2.1 AND NOT T1) OR (M0.0 AND I1.1 AND M1.2 AND NOT M2.1 AND NOT T1) OR (M0.0 AND M2.0 AND NOT M2.1 AND NOT T1) OR (M0.0 AND I1.4 AND NOT I1.2 AND NOT M2.1) → COIL M2.0

Rede 8 — Abrir em piso
(M0.0 AND I0.4 AND M2.0 AND NOT I1.3) OR (M0.0 AND I1.0 AND M2.0 AND NOT I1.3) OR (M0.0 AND I1.1 AND M2.0 AND NOT I1.3) → COIL Q1.0

Rede 9 — Fechar após permanência
(M0.0 AND M2.1 AND NOT I1.2 AND NOT I1.4) OR (M0.0 AND NOT M2.0 AND NOT I1.2 AND NOT I1.3 AND NOT I1.4) → COIL Q1.1

Rede 10 — Subir com porta fechada
(M0.0 AND I1.2 AND NOT M2.0 AND M1.2 AND NOT I1.1) OR (M0.0 AND I1.2 AND NOT M2.0 AND M1.1 AND I2.0) → COIL Q0.0

Rede 11 — Descer com porta fechada
(M0.0 AND I1.2 AND NOT M2.0 AND M1.0 AND NOT I0.4) OR (M0.0 AND I1.2 AND NOT M2.0 AND M1.1 AND I2.1) → COIL Q0.1

Rede 12 — Alarme proteção
(NOT I0.2) OR (NOT I0.3) → COIL Q0.2
