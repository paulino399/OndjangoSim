# IndustrialLab V1.7 — Academia avançada

## Instalação e acesso

1. Extrair o ZIP e abrir a pasta do projeto no VS Code.
2. Com Node.js 20 ou superior, executar `npm start` no terminal e abrir o endereço indicado (normalmente http://localhost:5173).
3. Na Academia, selecionar **BV-411 — Fábrica integrada de bebidas · avançada** ou **DS-511 — Terminal de diesel · controlo avançado**.
4. Selecionar demonstração, programação de máquina ou diagnóstico. As versões BV-401 e DS-501 anteriores mantêm os seus programas e endereços.
5. Premir START para iniciar o processo. A vista 3D acompanha o estado real da planta virtual. Pause congela a execução; STOP retira a autorização.
6. Abrir **HMI / Supervisão** para seguir níveis, equipamentos, etapas, alarmes e tendências. Usar **Ensaios e relatório** para verificar o programa numa sessão isolada. A programação pode ser refeita em LD ou ST.
7. O botão Etiquetas permite ocultar/mostrar as etiquetas do cenário. As câmaras ISO, planta e nível do chão, zoom e arrastar permitem examinar a instalação. Nos novos processos existem atalhos de equipamento.

## BV-411 — Fábrica integrada de bebidas

O fluxo de preparação é um modelo abstrato de lote (não é uma formulação comercial).

- A preparação consiste em dosagem virtual (Q0.1), mistura (Q2.2), análise (Q2.3), transferência de lote conforme (Q2.4) ou descarte virtual após rejeição (Q2.5). O depósito de enchimento conserva o balanço de doses.
- O fluxo de garrafas mantém as oito estações da BV-401: desencaixotar, lavar, inspecionar vazios, encher, capsular, rotular, inspecionar final e encaixotar. Os endereços Q1.0–Q1.7 mantêm as funções anteriores.
- A lavadora de grades Q2.1 transforma grades retornadas em grades limpas; não se inicia uma nova grade de produto sem grade limpa. A contagem de garrafas é conservada: 24 por grade.
- Q2.0 paletiza quatro grades; Q2.6 expede a palete virtual. Se o destino não estiver disponível e o armazém estiver cheio, o PLC deve bloquear a próxima palete.
- A rastreabilidade apresenta os lotes de preparação por grade e os IDs de grades por palete; o CSV inclui os últimos registos.
- O operador pode suspender alimentação, preparação ou expedição e injetar garrafa/lote defeituosos. A HMI apresenta o efeito real no processo.
- A seleção de Coca-Cola, Cuca, Eka, Nocal, Rede Cola, 7Up e Sumol continua apenas como identificação virtual de produto. Não são fórmulas licenciadas.
- I4.0–I4.7: grades e fases de lote, espera de paletes. I5.0–I5.1: destino e espaço no armazém. Os restantes endereços são os da BV-401. Consulte o mapa E/S na própria aplicação.

## DS-511 — Terminal virtual de diesel avançado

Modelo exclusivamente didático, com valores e limites relativos, não operacionais.

- O material recebido no tanque bruto é transferido para o circuito virtual de filtro e centrifugadora. A saturação do filtro é uma variável didática que inibe a transferência e pode ser simulada na HMI. Q2.0 é o comando de serviço virtual, sem procedimento físico.
- A fração separada vai para o depósito de quarentena, não diretamente para o tratado.
- Q2.1 realiza a análise abstrata. Q2.2 transfere o lote classificado conforme; Q2.3 direciona o lote virtualmente não conforme aos rejeitos. O controlador impede transferência sem decisão.
- A descarga autorizada e a recolha de rejeitos são controladas como na DS-501. O balanço inclui tanque bruto, quarentena, tratado, rejeitos, material expedido e recolhido.
- I2.0–I2.6: disponibilidade/saturação do filtro, análise, classificação e espaço de armazenamento. Consulte o mapa de E/S.
- O operador pode testar destino/origem indisponível, saturação e lote não conforme. O reconhecimento de alarme não altera a causa.
- Nenhuma unidade, razão de separação, pressão, velocidade, valor-limite ou sequência desta simulação é uma especificação de operação industrial real.

## HMI, tendências, alarmes e relatórios

- Os sete laboratórios da família Academy (BV-401, BV-411, DS-501, DS-511, TR-601, MX-701, PK-801) incluem séries derivadas da planta em tempo simulado. Até 120 amostras de 1 s são retidas em memória.
- Tempo autorizado e produção por minuto autorizado são indicadores de sessão, não OEE industrial certificado.
- Alarmes surgem por condições como falta de origem/destino, capacidade, proteção ou filtro. Reconhecer marca o evento como visto; a condição deve cessar para o alarme desaparecer da lista ativa.
- Exportar produção gera CSV com indicadores, eventos, histórico de alarmes e, nos dois novos projetos, rastreabilidade.
- Os dados da sessão física reiniciam ao reabrir o projeto; a configuração e o código do PLC são guardados no navegador.
- Os modelos 3D originais não são modelos CAD de fabricante. Representam componentes, movimentos, fluxos, níveis e estados derivados do simulador.

## Validação

```bash
npm test
npm run build
```

A versão inclui 29 exemplos importáveis em JSON e os ficheiros-fonte completos. A pasta dist contém a aplicação estática compilada. Os ensaios não alteram a sessão em curso. O gateway e módulos anteriores permanecem incluídos; não utilize qualquer lógica educativa como projeto de segurança ou operação real.
