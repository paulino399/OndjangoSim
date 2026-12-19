# IndustrialLab V1.6 — Academia de processos industriais

## Abrir e utilizar

1. Extrair o ZIP, abrir a pasta no terminal e executar `npm start` (Node.js 20 ou superior).
2. Abrir o endereço indicado pelo servidor local, normalmente http://localhost:5173.
3. Na Academia prática escolher o laboratório. Os oito laboratórios existentes incluem cinco novos e os três anteriores.
4. Escolher **Programar máquina** (programa vazio), **Demonstração** (referência LD), ou **Diagnosticar avaria** (referência com falha virtual).
5. Na vista Simulação + Ladder, START inicia o processo; STOP retira a autorização; E-STOP simula emergência; libertar e rearmar não rearranca automaticamente. O botão Pausar congela o tempo virtual.
6. Programação permite editar Ladder ou ST; para obter a solução na linguagem selecionada, usar Solução de referência. Quadro elétrico permite simular medições e reparações. Esquema mostra mapa funcional.
7. HMI / Supervisão apresenta estado vivo, indicadores, comandos auxiliares, eventos e exportação de produção. Ensaios e relatório executa nove verificações em planta independente.
8. Para recuperar sessão anterior, abrir a Academia e selecionar uma sessão guardada. A programação/configuração persistem localmente; o estado físico é reinicializado ao reabrir.

## Projetos adicionados

### BV-401 — Fábrica de bebidas retornáveis

- Preparação de produto virtual (Q0.1) abastece o depósito; sensor I3.0 indica dose disponível.
- As oito estações possuem sensores de presença I1.0–I1.7, de conclusão I2.0–I2.7 e atuadores Q1.0–Q1.7, respetivamente: desencaixotadora, lavadora, inspetora de vazios, enchedora, capsuladora, rotuladora, inspetora final, encaixotadora.
- Q0.0 indexa a esteira quando todas as estações estão prontas. As inspeções rejeitam garrafas; apenas as que cumprem os critérios são colocadas na grade.
- Cada grade completa contém exatamente 24 garrafas. Q2.0 aciona paletização; cada palete didática contém quatro grades (96 garrafas).
- Na HMI observar as 24 posições, quatro lugares de grade, contagens por estação, rejeições, dose disponível e indicadores. O operador pode suspender alimentação ou preparação e solicitar garrafa defeituosa.
- Receitas selecionáveis: Coca-Cola, Cuca, Eka, Nocal, Rede Cola, 7Up, Sumol. Para mudar, pausar, selecionar e confirmar; a mudança reinicializa o lote. São nomes e cores de identificação, não fórmulas reais.
- A preparação é abstrata, não inclui o fabrico químico ou cervejeiro, fermentação, pasteurização ou CIP.

### DS-501 — Terminal virtual de diesel

- Tanque bruto, tanque de produto tratado e tanque de rejeitos; fases virtuais receção, centrifugação/separação, descarga.
- Q0.0 bomba de receção; Q1.0 válvula de carga; Q0.1 centrifugadora; Q1.1 bomba de transferência; Q1.2 válvula de separação; Q1.3 bomba de descarga; Q1.4 válvula de descarga; Q1.5 recolha de rejeitos.
- I0.4 pedido de carga; I0.6/I0.7 disponibilidade de origem/destino; I1.0–I1.2 fase; I1.3–I1.7 limites/permissivos virtuais.
- Na HMI observar níveis, fluxo, estado do separador, total carregado/descarregado, resíduos e balanço. Desativar a origem/destino para testar permissivos.
- Todos os números, proporções, níveis, volumes e fluxos são unidades virtuais relativas para balanço; não são parâmetros de uma instalação de combustível real.

### TR-601 — Triagem industrial

- Q0.0 transportador; Q0.1, Q1.0 e Q1.1 desviadores para vermelho, alto não vermelho e restantes.
- I0.4 presença; I1.0 cor vermelha; I1.1 peça alta. O PLC deve selecionar só uma via.
- HMI acompanha os três destinos, contagem, erros e alimentação.

### MX-701 — Dosagem e mistura

- Q0.0/Q0.1 dose A/B; Q1.0 agitador; Q1.1 válvula de descarga.
- Sensores I1.0–I1.4 indicam etapas e disponibilidade; I0.6/I0.7 origem e destino.
- HMI mostra níveis relativos, total doseado e descarregado, agitação, lotes e permissivos.

### PK-801 — Estacionamento automático

- Q0.0/Q0.1 barreiras de entrada e saída, Q1.0/Q1.1 semáforos.
- I0.4 e I1.0 pedidos, I1.1 disponibilidade, I1.2/I1.3 travessias, I1.4 parque cheio.
- Oito vagas virtuais. HMI permite observar ocupação, solicitar entrada/saída e suspender chegadas automáticas.

## Validação e limites

- Todos os projetos têm nove ensaios independentes com o interpretador PLC. Os exames verificam arranque, retenção, processo, qualidade, balanço, STOP, emergência/rearme e proteção.
- `npm test`: 126 testes automatizados. `npm run build`: cria a pasta dist para alojamento estático.
- Modelos 3D originais: câmara de planta, isométrica, ao nível do chão, zoom e atalhos das estações de bebidas. Se WebGL não estiver disponível, é apresentada uma vista funcional.
- Trata-se de um simulador educativo; não de um gémeo digital validado, nem de instruções operacionais, parâmetros de produção reais ou lógica de segurança certificada.
