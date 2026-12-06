/* ================= BUILDING (grid-snapped, editable) =================
   World grid: cells are 4x4, levels are 3 high. Walls sit on cell EDGES, floors/ramps fill cell CENTRES,
   so pieces always line up and you can build perfect boxes.
   Placement is relative to the cell you stand in (like Fortnite):
     Wall / Half wall -> the edge you are facing   (look up = one level higher)
     Floor            -> the cell in front         (look down = under you, look up = ceiling above you)
     Ramp             -> the cell in front, rising away from you
   Edit (F): aim at a wall/floor, press F, click/drag tiles in the 3x3 grid to cut them out, press F again to confirm.
            1 = door, 2 = window, 3 = clear all, Q = cancel.                                           */
let ghost,ghostEdge,editGroup;
const WEDGE=(()=>{const N=6,P=[],Nn=[],U=[];for(let k=0;k<N;k++){const b=new THREE.BoxGeometry(1/N,(k+1)/N,1).toNonIndexed();b.translate(-.5+(k+.5)/N,-.5+(k+1)/(2*N),0);P.push(...b.attributes.position.array);Nn.push(...b.attributes.normal.array);U.push(...b.attributes.uv.array)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g})();
const EDGE_BOX=new THREE.EdgesGeometry(UB),EDGE_WEDGE=new THREE.EdgesGeometry(WEDGE),EDGE_MAT=new THREE.LineBasicMaterial({color:0x5a3410});
const BTEX=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 const cols=['#e0a85a','#d49a4c','#e8b468','#d9a054'];for(let i=0;i<4;i++){x.fillStyle=cols[i];x.fillRect(0,i*32,128,32);x.fillStyle='rgba(95,55,15,.75)';x.fillRect(0,i*32,128,3);x.fillStyle='rgba(255,230,160,.35)';x.fillRect(0,i*32+3,128,2);
  for(let k=0;k<14;k++){x.fillStyle='rgba(110,65,20,.22)';x.fillRect(Math.random()*120,i*32+6+Math.random()*22,8+Math.random()*34,1.5)}}
 x.strokeStyle='#7a4510';x.lineWidth=12;x.strokeRect(0,0,128,128);x.strokeStyle='#a8671f';x.lineWidth=4;x.strokeRect(7,7,114,114);
 x.fillStyle='#3a2208';for(const[px,py]of[[10,10],[118,10],[10,118],[118,118]]){x.beginPath();x.arc(px,py,2.6,0,6.3);x.fill()}
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})();
const GTEX=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='rgba(60,185,255,.5)';x.fillRect(0,0,96,96);x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=3;x.strokeRect(1.5,1.5,93,93);x.lineWidth=2;x.beginPath();for(const k of[32,64]){x.moveTo(k,0);x.lineTo(k,96);x.moveTo(0,k);x.lineTo(96,k)}x.stroke();return new THREE.CanvasTexture(c)})();
const rcast=new THREE.Raycaster();
function initGhost(){ghost=new THREE.Mesh(UB,new THREE.MeshBasicMaterial({map:GTEX,color:0xffffff,transparent:true,opacity:.85,depthWrite:false}));
 ghostEdge=new THREE.LineSegments(EDGE_BOX,new THREE.LineBasicMaterial({color:0xcff6ff}));ghost.add(ghostEdge);ghost.visible=false;scene.add(ghost);
 editGroup=new Group();scene.add(editGroup)}

/* ---- placement planning (rules live in shared/build.js) ---- */
let clearing=false;
function planPiece(){const o=planFor(P,P.build.piece,P.yaw,P.pitch);o.ok=o.ok&&P.wood>=o.cost;return o}

/* ---- piece meshes (colliders come from shared/build.js) ---- */
function partMesh(s,b){const m=new THREE.Mesh(UB,s.mat);m.position.set(b[0]-s.gx,b[1]-s.gy,b[2]-s.gz);m.scale.set(b[3],b[4],b[5]);m.castShadow=m.receiveShadow=true;m.add(new THREE.LineSegments(EDGE_BOX,EDGE_MAT));s.group.add(m)}
function fillPiece(s){
 if(s.type===2){const m=new THREE.Mesh(WEDGE,s.mat);m.scale.set(CELL,H3,CELL);m.rotation.y=s.dx>0?0:s.dx<0?Math.PI:s.dz<0?Math.PI/2:-Math.PI/2;m.castShadow=m.receiveShadow=true;m.add(new THREE.LineSegments(EDGE_WEDGE,EDGE_MAT));s.group.add(m)}
 else for(const b of pieceBoxes(s))partMesh(s,b);
 makeCols(s)}
function clearPiece(s){dropCols(s);while(s.group.children.length)s.group.remove(s.group.children[0])}
function checkSupport(){const list=supportScan();for(const b of list)destroyPiece(b);if(list.length)notify('Structure collapsed!','#ff9a5a')}
function placeBuild(){const o=P.pl;if(!o||!o.ok||P.placeCd>0||P.edit)return;P.placeCd=.09;P.wood-=o.cost;const s=spawnPiece(o,P);if(NET.on)netBuild(s)}
function spawnPiece(o,owner){
 const s=Object.assign(o,{mat:new THREE.MeshLambertMaterial({map:BTEX,emissive:0x5a3510}),group:new Group(),born:T});initPiece(s);
 s.group.position.set(s.gx,s.gy,s.gz);s.group.userData.s=s;
 fillPiece(s);scene.add(s.group);builds.push(s);collide(P.pos,.42,1.8);sfx.build();FX.dust({x:s.x,y:s.y0+.3,z:s.z},3,.7,.55,.35);if(!NET.on&&builds.length>240)damageBuild(builds[0],1e9);return s}
function destroyPiece(s){if(P.edit&&P.edit.s===s)endEdit();clearPiece(s);scene.remove(s.group);s.mat.dispose();const i=builds.indexOf(s);if(i>=0)builds.splice(i,1);
 FX.dust({x:s.x,y:s.gy,z:s.z},10,.6,.45,.3);FX.sparks({x:s.x,y:s.gy,z:s.z},8,.8,.6,.3)}
function damageBuild(s,d){if(NET.on)return;s.hp-=d;const k=clamp(s.hp/s.max,0,1);s.mat.color.setScalar(.5+.5*k);if(s.hp<=0){destroyPiece(s);if(!clearing)checkSupport()}}
function clearBuilds(){endEdit();clearing=true;for(const s of builds.slice())destroyPiece(s);clearing=false}

/* ---- ghost preview ---- */
function updatePop(){for(const s of builds){const k=clamp((T-s.born)/.18,0,1);if(k<1||s.popped!==1){const sc=.7+.3*(1-Math.pow(1-k,3));s.group.scale.setScalar(sc);s.popped=k<1?0:1}}}
function updateGhost(){updatePop();
 if(P.edit){ghost.visible=false;updateEdit();return}
 if(!P.build.on||P.mode!=='ground'){ghost.visible=false;$('binfo').classList.add('hide');return}
 const o=planPiece();P.pl=o;ghost.visible=true;ghost.material.color.set(o.ok?0xffffff:0xff6a6a);ghostEdge.material.color.set(o.ok?0xcff6ff:0xff3b3b);
 if(o.type===2){ghost.geometry=WEDGE;ghostEdge.geometry=EDGE_WEDGE;ghost.position.set(o.x,o.y0+1.5,o.z);ghost.scale.set(CELL,H3,CELL);ghost.rotation.set(0,o.dx>0?0:o.dx<0?Math.PI:o.dz<0?Math.PI/2:-Math.PI/2,0)}
 else{ghost.geometry=UB;ghostEdge.geometry=EDGE_BOX;const b=o.type===1?[o.x,o.y0-TH/2,o.z,CELL,TH,CELL]:o.axis==='x'?[o.x,o.y0+o.h/2,o.z,CELL,o.h,TH]:[o.x,o.y0+o.h/2,o.z,TH,o.h,CELL];
  ghost.position.set(b[0],b[1],b[2]);ghost.scale.set(b[3]+.02,b[4]+.02,b[5]+.02);ghost.rotation.set(0,0,0)}
 const bi=$('binfo');bi.classList.remove('hide');bi.textContent=`BUILD: ${BNAME[o.type]} (${o.cost} wood) · ${P.wood} wood · 1-4 piece · Click place · F edit · Q exit${o.ok?'':' · NEEDS SUPPORT (build on the ground or touch another piece)'}`}

/* ---- editing ---- */
function pickBuild(){rcast.setFromCamera({x:0,y:0},camera);rcast.far=14;const objs=[];for(const s of builds)if((s.type===0||s.type===1)&&Math.hypot(s.x-P.pos.x,s.z-P.pos.z)<20)objs.push(s.group);
 const h=rcast.intersectObjects(objs,true).find(h=>h.object.isMesh);if(!h)return null;let o=h.object;while(o&&!o.userData.s)o=o.parent;return o?o.userData.s:null}
function editToggle(){if(P.edit){editApply();return}const s=pickBuild();if(!s){notify('Aim at a wall or floor and press F to edit','#ffcc88');return}
 P.build.on=false;ghost.visible=false;P.edit={s,sel:Array.from({length:9},(_,i)=>!!((s.holes>>i)&1)),tiles:[],hover:-1,paint:null};
 for(let i=0;i<9;i++){const b=tileBox(s,i,false),m=new THREE.Mesh(UB,new THREE.MeshBasicMaterial({color:0x66aaff,transparent:true,opacity:.3,depthWrite:false}));
  let sx=b[3],sy=b[4],sz=b[5];if(s.type===1){sx-=.08;sz-=.08;sy+=.3}else if(s.axis==='x'){sx-=.08;sy-=.08;sz+=.3}else{sz-=.08;sy-=.08;sx+=.3}
  m.position.set(b[0],b[1],b[2]);m.scale.set(sx,sy,sz);m.add(new THREE.LineSegments(EDGE_BOX,new THREE.LineBasicMaterial({color:0xffffff})));editGroup.add(m);P.edit.tiles.push(m)}
 sfx.ui()}
function updateEdit(){const e=P.edit;if(!e)return;if(!builds.includes(e.s)){endEdit();return}
 rcast.setFromCamera({x:0,y:0},camera);rcast.far=14;const h=rcast.intersectObjects(e.tiles,false)[0];e.hover=h?e.tiles.indexOf(h.object):-1;
 if(mouse[0]&&e.hover>=0){if(e.paint===null){e.paint=!e.sel[e.hover];mouse.fresh=false}e.sel[e.hover]=e.paint}else if(!mouse[0])e.paint=null;
 e.tiles.forEach((m,i)=>{const sel=e.sel[i],hv=i===e.hover;m.material.color.set(sel?(hv?0xff9999:0xff3344):(hv?0xffffaa:0x66aaff));m.material.opacity=sel?.6:hv?.5:.28});
 const bi=$('binfo');bi.classList.remove('hide');bi.textContent='EDIT: click / drag tiles to cut · 1 door · 2 window · 3 clear · F confirm · Q cancel'}
function editApply(){const e=P.edit;if(!e)return;let m=0;e.sel.forEach((v,i)=>{if(v)m|=1<<i});if(m===511){notify('Leave at least one tile','#ff8888');return}
 if(m!==e.s.holes){e.s.holes=m;clearPiece(e.s);fillPiece(e.s);if(NET.on)netSend({t:'edit',id:e.s.sid,holes:m});sfx.build();FX.dust({x:e.s.x,y:e.s.gy,z:e.s.z},6,.7,.55,.35)}endEdit()}
function editPreset(n){const e=P.edit;if(!e)return;e.sel.fill(false);if(n===1){if(e.s.type===1)e.sel[4]=true;else{e.sel[1]=true;e.sel[4]=true}}else if(n===2){e.sel[4]=true}}
function endEdit(){const e=P.edit;if(!e)return;for(const m of e.tiles){editGroup.remove(m);m.material.dispose()}P.edit=null;$('binfo').classList.add('hide')}
