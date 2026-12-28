import fs from 'node:fs';
const snapshot=JSON.parse(fs.readFileSync(new URL('../private/inventory.json',import.meta.url),'utf8'));
const eligible=snapshot.items.filter(i=>['rod','reel'].includes(i.kind)&&i.id&&i.qty>0&&Array.isArray(i.weights)&&i.weights.length);
const items=new Map(eligible.map(x=>[String(x.id),x]));
const byKey=new Map(eligible.map(x=>[x.key,x]));
const margin=0.20;
const cents=n=>Math.round(n*100);
const roundToEnding=(n)=>Math.ceil((n+1)/1000)*1000-1;
const publicItem=x=>({id:String(x.id),kind:x.kind,name:x.name,weights:x.weights,stock:x.qty,fit:x.fit});
export const catalog=eligible.map(publicItem);
export const presets=snapshot.presets.filter(p=>byKey.has(p.rod)&&byKey.has(p.reel)).map(p=>({id:p.id,name:p.name,weight:p.weight,rod:String(byKey.get(p.rod).id),reel:String(byKey.get(p.reel).id)}));
export function quote(rodId,reelId){
 const rod=items.get(String(rodId)),reel=items.get(String(reelId));
 if(!rod||rod.kind!=='rod'||!reel||reel.kind!=='reel')return {error:'Item is unavailable.'};
 if(!rod.weights.some(w=>reel.weights.includes(w)))return {error:'The selected reel does not match the rod weight.'};
 const cost=cents(rod.cost)+cents(reel.cost), floor=Math.ceil(cost/(1-margin)-1e-8), offer=roundToEnding(floor);
 const current=(rod.price>0&&reel.price>0)?cents(rod.price)+cents(reel.price):null;
 const valid=current==null||offer<current;
 return {price:offer/100,regular:current==null?null:current/100,savings:valid&&current!=null?(current-offer)/100:null,sets:Math.min(rod.qty,reel.qty),offerValid:valid,reason:valid?null:'Current regular pricing is at or below this suggested bundle price.'};
}
export const demoQuotes=()=>Object.fromEntries(eligible.filter(x=>x.kind==='rod').flatMap(r=>eligible.filter(e=>e.kind==='reel'&&r.weights.some(w=>e.weights.includes(w))).map(e=>[r.id+'|'+e.id,quote(r.id,e.id)])));
export const config=()=>({catalog,presets,snapshot:snapshot.snapshot});
