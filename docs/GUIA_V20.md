# IndustrialLab 2.0 — Campus industrial IL-2000

## Instalação e arranque

1. Extraia o ZIP para uma pasta. Abra um terminal nessa pasta.
2. Use Node.js 20 ou superior. Execute `npm start` (o núcleo web e o Three.js já estão incluídos).
3. Abra `http://localhost:5173`. Na página inicial escolha o campus V2.0, ou em Demonstrações selecione **Campus industrial IL-2000 · V2.0**.
4. Abra **Fábrica 3D**. Utilize Start/Stop no centro de operação e acompanhe também o projeto em **HMI/SCADA** e o código ST no editor PLC.
5. O exemplo `examples/factory-campus-v2.json` pode ser importado na gestão de projetos.

`npm run build` gera uma cópia estática em `dist/`; `npm run preview` serve essa cópia. O servidor opcional de integração com PLC real continua separado; não ligue a uma instalação real sem autorização, avaliação de risco e supervisão adequada.

## Campus IL-2000

72 × 48 metros virtuais (3 456 m²), 113 equipamentos, 10 setores, 12 tanques, 8 circuitos de transferência, 103 variáveis e 43 elementos HMI. Os seis setores da V1.9 são mantidos.

| Novo setor | Comportamento virtual |
|---|---|
| Tratamento de água | Bomba, válvula, filtro e tanque de retenção. Alimenta a preparação da bebida. Rendimentos e volumes inventados para formação. |
| Central CIP | Circuito fechado independente com ida, retorno e histerese de nível, bombas, válvulas e permutador visual. Interbloqueio da produção ao solicitar CIP. |
| Receção | Stock inicial de 720 garrafas e 40 grades, empilhador, cais, armazéns, entrega de materiais e reposição limitada. |
| Oficina | Transformador, motor, bomba, válvula, quadros, ferramentas e comando de bancada. |

Use os botões de setor para aproximar a câmara; a vista superior, órbita, zoom, foco de máquina e modo de circulação permitem explorar o espaço. Aceleração dos transportadores e congestionamento prolongado são configuráveis nas propriedades físicas. A paragem lógica é imediata. A deteção usa caixas de colisão no plano; braços robóticos e veículos têm movimentos cinemáticos. A versão não oferece física industrial calibrada de corpos rígidos, CFD ou termodinâmica.

## Exercícios práticos

- Inicie a produção, acompanhe garrafas, grades de 24 e paletes, e verifique a reposição dos materiais.
- Ative **Solicitar CIP**: a alimentação e as estações de engarrafamento são inibidas enquanto o circuito independente alterna ida/retorno. Desative para retomar. A simulação não representa limpeza química interna da linha, nem fornece procedimento CIP real.
- Ative **Filtro indisponível**: observe a paragem da alimentação de água tratada. A retenção representa uma perda didática de 4%, conservada no tanque de rejeitado.
- Ative **Receção indisponível** e deixe baixar os stocks: sem garrafas e grades vazias a alimentação/embalagem ficam limitadas; desative a avaria para retomar.
- Ative **Bancada de manutenção** para comandar a bancada virtual.
- Exporte o relatório CSV para analisar os indicadores. Potência e energia são estimativas baseadas em potências nominais ilustrativas, não medições. Qualidade é a proporção de garrafas embaladas face às rejeitadas.

## Biblioteca de modelos 3D

Em **Modelos 3D / CAD** estão os três modelos originais:

- SK-20: conjunto de bomba centrífuga, base, tubagens, flange e acoplamento animado.
- MV-20: válvula motorizada, corpo, flanges e atuação OFF/ON.
- SM-20: motor elétrico, caixa de bornes, aletas e ventilação animada.

São geometrias originais, de estilo CAD, não modelos certificados ou representações exatas de fabricantes. A biblioteca contém 39 tipos de equipamento de fábrica procedurais e três GLB detalhados usados no campus. Os 38 componentes de quadro e todos os exercícios da Academia anterior continuam disponíveis.

### Importar e associar

1. Exporte o modelo autorizado como **glTF 2.0 binário (.glb)** ou como .gltf totalmente auto-contido, até 24 MB. Texturas e buffers devem estar no ficheiro. Draco, Meshopt, KTX2 e outros formatos de compressão externa não são aceites. STEP, STL e IGES requerem conversão prévia numa ferramenta CAD.
2. Clique **Importar modelo**. O ficheiro é inspecionado e carregado pelo Three.js. Visualize-o e examine as animações na biblioteca.
3. Na fábrica selecione uma máquina, abra **Modelo 3D / CAD**, escolha o modelo e associe-o. Ajuste escala proporcional ou ajustada, rotação e número de animação. Selecione movimento cíclico ou OFF/ON.
4. O visual acompanha a atuação virtual do PLC. Sensores, colisões, programa, dimensões e natureza da máquina são independentes da malha importada.
5. Use **Restaurar original** para voltar ao visual nativo. Exporte o próprio GLB pela biblioteca. Os modelos pessoais ficam em IndexedDB no navegador (50 ficheiros/150 MB); o JSON de projeto guarda a referência, não copia o binário. Num novo navegador, reimporte o mesmo ficheiro para recuperar a associação. Sem o ficheiro, o sistema mostra a máquina original como reserva. Não elimine a biblioteca local sem cópia de segurança.

A vista WebGL depende de um dispositivo/navegador compatível. A vista isométrica de reserva permite operar sem WebGL; os modelos GLB apenas são mostrados na vista WebGL.

## Desenvolvimento e validação

- `npm test`: testes automatizados dos módulos, PLC, HMI, física virtual, conservação, receção, CIP, importação GLB e versões anteriores.
- `npm run build`: cópia estática pronta para servidor local.
- `npm run models:generate`: gera os GLB originais a partir das geometrias.
- `npm run models:thumbnails`: recria as miniaturas offline das malhas (Python, Pillow, numpy).
- `npm run prepare`: copia o Three.js e o GLTFLoader de node_modules, quando instalados.

A V2.0 é uma plataforma de formação e prototipagem, não um digital twin industrial validado. Não inclui CAD paramétrico nativo, certificação de segurança, receitas industriais reais, nem uma ligação de produção real testada. As marcas de bebidas presentes nos exercícios são exemplos não afiliados.
