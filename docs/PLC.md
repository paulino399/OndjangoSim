# Semântica do interpretador PLC
O runtime lê as entradas, avalia redes em ordem, atualiza memória/saídas e avança o relógio simulado. Redes subsequentes veem as escritas efetuadas pelas anteriores. Time step explícito em ms. Variáveis são Boolean ou Number, endereços I/Q/M/T/C/D/AI/AQ e identificadores alfanuméricos; nomes simbólicos são etiquetas (use identificador válido como endereço para memória simbólica). Entradas I e AI são de leitura, o programa não as escreve.

LD / FBD:
- NA: valor verdadeiro. NF: valor falso.
- RISING/FALLING: deteta transição com estado de contacto individual por scan (histórico inicial falso). Todos os contactos são avaliados mesmo em ramos falsos para atualizar flancos.
- EQ/NE/GT/GE/LT/LE comparam operandos numericamente.
- Bobina atribui condição; negada atribui inverso. SET/RESET alteram só se condição verdadeira.
- TON acumula tempo enquanto condição verdadeira, satura no preset, volta a zero se falsa, Q ativo no preset.
- TOF mantém Q após queda da condição até ao preset; condição verdadeira reinicia atraso.
- TP pulso no flanco ascendente, não retrigger durante pulso; duração quantizada pelo scan.
- CTU incrementa no flanco ascendente, Q verdadeiro quando CV ≥ preset. CTD inicia no preset, decrementa até zero. Reset tem prioridade, CTU repõe 0 e CTD repõe preset.
- MOV/ADD/SUB/MUL/DIV em condição verdadeira. Operandos numéricos ou endereços; divisão por zero ou overflow gera erro e interrompe execução.
- Um ramo vazio é verdadeiro e tem aviso; não existe interpretação de grafo arbitrário.

ST: sintaxe educativa de atribuições `Q0.0 := I0.0 AND NOT I0.1;` com literais TRUE/FALSE, números, parênteses, + - * /, AND OR NOT, = <> < > <= >=. Atribuições terminam com ponto e vírgula. Precedência usual. Suporta IF/ELSIF/ELSE, FOR/TO/BY, WHILE, MOD e XOR, comentários (* ... *) e //, limite de 10000 instruções por scan. Não suporta CASE, VAR, arrays, funções IEC, blocos IEC ou chamadas. Um erro aborta o scan sem atualizar imagem/tempo. Parser próprio, sem eval/Function.

FBD: representação funcional da combinação AND/OR de contactos e blocos finais. Edita as redes comuns de LD/FBD, o modo legado mantém este formato; o editor de grafo dedicado é separado.

SFC: uma etapa inicial (primeira na lista), uma saída booleana por etapa, uma transição por etapa para destino identificado. Avalia uma transição por ciclo. Sem paralelismo no SFC legado. O novo GRAFCET permite divergência e convergência AND, várias etapas ativas, ações booleanas, expressão de recetividade e tempo mínimo por transição, com conflitos resolvidos pela ordem de lista.

Validação é estrutural e semântica dentro deste subconjunto. Não há compilação para PLC físico, exportação TIA/CODESYS, certificação de conformidade IEC ou comunicação industrial externa.

## Editores gráficos V0.9
LD_GRAPH e FBD_GRAPH são grafos acíclicos de blocos. Contactos, bobinas, temporizadores e contadores aceitam múltiplas origens numa entrada OR; portas FBD têm pinos de entrada distintos. Cada rede é executada em ordem topológica. Use variável de memória para realimentação entre scans. Blocos FUNC utilizam somente IN1/IN2 em expressão pura. Endereços %IX → I, %QX → Q, %IW → AI, %QW → AQ, %MW → D; sem conversão para hardware comercial. AQ comanda o equipamento virtual na escala 0–100%. Watch Table guarda uma janela de 60 scans em memória.
