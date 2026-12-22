# OndjangoSim 3.0 — Realismo industrial e consolidação

## 1. Instalação / preservar dados do utilizador
Descompacte o ZIP numa **pasta nova**. Não elimine a instalação anterior até verificar tudo.
Use Node.js 20 ou superior. A partir da pasta que contém package.json, execute `npm start` ou `npm.cmd start` (se o PowerShell bloquear ficheiros .ps1). Em alternativa use o ficheiro BAT. Abra http://localhost:5173.
O servidor usa ficheiros estáticos incluídos no ZIP e só escuta no computador local. Não precisa instalar dependências para os simuladores locais; as dependências opcionais são para integração externa/gateway e geração de GLB.

Os dados locais e a configuração cloud são guardados no navegador; utilize a mesma origem http://localhost:5173, o mesmo perfil de navegador e a mesma conta. Antes da atualização, exporte os projetos que não pode perder. Mantenha a URL e a chave **pública publishable/anon** do seu Supabase; nunca use a service_role. Não aplique novamente as migrações num Supabase que já está configurado. Se necessário, siga GUIA_V22.md para confirmação / recuperação.

## 2. Operação gráfica
Cada vista 3D principal tem uma barra Qualidade: Eco (menor resolução e sombras desligadas), Full HD, Ultra 4K (maior resolução de renderização e sombras). Pode rodar/zoomar a câmara como antes; botão de ecrã inteiro. PNG HD e PNG 4K exportam o conteúdo 3D, sem os painéis de Ladder/HMI, em 1920×1080 e 3840×2160 respetivamente. A câmara exportada mantém o enquadramento do ambiente, adaptado à proporção 16:9. A resolução ao vivo é limitada pelo tamanho da viewport, GPU e modo escolhido; não confundir resolução de exportação 4K com monitor 4K ou 60 fps. Um computador com WebGL 2 e GPU dedicada é recomendado para cenas grandes e Ultra; se necessário selecione Eco.

As cenas usam meshes reais tridimensionais e animações mecânicas. A geometria foi criada por código e GLB original, sem CAD proprietário ou fotografias de equipamentos usadas como falsos modelos. Materiais com rugosidade, metalicidade, microtexturas e reflexos por PMREM. A renderização offline das imagens do catálogo é ilustrativa (o Blender e o WebGL usam motores de iluminação diferentes).

## 3. Projetos adicionais completos
Na secção Laboratórios práticos selecione o modo Demonstração (programa de referência) ou Comissionamento (montagem preparada para programar). Use outros projetos JSON importáveis em examples/ se preferir.

| Projeto | Pasta de exemplos |
|---|---|
| Triagem entre caixas grandes e pequenas | 01 |
| Sistema a eventos discretos com carrinho e transferência | 02 |
| Elevador de três pisos | 03 |
| Transportador com separação temporizada | 04 |
| Inspeção por visão e expulsor de refugo | 05 |
| Lavagem automática de veículos | 06 |
| Embalagem automática em caixas | 07 |
| Armazém automático AS/RS | 08 |
| Célula de furação | 09 |
| Dosagem e pesagem de granulado | 10 |

Os exemplos e mapas E/S estão em examples/laboratorios. Os cenários anteriores (bebidas, diesel, triagem por cor/altura, mistura, estacionamento, enchimento, motores etc.) estão também incluídos em examples/ e na academia.
A célula RC-711 tem entrada no menu Célula robotizada 3D, modo de referência e montagem para programar; em examples/RC-711 estão os dois JSON e o mapa de E/S.

## 4. Outros módulos
- Fábrica 3D e construtor: 51 tipos de equipamento; campus integrado; transportadores, sensores, robôs, válvulas e paletização. Catálogo elétrico de 38 referências, editor de quadros e circuitos de atuação. Importação GLB/glTF.
- Configuração de softwares PLC: ambiente didático próprio de seis famílias (Siemens, Schneider, Rockwell, CODESYS, Delta e Omron). 12 exemplos demonstração/prática, em examples/configuracao-plc. Não instala nem reproduz exatamente interfaces proprietárias.
- Simulação de redes: topologias configuráveis com configuração de IP, DHCP, VLAN, rotas, CLI didática e diagnóstico. 12 exemplos, em examples/redes. Não é Cisco Packet Tracer nem suporta todos os protocolos/dispositivos reais.
- Ladder, ST, GRAFCET, FBD, HMI/SCADA, comunicação industrial virtual, cursos e exercícios existentes.
- Conta, projetos locais, sincronização/backup e restauro Supabase preservados.
- A comunicação com PLC real é experimental, com gateway opcional separado; consulte GATEWAY.md.

## 5. Segurança e validação
Projeto de ensino, não certificado para controlar máquinas reais. Os modelos são representações geométricas originais, não CAD oficial com certificação dimensional. A aparência e o desempenho dependem da GPU. Os testes automatizados de lógica/geometry não substituem teste interativo no computador do utilizador.
`npm test`: executa testes JavaScript. `npm run build`: cria uma pasta dist/ estática.
