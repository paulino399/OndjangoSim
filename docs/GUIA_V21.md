# IndustrialLab 2.1 — Construtor industrial e bancada IL-2100

## Instalação

1. Extraia o ZIP. Abra o terminal na pasta que contém `package.json`.
2. Utilize Node.js 20 ou superior. Execute `npm start`.
3. Abra `http://localhost:5173`. O núcleo e o Three.js já estão incluídos; não é necessário descarregar dependências para a simulação local.
4. Na página inicial, escolha **Construir nova fábrica**, **Bancada de atuação · V2.1** ou o campus IL-2000 da V2.0.

A versão mantém projetos antigos, biblioteca GLB/glTF, cursos, redes virtuais, programação PLC, HMI/SCADA e a fábrica de bebidas e diesel. As referências GLB pessoais continuam armazenadas em IndexedDB do navegador e devem ser reimportadas noutra máquina. Os projetos podem ser exportados/importados como JSON.

## Construir uma instalação industrial

1. Abra uma nova fábrica; o piso inicial é de 24 × 18 m. Pode alterar largura e profundidade no formulário Simulação 3D (4–100 m; até 200 equipamentos).
2. Abra **Construtor de fábricas · planta de instalação**. Escolha uma categoria ou **Todos**. Selecione uma máquina.
3. No modo **Instalar**, escolha grelha (0,25/0,5/1/2 m) e rotação (0/90/180/270°). Clique na planta ou, com WebGL, na vista tridimensional. O contorno verde indica espaço livre; vermelho indica sobreposição ou posição fora do piso. Também pode inserir coordenadas X/Z diretamente. As coordenadas referem-se ao centro do equipamento.
4. Para instalar uma estrutura predefinida, selecione **Instalar módulo**, escolha um módulo e clique na origem (canto superior esquerdo) de uma área livre. Os módulos pneumático e hidráulico instalam também os respetivos circuitos virtuais. O módulo transportador instala a sequência de equipamentos, não um programa PLC.
5. Use **Selecionar** para inspecionar, editar dimensões, nome e endereço PLC. Os equipamentos podem ser arrastados com a ferramenta já existente, duplicados ou eliminados. A opção sobreposição intencional serve, por exemplo, para sensores montados sobre um transportador.
6. Utilize **Desfazer/Refazer** para recuperar alterações no projeto. A planta de instalação é uma ferramenta de precisão; o modelo 3D continua disponível ao lado do fluxo de edição.
7. Nas propriedades, defina **Qualidade visual**: económica (menos sombras, menor resolução), equilibrada ou alta (mais resolução e sombras, maior anisotropia e relevo da textura de piso). A qualidade alta requer mais recursos gráficos.
8. Associe os endereços de saída PLC das máquinas, crie o programa no editor PLC e associe os sinais no HMI. Os módulos recém-instalados não substituem o programa já guardado.

## 51 tipos de equipamentos

A catalogação introduz seis famílias: pneumática, hidráulica, mecânica, transporte/logística, processos/fluidos e controlo/infraestrutura. Doze equipamentos novos somam-se aos 39 tipos anteriores:

- Cilindros pneumático e hidráulico de dupla ação, distribuidores correspondentes, unidade FRL e central hidráulica.
- Redutor, transmissão por correia, guia linear motorizada, mancal, bancada e mesa elevatória de tesoura.

São modelos procedurais originais com materiais PBR, elementos geométricos metálicos, parafusos, eixos, válvulas e movimentos associados aos sinais virtuais. Não são modelos de fabricantes nem fotorrealismo certificado. As máquinas mecânicas animadas respondem ao PLC, mas não existe ainda transmissão física real de torque ou cinemática de corpos rígidos acoplados.

## Circuitos de atuação

Em **Atuação pneumática e hidráulica**, ligue os componentes compatíveis:

- Pneumática: compressor → unidade de preparação de ar → distribuidor → cilindro.
- Hidráulica: central hidráulica → distribuidor → cilindro.

É possível criar até 24 circuitos. Um mesmo distribuidor e cilindro não podem ser associados a duas ligações. A fonte pode ser partilhada visualmente, mas os circuitos são modelados independentemente (não há cálculo de caudais partilhados). Configure a pressão, curso e velocidade virtuais e os sinais opcionais:

| Sinal | Tipo | Valor |
|---|---|---|
| Fim de curso recuado | I | Bool |
| Fim de curso avançado | I | Bool |
| Pressão | AI | bar virtuais |
| Posição | AI | 0–100% |

O editor declara os novos sinais na tabela de variáveis PLC quando necessário e recusa entradas duplicadas. A saída da fonte gera uma pressão simulada que sobe/decai gradualmente. Com pressão virtual suficiente, o comando ON do distribuidor provoca avanço, e OFF provoca recuo. Com a fonte OFF, o curso congela; a pressão decai. Os tubos 3D e os indicadores de pressão permitem acompanhar o circuito. Um GLB importado com uma animação de curso pode usar o modo de posição OFF/ON nas propriedades do modelo: a posição virtual permite amostrar a animação ao longo do clip; o modelo não muda o cálculo físico. Os sinais são lidos pelo ciclo PLC seguinte, como na arquitetura existente.

**Este comportamento é hipotético e didático.** Não equivale ao comportamento garantido de um circuito real sem alimentação, não é uma função de segurança e não permite dimensionar força, potência, pressão real, perda de carga ou velocidade. Os valores do exemplo não são recomendações de operação de equipamentos reais.

## Bancada IL-2100: prática guiada

O projeto de demonstração inclui 15 equipamentos, dois circuitos, um programa ST, 19 variáveis e 20 widgets HMI.

1. Abra **Bancada de atuação · V2.1** e clique **Marcha** no painel de atuação ou no HMI.
2. Aguarde a subida da pressão virtual.
3. Clique **Avançar ar** e **Avançar óleo**. A haste desloca-se e os sensores I21.1/I21.3 passam a ativos.
4. Desative os comandos de avanço. As hastes recuam e I21.0/I21.2 passam a ativos.
5. Ative **Mecânica** para ver as animações do conjunto de transmissão, guia e mesa.
6. Pare o sistema durante um avanço e compare a posição com a pressão; a posição congela no modelo. Rearranque para retomar o comando.
7. Na interface HMI, observe quatro medidores, indicadores, comandos e tendências.

| PLC | Função |
|---|---|
| I20.0 / I20.1 | Marcha/paragem |
| I20.2 / I20.3 | Comando avanço pneumático/hidráulico |
| I20.4 | Movimento mecânico |
| I21.0–I21.3 | Sensores de fim de curso |
| Q20.0 / Q20.1 | Fonte/distribuidor pneumático |
| Q20.2 / Q20.3 | Fonte/distribuidor hidráulico |
| Q20.4 | Acionamento mecânico |
| AI50 / AI51 | Pressão e posição pneumática |
| AI52 / AI53 | Pressão e posição hidráulica |

O exemplo importável é `examples/factory-actuation.json`. Para um projeto vazio use `examples/factory-builder.json`.

## Validação e desenvolvimento

- `npm test`: regressão de todas as versões; testes V2.1 de posição, grelha, rotação, validação de módulos, sensores, avanço/recuo e perda de alimentação.
- `npm run build`: cópia estática em `dist/`.
- `npm run preview`: serve o build local.
- `npm run models:thumbnails:v21`: regenera miniaturas dos modelos originais; requer Python, numpy e Pillow.
- O modo WebGL exige hardware e navegador compatíveis. Se indisponível, a representação isométrica e o construtor 2D continuam úteis. O teste de interação visual completo em navegador deve ser realizado no computador de utilização.
