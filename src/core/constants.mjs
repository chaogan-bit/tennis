// SI units. Near player is +z, +x points to screen right.
export const DT=1/120;
export const R=.0335;
export const HALF=4.115;
export const BASE=11.885;
export const BOX=6.4;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const sat=v=>clamp(v,0,1);
export const mix=(a,b,t)=>a+(b-a)*t;
export const norm=(x,z)=>Math.hypot(x,z);
export const shots=['Drive','Slice','Lob','Drop'];
export const levels=[
 {name:'Club',pace:5.4,read:.265,scatter:1.0,power:.59,style:'counter'},
 {name:'Pro',pace:6.48,read:.185,scatter:.65,power:.82,style:'clash'},
 {name:'Tour',pace:7.1,read:.134,scatter:.42,power:.97,style:'allcourt'}
];
export const roster=[
 {key:'djokovic',name:'Novak Djokovic',country:'Serbia',level:2,pace:6.95,read:.148,scatter:.45,power:.92,style:'counter',skin:0xd2a181,hair:0x2b201b,hairLight:0x49342a,shirt:0xf4f7f6,accent:0x17809b,shorts:0x102b47,sole:0x3b9cc4,band:0xf4f7f6,cap:false,longHair:false,beard:true,build:.98},
 {key:'nadal',name:'Rafael Nadal',country:'Spain',level:2,pace:7.05,read:.155,scatter:.48,power:.90,style:'clash',skin:0xc58a63,hair:0x2d211b,hairLight:0x4d3629,shirt:0xff6b4a,accent:0xf5f7f2,shorts:0x1e365e,sole:0xc8ff45,band:0xf5f7f2,cap:false,longHair:true,beard:false,sleeveless:true,build:1.03},
 {key:'federer',name:'Roger Federer',country:'Switzerland',level:2,pace:6.95,read:.15,scatter:.44,power:.91,style:'allcourt',skin:0xdfb192,hair:0x5a3b29,hairLight:0x8a613f,shirt:0x2b86c9,accent:0x274b73,shorts:0xf1f4f2,sole:0xf1f4f2,band:0x171c24,cap:false,longHair:false,beard:false,build:.99},
 {key:'murray',name:'Andy Murray',country:'Britain',level:1,pace:6.65,read:.18,scatter:.55,power:.84,style:'counter',skin:0xdfb69a,hair:0x4d3426,hairLight:0x724c36,shirt:0x35a85a,accent:0x4b5b68,shorts:0x173f73,sole:0xc8ff45,band:null,cap:false,longHair:false,beard:false,build:.98},
 {key:'wawrinka',name:'Stan Wawrinka',country:'Switzerland',level:1,pace:6.5,read:.18,scatter:.56,power:.88,style:'clash',skin:0xd5a585,hair:0x6e5035,hairLight:0x9c7851,shirt:0xf1f4f5,accent:0xd63b3b,shorts:0x1d3552,sole:0xff6239,band:0xd63b3b,cap:false,longHair:false,beard:true,build:1.04},
 {key:'alcaraz',name:'Carlos Alcaraz',country:'Spain',level:2,pace:7.1,read:.14,scatter:.44,power:.93,style:'allcourt',skin:0xc9865f,hair:0x2a1e1a,hairLight:0x483327,shirt:0xf4f7f5,accent:0x17a398,shorts:0x143d45,sole:0xc8ff45,band:null,cap:false,longHair:false,beard:false,sleeveless:true,build:1.02},
 {key:'sinner',name:'Jannik Sinner',country:'Italy',level:2,pace:7.0,read:.145,scatter:.44,power:.94,style:'clash',skin:0xdfad8a,hair:0xb4532b,hairLight:0xd57944,shirt:0xd85834,accent:0xf4f6f2,shorts:0x2c3547,sole:0xc8ff45,band:null,cap:true,capColor:0xf4f6f2,longHair:false,beard:false,build:1.0},
 {key:'medvedev',name:'Daniil Medvedev',country:'Russia',level:1,pace:6.88,read:.16,scatter:.5,power:.86,style:'counter',skin:0xddb397,hair:0x745538,hairLight:0x9a7552,shirt:0xf2f5f7,accent:0x3b6ea5,shorts:0x1c2f4a,sole:0xe8f0ff,band:null,cap:false,longHair:false,beard:true,build:1.06},
 {key:'zverev',name:'Alexander Zverev',country:'Germany',level:1,pace:7.0,read:.155,scatter:.47,power:.91,style:'clash',skin:0xd7a688,hair:0x2a221f,hairLight:0x5a4634,shirt:0xf3f6f5,accent:0x2b9a88,shorts:0x152638,sole:0xc8ff45,band:0x1b2028,cap:false,longHair:true,beard:true,build:1.05},
 {key:'tsitsipas',name:'Stefanos Tsitsipas',country:'Greece',level:1,pace:6.82,read:.17,scatter:.52,power:.87,style:'allcourt',skin:0xcf9a76,hair:0x5a402e,hairLight:0x98734f,shirt:0xd8e1c8,accent:0x171d24,shorts:0x1b2721,sole:0xc8ff45,band:0x161b22,cap:false,longHair:true,beard:true,build:1.01}
];
