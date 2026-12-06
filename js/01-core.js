'use strict';
const $=id=>document.getElementById(id);
if(typeof THREE==='undefined'){$('loadtxt').textContent='Could not load Three.js from the CDN. An internet connection is required for this dependency.';throw new Error('THREE missing');}
const V3=THREE.Vector3,Color=THREE.Color,Group=THREE.Group;

/* ================= SETTINGS ================= */
const DEF={quality:'high',res:100,sens:1,fov:90,master:.8,music:.35,sfx:.9,invert:false,shake:1,chColor:'#ffffff',chSize:7,chGap:6,chStyle:'cross',view:'third',shoulder:1,fps:'unlimited',padInvert:false,vibrate:true,padLook:4,padAds:4,padBuildMul:1,padEditMul:1,padAuto:true,padBuildNow:true,padEditHold:.2,padDeadL:24,padDeadR:27,padCurve:'exponential',padAssist:100,padPreset:'builderpro',padKeys:{},boxDiff:1,keys:{},cosm:{skin:'rookie',pack:'pack',pick:'classic'}};
let S=Object.assign({},DEF);
try{Object.assign(S,JSON.parse(localStorage.getItem('ols_settings')||'{}'))}catch(e){}
S.cosm=Object.assign({skin:'rookie',pack:'pack',pick:'classic'},S.cosm||{});S.keys=S.keys||{};
const saveS=()=>{try{localStorage.setItem('ols_settings',JSON.stringify(S))}catch(e){}};
const QUAL={low:{pr:1,shadow:0,draw:300,grass:0,fog:280},medium:{pr:1.25,shadow:1024,draw:450,grass:90,fog:420},high:{pr:2,shadow:2048,draw:620,grass:140,fog:580}};
const SETUI=[['quality','Graphics Quality','select',['low','medium','high']],['res','Resolution Scale','range',50,100,5,'%'],['sens','Mouse Sensitivity','range',.2,3,.1,'x'],['fov','Field of View','range',60,110,1,'°'],['master','Master Volume','range',0,1,.05,''],['music','Music Volume','range',0,1,.05,''],['sfx','Effects Volume','range',0,1,.05,''],['invert','Invert Mouse Y','check'],['shake','Camera Shake','range',0,2,.1,'x'],['chStyle','Crosshair Style','select',['cross','dot','circle']],['chColor','Crosshair Color','color'],['chSize','Crosshair Size','range',2,20,1,'px'],['chGap','Crosshair Gap','range',0,20,1,'px'],['view','Default Camera','select',['third','first']],['fps','FPS Limit','select',['unlimited','30','60','90','120','144']],['padLook','Controller Look Sensitivity','range',1,10,1,''],['padAds','Controller Aim (ADS) Sensitivity','range',1,10,1,''],['padBuildMul','Build Mode Sensitivity','range',.5,2,.1,'x'],['padEditMul','Edit Mode Sensitivity','range',.5,2,.1,'x'],['padCurve','Look Input Curve','select',['exponential','linear']],['padDeadL','Left Stick Deadzone','range',0,50,1,'%'],['padDeadR','Right Stick Deadzone','range',0,50,1,'%'],['padAssist','Aim Assist Strength','range',0,100,5,'%'],['padAuto','Controller Auto-Run','check'],['padBuildNow','Build Immediately','check'],['padEditHold','Edit Hold Time','range',.1,.6,.05,'s'],['padInvert','Invert Controller Y','check'],['vibrate','Controller Vibration','check']];
(function(){const b=$('setbody');SETUI.forEach(s=>{const r=document.createElement('div');r.className='row';const k=s[0];let h=`<label>${s[1]}</label>`;
 if(s[2]==='select')h+=`<select id="s_${k}">${s[3].map(o=>`<option ${S[k]===o?'selected':''}>${o}</option>`).join('')}</select>`;
 else if(s[2]==='range')h+=`<input type="range" id="s_${k}" min="${s[3]}" max="${s[4]}" step="${s[5]}" value="${S[k]}"><span id="v_${k}">${S[k]}${s[6]}</span>`;
 else if(s[2]==='check')h+=`<input type="checkbox" id="s_${k}" ${S[k]?'checked':''}>`;else h+=`<input type="color" id="s_${k}" value="${S[k]}">`;
 r.innerHTML=h;b.appendChild(r);const el=r.querySelector('#s_'+k);
 el.addEventListener('input',()=>{S[k]=s[2]==='check'?el.checked:s[2]==='range'?parseFloat(el.value):el.value;const v=$('v_'+k);if(v)v.textContent=S[k]+s[6];saveS();applySettings()})})})();

/* ================= AUDIO ================= */
let AC,mG,sG,musG,noiseBuf,engOsc,engG;
function initAudio(){if(AC){if(AC.state==='suspended')AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 mG=AC.createGain();sG=AC.createGain();musG=AC.createGain();sG.connect(mG);musG.connect(mG);mG.connect(AC.destination);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*1.5,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 applyVol();
 const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=450;const g=AC.createGain();g.gain.value=.05;
 const lfo=AC.createOscillator();lfo.frequency.value=.12;const lg=AC.createGain();lg.gain.value=.03;lfo.connect(lg);lg.connect(g.gain);lfo.start();src.connect(lp);lp.connect(g);g.connect(sG);src.start();
 engOsc=AC.createOscillator();engOsc.type='sawtooth';engOsc.frequency.value=50;engG=AC.createGain();engG.gain.value=0;const elp=AC.createBiquadFilter();elp.type='lowpass';elp.frequency.value=300;engOsc.connect(elp);elp.connect(engG);engG.connect(sG);engOsc.start();
 const sc=[220,261.6,293.7,329.6,392,440,523.3,587.3];let bt=0;
 setInterval(()=>{if(!AC||AC.state!=='running')return;bt++;const game=STATE==='playing'||STATE==='paused';
  if(bt%4===0){tone(sc[0]/2,2.2,'triangle',.22,0,0,musG);tone(sc[2],2.2,'sine',.1,0,0,musG);tone(sc[4],2.2,'sine',.08,0,0,musG)}
  if(Math.random()<(game?.55:.7))tone(pick(sc),.9,'triangle',.12,0,0,musG);
  if(Math.random()<.06&&game)tone(rnd(2200,3400),.25,'sine',.04,rnd(2800,4200),0,sG)},520);}
function applyVol(){if(!AC)return;mG.gain.value=S.master;sG.gain.value=S.sfx;musG.gain.value=S.music*.6}
function tone(f,dur,type='sine',vol=.2,f2=0,delay=0,bus=null,pan=0){if(!AC)return;const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);let out=g;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);out=p}out.connect(bus||sG);o.start(t);o.stop(t+dur+.05)}
function noise(dur,vol,lp=4000,hp=100,pan=0,delay=0){if(!AC)return;const t=AC.currentTime+delay,s=AC.createBufferSource();s.buffer=noiseBuf;s.playbackRate.value=.8+Math.random()*.4;
 const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(lp,t);f.frequency.exponentialRampToValueAtTime(Math.max(80,lp*.25),t+dur);const h=AC.createBiquadFilter();h.type='highpass';h.frequency.value=hp;
 const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(h);h.connect(g);let out=g;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);out=p}out.connect(sG);s.start(t,Math.random()*.4);s.stop(t+dur+.05)}
let CY=0;
function spat(x,z){const dx=x-camera.position.x,dz=z-camera.position.z,d=Math.hypot(dx,dz);const rx=Math.cos(CY),rz=-Math.sin(CY);return{v:Math.pow(clamp(1-d/260,0,1),1.6),p:d>1?clamp((dx*rx+dz*rz)/d,-1,1)*.8:0,d}}
const sfx={
 gun(id,x,z,own){let v=1,p=0;if(!own){const s=spat(x,z);v=s.v;p=s.p;if(v<.02)return}
  switch(id){case 'ar':noise(.13,.55*v,5200,300,p);tone(160,.1,'square',.25*v,60,0,null,p);break;
  case 'smg':noise(.08,.4*v,6500,500,p);tone(240,.06,'sawtooth',.18*v,100,0,null,p);break;
  case 'sg':noise(.4,.95*v,3600,100,p);tone(95,.3,'sawtooth',.5*v,35,0,null,p);noise(.25,.25*v,1500,100,p,.3);break;
  case 'sn':noise(.55,.9*v,9000,200,p);tone(320,.5,'square',.4*v,40,0,null,p);noise(.5,.2*v,1200,100,p,.18);break;
  case 'pi':noise(.1,.45*v,4800,400,p);tone(270,.08,'square',.2*v,110,0,null,p);break;
  case 'rl':noise(.7,.55*v,1400,100,p);tone(210,.55,'sawtooth',.3*v,55,0,null,p);break;
  default:noise(.09,.25*v,3000,1500,p)}},
 click(){noise(.03,.2,6000,2000)},reload(){tone(900,.04,'square',.1);tone(500,.05,'square',.1,0,.5);tone(1100,.04,'square',.12,0,1.1)},
 step(v=.12){noise(.07,v,700,90)},jump(){tone(180,.15,'sine',.18,320)},land(k=1){noise(.15,.3*k,500,60);tone(90,.15,'sine',.25*k,40)},
 pickup(){tone(660,.08,'triangle',.2);tone(990,.12,'triangle',.2,0,.07)},heal(){tone(520,.2,'sine',.2,780);tone(780,.25,'sine',.2,1040,.15)},
 boom(x,z){const s=spat(x,z);const v=Math.max(s.v,.12);noise(1.2,1.1*v,1800,40,s.p);tone(80,.9,'sawtooth',.6*v,25,0,null,s.p)},
 hit(){tone(1500,.06,'square',.15)},kill(){tone(800,.08,'square',.2);tone(1200,.15,'square',.2,0,.08)},hurt(){noise(.12,.35,1200,100);tone(140,.15,'sawtooth',.2,70)},
 warn(){for(let i=0;i<3;i++){tone(520,.25,'sawtooth',.2,0,i*.5);tone(700,.25,'sawtooth',.2,0,i*.5+.25)}},ui(){tone(700,.05,'triangle',.15);tone(1000,.06,'triangle',.12,0,.04)},
 build(){noise(.1,.3,900,80);tone(300,.08,'square',.1,150)},splash(){noise(.3,.3,1800,300)},
 win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.5,'triangle',.3,0,i*.18))},lose(){[400,350,300,220].forEach((f,i)=>tone(f,.6,'sawtooth',.25,f*.9,i*.3))}};

/* ================= RENDERER / SCENE ================= */
const canvas=$('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.autoClear=false;renderer.setClearColor(0xbfe3ff);renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xcfe8ff,100,580);
const camera=new THREE.PerspectiveCamera(90,1,.1,2600);scene.add(camera);
const vmScene=new THREE.Scene(),vmCam=new THREE.PerspectiveCamera(58,1,.01,10);vmScene.add(vmCam);
vmScene.add(new THREE.HemisphereLight(0xffffff,0x778899,1.0));const vl=new THREE.DirectionalLight(0xffffff,.8);vl.position.set(1,2,1);vmScene.add(vl);
scene.add(new THREE.HemisphereLight(0xcfe8ff,0x6e7d57,.8));scene.add(new THREE.AmbientLight(0xffffff,.12));
const sun=new THREE.DirectionalLight(0xfff0d0,1.1);sun.shadow.camera.left=-110;sun.shadow.camera.right=110;sun.shadow.camera.top=110;sun.shadow.camera.bottom=-110;sun.shadow.camera.near=10;sun.shadow.camera.far=600;sun.shadow.bias=-.0006;
scene.add(sun,sun.target);const SUNDIR=new V3(.55,.8,.3).normalize();
const boomL=new THREE.PointLight(0xffaa55,0,60);scene.add(boomL);
const NET={on:false};
let STATE='loading',T=0,frameN=0,uiOpen=null,locked=false;
function applySettings(){const q=QUAL[S.quality];renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,q.pr)*S.res/100);renderer.setSize(innerWidth,innerHeight,false);
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();vmCam.aspect=camera.aspect;vmCam.updateProjectionMatrix();
 const sh=q.shadow>0;if(renderer.shadowMap.enabled!==sh){renderer.shadowMap.enabled=sh;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}
 sun.castShadow=sh;if(sh&&sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 scene.fog.far=q.fog;applyVol();const c=$('cross');c.className=S.chStyle==='cross'?'':S.chStyle;c.style.setProperty('--cc',S.chColor);c.style.setProperty('--cs',S.chSize+'px');c.style.setProperty('--cg',S.chGap+'px');}
addEventListener('resize',applySettings);

/* ================= GEOMETRY BATCHING / COLLISION GRID ================= */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3(),_s=new V3(),_nm=new THREE.Matrix3(),_c=new Color();
function TM(x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0){_e.set(rx,ry,rz);_q.setFromEuler(_e);_p.set(x,y,z);_s.set(sx,sy,sz);return _m.compose(_p,_q,_s)}
const UB=new THREE.BoxGeometry(1,1,1),UC=new THREE.CylinderGeometry(1,1,1,10),UCT=new THREE.CylinderGeometry(.6,1,1,9),UK=new THREE.ConeGeometry(1,1,8),UK4=new THREE.ConeGeometry(1,1,4),UK3=new THREE.ConeGeometry(1,1,3,1,true),UI=new THREE.IcosahedronGeometry(1,1),UP=new THREE.PlaneGeometry(1,1);
class Batch{constructor(){this.p=[];this.n=[];this.c=[]}
 add(geo,m,col,jit=.07){let g=geo.userData.ni;if(!g){g=geo.index?geo.toNonIndexed():geo;geo.userData.ni=g}const pa=g.attributes.position.array,na=g.attributes.normal.array;_nm.getNormalMatrix(m);const e=m.elements,ne=_nm.elements;_c.set(col);const j=1+(Math.random()-.5)*jit;
  for(let i=0;i<pa.length;i+=3){const x=pa[i],y=pa[i+1],z=pa[i+2];this.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);
   const nx=na[i],ny=na[i+1],nz=na[i+2],X=ne[0]*nx+ne[3]*ny+ne[6]*nz,Y=ne[1]*nx+ne[4]*ny+ne[7]*nz,Z=ne[2]*nx+ne[5]*ny+ne[8]*nz,l=Math.hypot(X,Y,Z)||1;this.n.push(X/l,Y/l,Z/l);this.c.push(_c.r*j,_c.g*j,_c.b*j)}}
 box(x,y,z,w,h,d,c,ry=0){this.add(UB,TM(x,y,z,ry,w,h,d),c)}
 cyl(x,y,z,r,h,c){this.add(UC,TM(x,y,z,0,r,h,r),c)}
 cylT(x,y,z,r,h,c){this.add(UCT,TM(x,y,z,0,r,h,r),c)}
 cylH(x,y,z,r,len,ry,c){this.add(UC,TM(x,y,z,ry,r,len,r,0,Math.PI/2),c)}
 cone(x,y,z,r,h,c){this.add(UK,TM(x,y,z,0,r,h,r),c)}
 ball(x,y,z,r,c,sy=1){this.add(UI,TM(x,y,z,0,r,r*sy,r),c)}
 plane(x,y,z,w,h,ry,c){this.add(UP,TM(x,y,z,ry,w,h,1),c,0)}
 geometry(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeBoundingSphere();return g}}