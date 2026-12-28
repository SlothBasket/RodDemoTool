// SKU-name matching for the photo references. The visual registry is separated
// from price calculation and never changes the System ID/quantity/pricing.
export function referenceKey(i){
 const s=i.name.toLowerCase();
 if(i.kind==='rod'){
  const keys=[['nrx+ t2s','nrxt2'],['nrx+','nrx'],['imx-pro muskie','muskie'],['imx-pro v2s','imx2s'],['imx-pro v2','imx2'],['imx-pro','imx'],['axiom ii-x','axiomx'],['axiom ii','axiom'],['mangrove','mangrove'],['pro 3','pro3'],['pro 2','pro2'],['blitz','blitz'],['sector','sector'],['wave','wave'],['g series','gseries'],['f series','fseries'],['tidal','tidal'],['gecko','gecko'],['boost blue','boostblue'],['boost sw','boostsw'],['echo prime','prime'],['ion-xl','ionxl'],['velocity','velocity'],['cobalt','cobalt'],['zane pro','zane'],['demon','demon'],['butter stick','butter'],['aetos','aetos'],['renegade black','renegadeblack'],['renegade grey','renegadegrey']];
  return 'rod-'+(keys.find(x=>s.includes(x[0]))?.[1]||'unknown');
 }
 const silver=/clear|silver|titanium|platinum/.test(s);
 if(s.includes('ccf-x2'))return silver?'ccfclear':'ccfblack';
 if(s.includes('x-series'))return silver?'xtitanium':'xblack';
 if(s.includes('gtr'))return silver?'gtrsilver':'gtrblack';
 if(s.includes('gts'))return 'gts';
 if(s.includes('gtx'))return s.includes('red')?'gtxred':silver?'gtxsilver':'gtxblack';
 if(s.includes('guru'))return s.includes('blaze')?'gurublaze':'guruog';
 if(s.includes('liquid max'))return 'liquidmax';
 if(s.includes('liquid'))return s.includes('glacier')?'liquidglacier':'liquidsmoke';
 if(s.includes('speedster'))return s.includes('ember')?'speedember':'speedblack';
 if(s.includes('litespeed'))return 'litespeed';
 if(s.includes('centerfire'))return 'centerfire';
 if(s.includes('behemoth'))return 'behemoth';
 if(s.includes('grande'))return s.includes('marine')?'grandemarine':s.includes('champagne')?'grandechampagne':'grandeblack';
 if(s.includes('iconic'))return s.includes('endless summer')?'iconicsummer':s.includes('blue')?'iconicblue':'iconicgrey';
 if(s.includes('colorado'))return s.includes('olive')?'coloradoolive':'coloradoplatinum';
 if(s.includes('animas'))return s.includes('olive')?'animasolive':'animasblack';
 return [['bravo','bravo'],['bvk','bvk'],['ntr','ntr'],['rove','rove'],['gulfstream','tibor'],['fortuna','fortune'],['helios','helios']].find(x=>s.includes(x[0]))?.[1]||'unknown';
}
export const rodTuning={
 'rod-nrx':{blank:'#252b2c',seat:'#242527',trim:'#8a8d87',wrap:'#263537',butt:'cork',grip:1.03},
 'rod-nrxt2':{blank:'#22292a',seat:'#282c2b',trim:'#99a7a6',wrap:'#293838',butt:'cork',grip:1.06},
 'rod-imx2s':{blank:'#292e2e',seat:'#8c9699',trim:'#aab9bd',wrap:'#242d2a',butt:'cork',grip:1.01,spacer:true},
 'rod-imx2':{blank:'#252b2c',seat:'#9d9e9b',insert:'#b86b2f',trim:'#a6abad',butt:'none',grip:1.04,half:true},
 'rod-imx':{blank:'#262e2d',seat:'#262c2e',trim:'#696b68',butt:'cork'},
 'rod-muskie':{blank:'#202626',seat:'#7e8c92',trim:'#9ca7ab',butt:'long',grip:1.18,composite:true},
 'rod-axiomx':{blank:'#1862a6',seat:'#1f282d',trim:'#81b8d6',wrap:'#155487',butt:'cork',grip:1.07},
 'rod-axiom':{blank:'#42463e',seat:'#7c8b90',trim:'#c2c6bf',wrap:'#323c36',butt:'cork',grip:1.0},
 'rod-mangrove':{blank:'#282a2c',seat:'#242a2c',trim:'#777773',butt:'composite',grip:1.1},
 'rod-pro3':{blank:'#282a2b',seat:'#1e2426',trim:'#8e8a7e',grip:1.0},
 'rod-pro2':{blank:'#343a38',seat:'#6d747e',trim:'#949b9b',grip:1.0},
 'rod-blitz':{blank:'#32775d',seat:'#8d9696',trim:'#aebbb6',wrap:'#2a5f53',butt:'composite',grip:1.0},
 'rod-sector':{blank:'#363936',seat:'#12171a',trim:'#877f72',wrap:'#252d2b',butt:'rubber',carbon:true,grip:1.08},
 'rod-wave':{blank:'#282e31',seat:'#5e8fa8',trim:'#85a5aa',wrap:'#252b31',butt:'rubber',carbon:true,grip:1.03},
 'rod-gseries':{blank:'#373732',seat:'#24282a',trim:'#a48167',insert:'#955b32',butt:'none',half:true},
 'rod-fseries':{blank:'#b64720',seat:'#202123',trim:'#a88c6d',wrap:'#a33c22',butt:'none',corkSeat:true,half:true},
 'rod-tidal':{blank:'#28423e',seat:'#20282c',trim:'#499aa2',wrap:'#2b655d',butt:'rubber'},
 'rod-gecko':{blank:'#efc541',seat:'#181a1d',trim:'#e66a32',wrap:'#e65329',butt:'none',half:false,camo:true,grip:1.14},
 'rod-boostblue':{blank:'#115fa1',seat:'#111c21',trim:'#7da8bb',wrap:'#185d84',butt:'cork',grip:1.05},
 'rod-boostsw':{blank:'#222829',seat:'#202629',trim:'#74817a',butt:'cork',grip:1.1},
 'rod-prime':{blank:'#282e2d',seat:'#1c2426',trim:'#b3bebe',butt:'rubber',grip:1.09},
 'rod-ionxl':{blank:'#333b38',seat:'#202526',trim:'#909c92',butt:'cork',grip:1.08},
 'rod-velocity':{blank:'#383c3d',seat:'#333b3f',trim:'#a0a5a5',insert:'#975b30',grip:1.01},
 'rod-cobalt':{blank:'#354e60',seat:'#434b51',trim:'#a0a9b0',butt:'composite',grip:1.10},
 'rod-zane':{blank:'#253b4b',seat:'#1e292c',trim:'#6e8d9f',butt:'composite',grip:1.06},
 'rod-demon':{blank:'#3d4a43',seat:'#9c9b94',trim:'#c5c0b4',butt:'rubber',grip:1.04},
 'rod-butter':{blank:'#deb934',seat:'#a4a2a0',trim:'#a4977a',wrap:'#bc8c36',butt:'none',half:true,corkSeat:true},
 'rod-aetos':{blank:'#324f69',seat:'#323b40',trim:'#929da3',wrap:'#2d465b',grip:.94},
 'rod-renegadeblack':{blank:'#242728',seat:'#25292c',trim:'#a52d2f',wrap:'#883232',grip:1.02},
 'rod-renegadegrey':{blank:'#4c5052',seat:'#262a2c',trim:'#a6a6a3',butt:'none',half:true},
};
export const reelTuning={
 bvk:{base:'#969da0',accent:'#252929',diam:3.8},ccfclear:{base:'#b1b6b8',accent:'#b52128'},ccfblack:{base:'#242527',accent:'#bb1823'},
 xblack:{base:'#22272a',accent:'#b4262d',pattern:'ported',n:14,back:'cross',backN:4},xtitanium:{base:'#a0a8ab',accent:'#bd2d34',pattern:'ported',n:14,back:'cross',backN:4},
 gurublaze:{base:'#aeb2b5',accent:'#f46d13',pattern:'ladder',n:5},guruog:{base:'#647d25',accent:'#535b5b',pattern:'ladder',n:5},
 speedember:{base:'#c6c2b4',accent:'#ef710e',pattern:'ladder',n:5},speedblack:{base:'#393940',accent:'#e97925',pattern:'ported',n:20},
 litespeed:{base:'#acb0ab',accent:'#05aacf',pattern:'ladder',n:5},liquidmax:{base:'#464c50',accent:'#12a6c0',pattern:'ladder',n:5},
 centerfire:{base:'#343b40',accent:'#0098d5',pattern:'ladder',n:7},liquidglacier:{base:'#76adb5',accent:'#81bbc4',pattern:'ladder',n:5},
 grandemarine:{base:'#1188bf',accent:'#1272a4'},grandechampagne:{base:'#b99a4e',accent:'#b99242'},grandeblack:{base:'#262729',accent:'#a92328'},
 iconicblue:{base:'#b3b6b6',accent:'#0b4e83'},iconicgrey:{base:'#4a4a53',accent:'#33363a'},iconicsummer:{base:'#d11487',accent:'#f2b744',pattern:'swept',n:6},
 ntr:{base:'#242322',accent:'#bd9543'},fortune:{base:'#959fa7',accent:'#294a62',pattern:'cross',n:3},
 coloradoolive:{base:'#6b7a32',accent:'#b68d50',pattern:'cross',n:4},coloradoplatinum:{base:'#a8b0af',accent:'#b58e63',pattern:'cross',n:4},
 animasblack:{base:'#202124',accent:'#ba8152',pattern:'split',n:10},animasolive:{base:'#667e28',accent:'#b58b40',pattern:'split',n:10},
 tibor:{base:'#bcc3c4',accent:'#232729',pattern:'ported',n:19,back:'classic'},helios:{base:'#a8b1b8',accent:'#8d989f',pattern:'split',n:12,back:'ported',backN:14}
};
// For projections showing a visible spool handle, model the handle physically
// at its location in the photograph (coordinates are normalised to outer rim).
export const handles={animasblack:[-.79,0],animasolive:[-.81,0],behemoth:[0,.79],bravo:[0,.82],bvk:[0,-.87],ccfblack:[.42,.72],ccfclear:[.49,-.7],centerfire:[-.55,.53],coloradoolive:[-.83,0],coloradoplatinum:[-.81,0],grandeblack:[0,.79],grandechampagne:[0,.81],grandemarine:[0,.8],gts:[-.73,.01],gtxred:[.62,-.56],gtxsilver:[.60,-.60],gtxblack:[.60,-.55],iconicblue:[-.76,0],iconicgrey:[-.49,-.70],liquidglacier:[-.47,.56],liquidmax:[-.47,.65],litespeed:[-.54,.62],speedember:[-.34,.64],xtitanium:[-.62,-.49]};

// Six to eight sampled radii along the visible grip from butt-facing end to blank.
// Normalized to the typical full-wells grip; each family keeps its reference shape.
export const gripContours={
 'rod-nrx':[.82,.98,1,.93,.91,.96,.98,.70],
 'rod-nrxt2':[.81,.98,1,.94,.89,.95,1,.71],
 'rod-imx2s':[.83,.96,1,.95,.90,.93,1,.76],
 'rod-imx2':[1,.99,.95,.89,.80,.67,.58,.53],
 'rod-imx':[.98,1,.97,.9,.82,.71,.61,.58],
 'rod-muskie':[.90,.98,1,.98,.97,.97,.98,.78],
 'rod-axiomx':[.81,.97,1,.94,.89,.94,1,.71],
 'rod-axiom':[.85,.98,1,.96,.9,.93,.97,.72],
 'rod-mangrove':[.86,.98,1,.9,.85,.92,1,.67],
 'rod-pro3':[.82,.99,1,.93,.88,.93,.98,.66],
 'rod-blitz':[.83,.96,1,.91,.87,.94,1,.76],
 'rod-sector':[.87,.98,1,.93,.88,.91,.98,.75],
 'rod-wave':[.83,.96,1,.98,.95,.95,.97,.78],
 'rod-gseries':[.92,1,.96,.87,.77,.68,.59,.51],
 'rod-fseries':[.93,1,.98,.92,.8,.68,.60,.50],
 'rod-tidal':[.82,.97,1,.94,.89,.92,.98,.70],
 'rod-gecko':[.70,.85,.92,1,.91,.87,.84,.67],
 'rod-boostblue':[.83,.94,1,.95,.92,.98,1,.75],
 'rod-boostsw':[.83,.94,1,.95,.89,.98,1,.70],
 'rod-prime':[.80,.95,1,.94,.9,.9,.96,.72],
 'rod-ionxl':[.83,.99,1,.95,.87,.93,.98,.70],
 'rod-velocity':[.95,1,.96,.88,.78,.66,.60,.52],
 'rod-cobalt':[.81,.96,1,.96,.94,.97,.98,.75],
 'rod-zane':[.83,.96,1,.94,.91,.94,.98,.72],
 'rod-demon':[.86,.98,1,.97,.94,.97,1,.70],
 'rod-butter':[.96,1,.98,.9,.80,.70,.60,.54],
 'rod-aetos':[.87,1,.98,.94,.91,.91,.92,.67],
 'rod-renegadeblack':[.86,.96,1,.93,.86,.92,.98,.64],
 'rod-renegadegrey':[.90,1,.97,.85,.73,.64,.58,.48]
};
