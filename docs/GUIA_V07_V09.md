# Guia de laboratório — V0.7 a V0.9
Abra http://localhost:5173 com o servidor ativo. Use a página Projetos de exemplo para criar os 13 modelos das fases anteriores. Para entradas de PLC de exemplos novos sem botão mapeado, use a secção Entradas manuais no editor PLC/gráfico. Clique em Ciclo único ou Executar. O valor persiste até ser alterado ou STOP/reset.

## V0.7 — Integração
1. Crie o modelo **Esquema ligado ao PLC**. Abra Integração e diagnóstico.
2. Confira S1 ligado a I0.0, K1 energizado ligado a I0.1.
3. Acione S1 na linha da ponte de contacto e execute um ciclo. Q0.0 torna-se verdadeiro. Observe o estado e a imagem PLC.
4. Largue S1 e execute outro ciclo: Q0.0 torna-se falso.
5. O separador valida esquema, programa, mapeamentos, análise numérica e quadro. Crie uma calha na montagem, volte à integração e monte referências DIN elegíveis. As etiquetas são mantidas; não são criados fios nem efetuado dimensionamento.
6. Para criar uma ponte personalizada, selecione um componente, direção e endereço. Entradas de bobina/carga energizada são suportadas pelo comando CC. Uma saída PLC comanda o estado de contacto; isso não cria alimentação elétrica real.
7. Supabase é opcional. Se já aplicou as duas migrações 0.6, não as execute novamente. Teste com duas contas conforme supabase/README.md.

## V0.8 — Laboratório elétrico
1. Abra Laboratório CC / CA a partir de um projeto.
2. Carregue **CC · Lei de Ohm**. Fonte de 24 V, interruptor de 0,01 Ω, resistência 12 Ω. Corrente ≈ 1,998 A; tensão na carga ≈ 23,98 V. Edite S1 e abra o contacto; corrente zero.
3. Selecione CA · Série RLC. Edite frequência, R, L ou C e compare potência ativa, reativa e forma de onda reconstruída; medição corrente é do ramo selecionado, e tensão é a diferença entre nós escolhidos.
4. Selecione Trifásico estrela e triângulo. Compare 230 V fase-neutro e ≈398 V fase-fase, respectivamente. Modelo trifásico ideal equilibrado e carga R-L.
5. Transformador ideal: primário 230 V e relação 10, secundário 23 V com corrente 1 A na carga de 23 Ω. V/f: a 25 Hz com base 50 Hz obtém 115 V fase-neutro.
6. Crie os seus nós, adicione um componente e clique Editar. Escolha parâmetros e os terminais secundários no transformador. Um fusível ideal abre se superar o limite e fica latched na sessão; Rearmar recalcula o circuito. Exportação CSV contém medidas calculadas. O grafo nodal não é o esquema IEC original.
7. Crie **Inversão de marcha** ou **Arranque estrela-triângulo**. No PLC use I0.0=1 para marcha, I0.1=1 para inversão (inversão) ou stop (estrela-triângulo). Abra Laboratório CC/CA e volte a Executar ou avance ciclos; as saídas Q comandam os interruptores de potência ideais. Para estrela-triângulo, observe Q0.1 durante a primeira fase, ambas Q0.1/Q0.2 desligadas durante a transição, Q0.2 depois do intervalo. STOP/reset repõe o PLC.
8. No modo sem scans PLC, a secção Comandos de ensaio permite acionar saídas Q virtuais. Ativar ambos os contactores incompatíveis gera erro de interbloqueio.

## V0.8 — Eletropneumática
1. Crie **Cilindro eletropneumático**. Abra Pneumática.
2. Pause o PLC e use os botões Estender, Recolher e Neutro para passos de 100 ms. Observe posição, força, velocidade e pressão. Repor ensaio volta à posição inicial; para 5/2 mono, sem comando de avanço a válvula recolhe.
3. Configure válvula (5/2 mono, 5/2 bi, 5/3 centro fechado), pressão, diâmetro, curso, caudal e carga. Selecione Ligado ao PLC.
4. No PLC configure I0.0=1 e I0.1=0, abra Pneumática e execute. Q0.0 avança, I0.2 indica fim de curso e AI0 pressão. Pare o avanço, comande I0.1=1 para recuar. Valores de sensores são fornecidos ao scan seguinte. Comandos simultâneos neutralizam a válvula no modelo.
5. Modelo agregado ideal para ensino, não dimensionamento.

## V0.9 — PLC gráfico e GRAFCET
1. Crie Ladder gráfico ou FBD gráfico. Abra Editor gráfico PLC.
2. Carregue um exemplo ou selecione a linguagem e Adicionar bloco. Arraste pelo corpo do bloco, clique no pino de saída e depois no pino de entrada do destino. Edite propriedades ao selecionar o bloco. Clique num fio para o eliminar. O motor valida pinos, dependências e ciclos combinatórios.
3. Em Ladder, use RAIL e contactos NA/NF, e bobina COIL. Ramos convergentes suportados em contactos/bobinas. Em FBD, use INPUT, CONST, AND/OR, ARITH, COMPARE, VALUE, temporizadores e contadores.
4. Crie uma função SOMA com expressão IN1 + IN2; adicione FUNC, selecione SOMA, ligue constantes/variáveis a dois pinos e uma saída VALUE. Não use realimentações gráficas combinatórias; use variável de memória.
5. No modelo GRAFCET paralelo, I0.0 ativa duas etapas, I0.1 após 500 ms permite junção, I0.2 reinicia. Crie etapas, edite ações de saída separadas por vírgula e associe transições por seleção múltipla. A ordem da lista resolve conflitos.
6. Em Programação PLC, selecione ST, escreva por exemplo:
   ```iecst
   D0 := 0;
   FOR D1 := 1 TO 5 DO
     D0 := D0 + D1;
   END_FOR;
   IF %IW0 > 50 THEN
     %QW0 := 100;
   ELSE
     %QW0 := %IW0;
   END_IF;
   ```
   Guarde e execute. O modelo Comando analógico ST demonstra escala 0–100% e aliases genéricos.
7. Na Watch Table do editor gráfico associe endereços (mesmo para programa ST: apenas abra o editor gráfico sem ativar outra linguagem); veja valores e histórico de até 60 ciclos, exporte CSV. Mudar linguagem reinicializa o runtime; apenas a configuração do projeto é persistente.

## Verificação
Execute npm test e npm run build. A entrega contém o código e o build local, exemplos importáveis, documentação e migrações. Na V0.9 original a verificação foi por testes automatizados Node e renderização de vistas HTML. Na V1.2 foram adicionados ensaios de navegador para os novos módulos; Supabase real permanece pendente.
