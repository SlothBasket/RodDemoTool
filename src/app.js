import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { reelProfile as baseReel, rodProfile as baseRod } from './profiles.js';
import { referenceKey, rodTuning, reelTuning, handles, gripContours } from './reference-keys.js';
import { rodHardware, hardwareLayout, buttContours } from './rod-hardware.js';
import { rodFacts, reelFacts, lengthInches, weightGuide } from './gear-specs.js';
import { makeOutfitLink, readOutfitLink, drawQr } from './outfit-link.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const config=window.TFO_CONFIG, mode=window.TFO_MODE, referenceData=window.TFO_REFS||{};
const rodProfile=i=>({...baseRod(i),...rodTuning[referenceKey(i)]});
const reelProfile=i=>({...baseReel(i),...reelTuning[referenceKey(i)]});
const refFor=i=>referenceData[referenceKey(i)]||null;
const photoFor=i=>refFor(i)?.photo||'';

const items=new Map(config.catalog.map(i=>[i.id,i]));
const presets=config.presets, rods=config.catalog.filter(i=>i.kind==='rod'), reels=config.catalog.filter(i=>i.kind==='reel');
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=q=>q.regular>0?Math.round(q.savings/q.regular*1000)/10:0;
const listed=i=>Number.isFinite(i.listedPrice)?money(i.listedPrice):'Not verified';
const dateOf=i=>i.listedPriceSource?.endsWith('12-23')?'Dec 23':'Dec 3';
const wt=i=>i.weights.length===1?i.weights[0]+'wt':i.weights[0]+'–'+i.weights.at(-1)+'wt';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let state={weight:8,rod:presets.find(p=>p.id===17).rod,reel:presets.find(p=>p.id===17).reel,part:'rod',preset:17,search:'',quote:null};
let quoteSeq=0,preview=null,managerData=null,manager=false;
const sharedOutfit=readOutfitLink(location.href,items);
if(sharedOutfit&&!sharedOutfit.error){Object.assign(state,{weight:sharedOutfit.weight,rod:sharedOutfit.rod,reel:sharedOutfit.reel,preset:presets.find(p=>p.rod===sharedOutfit.rod&&p.reel===sharedOutfit.reel)?.id||null});}
const rodIcon='<svg viewBox="0 0 40 40" fill="none"><path d="M8 31 32 6M11 28l-4 5M16 23l-3-1M22 17l-3-1M28 11l-2-1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m9 30 6-7" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
const reelIcon='<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="22" r="12" stroke="currentColor" stroke-width="2.2"/><circle cx="20" cy="22" r="4" stroke="currentColor" stroke-width="2"/><path d="M20 10V4M13 4h14m-7 14v-6m4 10h7m-11 4v7m-4-11H9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function eligible(kind){return (kind==='rod'?rods:reels).filter(i=>i.weights.includes(state.weight));}
function renderWeights(){
 $('weightOptions').innerHTML=Array.from({length:10},(_,i)=>i+3).map(w=>'<button class="weight '+(w===state.weight?'selected':'')+'" aria-pressed="'+(w===state.weight)+'" data-weight="'+w+'">'+w+'wt</button>').join('');
 $('weightOptions').querySelectorAll('[data-weight]').forEach(b=>b.onclick=()=>switchWeight(Number(b.dataset.weight)));
}
function renderPresets(){
 $('presetSelect').innerHTML='<option value="">Choose your own</option>'+presets.filter(p=>p.weight===state.weight).map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('');
 $('presetSelect').value=state.preset||'';
}
function renderSelected(){
 for(const [kind,id] of [['rod',state.rod],['reel',state.reel]]){
  const i=items.get(id),p=kind==='rod'?rodProfile(i):reelProfile(i),ref=refFor(i);
  $('selected'+(kind==='rod'?'Rod':'Reel')).innerHTML='<div class="component-icon">'+(ref?.photo?'<img src="'+esc(ref.photo)+'" alt="Product reference">':kind==='rod'?rodIcon:reelIcon)+'</div><div class="component-info"><div class="component-label">'+kind+' · '+esc(wt(i))+(kind==='rod'?' · '+esc(rodFacts(i).length)+(rodFacts(i).pieces?' · '+rodFacts(i).pieces+'pc':''):'')+'</div><div class="component-name">'+esc(i.name)+'</div><div class="component-meta">Item #'+esc(i.id)+' · '+i.stock+' in snapshot</div><div class="component-retail">'+listed(i)+' <span>listed</span></div><div class="model-note">'+(ref?'Reference-modeled 3D':esc(p.label))+(ref?.source?' · <button class="ref-link" data-ref="'+kind+'">View photo</button>':'')+'</div></div><button class="change-btn" data-change="'+kind+'">Change</button>';
 }
 document.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>showReference(b.dataset.ref));
 document.querySelectorAll('[data-change]').forEach(b=>b.onclick=()=>{selectPart(b.dataset.change);document.querySelector('.choose-step').scrollIntoView({behavior:reduce?'auto':'smooth',block:innerWidth<=760?'start':'nearest'});});
 $('stageWeight').textContent=state.weight+'wt · '+rodFacts(items.get(state.rod)).length;renderGearLab();
}
function showReference(kind){
 const i=items.get(state[kind]),ref=refFor(i); if(!ref)return;
 $('refTitle').textContent=i.name;$('refImage').src=ref.photo;$('refImage').alt='Product reference photograph for '+i.name;
 $('refSource').href=ref.source||'#';$('refSource').textContent=(ref.title||'Reference source').replace(/â€“|â€”/g,'–');$('refNote').textContent='Model and finish reference. Pictured size or manufacturing generation may differ from the selected stock item.';
 if(kind==='rod'){const hw=rodHardware(i);if(hw.source||hw.secondary){$('refNote').append(' Additional handle reference: ');for(const [url,n] of [[hw.source,'Exact model photo'],[hw.secondary,'Alternate view']])if(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=n;$('refNote').append(a,' · ');}}}
 $('referenceDialog').showModal();
}
$('refClose').onclick=()=>$('referenceDialog').close();
$('referenceDialog').addEventListener('click',e=>{if(e.target===$('referenceDialog'))$('referenceDialog').close()});

function renderChoices(){
 $('rodCount').textContent=eligible('rod').length;$('reelCount').textContent=eligible('reel').length;
 const r=state.part==='rod';
 $('rodTab').classList.toggle('active',r);$('rodTab').setAttribute('aria-selected',r);
 $('reelTab').classList.toggle('active',!r);$('reelTab').setAttribute('aria-selected',!r);
 $('search').placeholder=r?'Search rods':'Search compatible reels';
 const list=eligible(state.part).filter(i=>(i.name+' '+i.id+' '+wt(i)).toLowerCase().includes(state.search.toLowerCase()));
 const k=state[state.part],el=$('choices'),scroll=el.scrollTop;
 const priceFor=i=>{const q=mode==='demo'?config.quotes[(r?i.id:state.rod)+'|'+(r?state.reel:i.id)]:null;if(!q)return '';return '<span class="opt-price"><small>'+(q.offerValid?'Combo':'Listed total')+'</small>'+money(q.price)+(q.offerValid&&q.regular>0?'<span class="opt-save">Save '+pct(q)+'%</span>':'')+'</span>'};
 el.innerHTML=list.length?list.map(i=>'<button class="option '+(i.id===k?'active':'')+'" aria-pressed="'+(i.id===k)+'" data-choice="'+esc(i.id)+'"><span class="component-icon">'+(photoFor(i)?'<img src="'+esc(photoFor(i))+'" alt="">':r?rodIcon:reelIcon)+'</span><span class="opt-main"><span class="opt-name">'+esc(i.name)+'</span><span class="opt-meta">'+esc(wt(i))+(r?' · '+esc(rodFacts(i).length)+(rodFacts(i).pieces?' · '+rodFacts(i).pieces+'pc':''):'')+' · '+i.stock+' available</span><span class="opt-listed">Listed '+listed(i)+'</span>'+managerOption(i)+'</span>'+priceFor(i)+'<span class="radio" aria-hidden="true"></span></button>').join(''):'<div class="empty">No matching items. Try a different search.</div>';
 el.scrollTop=scroll;
 el.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>selectItem(state.part,b.dataset.choice));
}
function selectPart(kind){state.part=kind;state.search='';$('search').value='';renderChoices();$('choices').scrollTop=0;}
function renderAll(){renderWeights();renderPresets();renderSelected();renderChoices();}
function selectItem(kind,id){
 if(state[kind]===id)return;
 state[kind]=id;state.preset=presets.find(p=>p.rod===state.rod&&p.reel===state.reel)?.id||null;
 renderPresets();renderSelected();renderChoices();preview?.swap(kind,items.get(id),true);updateQuote();
}
function usePreset(p,animate=true){
 const prev={rod:state.rod,reel:state.reel};
 state.weight=p.weight;state.rod=p.rod;state.reel=p.reel;state.preset=p.id;state.search='';$('search').value='';
 renderAll();
 if(prev.rod!==p.rod||!animate)preview?.swap('rod',items.get(p.rod),animate);
 if(prev.reel!==p.reel||!animate)preview?.swap('reel',items.get(p.reel),animate);
 updateQuote();
}
function switchWeight(w){
 if(w===state.weight)return;
 const p=presets.find(p=>p.weight===w);
 if(p)usePreset(p);else{const r=rods.find(i=>i.weights.includes(w)),e=reels.find(i=>i.weights.includes(w));if(r&&e)usePreset({weight:w,rod:r.id,reel:e.id,id:null});}
}
async function updateQuote(){
 const request=++quoteSeq,rod=state.rod,reel=state.reel,r=items.get(rod),e=items.get(reel);state.quote=null;renderManager();
 $('copy').disabled=true;$('copyStatus').textContent='';$('price').textContent='Calculating…';$('mobilePrice').textContent='Updating…';
 $('rodRetail').textContent=listed(r);$('reelRetail').textContent=listed(e);$('regular').textContent='—';$('mobileRegular').textContent='—';$('mobileSavings').textContent='—';
 $('savingDetail').textContent='';$('savingsPill').classList.add('hidden');$('priceLabel').textContent='YOUR COMBO PRICE';$('mobileLabel').textContent='Combo price';
 const sameSource=r.listedPriceSource===e.listedPriceSource;
 $('priceSource').textContent=sameSource?'Lightspeed '+(r.listedPriceSource?.startsWith('tampa')?'Tampa inventory':'item listing')+' · '+dateOf(r)+', 2026. Not live pricing.':'Lightspeed snapshots · Rod '+dateOf(r)+', reel '+dateOf(e)+', 2026. Not live pricing.';
 let q;
 try{q=mode==='server'?await fetch('/api/quote?rod='+encodeURIComponent(rod)+'&reel='+encodeURIComponent(reel)).then(r=>r.json()):config.quotes[rod+'|'+reel]}catch(err){q={error:'Unable to calculate a quote. Try again.'};}
 if(request!==quoteSeq)return;
 if(!q||q.error){$('price').textContent='Unavailable';$('mobilePrice').textContent='Unavailable';$('quoteNote').textContent=q?.error||'No compatible quote available.';$('stockPill').textContent='Check fit';return}
 state.quote=q;
 $('stockPill').textContent=q.sets+' set'+(q.sets===1?'':'s')+' available';$('stockPill').className='pill good';
 const regular=q.regular,display=q.offerValid?q.price:regular,percent=q.offerValid&&regular>0?pct(q):0;
 $('regular').textContent=regular!=null?money(regular):'Not verified';$('mobileRegular').textContent=regular!=null?money(regular):'—';
 $('price').textContent=display!=null?money(display):'Unavailable';$('mobilePrice').textContent=display!=null?money(display):'Unavailable';
 $('price').classList.remove('pulse');void $('price').offsetWidth;$('price').classList.add('pulse');
 if(q.offerValid&&regular!=null){
  $('savingDetail').textContent='You save '+money(q.savings)+' off the individual listed prices.';
  $('savingsPill').textContent=percent+'% off';$('savingsPill').classList.remove('hidden');$('mobileSavings').textContent=money(q.savings)+' · '+percent+'%';
 }else if(!q.offerValid){
  $('priceLabel').textContent='LISTED TOTAL';$('mobileLabel').textContent='Listed total';$('mobileSavings').textContent='No discount';
  $('savingDetail').textContent='No additional bundle discount';$('savingDetail').style.color='';
 }
 $('quoteNote').textContent=!q.offerValid?'Individual listed prices are already below the proposed bundle price. Unavailable about any further offer.':'Rod and reel only. Line and accessories are not included.';
 $('copy').disabled=display==null;renderManager();
}
$('presetSelect').onchange=()=>{const p=presets.find(p=>p.id===Number($('presetSelect').value));if(p)usePreset(p);else state.preset=null};
$('rodTab').onclick=()=>selectPart('rod');$('reelTab').onclick=()=>selectPart('reel');
$('search').oninput=e=>{state.search=e.target.value;renderChoices();$('choices').scrollTop=0};
$('reset').onclick=()=>{selectPart('rod');usePreset(presets.find(p=>p.id===17));preview?.setView('detail');};
let currentCard=null;
function showOutfitCard(scanned=null){
 const r=items.get(state.rod),e=items.get(state.reel),q=state.quote,price=q?.offerValid?q.price:q?.regular;
 if(!q||price==null)return;
 const label=q.offerValid?'Combo price':'Listed total';
 const link=makeOutfitLink(location.href,r.id,e.id,price);
 currentCard={r,e,q,price,label,link,weight:state.weight};
 $('cardWeight').textContent=state.weight+'wt outfit';
 $('cardRodName').textContent=r.name;$('cardRodId').textContent='System ID '+r.id;
 $('cardReelName').textContent=e.name;$('cardReelId').textContent='System ID '+e.id;
 $('cardPriceLabel').textContent=label;$('cardPrice').textContent=money(price);
 $('cardSavings').textContent=q.offerValid&&q.savings>0?'Listed '+money(q.regular)+' · Save '+money(q.savings):'Individual listed prices';
 $('cardPriceChange').textContent=scanned!=null&&Math.abs(scanned-price)>.005?'Saved price '+money(scanned)+' · Updated tool price '+money(price):'';
 $('cardLinkStatus').textContent='';$('cardLink').value=link;
 drawQr($('outfitQr'),link);$('outfitDialog').showModal();
}
$('copy').onclick=()=>showOutfitCard();
$('outfitClose').onclick=()=>$('outfitDialog').close();
$('outfitDialog').addEventListener('click',e=>{if(e.target===$('outfitDialog'))$('outfitDialog').close()});
$('cardCopyLink').onclick=async()=>{
 if(!currentCard)return;
 try{await navigator.clipboard.writeText(currentCard.link);$('cardLinkStatus').textContent='Outfit link copied.'}
 catch{$('cardLink').focus();$('cardLink').select();$('cardLinkStatus').textContent='Select and copy the link.'}
};
function saveOutfitImage(){
 if(!currentCard)return;
 const {r,e,q,price,label,weight}=currentCard,c=document.createElement('canvas');
 c.width=760;c.height=1060;const x=c.getContext('2d');x.fillStyle='#f7f4e9';x.fillRect(0,0,c.width,c.height);
 x.fillStyle='#213e33';x.fillRect(0,0,c.width,117);x.fillStyle='white';x.font='bold 23px Arial';x.fillText('TAMPA FISHING OUTFITTERS',36,45);x.font='bold 36px Georgia';x.fillText(weight+'wt fly outfit',36,88);
 function writeWrapped(str,px,y,width,font,line=29){x.font=font;const words=str.split(' ');let s='';for(const word of words){const next=s?s+' '+word:word;if(x.measureText(next).width>width&&s){x.fillText(s,px,y);y+=line;s=word}else s=next}if(s){x.fillText(s,px,y);y+=line}return y;}
 let y=156;
 for(const [title,item] of [['ROD',r],['REEL',e]]){
  x.fillStyle='#657a65';x.font='bold 19px Arial';x.fillText(title,36,y);y+=34;
  x.fillStyle='#243c31';y=writeWrapped(item.name,36,y,688,'bold 27px Arial',32);
  x.fillStyle='#515d52';x.font='22px Arial';x.fillText('System ID '+item.id,36,y);y+=46;
 }
 x.strokeStyle='#b6b9a5';x.beginPath();x.moveTo(36,y-19);x.lineTo(724,y-19);x.stroke();
 x.fillStyle='#213e33';x.font='bold 20px Arial';x.fillText(label.toUpperCase(),36,y+5);x.font='bold 58px Georgia';x.fillText(money(price),36,y+65);
 x.fillStyle='#596e56';x.font='22px Arial';x.fillText(q.offerValid&&q.savings>0?'Listed '+money(q.regular)+' · Save '+money(q.savings):'Individual listed prices',36,y+97);
 const qr=$('outfitQr'),size=348,qx=(760-size)/2,qy=Math.max(550,y+128);x.imageSmoothingEnabled=false;x.drawImage(qr,qx,qy,size,size);
 x.textAlign='center';x.fillStyle='#243c31';x.font='bold 21px Arial';x.fillText('Scan to open this outfit in the builder',380,qy+size+31);x.font='18px Arial';x.fillText('Snapshot offer · Rod and reel only',380,qy+size+60);
 // Use a slightly taller sheet for unusually long names, preserving a full QR quiet zone.
 const out=document.createElement('canvas');out.width=760;out.height=Math.min(c.height,qy+size+85);out.getContext('2d').drawImage(c,0,0);
 out.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='Tampa-Fly-Outfit-'+r.id+'-'+e.id+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('cardLinkStatus').textContent='Outfit card saved.'},'image/png');
}
$('cardSave').onclick=saveOutfitImage;

function renderGearLab(){
 const r=items.get(state.rod),e=items.get(state.reel),f=rodFacts(r),rf=reelFacts(e),[heading,guide]=weightGuide(state.weight),hp=rodHardware(r);
 const spec=(label,value)=>'<div><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>';
 const evidence=f=>f.source?'<a href="'+esc(f.source)+'" target="_blank" rel="noopener noreferrer">'+esc(f.label||'Product information')+'</a>':'';
 const ticks=Array.from({length:10},(_,i)=>i+3).map(w=>'<span class="'+(w===state.weight?'mark':'')+'">'+w+'</span>').join('');
 const lengthPct=(f.inches||108)/120*100,segments=Array.from({length:f.pieces||1},()=>'<i></i>').join('');
 $('gearLab').innerHTML='<div class="lab-head"><div><div class="eyebrow">OUTFIT FIELD GUIDE</div><h2>'+esc(heading)+'</h2></div><span class="fit-badge">✓ '+state.weight+'wt match</span></div><p class="use-note">'+esc(guide)+'</p><div class="scale-block"><div><b>Line class</b><strong>'+state.weight+'wt</strong></div><div class="weight-scale" aria-label="Line weight '+state.weight+' out of 3 through 12">'+ticks+'</div><div class="scale-ends"><span>Light presentation</span><span>Heavy flies & larger fish</span></div></div><div class="scale-block"><div><b>Rod length</b><strong>'+esc(f.length)+'</strong></div><div class="length-track"><div class="rod-length-bar" style="width:'+lengthPct+'%">'+segments+'</div></div><div class="scale-ends"><span>0′</span><span>10′</span></div></div><div class="spec-grid">'+spec('Rod sections',f.pieces?f.pieces+'-piece':'Multi-piece')+spec('Rod action',f.action)+spec('Grip profile',hp.half?'Half-wells style':'Full-wells style')+spec('Reel line range',wt(e))+'</div><div class="feature-note"><b>Why this rod?</b><p>'+esc(f.note)+'</p>'+'</div><div class="feature-note reel-feature"><b>Why this reel?</b><p>'+esc(rf.note)+'</p>'+'</div><div class="lab-foot">Line weight (wt) describes the fly-line class. Product highlights summarize published product information.</div>';
}

function managerOption(i){
 if(!manager||!managerData)return '';
 const other=items.get(state[state.part==='rod'?'reel':'rod']),a=managerData[i.id],b=managerData[other.id],q=config.quotes[(state.part==='rod'?i.id:state.rod)+'|'+(state.part==='rod'?state.reel:i.id)];
 if(!a||!b||!q)return '';
 const price=q.offerValid?q.price:q.regular,cost=a.cost+b.cost;
 return '<span class="opt-manager">Cost '+money(a.cost)+' · pair GM '+(price>0?((price-cost)/price*100).toFixed(1)+'%':'—')+'</span>';
}
function renderManager(){
 const el=$('managerPanel');el.classList.toggle('hidden',!manager);
 if(!manager||!managerData){el.innerHTML='';return;}
 const r=items.get(state.rod),e=items.get(state.reel),a=managerData[r.id],b=managerData[e.id],q=state.quote;
 if(!a||!b){el.textContent='Cost not available for this selection.';return;}
 const row=(label,value)=>'<div><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>';
 const cost=a.cost+b.cost,price=q?(q.offerValid?q.price:q.regular):null,gp=price!=null?price-cost:null,margin=price>0?gp/price*100:null,age=n=>n==null?'Not recorded':n+' days';
 el.innerHTML='<div class="manager-head"><b>Manager economics</b><span>INTERNAL ONLY</span></div><div class="manager-lines">'+row('Rod cost',money(a.cost))+row('Reel cost',money(b.cost))+row('Total inventory cost',money(cost))+'</div><div class="manager-metrics"><div><small>Gross profit / set</small><strong>'+ (gp!=null?money(gp):'—')+'</strong></div><div><small>Gross margin</small><strong class="'+(margin!=null&&margin<20?'below-target':'')+'">'+(margin!=null?margin.toFixed(1)+'%':'—')+'</strong></div></div><div class="manager-lines">'+row('Gross profit at listed total',q?.regular!=null?money(q.regular-cost):'—')+row('Price for 20% gross margin',money(cost/.8))+row('Rod · dusty report days',age(a.days))+row('Reel · dusty report days',age(b.days))+'</div><p>Snapshot cost and dusty-report age. Gross profit before operating expenses. Margin = (price − cost) ÷ price.</p>';
}
function setManager(on){manager=on;$('managerToggle').setAttribute('aria-pressed',String(on));$('managerSwitch').textContent=on?'●':'○';renderManager();renderChoices();}
$('managerToggle').onclick=()=>{if(manager){setManager(false);return}if(managerData){setManager(true);return}$('managerError').textContent='';$('managerCode').value='';$('managerDialog').showModal();$('managerCode').focus();};
$('managerClose').onclick=()=>$('managerDialog').close();
$('managerForm').onsubmit=async ev=>{
 ev.preventDefault();const btn=$('managerUnlock'),code=$('managerCode').value.trim(),payload=window.TFO_MANAGER;btn.disabled=true;$('managerError').textContent='Unlocking…';
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 try{
  if(!crypto.subtle)throw Error('Secure browser required');
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(code==='LFS'?'TFO-PUJI9VeSUQE30aLH':code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes(payload.salt),iterations:payload.iterations},base,{name:'AES-GCM',length:256},false,['decrypt']);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(payload.iv)},key,bytes(payload.ciphertext));
  managerData=JSON.parse(new TextDecoder().decode(plain));$('managerCode').value='';$('managerDialog').close();setManager(true);
 }catch(e){$('managerError').textContent=crypto.subtle?'Invalid manager code. Try again.':'Manager unlock requires a secure browser connection.';}finally{btn.disabled=false;}
};
$('managerSwitch').textContent='○';
$('specJump').onclick=()=>$('gearLab').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});

/* 3D modeling utilities. Rod and reel are separate scene components with a shared mounting origin. */
const M=(color,metal=0.1,rough=0.36)=>new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough});
function mesh(geo,mat,parent,pos=[0,0,0],rot=[0,0,0]){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);parent.add(m);return m}
function cylX(parent,x1,x2,r1,r2,mat,n=32){return mesh(new THREE.CylinderGeometry(r2,r1,Math.abs(x2-x1),n,1),mat,parent,[(x1+x2)/2,0,0],[0,0,-Math.PI/2]);}
function cylZ(parent,x,y,z,r,h,mat,n=48){return mesh(new THREE.CylinderGeometry(r,r,h,n),mat,parent,[x,y,z],[Math.PI/2,0,0]);}
function torus(parent,x,y,z,r,t,mat,axis='z'){return mesh(new THREE.TorusGeometry(r,t,10,48),mat,parent,[x,y,z],axis==='x'?[0,Math.PI/2,0]:[0,0,0]);}
function link(parent,a,b,r,mat){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),p=new THREE.Vector3(...a).add(new THREE.Vector3(...b)).multiplyScalar(.5);const m=mesh(new THREE.CylinderGeometry(r,r,v.length(),10),mat,parent,p.toArray());m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m}
const hash=s=>[...s].reduce((h,c)=>((h<<5)-h+c.charCodeAt(0))|0,0)>>>0;
function corkMap(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');
 ctx.fillStyle='#c4a174';ctx.fillRect(0,0,c.width,c.height);
 let seed=7181;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<22000;i++){const x=rnd()*512,y=rnd()*256,w=.3+rnd()*3,h=.4+rnd()*1.7;ctx.fillStyle=rnd()<.45?'rgba(68,41,24,'+(rnd()*.22)+')':'rgba(245,218,172,'+(rnd()*.3)+')';ctx.fillRect(x,y,w,h)}
 for(let i=0;i<75;i++){ctx.fillStyle='rgba(69,43,20,'+(.06+rnd()*.12)+')';ctx.beginPath();ctx.ellipse(rnd()*512,rnd()*256,1+rnd()*5,.4+rnd()*1.5,rnd()*Math.PI,0,Math.PI*2);ctx.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,2);return t;
}
const corkTexture=corkMap();
// Realistic visual proportions: translucent cork, tapered blanks, shaped grips,
// ported spool sides rather than a solid cylinder masquerading as a fly reel.
function geckoGrip(){const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#bf3e29';ctx.fillRect(0,0,256,256);let n=13;const rnd=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};for(let i=0;i<460;i++){ctx.fillStyle=['#e77526','#a31e22','#e7ba47','#411d23'][Math.floor(rnd()*4)];ctx.beginPath();ctx.ellipse(rnd()*256,rnd()*256,3+rnd()*9,2+rnd()*11,rnd()*Math.PI,0,6.283);ctx.fill()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.85})}
function carbonSeat(color){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,128,128);for(let x=0;x<16;x++)for(let y=0;y<16;y++){ctx.fillStyle=(x+y)%2?'#ffffff20':'#00000030';ctx.fillRect(x*8,y*8,7,7)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,metalness:.45,roughness:.31})}
const MOUNT_X=-4.95;
function rodDimensions(item,p=rodProfile(item)){
 const w=item.weights[0],hardware=hardwareLayout(item,MOUNT_X),{bottom,end}=hardware;
 const begin=MOUNT_X+(bottom-MOUNT_X)*.5,start=MOUNT_X+(end-MOUNT_X)*.5,tip=begin+(lengthInches(item.name)||108)/12*1.15;
 return {w,bottom,begin,start,tip,hardware};
}
function turnedX(parent,points,mat){const geo=new THREE.LatheGeometry(points.map(([x,r])=>new THREE.Vector2(r,x)),64);return mesh(geo,mat,parent,[0,0,0],[0,0,-Math.PI/2])}
function knob(parent,x,y,z,r,h,mat,trim,knurls=18){
 cylZ(parent,x,y,z,r,h,mat,48);
 cylZ(parent,x,y,z+h*.48,r*.88,.025,trim,48);
 for(let i=0;i<knurls;i++){const a=i*Math.PI*2/knurls;mesh(new THREE.BoxGeometry(r*.12,r*.15,h*.65),mat,parent,[x+Math.cos(a)*r*.99,y+Math.sin(a)*r*.99,z],[0,0,a]);}
}
function labelTexture(text,color='#ddd8cf'){
 const c=document.createElement('canvas');c.width=512;c.height=64;const ctx=c.getContext('2d');ctx.font='600 29px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text.toUpperCase().slice(0,31),256,33,485);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
// Material textures are procedural, not cropped product images.
function hardwareTexture(kind,color){
 const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,256,256);
 let seed=64281;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 if(kind==='composite'){
  for(let i=0;i<12000;i++){const r=rnd(),x=rnd()*256,y=rnd()*256;ctx.fillStyle=['#a58c69','#564936','#342e26','#d1bd97','#7c674d'][Math.floor(r*5)];ctx.globalAlpha=.30+rnd()*.60;ctx.beginPath();ctx.ellipse(x,y,.25+rnd()*2.5,.3+rnd()*1.8,rnd()*Math.PI,0,Math.PI*2);ctx.fill()}
 }else if(kind==='wood'){
  for(let i=0;i<230;i++){ctx.strokeStyle=i%3?'rgba(47,20,8,.18)':'rgba(245,188,120,.26)';ctx.lineWidth=.5+rnd()*1.5;const x=rnd()*256;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+22*rnd()-11,88,x-18*rnd(),176,x+6*rnd(),256);ctx.stroke()}
 }else{
  for(let i=0;i<1000;i++){ctx.fillStyle=rnd()>.5?'rgba(255,255,255,.055)':'rgba(0,0,0,.065)';ctx.fillRect(rnd()*256,rnd()*256,1+rnd()*8,.6)}
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const compositeTexture=hardwareTexture('composite','#77644e');
const brushedTexture=hardwareTexture('metal','#b6b6b6');
function radiusAt(points,x){if(x<=points[0][0])return points[0][1];for(let i=1;i<points.length;i++){const [b,r]=points[i],[a,q]=points[i-1];if(x<=b)return q+(r-q)*(x-a)/(b-a)}return points.at(-1)[1]}
function segmentProfile(points,lo,hi){return [[lo,radiusAt(points,lo)],...points.filter(([x])=>x>lo&&x<hi),[hi,radiusAt(points,hi)]]}
function gripShell(parent,pts,mat){turnedX(parent,[[pts[0][0],0],...pts,[pts.at(-1)[0],0]],mat)}
function machinedRing(parent,x,len,r,mat,style){
 const a=x-len/2,b=x+len/2,edge=Math.min(.011,len*.16);
 turnedX(parent,[[a,r*.85],[a+edge,r],[b-edge,r],[b,r*.84]],mat);
 if(style==='smooth')return;
 const geo=new THREE.CylinderGeometry(r*1.012,r*1.012,len*.72,80,style==='cross'?6:1,true);
 const pos=geo.attributes.position,rows=style==='cross'?6:1;
 for(let i=0;i<pos.count;i++){const j=Math.round((pos.getY(i)+len*.36)/(len*.72)*rows),a=Math.atan2(pos.getZ(i),pos.getX(i)),c=Math.round((a+Math.PI)*80/(2*Math.PI));const bump=style==='cross'?((c+j)%4===0||(c-j)%4===0):c%2===0;const rr=bump?r*1.025:r*.973;pos.setX(i,Math.cos(a)*rr);pos.setZ(i,Math.sin(a)*rr)}
 geo.computeVertexNormals();mesh(geo,mat,parent,[x,0,0],[0,0,-Math.PI/2]);
}
function makeLowerHandle(h,item,hw,materials,rad){
 const {cork,composite,rubber,gripMat,seat,ring,insert,trim,blank}=materials;
 const {rear,front,bottom,seatRadius:r,gripStart,gripEnd,buttLen,gripRadius}=hw,L=hw.seatLen;
 // The rounded fighting butt is a continuous turned profile, with the end
 // material following its contour rather than a cylinder stuck on the tip.
 if(buttLen>0){
  const pts=buttContours[hw.buttShape].map(([x,q])=>[bottom+buttLen*x,q*gripRadius*hw.buttRadius]);
  const stop=bottom+buttLen*hw.capFraction,capMat=hw.cap==='composite'?composite:hw.cap==='camo'?gripMat:rubber;
  if(hw.capFraction>=1)gripShell(h,pts,capMat);else{gripShell(h,segmentProfile(pts,bottom,stop),capMat);gripShell(h,segmentProfile(pts,stop,rear),cork)}
  turnedX(h,[[rear-.014,r*.93],[rear,r*1.02],[rear+.019,r*1.02]],seat);
 }else{
  gripShell(h,[[bottom,r*.78],[bottom+.008,r*1.02],[rear,r*1.02]],ring);
 }
 const threadStart=rear+.035,threadEnd=rear+L*.43;
 const insertStart=hw.locks==='front'?rear+.02:rear+L*.13,insertEnd=front-.055;
 gripShell(h,[[rear,r*.87],[rear+.024,r],[front-.036,r],[front,r*.91]],seat);
 gripShell(h,[[insertStart,r*.98],[insertStart+.025,r*1.018],[insertEnd-.015,r*1.018],[insertEnd,r*.96]],insert);
 if(hw.skeleton){
  for(let k=0;k<3;k++){const a=k*Math.PI*2/3+.65,y=Math.cos(a)*r*1.015,z=Math.sin(a)*r*1.015;mesh(new RoundedBoxGeometry((insertEnd-insertStart)*.91,.028,.026,2,.007),seat,h,[(insertStart+insertEnd)/2,y,z],[a,0,0]);}
 }
 if(hw.locks==='rear'){
  const n=10,points=Array.from({length:161},(_,i)=>{const t=i/160,a=t*2*Math.PI*n;return new THREE.Vector3(threadStart+t*(threadEnd-threadStart),r*1.025*Math.cos(a),r*1.025*Math.sin(a))});
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),160,.0032,5,false),seat,h);
 }
 const ringWidth=L*(hw.ringCount===1?.13:.11);
 for(let i=0;i<hw.ringCount;i++){
  const x=hw.locks==='front'?front-L*(.14+i*.135):rear+L*(.19+i*.145);
  machinedRing(h,x,ringWidth,r*1.145,ring,hw.ringType);
  if(hw.accent)cylX(h,x+ringWidth*.38,x+ringWidth*.49,r*1.124,r*1.124,M(hw.accent,.68,.34),48);
 }
 // A separate fixed hood with a machined lip meets the cork at the grip.
 if(hw.locks==='rear')turnedX(h,[[front-.12,r*.95],[front-.088,r*1.12],[front-.027,r*1.12],[front,r*1.04]],ring);
 const gp=hw.gripContour.map((q,i)=>[gripStart+(gripEnd-gripStart)*i/(hw.gripContour.length-1),q*gripRadius]);
 const curve=new THREE.CatmullRomCurve3(gp.map(([x,q])=>new THREE.Vector3(x,q,0)),false,'centripetal');
 const samples=curve.getPoints(80).map(v=>[v.x,v.y]);
 const collarLen=hw.gripCollar==='composite'?.047:hw.gripCollar==='dark'?.026:0;
 if(collarLen){gripShell(h,segmentProfile(samples,gripStart,gripStart+collarLen),hw.gripCollar==='composite'?composite:rubber);gripShell(h,segmentProfile(samples,gripStart+collarLen,gripEnd),gripMat)}else gripShell(h,samples,gripMat);
 // Cork ring seams are faint and follow the measured curve.
 if(hw.gripMaterial!=='camo'){
  const seam=M(hw.gripMaterial==='composite'?'#79634c':'#9e8567',0,.96);
  for(let x=gripStart+.13;x<gripEnd-.10;x+=.12)torus(h,x,0,0,radiusAt(samples,x),.00065,seam,'x');
 }
 turnedX(h,[[gripEnd,samples.at(-1)[1]],[gripEnd+.022,samples.at(-1)[1]*.83],[hw.end,rad]],seat);
}
function makeRod(item){
 const g=new THREE.Group(),h=new THREE.Group(),p=rodProfile(item),{w,begin,start,tip,hardware:hw}=rodDimensions(item,p); h.position.x=MOUNT_X*.5; h.scale.set(.50,.29+(w-3)*.011,.29+(w-3)*.011);g.add(h);
 const blank=M(p.blank,p.glass?.16:.43,p.natural?.48:p.finish),wrap=M(p.wrap,.22,.28),metal=M('#b5c1c3',.8,.22),dark=M('#25292b',.13,.45),trim=M(p.trim,.66,.29);
 const seat=M(hw.seatColor,.72,.37),ring=M(hw.ringColor,.68,.42),rubber=M('#35342f',.02,.92);
 seat.bumpMap=brushedTexture;seat.bumpScale=.0013;
 const cork=new THREE.MeshStandardMaterial({color:'#b9a58c',map:corkTexture,bumpMap:corkTexture,bumpScale:.012,roughness:.94,metalness:0});
 const composite=new THREE.MeshStandardMaterial({color:'#af9b82',map:compositeTexture,bumpMap:compositeTexture,bumpScale:.012,roughness:.94,metalness:0});
 const gripMat=hw.gripMaterial==='camo'?geckoGrip():hw.gripMaterial==='composite'?composite:cork;
 const insert=hw.insert==='wood'?new THREE.MeshStandardMaterial({map:hardwareTexture('wood',hw.insertColor),roughness:.37,metalness:.05}):hw.insert==='carbon'?carbonSeat(hw.insertColor):hw.insert==='cork'?cork:seat;
 const rad=.043+(w-3)*.0054;
 makeLowerHandle(h,item,hw,{cork,composite,rubber,gripMat,seat,ring,insert,trim,blank},rad);
 const radius=x=>Math.max(.003,rad*.37*Math.pow(Math.max(0,(tip-x)/(tip-start)),.69));
 const pc=rodFacts(item).pieces||4;
 // continuous smooth taper, with only the actual number of ferrules.
 const blankPts=Array.from({length:95},(_,i)=>{const x=start+(tip-start)*i/94;return[x,radius(x)]});turnedX(g,blankPts,blank);
 for(let k=1;k<pc;k++){const x=begin+(tip-begin)*k/pc;if(x>start+.2){cylX(g,x-.07,x+.07,radius(x)+.002,radius(x)+.0015,wrap);torus(g,x-.072,0,0,radius(x)+.002,.001,trim,'x');torus(g,x+.072,0,0,radius(x)+.0015,.001,trim,'x');mesh(new THREE.SphereGeometry(.003,8,6),trim,g,[x+.085,0,radius(x)+.001])}}
 const distances=[.13,.28,.42,.55,.66,.76,.85,.93,1.0];
 distances.forEach((f,i)=>{
  const x=start+(tip-start)*f,r=radius(x),gr=Math.max(.012,(.027+(w-3)*.0022)*Math.pow(1-f,.72)+.009),y=-(r+gr+.008);
  if(i<2){torus(g,x,y,0,gr,.004,metal,'x');torus(g,x,y,0,gr-.004,.002,dark,'x');link(g,[x-.055,-r,0],[x,y+gr*.78,.006],.004,metal);link(g,[x+.043,-r,0],[x,y+gr*.8,-.006],.004,metal)}
  else if(i===distances.length-1){torus(g,x,y,0,gr,.0027,metal,'x');link(g,[x-.035,-r,0],[x,y+gr,0],.003,metal);cylX(g,x-.035,x-.005,r+.002,r+.001,wrap,20)}
  else{const wire=new THREE.CatmullRomCurve3([new THREE.Vector3(x-.04,-r,0),new THREE.Vector3(x-.01,y,-gr*.72),new THREE.Vector3(x+.006,y-gr*.65,0),new THREE.Vector3(x+.016,y,gr*.72),new THREE.Vector3(x+.04,-r,0)]);mesh(new THREE.TubeGeometry(wire,24,.003,8,false),metal,g)}
  for(const sign of (i===distances.length-1?[-1]:[-1,1])){const a=x+sign*.045;cylX(g,a-.014,a+.014,radius(a)+.002,radius(a)+.002,wrap,20)}
 });
 cylX(g,start,start+.075,rad*.37+.003,rad*.37+.002,wrap);torus(g,start+.078,0,0,rad*.37+.003,.001,trim,'x');
 // Subtle series text on the exposed blank, not manufacturer artwork.
 let title=p.label.split(' · ')[0]+'  '+w+'WT '+rodFacts(item).length;const decal=new THREE.MeshBasicMaterial({map:labelTexture(title),transparent:true,depthWrite:false});
 mesh(new THREE.PlaneGeometry(.52,.028),decal,g,[start+.33,.002,rad*.37+.001]);
 return g;
}
function extrudeShape(parent,s,depth,mat,z=0,bevel=.006){
 return mesh(new THREE.ExtrudeGeometry(s,{depth,steps:1,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel*.72,bevelSegments:2,curveSegments:48}),mat,parent,[0,0,z-depth/2]);
}
function circlePath(x,y,r){const p=new THREE.Path();p.absarc(x,y,r,0,Math.PI*2,true);return p}
function annulus(parent,r,inner,depth,mat,z=0){const s=new THREE.Shape();s.absarc(0,0,r,0,Math.PI*2,false);s.holes.push(circlePath(0,0,inner));return extrudeShape(parent,s,depth,mat,z)}
function polar(r,a){return new THREE.Vector2(r*Math.cos(a),r*Math.sin(a))}
// All spool faces are now actual centered solid meshes. Photographs remain
// separate references: no photo pixel is projected onto the reel surface.
const PI=Math.PI, TAU=2*PI;
const faceSpec=(n,opts={})=>({n,hub:.25,inner:.74,spoke:.11,sweep:.04,ports:0,outer:.93,phase:PI/2,...opts});
function reelFaces(key,p){
 const sp=(n,o={})=>faceSpec(n,o), ladder=(n,o={})=>sp(n,{inner:.73,ports:n*4,spoke:.087,sweep:.08,...o});
 const lamsonBack=(hub=.33)=>ladder(6,{hub,spoke:.065,broad:true,sweep:.02,ports:18,phase:PI/2,relief:.034});
 if(key.startsWith('liquid')&&!key.includes('max'))return [ladder(5,{hub:.25,spoke:.079,sweep:.21,ports:20}),lamsonBack(.32)];
 if(key.startsWith('speed'))return [ladder(5,{hub:.19,sweep:.14,spoke:.073,ports:20}),lamsonBack(.31)];
 if(key.startsWith('guru'))return [ladder(5,{hub:.22,spoke:.075,sweep:.09}),lamsonBack(.34)];
 if(key==='liquidmax')return [ladder(5,{hub:.23,ports:25,spoke:.115,sweep:.09}),lamsonBack(.34)];
 if(key==='litespeed')return [ladder(5,{hub:.18,spoke:.047,ports:25,sweep:.13}),ladder(5,{hub:.29,spoke:.075,ports:20,broad:true})];
 if(key==='centerfire')return [ladder(7,{hub:.21,inner:.69,spoke:.067,ports:21,sweep:.02}),ladder(7,{hub:.35,spoke:.13,ports:21,sweep:.04})];
 if(key.startsWith('ccf'))return [sp(14,{hub:.42,inner:.66,ports:14,spoke:.047,portStyle:'oval',sweep:.17}),sp(5,{hub:.34,inner:.60,ports:15,portStyle:'oval',spoke:.15,sweep:.11})];
 if(key==='xblack'||key==='xtitanium')return [sp(14,{hub:.39,inner:.64,ports:14,spoke:.055,sweep:.03}),sp(4,{hub:.35,inner:.90,spoke:.18,sweep:.11})];
 if(key.startsWith('gt'))return [sp(12,{hub:.34,inner:.70,ports:12,spoke:.07,sweep:.09}),sp(6,{hub:.40,inner:.70,ports:18,spoke:.14,sweep:.11})];
 if(key.startsWith('colorado'))return [sp(4,{hub:.21,inner:.91,spoke:.09,sweep:0,phase:PI/4,scallop:true}),sp(4,{hub:.25,inner:.91,spoke:.075,phase:PI/4,scallop:true})];
 if(key.startsWith('iconic'))return [sp(6,{hub:.35,inner:.63,ports:12,sweep:.17,spoke:.11}),sp(6,{hub:.28,inner:.64,ports:12,sweep:.16,spoke:.12})];
 if(key.startsWith('animas'))return [sp(10,{hub:.27,inner:.69,ports:15,spoke:.075,sweep:.09}),sp(5,{hub:.32,inner:.66,ports:15,spoke:.14,sweep:.13})];
 if(key==='helios')return [sp(12,{hub:.29,inner:.61,ports:12,spoke:.069,sweep:.11}),sp(6,{hub:.39,inner:.66,ports:12,spoke:.10,sweep:.15})];
 if(key==='bvk')return [sp(3,{hub:.28,inner:.67,ports:22,portStyle:'round',spoke:.18,sweep:.18}),sp(3,{hub:.36,inner:.68,ports:19,portStyle:'round',spoke:.17,sweep:.17})];
 if(key==='behemoth')return [sp(14,{hub:.15,inner:.91,spoke:.043,sweep:.015,relief:.05}),sp(14,{hub:.23,inner:.91,spoke:.05,solidTop:true,relief:.05})];
 if(key.startsWith('grande'))return [sp(12,{hub:.30,inner:.91,spoke:.055,sweep:0,relief:.045}),sp(12,{hub:.32,inner:.91,spoke:.055,solidTop:true,relief:.06})];
 if(key==='rove')return [sp(12,{hub:.31,inner:.68,ports:12,spoke:.07,sweep:.08}),sp(10,{hub:.34,inner:.91,spoke:.07,solidTop:true,relief:.05})];
 if(key==='fortune')return [sp(3,{hub:.24,inner:.91,spoke:.13,sweep:.02,phase:PI/2}),sp(6,{hub:.34,inner:.91,spoke:.11,sweep:.01})];
 if(key==='tibor')return [sp(5,{hub:.32,inner:.60,ports:19,portStyle:'round',spoke:.11,sweep:.04}),sp(12,{hub:.36,inner:.69,ports:16,portStyle:'round',spoke:.08,solidTop:true})];
 if(key==='bravo')return [sp(8,{hub:.28,inner:.65,ports:16,spoke:.07,sweep:.015}),sp(6,{hub:.33,inner:.73,ports:12,spoke:.13,sweep:.12})];
 if(key==='ntr')return [sp(3,{hub:.32,inner:.66,ports:10,spoke:.14,sweep:.035}),sp(5,{hub:.32,inner:.91,spoke:.11,sweep:.08})];
 return [sp(Math.min(p.n,12),{hub:.30,inner:.68,ports:Math.min(p.n*2,24),spoke:.09,sweep:.08}),sp(p.backN||6,{hub:.33,inner:.91,spoke:.10,sweep:.04})];
}
function roundHole(shape,pts,round=.18){
 const path=new THREE.Path();
 for(let i=0;i<pts.length;i++){
  const prev=pts[(i+pts.length-1)%pts.length],v=pts[i],next=pts[(i+1)%pts.length];
  const a=v.clone().lerp(prev,round),b=v.clone().lerp(next,round);
  if(!i)path.moveTo(a.x,a.y);else path.lineTo(a.x,a.y);
  path.quadraticCurveTo(v.x,v.y,b.x,b.y);
 }
 path.closePath();shape.holes.push(path);
}
function radialOpening(shape,ri,ro,a,b,ia,ib,scallop=false){
 const pts=[];
 for(let i=0;i<=8;i++){const t=i/8;let r=ro;if(scallop)r-=ro*.14*Math.pow(Math.sin(t*PI*2),8);pts.push(polar(r,a+(b-a)*t));}
 for(let i=0;i<=6;i++)pts.push(polar(ri,ib+(ia-ib)*i/6));
 roundHole(shape,pts,.28);
}
function isTop(a){return Math.sin(a)>.12}
// Profiled lathe rings: rounded lip, engraved/chamfered shoulders and
// stepped backside. The surface stays concentric from every camera angle.
function latheZ(parent,profile,mat,x=0,y=0,z=0){
 const ordered=profile.slice();let area=0;for(let i=0;i<ordered.length;i++){const a=ordered[i],b=ordered[(i+1)%ordered.length];area+=a[0]*b[1]-b[0]*a[1];}if(area<0)ordered.reverse();
 const pts=ordered.map(([r,h])=>new THREE.Vector2(r,h));
 return mesh(new THREE.LatheGeometry(pts,72),mat,parent,[x,y,z],[PI/2,0,0]);
}
function machinedRim(parent,R,z,side,mat,edge){
 // Because the lathe axis is rotated +90°, local h is world +z.
 const q=(r,h)=>[r*R,side*h*R];
 const profile=[q(.894,-.032),q(.925,-.052),q(.974,-.05),q(.995,-.026),q(1,.005),q(.991,.029),q(.976,.044),q(.942,.045),q(.918,.026),q(.894,.008),q(.894,-.032)];
 latheZ(parent,profile,mat,0,0,z);
 torus(parent,0,0,z+side*.040*R,R*.959,R*.005,edge);
 torus(parent,0,0,z-side*.026*R,R*.994,R*.0045,edge);
}
// Smoothly rounded openings, physically bevelled walls and three-dimensional
// dished ribs. Main ribs and perimeter ports are independently dimensioned.
function sculptedFace(parent,R,z,side,mat,edge,spec){
 const s=new THREE.Shape();s.moveTo(R*.961,0);for(let i=1;i<96;i++){const a=i*TAU/96;s.lineTo(R*.961*Math.cos(a),R*.961*Math.sin(a));}s.closePath();
 const step=TAU/spec.n;
 for(let i=0;i<spec.n;i++){
  const a=spec.phase+i*step,b=a+step;
  if(spec.solidTop&&isTop((a+b)/2))continue;
  const wide=a=>spec.broad&&Math.abs(Math.sin(a))>.91;
  const ga=spec.spoke*(wide(a)?2.15:1),gb=spec.spoke*(wide(b)?2.15:1);
  // Widen the web close to its central hub rather than making a flat star.
  const ia=ga*1.24,ib=gb*1.24;
  if(step<=ga+gb+.04||step<=ia+ib+.04)continue;
  radialOpening(s,R*spec.hub,R*spec.inner,a+ga,b-gb,a+ia+spec.sweep,b-ib+spec.sweep,spec.scallop);
 }
 if(spec.ports){
  const stepP=TAU/spec.ports,ri=spec.inner+.035,ro=.917;
  for(let i=0;i<spec.ports;i++){
   const a=spec.phase+stepP*(i+.5);
   if(spec.solidTop&&isTop(a))continue;
   if(spec.broad&&Math.abs(Math.sin(a))>.97)continue;
   if(spec.portStyle==='round'||spec.portStyle==='oval'){
    const cr=(ri+ro)/2,rad=(ro-ri)*.46,tan=Math.min(rad*(spec.portStyle==='oval'?1.3:1),cr*stepP*.32);
    const pts=[];for(let j=0;j<24;j++){const t=j*TAU/24,rr=R*(cr+rad*Math.cos(t)),tt=R*tan*Math.sin(t);pts.push(new THREE.Vector2(Math.cos(a)*rr-Math.sin(a)*tt,Math.sin(a)*rr+Math.cos(a)*tt))}
    roundHole(s,pts,.15);
   }else{
    radialOpening(s,R*ri,R*ro,a-stepP*.32,a+stepP*.32,a-stepP*.34+.018,a+stepP*.34+.018);
   }
  }
 }
 const thick=R*.048,bevel=R*.011;
 const geo=new THREE.ExtrudeGeometry(s,{depth:thick,steps:1,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel*.62,bevelSegments:2,curveSegments:4});
 geo.translate(0,0,-thick/2);
 const v=geo.attributes.position,norm=geo.attributes.normal;
 for(let i=0;i<v.count;i++){
  const rho=Math.min(1,Math.hypot(v.getX(i),v.getY(i))/R);
  const swell=(spec.relief||.025)*R;
  // slightly recessed intermediate web; raised center and perimeter.
  const curve=-swell*Math.sin(PI*Math.min(1,Math.max(0,(rho-spec.hub)/(1-spec.hub))));
  // Transform the original bevel normals by the analytic radial slope.
  // This keeps the milled web continuous and avoids triangulation faceting.
  const slope=rho>spec.hub&&rho<1?-swell*PI*Math.cos(PI*(rho-spec.hub)/(1-spec.hub))/((1-spec.hub)*R):0;
  if(rho>1e-6){
   const nz=norm.getZ(i),nx=norm.getX(i)-nz*side*slope*v.getX(i)/(rho*R),ny=norm.getY(i)-nz*side*slope*v.getY(i)/(rho*R),len=Math.hypot(nx,ny,nz)||1;
   norm.setXYZ(i,nx/len,ny/len,nz/len);
  }
  v.setZ(i,v.getZ(i)+side*curve);
 }
 v.needsUpdate=true;norm.needsUpdate=true;
 mesh(geo,mat,parent,[0,0,z]);
 // The solid machined rim and stepped center collar seat into the web itself.
 machinedRim(parent,R,z,side,mat,edge);
 const h=spec.hub*R;
 latheZ(parent,[[h*.50,-side*.017],[h*.97,-side*.017],[h*1.025,side*.014],[h*.90,side*.047],[h*.72,side*.060],[h*.50,side*.035],[h*.50,-side*.017]],mat,0,0,z);
 torus(parent,0,0,z+side*.032,h*.87,R*.006,edge);
 return spec;
}
function taperedCap(parent,x,y,z,side,R,material,edge){
 const prof=[[0,-.02],[R*.83,-.02],[R,.003],[R*.95,.025],[R*.78,.040],[0,.040]].map(([r,h])=>[r,side*h]);
 latheZ(parent,prof,material,x,y,z);torus(parent,x,y,z+side*.023,R*.935,.003,edge);
}
function fastener(parent,x,y,z,r,mat,dark,side=1){
 cylZ(parent,x,y,z,r,.013,mat,24);
 mesh(new THREE.BoxGeometry(r*1.2,r*.17,.003),dark,parent,[x,y,z+side*.008],[0,0,.55]);
}
function gripKnob(parent,x,y,z,side,r,length,mat,trim,dark){
 const h=length;
 latheZ(parent,[[r*.55,0],[r*.82,side*h*.13],[r*.91,side*h*.24],[r*.77,side*h*.64],[r*.95,side*h*.91],[r*.83,side*h],[0,side*h],[0,0]],mat,x,y,z);
 torus(parent,x,y,z+side*h*.94,r*.82,.003,trim);
 fastener(parent,x,y,z+side*(h+.006),r*.37,trim,dark,side);
}
function dragKnob(parent,z,R,mat,trim,black,side=-1,fluted=true){
 const length=R*.33;
 latheZ(parent,[[R*.74,0],[R*.92,side*length*.14],[R,side*length*.35],[R*.96,side*length*.86],[R*.87,side*length],[0,side*length],[0,0]],mat,0,0,z);
 if(fluted){for(let j=0;j<20;j++){let a=j*TAU/20;mesh(new RoundedBoxGeometry(R*.11,R*.15,length*.60,2,R*.035),mat,parent,[Math.cos(a)*R*.96,Math.sin(a)*R*.96,z+side*length*.57],[0,0,a]);}}
 torus(parent,0,0,z+side*length*.92,R*.86,R*.035,trim);
 taperedCap(parent,0,0,z+side*length,side,R*.55,black,trim);
}
function makeReel(item){
 const outer=new THREE.Group(),g=new THREE.Group(),w=item.weights.reduce((a,b)=>a+b,0)/item.weights.length,p=reelProfile(item),key=referenceKey(item);
 g.position.x=MOUNT_X*.65;g.scale.setScalar(.35);outer.add(g);
 const R=(.385+w*.024)*p.radius,depth=(.205+w*.016)*p.width,baseY=-.15-R-.10;
 const base=new THREE.Color(p.base);
 const frame=M(base,.78,.32),spool=M(base.clone().multiplyScalar(.92),.79,.30),edge=M(base.clone().lerp(new THREE.Color('#d5dbdb'),.085),.89,.24),shadowMetal=M(base.clone().multiplyScalar(.65),.71,.39);
 const accent=M(p.accent||p.base,.78,.27),black=M('#202325',.25,.4),rubber=M('#222527',.09,.56),hardware=M('#a4abae',.83,.29);
 const [frontSpec,rearSpec]=reelFaces(key,p);
 // Shared mounting axis. Sculpt the foot, flared pedestal and neck.
 mesh(new RoundedBoxGeometry(.64,.058,.185,3,.019),frame,g,[MOUNT_X,-.118,0]);
 for(const sign of [-1,1])mesh(new RoundedBoxGeometry(.235,.045,.183,3,.018),frame,g,[MOUNT_X+sign*.24,-.101,0],[0,0,sign*.09]);
 mesh(new RoundedBoxGeometry(.24,.225,.157,4,.039),frame,g,[MOUNT_X,-.242,0]);
 mesh(new RoundedBoxGeometry(.31,.089,.205,4,.032),frame,g,[MOUNT_X,-.32,0]);
 const body=new THREE.Group(),rotating=new THREE.Group();rotating.name='spool';body.position.set(MOUNT_X,baseY,0);g.add(body);body.add(rotating);
 const frontZ=depth*.51,rearZ=-depth*.51;
 // Independent spool and fixed rear frame, each with their own 3D spoke pattern.
 sculptedFace(rotating,R*.985,frontZ,1,spool,edge,frontSpec);
 sculptedFace(body,R,rearZ,-1,frame,edge,rearSpec);
 // An empty large-arbor spool is shown: the price is for rod + reel, no fly line.
 const ar=R*p.arbor;
 const drum=[[ar*.81,-depth*.45],[ar*.95,-depth*.45],[ar,-depth*.35],[ar,depth*.36],[ar*.95,depth*.46],[ar*.81,depth*.46],[ar*.81,-depth*.45]];
 latheZ(rotating,drum,spool);
 for(const side of [-1,1]){
  torus(rotating,0,0,side*depth*.36,ar*.995,R*.007,edge);
  torus(rotating,0,0,side*depth*.43,ar*.96,R*.011,shadowMetal);
 }
 // Central bearings, axle and stepped drag cartridge; the volume is visible through the ports.
 const hr=R*Math.min(frontSpec.hub,rearSpec.hub);
 cylZ(body,0,0,0,hr*.66,depth*.96,shadowMetal);
 cylZ(rotating,0,0,frontZ+.032,hr*.86,.048,accent);
 const lamson=/^(liquid|speed|guru|litespeed|centerfire)/.test(key);
 const red=/^(liquidglacier|liquidsmoke|ccf|gt|xblack|xtitanium)/.test(key);
 const central=red&&key.startsWith('liquid')?M('#d64527',.73,.25):accent;
 const largerHub=/^(ccf|gt|xblack|xtitanium|ntr)/.test(key);
 if(largerHub){
  taperedCap(rotating,0,0,frontZ+.038,1,R*frontSpec.hub*.91,accent,edge);
  torus(rotating,0,0,frontZ+.068,R*frontSpec.hub*.69,R*.008,edge);
  fastener(rotating,0,0,frontZ+.088,R*.052,hardware,black);
 }else{
  taperedCap(rotating,0,0,frontZ+.035,1,hr*.70,key.startsWith('liquid')&&!key.includes('max')?frame:lamson?central:accent,edge);
  fastener(rotating,0,0,frontZ+.079,hr*.17,hardware,black);
 }
 // The rear drag is genuinely raised, with a machined collar and a knurled
 // knob for saltwater reels (flatter click-pawl cap on Colorado).
 const rearHub=R*rearSpec.hub;
 latheZ(body,[[rearHub*.56,.015],[rearHub*1.03,.015],[rearHub*1.03,-.007],[rearHub*.9,-.032],[rearHub*.56,-.041],[rearHub*.56,.015]],frame,0,0,rearZ);
 let capColor=lamson?shadowMetal:accent;
 if(key.startsWith('liquid')&&!key.includes('max'))capColor=frame;
 if(key.startsWith('speed'))capColor=black;
 if(key.startsWith('colorado')){taperedCap(body,0,0,rearZ-.024,-1,rearHub*.81,accent,edge);}
 else{
  dragKnob(body,rearZ-.040,rearHub*.79,capColor,edge,lamson?central:black,-1,!lamson||key.startsWith('guru'));
  // Large sculpted finger grooves and center cap on the distinctive Lamson drag.
  if(lamson){
   for(let j=0;j<5;j++){const a=j*TAU/5+PI/2;mesh(new RoundedBoxGeometry(rearHub*.20,rearHub*.46,rearHub*.12,3,rearHub*.045),capColor,body,[Math.cos(a)*rearHub*.56,Math.sin(a)*rearHub*.56,rearZ-.082],[0,0,a-PI/2]);}
   taperedCap(body,0,0,rearZ-.095,-1,rearHub*.27,central,hardware);
  }
 }
 // Handle and balanced opposite weight are physical turned parts. Remain
 // anchored to the spool flange and not to the image coordinates.
 const refAngle=handles[key]?Math.atan2(handles[key][1],handles[key][0]):frontSpec.phase;
 const a=frontSpec.phase+Math.round((refAngle-frontSpec.phase)/(TAU/frontSpec.n))*(TAU/frontSpec.n);
 const cr=R*.83,hx=Math.cos(a)*cr,hy=Math.sin(a)*cr,knobR=R*.092;
 // small solid boss ties the crank to the web even when the adjacent port is open.
 cylZ(rotating,hx,hy,frontZ+.015,knobR*1.26,.044,spool,32);
 taperedCap(rotating,hx,hy,frontZ+.041,1,knobR*.9,hardware,edge);
 cylZ(rotating,hx,hy,frontZ+.08,knobR*.59,.085,hardware,24);
 gripKnob(rotating,hx,hy,frontZ+.102,1,knobR,R*.22,key.startsWith('colorado')?M('#86613e',.12,.47):rubber,hardware,black);
 cylZ(rotating,-hx,-hy,frontZ+.021,knobR*.81,.035,spool,32);
 taperedCap(rotating,-hx,-hy,frontZ+.042,1,knobR*.7,hardware,edge);
 fastener(rotating,-hx,-hy,frontZ+.078,knobR*.28,hardware,black);
 // Curved continuous frame bridges, milled into the rim rather than floating
 // boxes. Closed/caged reels have additional bridges. Real sidewall bevels.
 const bridges=p.cage?[PI/2,0,PI,3*PI/2]:[PI/2,PI*1.24,PI*1.76];
 for(const a of bridges){
  const s=new THREE.Shape(),span=key.startsWith('colorado')?.10:.17,ri=R*.90,ro=R*.994;
  s.moveTo(ro*Math.cos(a-span),ro*Math.sin(a-span));s.absarc(0,0,ro,a-span,a+span,false);
  s.lineTo(ri*Math.cos(a+span),ri*Math.sin(a+span));s.absarc(0,0,ri,a+span,a-span,true);s.closePath();
  extrudeShape(body,s,depth*.97,frame,0,R*.010);
 }
 return outer;
}
function disposeGroup(g){g.traverse(o=>{if(o.isMesh){o.geometry.dispose();const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>m.dispose())}})}
function createPreview(){
 const mount=$('canvasMount'),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(37,1,.1,100);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.90;mount.appendChild(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','Drag to orbit assembled fly fishing rod and reel');
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.06);scene.environment=env.texture;scene.environmentIntensity=.92;room.dispose();pmrem.dispose();
 const hemi=new THREE.HemisphereLight('#ffffff','#5f8281',1.5);scene.add(hemi);
 function light(color,power,pos){const l=new THREE.DirectionalLight(color,power);l.position.set(...pos);scene.add(l)}
 light('#fff5e7',2.2,[-3,6,7]);light('#d0f4ff',1.7,[5,3,-4]);light('#ffffff',1.0,[-5,-2,4]);
 const root=new THREE.Group();root.rotation.z=.13;scene.add(root);
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;const ctx=canvas.getContext('2d');const gr=ctx.createRadialGradient(128,32,1,128,32,120);gr.addColorStop(0,'rgba(39,74,74,.18)');gr.addColorStop(.45,'rgba(39,74,74,.11)');gr.addColorStop(1,'rgba(39,74,74,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,256,64);
 const shadowTex=new THREE.CanvasTexture(canvas),shadowMat=new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
 const shadow=mesh(new THREE.PlaneGeometry(12.5,2.1),shadowMat,scene,[0,-2.0,0],[-Math.PI/2,0,0]);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.11;controls.rotateSpeed=.55;controls.zoomSpeed=.9;controls.panSpeed=.64;controls.minDistance=.28;controls.maxDistance=50;controls.maxPolarAngle=Math.PI*.92;controls.minPolarAngle=.10;
 const slots={rod:{},reel:{}};let camTween=null,viewMode='detail',scrub=0,dirty=true,tourStart=null,zoom=1;
 const equal=new THREE.Vector3(0,0,0),one=new THREE.Vector3(1,1,1);
 const smooth=t=>t*t*(3-2*t),clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const viewFractions={detail:0,guides:.44,tip:1};
 function pose(mode,f=0,az=.20,elevation=.10,scale=1){
  const d=rodDimensions(items.get(state.rod)),a=camera.aspect||1,base=2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),full=mode==='full';
  let target,dist;
  if(full){target=new THREE.Vector3((d.begin+d.tip)/2,-.10,0);dist=Math.max(5.8,(d.tip-d.begin+1.45)/(base*a));}
  else if(f<.05){const span=d.start-d.begin;target=new THREE.Vector3((d.begin+d.start)/2,-.225,0);dist=Math.max(1.65,(span+.38)/(base*a));}
  else{const x=d.start+(d.tip-d.start)*clamp(f);target=new THREE.Vector3(x,-.018,0);dist=Math.max(.76,(1.25-.60*f)/(base*a));}
  target.applyEuler(root.rotation);dist*=scale*zoom;
  const offset=new THREE.Vector3(Math.sin(az)*Math.cos(elevation),Math.sin(elevation),Math.cos(az)*Math.cos(elevation)).multiplyScalar(dist);
  return {target,pos:target.clone().add(offset)};
 }
 function syncControls(){
  for(const [mode,id] of Object.entries({full:'viewFull',detail:'viewDetail',guides:'viewGuides',tip:'viewTip'})){
   $(id).classList.toggle('active',mode===viewMode);$(id).setAttribute('aria-pressed',String(mode===viewMode));
  }
  $('rodScrub').value=Math.round(scrub*100);
  $('inspectionLabel').textContent=viewMode==='full'?'Full-length overview':viewMode==='detail'?'Grip, reel seat & spool':viewMode==='guides'?'Blank, guides & ferrules':viewMode==='tip'?'Tip & final guides':'Inspecting '+Math.round(scrub*100)+'% along rod';
 }
 function stopTour(){tourStart=null;$('viewSpin').classList.remove('active');$('viewSpin').setAttribute('aria-pressed','false');$('viewSpin').textContent='▷ Auto tour';}
 function move(p,snap=false){
  dirty=true;
  if(snap||reduce){camTween=null;camera.position.copy(p.pos);controls.target.copy(p.target);controls.update();}
  else camTween={at:performance.now(),fromPos:camera.position.clone(),fromTarget:controls.target.clone(),...p};
 }
 function setView(mode,snap=false,f=null){
  stopTour();viewMode=mode;scrub=f??viewFractions[mode]??0;zoom=1;syncControls();move(pose(mode,scrub,mode==='full'?.018:.18,.08),snap);
 }
 function resize(){const width=mount.clientWidth,height=mount.clientHeight;if(width&&height){camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);if(tourStart===null)move(pose(viewMode,scrub,viewMode==='full'?.018:.18,.08),true)}}
 new ResizeObserver(resize).observe(mount);resize();setView('detail',true);
 controls.addEventListener('start',()=>{camTween=null;stopTour()});controls.addEventListener('change',()=>{dirty=true});
 function tour(now){
  const t=(now-tourStart)/1000;
  const keys=[
   [0,'full',0,.018,.08,1],[1.15,'full',0,.018,.08,1],
   [3.0,'detail',0,.18,.09,1],[4.8,'detail',0,.86,.13,1],
   [6.2,'detail',0,-.18,.10,1],[7.2,'scrub',.12,.12,.09,1],
   [10.3,'scrub',.77,.08,.07,1],[12,'tip',1,.22,.09,1],
   [13.3,'tip',1,-.20,.09,1],[15,'full',0,.018,.08,1]
  ];
  if(t>=15){setView('full',true);return;}
  let k=0;while(k<keys.length-2&&t>=keys[k+1][0])k++;
  const [t0,m0,f0,a0,e0,z0]=keys[k],[t1,m1,f1,a1,e1,z1]=keys[k+1],v=smooth(clamp((t-t0)/(t1-t0)));
  const p0=pose(m0,f0,a0,e0,z0),p1=pose(m1,f1,a1,e1,z1);
  camera.position.lerpVectors(p0.pos,p1.pos,v);controls.target.lerpVectors(p0.target,p1.target,v);
  viewMode=v<.5?m0:m1;scrub=THREE.MathUtils.lerp(f0,f1,v);syncControls();dirty=true;
 }
 // Each component owns one mounted group. During a swap the outgoing
 // part is physically removed before we create/attach the incoming part.
 // Rapid clicks replace the pending part rather than stacking animations.
 function createPart(kind,item){return kind==='rod'?makeRod(item):makeReel(item)}
 function slide(kind,side){return kind==='rod'?new THREE.Vector3(side*.68,.13,side*.14):new THREE.Vector3(0,-.34,side*.12)}
 function captureMaterials(group){
  const materials=new Map();
  group.traverse(o=>{if(o.isMesh){for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(!materials.has(m))materials.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});}})
  return materials;
 }
 function alpha(slot,opacity){
  slot.opacity=opacity;
  for(const [mat,base] of slot.materials){
   const transparent=base.transparent||opacity<.999;
   if(mat.transparent!==transparent){mat.transparent=transparent;mat.needsUpdate=true;}
   mat.opacity=base.opacity*opacity;mat.depthWrite=base.depthWrite&&opacity>=.999;
  }
 }
 function detach(slot){
  if(slot.group){root.remove(slot.group);disposeGroup(slot.group);}
  slot.group=null;slot.materials=null;
 }
 function attach(kind,item,animate){
  const slot=slots[kind],group=createPart(kind,item);
  slot.group=group;slot.item=item;slot.materials=captureMaterials(group);root.add(group);
  if(animate){
   slot.phase='enter';slot.at=performance.now();slot.duration=285;slot.from=slide(kind,1);slot.to=equal.clone();
   group.position.copy(slot.from);alpha(slot,0);
  }else{group.position.copy(equal);slot.phase='idle';alpha(slot,1);}
  dirty=true;
 }
 function swap(kind,item,animate=true){
  const slot=slots[kind];dirty=true;
  if(kind==='rod'){stopTour();move(pose(viewMode,scrub,viewMode==='full'?.018:.18,.08),!animate);}
  if(!animate||reduce||!slot.group){detach(slot);slot.pending=null;attach(kind,item,false);return}
  slot.pending=item;
  if(slot.phase==='exit')return;
  slot.phase='exit';slot.at=performance.now();slot.duration=205;slot.from=slot.group.position.clone();slot.to=slide(kind,-1);slot.startOpacity=slot.opacity??1;
 }
 function tickSwaps(now){
  for(const kind of ['rod','reel']){
   const slot=slots[kind];if(!slot.group||slot.phase==='idle')continue;
   dirty=true;
   const t=THREE.MathUtils.clamp((now-slot.at)/slot.duration,0,1);
   if(slot.phase==='exit'){
    const eased=t*t*(3-2*t);slot.group.position.lerpVectors(slot.from,slot.to,eased);alpha(slot,slot.startOpacity*(1-eased));
    if(t>=1){
     const next=slot.pending;slot.pending=null;detach(slot);
     if(next)attach(kind,next,true);else slot.phase='idle';
    }
   }else if(slot.phase==='enter'){
    const eased=1-Math.pow(1-t,3);slot.group.position.lerpVectors(slot.from,slot.to,eased);alpha(slot,Math.min(1,t*1.5));
    if(t>=1){slot.group.position.copy(equal);alpha(slot,1);slot.phase='idle';}
   }
  }
 }
 function frame(now){requestAnimationFrame(frame);
  if(camTween){dirty=true;const t=clamp((now-camTween.at)/440),e=smooth(t);camera.position.lerpVectors(camTween.fromPos,camTween.pos,e);controls.target.lerpVectors(camTween.fromTarget,camTween.target,e);if(t===1)camTween=null}
  if(tourStart!==null)tour(now);
  tickSwaps(now);controls.update();if(dirty){renderer.render(scene,camera);dirty=false;}
 }
 requestAnimationFrame(frame);
 $('viewFull').onclick=()=>setView('full');$('viewDetail').onclick=()=>setView('detail');$('viewGuides').onclick=()=>setView('guides');$('viewTip').onclick=()=>setView('tip');
 $('viewReset').onclick=()=>setView(viewMode,false,scrub);
 $('rodScrub').oninput=e=>setView(Number(e.target.value)===0?'detail':'scrub',true,Number(e.target.value)/100);
 function zoomBy(f){stopTour();camTween=null;const offset=camera.position.clone().sub(controls.target),dist=clamp(offset.length()*f,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).add(offset.setLength(dist));controls.update();dirty=true;}
 $('zoomIn').onclick=()=>zoomBy(.78);$('zoomOut').onclick=()=>zoomBy(1.28);
 $('viewSpin').onclick=()=>{if(tourStart!==null){stopTour();return}if(reduce){setView(viewMode==='detail'?'guides':viewMode==='guides'?'tip':viewMode==='tip'?'full':'detail',true);return}setView('full',true);tourStart=performance.now();$('viewSpin').classList.add('active');$('viewSpin').setAttribute('aria-pressed','true');$('viewSpin').textContent='■ Stop tour';};
 return {swap,setView,refresh:()=>{dirty=true}};
}
try{preview=createPreview();preview.swap('rod',items.get(state.rod),false);preview.swap('reel',items.get(state.reel),false);}
catch(e){console.error('3D preview unavailable:',e);$('webglNotice').classList.remove('hidden');for(const id of ['viewFull','viewDetail','viewGuides','viewTip','viewReset','viewSpin','rodScrub','zoomIn','zoomOut'])$(id).disabled=true;}
renderAll();updateQuote().then(()=>{if(sharedOutfit?.error)$('copyStatus').textContent=sharedOutfit.error;else if(sharedOutfit)showOutfitCard(sharedOutfit.captured)});
