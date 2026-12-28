import QRCode from './vendor-qrcode.js';
// A link is a selection plus the captured offer, not a trusted checkout price.
// No manager cost, internal margin, password, or customer details are encoded.
export function makeOutfitLink(origin,rod,reel,price){
 const url=new URL(origin);url.search='';url.hash='';
 url.searchParams.set('outfit',[rod,reel,Math.round(price*100)].join('.'));
 return url.toString();
}
export function readOutfitLink(url,catalog){
 const token=new URL(url).searchParams.get('outfit');
 if(!token)return null;
 const match=/^(\d{8,18})\.(\d{8,18})\.(\d{1,8})$/.exec(token);
 if(!match)return {error:'This outfit link is incomplete.'};
 const [,rod,reel,cents]=match, r=catalog.get(rod),e=catalog.get(reel);
 if(r?.kind!=='rod'||e?.kind!=='reel'||!r.weights.some(w=>e.weights.includes(w)))return {error:'This outfit is no longer available in the current catalog.'};
 return {rod,reel,weight:r.weights.find(w=>e.weights.includes(w)),captured:Number(cents)/100};
}
export function qrMatrix(text){
 // Medium error correction with auto-selected QR symbol size.
 const qr=new QRCode(-1,0);qr.addData(text);qr.make();return qr.modules;
}
export function drawQr(canvas,url){
 const matrix=qrMatrix(url),scale=8,quiet=4,size=(matrix.length+quiet*2)*scale;
 canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.fillStyle='#000';
 matrix.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale)}));return canvas;
}
