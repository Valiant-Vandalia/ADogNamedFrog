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
// The comparison builds are independent. A URL or a saved preference
// cannot change the physics of an active race, rematch or relay.
const cli=process.argv.slice(2);
if(cli.length>1||cli.length===1&&!/^(?:--check|--pace=1[123]5)$/.test(cli[0]))
 throw Error('Choose --check or --pace=115, --pace=125 or --pace=135');
const script=read('farm-dash/game.js').toString();
const current=script.match(/^const RACE_PACE26=(1[123]5);$/m)?.[1];
if(!current)throw Error('Invalid race pace');
const pace=cli[0]?.split('=')[1]||current;
let html=read('farm-dash/index.html').toString();
if(cli[0]?.startsWith('--pace=')){
 const next=script.replace('const RACE_PACE26='+current+';', 'const RACE_PACE26='+pace+';');
 html=html.replace(/(\?v=m3[78]-)1[123]5\b/g,(_,prefix)=>prefix+pace);
 if(next!==script)writeFileSync(resolve(root,'farm-dash/game.js'),next)
}
const clean=html.replace(/<meta name="farm-cache" content="[^"]*">/g,'');
const runtime=new Map();
for(const [,path,version] of html.matchAll(/(?:src|href)="([\w-]+\.(?:css|js|webmanifest))\?v=([\w.-]+)"/g)){
 // The Academy player references new footage. Keep the other runtime URLs stable.
 const generation=path==='academy31.js'?'m38-':'m37-';
 if(!paths.includes(path)||version!==generation+pace)throw Error('Unversioned or unknown runtime '+path);
 runtime.set(path,version)
}
// A fetch for a guide uses the exact same versioned URL as the worker.
const voices=JSON.parse(read('farm-dash/voices.js').toString().split('Object.freeze(')[1].split(');')[0]);
for(const {src} of Object.values(voices))if(src){
 const [file,version]=src.split('?v=');
 if(!paths.includes(file)||!file.startsWith('sounds/guide/')||!version||runtime.has(file)&&runtime.get(file)!==version)
  throw Error('Invalid voice URL '+src);
 runtime.set(file,version)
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
 // Use per-file Git object IDs as cache inputs. This keeps a sparse
 // staging build reproducible from the same revision's media inventory.
 const oid=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 hash.update(JSON.stringify([f,bytes.length,oid]))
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
