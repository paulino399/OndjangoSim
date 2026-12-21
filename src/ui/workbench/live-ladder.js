import {e,btn} from './common.js';
import {normalizeAddr} from '../../modules/plc/index.js';
const timerTypes=['TON','TOF','TP'],counterTypes=['CTU','CTD'];
const mark=(id,branch,step)=>`data-live-flow="${e(id)}" data-branch="${branch}" data-step="${step}"`;
const line=(x1,y1,x2,y2,attrs='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attrs}/>`;
const text=(x,y,t,cls='')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${e(t)}</text>`;
function visualRung(n,i,labels){
 const biCount=n.branches.length,maxContacts=Math.max(1,...n.branches.map(b=>b.length)),w=Math.max(720, maxContacts*103+265),end=w-24,join=w-178,start=42,branchW=join-start,ys=n.branches.map((_,b)=>55+b*58),mid=ys[0],last=ys.at(-1),height=Math.max(94,last+33),a=n.action,timer=timerTypes.includes(a.type),counter=counterTypes.includes(a.type),block=timer||counter;
 const body=n.branches.map((branch,bi)=>{
  const y=ys[bi];let parts='',x=start;const spacing=branchW/(maxContacts+.45);
  for(let ci=0;ci<branch.length;ci++){
   const c=branch[ci],cx=start+spacing*(ci+.5),attr=mark(n.id,bi,ci);
   parts+=line(x,y,cx-11,y,attr);
   let sym='';
   if(c.type==='NO'||c.type==='NC'){
    sym=line(cx-11,y-11,cx-11,y+11)+line(cx+11,y-11,cx+11,y+11);
    if(c.type==='NC')sym+=line(cx-15,y+14,cx+15,y-14);
   }else{sym=`<rect x="${cx-17}" y="${y-13}" width="34" height="26" rx="3"/>`+text(cx,y+4,({RISING:'↑',FALLING:'↓',EQ:'=',NE:'≠',GT:'>',GE:'≥',LT:'<',LE:'≤'})[c.type]||c.type,'ll-symbol');}
   parts+=`<g class="ll-contact" data-live-contact="${e(n.id)}" data-branch="${bi}" data-contact="${ci}">${sym}</g>`+text(cx,y-17,c.address,'ll-address')+text(cx,y+27,['EQ','NE','GT','GE','LT','LE'].includes(c.type)?String(c.value):labels.get(normalizeAddr(c.address))||'', 'll-label');x=cx+11;
  }
  return parts+line(x,y,join,y,mark(n.id,bi,branch.length));
 }).join('');
 const outputAttr=`data-live-output="${e(n.id)}"`,rungAttr=`data-live-rung="${e(n.id)}"`;
 let action='';const cx=end-70;
 if(block){
  const bx=join+19,bw=end-bx-9;
  action=line(join,mid,bx,mid,rungAttr)+`<rect class="ll-timer" x="${bx}" y="${mid-36}" width="${bw}" height="73" rx="8"/>`+text(bx+bw/2,mid-20,a.address+' · '+a.type,'ll-timer-title')+`<text class="ll-timer-value" id="ll-block-${e(n.id)}" x="${bx+bw/2}" y="${mid+4}" text-anchor="middle">0${timer?' s':''}</text>`+text(bx+bw/2,mid+23,(timer?'PT '+(a.preset/1000).toLocaleString('pt-PT')+' s':'PV '+a.preset),'ll-label')+`<rect x="${bx+9}" y="${mid+27}" width="${bw-18}" height="4" rx="2" fill="#26394a" stroke="none"/><rect class="ll-progress" data-live-progress="${e(n.id)}" data-max="${bw-18}" x="${bx+9}" y="${mid+27}" width="0" height="4" rx="2"/>`+line(bx+bw,mid,end,mid,outputAttr);
 }else{
  action=line(join,mid,cx-20,mid,rungAttr)+`<g ${outputAttr}>${['COIL','NOT_COIL','SET','RESET'].includes(a.type)?`<path d="M${cx-8} ${mid-15} Q${cx-29} ${mid} ${cx-8} ${mid+15} M${cx+8} ${mid-15} Q${cx+29} ${mid} ${cx+8} ${mid+15}"/>${a.type==='NOT_COIL'?line(cx-11,mid+12,cx+11,mid-12):a.type==='SET'||a.type==='RESET'?text(cx,mid+4,a.type[0],'ll-symbol'):''}`:`<rect x="${cx-18}" y="${mid-13}" width="36" height="26" rx="4"/>${text(cx,mid+4,a.type,'ll-symbol')}`}</g>`+line(cx+20,mid,end,mid,outputAttr)+text(cx,mid-18,a.address,'ll-address')+text(cx,mid+30,labels.get(normalizeAddr(a.address))||'','ll-label');
 }
 return `<article class="ll-network"><div class="ll-network-heading"><span>${String(i+1).padStart(2,'0')}</span><b>${e(n.name)}</b><span data-live-network="${e(n.id)}" class="ll-network-state">0</span></div><div class="ll-drawing"><svg viewBox="0 0 ${w} ${height}" role="img" aria-label="Rede ${i+1}: ${e(n.name)}" style="min-width:${w*.74}px"><g class="ll-lines">${line(start,mid,start,last,'class="ll-supply"')}${line(18,9,18,height-10,'class="ll-supply"')}${line(18,mid,start,mid,'class="ll-supply"')}${line(end,9,end,height-10,'class="ll-return"')}${body}${line(join,mid,join,last,rungAttr)}${action}</g></svg></div></article>`;
}
function shortLabel(v){const name=String(v.name||'').split(' · ').at(-1),known={'I0.0':'Marcha','I0.1':'Paragem NF','I0.2':'Segurança OK','I0.3':'Proteção motor','I0.5':'Rearme','M0.0':'Sistema','T1':'Tempo (Q)'};if(known[v.address]&&/^(S1|S2|SR1|FR1|S3|Sistema em marcha|TON)/.test(v.name||''))return known[v.address];return name.length>19?name.split(' ').reduce((a,b)=>a.length+b.length+1<=18?(a?a+' ':'')+b:a,'')+'…':name;}
export function liveLadder(p,s){
 const plc=p.modules.plc,labels=new Map(plc.variables.map(v=>[normalizeAddr(v.address),shortLabel(v)]));
 const ld=['LD','FBD'].includes(plc.language);
 return `<section class="live-ladder"><header class="ll-head"><div><h3>${ld?'Lógica Ladder em tempo real':plc.language==='ST'?'Structured Text':'Programa ativo'}</h3><span><i class="ll-dot"></i><b id="ll-run">${s.running?'PLC em execução':'PLC em pausa'}</b> <span>· ${e(plc.language)}</span></span></div><div>${btn('Editar programa','lab-tab','program','primary')}${btn('Solução','lab-reference')}</div></header>
 ${ld?plc.networks.length?plc.networks.map((n,i)=>visualRung(n,i,labels)).join(''):'<div class="ll-empty"><h4>Programa ainda vazio</h4><p>Adicione redes Ladder para controlar a máquina.</p></div>':plc.language==='ST'?'<pre class="ll-code">'+e(plc.st||'Programa vazio')+'</pre>':'<div class="ll-empty">Abra o editor de programação para visualizar a linguagem ativa. A máquina continua ligada ao PLC.</div>'}
 <footer class="ll-foot"><span><i></i> Continuidade lógica</span><span><i></i> Circuito não energizado</span><span>Estado do último scan PLC</span></footer></section>`;
}
export function updateLiveLadder(root,plc,r,running){
 const text=(sel,value)=>{const x=root.querySelector(sel);if(x)x.textContent=value;};
 text('#ll-run',running?'PLC em execução':'PLC em pausa');
 for(const el of root.querySelectorAll('[data-live-flow]')){const b=r?.rungs[el.dataset.liveFlow]?.contacts?.[Number(el.dataset.branch)],i=Number(el.dataset.step);el.classList.toggle('ll-on',!!b&&b.slice(0,i).every(Boolean));}
 for(const el of root.querySelectorAll('[data-live-contact]')){const b=r?.rungs[el.dataset.liveContact]?.contacts?.[Number(el.dataset.branch)],i=Number(el.dataset.contact);el.classList.toggle('ll-on',!!b&&b.slice(0,i+1).every(Boolean));el.classList.toggle('ll-closed',!!b?.[i]);}
 for(const el of root.querySelectorAll('[data-live-rung]'))el.classList.toggle('ll-on',!!r?.rungs[el.dataset.liveRung]?.on);
 for(const el of root.querySelectorAll('[data-live-output]'))el.classList.toggle('ll-on',!!r?.rungs[el.dataset.liveOutput]?.output);
 for(const el of root.querySelectorAll('[data-live-network]')){const on=!!r?.rungs[el.dataset.liveNetwork]?.output;el.textContent=on?'1':'0';el.classList.toggle('ll-on',on);}
 for(const n of plc.networks||[]){const node=document.getElementById('ll-block-'+n.id);if(!node)continue;const b=r?.blocks[n.id],timer=timerTypes.includes(n.action.type),value=timer?b?.elapsed||0:b?.count||0;node.textContent=timer?(value/1000).toLocaleString('pt-PT',{minimumFractionDigits:2,maximumFractionDigits:2})+' s':String(value);const progress=[...root.querySelectorAll('[data-live-progress]')].find(x=>x.dataset.liveProgress===n.id);if(progress)progress.setAttribute('width',Math.min(1,Math.max(0,value/Math.max(1,n.action.preset)))*Number(progress.dataset.max));}
}
