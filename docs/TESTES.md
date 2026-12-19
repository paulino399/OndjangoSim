# Testes da V1.2

Executar npm test e npm run build (Node >=20; Three.js e dependências opcionais instaladas via npm install). 
- Regressão dos 57 testes anteriores: CRUD, persistência, esquema, PLC LD/FBD/ST/SFC/GRAFCET, CC/CA, processo, pneumática, montagem, cloud mock, etc.
- Novos testes: limites e colisões da fábrica, fluxo de peças, sensor, AQ proporcional, validação de sub-rede, protocolos Modbus/MQTT, latência e timeout, OPC UA/Ethernet virtual, alarmes, histórico, receitas, integração das três fases, JSON e renderização.
- Gateway: teste real no localhost de Modbus TCP, Ethernet TCP e API HTTP com destinos autorizados e rejeição de escritas.
- Ensaios opcionais MQTT e OPC UA: node scripts/gateway/test-protocols.mjs (broker/servidor de teste locais, sem contacto com hardware).

## Teste de navegador

Instale Playwright apenas para os testes:
```
npm install --no-save playwright
npx playwright install chromium
```
Com o servidor ativo, npm run test:browser. Este teste usa o projeto integrado: edição HMI, pulso, setpoint, alarme, CSV, WebGL, produção, rede, gateway e persistência. A verificação manual inclui tema claro/escuro, janela estreita, edição de esquemas antigos, impressão, exportações e experiência de utilização. A ligação Supabase real continua pendente (RLS com duas contas antes de produção). A ligação física do RTU e qualquer PLC real não foram testadas.

Veja RESULTADOS_DOS_TESTES.txt e RESULTADOS_BROWSER_GATEWAY.txt.

## V1.4 — Academia prática
`npm test` executa também os testes de comissionamento: Ladder e ST nos dois cenários, programa vazio, interbloqueio virtual, permissivo após emergência, avarias, medidas, reparação, modelos importáveis e validação de origem única. Para repetir a aceitação no navegador com o servidor ativo: `npm run test:browser:v14`. O script testa as rotas reais, WebGL, os controlos do painel, código PLC editado, relatório CSV e diagnóstico com persistência do projeto. V1.3: `npm run test:browser:v13`.

## V1.5 — Linha de enchimento e Ladder
O programa de referência é avaliado em nove critérios reais. Os testes unitários também verificam volume e TON, alteração de preset, rejeições, programa vazio, emergência, sensor, rastreio de contactos e importação. O teste de navegador é npm run test:browser:v15, com o servidor ligado e Playwright instalado.

## V1.6 — Processos industriais

126 testes automatizados (106 anteriores + 20 novos). Incluem 9 critérios por cenário em Ladder e ST, exercício sem programa, avaria, vistas, sete produtos, 24 garrafas/grade, quatro grades/palete, permissivos, balanço de material e capacidade do estacionamento. Executar `npm test`. O script `scripts/browser-smoke-v16.mjs` verifica os cinco cenários, WebGL, HMI, alteração de produto, exportação CSV e ensaios.

## V1.7 — Processos avançados

140 testes automatizados (126 anteriores + 14 novos). Incluem 9 critérios por cenário avançado em LD e ST, compatibilidade dos endereços antigos, balanço de doses/grades/paletes, dependência da lavadora, acumulação de armazém, lotes rejeitados, quarentena, filtro, reconhecimento de alarmes, histórico, HMI e exportação. `scripts/browser-smoke-v17.mjs`: sete ambientes 3D, HMI, alarmes, CSV, ensaios e largura móvel verificados em Chromium.
