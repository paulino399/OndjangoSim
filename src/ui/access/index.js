import { ACCESS_CONFIG, ACCESS_BRAND } from './config.js';
import { AccessAuth, emailAddress, phoneNumber } from './auth.js';
import { validateCloudConfig } from '../../modules/cloud/index.js';
import { checkedPassword } from '../../modules/cloud/auth.js';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brand = () => `<a class="os-brand" href="#home" aria-label="${esc(ACCESS_BRAND.name)} — início">${ACCESS_BRAND.logo ? `<img src="${esc(ACCESS_BRAND.logo)}" alt="">` : '<span class="os-mark" aria-hidden="true">O<span>S</span></span>'}<span>${esc(ACCESS_BRAND.name)}<small>Automação industrial</small></span></a>`;
const publicPages = new Set(['home', 'login', 'register']);
export const isAccessPage = page => publicPages.has(page);
function header(page, user) {
    return `<header class="os-header"><div class="os-header-inner">${brand()}<nav class="os-nav" aria-label="Navegação pública"><a href="#home" ${page === 'home' ? 'aria-current="page"' : ''}>Início</a><a href="#lab">Laboratórios</a><a href="#templates">Projetos</a><a href="#study">Academia</a></nav><div class="os-header-actions">${user ? '<a class="os-link" href="#login">A minha conta</a><a class="os-btn os-primary" href="#dashboard">Abrir plataforma</a>' : '<a class="os-link" href="#login">Entrar</a><a class="os-btn os-primary" href="#register">Criar conta <span aria-hidden="true">↗</span></a>'}</div></div></header>`;
}
const foot = () => `<footer class="os-footer"><span>© ${new Date().getFullYear()} ${esc(ACCESS_BRAND.name)}</span><span>Laboratório virtual de formação em automação industrial.</span><a href="#cloud">Ligação à nuvem</a></footer>`;
function landing(user) {
    return `<div class="os-portal">${header('home', user)}
 <div class="os-wrap"><section class="os-hero"><div class="os-hero-image"><img src="public/access/industrial-automation.webp" alt="Linha industrial robotizada com transportador e quadro de controlo PLC" fetchpriority="high"></div><div class="os-hero-copy"><p class="os-kicker"><span></span> LABORATÓRIO VIRTUAL DE ENGENHARIA</p><h1>Aprende a automatizar<br><em>Simula a indústria.</em></h1><p>Programa PLCs, constrói linhas de produção em 3D e testa os teus sistemas num único ambiente de engenharia.</p><div class="os-actions"><a class="os-btn os-primary" href="#${user ? 'dashboard' : 'register'}">${user ? 'Abrir área de trabalho' : 'Criar a minha conta'} <span aria-hidden="true">→</span></a><a class="os-btn os-secondary" href="#dashboard">Explorar como visitante</a></div><div class="os-hero-topics"><span>PLC / Ladder</span><span>Fábrica 3D</span><span>HMI / SCADA</span><span>Redes industriais</span></div></div><div class="os-image-caption">Electronica e Automação</div></section>
 <section class="os-features"><div class="os-section-head"><div><h2>Da teoria à prática</h2><p>Escolhe uma área e começa a trabalhar.</p></div><a href="#templates" class="os-text-link">Ver projetos industriais →</a></div><div class="os-feature-grid">
 <a href="#realistic-cell" class="os-feature"><img src="public/access/celula-demo.webp" alt="Pré-visualização da célula robotizada do OndjangoSim" loading="lazy"><div><h3>Fábrica 3D <span>↗</span></h3><p>Simula sensores, transportadores, atuadores e sequências de produção.</p></div></a>
 <a href="#plc-config" class="os-feature"><img src="public/access/industrial-automation.webp" class="os-plc-crop" alt="Pormenor de um quadro PLC industrial" loading="lazy"><div><h3>Programação e PLC <span>↗</span></h3><p>Configura controladores e explora linguagens de automação industrial.</p></div></a>
 <a href="#lab" class="os-feature"><img src="public/access/beverage-demo.webp" alt="Modelo de laboratório de bebidas" loading="lazy"><div><h3>Laboratórios práticos <span>↗</span></h3><p>Executa montagens, testa programas e resolve avarias virtuais.</p></div></a>
 </div></section></div>${foot()}</div>`;
}
const button = (text, action, extra = '') => `<button type="button" class="os-inline" data-os-action="${action}" ${extra}>${text}</button>`;
const field = (label, name, type, value = '', extra = '') => `<label class="os-field" for="os-${name}"><span>${label}</span><input id="os-${name}" name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const password = (label, name, auto, min = 0) => `<label class="os-field" for="os-${name}"><span>${label}</span><div class="os-password"><input id="os-${name}" name="${name}" type="password" required autocomplete="${auto}" ${min ? 'minlength="' + min + '"' : ''} maxlength="128"><button type="button" data-os-action="password" data-field="${name}" aria-label="Mostrar palavra-passe">Mostrar</button></div></label>`;
const emailField = (value) => field('Email', 'email', 'email', value, 'required maxlength="254" autocomplete="email" placeholder="nome@exemplo.com"');
const phoneField = value => field('Número de telefone', 'phone', 'tel', value, 'required maxlength="30" autocomplete="tel" placeholder="+244 923 456 789"');
const otpField = () => field('Código de verificação', 'token', 'text', '', 'required inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" placeholder="000000"');
const submit = t => `<button type="submit" class="os-btn os-primary os-submit">${t}<span aria-hidden="true">→</span></button>`;
const form = (op, fields, title) => `<form class="os-form" data-os-form="${op}">${fields}${submit(title)}</form>`;
function authView(page, state, bridge) {
    const user = bridge.user(), register = page === 'register';
    const connected = !!bridge.config();
    const notice = state.error ? `<p class="os-feedback os-error" role="alert">${esc(state.error)}</p>` : state.notice ? `<p class="os-feedback" role="status">${esc(state.notice)}</p>` : '';
    let title = register ? 'Cria a tua conta' : 'Bem-vindo de volta', description = register ? 'Começa o teu percurso na automação industrial.' : 'Inicia sessão para aceder à tua conta e à nuvem.';
    let body = '', footer = '';
    const redirectLinks = `<p class="os-auth-switch">${register ? 'Já tens uma conta? <a href="#login">Iniciar sessão</a>' : 'Ainda não tens conta? <a href="#register">Criar conta</a>'}</p>`;
    if (state.mode === 'checking') {
        title = 'A verificar o link'; description = 'Aguarda a validação segura pelo Supabase.';
        body = '<p role="status">A verificar a conta…</p>';
    } else if (state.mode === 'reset') {
        title = 'Nova palavra-passe'; description = 'Escolhe uma nova palavra-passe para a conta verificada.';
        body = form('reset', password('Nova palavra-passe', 'password', 'new-password', 8) + password('Confirmar palavra-passe', 'confirmation', 'new-password', 8), 'Guardar palavra-passe') + button('Cancelar', 'start');
    } else if (user) {
        title = 'A tua conta'; description = 'A sessão está iniciada neste separador.';
        body = `<div class="os-account"><strong>${esc(user.email || user.phone || 'Utilizador')}</strong><span>Conta Supabase autenticada</span></div><a href="#dashboard" class="os-btn os-primary os-full">Abrir plataforma →</a><a href="#cloud" class="os-btn os-secondary os-full">Projetos na nuvem</a>${button('Terminar sessão', 'logout')}`;
    } else if (!connected) {
        description = 'É necessário ligar a plataforma ao teu projeto Supabase antes de criar uma conta.';
        body = `<div class="os-setup"><h3>Configuração da plataforma</h3><p>Se és o administrador, introduz a URL e a chave pública do projeto. Nunca uses uma chave secreta.</p>${form('config', field('URL Supabase', 'url', 'url', '', 'required placeholder="https://projeto.supabase.co"') + field('Chave pública publishable / anon', 'key', 'password', '', 'required autocomplete="off"'), 'Guardar ligação')}</div>`;
    } else if (state.mode === 'sms') {
        title = 'Verifica o telefone'; description = 'Introduz o código enviado por SMS para ' + state.phone + '.';
        body = form('sms', otpField(), 'Confirmar código') + `<div class="os-form-links">${button('Alterar número', 'start')}${button('Reenviar SMS', 'resend-sms')}</div>`;
    } else if (state.mode === 'verify') {
        title = 'Confirma o teu email'; description = 'Abre o link mais recente do email ou introduz o código, se o teu email incluir um.';
        body = form('verify', emailField(state.email) + otpField(), 'Confirmar código') + `<div class="os-form-links">${button('Voltar', 'start')}${button('Reenviar email', 'resend-email')}</div>`;
    } else if (state.mode === 'recover') {
        title = 'Recuperar acesso'; description = 'Envia um link ou código para definires uma nova palavra-passe.';
        body = form('recover', emailField(state.email), 'Enviar email') + button('Voltar a entrar', 'start');
    } else if (state.mode === 'recover-code') {
        title = 'Verifica o email'; description = 'Abre o link recebido ou introduz o código de recuperação.';
        body = form('recover-code', emailField(state.email) + otpField(), 'Confirmar código') + `<div class="os-form-links">${button('Voltar', 'start')}${button('Reenviar email', 'recover')}</div>`;
    } else {
        body = `<div class="os-method" role="group" aria-label="Método de autenticação"><button type="button" data-os-action="method-email" aria-pressed="${state.method === 'email'}">Email</button><button type="button" data-os-action="method-phone" aria-pressed="${state.method === 'phone'}">Telefone</button></div>`;
        if (state.method === 'phone') {
            body += form('phone', phoneField(state.phone) + '<p class="os-hint">Usa o indicativo do país, como +244 (Angola), +351 (Portugal) ou +33 (França). Receberás um código SMS; não é necessária palavra-passe.</p>', register ? 'Criar conta por SMS' : 'Enviar código SMS');
        } else {
            body += form(register ? 'signup' : 'login', emailField(state.email) + password('Palavra-passe', 'password', register ? 'new-password' : 'current-password', register ? 8 : 0) + (register ? password('Confirmar palavra-passe', 'confirmation', 'new-password', 8) + '<p class="os-hint">Usa pelo menos 8 caracteres.</p>' : ''), register ? 'Criar conta' : 'Iniciar sessão');
            if (!register) body += `<div class="os-form-links">${button('Esqueci a palavra-passe', 'recover')}${button('Confirmar email', 'verify')}</div>`;
        }
        footer = redirectLinks;
    }
    return `<div class="os-portal os-auth-page">${header(page, user)}<div class="os-auth-wrap"><section class="os-auth-photo"><img src="public/access/industrial-automation.webp" alt="Quadro de automação industrial com PLC, módulos de entradas e saídas e célula robotizada"><div class="os-photo-copy"><h2>${register ? 'O teu laboratório.<br>A tua evolução.' : 'Da programação<br>à produção.'}</h2><p>Experimenta, testa e desenvolve competências de automação em ambiente virtual.</p><small>Imagem industrial ilustrativa</small></div></section><section class="os-auth-card" aria-labelledby="os-auth-title"><div class="os-auth-card-inner"><a href="#home" class="os-back">← Voltar ao início</a><h1 id="os-auth-title">${title}</h1><p class="os-auth-description">${esc(description)}</p>${notice}${body}${footer}<a href="#dashboard" class="os-guest">Continuar como visitante <span>→</span></a></div></section></div>${foot()}</div>`;
}
export function createAccessPortal({ go, bridge, notify = () => { } }) {
    const fresh = () => ({ method: 'email', mode: 'start', email: '', phone: '', notice: '', error: '', recovery: null, sentAt: 0, smsCreate: false });
    let state = fresh(), root = null, page = '', revision = 0, busy = false;
    // Prefer an existing valid connection. Public deployment may set the defaults.
    if (!bridge.config() && ACCESS_CONFIG.url && ACCESS_CONFIG.key) {
        try { bridge.configure(validateCloudConfig(ACCESS_CONFIG.url, ACCESS_CONFIG.key)); } catch { notify('Configuração pública Supabase inválida. Verifica config.js.', true); }
    }
    function draw() {
        if (!root?.isConnected) return;
        root.innerHTML = page === 'home' ? landing(bridge.user()) : authView(page, state, bridge);
        root.querySelectorAll('button[data-os-action], form button').forEach(b => b.disabled = busy);
    }
    function mount(node, next) {
        if (page !== next) { state = fresh(); revision++; busy = false; }
        root = node; page = next; draw();
        root.onclick = click; root.onsubmit = onSubmit;
    }
    function leave() {
        if (root) { root.onclick = null; root.onsubmit = null; }
        root = null; page = ''; revision++; busy = false; state = fresh();
    }
    function capture() {
        const current = root?.querySelector('[data-os-form]'); if (!current) return;
        if (current.elements.email) state.email = current.elements.email.value;
        if (current.elements.phone) state.phone = current.elements.phone.value;
    }
    function newClient() { const cfg = bridge.config(); if (!cfg) throw Error('Configura a ligação Supabase primeiro.'); return new AccessAuth(cfg); }
    const redirect = () => location.origin + location.pathname;
    function feedback(message, error = false) { state.error = error ? message : ''; state.notice = error ? '' : message; }
    async function task(fn) {
        if (busy || !root?.isConnected) return;
        const rev = revision; busy = true; feedback('');
        const within = () => rev === revision && !!root?.isConnected;
        root.querySelectorAll('button').forEach(b => b.disabled = true);
        try { await fn(within); } catch (err) {
            if (within()) {
                if (err.code === 'email_not_confirmed') { state.mode = 'verify'; state.method = 'email'; }
                feedback(err.message || 'Não foi possível concluir o pedido.', true);
            }
        } finally { if (within()) { busy = false; draw(); } }
    }
    function connected(c, within) {
        if (!within()) return;
        bridge.adopt(c); notify('Sessão iniciada.'); go('dashboard');
    }
    async function requestSms(within, create) {
        const c = newClient(), number = phoneNumber(state.phone);
        if (state.sentAt && Date.now() - state.sentAt < 60000) throw Error('Aguarda 60 segundos antes de pedir outro SMS.');
        await c.requestPhoneCode(number, create);
        if (!within()) return;
        state.phone = number; state.sentAt = Date.now(); state.smsCreate = create; state.mode = 'sms'; feedback('Código solicitado. Verifica as mensagens SMS.');
    }
    async function onSubmit(event) {
        const f = event.target.closest('form[data-os-form]'); if (!f) return;
        event.preventDefault(); if (busy) return; capture(); const d = Object.fromEntries(new FormData(f)), op = f.dataset.osForm;
        await task(async within => {
            if (op === 'config') { bridge.configure(validateCloudConfig(d.url, d.key)); feedback('Ligação configurada.'); return; }
            if (op === 'phone') { await requestSms(within, page === 'register'); return; }
            const c = newClient();
            if (op === 'login') { await c.emailLogin(d.email, d.password); connected(c, within); }
            else if (op === 'signup') {
                state.email = emailAddress(d.email); await c.emailSignup(state.email, d.password, d.confirmation, redirect());
                if (!within()) return;
                if (c.session?.user?.id) connected(c, within); else { state.mode = 'verify'; feedback('Verifica a caixa de entrada. Se a conta já existir, tenta iniciar sessão.'); }
            } else if (op === 'sms') { await c.verifyPhone(state.phone, d.token); connected(c, within); }
            else if (op === 'verify') { await c.emailVerify(d.email, d.token); connected(c, within); }
            else if (op === 'recover') {
                state.email = emailAddress(d.email); await c.sendRecovery(state.email, redirect()); if (!within()) return; state.mode = 'recover-code'; feedback('Se existir uma conta para este email, receberás instruções.');
            } else if (op === 'recover-code') {
                await c.emailVerify(d.email, d.token, 'recovery'); if (!within()) return; state.recovery = c; state.mode = 'reset'; feedback('Conta verificada.');
            } else if (op === 'reset') {
                const recovery = state.recovery; if (!recovery?.session) throw Error('Pede um novo email de recuperação.');
                await recovery.updatePassword(checkedPassword(d.password, d.confirmation), d.confirmation);
                try { await recovery.logout(); } catch { } finally { recovery.session = null; }
                if (!within()) return; await bridge.logout(); if (!within()) return; state.recovery = null; state.mode = 'start'; state.method = 'email'; feedback('Palavra-passe atualizada. Inicia sessão novamente.');
            }
        });
    }
    function click(event) {
        const b = event.target.closest('[data-os-action]'); if (!b || busy) return;
        const a = b.dataset.osAction;
        if (a === 'password') {
            const input = root.querySelector('#os-' + b.dataset.field); input.type = input.type === 'password' ? 'text' : 'password'; b.textContent = input.type === 'password' ? 'Mostrar' : 'Ocultar'; b.setAttribute('aria-label', input.type === 'password' ? 'Mostrar palavra-passe' : 'Ocultar palavra-passe'); return;
        }
        capture();
        if (a.startsWith('method-')) { state.method = a.slice(7); state.mode = 'start'; feedback(''); draw(); return; }
        if (a === 'start' || a === 'verify' || a === 'recover' && state.mode !== 'recover-code') {
            state.mode = a === 'start' ? 'start' : a; state.recovery = null; feedback(''); draw(); return;
        }
        if (a === 'resend-sms') { task(within => requestSms(within, state.smsCreate)); return; }
        if (a === 'resend-email' || a === 'recover') {
            task(async within => {
                const c = newClient(), email = emailAddress(state.email);
                if (a === 'recover') await c.sendRecovery(email, redirect()); else await c.resendSignup(email, redirect());
                if (within()) feedback('Se aplicável, receberás outro email. Usa sempre o mais recente.');
            }); return;
        }
        if (a === 'logout') { task(async within => { try { await bridge.logout(); } finally { if (within()) { state = fresh(); feedback('Sessão terminada.'); } } }); }
    }
    async function handleRedirect(callback) {
        if (!callback || !root) return;
        if (callback.kind === 'error') { state.method = 'email'; state.mode = 'start'; feedback(callback.message, true); draw(); return; }
        state.mode = 'checking'; draw();
        await task(async within => {
            try {
                const c = newClient(), user = await c.acceptRedirect(callback.token);
                if (!within()) return;
                state.email = user.email || '';
                if (callback.kind === 'recovery') { state.recovery = c; state.mode = 'reset'; feedback('Conta verificada.'); }
                else { c.session = null; state.mode = 'start'; state.method = 'email'; feedback('Email confirmado. Inicia sessão para continuar.'); }
            } catch (err) { if (within()) { state.mode = 'start'; feedback(err.message, true); } }
        });
    }
    function mountShell(node) {
        const header = node.querySelector('.header-actions'); if (!header || header.querySelector('.os-shell-entry')) return;
        const links = document.createElement('span'); links.className = 'os-shell-entry';
        links.innerHTML = '<a href="#home" title="Página inicial">Início</a><a href="#login" class="os-shell-account">' + (bridge.user() ? 'Conta' : 'Entrar') + '</a>';
        header.prepend(links);
    }
    return { mount, leave, handleRedirect, mountShell };
}
