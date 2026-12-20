import {cp, mkdir, rm} from 'node:fs/promises';
const dist = new URL('../dist/',import.meta.url);
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for (const name of ['index.html','src','public']) await cp(new URL('../'+name,import.meta.url), new URL(name,dist),{recursive:true});
console.log('Build estático disponível em dist/');
