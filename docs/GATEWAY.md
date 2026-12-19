# Gateway de leitura experimental (servidor Node local)

O simulador da página Redes industriais não contacta qualquer dispositivo real. O gateway opcional é desligado por predefinição e só permite leituras/diagnóstico de destinos fixados pelo operador. Não envia comandos de escrita a PLC, nem associa automaticamente leituras reais ao runtime. Não é uma solução de segurança funcional nem gateway de produção.

## Primeiro teste sem equipamento físico

Na pasta IndustrialLab-v1.3, execute em dois terminais:

```bash
node scripts/gateway/mock-modbus.mjs
```

```bash
npm run dev -- --gateway scripts/gateway/config.example.json
```

Abra http://localhost:5173, ligue-se ao projeto, abra Redes industriais, clique Consultar destinos autorizados. Selecione "Servidor Modbus do laboratório (localhost)" e clique Ler uma vez. Resultado esperado: [42]. O peer está em 127.0.0.1:1502 e não existe contacto com equipamento físico. Para fechar, Ctrl+C nos dois terminais.

## Outros destinos

Crie uma cópia local de config.example.json (não partilhe configurações de redes reais). Cada destino é definido por id e name, protocolo e parâmetros fixos. O servidor só aceita o ID configurado via POST e não aceita IP, porta, registo ou função fornecidos por uma página ou projeto importado. O servidor escuta apenas 127.0.0.1; valida Host/origem, operação, tamanho do pedido e frequência. Não exponha por túnel, proxy ou endereço público. Use somente uma rede de bancada isolada com autorização.

| Protocolo | Configuração fixa | Operação |
|---|---|---|
| Modbus TCP | host (IP literal), port, unit, fc, register, count, timeout | FC 01/02/03/04, MBAP validado |
| Modbus RTU | path (COM ou /dev/tty...), baudRate, unit, fc, register, count, timeout | leitura RS-485, 8E1, CRC16 |
| MQTT | host (IP literal), port, topic (sem wildcard), timeout, labInsecureAcknowledged:true | subscrição QoS0 a tópico exato, mensagem única, sem publicação |
| OPC UA | host (IP literal), port, nodeId, timeout, labInsecureAcknowledged:true | leitura escalar anónima, SecurityMode None, somente bancada isolada |
| Ethernet TCP/IP | host (IP literal), port, timeout | teste de conexão TCP, sem payload |

MQTT e OPC UA requerem instalação das dependências opcionais e confirmação explícita do modo de laboratório isolado no ficheiro. Não existe TLS MQTT nem política de segurança OPC UA certificada no gateway V1.2. Não guarde credenciais ou segredos. A porta RTU depende de driver e adaptador físico, não testados nesta entrega. Se SerialPort não estiver disponível, o modo virtual permanece funcional.
 
## Ensaios de protocolos opcionais

- `npm test`: teste real Modbus TCP em peer local, teste de conexão TCP, whitelist HTTP e codecs RTU/MQTT.
- `node scripts/gateway/test-protocols.mjs`: cria broker MQTT local e servidor OPC UA local de teste, incluindo certificado temporário exclusivo da fixture. Não depende de broker externo.
- Realize qualquer teste com PLC físico em bancada isolada, com permissão, leitura apenas, revisão das configurações e validação técnica independente. Nenhuma operação de controlo real é implementada.
