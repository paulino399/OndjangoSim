# Bancada SED · Triagem e carrinho

Coordenar a bancada do TP SED por sensores físicos e Ladder.

## Sequência requerida
1. START e Inicialização: V5 eleva peça do stock, V1 carrega CV1.
2. CV1: v0 inicial; sensores de altura selecionam v1 ou v2.
3. V2 envia pequenas a CV2; V3 envia grandes a CV3.
4. Posicionar o carrinho à esquerda/direita e receber a peça.
5. Retornar ao centro; V4 transfere para CV4 e retorno ao stock.
6. Contabilizar e garantir STOP, emergência e rearme sem rearranque.

### Entradas

| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | C2 · Peça no aiguillage |
| I1.0 | Stock disponível / peça em V5 |
| I1.1 | C1 · Peça elevada |
| I1.2 | Peça sobre CV1 |
| I1.3 | C4 · Altura baixa detetada |
| I1.4 | C3 · Altura alta detetada |
| I1.5 | Peça no fim de CV2 |
| I1.6 | Peça no fim de CV3 |
| I1.7 | Peça no carrinho |
| I2.0 | Butée esquerda |
| I2.1 | C5 · Posição central |
| I2.2 | Butée direita |
| I2.3 | C6 · Peça no CV4 |
| I2.4 | Botão inicialização |
| I2.5 | Peça em CV2 |
| I2.6 | Peça em CV3 |
| I2.7 | Peça em transferência V4 |
| I3.0 | V1 recolhido |
| I3.1 | V1 estendido |
| I3.2 | V2 recolhido |
| I3.3 | V2 estendido |
| I3.4 | V3 recolhido |
| I3.5 | V3 estendido |
| I3.6 | V4 recolhido |
| I3.7 | V4 estendido |
| I4.0 | V5 recolhido |
| I4.1 | V5 estendido |

### Saídas

| Endereço | Função |
|---|---|
| Q0.0 | M1 · CV1 |
| Q0.1 | M2 · CV2 pequenas |
| Q0.2 | H2 · Falha |
| Q0.3 | M3 · CV3 grandes |
| Q0.4 | M4 · CV4 retorno |
| Q0.5 | Carrinho esquerda |
| Q0.6 | Carrinho direita |
| Q1.0 | V1 · Carregar CV1 |
| Q1.1 | V2 · Desviar pequenas |
| Q1.2 | V3 · Desviar grandes |
| Q1.3 | V4 · Transferir para CV4 |
| Q1.4 | V5 · Elevar peça |
| AQ0 | Variador CV1 (mV) |

## Programa de referência (expressões de redes LD)

Rede 1 — Marcha e auto-retenção
(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

Rede 2 — Memorizar inicialização
(M0.0 AND I2.4) OR (M0.0 AND M0.1) → COIL M0.1

Rede 3 — V5 elevar e manter até V1
(M0.0 AND M0.1 AND I1.0) OR (M0.0 AND M0.1 AND I1.1) → COIL Q1.4

Rede 4 — V1 transferir peça elevada
(M0.0 AND M0.1 AND I1.1 AND I4.1) → COIL Q1.0

Rede 5 — CV1 transportar
(M0.0 AND M0.1 AND I1.2 AND NOT I0.4) → COIL Q0.0

Rede 6 — Referência de velocidade zero
(TRUE) → MOV AQ0 = 0

Rede 7 — v0 inicial
(M0.0 AND M0.1 AND Q0.0 AND NOT I1.3) → MOV AQ0 = 3500

Rede 8 — v1 pequena
(M0.0 AND M0.1 AND Q0.0 AND I1.3 AND NOT I1.4) → MOV AQ0 = 5500

Rede 9 — v2 grande
(M0.0 AND M0.1 AND Q0.0 AND I1.3 AND I1.4) → MOV AQ0 = 7500

Rede 10 — V2 orientar peça pequena
(M0.0 AND M0.1 AND I0.4 AND I1.3 AND NOT I1.4) → COIL Q1.1

Rede 11 — V3 orientar peça grande
(M0.0 AND M0.1 AND I0.4 AND I1.4) → COIL Q1.2

Rede 12 — CV2 transportar e carregar
(M0.0 AND M0.1 AND I2.5 AND NOT I1.5) OR (M0.0 AND M0.1 AND I1.5 AND I2.0) → COIL Q0.1

Rede 13 — CV3 transportar e carregar
(M0.0 AND M0.1 AND I2.6 AND NOT I1.6) OR (M0.0 AND M0.1 AND I1.6 AND I2.2) → COIL Q0.3

Rede 14 — Retorno da direita
(M0.0 AND I1.7 AND I2.2) OR (M0.0 AND M1.0 AND I1.7 AND NOT I2.1) → COIL M1.0

Rede 15 — Retorno da esquerda
(M0.0 AND I1.7 AND I2.0) OR (M0.0 AND M1.1 AND I1.7 AND NOT I2.1) → COIL M1.1

Rede 16 — Carrinho para esquerda
(M0.0 AND M0.1 AND I2.5 AND NOT I2.0 AND NOT I1.7) OR (M0.0 AND M0.1 AND I1.7 AND NOT I2.1 AND M1.0) → COIL Q0.5

Rede 17 — Carrinho para direita
(M0.0 AND M0.1 AND I2.6 AND NOT I2.2 AND NOT I1.7) OR (M0.0 AND M0.1 AND I1.7 AND NOT I2.1 AND M1.1) → COIL Q0.6

Rede 18 — V4 transferir no centro
(M0.0 AND M0.1 AND I1.7 AND I2.1) OR (M0.0 AND M0.1 AND I2.7) → COIL Q1.3

Rede 19 — CV4 retorno
(M0.0 AND M0.1 AND I2.3) → COIL Q0.4

Rede 20 — Alarme proteção
(NOT I0.2) OR (NOT I0.3) → COIL Q0.2

## Correspondência com o PDF Commande_SED_API_Unity (páginas 1–5)

Este projeto é uma adaptação virtual de uma bancada SED ao IndustrialLab, não um ficheiro Schneider Unity Pro. A tabela facilita a tradução da lógica:

| Endereço no PDF | Endereço virtual | Função |
|---|---|---|
| %I0.2.6 | I1.1 | Peça elevada por V5 |
| %I0.2.7 | I1.2 | Peça no tapete superior |
| %I0.2.8 / .9 | I1.3 / I1.4 | Altura baixa / altura alta |
| %I0.2.10 / .11 / .12 | I2.1 / I2.2 / I2.0 | Centro / direita / esquerda |
| %I0.2.13 | I1.7 | Peça no carrinho |
| %I0.2.14 | I0.0 / I0.1 | START e STOP separados |
| %I0.2.15 | I2.4 | Inicialização |
| %I0.2.18 / .19 | I3.0 / I3.1 | V1 recolhido / estendido |
| %I0.2.20 / .21 | I3.3 / I3.2 | V2 estendido / recolhido |
| %I0.2.22 / .23 | I3.5 / I3.4 | V3 estendido / recolhido |
| %I0.2.24 / .25 | I3.6 / I3.7 | V4 recolhido / estendido |
| %I0.2.26 / .27 | I4.1 / I4.0 | V5 estendido / recolhido |
| %Q0.3.0 | Q0.2 | Alarme |
| %Q0.3.4 / .5 / .6 / .7 | Q0.0 / Q0.1 / Q0.3 / Q0.4 | M1, M2, M3, M4 |
| %Q0.3.16 / .17 | Q0.6 / Q0.5 | Carrinho direita / esquerda |
| %Q0.3.19 a .23 | Q1.0 a Q1.4 | V1 a V5 |
| %QW0.4.0 | AQ0 | Referência 0–10 000 mV |

O exemplo escolhe v0 = 3500 mV, v1 = 5500 mV e v2 = 7500 mV; valores didáticos ajustáveis no Ladder. A simulação usa uma peça por ciclo e cilindros com extensão comandada e retorno por mola. O objeto de aprendizagem é a sequência por tamanho e o retorno ao stock; não inclui os sensores de cor, modo passo a passo ou todos os sinais discretos de retorno dos motores do equipamento físico. Os sinais virtuais adicionais deixam as posições das peças observáveis no PLC.
