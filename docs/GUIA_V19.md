# IndustrialLab V1.9.0 — Complexo industrial integrado IL-901

## Instalação e arranque

1. Descompactar o ZIP numa pasta de trabalho. Requer Node.js 20 ou superior.
2. Na pasta IndustrialLab-v1.9, executar `npm start`. Abrir a URL apresentada (por omissão http://localhost:5173).
3. Na página inicial, escolher **Complexo industrial integrado 3D**, ou em **Projetos industriais**, escolher **Complexo industrial integrado · IL-901**. Também pode importar `examples/factory-campus.json`.
4. A vista 3D abre com os 73 equipamentos, numa área de 48 × 38 m (1 824 m²). Carregar em **Marcha da célula**. A simulação inicia imediatamente; esperar que o ar comprimido virtual atinja o permissivo de 3,8 bar.
5. Os botões no topo abrem cada setor. Arrastar para rodar, Shift+arrastar para deslocar, roda do rato para aproximar. Selecionar uma máquina e escolher **Focar seleção** para examinar de perto. Usar **Ao nível do piso**, **Vista superior**, **Ecrã inteiro** e nomes opcionais.
6. O botão **HMI / SCADA** abre o painel associado ao mesmo projeto. Pode iniciar pelo HMI (I2.0) ou botão virtual (I0.0), e parar pelo HMI (I2.1) ou botão virtual (I0.1). O comando de fábrica não equivale a uma emergência de segurança certificada.
7. Após uma pausa, a simulação conserva os estados; o comando de reposição do motor reinicializa a instalação. O projeto é guardado localmente; exportar JSON antes de mudar de computador. O relatório CSV do complexo exporta os níveis, produção e logística da sessão.

## Setores e relações operacionais

| Área | Equipamentos e operações | Dependência |
|---|---|---|
| Preparação | Água, concentrado, misturador, tanques, bombas, válvulas e pulmão | A enchedora consome o volume virtual selecionado |
| Utilidades | Compressor, distribuição, PLC, VFD e HMI | Permissivo de ar para lavagem, enchimento, capsulagem, embalagem |
| Engarrafamento | Alimentador, transportador, lavagem, inspeção, enchimento, capsulagem, rotulagem, grades de 24 | Só garrafas com operações anteriores completas são embaladas |
| Paletização | Robô, palete de 12 grades, AGV e armazém | O AGV transporta a palete completa para o stock; capacidade de 4 paletes |
| Diesel | Reservatórios de bruto, tratado, rejeitado, carga, bombas, válvulas, centrifugadora | Circuito completamente separado da bebida; níveis e disponibilidade travam a transferência |
| Expedição | Cais e camião virtual | Carrega um registo de palete do stock, desloca-se ao limite da área e regressa |

São 35 categorias de máquinas no catálogo, com modelos procedurais tridimensionais e miniaturas geradas a partir dos modelos, e 38 referências elétricas tridimensionais herdadas. Os tanques transparentes revelam o nível; materiais PBR, superfícies metálicas, grades, guardas, tubagens, sensores, visores e sombras representam o equipamento. Os relógios mecânicos dependem da atuação no motor de simulação. Os rolos, garrafas, jatos e atuadores, paletizador articulado, bomba, centrifugadora, misturador e veículos mostram movimentos próprios; a paragem conserva a posição quando aplicável.

## Comandos e ensaios

- **Receita:** 330, 500 ou 750 mL (AI0 = 0, 1, 2). A dose fica fixada por garrafa ao iniciar o enchimento. Os formatos são ilustrativos; não representam receitas comerciais. O laboratório independente de bebidas mantém os produtos e o processo de controlo de lotes anteriores.
- **I3.0:** perda de ar comprimido; observar pressão, permissivo e linha parada. Retirar a falha para recuperar.
- **I3.1:** falha de centrifugadora; interrompe o circuito de tratamento. O carregamento do tanque já tratado pode continuar.
- **I3.2:** bloqueio da encaixotadora; impede acondicionamento e alimentação principal.
- **I3.3:** expedição indisponível; observar o stock encher e a contrapressão de grades e paletes.
- **I3.4:** simulação de garrafas defeituosas; uma em cada três que chega à inspeção enquanto a falha está ativa é rejeitada.
- O programa inicial ST (texto estruturado) pode ser inspecionado e alterado na área PLC. Os sinais de telemetria I10.x, I11.x e AI10–AI25 pertencem ao motor virtual e não admitem um segundo produtor de sinais.
- O HMI oferece navegação pelos valores, tendências, histórico, alarmes, receitas e comandos virtuais. A comunicação industrial usa os cinco protocolos em modo simulado, com diagnóstico e monitorização. O quadro de comando mantém montagem 3D editável.
- Para ensaios unitários e de integração: `npm test`. Para versão estática: `npm run build` (dist). O código, imagens, Three.js distribuído localmente, exemplos e guias anteriores estão incluídos.

## Limites de engenharia

A instalação é um modelo educativo original, não um gémeo digital calibrado por dados reais ou uma réplica CAD de uma fábrica específica. Geometrias, capacidades, tempos, caudais, pressão e o rendimento ilustrativo de 91% do separador são parâmetros virtuais. Não são especificações de fabrico, operação de combustíveis ou segurança. As máquinas estão orientadas para o fluxo didático, não para dimensionamento mecânico. O transporte de paletes usa um percurso AGV definido; o carregamento do camião transfere stock contabilístico, sem simular uma empilhadora autónoma. A separação física de processos, alarmes e interbloqueios são educativos e não substituem controlos industriais reais. O ambiente necessita de WebGL; sem ele, o editor conserva uma vista isométrica simplificada. A programação, a biblioteca de estudo e os painéis HMI continuam planos e legíveis, enquanto os equipamentos físicos são 3D. O complexo é adicionado aos projetos V1.8: não substitui os laboratórios de lotes e manutenção mais detalhados já existentes.
