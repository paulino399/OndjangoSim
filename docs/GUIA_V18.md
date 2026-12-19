# IndustrialLab V1.8 — Academia, equipamentos e fábricas 3D

## Instalação e execução
1. Extraia o ZIP para uma pasta. Requer Node.js 20 ou superior.
2. Abra um terminal na pasta que contém package.json.
3. Execute `npm start`. Abra http://localhost:5173.
4. Execute `npm test` para os ensaios automáticos; `npm run build` produz a versão estática em dist/. O Three.js está incluído localmente. Não é necessário instalar dependências para a simulação virtual básica.

## Navegação
- Painel: visualização WebGL interativa de célula robotizada.
- Fábrica 3D: três modelos iniciais, catálogo visual de 31 tipos de máquinas, colocação com deteção de espaço, arrastamento, duplicação, rotação, zoom, vista do topo, perspectiva ao nível do piso, ecrã inteiro. Os projetos anteriores mantêm-se.
- Projetos industriais e laboratórios: cenários de referência e exercícios avançados, incluindo a fábrica de bebidas BV-411 e o terminal de diesel DS-511.
- Equipamentos 3D: 38 referências elétricas com miniatura WebGL e modelo orbitável; símbolos e terminais continuam disponíveis.
- Montagem de quadros: a vista 3D reúne a geometria do quadro, calhas DIN, componentes e cabos; o desenho frontal conserva a edição precisa.
- Simulação e pneumática: vistas tridimensionais ligadas aos valores e estados do processo; diagramas técnicos mantidos para análise.

## Novos projetos editáveis
**Linha de bebidas personalizável:** crie pelo botão Linha de bebidas; carregue em Marcha da célula; os comandos PLC Q0.0–Q0.6 permitem transporte, lavagem, inspeção, enchimento, capsulagem, rotulagem e encaixotamento. Cada garrafa acumula as etapas concluídas; a grade conta em grupos de 24, não pode ser preenchida por garrafa que não completou as etapas. Pare qualquer estação no código para observar a acumulação. 
**Terminal de fluidos personalizável:** dois tanques configuráveis, sensor digital de nível alto, bomba, válvula e ligação ideal em L/s. O caudal só existe quando bomba e válvula estão ativas; o volume é conservado. O exemplo interrompe o PLC na meta de nível.
Para criar um circuito adicional: instale dois tanques, uma bomba e uma válvula; atribua endereços de I/O; no painel Transferência de fluidos selecione os quatro equipamentos, defina caudal virtual e clique Ligar circuito. Configure a lógica no PLC. Tanques mantêm nível entre zero e a capacidade; limite alto fornece uma entrada digital.

## Academia e materiais
Oito cursos próprios (24 lições e 40 perguntas explicadas): eletricidade, Ladder, ST/GRAFCET, pneumática, fábricas, SCADA, redes e manutenção.
Abra uma lição, resolva a prática, marque a conclusão e faça o teste. A aprovação requer 3/5. O progresso e as últimas tentativas são guardados no navegador; os cursos podem ser descarregados em Markdown.
Em Academia e cursos clique Importar materiais. Escolha categoria, ficheiros (até 15 por operação, 30 MB/ficheiro) e, opcionalmente, um título. A biblioteca suporta PDF, Word, Excel, PowerPoint, formatos OpenDocument, texto/Markdown/CSV, imagens, áudio, vídeo e ZIP. O ficheiro é armazenado em IndexedDB, não apenas o nome. PDF/imagens/texto/multimédia têm pré-visualização conforme o browser; formatos Office e ZIP podem ser descarregados. Pesquise, filtre, descarregue ou elimine individualmente. Os materiais não são enviados a um servidor e não integram a exportação JSON dos projetos. Se mudar de navegador/origem ou limpar dados, a biblioteca pode desaparecer; conserve cópias.

## Limites e segurança
Geometrias Three.js originais, genéricas, com materiais PBR, não modelos CAD certificados nem equipamentos de fabricantes. O casco dos tanques é parcialmente transparente para observar o nível. As simulações são modelos educativos idealizados, não cálculos de tubagem, contactos elétricos reais ou validação de segurança. Centrifugadora, compressor, tubagem isolada e terminal HMI no catálogo personalizável são elementos de cenário/indicação; as operações de tratamento avançado permanecem nos laboratórios de referência. Os esquemas Ladder, GRAFCET, elétricos e HMI 2D continuam adequados à programação, comando e análise. WebGL depende da GPU/browser; a vista isométrica de reserva está disponível para a fábrica. 
