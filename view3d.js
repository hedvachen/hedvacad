'use strict';
/* 3D view: dollhouse, top and walk-inside, with selectable finishes. Illustration only. */
const V={ren:null,scene:null,cam:null,group:null,mode:'house',ang:.6,tilt:.95,zoom:1,room:0,look:0,pitch:-.08,style:'white',ptr:new Map()};
const STYLES={white:{name:'לבן',cab:0xf2f0ec,top:0x2b2b2b,wall:0xf4f1ec,floor:'oak'},black:{name:'שחור',cab:0x222224,top:0xd9d6d0,wall:0xeeeae4,floor:'oak'},wood:{name:'עץ',cab:0xa9774d,top:0xece8e0,wall:0xf6f2ea,floor:'light'},orange:{name:'כתום',cab:0xd2582f,top:0xf0ede8,wall:0xf5f2ee,floor:'dark'}};
function canvasTex(draw,rx,ry){const c=document.createElement('canvas');c.width=c.height=512;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;return t}
function planks(base){return g=>{for(let i=0;i<8;i++){const y=i*64;for(let x=-(i*97%256);x<512;x+=256){const l=(Math.abs(i*31+x*7)%17)-8;g.fillStyle=`hsl(${base[0]},${base[1]}%,${base[2]+l}%)`;g.fillRect(x,y,256,64);g.fillStyle='rgba(60,35,15,.16)';for(let k=0;k<6;k++)g.fillRect(x+8,y+8+k*9+(x+k*13)%5,236,1);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y,2,64)}g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y,512,2)}}}
const tiles=(fill,grout)=>g=>{g.fillStyle=grout;g.fillRect(0,0,512,512);g.fillStyle=fill;for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.fillRect(i*128+2,j*128+2,124,124)};
const FLOORS={oak:[32,42,62],light:[36,35,74],dark:[24,30,34]};
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(),roughness:.75,metalness:0,...o});
function add(geo,m,x,y,z,parent=V.group){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;parent.add(o);return o}
/* box by min corner: x, plan-y, height-from-floor, width, height, depth */
function box(x,y,z,w,h,d,m,parent){if(w<=0||h<=0||d<=0)return;return add(new THREE.BoxGeometry(w,h,d),typeof m==='object'?m:mat(m),x+w/2,z+h/2,y+d/2,parent)}
const cyl=(x,y,z,r,h,m,parent,r2=r)=>add(new THREE.CylinderGeometry(r,r2,h,24),m,x,z+h/2,y,parent);
/* local frame on a wall: u along the wall, v into the room */
function frame(r,side,u){const g=new THREE.Group(),L=line(r,side),a=L.a+u;
 if(side==='top'){g.position.set(a,0,L.c)}if(side==='bottom'){g.position.set(a,0,L.c);g.scale.z=-1}if(side==='left'){g.position.set(L.c,0,a);g.rotation.y=-Math.PI/2;g.scale.z=-1}if(side==='right'){g.position.set(L.c,0,a);g.rotation.y=-Math.PI/2}
 V.group.add(g);return g}
function unit(u,r,S0){const g=frame(r,u.side,u.pos),W=u.width,d=u.depth,z=u.z,h=u.height,B=(x,v,y,w,hh,dd,m)=>box(x,v,y,w,hh,dd,m,g),metal=mat(0xb9bdc1,{metalness:.8,roughness:.3}),white=mat(0xffffff,{roughness:.2});
 if(u.type==='base'||u.type==='upper'||u.type==='tall'){const cab=mat(S0.cab,{roughness:.45}),n=Math.max(1,Math.round(W/60)),base=u.type==='base',body=base?h-4:h,kick=u.type==='upper'?0:10;
  B(0,0,z+kick,W,body-kick,d-2,cab);if(kick)B(2,0,z,W-4,kick,d-8,0x333333);
  for(let i=0;i<n;i++){const x=i*W/n;B(x+1,d-2,z+kick+1,W/n-2,body-kick-2,2,cab);B(x+W/n/2-9,d,u.type==='upper'?z+6:z+body-12,18,2,2.5,metal)}
  if(base){B(-1,0,z+h-4,W+2,4,d+2,mat(S0.top,{roughness:.25}));B(0,0,z+h,W,60,1.5,mat(S0.top,{roughness:.2}));
   const sx=W/2-30;B(sx,12,z+h-.5,60,1,38,metal);B(sx+4,16,z+h,52,.8,30,0x6d7175);cyl(sx+30,7,z+h,2,24,metal,g);B(sx+29,7,z+h+22,2,2,16,metal);
   if(W>=180){const hx=W*.78-30;B(hx,8,z+h,60,1.2,48,mat(0x0b0b0b,{roughness:.1}));for(const[cx,cv]of[[15,20],[45,20],[15,43],[45,43]])cyl(hx+cx,cv,z+h+1,7,.6,mat(0x555555),g);
    B(hx+2,d,z+14,56,56,1,mat(0x151515,{roughness:.1,metalness:.4}));B(hx+10,d+1,z+66,40,2,3,metal)}
   cyl(W*.12,d*.45,z+h,8,18,mat(0xd8d2c4),g);add(new THREE.SphereGeometry(12,16,12),mat(0x4f7a3a),W*.12,z+h+28,d*.45,g)}}
 else if(u.type==='vanity'){B(0,0,z,W,h-5,d-2,mat(S0.cab,{roughness:.45}));B(W/2-.5,d-2,z+2,1,h-9,2.3,0x444444);B(-1,0,z+h-5,W+2,5,d,white);cyl(W/2,d*.55,z+h,19,11,white,g,14);cyl(W/2,d*.55,z+h+10,16,1.5,mat(0xcfd8dc),g);cyl(W/2,8,z+h,2,26,metal,g);B(W/2-1,8,z+h+24,2,2,18,metal);
  B(4,0,z+h+35,W-8,85,2.5,mat(0x222222));B(6,2,z+h+37,W-12,81,1,mat(0xbfd6de,{roughness:.05,metalness:.9}))}
 else if(u.type==='wc'){B(2,0,0,W-4,78,18,white);cyl(W/2,38,0,12,30,white,g,10);const s=cyl(W/2,40,28,18,12,white,g,14);s.scale.z=1.35;const lid=cyl(W/2,40,40,18.5,3,white,g);lid.scale.z=1.35;B(W/2-6,6,78,12,2,6,metal)}
 else if(u.type==='bath'){B(0,0,0,W,4,d,white);const glass=mat(0x9fd3e0,{transparent:true,opacity:.22,roughness:.05});B(0,d,4,W*.62,200,1.5,glass);B(0,d-.5,204,W*.62,2,2.5,metal);
  cyl(W/2,4,90,1.5,130,metal,g);B(W/2-1.5,4,216,3,3,32,metal);cyl(W/2,36,210,13,3,metal,g);cyl(W/2,d/2,4,6,.8,metal,g)}
 else B(0,0,z,W,h,d,mat(S0.cab))}
/* door swing / window glass, drawn from the room that declared it */
function joinery(o,S0){const r=D.rooms[o.room-1];if(!r)return;const g=frame(r,o.side,o.pos),B=(x,v,y,w,h,d,m)=>box(x,v,y,w,h,d,m,g),W=o.width,h=o.height,s=o.sill,fr=mat(o.id[0]==='D'?0xffffff:0x2a2a2c,{roughness:.4});
 B(-4,-9,s,4,h+4,12,fr);B(W,-9,s,4,h+4,12,fr);B(0,-9,s+h,W,4,12,fr);
 if(o.id[0]==='W'){B(0,-9,s-4,W,4,16,fr);B(W/2-2,-6,s,4,h,4,fr);B(0,-4,s,W,h,1,mat(0xa8d4f0,{transparent:true,opacity:.3,roughness:.02,metalness:.3}))}
 else{const e=hingeEnd(o),out=o.swing==='out',hinge=new THREE.Group();hinge.position.set(e?W:0,0,0);hinge.rotation.y=(e!==out?1:-1)*1.15;g.add(hinge);box(e?2-W:0,0,0,W-2,h-2,4,mat(0xc59a6d,{roughness:.55}),hinge);box(e?5-W:W-14,4,100,9,2.5,4,mat(0x999999,{metalness:.8,roughness:.3}),hinge)}}
/* loose furniture, for illustration only */
function decor(r,i){const c=(x,y,z,w,h,d,col)=>box(x,y,z,w,h,d,col);
 if(/שינה|ממ/.test(r.name)&&r.w>=200&&r.h>=220){const w=Math.min(160,r.w-100),x=r.x+(r.w-w)/2,y=r.y+r.h-208;c(x,y,0,w,28,205,0x7b5b43);c(x+3,y+3,28,w-6,20,196,0xf5f3ee);c(x+3,y+3,48,w-6,5,130,0xd2582f);c(x,y+199,0,w,95,8,0x3a3a3d);c(x+12,y+150,48,w/2-20,10,38,0xffffff);c(x+w/2+8,y+150,48,w/2-20,10,38,0xffffff)}
 if(/סלון/.test(r.name)&&r.w>=300&&r.h>=280){const x=r.x+40,y=r.y+r.h-115;c(x,y+55,0,190,85,30,0x55585e);c(x,y,8,190,35,58,0x6b6f76);c(x-18,y,0,18,62,85,0x55585e);c(x+190,y,0,18,62,85,0x55585e);c(x+6,y-8,.5,180,.6,-0,0x999999);
  c(x-10,y-95,.2,220,.8,90,0xe5ddd0);c(x+45,y-80,28,100,5,55,0x222222);c(x+50,y-75,0,4,28,4,0x222222);c(x+136,y-75,0,4,28,4,0x222222);
  const tx=r.x+r.w-130,ty=r.y+r.h-150;if(r.w>=420){c(tx,ty,72,90,5,90,0xb98a5e);c(tx+40,ty+40,0,10,72,10,0x222222);for(const[dx,dy]of[[-30,25],[80,25]]){c(tx+dx,ty+dy,42,40,5,40,0x222222);c(tx+dx+16,ty+dy+16,0,6,42,6,0x222222)}}}}
function rooms3(){if(!V.group)return;V.scene.remove(V.group);V.group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map&&o.material.map.dispose();o.material.dispose()}});V.group=new THREE.Group();V.scene.add(V.group);if(!D.rooms.length)return;
 const S0=STYLES[V.style],h=H()||270,walk=V.mode==='walk',[x0,y0,x1,y1]=bounds();
 box(x0-600,y0-600,-14,x1-x0+1200,2,y1-y0+1200,0xe9e6e1);
 D.rooms.forEach((r,i)=>{const wet=/רחצה|שירותים|מרפסת/.test(r.name),map=wet?canvasTex(tiles('#b9c4c6','#8d9698'),r.w/240,r.h/240):canvasTex(planks(FLOORS[S0.floor]),r.w/240,r.h/240);
  box(r.x-10,r.y-10,-12,r.w+20,10,r.h+20,0x8a8580);const fl=add(new THREE.PlaneGeometry(r.w,r.h),new THREE.MeshStandardMaterial({map,roughness:wet?.25:.6}),r.x+r.w/2,0,r.y+r.h/2);fl.rotation.x=-Math.PI/2;
  for(const side of Object.keys(S)){const L=line(r,side),t=5,c=side==='top'||side==='left'?L.c-t:L.c;
   const wm=wet?new THREE.MeshStandardMaterial({map:canvasTex(tiles('#e4e7e6','#b9bdbc'),L.len/160,roomH(r)/160),roughness:.3}):null;
   const seg=(s,len,z,hh)=>{if(len<=0||hh<=0)return;const m=()=>wm?wm.clone():mat(S0.wall);const P=(a,b,cc,m2)=>hz(side)?box(L.a+a,c,cc,b,m2,t,m()):box(c,L.a+a,cc,t,m2,b,m());P(s,len,z,hh);if(!walk&&z+hh>=h-1)hz(side)?box(L.a+s,c,h,len,1.5,t,0x222222):box(c,L.a+s,h,t,1.5,len,0x222222)};
   let at=0;for(const o of [...opensOn(i,side),...opensOn(i,side,(D.demolish||[]).map(x=>({...x,room:x.room+1})))].sort((a,b)=>a.pos-b.pos)){const s=Math.max(at,o.pos),e=Math.min(L.len,o.pos+o.width);if(e<=s)continue;seg(at,s-at,0,h);seg(s,e-s,0,o.sill);seg(s,e-s,o.sill+o.height,h-o.sill-o.height);at=e}
   seg(at,L.len-at,0,h)}
  if(walk){const ce=add(new THREE.PlaneGeometry(r.w,r.h),mat(0xffffff,{emissive:0x333333}),r.x+r.w/2,roomH(r),r.y+r.h/2);ce.rotation.x=Math.PI/2;ce.castShadow=false}
  decor(r,i)});
 D.openings.forEach(o=>joinery(o,S0));
 D.units.forEach(u=>{const r=D.rooms[u.room-1];if(r)unit(u,r,S0)});
 let lamps=0;for(const q of D.points){if(q.type==='light'){const r=D.rooms[roomAt(q)],z=r?roomH(r):h;if(walk){cyl(q.x,q.y,z-4,11,4,mat(0xfff2d0,{emissive:0xffd98a}));if(lamps++<6){const p=new THREE.PointLight(0xffe6bd,.35,600,2);p.position.set(q.x,z-20,q.y);V.group.add(p)}}}
  else if(q.type==='sock'||q.type==='sw'){const w=sideOf(q);if(w){const g=frame(D.rooms[w.i],w.side,w.along-D.rooms[w.i][hz(w.side)?'x':'y']);box(-4,0,q.z-4,8,8,1.5,mat(0xfafafa),g);box(-2,1.5,q.z-1,4,2,.4,mat(0x555555),g)}}
  else if(q.type==='build'){const m=new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(q.x2-q.x,q.y2-q.y),h,10),mat(0x7aa6d6));m.position.set((q.x+q.x2)/2,h/2,(q.y+q.y2)/2);m.rotation.y=-Math.atan2(q.y2-q.y,q.x2-q.x);m.castShadow=m.receiveShadow=true;V.group.add(m)}}
 const sun=V.sun,cx=(x0+x1)/2,cy=(y0+y1)/2,R=Math.max(x1-x0,y1-y0);sun.position.set(cx+R*.5,h+R*.9,cy+R*.35);sun.target.position.set(cx,0,cy);sun.target.updateMatrixWorld();
 Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:10,far:R*3+h});sun.shadow.camera.updateProjectionMatrix();sun.intensity=walk?.25:.75;V.amb.intensity=walk?.55:.7;view()}
function init3(){const c=$('v3');try{V.ren=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){c.replaceWith('תצוגת תלת־ממד אינה נתמכת במכשיר זה.');return}
 V.ren.outputEncoding=THREE.sRGBEncoding;V.ren.shadowMap.enabled=true;V.ren.shadowMap.type=THREE.PCFSoftShadowMap;V.scene=new THREE.Scene();V.scene.background=new THREE.Color(0xe9e6e1);V.cam=new THREE.PerspectiveCamera(40,1,5,40000);
 V.amb=new THREE.HemisphereLight(0xffffff,0xb7a99a,.7);V.sun=new THREE.DirectionalLight(0xfff3e0,.75);V.sun.castShadow=true;V.sun.shadow.mapSize.set(2048,2048);V.sun.shadow.bias=-.0006;V.sun.shadow.normalBias=2;V.scene.add(V.amb,V.sun,V.sun.target);V.group=new THREE.Group();V.scene.add(V.group);
 /* drag to turn, two fingers or wheel to zoom */
 const gap=()=>{const[a,b]=[...V.ptr.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
 c.onpointerdown=e=>{V.ptr.set(e.pointerId,[e.clientX,e.clientY]);c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=e=>V.ptr.delete(e.pointerId);
 c.onpointermove=e=>{const p=V.ptr.get(e.pointerId);if(!p)return;const before=V.ptr.size===2?gap():0,dx=e.clientX-p[0],dy=e.clientY-p[1];V.ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(before){zoomBy(before/Math.max(1,gap()));return}if(V.mode==='walk'){V.look+=dx*.006;V.pitch=Math.min(.7,Math.max(-.7,V.pitch+dy*.004))}else{V.ang-=dx*.01;V.tilt=Math.min(1.45,Math.max(.3,V.tilt+dy*.006))}view()};
 c.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY>0?1.1:.9)};addEventListener('resize',view)}
function zoomBy(k){V.zoom=Math.min(1.8,Math.max(.4,V.zoom*k));view()}
function view(){if(!V.ren||!D.rooms.length)return;const c=V.ren.domElement,w=c.clientWidth,h=c.clientHeight;if(!w)return;V.ren.setPixelRatio(Math.min(2,devicePixelRatio||1));V.ren.setSize(w,h,false);const cam=V.cam;cam.aspect=w/h;
 if(V.mode==='walk'){const r=D.rooms[V.room]||D.rooms[0];cam.fov=Math.min(95,70*V.zoom+10);const x=r.x+r.w/2-Math.sin(V.look)*r.w*.38,z=r.y+r.h/2+Math.cos(V.look)*r.h*.38;cam.position.set(x,155,z);cam.lookAt(x+Math.sin(V.look)*100,155+Math.tan(V.pitch)*100,z-Math.cos(V.look)*100)}
 else{cam.fov=38;const[x0,y0,x1,y1]=bounds(),mx=(x0+x1)/2,my=(y0+y1)/2,d=(Math.hypot(x1-x0,y1-y0)*1.35/Math.min(1,cam.aspect*1.05)+250)*V.zoom,t=V.mode==='top'?1.5705:V.tilt,a=V.mode==='top'?0:V.ang;
  cam.position.set(mx+d*Math.cos(t)*Math.sin(a),d*Math.sin(t),my+d*Math.cos(t)*Math.cos(a));cam.lookAt(mx,0,my)}
 cam.updateProjectionMatrix();V.ren.render(V.scene,cam)}
function controls3(){$('ctl').innerHTML=`<div class="chips">${[['house','בית בובות'],['top','מבט על'],['walk','סיור בפנים']].map(([v,t])=>`<button data-mode="${v}" class="${V.mode===v?'on':''}">${t}</button>`).join('')}</div>`
 +(V.mode==='walk'?`<div class="chips">${D.rooms.map((r,i)=>`<button data-go="${i}" class="${V.room===i?'on':''}">${esc(r.name)}</button>`).join('')}</div>`:'')
 +`<div class="chips"><span>גוון ארונות:</span>${Object.entries(STYLES).map(([k,s])=>`<button data-style="${k}" class="${V.style===k?'on':''}">${s.name}</button>`).join('')}</div><div class="chips"><button data-zoom=".85">＋</button><button data-zoom="1.18">－</button><button data-shot="1">שמירת תמונה</button></div>`}
document.addEventListener('click',e=>{const d=e.target.dataset||{};if(d.mode){V.mode=d.mode;V.zoom=1;controls3();rooms3()}else if(d.go!==undefined){V.room=+d.go;V.look=0;controls3();view()}else if(d.style){V.style=d.style;controls3();rooms3()}else if(d.zoom)zoomBy(+d.zoom);
 else if(d.shot){view();const a=document.createElement('a');a.href=V.ren.domElement.toDataURL('image/png');a.download='hedvacad-3d.png';a.click()}});
/* two still images for the printed set */
function shots3(){if(!V.ren)return[];const keep={mode:V.mode,ang:V.ang,tilt:V.tilt,zoom:V.zoom};const out=[];V.zoom=1;V.mode='house';rooms3();for(const[a,t]of[[.6,.95],[-2.3,.8]]){V.ang=a;V.tilt=t;view();out.push(V.ren.domElement.toDataURL('image/jpeg',.9))}Object.assign(V,keep);rooms3();return out}
