// Original parametric geometry informed by product family photographs/specifications.
// Dimensions not supplied by manufacturers are visual estimates, not CAD.
const r=(pattern,n,options={})=>({pattern,n,radius:1,width:1,arbor:.44,web:.14,base:'#33393b',accent:null,back:pattern,confidence:'family approximation',...options});
export function reelProfile(item){
 const s=item.name.toLowerCase();
 let p;
 if(s.includes('ccf-x2'))p=r('ported',16,{arbor:.47,width:1.07,base:'#252a2d',accent:'#bc222b',back:'swept',backN:6,url:'https://www.nautilusreels.com/products/ccf-x2-8-10',label:'CCF-X2 · oval porting and large hub',confidence:'reference-informed'});
 else if(s.includes('nautilus')&&s.includes('x-series'))p=r('cross',4,{arbor:.49,width:.85,web:.105,back:'cross',base:'#292d30',label:'X-Series · open cross frame',url:'https://www.nautilusreels.com/',confidence:'reference-informed'});
 else if(s.includes('nautilus')&&/gt[rsx]/.test(s))p=r('split',8,{radius:1.1,width:1.18,arbor:.48,accent:'#b5292b',back:'swept',backN:5,label:'GT family · big-game ported spool',url:'https://www.nautilusreels.com/'});
 else if(s.includes('guru'))p=r('swept',5,{width:.87,arbor:.48,web:.10,base:'#7a8587',accent:'#c15e27',back:'swept',label:'Guru S · narrow machined frame',url:'https://www.lamsonflyfishing.com/products/guru-s',confidence:'reference-informed'});
 else if(s.includes('speedster'))p=r('ladder',6,{radius:1.09,width:.82,arbor:.54,web:.09,base:'#42484b',accent:'#dc6b28',back:'spokes',backN:6,label:'Speedster · narrow skeletal architecture',url:'https://theflyfisher.com.au/products/lamsonspeedsters',confidence:'reference-informed'});
 else if(s.includes('litespeed'))p=r('swept',7,{radius:1.06,width:.88,arbor:.54,web:.075,base:'#25828c',accent:'#e9c367',back:'split',label:'Litespeed M · lightweight machined structure',url:'https://www.lamsonflyfishing.com/products/litespeed-m',confidence:'reference-informed'});
 else if(s.includes('liquid max'))p=r('split',6,{width:1.13,arbor:.48,base:'#377c84',back:'swept',label:'Liquid Max · saltwater large arbor',url:'https://www.lamsonflyfishing.com/'});
 else if(s.includes('liquid'))p=r('swept',5,{width:.98,arbor:.43,web:.19,base:'#474b4b',back:'swept',label:'Liquid · cast curved spokes',url:'https://www.lamsonflyfishing.com/'});
 else if(s.includes('centerfire'))p=r('split',6,{width:1.13,arbor:.49,web:.15,base:'#2d3337',back:'spokes',label:'Centerfire · broad saltwater frame',url:'https://www.lamsonflyfishing.com/'});
 else if(s.includes('behemoth'))p=r('v',16,{width:1.17,arbor:.38,web:.16,base:'#282c2e',back:'v',label:'Behemoth · deep interlocking V-spool',url:'https://farbank.com/products/redington-behemoth-reel',confidence:'reference-informed'});
 else if(s.includes('grande'))p=r('split',6,{radius:1.04,width:1.16,arbor:.39,web:.16,base:'#303638',back:'spokes',label:'Grande · oversized palming rim, deep spool',url:'https://farbank.com/products/redington-grande-789-reel',confidence:'reference-informed'});
 else if(s.includes('bvk'))p=r('ported',20,{radius:1.03,width:.9,arbor:.55,web:.115,base:'#8d9395',back:'swept',backN:5,label:'BVK SD · super-large arbor and circular ports',url:'https://tforods.com/bvk-sd-press-release/',confidence:'reference-informed'});
 else if(s.includes('ntr'))p=r('swept',5,{width:.94,arbor:.48,web:.17,base:'#303437',accent:'#b69b5e',back:'spokes',label:'NTR · large-arbor frame',url:'https://tforods.com/'});
 else if(s.includes('iconic'))p=r('swept',6,{width:1.06,arbor:.40,web:.19,base:'#747b80',back:'swept',label:'Iconic · six-fin window pattern',url:'https://hatchoutdoors.com/pages/iconic-reel-design-features',confidence:'reference-informed'});
 else if(s.includes('gulfstream'))p=r('classic',12,{radius:1.12,width:1.27,arbor:.32,base:'#b4b9b7',back:'classic',label:'Gulfstream · wide traditional porting',url:'https://www.tiborreels.com/'});
 else if(s.includes('rove'))p=r('classic',10,{radius:1.04,width:1.12,arbor:.36,base:'#26292b',back:'spokes',cage:true,label:'Rove · traditional ported design',url:'https://abelreels.com/'});
 else if(s.includes('colorado'))p=r('spokes',5,{radius:.94,width:.72,arbor:.37,web:.10,base:'#697853',back:'spokes',backN:3,label:'Colorado · lightweight click-pawl form',url:'https://www.rossreels.com/'});
 else if(s.includes('animas'))p=r('ladder',5,{width:.88,arbor:.46,base:'#414b43',back:'swept',label:'Animas · open ported spool',url:'https://www.rossreels.com/'});
 else if(s.includes('bravo'))p=r('split',6,{width:1.03,arbor:.43,web:.17,base:'#2a2d30',accent:'#a74327',back:'spokes',label:'Bravo · open large-arbor frame',url:'https://www.avidmax.com/echo-bravo-fly-reel/',confidence:'reference-informed'});
 else if(s.includes('fortuna'))p=r('ported',12,{radius:1.08,width:1.22,arbor:.42,base:'#92999e',back:'spokes',backN:6,label:'Fortuna Regent · big-game machined frame',url:'https://www.hardyfishing.com/'});
 else if(s.includes('helios'))p=r('classic',10,{width:1.0,arbor:.39,base:'#424a4d',back:'spokes',label:'Helios SX · circular porting',url:'https://okumafishingusa.com/'});
 else p=r('swept',6,{label:'Large-arbor family',confidence:'generic approximation'});
 // Explicit finish names take precedence over family defaults.
 if(/clear\/blue/.test(s)){p.base='#b6bfc3';p.accent='#167da5'}
 else if(/grey\/black|gray\/black/.test(s)){p.base='#777d81';p.accent='#171c20'}
 else if(/black\/silver/.test(s)){p.base='#292c2e';p.accent='#b4bdc1'}
 else if(/endless summer/.test(s)){p.base='#b07568';p.accent='#d6b784'}
 else if(/champagne|gold/.test(s))p.base='#c4aa77';
 else if(/marine|glacier|riviera|tidal|ultramarine|blue/.test(s))p.base=/glacier/.test(s)?'#9ab9c1':'#367e93';
 else if(/clear|silver|platinum|titanium/.test(s))p.base='#9ba4a9';
 else if(/olive/.test(s))p.base='#667550';
 else if(/nauti red|blaze|ember/.test(s))p.base=/nauti red/.test(s)?'#a52632':'#a85330';
 else if(/smoke|grey|gray/.test(s))p.base='#626b73';
 else if(/black|eclipse|midnight|\bbg\b/.test(s))p.base='#24292d';
 return p;
}
const rod=(blank,wrap,seat,label,options={})=>({blank,wrap,seat,label,finish:.32,trim:'#aab2b0',...options});
export function rodProfile(item){
 const s=item.name.toLowerCase(),w=item.weights[0];let p;
 if(s.includes('butter stick'))p=rod('#c8a038','#773a19','#b4aba0','Butter Stick · retro fiberglass and cork seat',{glass:true,corkSeat:true,half:true,url:'https://farbank.com/collections/redington-butter-stick',confidence:'reference-informed'});
 else if(s.includes('gecko'))p=rod('#96c521','#f0b947','#383e43','Gecko · bright youth rod',{half:true,trim:'#f1bc35',url:'https://echoflyfishing.com/'});
 else if(s.includes('scott')&&s.includes('f series'))p=rod('#d68d2a','#7f3827','#8d9695','F Series · classic fiberglass',{glass:true,half:true,url:'https://www.scottflyrod.com/'});
 else if(s.includes('scott'))p=rod('#373b3a','#242b28','#343b3c','Scott · natural graphite finish',{natural:true,trim:'#8aa5a2',url:'https://www.scottflyrod.com/',confidence:'reference-informed'});
 else if(s.includes('nrx+'))p=rod('#354b4a','#233d42','#343a3a','NRX+ · graphite and blue-green trim',{trim:'#51a1ae',url:'https://fishshop.shimano.com/'});
 else if(s.includes('imx-pro'))p=rod('#363e39','#2d372c','#44494a','IMX-PRO · graphite, full wells on salt models',{trim:'#a5b4a9',url:'https://fishshop.shimano.com/products/imx-pro-fly-v2s',confidence:s.includes('v2s')?'reference-informed':'family approximation'});
 else if(s.includes('axiom'))p=rod('#354963','#283644','#363f46','Axiom · blue graphite and machined seat',{trim:'#7899b3',url:'https://tforods.com/'});
 else if(s.includes('mangrove'))p=rod('#566943','#364b32','#434b43','Mangrove Coast · olive graphite',{trim:'#a1a67a',url:'https://tforods.com/'});
 else if(s.includes('blitz'))p=rod('#416771','#273c43','#353b3d','Blitz · blue-green graphite',{url:'https://tforods.com/'});
 else if(s.includes('pro 3')||s.includes('pro 2'))p=rod('#41443d','#34332e','#43464a','Pro Series · restrained graphite',{trim:'#a89978',url:'https://tforods.com/'});
 else if(s.includes('boost blue'))p=rod('#294d76','#23415b','#3b4146','Boost Blue · blue graphite and cork',{trim:'#91b9cd',url:'https://www.thornebros.com/products/echo-boost-blue-fly-rod',confidence:'reference-informed'});
 else if(s.includes('echo'))p=rod('#343d41','#2d3e42','#404748','ECHO · saltwater graphite',{url:'https://echoflyfishing.com/'});
 else if(s.includes('cobalt'))p=rod('#28516b','#263e4d','#3e4548','Cobalt · marine blue graphite',{url:'https://www.lamsonflyfishing.com/'});
 else if(s.includes('velocity'))p=rod('#3e4948','#263d3d','#4d5052','Velocity · graphite construction',{url:'https://www.lamsonflyfishing.com/'});
 else if(s.includes('hardy'))p=rod('#4b514b','#343a30','#939898','Hardy · classic graphite and metal hardware',{url:'https://www.hardyfishing.com/'});
 else if(s.includes('fenwick'))p=rod('#254c67','#263f51','#4d5356','AETOS · blue graphite',{url:'https://www.fenwickfishing.com/products/aetos-fly-rod',confidence:'reference-informed'});
 else p=rod(s.includes('grey')?'#666d71':'#303437','#24272b','#484d4f','Graphite construction');
 p.half=p.half??w<=6;p.confidence=p.confidence||'family approximation';return p;
}
