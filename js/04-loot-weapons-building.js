
/* ================= LOOT ================= */
const items=[],chests=[],ITEMCAP=1400;let LM=[],BM,nextIdx=0;const freeIdx=[],_o=new THREE.Object3D(),_cc=new Color();
function buildLootMeshes(){const protos=[
 b=>{b.box(0,0,0,.9,.14,.2,0xdddddd);b.box(.3,-.2,0,.12,.3,.14,0xbbbbbb);b.box(-.35,.1,0,.3,.12,.16,0xcccccc)},
 b=>{b.box(0,0,0,.5,.3,.3,0xcccccc);b.box(0,.2,0,.4,.1,.22,0x888888)},
 b=>{b.box(0,0,0,.5,.4,.35,0xffffff);b.box(0,0,.18,.3,.08,.02,0xff2222);b.box(0,0,.18,.08,.3,.02,0xff2222)},
 b=>{b.cyl(0,-.1,0,.18,.4,0x66ccff);b.ball(0,.2,0,.14,0x99ddff);b.cyl(0,.36,0,.06,.1,0x8a6a45)},
 b=>{b.box(0,0,0,.5,.55,.2,0x99a0b0);b.box(0,.3,0,.3,.1,.2,0x777d8c)},
 b=>{b.ball(0,0,0,.2,0x4a7a3a);b.cyl(0,.22,0,.06,.1,0x999999)},
 b=>{b.cylH(0,-.1,0,.1,.6,0,0x8a5a2a);b.cylH(0,.1,.1,.1,.6,0,0x9a6a3a);b.cylH(0,.1,-.1,.1,.6,0,0x7a4a2a)}];
 const mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x333333});
 LM=protos.map(f=>{const g=proto(f),m=new THREE.InstancedMesh(g,mat,ITEMCAP);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.setColorAt(0,_cc.set(0xffffff));scene.add(m);return m});
 const bg=new THREE.CylinderGeometry(.28,.28,1,8,1,true);bg.translate(0,.5,0);BM=new THREE.InstancedMesh(bg,new THREE.MeshBasicMaterial({transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),ITEMCAP);BM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);BM.frustumCulled=false;BM.count=0;BM.setColorAt(0,_cc.set(0xffffff));scene.add(BM);
 const cg=proto(b=>{b.box(0,.35,0,1.1,.7,.7,0xc9a02a);b.box(0,.8,0,1.14,.2,.74,0xe6bd3a);b.box(0,.55,.36,.2,.2,.06,0x444444)});
 CHM=new THREE.InstancedMesh(cg,new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x443300}),200);CHM.frustumCulled=false;CHM.count=0;scene.add(CHM)}
let CHM;
const BEAMH=[1.5,2.5,3.5,4.5,7];
function setItemMat(o){const hover=o.cat===0?.7:.55,y=o.y+hover+Math.sin(T*2+o.spin)*.1;_o.position.set(o.x,y,o.z);_o.rotation.set(0,T*1.5+o.spin,o.cat===0?.3:0);_o.scale.setScalar(o.cat===0?1.15:1);_o.updateMatrix();LM[o.cat].setMatrixAt(o.idx,_o.matrix);
 _o.position.set(o.x,o.y,o.z);_o.rotation.set(0,0,0);_o.scale.set(1,BEAMH[o.rar],1);_o.updateMatrix();BM.setMatrixAt(o.idx,_o.matrix)}
function spawnItem(o){o.active=true;o.idx=freeIdx.length?freeIdx.pop():nextIdx++;if(o.idx>=ITEMCAP){o.active=false;return null}o.spin=rnd(0,6);items.push(o);
 const k=o.cat===0?1:.45;_cc.set(RC[o.rar]);if(k<1)_cc.lerp(new Color(1,1,1),1-k);LM[o.cat].setColorAt(o.idx,_cc);LM[o.cat].instanceColor.needsUpdate=true;_cc.set(RC[o.rar]);BM.setColorAt(o.idx,_cc);BM.instanceColor.needsUpdate=true;
 for(const m of LM)m.count=Math.max(m.count,nextIdx);BM.count=Math.max(BM.count,nextIdx);setItemMat(o);return o}
function removeItem(o){if(!o.active)return;o.active=false;_o.position.set(0,-999,0);_o.scale.setScalar(0);_o.updateMatrix();LM[o.cat].setMatrixAt(o.idx,_o.matrix);BM.setMatrixAt(o.idx,_o.matrix);LM[o.cat].instanceMatrix.needsUpdate=true;BM.instanceMatrix.needsUpdate=true;freeIdx.push(o.idx);const i=items.indexOf(o);if(i>=0)items.splice(i,1)}
function clearItems(){while(items.length)removeItem(items[0]);chests.length=0;CHM.count=0}
function updateItems(){const cx=camera.position.x,cz=camera.position.z;for(const o of items){const dx=o.x-cx,dz=o.z-cz;if(dx*dx+dz*dz<9000)setItemMat(o)}for(const m of LM)m.instanceMatrix.needsUpdate=true;BM.instanceMatrix.needsUpdate=true}
function genItem(tier,x,y,z,cat,minRar=0){return spawnItem(makeItem(tier,x,y,z,cat,minRar))}
function itemName(o){switch(o.cat){case 0:return RN[o.rar]+' '+W[o.id].name;case 1:return AMMO_N[o.id]+' Ammo x'+o.n;case 2:return(o.id==='bandage'?'Bandages':'Medkit')+' x'+o.n;case 3:return(o.id==='mini'?'Mini Shield':'Shield Potion')+' x'+o.n;case 4:return['','Light','Combat','Heavy'][o.n]+' Armor Vest';case 5:return'Grenades x'+o.n;default:return'Wood x'+o.n}}
function dropItemAt(spec,x,y,z){if(NET.on){netDrop(spec,x,y,z);return null}spec.x=x+rnd(-.6,.6);spec.y=y;spec.z=z+rnd(-.6,.6);return spawnItem(spec)}
function spawnLootForMatch(){clearItems();
 for(const s of lootSpots)if(Math.random()<.78)genItem(s.tier,s.x,s.y,s.z);
 for(const c of chestSpots)addChest(c.x,c.y,c.z,c.tier,false);
 for(let n=0;n<200;n++){const a=Math.random()*6.283,rd=Math.sqrt(Math.random())*500,x=Math.cos(a)*rd,z=Math.sin(a)*rd,h=hAt(x,z);if(h<1.5||blockedXZ(x,z,0))continue;genItem(0,x,h,z)}
 for(let n=0;n<10;n++){const a=Math.random()*6.283,rd=Math.sqrt(Math.random())*480,x=Math.cos(a)*rd,z=Math.sin(a)*rd,h=hAt(x,z);if(h>2)addChest(x,h,z,1,false)}}
function addChest(x,y,z,tier,air){const c={x,y,z,tier,open:false,air,idx:chests.length};chests.push(c);_o.position.set(x,y,z);_o.rotation.set(0,rnd(0,6),0);_o.scale.setScalar(air?1.5:1);_o.updateMatrix();CHM.setMatrixAt(c.idx,_o.matrix);CHM.count=chests.length;CHM.instanceMatrix.needsUpdate=true;if(CHM.count>200)CHM.count=200;return c}
function openChest(c,bot){if(NET.on&&!bot){if(!c.open&&!c.pend){c.pend=1;setTimeout(()=>{c.pend=0},600);netSend({t:'chest',id:c.sid})}return}if(c.open)return;c.open=true;_o.position.set(0,-999,0);_o.scale.setScalar(0);_o.updateMatrix();CHM.setMatrixAt(c.idx,_o.matrix);CHM.instanceMatrix.needsUpdate=true;
 const n=c.air?4:3;for(let i=0;i<n;i++){const it=genItem(c.air?3:c.tier,c.x+rnd(-1.4,1.4),c.y,c.z+rnd(-1.4,1.4),i===0?0:undefined,c.air?3:(i===0?2:0));}
 FX.sparks({x:c.x,y:c.y+.6,z:c.z},16,1,.85,.2);if(!bot)sfx.pickup()}

/* ================= PLAYER ================= */
const keys={},pressed={},mouse={0:false,2:false,fresh:false};
const P={pos:new V3(),vel:new V3(),slots:[],ammo:{},items:{},cur:0};
const stats={kills:0,dmg:0,collected:0,t0:0,shots:0,hits:0,heads:0};
function resetPlayer(){Object.assign(P,{yaw:0,pitch:0,kickP:0,kickY:0,hp:100,shield:0,armor:0,armorT:0,onGround:false,swim:false,crouching:false,sprint:false,ads:0,adsOn:false,eyeH:1.65,alive:true,mode:'bus',veh:null,cd:0,switchT:0,reloading:false,reloadT:0,chan:null,wood:120,bobT:0,stepT:0,landDip:0,shakeT:0,third:S.view==='third',placeCd:0,flinch:0,swing:0,pFire:0,spec:0,build:{on:false,piece:0},edit:null,hasChute:false,fallStart:0});
 P.slots=[{id:'pk',rar:0,mag:0},null,null,null,null,null];P.cur=0;P.ammo={light:0,medium:0,shell:0,heavy:0,rocket:0};P.items={bandage:0,medkit:0,mini:0,big:0,grenade:0};P.vel.set(0,0,0);Object.assign(stats,{kills:0,dmg:0,collected:0,t0:T,shots:0,hits:0,heads:0})}
const curW=()=>P.slots[P.cur];
const dirFrom=(yaw,pitch)=>{const c=Math.cos(pitch);return new V3(-Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c)};
function pickupItem(o){if(NET.on)return netPickup(o);return applyPickup(o)}
function applyPickup(o){let ok=false;const P_=P;
 switch(o.cat){
 case 0:{let slot=-1;for(let i=1;i<6;i++)if(!P.slots[i]){slot=i;break}
  if(slot<0)slot=P.cur>0?P.cur:1;const old=P.slots[slot];if(old){dropItemAt({cat:0,id:old.id,rar:old.rar,mag:old.mag,n:1},P.pos.x+Math.sin(P.yaw)*-1.4,P.pos.y,P.pos.z+Math.cos(P.yaw)*-1.4)}
  P.slots[slot]={id:o.id,rar:o.rar,mag:o.mag};ok=true;if(P.cur===0&&slot>0||P.cur===slot)selectSlot(slot,true);break}
 case 1:if(P.ammo[o.id]<AMMO_CAP[o.id]){P.ammo[o.id]=Math.min(AMMO_CAP[o.id],P.ammo[o.id]+o.n);ok=true}break;
 case 2:case 3:case 5:{const k=o.id;if(P.items[k]<ITEM_CAP[k]){P.items[k]=Math.min(ITEM_CAP[k],P.items[k]+o.n);ok=true}break}
 case 4:if(P.armorT<o.n||P.armor<=0){P.armorT=o.n;P.armor=100;ok=true}break;
 case 6:if(P.wood<500){P.wood=Math.min(500,P.wood+o.n);ok=true}break}
 if(ok){removeItem(o);stats.collected++;sfx.pickup();notify(itemName(o),RCSS[o.rar]);if(uiOpen==='inv')renderInv()}else notify('Inventory full','#ff8888');return ok}
function selectSlot(i,force){if(i<0||i>5||(!force&&i===P.cur))return;if(!force&&!P.slots[i]&&i!==0)return;P.cur=i;P.reloading=false;P.switchT=.45;cancelChan();buildVMGun();if(uiOpen==='inv')renderInv()}
function cancelChan(){if(P.chan){P.chan=null;$('chanw').classList.add('hide');if(NET.on)netSend({t:'cancelUse'})}}
function useItem(id){const h=HEAL[id];if(!h||P.items[id]<=0||P.chan||P.mode!=='ground')return;if(h.hp&&(P.hp>=h.max))return notify('Health is high','#ffcc88');if(h.sh&&P.shield>=h.max)return notify('Shield is high','#ffcc88');
 P.chan={id,t:0,dur:h.t};$('chanw').classList.remove('hide');$('chant').textContent=h.name;P.reloading=false;if(NET.on)netSend({t:'use',id})}
function updateChan(dt){if(!P.chan)return;const c=P.chan;c.t+=dt;$('chan').style.width=(c.t/c.dur*100)+'%';if(c.t>=c.dur){const h=HEAL[c.id];P.items[c.id]--;if(!NET.on){if(h.hp)P.hp=Math.min(h.max,P.hp+h.hp);if(h.sh)P.shield=Math.min(h.max,P.shield+h.sh)}sfx.heal();cancelChan();if(uiOpen==='inv')renderInv()}}
function dropItemFromInv(kind,k){const x=P.pos.x-Math.sin(P.yaw)*1.8,z=P.pos.z-Math.cos(P.yaw)*1.8,y=P.pos.y;
 if(kind==='w'){const w=P.slots[k];if(!w||w.id==='pk')return;dropItemAt({cat:0,id:w.id,rar:w.rar,mag:w.mag,n:1},x,y,z);P.slots[k]=null;if(P.cur===k)selectSlot(0,true)}
 else if(kind==='i'){const n=k==='grenade'?1:1;if(P.items[k]<=0)return;P.items[k]-=n;dropItemAt({cat:k==='bandage'||k==='medkit'?2:k==='grenade'?5:3,id:k,rar:k==='medkit'||k==='big'?2:0,n},x,y,z)}
 else if(kind==='a'){const n=Math.min(P.ammo[k],AMMO_CAP[k]>100?30:10);if(n<=0)return;P.ammo[k]-=n;dropItemAt({cat:1,id:k,rar:0,n},x,y,z)}
 renderInv()}
function renderInv(){const el=$('invbody');let h='<div class="col"><h3>WEAPONS</h3>';
 P.slots.forEach((w,i)=>{h+=`<div class="slot ${i===P.cur?'on':''}" style="border-color:${w?RCSS[w.rar]:'#445'}" data-act="eq" data-i="${i}"><b>${i+1}</b> ${w?wname(w):'Empty'}${w&&w.id!=='pk'?`<span>${w.mag}/${P.ammo[W[w.id].ammo]}</span><button data-act="dw" data-i="${i}">DROP</button>`:''}</div>`});
 h+='<h3>EQUIPMENT</h3><div class="slot">'+(P.armor>0?['','Light','Combat','Heavy'][P.armorT]+' Armor Vest <span>'+Math.round(P.armor)+'%</span>':'No armor')+'</div><div class="slot">Wood <span>'+P.wood+'</span></div></div><div class="col"><h3>CONSUMABLES</h3>';
 const nm={bandage:'Bandages',medkit:'Medkits',mini:'Mini Shields',big:'Shield Potions',grenade:'Grenades'};
 for(const k in nm)h+=`<div class="slot"><b>${nm[k]}</b><span>${P.items[k]}</span>${HEAL[k]?`<button data-act="use" data-i="${k}">USE</button>`:''}<button data-act="di" data-i="${k}">DROP</button></div>`;
 h+='<h3>AMMO</h3>';for(const k in AMMO_N)h+=`<div class="slot"><b>${AMMO_N[k]}</b><span>${P.ammo[k]}</span><button data-act="da" data-i="${k}">DROP</button></div>`;
 el.innerHTML=h+'</div>'}
$('inv').addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act,i=t.dataset.i;if(a==='eq')selectSlot(+i,false);else if(a==='dw')dropItemFromInv('w',+i);else if(a==='use'){useItem(i);toggleUI(null)}else if(a==='di')dropItemFromInv('i',i);else if(a==='da')dropItemFromInv('a',i);renderInv()});

/* ================= VIEWMODEL ================= */
const vm=new Group();vmScene.add(vm);let vmGun=null,vmArmR=null,vmArmL=null,muzzleFlash,vmKick=0,vmReload=0,vmSwingT=0,vmLand=0;
function limb(from,to,w,c){const m=mk(UB,c,0,0,0,w,w,from.distanceTo(to));m.position.copy(from).lerp(to,.5);m.lookAt(to);return m}
function buildVMGun(){if(vmGun)vm.remove(vmGun);const w=curW();if(!w)return;const d=GUNS[w.id];vmGun=new Group();const g=makeGun(w.id,w.rar);vmGun.add(g);
 const hr=new V3(...d.hr),hl=new V3(...d.hl),bR=new V3(.2,-.34,.5),bL=new V3(-.22,-.36,.3);vmGun.add(limb(bR,hr,.075,OUT().shirt));vmGun.add(mk(UB,OUT().skin,hr.x,hr.y,hr.z,.08,.08,.1));
 if(!d.melee){vmGun.add(limb(bL,hl,.075,OUT().shirt));vmGun.add(mk(UB,OUT().skin,hl.x,hl.y,hl.z,.08,.08,.1))}
 if(!muzzleFlash){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'#ffd060');gr.addColorStop(1,'rgba(255,100,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
  muzzleFlash=new THREE.Mesh(new THREE.PlaneGeometry(.4,.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}));muzzleFlash.visible=false}
 muzzleFlash.position.set(0,0,d.mz-.08);vmGun.add(muzzleFlash);vm.add(vmGun)}
const HIP=new V3(.26,-.26,-.5),ADSP=new V3(0,-.16,-.36);
function updateVM(dt){if(!vmGun)return;const w=curW(),d=w?W[w.id]:null,sp=Math.hypot(P.vel.x,P.vel.z);vmKick=Math.max(0,vmKick-dt*9);vmLand*=Math.exp(-dt*7);vmSwingT=Math.max(0,vmSwingT-dt*3);
 const sw=P.switchT>0?P.switchT/.45:0,sprK=P.sprint?1:0;vm.userData.spr=lerp(vm.userData.spr||0,sprK,Math.min(1,dt*8));const sk=vm.userData.spr;
 const bx=Math.sin(P.bobT)*.012*Math.min(sp/5,1.3),by=Math.abs(Math.cos(P.bobT))*.012*Math.min(sp/5,1.3),a=P.ads;
 let adsY=w&&w.id==='sn'?-.12:ADSP.y;
 vm.position.set(lerp(HIP.x,ADSP.x,a)+bx*(1-a*.8)-mouseLag.x*.02,lerp(HIP.y,adsY,a)-by*(1-a*.8)+mouseLag.y*.02-sw*.35-vmLand*.15-vmReload*.14,lerp(HIP.z,ADSP.z,a)+vmKick*.07*(1-a*.5));
 vm.rotation.set(vmKick*.07-sk*.35+vmReload*.6-mouseLag.y*.02,-sk*.55+mouseLag.x*.02,sk*.2-vmReload*.3);
 if(d&&d.melee){const s=vmSwingT>0?Math.sin((1-vmSwingT)*Math.PI):0;vm.rotation.x+=-s*1.6;vm.rotation.z+=s*.4;vm.position.y-=s*.1;vm.position.x-=.05}
 if(P.reloading&&d)vmReload=lerp(vmReload,1,Math.min(1,dt*8));else vmReload=lerp(vmReload,0,Math.min(1,dt*10));
 if(muzzleFlash&&muzzleFlash.visible){muzzleFlash.userData.t-=dt;if(muzzleFlash.userData.t<=0)muzzleFlash.visible=false}
 mouseLag.x*=Math.exp(-dt*10);mouseLag.y*=Math.exp(-dt*10)}
const mouseLag={x:0,y:0};

/* ================= HIT DETECTION / DAMAGE ================= */
const RE={e:null,head:false,t:0};
function rayEnt(ox,oy,oz,dx,dy,dz,tmax,skip){RE.e=null;RE.t=tmax;RE.head=false;
 const test=(e,px,py,pz,sc)=>{const ex=px-ox,ez=pz-oz;if(ex*ex+ez*ez>(tmax+2)*(tmax+2))return;for(const s of SPHS){const cx=ex,cy=py+s[0]*sc-oy,cz=ez,b=cx*dx+cy*dy+cz*dz;if(b<0)continue;const c=cx*cx+cy*cy+cz*cz-s[1]*s[1],disc=b*b-c;if(disc<0)continue;const t=b-Math.sqrt(disc);if(t>=0&&t<RE.t){RE.t=t;RE.e=e;RE.head=s[2]}}};
 for(const b of bots)if(b.alive&&b!==skip&&b.state!=='drop')test(b,b.pos.x,b.pos.y,b.pos.z,1);
 for(const r of NET.remoteList)if(!r.dead&&!r.hidden&&r!==skip)test(r,r.pos.x,r.pos.y,r.pos.z,(r.flags&8)?.72:1);
 if(skip!==P&&P.alive&&(P.mode==='ground'))test(P,P.pos.x,P.pos.y,P.pos.z,P.crouching?.72:1);return RE.e}
const hurt=(e,d,src,head)=>e===P?hurtPlayer(d,src):e.remote?0:hurtBot(e,d,src,head);
function fireRay(ox,oy,oz,dx,dy,dz,d,owner,mul,mz){const maxD=Math.min(d.range*2,500),tw=rayWorld(ox,oy,oz,dx,dy,dz,maxD),wk=RH.kind,wo=RH.obj;rayEnt(ox,oy,oz,dx,dy,dz,tw,owner);
 let t=tw,hitE=RE.e;if(hitE)t=RE.t;const end=new V3(ox+dx*t,oy+dy*t,oz+dz*t);
 if(hitE){if(owner===P&&!hitE.remote){stats.hits++;if(RE.head)stats.heads++}const f=1-clamp((t-d.range*.6)/(d.range*1.4),0,.6),dmg=d.dmg*mul*f*(RE.head?d.hs:1);if(owner===P&&!hitE.remote){stats.dmg+=Math.min(dmg,hitE.hp+(hitE.shield||0));hitMarker(RE.head);dmgNum(end,Math.min(dmg,hitE.hp+(hitE.shield||0)),RE.head)}hurt(hitE,dmg,owner,RE.head);FX.sparks(end,5,1,.15,.1)}
 else if(wk){if(wk==='water')FX.splash(end);else{FX.sparks(end,4);FX.dust(end,3)}if(wk==='build'&&wo&&wo.ref)damageBuild(wo.ref,d.dmg*mul)}
 tracer(mz,end,d.tr);return t}

/* ================= WEAPONS (player) ================= */
const _mz=new V3();
const _ep=new V3();
function isFP(){const w=curW();return !P.third||P.mode==='bus'||(w&&w.id==='sn'&&P.ads>.55)}
function eyePos(){return isFP()?camera.position:_ep.set(P.pos.x,P.pos.y+P.eyeH,P.pos.z)}
function aimShot(dir){if(isFP())return{o:camera.position,d:dir};const head=eyePos(),c=camera.position,t=rayWorld(c.x,c.y,c.z,dir.x,dir.y,dir.z,300),d=new V3(c.x+dir.x*t-head.x,c.y+dir.y*t-head.y,c.z+dir.z*t-head.z);
 if(d.lengthSq()<9)return{o:head.clone(),d:dir};d.normalize();return{o:head.clone().addScaledVector(d,.5),d}}
function muzzlePos(){if(!isFP()){playerChar.parts.hold.getWorldPosition(_mz);return _mz.addScaledVector(dirFrom(P.yaw,P.pitch+P.kickP),.8)}
 const f=dirFrom(P.yaw,P.pitch+P.kickP),r=new V3(Math.cos(P.yaw),0,-Math.sin(P.yaw)),a=P.ads;return _mz.set(camera.position.x,camera.position.y,camera.position.z).addScaledVector(f,.9).addScaledVector(r,.2*(1-a)).addScaledVector(new V3(0,-1,0),.16*(1-a*.7))}
function tryFire(w){if(!w||P.cd>0||P.switchT>0||P.reloading||P.chan)return;const d=W[w.id];if(!d.auto&&!mouse.fresh)return;mouse.fresh=false;
 if(d.melee){meleeSwing(d);return}
 if(w.mag<=0){if(P.ammo[d.ammo]>0)startReload();else if(P.cd<=0){sfx.click();P.cd=.3}return}
 w.mag--;P.cd=d.rate;const eye=eyePos(),mul=RM[w.rar],spreadK=lerp(1,.25,P.ads)*(Math.hypot(P.vel.x,P.vel.z)>3?1.5:1)*(P.crouching?.75:1)*(P.onGround?1:2);
 sfx.gun(w.id,0,0,true);const mz=muzzlePos().clone();
 if(d.proj){const as=aimShot(dirFrom(P.yaw,P.pitch+P.kickP));spawnProj('rocket',as.o.x,as.o.y,as.o.z,as.d,P);if(NET.on)netSend({t:'rkt',o:[as.o.x,as.o.y,as.o.z].map(r2n),d:[as.d.x,as.d.y,as.d.z].map(r2n),r:w.rar})}
 else{const nd=[];let no=null;for(let i=0;i<d.pel;i++){const s=d.spread*spreadK,as=aimShot(dirFrom(P.yaw+rnd(-s,s),P.pitch+P.kickP+rnd(-s,s)));fireRay(as.o.x,as.o.y,as.o.z,as.d.x,as.d.y,as.d.z,d,P,mul,mz);stats.shots++;nd.push([as.d.x,as.d.y,as.d.z].map(r2n));no=[as.o.x,as.o.y,as.o.z].map(r2n)}
  if(NET.on&&no)netSend({t:'shot',w:w.id,r:w.rar,o:no,d:nd,st:r2n(netRenderTime())})}
 P.kickP+=d.rec*(1-P.ads*.4);P.kickY+=rnd(-.5,.5)*d.rec*.6;vmKick=1;P.pFire=1;P.shakeT=Math.max(P.shakeT,d.rec*3);
 if(muzzleFlash){muzzleFlash.visible=true;muzzleFlash.userData.t=.045;muzzleFlash.rotation.z=rnd(0,6);muzzleFlash.scale.setScalar(rnd(.8,1.5))}
 PA.spawn(mz.x,mz.y,mz.z,0,0,0,.08,.5,1,.8,.4,.7);
 if(w.mag<=0&&P.ammo[d.ammo]>0)setTimeout(()=>{if(curW()===w)startReload()},d.rate*1000+50)}
function meleeSwing(d){P.cd=d.rate;vmSwingT=1;P.swing=1;sfx.gun('pk',0,0,true);const eye=eyePos(),dir=dirFrom(P.yaw,P.pitch);if(NET.on)netSend({t:'melee',o:[eye.x,eye.y,eye.z].map(r2n),d:[dir.x,dir.y,dir.z].map(r2n),st:r2n(netRenderTime())});
 const tw=rayWorld(eye.x,eye.y,eye.z,dir.x,dir.y,dir.z,d.range),wk=RH.kind,wo=RH.obj;rayEnt(eye.x,eye.y,eye.z,dir.x,dir.y,dir.z,tw,P);
 const end=new V3(eye.x+dir.x*tw,eye.y+dir.y*tw,eye.z+dir.z*tw);
 if(RE.e&&RE.t<d.range){if(!RE.e.remote){stats.dmg+=d.dmg;hitMarker(RE.head)}hurt(RE.e,d.dmg*(RE.head?1.5:1),P,RE.head);FX.sparks(end,6,1,.2,.2)}
 else if(wk==='tree'){if(!NET.on){P.wood=Math.min(500,P.wood+10);notify('+10 Wood','#c9a06a')}FX.dust(end,6,.4,.7,.3);FX.sparks(end,3,.8,.6,.3);sfx.build()}
 else if(wk==='rock'){if(!NET.on)P.wood=Math.min(500,P.wood+4);FX.sparks(end,6);sfx.hit()}
 else if(wk==='build'&&wo&&wo.ref){damageBuild(wo.ref,15);FX.sparks(end,4)}else if(wk){FX.dust(end,3)}}
function startReload(){const w=curW();if(!w||P.reloading||P.chan)return;const d=W[w.id];if(d.melee||w.mag>=d.mag||P.ammo[d.ammo]<=0)return;P.reloading=true;P.reloadT=d.reload;sfx.reload()}
function updateWeapons(dt){const w=curW(),d=w?W[w.id]:null;P.cd-=dt;if(P.switchT>0)P.switchT-=dt;P.pFire=Math.max(0,P.pFire-dt*6);P.swing=Math.max(0,P.swing-dt*3);
 if(P.reloading){P.reloadT-=dt;if(!w||!d||d.melee){P.reloading=false}else if(P.reloadT<=0){const need=d.mag-w.mag,take=Math.min(need,P.ammo[d.ammo]);w.mag+=take;P.ammo[d.ammo]-=take;P.reloading=false}}
 P.adsOn=!!(mouse[2]&&d&&!d.melee&&!P.sprint&&!P.build.on&&P.mode==='ground'&&!P.reloading);P.ads=lerp(P.ads,P.adsOn?1:0,Math.min(1,dt*(w&&w.id==='sn'?6:11)));
 P.kickP*=Math.exp(-dt*7);P.kickY*=Math.exp(-dt*7);
 if(!P.build.on&&!P.edit&&mouse[0]&&P.mode==='ground'&&STATE==='playing'&&!uiOpen)tryFire(w);
 const scoped=w&&w.id==='sn'&&P.ads>.85;$('scope').style.display=scoped?'block':'none';vmGun&&(vmGun.visible=!scoped&&isFP());$('cross').style.display=(scoped||P.build.on)?'none':'block'}

/* ================= PROJECTILES ================= */
const PR=[];function initProj(){for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.7,6),new THREE.MeshLambertMaterial({color:0xcc4433}));m.geometry.rotateX(Math.PI/2);m.visible=false;scene.add(m);PR.push({on:false,m,x:0,y:0,z:0,vx:0,vy:0,vz:0,life:0,type:'',owner:null})}}
function spawnProj(type,x,y,z,dir,owner){const p=PR.find(q=>!q.on);if(!p)return;p.on=true;p.type=type;p.owner=owner;p.x=x+dir.x*.8;p.y=y+dir.y*.8-.1;p.z=z+dir.z*.8;const sp=type==='rocket'?58:17;p.vx=dir.x*sp;p.vy=dir.y*sp+(type==='gren'?4:0);p.vz=dir.z*sp;p.life=type==='rocket'?6:2.3;p.m.visible=true;p.m.material.color.set(type==='rocket'?0xcc4433:0x4a7a3a);p.m.scale.set(1,1,type==='rocket'?1:.5)}
function updateProj(dt){for(const p of PR){if(!p.on)continue;p.life-=dt;const ox=p.x,oy=p.y,oz=p.z;
 if(p.type==='rocket'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;PN.spawn(ox,oy,oz,0,0,0,.6,.5,.7,.7,.7,.4,0,2);PA.spawn(ox,oy,oz,0,0,0,.15,.4,1,.6,.2,1);
  const dx=p.x-ox,dy=p.y-oy,dz=p.z-oz,L=Math.hypot(dx,dy,dz)||.01;const t=rayWorld(ox,oy,oz,dx/L,dy/L,dz/L,L+.3);let hit=RH.kind!==null;rayEnt(ox,oy,oz,dx/L,dy/L,dz/L,hit?t:L+.3,p.owner);if(RE.e)hit=true;
  if(hit||p.life<=0){const tt=RE.e?RE.t:t;if(!NET.on)explode(ox+dx/L*tt,oy+dy/L*tt,oz+dz/L*tt,7,110,p.owner);p.on=false;p.m.visible=false;continue}}
 else{p.vy-=24*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const h=hAt(p.x,p.z)+.15;if(p.y<h){p.y=h;p.vy*=-.4;p.vx*=.7;p.vz*=.7}
  const a=cellAt(p.x,p.z);if(a)for(const o of a){if(o.t===2||p.y<o.y0||p.y>o.y1)continue;if(o.t===0?(p.x>o.x0&&p.x<o.x1&&p.z>o.z0&&p.z<o.z1):((p.x-o.x)**2+(p.z-o.z)**2<o.r*o.r)){p.x=ox;p.z=oz;p.vx*=-.4;p.vz*=-.4;break}}
  if(p.life<=0){if(!NET.on)explode(p.x,p.y,p.z,6,90,p.owner);p.on=false;p.m.visible=false;continue}}
 p.m.position.set(p.x,p.y,p.z);if(p.type==='rocket')p.m.lookAt(p.x+p.vx,p.y+p.vy,p.z+p.vz)}}
function explode(x,y,z,r,dmg,owner){FX.boom({x,y,z},r);sfx.boom(x,z);boomL.position.set(x,y+2,z);boomL.intensity=6;
 const dist=Math.hypot(x-camera.position.x,z-camera.position.z);P.shakeT=Math.max(P.shakeT,clamp(1-dist/60,0,1)*.9);
 const hit=(e,px,py,pz)=>{const d=Math.hypot(px-x,py+1-y,pz-z);if(d<r){const f=1-d/r,dm=dmg*f*f*1.4+dmg*.1;if(owner===P&&e!==P){stats.dmg+=dm;hitMarker(false)}hurt(e,e===owner?dm*.5:dm,owner,false)}};
 for(const b of bots)if(b.alive&&b.state!=='drop')hit(b,b.pos.x,b.pos.y,b.pos.z);if(P.alive&&P.mode==='ground')hit(P,P.pos.x,P.pos.y,P.pos.z);
 for(const s of builds.slice())if(Math.hypot(s.x-x,s.z-z)<r+2)damageBuild(s,dmg*(1-Math.hypot(s.x-x,s.z-z)/(r+3)))}
function throwGrenade(){if(P.items.grenade<=0||P.mode!=='ground'||P.chan)return;P.items.grenade--;spawnProj('gren',camera.position.x,camera.position.y,camera.position.z,dirFrom(P.yaw,P.pitch+.12),P);if(NET.on){const e=eyePos(),dd=dirFrom(P.yaw,P.pitch+.12);netSend({t:'gren',o:[e.x,e.y,e.z].map(r2n),d:[dd.x,dd.y,dd.z].map(r2n)})}sfx.step(.3)}

