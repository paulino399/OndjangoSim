/** Deterministic Structured Text subset. No eval, host calls or unbounded loops. */
const RESERVED=new Set(['IF','THEN','ELSIF','ELSE','END_IF','WHILE','DO','END_WHILE','FOR','TO','BY','END_FOR','TRUE','FALSE','AND','OR','XOR','NOT','MOD']);
export const reservedST=x=>RESERVED.has(x);
function tokens(src){
 if(typeof src!=='string'||src.length>12000)throw Error('Código ST demasiado longo.');
 src=src.replace(/\(\*[\s\S]*?\*\)/g,' ').replace(/\/\/[^\n]*/g,' ');
 const out=[];let i=0;const re=/\s+|:=|<>|<=|>=|\d+(?:\.\d+)?|%?[A-Za-z_][A-Za-z_0-9]*(?:\.\d+)?|[();+\-*/=<>]/y;
 while(i<src.length){re.lastIndex=i;const m=re.exec(src);if(!m)throw Error('ST: carácter inválido na posição '+(i+1));i=re.lastIndex;if(!/^\s+$/.test(m[0]))out.push(m[0].toUpperCase());}if(out.length>3000)throw Error('ST: demasiados tokens.');return out;
}
export function compile(src,api,{expressionOnly=false}={}){
 const t=tokens(src);let i=0,depth=0,statementDepth=0;const peek=()=>t[i],take=()=>t[i++],expect=x=>{if(take()!==x)throw Error('ST: esperado '+x+' na posição '+i);};
 const prec={OR:1,XOR:1,AND:2,'=':3,'<>':3,'<':3,'>':3,'<=':3,'>=':3,'+':4,'-':4,'*':5,'/':5,MOD:5};
 function parse(min=1){
  if(++depth>64)throw Error('ST: expressão demasiado complexa.');
  const x=take();let node;
  if(x==='NOT'||x==='-')node={op:x==='NOT'?'NOT':'NEG',a:parse(6)};
  else if(x==='('){node=parse();expect(')');}
  else if(x==='TRUE'||x==='FALSE')node={literal:x==='TRUE'};
  else if(x&&/^\d/.test(x))node={literal:Number(x)};
  else if(x&&api.validAddr(x))node={address:api.normalizeAddr(x)};
  else throw Error('ST: operando inválido: '+(x||'fim'));
  while(peek()&&prec[peek()]>=min){const op=take();node={op,a:node,b:parse(prec[op]+1)};}depth--;return node;
 }
 function sequence(until=[]){
  if(++statementDepth>24)throw Error('ST: demasiados níveis de instruções.');
  const statements=[];
  while(i<t.length&&!until.includes(peek())){
   const x=take();
   if(x==='IF'){
    const arms=[];let condition=parse();expect('THEN');arms.push({condition,body:sequence(['ELSIF','ELSE','END_IF'])});
    while(peek()==='ELSIF'){take();condition=parse();expect('THEN');arms.push({condition,body:sequence(['ELSIF','ELSE','END_IF'])});}
    let otherwise=[];if(peek()==='ELSE'){take();otherwise=sequence(['END_IF']);}expect('END_IF');expect(';');statements.push({type:'if',arms,otherwise});
   }else if(x==='WHILE'){
    const condition=parse();expect('DO');const body=sequence(['END_WHILE']);expect('END_WHILE');expect(';');statements.push({type:'while',condition,body});
   }else if(x==='FOR'){
    const address=take();if(!api.writableAddr(address))throw Error('ST: variável FOR inválida.');expect(':=');const start=parse();expect('TO');const end=parse();let step={literal:1};if(peek()==='BY'){take();step=parse();}expect('DO');const body=sequence(['END_FOR']);expect('END_FOR');expect(';');statements.push({type:'for',address:api.normalizeAddr(address),start,end,step,body});
   }else{
    if(!api.writableAddr(x))throw Error('ST: destino inválido '+x);expect(':=');const expr=parse();expect(';');statements.push({type:'assign',address:api.normalizeAddr(x),expr});
   }
  }statementDepth--;return statements;
 }
 if(expressionOnly){const node=parse();if(i!==t.length)throw Error('Esperada uma única expressão ST.');return node;}
 return sequence();
}
export function evaluateExpression(n,r){
 const v=a=>r.values[a]??false;
 if('literal'in n)return n.literal;if(n.address)return v(n.address);
 const a=evaluateExpression(n.a,r);if(n.op==='NOT')return !a;if(n.op==='NEG')return -Number(a);const b=evaluateExpression(n.b,r);
 const x=Number(a),y=Number(b);let result;
 switch(n.op){case 'AND':return !!a&&!!b;case 'OR':return !!a||!!b;case 'XOR':return !!a!==!!b;case '=':return x===y;case '<>':return x!==y;case '<':return x<y;case '>':return x>y;case '<=':return x<=y;case '>=':return x>=y;case '+':result=x+y;break;case '-':result=x-y;break;case '*':result=x*y;break;case '/':result=x/y;break;case 'MOD':result=x%y;break;default:throw Error('Operador inválido');}
 if(!Number.isFinite(result))throw Error('ST: resultado aritmético inválido.');return result;
}
export function executeST(statements,r,budget=10000){
 const tick=()=>{if(--budget<0)throw Error('ST: limite de instruções por scan excedido.');};
 const ev=node=>evaluateExpression(node,r);
 function run(list){for(const s of list){tick();if(s.type==='assign'){const value=ev(s.expr);if(typeof value==='number'&&!Number.isFinite(value))throw Error('ST: valor inválido.');r.values[s.address]=value;}
 else if(s.type==='if'){const branch=s.arms.find(a=>!!ev(a.condition));run(branch?branch.body:s.otherwise);}
 else if(s.type==='while'){while(ev(s.condition)){tick();run(s.body);}}
 else if(s.type==='for'){let x=Number(ev(s.start));const end=Number(ev(s.end)),step=Number(ev(s.step));if(![x,end,step].every(Number.isFinite)||step===0)throw Error('ST: intervalo FOR inválido.');for(;step>0?x<=end:x>=end;x+=step){tick();r.values[s.address]=x;run(s.body);}r.values[s.address]=x;}
 else throw Error('ST: instrução desconhecida.');}}
 run(statements);
}
