# Limites e precauções
A V1.7 é um laboratório educativo funcional em escopo reduzido, não uma reprodução ou equivalente completo de TIA Portal, EPLAN, FluidSIM, Factory I/O ou CODESYS.

- Catálogo: símbolos abreviados genéricos e terminais indicativos; não certificados IEC nem modelos de fabricantes.
- Modelo elétrico legado: análise lógica de conexões CC e esquema de potência gráfico. O laboratório numérico separado resolve leis de Kirchhoff CC e CA RMS em regime estacionário, com componentes lineares e referência numérica de 1 GΩ. Não converte automaticamente o desenho IEC em netlist; não calcula transitórios, harmónicos, correntes reais de arranque, saturação, dinâmica de máquinas, proteção real, cabos ou segurança. O fusível é um limiar ideal e os interbloqueios são verificados em software.
- PLC: subconjunto conforme PLC.md; não é runtime industrial real nem suporta código de formatos proprietários.
- Simulação: modelos 2D e 3D educativos. Na fábrica 3D o cenário renderiza Three.js, enquanto as peças se movem no plano XZ, com caixas de colisão AABB e subpassos; não há gravidade, dinâmica de corpos rígidos, rotação de peças durante impacto, atrito ou colisão 3D volumétrica, nem fidelidade CAD. O cilindro pneumático é agregado: pressão de primeira ordem, área, carga e caudal ideal, sem dinâmica de gás ou atrito real.
- Montagem: dimensões genéricas, vista frontal e projeção isométrica de caixas; sem validação de espaçamentos de segurança; o módulo separado Fábrica 3D dispõe de navegação orbital.
- Aprendizagem: sete exercícios e três validações automáticas de programas; progresso local.
- Cloud: cliente REST e SQL configuráveis, não aplicados a um projeto real. RLS e storage precisam de confirmação multiutilizador. Sem colaboração simultânea, migração automática ou partilha pública.
- Português (Portugal) é o idioma da interface. Infraestrutura de locale existente, FR/EN não traduzidos.
- Exportar PDF usa impressão do navegador. SVG/PNG são exportação gráfica; exportações PLC JSON/ST são próprias, não interoperabilidade proprietária.
- Aplicação não certificada para segurança funcional. Não use esquemas ou resultados como projeto executivo ou para operar dispositivos reais.

- Redes: Modbus TCP/RTU e MQTT têm codecs educativos; OPC UA e Ethernet utilizam trocas abstratas no simulador. Não há switch/router/VLAN, simulação de camada física ou tráfego real automático. A telemetria virtual Modbus é representação de leitura de valor, não função de escrita. Gateway opcional só leitura; integração física não validada.
- HMI/SCADA: editor de um sinótico por projeto, alarmes por comparação e reconhecimento, tendências amostradas, histórico em memória de 600 amostras e 400 eventos; não é historiador industrial persistente. Configurações e receitas persistem, mas STOP/reset, troca de projeto e recarga eliminam dados de sessão; exporte antes. Não há funções de segurança ou trabalho em alarmes reais.

## Extensão V1.3
A célula visual usa modelos procedurais e cinemática demonstrativa. Não calcula dinâmica rígida nem colisão do braço com a célula. O painel PS-101 é um sinótico dedicado e a bomba segue um modelo didático de primeira ordem. Consultar GUIA_V13.md.

## Extensão V1.4
Dois cenários completos de comissionamento (CV-101 e RB-201), usando o mesmo motor PLC e os modelos 3D procedurais. O modo diagnóstico insere avarias virtuais discretas. O multímetro é uma representação funcional de estados lógicos, não um solucionador de circuito elétrico. Os nove ensaios verificam um contrato funcional limitado; não certificam o programa, circuito, instalação ou segurança de uma máquina real. A estação HMI PS-101 continua uma instalação separada. Não há edição de CAD avançada, nem ensaio de segurança real.

## Extensão V1.5
FL-301 é um processo dedicado, com geometria procedimental e volume relativo calculado a taxa fixa. Não é uma simulação de dinâmica dos fluidos, pressão, espuma, viscosidade ou geometria CAD de fabricante. O sensor utiliza a posição da garrafa, e as permissões e interbloqueios são virtuais. T1 usa instrução TON Ladder (o referencial ST anterior não inclui blocos TON IEC). A referência atribui 3 s nominais; a resolução do scan pode introduzir quantização do tempo. A estação dedicada não permite reposicionar componentes no editor genérico de fábrica. A vista 2D de contingência tem visualização funcional simplificada. Não se trata de um sistema de segurança certificado ou instruções de operação de equipamento real.

## Extensão V1.6

As quantidades, tempos, capacidades e divisões materiais são relativos e exclusivamente didáticos, sem correspondência a equipamentos ou parâmetros reais. A fábrica representa a preparação abstrata de produto e a linha de embalagem retornável, não a elaboração química ou cervejeira. As marcas identificam produtos virtuais; não são receitas ou logótipos licenciados. Os cinco novos modelos 3D são procedurais e específicos de cada cenário; não são CAD industrial nem uma simulação de fluidos/colisões de alta fidelidade. Os interbloqueios simulados não são proteção certificada nem devem ser utilizados como lógica de segurança de instalação real.

## Extensão V1.7

Os novos equipamentos são abstrações visuais e lógicas de ensino. O modelo de lotes de bebida não reproduz fórmulas, fermentação, pasteurização, CIP ou parâmetros alimentares reais. O filtro, a centrifugação e o controlo de quarentena no diesel usam valores abstratos sem correspondência a propriedades, escalas, segurança ou procedimentos de instalações reais. O reconhecimento de alarmes não elimina causas; as proteções virtuais não constituem segurança funcional certificada. O modelo não é CFD, gémeo digital de engenharia, CAD ou fotorealismo; os resultados dependem do programa PLC e dos modelos simplificados. As tendências guardam no máximo 120 amostras e alarmes/trace são em memória durante a sessão.
