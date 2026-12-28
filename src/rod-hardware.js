// Photo-informed, normalized lower-handle profiles. These are independently
// modeled visual proportions, not manufacturer CAD or measured dimensions.
// Each profile covers the pictured family; weight-specific exceptions below.
import { referenceKey, gripContours } from './reference-keys.js';
const black='#24292a', gunmetal='#555b5b', silver='#a7a8a2';
const base={seatLen:.77,gripLen:1.34,seatRadius:.108,gripRadius:.165,seatColor:black,ringColor:black,insert:'metal',ringCount:2,ringType:'fluted',buttLen:.22,buttShape:'flare',buttRadius:.89,cap:'rubber',capFraction:.12,gripCollar:'none',locks:'rear'};
const profiles={
 'rod-nrxt2':{seatLen:.73,gripLen:1.48,buttLen:.22,seatRadius:.103,gripRadius:.158,seatColor:'#666966',ringColor:'#323533',ringType:'cross',buttShape:'flare',buttRadius:.94,cap:'composite',capFraction:.08,gripCollar:'composite',gripContour:[.86,.97,1,.94,.91,.94,.96,.73],source:'https://www.meltontackle.com/g-loomis-nrx-t2s-8810-2-fly-rod.html',secondary:'https://schultzoutfitters.com/products/g-loomis-nrx-t2s-fly-rod',exact:true},
 'rod-nrx':{seatLen:.76,gripLen:1.44,seatColor:'#252828',ringColor:'#222526',ringType:'cross',buttLen:.30,buttRadius:1.0,cap:'composite',capFraction:.22,gripCollar:'composite',secondary:'https://www.tridentflyfishing.com/blogs/all/g-loomis-nrx-saltwater-fly-rod-review'},
 'rod-imx2s':{seatLen:.79,gripLen:1.40,seatColor:'#89918f',ringColor:'#7d8584',ringType:'fluted',buttLen:.27,buttShape:'stub',buttRadius:.89,cap:'composite',capFraction:.12,gripCollar:'composite'},
 'rod-imx2':{seatLen:.76,gripLen:1.30,seatColor:silver,ringColor:silver,insert:'wood',insertColor:'#a06435',ringCount:2,buttLen:0,half:true},
 'rod-imx':{seatLen:.77,gripLen:1.34,ringType:'fluted',buttLen:.24,cap:'rubber',capFraction:.10,variant:true},
 'rod-muskie':{seatLen:.88,gripLen:1.51,seatColor:'#858b8e',ringColor:'#3a3c3e',buttLen:.78,buttShape:'extended',buttRadius:1.06,cap:'composite',capFraction:1,gripCollar:'composite',gripMaterial:'composite'},
 'rod-axiom':{seatLen:.80,seatColor:'#737d7c',ringColor:'#424c4e',buttLen:.34,buttShape:'cone',buttRadius:1.02,cap:'composite',capFraction:.82},
 'rod-axiomx':{seatColor:'#252d30',ringColor:'#252d30',buttLen:.26,buttShape:'flare',cap:'composite',capFraction:.32,gripCollar:'dark'},
 'rod-blitz':{seatLen:.80,seatColor:'#989d98',ringColor:'#727878',buttLen:.25,buttShape:'stub',cap:'composite',capFraction:1,gripCollar:'none'},
 'rod-boostblue':{seatLen:.84,seatColor:'#21292c',ringColor:'#20272b',buttLen:.34,buttShape:'flare',buttRadius:1.04,cap:'composite',capFraction:.23},
 'rod-boostsw':{seatLen:.80,seatColor:'#292f30',ringColor:'#25292a',buttLen:.32,buttShape:'flare',buttRadius:.99,cap:'composite',capFraction:.21},
 'rod-butter':{seatLen:.68,gripLen:1.18,seatRadius:.101,seatColor:'#c0bcb1',ringColor:'#b8b6af',insert:'cork',ringType:'smooth',ringCount:2,locks:'front',buttLen:0,half:true},
 'rod-cobalt':{seatLen:.80,seatColor:'#454d50',ringColor:'#969c9c',buttLen:.30,buttShape:'cone',buttRadius:1,cap:'composite',capFraction:1,gripCollar:'dark'},
 'rod-demon':{seatLen:.81,seatColor:'#a19e94',ringColor:'#a9a79e',ringType:'cross',accent:'#b99855',buttLen:.33,buttShape:'stub',buttRadius:.98,cap:'rubber',capFraction:.11},
 'rod-fseries':{seatLen:.66,gripLen:1.16,seatRadius:.10,insert:'cork',ringType:'smooth',ringCount:1,locks:'front',buttLen:0,half:true},
 'rod-gecko':{seatLen:.70,gripLen:1.23,seatColor:'#262629',ringType:'fluted',buttLen:.70,buttShape:'extended',buttRadius:.96,cap:'camo',capFraction:1,gripMaterial:'camo',half:false},
 'rod-gseries':{seatLen:.72,gripLen:1.22,seatColor:'#24282a',ringType:'cross',insert:'wood',insertColor:'#915b39',skeleton:true,ringCount:1,buttLen:0,half:true},
 'rod-ionxl':{seatLen:.82,seatColor:'#252b2c',ringColor:'#282d2d',buttLen:.36,buttShape:'cone',buttRadius:.96,cap:'rubber',capFraction:.07},
 'rod-mangrove':{seatLen:.79,gripLen:1.44,seatColor:'#272c2d',ringColor:'#2e3335',buttLen:.30,buttShape:'flare',buttRadius:1.0,cap:'composite',capFraction:1},
 'rod-prime':{seatLen:.77,gripLen:1.40,seatColor:'#202629',ringColor:'#22282a',buttLen:.26,buttShape:'flare',cap:'rubber',capFraction:.11},
 'rod-pro2':{seatLen:.74,gripLen:1.25,seatColor:'#353a3b',ringColor:'#292e30',buttLen:0,half:true},
 'rod-pro3':{seatLen:.77,seatColor:'#242a2b',ringColor:'#25292a',buttLen:.23,buttShape:'stub',cap:'rubber',capFraction:.16,secondary:'https://www.tridentflyfishing.com/products/tfo-pro-iii-fly-rod'},
 'rod-renegadeblack':{seatLen:.75,seatColor:'#292d2e',ringColor:'#242829',buttLen:.23,buttShape:'stub',cap:'rubber',capFraction:.12,variant:true},
 'rod-renegadegrey':{seatLen:.71,gripLen:1.21,seatColor:'#292d2f',ringColor:'#303333',buttLen:0,half:true,variant:true},
 'rod-sector':{seatLen:.79,gripLen:1.42,seatColor:'#1b2021',ringColor:'#202525',ringType:'cross',buttLen:.29,buttShape:'flare',buttRadius:.95,cap:'rubber',capFraction:.43,secondary:'https://www.flyfishing.co.za/products/scott-sector-9-9wt-4pc'},
 'rod-tidal':{seatLen:.80,seatColor:'#222829',ringColor:'#242a2c',buttLen:.26,buttShape:'stub',buttRadius:.91,cap:'rubber',capFraction:.20},
 'rod-velocity':{seatLen:.74,gripLen:1.27,seatColor:'#2a3031',ringColor:'#262a2c',insert:'wood',insertColor:'#a46b3c',skeleton:true,buttLen:0,half:true,variant:true},
 'rod-wave':{seatLen:.78,gripLen:1.38,seatColor:'#202729',ringColor:'#242a2c',insert:'carbon',insertColor:'#367fa1',skeleton:true,buttLen:.24,buttShape:'stub',cap:'rubber',capFraction:.13},
 'rod-zane':{seatLen:.80,seatColor:'#20272a',ringColor:'#282c2d',buttLen:.28,buttShape:'flare',cap:'composite',capFraction:.25,variant:true},
 'rod-aetos':{seatLen:.73,gripLen:1.25,seatColor:'#353e41',ringColor:'#30383b',buttLen:.24,buttShape:'cone',cap:'composite',capFraction:.55,variant:true}
};
const full=[.83,.98,1,.95,.90,.94,1,.72],half=[.96,1,.97,.9,.80,.70,.60,.54];
export function rodHardware(item){
 const key=referenceKey(item),w=item.weights[0],p={...base,...profiles[key]};
 if(key==='rod-imx'&&w<=6)Object.assign(p,{buttLen:0,half:true,gripLen:1.26});
 if(key==='rod-imx'&&w>=7)Object.assign(p,{half:false,gripContour:full});
 if(key==='rod-pro3'&&w<=6)Object.assign(p,{buttLen:0,half:true,gripLen:1.25,gripContour:half});
 if(key==='rod-aetos'&&w<=6)Object.assign(p,{buttLen:0,half:true,gripContour:half});
 if(key==='rod-velocity'&&w>=7)Object.assign(p,{insert:'metal',skeleton:false,half:false,gripLen:1.38,buttLen:.25,buttShape:'flare',gripContour:full});
 if(w>=10&&p.buttLen>0&&key!=='rod-muskie')p.buttLen*=1+(w-9)*.075;
 p.gripContour=p.gripContour||(p.half?gripContours[key]||half:gripContours[key]||full);
 return p;
}
// Local axis points left towards the fighting butt. Keep the seat centered
// on the shared reel mount so every stock reel remains physically attached.
export function hardwareLayout(item,mount=-4.95){
 const p=rodHardware(item),rear=mount-p.seatLen/2,front=mount+p.seatLen/2;
 return {...p,rear,front,gripStart:front,gripEnd:front+p.gripLen,end:front+p.gripLen+.075,bottom:rear-(p.buttLen||.035)};
}
export const buttContours={
 flare:[[0,.81],[.035,.93],[.095,1],[.20,.99],[.42,.91],[.70,.77],[.90,.64],[1,.63]],
 stub:[[0,.79],[.045,.94],[.12,1],[.35,1],[.69,.94],[.90,.76],[1,.64]],
 cone:[[0,.82],[.04,.96],[.11,1],[.40,.88],[.72,.74],[1,.62]],
 extended:[[0,.78],[.025,.93],[.09,.99],[.40,1],[.67,.98],[.86,.84],[1,.63]]
};
