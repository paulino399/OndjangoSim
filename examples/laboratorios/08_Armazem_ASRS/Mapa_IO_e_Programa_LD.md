# Armazém automático inteligente AS/RS (WH-608)

Armazenar e recuperar cargas mantendo inventário e evitando movimentos com garfos estendidos.

## Sequência requerida
1. Solicitar armazenamento ou recuperação de uma posição válida.
2. Posicionar eixos X/Y e estender/recolher garfos.
3. Conservar carga e inventário da estante.
4. Retornar ao posto; impedir movimentos incompatíveis.

## Entradas
| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | Pedido de operação no cais |
| I1.0 | Em posicionamento |
| I1.1 | Posição de transferência confirmada |
| I1.2 | Recolha de garfos |
| I1.3 | Garfos recolhidos |
| I1.4 | Garfos estendidos |
| I1.5 | Retorno ao cais |
| I1.6 | Chegada ao cais |
| I1.7 | Carga nos garfos |
| AI0 | Posição X virtual |
| AI1 | Posição Y virtual |
| AI2 | Destino X |
| AI3 | Destino Y |

## Saídas
| Endereço | Função |
|---|---|
| Q0.0 | Eixo X direita |
| Q0.1 | Eixo X esquerda |
| Q1.0 | Eixo Y sobe |
| Q1.1 | Eixo Y desce |
| Q1.2 | Estender garfos |
| Q1.3 | Recolher garfos |
| Q1.4 | Transferência no cais |
| Q0.2 | Alarme proteção |

## Memórias e temporizadores
| Endereço | Função |
|---|---|
| M0.0 | Marcha memorizada |

## Programa de referência Ladder

**Rede 1 — Marcha e auto-retenção**

(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

**Rede 2 — Transferir cais**

(M0.0 AND I0.4) OR (M0.0 AND I1.6) → COIL Q1.4

**Rede 3 — Direita**

(M0.0 AND I1.0 AND I1.3 AND AI0 < AI2) OR (M0.0 AND I1.5 AND I1.3 AND AI0 < AI2) → COIL Q0.0

**Rede 4 — Esquerda**

(M0.0 AND I1.0 AND I1.3 AND AI0 > AI2) OR (M0.0 AND I1.5 AND I1.3 AND AI0 > AI2) → COIL Q0.1

**Rede 5 — Subir**

(M0.0 AND I1.0 AND I1.3 AND AI0 = AI2 AND AI1 < AI3) OR (M0.0 AND I1.5 AND I1.3 AND AI0 = AI2 AND AI1 < AI3) → COIL Q1.0

**Rede 6 — Descer**

(M0.0 AND I1.0 AND I1.3 AND AI0 = AI2 AND AI1 > AI3) OR (M0.0 AND I1.5 AND I1.3 AND AI0 = AI2 AND AI1 > AI3) → COIL Q1.1

**Rede 7 — Estender no destino**

(M0.0 AND I1.1 AND NOT I1.4) → COIL Q1.2

**Rede 8 — Recolher após transferência**

(M0.0 AND I1.2 AND NOT I1.3) → COIL Q1.3

**Rede 9 — Sinalização de proteção**

(NOT I0.2) OR (NOT I0.3) → COIL Q0.2

## Operação e ensaios

Estante 3 colunas × 2 níveis. AI0/AI1 são posições virtuais, AI2/AI3 são os destinos físicos em unidades de posição. P1–P3 estão no primeiro nível e P4–P6 no segundo. Os eixos são comandados separadamente. Ao chegar à posição, os garfos transferem a carga apenas durante extensão/recolha comandada. O inventário é calculado a partir da posição efetiva da carga; uma operação de armazenamento só é contabilizada após retorno ao cais. Por defeito são gerados pedidos automáticos; desative esse modo antes de realizar operações manuais.
 
**Ensaios manuais:** desligar pedidos automáticos, armazenar P6, aguardar ciclo, tentar armazenar P6 novamente (pedido recusado), recuperar P6. Comparar contadores, ocupação e identificação da carga. Não emitir pedidos enquanto o sistema está ocupado.

**Nota:** Endereços virtuais e modelo didático, não programa para máquina real nem circuito de segurança certificado. O programa vazio mantém o mesmo equipamento, sensores, HMI e variáveis.
