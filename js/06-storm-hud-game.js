
/* ================= STORM ================= */
let storm={ph:0,state:'wait',t:60,cx:0,cz:0,r:650,fx:0,fz:0,fr:650,tx:0,tz:0,tr:420,tick:0,warned:{}},stormK=0;
function pickNext(i){const tr=PH[i][2],maxOff=Math.max(0,storm.r-tr)*.7;let x=storm.cx,z=storm.cz;for(let k=0;k<30;k++){const a=Math.random()*6.283,rd=Math.sqrt(Math.random())*maxOff;x=storm.cx+Math.cos(a)*rd;z=storm.cz+Math.sin(a)*rd;if(hAt(x,z)>1.5&&Math.hypot(x,z)<470)break}storm.tx=x;storm.tz=z;storm.tr=tr}
function stormInit(){storm={ph:0,state:'wait',t:PH[0][0],cx:0,cz:0,r:650,fx:0,fz:0,fr:650,tx:0,tz:0,tr:PH[0][2],tick:0,warned:{}};pickNext(0)}
function stormUpdate(dt){if(NET.on){netStormLocal(dt);return}const s=storm;if(s.state==='final')return;s.t-=dt;
 if(s.state==='wait'){if(s.t<=0){s.state='shrink';s.t=PH[s.ph][1];s.fx=s.cx;s.fz=s.cz;s.fr=s.r;notify('THE STORM IS CLOSING IN!','#c78bff');sfx.warn()}
  else{const k=s.ph+'_'+(s.t<30?30:s.t<10?10:99);if(s.t<30&&!s.warned[s.ph+'a']){s.warned[s.ph+'a']=1;notify('Storm closing in 30 seconds','#c78bff');tone(500,.3,'sawtooth',.2)}}}
 else{const k=1-clamp(s.t/PH[s.ph][1],0,1);s.cx=lerp(s.fx,s.tx,k);s.cz=lerp(s.fz,s.tz,k);s.r=lerp(s.fr,s.tr,k);
  if(s.t<=0){s.cx=s.tx;s.cz=s.tz;s.r=s.tr;s.ph++;if(s.ph>=PH.length){s.ph=PH.length-1;s.state='final';notify('FINAL STORM','#ff4d6d')}else{s.state='wait';s.t=PH[s.ph][0];pickNext(s.ph);notify('Safe zone shrinks in '+s.t+'s','#c78bff')}}}
 s.tick-=dt;if(s.tick<=0){s.tick=1;const dm=PH[Math.min(s.ph,PH.length-1)][3];
  if(P.alive&&P.mode!=='bus'&&Math.hypot(P.pos.x-s.cx,P.pos.z-s.cz)>s.r){P.hp-=dm;$('dmgv').style.opacity=.5;sfx.hurt();if(P.hp<=0){P.hp=0;playerDie('storm')}}
  for(const b of bots)if(b.alive&&b.state!=='drop'&&b.state!=='bus'&&Math.hypot(b.pos.x-s.cx,b.pos.z-s.cz)>s.r)hurtBot(b,dm,'storm',false)}}
function stormVisual(dt){stormMesh.scale.set(Math.max(storm.r,.5),1,Math.max(storm.r,.5));stormMesh.position.x=storm.cx;stormMesh.position.z=storm.cz;stormTex.offset.y+=dt*.1;stormTex.offset.x+=dt*.01;
 ringMesh.visible=storm.state==='wait';ringMesh.scale.set(Math.max(storm.tr,.5),1,Math.max(storm.tr,.5));ringMesh.position.x=storm.tx;ringMesh.position.z=storm.tz;
 const out=P.alive&&Math.hypot(camera.position.x-storm.cx,camera.position.z-storm.cz)>storm.r;stormK=lerp(stormK,out?1:0,Math.min(1,dt*2));$('stv').style.opacity=stormK;
 const fc=new Color(0xcfe8ff).lerp(new Color(0x7a3fb0),stormK*.8);scene.fog.color.copy(fc);scene.fog.far=lerp(QUAL[S.quality].fog,150,stormK);renderer.setClearColor(fc);
 if(out&&Math.random()<.6)for(let i=0;i<2;i++)PA.spawn(camera.position.x+rnd(-15,15),camera.position.y+rnd(-3,8),camera.position.z+rnd(-15,15),rnd(-3,3),rnd(0,3),rnd(-3,3),rnd(.5,1),.4,.7,.4,1,.8)}

/* ================= HUD ================= */
function notify(t,c='#fff'){const d=document.createElement('div');d.textContent=t;d.style.color=c;$('msgs').appendChild(d);while($('msgs').children.length>4)$('msgs').firstChild.remove();setTimeout(()=>d.remove(),2600)}
function feed(h){const d=document.createElement('div');d.innerHTML=h;$('feed').appendChild(d);while($('feed').children.length>6)$('feed').firstChild.remove();setTimeout(()=>d.remove(),6000)}
const PIECE_ICO=['<svg viewBox="0 0 40 40"><path d="M10 5h20v30H10z" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="2.5"/><path d="M10 15h20M10 25h20M20 5v30" stroke="#fff" stroke-width="1.3" opacity=".7"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M4 22l16-9 16 9-16 9z" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="2.5"/><path d="M12 17.5l16 9M28 17.5l-16 9" stroke="#fff" stroke-width="1.3" opacity=".7"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M5 33h30V29h-6v-5h-6v-5h-6v-5h-6V9z" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" transform="translate(0,0)"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M5 33L20 7l15 26z" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>'];
(function(){let h='';for(let r=0;r<3;r++)for(let d=0;d<360;d+=15){const x=(d+r*360)*2,card=['N','NE','E','SE','S','SW','W','NW'][d/45];h+=d%45===0?`<span class="c" style="left:${x}px">${card}</span>`:`<span class="n" style="left:${x}px">${d}</span>`}$('cstrip').innerHTML=h})();
function dmgNum(p,amt,head){const v=new V3(p.x,p.y,p.z).project(camera);if(v.z>1)return;const d=document.createElement('div');d.className='dn'+(head?' hd':'');d.textContent=Math.round(amt);
 d.style.left=((v.x*.5+.5)*innerWidth+rnd(-26,26))+'px';d.style.top=((-v.y*.5+.5)*innerHeight-10+rnd(-12,6))+'px';$('dnums').appendChild(d);setTimeout(()=>d.remove(),900)}
function hitMarker(k){const h=$('hit');h.className=k?'k':'';h.style.opacity=1;setTimeout(()=>h.style.opacity=0,120);if(!k)sfx.hit()}
let lastHud={};const setT=(id,v)=>{if(lastHud[id]!==v){lastHud[id]=v;$(id).textContent=v}};
const mmx=$('mm').getContext('2d');let mapCv;
function buildMapTex(){mapCv=document.createElement('canvas');mapCv.width=mapCv.height=512;const x=mapCv.getContext('2d'),id=x.createImageData(512,512);
 for(let py=0;py<512;py++)for(let px=0;px<512;px++){const wx=(px/512-.5)*WS,wz=(py/512-.5)*WS,gi=Math.round((wz+WS/2)/WS*SEG)*GW+Math.round((wx+WS/2)/WS*SEG),h=HG[gi],o=(py*512+px)*4;
  let r,g,b;if(h<0){const d=clamp(-h/6,0,1);r=40-d*25;g=130-d*70;b=200-d*60}else{r=COLS[gi*3]*255;g=COLS[gi*3+1]*255;b=COLS[gi*3+2]*255;const sh=clamp((HG[Math.min(gi+GW+1,HG.length-1)]-HG[gi])*.06,-.3,.3);r*=1+sh;g*=1+sh;b*=1+sh}
  id.data[o]=r;id.data[o+1]=g;id.data[o+2]=b;id.data[o+3]=255}x.putImageData(id,0,0)}
let waypoint=null;
function drawZone(c,sc,cx,cz){c.save();c.fillStyle='rgba(130,40,200,.35)';c.beginPath();c.rect(-2000,-2000,4000,4000);c.arc(storm.cx,storm.cz,Math.max(storm.r,.1),0,6.283,true);c.fill('evenodd');c.restore();
 c.lineWidth=2/sc;c.strokeStyle='#c78bff';c.beginPath();c.arc(storm.cx,storm.cz,Math.max(storm.r,.1),0,6.283);c.stroke();if(storm.state==='wait'){c.strokeStyle='#fff';c.beginPath();c.arc(storm.tx,storm.tz,Math.max(storm.tr,.1),0,6.283);c.stroke()}}
function drawMini(){const c=mmx,k=.38;c.clearRect(0,0,200,200);c.save();c.translate(100,100);c.rotate(P.yaw);c.scale(k,k);c.translate(-P.pos.x,-P.pos.z);c.drawImage(mapCv,-WS/2,-WS/2,WS,WS);drawZone(c,k);
 if(waypoint){c.fillStyle='#ffcc33';c.beginPath();c.arc(waypoint.x,waypoint.z,6/k,0,6.283);c.fill()}for(const v of vehicles){c.fillStyle='#fff';c.fillRect(v.pos.x-3/k,v.pos.z-3/k,6/k,6/k)}c.restore();
 c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=1.5;c.beginPath();c.moveTo(100,89);c.lineTo(107,108);c.lineTo(100,104);c.lineTo(93,108);c.closePath();c.fill();c.stroke()}
function drawBigMap(){const cv=$('bigmap'),sz=Math.floor(Math.min(innerWidth,innerHeight)*.86);if(cv.width!==sz){cv.width=cv.height=sz}const c=cv.getContext('2d'),sc=sz/WS;c.clearRect(0,0,sz,sz);c.save();c.scale(sc,sc);c.translate(WS/2,WS/2);c.drawImage(mapCv,-WS/2,-WS/2,WS,WS);drawZone(c,sc);
 for(const ch of chests)if(!ch.open&&ch.air){c.fillStyle='#ff6a00';c.fillRect(ch.x-6,ch.z-6,12,12)}if(waypoint){c.fillStyle='#ffcc33';c.beginPath();c.arc(waypoint.x,waypoint.z,8,0,6.283);c.fill()}
 c.font='bold '+(13/sc)+'px Segoe UI';c.textAlign='center';c.lineWidth=3/sc;c.strokeStyle='#000';c.fillStyle='#fff';for(const p of POIS){c.strokeText(p.name,p.x,p.z);c.fillText(p.name,p.x,p.z)}
 c.save();c.translate(P.pos.x,P.pos.z);c.rotate(-P.yaw);c.fillStyle='#4de1ff';c.strokeStyle='#000';c.lineWidth=2/sc;c.beginPath();c.moveTo(0,-14);c.lineTo(9,10);c.lineTo(0,5);c.lineTo(-9,10);c.closePath();c.fill();c.stroke();c.restore();c.restore()}
$('bigmap').addEventListener('click',e=>{const r=e.target.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*WS,z=((e.clientY-r.top)/r.height-.5)*WS;waypoint=waypoint&&Math.hypot(waypoint.x-x,waypoint.z-z)<30?null:{x,z};sfx.ui()});
function updateHUD(){const w=curW(),d=w?W[w.id]:null;
 $('hpb').style.width=P.hp+'%';$('shb').style.width=P.shield+'%';$('arb').style.width=P.armor+'%';setT('hpt',Math.ceil(P.hp));setT('sht',Math.ceil(P.shield));setT('art',P.armor>0?['','LIGHT','COMBAT','HEAVY'][P.armorT]+' '+Math.ceil(P.armor):'');
 const st=storm.state==='wait'?'STORM CLOSES IN ':storm.state==='shrink'?'STORM SHRINKING ':'FINAL STORM ';const tt=Math.max(0,Math.ceil(storm.t));setT('stormInfo',(storm.state==='final'?st:st+Math.floor(tt/60)+':'+String(tt%60).padStart(2,'0'))+' · PHASE '+(storm.ph+1));
 setT('alive',NET.on?NET.alive:botsAlive()+(P.alive?1:0));setT('kills',stats.kills);
 if(P.build.on){setT('ammoN','BUILD');setT('ammoW',BNAME[P.build.piece]+' · '+P.wood+' wood')}
 else if(!w||!d||d.melee){setT('ammoN','—');setT('ammoW',w?wname(w):'')}else{const a=P.ammo[d.ammo];$('ammoN').innerHTML=w.mag+' <small>/ '+a+'</small>';setT('ammoW',(P.reloading?'RELOADING... ':'')+wname(w).toUpperCase())}
 let hb='';for(let i=0;i<6;i++){const s=P.slots[i],on=i===P.cur&&!P.build.on;hb+=`<div class="hs ${on?'on':''} ${s?'full':''}" style="--rc:${s?RCSS[s.rar]:'#6a7ea8'}"><b>${i+1}</b><span class="ico">${s?W[s.id].s:''}</span><em>${s?(s.id==='pk'?'∞':s.mag):''}</em></div>`}
 if(lastHud.hb!==hb){lastHud.hb=hb;$('hotbar').innerHTML=hb}
 let pb='';for(let i=0;i<4;i++)pb+=`<div class="pc ${P.build.on&&i===P.build.piece?'on':''}"><b>${keyLabel(['wall','floor','ramp','cover'][i])}</b>${PIECE_ICO[i]}</div>`;if(lastHud.pb!==pb){lastHud.pb=pb;$('pieces').innerHTML=pb}
 const hd=((-P.yaw*57.2958)%360+360)%360;$('cstrip').style.transform=`translateX(${(150-(hd+360)*2).toFixed(1)}px)`;
 const cn=`<span>🩹 ${P.items.bandage}</span><span>➕ ${P.items.medkit}</span><span>🧪 ${P.items.mini}</span><span>🔷 ${P.items.big}</span><span>💣 ${P.items.grenade}</span><span>🪵 ${P.wood}</span>`;if(lastHud.cn!==cn){lastHud.cn=cn;$('cons').innerHTML=cn}
 $('dmgv').style.opacity=Math.max(0,parseFloat($('dmgv').style.opacity||0)-.02);drawMini()}
function findInteract(){if(P.mode!=='ground')return null;let best=null,bd=2.8;const p=P.pos;
 for(const o of items){const dx=o.x-p.x,dz=o.z-p.z,dy=o.y-p.y;if(Math.abs(dy)>3)continue;const d=Math.hypot(dx,dz);if(d<bd){bd=d;best={t:'item',o,label:itemName(o),col:RCSS[o.rar]}}}
 for(const c of chests){if(c.open)continue;const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<3&&Math.abs(c.y-p.y)<3&&d<bd+.5){bd=d;best={t:'chest',o:c,label:c.air?'Open Supply Drop':'Open Chest',col:'#ffb000'}}}
 for(const v of vehicles){if(v.driver)continue;const d=Math.hypot(v.pos.x-p.x,v.pos.z-p.z);if(d<4&&d<bd+1){bd=d;best={t:'veh',o:v,label:'Drive '+({car:'Car',jeep:'Off-Road Jeep',boat:'Boat'})[v.kind],col:'#4de1ff'}}}
 return best}
let curInt=null;
function updatePrompt(){curInt=P.alive&&!uiOpen?findInteract():null;const el=$('prompt');if(curInt){el.classList.remove('hide');el.innerHTML=`<span style="color:#ffcc33">[${keyLabel('interact')}]</span> <span style="color:${curInt.col}">${curInt.label}</span>`}else el.classList.add('hide')}
function interact(){if(!curInt)return;const c=curInt;if(c.t==='item')pickupItem(c.o);else if(c.t==='chest')openChest(c.o,false);else if(c.t==='veh')enterVehicle(c.o)}

/* ================= AIRDROPS ================= */
let drops=[],nextDrop=0;
function spawnAirdrop(){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*Math.max(20,storm.tr*.8),x=storm.tx+Math.cos(a)*r*.6,z=storm.tz+Math.sin(a)*r*.6;const g=new Group();g.add(mk(UB,0xff8a00,0,0,0,1.6,1.6,1.6));g.add(mk(UB,0xffffff,0,0,0,1.65,.3,1.65));const c=new THREE.Mesh(new THREE.SphereGeometry(3,10,6,0,6.28,0,1.5),new THREE.MeshLambertMaterial({color:0xff4d4d,side:THREE.DoubleSide}));c.position.y=4.5;g.add(c);g.position.set(x,300,z);scene.add(g);drops.push({g,x,z,landed:false});notify('SUPPLY DROP INCOMING','#ff8a00');sfx.warn()}
function updateDrops(dt){for(const d of drops){if(!d.landed){d.g.position.y-=18*dt;const gy=hAt(d.x,d.z);if(d.g.position.y<=gy+.8){d.landed=true;scene.remove(d.g);addChest(d.x,gy,d.z,3,true)}}else if(Math.random()<.4)PN.spawn(d.x,hAt(d.x,d.z)+1,d.z,rnd(-.3,.3),rnd(3,5),rnd(-.3,.3),2.5,2.5,1,.35,.1,.6,0,2)}
 nextDrop-=dt;if(nextDrop<=0&&storm.state!=='final'){nextDrop=65;spawnAirdrop()}}

/* ================= CAMERA ================= */
let playerChar,specTarget=0,camYawOff=0;
function updateCamera(dt){const sh=S.shake;let ex=0,ey=0;P.shakeT=Math.max(0,P.shakeT-dt*1.8);if(sh>0){ex=rnd(-1,1)*P.shakeT*.04*sh;ey=rnd(-1,1)*P.shakeT*.04*sh}
 let fov=S.fov;const w=curW(),d=w?W[w.id]:null,fp=isFP();
 if(!P.alive||P.mode==='vehicle'||!fp||STATE==='spectate'){let tx,ty,tz,yaw=P.yaw,pitch=P.pitch,dist=4.5,side=0,lift=.3;
  if(STATE==='spectate'){const al=NET.on?netSpecList():bots.filter(b=>b.alive),n=Math.max(1,al.length),b=al[((specTarget%n)+n)%n];if(b){tx=b.pos.x;ty=b.pos.y+1.5;tz=b.pos.z;yaw=b.yaw}else{tx=P.pos.x;ty=P.pos.y+1.5;tz=P.pos.z}}
  else if(P.mode==='vehicle'){const v=P.veh;tx=v.pos.x;ty=v.pos.y+1.6;tz=v.pos.z;dist=9;yaw=v.yaw+camYawOff;pitch=-.22;lift=1.5}
  else if(!P.alive){tx=P.pos.x;ty=P.pos.y+1.5;tz=P.pos.z}
  else{const k=P.ads;pitch=P.pitch+P.kickP;dist=(P.mode==='fall'||P.mode==='glide')?6:lerp(3.4,2.0,k);side=S.shoulder*lerp(.9,.6,k);lift=lerp(.45,.3,k);tx=P.pos.x;ty=P.pos.y+P.eyeH*.92;tz=P.pos.z;fov*=lerp(1,d?d.adsFov:1,k*.55)}
  const dir=dirFrom(yaw,pitch),rx=Math.cos(yaw),rz=-Math.sin(yaw);let cx=tx-dir.x*dist+rx*side,cy=ty-dir.y*dist+lift,cz=tz-dir.z*dist+rz*side;
  const vx=cx-tx,vy=cy-ty,vz=cz-tz,L=Math.hypot(vx,vy,vz)||1,t=rayWorld(tx,ty,tz,vx/L,vy/L,vz/L,L);
  if(RH.kind&&RH.kind!=='water'){const k2=Math.max(.5,t-.35)/L;cx=tx+vx*k2;cy=ty+vy*k2;cz=tz+vz*k2}
  camera.position.set(cx+ex,Math.max(cy,hAt(cx,cz)+.4)+ey,cz);camera.rotation.set(pitch,yaw,0,'YXZ');CY=yaw}
 else{camera.position.set(P.pos.x+ex,P.pos.y+P.eyeH+Math.sin(P.bobT*2)*.025*Math.min(1,Math.hypot(P.vel.x,P.vel.z)/6)-P.landDip*.25+ey,P.pos.z);camera.rotation.set(P.pitch+P.kickP+ey,P.yaw+P.kickY+ex,P.sprint?Math.sin(P.bobT)*.01:0,'YXZ');CY=P.yaw;
  fov+=P.sprint?6:0;if(d)fov*=lerp(1,d.adsFov,P.ads)}
 camera.fov=lerp(camera.fov,fov,Math.min(1,dt*10));camera.updateProjectionMatrix()}
function updatePlayerChar(dt){const show=(!isFP()||!P.alive)&&P.mode!=='vehicle'&&P.mode!=='bus';playerChar.root.visible=!!show;if(!show)return;const w=curW();setGun(playerChar,w?w.id:'',w?w.rar:0);
 playerChar.root.position.set(P.pos.x,P.pos.y,P.pos.z);playerChar.root.rotation.y=P.yaw;playerChar.para.visible=P.mode==='glide';
 animChar(playerChar,dt,{spd:Math.hypot(P.vel.x,P.vel.z),aim:true,fire:P.pFire,reload:P.reloading,crouch:P.crouching?1:0,hit:P.flinch>0?P.flinch/.3:0,dead:!P.alive,air:P.mode==='fall'||P.mode==='glide'||(!P.onGround&&P.mode==='ground'&&!P.swim),swing:P.swing});
 if(P.alive){if(playerChar.hasGun){playerChar.parts.armR.rotation.x+=P.pitch*.8;playerChar.parts.armL.rotation.x+=P.pitch*.8}playerChar.parts.head.rotation.x=P.pitch*.7}}

/* ================= MATCH FLOW ================= */
function playerDie(src){if(!P.alive)return;P.alive=false;P.mode='dead';cancelChan();endEdit();P.placement=botsAlive()+1;sfx.lose();rumble(1,.6,400);feed(`<b>You</b> were eliminated${src&&src.name?' by <b>'+src.name+'</b>':src==='storm'?' by the storm':''}`);
 if(MODE!=='br'){modePlayerDie();return}
 setTimeout(()=>{if(STATE==='playing')endGame(false)},2200)}
function endGame(win,opts){if(STATE==='won'||STATE==='lost')return;STATE=win?'won':'lost';const surv=Math.round(T-stats.t0);if(win){P.placement=1;sfx.win()}else sfx.lose();
 $('end').className='layer '+(win?'win':'lose');
 const fmt=a=>`<div><b>${a[1]}</b><span>${a[0]}</span></div>`;
 if(opts){$('endT').textContent=opts.title;$('endS').textContent=opts.sub||'';$('stats').innerHTML=opts.stats.map(fmt).join('')}
 else{$('endT').textContent=win?'VICTORY ROYALE':'ELIMINATED';$('endS').textContent='PLACEMENT #'+P.placement;
  $('stats').innerHTML=[['ELIMINATIONS',stats.kills],['DAMAGE DEALT',Math.round(stats.dmg)],['SURVIVAL TIME',Math.floor(surv/60)+':'+String(surv%60).padStart(2,'0')],['ITEMS COLLECTED',stats.collected],['PLACEMENT','#'+P.placement]].map(fmt).join('')}
 $('eSpec').style.display=(!opts&&!win&&(NET.on?NET.alive>0:botsAlive()))?'inline-block':'none';document.exitPointerLock();setTimeout(()=>{$('end').classList.remove('hide')},win?500:0)}
function startMatch(mode){NET.lastJoin=null;MODE=typeof mode==='string'?mode:MODE;const br=MODE==='br';initAudio();sfx.ui();clearBuilds();clearItems();for(const d of drops)scene.remove(d.g);drops=[];PA.clear();PN.clear();for(const p of PR){p.on=false;p.m.visible=false}
 for(const b of bots)scene.remove(b.ch.root);bots.length=0;resetPlayer();closeMenuPanel();setArena(!br);stormMesh.visible=br;$('mmw').style.display=br?'block':'none';
 if(br){nextDrop=70;const a=Math.random()*6.283;blimp.ax=Math.cos(a)*620;blimp.az=Math.sin(a)*620;blimp.dx=-Math.cos(a);blimp.dz=-Math.sin(a);blimp.t=0;P.yaw=Math.atan2(-blimp.dx,-blimp.dz);P.pitch=-.1;blimpUpdate(0);stormInit();spawnLootForMatch();placeVehicles();spawnBots(24)}
 else{blimp.t=999;blimpUpdate(0);for(const v of vehicles)scene.remove(v.g);vehicles.length=0;stormInit();storm.state='final';storm.r=storm.tr=1e5;storm.cx=storm.cz=0;setupMode(MODE)}
 ['menu','end','pause','settings','howto','inv','map','specbar'].forEach(i=>$(i).classList.add('hide'));$('hud').classList.remove('hide');STATE='playing';uiOpen=null;lastHud={};
 if(br)notify('Operation Last Stand — 25 players, 1 survivor','#ffcc33');requestLock();buildVMGun()}
function toMenu(){if(NET.on||NET.ws)netLeave(true);STATE='menu';['hud','end','pause','specbar','inv','map'].forEach(i=>$(i).classList.add('hide'));$('menu').classList.remove('hide');document.exitPointerLock();$('busmsg').textContent='';$('scope').style.display='none';ghost.visible=false;endEdit();setArena(false);closeMenuPanel();if(engG)engG.gain.value=0;scene.fog.color.set(0xcfe8ff);renderer.setClearColor(0xcfe8ff)}
function pauseGame(){if(STATE!=='playing')return;STATE='paused';$('pause').classList.remove('hide')}
function resumeGame(){$('pause').classList.add('hide');$('settings').classList.add('hide');STATE='playing';requestLock()}
let setFrom='menu';
function openSettings(from){setFrom=from;$('settings').classList.remove('hide')}
function toggleUI(which){if(STATE!=='playing'&&STATE!=='dead')return;if(uiOpen===which||which===null){if(uiOpen){$(uiOpen).classList.add('hide');uiOpen=null;requestLock()}return}
 if(uiOpen)$(uiOpen).classList.add('hide');uiOpen=which;$(which).classList.remove('hide');document.exitPointerLock();if(which==='inv')renderInv();if(which==='map')drawBigMap()}

/* ================= MENU WIRING ================= */
$('bPlay').onclick=()=>{initAudio();sfx.ui();startMatch(S.lastMode||'br')};$('bChange').onclick=()=>{initAudio();sfx.ui();openModes()};$('bLock').onclick=()=>{initAudio();sfx.ui();openLocker()};
$('bSet').onclick=()=>{initAudio();sfx.ui();openSettings('menu')};$('bHow').onclick=()=>{initAudio();sfx.ui();$('howto').classList.remove('hide')};
$('setBack').onclick=()=>{sfx.ui();$('settings').classList.add('hide')};$('howBack').onclick=()=>{sfx.ui();$('howto').classList.add('hide')};
$('pRes').onclick=()=>{sfx.ui();resumeGame()};$('pSet').onclick=()=>{sfx.ui();openSettings('pause')};$('pQuit').onclick=()=>{sfx.ui();toMenu()};
$('eAgain').onclick=()=>NET.lastJoin?netAgain():startMatch(MODE);$('eMenu').onclick=()=>{sfx.ui();toMenu()};
$('eSpec').onclick=()=>{$('end').classList.add('hide');$('specbar').classList.remove('hide');STATE='spectate';requestLock()};
$('spPrev').onclick=()=>specTarget--;$('spNext').onclick=()=>specTarget++;$('spExit').onclick=toMenu;
document.querySelectorAll('.btn').forEach(b=>b.addEventListener('mouseenter',()=>{if(AC)tone(900,.03,'triangle',.05)}));

/* ================= MAIN LOOP ================= */
let last=performance.now(),chunkT=0;
function updateWorldAnim(dt){timeU.value=T;waterTex.offset.x+=dt*.004;waterTex.offset.y+=dt*.002;for(const a of anim)a.o.rotation[a.ax]+=a.s*dt;for(const c of clouds){c.position.x+=dt*4;if(c.position.x>1100)c.position.x=-1100}
 if(boomL.intensity>0)boomL.intensity=Math.max(0,boomL.intensity-dt*14);
 for(const s of smokers){const dx=s.x-camera.position.x,dz=s.z-camera.position.z;if(dx*dx+dz*dz>250*250)continue;if(Math.random()<dt*(s.t==='fire'?20:8)){if(s.t==='fire'){PA.spawn(s.x,s.y,s.z,rnd(-.3,.3),rnd(1,2.5),rnd(-.3,.3),rnd(.4,.9),.4,1,.6,.15,.9);PN.spawn(s.x,s.y+1,s.z,0,1.5,0,2,1,.3,.3,.3,.4,0,2)}else PN.spawn(s.x,s.y,s.z,rnd(-.5,.5)+2,rnd(3,5),rnd(-.5,.5),rnd(4,7),3,.45,.45,.47,.5,0,3)}}}
function updateSun(){const fx=Math.round(camera.position.x/6)*6,fz=Math.round(camera.position.z/6)*6;sun.target.position.set(fx,0,fz);sun.position.set(fx+SUNDIR.x*200,SUNDIR.y*200,fz+SUNDIR.z*200)}
function tick(dt){T+=dt;updateWorldAnim(dt);updateSpawns(dt);pollPad(dt);netUpdate(dt);
 if(STATE==='menu'){const a=T*.06,r=380;camera.position.set(Math.cos(a)*r,90+Math.sin(T*.2)*15,Math.sin(a)*r);camera.lookAt(0,25,0);camera.fov=70;camera.updateProjectionMatrix();CY=0;updateSun();if(CHUNKS.length&&(chunkT-=dt)<=0){chunkT=.4;updateChunks()}PA.update(dt);PN.update(dt);renderer.clear();renderer.render(scene,camera);renderPreview(dt);setT('lobPad',pad.on?'connected':'not detected');return}
 const sim=STATE==='playing'||STATE==='spectate'||STATE==='won'||STATE==='lost';
 if(sim){blimpUpdate(dt);
  if(STATE==='playing'){updatePlayer(dt);updateWeapons(dt);updateGhost();if(!NET.on)modeUpdate(dt)}
  if(P.flinch>0)P.flinch-=dt;if(MODE==='br'){stormUpdate(dt);if(!NET.on)updateDrops(dt)}updateBots(dt);updateProj(dt);updateVehicles(dt);if(frameN%2===0)updateItems()}
 if(STATE==='playing'){updateVM(dt);updatePrompt();if(uiOpen==='map')drawBigMap()}
 updatePlayerChar(dt);updateCamera(dt);updateSun();
 if(STATE==='playing'||STATE==='spectate'){if(STATE==='playing'){updateHUD();modeHUD()}if((chunkT-=dt)<=0){chunkT=.3;updateChunks()}}
 stormVisual(dt);PA.update(dt);PN.update(dt);updateTracers(dt);
 const fpView=P.alive&&isFP()&&P.mode==='ground'&&STATE==='playing';if(!fpView&&vmGun)vmGun.visible=false;
 renderer.clear();renderer.render(scene,camera);
 if(fpView){renderer.clearDepth();vmCam.fov=58;vmCam.updateProjectionMatrix();renderer.render(vmScene,vmCam)}
 for(const k in pressed)delete pressed[k]}
function frame(){requestAnimationFrame(frame);const now=performance.now(),lim=parseInt(S.fps)||0;if(lim&&now-last<1000/lim-2)return;const dt=Math.min((now-last)/1000,.05);last=now;try{tick(dt)}catch(e){console.error(e);if(!frame.err){frame.err=1;notify('Error: '+e.message,'#f55')}}}
function boot(){const steps=[['Sculpting terrain...',()=>{buildTerrain();buildWater();buildSky();buildStormMesh()}],['Building locations...',()=>{buildWorld()}],['Planting forests...',()=>{buildVeg()}],['Finishing...',()=>{finalizeBatches();buildMapTex();PA=new Particles(2200,true);PN=new Particles(1800,false);initTracers();initProj();initGhost();buildLootMeshes();buildBlimp();buildArena();playerChar=makePlayerChar();scene.add(playerChar.root);resetPlayer();stormInit();initPreview();lobbyLabel();applySettings();updateSun()}]];
 let i=0;(function next(){if(i>=steps.length){$('loading').classList.add('hide');$('menu').classList.remove('hide');STATE='menu';last=performance.now();frame();return}$('loadtxt').textContent=steps[i][0];setTimeout(()=>{try{steps[i][1]()}catch(e){$('loadtxt').textContent='Error: '+e.message;console.error(e);return}i++;next()},30)})()}
boot();
