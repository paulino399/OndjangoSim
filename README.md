# OndjangoSim / IndustrialLab v3.0.0 — Realismo Industrial 3D

**Versão completa e consolidada.** Inclui o site, a célula RC-711, os dez projetos adicionais, a academia, a fábrica 3D, a configuração de PLC, a rede virtual, os editores PLC/HMI, a nuvem e os ficheiros de formação.

## Arranque rápido no Windows
1. Crie uma cópia de segurança da instalação antiga e dos seus projetos.
2. Extraia o ZIP para uma pasta independente, por exemplo `D:\OndjangoPLC\OndjangoSim-v3.0`.
3. Abra um PowerShell na pasta onde está o `package.json`.
4. Execute `npm start` (ou faça duplo clique em `Iniciar-OndjangoSim.bat`).
5. Abra `http://localhost:5173`. Reutilize a mesma URL/origem do navegador para aceder aos projetos locais e à configuração Supabase existentes.

O motor Three.js está incluído em `public/vendor`; para o modo local não precisa executar `npm install`. Para o gateway opcional, instale as dependências. Requer Node.js 20+ e navegador com WebGL 2.

## Gráficos
- 51 tipos de equipamentos industriais e 38 referências elétricas com materiais PBR, geometria procedural detalhada, arestas arredondadas e iluminação de estúdio.
- 17 cenas 3D da academia, célula RC-711 em GLB, estações, fábrica editável e campus industrial.
- Qualidade Eco / Full HD / Ultra 4K e exportação PNG **nativa** de 1920 × 1080 ou 3840 × 2160. Resolução ao vivo depende da dimensão do visor e da GPU.
- Os modelos originais têm aparência industrial, mas não são digitalizações certificadas de máquinas reais nem CAD oficial de fabricantes.

Veja [GUIA V3.0](docs/GUIA_V30.md) para os projetos, o modo de demonstração e a migração. Não repita as migrações Supabase se a base de dados já está a funcionar.

---

# IndustrialLab / OndjangoSim v2.2.0 — Autenticação e recuperação de conta

**Novidades:** confirmação de email por link ou código OTP, reenvio de confirmação, recuperação de palavra-passe, tratamento de links expirados e mensagens de autenticação em português. A sincronização da V2.1.1 e os módulos industriais permanecem. Consulte [Guia V2.2](docs/GUIA_V22.md) e os modelos de email opcionais em supabase/email-templates. Não execute novamente as migrações se a nuvem já funciona.

---

# IndustrialLab V2.1.0 — Construtor industrial IL-2100

A V2.1 amplia o catálogo de 39 para 51 tipos de equipamentos, com 12 modelos de mecânica, pneumática e hidráulica; acrescenta planta de instalação em escala, instalação por clique na planta ou no ambiente 3D, grelha e rotação, quatro módulos de construção, qualidade gráfica ajustável e circuitos de atuação com pressão e fim de curso no PLC. A bancada IL-2100 inclui programa ST e HMI de demonstração. O campus IL-2000 da V2.0 e os projetos anteriores continuam disponíveis.

**Executar:** `npm start` → `http://localhost:5173` → **Construir nova fábrica** ou **Bancada de atuação · V2.1**. Consulte o [Guia V2.1](docs/GUIA_V21.md). A simulação é educativa, não é um projeto industrial certificado.

# IndustrialLab V2.0.0 — Campus IL-2000

O campus de 3 456 m² tem 113 equipamentos e dez setores integrados, incluindo tratamento de água, CIP, receção de materiais e manutenção. Inclui 39 tipos de máquinas, modelos GLB originais com materiais PBR e animação, importação de GLB/glTF auto-contidos, aceleração virtual e congestionamento, stock de embalagens, indicadores energéticos estimados e HMI/PLC de formação. As funções anteriores estão preservadas.

**Executar:** `npm start` → `http://localhost:5173` → **Campus industrial IL-2000 · V2.0**. Consulte [Guia V2.0](docs/GUIA_V20.md) e o exemplo `examples/factory-campus-v2.json`. A simulação é didática, não uma instalação industrial certificada.

# IndustrialLab V1.9.0

A versão V1.9 acrescenta o complexo industrial IL-901, com 73 equipamentos, 6 áreas e 1 824 m² virtuais: preparação, engarrafamento, utilidades, diesel, paletização/stock e expedição. O mesmo PLC virtual controla os processos e comunica com o HMI e a rede simulada. Novos movimentos mecânicos, 35 modelos industriais e 38 modelos elétricos, materiais PBR, vistas setoriais e falhas injetáveis. Os cursos, materiais e projetos anteriores permanecem incluídos.

**Começar:** `npm start` → `http://localhost:5173` → Complexo industrial integrado 3D. Ver [Guia V1.9](docs/GUIA_V19.md). Exemplo importável: `examples/factory-campus.json`. Projeto de formação, não instalação industrial certificada.

# IndustrialLab V1.8.0

A versão V1.8 acrescenta uma Academia de oito cursos, materiais importáveis com IndexedDB, 38 modelos elétricos 3D interativos, 31 tipos de máquinas, linha de bebidas e terminal de fluidos personalizados, quadro elétrico e vistas de processo 3D. Consulte [Guia V1.8](docs/GUIA_V18.md).

```bash
npm start
# http://localhost:5173
npm test
npm run build
```

As versões e instruções anteriores estão preservadas abaixo.

# IndustrialLab v1.7.0

**Design. Assemble. Program. Simulate.**

Laboratório virtual de automação industrial. Esta versão consolida as fases V0.1–V1.7 numa aplicação web modular, original e executável localmente, com editores e modelos de simulação didáticos. Não é um software certificado de engenharia ou segurança funcional.

## Novidades da V1.7 — Processos avançados e supervisão

- **BV-411:** preparação virtual por lotes (dosagem, mistura, análise, transferência/descarte), lavadora de grades retornadas, circuito de garrafas, rastreio de lotes, grades e paletes, armazenamento e expedição com bloqueio de capacidade.
- **DS-511:** filtro com saturação e manutenção virtual, centrifugadora, tanque de quarentena, análise, destinos conforme/não conforme e balanço.
- Os cenários BV-401 e DS-501 da V1.6 continuam acessíveis e mantêm os seus endereços PLC; as novas referências BV-411 e DS-511 são projetos independentes.
- Os sete cenários da família Academy têm modelos 3D originais com materiais PBR procedurais, superfícies texturadas, transportadores de rolos, proteções, equipamentos auxiliares e visualização de atuação. Nos cenários avançados existem novos modelos específicos e atalhos de câmara, com opção de ocultar etiquetas.
- Todos os sete processos dessa família têm tendências, tempo autorizado, taxa de produção, alarmes ativos/reconhecidos e histórico. Os dois avançados acrescentam rastreabilidade, balanços e exportação CSV.
- 140 testes automatizados aprovados. Os sete cenários foram verificados num navegador Chromium com WebGL; os dois avançados passam 9/9 critérios em LD e ST.
- Consulte [Guia V1.7](docs/GUIA_V17.md).

## Novidades da V1.6 — Fábricas e processos industriais

- **BV-401**: preparação virtual, desencaixotadora, lavadora, inspetora de vazios, enchedora, capsuladora, rotuladora, inspetora final, encaixotadora (24 garrafas por grade) e paletização (4 grades por palete virtual). Seleção de sete produtos identificados por nome e cor, sem logos ou fórmulas comerciais.
- **DS-501**: carga, tanques de diesel bruto/tratado, separador centrífugo, bombas, válvulas, rejeitos, descarga, permissivos e balanço de volume virtual.
- **TR-601, MX-701, PK-801**: triagem por cor/altura, dosagem e mistura, parque de estacionamento automático.
- Cada processo possui cenário 3D original, sensores e atuação ligados ao interpretador PLC, programas de referência LD/ST, supervisão HMI, mapa de E/S, comandos de processo, medições virtuais, diagnóstico, nove ensaios e exportação CSV.
- Consulte [Guia V1.6](docs/GUIA_V16.md) para a sequência de cada instalação e os seus limites.

## Novidades da V1.5 — Máquina e Ladder simultâneos

- A página inicial dá acesso direto à demonstração FL-301 — linha de enchimento de garrafas; três laboratórios de comissionamento disponíveis no catálogo.
- Simulação e Ladder em tempo real na mesma vista nos três laboratórios. O diagrama usa os contactos efetivamente avaliados pelo motor PLC, com segmentos energizados, bobinas, temporizadores e contadores.
- A estação FL-301 inclui pórtico, garrafas transparentes, esteira, sensor fotoelétrico virtual e válvula de enchimento, modelados proceduralmente em Three.js. O motor de processo determina posições, volume, produção conforme e rejeições.
- Programa Ladder com cinco redes: retenção, TON, válvula, motor e proteção. TON nominal de 3 segundos; os testes verificam o programa realmente executado.
- Vista de foco em ecrã inteiro, controlos, E/S e acompanhamento do processo; adaptação para janelas pequenas.
- Consulte [Guia V1.5](docs/GUIA_V15.md). As funcionalidades anteriores continuam acessíveis.

## Novidades da V1.4 — Academia prática

- Catálogo de máquinas com dois laboratórios completos de programação e comissionamento: transportador de caixas CV-101 e célula robotizada RB-201; acesso direto à estação HMI PS-101.
- Ambiente de trabalho integrado: missão, visualização 3D, planta superior e câmera ao nível do chão, quadro de comando, monitor de E/S, editor Ladder/ST, esquema funcional e relatório.
- Três modos: programar a máquina, demonstração com solução de referência e diagnóstico de avarias.
- Botões START, STOP, E-STOP e RESET; atuação virtual com interbloqueios, medidas simuladas de 24 V, quatro avarias e reparação virtual.
- Nove ensaios executam o programa real do utilizador em instâncias isoladas do simulador; exportação dos resultados em CSV.
- Consulte [Guia V1.4](docs/GUIA_V14.md) para começar pela Academia prática.

## Novidades da V1.3

- **Célula robotizada**: modelos 3D originais de transportadores de rolos, robô articulado, pórticos, quadros, torres luminosas, proteções e paletes. Os materiais, iluminação e sombras são calculados em WebGL.
- **HMI profissional**: estação PS-101 de três bombas, com sinótico hidráulico, pressão/caudal/demanda, estados de bombas, alarmes, gráficos, receitas e ecrã inteiro. O programa ST controla a planta virtual em malha fechada.
- Em **Projetos de exemplo**, escolha **Célula robotizada de paletização** ou **Estação de pressurização · HMI profissional**. Não é necessário importar ficheiros manualmente.
- Consulte [Guia V1.3](docs/GUIA_V13.md) para endereços, operação e limites.
- Os modelos são paramétricos e didáticos, não ativos CAD de fabricantes nem um solver de dinâmica robótica/hidráulica certificado.

## 1. Instalação rápida (Windows, Ubuntu, macOS)

Requisito: Node.js 20 ou superior (inclui npm). Three.js está incluído em public/vendor; npm instala a dependência e, opcionalmente, MQTT, OPC UA e SerialPort para o gateway experimental. O modo virtual não necessita de servidor externo.

1. Extraia o ZIP.
2. Abra a pasta `IndustrialLab-v1.7` no VS Code.
3. No terminal da pasta, execute:

```bash
node -v
npm -v
npm install
npm run dev
```

4. Abra **http://localhost:5173**. Não feche o terminal enquanto usa o programa.
5. Para parar o servidor: Ctrl+C.

Se o Windows bloquear npm.ps1, use `npm.cmd install` e `npm.cmd run dev` no PowerShell ou use CMD. Não é necessário alterar a política de segurança. No Ubuntu, execute os comandos normais.

**Não abra index.html por duplo clique.** A aplicação utiliza módulos JavaScript servidos por HTTP. O servidor só escuta em localhost. Para mudar a porta: `npm run dev -- --port 8080`.

## 2. Primeiro teste

1. Abra **Projetos de exemplo** no menu.
2. Crie o modelo **Motor — arranque e paragem**.
3. Abra **Projeto elétrico** e observe o esquema de comando/potência. No comando, selecione S1 e acione-o; analise a lógica CC. Largue S1 e confirme a retenção quando K1 estiver energizado.
4. Abra **Programação PLC**. Veja as duas redes de auto-retenção e sinalização.
5. Abra **Simulação industrial**, clique **Executar** e ative Marcha. O motor e a lâmpada respondem às saídas PLC. Desative Marcha; o motor permanece ligado. Ative Paragem; ambos desligam. Experimente a emergência simulada.
6. Abra **Mapeamento de E/S**. Veja a associação dos dispositivos aos endereços.
7. Abra **Montagem virtual**. O exemplo tem dois perfis DIN com componentes reais de catálogo genérico. Pode adicionar, mover numericamente, ligar cabos e ver a projeção isométrica.
8. Abra **Aprendizagem** e valide o programa atual no exercício de auto-retenção.

Os 19 modelos anteriores continuam disponíveis. Os dez laboratórios têm sessões próprias e há 29 JSON de exemplo em examples/.

## 3. Módulos disponíveis

| Versão | Conteúdo funcional |
|---|---|
| V0.1 | Dashboard, projetos CRUD, temas, filtros, catálogo 38 referências, dados locais, JSON |
| V0.2 | Editor SVG comando/potência, arrastar, grelha, zoom/scroll, terminais e fios, rotação, etiquetas, parâmetros, copiar, desfazer/refazer, exportação SVG/PNG e impressão/PDF, análise ideal CC |
| V0.3 | LD com redes série/paralelo, tabela de variáveis, bobinas, SET/RESET, TON/TOF/TP, CTU/CTD, flancos, comparadores e aritmética; execução e monitorização |
| V0.4 | Mapeamento de E/S, equipamento interativo e motor de processo discreto, motor/transportador/bomba/depósito/sensores, velocidade, ciclo único, RUN/PAUSE/reset e CSV |
| V0.5 | Quadro em mm, calhas DIN, montagem, cabos, propriedades, validação de limites/sobreposições e vista isométrica |
| V0.6 | FBD baseado nas redes LD, ST restrito, SFC linear, exercícios e progresso local, Supabase opcional com Auth, projetos cloud, partilha de leitura e backup Storage |
| V0.7 | Pontes esquema ↔ PLC, diagnóstico transversal, referências do esquema para o quadro, validação de origem única, atualização cloud condicional |
| V0.8 | Análise nodal CC/CA, RLC, trifásico, transformador e variador ideal, fusível, multímetro, osciloscópio, arranque direto/inversão/estrela-triângulo; cilindro e válvulas pneumáticas |
| V0.9 | LD e FBD gráficos editáveis, blocos e funções reutilizáveis, GRAFCET paralelo, ST com IF/FOR/WHILE, AI/AQ, aliases, Watch Table e histórico CSV |
| V1.0 | Three.js/WebGL, editor de fábrica, máquinas e fluxo de peças, colisões AABB, sensores/atuadores PLC |
| V1.1 | Rede virtual com IP/sub-rede, Modbus TCP/RTU, MQTT, OPC UA e Ethernet, latência/timeout/falha, gateway real de leitura configurável |
| V1.2 | HMI editável, operação virtual, tendências e histórico de sessão, alarmes reconhecíveis, receitas, relatórios CSV/HTML |
| V1.3 | Célula 3D robotizada detalhada e sinótico HMI de pressurização |
| V1.4 | Academia prática, dois laboratórios, comissionamento, diagnóstico virtual e nove ensaios automáticos |
| V1.5 | Enchimento de garrafas, visualização 3D e Ladder simultâneos, TON e produção virtual |
| V1.6 | Cinco novos processos industriais integrados na Academia, HMI dedicada e modelos 3D |
| V1.7 | Dois laboratórios avançados, preparação e rastreabilidade, quarentena e qualidade, tendências e alarmes, materiais PBR |

O modo educativo implementa um subconjunto definido; não equivale à totalidade das normas IEC 61131-3 nem a um ambiente industrial comercial. Leia [LIMITES.md](docs/LIMITES.md).

## Novo: primeira fábrica integrada

1. Crie o exemplo **Fábrica integrada 3D + PLC + SCADA** em Projetos de exemplo.
2. Em **HMI e SCADA**, clique **Entrar em operação**, depois Marcha, ou aplique a receita Produção rápida. Defina um setpoint (por exemplo 75).
3. Abra **Fábrica 3D**, execute e observe peças do alimentador até à estação de recolha. Pode orbitar, aproximar, selecionar e editar equipamentos.
4. Abra **Redes industriais** e observe o tráfego simulado. Desligue um nó para observar timeout e perda de comunicação. 
5. Volte ao HMI e teste setpoint superior a 80, reconhecimento de alarme, paragem e exportação.

Os módulos anteriores permanecem disponíveis. Guia completo: [GUIA_V10_V12.md](docs/GUIA_V10_V12.md).

## 4. Comandos

| Comando | Resultado |
| --- | --- |
| `npm install` | Instala Three.js e adaptadores opcionais (gateway) |
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes automatizados |
| `npm run build` | Gera dist/ |
| `npm run preview` | Serve dist/ |
| `npm start` | Servidor local |
| `node scripts/gateway/mock-modbus.mjs` | Servidor de teste Modbus local, somente leitura |
| `npm run dev -- --gateway scripts/gateway/config.example.json` | Ativa gateway de leitura com o destino localhost explicitamente autorizado |
| `npm run test:browser` | Teste de aceitação V1.2 (requer Playwright instalado e servidor em execução) |
| `npm run test:browser:v13` | Teste da célula robotizada e HMI dedicado |
| `npm run test:browser:v14` | Teste da Academia prática |
| `npm run test:browser:v15` | Teste do enchimento, Ladder em tempo real e interface adaptativa |

**Gateway:** desligado por predefinição. Só leitura, destinos fixos em ficheiro do operador, não provenientes de projetos importados. O modo virtual não contacta PLC reais. Não exponha o servidor na rede. Consulte [GATEWAY.md](docs/GATEWAY.md).

## 5. Supabase (opcional)

A aplicação funciona sem ligação à nuvem. Para configurar:

1. Crie um projeto Supabase de desenvolvimento e copie o URL HTTPS e a chave pública publishable (ou legacy anon).
2. No SQL Editor, execute `supabase/001_foundation.sql` e depois `supabase/002_cloud.sql`, uma única vez, num projeto novo. Não use service_role no frontend.
3. Na aplicação, abra **Nuvem e partilha** e configure URL/chave.
4. Crie uma conta ou inicie sessão. Se necessário, confirme o email.
5. Selecione projeto local e sincronize. Faça backup privado e restaure pelo UUID.
6. Para partilhar em leitura, o proprietário indica o UUID de outro utilizador já registado, e pode revogar o acesso.

Não foi ligada uma instância real nesta entrega: a integração foi testada com respostas simuladas. A aplicação das migrações e os testes de RLS com duas contas são obrigatórios antes de produção. A sessão fica em memória, a configuração pública local. A sincronização é explícita; importar com ID já existente cria cópia. Atualizações cloud usam comparação de updated_at entre leitura e escrita para detetar alterações concorrentes nesse intervalo. Não existe merge automático. Não há edição concorrente em tempo real.

## 6. Publicação GitHub e Vercel

O ficheiro vercel.json configura build estático: Framework Other, Build Command npm run build, Output dist. Importe um repositório seu na Vercel, use HTTPS. Não existe deployment já publicado.

```bash
git init
git add .
git commit -m "IndustrialLab v1.7.0"
git branch -M main
git remote add origin https://github.com/SEU-UTILIZADOR/industriallab.git
git push -u origin main
```

Substitua o URL pelo do seu repositório. Nunca inclua segredos.

## 7. Estrutura

```text
IndustrialLab-v1.7/
├── index.html, package.json, package-lock.json, vercel.json
├── public/                 Identidade visual
├── src/
│   ├── main.js             Navegação e CRUD original
│   ├── core/               Projetos, validação, persistência, modelos, locale
│   ├── data/components.js  Biblioteca de componentes
│   ├── modules/
│   │   ├── electrical/     Grafo lógico CC e validação
│   │   ├── plc/            Runtime LD/FBD/ST/SFC + parser ST
│   │   ├── graph/          Grafos LD/FBD e GRAFCET
│   │   ├── analysis/       Análise nodal quantitativa
│   │   ├── pneumatic/      Cilindro, válvula e sensores
│   │   ├── integration/    Pontes e diagnóstico
│   │   ├── factory/        Física de produção e sensores 3D
│   │   ├── network/        Protocolos e diagnóstico virtual
│   │   ├── hmi/            Supervisão, alarmes e histórico
│   │   ├── simulation/     Modelo de processo, sincronização
│   │   ├── io/             Mapeamento e restrições
│   │   ├── assembly/       Quadro e validação
│   │   ├── learning/       Exercícios e avaliação
│   │   └── cloud/          Adaptador REST Supabase
│   └── ui/workbench/       Interfaces, SVGs, eventos e controlador
├── scripts/                Servidor local, build e gateway experimental
├── tests/                  Verificação automatizada
├── docs/                   Documentação e especificação original
├── examples/               19 projetos importáveis
├── supabase/               Migrações e guia RLS
└── dist/                   Build pronto a servir
```

## 8. Persistência e compatibilidade

Usa a mesma chave local e schemaVersion 1 da v0.1: os projetos antigos de fundação vazios são válidos. Os domínios novos incluem estruturas específicas, e importações inválidas são rejeitadas. Faça exportação JSON antes de substituir a aplicação. Os dados dependem da origem (protocolo/host/porta e perfil do navegador), não do caminho da pasta extraída. Apagar dados do navegador remove projetos locais. As simulações e o histórico de desfazer são estados de sessão; as configurações de engenharia são guardadas automaticamente. As outras linguagens estão disponíveis como subconjuntos, sem tradução FR/EN da interface.

## 9. Documentação
- [Guia V1.0–V1.2](docs/GUIA_V10_V12.md)
- [Gateway experimental](docs/GATEWAY.md)
- [Guia V0.7–V0.9 (módulos anteriores)](docs/GUIA_V07_V09.md)
- [Guia de utilização](docs/GUIA_DE_UTILIZACAO.md)
- [Arquitetura](docs/ARQUITETURA.md)
- [Semântica PLC](docs/PLC.md)
- [Limites de engenharia](docs/LIMITES.md)
- [Roadmap e estado real](docs/ROADMAP.md)
- [Testes de aceitação](docs/TESTES.md)
- [Configuração Supabase](supabase/README.md)
