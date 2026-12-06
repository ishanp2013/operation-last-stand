/* ================= ONLINE MULTIPLAYER (client) =================
   The server (server/) is authoritative: health, damage, kills, building, loot, healing, storm and the winner.
   This file is the glue: it connects, sends our movement / shots / build requests, and applies what the server says.
   Offline play never touches any of this (NET.on === false).                                                     */
Object.assign(NET,{ws:null,id:0,players:new Map(),remotes:new Map(),remoteList:[],itemMap:new Map(),chestMap:new Map(),pend:new Map(),offset:0,rtt:0,ak:0,sendT:0,pingT:0,
 mode:null,goal:0,scores:[],alive:0,interp:.1,joinMsg:null,connecting:false,code:null,lobby:null,ended:false});
const r2n=v=>Math.round(v*100)/100;
const netTime=()=>performance.now()/1000+NET.offset;
const netRenderTime=()=>netTime()-NET.interp;
function netSend(o){if(NET.ws&&NET.ws.readyState===1)NET.ws.send(JSON.stringify(o))}
function defaultServerURL(){return(location.protocol==='http:'||location.protocol==='https:')?(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws':'ws://localhost:8080/ws'}

/* ---------- connect / leave ---------- */
function netConnect(join,onStatus){
 if(NET.ws)netLeave(true);NET.connecting=true;NET.joinMsg=join;NET.ended=false;
 let url=S.server||defaultServerURL();if(!/^wss?:\/\//.test(url))url=(location.protocol==='https:'?'wss://':'ws://')+url.replace(/^\/+/,'');
 let ws;try{ws=new WebSocket(url)}catch(e){onStatus&&onStatus('Could not open '+url);NET.connecting=false;return}
 NET.ws=ws;NET.lastJoin=join;onStatus&&onStatus('Connecting…');
 ws.onopen=()=>{NET.connecting=false;onStatus&&onStatus('Joining…');ws.send(JSON.stringify(Object.assign({t:'join',name:S.name||'Player',skin:COS.skin,pack:COS.pack,pick:COS.pick},join)));NET.pingT=0};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}netMsg(m)};
 ws.onerror=()=>{onStatus&&onStatus('Connection failed. Is the server running?')};
 ws.onclose=()=>{const was=NET.on||$('waiting')&&!$('waiting').classList.contains('hide');NET.connecting=false;if(NET.ws===ws){NET.ws=null;if(was&&!NET.ended){toast('Disconnected from server');netLeave(true);if(STATE!=='menu')toMenu()}else onStatus&&onStatus('Disconnected')}}}
function netAgain(){const j=NET.lastJoin;toMenu();menuPanel('waiting');netConnect(j,netStatus)}
function netLeave(silent){const ws=NET.ws;NET.ws=null;if(ws){try{ws.onclose=null;ws.close()}catch(e){}}
 for(const r of NET.remotes.values())scene.remove(r.ch.root);NET.remotes.clear();NET.remoteList.length=0;NET.players.clear();NET.itemMap.clear();NET.chestMap.clear();NET.pend.clear();NET.on=false;NET.lobby=null;
 const w=$('waiting');if(w)w.classList.add('hide')}

/* ---------- message router ---------- */
function netMsg(m){switch(m.t){
 case'welcome':NET.id=m.id;NET.mode=m.mode;NET.code=m.code;NET.offset=m.tm-performance.now()/1000;netPing();break;
 case'pong':{const rtt=performance.now()-m.c;NET.rtt=NET.rtt?NET.rtt*.7+rtt*.3:rtt;const off=m.tm+rtt/2000-performance.now()/1000;NET.offset=NET.offset?lerp(NET.offset,off,.3):off;break}
 case'err':toast(m.msg);netLeave(true);netStatus(m.msg);break;
 case'lobby':netLobby(m);break;
 case'start':netStartMatch(m);break;
 case'join':NET.players.set(m.id,{name:m.name,outfit:m.outfit});feed(`<b>${esc(m.name)}</b> joined`);break;
 case'leave':{const p=NET.players.get(m.id);if(p&&NET.on)feed(`<b>${esc(p.name)}</b> left`);netDropRemote(m.id);NET.players.delete(m.id);break}
 case'snap':netSnap(m);break;
 case'vit':P.hp=m.hp;P.shield=m.sh;P.armor=m.ar;P.armorT=m.at;P.wood=m.wd;if(m.it){Object.assign(P.items,m.it);if(uiOpen==='inv')renderInv()}break;
 case'hit':{hitMarker(!!m.h);if(m.d>0){stats.dmg+=m.d;stats.hits++;if(m.h)stats.heads++;const r=NET.remotes.get(m.v),p=m.p||(r?[r.pos.x,r.pos.y+1.6,r.pos.z]:null);if(p)dmgNum({x:p[0],y:p[1],z:p[2]},m.d,!!m.h)}break}
 case'dmg':netHurtFX(m);break;
 case'died':netDied(m);break;
 case'respawn':netRespawn(m);break;
 case'respawned':{const r=NET.remotes.get(m.id);if(r){r.dead=false;r.ch.dt=0;r.ch.puffed=false;r.ch.root.scale.set(1,1,1);r.buf.length=0;r.pos.set(m.x,m.y,m.z);spawnFX(r.ch,m.x,m.y,m.z)}break}
 case'score':NET.scores=m.s;break;
 case'iAdd':for(const a of m.i)netAddItem(a);break;
 case'iDel':{const o=NET.itemMap.get(m.id);if(o){removeItem(o);NET.itemMap.delete(m.id)}break}
 case'pickOk':{const o=NET.itemMap.get(m.i[0]);if(o){applyPickup(o);NET.itemMap.delete(m.i[0])}break}
 case'pickNo':{const o=NET.itemMap.get(m.id);if(o){o.pend=0;if(!o.active)NET.itemMap.delete(m.id)}break}
 case'chOpen':{const c=NET.chestMap.get(m.id);if(c&&!c.open){c.open=true;_o.position.set(0,-999,0);_o.scale.setScalar(0);_o.updateMatrix();CHM.setMatrixAt(c.idx,_o.matrix);CHM.instanceMatrix.needsUpdate=true;FX.sparks({x:c.x,y:c.y+.6,z:c.z},16,1,.85,.2);sfx.pickup()}break}
 case'harv':P.shakeT=Math.max(P.shakeT,.1);sfx.build();notify(m.k==='tree'?'+10 Wood':'+4 Wood','#c9a06a');break;
 case'bAck':{const s=NET.pend.get(m.key);NET.pend.delete(m.key);if(s)s.sid=m.id;break}
 case'bNo':{const s=NET.pend.get(m.key);NET.pend.delete(m.key);if(s&&builds.includes(s))destroyPiece(s);break}
 case'bAdd':netAddPiece(m.b);break;
 case'bHp':{const s=builds.find(b=>b.sid===m.id);if(s){s.hp=m.hp;s.mat.color.setScalar(.5+.5*clamp(m.hp/s.max,0,1))}break}
 case'bDel':{for(const id of m.ids){const s=builds.find(b=>b.sid===id);if(s)destroyPiece(s)}if(m.collapse)notify('Structure collapsed!','#ff9a5a');break}
 case'bEdit':{const s=builds.find(b=>b.sid===m.id);if(s){s.holes=m.holes;clearPiece(s);fillPiece(s)}break}
 case'storm':netStorm(m.s);break;
 case'prj':{const d=new V3(m.d[0],m.d[1],m.d[2]);spawnProj(m.k==='r'?'rocket':'gren',m.o[0]-d.x*.8,m.o[1]-d.y*.8+.1,m.o[2]-d.z*.8,d,{net:true});break}
 case'boom':{FX.boom({x:m.x,y:m.y,z:m.z},m.r);sfx.boom(m.x,m.z);boomL.position.set(m.x,m.y+2,m.z);boomL.intensity=6;const dist=Math.hypot(m.x-camera.position.x,m.z-camera.position.z);P.shakeT=Math.max(P.shakeT,clamp(1-dist/60,0,1)*.9);break}
 case'corr':P.pos.set(m.x,m.y,m.z);P.vel.set(0,0,0);NET.ak=m.id;break;
 case'end':netEnd(m);break}}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function netPing(){netSend({t:'ping',c:performance.now()})}
const nameOf=id=>id===NET.id?'You':(NET.players.get(id)||{name:'Someone'}).name;

/* ---------- lobby / waiting room ---------- */
function netStatus(t){const s=$('onStatus');if(s)s.textContent=t||''}
function netLobby(m){NET.lobby=m;menuPanel('waiting');const mn={br:'Battle Royale',ffa:'Arena Free-for-all',duel:'Duel'}[m.mode]||m.mode;
 $('wTitle').textContent=mn;$('wCount').textContent=`${m.n} / ${m.cap} players`;
 $('wInfo').textContent=m.n<m.min?`Waiting for players… (${m.min} needed to start)`:`Match starts in ${m.cd}s`;
 $('wCode').textContent=NET.code?'Room code: '+NET.code+'  (share it with friends)':'';
 $('wList').innerHTML=m.names.map(n=>`<div class="wp">${esc(n)}</div>`).join('')}
/* ---------- match start ---------- */
function netStartMatch(m){
 NET.on=true;NET.mode=m.mode;NET.goal=m.goal;NET.id=m.you;NET.scores=m.scores||[];NET.ended=false;NET.ak=0;NET.alive=m.players.length;
 NET.players.clear();for(const p of m.players)NET.players.set(p.id,p);
 const br=m.mode==='br';MODE=br?'br':'net';initAudio();sfx.ui();clearBuilds();clearItems();for(const d of drops)scene.remove(d.g);drops=[];PA.clear();PN.clear();for(const p of PR){p.on=false;p.m.visible=false}
 for(const b of bots)scene.remove(b.ch.root);bots.length=0;for(const v of vehicles)scene.remove(v.g);vehicles.length=0;
 for(const r of NET.remotes.values())scene.remove(r.ch.root);NET.remotes.clear();NET.remoteList.length=0;NET.itemMap.clear();NET.chestMap.clear();NET.pend.clear();
 resetPlayer();closeMenuPanel();setArena(!br);stormMesh.visible=br;$('mmw').style.display=br?'block':'none';
 stormInit();
 if(br){Object.assign(blimp,{ax:m.blimp.ax,az:m.blimp.az,dx:m.blimp.dx,dz:m.blimp.dz,T:m.blimp.T,alt:m.blimp.alt});blimp.t=m.t0+Math.max(0,netTime()-m.tm);P.yaw=Math.atan2(-blimp.dx,-blimp.dz);P.pitch=-.1;blimpUpdate(0);
  Object.assign(storm,m.storm);for(const a of m.items_)netAddItem(a);for(const c of m.chests){const o=addChest(c[1],c[2],c[3],1,!!c[5]);o.sid=c[0];if(c[4]){o.open=true;_o.position.set(0,-999,0);_o.scale.setScalar(0);_o.updateMatrix();CHM.setMatrixAt(o.idx,_o.matrix)}NET.chestMap.set(c[0],o)}CHM.instanceMatrix.needsUpdate=true}
 else{blimp.t=999;blimpUpdate(0);storm.state='final';storm.r=storm.tr=1e5;storm.cx=storm.cz=0;P.mode='ground';P.onGround=true;P.pos.set(m.pos[0],m.pos[1],m.pos[2]);P.yaw=0;P.pitch=0;P.third=S.view==='third';for(const b of m.builds||[])netAddPiece(b)}
 netLoadout(m.owned,m.items,m.unl,m.wood);
 ['menu','end','pause','settings','howto','inv','map','specbar','online','waiting'].forEach(i=>$(i)&&$(i).classList.add('hide'));$('hud').classList.remove('hide');STATE='playing';uiOpen=null;lastHud={};
 if(!br)spawnFX(playerChar,P.pos.x,P.pos.y,P.pos.z);
 notify(br?'Operation Last Stand — last one standing wins':m.modeName+' — first to '+m.goal+' eliminations','#ffcc33');requestLock();buildVMGun()}
/* inventory from the server's view of what we own */
function netLoadout(owned,items,unl,wood){
 const slots=[{id:'pk',rar:0,mag:0}],seen=owned.filter(o=>o[0]!=='pk');for(let i=0;i<seen.length&&slots.length<6;i++)slots.push({id:seen[i][0],rar:+seen[i][1],mag:W[seen[i][0]].mag});while(slots.length<6)slots.push(null);
 P.slots=slots;P.cur=slots[1]?1:0;P.switchT=0;P.reloading=false;Object.assign(P.items,{bandage:0,medkit:0,mini:0,big:0,grenade:0},items||{});if(wood!=null)P.wood=wood;
 P.ammo=unl?{light:999,medium:999,shell:999,heavy:999,rocket:999}:{light:0,medium:0,shell:0,heavy:0,rocket:0}}
function netAddItem(a){const o=spawnItem({cat:a[1],id:a[2],rar:a[3],n:a[4],mag:a[5],x:a[6],y:a[7],z:a[8],sid:a[0]});if(o)NET.itemMap.set(a[0],o)}
function netAddPiece(b){if(builds.some(s=>s.sid===b.id))return;const o={type:b.pc,x:b.x,z:b.z,y0:b.y0,axis:b.ax,h:b.h,dx:b.dx,dz:b.dz,base:b.base,key:b.key,hp:b.hp,sid:b.id};o.bb=bbOf(o);const s=spawnPiece(o,P);if(b.holes){s.holes=b.holes;clearPiece(s);fillPiece(s)}if(b.hp<s.max)s.mat.color.setScalar(.5+.5*clamp(b.hp/s.max,0,1))}
function netBuild(s){NET.pend.set(s.key,s);netSend({t:'build',pc:s.type,yaw:r2n(P.yaw),pitch:r2n(P.pitch),x:r2n(P.pos.x),y:r2n(P.pos.y),z:r2n(P.pos.z),key:s.key})}
function netStorm(s){if(!s)return;const old=storm.state,oph=storm.ph;Object.assign(storm,s);if(old!==s.state||oph!==s.ph){if(s.state==='shrink'){notify('THE STORM IS CLOSING IN!','#c78bff');sfx.warn()}else if(s.state==='wait'&&oph!==s.ph)notify('Safe zone shrinks in '+Math.round(s.t)+'s','#c78bff');else if(s.state==='final')notify('FINAL STORM','#ff4d6d')}}
function netStormLocal(dt){const s=storm;if(s.state==='final')return;s.t=Math.max(0,s.t-dt);if(s.state==='shrink'){const k=1-clamp(s.t/PH[s.ph][1],0,1);s.cx=lerp(s.fx,s.tx,k);s.cz=lerp(s.fz,s.tz,k);s.r=lerp(s.fr,s.tr,k)}}

/* ---------- items ---------- */
function pickupFits(o){switch(o.cat){case 0:return true;case 1:return P.ammo[o.id]<AMMO_CAP[o.id];case 2:case 3:case 5:return P.items[o.id]<ITEM_CAP[o.id];case 4:return P.armorT<o.n||P.armor<=0;default:return P.wood<500}}
function netPickup(o){if(!pickupFits(o)){notify('Inventory full','#ff8888');return false}if(o.pend)return false;o.pend=1;setTimeout(()=>{o.pend=0},600);netSend({t:'pickup',id:o.sid});return true}
function netDrop(spec,x,y,z){netSend({t:'dropi',c:spec.cat,d:spec.id,r:spec.rar|0,n:spec.n|0,x:r2n(x),y:r2n(y),z:r2n(z)})}

/* ---------- other players ---------- */
function netRemote(id){let r=NET.remotes.get(id);if(r)return r;const info=NET.players.get(id)||{name:'Player',outfit:{}},o=info.outfit||{};
 const ch=makeChar(Object.assign({},findC(OUTFITS,o.skin),{pack:o.pack||'pack'}));ch.para=parachuteMesh();ch.para.visible=false;ch.root.add(ch.para);scene.add(ch.root);
 const cv=document.createElement('canvas');cv.width=256;cv.height=48;const x=cv.getContext('2d');x.font='bold 30px Segoe UI,Arial';x.textAlign='center';x.lineWidth=6;x.strokeStyle='rgba(0,0,0,.85)';x.strokeText(info.name,128,34);x.fillStyle='#fff';x.fillText(info.name,128,34);
 const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false,fog:false}));tag.scale.set(2.6,.49,1);tag.position.y=2.45;tag.renderOrder=9;ch.root.add(tag);
 r={id,name:info.name,ch,tag,buf:[],pos:new V3(),yaw:0,pitch:0,alive:true,dead:false,deadT:0,remote:true,flags:0,hp:100,shield:0,speed:0,seen:0,wid:'pk',rar:0};NET.remotes.set(id,r);NET.remoteList.push(r);return r}
function netDropRemote(id){const r=NET.remotes.get(id);if(!r)return;scene.remove(r.ch.root);NET.remotes.delete(id);const i=NET.remoteList.indexOf(r);if(i>=0)NET.remoteList.splice(i,1)}
function netSnap(m){NET.alive=m.a;const seen=new Set();
 for(const e of m.p){const id=e[0];if(id===NET.id)continue;seen.add(id);const r=netRemote(id);if(r.dead)continue;r.seen=netTime();
  r.buf.push({t:m.tm,x:e[1],y:e[2],z:e[3],yaw:e[4],pitch:e[5],f:e[6],w:e[7],r:e[8],s:e[9]});if(r.buf.length>14)r.buf.shift()}
 for(const r of NET.remoteList)if(!seen.has(r.id)&&!r.dead&&netTime()-r.seen>.6)r.hidden=true}
function netUpdateRemotes(dt){const rt=netRenderTime();
 for(const r of NET.remoteList){const ch=r.ch,b=r.buf;
  if(r.dead){r.deadT+=dt;animChar(ch,dt,{spd:0,dead:true});ch.root.position.copy(r.pos);r.tag.visible=false;if(r.deadT>3)ch.root.visible=false;continue}
  if(!b.length){ch.root.visible=false;continue}
  let a=b[0],c=b[b.length-1];for(let i=b.length-1;i>0;i--)if(b[i-1].t<=rt){a=b[i-1];c=b[i];break}
  const k=c.t>a.t?clamp((rt-a.t)/(c.t-a.t),0,1):1;r.pos.set(lerp(a.x,c.x,k),lerp(a.y,c.y,k),lerp(a.z,c.z,k));r.yaw=a.yaw+wrapA(c.yaw-a.yaw)*k;r.pitch=lerp(a.pitch,c.pitch,k);r.speed=c.s;r.flags=c.f;r.wid=c.w;r.rar=c.r;
  const mode=r.flags&7,hide=mode===1||(netTime()-r.seen>.6);r.hidden=hide;ch.root.visible=!hide;if(hide)continue;
  ch.root.position.copy(r.pos);ch.root.rotation.y=r.yaw;ch.para.visible=mode===3;setGun(ch,r.wid,r.rar);
  animChar(ch,dt,{spd:r.speed,aim:true,fire:(r.flags&16)?1:0,crouch:(r.flags&8)?1:0,air:mode===2||mode===3,dead:false});
  if(ch.hasGun){ch.parts.armR.rotation.x+=r.pitch*.8;ch.parts.armL.rotation.x+=r.pitch*.8}ch.parts.head.rotation.x=r.pitch*.7;
  const d=Math.hypot(r.pos.x-camera.position.x,r.pos.z-camera.position.z);r.tag.visible=d<90}}

/* ---------- combat feedback ---------- */
function netHurtFX(m){rumble(.6,.4,160);P.flinch=.3;sfx.hurt();P.shakeT=Math.max(P.shakeT,.35);$('dmgv').style.opacity=.9;
 if(m.sx!=null){const ang=Math.atan2(-(m.sx-P.pos.x),-(m.sz-P.pos.z)),rel=wrapA(ang-P.yaw),el=document.createElement('div');el.className='dd';el.style.transform=`rotate(${-rel*180/Math.PI}deg)`;el.innerHTML='<i></i>';$('dd').appendChild(el);setTimeout(()=>el.remove(),1300)}}
function netDied(m){const vn=nameOf(m.v),kn=m.k>=0?nameOf(m.k):'',wn=m.w&&W[m.w]?W[m.w].name:'';
 if(m.storm)feed(`<b>${esc(vn)}</b> was eliminated by the storm`);else if(m.k>=0)feed(`<b>${esc(kn)}</b> eliminated <b>${esc(vn)}</b>${wn?' · '+esc(wn):''}${m.h?' · headshot':''}`);else feed(`<b>${esc(vn)}</b> was eliminated`);
 if(m.k===NET.id&&m.v!==NET.id){stats.kills++;sfx.kill();hitMarker(true)}
 if(m.v===NET.id){if(!P.alive)return;P.alive=false;P.mode='dead';P.hp=0;cancelChan();endEdit();sfx.lose();rumble(1,.6,400);P.placement=m.pl||1;
  if(NET.mode==='br')setTimeout(()=>{if(STATE==='playing'&&!NET.ended)endGame(false)},2200);else notify('Eliminated by '+(kn||'the void')+' — respawning…','#ff6b6b')}
 else{const r=NET.remotes.get(m.v);if(r){r.dead=true;r.deadT=0;r.ch.dt=0;r.ch.puffed=false}}}
function netRespawn(m){P.alive=true;P.mode='ground';P.hp=100;P.shield=0;P.armor=0;P.vel.set(0,0,0);P.pos.set(m.pos[0],m.pos[1],m.pos[2]);P.pitch=0;P.onGround=true;P.third=S.view==='third';P.edit=null;P.build.on=false;
 netLoadout(m.owned,m.items,true,9999);buildVMGun();spawnFX(playerChar,P.pos.x,P.pos.y,P.pos.z);playerChar.dt=0;playerChar.puffed=false;playerChar.root.scale.set(1,1,1);notify('Respawned','#4de1ff')}
function netEnd(m){NET.ended=true;const me=m.board.find(b=>b.id===NET.id)||{kills:0,dmg:0,deaths:0,placement:0},win=m.winner===NET.id,wn=m.winner>=0?((m.board.find(b=>b.id===m.winner)||{}).name||nameOf(m.winner)):'nobody';
 if(NET.mode==='br'){if(win){P.placement=1;endGame(true)}else if(STATE!=='lost'&&STATE!=='won'){endGame(false,{title:'MATCH OVER',sub:wn+' WON',stats:[['ELIMINATIONS',stats.kills],['DAMAGE DEALT',Math.round(me.dmg)],['PLACEMENT','#'+(me.placement||'-')],['WINNER',wn]]})}else{$('endS').textContent='WINNER: '+wn.toUpperCase()}}
 else endGame(win,{title:win?'YOU WIN!':'MATCH OVER',sub:wn+' reached the goal',stats:[['ELIMINATIONS',me.kills],['DEATHS',me.deaths],['DAMAGE DEALT',Math.round(me.dmg)],['WINNER',wn]]});
 NET.on=true;setTimeout(()=>{netLeave(true)},400)}
function netModeHUD(pills,st){if(MODE==='br'){pills[1].style.display=pills[2].style.display='';return}pills[1].style.display=pills[2].style.display='none';
 const me=NET.scores.find(s=>s[0]===NET.id),top=NET.scores.slice().sort((a,b)=>b[1]-a[1])[0];st.textContent=`${NET.mode==='duel'?'DUEL':'ARENA'} · FIRST TO ${NET.goal} · YOU ${me?me[1]:0}${top?' · LEADER '+nameOf(top[0]).toUpperCase()+' '+top[1]:''}`}
function netSpecList(){return NET.remoteList.filter(r=>!r.dead&&!r.hidden)}

/* ---------- per-frame ---------- */
function netUpdate(dt){if(!NET.on)return;
 if(netTime()-NET.pingT>2){NET.pingT=netTime();netPing()}
 netUpdateRemotes(dt);
 if(STATE==='playing'&&P.alive&&performance.now()-NET.sendT>=50){NET.sendT=performance.now();const w=curW();
  netSend({t:'st',x:r2n(P.pos.x),y:r2n(P.pos.y),z:r2n(P.pos.z),yaw:r2n(P.yaw),pitch:r2n(P.pitch),m:{ground:0,bus:1,fall:2,glide:3}[P.mode]||0,c:P.crouching?1:0,a:P.ads>.5?1:0,w:w?w.id:'pk',r:w?w.rar:0,ak:NET.ak})}}

/* ---------- menu UI ---------- */
let onMode='br';
function openOnline(){menuPanel('online');$('onName').value=S.name||'';$('onServer').value=S.server||'';netStatus('');renderOnModes()}
function renderOnModes(){document.querySelectorAll('#onModes .card').forEach(c=>c.classList.toggle('on',c.dataset.m===onMode))}
function onGo(extra){S.name=($('onName').value||'').replace(/[^\w \-.!]/g,'').trim().slice(0,16);S.server=$('onServer').value.trim();saveS();initAudio();sfx.ui();netConnect(Object.assign({mode:onMode},extra),netStatus)}
$('bOnline').onclick=()=>{initAudio();sfx.ui();openOnline()};
$('onBack').onclick=()=>{sfx.ui();netLeave(true);closeMenuPanel()};
$('onModes').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c)return;onMode=c.dataset.m;sfx.ui();renderOnModes()});
$('onQuick').onclick=()=>onGo({});
$('onCreate').onclick=()=>onGo({create:true});
$('onJoin').onclick=()=>{const c=($('onCode').value||'').trim().toUpperCase();if(c.length<4)return netStatus('Enter the 4-letter room code');onGo({code:c})};
$('wLeave').onclick=()=>{sfx.ui();netLeave(true);closeMenuPanel()};
