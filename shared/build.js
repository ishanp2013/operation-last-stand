'use strict';
/* ================= SHARED BUILDING RULES =================
   Grid-snapped building: cells are 4x4, levels 3 high. Walls sit on cell EDGES, floors / ramps fill cell CENTRES.
   Everything here is pure (no meshes), so the client and the authoritative server plan, validate, support and
   collide pieces with exactly the same code.  Needs shared/core.js (grid + collision) loaded first.            */
const builds=[],CELL=4,H3=3,TH=.4;
const ARENA={x:0,z:575,h:62,y:3,g:null,cols:null};      /* floating training platform used by the arena modes */
function setArenaCols(on){
 if(on&&!ARENA.cols){const x0=ARENA.x-ARENA.h,x1=ARENA.x+ARENA.h,z0=ARENA.z-ARENA.h,z1=ARENA.z+ARENA.h;ARENA.cols=[addBox(x0,x1,z0,z1,-2,ARENA.y,'wall'),addPlat(x0,x1,z0,z1,ARENA.y,ARENA.y)]}
 else if(!on&&ARENA.cols){ARENA.cols.forEach(gDel);ARENA.cols=null}}
const BNAME=['Wall','Floor','Ramp','Half Wall'],BCOST=[10,10,10,5],BHP=[220,180,180,110];

function facing(yaw){const fx=-Math.sin(yaw),fz=-Math.cos(yaw);return Math.abs(fx)>Math.abs(fz)?{dx:Math.sign(fx),dz:0}:{dx:0,dz:Math.sign(fz)}}
function groundBase(x,z,maxY){let g=hAt(x,z);if(ARENA.cols&&Math.abs(x-ARENA.x)<ARENA.h&&Math.abs(z-ARENA.z)<ARENA.h)g=ARENA.y;
 const a=cellAt(x,z);if(a)for(const o of a){if(o.t!==2||o.ref||x<o.x0||x>o.x1||z<o.z0||z>o.z1)continue;const y=platY(o,x,z);if(y<=maxY&&y>g)g=y}return g}
function buildBase(e){let best=null,bd=16;for(const s of builds){const d=Math.hypot(s.x-e.pos.x,s.z-e.pos.z);if(d<bd){bd=d;best=s}}return best?best.base:Math.round(groundBase(e.pos.x,e.pos.z,e.pos.y+1)*10)/10+.05}
function skirtFor(x0,x1,z0,z1,y0){let mn=1e9;for(let k=0;k<=4;k++)mn=Math.min(mn,hAt(lerp(x0,x1,k/4),lerp(z0,z1,k/4)));const d=y0-mn;return d<3.4?clamp(d+.3,.3,3.7):.05}
/* ---- structural support: a piece must touch the ground or another supported piece ---- */
function bbOf(o){if(o.type===1)return{x0:o.x-2,x1:o.x+2,z0:o.z-2,z1:o.z+2,y0:o.y0-TH,y1:o.y0};if(o.type===2)return{x0:o.x-2,x1:o.x+2,z0:o.z-2,z1:o.z+2,y0:o.y0,y1:o.y0+H3};
 const sx=o.axis==='x'?CELL/2:TH/2,sz=o.axis==='x'?TH/2:CELL/2;return{x0:o.x-sx,x1:o.x+sx,z0:o.z-sz,z1:o.z+sz,y0:o.y0,y1:o.y0+o.h}}
function touch(a,b){const e=.15;return a.x0-e<=b.x1&&a.x1+e>=b.x0&&a.z0-e<=b.z1&&a.z1+e>=b.z0&&a.y0-e<=b.y1&&a.y1+e>=b.y0}
function isGrounded(o){const pts=(o.type===0||o.type===3)?(o.axis==='x'?[[o.x-1.9,o.z],[o.x+1.9,o.z]]:[[o.x,o.z-1.9],[o.x,o.z+1.9]]):[[o.x-1.5,o.z-1.5],[o.x+1.5,o.z+1.5],[o.x,o.z]];
 for(const p of pts){const d=o.y0-groundBase(p[0],p[1],o.y0+1.2);if(d<1&&d>-2.5)return true}return false}
/* pieces that are no longer connected to the ground (caller destroys them) */
function supportScan(){const anch=new Set(),q=[];for(const b of builds)if(b.grounded){anch.add(b);q.push(b)}
 while(q.length){const a=q.pop();for(const b of builds)if(!anch.has(b)&&touch(a.bb,b.bb)){anch.add(b);q.push(b)}}
 return builds.filter(b=>!anch.has(b))}
/* where would this entity's piece go?  ent = {pos:{x,y,z}} */
function planFor(ent,pc,yaw,pitch){const f=facing(yaw),pi=Math.floor(ent.pos.x/CELL),pj=Math.floor(ent.pos.z/CELL),base=buildBase(ent);
 let L=Math.floor((ent.pos.y-base+.8)/H3);const up=pitch>.6,down=pitch<-.6,o={type:pc,base,ok:true,hp:BHP[pc]};
 if(pc===0||pc===3){let ex,ez,axis;if(f.dx!==0){axis='z';ex=(f.dx>0?pi+1:pi)*CELL;ez=pj*CELL+CELL/2}else{axis='x';ez=(f.dz>0?pj+1:pj)*CELL;ex=pi*CELL+CELL/2}
  if(up&&pc===0)L++;const y0=base+L*H3;Object.assign(o,{x:ex,z:ez,y0,axis,h:pc===0?H3:1.4,key:`w${pc}|${ex}|${ez}|${y0.toFixed(2)}`})}
 else if(pc===1){let ci=pi+f.dx,cj=pj+f.dz;if(up||down){ci=pi;cj=pj}if(up)L++;const y0=base+L*H3;Object.assign(o,{x:ci*CELL+CELL/2,z:cj*CELL+CELL/2,y0,h:TH,key:`f|${ci}|${cj}|${y0.toFixed(2)}`})}
 else{const ci=pi+f.dx,cj=pj+f.dz,y0=base+L*H3;Object.assign(o,{x:ci*CELL+CELL/2,z:cj*CELL+CELL/2,y0,h:H3,dx:f.dx,dz:f.dz,key:`r|${ci}|${cj}|${y0.toFixed(2)}`})}
 o.cost=BCOST[pc];o.bb=bbOf(o);o.grounded=isGrounded(o);o.sup=o.grounded||builds.some(b=>touch(o.bb,b.bb));o.ok=!builds.some(b=>b.key===o.key)&&o.y0>-4&&o.sup;
 return o}
/* ---- piece geometry / colliders ---- */
function tileBox(s,i,skirt){const w=CELL/3,c=i%3,r=Math.floor(i/3);
 if(s.type===1){return[s.x+(c-1)*w,s.y0-TH/2-(skirt?s.sk/2:0),s.z+(r-1)*w,w,TH+(skirt?s.sk:0),w]}
 const hh=s.h/3,al=(c-1)*w,cy=s.y0+hh*(r+.5),ext=skirt&&r===0?s.sk:0;
 return s.axis==='x'?[s.x+al,cy-ext/2,s.z,w,hh+ext,TH]:[s.x,cy-ext/2,s.z+al,TH,hh+ext,w]}
function fullBox(s){if(s.type===1)return[s.x,s.y0-TH/2-s.sk/2,s.z,CELL,TH+s.sk,CELL];
 return s.axis==='x'?[s.x,s.y0+s.h/2-s.sk/2,s.z,CELL,s.h+s.sk,TH]:[s.x,s.y0+s.h/2-s.sk/2,s.z,TH,s.h+s.sk,CELL]}
function pieceBoxes(s){if(!s.holes)return[fullBox(s)];const a=[];for(let i=0;i<9;i++)if(!((s.holes>>i)&1))a.push(tileBox(s,i,true));return a}
function makeCols(s){
 if(s.type===2){const ax=s.dx!==0?'x':'z',up=(ax==='x'?s.dx:s.dz)>0,x0=s.x-2,x1=s.x+2,z0=s.z-2,z1=s.z+2,pl=addPlat(x0,x1,z0,z1,up?s.y0:s.y0+H3,up?s.y0+H3:s.y0,ax);pl.ref=s;
  s.col.push(pl,addBox(x0,x1,z0,z1,s.y0,s.y0+H3,'build',{nomove:true,ramp:pl,ref:s}));return}
 for(const b of pieceBoxes(s)){const x0=b[0]-b[3]/2,x1=b[0]+b[3]/2,z0=b[2]-b[5]/2,z1=b[2]+b[5]/2;s.col.push(addBox(x0,x1,z0,z1,b[1]-b[4]/2,b[1]+b[4]/2,'build',{ref:s}));
  if(s.type===1){const p=addPlat(x0,x1,z0,z1,s.y0,s.y0);p.ref=s;s.col.push(p)}}}
function dropCols(s){for(const c of s.col)gDel(c);s.col=[]}
/* fills in the derived fields of a planned piece (no colliders, not yet in `builds`) */
function initPiece(s){s.holes=0;s.max=s.hp;s.col=[];
 s.sk=s.type===1?skirtFor(s.x-2,s.x+2,s.z-2,s.z+2,s.y0):s.type===2?.05:(s.axis==='x'?skirtFor(s.x-2,s.x+2,s.z,s.z,s.y0):skirtFor(s.x,s.x,s.z-2,s.z+2,s.y0));
 s.gx=s.x;s.gz=s.z;s.gy=s.type===1?s.y0-TH/2:s.type===2?s.y0+1.5:s.y0+s.h/2;return s}
function newPiece(o){initPiece(o);makeCols(o);builds.push(o);return o}
function removePiece(s){dropCols(s);const i=builds.indexOf(s);if(i>=0)builds.splice(i,1)}
function setHoles(s,m){s.holes=m;dropCols(s);makeCols(s)}
