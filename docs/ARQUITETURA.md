# Arquitetura v1.7

HTML/CSS/ES Modules com Three.js local e adaptadores Node opcionais. Node.js serve o desenvolvimento e gera dist/ estático. UI original, tema escuro/claro e navegação hash compatível com hospedagem estática. As áreas de engenharia partilham um único projeto ativo; controlos de runtime são de sessão e configuração é guardada no repositório.

Camadas independentes:
- core/project.js e module-shape.js: esquema JSON versionado, segurança de campos, limites e normalização.
- core/storage.js: CRUD local, validação antes de gravar, migração não destrutiva da fundação (mesma schemaVersion).
- core/templates.js: 19 configurações de demonstração.
- data/components.js: 38 referências, símbolos simplificados e metadados.
- modules/electrical: grafo de terminais, posição, fios e avaliação booleana CC independente.
- modules/analysis: análise nodal modificada por impedâncias complexas, fonte V/f e transformador ideal.
- modules/graph: ordem topológica e execução de redes acíclicas, marcação GRAFCET e funções puras.
- modules/pneumatic: estado agregado de pressão, força, curso e sensores.
- modules/integration: pontes de sinais, avaliação CC antes/depois do PLC e exclusividade de entradas.
- modules/factory: física plana determinística com subpassos de 20 ms, AABB e sensores; UI Three.js/WebGL sem recurso obrigatório a backend.
- modules/network: codecs Modbus e MQTT, estado virtual, IP, latência e timeout, interfaces PLC.
- modules/hmi: sinótico, histórico limitado, alarmes, receitas e comandos virtuais.
- scripts/gateway: serviço local opcional com autorização por ID predefinido, só leitura, sem comandos reais a atuadores.
- modules/plc: scan, runtime, validação, AST ST controlada.
- modules/simulation: leitura de equipamentos, I/O, scan PLC, atualização de saídas, integração de processo e eventos.
- modules/io: restrições de direção e associação.
- modules/assembly: geometria, calhas, montagem e validação.
- modules/training: definição de laboratórios, interbloqueios virtuais, avarias, medições, programas de referência e avaliação isolada.
- modules/learning: exercícios e avaliação funcional.
- modules/cloud: REST Supabase com Auth/JWT, configuração pública e operação manual.
- ui/workbench: vistas e controlador; guarda configuração por transação de edição local, historiza snapshots e atualiza DOM de saída sem recarregar página inteira a cada scan.

Contrato JSON: schemaVersion=1, id, name, description, type, createdAt, updatedAt, modules. Domínios adicionais opcionais: electrical.analysis, plc.graphs/functions/grafcet/watch, pneumatic, integration.links, factory, network, hmi e training. Domínios base: electrical.control/power (components, connections), PLC (language, networks, variables, st, steps), assembly (cabinet, rails, components, connections), simulation (equipment, settings.cycleMs), io (mappings). Validação estrutural protege renderização; erros de engenharia podem ser armazenados enquanto o utilizador edita e são reportados antes de executar.

Ordem do scan de simulação: ler entradas manuais, elétricas, pneumáticas, 3D e rede a partir do estado anterior → mapeamento → executar lógica → aplicar saídas aos componentes → avançar fábrica, rede, pneumática e processo → amostrar variáveis e alarmes HMI → registar comutações. Passo e tempo real desacoplados. Validação ocorre antes de cada scan; pausa em caso de erro.

Back-end futuro já configurável: Supabase Auth REST, PostgREST, Storage privado; RLS separa owner e recipient. Não há deployment real verificado. Os projetos locais permanecem independentes de contas cloud e devem ser exportados.

- modules/booster: modelo hidráulico de primeira ordem, três bombas independentes, feedback de pressão e caudal e estados de operação.
- ui/workbench/factory-models.js: geometrias paramétricas e cinemática visual do braço; booster.js: consola original de operação.

## Academia prática
O cenário e modo de cada laboratório ficam em modules.training. O estado de botões, avarias e medições pertence ao runtime; o programa pertence ao projeto. A avaliação usa cópias isoladas do projeto e instâncias novas do motor de simulação, sem alterar a sessão em curso. A atuação física virtual passa por permissivos distintos do valor PLC, de modo que uma ordem de saída não garante movimento em caso de avaria.

## Linha FL-301 e visualização em tempo real
modules/filling contém a planta dedicada: a coordenada das garrafas determina B1, a saída efetiva KM1 desloca as garrafas, e YV1 aumenta o volume enquanto a garrafa se encontra na posição de enchimento. Os permissivos virtuais são aplicados em modules/training; o motor de simulação chama stepTraining em todos os ciclos, independentemente do módulo genérico de fábrica. ui/workbench/filling-3d apenas representa o estado e não escreve no PLC; live-ladder apresenta o registo de contactos por ramo do último scan, bobinas e blocos TON/TOF/TP/CTU/CTD. O diagrama fica separado do editor; não é uma lógica paralela inventada pela interface.

## V1.6

- `modules/academy/index.js`: processos determinísticos, sensores e estados de atuação; modelos independentes do motor gráfico.
- `modules/training/index.js`: associação de entradas, permissivos virtuais, programas LD/ST e avaliação.
- `ui/workbench/academy-3d.js`: cenários Three.js parametrizados a partir do estado da planta.
- `ui/workbench/academy-ui.js`: sinóticos HMI, mapas E/S, contadores, etapas e CSV.

## V1.7

- `modules/academy/advanced.js`: modos independentes BV-411 e DS-511, lotes, stocks, quarentena, balanços e rastreabilidade.
- `modules/academy/telemetry.js`: séries de tempo virtual, alarmes por causa, transições e reconhecimento.
- `ui/workbench/academy-telemetry.js`: tendências, indicadores, listas de alarmes, rastreio de produção e dados CSV.
- `ui/workbench/academy-3d.js`: materiais PBR, texturas procedurais, peças e circuitos adicionais ligados à planta.
- A referência avançada usa endereços novos sem modificar a referência standard. A Watch Table permanece limitada a 50 variáveis; o monitor E/S mostra todas.
