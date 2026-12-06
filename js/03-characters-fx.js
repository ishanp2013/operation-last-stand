
/* ================= WEAPONS DATA ================= */
const RC=[0xb0b0b0,0x3dd13d,0x3d8bff,0xb44cff,0xffb000],RCSS=['#b0b0b0','#3dd13d','#3d8bff','#b44cff','#ffb000'],RN=['Common','Uncommon','Rare','Epic','Legendary'];
const wname=w=>RN[w.rar]+' '+W[w.id].name;
const GD=0x2a2d33,GM=0x5a606b,GW_=0x7a5232;
const GUNS={
 ar:{p:[['b',GD,0,0,0,.07,.11,.55],['c',GM,0,.012,-.5,.022,.45],['b','A',0,.07,-.02,.05,.03,.3],['b',GD,.0,-.13,.04,.05,.17,.07],['b',GD,0,-.04,.38,.06,.1,.28],['b',GM,0,.09,-.08,.04,.05,.12]],mz:-.74,hr:[0,-.1,.12],hl:[0,-.06,-.28]},
 smg:{p:[['b',GD,0,0,0,.065,.1,.4],['c',GM,0,.01,-.34,.02,.25],['b','A',0,.065,0,.045,.025,.22],['b',GD,0,-.2,-.02,.045,.3,.07],['b',GD,0,-.1,.14,.05,.12,.06]],mz:-.5,hr:[0,-.1,.12],hl:[0,-.06,-.2]},
 sg:{p:[['b',GD,0,0,0,.07,.09,.5],['c',GM,0,.025,-.55,.026,.85],['c',GM,0,-.015,-.55,.026,.85],['b',GW_,0,-.06,-.3,.08,.06,.22],['b',GW_,0,-.03,.4,.07,.12,.34],['b','A',0,.07,0,.04,.02,.3]],mz:-.98,hr:[0,-.08,.15],hl:[0,-.08,-.3]},
 sn:{p:[['b',GD,0,0,0,.06,.1,.75],['c',GM,0,.01,-.8,.018,.9],['c',0x1a1c20,0,.1,-.05,.035,.34],['b','A',0,.065,.1,.04,.02,.3],['b',GD,0,-.04,.5,.06,.1,.3],['b',GM,.06,.02,.1,.06,.02,.03]],mz:-1.25,hr:[0,-.1,.15],hl:[0,-.06,-.35]},
 pi:{p:[['b',GM,0,.02,-.05,.05,.06,.3],['b',GD,0,-.07,.1,.05,.16,.07],['b','A',0,.055,-.05,.052,.012,.25]],mz:-.22,hr:[0,-.1,.1],hl:[0,-.1,.05]},
 rl:{p:[['c',0x4a5a3a,0,0,-.2,.09,1.1],['c',GM,0,0,-.78,.12,.12],['c',GD,0,0,.4,.11,.14],['b','A',0,.09,-.1,.04,.03,.4],['b',GD,0,-.12,.02,.05,.15,.06]],mz:-.85,hr:[0,-.12,.05],hl:[0,-.05,-.4]},
 pk:{p:[['v',GW_,0,0,0,.025,.8],['b',GM,0,.43,0,.05,.06,.34],['b','A',0,.43,-.18,.04,.05,.06],['b','A',0,.43,.18,.04,.05,.06]],mz:0,hr:[0,-.1,0],hl:[0,0,0],melee:true}};
const CYG=new THREE.CylinderGeometry(1,1,1,8),SPH=new THREE.SphereGeometry(1,10,8);
const matC={};function mat(c){return matC[c]||(matC[c]=new THREE.MeshLambertMaterial({color:c}))}
function mk(g,c,x,y,z,sx,sy,sz){const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m}
function makeGun(id,rar){if(id==='pk')return makePick(COS.pick);const g=new Group(),d=GUNS[id];for(const p of d.p){const c=p[1]==='A'?RC[rar||0]:p[1];let m;
  if(p[0]==='b')m=mk(UB,c,p[2],p[3],p[4],p[5],p[6],p[7]);else if(p[0]==='c'){m=mk(CYG,c,p[2],p[3],p[4],p[5],p[6],p[5]);m.rotation.x=Math.PI/2}else m=mk(CYG,c,p[2],p[3],p[4],p[5],p[6],p[5]);g.add(m)}
 g.userData.mz=d.mz;return g}
const SKINS=[0xf1c9a5,0xd9a37a,0xb87a52,0x8a5a3a],SHIRTS=[0xe63946,0x2a9d8f,0xf4a261,0x457b9d,0x9b5de5,0xf15bb5,0x00bbf9,0x80b918,0xffbe0b,0xff6b35],PANTS=[0x264653,0x3a3a4a,0x4a4e69,0x2b2d42,0x5a4a3a];
const CONEG=new THREE.ConeGeometry(1,1,6),glowC={};
function gmat(c){return glowC[c]||(glowC[c]=new THREE.MeshBasicMaterial({color:c}))}
function mkG(g,c,x,y,z,sx,sy,sz){const m=new THREE.Mesh(g,gmat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m}
function addHat(head,o){const a=o.accent,A=(g,x,y,z,sx,sy,sz,c)=>head.add((o.glow&&c===o.glow?mkG:mk)(g,c===undefined?a:c,x,y,z,sx,sy,sz));
 switch(o.hat){
 case 0:A(UB,0,.3,0,.32,.08,.32);A(UB,0,.27,-.19,.28,.03,.14);break;
 case 1:A(SPH,0,.22,0,.19,.15,.19);break;
 case 2:A(CYG,0,.32,0,.17,.07,.17);for(let k=0;k<5;k++){const t=k/5*6.283;A(CONEG,Math.cos(t)*.15,.4,Math.sin(t)*.15,.04,.12,.04)}break;
 case 3:A(SPH,0,.26,0,.19,.12,.19);A(SPH,0,.38,0,.05,.05,.05,0xffffff);break;
 case 4:A(UB,0,.36,0,.05,.17,.3);break;
 case 5:A(UB,0,.17,.1,.36,.36,.14,o.shirt);A(UB,0,.34,0,.36,.08,.36,o.shirt);A(UB,-.17,.17,-.02,.06,.34,.3,o.shirt);A(UB,.17,.17,-.02,.06,.34,.3,o.shirt);break;
 case 6:for(const s of[-1,1]){const m=mk(CONEG,a,s*.1,.4,0,.07,.2,.05);m.rotation.z=-s*.25;head.add(m)}break}}
function addPack(torso,o){const a=o.accent,add=(m)=>torso.add(m);
 switch(o.pack){
 case'pack':add(mk(UB,a,0,.32,.2,.4,.45,.16));break;
 case'jet':for(const s of[-1,1]){add(mk(CYG,0x8a909a,s*.12,.32,.2,.09,.5,.09));const fl=mkG(CONEG,0xff9a2a,s*.12,-.02,.2,.07,.22,.07);fl.rotation.x=Math.PI;add(fl)}break;
 case'cape':{const m=mk(UB,a,0,.02,.19,.46,.85,.04);m.rotation.x=.1;add(m)}break;
 case'wings':for(const s of[-1,1]){const m=mk(UB,0xffffff,s*.42,.5,.22,.5,.05,.22);m.rotation.z=s*.55;add(m);const m2=mk(UB,0xe8f0ff,s*.62,.7,.22,.4,.04,.18);m2.rotation.z=s*.9;add(m2)}break;
 case'tank':add(mk(CYG,0x2aa7b8,0,.3,.2,.13,.55,.13));add(mk(UB,0x333333,0,.62,.2,.06,.08,.06));break;
 case'bear':add(mk(SPH,0x8a5a3a,0,.3,.2,.2,.22,.12));add(mk(SPH,0x8a5a3a,-.12,.48,.2,.07,.07,.05));add(mk(SPH,0x8a5a3a,.12,.48,.2,.07,.07,.05));add(mk(SPH,0xd9b48a,0,.26,.3,.1,.1,.04));break}}
const SLEEVED=new Set(['royal','gold','void','fox','frost']);
function makeChar(o){const root=new Group();root.rotation.order='YXZ';const inner=new Group();inner.scale.setScalar(.95);root.add(inner);
 const mkLeg=x=>{const g=new Group();g.position.set(x,.92,0);g.add(mk(UB,o.pants,0,-.43,0,.2,.86,.22));g.add(mk(UB,0xf4f4f4,0,-.88,-.04,.22,.12,.34));g.add(mk(UB,o.accent,0,-.94,-.04,.23,.04,.35));g.add(mk(UB,0xe6e6e6,0,-.74,0,.225,.06,.245));inner.add(g);return g};
 const legL=mkLeg(-.13),legR=mkLeg(.13);
 const torso=new Group();torso.position.set(0,.92,0);torso.add(mk(UB,o.shirt,0,.3,0,.5,.6,.28));torso.add(mk(UB,0x222222,0,.02,0,.52,.08,.3));torso.add(mk(UB,o.accent,.1,.32,-.145,.1,.56,.01));
 if(o.glow){torso.add(mkG(UB,o.glow,0,.36,-.15,.2,.2,.03));torso.add(mkG(UB,o.glow,0,.04,-.16,.54,.03,.03))}
 inner.add(torso);addPack(torso,o);
 const head=new Group();head.position.set(0,.66,0);torso.add(head);head.add(mk(SPH,o.skin,0,.17,0,.15,.17,.15));head.add(o.glow?mkG(UB,o.glow,0,.19,-.12,.2,.05,.05):mk(UB,0x112233,0,.19,-.12,.2,.06,.06));addHat(head,o);
 const mkArm=x=>{const g=new Group();g.position.set(x,.5,0);g.add(mk(UB,SLEEVED.has(o.id)?o.shirt:o.skin,0,-.15,0,.15,.3,.15));g.add(mk(UB,o.skin,0,-.44,0,.13,.28,.13));g.add(mk(UB,0xffffff,0,-.33,0,.165,.1,.165));g.add(mk(UB,o.accent,0,-.54,0,.145,.05,.145));if(o.glow)g.add(mkG(UB,o.glow,0,-.27,0,.16,.03,.16));torso.add(g);return g};
 const armL=mkArm(-.33),armR=mkArm(.33),hold=new Group();hold.position.set(0,-.58,0);hold.rotation.x=-Math.PI/2;armR.add(hold);
 return{root,parts:{legL,legR,torso,head,armL,armR,hold},ph:Math.random()*6,dt:0,gun:null,gid:''}}
function setGun(c,id,rar){const key=id+rar+(id==='pk'?COS.pick:'');if(c.gid===key)return;c.gid=key;const h=c.parts.hold;while(h.children.length)h.remove(h.children[0]);
 if(id){const g=makeGun(id,rar);if(id==='pk'){g.rotation.x=Math.PI/2;g.position.set(0,.05,0);g.scale.setScalar(.9)}else{g.scale.setScalar(.8);g.position.set(0,0,-.1)}h.add(g)}c.hasGun=!!id&&id!=='pk'}
function animChar(c,dt,a){const p=c.parts;c.ph+=dt*Math.min(a.spd,9)*1.35;const amp=Math.min(a.spd/5.5,1.25)*.85,s=Math.sin(c.ph)*amp,cr=a.crouch||0,hy=.92-.3*cr;
 p.legL.position.y=p.legR.position.y=hy;p.torso.position.y=hy;p.legL.scale.y=p.legR.scale.y=hy/.92;
 p.legL.rotation.x=a.air?.5:s;p.legR.rotation.x=a.air?-.3:-s;
 if(c.hasGun&&a.aim){p.armR.rotation.x=1.45+(a.fire||0)*.15;p.armL.rotation.x=1.3-(a.reload?.8:0);p.armR.rotation.z=-.1;p.armL.rotation.z=.4}
 else{p.armR.rotation.x=-s*.9;p.armL.rotation.x=s*.9;p.armR.rotation.z=0;p.armL.rotation.z=0;if(a.swing)p.armR.rotation.x=1.2-a.swing*2.4}
 p.torso.rotation.x=-.08*amp+(a.hit||0)*.35;p.head.rotation.x=Math.sin(T*1.5+c.ph)*.02;
 if(a.dead){c.dt+=dt;const k=Math.min(c.dt*3.2,1),e=1-Math.pow(1-k,3);c.root.rotation.x=-e*1.5;p.armL.rotation.z=e*1.1;p.armR.rotation.z=-e*1.1;p.legL.rotation.x=e*.25;p.legR.rotation.x=-e*.2;c.spawnT=0;
  if(c.dt>1.4){const f=Math.max(0,1-(c.dt-1.4)/.45);c.root.scale.setScalar(Math.max(f,.001));if(!c.puffed){c.puffed=true;const q=c.root.position;FX.dust({x:q.x,y:q.y+.3,z:q.z},14,.75,.9,1);FX.sparks({x:q.x,y:q.y+.6,z:q.z},22,.4,.8,1)}}}
 else{c.dt=0;c.puffed=false;c.root.rotation.x=0;
  if(c.spawnT>0){c.spawnT-=dt;const k=1-clamp(c.spawnT/1.2,0,1),e=clamp((k-.3)/.55,0,1);c.root.scale.set(1,Math.max(.02,1-Math.pow(1-e,3)+Math.sin(e*3.14)*.08),1)}
  else if(c.root.scale.y!==1)c.root.scale.set(1,1,1)}}
let prevR,prevS,prevCam,prevChar,prevGun='ar';
function initPreview(){prevR=new THREE.WebGLRenderer({canvas:$('prev'),alpha:true,antialias:true});prevR.setSize(360,500,false);prevS=new THREE.Scene();prevS.add(new THREE.HemisphereLight(0xffffff,0x556677,1.1));const d=new THREE.DirectionalLight(0xffffff,.9);d.position.set(2,3,3);prevS.add(d);
 prevCam=new THREE.PerspectiveCamera(32,360/500,.1,50);prevCam.position.set(0,1.1,5.2);prevCam.lookAt(0,.95,0);rebuildPreview()}
function rebuildPreview(gun){if(gun)prevGun=gun;if(prevChar)prevS.remove(prevChar.root);prevChar=makeChar(charOpts());setGun(prevChar,prevGun,4);prevChar.hasGun=prevGun!=='pk';prevS.add(prevChar.root)}
function renderPreview(dt){if(!prevR)return;prevChar.root.rotation.y+=dt*.6;animChar(prevChar,dt,{spd:0,aim:prevGun!=='pk',crouch:0});prevChar.parts.torso.position.y+=Math.sin(T*2)*.004;prevR.render(prevS,prevCam)}

/* ================= PARTICLES / TRACERS ================= */
class Particles{constructor(max,add){this.max=max;this.head=0;const n=max;this.pos=new Float32Array(n*3);this.col=new Float32Array(n*4);this.size=new Float32Array(n);this.vel=new Float32Array(n*3);this.life=new Float32Array(n);this.ml=new Float32Array(n).fill(1);this.g=new Float32Array(n);this.grow=new Float32Array(n);this.s0=new Float32Array(n);this.c0=new Float32Array(n*4);
  const geo=new THREE.BufferGeometry();this.pa=new THREE.BufferAttribute(this.pos,3);this.ca=new THREE.BufferAttribute(this.col,4);this.sa=new THREE.BufferAttribute(this.size,1);geo.setAttribute('position',this.pa);geo.setAttribute('aCol',this.ca);geo.setAttribute('aSize',this.sa);
  this.u={uScale:{value:800}};this.mat=new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:'attribute float aSize;attribute vec4 aCol;varying vec4 vC;uniform float uScale;void main(){vC=aCol;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/max(-mv.z,.1);gl_Position=projectionMatrix*mv;}',fragmentShader:'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(vC.rgb,(1.-d*d)*vC.a);}'});
  this.pts=new THREE.Points(geo,this.mat);this.pts.frustumCulled=false;scene.add(this.pts)}
 spawn(x,y,z,vx,vy,vz,life,size,r,g,b,a,grav=0,grow=0){const i=this.head++%this.max;this.pos[i*3]=x;this.pos[i*3+1]=y;this.pos[i*3+2]=z;this.vel[i*3]=vx;this.vel[i*3+1]=vy;this.vel[i*3+2]=vz;this.life[i]=life;this.ml[i]=life;this.s0[i]=size;this.c0[i*4]=r;this.c0[i*4+1]=g;this.c0[i*4+2]=b;this.c0[i*4+3]=a;this.g[i]=grav;this.grow[i]=grow}
 update(dt){for(let i=0;i<this.max;i++){if(this.life[i]>0){this.life[i]-=dt;const t=1-Math.max(this.life[i],0)/this.ml[i];this.vel[i*3+1]-=this.g[i]*dt;this.pos[i*3]+=this.vel[i*3]*dt;this.pos[i*3+1]+=this.vel[i*3+1]*dt;this.pos[i*3+2]+=this.vel[i*3+2]*dt;
   this.size[i]=this.s0[i]*(1+this.grow[i]*t);this.col[i*4]=this.c0[i*4];this.col[i*4+1]=this.c0[i*4+1];this.col[i*4+2]=this.c0[i*4+2];this.col[i*4+3]=this.c0[i*4+3]*(1-t)}else if(this.size[i]!==0){this.size[i]=0;this.col[i*4+3]=0}}
  this.pa.needsUpdate=this.ca.needsUpdate=this.sa.needsUpdate=true;this.u.uScale.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360))}
 clear(){this.life.fill(0)}}
let PA,PN;
function fx(){return{
 sparks(p,n,r=1,g=.8,b=.4){for(let i=0;i<n;i++)PA.spawn(p.x,p.y,p.z,rnd(-4,4),rnd(1,5),rnd(-4,4),rnd(.15,.4),.18,r,g,b,1,12)},
 dust(p,n,r=.6,g=.55,b=.45){for(let i=0;i<n;i++)PN.spawn(p.x,p.y,p.z,rnd(-1.5,1.5),rnd(.5,2),rnd(-1.5,1.5),rnd(.4,.9),.7,r,g,b,.6,-.5,2)},
 splash(p){for(let i=0;i<14;i++)PN.spawn(p.x,0,p.z,rnd(-2,2),rnd(2,6),rnd(-2,2),rnd(.4,.8),.35,.8,.9,1,.8,14)},
 boom(p,r){for(let i=0;i<40;i++){const a=rnd(0,6.28),e=rnd(-.3,1),sp=rnd(2,r*1.6);PA.spawn(p.x,p.y+1,p.z,Math.cos(a)*sp,e*sp,Math.sin(a)*sp,rnd(.3,.8),rnd(1.5,3.5),1,rnd(.4,.8),.15,1,-1,1.5)}
  for(let i=0;i<30;i++){const a=rnd(0,6.28),sp=rnd(1,r*.6);PN.spawn(p.x,p.y+1,p.z,Math.cos(a)*sp,rnd(1,5),Math.sin(a)*sp,rnd(1.2,2.6),rnd(2.5,5),.25,.25,.25,.7,-.6,2.5)}this.sparks(p,20)}}}
const FX=fx();
/* ---- materialize beam (spawn animation) ---- */
const SPAWNS=[];let spawnMats=null;
function spawnFX(ch,x,y,z){if(!spawnMats){const m=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});spawnMats={beam:m(0x66e0ff),ring:m(0xbff6ff),disc:m(0x2fa8ff)}}
 const g=new Group(),beam=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,18,20,1,true),spawnMats.beam.clone());beam.position.y=9;g.add(beam);
 const rings=[];for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.95,.07,8,28),spawnMats.ring.clone());r.rotation.x=Math.PI/2;g.add(r);rings.push(r)}
 const disc=new THREE.Mesh(new THREE.CircleGeometry(1.5,24),spawnMats.disc.clone());disc.rotation.x=-Math.PI/2;disc.position.y=.05;g.add(disc);
 g.position.set(x,y,z);scene.add(g);SPAWNS.push({g,beam,rings,disc,t:0});if(ch){ch.spawnT=1.2;ch.root.scale.set(1,.02,1)}
 for(let i=0;i<24;i++)PA.spawn(x+rnd(-.8,.8),y+.1,z+rnd(-.8,.8),rnd(-.3,.3),rnd(2,5),rnd(-.3,.3),rnd(.6,1.2),.15,.4,.9,1,1,0)}
function updateSpawns(dt){for(let i=SPAWNS.length-1;i>=0;i--){const s=SPAWNS[i];s.t+=dt;const L=1.7,k=s.t/L,fade=k>.7?Math.max(0,1-(k-.7)/.3):1;
  s.beam.material.opacity=.35*fade*Math.min(1,s.t*4);s.disc.material.opacity=.5*fade;
  s.rings.forEach((r,j)=>{const ph=((s.t*1.4+j/5)%1);r.position.y=ph*3.4;const sc=1+.35*Math.sin(ph*3.14);r.scale.set(sc,sc,sc);r.material.opacity=.75*Math.sin(ph*3.14)*fade});
  if(s.t>=L){scene.remove(s.g);s.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});SPAWNS.splice(i,1)}}}
const TRC=[],TRM=[new THREE.MeshBasicMaterial({color:0xffe9a0,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})];let trI=0;
function initTracers(){for(let i=0;i<48;i++){const m=new THREE.Mesh(UB,TRM[0].clone());m.visible=false;m.frustumCulled=false;scene.add(m);TRC.push({m,l:0})}}
function tracer(a,b,col=0xffe9a0){const t=TRC[trI++%TRC.length];t.m.visible=true;t.m.material.color.set(col);t.m.position.copy(a).lerp(b,.5);const L=a.distanceTo(b);if(L<.5){t.m.visible=false;return}t.m.scale.set(.03,.03,Math.min(L,40));t.m.lookAt(b);if(L>40){const d=b.clone().sub(a).normalize();t.m.position.copy(a).addScaledVector(d,20)}t.l=.07}
function updateTracers(dt){for(const t of TRC)if(t.m.visible){t.l-=dt;if(t.l<=0)t.m.visible=false}}
