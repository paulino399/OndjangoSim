# Guia passo a passo
## 1. Projetos
Crie, edite, duplique, elimine ou importe um JSON em Os meus projetos. Abra o projeto e escolha um módulo. O seletor Projeto ativo permite mudar sem perder dados. O painel e cada módulo têm acesso aos exemplos. As ações de edição guardam automaticamente configurações; não é necessário guardar o projeto inteiro manualmente.

## 2. Editor elétrico
Escolha Comando ou Potência. Adicione uma referência do catálogo. Arraste pelo corpo do componente (grelha 20), ou selecione e forneça X/Y, rotação e etiqueta. Clique em dois terminais para criar fio, clique no fio para editar ou eliminar. Acionar/largar altera estado lógico de contactos. Os contactos auxiliares AUX podem referenciar uma bobina KA/KM no mesmo esquema. Analisar CC usa o estado anterior das bobinas para avaliar contactos associados; em circuitos com retenção, analise de novo após uma alteração se necessário. Desfazer/refazer guarda 40 estados durante a sessão. Zoom usa canvas com scroll; exportação SVG/PNG inclui o esquema completo; Imprimir/PDF abre a caixa de impressão do navegador (guardar como PDF).

Exemplo: fonte PS + → NC 21/22 → botão SB 13/14 → KM A1/A2 → PS −. Ramo em paralelo com o botão por contacto auxiliar associado à bobina. O modelo não calcula corrente, tensão real, segurança ou seletividade.

## 3. PLC
Crie rede, abra Editar rede, defina nome e ação, adicione contactos em série ou ramos em paralelo. Cada formulário tem Guardar. Uma série é AND; ramos são OR. Defina endereços como I0.0, Q0.0, M0.0, T0, C0, D0. A tabela de variáveis permite nome e valor inicial. Entradas manuais: endereço I e valor; clique Aplicar entrada e execute/avance um ciclo. Se houver equipamento mapeado, a sua entrada tem prioridade. As ações que modificam o programa reinicializam a execução. O modo FBD usa a mesma estrutura LD, mostra as operações AND/OR e blocos. ST é um editor de texto com subconjunto de atribuições; guarde explicitamente. SFC é uma sequência de etapas e transições booleanas. Consulte PLC.md.

## 4. Simulação
Adicione equipamento, selecione Propriedades para nome/taxa/limiar/origem. Mapear no módulo E/S. Entrada manual: botão, emergência, sensor não associado, temperatura ou nível sem origem. Ativar/Desativar mantém estado até nova ação. Em STOP, esta alteração executa um ciclo de teste; em RUN, a próxima leitura é aplicada automaticamente. Executar inicia o relógio, Pausar mantém estado, Ciclo único avança o tempo e STOP/reset reinicia valores e entradas. Ajuste período 20–5000 ms e velocidade (0,5×, 1×, 2×, 5×). A velocidade altera tempo real entre scans, não o passo lógico. Os eventos de comutação das últimas 80 mudanças podem ser descarregados em CSV.

### Modelos
- Motor: Marcha, Paragem, Emergência, Motor M1 e lâmpada. Marcha ativa, largar mantém, paragem ou emergência desativa. Não constitui circuito real de segurança.
- Transportador: sensor de origem abaixo de 5%, sensor de fim acima de 85%. Marcha arranca na origem, o segundo sensor para. Reset põe o tapete em posição inicial.
- Depósito: inicia 20%, consumo constante de 2%/s, bomba enche a 20%/s. Sensor baixo (25%) liga, alto (80%) desliga; o consumo provoca novo ciclo.
- TON: entrada verdadeira durante 1000 ms, T0 liga e comanda a lâmpada.
- CTU: alternar impulso 3 vezes (ativar e desativar), C0 passa verdadeiro e lâmpada acende. Reset repõe.

## 5. Mapeamento E/S
Selecione equipamento e endereço I ou Q de acordo com direção. Uma fonte por entrada; vários atuadores podem partilhar saída. Remover associação não elimina equipamento. Mapeamento é persistente. O mapa mostra imagem de E/S em execução.

## 6. Quadro
Crie o quadro (mm), adicione calhas indicando coordenada Y, selecione calha e referência e Monte. O algoritmo coloca no primeiro espaço disponível. Propriedades permitem alterar etiqueta, calha, X e profundidade. Dimensões genéricas estão no módulo assembly. Adicione cabo indicando origem, terminal, destino, terminal e cor (referências conforme catálogo). A projeção isométrica representa as faces extrudidas, não é uma navegação 3D orbital. Validação identifica componentes fora de limites, sobreposições e cabos inválidos.

## 7. Aprendizagem
Sete exercícios, objetivo, passos, questão e resultado guardado localmente. Os exercícios auto-retenção, TON e CTU testam o programa do projeto ativo, reiniciando um runtime isolado, sem afetar a simulação em curso.

## 8. Nuvem
Consulte supabase/README.md. O fluxo exige URL/chave pública e migrações. O modo local não precisa de credenciais. A lista cloud é atualizada manualmente. Cópias e eliminações cloud não removem os ficheiros locais. Não introduza chave secreta.
