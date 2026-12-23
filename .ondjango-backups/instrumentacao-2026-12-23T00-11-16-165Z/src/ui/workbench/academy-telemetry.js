import {processSeries,telemetrySummary} from '../../modules/academy/telemetry.js';
import {e,btn} from './common.js';
const fmt=(n,d=1)=>Number(n||0).toLocaleString('pt-PT',{maximumFractionDigits:d,minimumFractionDigits:d});
export function telemetryPanel(a){
 const series=processSeries(a);
 return `<section class="ac-hmi-section ac-trends"><div class="ac-hmi-title"><div><h3>Tendências do processo</h3><small>Histórico em tempo virtual · até 120 amostras de 1 s</small></div><b data-ac-duration>0,0 s</b></div><div class="ac-analytics-kpis"><article><small>Tempo autorizado</small><strong data-ac-run-time>0</strong><span>s</span></article><article><small>Produção / minuto autorizado</small><strong data-ac-rate>0</strong><span>${a.kind==='lab-diesel'?'u.v.':'un.'}</span></article>${['lab-beverage','lab-sort'].includes(a.kind)?'<article><small>Qualidade de classificação</small><strong data-ac-quality>—</strong><span>%</span></article>':''}<article><small>Alarmes ativos</small><strong data-ac-alarm-num>0</strong><span>por reconhecer: <b data-ac-unack>0</b></span></article></div><div class="ac-trend-grid">${series.map(x=>`<article class="ac-trend-card" style="--trend:${x.color}"><header><i></i><b>${e(x.name)}</b><strong data-ac-series="${e(x.id)}">0</strong><small>${e(x.unit)}</small></header><svg class="ac-history-plot" viewBox="0 0 300 94" role="img" aria-label="Histórico de ${e(x.name)}"><path d="M25 8H294 M25 26H294 M25 44H294 M25 62H294 M25 80H294" stroke="#324854" stroke-width=".8" fill="none"/><text x="2" y="12" data-ac-max="${x.id}">100</text><text x="4" y="82">0</text><path data-ac-area="${x.id}" fill="currentColor" opacity=".12"/><polyline data-ac-plot="${x.id}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><text x="25" y="92" data-ac-oldtime>0 s</text><text x="294" y="92" text-anchor="end" data-ac-newtime>0 s</text></svg></article>`).join('')}</div></section>
 <section class="ac-hmi-section ac-alarm-panel"><div class="ac-hmi-title"><div><h3>Alarmes e diagnóstico</h3><small>Reconhecer um alarme não elimina a causa nem altera a segurança.</small></div>${btn('Reconhecer alarmes','academy-op','ack-alarms')}</div><div data-ac-alarms class="ac-alarm-table"><p>Sem alarmes ativos.</p></div><h4>Histórico de alarmes</h4><div data-ac-alarm-history class="ac-event-log"><p>Sem ocorrências.</p></div></section>`;
}
export function tracePanel(a){
 return `<section class="ac-hmi-section ac-trace-panel"><div class="ac-hmi-title"><div><h3>Rastreabilidade de produção</h3><small>${a.kind==='lab-beverage'?'Lote de preparação → grade → palete. Histórico dos últimos 80 registos.':'Lote de quarentena → decisão de qualidade → destino virtual.'}</small></div></div><div class="ac-trace-table" data-ac-trace><p>Sem lotes concluídos.</p></div></section>`;
}
export function updateTelemetry(root,a){
 const t=a.telemetry;if(!t)return;
 const set=(sel,v)=>{for(const n of root.querySelectorAll(sel))n.textContent=v;};
 const q=telemetrySummary(a);set('[data-ac-duration]',fmt(a.time/1000)+' s');set('[data-ac-run-time]',fmt(q.run));set('[data-ac-rate]',fmt(q.rate));set('[data-ac-quality]',q.quality===null?'—':fmt(q.quality));set('[data-ac-alarm-num]',q.alarms);set('[data-ac-unack]',q.unack);
 const samples=t.samples;const first=samples[0]?.time||0,last=samples.at(-1)?.time||0;set('[data-ac-oldtime]',fmt(first/1000,0)+' s');set('[data-ac-newtime]',fmt(last/1000,0)+' s');
 for(const item of processSeries(a)){
  set('[data-ac-series="'+item.id+'"]',fmt(item.value));const max=Math.max(1,item.max||0,...samples.map(x=>x.values[item.id]||0));set('[data-ac-max="'+item.id+'"]',fmt(max,0));
  const points=samples.map((sample,i)=>[(25+269*i/Math.max(1,samples.length-1)).toFixed(1),(80-72*(sample.values[item.id]||0)/max).toFixed(1)]);
  for(const p of root.querySelectorAll('[data-ac-plot="'+item.id+'"]'))p.setAttribute('points',points.map(x=>x.join(',')).join(' '));
  for(const p of root.querySelectorAll('[data-ac-area="'+item.id+'"]'))p.setAttribute('d',points.length?'M'+points.map(x=>x.join(' ')).join(' L')+' L'+points.at(-1)[0]+' 80 L25 80Z':'');
 }
 const alarms=root.querySelector('[data-ac-alarms]'),history=root.querySelector('[data-ac-alarm-history]');
 if(alarms&&alarms.dataset.transitions!==String(t.transitions)){
  alarms.dataset.transitions=t.transitions;const list=Object.values(t.alarms).filter(x=>x.active).sort((a,b)=>a.ack-b.ack||a.since-b.since);
  alarms.innerHTML=list.length?list.map(x=>`<div class="ac-alarm-row ${x.severity}"><i></i><div><b>${e(x.title)}</b><small>${fmt(x.since/1000)} s · ${x.severity==='critical'?'CRÍTICO':'AVISO'}</small></div><span class="${x.ack?'ack':'unack'}">${x.ack?'RECONHECIDO':'NÃO RECONHECIDO'}</span></div>`).join(''):'<p class="ac-healthy">Sem alarmes ativos</p>';
  if(history)history.innerHTML=t.alarmHistory.length?t.alarmHistory.slice(0,20).map(x=>`<div><time>${fmt(x.time/1000)} s</time><b>${e(x.action)}</b><span>${e(x.title)}</span></div>`).join(''):'<p>Sem ocorrências.</p>';
 }
 const trace=root.querySelector('[data-ac-trace]');if(trace&&a.trace){const key=a.trace.map(x=>x.time+x.id+x.status).join('|');if(trace.dataset.key!==key){trace.dataset.key=key;trace.innerHTML=a.trace.length?`<table><thead><tr><th>Tempo</th><th>Referência</th><th>Tipo</th><th>Estado</th><th>Origem / destino</th></tr></thead><tbody>${a.trace.map(x=>`<tr><td>${fmt(x.time/1000)} s</td><td><code>${e(x.id)}</code></td><td>${e(x.type)}</td><td>${e(x.status)}</td><td>${e(x.lots)}</td></tr>`).join('')}</tbody></table>`:'<p>Sem lotes concluídos.</p>';}}
}
export function telemetryRows(a){const q=telemetrySummary(a);return [[],['Supervisão','Valor'],['Tempo autorizado (s)',q.run],['Produção por minuto autorizado',q.rate],['Qualidade (%)',q.quality??'N/A'],[],['Tempo (s)','Alarme','Estado'],...(a.telemetry?.alarmHistory||[]).map(x=>[x.time/1000,x.title,x.action]),...(a.trace?[[],['Tempo (s)','Referência','Tipo','Estado','Origem / destino'],...a.trace.map(x=>[x.time/1000,x.id,x.type,x.status,x.lots])]:[])];}
