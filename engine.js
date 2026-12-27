'use strict';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S={top:'עליון',bottom:'תחתון',left:'שמאל',right:'ימין'};
const PT={build:'קיר חדש',sock:'שקע',sw:'מפסק',com:'תקשורת',light:'תאורה',cold:'מים קרים',hot:'מים חמים',drain:'ניקוז'};
const UT={base:'ארון תחתון',upper:'ארון עליון',tall:'ארון גבוה',appl:'מכשיר',vanity:'ארון כיור',bath:'אמבטיה / מקלחון',wc:'אסלה'};
let D={rooms:[],openings:[],points:[],units:[],meta:{}};
const num=v=>typeof v==='number'&&Number.isFinite(v),hz=s=>s==='top'||s==='bottom';
const H=()=>+D.meta.ceil||0,roomH=r=>num(r.ceil)&&r.ceil>0?r.ceil:H();
/* wall line of a room side: fixed coordinate and start */
function line(r,side){return hz(side)?{c:side==='top'?r.y:r.y+r.h,a:r.x,len:r.w}:{c:side==='left'?r.x:r.x+r.w,a:r.y,len:r.h}}
/* openings on a wall, including those declared by the neighbouring room */
function opensOn(i,side){const L=line(D.rooms[i],side),out=[];for(const o of D.openings){const r=D.rooms[o.room-1];if(!r||hz(o.side)!==hz(side)||!num(o.pos)||!num(o.width))continue;
 const M=line(r,o.side);if(o.room-1!==i&&(o.side===side||Math.abs(M.c-L.c)>30))continue;if(o.room-1===i&&o.side!==side)continue;
 const s=M.a+o.pos-L.a;if(s<L.len&&s+o.width>0)out.push({...o,pos:s})}return out}
/* ---------- drawings ---------- */
function bounds(){const xs=D.rooms.flatMap(r=>[r.x,r.x+r.w]),ys=D.rooms.flatMap(r=>[r.y,r.y+r.h]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
function plan({pts=[],ceil=false,cuts=false}={}){const[x0,y0,x1,y1]=bounds(),a=x0-90,b=y0-90,W=x1-x0+180,Hh=y1-y0+180,f=Math.max(W,Hh)/62;
 const T=(x,y,s,c='#111')=>`<text x="${x}" y="${y}" font-size="${f}" fill="${c}" text-anchor="middle">${esc(s)}</text>`;
 const box=(r,st)=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#fff" ${st}/>`;
 let g=D.rooms.map(r=>box(r,'stroke="#333" stroke-width="28"')).join('')+D.rooms.map(r=>box(r,'')).join('');
 D.rooms.forEach((r,i)=>{g+=T(r.x+r.w/2,r.y+r.h/2,(i+1)+'. '+r.name)+T(r.x+r.w/2,r.y+f*1.6,r.w)+T(r.x+f*1.8,r.y+r.h*.92,r.h);
  if(ceil)g+=T(r.x+r.w/2,r.y+r.h/2+f*1.5,'H='+roomH(r),'#1456a0')+(roomH(r)<H()?`<rect x="${r.x+8}" y="${r.y+8}" width="${r.w-16}" height="${r.h-16}" fill="none" stroke="#1456a0" stroke-width="4" stroke-dasharray="16 10"/>`:'')});
 for(const o of D.openings){const r=D.rooms[o.room-1];if(!r)continue;const L=line(r,o.side),s=L.a+o.pos,e=s+o.width;
  g+=`<path d="${hz(o.side)?`M${s} ${L.c}H${e}`:`M${L.c} ${s}V${e}`}" stroke="#fff" stroke-width="30"/><path d="${hz(o.side)?`M${s} ${L.c}H${e}`:`M${L.c} ${s}V${e}`}" stroke="#b83a10" stroke-width="5"/>`+T(hz(o.side)?(s+e)/2:L.c+f*1.6,hz(o.side)?L.c-18:(s+e)/2,o.id,'#b83a10')}
 for(const q of pts){if(q.type==='build'){g+=`<path d="M${q.x} ${q.y}L${q.x2} ${q.y2}" stroke="#1456a0" stroke-width="12"/>`+T((q.x+q.x2)/2,(q.y+q.y2)/2-14,q.id||'קיר חדש','#1456a0')}
  else g+=`<circle cx="${q.x}" cy="${q.y}" r="11" fill="#fff" stroke="#b83a10" stroke-width="5"/>`+T(q.x,q.y-18,q.id||PT[q.type],'#b83a10')}
 if(cuts){const cx=+D.meta.cx,cy=+D.meta.cy;g+=`<g stroke="#1456a0" stroke-width="3" stroke-dasharray="30 10 6 10"><path d="M${cx} ${y0-50}V${y1+50}"/><path d="M${x0-50} ${cy}H${x1+50}"/></g>`+T(cx,y0-60,'א׳','#1456a0')+T(x0-70,cy,'ב׳','#1456a0')}
 return`<svg viewBox="${a} ${b} ${W} ${Hh}" direction="rtl">${g}</svg>`}
const tbl=(h,rows)=>'<div class="x"><table>'+[h,...rows].map(r=>'<tr>'+r.map(c=>'<td>'+esc(c===''||c==null?'חסר':c)+'</td>').join('')+'</tr>').join('')+'</table></div>';
/* section along a line: axis 'x' means the cut is at constant X */
function section(axis,c){const v=axis==='x',cut=D.rooms.map((r,i)=>({r,i})).filter(({r})=>v?c>r.x&&c<r.x+r.w:c>r.y&&c<r.y+r.h).sort((a,b)=>v?a.r.y-b.r.y:a.r.x-b.r.x);
 if(!cut.length)return'<p>קו החתך אינו עובר בחדר. יש לשנות את מיקומו.</p>';
 const start=v?cut[0].r.y:cut[0].r.x,end=Math.max(...cut.map(({r})=>v?r.y+r.h:r.x+r.w)),h=H();let g='';
 for(const{r,i}of cut){const s=(v?r.y:r.x)-start,l=v?r.h:r.w,rh=roomH(r);
  g+=`<rect x="${s}" y="0" width="${l}" height="${h}" fill="#fff" stroke="#111" stroke-width="8"/>`;
  if(rh<h)g+=`<rect x="${s}" y="0" width="${l}" height="${h-rh}" fill="#ddd" stroke="#111" stroke-width="3"/>`;
  g+=`<text x="${s+l/2}" y="${h/2}" font-size="22" text-anchor="middle">${esc(r.name)} H=${rh}</text><text x="${s+l/2}" y="${h+40}" font-size="22" text-anchor="middle">${l}</text>`;
  for(const side of v?['top','bottom']:['left','right']){const L=line(r,side),along=(v?c-r.x:c-r.y);for(const o of opensOn(i,side))if(along>o.pos&&along<o.pos+o.width&&num(o.height)&&num(o.sill)){const px=L.c-start;
   g+=`<rect x="${px-9}" y="${h-o.sill-o.height}" width="18" height="${o.height}" fill="#fff" stroke="#b83a10" stroke-width="4"/>`}}}
 for(const{r,i}of cut)for(const u of D.units){if(u.room-1!==i||![u.pos,u.width,u.depth,u.z,u.height].every(num))continue;const L=line(r,u.side),far=u.side==='bottom'||u.side==='right',p=hz(u.side)?L.a+u.pos:(far?L.c-u.depth:L.c),q=hz(u.side)?(far?L.c-u.depth:L.c):L.a+u.pos,dx=hz(u.side)?u.width:u.depth,dy=hz(u.side)?u.depth:u.width;
  if(v?c>p&&c<p+dx:c>q&&c<q+dy)g+=`<rect x="${(v?q:p)-start}" y="${h-u.z-u.height}" width="${v?dy:dx}" height="${u.height}" fill="#e8d9c8" stroke="#111" stroke-width="3"/>`}
 g+=`<rect x="-10" y="${h}" width="${end-start+20}" height="14" fill="#555"/><text x="-45" y="${h/2}" font-size="22" text-anchor="middle">${h}</text>`;
 return`<svg viewBox="-80 -20 ${end-start+110} ${h+80}" direction="rtl">${g}</svg>`}
/* elevation seen from inside the room; bottom and left walls are mirrored */
function elevation(i,side){const keys=[],r=D.rooms[i],L=line(r,side),h=roomH(r),mir=side==='bottom'||side==='left',X=(p,w=0)=>mir?L.len-p-w:p;let g=`<rect width="${L.len}" height="${h}" fill="#fff" stroke="#111" stroke-width="5"/>`;
 const R=(x,y,w,hh,c,t)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="none" stroke="${c}" stroke-width="3"/><text x="${x+w/2}" y="${y+22}" font-size="16" fill="${c}" text-anchor="middle">${esc(t)}</text>`;
 for(const o of opensOn(i,side))if(num(o.height)&&num(o.sill))g+=R(X(o.pos,o.width),h-o.sill-o.height,o.width,o.height,'#b83a10',o.id);
 for(const u of D.units)if(u.room-1===i&&u.side===side&&[u.pos,u.width,u.z,u.height].every(num))g+=R(X(u.pos,u.width),h-u.z-u.height,u.width,u.height,'#111',UT[u.type]+' '+u.width+'×'+u.height);
 let n=0;
 for(const q of D.points)if(q.type!=='build'&&num(q.x)&&num(q.y)&&num(q.z)){const across=hz(side)?q.y:q.x,along=(hz(side)?q.x:q.y)-L.a;
  if(Math.abs(across-L.c)<=25&&along>=0&&along<=L.len){n++;g+=`<circle cx="${X(along)}" cy="${h-q.z}" r="10" fill="#b83a10"/><text x="${X(along)}" y="${h-q.z+5}" font-size="14" fill="#fff" text-anchor="middle">${n}</text>`;keys.push(n+'. '+(q.id||'')+' '+PT[q.type]+', גובה '+q.z)}}
 return`<div><h3>קיר ${S[side]} (${L.len}×${h})</h3><svg viewBox="-5 -5 ${L.len+10} ${h+10}" direction="rtl">${g}</svg><p>${esc(keys.join(' · '))}</p></div>`}
function problems(){const p=[];if(!D.rooms.length)p.push('אין חדרים');if(!(H()>150))p.push('חסר גובה תקרה');
 D.rooms.forEach((r,i)=>{if(![r.x,r.y,r.w,r.h].every(num)||r.w<=0||r.h<=0)p.push('חדר '+(i+1)+': מידות לא תקינות')});
 D.openings.forEach(o=>{const r=D.rooms[o.room-1];if(!r||![o.pos,o.width,o.height,o.sill].every(num))p.push('פתח '+o.id+': נתון חסר');else if(o.pos<0||o.pos+o.width>line(r,o.side).len||o.sill+o.height>H())p.push('פתח '+o.id+': חורג מהקיר')});
 D.units.forEach((u,n)=>{const r=D.rooms[u.room-1];if(!r||![u.pos,u.width,u.depth,u.z,u.height].every(num))p.push('ריהוט '+(n+1)+': נתון חסר');else if(u.pos<0||u.pos+u.width>line(r,u.side).len||u.z+u.height>roomH(r))p.push('ריהוט '+(n+1)+': חורג מהקיר')});
 D.points.forEach((q,n)=>{if(![q.x,q.y].every(num)||(q.type==='build'&&![q.x2,q.y2].every(num)))p.push('פריט '+(n+1)+' בטבלה 3: חסר מיקום')});
 if(D.meta.cx===''||D.meta.cx==null||D.meta.cy===''||D.meta.cy==null)p.push('חסר מיקום לחתכים');return p}
function makeSheets(){
 const date=new Date().toLocaleDateString('he-IL');
 const sheet=(n,t,body)=>`<div class="sheet"><b>${esc(D.meta.proj||'פרויקט')} | ${n} ${t} | ${date} | ס״מ, לא בקנה מידה</b>${body}<div class="stamp">לתיאום ולתמחור בלבד, לא לביצוע. הוכן לפי מידות ובקשות שמסר הלקוח, ללא מדידה בשטח. לפני ביצוע נדרשים אימות מידות ובדיקת אנשי מקצוע מוסמכים. מיקומי שקעים, תאורה, מים וריהוט הם הצעה אוטומטית ולאישור.</div></div>`;
 const pts=ts=>D.points.filter(q=>ts.includes(q.type));
 const list=l=>l.length?tbl(['קוד','סוג','X','Y','גובה'],l.map(q=>[q.id||'—',PT[q.type],q.x,q.y,q.z])):'<p>לא הוגדרו נקודות.</p>';
 const b=pts(['build']),e=pts(['sock','sw','com','light']),w=pts(['cold','hot','drain']);
 let out=sheet('01','תוכנית בנייה',plan({pts:b,cuts:true})+(b.length?'':'<p>לא הוגדרו קירות חדשים.</p>'))
 +sheet('02','חשמל ותאורה',plan({pts:e})+list(e))+sheet('03','אינסטלציה',plan({pts:w})+list(w))
 +sheet('04','תקרות',plan({pts:pts(['light']),ceil:true}))
 +sheet('05','חתך א׳',section('x',+D.meta.cx))+sheet('06','חתך ב׳',section('y',+D.meta.cy));
 for(const[n,id,t]of[['07','bath','פריסת אמבטיה'],['08','kit','פריסת מטבח']]){const i=D.meta[id];if(i==null)continue;out+=sheet(n,t+' – '+esc(D.rooms[i].name),`<div class="walls">${Object.keys(S).map(s=>elevation(i,s)).join('')}</div>`)}
 $('out').innerHTML=out;
}
/* ---------- 3D ---------- */
let scene,cam,ren,group,ang=.7,tilt=.9,drag=null;
function init3(){try{ren=new THREE.WebGLRenderer({canvas:$('v3'),antialias:true,alpha:true})}catch(e){$('v3').replaceWith('תצוגת תלת־ממד אינה נתמכת במכשיר זה.');return}
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(40,1,10,100000);scene.add(new THREE.AmbientLight(0xffffff,.65));const l=new THREE.DirectionalLight(0xffffff,.5);l.position.set(500,1000,300);scene.add(l);group=new THREE.Group();scene.add(group);
 const c=$('v3');c.onpointerdown=e=>{drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>drag=null;
 c.onpointermove=e=>{if(!drag)return;ang-=(e.clientX-drag[0])*.01;tilt=Math.min(1.45,Math.max(.25,tilt+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];view()};addEventListener('resize',view)}
function box3(x,y,z,w,h,d,color){if(w<=0||h<=0||d<=0)return;const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color}));m.position.set(x+w/2,z+h/2,y+d/2);group.add(m)}
function rooms3(){if(!group)return;group.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});group.clear();const h=H()||270;
 D.rooms.forEach((r,i)=>{if(![r.x,r.y,r.w,r.h].every(num)||r.w<=0||r.h<=0)return;box3(r.x,r.y,-5,r.w,5,r.h,/רחצה|אמבט|שירות/.test(r.name)?0x9fc3d1:0xd9c7a8);
  for(const side of Object.keys(S)){const L=line(r,side),t=6,c=side==='top'||side==='left'?L.c-t:L.c;
   const seg=(s,len,z,hh)=>hz(side)?box3(L.a+s,c,z,len,hh,t,0xf4f1ea):box3(c,L.a+s,z,t,hh,len,0xe6e2d8);let at=0;
   for(const o of opensOn(i,side).sort((a,b)=>a.pos-b.pos)){const s=Math.max(at,o.pos),e=Math.min(L.len,o.pos+o.width);if(e<=s)continue;seg(at,s-at,0,h);const sill=+o.sill||0,top=sill+(+o.height||210);seg(s,e-s,0,sill);seg(s,e-s,top,h-top);at=e}
   seg(at,L.len-at,0,h)}});
 for(const u of D.units){const r=D.rooms[u.room-1];if(!r||![u.pos,u.width,u.depth,u.z,u.height].every(num))continue;const L=line(r,u.side),c=u.side==='bottom'||u.side==='right'?L.c-u.depth:L.c;
  hz(u.side)?box3(L.a+u.pos,c,u.z,u.width,u.height,u.depth,0x9c6b45):box3(c,L.a+u.pos,u.z,u.depth,u.height,u.width,0x9c6b45)}
 for(const q of D.points)if(q.type==='build'&&[q.x,q.y,q.x2,q.y2].every(num)){const len=Math.hypot(q.x2-q.x,q.y2-q.y);if(!len)continue;const m=new THREE.Mesh(new THREE.BoxGeometry(len,h,10),new THREE.MeshLambertMaterial({color:0x5b8cc4}));m.position.set((q.x+q.x2)/2,h/2,(q.y+q.y2)/2);m.rotation.y=-Math.atan2(q.y2-q.y,q.x2-q.x);group.add(m)}
 view()}
function view(){if(!ren||!D.rooms.length){ren&&ren.clear();return}const c=$('v3'),w=c.clientWidth,h=c.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
 const[x0,y0,x1,y1]=bounds(),mx=(x0+x1)/2,my=(y0+y1)/2,d=Math.max(x1-x0,y1-y0)*1.6/Math.min(1,cam.aspect*1.1)+300;
 cam.position.set(mx+d*Math.cos(tilt)*Math.sin(ang),d*Math.sin(tilt),my+d*Math.cos(tilt)*Math.cos(ang));cam.lookAt(mx,0,my);ren.render(scene,cam)}