# OndjangoSim / IndustrialLab v2.2.0 — Autenticação
Atualização da V2.1.1. Mantém projetos locais, sincronização, backups, partilha e módulos industriais. Não requer alterações ao esquema Supabase que já funciona.

## Instalar no Windows
1. Pare o servidor anterior com Ctrl+C. Faça uma cópia da pasta atual.
2. Extraia o ZIP. Abra o PowerShell na pasta que contém package.json; pode manter a pasta D:\OndjangoPLC\OndjangoSim.
3. Execute `npm install` (se necessário) e `npm start`.
4. Abra **http://localhost:5173** no mesmo navegador e origem usados anteriormente. Ctrl+F5 atualiza os recursos. Os projetos locais e a configuração pública pertencem à origem do navegador; manter http://localhost:5173 preserva-os. Não limpe o armazenamento local.
5. Em Nuvem e partilha, a URL e chave pública anteriormente configuradas devem aparecer. Se não aparecerem, reintroduza-as. Nunca use a chave secret/service_role.
6. Inicie sessão com a conta existente. Não crie outra conta nem volte a executar as migrações.

## Configuração da autenticação
Dashboard Supabase → Authentication → URL Configuration:
- Site URL: http://localhost:5173
- Redirect URLs: http://localhost:5173/ (URL exata retornada pelo cliente).
- Mantenha Email ativo e Confirm email ativo. Em produção substitua a URL local por HTTPS público autorizado. Não utilize localhost para utilizadores externos.

## Emails com códigos (opcional, recomendado para evitar links consumidos por scanners)
Dashboard → Authentication → Email Templates (ou Emails → Templates).
- Confirm signup: assunto "Confirme a sua conta OndjangoSim"; copie todo o conteúdo de `supabase/email-templates/confirm-signup.html` para o corpo HTML.
- Reset password: assunto "Recupere a sua palavra-passe OndjangoSim"; copie o conteúdo de `supabase/email-templates/reset-password.html`.
- Guardar ambos. O marcador Supabase {{ .Token }} é convertido no código de utilização única; não o substitua manualmente. Os modelos fornecidos usam código em vez de link. Os modelos de email padrão com link também são suportados pelo frontend.
- Para manter link e código simultaneamente, pode adicionar ao modelo: `<p><a href="{{ .ConfirmationURL }}">Confirmar no navegador</a></p>`. Porém scanners de email podem consumir o link ou o código associado. Prefira apenas o código.
- Os limites de email do Supabase continuam em vigor. SMTP próprio pode ser necessário para utilizadores externos.

## Ensaios de aceitação com um email de teste
1. Crie uma conta de teste (não a conta já validada). Confirme com o código ou link. Deve surgir a opção de iniciar sessão.
2. Experimente um link antigo/código inválido; a mensagem deve ser portuguesa. Reenvie a confirmação e use apenas o código/link mais recente.
3. Termine sessão. Recupere a palavra-passe da conta de teste: introduza email, depois código ou abra o link, confirme a nova palavra-passe e inicie sessão com ela.
4. Teste a sincronização existente. Teste backup, restauração e partilha com duas contas distintas (RLS).

## Segurança e limitações
- A sessão continua só em memória. A atualização/reabertura da página pode exigir novo login. Não guardamos palavras-passe nem tokens em localStorage.
- O fragmento do link Supabase é retirado da barra de endereço, a identidade é consultada no Supabase e os tokens de recuperação não entram na sessão de projetos. O link de confirmação não inicia sessão automaticamente.
- Um link local exige servidor ligado e navegador no mesmo computador; o código OTP é a alternativa.
- Testes automatizados usam respostas simuladas. Só um teste com o próprio projeto e email reais valida a entrega e a configuração do Supabase.
- Valores simulados/educativos; não usar para comandar máquinas reais sem engenharia e validação.

Referências: https://supabase.com/docs/guides/auth/redirect-urls — https://supabase.com/docs/guides/auth/auth-email-templates — https://supabase.com/docs/reference/javascript/auth-verifyotp

## Comandos de validação
- `npm test`: unidades e regressão.
- `npm run build`: pacote estático em dist/.
- `npm run test:browser:v22`: teste de interface com API simulada; requer Playwright + Chromium no ambiente de testes (não é necessário para executar a plataforma).
