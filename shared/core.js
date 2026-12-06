'use strict';
/* ================= SHARED CORE =================
   Pure game-world code with NO rendering, DOM or audio: maths, seeded RNG, terrain, collision grid, ray casts.
   It runs unchanged in the browser (a normal <script>) and on the server (loaded into a Node vm context),
   so both sides compute exactly the same world.                                                              */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=mulberry(7731),rr=(a,b)=>a+R()*(b-a),rpick=a=>a[Math.floor(R()*a.length)];   /* R / rr / rpick = SEEDED (world layout). rnd / pick = random (visuals, AI) */
const wrapA=a=>{while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;return a};
/* ================= NOISE / MAP DATA ================= */
function hash2(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return lerp(lerp(hash2(xi,yi),hash2(xi+1,yi),u),lerp(hash2(xi,yi+1),hash2(xi+1,yi+1),u),v)}
function fbm(x,y,o=4){let s=0,a=.5,f=1,t=0;for(let i=0;i<o;i++){s+=vnoise(x*f,y*f)*a;t+=a;f*=2;a*=.5}return s/t}
const POIS=[
 {id:'spire',name:'Titan Spire',x:0,z:0,r:70,h:14,tier:3},{id:'city',name:'Neon Heights',x:-290,z:-270,r:100,h:4,tier:3},
 {id:'town',name:'Port Marlin',x:370,z:290,r:80,h:2.4,tier:2},{id:'fort',name:'Fort Granite',x:300,z:-300,r:85,h:7,tier:3},
 {id:'woods',name:'Whisper Woods',x:-390,z:110,r:130,h:null,tier:1},{id:'mesa',name:'Red Mesa Canyon',x:-230,z:390,r:130,h:null,tier:2},
 {id:'peak',name:'Frostpeak',x:20,z:-410,r:140,h:null,tier:2},{id:'works',name:'Ironworks',x:420,z:-30,r:75,h:5,tier:3},
 {id:'cove',name:'Coral Cove',x:-470,z:-90,r:80,h:1.8,tier:1},{id:'farm',name:'Sunny Acres',x:110,z:270,r:90,h:3.2,tier:1}];
const POI={};POIS.forEach(p=>POI[p.id]=p);
const PADS=[{x:35,z:-345,r:26},{x:20,z:-410,r:11},{x:-95,z:-345,r:16},{x:-195,z:350,r:44},{x:-260,z:425,r:16}];
const RIVER=[[40,-250],[0,-190],[-45,-130],[-95,-70],[-128,-5],[-130,60],[-140,115],[-185,170],[-250,230],[-330,300],[-400,370],[-470,440],[-540,500]];
const ROADS=[];
(function(){const defs=[['spire','city',1],['spire','fort',1],['spire','works',1],['spire','farm',1],['farm','town',1],['town','works',1],['works','fort',1],['city','peak',0],['spire','woods',0,[-170,-95]],['woods','cove',0],['mesa','farm',0],['woods','city',0],['mesa','woods',0]];
 for(const d of defs){const a=POI[d[0]],b=POI[d[1]];let mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(d[3]){mx=d[3][0];mz=d[3][1]}else{const nx=-(b.z-a.z),nz=b.x-a.x,l=Math.hypot(nx,nz)||1,o=rr(-30,30);mx+=nx/l*o;mz+=nz/l*o}
 ROADS.push({ax:a.x,az:a.z,bx:mx,bz:mz,t:d[2]},{ax:mx,az:mz,bx:b.x,bz:b.z,t:d[2]})}})();
const RD={d:0,t:0};
function roadDist(x,z){let best=1e9,ty=0;for(let i=0;i<ROADS.length;i++){const s=ROADS[i],dx=s.bx-s.ax,dz=s.bz-s.az,l2=dx*dx+dz*dz;let t=((x-s.ax)*dx+(z-s.az)*dz)/l2;t=t<0?0:t>1?1:t;const px=s.ax+dx*t-x,pz=s.az+dz*t-z,d=px*px+pz*pz;if(d<best){best=d;ty=s.t}}RD.d=Math.sqrt(best);RD.t=ty}
function terrainH(x,z,raw){
 const r=Math.hypot(x,z),Rr=590+70*(fbm(x*.004+7,z*.004-3,2)-.5)*2,d=r/Rr,land=1-smooth(.55,1,d);
 let h=-6+land*(9+7*fbm(x*.006,z*.006,4));
 h+=land*Math.max(0,fbm(x*.012+30,z*.012,3)-.5)*14+(vnoise(x*.08,z*.08)-.5)*.7*land;
 let dx=x-POI.peak.x,dz=z-POI.peak.z,dd=Math.hypot(dx,dz);
 if(dd<260){const rg=1-Math.abs(fbm(x*.015,z*.015,3)*2-1);h+=88*Math.exp(-(dd*dd)/(105*105))*(.65+.7*rg)}
 dx=x-POI.mesa.x;dz=z-POI.mesa.z;dd=Math.hypot(dx,dz);
 if(dd<150){const w=1-smooth(90,150,dd),n=fbm(x*.014,z*.014,3),q=n*6,f=Math.floor(q);let mh=3+(f+smooth(.65,1,q-f))*4.2;const c=Math.abs(fbm(x*.009+50,z*.009,3)-.5);mh-=(1-smooth(0,.055,c))*8;h=lerp(h,Math.max(mh,1.5),w)}
 for(let i=0;i<POIS.length;i++){const p=POIS[i];if(p.h===null)continue;const w=1-smooth(p.r*.75,p.r*1.2,Math.hypot(x-p.x,z-p.z));if(w>0)h=lerp(h,p.h,w)}
 if(!raw)for(let i=0;i<PADS.length;i++){const p=PADS[i];if(p.h===undefined)continue;const w=1-smooth(p.r*.8,p.r*1.35,Math.hypot(x-p.x,z-p.z));if(w>0)h=lerp(h,p.h,w)}
 dd=Math.hypot(x+130,z-60);if(dd<75)h=Math.min(h,lerp(h,-3.4,1-smooth(36,68,dd)));
 let bd=1e9,bk=0;for(let i=0;i<RIVER.length-1;i++){const a=RIVER[i],b=RIVER[i+1],ex=b[0]-a[0],ez=b[1]-a[1];let t=((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez);t=t<0?0:t>1?1:t;const px=a[0]+ex*t-x,pz=a[1]+ez*t-z,q=px*px+pz*pz;if(q<bd){bd=q;bk=i+t}}
 bd=Math.sqrt(bd);if(bd<34&&h>-2.2){const c=(1-smooth(6,34,bd))*smooth(0,2.5,bk);h-=c*(h+2.2)}
 return h}
const WS=1400,SEG=300,GW=SEG+1,HG=new Float32Array(GW*GW),COLS=new Float32Array(GW*GW*3);
function hAt(x,z){const u=(x+WS/2)/WS*SEG,v=(z+WS/2)/WS*SEG;if(u<0||v<0||u>=SEG||v>=SEG)return-8;const i=u|0,j=v|0,fu=u-i,fv=v-j,k=j*GW+i;return lerp(lerp(HG[k],HG[k+1],fu),lerp(HG[k+GW],HG[k+GW+1],fu),fv)}
const GRID=new Map(),CS=16,gk=(ix,iz)=>(ix+256)*512+(iz+256);
function gAdd(o,x0,x1,z0,z1){o.cells=[];for(let ix=Math.floor((x0-1)/CS);ix<=Math.floor((x1+1)/CS);ix++)for(let iz=Math.floor((z0-1)/CS);iz<=Math.floor((z1+1)/CS);iz++){const k=gk(ix,iz);let a=GRID.get(k);if(!a){a=[];GRID.set(k,a)}a.push(o);o.cells.push(a)}}
function gDel(o){for(const a of o.cells){const i=a.indexOf(o);if(i>=0)a.splice(i,1)}o.cells=[]}
const cellAt=(x,z)=>GRID.get(gk(Math.floor(x/CS),Math.floor(z/CS)));
function addBox(x0,x1,z0,z1,y0,y1,kind='wall',ex){const o=Object.assign({t:0,x0,x1,z0,z1,y0,y1,kind},ex);gAdd(o,x0,x1,z0,z1);return o}
function addCirc(x,z,r,y0,y1,kind='wall',ex){const o=Object.assign({t:1,x,z,r,y0,y1,kind},ex);gAdd(o,x-r,x+r,z-r,z+r);return o}
function addPlat(x0,x1,z0,z1,ya,yb,ax){const o={t:2,x0,x1,z0,z1,ya,yb,ax:ax||null};gAdd(o,x0,x1,z0,z1);return o}
function platY(o,x,z){return o.ax==='z'?lerp(o.ya,o.yb,(z-o.z0)/(o.z1-o.z0)):o.ax==='x'?lerp(o.ya,o.yb,(x-o.x0)/(o.x1-o.x0)):o.ya}
function groundAt(x,z,maxY){let g=hAt(x,z);if(g<-1)g=-1;const a=cellAt(x,z);if(a)for(let i=0;i<a.length;i++){const o=a[i];if(o.t!==2||x<o.x0||x>o.x1||z<o.z0||z>o.z1)continue;const y=platY(o,x,z);if(y<=maxY&&y>g)g=y}return g}
function collide(p,r,h){let hit=false;for(let it=0;it<2;it++){const a=cellAt(p.x,p.z);if(!a)break;
 for(let i=0;i<a.length;i++){const o=a[i];if(o.t===2||o.nomove||p.y>=o.y1-.35||p.y+h<=o.y0)continue;
  if(o.t===0){const cx=clamp(p.x,o.x0,o.x1),cz=clamp(p.z,o.z0,o.z1),dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
   if(d2<r*r){hit=true;if(d2>1e-8){const d=Math.sqrt(d2),k=(r-d)/d;p.x+=dx*k;p.z+=dz*k}else{const l=p.x-o.x0,rt=o.x1-p.x,t=p.z-o.z0,b=o.z1-p.z,m=Math.min(l,rt,t,b);if(m===l)p.x=o.x0-r;else if(m===rt)p.x=o.x1+r;else if(m===t)p.z=o.z0-r;else p.z=o.z1+r}}}
  else{const dx=p.x-o.x,dz=p.z-o.z,rt=r+o.r,d2=dx*dx+dz*dz;if(d2<rt*rt){hit=true;const d=Math.sqrt(d2)||.001,k=(rt-d)/d;p.x+=dx*k;p.z+=dz*k}}}}return hit}
const RH={kind:null,obj:null};
function rayWorld(ox,oy,oz,dx,dy,dz,maxD){let t=.3,lk=-1,cell=null,py=oy;
 while(t<maxD){const x=ox+dx*t,y=oy+dy*t,z=oz+dz*t,h=hAt(x,z);
  if(y<h){RH.kind='terrain';RH.obj=null;return t}
  if(y<0&&py>=0&&h<-.05){RH.kind='water';RH.obj=null;return t}py=y;
  const k=gk(Math.floor(x/CS),Math.floor(z/CS));if(k!==lk){lk=k;cell=GRID.get(k)}
  if(cell)for(let i=0;i<cell.length;i++){const o=cell[i];if(o.t===2||y<o.y0||y>o.y1)continue;
   if(o.t===0){if(x<o.x0||x>o.x1||z<o.z0||z>o.z1)continue;if(o.ramp&&y>platY(o.ramp,x,z))continue;RH.kind=o.kind;RH.obj=o;return t}
   else{const ex=x-o.x,ez=z-o.z;if(ex*ex+ez*ez<o.r*o.r){RH.kind=o.kind;RH.obj=o;return t}}}
  t+=t<60?.35:t<150?.6:1.2}
 RH.kind=null;RH.obj=null;return maxD}
function los(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,d=Math.hypot(dx,dy,dz);if(d<2)return true;rayWorld(ax,ay,az,dx/d,dy/d,dz/d,d-1.5);return RH.kind===null}
/* Fills the terrain height grid (and pad heights). Used by the client terrain mesh AND the headless server world. */
function initHeightGrid(){PADS.forEach(p=>{p.h=terrainH(p.x,p.z,true)});for(let j=0;j<GW;j++)for(let i=0;i<GW;i++)HG[j*GW+i]=terrainH(-WS/2+i*WS/SEG,-WS/2+j*WS/SEG)}
/* Order-independent fingerprint of the world, to prove that the server and every client built the same island. */
function worldRows(){const f=v=>String(Math.round(v*1000)/1000),seen=new Set(),list=[];for(const a of GRID.values())for(const o of a)if(!seen.has(o)){seen.add(o);list.push(o)}
 return list.map(o=>(o.t===0?['b',o.x0,o.x1,o.z0,o.z1,o.y0,o.y1,o.kind]:o.t===1?['c',o.x,o.z,o.r,o.y0,o.y1,o.kind]:['p',o.x0,o.x1,o.z0,o.z1,o.ya,o.yb,o.ax]).map(v=>typeof v==='number'?f(v):String(v)).join(',')).sort()}
function worldDigest(spots){const f=v=>String(Math.round(v*1000)/1000),fnv=s=>{let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(16)};
 const rows=worldRows();let t='';for(let i=0;i<HG.length;i++)t+=f(HG[i])+',';
 const sp=(spots||[]).map(s=>[s.x,s.y,s.z,s.tier].map(v=>f(v)).join(',')).join('|');
 return{colliders:rows.length,collidersHash:fnv(rows.join('|')),terrainHash:fnv(t),spots:(spots||[]).length,spotsHash:fnv(sp)}}
