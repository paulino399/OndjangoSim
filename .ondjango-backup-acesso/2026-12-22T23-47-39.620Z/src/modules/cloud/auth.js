// Auth messages are intentionally curated: never surface server bodies, tokens or passwords.
const messages={
 invalid_credentials:'Email ou palavra-passe incorretos.',
 email_not_confirmed:'Email ainda não confirmado. Confirme a conta com o link ou código recebido.',
 otp_expired:'O link ou código expirou, é inválido ou já foi usado. Peça um novo.',
 signup_disabled:'A criação de contas está desativada neste projeto Supabase.',
 email_provider_disabled:'O fornecedor de autenticação por email está desativado.',
 weak_password:'A palavra-passe não cumpre os requisitos de segurança do Supabase.',
 user_already_exists:'Já existe uma conta com este email. Inicie sessão ou recupere a palavra-passe.',
 email_exists:'Já existe uma conta com este email. Inicie sessão ou recupere a palavra-passe.',
 over_email_send_rate_limit:'Limite de envio de emails atingido. Aguarde antes de pedir outro email.',
 over_request_rate_limit:'Demasiados pedidos. Aguarde alguns minutos antes de tentar novamente.',
 email_address_not_authorized:'O serviço de email do projeto não está autorizado a enviar para este endereço.',
 same_password:'Escolha uma palavra-passe diferente da anterior.',
 session_expired:'Sessão expirada. Peça um novo link ou código e tente novamente.',
 session_not_found:'Sessão indisponível. Inicie sessão ou peça um novo link.',
 bad_jwt:'Sessão inválida ou expirada. Peça um novo link ou código.',
 access_denied:'Não foi possível confirmar o acesso. Peça um novo link ou código.',
 captcha_failed:'O projeto exige uma verificação de segurança. Contacte o administrador.',
 validation_failed:'Verifique os dados introduzidos e tente novamente.',
 reauthentication_needed:'É necessária uma nova verificação da conta antes de alterar a palavra-passe.',
 unexpected_failure:'O Supabase encontrou um erro. Consulte os registos de Authentication no painel do projeto.',
};
export function authMessage(code,status=0){
 if(Object.hasOwn(messages,code))return messages[code];
 if(status===401)return 'Chave pública inválida, ou sessão expirada. Verifique a configuração do Supabase.';
 if(status===429)return messages.over_request_rate_limit;
 if(status>=500)return 'Erro no serviço de autenticação Supabase. Consulte os registos de Authentication.';
 return 'Não foi possível concluir o pedido de autenticação'+(status?' (HTTP '+status+')':'')+'. Verifique os dados e tente novamente.';
}
export function authError(data,status){
 // Older GoTrue responses may have only a message. Classify known phrases without exposing it.
 let code=String(data?.error_code||data?.code||'');
 const legacy=String(data?.msg||data?.message||data?.error_description||'').toLowerCase();
 if(!Object.hasOwn(messages,code)){
  if(legacy.includes('email not confirmed'))code='email_not_confirmed';
  else if(legacy.includes('invalid login credentials'))code='invalid_credentials';
  else if(legacy.includes('expired')||legacy.includes('token is invalid'))code='otp_expired';
  else if(legacy.includes('email rate limit'))code='over_email_send_rate_limit';
  else if(legacy.includes('already registered'))code='user_already_exists';
 }
 const error=new Error(authMessage(code,status));
 error.code=Object.hasOwn(messages,code)?code:'auth_error';error.status=status;
 return error;
}
export function checkedPassword(password,confirm=password){
 if(typeof password!=='string'||password.length<8)throw Error('Use pelo menos 8 caracteres na palavra-passe.');
 if(password!==confirm)throw Error('As palavras-passe não coincidem.');
 return password;
}
export function checkedOtp(token){
 token=String(token||'').trim();
 if(!/^\d{6,10}$/.test(token))throw Error('Introduza o código numérico recebido por email.');
 return token;
}
// Recognise Auth callbacks only, not ordinary hash routes. Never persist fragments.
export function parseAuthRedirect(hash='',search=''){
 const f=new URLSearchParams(hash.replace(/^#/,''));
 const q=new URLSearchParams(search.replace(/^\?/,''));
 const hasError=p=>p.has('error')||p.has('error_code')||p.has('error_description');
 const p=f.has('access_token')||hasError(f)||f.has('refresh_token')?f:hasError(q)||q.has('code')?q:null;
 if(!p)return null;
 if(hasError(p))return {kind:'error',message:authMessage(p.get('error_code')||p.get('error'))};
 if(!p.has('access_token'))return {kind:'error',message:'Link de autenticação inválido ou incompatível. Peça um novo email ou use o código.'};
 const type=p.get('type'),token=p.get('access_token');
 if(!['signup','email','recovery'].includes(type)||!token||token.length>8192||!/^[A-Za-z0-9._~-]+$/.test(token))return {kind:'error',message:'Link de autenticação inválido. Use o código recebido por email.'};
 return {kind:type==='recovery'?'recovery':'confirmed',token};
}
