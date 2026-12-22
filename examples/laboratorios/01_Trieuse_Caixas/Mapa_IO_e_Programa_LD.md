# Trieuse de caixas grandes e pequenas

Separar caixas por altura, sem movimentos incompatíveis.

## Sequência requerida
1. Arranque e retenção com proteções.
2. Detetar chegada à estação e altura.
3. Separar grandes pelo desviador; pequenas em frente.
4. Contar caixas em cada saída e retomar a alimentação.

### Entradas

| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | B1 · Caixa na triagem |
| I1.0 | B2 · Caixa grande |
| I1.1 | B3 · Caixa na alimentação |
| I1.2 | B4 · Caixa via pequena |
| I1.3 | B5 · Caixa via grande |
| I1.4 | V1 recolhido |
| I1.5 | V1 estendido |
| I1.6 | Alimentação disponível |

### Saídas

| Endereço | Função |
|---|---|
| Q0.0 | KM1 · Transportador principal |
| Q0.1 | V1 · Desviar caixa grande |
| Q0.2 | H2 · Falha |
| Q1.0 | KM2 · Via pequena |
| Q1.1 | KM3 · Via grande |

## Programa de referência (expressões de redes LD)

Rede 1 — Marcha e auto-retenção
(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

Rede 2 — Conduzir à triagem
(M0.0 AND I1.1 AND NOT I0.4 AND I1.4) OR (M0.0 AND I0.4 AND NOT I1.0 AND I1.4 AND NOT I1.2 AND NOT I1.3) → COIL Q0.0

Rede 3 — Desviar a caixa alta
(M0.0 AND I0.4 AND I1.0 AND NOT I1.2 AND NOT I1.3) → COIL Q0.1

Rede 4 — Evacuar caixa pequena
(M0.0 AND I1.2) → COIL Q1.0

Rede 5 — Evacuar caixa grande
(M0.0 AND I1.3) → COIL Q1.1

Rede 6 — Alarme proteção
(NOT I0.2) OR (NOT I0.3) → COIL Q0.2
