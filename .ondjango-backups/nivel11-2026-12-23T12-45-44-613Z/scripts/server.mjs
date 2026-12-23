import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {stat, readFile} from 'node:fs/promises';
import {createGateway} from './gateway/api.mjs';
const base = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(base, process.argv.includes('--dist') ? 'dist' : '.');
const arg = process.argv.indexOf('--port');
const port = Number(arg >= 0 ? process.argv[arg+1] : process.env.PORT || 5173);
const gatewayArg=process.argv.indexOf('--gateway');
const gateway=await createGateway(gatewayArg>=0?process.argv[gatewayArg+1]:null);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.webp':'image/webp','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.wasm':'application/wasm','.zip':'application/zip'};
http.createServer(async(req,res)=>{
  try {
    const url = new URL(req.url,'http://localhost');
    if(await gateway(req,res,url))return;
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.split('/').some(s=>s==='..'||s.startsWith('.'))) throw Error('Acesso inválido');
    const target = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!target.startsWith(root+path.sep)) throw Error('Acesso inválido');
    if (!/^(index\.html|src[\\/]|public[\\/])/.test(path.relative(root,target))) throw Error('Não encontrado');
    if (!(await stat(target)).isFile()) throw Error('Não encontrado');
    const pythonRuntime=/^\/public\/python-ide\/runtime\//.test(pathname);
    res.writeHead(200, {'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff',...(pythonRuntime?{'Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=86400'}:{})});
    res.end(await readFile(target));
  }catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Ficheiro não encontrado');}
}).listen(port,'127.0.0.1',()=>console.log('IndustrialLab: http://localhost:'+port));
