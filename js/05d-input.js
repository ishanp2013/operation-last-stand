/* ================= INPUT: key bindings, mouse, controller =================
   Key rebinding works by translating the physical key into the action's DEFAULT key code before the rest
   of the game sees it, so gameplay code keeps reading keys.KeyW / pressed.Space etc.                      */
const ACTIONS=[['forward','Move Forward','KeyW'],['back','Move Back','KeyS'],['left','Move Left','KeyA'],['right','Move Right','KeyD'],['jump','Jump / Skydive','Space'],['sprint','Sprint','ShiftLeft'],['crouch','Crouch','KeyC'],['reload','Reload','KeyR'],['interact','Interact / Pick up','KeyE'],
 ['buildMode','Build Mode','KeyQ'],['wall','Quick Wall','KeyZ'],['floor','Quick Floor','KeyX'],['ramp','Quick Ramp','KeyB'],['cover','Quick Half Wall','KeyN'],['edit','Edit Piece','KeyF'],
 ['heal','Use Heal','KeyH'],['shield','Use Shield','KeyJ'],['grenade','Throw Grenade','KeyG'],['inventory','Inventory','Tab'],['map','Map','KeyM'],['view','Toggle 1st / 3rd Person','KeyV'],['shoulder','Swap Shoulder','KeyT']];
let codeMap={},blocked=new Set(),rebinding=null,lastInput='kb';
function buildKeyMap(){codeMap={};blocked=new Set();const bound=a=>S.keys[a[0]]||a[2];
 for(const a of ACTIONS){const b=bound(a);if(b!==a[2])codeMap[b]=a[2]}
 for(const a of ACTIONS)if(bound(a)!==a[2]&&!codeMap[a[2]])blocked.add(a[2])}
const canon=c=>codeMap[c]||(blocked.has(c)?null:c);
const KN={ShiftLeft:'Shift',ShiftRight:'R-Shift',ControlLeft:'Ctrl',AltLeft:'Alt',Space:'Space',Tab:'Tab',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backquote:'`',Enter:'Enter'};
const keyName=c=>KN[c]||String(c||'—').replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Num ');
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2800)}
function requestLock(){try{const p=canvas.requestPointerLock&&canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}

/* ---- rebinding UI (appended to the settings panel) ---- */
function renderCtrls(){$('ctrlGrid').innerHTML=ACTIONS.map(a=>`<div class="row"><label>${a[1]}</label><button class="keybtn ${rebinding===a[0]?'wait':''}" data-a="${a[0]}">${rebinding===a[0]?'press a key…':keyName(S.keys[a[0]]||a[2])}</button></div>`).join('')}
function finishRebind(code){if(code!=='Escape'){const act=ACTIONS.find(x=>x[0]===rebinding),old=S.keys[act[0]]||act[2],other=ACTIONS.find(x=>x!==act&&(S.keys[x[0]]||x[2])===code);
  if(other){if(old===other[2])delete S.keys[other[0]];else S.keys[other[0]]=old}
  if(code===act[2])delete S.keys[act[0]];else S.keys[act[0]]=code;saveS();buildKeyMap()}rebinding=null;renderCtrls()}
(function(){const h=document.createElement('div');h.innerHTML='<h2 style="margin-top:20px;font-size:22px">CONTROLS</h2><div style="opacity:.6;font-size:13px;margin-bottom:6px">Click a key, then press the new key (Esc cancels). Conflicts swap.</div><div id="ctrlGrid"></div><button class="btn sm" id="ctrlReset" style="margin-top:10px">RESET CONTROLS</button>';$('setbody').appendChild(h);buildKeyMap();renderCtrls();
 $('ctrlGrid').addEventListener('click',e=>{const b=e.target.closest('.keybtn');if(!b)return;rebinding=b.dataset.a;renderCtrls();sfx.ui()});
 $('ctrlReset').onclick=()=>{S.keys={};saveS();buildKeyMap();renderCtrls();sfx.ui()}})();

/* ---- keyboard ---- */
function keyAction(c){
 if(STATE==='playing'||STATE==='spectate'){
  if(c==='Tab')toggleUI('inv');else if(c==='KeyM')toggleUI('map');else if(c==='Escape'&&uiOpen)toggleUI(null);
  if(c==='KeyE'&&STATE==='playing'&&P.mode==='ground'&&!uiOpen)interact();
  if(c==='KeyV'){P.third=!P.third}
  if(c==='KeyT'){S.shoulder*=-1;saveS()}
  if(STATE==='spectate'){if(c==='ArrowRight')specTarget++;if(c==='ArrowLeft')specTarget--}}}
addEventListener('keydown',e=>{
 if(padRebinding){e.preventDefault();padRebinding=null;renderPadCtrls();return}
 if(rebinding){e.preventDefault();finishRebind(e.code);return}
 if(e.code==='Tab')e.preventDefault();
 const c=canon(e.code);if(!c)return;lastInput='kb';if(!keys[c])pressed[c]=true;keys[c]=true;keyAction(c)});
addEventListener('keyup',e=>{const c=canon(e.code);if(c)keys[c]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});

/* ---- mouse ---- */
addEventListener('mousedown',e=>{lastInput='kb';if(e.button===0){mouse.d0=true;mouse[0]=true;mouse.fresh=true}if(e.button===2){mouse.d2=true;mouse[2]=true}});
addEventListener('mouseup',e=>{if(e.button===0){mouse.d0=false;mouse[0]=false}if(e.button===2){mouse.d2=false;mouse[2]=false}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(!locked||STATE!=='playing'&&STATE!=='dead'&&STATE!=='spectate')return;lastInput='kb';const w=curW(),d=w?W[w.id]:null,k=.0022*S.sens*(P.ads>.1&&d?lerp(1,d.adsFov,P.ads):1);
 if(P.mode==='vehicle'){camYawOff=clamp(camYawOff-e.movementX*k,-1.5,1.5);return}
 P.yaw-=e.movementX*k;P.pitch=clamp(P.pitch-e.movementY*k*(S.invert?-1:1),-1.5,1.5);mouseLag.x=clamp(mouseLag.x+e.movementX*.3,-4,4);mouseLag.y=clamp(mouseLag.y+e.movementY*.3,-4,4)});
function cycleSel(dir){if(P.build.on){P.build.piece=(P.build.piece+(dir>0?1:3))%4;sfx.ui();return}let i=P.cur;for(let n=0;n<6;n++){i=(i+(dir>0?1:5))%6;if(P.slots[i]){selectSlot(i);break}}}
addEventListener('wheel',e=>{if(STATE!=='playing'||uiOpen)return;cycleSel(e.deltaY>0?1:-1)});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;if(!locked&&STATE==='playing'&&!uiOpen)pauseGame()});
canvas.addEventListener('click',()=>{if((STATE==='playing'||STATE==='spectate')&&!locked&&!uiOpen)requestLock()});

/* ---- controller: Fortnite "Builder Pro" default layout (Xbox) ----
   Every action is bound to a button index (see PADN). Bindings are grouped by context:
   General (always), Combat, Build mode and Edit mode. In Build / Edit mode the buttons that context
   uses (RT/RB/LT/LB for pieces, RT/R3 for edit) override the combat actions on the same button.
   Tap/hold pairs on one button: Interact(tap)|Reload(hold) and Switch Build(tap)|Edit(hold).         */
const PADN=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','D-Up','D-Down','D-Left','D-Right'];
const PGROUPS=[['*','General'],['c','Combat'],['b','Build mode'],['e','Edit mode']];
const PACT=[
 ['jump','Jump / Skydive','*'],['crouch','Crouch','*'],['sprint','Sprint (toggle)','*'],['pickaxe','Toggle Pickaxe','*'],['buildMode','Switch Combat / Build (tap)','*'],['edit','Edit (hold)','*'],['interact','Interact / Pick up (tap)','*'],['inventory','Inventory','*'],['map','Map','*'],['pause','Pause','*'],['view','1st / 3rd Person','*'],['shoulder','Swap Shoulder','*'],
 ['fire','Fire','c'],['aim','Target (ADS)','c'],['next','Next Weapon','c'],['prev','Previous Weapon','c'],['reload','Reload (hold)','c'],['heal','Use Heal','c'],['shield','Use Shield','c'],['grenade','Throw Grenade','c'],
 ['bWall','Wall','b'],['bFloor','Floor','b'],['bRamp','Stairs','b'],['bRoof','Roof (half wall)','b'],['bPlace','Place (only if Build Immediately is off)','b'],
 ['eSelect','Select Tile','e'],['eReset','Reset Edit','e']];
const PAIRS={reload:'interact',edit:'buildMode'};   /* hold action -> its tap partner on the same button */
const PADPRE={builderpro:{name:'Builder Pro (Fortnite default)',b:{jump:0,crouch:11,sprint:10,pickaxe:3,buildMode:1,edit:1,interact:2,reload:2,inventory:12,map:8,pause:9,
 fire:7,aim:6,next:5,prev:4,heal:15,bWall:7,bFloor:5,bRamp:6,bRoof:4,bPlace:7,eSelect:7,eReset:11}}};
if(!PADPRE[S.padPreset]){S.padPreset='builderpro';S.padKeys={}}
S.padKeys=S.padKeys||{};for(const k in S.padKeys)if(!PACT.some(a=>a[0]===k))delete S.padKeys[k];
const padBind=a=>a in S.padKeys?S.padKeys[a]:(PADPRE[S.padPreset].b[a]??null);
const PADLBL=a=>{const b=padBind(a);return b==null?'—':PADN[b]};
function keyLabel(action){if(lastInput==='pad'&&padBind(action)!=null)return PADLBL(action);const a=ACTIONS.find(x=>x[0]===action);return keyName(S.keys[action]||a[2])}
const pad={on:false,lx:0,ly:0,rx:0,ry:0,lt:0,rt:0,sprint:false,tog:false,prev:[],fire:false,navT:0,pt:[],hf:[],val:[]};
let padRebinding=null;
function getPad(){const l=navigator.getGamepads?navigator.getGamepads():[];for(const g of l)if(g&&g.connected)return g;return null}
function rumble(strong,weak,ms){if(!S.vibrate||!pad.on||lastInput!=='pad')return;const g=getPad();if(g&&g.vibrationActuator&&g.vibrationActuator.playEffect)g.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:strong,weakMagnitude:weak}).catch(()=>{})}
const KP={crouch:'KeyC',reload:'KeyR',buildMode:'KeyQ',edit:'KeyF',heal:'KeyH',shield:'KeyJ',grenade:'KeyG'};
function padDo(a){if(KP[a]){pressed[KP[a]]=true;return}
 switch(a){case'interact':pressed.KeyE=true;keyAction('KeyE');break;case'pickaxe':P.build.on=false;selectSlot(0);break;case'prev':cycleSel(-1);break;case'next':cycleSel(1);break;case'sprint':pad.tog=!pad.tog;break;
  case'inventory':toggleUI('inv');break;case'map':toggleUI('map');break;case'pause':pauseGame();break;case'view':keyAction('KeyV');break;case'shoulder':keyAction('KeyT');break;case'eReset':editPreset(3)}}
/* aim assist: slows the stick near an enemy and gently pulls onto them while aiming or firing (controller only) */
function padAssistTarget(){if(!S.padAssist||!P.alive||P.mode!=='ground'||P.build.on||P.edit)return null;const f=dirFrom(P.yaw,P.pitch),c=camera.position;let best=null;
 for(const b of bots){if(!b.alive||b.state==='bus'||b.state==='drop')continue;const dx=b.pos.x-c.x,dy=b.pos.y+1.2-c.y,dz=b.pos.z-c.z,d=Math.hypot(dx,dy,dz);if(d<2||d>140)continue;
  const ang=Math.acos(clamp((f.x*dx+f.y*dy+f.z*dz)/d,-1,1));if(ang<.12&&(!best||ang<best.ang)&&rayWorld(c.x,c.y,c.z,dx/d,dy/d,dz/d,d)>=d-1.5)best={ang,dx,dy,dz,d}}
 return best}
function padGame(dt,ed,rel,cur){
 const ctx=P.edit?'e':(P.build.on&&P.mode==='ground')?'b':'c',claim=new Set();
 if(ctx!=='c')for(const[a,,c]of PACT)if(c===ctx){const b=padBind(a);if(b!=null)claim.add(b)}
 const w=curW(),dd=w?W[w.id]:null;let rate=3.2*lerp(S.padLook/4,(S.padAds/4)*(dd?dd.adsFov:1),clamp(P.ads,0,1));
 if(ctx==='b')rate*=S.padBuildMul;else if(ctx==='e')rate*=S.padEditMul;
 const cv=S.padCurve==='linear'?(v=>v):(v=>Math.sign(v)*Math.pow(Math.abs(v),1.5)),as=padAssistTarget(),k=(S.padAssist||0)/100;
 if(as)rate*=1-.5*k*(1-as.ang/.12);
 if(P.mode==='vehicle')camYawOff=clamp(camYawOff-cv(pad.rx)*rate*dt,-1.5,1.5);
 else if(P.alive){P.yaw-=cv(pad.rx)*rate*dt;P.pitch=clamp(P.pitch-cv(pad.ry)*rate*.75*dt*(S.padInvert?-1:1),-1.5,1.5);
  if(as&&(P.ads>.4||pad.fire)){const tyaw=Math.atan2(-as.dx,-as.dz),tp=Math.asin(clamp(as.dy/as.d,-1,1)),q=Math.min(1,dt*2.2*k);P.yaw+=wrapA(tyaw-P.yaw)*q;P.pitch+=(tp-P.pitch)*q}}
 for(let i=0;i<16;i++)if(ed(i)){pad.pt[i]=T;pad.hf[i]=false}
 const jb=padBind('jump');if(jb!=null&&cur[jb]!==!!pad.prev[jb]){keys.Space=!!cur[jb];if(cur[jb])pressed.Space=true}
 const eb=padBind('edit');if(P.edit&&eb!=null&&ed(eb)){padDo('edit');pad.hf[eb]=true}          /* B confirms an edit instantly */
 for(const[a,,c]of PACT){if(a==='fire'||a==='aim'||a==='jump'||a==='eSelect'||c==='b'||c==='e')continue;const b=padBind(a);if(b==null)continue;if(ctx!=='c'&&claim.has(b))continue;
  const tapOf=PAIRS[a],holdOf=Object.keys(PAIRS).find(x=>PAIRS[x]===a);
  if(tapOf&&padBind(tapOf)===b){const ht=a==='edit'?(S.padEditHold||.2):.35;if(cur[b]&&!pad.hf[b]&&T-pad.pt[b]>ht){pad.hf[b]=true;padDo(a)}continue}
  if(holdOf&&padBind(holdOf)===b){if(rel(b)&&!pad.hf[b])padDo(a);continue}
  if(ed(b))padDo(a)}
 if(ctx==='e'){const rb=padBind('eReset');if(rb!=null&&ed(rb))padDo('eReset')}
 if(ctx==='b'){const imm=S.padBuildNow;for(const[a,pc]of[['bWall',0],['bFloor',1],['bRamp',2],['bRoof',3]]){const b=padBind(a);if(b==null)continue;
   if(imm){if(cur[b]){P.build.piece=pc;P.pl=planPiece();placeBuild()}}else if(ed(b))P.build.piece=pc}
  const pb=padBind('bPlace');if(!imm&&pb!=null&&cur[pb]){P.pl=planPiece();placeBuild()}}
 const sbn=padBind('sprint');if(pad.ly>-.1&&!(sbn!=null&&ed(sbn)))pad.tog=false;pad.sprint=pad.tog||(!!S.padAuto&&pad.ly<-.93);
 const hv=b=>b==null||claim.has(b)?0:(pad.val[b]||0);let fire=hv(padBind('fire'))>.45,ads=hv(padBind('aim'))>.45;
 if(ctx==='e'){const sb=padBind('eSelect');fire=sb!=null&&(pad.val[sb]||0)>.45}
 if(fire&&!pad.fire)mouse.fresh=true;pad.fire=fire;mouse[0]=!!mouse.d0||fire;mouse[2]=!!mouse.d2||ads;
 if(fire&&ctx==='c'&&P.pFire>.95)rumble(.12,.35,45)}

/* ---- controller rebinding UI (settings) ---- */
function padSpaceClash(a,b){const x=a[2],y=b[2];return x===y||(x==='*'&&y==='c')||(x==='c'&&y==='*')}
function renderPadCtrls(){const box=$('padGrid');if(!box)return;
 $('padPre').innerHTML=Object.keys(PADPRE).map(k=>`<option value="${k}" ${k===S.padPreset?'selected':''}>${PADPRE[k].name}</option>`).join('');
 box.innerHTML=PGROUPS.map(([c,t])=>`<h3 style="margin:12px 0 2px;color:#ffe66b;font-size:14px;letter-spacing:2px">${t.toUpperCase()}</h3>`+PACT.filter(a=>a[2]===c).map(a=>{const b=padBind(a[0]),mod=a[0] in S.padKeys;return`<div class="row"><label>${a[1]}</label><button class="keybtn ${padRebinding===a[0]?'wait':''}" data-p="${a[0]}">${padRebinding===a[0]?'press a button…':(b==null?'—':PADN[b])}${mod&&padRebinding!==a[0]?' *':''}</button></div>`}).join('')).join('')}
function padAssign(a,i){const act=PACT.find(x=>x[0]===a),old=padBind(a),other=PACT.find(x=>x[0]!==a&&padBind(x[0])===i&&padSpaceClash(act,x)&&PAIRS[x[0]]!==a&&PAIRS[a]!==x[0]);
 if(other)S.padKeys[other[0]]=old;S.padKeys[a]=i;saveS();padRebinding=null;renderPadCtrls()}
(function(){const h=document.createElement('div');h.innerHTML='<h2 style="margin-top:20px;font-size:22px">CONTROLLER BUTTONS</h2><div style="opacity:.6;font-size:13px;margin-bottom:6px;max-width:460px">Xbox layout. Click an action, then press the new controller button (right-click clears, Esc cancels). * = changed from the default. In Build mode the piece buttons replace Fire / Next / Target / Previous, and in Edit mode RT selects tiles. PlayStation labels are not added yet.</div><div class="row"><label>Layout</label><select id="padPre"></select></div><div id="padGrid"></div><button class="btn sm" id="padReset" style="margin-top:10px">RESET BUTTONS</button>';$('setbody').appendChild(h);renderPadCtrls();
 $('padPre').addEventListener('change',e=>{S.padPreset=e.target.value;S.padKeys={};saveS();renderPadCtrls();sfx.ui()});
 $('padGrid').addEventListener('click',e=>{const b=e.target.closest('.keybtn');if(!b)return;padRebinding=b.dataset.p;renderPadCtrls();sfx.ui()});
 $('padGrid').addEventListener('contextmenu',e=>{const b=e.target.closest('.keybtn');if(!b)return;S.padKeys[b.dataset.p]=null;saveS();padRebinding=null;renderPadCtrls()});
 $('padReset').onclick=()=>{S.padKeys={};S.padPreset='builderpro';saveS();padRebinding=null;renderPadCtrls();sfx.ui()}})();
/* ---- controller menu navigation ---- */
const PANELS=[['howto','howBack'],['settings','setBack'],['locker','lockBack'],['modes','modeBack'],['pause','pRes'],['end',null],['inv',null],['map',null],['specbar','spExit'],['menu',null]];
let focusEl=null;
function activePanel(){for(const[id,back]of PANELS){const el=$(id);if(el&&!el.classList.contains('hide')&&getComputedStyle(el).display!=='none')return[el,id,back]}return null}
function padUI(dt,ed,cur){const ap=activePanel();if(STATE==='playing'&&uiOpen&&(ed(1)||ed(8))){if(ed(8))pad.hf[8]=true;toggleUI(null);return}
 if(ed(9)&&STATE==='paused'){resumeGame();return}
 if(!ap){focusEl=null;return}const[el,id,back]=ap,list=[...el.querySelectorAll('button,.card,select,input')].filter(e=>e.offsetParent!==null&&!e.disabled&&e.type!=='color');if(!list.length)return;
 if(!focusEl||!list.includes(focusEl)){if(focusEl)focusEl.classList.remove('gp-focus');focusEl=list[0]}
 let dy=ed(13)?1:ed(12)?-1:0,dx=ed(15)?1:ed(14)?-1:0;
 if(Math.abs(pad.ly)>.6||Math.abs(pad.lx)>.6){pad.navT-=dt;if(pad.navT<=0){pad.navT=.22;if(Math.abs(pad.ly)>Math.abs(pad.lx))dy=Math.sign(pad.ly);else dx=Math.sign(pad.lx)}}else pad.navT=0;
 const f=focusEl,i=list.indexOf(f);
 if(dy)focusEl=list[(i+dy+list.length)%list.length];
 else if(dx){if(f.type==='range'){f.value=+f.value+dx*(+f.step||1)*Math.max(1,Math.round((f.max-f.min)/(f.step||1)/20));f.dispatchEvent(new Event('input'))}
  else if(f.tagName==='SELECT'){f.selectedIndex=(f.selectedIndex+dx+f.options.length)%f.options.length;f.dispatchEvent(new Event('input'))}
  else focusEl=list[(i+dx+list.length)%list.length]}
 if(ed(0)){if(f.tagName==='SELECT'){f.selectedIndex=(f.selectedIndex+1)%f.options.length;f.dispatchEvent(new Event('input'))}else if(f.type==='range'){}else f.click();sfx.ui()}
 if(ed(1)){if(id==='inv'||id==='map')toggleUI(null);else if(back){const b=$(back);if(b)b.click()}}
 for(const e of list)e.classList.remove('gp-focus');if(focusEl&&list.includes(focusEl)){focusEl.classList.add('gp-focus');if(dy||dx)focusEl.scrollIntoView({block:'nearest'})}}
function pollPad(dt){const g=getPad();
 if(!g){if(pad.on){pad.on=false;pad.lx=pad.ly=pad.rx=pad.ry=pad.lt=pad.rt=0;pad.sprint=false;pad.fire=false}return}
 if(!pad.on){pad.on=true;pad.prev=[];toast('Controller connected')}
 const rad=(x,y,d)=>{const m=Math.hypot(x,y);if(m<d)return[0,0];const k=Math.min(1,(m-d)/(1-d))/m;return[x*k,y*k]};
 [pad.lx,pad.ly]=rad(g.axes[0]||0,g.axes[1]||0,(S.padDeadL??24)/100);[pad.rx,pad.ry]=rad(g.axes[2]||0,g.axes[3]||0,(S.padDeadR??27)/100);
 pad.lt=g.buttons[6]?g.buttons[6].value:0;pad.rt=g.buttons[7]?g.buttons[7].value:0;
 pad.val=g.buttons.map(b=>b.value);const cur=g.buttons.map(b=>b.pressed),ed=i=>cur[i]&&!pad.prev[i],rel=i=>!cur[i]&&pad.prev[i];
 if(cur.some(Boolean)||Math.hypot(pad.lx,pad.ly)>.2||Math.hypot(pad.rx,pad.ry)>.2||pad.rt>.2||pad.lt>.2)lastInput='pad';
 if(padRebinding){for(let i=0;i<16;i++)if(ed(i)){padAssign(padRebinding,i);break}}
 else if(STATE==='playing'&&!uiOpen)padGame(dt,ed,rel,cur);
 else{padUI(dt,ed,cur);pad.sprint=false;pad.tog=false;mouse[0]=!!mouse.d0;mouse[2]=!!mouse.d2;
  if(STATE==='spectate'){if(ed(5))specTarget++;if(ed(4))specTarget--}if(STATE==='dead'||STATE==='spectate'){/* free look while dead */}}
 pad.prev=cur}
