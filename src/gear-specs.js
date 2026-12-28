import {referenceKey} from './reference-keys.js';
export function lengthInches(name){
 const m=/(\d+)\s*'/.exec(name);if(!m)return null;
 const tail=name.slice(m.index+m[0].length);
 const inches=tail.match(/^\s*(\d{1,2})\s*(?:"|''|″)/)?.[1]??tail.match(/^\s*(\d{1,2})\s+(?=\d{1,2}\s*(?:wt|wy))/i)?.[1]??0;
 return Number(m[1])*12+Number(inches);
}
export const formatLength=n=>n==null?'Not listed':Math.floor(n/12)+"′"+(n%12?' '+n%12+'″':'');
export function pieceCount(name){return Number(name.match(/\b([2-6])\s*(?:pcs?|pieces?)\b/i)?.[1]??name.match(/\b\d{3,4}-([2-6])\b/)?.[1]??0)||null}
const specs={
 'rod-imx2s':['Saltwater tuned','Graphite · Conduit Core / GL7','Fuji K-frame stripping guides, chrome snakes and full-wells grip. Built for line pickup and tracking in wind.','https://fishshop.shimano.com/products/imx-pro-fly-v2s'],
 'rod-imx2':['All-around freshwater','Graphite · Conduit Core','Versatile freshwater taper designed for a range of fly presentations.','https://fishshop.shimano.com/products/imx-pro-fly-v2'],
 'rod-nrx':['Fast (saltwater family)','Graphite','Fast compound taper for loading the rod and delivering accurate shots.','https://fishshop.shimano.com/products/nrxplus-saltwater'],
 'rod-nrxt2':['Saltwater presentation','Graphite','Short, two-piece design focused on quick, precise shots.','https://fishshop.shimano.com/products/nrxplus-t2s'],
 'rod-axiomx':['Fast','Graphite','Built for distance, speed and accuracy with advanced casting lines.','https://tforods.com/product/axiom-ii-x/'],
 'rod-mangrove':['Medium-fast','Graphite','Designed to load close for quick sight-casting and short shots.','https://tforods.com/tfo-holiday-gift-guide-top-5-gifts-for-fly-anglers/'],
 'rod-blitz':['Fast','Graphite','Built for moving targets, heavier flies and aggressive fly lines.','https://tforods.com/product/blitz/'],
 'rod-pro3':['Moderate','Graphite','Forgiving action designed to help anglers develop consistent casting.','https://tforods.com/product/pro-iii/',{4:3,7:4,8:4.2}],
 'rod-boostblue':['Fast','Graphite','Saltwater-oriented design with upgraded titanium stripping guides.','https://echoflyfishing.com/project/boost-blue/',{12:6.1}],
 'rod-ionxl':['Forgiving taper','Graphite','Easy-loading, versatile rod family for larger flies and challenging conditions.','https://echoflyfishing.com/project/echoionxl/',{10:5.8}],
 'rod-prime':['Quick-loading tip','Graphite','Compact, two-piece saltwater rod designed for a short casting cycle.','https://echoflyfishing.com/project/prime/'],
 'rod-cobalt':['Ultra-fast','Graphite','Fast saltwater taper for powerful, accurate casts.','https://www.lamsonflyfishing.com/pages/cobalt-rod-specs',{9:4.5,10:4.7,11:4.8,12:4.9}],
 'rod-velocity':['Fast','Graphite','Light, fast-action rod family designed for responsive casting.','https://www.lamsonflyfishing.com/pages/velocity-specs',{4:2.7,5:2.7,7:3.9}],
 'rod-zane':['Saltwater tuned','SINTRIX 440 carbon','Slim-diameter saltwater blank designed for performance.','https://www.hardyfishing.com/collections/zane-pro'],
 'rod-gseries':['Medium','Graphite','Smooth flex and feel for delicate freshwater presentations.','https://www.scott.pagetree.com/g-series'],
 'rod-butter':['Medium (family)','Fiberglass','Glass-family feel with a slower, more deliberate casting rhythm.','https://farbank.com/collections/redington-butter-stick'],
 'rod-aetos':['Fast (item listing)','Not confirmed','Fast action is in the inventory description. Exact generation and published specs are not confirmed.'],
};
export function rodFacts(item){
 const inches=lengthInches(item.name),pieces=pieceCount(item.name),w=item.weights[0],s=specs[referenceKey(item)];
 return {inches,length:formatLength(inches),pieces,action:s?.[0]||'Not verified',material:s?.[1]||'Not verified',note:s?.[2]||'Use the photo and 3D inspection to compare grip, reel seat, finish and guide layout.',source:s?.[3]||null,mass:inches===108?s?.[4]?.[w]??null:null};
}
export function weightGuide(w){
 if(w<=4)return ['Light & precise','Small flies, panfish and small freshwater fish.'];
 if(w<=6)return ['Everyday freshwater','An adaptable class for bass, freshwater trout and lighter presentations.'];
 if(w<=8)return ['Tampa Bay inshore','A practical starting point for redfish, speckled trout and snook on the flats.'];
 if(w<=10)return ['More power in the wind','Larger flies, strong wind, big snook, jacks and some juvenile tarpon scenarios.'];
 return ['Big-game territory','Heavier flies and larger fish, including mature tarpon where conditions call for it.'];
}
