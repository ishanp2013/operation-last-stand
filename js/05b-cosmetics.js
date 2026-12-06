/* ================= COSMETICS / LOCKER =================
   Outfits, backpacks and pickaxes. Everything is unlocked. Selection is saved in settings (S.cosm).
   Add new items by adding an entry to OUTFITS / PACKS / PICKS.                                      */
const OUTFITS=[
 {id:'rookie',name:'Rookie',rar:0,shirt:0xe63946,pants:0x264653,accent:0xffcc33,skin:0xd9a37a,hat:0},
 {id:'ranger',name:'Ranger',rar:0,shirt:0x4f7a3a,pants:0x5a4a3a,accent:0x2f4a24,skin:0xf1c9a5,hat:1},
 {id:'frost',name:'Frost Walker',rar:1,shirt:0x9fd8f0,pants:0x3a4a6a,accent:0xffffff,skin:0xf1c9a5,hat:3},
 {id:'ember',name:'Ember',rar:1,shirt:0xff6b35,pants:0x2b2d42,accent:0xffd166,skin:0xb87a52,hat:4},
 {id:'neon',name:'Neon Ninja',rar:2,shirt:0x14141f,pants:0x14141f,accent:0x4de1ff,skin:0xd9a37a,hat:5,glow:0x4de1ff},
 {id:'royal',name:'Royal Guard',rar:2,shirt:0x7a1fa2,pants:0x2a1a3a,accent:0xffd700,skin:0x8a5a3a,hat:1},
 {id:'cyber',name:'Cyber Punk',rar:3,shirt:0xff2fa0,pants:0x1b1b3a,accent:0x39ff14,skin:0xf1c9a5,hat:4,glow:0x39ff14},
 {id:'fox',name:'Shadow Fox',rar:3,shirt:0x2a2a35,pants:0x1a1a22,accent:0xff7a00,skin:0xb87a52,hat:6},
 {id:'gold',name:'Golden Emperor',rar:4,shirt:0xffc933,pants:0x8a5a10,accent:0xfff2a0,skin:0xd9a37a,hat:2,glow:0xffe066},
 {id:'void',name:'Void Walker',rar:4,shirt:0x2a0a4a,pants:0x120520,accent:0xb44cff,skin:0x6a4aa0,hat:5,glow:0xb44cff}];
const PACKS=[{id:'none',name:'No Backpack',rar:0,ico:'∅'},{id:'pack',name:'Standard Pack',rar:0,ico:'🎒'},{id:'tank',name:'Scuba Tank',rar:1,ico:'🫧'},{id:'cape',name:'Hero Cape',rar:1,ico:'🦸'},
 {id:'jet',name:'Jet Pack',rar:2,ico:'🚀'},{id:'bear',name:'Teddy Pack',rar:2,ico:'🧸'},{id:'wings',name:'Angel Wings',rar:3,ico:'🪽'}];
const PICKS=[
 {id:'classic',name:'Classic Axe',rar:0,handle:0x8a5a2a,head:0x6a707a,acc:0xb0b0b0},
 {id:'candy',name:'Candy Cane',rar:1,handle:0xffffff,head:0xe63946,acc:0xe63946,stripes:true},
 {id:'neon',name:'Neon Blade',rar:2,handle:0x1a1a2a,head:0x4de1ff,acc:0x4de1ff,glow:true},
 {id:'gold',name:'Gilded Pick',rar:3,handle:0xffd24a,head:0xffe9a0,acc:0xfff2a0,glow:true},
 {id:'void',name:'Void Scythe',rar:4,handle:0x2a0a4a,head:0xb44cff,acc:0xb44cff,glow:true,scythe:true}];
const COS=S.cosm,findC=(a,id)=>a.find(x=>x.id===id)||a[0];
const OUT=()=>findC(OUTFITS,COS.skin);
const charOpts=()=>Object.assign({},OUT(),{pack:COS.pack});
const randomOutfitOpts=()=>Object.assign({},pick(OUTFITS),{pack:pick(['none','pack','pack','cape','tank','jet','bear','wings'])});
function makePick(id){const s=findC(PICKS,id),g=new Group(),M=(geo,c,x,y,z,sx,sy,sz,glow)=>g.add((glow?mkG:mk)(geo,c,x,y,z,sx,sy,sz));
 M(CYG,s.handle,0,0,0,.025,.8,.025);
 if(s.stripes)for(let k=0;k<6;k++)M(CYG,k%2?0xffffff:0xe63946,0,-.3+k*.12,0,.03,.07,.03);
 if(s.scythe){for(let k=0;k<5;k++){const a=k*.28;M(UB,s.head,0,.42+Math.sin(a)*.12,-k*.1,.04,.06,.14,true)}}
 else{M(UB,s.head,0,.43,0,.05,.06,.36,s.glow);M(UB,s.acc,0,.4,-.2,.04,.1,.05,s.glow);M(UB,s.acc,0,.4,.2,.04,.1,.05,s.glow)}
 if(s.id==='gold')M(SPH,0xff4060,0,.43,0,.05,.05,.05,true);
 g.userData.mz=0;return g}

/* ---- locker UI ---- */
let lockTab='skin';
const SUBPANELS=['locker','modes','online','waiting'];
function menuPanel(id){SUBPANELS.forEach(p=>$(p).classList.add('hide'));$('menu').classList.add('sub');if(id)$(id).classList.remove('hide')}
function closeMenuPanel(){SUBPANELS.forEach(p=>$(p).classList.add('hide'));$('menu').classList.remove('sub');rebuildPreview('ar');lobbyLabel()}
const dot=c=>`<span class="dot" style="background:#${c.toString(16).padStart(6,'0')}"></span>`;
function renderLocker(){const data=lockTab==='skin'?OUTFITS:lockTab==='pack'?PACKS:PICKS;
 $('lockGrid').innerHTML=data.map(d=>`<div class="card ${COS[lockTab]===d.id?'on':''}" data-id="${d.id}" style="--rc:${RCSS[d.rar]}"><div class="sw">${lockTab==='skin'?dot(d.shirt)+dot(d.pants)+dot(d.accent):lockTab==='pack'?d.ico:dot(d.handle)+dot(d.head)}</div><b>${d.name}</b><small>${RN[d.rar]}</small></div>`).join('');
 document.querySelectorAll('#lockTabs .tab').forEach(t=>t.classList.toggle('on',t.dataset.tab===lockTab))}
function openLocker(){menuPanel('locker');lockTab='skin';renderLocker();rebuildPreview('ar')}
$('lockTabs').addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t)return;lockTab=t.dataset.tab;sfx.ui();renderLocker();rebuildPreview(lockTab==='pick'?'pk':'ar')});
$('lockGrid').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c)return;COS[lockTab]=c.dataset.id;saveS();sfx.ui();renderLocker();rebuildPreview(lockTab==='pick'?'pk':'ar');rebuildPlayerChar()});
$('lockBack').onclick=()=>{sfx.ui();closeMenuPanel()};
function makePlayerChar(){const c=makeChar(charOpts());c.para=parachuteMesh();c.para.visible=false;c.root.add(c.para);c.root.visible=false;return c}
function rebuildPlayerChar(){if(playerChar)scene.remove(playerChar.root);playerChar=makePlayerChar();scene.add(playerChar.root);if(vmGun)buildVMGun()}
