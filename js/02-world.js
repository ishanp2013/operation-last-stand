
/* ================= WORLD BUILD ================= */
const FOOT=[],lootSpots=[],chestSpots=[],anim=[],smokers=[],PB={};
const pb=id=>PB[id]||(PB[id]={B:new Batch(),G:new Batch()});
function bld(B,G,o){const t=.5,hw=o.w/2,hd=o.d/2,dg=o.dg||1;let yb=0;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]])yb=Math.max(yb,hAt(o.x+a*hw,o.z+b*hd));yb=Math.max(yb,.4);
 FOOT.push({x0:o.x-hw-3,x1:o.x+hw+3,z0:o.z-hd-3,z1:o.z+hd+3});
 B.box(o.x,yb-1.6,o.z,o.w+.4,3,o.d+.4,0x5b5f66);B.box(o.x,yb-.05,o.z,o.w,.1,o.d,o.fc||0x9b7b55);addPlat(o.x-hw,o.x+hw,o.z-hd,o.z+hd,yb,yb);
 const h=o.h,glow=o.glow||0xaee3ff;
 for(const ch of['s','n','e','w']){const door=o.door===ch,ax=ch==='s'||ch==='n',fixed=ch==='s'?o.z+hd-t/2:ch==='n'?o.z-hd+t/2:ch==='e'?o.x+hw-t/2:o.x-hw+t/2;
  const c0=ax?o.x-hw:o.z-hd,c1=ax?o.x+hw:o.z+hd,mid=(ax?o.x:o.z)+(o.doff||0);
  const piece=(from,to,y0,y1)=>{if(to-from<.05)return;const len=to-from,cc=(from+to)/2,hh=y1-y0,cy=(y0+y1)/2;
   if(ax){B.box(cc,cy,fixed,len,hh,t,o.wc);addBox(from,to,fixed-t/2,fixed+t/2,y0,y1)}else{B.box(fixed,cy,cc,t,hh,len,o.wc);addBox(fixed-t/2,fixed+t/2,from,to,y0,y1)}};
  if(!door)piece(c0,c1,yb-3,yb+h);else{piece(c0,mid-dg,yb-3,yb+h);piece(mid+dg,c1,yb-3,yb+h);piece(mid-dg,mid+dg,yb+2.6,yb+h)}
  if(o.win!==false){const sg=(ch==='s'||ch==='e')?1:-1,ry=ch==='s'?0:ch==='n'?Math.PI:ch==='e'?Math.PI/2:-Math.PI/2;
   for(let u=c0+2.2;u<c1-1.5;u+=3.4){if(door&&Math.abs(u-mid)<dg+1.4)continue;const wx=ax?u:fixed+sg*(t/2+.02),wz=ax?fixed+sg*(t/2+.02):u;G.plane(wx,yb+1.7,wz,1.2,1,ry,glow)}}}
 let top=yb+h;
 if(o.upper){B.box(o.x,top+o.upper/2,o.z,o.w,o.upper,o.d,o.uc||o.wc);addBox(o.x-hw,o.x+hw,o.z-hd,o.z+hd,top,top+o.upper);top+=o.upper}
 else if(o.roof==='hip'){const rh=Math.max(2.2,Math.min(o.w,o.d)*.36);B.add(UK4,TM(o.x,top+rh/2,o.z,Math.PI/4,(o.w+1.2)*.7071,rh,(o.d+1.2)*.7071),o.rc||0x9b3f32);addBox(o.x-hw,o.x+hw,o.z-hd,o.z+hd,top,top+.6)}
 else if(o.roof==='flat'){B.box(o.x,top+.2,o.z,o.w+.5,.4,o.d+.5,o.rc||0x666b73);addBox(o.x-hw,o.x+hw,o.z-hd,o.z+hd,top,top+.4);addPlat(o.x-hw,o.x+hw,o.z-hd,o.z+hd,top+.4,top+.4)}
 if(o.two){const sy=yb+3.3,zs=o.z+hd-t-.4,L=6,x1=o.x+hw-t,x0=x1-2.4,z0=o.z-hd+t,z1=o.z+hd-t-6.4;
  addBox(o.x-hw+t,o.x+hw-t,z0,z1,sy-.4,sy,'wall',{nomove:true});B.box(o.x,sy-.2,(z0+z1)/2,o.w-2*t,.4,z1-z0,o.fc||0x8a6a45);
  addPlat(o.x-hw+t,o.x+hw-t,z0,z1,sy,sy);addPlat(x0,x1,zs-L,zs,sy,yb,'z');
  for(let i=0;i<11;i++){const rise=(i+1)*3.3/11;B.box((x0+x1)/2,yb+rise/2,zs-(i+.5)*L/11,2.4,rise,L/11,0x7a6a58)}
  for(let k=0;k<2;k++)lootSpots.push({x:o.x+rr(-hw+2,hw-6),y:sy+.4,z:rr(z0+1,z1-1),tier:o.tier||1})}
 const nf=Math.floor(o.w*o.d/60);for(let i=0;i<nf;i++){const fx=o.x+rr(-hw+1.8,hw-1.8),fz=o.z+rr(-hd+1.8,hd-3.5),sw=rr(.8,1.8),sd=rr(.8,1.6);
  if(o.door&&(o.door==='s'||o.door==='n')&&Math.abs(fx-o.x-(o.doff||0))<2.4&&Math.abs(fz-(o.door==='s'?o.z+hd:o.z-hd))<4)continue;
  if(o.two&&(fx>o.x+hw-6||fz>o.z+hd-7))continue;B.box(fx,yb+.45,fz,sw,.9,sd,pick([0x6b4f33,0x4f5a6b,0x7a6a58]));addBox(fx-sw/2,fx+sw/2,fz-sd/2,fz+sd/2,yb,yb+.9)}
 for(let i=0;i<(o.loot||0);i++)lootSpots.push({x:o.x+rr(-hw+1.5,hw-1.5),y:yb+.4,z:o.z+rr(-hd+1.5,hd-2.5),tier:o.tier||1});
 if(o.chest)chestSpots.push({x:o.x+hw-1.6,y:yb,z:o.z-hd+1.6,tier:o.tier||1});
 return{yb,top}}
const crate=(B,x,z,s,c)=>{const y=hAt(x,z);B.box(x,y+s/2,z,s,s,s,c);addBox(x-s/2,x+s/2,z-s/2,z+s/2,y,y+s)};
function container(B,x,z,alongX,c){const y=Math.max(hAt(x,z),.3),w=alongX?12:2.5,d=alongX?2.5:12;B.box(x,y+1.3,z,w,2.6,d,c);addBox(x-w/2,x+w/2,z-d/2,z+d/2,y,y+2.6);addPlat(x-w/2,x+w/2,z-d/2,z+d/2,y+2.65,y+2.65)}
function tank(B,x,z,r,h,c){const y=Math.max(hAt(x,z),.3);B.cyl(x,y+h/2,z,r,h,c);B.cone(x,y+h+r*.2,z,r*1.02,r*.4,0x888e96);addCirc(x,z,r,y,y+h)}
function fence(B,x0,z0,x1,z1,c=0xe8e0d0){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.floor(L/3));for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n),y=hAt(x,z);B.box(x,y+.6,z,.14,1.2,.14,c)}
 const my=(hAt(x0,z0)+hAt(x1,z1))/2,sx=Math.abs(x1-x0)||.08,sz=Math.abs(z1-z0)||.08;B.box((x0+x1)/2,my+.9,(z0+z1)/2,sx,.08,sz,c);B.box((x0+x1)/2,my+.45,(z0+z1)/2,sx,.08,sz,c)}
function lamp(B,G,x,z,hh=6,col=0xffe9a0){const y=hAt(x,z);B.cyl(x,y+hh/2,z,.12,hh,0x30343c);G.ball(x,y+hh+.2,z,.4,col)}
function mkMesh(geo,col,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:col}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;scene.add(m);return m}
function cave(B,G,x,z,rock,crys,tier){const y=Math.max(hAt(x,z),.5);bld(B,G,{x,z,w:14,d:16,h:5,wc:rock,fc:0x4a4d55,door:'s',dg:2.6,roof:'flat',rc:rock,win:false,loot:4,chest:true,tier});
 for(let i=0;i<10;i++){const a=rr(0,6.28),rd=rr(3,8);B.ball(x+Math.cos(a)*rd,y+6.2,z+Math.sin(a)*rd*1.1,rr(1.6,3),rock,.7)}
 for(let i=0;i<6;i++)G.add(UK,TM(x+rr(-5,5),y+.9,z+rr(-6,2),rr(0,3),.35,rr(1.2,2.2),.35),crys,.2)}
function pier(B,x,z,ux,uz,len,y){const ry=Math.atan2(-uz,ux);for(let i=0;i<len/4;i++){const px=x+ux*(i*4+2),pz=z+uz*(i*4+2);B.box(px,y,pz,4.2,.3,4.2,0x8a6a45,ry);addPlat(px-2.1,px+2.1,pz-2.1,pz+2.1,y+.15,y+.15);if(i%2===0){B.box(px+uz*2,y-1.2,pz-ux*2,.3,2.6,.3,0x5a4630);B.box(px-uz*2,y-1.2,pz+ux*2,.3,2.6,.3,0x5a4630)}}}

function buildSpire(){const p=POI.spire,{B,G}=pb('spire'),y=14;
 for(let i=0;i<10;i++){const a=i/10*6.283,x=p.x+Math.cos(a)*36,z=p.z+Math.sin(a)*36;B.cyl(x,y+4,z,1.4,8,0xdfe3ff);addCirc(x,z,1.4,y,y+8);G.cyl(x,y+8.3,z,1.6,.5,0xff4dd2)}
 bld(B,G,{x:p.x,z:p.z,w:18,d:18,h:4.5,wc:0x2b3050,fc:0x9aa0c8,door:'s',dg:2,roof:'none',loot:5,chest:true,tier:3,glow:0xff7de8,upper:1});
 let yy=y+5.5;for(let k=0;k<6;k++){const w=16-k*2.2;B.box(p.x,yy+7,p.z,w,14,w,k%2?0x39407a:0x2a3060);G.box(p.x,yy+14,p.z,w+.4,.5,w+.4,k%2?0xff4dd2:0x4de1ff);yy+=14}
 B.cone(p.x,yy+8,p.z,2.2,16,0xdfe3ff);
 for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(14-k*2,.4,8,32),new THREE.MeshBasicMaterial({color:[0xff4dd2,0x4de1ff,0xffcc33][k]}));r.position.set(p.x,y+30+k*22,p.z);r.rotation.x=Math.PI/2;scene.add(r);anim.push({o:r,ax:'z',s:.6*(k%2?-1:1)})}
 const bm=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,500,10,1,true),new THREE.MeshBasicMaterial({color:0xff7de8,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));bm.position.set(p.x,yy+250,p.z);scene.add(bm);
 for(let i=0;i<4;i++){const a=i*1.57+.78;bld(B,G,{x:p.x+Math.cos(a)*50,z:p.z+Math.sin(a)*50,w:7,d:7,h:3.2,wc:0x39407a,rc:0xff4dd2,roof:'flat',door:Math.cos(a)>0?'w':'e',loot:2,tier:3,glow:0xff7de8})}}
function buildCity(){const p=POI.city,{B,G}=pb('city'),cols=[0x3b4a63,0x44506b,0x2f3b52,0x55607a,0x3a3f55],neon=[0x59f0ff,0xff5de0,0xffd877,0x8cff6a,0xa07bff,0x1b2b4a];
 for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){const cx=p.x+22+44*i,cz=p.z+22+44*j,dist=Math.hypot(cx-p.x,cz-p.z),wc=pick(cols),ng=pick(neon.slice(0,5));
  if((i+j)%2!==0&&dist>40){bld(B,G,{x:cx,z:cz,w:22,d:22,h:6.6,wc,fc:0x666b78,door:'s',dg:1.4,roof:'flat',rc:0x4b5063,two:true,loot:3,chest:R()<.6,tier:3,glow:ng});continue}
  const w=24+R()*4,d=24+R()*4,H=22+R()*50*(1-dist/160)+(Math.abs(i+.5)<1&&Math.abs(j+.5)<1?30:0);
  const r=bld(B,G,{x:cx,z:cz,w,d,h:3.6,wc,fc:0x666b78,door:'s',dg:1.6,roof:'none',loot:3,chest:R()<.5,tier:3,glow:ng,upper:H});
  const top=r.top,floors=Math.floor(H/3.6);
  for(const[nx,nz,ry,len]of[[0,1,0,w],[0,-1,Math.PI,w],[1,0,Math.PI/2,d],[-1,0,-Math.PI/2,d]])for(let f=1;f<floors;f++){const yy=r.yb+3.6+f*3.6;for(let u=-len/2+2;u<len/2-1;u+=3.2){G.plane(cx+(nz!==0?u:nx*(w/2+.03)),yy,cz+(nz!==0?nz*(d/2+.03):u),1.8,1.8,ry,pick(neon))}}
  G.box(cx,top+.5,cz,w+.6,1,d+.6,ng);B.cyl(cx,top+5,cz,.3,10,0x888e96);G.ball(cx,top+10.3,cz,.5,0xff3030);}
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=p.x+44*i+8,z=p.z+44*j+8;lamp(B,G,x,z,6,pick(neon))}
 for(let k=0;k<6;k++)crate(B,p.x+rr(-90,90),p.z+rr(-90,90),rr(1.2,2),0x5a6a88)}
function buildTown(){const p=POI.town,{B,G}=pb('town'),cols=[0xf4a6a0,0xf7d58a,0x9fd8e6,0xb8e0a0,0xf0b8dc],rc=[0xb5483a,0x4a6fa5,0x7a4a8a,0x3f8a6a];
 for(let i=0;i<5;i++)for(const s of[-1,1])bld(B,G,{x:p.x-48+i*24+rr(-2,2),z:p.z+s*21,w:rr(10,13),d:rr(9,12),h:3.2,wc:cols[(i+(s>0?2:0))%5],rc:pick(rc),roof:'hip',door:s>0?'n':'s',loot:2,chest:R()<.2,tier:2});
 const l=Math.hypot(p.x,p.z),ux=p.x/l,uz=p.z/l;pier(B,p.x+ux*58,p.z+uz*58,ux,uz,48,1.1);
 const lx=p.x+ux*66-uz*24,lz=p.z+uz*66+ux*24,ly=Math.max(hAt(lx,lz),1);for(let k=0;k<6;k++)B.cylT(lx,ly+k*4+2,lz,3.4-k*.18,4,k%2?0xffffff:0xd63a3a);B.cyl(lx,ly+25,lz,3.4,.5,0x333333);G.cyl(lx,ly+26.5,lz,1.6,2,0xfff2a0);B.cone(lx,ly+29,lz,2.4,3,0xd63a3a);addCirc(lx,lz,3.4,ly,ly+26);
 const bm=new Group();const bmm=new THREE.Mesh(new THREE.ConeGeometry(4,60,10,1,true),new THREE.MeshBasicMaterial({color:0xfff2a0,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));bmm.rotation.z=Math.PI/2;bmm.position.x=-30;bm.add(bmm);bm.position.set(lx,ly+26.5,lz);scene.add(bm);anim.push({o:bm,ax:'y',s:1.2});
 for(let k=0;k<8;k++)lamp(B,G,p.x-40+k*12,p.z+3,5)}
function buildFort(){const p=POI.fort,{B,G}=pb('fort'),y=7,hw=55;
 const seg=(ax,az,bx,bz)=>{const cx=(ax+bx)/2,cz=(az+bz)/2,sx=Math.abs(bx-ax)||1.4,sz=Math.abs(bz-az)||1.4;B.box(cx,y+2.5,cz,sx,5.5,sz,0x6d7258);addBox(cx-sx/2,cx+sx/2,cz-sz/2,cz+sz/2,y-2,y+5.5)};
 seg(p.x-hw,p.z-hw,p.x-7,p.z-hw);seg(p.x+7,p.z-hw,p.x+hw,p.z-hw);seg(p.x-hw,p.z+hw,p.x-7,p.z+hw);seg(p.x+7,p.z+hw,p.x+hw,p.z+hw);seg(p.x-hw,p.z-hw,p.x-hw,p.z+hw);seg(p.x+hw,p.z-hw,p.x+hw,p.z+hw);
 for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const x=p.x+sx*hw,z=p.z+sz*hw;B.box(x,y+7,z,5,14,5,0x5d6248);addBox(x-2.5,x+2.5,z-2.5,z+2.5,y-2,y+14);B.box(x,y+15.5,z,8,3,8,0x4f543d);G.box(x,y+15.5,z+sz*4.05,6,1,.1,0xffe08a)}
 bld(B,G,{x:p.x-26,z:p.z-28,w:18,d:10,h:3.6,wc:0x7d8159,rc:0x4f543d,roof:'flat',door:'s',loot:4,tier:3,glow:0xcfe0a0});
 bld(B,G,{x:p.x+26,z:p.z-28,w:18,d:14,h:7,wc:0x7d8159,rc:0x4f543d,roof:'flat',door:'s',two:true,loot:4,chest:true,tier:3,glow:0xcfe0a0});
 bld(B,G,{x:p.x-26,z:p.z+30,w:26,d:18,h:8,wc:0x6b7050,rc:0x4f543d,roof:'flat',door:'n',dg:3,loot:6,chest:true,tier:3,glow:0xcfe0a0});
 bld(B,G,{x:p.x+28,z:p.z+30,w:12,d:12,h:3.4,wc:0x5e6347,rc:0x4f543d,roof:'flat',door:'n',loot:4,chest:true,tier:3,glow:0xcfe0a0});
 for(const[dx,dz]of[[-15,5],[8,8],[18,-8]]){const x=p.x+dx,z=p.z+dz;B.box(x,y+.9,z,7,1.5,3.6,0x5d6248);B.box(x-.5,y+2.2,z,3.4,1.1,2.6,0x6d7258);B.cylH(x-4.5,y+2.3,z,.2,5,0,0x333333);addBox(x-3.5,x+3.5,z-1.8,z+1.8,y,y+2.5)}
 for(let i=0;i<8;i++){B.box(p.x-12+i*3,y+.5,p.z-8,3,1,1,0xb9a77a);addBox(p.x-13.5+i*3,p.x-10.5+i*3,p.z-8.5,p.z-7.5,y,y+1)}
 G.cyl(p.x+20,y+.06,p.z-5,8,.1,0xcfd2d6);
 const rd=new Group();const dish=new THREE.Mesh(new THREE.SphereGeometry(3,12,6,0,6.28,0,1.2),new THREE.MeshLambertMaterial({color:0xcfd2d6,side:THREE.DoubleSide}));dish.rotation.x=-.9;rd.add(dish);rd.position.set(p.x-hw,y+18,p.z-hw);scene.add(rd);anim.push({o:rd,ax:'y',s:.8});
 for(let k=0;k<4;k++)crate(B,p.x+rr(-15,15),p.z+rr(-10,25),rr(1.4,2.2),0x6a7050)}
function buildWoods(){const p=POI.woods,{B,G}=pb('woods');
 for(const[dx,dz,d]of[[-34,-24,'s'],[28,-38,'w'],[44,30,'n'],[-38,36,'e'],[0,5,'s']])bld(B,G,{x:p.x+dx,z:p.z+dz,w:rr(8,11),d:rr(8,10),h:3,wc:0x7a5232,rc:0x4a3a2a,roof:'hip',door:d,loot:3,chest:R()<.3,tier:1,glow:0xffd9a0});
 const tx=p.x+55,tz=p.z-10,ty=hAt(tx,tz);for(const[a,b]of[[-2,-2],[2,-2],[-2,2],[2,2]]){B.box(tx+a,ty+6,tz+b,.5,12,.5,0x6b4f33);addBox(tx+a-.3,tx+a+.3,tz+b-.3,tz+b+.3,ty,ty+12)}B.box(tx,ty+12.2,tz,6,.4,6,0x7a5232);B.box(tx,ty+14,tz,5,3,5,0x5a4630);B.cone(tx,ty+17,tz,4.4,2.5,0x3a2f24);
 const cx=p.x-15,cz=p.z+20,cy=hAt(cx,cz);G.cone(cx,cy+.5,cz,.5,1,0xff8a2a);for(let k=0;k<4;k++)B.cylH(cx+Math.cos(k*1.57)*.9,cy+.2,cz+Math.sin(k*1.57)*.9,.14,1.4,k*1.57,0x5a4630);smokers.push({x:cx,y:cy+1,z:cz,t:'fire'})}
function buildMesa(){const p=POI.mesa,{B,G}=pb('mesa');const c={x:-195,z:350};
 for(let i=0;i<7;i++){const a=i/7*6.28,x=c.x+Math.cos(a)*26,z=c.z+Math.sin(a)*26;bld(B,G,{x,z,w:rr(7,10),d:rr(7,9),h:3,wc:0x8a6a45,rc:0x6b4f33,roof:i%2?'hip':'flat',door:rpick(['s','n','e','w']),loot:2,chest:R()<.25,tier:2,glow:0xd8c08a})}
 const tx=c.x,tz=c.z,ty=hAt(tx,tz);for(const[a,b]of[[-2,-2],[2,-2],[-2,2],[2,2]]){B.box(tx+a,ty+7,tz+b,.4,14,.4,0x5a4630);addBox(tx+a-.3,tx+a+.3,tz+b-.3,tz+b+.3,ty,ty+14)}B.cyl(tx,ty+16,tz,3.2,4,0x7a5232);B.cone(tx,ty+19,tz,3.5,2,0x4a3a2a);
 cave(B,G,-260,425,0x7a4a35,0xff9a4d,2);
 const ax=-150,az=300,ay=hAt(ax,az);B.box(ax-5,ay+5,az,2.4,10,2.4,0xa5532d);B.box(ax+5,ay+5,az,2.4,10,2.4,0xa5532d);B.box(ax,ay+10.5,az,13,2,2.6,0xa5532d);addBox(ax-6.2,ax-3.8,az-1.2,az+1.2,ay,ay+10);addBox(ax+3.8,ax+6.2,az-1.2,az+1.2,ay,ay+10)}
function buildPeak(){const p=POI.peak,{B,G}=pb('peak');
 bld(B,G,{x:35,z:-345,w:16,d:14,h:7,wc:0x6b4a32,rc:0xf5f8ff,roof:'hip',door:'s',two:true,loot:5,chest:true,tier:2,glow:0xffe9a0});
 cave(B,G,-95,-345,0x8fa6b8,0x8fe9ff,2);
 const sx=20,sz=-410,sy=Math.max(hAt(sx,sz),1);for(const[a,b]of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]])B.cylT(sx+a,sy+10,sz+b,.35,20,0x9aa0a8);for(let k=0;k<5;k++)B.box(sx,sy+3+k*4,sz,3.4,.2,3.4,0x777d85);G.ball(sx,sy+21,sz,.7,0xff3030);addCirc(sx,sz,2.4,sy,sy+22)}
function buildWorks(){const p=POI.works,{B,G}=pb('works');
 bld(B,G,{x:p.x-5,z:p.z-12,w:40,d:26,h:10,wc:0x75706a,rc:0x4f4a45,roof:'flat',door:'s',dg:3,loot:8,chest:true,tier:3,glow:0xffd9a0});
 bld(B,G,{x:p.x+40,z:p.z+25,w:14,d:10,h:4,wc:0x8a7a5a,rc:0x4f4a45,roof:'flat',door:'w',loot:3,chest:true,tier:3});
 bld(B,G,{x:p.x-40,z:p.z+28,w:14,d:10,h:4,wc:0x8a7a5a,rc:0x4f4a45,roof:'flat',door:'e',loot:3,tier:3});
 for(let i=0;i<3;i++){const x=p.x-20+i*16,z=p.z-34,y=Math.max(hAt(x,z),.3);B.cyl(x,y+20,z,2.2,40,0x8a5a4a);B.cyl(x,y+40.3,z,2.6,.8,0x333333);addCirc(x,z,2.2,y,y+40);smokers.push({x,y:y+41,z,t:'smoke'})}
 for(let i=0;i<4;i++)tank(B,p.x+20+(i%2)*14,p.z+10+Math.floor(i/2)*14,5,9,0xb9bec6);
 const cc=[0xc0392b,0x2980b9,0x27ae60,0xe67e22,0x8e44ad];for(let i=0;i<4;i++)for(let j=0;j<2;j++){container(B,p.x-50+j*14,p.z+50+i*3.4-30,true,pick(cc));if(R()<.4)container(B,p.x-50+j*14,p.z+50+i*3.4-30,true,pick(cc))}
 for(let k=0;k<6;k++)crate(B,p.x+rr(-30,50),p.z+rr(5,45),rr(1.3,2.2),0x8a6a45)}
function buildCove(){const p=POI.cove,{B,G}=pb('cove'),cc=[0xffe2b8,0xb8f0ff,0xffc2d9,0xd6ffc2];
 for(let i=0;i<6;i++){const a=i/6*6.28+.3,x=p.x+Math.cos(a)*30,z=p.z+Math.sin(a)*30;bld(B,G,{x,z,w:6.5,d:6.5,h:2.8,wc:pick(cc),rc:0xc9a85b,roof:'hip',door:Math.abs(Math.cos(a))>.7?(Math.cos(a)>0?'w':'e'):(Math.sin(a)>0?'n':'s'),loot:2,chest:R()<.2,tier:1,glow:0x8fd6ff})}
 const bx=p.x,bz=p.z,by=Math.max(hAt(bx,bz),1);B.box(bx,by+.6,bz,7,1.2,1.4,0x7a5232);addBox(bx-3.5,bx+3.5,bz-.7,bz+.7,by,by+1.2);for(const s of[-1,1])B.cyl(bx+s*3.5,by+1.6,bz+2,.15,3.2,0x5a4630);B.cone(bx,by+4,bz+1,5,1.8,0xc9a85b);lootSpots.push({x:bx,y:by+1.4,z:bz+1.5,tier:1});
 for(let i=0;i<8;i++){const x=p.x+rr(-45,45),z=p.z+rr(-45,45),y=hAt(x,z);if(y<1)continue;B.cyl(x,y+1.4,z,.08,2.8,0xffffff);B.cone(x,y+3,z,1.5,.6,pick([0xff5d5d,0x5dd0ff,0xffd75d]))}
 const l=Math.hypot(p.x,p.z);pier(B,p.x-p.x/l*45,p.z-p.z/l*45,-p.x/l,-p.z/l,36,1.1)}
function buildFarm(){const p=POI.farm,{B,G}=pb('farm');
 bld(B,G,{x:p.x-8,z:p.z-14,w:14,d:22,h:5,wc:0xb3382c,rc:0x6b707a,roof:'hip',door:'s',dg:2,loot:6,chest:true,tier:1,glow:0xfff0c0});
 for(const[dx,dz]of[[32,-20],[-45,10]])bld(B,G,{x:p.x+dx,z:p.z+dz,w:11,d:9,h:3.2,wc:0xf2efe6,rc:0x8a3f32,roof:'hip',door:dx>0?'w':'e',loot:3,tier:1});
 for(const[dx,dz]of[[12,-24],[18,-24]]){const x=p.x+dx,z=p.z+dz,y=Math.max(hAt(x,z),.5);B.cyl(x,y+7,z,3,14,0xb8bcc4);B.ball(x,y+14,z,3,0xd2d6dc,.6);addCirc(x,z,3,y,y+14)}
 const wx=p.x-30,wz=p.z+40,wy=hAt(wx,wz);B.cylT(wx,wy+7,wz,3,14,0xf2efe6);B.cone(wx,wy+16,wz,3.4,4,0x8a3f32);addCirc(wx,wz,3,wy,wy+14);
 const bl=new Group();for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(1,9,.15),new THREE.MeshLambertMaterial({color:0xffffff}));b.position.y=4.5;const g=new Group();g.add(b);g.rotation.z=k*1.57;bl.add(g)}bl.position.set(wx,wy+13,wz-3.4);scene.add(bl);anim.push({o:bl,ax:'z',s:.7});
 for(let i=0;i<12;i++){const x=p.x+rr(-60,60),z=p.z+rr(10,60),y=hAt(x,z);B.cylH(x,y+.6,z,.7,1.4,rr(0,3),0xd8b04a);addCirc(x,z,.8,y,y+1.3)}
 fence(B,p.x-70,p.z+5,p.x+70,p.z+5);fence(B,p.x-70,p.z+65,p.x+70,p.z+65);fence(B,p.x-70,p.z+5,p.x-70,p.z+65);fence(B,p.x+70,p.z+5,p.x+70,p.z+65)}
function buildRoads(){const{B}=pb('roads');let n=0;
 for(const s of ROADS){const L=Math.hypot(s.bx-s.ax,s.bz-s.az),ang=Math.atan2(-(s.bz-s.az),s.bx-s.ax),ux=(s.bx-s.ax)/L,uz=(s.bz-s.az)/L;
  for(let d=0;d<L;d+=3){const x=s.ax+ux*d,z=s.az+uz*d;if(hAt(x,z)>.8)continue;n++;
   B.box(x,.9,z,3.4,.3,7,s.t?0x555a62:0x8a6a45,ang);addPlat(x-3.6,x+3.6,z-3.6,z+3.6,1.05,1.05);addBox(x-1.7,x+1.7,z-1.7,z+1.7,.7,1.05,'wall',{nomove:true});
   for(const sd of[-3.3,3.3]){B.box(x-uz*sd,1.6,z+ux*sd,3.4,.1,.12,0xcfd2d6,ang);B.box(x-uz*sd,1.3,z+ux*sd,.12,.7,.12,0xcfd2d6,ang)}}}}

/* ---- terrain colors ---- */
const CL={grass:new Color(0x62b84e),grass2:new Color(0x4d9f45),sand:new Color(0xe8d48f),rock:new Color(0x80858f),snow:new Color(0xf2f7ff),desert:new Color(0xc86f3b),desert2:new Color(0x9e4b2b),forest:new Color(0x2f7d3d),conc:new Color(0x7b838d),dirt:new Color(0x9a7a50),asphalt:new Color(0x383b42),mil:new Color(0x7d8159),ind:new Color(0x6a655f),plaza:new Color(0xa9aec9),shallow:new Color(0x6ec6bd),deep:new Color(0x0d3c66)};
const CROPS=[new Color(0xd8c24a),new Color(0x7ac04a),new Color(0x8a6a45),new Color(0xa6d05a)],_t1=new Color();
function groundColor(x,z,h,out){out.copy(CL.grass).lerp(CL.grass2,vnoise(x*.03,z*.03));
 for(const p of POIS){const d=Math.hypot(x-p.x,z-p.z);if(d>p.r*1.3)continue;
  switch(p.id){case'woods':out.lerp(CL.forest,(1-smooth(p.r*.6,p.r*1.1,d))*.9);break;
  case'mesa':{const w=1-smooth(90,140,d),b=.5+.5*Math.sin(h*1.6+vnoise(x*.05,z*.05)*3);_t1.copy(CL.desert).lerp(CL.desert2,b);out.lerp(_t1,w);break}
  case'city':{out.lerp(CL.conc,1-smooth(p.r*.8,p.r*1.05,d));const u=((x-p.x)%44+44)%44,v=((z-p.z)%44+44)%44;if((Math.min(u,44-u)<6||Math.min(v,44-v)<6)&&d<p.r*1.05)out.lerp(CL.asphalt,.9);break}
  case'fort':out.lerp(CL.mil,1-smooth(p.r*.7,p.r*1.1,d));break;case'works':out.lerp(CL.ind,1-smooth(p.r*.7,p.r*1.1,d));break;
  case'spire':out.lerp(CL.plaza,1-smooth(p.r*.7,p.r*1.1,d));break;case'cove':out.lerp(CL.sand,1-smooth(p.r*.7,p.r*1.1,d));break;
  case'town':out.lerp(CL.conc,(1-smooth(p.r*.5,p.r*.9,d))*.5);break;
  case'farm':if(d<p.r){const w=1-smooth(p.r*.6,p.r,d),cx=Math.floor(x/24),cz=Math.floor(z/24);_t1.copy(CROPS[Math.floor(hash2(cx,cz)*4)]);if(((x*.5+z*.2)%3+3)%3<1.5)_t1.multiplyScalar(.88);if(z>p.z+5)out.lerp(_t1,w*.9)}break}}
 if(h>16)out.lerp(CL.rock,smooth(16,26,h)*.85);if(h>30)out.lerp(CL.snow,smooth(30,38,h));
 {const dp=Math.hypot(x-POI.peak.x,z-POI.peak.z);out.lerp(CL.snow,smooth(8,16,h)*(1-smooth(60,150,dp))*.9)}
 if(h<2.6)out.lerp(CL.sand,1-smooth(.2,2.6,h));
 if(h<.1){const u=clamp(-h/5,0,1);_t1.copy(CL.sand).lerp(CL.shallow,.5).lerp(CL.deep,u);out.lerp(_t1,clamp(-h*2+.2,0,1))}
 roadDist(x,z);const hw=RD.t?3.4:2.4;if(RD.d<hw+1.5&&h>.4)out.lerp(RD.t?CL.asphalt:CL.dirt,1-smooth(hw-1,hw+1.5,RD.d));
 out.multiplyScalar(.93+.14*vnoise(x*.2,z*.2))}
let terrain,water,waterTex,skyDome,stormMesh,ringMesh,stormTex,clouds=[];
function buildTerrain(){initHeightGrid();
 const g=new THREE.PlaneGeometry(WS,WS,SEG,SEG);g.rotateX(-Math.PI/2);const pa=g.attributes.position,n=pa.count,col=new Float32Array(n*3),c=new Color();
 for(let i=0;i<n;i++){const x=pa.getX(i),z=pa.getZ(i),gi=Math.round((z+WS/2)/WS*SEG)*GW+Math.round((x+WS/2)/WS*SEG),h=HG[gi];pa.setY(i,h);groundColor(x,z,h,c);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;COLS[gi*3]=c.r;COLS[gi*3+1]=c.g;COLS[gi*3+2]=c.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
 const dc=document.createElement('canvas');dc.width=dc.height=128;const dx=dc.getContext('2d'),id=dx.createImageData(128,128);for(let i=0;i<id.data.length;i+=4){const v=215+Math.random()*40;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}dx.putImageData(id,0,0);
 const tx=new THREE.CanvasTexture(dc);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(220,220);
 terrain=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,map:tx}));terrain.receiveShadow=true;scene.add(terrain)}
function buildWater(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#2f9fe0';x.fillRect(0,0,256,256);
 for(let i=0;i<260;i++){x.strokeStyle=`rgba(255,255,255,${rnd(.04,.16)})`;x.lineWidth=rnd(1,3);x.beginPath();const a=rnd(0,256),b=rnd(0,256);x.moveTo(a,b);x.quadraticCurveTo(a+rnd(10,30),b+rnd(-8,8),a+rnd(30,60),b+rnd(-6,6));x.stroke()}
 waterTex=new THREE.CanvasTexture(c);waterTex.wrapS=waterTex.wrapT=THREE.RepeatWrapping;waterTex.repeat.set(110,110);
 water=new THREE.Mesh(new THREE.PlaneGeometry(WS*2.2,WS*2.2),new THREE.MeshPhongMaterial({color:0xffffff,map:waterTex,specular:0xffffff,shininess:90,transparent:true,opacity:.8}));water.rotation.x=-Math.PI/2;water.position.y=0;scene.add(water)}
function buildSky(){const g=new THREE.SphereGeometry(1900,24,12),pa=g.attributes.position,col=[],a=new Color(0xcfe9ff),b=new Color(0x2f7fe8),c=new Color();
 for(let i=0;i<pa.count;i++){const t=clamp(pa.getY(i)/1900,0,1);c.copy(a).lerp(b,Math.pow(t,.6));col.push(c.r,c.g,c.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 skyDome=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));scene.add(skyDome);
 const sc=document.createElement('canvas');sc.width=sc.height=64;const sx=sc.getContext('2d'),gr=sx.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');sx.fillStyle=gr;sx.fillRect(0,0,64,64);
 const ct=new THREE.CanvasTexture(sc);for(let i=0;i<34;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,opacity:rnd(.5,.85),fog:false,depthWrite:false}));const k=rnd(120,260);s.scale.set(k*1.8,k*.6,1);s.position.set(rnd(-1000,1000),rnd(190,300),rnd(-1000,1000));scene.add(s);clouds.push(s)}
 const sunS=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,color:0xfff2b0,fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));sunS.scale.set(420,420,1);sunS.position.copy(SUNDIR).multiplyScalar(1700);scene.add(sunS)}
function buildStormMesh(){const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');x.fillStyle='#7a2fd0';x.fillRect(0,0,64,256);for(let i=0;i<40;i++){x.fillStyle=`rgba(${rnd(150,255)|0},${rnd(60,160)|0},255,${rnd(.1,.5)})`;x.fillRect(rnd(0,60),0,rnd(1,5),256)}
 stormTex=new THREE.CanvasTexture(c);stormTex.wrapS=stormTex.wrapT=THREE.RepeatWrapping;stormTex.repeat.set(60,2);
 stormMesh=new THREE.Mesh(new THREE.CylinderGeometry(1,1,260,96,1,true),new THREE.MeshBasicMaterial({map:stormTex,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,fog:false}));stormMesh.position.y=90;scene.add(stormMesh);
 ringMesh=new THREE.Mesh(new THREE.CylinderGeometry(1,1,400,96,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.1,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));ringMesh.position.y=100;scene.add(ringMesh)}

/* ---- vegetation ---- */
const CHUNKS=[],timeU={value:0};
function windMat(amp,vc=true){const m=new THREE.MeshLambertMaterial({vertexColors:vc,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uTime=timeU;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float sw=sin(uTime*1.7+instanceMatrix[3].x*.13+instanceMatrix[3].z*.11);transformed.x+=sw*${amp}*max(position.y,0.0)*.08;transformed.z+=cos(uTime*1.3+instanceMatrix[3].x*.1)*${amp}*max(position.y,0.0)*.05;`)};return m}
function proto(fn){const b=new Batch();fn(b);return b.geometry()}
const G_PINE=proto(b=>{b.cylT(0,1.2,0,.28,2.4,0x6b4a2f);for(let k=0;k<4;k++)b.cone(0,2.4+k*1.5,0,2.4-k*.5,2.4,[0x2f6b3a,0x2a6034,0x265a31,0x22522d][k])});
const G_SNOWPINE=proto(b=>{b.cylT(0,1.2,0,.28,2.4,0x6b4a2f);for(let k=0;k<4;k++){b.cone(0,2.4+k*1.5,0,2.4-k*.5,2.4,0x2f6b3a);b.cone(0,2.9+k*1.5,0,1.9-k*.45,1.7,0xf4f8ff)}});
const G_OAK=proto(b=>{b.cylT(0,1.5,0,.34,3,0x6b4a2f);b.ball(0,4.2,0,2.1,0x4fa84a,.9);b.ball(1.2,3.6,.4,1.5,0x5bb552);b.ball(-1.1,3.8,-.5,1.6,0x469c44);b.ball(0,5.4,0,1.4,0x62bd58)});
const G_PALM=proto(b=>{for(let k=0;k<5;k++)b.add(UCT,TM(Math.sin(k*.2)*.5*k*.25,k*1.1+.6,0,0,.28-k*.02,1.2,.28-k*.02,0,-k*.07),0x9a7a4a);for(let k=0;k<7;k++){const a=k/7*6.28;b.add(UK,TM(Math.cos(a)*1.5,5.7,Math.sin(a)*1.5,-a+1.57,.45,3.2,.12,0,-1.2),0x3fa84a)}b.ball(0,5.5,0,.3,0x6b4a2f)});
const G_CACT=proto(b=>{b.cyl(0,1.4,0,.38,2.8,0x4d8a4a);b.cyl(.7,1.6,0,.22,1.2,0x4d8a4a);b.cyl(.45,1.1,0,.2,.5,0x4d8a4a);b.cyl(-.7,2,0,.2,1,0x4d8a4a)});
function rockGeo(seed){const g=new THREE.IcosahedronGeometry(1,1),pa=g.attributes.position;for(let i=0;i<pa.count;i++){const k=.78+hash2(Math.round(pa.getX(i)*10)+seed,Math.round(pa.getZ(i)*10)+Math.round(pa.getY(i)*10))*.5;pa.setXYZ(i,pa.getX(i)*k,pa.getY(i)*k*.75,pa.getZ(i)*k)}g.computeVertexNormals();return g}
const G_ROCKS=[0,1,2].map(i=>{const g=rockGeo(i*7),b=new Batch();b.add(g,TM(0,.5,0),0x858a93,.3);return b.geometry()});
const G_GRASS=(()=>{const b=new Batch();for(let k=0;k<4;k++){const a=k*1.6;b.add(UK3,TM(Math.cos(a)*.15,.35,Math.sin(a)*.15,a,.06,.7+k*.1,.06,0,(k-1.5)*.12),0x6fc44f,.25)}const g=b.geometry(),pa=g.attributes.position,c=g.attributes.color;for(let i=0;i<pa.count;i++){const k=.45+.55*clamp(pa.getY(i)/.7,0,1);c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}return g})();
function buildInst(list,geo,mat,kind,chunk=140){const m=new Map();for(const it of list){const k=Math.floor(it.x/chunk)+','+Math.floor(it.z/chunk);let a=m.get(k);if(!a){a=[];m.set(k,a)}a.push(it)}
 const o=new THREE.Object3D(),c=new Color();for(const a of m.values()){const im=new THREE.InstancedMesh(geo,mat,a.length);let cx=0,cz=0;
  a.forEach((it,i)=>{o.position.set(it.x,it.y,it.z);o.rotation.set(0,it.r,0);o.scale.set(it.s,it.sy||it.s,it.s);o.updateMatrix();im.setMatrixAt(i,o.matrix);c.setRGB(it.c[0],it.c[1],it.c[2]);im.setColorAt(i,c);cx+=it.x;cz+=it.z});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;im.castShadow=kind!=='grass';im.receiveShadow=false;scene.add(im);CHUNKS.push({m:im,x:cx/a.length,z:cz/a.length,kind})}}
const tint=(k=.2)=>[1+rnd(-k,k),1+rnd(-k,k),1+rnd(-k,k)];
function blockedXZ(x,z,pad=0){for(const f of FOOT)if(x>f.x0-pad&&x<f.x1+pad&&z>f.z0-pad&&z<f.z1+pad)return true;roadDist(x,z);return RD.d<(RD.t?5.5:4)}
function buildVeg(){const L={pine:[],snow:[],oak:[],palm:[],cact:[],rock:[[],[],[]],grass:[]};
 for(let n=0;n<14000;n++){const a=R()*6.283,rd=Math.sqrt(R())*600,x=Math.cos(a)*rd,z=Math.sin(a)*rd,h=hAt(x,z);if(h<.7)continue;
  const dw=Math.hypot(x-POI.woods.x,z-POI.woods.z),dm=Math.hypot(x-POI.mesa.x,z-POI.mesa.z),dp=Math.hypot(x-POI.peak.x,z-POI.peak.z),dc=Math.hypot(x-POI.cove.x,z-POI.cove.z);
  let pr=.2,ty='oak';
  for(const p of POIS)if(['city','fort','works','spire','town'].includes(p.id)&&Math.hypot(x-p.x,z-p.z)<p.r*.95)pr=-1;
  if(Math.hypot(x-POI.farm.x,z-POI.farm.z)<85)pr=Math.min(pr,.03);
  if(dw<140){pr=Math.max(pr,dw<110?.9:.45);ty=R()<.6?'pine':'oak'}
  else if(dm<140){ty=R()<.55?'cact':'rock';pr=.22}
  else if(dp<190&&h>10){ty=h<30?'snow':'rock';pr=h<30?.4:.15}
  else if(h<3.4||dc<90){ty='palm';pr=dc<90?.5:.1}else if(R()<.4)ty='pine';
  if(pr<=0||R()>pr||blockedXZ(x,z,3))continue;const s=rr(.8,1.5);
  if(ty==='rock'){const k=Math.floor(R()*3),sc=rr(.8,3.2);L.rock[k].push({x,y:h-.2,z,r:R()*6,s:sc,sy:sc*rnd(.7,1.2),c:tint(.12)});if(sc>1.4)addCirc(x,z,sc*.95,h-1,h+sc*.9,'rock')}
  else{L[ty].push({x,y:h-.1,z,r:R()*6,s,c:tint(.18)});addCirc(x,z,.45*s,h-1,h+9,'tree',{h:h})}}
 for(let n=0;n<60000&&L.grass.length<16000;n++){const a=R()*6.283,rd=Math.sqrt(R())*560,x=Math.cos(a)*rd,z=Math.sin(a)*rd,h=hAt(x,z);if(h<1.6||h>16)continue;
  const dm=Math.hypot(x-POI.mesa.x,z-POI.mesa.z),dc=Math.hypot(x-POI.cove.x,z-POI.cove.z);if(dm<120||dc<60||blockedXZ(x,z,0))continue;let bad=false;for(const p of POIS)if(['city','fort','works','spire'].includes(p.id)&&Math.hypot(x-p.x,z-p.z)<p.r)bad=true;if(bad)continue;
  L.grass.push({x,y:h,z,r:R()*6,s:rnd(.8,1.7),c:tint(.2)})}
 buildInst(L.pine,G_PINE,windMat(.6),'tree');buildInst(L.snow,G_SNOWPINE,windMat(.5),'tree');buildInst(L.oak,G_OAK,windMat(.5),'tree');buildInst(L.palm,G_PALM,windMat(.7),'tree');buildInst(L.cact,G_CACT,windMat(0),'tree');
 L.rock.forEach((l,i)=>buildInst(l,G_ROCKS[i],new THREE.MeshLambertMaterial({vertexColors:true}),'tree'));buildInst(L.grass,G_GRASS,windMat(1.4),'grass',90)}
function updateChunks(){const cx=camera.position.x,cz=camera.position.z,q=QUAL[S.quality];for(const c of CHUNKS){const d=Math.hypot(c.x-cx,c.z-cz),lim=c.kind==='grass'?q.grass:q.draw;c.m.visible=lim>0&&d<lim+90}}
function buildWorld(){buildSpire();buildCity();buildTown();buildFort();buildWoods();buildMesa();buildPeak();buildWorks();buildCove();buildFarm();buildRoads();}
const litMat=new THREE.MeshLambertMaterial({vertexColors:true}),glowMat=new THREE.MeshBasicMaterial({vertexColors:true});
function finalizeBatches(){for(const k in PB){const{B,G}=PB[k];if(B.p.length){const m=new THREE.Mesh(B.geometry(),litMat);m.castShadow=true;m.receiveShadow=true;scene.add(m)}if(G.p.length){const m=new THREE.Mesh(G.geometry(),glowMat);scene.add(m)}}}
