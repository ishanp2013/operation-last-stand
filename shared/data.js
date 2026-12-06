'use strict';
/* ================= SHARED GAME DATA =================
   Numbers and tables that BOTH the client and the server need: weapons, loot, healing, storm phases, hitboxes.
   Plain script (no modules) so it works as a <script> in the browser and inside the server's vm context.     */
const RM=[1,1.06,1.12,1.2,1.3];   /* damage multiplier per rarity */
const W={
 ar:{name:'Vanguard AR',dmg:30,rate:.115,mag:30,reload:2.3,range:140,rec:.011,spread:.016,pel:1,ammo:'medium',auto:true,hs:1.8,tr:0xffd27a,adsFov:.72,s:'AR'},
 smg:{name:'Hornet SMG',dmg:17,rate:.065,mag:32,reload:1.9,range:70,rec:.007,spread:.03,pel:1,ammo:'light',auto:true,hs:1.6,tr:0xffe9a0,adsFov:.8,s:'SMG'},
 sg:{name:'Breacher Shotgun',dmg:11,rate:.85,mag:6,reload:3.2,range:35,rec:.06,spread:.075,pel:9,ammo:'shell',auto:false,hs:1.5,tr:0xffb070,adsFov:.85,s:'SHOT'},
 sn:{name:'Longshot Sniper',dmg:105,rate:1.4,mag:5,reload:3.4,range:450,rec:.07,spread:.002,pel:1,ammo:'heavy',auto:false,hs:2.5,tr:0x9fe8ff,adsFov:.22,s:'SNPR'},
 pi:{name:'Sidekick Pistol',dmg:24,rate:.26,mag:12,reload:1.4,range:60,rec:.02,spread:.012,pel:1,ammo:'light',auto:false,hs:2,tr:0xffe9a0,adsFov:.85,s:'PSTL'},
 rl:{name:'Hellfire Launcher',dmg:110,rate:1.1,mag:1,reload:3.4,range:300,rec:.09,spread:0,pel:1,ammo:'rocket',auto:false,hs:1,tr:0xff8844,adsFov:.8,proj:true,s:'HVY'},
 pk:{name:'Harvest Pickaxe',melee:true,dmg:22,rate:.45,mag:0,reload:0,range:3.4,rec:0,spread:0,pel:1,auto:true,hs:1,adsFov:1,s:'MELEE'}};
const AMMO_N={light:'Light',medium:'Medium',shell:'Shells',heavy:'Heavy',rocket:'Rockets'},AMMO_CAP={light:300,medium:240,shell:60,heavy:40,rocket:12};
const HEAL={bandage:{t:3,hp:15,max:75,name:'Using Bandage'},medkit:{t:7,hp:100,max:100,name:'Using Medkit'},mini:{t:2,sh:25,max:50,name:'Drinking Mini Shield'},big:{t:4,sh:50,max:100,name:'Drinking Shield Potion'}};
const ITEM_CAP={bandage:15,medkit:3,mini:6,big:3,grenade:6};
/* storm phases: [wait seconds, shrink seconds, final radius, damage per second] */
const PH=[[70,55,420,1],[55,45,270,2],[45,40,160,4],[35,30,85,7],[25,25,35,10],[15,20,0,14]];
/* hit spheres (height above feet, radius, isHead) */
const SPHS=[[1.62,.24,true],[1.15,.37,false],[.55,.38,false]];
/* ---- loot generation (pure: returns an item spec, spawning is the caller's job) ---- */
const RW=[[60,28,9,2.5,.5],[45,30,16,7,2],[28,30,22,14,6],[10,25,30,25,10]];
function rollRar(tier,min=0){let r=Math.random()*100;const w=RW[tier];for(let i=0;i<5;i++){r-=w[i];if(r<=0)return Math.max(i,min)}return Math.max(min,0)}
const WPW={ar:24,smg:20,sg:18,sn:8,pi:18,rl:5};
function makeItem(tier,x,y,z,cat,minRar=0){if(cat===undefined){const r=Math.random()*100;cat=r<30?0:r<56?1:r<70?2:r<82?3:r<88?5:r<94?4:6}
 const rar=rollRar(tier,minRar),o={cat,rar,x,y,z,n:1};
 if(cat===0){let t=0;for(const k in WPW)t+=WPW[k]*((k==='sn'||k==='rl')?1+tier*.5:1);let r=Math.random()*t;for(const k in WPW){r-=WPW[k]*((k==='sn'||k==='rl')?1+tier*.5:1);if(r<=0){o.id=k;break}}o.id=o.id||'ar';o.mag=W[o.id].mag}
 else if(cat===1){o.id=pick(['light','medium','shell','heavy','rocket','light','medium']);o.n=Math.round({light:24,medium:30,shell:8,heavy:5,rocket:2}[o.id]*(1+rar*.2))}
 else if(cat===2){if(Math.random()<.7){o.id='bandage';o.n=rnd(3,5)|0}else{o.id='medkit';o.n=1;o.rar=Math.max(o.rar,1)}}
 else if(cat===3){if(Math.random()<.65){o.id='mini';o.n=2}else{o.id='big';o.n=1;o.rar=Math.max(o.rar,2)}}
 else if(cat===4){o.id='armor';o.n=[1,1,2,2,3][o.rar]}
 else if(cat===5){o.id='grenade';o.n=rnd(2,4)|0}
 else{o.id='wood';o.n=rnd(30,60)|0}
 return o}
