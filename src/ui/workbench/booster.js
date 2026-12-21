import {runtimeToolbar} from './plc.js';
import {e,btn,titleBar} from './common.js';
const f=(v,d=1)=>Number(v||0).toLocaleString('pt-PT',{minimumFractionDigits:d,maximumFractionDigits:d});
const action=(text,id,kind='')=>`<button type="button" class="pro-button ${kind}" data-eng="booster-command" data-id="${id}">${text}</button>`;
function pump(x,i){
 const y=90;
 return `<g transform="translate(${x} ${y})">
 <path d="M-25 168H25V175H-25Z" fill="#121c26" stroke="#718493"/>
 <rect x="-24" y="146" width="48" height="22" rx="3" fill="url(#bs-metal)" stroke="#8195a3"/>
 <rect x="-17" y="58" width="34" height="88" rx="4" fill="url(#bs-chrome)" stroke="#788c97"/>
 ${[65,84,103,122,140].map(a=>`<rect x="-20" y="${a}" width="40" height="5" rx="1" fill="url(#bs-metal)" stroke="#617480"/>`).join('')}
 <rect x="-20" y="12" width="40" height="48" rx="5" fill="url(#bs-motor)" stroke="#60717e"/>
 ${Array.from({length:7},(_,k)=>`<path d="M${-17+k*5.5} 15V54" stroke="#151e27" stroke-width="2.3"/>`).join('')}
 <rect x="-21" y="6" width="42" height="10" rx="3" fill="url(#bs-metal)"/>
 <rect x="-12" y="0" width="24" height="9" rx="2" fill="#435260"/>
 <rect x="17" y="32" width="10" height="17" rx="1" fill="#30495d" stroke="#758b99"/>
 <circle cx="0" cy="158" r="8" fill="#394b58" stroke="#c1ccce"/><circle cx="0" cy="158" r="3" fill="#1e2931"/>
 <circle cx="-16" cy="152" r="2" fill="#c6d1d6"/><circle cx="16" cy="152" r="2" fill="#c6d1d6"/>
 <path d="M-25 157H-48V208 M25 157H46V-36" fill="none" stroke="#111a24" stroke-width="15" stroke-linejoin="round"/>
 <path d="M-25 157H-48V208 M25 157H46V-36" fill="none" stroke="url(#bs-pipe)" stroke-width="11" stroke-linejoin="round"/>
 <path d="M25 157H46V-36" class="bs-flow" data-bs-pipe="${i}" fill="none" stroke="#4fe1c2" stroke-width="3" stroke-dasharray="7 7" opacity="0"/>
 <g fill="#7f93a0" stroke="#c0cbd0" stroke-width=".7"><rect x="-53" y="178" width="10" height="5"/><rect x="41" y="137" width="10" height="5"/><rect x="41" y="8" width="10" height="5"/></g>
 <path d="M38 52L54 61L38 70Z M54 52L38 61L54 70Z" fill="#607e96" stroke="#c4d2d9"/>
 <circle cx="-29" cy="18" r="5" class="bs-lamp" data-bs-lamp="${i}" fill="#405565" stroke="#8ba1af"/>
 <text x="0" y="190" font-size="12" text-anchor="middle" fill="#bfd0dc">P-10${i+1}</text>
 </g>`;
}
export function boosterMimic(){
 return `<svg class="bs-mimic" viewBox="0 0 640 340" role="img" aria-label="Sinótico de três bombas verticais, coletor de aspiração e descarga e vaso de pressão">
 <defs>
 <linearGradient id="bs-metal"><stop stop-color="#455461"/><stop offset=".22" stop-color="#b6c4ca"/><stop offset=".48" stop-color="#6f8593"/><stop offset=".70" stop-color="#dce4e7"/><stop offset="1" stop-color="#42535e"/></linearGradient>
 <linearGradient id="bs-chrome"><stop stop-color="#30434e"/><stop offset=".20" stop-color="#9badb4"/><stop offset=".36" stop-color="#e0e9ed"/><stop offset=".53" stop-color="#a0b0bb"/><stop offset=".75" stop-color="#536975"/><stop offset="1" stop-color="#263844"/></linearGradient>
 <linearGradient id="bs-motor"><stop stop-color="#17222b"/><stop offset=".3" stop-color="#5a707e"/><stop offset=".55" stop-color="#3c4d5a"/><stop offset="1" stop-color="#15212b"/></linearGradient>
 <linearGradient id="bs-pipe" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a5b6be"/><stop offset=".28" stop-color="#526b79"/><stop offset=".62" stop-color="#d5dde0"/><stop offset="1" stop-color="#506671"/></linearGradient>
 <radialGradient id="bs-vessel" cx="30%"><stop stop-color="#d5e0e4"/><stop offset=".4" stop-color="#8a9fac"/><stop offset="1" stop-color="#2a3c48"/></radialGradient>
 <pattern id="bs-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#839baa" opacity=".045"/></pattern>
 </defs>
 <rect width="640" height="340" fill="url(#bs-grid)"/>
 <text x="18" y="22" font-size="11" fill="#9eb0bd" letter-spacing="1">COLETOR DE DESCARGA</text>
 <text x="622" y="22" text-anchor="end" font-size="15" font-weight="700" fill="#64d8f3" data-bs-text="pressure">0,0 bar</text>
 <path d="M83 51H605 M16 298H544" stroke="#091017" stroke-width="21" fill="none" stroke-linecap="round"/>
 <path d="M83 51H605 M16 298H544" stroke="url(#bs-pipe)" stroke-width="14" fill="none" stroke-linecap="round"/>
 <path d="M591 41L615 51L591 62Z" fill="#bccbd0"/><path d="M18 288L3 298L18 308Z" fill="#bccbd0"/>
 <path d="M97 51H602" data-bs-header="" fill="none" stroke="#61e3c9" stroke-width="3" stroke-dasharray="13 8" opacity="0"/>
 ${[102,182,302,422,542].map(x=>`<g fill="url(#bs-metal)" stroke="#b3c4cc"><rect x="${x}" y="41" width="6" height="20"/><rect x="${x}" y="288" width="6" height="20"/></g>`).join('')}
 <path d="M98 51V99 M98 254V298" stroke="url(#bs-pipe)" stroke-width="10" fill="none"/>
 <rect x="47" y="92" width="102" height="166" rx="49" fill="url(#bs-vessel)" stroke="#758d9b"/>
 <path d="M50 132Q98 116 146 132M50 221Q98 237 146 221" fill="none" stroke="#bbc9cf" opacity=".45"/>
 <rect x="87" y="83" width="22" height="11" rx="3" fill="url(#bs-metal)"/>
 <path d="M62 258V269H75V256M123 256V269H136V258" fill="#768a96"/>
 <text x="98" y="166" text-anchor="middle" fill="#1c2b37" font-weight="800" font-size="13">V-101</text><text x="98" y="182" text-anchor="middle" fill="#273c48" font-size="12">500 L</text>
 <circle cx="98" cy="115" r="13" fill="#e2e8e8" stroke="#495e6d" stroke-width="3"/><path data-bs-needle="" d="M98 115L98 105" stroke="#344653" stroke-width="1.7" fill="none"/><circle cx="98" cy="115" r="2" fill="#344653"/>
 ${[238,376,514].map(pump).join('')}
 <text x="18" y="328" fill="#9aafbd" font-size="11" letter-spacing=".8">COLETOR DE ASPIRAÇÃO</text>
 <text x="622" y="328" fill="#8bd3e0" font-size="12" text-anchor="end" data-bs-text="flow">0,0 m³/h</text>
 </svg>`;
}
function metric(title,key,unit,color=''){return `<article class="bs-metric"><small>${title}</small><div><strong class="${color}" data-bs-text="${key}">—</strong><span>${unit}</span></div></article>`;}
function pumpCard(i){return `<article class="bs-pump"><header><div><span class="bs-device">P-10${i+1}</span><b>BOMBA ${i+1}</b></div><span class="bs-chip" data-bs-pumpstatus="${i}">PARADA</span></header><div class="bs-pump-body"><div class="bs-ring" data-bs-ring="${i}"><strong data-bs-speed="${i}">0%</strong><small>VELOCIDADE</small></div><dl><div><dt>Corrente</dt><dd data-bs-current="${i}">0,0 A</dd></div><div><dt>Tempo em marcha</dt><dd data-bs-time="${i}">0 s</dd></div><div><dt>Arranques</dt><dd data-bs-starts="${i}">0</dd></div><div><dt>Modo disponível</dt><dd data-bs-available="${i}">SIM</dd></div></dl></div><div class="bs-pump-controls">${action('Disponibilizar','enable-'+i,'outline')}${action('Inibir','disable-'+i,'outline amber')}</div></article>`;}
function eventTable(h,state){return `<div class="bs-event-table"><table><thead><tr><th>Tempo sim.</th><th>Nível</th><th>Evento</th><th>Estado</th></tr></thead><tbody>${(state?.events||[]).slice(0,8).map(a=>`<tr><td>${f(a.time/1000)} s</td><td class="${a.priority==='critical'?'red':a.priority==='warning'?'amber':''}">${a.priority==='critical'?'CRÍTICO':a.priority==='warning'?'AVISO':'INFO'}</td><td>${e(a.label)}</td><td>${e(a.event)}</td></tr>`).join('')||'<tr><td colspan="4" class="bs-empty">Nenhum evento registado</td></tr>'}</tbody></table></div>`;}
function alarmTable(h,state){return `<div class="bs-event-table"><table><thead><tr><th>Variável</th><th>Alarme</th><th>Estado</th><th>Reconhecimento</th></tr></thead><tbody>${h.alarms.map(a=>{const x=state?.alarms[a.id];return `<tr><td>${e(a.tag)}</td><td>${e(a.label)}</td><td class="${x?.active?'red':'good'}">${x?.active?'ATIVO':'NORMAL'}</td><td>${x?.active?(x.ack?'Reconhecido':btn('Reconhecer','hmi-ack',a.id)):'—'}</td></tr>`;}).join('')}</tbody></table></div>`;}
function trend(samples,tag,max,unit,color){
 const pts=samples.slice(-200),w=530,h=145,points=pts.map((p,i)=>`${32+i/(Math.max(1,pts.length-1))*(w-48)},${12+(1-Math.max(0,Math.min(1,(Number(p.values[tag]||0))/max)))*(h-36)}`).join(' ');
 return `<svg viewBox="0 0 ${w} ${h}" class="bs-trend-svg" aria-label="Histórico ${tag}"><g stroke="#3b5261" stroke-dasharray="3 5">${[0,1,2,3,4].map(i=>`<path d="M32 ${12+i*(h-36)/4}H514"/>`).join('')}</g>${[0,1,2,3,4].map(i=>`<text x="26" y="${16+i*(h-36)/4}" text-anchor="end" fill="#9ab0bd" font-size="9">${f(max-i*max/4,0)}</text>`).join('')}<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.5"/><text x="32" y="139" fill="#8198a8" font-size="9">${pts.length?f(pts[0].time/1000,1)+' s':'0 s'}</text><text x="514" y="139" text-anchor="end" fill="#8198a8" font-size="9">${pts.length?f(pts.at(-1).time/1000,1)+' s':'0 s'} · ${unit}</text></svg>`;
}
function config(p,s){const v=s.plant?.plc.values||{};return `<section class="bs-panel bs-config"><h3>Parâmetros de operação</h3><form data-eng-form="booster-settings"><label>Pressão de referência (bar)<input name="setpoint" type="number" min="3" max="8" step=".1" value="${s.manualInputs?.AI0??v.AI0??6}" required></label><label>Demanda (%)<input name="demand" type="number" min="0" max="100" step="1" value="${s.manualInputs?.AI1??v.AI1??60}" required></label><button class="pro-button primary" type="submit">Aplicar parâmetros</button></form><hr><h3>Receitas de operação</h3><div class="bs-recipe-list">${p.modules.hmi.recipes.map(r=>`<button class="pro-button outline" data-eng="hmi-recipe-apply" data-id="${e(r.id)}">${e(r.name)}</button>`).join('')}</div><p>As receitas e limites de alarme também podem ser editados no editor HMI.</p></section>`;}
export function boosterView(p,s){
 const v=s.plant?.plc.values||{},state=s.plant?.hmi,h=p.modules.hmi,tab=s.boosterTab||'overview';
 return `${titleBar('Supervisão & controlo','Sinótico industrial em execução, conectado ao programa PLC.',btn('Editor HMI','booster-mode')+btn('CSV','hmi-export','history')+btn('Relatório','hmi-export','report'))}${runtimeToolbar(s,p.modules.simulation.settings.cycleMs)}
 <section class="bs-console" id="booster-console">
 <header class="bs-header"><div><div class="bs-eyebrow"><span class="bs-status-dot"></span> IL / PROCESS CONTROL · PS-101</div><h2>Estação de pressurização</h2><p>3 bombas verticais · Vaso de 500 L · Comando automático</p></div><div class="bs-system"><span><small>CONTROLADOR VIRTUAL</small><b data-bs-text="plc">STOP</b></span><span><small>PROCESSO</small><b data-bs-text="system">PARADO</b></span><span><small>TEMPO SIMULADO</small><b data-bs-text="elapsed">00:00</b></span></div></header>
 <nav class="bs-nav" aria-label="Páginas HMI">${[['overview','Visão geral'],['trends','Tendências'],['alarms','Alarmes'],['settings','Parâmetros']].map(([id,t])=>`<button class="${tab===id?'active':''}" data-eng="booster-tab" data-id="${id}">${t}</button>`).join('')}<span>SIMULAÇÃO LOCAL</span><button data-eng="booster-fullscreen" title="Alternar ecrã inteiro">⛶ Ecrã inteiro</button></nav>
 <div class="bs-body"><div class="bs-metrics">${metric('PRESSÃO DE DESCARGA','pnum','bar','cyan')}${metric('CAUDAL TOTAL','fnum','m³/h','cyan')}${metric('DEMANDA DA REDE','demand','%','amber')}${metric('ALARMES ATIVOS','alarmcount','','red')}</div>
 ${tab==='overview'?`<div class="bs-main"><section class="bs-panel bs-process"><div class="bs-panel-head"><h3>Sinótico hidráulico</h3><span data-bs-text="hydraulic" class="bs-chip">SEM CAUDAL</span></div>${boosterMimic()}<div class="bs-pressure"><div><span>PRESSÃO NO COLETOR</span><strong data-bs-text="pressure">—</strong></div><div class="bs-bar"><i class="bs-bar-fill" data-bs-bar=""></i><i class="bs-set-marker" data-bs-marker=""></i></div><div class="bs-pressure-labels"><span>0 bar</span><span>Referência <b data-bs-text="setpoint">6,0 bar</b></span><span>10 bar</span></div></div></section><aside class="bs-panel bs-controls"><h3>Comando do sistema</h3><div class="bs-control-buttons">${action('▶  Colocar em marcha','start','start')}${action('■  Parar sistema','stop','stop')}${action('Reconhecer alarmes','ack','outline')}</div><div class="bs-live-status"><div><small>Estado de operação</small><b data-bs-text="system">PARADO</b></div><div><small>Bombas ativas</small><b data-bs-text="running">0 / 3</b></div><div><small>Setpoint atual</small><b data-bs-text="setpoint">6,0 bar</b></div><div><small>Erro de pressão</small><b data-bs-text="error">6,0 bar</b></div><div><small>Regulação PLC</small><b>Proporcional</b></div></div><button class="pro-button outline" data-eng="booster-tab" data-id="settings">Ajustar parâmetros</button></aside></div><div class="bs-pumps">${[0,1,2].map(pumpCard).join('')}</div><section class="bs-panel bs-events"><div class="bs-panel-head"><h3>Eventos do processo</h3><button data-eng="booster-tab" data-id="alarms" class="bs-link">Ver alarmes →</button></div><div data-bs-events="">${eventTable(h,state)}</div></section>`
 :tab==='trends'?`<div class="bs-chart-grid">${[['AI10',10,'bar','Pressão de descarga','#62d5f3'],['AI11',75,'m³/h','Caudal de saída','#51d5b1'],['AQ0',100,'%','Velocidade de P-101','#d6ae5e'],['AQ1',100,'%','Velocidade de P-102','#75a9ef']].map(([tag,max,unit,title,color])=>`<section class="bs-panel"><h3>${title}</h3><div data-bs-trend="${tag}" data-max="${max}" data-unit="${unit}" data-color="${color}">${trend(state?.samples||[],tag,max,unit,color)}</div></section>`).join('')}</div>`
 :tab==='alarms'?`<section class="bs-panel"><div class="bs-panel-head"><h3>Estado dos alarmes</h3>${action('Reconhecer todos','ack','outline')}</div><div data-bs-alarms="">${alarmTable(h,state)}</div></section><section class="bs-panel bs-events"><h3>Histórico</h3><div data-bs-events="">${eventTable(h,state)}</div></section>`:config(p,s)}
 </div><footer class="bs-footer"><span>IndustrialLab Studio · Estação PS-101</span><span>Modelo hidráulico didático · Sem ligação a equipamentos físicos</span></footer></section>`;
}
export function updateBooster(root,p,s){
 const b=s.plant?.booster,v=s.plant?.plc.values||{},h=p.modules.hmi,state=s.plant?.hmi;
 if(!b)return;
 const active=h.alarms.filter(a=>state?.alarms[a.id]?.active).length,run=b.pumps.filter(p=>p.run).length,set=Number(v.AI0??6),sys=v.M0?(active?'EM ALARME':'EM MARCHA'):'PARADO';
 const vals={pnum:f(b.pressure),fnum:f(b.flow),pressure:f(b.pressure)+' bar',flow:f(b.flow)+' m³/h',demand:f(b.demand,0),alarmcount:active,plc:s.running?'RUN':'STOP',system:sys,elapsed:Math.floor(b.time/60)+':'+String(Math.floor(b.time%60)).padStart(2,'0'),hydraulic:b.flow>.2?'EM CIRCULAÇÃO':'SEM CAUDAL',running:run+' / 3',setpoint:f(set)+' bar',error:f(set-b.pressure)+' bar'};
 for(const el of root.querySelectorAll('[data-bs-text]')){const k=el.dataset.bsText;el.textContent=vals[k]??'—';if(k==='system'||k==='plc')el.classList.toggle('good',k==='system'?!!v.M0&&!active:s.running);if(k==='alarmcount')el.classList.toggle('red',!!active);}
 const bar=root.querySelector('[data-bs-bar]');if(bar)bar.style.width=Math.max(0,Math.min(100,b.pressure*10))+'%';const mark=root.querySelector('[data-bs-marker]');if(mark)mark.style.left=set*10+'%';
 for(let i=0;i<3;i++){const y=b.pumps[i],disabled=!!v['I0.'+(i+2)],setText=(k,t)=>{const a=root.querySelector('[data-bs-'+k+'="'+i+'"]');if(a)a.textContent=t;};setText('pumpstatus',disabled?'INIBIDA':y.run?'EM MARCHA':'RESERVA');setText('speed',f(y.speed,0)+'%');setText('current',f(y.current)+' A');setText('time',y.seconds<3600?f(y.seconds,0)+' s':f(y.seconds/3600,2)+' h');setText('starts',y.starts);setText('available',disabled?'NÃO':'SIM');const ring=root.querySelector('[data-bs-ring="'+i+'"]');if(ring){ring.style.setProperty('--speed',y.speed+'%');ring.classList.toggle('on',y.run);}const lamp=root.querySelector('[data-bs-lamp="'+i+'"]');if(lamp)lamp.setAttribute('fill',y.run?'#45e5a2':disabled?'#ef945a':'#405565');const pipe=root.querySelector('[data-bs-pipe="'+i+'"]');if(pipe)pipe.setAttribute('opacity',y.speed>1?'.9':'0');const stat=root.querySelector('[data-bs-pumpstatus="'+i+'"]');if(stat){stat.classList.toggle('good',y.run);stat.classList.toggle('amber',disabled);}}
 root.querySelector('[data-bs-needle]')?.setAttribute('transform','rotate('+(-120+b.pressure*24)+' 98 115)');
 root.querySelector('[data-bs-header]')?.setAttribute('opacity',run?'.85':'0');
 for(const el of root.querySelectorAll('[data-bs-trend]'))el.innerHTML=trend(state?.samples||[],el.dataset.bsTrend,Number(el.dataset.max),el.dataset.unit,el.dataset.color);
 for(const [sel,html] of [['[data-bs-events]',eventTable(h,state)],['[data-bs-alarms]',alarmTable(h,state)]]){const el=root.querySelector(sel);if(el&&el.dataset.rendered!==html){el.innerHTML=html;el.dataset.rendered=html;}}
}
