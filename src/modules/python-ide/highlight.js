const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kw=new Set('False None True and as assert async await break case class continue def del elif else except finally for from global if import in is lambda match nonlocal not or pass raise return try while with yield'.split(' '));
const built=new Set('abs all any bool bytes chr dict enumerate filter float format input int isinstance len list map max min open print range repr round set sorted str sum tuple type zip super'.split(' '));
/** A small lexical highlighter, not a parser. Escapes every user-supplied fragment. */
export function highlight(code){
 const re=/(#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\w+)\b)/gu;
 let result='',last=0;
 for(const m of code.matchAll(re)){
  result+=escape(code.slice(last,m.index));const t=m[0];let style=t.startsWith('#')?'comment':/^["']/.test(t)?'string':/^\d/.test(t)?'number':kw.has(t)?'keyword':built.has(t)?'builtin':'';
  result+=style?'<span class="py-t-'+style+'">'+escape(t)+'</span>':escape(t);last=m.index+t.length;
 }
 return result+escape(code.slice(last))+'\n';
}
