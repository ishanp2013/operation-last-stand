
/* ================= MOVEMENT ================= */
function slopeOK(p,nx,nz){const d=Math.hypot(nx-p.x,nz-p.z),hT=hAt(nx,nz);return hT-hAt(p.x,p.z)<=d*1.35+.02||p.y>hT+.3}
function moveBody(e,dx,dz,r,h){const p=e.pos,ox=p.x,oz=p.z;if(slopeOK(p,p.x+dx,p.z))p.x+=dx;collide(p,r,h);if(slopeOK(p,p.x,p.z+dz))p.z+=dz;collide(p,r,h);
 const rd=Math.hypot(p.x,p.z);if(rd>640){p.x*=640/rd;p.z*=640/rd}return Math.hypot(p.x-ox,p.z-oz)}
const blimp={x:0,z:0,dx:0,dz:0,t:0,T:42,ax:0,az:0,alt:260,mesh:null};
function buildBlimp(){const g=new Group();const body=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshLambertMaterial({color:0xffcc33}));body.scale.set(7,6,18);g.add(body);
 for(const c of[0xe63946,0x4de1ff]){const st=new THREE.Mesh(new THREE.SphereGeometry(1.01,16,12),new THREE.MeshLambertMaterial({color:c}));st.scale.set(7.05,6.05,2);st.position.z=c===0xe63946?-6:6;g.add(st)}
 g.add(mk(UB,0x333a4a,0,-7.5,0,3,2,7));for(const s of[-1,1]){g.add(mk(UB,0xe63946,s*4,0,16,.3,5,4));}g.add(mk(UB,0xe63946,0,4,16,.3,5,4));g.add(mk(UB,0x333a4a,0,-6.3,0,.4,2,.4));
 blimp.mesh=g;scene.add(g)}
function blimpUpdate(dt){blimp.t+=dt;const k=blimp.t/blimp.T;blimp.x=blimp.ax*(1-2*k);blimp.z=blimp.az*(1-2*k);blimp.mesh.position.set(blimp.x,blimp.alt,blimp.z);blimp.mesh.rotation.y=Math.atan2(blimp.ax,blimp.az)+Math.PI;blimp.mesh.visible=blimp.t<blimp.T+8}
function jumpFromBus(){P.mode='fall';P.vel.set(blimp.dx*10,0,blimp.dz*10);P.pos.set(blimp.x,blimp.alt-17,blimp.z);P.pitch=-.6;sfx.whoosh&&0;notify('Freefall! SPACE to open parachute','#4de1ff')}
function updatePlayer(dt){if(!P.alive)return;P.placeCd-=dt;const p=P.pos;
 const inF=clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)-pad.ly,-1,1),inR=clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+pad.lx,-1,1),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);let wx=-sy*inF+cy*inR,wz=-cy*inF-sy*inR;const wl=Math.hypot(wx,wz);if(wl>1){wx/=wl;wz/=wl}
 if(P.mode==='bus'){p.set(blimp.x,blimp.alt-17,blimp.z);$('busmsg').textContent='Press SPACE to jump from the blimp';if(pressed.Space||blimp.t>blimp.T){$('busmsg').textContent='';jumpFromBus()}return}
 if(P.mode==='fall'||P.mode==='glide'){const gl=P.mode==='glide',sp=gl?15:28;P.vel.x+=(wx*sp-P.vel.x)*Math.min(1,dt*2);P.vel.z+=(wz*sp-P.vel.z)*Math.min(1,dt*2);P.vel.y+=((gl?-8:-52)-P.vel.y)*Math.min(1,dt*(gl?3:1.2));
  moveBody(P,P.vel.x*dt,P.vel.z*dt,.4,1.8);p.y+=P.vel.y*dt;const g=groundAt(p.x,p.z,p.y+.6),alt=p.y-g;$('busmsg').textContent=gl?'Gliding · '+Math.round(alt)+'m':'Freefall · '+Math.round(alt)+'m  (SPACE: parachute)';
  if(!gl&&(pressed.Space||alt<110)){P.mode='glide';sfx.whoosh&&0;tone(200,.3,'sine',.15,500)}
  if(p.y<=g+.05){p.y=g;P.mode='ground';P.vel.set(0,0,0);P.onGround=true;P.landDip=.5;sfx.land(1);$('busmsg').textContent='';notify('Landed — find a weapon!','#ffcc33')}return}
 if(P.mode==='vehicle'){const v=P.veh;p.set(v.pos.x,v.pos.y,v.pos.z);if(pressed.KeyE)exitVehicle();return}
 // ground
 if(pressed.KeyC)P.crouching=!P.crouching;const swim=P.swim;if(swim)P.crouching=false;
 P.sprint=!!((keys.ShiftLeft||pad.sprint)&&inF>.1&&!P.crouching&&!P.adsOn&&!P.chan&&!swim&&!(mouse[0]&&!P.build.on)&&!P.reloading);
 let sp=P.crouching?3:P.sprint?8.8:5.8;if(P.adsOn)sp*=.62;if(swim)sp=3.6;if(P.chan)sp*=.6;
 const k=1-Math.exp(-(P.onGround?12:2.5)*dt);P.vel.x+=(wx*sp-P.vel.x)*k;P.vel.z+=(wz*sp-P.vel.z)*k;
 if(pressed.Space&&P.onGround&&!P.crouching){P.vel.y=swim?5:9;P.onGround=false;sfx.jump()}
 P.vel.y-=27*dt;const prevVy=P.vel.y;p.y+=P.vel.y*dt;moveBody(P,P.vel.x*dt,P.vel.z*dt,.4,P.crouching?1.2:1.8);
 const g=groundAt(p.x,p.z,p.y+.6);P.swim=hAt(p.x,p.z)<-.7&&g<=-.95;
 if(P.vel.y<=0&&p.y<=g+.05){if(!P.onGround&&prevVy<-7){P.landDip=clamp(-prevVy/20,.2,1);sfx.land(clamp(-prevVy/20,.3,1));if(P.swim)sfx.splash()}p.y=g;P.vel.y=0;P.onGround=true}
 else if(P.onGround&&P.vel.y<=0&&p.y-g<.5){p.y=g}else P.onGround=false;
 const spd=Math.hypot(P.vel.x,P.vel.z);P.bobT+=dt*spd*1.7;P.stepT+=spd*dt;if(P.onGround&&spd>2&&P.stepT>(P.sprint?3.2:2.4)){P.stepT=0;if(P.swim)sfx.splash();else sfx.step(P.sprint?.16:.1)}
 P.eyeH=lerp(P.eyeH,P.swim?1.2:P.crouching?1.1:1.65,Math.min(1,dt*12));P.landDip*=Math.exp(-dt*7);
 if(pressed.KeyR)startReload();if(pressed.KeyG)throwGrenade();if(pressed.KeyH){useItem(P.items.bandage>0&&P.hp<75?'bandage':P.items.medkit>0?'medkit':'bandage')}if(pressed.KeyJ)useItem(P.items.mini>0&&P.shield<50?'mini':P.items.big>0?'big':'mini');
 if(pressed.KeyF)editToggle();if(pressed.KeyQ){if(P.edit)endEdit();else{P.build.on=!P.build.on;cancelChan()}}
 for(const[kc,pc]of[['KeyZ',0],['KeyX',1],['KeyB',2],['KeyN',3]])if(pressed[kc]&&!P.edit){if(P.build.on&&P.build.piece===pc)P.build.on=false;else{P.build.on=true;P.build.piece=pc}cancelChan()}
 for(let i=1;i<=6;i++)if(pressed['Digit'+i]){if(P.edit){if(i<=3)editPreset(i)}else if(P.build.on&&i<=4)P.build.piece=i-1;else if(!P.build.on)selectSlot(i-1)}
 if(P.build.on&&!P.edit&&mouse[0])placeBuild();
 updateChan(dt);if(P.chan&&(P.sprint||(mouse[0]&&!P.build.on)))cancelChan()}

/* ================= VEHICLES ================= */
const vehicles=[],VD={car:{acc:22,max:36,rev:10,turn:1.8,r:2},jeep:{acc:18,max:27,rev:8,turn:1.7,r:2.2},boat:{acc:16,max:24,rev:6,turn:1.4,r:2.2}};
function makeVehicle(kind){const g=new Group(),B=new Batch(),wheels=[];
 if(kind==='car'){B.box(0,.75,0,2,.7,4.2,0xe63946);B.box(0,1.35,.3,1.7,.65,2.2,0x9fd8f0);B.box(0,.5,-2.1,1.9,.3,.2,0x333333);B.box(0,1.7,.3,1.8,.1,2.3,0xe63946);for(const s of[-.7,.7])B.box(s,.85,-2.12,.4,.2,.1,0xfff2a0)}
 else if(kind==='jeep'){B.box(0,.95,0,2.2,.8,4.4,0x4a7a3a);B.box(0,1.6,.5,2,.1,2,0x3a5a2a);for(const s of[-1,1])B.box(s*1,1.4,.5,.1,.9,.1,0x222222);B.box(0,1.3,-.9,1.9,.7,.1,0x9fd8f0);B.box(0,1.0,2.3,.8,.7,.3,0x333333)}
 else{B.box(0,.4,0,2,.8,5.5,0xf5f5f5);B.add(UK4,TM(0,.4,-3.6,Math.PI/4,1.4,2,1.4,-Math.PI/2),0xf5f5f5);B.box(0,.9,.4,1.6,.2,2.5,0x2a7bff);B.box(0,1.2,-.6,1.4,.5,.1,0x9fd8f0)}
 const m=new THREE.Mesh(B.geometry(),new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=true;g.add(m);
 if(kind!=='boat')for(const[x,z]of[[-1.1,-1.4],[1.1,-1.4],[-1.1,1.5],[1.1,1.5]]){const w=mk(CYG,0x222222,x,kind==='jeep'?.62:.45,z,kind==='jeep'?.62:.45,.4,kind==='jeep'?.62:.45);w.rotation.z=Math.PI/2;g.add(w);wheels.push(w)}
 g.rotation.order='YXZ';scene.add(g);return{kind,g,wheels,pos:new V3(),yaw:0,speed:0,driver:false,pitch:0,roll:0}}
function placeVehicles(){for(const v of vehicles)scene.remove(v.g);vehicles.length=0;
 const sp=[['car',-250,-215],['car',20,40],['car',335,260],['jeep',270,-255],['jeep',380,0],['jeep',-350,90],['jeep',70,230],['car',-300,-330],['jeep',-215,330],['jeep',60,-330],['boat',-130,60],['boat',-120,85],['boat',0,0],['boat',0,0]];
 const l1=Math.hypot(370,290),l2=Math.hypot(-470,-90);
 for(const s of sp){let x=s[1],z=s[2];if(s[0]==='boat'&&x===0&&z===0){const first=vehicles.filter(v=>v.kind==='boat').length===2;const ux=first?370/l1:-470/l2,uz=first?290/l1:-90/l2;for(let r=300;r<640;r+=5){if(hAt(ux*r,uz*r)<-2.2){x=ux*r;z=uz*r;break}}}
  if(s[0]!=='boat'){for(let k=0;k<80;k++){const t={x,y:hAt(x,z)+.2,z};const inF=FOOT.some(f=>x>f.x0-3&&x<f.x1+3&&z>f.z0-3&&z<f.z1+3);if(hAt(x,z)>.8&&!inF&&!collide(t,2.8,2))break;x=s[1]+rnd(-35,35);z=s[2]+rnd(-35,35)}}const v=makeVehicle(s[0]);v.pos.set(x,s[0]==='boat'?0:Math.max(hAt(x,z),0),z);v.yaw=rnd(0,6.28);vehicles.push(v);syncVeh(v)}}
function syncVeh(v){v.g.position.set(v.pos.x,v.pos.y,v.pos.z);v.g.rotation.set(v.pitch,v.yaw,v.roll)}
function enterVehicle(v){P.mode='vehicle';P.veh=v;v.driver=true;P.build.on=false;cancelChan();P.reloading=false;notify('Driving — E to exit','#4de1ff')}
function exitVehicle(){const v=P.veh;v.driver=false;const r=new V3(Math.cos(v.yaw),0,-Math.sin(v.yaw));let ok=false;for(const s of[2.8,-2.8,4.5]){const x=v.pos.x+r.x*s,z=v.pos.z+r.z*s;if(groundAt(x,z,v.pos.y+1)>-.9||v.kind==='boat'){P.pos.set(x,groundAt(x,z,v.pos.y+1),z);ok=true;break}}if(!ok)P.pos.set(v.pos.x,v.pos.y+1,v.pos.z);P.mode='ground';P.vel.set(0,0,0);P.veh=null;if(engG)engG.gain.value=0}
function updateVehicles(dt){for(const v of vehicles){const d=VD[v.kind];
 if(v.driver){const thr=clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)+pad.rt-pad.lt,-1,1),st=clamp((keys.KeyA?1:0)-(keys.KeyD?1:0)-pad.lx,-1,1);
  if(thr!==0){const brake=thr*v.speed<0?2.2:1;v.speed+=thr*d.acc*dt*brake}else v.speed-=v.speed*Math.min(1,dt*.9);
  if(keys.Space)v.speed*=Math.max(0,1-3.2*dt);v.speed=clamp(v.speed,-d.rev,d.max);
  v.yaw+=st*d.turn*dt*clamp(v.speed/7,-1,1);
  const f=new V3(-Math.sin(v.yaw),0,-Math.cos(v.yaw)),nx=v.pos.x+f.x*v.speed*dt,nz=v.pos.z+f.z*v.speed*dt,hn=hAt(nx,nz),gn=groundAt(nx,nz,v.pos.y+.8);
  const okTerrain=v.kind==='boat'?hn<-.4:gn>-.35&&slopeOK({x:v.pos.x,y:v.pos.y,z:v.pos.z},nx,nz);
  if(okTerrain){v.pos.x=nx;v.pos.z=nz}else{if(Math.abs(v.speed)>6){P.shakeT=Math.max(P.shakeT,.5);sfx.land(.6)}v.speed*=-.3}
  const tmp={x:v.pos.x,y:v.pos.y,z:v.pos.z};if(collide(tmp,d.r,1.6)){if(Math.abs(v.speed)>6){P.shakeT=Math.max(P.shakeT,.5);sfx.land(.7)}v.speed*=-.3}v.pos.x=tmp.x;v.pos.z=tmp.z;
  for(const b of bots)if(b.alive&&b.state!=='drop'&&b.state!=='bus'&&Math.abs(v.speed)>7&&Math.hypot(b.pos.x-v.pos.x,b.pos.z-v.pos.z)<2.8){hurtBot(b,Math.abs(v.speed)*3,P,false);stats.dmg+=Math.abs(v.speed)*3;hitMarker(false);v.speed*=.7}
  if(engG){engG.gain.value=.08;engOsc.frequency.value=45+Math.abs(v.speed)*5}}
 else v.speed*=Math.exp(-dt*1.5);
 const gy=v.kind==='boat'?Math.sin(T*1.5+v.pos.x)*.08:groundAt(v.pos.x,v.pos.z,v.pos.y+.8);v.pos.y=lerp(v.pos.y,gy,Math.min(1,dt*10));
 if(v.kind!=='boat'){const fx=-Math.sin(v.yaw)*2,fz=-Math.cos(v.yaw)*2,rx=Math.cos(v.yaw)*1.1,rz=-Math.sin(v.yaw)*1.1;v.pitch=lerp(v.pitch,Math.atan2(groundAt(v.pos.x+fx,v.pos.z+fz,v.pos.y+1)-groundAt(v.pos.x-fx,v.pos.z-fz,v.pos.y+1),4),Math.min(1,dt*6));v.roll=lerp(v.roll,Math.atan2(groundAt(v.pos.x-rx,v.pos.z-rz,v.pos.y+1)-groundAt(v.pos.x+rx,v.pos.z+rz,v.pos.y+1),2.2),Math.min(1,dt*6));for(const w of v.wheels)w.rotation.x-=v.speed*dt*.8}
 syncVeh(v)}}

/* ================= BOTS ================= */
const bots=[],NAMES=['NovaStrike','BlazeFang','GhostRider','PixelPunk','VortexV','CobraKid','Maverick','NightOwl','TurboTom','ZeroCool','IronMoth','SkyBreaker','RogueWave','FrostByte','HexHunter','Quasar','DustDevil','LunaWolf','RedComet','StoneFist','JetStream','Mirage','Ember','Cipher','Rampage','Tundra','Zephyr'];
const DIFFS=[{n:'easy',react:.9,err:.075,spd:5,dmg:.55,vis:70},{n:'med',react:.55,err:.045,spd:5.6,dmg:.75,vis:100},{n:'hard',react:.3,err:.022,spd:6.2,dmg:.95,vis:130}];
function parachuteMesh(){const g=new Group();const c=new THREE.Mesh(new THREE.SphereGeometry(1.8,10,6,0,6.28,0,1.4),new THREE.MeshLambertMaterial({color:pick(SHIRTS),side:THREE.DoubleSide}));c.position.y=4;g.add(c);return g}
function spawnBots(n){for(const b of bots)scene.remove(b.ch.root);bots.length=0;const names=NAMES.slice().sort(()=>Math.random()-.5);
 for(let i=0;i<n;i++){const df=DIFFS[i<n*.4?0:i<n*.8?1:2],ch=makeChar(randomOutfitOpts());
  const poi=pick(POIS),a=rnd(0,6.28),rd=rnd(0,poi.r*.7);let tx=poi.x+Math.cos(a)*rd,tz=poi.z+Math.sin(a)*rd;if(hAt(tx,tz)<1.5){tx=poi.x;tz=poi.z}
  const b={id:i,name:names[i],ch,df,pos:new V3(),yaw:rnd(0,6.28),hp:100,shield:0,w:null,ammo:{light:0,medium:0,shell:0,heavy:0,rocket:0},heal:0,shd:0,state:'bus',alive:true,cd:0,burst:0,reloadT:0,scan:rnd(0,.5),tgt:null,seen:0,goal:null,stuck:0,avoid:0,avoidT:0,lootT:rnd(0,1),healT:0,hitT:0,fireT:0,strafe:1,strafeT:0,acc:0,tx,tz,dropAt:0,coverT:0,spd:df.spd,deadT:0,para:parachuteMesh(),lt:null,lastSeenPos:null,acc2:0};
  const dx=tx-blimp.ax,dz=tz-blimp.az,ex=-2*blimp.ax,ez=-2*blimp.az,tt=clamp(((dx*ex+dz*ez)/(ex*ex+ez*ez)),0,1);b.dropAt=Math.max(1,tt*blimp.T-rnd(1,4));
  ch.root.visible=false;ch.root.add(b.para);b.para.visible=false;scene.add(ch.root);bots.push(b)}}
const botsAlive=()=>bots.reduce((n,b)=>n+(b.alive?1:0),0);
function hurtBot(b,d,src,head){if(!b.alive||b.state==='bus')return;b.hitT=.35;if(b.shield>0){const s=Math.min(b.shield,d);b.shield-=s;d-=s}b.hp-=d;
 if(src&&src!==b&&src.pos&&typeof src==='object'){if(!b.tgt||Math.random()<.5){b.tgt=src;b.seen=3}}if(b.hp<=0)killBot(b,src,head)}
function killBot(b,src,head){b.alive=false;b.deadT=0;b.state='dead';b.hp=0;if(MODE!=='br'){modeKill(b,src,head);return}const sn=src===P?'You':src&&src.name?src.name:src==='storm'?'The Storm':'Explosion';
 feed(`<b style="color:#ffcc33">${sn}</b> eliminated <b>${b.name}</b>${head?' 🎯':''}`);
 if(src===P){stats.kills++;notify('ELIMINATED '+b.name.toUpperCase(),'#ff4d6d');sfx.kill();hitMarker(true)}
 if(b.w)dropItemAt({cat:0,id:b.w.id,rar:b.w.rar,mag:b.w.mag,n:1},b.pos.x,b.pos.y,b.pos.z);
 for(const k in b.ammo)if(b.ammo[k]>3&&Math.random()<.6)dropItemAt({cat:1,id:k,rar:0,n:Math.min(b.ammo[k],AMMO_CAP[k]>100?40:10)},b.pos.x,b.pos.y,b.pos.z);
 if(Math.random()<.5)genItem(1,b.pos.x+rnd(-1,1),b.pos.y,b.pos.z+rnd(-1,1),pick([2,3]));
 b.ch.root.rotation.x=0;b.para.visible=false;if(P.alive&&botsAlive()===0)endGame(true)}
function hurtPlayer(d,src){if(NET.on||!P.alive||P.mode==='bus'||MODE==='free'||MODE==='aim')return;rumble(.6,.4,160);if(P.armor>0){d*=1-(.1+P.armorT*.1);P.armor=Math.max(0,P.armor-d*.8)}
 if(P.shield>0){const s=Math.min(P.shield,d);P.shield-=s;d-=s}P.hp-=d;P.flinch=.3;sfx.hurt();P.shakeT=Math.max(P.shakeT,.35);$('dmgv').style.opacity=.9;
 if(src&&typeof src==='object'&&src.pos){const ang=Math.atan2(-(src.pos.x-P.pos.x),-(src.pos.z-P.pos.z)),rel=wrapA(ang-P.yaw),el=document.createElement('div');el.className='dd';el.style.transform=`rotate(${-rel*180/Math.PI}deg)`;el.innerHTML='<i></i>';$('dd').appendChild(el);setTimeout(()=>el.remove(),1300);if(src.name)P.lastHitBy=src}
 if(P.chan&&P.chan.id&&false)cancelChan();P.lastSrc=src;if(P.hp<=0){P.hp=0;playerDie(src)}}
function botMove(b,mx,mz,speed,dt){const nx=b.pos.x+mx*speed*dt,nz=b.pos.z+mz*speed*dt;if(hAt(nx,nz)<-.7)speed*=.65;
 const m=moveBody(b,mx*speed*dt,mz*speed*dt,.4,1.8);if(m<speed*dt*.35)b.stuck+=dt;else b.stuck=Math.max(0,b.stuck-dt*2);
 const g=groundAt(b.pos.x,b.pos.z,b.pos.y+.6);b.pos.y=lerp(b.pos.y,g,Math.min(1,dt*14));if(Math.abs(b.pos.y-g)>1.2)b.pos.y=g;return m}
function steer(b,gx,gz,speed,dt,face=true){const dx=gx-b.pos.x,dz=gz-b.pos.z,d=Math.hypot(dx,dz);if(d<.5)return d;let ang=Math.atan2(-dx,-dz);
 if(b.avoidT>0){b.avoidT-=dt;ang+=b.avoid}else if(b.stuck>.5){b.avoid=(Math.random()<.5?-1:1)*rnd(1,2);b.avoidT=rnd(.8,1.6);b.stuck=0}
 if(face)b.yaw+=clamp(wrapA(ang-b.yaw),-6*dt,6*dt);const mx=-Math.sin(ang),mz=-Math.cos(ang);botMove(b,mx,mz,speed,dt);return d}
function randomGoal(b){const cx=storm.state==='shrink'?storm.tx:storm.cx,cz=storm.state==='shrink'?storm.tz:storm.cz,rad=Math.max(10,(storm.state==='shrink'?storm.tr:storm.r)*.85);
 for(let k=0;k<12;k++){let x,z;if(Math.random()<.5){const p=pick(POIS);x=p.x+rnd(-p.r,p.r)*.6;z=p.z+rnd(-p.r,p.r)*.6}else{const a=rnd(0,6.28),r=Math.sqrt(Math.random())*rad;x=cx+Math.cos(a)*r;z=cz+Math.sin(a)*r}
  if(hAt(x,z)>1.2&&Math.hypot(x-cx,z-cz)<rad)return{x,z}}return{x:cx,z:cz}}
function botWants(b,o){if(o.cat===0){if(!b.w)return 3;return o.rar>b.w.rar?1.5:0}if(o.cat===1){return b.w&&W[b.w.id].ammo===o.id&&b.ammo[o.id]<80?2:0}if(o.cat===2)return b.hp<85||b.heal<2?1:0;if(o.cat===3)return b.shd<2?1:0;return 0}
function botTake(b,o){if(o.cat===0){if(b.w)dropItemAt({cat:0,id:b.w.id,rar:b.w.rar,mag:b.w.mag,n:1},b.pos.x,b.pos.y,b.pos.z);b.w={id:o.id,rar:o.rar,mag:o.mag};const d=W[o.id];b.ammo[d.ammo]+=d.mag*2}
 else if(o.cat===1)b.ammo[o.id]+=o.n;else if(o.cat===2)b.heal+=o.id==='medkit'?3:1;else if(o.cat===3)b.shd+=1;removeItem(o)}
function bestLoot(b){let best=null,bs=0;for(const o of items){const dx=o.x-b.pos.x,dz=o.z-b.pos.z,d2=dx*dx+dz*dz;if(d2>170*170)continue;const w=botWants(b,o);if(!w)continue;const s=w*100/(10+Math.sqrt(d2));if(s>bs){bs=s;best=o}}
 if(!best||!b.w){let cb=null,cd=1e9;for(const c of chests){if(c.open)continue;const d=Math.hypot(c.x-b.pos.x,c.z-b.pos.z);if(d<cd&&d<90){cd=d;cb=c}}if(cb&&(!best||!b.w))return{chest:cb}}return best}
function updateBot(b,dt){const ch=b.ch;
 if(!b.alive){b.deadT+=dt;animChar(ch,dt,{spd:0,dead:true});if(b.deadT>25)ch.root.visible=false;return}
 if(b.dummy){dummyUpdate(b,dt);return}
 if(b.state==='bus'){if(blimp.t>=b.dropAt){b.state='drop';b.pos.set(blimp.x,blimp.alt-17,blimp.z);ch.root.visible=true;b.para.visible=false}else return}
 if(b.state==='drop'){const g=groundAt(b.tx,b.tz,999),rem=Math.max(.3,(b.pos.y-g)/(b.pos.y-g>110?45:20));const fall=b.pos.y-g>110?45:20;
  b.pos.x+=(b.tx-b.pos.x)/rem*dt*(b.pos.y-g>110?1.2:1);b.pos.z+=(b.tz-b.pos.z)/rem*dt;b.pos.y-=fall*dt;b.para.visible=b.pos.y-g<110;b.yaw=Math.atan2(-(b.tx-b.pos.x),-(b.tz-b.pos.z));
  if(b.pos.y<=g){b.pos.y=g;b.state='loot';b.para.visible=false}ch.root.position.copy(b.pos);ch.root.rotation.y=b.yaw;animChar(ch,dt,{spd:0,air:true});return}
 b.cd-=dt;b.hitT=Math.max(0,b.hitT-dt);b.fireT=Math.max(0,b.fireT-dt*5);if(MODE==='box')boxBotLogic(b,dt);
 const zd=Math.hypot(b.pos.x-storm.cx,b.pos.z-storm.cz),outside=zd>storm.r-8||(storm.state==='wait'&&storm.t<25&&zd>storm.tr-10);
 b.scan-=dt;if(b.scan<=0){b.scan=.35+Math.random()*.25;scanTargets(b)}
 if(b.tgt&&(!b.tgt.alive)){b.tgt=null}
 const tg=b.tgt,vis=tg&&b.seen>0&&b.vis;b.seen-=dt;let spd=b.spd,moved=false,aim=false;
 if(b.reloadT>0){b.reloadT-=dt;if(b.reloadT<=0&&b.w){const d=W[b.w.id],take=Math.min(d.mag-b.w.mag,b.ammo[d.ammo]);b.w.mag+=take;b.ammo[d.ammo]-=take}}
 if(b.healT>0){b.healT-=dt;if(b.healT<=0){if(b.hp<70&&b.heal>0){b.hp=Math.min(100,b.hp+40);b.heal--}else if(b.shield<50&&b.shd>0){b.shield=Math.min(100,b.shield+40);b.shd--}}spd*=.2;steer(b,b.pos.x,b.pos.z,0,dt);animChar(ch,dt,{spd:0});syncBot(b);return}
 const tp=tg&&tg.pos?tg.pos:null,dxT=tp?tp.x-b.pos.x:0,dzT=tp?tp.z-b.pos.z:0,dT=tp?Math.hypot(dxT,dzT):1e9;
 const d=b.w?W[b.w.id]:null,pref=b.w?({ar:32,smg:16,sg:9,sn:75,pi:22,rl:45})[b.w.id]:3;
 if(tp&&b.seen>-4&&(tg===P?P.alive&&P.mode!=='bus':true)){
  if(b.seen>0){const tgtY=(tg===P?(P.crouching?.9:1.2):1.2)+tp.y;const want=Math.atan2(-dxT,-dzT);const dyaw=wrapA(want-b.yaw);b.yaw+=clamp(dyaw,-(2.2+b.df.react*-1.5+2)*dt*1.5,(2.2+2-b.df.react*1.5)*dt*1.5);aim=true;
   b.strafeT-=dt;if(b.strafeT<=0){b.strafeT=rnd(.8,2.2);b.strafe=Math.random()<.5?-1:1}
   if(b.hp<30&&(b.heal>0||b.shd>0)&&dT>25){b.healT=3;return}
   const flee=b.hp<28&&dT<60;const sx=Math.cos(b.yaw)*b.strafe,sz=-Math.sin(b.yaw)*b.strafe;let fw=0;if(flee)fw=-1;else if(dT>pref*1.25)fw=1;else if(dT<pref*.6)fw=-.7;
   const mx=-Math.sin(b.yaw)*fw+sx*.7,mz=-Math.cos(b.yaw)*fw+sz*.7,ml=Math.hypot(mx,mz)||1;botMove(b,mx/ml,mz/ml,spd*(flee?1.1:.8),dt);moved=true;
   if(d&&b.w.mag>0&&b.reloadT<=0&&b.cd<=0&&Math.abs(dyaw)<.2+b.df.err*2&&dT<d.range*1.4&&b.seen>b.df.react*0){botShoot(b,tp,tgtY,dT,d)}
   else if(d&&b.w.mag<=0&&b.reloadT<=0&&b.ammo[d.ammo]>0){b.reloadT=d.reload}
   else if(!b.w&&dT<3.2&&b.cd<=0){b.cd=.5;if(tg===P)hurtPlayer(14,b);else hurtBot(tg,14,b,false);ch.parts.armR&&(b.fireT=1)}}
  else{steer(b,tp.x,tp.z,spd,dt);moved=true}}
 else if(outside){const g=b.goal&&Math.hypot(b.goal.x-storm.tx,b.goal.z-storm.tz)<storm.tr+5?b.goal:(b.goal={x:storm.tx+rnd(-.4,.4)*storm.tr,z:storm.tz+rnd(-.4,.4)*storm.tr});steer(b,g.x,g.z,spd*1.25,dt);moved=true}
 else{b.lootT-=dt;
  if(b.hp<60&&b.heal>0&&Math.random()<.02){b.healT=3;return}
  if(b.w&&b.w.mag<W[b.w.id].mag*.5&&b.reloadT<=0&&b.ammo[W[b.w.id].ammo]>0)b.reloadT=W[b.w.id].reload;
  if(b.lootT<=0||(b.lt&&((b.lt.active===false)||(b.lt.open)))){b.lootT=rnd(.5,1.5);b.lt=bestLoot(b);if(b.lt&&b.lt.chest)b.lt=b.lt.chest}
  if(b.lt){const lt=b.lt,d2=steer(b,lt.x,lt.z,spd,dt);moved=true;if(d2<1.8){if(lt.cat!==undefined)botTake(b,lt);else openChest(lt,true);b.lt=null;b.lootT=.2}}
  else{if(!b.goal||Math.hypot(b.goal.x-b.pos.x,b.goal.z-b.pos.z)<4||Math.random()<.002)b.goal=randomGoal(b);steer(b,b.goal.x,b.goal.z,spd*.9,dt);moved=true}}
 animChar(ch,dt,{spd:moved?spd*.9:0,aim:aim||b.fireT>0,fire:b.fireT,reload:b.reloadT>0,hit:b.hitT>0?b.hitT/.35:0,crouch:0,swing:!b.w&&b.fireT>0?b.fireT:0});
 setGun(ch,b.w?b.w.id:'',b.w?b.w.rar:0);syncBot(b)}
function syncBot(b){const ch=b.ch;ch.root.position.set(b.pos.x,b.pos.y,b.pos.z);ch.root.rotation.y=b.yaw;const dx=b.pos.x-camera.position.x,dz=b.pos.z-camera.position.z;ch.root.visible=dx*dx+dz*dz<(QUAL[S.quality].draw+60)**2}
function botShoot(b,tp,tgtY,dist,d){const ox=b.pos.x-Math.sin(b.yaw)*.5,oy=b.pos.y+1.45,oz=b.pos.z-Math.cos(b.yaw)*.5;
 b.w.mag--;b.cd=d.rate*(d.auto?(1.1+b.df.react*.9):1.5)*(b.burst>0?1:1.0);b.fireT=1;b.burst=(b.burst+1)%(d.auto?6:1);if(b.burst===0&&d.auto)b.cd+=rnd(.3,.9)*b.df.react+.2;
 sfx.gun(b.w.id,b.pos.x,b.pos.z,false);const mz=new V3(ox,oy,oz);
 if(d.proj){const dir=new V3(tp.x-ox,tgtY-oy,tp.z-oz).normalize();spawnProj('rocket',ox,oy,oz,dir,b);return}
 const mul=RM[b.w.rar]*b.df.dmg;for(let i=0;i<d.pel;i++){const err=b.df.err*(.7+dist/45)+(d.pel>1?d.spread*.8:d.spread*.3);const dir=new V3(tp.x-ox+rnd(-1,1)*err*dist,tgtY-oy+rnd(-1,1)*err*dist,tp.z-oz+rnd(-1,1)*err*dist).normalize();fireRay(ox,oy,oz,dir.x,dir.y,dir.z,d,b,mul,mz)}}
let scanCount=0;
function scanTargets(b){let best=null,bd=(b.df.vis)**2;const ex=b.pos.x,ey=b.pos.y+1.5,ez=b.pos.z;let checks=0;b.vis=b.df.vis;
 const consider=(e)=>{const dx=e.pos.x-ex,dz=e.pos.z-ez,d2=dx*dx+dz*dz;if(d2>bd||checks>2)return;if(d2>500){const a=Math.abs(wrapA(Math.atan2(-dx,-dz)-b.yaw));if(a>1.3)return}checks++;if(los(ex,ey,ez,e.pos.x,e.pos.y+1.3,e.pos.z)){best=e;bd=d2}};
 if(P.alive&&(P.mode==='ground'))consider(P);for(const o of bots)if(o!==b&&o.alive&&o.state!=='drop'&&o.state!=='bus')consider(o);
 if(best){if(best!==b.tgt){b.seen=b.df.react*0+3;b.acc2=0}else b.seen=3;b.tgt=best}else if(b.tgt&&b.seen<-4)b.tgt=null}
function updateBots(dt){frameN++;for(const b of bots){const far=b.alive&&b.state!=='drop'&&Math.hypot(b.pos.x-camera.position.x,b.pos.z-camera.position.z)>170;
  if(far){b.acc2=(b.acc2||0)+dt;if((frameN+b.id)%3!==0)continue;updateBot(b,b.acc2);b.acc2=0}else{b.acc2=0;updateBot(b,dt)}}}
