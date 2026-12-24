# Pesagem e dosagem automática de granulado (WG-610)

Controlar referência de peso, dosar em duas velocidades e validar qualidade do peso final.

## Sequência requerida
1. Posicionar recipiente vazio; selecionar referência de 1500, 2000 ou 3000 g.
2. Dosar rápido até à zona fina, depois em débito reduzido.
3. Estabilizar medição; comparar massa com tolerância de ±60 g.
4. Transferir conforme/rejeitado e conservar balanço de massa.

## Entradas
| Endereço | Função |
|---|---|
| I0.0 | S1 · Marcha NA |
| I0.1 | S2 · Paragem NF (1 = saudável) |
| I0.2 | SR1 · Relé de segurança OK |
| I0.3 | FR1 · Proteção motor OK |
| I0.5 | S3 · Rearme |
| I0.4 | Recipiente entrada |
| I1.0 | Recipiente na balança |
| I1.1 | Massa para estabilizar |
| I1.2 | Materia-prima disponível |
| I1.3 | Alimentação de recipientes |
| I1.4 | Recipiente em movimento |
| AI0 | Carga medida (g) |
| AI1 | Referência ativa (g) |
| AI2 | Limiar dosagem fina (g) |
| AI3 | Limite inferior (g) |
| AI4 | Limite superior (g) |

## Saídas
| Endereço | Função |
|---|---|
| Q0.0 | Transportador |
| Q0.1 | Válvula rápida |
| Q1.0 | Válvula fina |
| Q1.2 | Saída conforme |
| Q1.3 | Saída rejeitada |
| Q0.2 | Alarme proteção |

## Memórias e temporizadores
| Endereço | Função |
|---|---|
| M0.0 | Marcha memorizada |
| T1 | TON · Estabilização |

## Programa de referência Ladder

**Rede 1 — Marcha e auto-retenção**

(I0.0 AND I0.1 AND I0.2 AND I0.3) OR (M0.0 AND I0.1 AND I0.2 AND I0.3) → COIL M0.0

**Rede 2 — Admitir recipiente**

(M0.0 AND I0.4 AND I1.3) OR (M0.0 AND I1.4) → COIL Q0.0

**Rede 3 — Dosagem rápida**

(M0.0 AND I1.0 AND I1.2 AND AI0 < AI2) → COIL Q0.1

**Rede 4 — Dosagem fina**

(M0.0 AND I1.0 AND I1.2 AND AI0 >= AI2 AND AI0 < AI1) → COIL Q1.0

**Rede 5 — Estabilizar peso**

(M0.0 AND I1.1) → TON T1 (PT = 600 ms)

**Rede 6 — Aceitar massa**

(M0.0 AND I1.1 AND T1 AND AI0 >= AI3 AND AI0 <= AI4) → COIL Q1.2

**Rede 7 — Rejeitar massa**

(M0.0 AND I1.1 AND T1 AND AI0 < AI3) OR (M0.0 AND I1.1 AND T1 AND AI0 > AI4) → COIL Q1.3

**Rede 8 — Sinalização de proteção**

(NOT I0.2) OR (NOT I0.3) → COIL Q0.2

## Operação e ensaios

Referências de 1500/2000/3000 g em AI1, peso virtual em AI0, limiar de débito fino em AI2 (referência menos 300 g), tolerância ±60 g nos limites AI3 e AI4. As válvulas de débito rápido/fino são mutuamente exclusivas. O peso estabiliza por T1 = 600 ms antes da decisão. Um botão injeta um excesso de 250 g na próxima dose admitida, para testar rejeição. A simulação emprega massa virtual e ciclo PLC de 100 ms; não representa calibração ou controlo metrológico de equipamento real.

**Ensaios manuais:** selecionar 3000 g e forçar excesso antes de START; verificar rejeição, selecionar 1500 g, verificar aceitação; comparar massa total conforme/rejeitada e peso atual.

**Nota:** Endereços virtuais e modelo didático, não programa para máquina real nem circuito de segurança certificado. O programa vazio mantém o mesmo equipamento, sensores, HMI e variáveis.
