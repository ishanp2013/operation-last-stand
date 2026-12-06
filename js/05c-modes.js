/* ================= GAME MODES =================
   br   = Battle Royale (the island)
   free = Freebuild sandbox       (training platform, unlimited wood/ammo, practice targets)
   box  = BoxFight 1v1 vs a bot   (first to 3 rounds, bot builds walls)
   aim  = Aim Training            (60s target challenge)
   The three arena modes all take place on a floating training platform out at sea.            */
let MODE='br';
const arenaSpawn=()=>({x:ARENA.x,z:ARENA.z+(MODE==='aim'?57:MODE==='box'?22:30)});
let box={you:0,bot:0,round:1,wait:0,over:false},aim={t:60,score:0,heads:0,done:false};

function buildArena(){const g=new Group(),X=ARENA.x,Z=ARENA.z,H=ARENA.h,Y=ARENA.y;
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#26385e';x.fillRect(0,0,128,128);x.strokeStyle='rgba(120,190,255,.55)';x.lineWidth=3;x.strokeRect(1,1,126,126);x.strokeStyle='rgba(120,190,255,.18)';x.lineWidth=1;for(let i=1;i<4;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,128);x.moveTo(0,i*32);x.lineTo(128,i*32);x.stroke()}
 const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(H*2/8,H*2/8);tex.anisotropy=4;
 const top=new THREE.Mesh(new THREE.PlaneGeometry(H*2,H*2),new THREE.MeshLambertMaterial({map:tex}));top.rotation.x=-Math.PI/2;top.position.set(X,Y+.02,Z);top.receiveShadow=true;g.add(top);
 g.add(mk(UB,0x16203a,X,Y-2.2,Z,H*2,4.4,H*2));
 for(const[sx,sz,w,d]of[[0,-H,H*2,.5],[0,H,H*2,.5],[-H,0,.5,H*2],[H,0,.5,H*2]])g.add(mkG(UB,0x4de1ff,X+sx,Y+.2,Z+sz,w,.4,d));
 for(const sx of[-1,1])for(const sz of[-1,1]){g.add(mk(UB,0x20304f,X+sx*H,Y+3,Z+sz*H,1.6,6,1.6));g.add(mkG(UB,0xffcc33,X+sx*H,Y+6.3,Z+sz*H,1.2,.6,1.2))}
 for(let d=10;d<=90;d+=10){g.add(mkG(UB,d%30===0?0xffcc33:0x4de1ff,X,Y+.05,ARENA.z+57-d,16,.02,.2))}
 g.visible=false;scene.add(g);ARENA.g=g}
function setArena(on){if(!ARENA.g)return;ARENA.g.visible=on;setArenaCols(on)}

function giveLoadout(rocket){P.slots=[{id:'pk',rar:0,mag:0},{id:'ar',rar:3,mag:30},{id:'sg',rar:3,mag:6},{id:'smg',rar:3,mag:32},{id:'sn',rar:3,mag:5},rocket?{id:'rl',rar:3,mag:1}:{id:'pi',rar:3,mag:12}];
 P.ammo={light:999,medium:999,shell:999,heavy:999,rocket:999};Object.assign(P.items,{bandage:5,medkit:2,mini:4,big:2,grenade:rocket?10:0});P.wood=9999;P.cur=1;P.switchT=0}

function newDummy(i,dist,amp,spd){const b=bots[i];b.dummy=true;b.state='dummy';b.alive=true;b.hp=100;b.ch.root.visible=true;b.ch.root.rotation.x=0;b.ch.dt=0;b.t=Math.random()*6;b.amp=amp;b.spd=spd;b.dist=dist;placeDummy(b);return b}
function placeDummy(b){const s=arenaSpawn();b.ax=ARENA.x+rnd(-26,26);b.az=(MODE==='aim'?ARENA.z+57:ARENA.z+30)-b.dist;b.pos.set(b.ax,groundAt(b.ax,b.az,99),b.az);b.yaw=0}
function dummyUpdate(b,dt){if(!b.alive){b.deadT+=dt;animChar(b.ch,dt,{spd:0,dead:true});return}
 b.t+=dt;const m=b.amp?Math.sin(b.t*b.spd):0;b.pos.x=b.ax+m*b.amp;b.pos.y=groundAt(b.pos.x,b.pos.z,99);b.yaw=Math.atan2(-(P.pos.x-b.pos.x),-(P.pos.z-b.pos.z));
 b.hitT=Math.max(0,b.hitT-dt);animChar(b.ch,dt,{spd:b.amp?Math.abs(Math.cos(b.t*b.spd))*b.amp*b.spd*.5:0,hit:b.hitT>0?b.hitT/.35:0});b.ch.root.position.copy(b.pos);b.ch.root.rotation.y=b.yaw}
function setupDummies(list){spawnBots(list.length);bots.forEach((b,i)=>{b.hp=100;b.pos.set(0,0,0);newDummy(i,list[i][0],list[i][1],list[i][2])})}

function setupMode(mode){const sp=arenaSpawn();P.mode='ground';P.onGround=true;P.vel.set(0,0,0);P.pitch=0;P.yaw=0;P.pos.set(sp.x,ARENA.y,sp.z);P.third=S.view==='third';spawnFX(playerChar,sp.x,ARENA.y,sp.z);
 if(mode==='free'){giveLoadout(true);setupDummies([[12,0,0],[22,0,0],[35,0,0],[50,8,.8],[70,0,0]]);notify('FREEBUILD — unlimited wood & ammo. Shoot the targets, practise builds & edits.','#4de1ff')}
 else if(mode==='box'){giveLoadout(false);box={you:0,bot:0,round:1,wait:0,over:false};spawnBots(1);const b=bots[0];b.df=Object.assign({},DIFFS[clamp(S.boxDiff|0,0,2)]);b.name='BoxBot';b.w={id:'ar',rar:3,mag:30};b.buildT=2;boxPlace();notify('BOXFIGHT — first to 3 rounds. Build walls for cover!','#ffcc33')}
 else if(mode==='aim'){giveLoadout(false);aim={t:60,score:0,heads:0,done:false};setupDummies([[12,0,0],[20,0,0],[30,0,0],[42,0,0],[56,0,0],[75,0,0],[24,10,1.4],[38,14,1.1],[55,16,.9]]);notify('AIM TRAINING — 60 seconds. Headshots count double!','#ff4d6d')}
 stats.shots=stats.hits=stats.heads=0}
function boxPlace(){clearBuilds();const b=bots[0],s=arenaSpawn();P.hp=100;P.shield=0;P.alive=true;P.mode='ground';P.vel.set(0,0,0);P.pos.set(s.x,ARENA.y,s.z);P.yaw=0;P.pitch=0;spawnFX(playerChar,s.x,ARENA.y,s.z);spawnFX(b.ch,ARENA.x,ARENA.y,ARENA.z-22);
 b.alive=true;b.hp=100;b.shield=0;b.state='loot';b.dummy=false;b.tgt=null;b.seen=0;b.pos.set(ARENA.x,ARENA.y,ARENA.z-22);b.yaw=Math.PI;b.ch.root.visible=true;b.ch.root.rotation.x=0;b.ch.dt=0;b.w.mag=30;b.ammo.medium=999;b.reloadT=0;b.buildT=2;b.stuck=0;b.avoidT=0}
function boxBotLogic(b,dt){b.ammo.medium=999;if(b.alive&&P.alive&&P.mode==='ground'){b.tgt=P;b.seen=Math.max(b.seen,.6)}else b.tgt=null;b.buildT=(b.buildT||0)-dt;if(b.buildT>0||!b.alive)return;
 if(b.hitT>0||(b.seen>0&&Math.random()<.5*dt)){b.buildT=rnd(1.8,3.6);const o=planFor(b,Math.random()<.75?0:3,b.yaw,0);if(o.ok)spawnPiece(o,b)}}

function modeKill(b,src,head){
 if(b.dummy){stats.kills++;if(src===P){sfx.kill();hitMarker(true)}b.respawn=1;
  if(MODE==='aim'){aim.score+=head?2:1;if(head)aim.heads++}return}
 if(MODE==='box'&&!box.over){box.you++;feed(`<b style="color:#ffcc33">You</b> won round ${box.round}`);sfx.kill();hitMarker(true);boxRound('ROUND WON',box.you>=3)}}
function modePlayerDie(){if(MODE==='box'&&!box.over){box.bot++;boxRound('ROUND LOST',box.bot>=3)}}
function boxRound(msg,end){notify(msg+' · '+box.you+' - '+box.bot,msg==='ROUND WON'?'#7dff7d':'#ff6b6b');if(end){box.over=true;setTimeout(()=>{const win=box.you>=3;endGame(win,{title:win?'BOXFIGHT WON':'BOXFIGHT LOST',sub:box.you+' - '+box.bot,stats:[['ROUNDS WON',box.you],['ROUNDS LOST',box.bot],['DAMAGE DEALT',Math.round(stats.dmg)],['ACCURACY',acc()+'%'],['HEADSHOTS',stats.heads]]})},1600)}else{box.wait=2.4;box.round++}}
const acc=()=>stats.shots?Math.round(stats.hits/stats.shots*100):0;

function modeUpdate(dt){if(MODE==='br')return;
 for(const k in P.ammo)P.ammo[k]=999;P.wood=9999;if(MODE!=='box')P.hp=100;
 if(P.alive&&P.mode==='ground'&&P.pos.y<ARENA.y-1.3){const s=arenaSpawn();P.pos.set(s.x,ARENA.y,s.z);P.vel.set(0,0,0);notify('Back on the platform','#4de1ff')}
 for(const b of bots)if(b.dummy&&!b.alive&&b.respawn>0){b.respawn-=dt;if(b.respawn<=0){b.alive=true;b.hp=100;b.state='dummy';b.deadT=0;b.ch.root.rotation.x=0;b.ch.dt=0;b.dist=MODE==='aim'?rnd(14,80):rnd(12,60);placeDummy(b)}}
 if(MODE==='box'&&box.wait>0){box.wait-=dt;if(box.wait<=0&&!box.over)boxPlace()}
 if(MODE==='aim'&&!aim.done){aim.t-=dt;if(aim.t<=0){aim.done=true;endGame(true,{title:'TIME UP!',sub:'SCORE '+aim.score,stats:[['SCORE',aim.score],['ELIMINATIONS',stats.kills],['ACCURACY',acc()+'%'],['HEADSHOTS',aim.heads],['SHOTS FIRED',stats.shots]]})}}}
function modeHUD(){const pills=document.querySelectorAll('#topc .pill'),st=$('stormInfo');if(NET.on){netModeHUD(pills,st);return}
 if(MODE==='br'){pills[1].style.display=pills[2].style.display='';return}
 pills[1].style.display=pills[2].style.display='none';
 st.textContent=MODE==='free'?'FREEBUILD · UNLIMITED RESOURCES':MODE==='box'?`BOXFIGHT · ROUND ${box.round} · YOU ${box.you} - ${box.bot} BOT`:`AIM TRAINING · ${Math.max(0,Math.ceil(aim.t))}s · SCORE ${aim.score} · ACC ${acc()}%`}

/* ---- mode select UI ---- */
const MODENAME={br:'BATTLE ROYALE',free:'FREEBUILD',box:'BOXFIGHT 1v1',aim:'AIM TRAINING'};
function lobbyLabel(){const n=MODENAME[S.lastMode||'br'];$('lobTitle').textContent=n;$('lobMode').textContent=n}
function openModes(){menuPanel('modes');$('boxDiff').value=String(S.boxDiff|0)}
document.querySelectorAll('#modes .card[data-mode]').forEach(c=>c.addEventListener('click',()=>{S.boxDiff=+$('boxDiff').value;S.lastMode=c.dataset.mode;saveS();sfx.ui();closeMenuPanel();lobbyLabel()}));
$('boxDiff').addEventListener('click',e=>e.stopPropagation());
$('modeBack').onclick=()=>{sfx.ui();closeMenuPanel()};
