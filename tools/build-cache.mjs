// Run after any Farm Dash change. Never enumerate the working tree for assets.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { farmDashChecks } from '../scripts/book-contract.mjs';
const root=resolve(import.meta.dirname,'..');
const read=path=>readFileSync(resolve(root,path));
const inventory=JSON.parse(read('site-files.json'));
if(!Object.values(farmDashChecks(inventory)).every(Boolean))throw Error('Unsafe game inventory');
const paths=inventory.filter(p=>p.startsWith('farm-dash/')).map(p=>p.slice(10)).sort();
const html=read('farm-dash/index.html').toString();
const clean=html.replace(/<meta name="farm-cache" content="[^"]*">/g,'');
const runtime=new Map();
for(const [,path,version] of html.matchAll(/(?:src|href)="([\w-]+\.(?:css|js|webmanifest))\?v=([\w.-]+)"/g)){
 if(!paths.includes(path)||version!=='fd1')throw Error('Unversioned or unknown runtime '+path);
 runtime.set(path,version)
}
const files=paths.filter(f=>!['sw.js','OFL.txt'].includes(f)&&!f.startsWith('story/'));
const known=files.map(path=>{
 if(/\.(css|js|webmanifest)$/.test(path)&&!runtime.has(path))throw Error('Missing runtime '+path);
 return './'+path+(runtime.has(path)?'?v='+runtime.get(path):'')
});
const template=read('tools/farm-worker.template').toString();
const hash=createHash('sha256').update(template);
for(const f of paths.filter(f=>f!=='sw.js')){
 const bytes=f==='index.html'?Buffer.from(clean):read('farm-dash/'+f);
 if(!bytes.length)throw Error('Empty file '+f);
 hash.update(JSON.stringify([f,bytes.length])).update(bytes)
}
const key='frog-dash-build-'+hash.digest('hex').slice(0,16);
const outputs={
 'sw.js':template.replace('INVENTORY_HERE',JSON.stringify(known)).replace('CACHE_KEY_HERE',key),
 'index.html':clean.replace('<meta name="farm-release"', '<meta name="farm-cache" content="'+key+'"><meta name="farm-release"')
};
for(const [file,output] of Object.entries(outputs)){
 const name='farm-dash/'+file;
 if(!output.includes(key))throw Error('Missing version marker '+name);
 if(read(name).toString()===output)continue;
 if(process.argv.includes('--check'))throw Error('Stale '+name+'. Run node tools/build-cache.mjs');
 writeFileSync(resolve(root,name),output)
}
console.log(key,known.length,'allowlisted game resources, plus 10 opening book files')
