# Estação automática de furação (MC-609)

Realizar sequência virtual de fixação, furação temporizada, retorno e descarga.

## Sequência requerida
1. Posicionar peça; confirmar fixação.
2. Habilitar motor da ferramenta e descer eixo apenas com peça fixada.
3. Temporizar trabalho virtual e subir até ao fim de curso.
4. Soltar fixação e descarregar; testar comandos incompatíveis.

## Entradas
| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | Peça entrada |
| I1.0 | Peça posicionada |
| I1.1 | Fixação confirmada |
| I1.2 | Ferramenta no alto |
| I1.3 | Ferramenta no fundo |
| I1.4 | Furação concluída fisicamente |
| I1.5 | Peça a descarregar |
| I1.6 | Fixador recolhido |
| I1.7 | Alimentação disponível |

## Saídas
| Endereço | Função |
|---|---|
| Q0.0 | Transportador |
| Q0.1 | Fixar peça |
| Q1.0 | Motor da ferramenta |
| Q1.1 | Descer ferramenta |
| Q1.2 | Subir ferramenta |
| Q1.3 | Libertar fixação |
| Q0.2 | Alarme proteção |

## Memórias e temporizadores
| Endereço | Função |
|---|---|
| M0.0 | Marcha memorizada |
| T1 | TON · Furação |
| M0.1 | Furação temporizada concluída |

## Programa de referência Ladder

**Rede 1 — Marcha e auto-retenção**

(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

**Rede 2 — Transportar peça**

(M0.0 AND I0.4 AND I1.7 AND I1.2 AND I1.6) OR (M0.0 AND I1.5 AND I1.2 AND I1.6) → COIL Q0.0

**Rede 3 — Fechar fixador**

(M0.0 AND I1.0 AND NOT I1.1 AND NOT I1.4 AND I1.2) → COIL Q0.1

**Rede 4 — Rotação de ferramenta**

(M0.0 AND I1.0 AND I1.1 AND NOT M0.1) → COIL Q1.0

**Rede 5 — Descida**

(M0.0 AND I1.0 AND I1.1 AND NOT I1.3 AND NOT M0.1 AND Q1.0) → COIL Q1.1

**Rede 6 — Permanência no fundo**

(M0.0 AND I1.0 AND I1.1 AND I1.3 AND Q1.0) → TON T1 (PT = 800 ms)

**Rede 7 — Memória de trabalho concluído**

(I1.0 AND I1.4 AND T1) OR (I1.0 AND M0.1) → COIL M0.1

**Rede 8 — Recuar**

(M0.0 AND I1.0 AND I1.1 AND I1.4 AND M0.1 AND NOT I1.2) → COIL Q1.2

**Rede 9 — Abrir fixador**

(M0.0 AND I1.0 AND I1.4 AND M0.1 AND I1.2 AND NOT I1.6) → COIL Q1.3

**Rede 10 — Sinalização de proteção**

(NOT I0.2) OR (NOT I0.3) → COIL Q0.2

## Operação e ensaios

A célula é um modelo virtual de sequência. O fixador deve atingir confirmação antes do spindle e do avanço do eixo. T1 parametriza 800 ms de trabalho nominal no fundo; o estado físico também exige avanço completo e trabalho suficiente. Uma memória M0.1 mantém a conclusão até a peça sair da zona de trabalho, permitindo recuperar de uma paragem durante o retorno. O motor, eixo e estados de fixação são observados em 3D. A ferramenta não simula forças, desgaste ou parâmetros de corte reais.

**Ensaios manuais:** STOP durante avanço do eixo; libertar STOP e START; verificar retorno, abertura do fixador apenas com ferramenta recolhida, descargas. Retirar a rede de fixação num projeto de prática deve impedir furação.

**Nota:** Endereços virtuais e modelo didático, não programa para máquina real nem circuito de segurança certificado. O programa vazio mantém o mesmo equipamento, sensores, HMI e variáveis.
