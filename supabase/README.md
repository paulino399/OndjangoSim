# Integração cloud opcional v0.9
1. Criar um projeto Supabase de desenvolvimento separado.
2. Executar 001_foundation.sql e 002_cloud.sql por ordem, uma única vez, no SQL Editor de projeto novo. Sem chaves service_role no browser.
3. Copiar URL HTTPS oficial (*.supabase.co) e public/publishable ou legacy anon. Introduzir em Nuvem e partilha.
4. Criar conta, confirmar email se necessário, e entrar. O JWT fica em memória, refresh token é usado antes de expiração enquanto a sessão está ativa. Não são guardadas palavras-passe localmente.
5. Sincronizar projeto manualmente (substitui o mesmo ID cloud após confirmação; PATCH com filtro updated_at impede sobrescrita concorrente entre leitura e escrita) ou criar backup JSON Storage privado. A partilha requer UUID de conta existente, concedendo somente SELECT.
6. Importar cópia para o navegador. Se o ID já existir localmente, é duplicado para evitar sobrescrita local.

RLS: 001 estabelece perfis e projetos com acesso próprio. 002 acrescenta project_shares com chave estrangeira composta (project_id,owner_id) e leitura autorizada ao recipient. Storage usa bucket privado industriallab-backups, prefixo UUID do utilizador. A chave pública é destinada ao cliente. A partilha não inclui backups privados. Não foram executadas migrações numa instância real; testes com duas contas são obrigatórios antes de publicar. Use HTTPS e faça revisão de segurança, limites, auditoria, política de retenção e gestão de sessões antes de produção.

Referências oficiais: https://supabase.com/docs/guides/auth e https://supabase.com/docs/reference/javascript/upsert.
