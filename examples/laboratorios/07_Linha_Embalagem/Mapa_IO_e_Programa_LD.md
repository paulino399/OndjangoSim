# Linha automática de embalagem (PK-607)

Cumprir receita de produtos por caixa e separar embalagens incompletas.

## Sequência requerida
1. Transportar caixa vazia à posição de enchimento.
2. Alimentar produtos até à receita selecionada (3, 4 ou 6).
3. Selar e verificar quantidade real no posto de inspeção.
4. Comandar saída conforme ou rejeição; contar produção.

## Entradas
| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | Caixa na entrada |
| I1.0 | Caixa na dosagem |
| I1.1 | Caixa na seladora |
| I1.2 | Caixa na inspeção |
| I1.3 | Alimentador disponível |
| I1.4 | Selo confirmado |
| I1.5 | Caixa em deslocamento |
| I1.6 | Alimentação de caixas |
| AI0 | Produtos contados no enchimento |
| AI1 | Receita da caixa |
| AI2 | Quantidade na inspeção |

## Saídas
| Endereço | Função |
|---|---|
| Q0.0 | Transportador |
| Q0.1 | Alimentador de produtos |
| Q1.0 | Seladora |
| Q1.2 | Saída conforme |
| Q1.3 | Desviador de rejeição |
| Q0.2 | Alarme proteção |

## Memórias e temporizadores
| Endereço | Função |
|---|---|
| M0.0 | Marcha memorizada |
| T1 | TON · Selagem |

## Programa de referência Ladder

**Rede 1 — Marcha e auto-retenção**

(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

**Rede 2 — Avançar caixa**

(M0.0 AND I0.4 AND I1.6) OR (M0.0 AND I1.5) OR (M0.0 AND I1.0 AND AI0 >= AI1) OR (M0.0 AND I1.1 AND T1) → COIL Q0.0

**Rede 3 — Dosear unidades**

(M0.0 AND I1.0 AND I1.3 AND AI0 < AI1) → COIL Q0.1

**Rede 4 — Tempo de selagem**

(M0.0 AND I1.1 AND Q1.0) OR (M0.0 AND I1.1 AND T1) → TON T1 (PT = 700 ms)

**Rede 5 — Selar caixa**

(M0.0 AND I1.1 AND NOT T1) → COIL Q1.0

**Rede 6 — Encaminhar conforme**

(M0.0 AND I1.2 AND I1.4 AND AI2 = AI1) → COIL Q1.2

**Rede 7 — Encaminhar rejeição**

(M0.0 AND I1.2 AND NOT I1.4) OR (M0.0 AND I1.2 AND AI2 <> AI1) → COIL Q1.3

**Rede 8 — Sinalização de proteção**

(NOT I0.2) OR (NOT I0.3) → COIL Q0.2

## Operação e ensaios

A receita ativa é memorizada quando uma caixa entra na linha: 3, 4 ou 6 produtos. AI0 fornece a contagem física do posto de alimentação; AI1 traz a receita ativa; AI2 mede a quantidade efetiva no posto final. Cada produto só entra mediante Q0.1 e disponibilidade de origem. T1 mantém a selagem até 700 ms. A simulação admite uma caixa por vez. O botão de defeito provoca a perda de uma unidade da próxima caixa admitida, para avaliar o encaminhamento de embalagens incompletas.

**Ensaios manuais:** escolher 6 unidades e forçar defeito antes de START; verificar rejeição com 5 produtos; escolher 3 na próxima caixa; bloquear e reativar origem; verificar balanço de produtos.

**Nota:** Endereços virtuais e modelo didático, não programa para máquina real nem circuito de segurança certificado. O programa vazio mantém o mesmo equipamento, sensores, HMI e variáveis.
