import {esc} from '../views.js';
import {icon} from '../icons.js';
export const e=esc;
export const opt=(value,label,current)=>`<option value="${e(value)}" ${String(value)===String(current)?'selected':''}>${e(label)}</option>`;
export const options=(list,current)=>list.map(([id,label])=>opt(id,label,current)).join('');
export const btn=(label,action,id='',style='secondary',other='')=>`<button type="button" class="btn ${style}" data-eng="${action}" data-id="${e(id)}" ${other}>${e(label)}</button>`;
export const input=(key,value,type='text',extra='')=>`<input type="${type}" name="${key}" value="${e(value)}" ${extra}>`;
export const select=(key,list,current,extra='')=>`<select name="${key}" ${extra}>${options(list,current)}</select>`;
export const field=(label,html)=>`<label class="wb-field"><span>${e(label)}</span>${html}</label>`;
export const hint=text=>`<p class="wb-hint">${icon('info',15)} ${e(text)}</p>`;
export function report(v){if(!v)return '';return `<div class="wb-report">${v.errors.length?`<strong class="danger-text">Erros (${v.errors.length})</strong><ul>${v.errors.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:'<strong class="ok-text">Nenhum erro detetado pelo validador.</strong>'}${v.warnings.length?`<small>Observações</small><ul>${v.warnings.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:''}</div>`;}
export const componentOptions=components=>components.map(c=>[c.id,c.id+' · '+c.name]);
export const noData=text=>`<div class="wb-empty">${e(text)}</div>`;
export const form=(id,html)=>`<form class="wb-form" data-eng-form="${id}">${html}</form>`;
export const submit=label=>`<button class="btn primary" type="submit">${e(label)}</button>`;
export const titleBar=(title,desc,actions='')=>`<div class="wb-title"><div><h2>${e(title)}</h2><p>${e(desc)}</p></div><div class="button-row">${actions}</div></div>`;
