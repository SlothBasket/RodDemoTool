import fs from 'node:fs/promises';
import {build} from 'esbuild';
const safe=obj=>JSON.stringify(obj).replace(/</g,'\\u003c');
const manager=JSON.parse(await fs.readFile('manager.enc.json','utf8'));
const config=JSON.parse(await fs.readFile('catalog.json','utf8'));
const records=JSON.parse(await fs.readFile('ref-records.json','utf8')),sources=JSON.parse(await fs.readFile('sources.json','utf8')),refs={};
for(const [k,v] of Object.entries(records)){
 const x={...v,...sources[k]};for(const f of ['photo','face'])if(x[f])x[f]='data:image/jpeg;base64,'+(await fs.readFile('assets/'+x[f])).toString('base64');refs[k]=x;
}
const b=await build({entryPoints:['src/app.js'],bundle:true,minify:true,format:'iife',target:'es2022',write:false,legalComments:'inline'});
const css=await fs.readFile('src/style.css','utf8'),template=await fs.readFile('src/index.html','utf8');
const html=template.replace('/*__CSS__*/',()=>css).replace('/*__DATA__*/',()=> 'window.TFO_CONFIG='+safe(config)+';window.TFO_MODE="demo";window.TFO_REFS='+safe(refs)+';window.TFO_MANAGER='+safe(manager)+';').replace('<!--__APP__-->',()=>'<script>'+b.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>');
await fs.mkdir('dist',{recursive:true});await fs.writeFile('dist/index.html',html);
