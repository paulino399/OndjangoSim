# IndustrialLab V1.3 — Representação industrial e HMI profissional

## 1. Célula robotizada de paletização

1. Abrir **Projetos de exemplo → Célula robotizada de paletização**.
2. A aplicação abre **Fábrica 3D**. Clicar **Marcha da célula**. O PLC entra em RUN e lê um pulso do botão virtual de marcha.
3. Observar alimentação, deslocação das caixas, sensor de recolha, operações de levantar/transferir/depositar do robô e acumulação na palete. A linha auxiliar tem uma recolha independente; o contador de peças recolhidas soma ambas as linhas, enquanto o contador RB-01 conta somente operações do robô.
4. **Paragem** remove a autorização PLC da célula e congela a operação do robô no estado corrente (inclusive caixa suspensa). Reiniciar retoma a operação. O reset geral repõe o estado inicial, incluindo as cinco caixas já presentes na palete.
5. Rodar com o rato, mudar vista superior, zoom ou ecrã inteiro. Selecionar equipamento para editar propriedades, mudar posição e associar sinais. Adicionar equipamentos pelo seletor; é possível construir novas células. O robô usa zona de recolha a 2 m no eixo local Z e zona de depósito a 2,1 m no eixo local X. O depósito em palete exige que esta esteja junto dessa zona. As paletes exibem até doze caixas; após completar uma palete, o modelo assume a sua substituição por uma vazia.
6. Ver o programa em **Programação PLC**, linguagem ST. O sensor de caixa é monitorizado; a recolha em si é gerida pelo modelo de robô condicionado a Q0.1.

| Endereço | Função |
|---|---|
| I0.0 | Marcha virtual |
| I0.1 | Paragem virtual |
| I0.2 | Presença de caixa |
| Q0.0 | Alimentadores e transportadores |
| Q0.1 | Robot habilitado |

### Representação dos equipamentos

Geometrias Three.js originais com material de metal, plástico, cartão e pintura industrial; sombras, grelha de piso, rolos, bases, motores, malha de vedação e sinalização. Não foram utilizadas malhas, marcas ou modelos proprietários de terceiros. O ambiente isométrico de reserva está disponível se WebGL falhar; nesse modo não há animação tridimensional detalhada.

## 2. Estação de pressurização PS-101

1. Abrir **Projetos de exemplo → Estação de pressurização · HMI profissional**.
2. Escolher **Colocar em marcha**. Com setpoint inicial de 6 bar e demanda de 60%, P-101 e P-102 trabalham e P-103 permanece em reserva. Aguarde a estabilização da pressão simulada.
3. Em **Parâmetros**, definir uma pressão de 3–8 bar e demanda de 0–100%. As receitas dão condições pré-configuradas. Os comandos alteram somente I/AI do PLC virtual.
4. Inibir uma das bombas de serviço na visão geral: o programa seleciona a bomba disponível de reserva. Inibir todas gera alarme. **Reconhecer alarmes** confirma a leitura do operador, não elimina a causa.
5. **Tendências** exibe histórico de pressão, caudal e comandos de velocidade. Os dados são retidos em memória por até 600 amostras (as tendências mostram as últimas 200).
6. **Alarmes** mostra estado atual, reconhecimento e eventos da sessão. O botão CSV exporta histórico e Relatório gera HTML. No editor HMI também pode exportar o CSV de alarmes.
7. Alternar **Editor HMI** para modificar widgets, alarmes e receitas no editor genérico. O painel profissional é um sinótico dedicado desta estação e não um editor gráfico WYSIWYG arbitrário; permanece associado aos endereços abaixo. A alteração dos widgets genéricos não reorganiza o painel dedicado.

| Endereço | Grandeza ou função |
|---|---|
| I0.0 / I0.1 | Pulsos marcha / paragem |
| I0.2–I0.4 | Inibição das bombas 1–3 |
| AI0 / AI1 | Referência de pressão (bar) / demanda (%) |
| AI10 / AI11 / AI12 / AI13 | Pressão, caudal, demanda efetiva e duração da pressão insuficiente |
| Q0.0–Q0.2 | Comandos de marcha das bombas |
| AQ0–AQ2 | Velocidade comandada 0–100% |
| M0 | Sistema autorizado |
| M10 / M11 / M12 | Pressão insuficiente / elevada / nenhuma bomba disponível |

O ST contém uma regulação proporcional com antecipação da carga, saturação e gestão de disponibilidade. A planta integra uma resposta de primeira ordem; caudal, corrente, pressão e horas são valores simulados, não leituras do mundo físico. Não é um PID industrial certificado, nem representa curvas detalhadas de bombas, redes reais, cavitação ou leis físicas completas.

## 3. Limites e próximos passos

- Modelos procedurais detalhados, não cópias fotorealistas ou modelos CAD/GLTF de fabricantes. Equipamentos podem parecer diferentes das imagens de referência.
- AABB no plano de produção, seguimento cinemático simplificado, sem dinâmica de corpos rígidos, verificação de alcance real, trajetória industrial de seis eixos ou prevenção de colisões do braço. Algumas dimensões dos componentes visuais são fixas para a escala padrão.
- Segurança física, interbloqueios, desempenho e comunicação real com PLCs têm de ser validados fora do simulador em ambientes de teste adequados. O gateway experimental anterior permanece somente de leitura.
- O editor HMI genérico e todas as fases anteriores continuam disponíveis.
