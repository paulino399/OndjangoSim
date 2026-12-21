/** Original course material, designed for the educational IndustrialLab models. */
const lesson=(title,body,task)=>({title,body,task});
const question=(prompt,choices,correct,explanation)=>({prompt,choices,correct,explanation});
const course=(id,title,area,level,minutes,description,lessons,test,lab)=>({id,title,area,level,minutes,description,lessons,test,lab});
export const COURSES=[
 course('electric','Eletricidade industrial e comando','Eletricidade','Fundamentos',45,'Circuitos de comando, equipamentos de proteção e leitura de esquemas.',[
  lesson('Circuito de potência e comando',['A potência alimenta as cargas. O comando transmite a intenção de controlar essas cargas mediante contactos, bobinas e sinais. O contactor permite que uma ordem de comando altere o estado dos contactos principais.','Um disjuntor, um fusível e um relé térmico representam funções distintas. Não se deve confundir o contacto auxiliar com o contacto de potência. Os símbolos dos esquemas descrevem funções, não a forma física do equipamento.'],'No Projeto elétrico, abra o catálogo e identifique os terminais de KM, QF e FR.'),
  lesson('Auto-retenção e permissivos',['Um botão de marcha momentâneo pode ativar uma bobina. Um contacto auxiliar normalmente aberto em paralelo com a marcha conserva o comando após libertá-la.','Uma ordem de paragem normalmente fechada abre a cadeia lógica. A simulação ensina o comportamento da lógica; a segurança real exige avaliação e dispositivos apropriados.'],'Monte um circuito virtual de marcha/paragem e verifique o estado da bobina.'),
  lesson('Leitura e diagnóstico',['Comece pelo estado esperado, depois compare alimentação, entradas, comando e atuação. Um comando ativo não prova que o motor está a funcionar.','No simulador, teste a diferença entre saída PLC e acionamento físico. Uma avaria pode interromper esse percurso.'],'Injete uma falha e registe uma hipótese e a observação que a confirma.')
 ],[
  question('Qual a função principal de um contactor?',['Medir temperatura','Comutar cargas através de uma bobina','Armazenar programas'],1,'A bobina comanda os contactos de potência.'),
  question('O contacto auxiliar de retenção está geralmente…',['Em paralelo com a marcha','Em série com a carga de potência','Sem ligação'],0,'O ramo em paralelo mantém a ordem quando a marcha momentânea deixa de atuar.'),
  question('Um esquema de comando representa sobretudo…',['A cor da máquina','A função dos componentes e ligações','O peso da fábrica'],1,'A representação lógica é diferente da forma física.'),
  question('Se o PLC indica Q ativa mas a carga não atua, o que verificar?',['Só o nome do projeto','O percurso de comando e a atuação de campo','Apenas a hora'],1,'Compare o comando com o retorno e a disponibilidade de campo.'),
  question('A lógica educativa certifica uma paragem de emergência?',['Sim','Só em Ladder','Não'],2,'Uma simulação didática não certifica segurança funcional.')
 ],'lab-conveyor'),
 course('plc','PLC e linguagem Ladder','Automação','Fundamentos',60,'Ciclo de execução, entradas, saídas, temporizadores, contadores e testes.',[
  lesson('Ciclo PLC',['O PLC lê as entradas, executa o programa e atualiza as saídas. O estado das entradas pertence à imagem do processo; as bobinas representam resultados da lógica.','Uma tarefa cíclica executa repetidamente. No laboratório, o tempo avança em passos virtuais e as entradas podem vir dos sensores simulados.'],'Na programação, crie I0.0, I0.1 e Q0.0 e observe a tabela de variáveis.'),
  lesson('Ladder e contactos',['Um contacto NA é verdadeiro quando o endereço associado é verdadeiro. Um contacto NF representa a negação lógica. Série corresponde a E, paralelo corresponde a OU.','O programa pode ligar Q0.0 apenas quando os permissivos são satisfeitos. Teste marcha, retenção e paragem isoladamente.'],'Escreva uma rede Ladder de marcha/paragem; execute passo a passo.'),
  lesson('TON e CTU',['Um TON acumula tempo enquanto a entrada está verdadeira e ativa a saída de conclusão ao atingir o tempo predefinido.','Um CTU conta flancos ascendentes, não todos os ciclos em nível alto. O reset retorna a contagem ao estado inicial.'],'Abra o laboratório de enchimento e compare o temporizador com a válvula virtual.')
 ],[
  question('O que acontece primeiro num ciclo PLC simplificado?',['Leitura das entradas','Atualização da HMI','Exportação'],0,'A imagem das entradas alimenta a lógica do ciclo.'),
  question('Dois contactos em série equivalem a…',['OU','E','NÃO'],1,'Todos devem ser verdadeiros para o ramo conduzir.'),
  question('O TON conclui quando…',['O sinal permanece verdadeiro durante o tempo definido','O endereço muda de nome','O PLC é removido'],0,'O temporizador depende da duração de ativação.'),
  question('O CTU incrementa a cada…',['Ciclo com nível alto','Flanco ascendente','Mudança de tema'],1,'A contagem é associada à transição de falso para verdadeiro.'),
  question('Onde verificar a diferença entre comando e atuação?',['Monitor E/S e planta','Somente título do projeto','Biblioteca de cursos'],0,'A comparação ajuda a diagnosticar o percurso de campo.')
 ],'lab-filling'),
 course('st','Structured Text e GRAFCET','Automação','Intermédio',55,'Expressões, condições, estados e transições de processos.',[
  lesson('Expressões em ST',['ST utiliza atribuições, expressões booleanas e estruturas de controlo. Uma expressão simples pode representar permissivos de marcha, por exemplo Q0.0 := I0.0 AND NOT I0.1; no contexto de um exercício.','A ordem de avaliação interessa quando várias instruções escrevem na mesma variável. Prefira uma responsabilidade clara por saída.'],'Reescreva uma lógica de dois contactos em ST e compare com Ladder.'),
  lesson('Estados e transições',['Um GRAFCET representa etapas e condições de transição. Uma etapa ativa permite ações; a transição determina a passagem para a etapa seguinte.','Separe a decisão lógica da evolução física. A posição de uma peça e a conclusão de uma inspeção são sinais provenientes da máquina virtual.'],'Desenhe duas etapas: espera e transporte; use um sensor como condição.'),
  lesson('Verificação de sequência',['Uma sequência deve ser analisada no arranque, durante a transição e em paragem. Teste condições inesperadas e indisponibilidade de sinais.','Use o modo passo para observar cada alteração da memória. Uma condição de transição não substitui uma proteção real.'],'Teste uma condição ausente e observe se a sequência permanece na etapa correta.')
 ],[
  question('Que operador representa a conjunção em ST?',['AND','OR','MOD'],0,'AND exige que ambas as condições sejam verdadeiras.'),
  question('No GRAFCET, uma transição representa…',['Um desenho de motor','Uma condição de passagem entre etapas','Uma medida de tensão'],1,'A condição liga a evolução entre etapas.'),
  question('Quando se deve avaliar uma sequência?',['Só após concluir','No arranque, transições e paragem','Apenas na HMI'],1,'Os três momentos revelam erros distintos.'),
  question('Uma etapa ativa pode…',['Definir ações associadas','Alterar o ficheiro automaticamente','Eliminar permissivos'],0,'As ações são determinadas pela etapa ativa.'),
  question('Escrever a mesma saída em várias regras sem controlo pode causar…',['Ambiguidade lógica','Maior tensão','Melhor resolução'],0,'Uma saída deve ter regras de atribuição coerentes.')
 ],'lab-sort'),
 course('pneu','Pneumática e instrumentação','Processos','Intermédio',40,'Cilindros, válvulas e deteção de estados numa simulação.',[
  lesson('Cilindros e válvulas',['Um cilindro pneumático converte a energia do ar comprimido em movimento linear. Uma válvula direcional determina o percurso do ar no modelo.','Os fins de curso informam a lógica quando a haste atinge uma posição. A velocidade depende das condições do modelo, não é uma constante universal.'],'Abra o módulo Pneumática e observe o avanço e o recuo.'),
  lesson('Sensores e permissivos',['Sensores de presença, posição e nível representam diferentes grandezas. Um sinal digital fornece estados discretos; um sinal analógico representa um valor.','O PLC deve distinguir a ordem ao atuador da confirmação do movimento. Uma válvula comandada não garante o movimento esperado.'],'Faça a comparação entre a saída e o fim de curso.'),
  lesson('Análise de falhas',['Uma sequência pode ficar suspensa quando a confirmação não chega. Observe entradas, comandos, posição e diagnóstico.','Os valores simulados não são especificações de dimensionamento ou montagem pneumática real.'],'Introduza uma indisponibilidade e explique o estado observado.')
 ],[
  question('Um cilindro pneumático representa…',['Movimento linear','Armazenamento de programa','Comunicação Ethernet'],0,'O atuador realiza extensão e retração.'),
  question('Um fim de curso indica…',['Frequência da rede','Posição atingida','Nome do operador'],1,'O sensor confirma uma posição.'),
  question('Uma saída de comando é igual à confirmação física?',['Sempre','Não','Só em ST'],1,'Comando e reação de campo podem diferir.'),
  question('Um sinal analógico fornece…',['Um valor variável','Apenas dois estados','Um ficheiro'],0,'Representa uma grandeza variável.'),
  question('Uma válvula direcional determina…',['O percurso do fluido no modelo','O nome do projeto','A cor do cabo'],0,'O percurso condiciona a atuação.')
 ],null),
 course('factory','Fábricas 3D e linhas de produção','Automação','Avançado',65,'Implantação industrial, fluxo de produtos, interbloqueios e capacidade.',[
  lesson('Implantação 3D',['Uma célula tem alimentadores, transportadores, sensores, máquinas de processo e destinos. A implantação deve permitir o percurso dos produtos sem obstáculos no modelo.','Os objetos podem ser posicionados, rodados e ligados a endereços de campo. A simulação horizontal simplifica a dinâmica da instalação.'],'Abra o editor de fábrica 3D; selecione e reposicione um transportador.'),
  lesson('Produção e qualidade',['O produto atravessa estações de transformação. A inspeção deve distinguir o produto conforme e não conforme. Um acumulador ou armazém limitado cria contrapressão lógica.','Nos exemplos de bebidas, a grade contém 24 garrafas; a palete didática da linha especializada contém quatro grades. A contagem verifica a conservação de produtos.'],'Execute BV-411 e observe a lavagem de grades, rejeições e expedição.'),
  lesson('Recursos, ligações e diagnóstico',['As tubagens ligam reservatórios através de elementos comandados. No editor, um circuito virtual de transferência exige os permissivos e os atuadores associados.','Quando um destino está indisponível, a produção não deve continuar sem controlo. Use os estados na HMI para localizar o bloqueio.'],'Crie ou execute o circuito de reservatórios da fábrica personalizável.')
 ],[
  question('Uma estação de presença deve fornecer…',['Uma saída de potência','Uma entrada PLC','Um documento'],1,'O sensor é uma entrada de campo.'),
  question('O que acontece quando o armazém está cheio?',['A lógica deve gerir a acumulação','A capacidade passa a infinita','A inspeção é eliminada'],0,'O processo deve respeitar a capacidade disponível.'),
  question('Quantas garrafas contém uma grade virtual de BV-411?',['12','24','48'],1,'Cada grade contabiliza 24 garrafas.'),
  question('Uma transferência entre reservatórios precisa de…',['Apenas nomes iguais','Percurso e atuadores autorizados','Apenas uma imagem'],1,'A lógica e o modelo de campo controlam a transferência.'),
  question('O modelo 3D educativo é CFD ou CAD certificado?',['Sim','Não','Só em ecrã inteiro'],1,'É uma abstração para formação.')
 ],'lab-beverage-pro'),
 course('scada','HMI, SCADA, tendências e alarmes','Supervisão','Avançado',55,'Estados da planta, tendências, histórico e diagnóstico.',[
  lesson('Sinóticos e tags',['Uma HMI apresenta o estado e permite comandos. Os elementos gráficos devem estar ligados a tags reais do modelo.','Distinguir disponibilidade, estado, comando e alarme reduz confusões. Valores analógicos devem ter unidade e escala claramente indicadas.'],'Abra a HMI de BV-411 e identifique sinais e contadores.'),
  lesson('Alarmes e reconhecimento',['Um alarme representa uma condição que exige atenção. O reconhecimento indica que o operador tomou conhecimento; não elimina a causa.','O histórico regista ativações, reconhecimentos e cessação quando o modelo permite. A prioridade deve refletir a finalidade da supervisão.'],'Simule um destino indisponível e reconheça o alarme sem eliminar a causa.'),
  lesson('Tendências e relatórios',['Uma tendência relaciona uma grandeza e o tempo. Observar uma série de amostras facilita o diagnóstico de alterações e bloqueios.','Os indicadores devem indicar denominador, unidade e período. Os relatórios CSV do laboratório permitem analisar a sessão.'],'Exporte a produção e compare a evolução num gráfico.')
 ],[
  question('Qual a função de reconhecer um alarme?',['Eliminar automaticamente a causa','Registar que foi visto','Forçar a máquina'],1,'Reconhecer não altera a causa.'),
  question('Uma tendência contém…',['Uma série de valores ao longo do tempo','Só a fotografia da fábrica','A lista de utilizadores'],0,'O tempo permite observar a evolução.'),
  question('Uma tag HMI deve corresponder a…',['Um estado/sinal do modelo','Uma cor aleatória','Um ficheiro sem relação'],0,'A ligação à planta torna a supervisão útil.'),
  question('Para interpretar uma grandeza analógica é necessário…',['Unidade e escala','Apenas o nome','Apenas a cor'],0,'A unidade e a escala dão contexto.'),
  question('O CSV permite…',['Análise posterior dos dados','Certificar a instalação','Substituir a programação'],0,'É uma exportação de dados.')
 ],'lab-diesel-pro'),
 course('network','Redes de comunicação industrial','Redes','Intermédio',55,'Endereçamento, protocolos e análise de conectividade.',[
  lesson('Rede e endereçamento',['Uma rede Ethernet transporta tramas. O endereçamento IP identifica interfaces ao nível de rede. Máscara ou prefixo ajudam a determinar o âmbito da rede.','Uma configuração incorreta pode tornar um nó inacessível. No módulo de rede, use endereços virtuais e observe as ligações.'],'Crie nós virtuais e teste uma configuração coerente.'),
  lesson('Protocolos industriais',['Modbus representa operações sobre dados endereçados. MQTT utiliza publicação e subscrição por tópicos. OPC UA oferece uma interface estruturada de dados e serviços.','Os protocolos desempenham papéis diferentes; o acesso a um dispositivo real requer autorização e configuração adequada.'],'Inspecione os protocolos no módulo Redes industriais.'),
  lesson('Diagnóstico',['Distinga falhas de ligação, endereçamento, configuração e troca de dados. A conectividade não garante que o significado dos dados esteja correto.','O diagnóstico deve limitar-se ao ambiente virtual ou a equipamentos autorizados.'],'Simule uma ligação indisponível; observe a indicação de falha.')
 ],[
  question('O prefixo IP ajuda a identificar…',['A rede lógica','A cor do equipamento','A potência'],0,'O prefixo distingue a parte de rede.'),
  question('MQTT utiliza…',['Publicação e subscrição','Cablagem de potência','Calhas DIN'],0,'O protocolo organiza mensagens em tópicos.'),
  question('Modbus permite trocar…',['Dados endereçados','Modelos CAD apenas','Fotografias de fábrica apenas'],0,'As operações referem-se a dados do dispositivo.'),
  question('Conectividade significa que os dados têm sempre sentido?',['Sim','Não','Só em Wi-Fi'],1,'Ainda é preciso validar configuração e semântica.'),
  question('O teste de redes reais deve ocorrer…',['Sem autorização','Em ambiente autorizado','Em qualquer endereço'],1,'A atividade deve respeitar a autorização.')
 ],null),
 course('maintenance','Manutenção e diagnóstico industrial','Manutenção','Avançado',50,'Investigação de falhas pelo estado do processo e pela evidência simulada.',[
  lesson('Observação inicial',['Identifique o sintoma, o estado esperado e o momento em que se verifica a diferença. Consulte os sinais disponíveis antes de alterar o programa.','A distinção entre causa e consequência evita consertos por tentativa sem evidência.'],'Abra um laboratório em modo diagnóstico.'),
  lesson('Isolamento de causa',['Compare entradas, memória, saídas, permissivos e equipamentos. Uma falha numa cadeia pode gerar sintomas noutros pontos.','No modelo avançado, o filtro saturado impede transferência e o armazém cheio impede a acumulação adicional. São cenários virtuais.'],'Simule um bloqueio de filtro na DS-511; observe o alarme e a transferência.'),
  lesson('Validação de recuperação',['Depois de uma correção virtual, teste o estado normal e a retirada do permissivo. Confirme se a falha cessa em vez de apenas desaparecer do ecrã.','Registe o teste e o resultado. O simulador não substitui procedimentos de manutenção e segurança autorizados.'],'Execute os ensaios automáticos e exporte o relatório.')
 ],[
  question('O primeiro passo é…',['Alterar imediatamente o programa','Observar e definir o sintoma','Ignorar os sinais'],1,'A investigação inicia-se por evidências.'),
  question('Uma causa pode gerar vários sintomas?',['Sim','Não','Só em Ethernet'],0,'Uma falha na cadeia de comando pode ter efeitos múltiplos.'),
  question('Reconhecer um alarme confirma a reparação?',['Sim','Não','Apenas quando é vermelho'],1,'A condição deve ser reavaliada.'),
  question('Qual o objetivo do teste de recuperação?',['Validar se o comportamento regressou ao esperado','Mudar a interface','Ocultar o histórico'],0,'A recuperação exige verificação.'),
  question('Pode utilizar o simulador como instrução real de segurança?',['Sim','Não','Só em modo avançado'],1,'O modelo é didático, não uma certificação.')
 ],'lab-diesel-pro')
];
export const courseById=id=>COURSES.find(c=>c.id===id);
export function gradeCourse(c,answers){if(!c||!Array.isArray(answers)||answers.length!==c.test.length||answers.some((x,i)=>!Number.isInteger(x)||x<0||x>=c.test[i].choices.length))throw Error('Responda a todas as perguntas.');const details=c.test.map((q,i)=>({prompt:q.prompt,answer:answers[i],correct:q.correct,ok:answers[i]===q.correct,explanation:q.explanation}));return {score:details.filter(x=>x.ok).length,total:details.length,details,passed:details.filter(x=>x.ok).length/details.length>=.6};}
export const STUDY_KEY='industriallab.study.v1';
export function readStudy(store){try{const p=JSON.parse(store.getItem(STUDY_KEY)||'{}');return p&&typeof p==='object'&&!Array.isArray(p)?p:{};}catch{return {};}}
export function saveStudy(store,updates){const p=readStudy(store);const c=courseById(updates.id);if(!c)throw Error('Curso inválido.');const old=p[c.id]||{lessons:[],attempts:[]};if(updates.lesson!==undefined){if(!Number.isInteger(updates.lesson)||updates.lesson<0||updates.lesson>=c.lessons.length)throw Error('Lição inválida.');old.lessons=[...new Set([...old.lessons,updates.lesson])];}if(updates.answers){const r=gradeCourse(c,updates.answers);old.attempts=[{score:r.score,total:r.total,passed:r.passed,date:new Date().toISOString()},...old.attempts].slice(0,20);}p[c.id]=old;store.setItem(STUDY_KEY,JSON.stringify(p));return p;}
export const MATERIAL_TYPES=['pdf','docx','pptx','xlsx','txt','md','csv','png','jpg','jpeg','webp','zip','mp4','mp3','wav','odt','odp','ods'];
export function validateMaterial(file){if(!file||typeof file.name!=='string'||!file.name.trim()||file.name.length>180)throw Error('Nome de ficheiro inválido.');const ext=file.name.split('.').pop().toLowerCase();if(!MATERIAL_TYPES.includes(ext))throw Error('Formato não suportado.');if(!Number.isFinite(file.size)||file.size<=0||file.size>30*1024*1024)throw Error('Ficheiro vazio ou superior a 30 MB.');return ext;}
export function materialRecord(file,category='Geral',title=''){const extension=validateMaterial(file);return {id:crypto.randomUUID(),title:String(title||file.name.replace(/\.[^.]+$/,'')).trim().slice(0,120),name:file.name,category:String(category||'Geral').slice(0,60),extension,size:file.size,date:new Date().toISOString(),blob:file};}
export function courseMarkdown(c){return '# '+c.title+'\n\n'+c.description+'\n\n'+c.lessons.map((l,i)=>'## '+(i+1)+'. '+l.title+'\n\n'+l.body.join('\n\n')+'\n\n**Prática:** '+l.task).join('\n\n')+'\n\nMaterial original do IndustrialLab. Modelos exclusivamente educativos.\n';}
