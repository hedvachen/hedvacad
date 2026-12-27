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
function opensOn(i,side,list=D.openings){const L=line(D.rooms[i],side),out=[];for(const o of list){const r=D.rooms[o.room-1];if(!r||hz(o.side)!==hz(side)||!num(o.pos)||!num(o.width))continue;
 const M=line(r,o.side);if(o.room-1!==i&&(o.side===side||Math.abs(M.c-L.c)>30))continue;if(o.room-1===i&&o.side!==side)continue;
 const s=M.a+o.pos-L.a;if(s<L.len&&s+o.width>0)out.push({...o,pos:s})}return out}
/* ---------- walls ---------- */
const isSafe=r=>/ממ/.test(r.name);
const OPP={top:'bottom',bottom:'top',left:'right',right:'left'},OUT={top:-1,left:-1,bottom:1,right:1};
const MAT={ext:'קיר חיצוני (בלוק)',blk:'קיר פנימי בלוקים',gyp:'קיר גבס',conc:'בטון מזוין (ממ״ד)',newblk:'בנייה חדשה – בלוק',newgyp:'בנייה חדשה – גבס',dem:'להריסה'};
/* the room on the other side of a wall at a given coordinate */
function neighbor(i,side,at){const r=D.rooms[i],c=line(r,side).c;return D.rooms.findIndex((o,j)=>{if(j===i)return false;const M=line(o,OPP[side]),g=(M.c-c)*OUT[side];return g>=0&&g<=40&&at>M.a&&at<M.a+M.len})}
function wallAt(i,side,at){const r=D.rooms[i],j=neighbor(i,side,at),safe=isSafe(r)||(j>=0&&isSafe(D.rooms[j]));
 if(j>=0){const t=Math.round(Math.abs(line(D.rooms[j],OPP[side]).c-line(r,side).c))||+D.meta.tin;return{t,m:safe?'conc':D.meta.mat,j}}
 return{t:safe?30:+D.meta.tex,m:safe?'conc':'ext',j:-1}}
function segments(i,side){const L=line(D.rooms[i],side),cut=new Set([L.a,L.a+L.len]);D.rooms.forEach((o,j)=>{if(j===i)return;const M=line(o,OPP[side]);for(const v of[M.a,M.a+M.len])if(v>L.a&&v<L.a+L.len)cut.add(v)});
 const m=[...cut].sort((a,b)=>a-b);return m.slice(1).map((b,k)=>({a:m[k],b,...wallAt(i,side,(m[k]+b)/2)}))}
/* rectangle of a wall strip along [a,b] of a room side, t thick, outside the room */
function strip(i,side,a,b,t){const c=line(D.rooms[i],side).c,o=OUT[side]<0?c-t:c;return hz(side)?[a,o,b-a,t]:[o,a,t,b-a]}
const rect=(q,fill,extra='')=>`<rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" fill="${fill}" ${extra}/>`;
function outer(){let[x0,y0,x1,y1]=bounds();D.rooms.forEach((r,i)=>{for(const side of Object.keys(S))for(const s of segments(i,side))if(s.j<0){const c=line(r,side).c+OUT[side]*s.t;if(side==='left')x0=Math.min(x0,c);if(side==='right')x1=Math.max(x1,c);if(side==='top')y0=Math.min(y0,c);if(side==='bottom')y1=Math.max(y1,c)}});return[x0,y0,x1,y1]}
const pats=f=>{const p=(id,bg,body)=>`<pattern id="p-${id}" patternUnits="userSpaceOnUse" width="${f*.6}" height="${f*.6}"><rect width="${f*.6}" height="${f*.6}" fill="${bg}"/>${body}</pattern>`,d=c=>`<path d="M0 ${f*.6}L${f*.6} 0" stroke="${c}" stroke-width="${f*.09}"/>`,dot=c=>`<circle cx="${f*.3}" cy="${f*.3}" r="${f*.1}" fill="${c}"/>`;
 return'<defs>'+p('ext','#d5d5d5',d('#222')+`<path d="M0 0L${f*.6} ${f*.6}" stroke="#222" stroke-width="${f*.05}"/>`)+p('blk','#fff',d('#222'))+p('gyp','#fff',dot('#333'))+p('conc','#333','')+p('newblk','#fbdcd3',d(RED))+p('newgyp','#fbdcd3',dot(RED))+p('dem','#ffd400','')+p('demfloor','#fff6b0',d('#d9a900'))+'</defs>'};
const swatch=m=>`<svg viewBox="0 0 48 20" class="sw">${pats(14)}<rect x="1" y="1" width="46" height="18" fill="url(#p-${m})" stroke="#111"/></svg>`;
/* ---------- drawings ---------- */
function bounds(){const xs=D.rooms.flatMap(r=>[r.x,r.x+r.w]),ys=D.rooms.flatMap(r=>[r.y,r.y+r.h]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
const RED='#c8371a',BLUE='#1456a0';
const txt=(x,y,s,f,c='#111',rot=false,w=400)=>`<text x="${x}" y="${y}" font-size="${f}" fill="${c}" font-weight="${w}" text-anchor="middle" stroke="#fff" stroke-width="${f*.28}" paint-order="stroke" direction="${/^[A-Z+±\-0-9]/.test(s)?'ltr':'rtl'}" ${rot?`transform="rotate(-90 ${x} ${y})"`:''}>${esc(s)}</text>`;
/* a chain of dimensions: horizontal (axis x) or vertical; at = position of the line; marks = coordinates along it */
function chain(axis,at,marks,f,c='#b00000'){const h=axis==='x',m=[...new Set(marks.map(v=>Math.round(v)))].sort((a,b)=>a-b);if(m.length<2)return'';
 const P=(u,v)=>h?`${u} ${v}`:`${v} ${u}`,k=f*.35;let g=`<path d="M${P(m[0],at)}L${P(m[m.length-1],at)}`+m.map(u=>`M${P(u-k,at+k)}L${P(u+k,at-k)}M${P(u,at-k*1.4)}L${P(u,at+k*1.4)}`).join('')+`" stroke="${c}" stroke-width="${f*.07}" fill="none"/>`;
 let low=false;for(let i=1;i<m.length;i++){const d=m[i]-m[i-1],mid=(m[i]+m[i-1])/2,small=d<String(d).length*f*.75;low=small&&!low;const off=low?f*1.05:-f*.3;
  g+=h?txt(mid,at+off,d,f,c):txt(at+off,mid,d,f,c,true)}return g}
function sideOf(q){for(let i=0;i<D.rooms.length;i++){const r=D.rooms[i];for(const side of Object.keys(S)){const L=line(r,side),across=hz(side)?q.y:q.x,along=hz(side)?q.x:q.y;
 if(Math.abs(across-L.c)<=2&&along>=L.a-1&&along<=L.a+L.len+1)return{i,side,along}}}return null}
const roomAt=q=>D.rooms.findIndex(r=>q.x>=r.x&&q.x<=r.x+r.w&&q.y>=r.y&&q.y<=r.y+r.h);
const SYM={sock:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s}" fill="#fff" stroke="${RED}" stroke-width="${s*.3}"/><path d="M${x-s*.45} ${y-s*.5}v${s}M${x+s*.45} ${y-s*.5}v${s}" stroke="${RED}" stroke-width="${s*.3}"/>`,
 sw:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s*.6}" fill="${RED}"/><path d="M${x} ${y}l${s*1.1} ${-s*1.1}h${s*.6}" stroke="${RED}" stroke-width="${s*.28}" fill="none"/>`,
 light:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s}" fill="#fff" stroke="${RED}" stroke-width="${s*.28}"/><path d="M${x-s*.7} ${y-s*.7}l${s*1.4} ${s*1.4}M${x+s*.7} ${y-s*.7}l${-s*1.4} ${s*1.4}" stroke="${RED}" stroke-width="${s*.28}"/>`,
 cold:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s*.8}" fill="${BLUE}"/>`,hot:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s*.8}" fill="${RED}"/>`,
 drain:(x,y,s)=>`<rect x="${x-s*.8}" y="${y-s*.8}" width="${s*1.6}" height="${s*1.6}" fill="#fff" stroke="#111" stroke-width="${s*.3}"/>`,com:(x,y,s)=>`<path d="M${x} ${y-s}l${s} ${s*1.8}h${-s*2}z" fill="#fff" stroke="${RED}" stroke-width="${s*.3}"/>`};
const WATER=['cold','hot','drain'];
function fixtures(pts){const out=[];for(const q of pts){if(!WATER.includes(q.type))continue;const w=sideOf(q);if(!w)continue;let g=out.find(g=>g.w.i===w.i&&g.w.side===w.side&&Math.abs(g.w.along-w.along)<=30);if(!g)out.push(g={w,l:[]});g.l.push(q)}
 for(const g of out){const d=g.l.find(q=>q.type==='drain')||g.l[0];g.along=sideOf(d).along;g.x=d.x;g.y=d.y}return out}
/* true paper scale: the smallest of 1:50, 1:75, 1:100... that fits */
const fit=(w,h,mw,mh)=>[50,75,100,150,200].find(s=>w*10/s<=mw&&h*10/s<=mh)||Math.ceil(Math.max(w*10/mw,h*10/mh));
const svgAt=(sc,vb,body,cls='')=>`<svg class="dr ${cls}" viewBox="${vb.join(' ')}" style="--w:${(vb[2]*10/sc).toFixed(1)}mm;--h:${(vb[3]*10/sc).toFixed(1)}mm" direction="rtl">${body}</svg>`;
const uk=o=>'UK '+o.sill+' / OK '+(o.sill+o.height);
/* opening codes: aluminium pentagon, door circle */
const code=o=>(o.id[0]==='W'?'AL':'D')+o.id.slice(1);
function tag(x,y,o,f,lines=true){const R=f*1.25,al=o.id[0]==='W',p=al?`<path d="M${x} ${y-R}L${x+R*1.05} ${y-R*.25}L${x+R*.65} ${y+R*.85}H${x-R*.65}L${x-R*1.05} ${y-R*.25}Z" fill="#fff" stroke="#111" stroke-width="${f*.1}"/>`:`<circle cx="${x}" cy="${y}" r="${R}" fill="#fff" stroke="#111" stroke-width="${f*.1}"/>`;
 return p+txt(x,y+f*.33,code(o),f*.9,'#111',false,700)+(lines?txt(x,y+R+f*.9,o.width+'/'+o.height,f*.85,RED,false,700)+txt(x,y+R+f*1.9,uk(o),f*.8,RED):'')}
/* hinge at the jamb nearer a corner, so the leaf opens against the side wall, unless the client chose otherwise */
function hingeEnd(o){if(o.hinge==='start')return false;if(o.hinge==='end')return true;const len=line(D.rooms[o.room-1],o.side).len;return len-o.pos-o.width<o.pos}
/* dashed triangle on a door front; its apex is on the hinge side */
const swingMark=(x,y,y1,w,right)=>{const a=right?x+5:x+w-5,b=right?x+w-5:x+5;return`M${a} ${y}L${b} ${(y+y1)/2}L${a} ${y1}`};
/* strip-out works the client marked: per room, and existing openings to remove */
const STRIP={floor:'ריצוף ופנלים',tiles:'חיפוי קרמיקה',san:'כלים סניטריים',kit:'מטבח קיים'};
const stripOf=i=>Object.keys(STRIP).filter(k=>(D.strip||[])[i]?.[k]);
const opsOut=()=>D.openings.filter(o=>o.remove);
const hasDemo=()=>!!((D.demolish||[]).length||opsOut().length||D.rooms.some((r,i)=>stripOf(i).length));
/* mode: exist | walls | demolish | floor | points | ceil | preview */
function plan({pts=[],mode='walls',cuts=false}={}){const[x0,y0,x1,y1]=outer();
 let sc=50,f,M,W,Hh;for(sc of[50,75,100,150,200]){f=sc*.24;M=f*9;W=x1-x0+M*2+f*38;Hh=y1-y0+M*2;if(W*10/sc<=316&&Hh*10/sc<=262)break}
 let g=pats(f),tags='';
 /* walls, then room interiors on top */
 D.rooms.forEach((r,i)=>{for(const side of Object.keys(S)){const L=line(r,side);for(const s of segments(i,side)){const e=s.j<0?s.t:0,a=s.a===L.a?s.a-e:s.a,b=s.b===L.a+L.len?s.b+e:s.b;g+=rect(strip(i,side,a,b,s.t),`url(#p-${s.m})`,`stroke="#111" stroke-width="${f*.14}"`)}}});
 g+=D.rooms.map(r=>rect([r.x,r.y,r.w,r.h],'#fff',`stroke="#111" stroke-width="${f*.1}"`)).join('');
 const demo=mode==='exist'?[]:D.demolish||[];
 if(mode==='demolish')D.rooms.forEach((r,i)=>{if(stripOf(i).includes('floor'))g+=rect([r.x,r.y,r.w,r.h],'url(#p-demfloor)',`stroke="#111" stroke-width="${f*.1}"`)});
 for(const d of demo){const r=D.rooms[d.room];if(!r)continue;const L=line(r,d.side),a=L.a+d.from,b=a+d.len,t=wallAt(d.room,d.side,(a+b)/2).t,into=-OUT[d.side];
  if(mode==='demolish'){g+=rect(strip(d.room,d.side,a,b,t),'url(#p-dem)',`stroke="#111" stroke-width="${f*.14}" stroke-dasharray="${f*.5} ${f*.3}"`)+chain(hz(d.side)?'x':'y',L.c+into*f*4.4,[L.a,a,b,L.a+L.len],f,'#8a6d00')}
  else g+=rect(strip(d.room,d.side,a,b,t),'#fff')}
 /* openings */
 for(const o of D.openings){const r=D.rooms[o.room-1];if(!r)continue;const L=line(r,o.side),s=L.a+o.pos,h=hz(o.side),into=-OUT[o.side],t=wallAt(o.room-1,o.side,s+o.width/2).t;
  const P=(u,v)=>h?`${u} ${L.c+v*into}`:`${L.c+v*into} ${u}`,ln=(d,w=.1)=>`<path d="${d}" stroke="#111" stroke-width="${f*w}" fill="none"/>`;
  const rm=mode==='demolish'&&o.remove,Y='#b38f00';
  g+=rect(strip(o.room-1,o.side,s,s+o.width,t),rm?'#ffd400':'#fff')+ln(`M${P(s,0)}L${P(s,-t)}M${P(s+o.width,0)}L${P(s+o.width,-t)}`,.14);
  if(o.id[0]==='W')g+=ln(`M${P(s,0)}L${P(s+o.width,0)}M${P(s,-t/2)}L${P(s+o.width,-t/2)}M${P(s,-t)}L${P(s+o.width,-t)}`);
  else{const e=hingeEnd(o),hu=e?s+o.width:s,fu=e?s:s+o.width,sw=o.swing==='out'?-1:1,v0=sw>0?0:-t,W=o.width;let arc='';
   for(let k=0;k<=16;k++){const a=k*Math.PI/32;arc+=(k?'L':'M')+P(+(hu+(fu-hu)*Math.sin(a)).toFixed(1),+(v0+sw*W*Math.cos(a)).toFixed(1))}
   g+=`<path d="M${P(hu,v0)}L${P(hu,v0+sw*W)}" stroke="${rm?Y:'#111'}" stroke-width="${f*.28}" fill="none"/><path d="${arc}" stroke="${rm?Y:'#777'}" stroke-width="${f*(rm?.2:.1)}" fill="none" stroke-dasharray="${f*.5} ${f*.3}"/>`}
  if(mode==='walls'||mode==='demolish'||mode==='exist'){const mid=s+o.width/2,v=f*(h?(into>0?3.6:5.6):r.w<260?4.1:6.4)*into;tags+=h?tag(mid,L.c+v,o,f):tag(L.c+v,mid-f,o,f)}}
 if(['exist','walls','floor','points','preview','furn','ac'].includes(mode))for(const u of D.units)g+=unitPlan(u,f,mode==='walls'&&!['wc','vanity','bath'].includes(u.type));
 if(mode==='furn'||mode==='exist')for(const it of furniture())g+=furnDraw(it,f,mode==='furn');
 if(mode==='ac')for(const a of acUnits()){const[x,y,w,h]=a.q;g+=rect(a.q,'#dbe9f7',`stroke="${BLUE}" stroke-width="${f*.18}"`)+txt(x+w/2,y+h/2+f*.3,'מזגן',f*.75,BLUE,h>w)}
 /* thickness of every partition */
 D.rooms.forEach((r,i)=>{for(const side of Object.keys(S))for(const q of segments(i,side))if(q.j>i&&q.b-q.a>f*4){const c=line(r,side).c,m=q.a+(q.b-q.a)*.22;g+=chain(hz(side)?'y':'x',m,[c,c+OUT[side]*q.t],f*.85)}});
 /* rooms: name, area, level, clear dimensions */
 if(mode==='floor')D.rooms.forEach((r,i)=>{const t=tileOf(r),a=Math.min(r.w,r.h)*.12+8;let d='';for(let x=r.x+t.s;x<r.x+r.w;x+=t.s)d+=`M${x} ${r.y}v${r.h}`;for(let y=r.y+t.s;y<r.y+r.h;y+=t.s)d+=`M${r.x} ${y}h${r.w}`;
  g+=`<path d="${d}" stroke="${t.wet?'#5f8f9a':'#b0a089'}" stroke-width="${f*.08}" fill="none"/><path d="M${r.x+8} ${r.y+a}V${r.y+8}H${r.x+a}" stroke="${RED}" stroke-width="${f*.3}" fill="none"/>`+txt(r.x+f*5,r.y+f*2.2,'תחילת ריצוף',f*.8,RED)+txt(r.x+r.w*.52,r.y+r.h*.62+f*2.8,t.name+' '+t.s+'×'+t.s,f*.95,'#111')+chain('x',r.y+r.h*(r.w<260?.14:.9),[r.x,r.x+r.w],f)+chain('y',r.x+r.w*.86,[r.y,r.y+r.h],f)});
 D.rooms.forEach((r,i)=>{const cx=r.x+r.w*.52,cy=r.y+r.h*(mode==='ceil'?.4:.62);g+=txt(cx,cy,r.name,f*1.15,'#111',false,700);
  if(mode==='ceil'){g+=`<rect x="${cx-f*3}" y="${cy+f*.5}" width="${f*6}" height="${f*1.5}" rx="${f*.7}" fill="#fff" stroke="${BLUE}" stroke-width="${f*.1}"/>`+txt(cx,cy+f*1.6,'H=+'+(roomH(r)/100).toFixed(2),f,BLUE);if(roomH(r)<H())g+=rect([r.x+8,r.y+8,r.w-16,r.h-16],'none',`stroke="${BLUE}" stroke-width="${f*.2}" stroke-dasharray="${f} ${f*.6}"`)+txt(cx,cy+f*2.8,'הנמכה '+(H()-roomH(r))+' ס״מ',f,BLUE)}
  else g+=txt(cx,cy+f*1.4,'שטח '+(r.w*r.h/1e4).toFixed(2)+' מ״ר · ±0.00',f*.9,'#444');
  if(mode==='walls'||mode==='demolish'||mode==='exist')g+=chain('x',r.y+r.h*(r.w<260?.14:.8),[r.x,r.x+r.w],f)+chain('y',r.x+r.w*.3,[r.y,r.y+r.h],f);
  if(mode==='walls'||mode==='exist'||mode==='demolish')for(const side of Object.keys(S)){const L=line(r,side),ops=opensOn(i,side);if(ops.length)g+=chain(hz(side)?'x':'y',L.c-OUT[side]*f*1.6,[L.a,L.a+L.len,...ops.flatMap(o=>[L.a+Math.max(0,o.pos),L.a+Math.min(L.len,o.pos+o.width)])],f*.9)}});
 if(mode==='points'){const by={};for(const q of[...pts.filter(q=>!WATER.includes(q.type)&&q.type!=='build'),...fixtures(pts)]){const w=q.w||sideOf(q);if(!w)continue;(by[w.i+w.side]??={...w,list:[]}).list.push(q.w?q.along:w.along)}
  for(const w of Object.values(by)){const L=line(D.rooms[w.i],w.side);g+=chain(hz(w.side)?'x':'y',L.c-OUT[w.side]*f*2.4,[L.a,L.a+L.len,...w.list],f*.9,RED)}}
 if(mode==='ceil')D.rooms.forEach((r,i)=>{const l=pts.filter(q=>q.type==='light'&&roomAt(q)===i);if(!l.length)return;const row=r.w>=r.h;
  for(const k of pts.filter(q=>q.type==='sw'&&roomAt(q)===i))for(const q of l)g+=`<path d="M${k.x} ${k.y}Q${(k.x+q.x)/2} ${Math.min(k.y,q.y)-20} ${q.x} ${q.y}" stroke="#777" stroke-width="${f*.09}" fill="none" stroke-dasharray="${f*.4} ${f*.3}"/>`;
  for(const q of l)g+=txt(q.x+f*1.3,q.y-f*.6,String(i+1),f,'#0a7a32',false,700);
  g+=chain('x',row?l[0].y-f*1.8:r.y+r.h*.24,[r.x,r.x+r.w,...l.map(q=>q.x)],f*.9,RED)+chain('y',row?r.x+r.w*.08+f:l[0].x-f*1.8,[r.y,r.y+r.h,...l.map(q=>q.y)],f*.9,RED)});
 for(const q of pts){if(q.type==='build'){const v=q.x===q.x2,len=Math.round(Math.hypot(q.x2-q.x,q.y2-q.y)),t=q.t||10,r=D.rooms[roomAt({x:(q.x+q.x2)/2,y:(q.y+q.y2)/2})];
    g+=rect(v?[q.x-t/2,q.y,t,len]:[q.x,q.y-t/2,len,t],`url(#p-${q.mat||'newblk'})`,`stroke="${RED}" stroke-width="${f*.14}"`);
    if(mode==='walls'){g+=chain(v?'y':'x',(v?q.x:q.y)+f*1.7,[v?q.y:q.x,v?q.y2:q.x2],f,RED);if(r)g+=v?chain('x',q.y2+f*1.2,[r.x,q.x-t/2,q.x+t/2,r.x+r.w],f,RED):chain('y',q.x2+f*1.2,[r.y,q.y-t/2,q.y+t/2,r.y+r.h],f,RED);
     g+=txt(v?q.x-f*1.4:(q.x+q.x2)/2,v?(q.y+q.y2)/2:q.y-f*1.2,q.id+' · '+t+' ס״מ',f*.9,RED,v,700)}}
  else if(!WATER.includes(q.type)){g+=(SYM[q.type]||SYM.sock)(q.x,q.y,f*.62);if(num(q.z)&&q.type!=='light'&&mode==='preview'){const w=sideOf(q),into=w?-OUT[w.side]:1,off=into*f*3.9;g+=w&&!hz(w.side)?txt(q.x+off,q.y+f*.3,'h='+q.z,f*.8,RED):txt(q.x,q.y+off+f*.3,'h='+q.z,f*.8,RED)}}
  else g+=SYM[q.type](q.x,q.y,f*.62)}
 if(mode==='preview')for(const G of fixtures(pts)){const into=-OUT[G.w.side],h=hz(G.w.side);G.l.forEach((q,k)=>{const t=PT[q.type]+' h='+q.z,c=q.type==='cold'?BLUE:q.type==='hot'?RED:'#111';
  g+=h?txt(G.x,G.y+into*f*(3.7+k*.95)+f*.3,t,f*.8,c):txt(G.x+into*f*5.4,G.y+(k-1)*f*.95,t,f*.8,c)})}
 /* outside: openings, walls and rooms, overall */
 for(const side of Object.keys(S)){const h=hz(side),lo=h?x0:y0,hi=h?x1:y1,edge=side==='top'?y0:side==='bottom'?y1:side==='left'?x0:x1,o=OUT[side],walls=[lo,hi],ops=[];
  D.rooms.forEach((r,i)=>{const seg=segments(i,side).filter(s=>s.j<0);if(!seg.length)return;for(const s of seg)walls.push(s.a,s.b);const L=line(r,side);for(const p of D.openings)if(p.room-1===i&&p.side===side&&seg.some(s=>L.a+p.pos>=s.a&&L.a+p.pos<s.b))ops.push(L.a+p.pos,L.a+p.pos+p.width)});
  const ax=h?'x':'y';let k=2;if(ops.length){g+=chain(ax,edge+o*f*k,[lo,hi,...ops],f);k+=2.4}g+=chain(ax,edge+o*f*k,walls,f);g+=chain(ax,edge+o*f*(k+2.4),[lo,hi],f*1.1)}
 if(cuts){const cx=+D.meta.cx,cy=+D.meta.cy,mark=(x,y,t)=>`<circle cx="${x}" cy="${y}" r="${f}" fill="#fff" stroke="${BLUE}" stroke-width="${f*.15}"/>`+txt(x,y+f*.4,t,f*1.1,BLUE,false,700);
  g+=`<g stroke="${BLUE}" stroke-width="${f*.12}" stroke-dasharray="${f*2} ${f*.6} ${f*.4} ${f*.6}"><path d="M${cx} ${y0-M+f*2}V${y1+M-f*2}"/><path d="M${x0-M+f*2} ${cy}H${x1+M-f*2}"/></g>`+mark(cx,y0-M+f,'א')+mark(cx,y1+M-f,'א')+mark(x0-M+f,cy,'ב')+mark(x1+M-f,cy,'ב')}
 const notes=mode==='preview'?[]:planNotes(mode,pts),mid=(x0+x1)/2,top=y0-M+f*3,bot=y1+M-f;
 tags+=leaders(notes.filter(n=>n.x>=mid),x1+M+f*2,top,f,1,bot)+leaders(notes.filter(n=>n.x<mid),x0-M-f*2,top,f,-1,bot);
 return`<div class="scale" data-sc="${sc}"></div>`+svgAt(sc,[x0-M-f*19,y0-M,W,Hh],g+tags,'plan')}
const tbl=(h,rows)=>'<div class="x"><table>'+[h,...rows].map((r,i)=>'<tr>'+r.map(c=>(i?'<td>':'<th>')+esc(c===''||c==null?'חסר':c)+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</table></div>';
/* level mark */
const level=(x,y,t,f)=>`<path d="M${x} ${y}l${-f*.5} ${-f*.8}h${f}zM${x-f*.5} ${y}h${f*5}" stroke="#111" stroke-width="${f*.08}" fill="none"/>`+txt(x+f*2.6,y-f*.25,t,f,'#111');
const lv=cm=>(cm?'+':'±')+(cm/100).toFixed(2);
/* fixed furniture and sanitary units: plan position and drawing symbols */
const SLAB=()=>+D.meta.slab||20,FLB=()=>+D.meta.fl||10;
function unitRect(u){const r=D.rooms[u.room-1],L=line(r,u.side),far=u.side==='bottom'||u.side==='right',h=hz(u.side),c=far?L.c-u.depth:L.c;return h?[L.a+u.pos,c,u.width,u.depth]:[c,L.a+u.pos,u.depth,u.width]}
function unitPlan(u,f,label=true){const r=D.rooms[u.room-1];if(!r)return'';const L=line(r,u.side),a=L.a+u.pos,w=u.width,d=u.depth,
  m={top:`1 0 0 1 ${a} ${r.y}`,bottom:`1 0 0 -1 ${a} ${r.y+r.h}`,left:`0 1 1 0 ${r.x} ${a}`,right:`0 1 -1 0 ${r.x+r.w} ${a}`}[u.side];
 const st=`fill="none" stroke="#555" stroke-width="${f*.09}"`,dash=u.type==='upper'?` stroke-dasharray="${f*.6} ${f*.4}"`:'';
 let g=`<rect width="${w}" height="${d}" ${st}${dash}/>`;
 if(u.type==='wc')g+=`<rect x="2" y="2" width="${w-4}" height="${d*.24}" ${st}/><ellipse cx="${w/2}" cy="${d*.63}" rx="${w*.36}" ry="${d*.33}" ${st}/>`;
 if(u.type==='vanity')g+=`<ellipse cx="${w/2}" cy="${d*.55}" rx="${Math.min(w*.3,24)}" ry="${d*.3}" ${st}/><circle cx="${w/2}" cy="${d*.14}" r="${f*.3}" ${st}/>`;
 if(u.type==='bath')g+=`<rect x="6" y="6" width="${w-12}" height="${d-12}" rx="${Math.min(w,d)*.2}" ${st}/><circle cx="${w*.15}" cy="${d/2}" r="${f*.4}" ${st}/>`;
 if(u.type==='appl')g+=`<circle cx="${w/2}" cy="${d/2}" r="${Math.min(w,d)*.3}" ${st}/>`;
 if(u.type==='base'&&w>=150){const cx=w*.8;g+=`<rect x="${w*.36}" y="9" width="55" height="${d-18}" rx="6" ${st}/><circle cx="${w*.36+27}" cy="${d*.2}" r="3" ${st}/>`+[[-14,-12],[14,-12],[-14,12],[14,12]].map(([a,b])=>`<circle cx="${cx+a}" cy="${d/2+b}" r="9" ${st}/>`).join('')}
 if(u.type==='base'||u.type==='tall')g+=`<path d="M0 ${d-3}H${w}${u.type==='tall'?`M0 0L${w} ${d}M${w} 0L0 ${d}`:''}" ${st}/>`;
 const q=unitRect(u);return`<g transform="matrix(${m})">${g}</g>`+(label&&u.type!=='upper'?txt(q[0]+q[2]/2,q[1]+q[3]/2+f*.3,UT[u.type],f*.7,'#333'):'')}
function unitFace(u,x,y,f){const w=u.width,h=u.height,st=`fill="none" stroke="#111" stroke-width="${f*.1}"`,thin=`fill="none" stroke="#777" stroke-width="${f*.06}" stroke-dasharray="${f*.5} ${f*.3}"`,R=(a,b,c,d,s=st,e='')=>`<rect x="${a}" y="${b}" width="${c}" height="${d}" ${e} ${s}/>`;
 let g=R(x,y,w,h,`fill="#fff" stroke="#111" stroke-width="${f*.16}"`);
 if(['base','upper','tall','vanity'].includes(u.type)){const n=Math.max(1,Math.round(w/55)),dw=w/n;for(let k=0;k<n;k++){const a=x+k*dw,left=k%2;g+=R(a+1,y+1,dw-2,h-2)+`<path d="M${left?a+dw-2:a+2} ${y+2}L${left?a+2:a+dw-2} ${y+h/2}L${left?a+dw-2:a+2} ${y+h-2}" ${thin}/><path d="M${left?a+5:a+dw-5} ${y+h*.42}v${Math.min(14,h*.2)}" ${st}/>`}
  if(u.type==='base'||u.type==='vanity')g+=R(x-2,y-4,w+4,4,`fill="#bbb" stroke="#111" stroke-width="${f*.1}"`);
  if(u.type==='vanity')g+=`<path d="M${x+w/2-22} ${y-4}q4 -12 22 -12t22 12" ${st}/><path d="M${x+w/2} ${y-16}v-14h9v4" ${st}/>`}
 if(u.type==='wc'){const c=x+w/2;g=`<path d="M${c-w*.45} ${y}h${w*.9}q0 ${h*.55} ${-w*.25} ${h*.65}l${w*.03} ${h*.35}h${-w*.46}l${w*.03} ${-h*.35}q${-w*.25} ${-h*.1} ${-w*.25} ${-h*.65}z" fill="#fff" stroke="#111" stroke-width="${f*.16}"/>`+R(c-12,y-h*.9,24,15)+`<circle cx="${c-5}" cy="${y-h*.9+7.5}" r="3" ${st}/><circle cx="${c+5}" cy="${y-h*.9+7.5}" r="3" ${st}/>`}
 if(u.type==='bath')g+=R(x+4,y+4,w-8,h-8,st,`rx="10"`);
 if(u.type==='appl')g+=`<path d="M${x} ${y+h*.2}h${w}" ${st}/><circle cx="${x+w/2}" cy="${y+h*.6}" r="${Math.min(w,h)*.25}" ${st}/>`;
 return g}
/* text with a leader line; labels are stacked in a column beside the drawing (side 1 = right, -1 = left) */
const GRN='#0a6b2a';
function leaders(items,colX,y0,f,side=1,y1=Infinity){items=[...items].sort((a,b)=>a.y-b.y);let last=y0-f*9;const ys=items.map((it,k)=>{const y=Math.max(it.y,last);last=y+it.t.length*f+f*1.2;return y});
 let lim=y1;for(let k=ys.length-1;k>=0;k--){ys[k]=Math.min(ys[k],lim-(items[k].t.length-1)*f);lim=ys[k]-f*1.2}
 return items.map((it,k)=>{const y=ys[k];return`<path d="M${it.x} ${it.y}L${colX-side*f*2} ${y+f*.55}H${colX+side*f*15}" fill="none" stroke="${GRN}" stroke-width="${f*.06}"/><circle cx="${it.x}" cy="${it.y}" r="${f*.22}" fill="${GRN}"/>`+it.t.map((t,n)=>`<text x="${colX+side*f*.2}" y="${y+f*.2+(n?f*1.35+(n-1)*f:0)}" font-size="${f*.82}" direction="rtl" text-anchor="${side>0?'end':'start'}" fill="${GRN}">${esc(t)}</text>`).join('')}).join('')}
/* what each plan sheet has to tell the builder, pinned to the element */
function planNotes(mode,pts){const out=[],add=(x,y,...t)=>out.push({x,y,t});
 const walls=()=>{const seen={};D.rooms.forEach((r,i)=>{for(const side of Object.keys(S))for(const q of segments(i,side)){const k=q.m+q.t;if(seen[k])continue;seen[k]=1;const c=line(r,side).c+OUT[side]*q.t/2,u=q.a+(q.b-q.a)*.85;add(hz(side)?u:c,hz(side)?c:u,MAT[q.m]||q.m,'עובי '+q.t+' ס״מ')}})};
 if(mode==='furn')for(const x of furniture())add(x.q[0]+x.q[2]*.7,x.q[1]+x.q[3]*.3,x.t+' (הצעה)',x.w+'×'+x.d+' ס״מ',D.rooms[x.i].name);
 if(mode==='ac')for(const a of acUnits())add(a.q[0]+a.q[2]/2,a.q[1]+a.q[3]/2,'מזגן עילי (הצעה) – '+D.rooms[a.i].name,'תחתית h='+a.h,'שקע ייעודי וניקוז בשיפוע','שטח חדר '+area(D.rooms[a.i].w*D.rooms[a.i].h)+' מ״ר');
 const at=(i,u,v)=>{const r=D.rooms[i];return[r.x+r.w*u,r.y+r.h*v]};
 if(mode==='exist'||mode==='walls')walls();
 if(mode==='exist')for(const o of D.openings){const r=D.rooms[o.room-1];if(!r)continue;const L=line(r,o.side),m=L.a+o.pos+o.width*.7;add(hz(o.side)?m:L.c,hz(o.side)?L.c:m,(o.id[0]==='W'?'חלון קיים ':'דלת קיימת ')+code(o),o.width+'/'+o.height,uk(o))}
 if(mode==='walls'){for(const q of pts)if(q.type==='build')add((q.x+q.x2)/2,q.y+(q.y2-q.y)*.3,'בנייה חדשה '+q.id,(MAT[q.mat]||'')+' · '+(q.t||10)+' ס״מ','אורך '+Math.round(Math.hypot(q.x2-q.x,q.y2-q.y))+' ס״מ');
  for(const u of D.units){if(u.type==='upper')continue;const q=unitRect(u);add(q[0]+q[2]/2,q[1]+q[3]/2,UT[u.type],u.width+'×'+u.depth+' · לבחירת המזמין')}}
 if(mode==='demolish')for(const d of D.demolish||[]){const r=D.rooms[d.room];if(!r)continue;const L=line(r,d.side),m=L.a+d.from+d.len/2,c=L.c+OUT[d.side]*wallAt(d.room,d.side,m).t/2;add(hz(d.side)?m:c,hz(d.side)?c:m,'קטע להריסה','אורך '+d.len+' ס״מ','קיר נושא: באישור קונסטרוקטור בלבד','לנתק חשמל ומים לפני הריסה')}
 if(mode==='demolish')D.rooms.forEach((r,i)=>{const l=stripOf(i);if(l.length)add(r.x+r.w*.72,r.y+r.h*.3,r.name+' – לפירוק ופינוי',...l.map(k=>'• '+STRIP[k]))});
 if(mode==='demolish')for(const o of opsOut()){const r=D.rooms[o.room-1];if(!r)continue;const L=line(r,o.side),m=L.a+o.pos+o.width*.75;add(hz(o.side)?m:L.c,hz(o.side)?L.c:m,...(o.id[0]==='W'?['חלון '+code(o)+' לפירוק','על כל רכיביו · '+o.width+'/'+o.height,uk(o)]:['דלת '+code(o)+' לפירוק','כולל משקוף · '+o.width+'/'+o.height]))}
 if(mode==='floor')D.rooms.forEach((r,i)=>{const t=tileOf(r);add(...at(i,.3,.35),t.name+' '+t.s+'×'+t.s,(r.w*r.h/1e4).toFixed(1)+' מ״ר + 10% פחת','גוון לבחירת המזמין');add(r.x+8,r.y+14,'תחילת ריצוף – '+r.name);if(t.wet)add(...at(i,.75,.75),'שיפוע לניקוז','איטום לפי תקן ומפרט היועץ')});
 if(mode==='ceil')D.rooms.forEach((r,i)=>{const n=pts.filter(q=>q.type==='light'&&roomAt(q)===i),rh=roomH(r);add(...at(i,.7,.25),r.name,rh<H()?'הנמכת גבס '+(H()-rh)+' ס״מ':'תקרה קיימת, טיח וצבע','גובה סופי +'+(rh/100).toFixed(2));if(n.length)add(n[0].x,n[0].y,'גוף תאורה · מעגל '+(i+1),n.length+' יח׳, דגם לבחירת המזמין');for(const k of pts.filter(q=>q.type==='sw'&&roomAt(q)===i))add(k.x,k.y,'מפסק למעגל '+(i+1),'h='+k.z)});
 if(mode==='points'){const g={};for(const q of pts){if(q.type==='build'||q.type==='light')continue;const w=sideOf(q),water=WATER.includes(q.type),k=w?w.i+w.side+(water?Math.round(w.along/120):''):q.id;(g[k]??={x:q.x,y:q.y,i:w?w.i:roomAt(q),side:w&&w.side,water,l:[]}).l.push(q)}
  for(const G of Object.values(g)){const by={};for(const q of G.l){const k=PT[q.type]+' h='+q.z;by[k]=(by[k]||0)+1}add(G.x,G.y,(G.water?'נקודות מים וניקוז':'חשמל ותקשורת')+(G.side?' · קיר '+S[G.side]:''),...Object.entries(by).map(([k,n])=>k+(n>1?' ×'+n:'')))}}
 return out}
const short=m=>({ext:'קיר חוץ',blk:'בלוק',gyp:'גבס',conc:'בטון',newblk:'בלוק חדש',newgyp:'גבס חדש'}[m]||m);
/* section along a line: axis 'x' means the cut is at constant X */
function section(axis,c){const v=axis==='x',cut=D.rooms.map((r,i)=>({r,i})).filter(({r})=>v?c>r.x&&c<r.x+r.w:c>r.y&&c<r.y+r.h).sort((a,b)=>v?a.r.y-b.r.y:a.r.x-b.r.x);
 if(!cut.length)return'<p>קו החתך אינו עובר בחדר.</p>';
 const near=v?'top':'left',far=v?'bottom':'right',view=v?'right':'top',start=v?cut[0].r.y:cut[0].r.x,end=Math.max(...cut.map(({r})=>v?r.y+r.h:r.x+r.w))-start,h=H(),S0=SLAB(),F=FLB();
 let sc,f;for(sc of[25,50,75,100]){f=sc*.22;if((end+80+f*16)*10/sc<=312&&(h+S0*2+F+f*19)*10/sc<=260)break}
 let g=pats(f),dims='',open='';const xm=[],walls=[],tops=[];
 const wall=(x,t,m)=>{g+=rect([x,0,t,h+F],`url(#p-${m})`,`stroke="#111" stroke-width="${f*.18}"`);walls.push(x,x+t);tops.push([x+t/2,short(m)+' '+t])};
 cut.forEach(({r,i},k)=>{const s=(v?r.y:r.x)-start,l=v?r.h:r.w,rh=roomH(r),w0=wallAt(i,near,c),w1=wallAt(i,far,c),wet=tileOf(r).wet,X=(p,w)=>s+p;xm.push(s,s+l);
  if(!k||w0.j<0)wall(s-w0.t,w0.t,w0.m);wall(s+l,w1.t,w1.m);
  if(wet){let t='';for(let x=20;x<l;x+=20)t+=`M${s+x} ${h-rh}v${rh}`;for(let y=h-20;y>h-rh;y-=20)t+=`M${s} ${y}h${l}`;g+=`<path d="${t}" stroke="#cfdadd" stroke-width="${f*.05}"/>`}
  /* what is seen beyond the cut: openings and units on the far wall */
  const marks=[0,h];
  for(const o of opensOn(i,view)){const x=s+o.pos,y=h-o.sill-o.height;g+=rect([x,y,o.width,o.height],'#fff',`stroke="#111" stroke-width="${f*.12}"`)+rect([x+5,y+5,o.width-10,o.height-(o.sill?10:5)],'none',`stroke="#555" stroke-width="${f*.07}"`)+(o.id[0]==='W'?`<path d="M${x+o.width/2} ${y+5}v${o.height-10}" stroke="#555" stroke-width="${f*.07}"/>`:`<path d="${swingMark(x,y+5,h,o.width,hingeEnd(o))}" fill="none" stroke="#999" stroke-width="${f*.06}" stroke-dasharray="${f*.5} ${f*.3}"/>`);
   dims+=chain('y',x+o.width+f,[0,y,y+o.height,h],f*.8)+chain('x',y-f*.7,[x,x+o.width],f*.8);open+=txt(x+o.width/2,y+f*2.2,code(o),f*.9,'#111',false,700)+txt(x+o.width/2,y+f*3.4,uk(o),f*.75)}
  for(const u of D.units){if(u.room-1!==i||u.side!==view)continue;const q=unitRect(u),p=(v?q[1]:q[0])-start;g+=unitFace(u,p,h-u.z-u.height,f)}
  if(rh<h){g+=rect([s,0,l,h-rh],'#e6e6e6',`stroke="#111" stroke-width="${f*.14}"`)+txt(s+l/2,(h-rh)/2+f*.4,'הנמכת תקרה '+(h-rh)+' ס״מ',f*.85);dims+=chain('y',s+f*1.6,[0,h-rh,h],f)}else dims+=chain('y',s+f*1.6,[0,h],f);
  dims+=txt(s+l/2,h*.45,r.name,f*1.2,'#111',false,700)+level(s+l*.3,h,lv(0),f)+level(s+l*.3,h-rh+f*2,'תקרה '+lv(rh),f);
  dims+=txt(s+l/2,h*.45+f*1.6,wet?'חיפוי קרמיקה לפי פריסה':'גמר קיר לבחירת המזמין',f*.8,'#555')+txt(s+l/2,h-f*.7,tileOf(r).name+' '+tileOf(r).s+'×'+tileOf(r).s,f*.75,'#555');
  /* openings cut by the section line */
  for(const side of[near,far]){const L=line(r,side),along=(v?c-r.x:c-r.y);for(const o of opensOn(i,side))if(along>o.pos&&along<o.pos+o.width){const t=wallAt(i,side,c).t,px=(side===near?s-t:s+l),y=h-o.sill-o.height;
   g+=rect([px,y,t,o.height],'#fff',`stroke="${RED}" stroke-width="${f*.16}"`)+`<path d="M${px+t/2} ${y}v${o.height}" stroke="${RED}" stroke-width="${f*.1}"/>`;
   dims+=chain('y',side===near?s+f*4.2:s+l-f*2,[0,y,y+o.height,h],f*.9,RED)+txt(side===near?s+f*6:s+l-f*3.8,y+o.height/2,code(o)+' '+uk(o),f*.85,RED,true)}}});
 /* furniture cut by the line */
 const seen=[];for(const{r,i}of cut)for(const u of D.units){if(u.room-1!==i||u.side===view)continue;const q=unitRect(u),[p,y0,dx,dy]=q;
  if(!(v?c>p&&c<p+dx:c>y0&&c<y0+dy))continue;const x=(v?y0:p)-start,w=v?dy:dx,y=h-u.z-u.height;g+=rect([x,y,w,u.height],'#eadbc8',`stroke="#111" stroke-width="${f*.16}"`)+`<path d="M${x} ${y}l${w} ${u.height}" stroke="#a58" stroke-width="${f*.05}"/>`+txt(x+w/2,y+u.height/2,UT[u.type],f*.75);
  const k=seen.filter(z=>Math.abs(z-x)<f*4).length;seen.push(x);dims+=chain('x',y-f*.6,[x,x+w],f*.85)+chain('y',x+w+f*(1.2+k*2),[y,y+u.height,h],f*.85)}
 const lo=Math.min(...walls),hi=Math.max(...walls);
 /* ceiling slab, floor build-up and structural floor, all dimensioned */
 g+=rect([lo,-S0,hi-lo,S0],'url(#p-conc)')+rect([lo,h,hi-lo,F],'url(#p-gyp)',`stroke="#111" stroke-width="${f*.12}"`)+rect([lo,h+F,hi-lo,S0],'url(#p-conc)');
 const names=tops.map(([x,t])=>txt(x,-S0-f*7,t,f*.85,'#111',true)+`<path d="M${x} ${-S0-f*3.6}V${-S0/2}" stroke="#777" stroke-width="${f*.05}"/>`).join('');
 const y1=h+F+S0;
 return`<div class="scale" data-sc="${sc}"></div>`+svgAt(sc,[lo-f*9,-S0-f*11,hi-lo+f*19,h+F+S0*2+f*18],g+dims+open+names
  +chain('x',-S0-f*1.6,[...walls],f)+chain('x',y1+f*2,[...walls,...xm],f)+chain('x',y1+f*4.6,[lo,hi],f*1.1)
  +chain('y',lo-f*2.5,[-S0,0,h,h+F,y1],f)+chain('y',lo-f*5.5,[0,h],f)+chain('y',lo-f*7.5,[-S0,y1],f)+chain('y',hi+f*2,[-S0,0,h,h+F,y1],f)+level(hi+f*3.5,h,lv(0),f)+level(hi+f*3.5,0,lv(h),f),'sec')}
/* elevation seen from inside the room, with the adjoining walls, floor and ceiling in section */
function elevation(i,side,sc,num){const keys=[],r=D.rooms[i],L=line(r,side),h=roomH(r),gap=Math.max(0,H()-h),mir=side==='bottom'||side==='left',X=(p,w=0)=>mir?L.len-p-w:p,f=sc*.22,S0=SLAB(),F=FLB(),wet=tileOf(r).wet;
 const ends={top:['left','right'],right:['top','bottom'],bottom:['right','left'],left:['bottom','top']}[side],[wl,wr]=ends.map(e=>wallAt(i,e,L.c-OUT[side]*5)),tl=wl.t,tr=wr.t,W0=L.len+tl+tr,top=-gap-S0,bot=h+F+S0;
 let g=pats(f)+rect([0,0,L.len,h],'#fff'),d='';const xm=[0,L.len],ym=[0,h],px=[0,L.len],notes=[];
 if(wet){let t='';for(let x=20;x<L.len;x+=20)t+=`M${x} 0v${h}`;for(let y=h-20;y>0;y-=20)t+=`M0 ${y}h${L.len}`;g+=`<path d="${t}" stroke="#c9d5d8" stroke-width="${f*.07}"/>`;
  g+=`<path d="M4 ${h-22}V${h-4}H22" stroke="${RED}" stroke-width="${f*.25}" fill="none"/>`;notes.push({x:12,y:h-4,t:['תחילת חיפוי','אריח 20×20 (הצעה)','רובה לפי מפרט']})}
 g+=rect([0,0,L.len,h],'none',`stroke="#111" stroke-width="${f*.18}"`)+rect([-tl,-gap,tl,h+gap+F],`url(#p-${wl.m})`,`stroke="#111" stroke-width="${f*.16}"`)+rect([L.len,-gap,tr,h+gap+F],`url(#p-${wr.m})`,`stroke="#111" stroke-width="${f*.16}"`)
  +rect([-tl,top,W0,S0],'url(#p-conc)')+rect([-tl,h,W0,F],'url(#p-gyp)',`stroke="#111" stroke-width="${f*.12}"`)+rect([-tl,h+F,W0,S0],'url(#p-conc)');
 if(gap){g+=rect([0,-gap,L.len,gap],'#e6e6e6',`stroke="#111" stroke-width="${f*.12}"`);notes.push({x:L.len-10,y:-gap/2,t:['הנמכת תקרה '+gap+' ס״מ']})}
 for(const o of opensOn(i,side)){const x=X(o.pos,o.width),y=h-o.sill-o.height;g+=rect([x,y,o.width,o.height],'#fff',`stroke="#111" stroke-width="${f*.18}"`)+rect([x+5,y+5,o.width-10,o.height-(o.sill?10:5)],'none',`stroke="#111" stroke-width="${f*.08}"`)
   +(o.id[0]==='W'?`<path d="M${x+o.width/2} ${y+5}v${o.height-10}" stroke="#111" stroke-width="${f*.08}"/>`:`<path d="${swingMark(x,y+5,h,o.width,hingeEnd(o)!==mir)}" fill="none" stroke="#888" stroke-width="${f*.07}" stroke-dasharray="${f*.5} ${f*.3}"/>`)
   +txt(x+o.width/2,y+f*2,code(o)+' '+o.width+'/'+o.height,f*.9,RED,false,700)+txt(x+o.width/2,y+f*3.2,uk(o),f*.8,RED);xm.push(x,x+o.width);ym.push(y,y+o.height);
   notes.push({x:x+o.width-6,y:y+o.height*.6,t:[o.id[0]==='W'?'חלון אלומיניום '+code(o):'דלת '+code(o),o.id[0]==='W'?'לפי רשימת אלומיניום':'לפי רשימת דלתות']})}
 for(const u of D.units)if(u.room-1===i&&u.side===side){const x=X(u.pos,u.width),y=h-u.z-u.height;g+=unitFace(u,x,y,f);xm.push(x,x+u.width);ym.push(y,y+u.height);
   notes.push({x:x+u.width*.75,y:y+u.height*.3,t:[UT[u.type]+' '+u.width+'×'+u.height,'עומק '+u.depth+' · דגם לבחירה']})}
 if(wet)for(const u of D.units){if(u.room-1!==i||u.side!==side)continue;const x=X(u.pos,u.width),c=x+u.width/2,top=h-u.z-u.height,st=`fill="#fff" stroke="#111" stroke-width="${f*.12}"`;
  if(u.type==='vanity'){const busy=opensOn(i,side).some(o=>{const a=X(o.pos,o.width);return a<x+u.width&&a+o.width>x&&h-o.sill>top-110});
   if(!busy){const mw=Math.min(45,u.width-10);g+=`<rect x="${c-mw/2}" y="${top-112}" width="${mw}" height="70" rx="${mw/2}" ${st}/><path d="M${c-6} ${top-70}l8 -12M${c} ${top-66}l8 -12" stroke="#888" stroke-width="${f*.07}"/>`;notes.push({x:c+mw/2,y:top-80,t:['מראה (הצעה)',mw+'×70 · לבחירת המזמין']})}
   notes.push({x:c,y:top-26,t:['ברז וכיור מונח (הצעה)','לתיאום עם ספק הכלים']})}
  if(u.type==='wc'){const py=top-u.height*.9+7;notes.push({x:c,y:py,t:['לחצן הדחה, מיכל סמוי (הצעה)','עיבוי קיר לפי ספק']})}
  if(u.type==='bath'){const sx=x+u.width*.25;g+=`<path d="M${sx} ${h-210}v-6h22" fill="none" stroke="#111" stroke-width="${f*.25}"/><rect x="${sx+10}" y="${h-216}" width="28" height="4" ${st}/><circle cx="${sx}" cy="${h-105}" r="6" ${st}/><circle cx="${sx+18}" cy="${h-105}" r="6" ${st}/><path d="M${sx+34} ${h-130}v26M${sx+34} ${h-105}c0 40 -30 60 -10 66s14 -40 -6 -66" fill="none" stroke="#111" stroke-width="${f*.14}"/>`;
   d+=chain('y',sx-f*2,[h-216,h-105,h],f*.8);notes.push({x:sx+24,y:h-214,t:['ראש מקלחת (הצעה)','h=216']},{x:sx+18,y:h-105,t:['אינטרפוץ ומזלף (הצעה)','h=105 · לתיאום עם ספק']})}}
 if(wet)for(const x of[0,L.len])g+=`<circle cx="${x}" cy="${h}" r="${f*3.4}" fill="none" stroke="${GRN}" stroke-width="${f*.09}" stroke-dasharray="${f*.6} ${f*.3}"/>`;
 /* units on the adjoining walls appear in profile */
 for(const[e,at0]of[[ends[0],0],[ends[1],1]])for(const u of D.units)if(u.room-1===i&&u.side===e){const E=line(r,e),corner=hz(side)?(side==='top'?u.pos:E.len-u.pos-u.width):(side==='left'?u.pos:E.len-u.pos-u.width);
   if(corner<=15){const x=at0?L.len-u.depth:0,y=h-u.z-u.height;g+=rect([x,y,u.depth,u.height],'none',`stroke="#555" stroke-width="${f*.1}" stroke-dasharray="${f*.8} ${f*.3}"`)+txt(x+u.depth/2,y-f*.4,UT[u.type]+' (בצד)',f*.7,'#555');xm.push(at0?x:u.depth);ym.push(y)}}
 let n=0;for(const q of D.points)if(q.type!=='build'&&q.type!=='light'){const w=hz(side)?q.y:q.x,al=(hz(side)?q.x:q.y)-L.a;
  if(Math.abs(w-L.c)<=2&&al>=0&&al<=L.len){n++;const x=X(al),y=h-q.z;px.push(x);ym.push(y);g+=`<circle cx="${x}" cy="${y}" r="${f*.6}" fill="${['cold','drain'].includes(q.type)?BLUE:RED}"/><text x="${x}" y="${y+f*.28}" font-size="${f*.75}" fill="#fff" text-anchor="middle">${n}</text>`;keys.push(n+'. '+PT[q.type]+' h='+q.z)}}
 notes.push({x:L.len*.12,y:h*.12,t:wet?['חיפוי קרמיקה לקירות','גוון לבחירת המזמין']:['גמר קיר','לבחירת המזמין']},{x:L.len*.3,y:h+F/2,t:[tileOf(r).name+' '+tileOf(r).s+'×'+tileOf(r).s,'מילוי וריצוף '+F+' ס״מ']},{x:L.len+tr/2,y:h*.3,t:[MAT[wr.m]||short(wr.m),'עובי '+tr+' ס״מ']},{x:L.len*.6,y:top+S0/2,t:['תקרת בטון (סכמטי)','עובי '+S0+' ס״מ']});
 if(wet)notes.push({x:L.len-2,y:h-2,t:['איטום רצפה וקירות','לפי תקן ומפרט היועץ']});
 const edge=L.len+tr;
 d+=chain('x',top-f*1.4,[-tl,0,...xm,L.len+tr],f)+chain('x',top-f*3.6,[-tl,L.len+tr],f)+chain('x',bot+f*1.7,xm,f)+(n?chain('x',bot+f*4,px,f*.9,RED):'')+chain('y',-tl-f*1.5,ym,f)+chain('y',-tl-f*4,[top,...(gap?[-gap]:[]),0,h,h+F,bot],f)+chain('y',edge+f*1.6,[0,h],f)+level(edge+f*2.8,h,lv(0),f*.8)+level(edge+f*2.8,0,lv(h),f*.8);
 return`<div><h3>חזית ${num} – קיר ${S[side]}</h3>`+svgAt(sc,[-tl-f*6,top-f*5,W0+f*30,bot-top+f*11],g+d+leaders(notes,edge+f*10,top,f),'el')+`<p>${esc(keys.join(' · '))}</p></div>`}
const elevScale=(i,side)=>{const r=D.rooms[i],w=line(r,side).len+Math.max(+D.meta.tex,30)*2;return[20,25,50,75].find(k=>w*10/k+80<=314&&(roomH(r)+SLAB()*2+FLB()+Math.max(0,H()-roomH(r)))*10/k+38<=248)||100};
/* enlarged plan of a wet room or kitchen */
function roomPlan(i){const r=D.rooms[i],T=Math.max(+D.meta.tex,30),sc=[20,25,50,75].find(k=>(r.w+T*2)*10/k+40<=310&&(r.h+T*2)*10/k+40<=258)||100,f=sc*.22,t=tileOf(r);
 let g=pats(f),d='';const th={},segs={};
 for(const side of Object.keys(S)){segs[side]=segments(i,side);th[side]=Math.max(...segs[side].map(s=>s.t))}
 for(const side of Object.keys(S)){const L=line(r,side);for(const s of segs[side]){const a=s.a===L.a?s.a-th[hz(side)?'left':'top']:s.a,b=s.b===L.a+L.len?s.b+th[hz(side)?'right':'bottom']:s.b;g+=rect(strip(i,side,a,b,s.t),`url(#p-${s.m})`,`stroke="#111" stroke-width="${f*.16}"`)}}
 g+=rect([r.x,r.y,r.w,r.h],'#fff',`stroke="#111" stroke-width="${f*.16}"`);
 let grid='';for(let x=r.x+t.s;x<r.x+r.w;x+=t.s)grid+=`M${x} ${r.y}v${r.h}`;for(let y=r.y+t.s;y<r.y+r.h;y+=t.s)grid+=`M${r.x} ${y}h${r.w}`;
 g+=`<path d="${grid}" stroke="#ccc" stroke-width="${f*.06}" fill="none"/><path d="M${r.x+5} ${r.y+r.h-30}V${r.y+r.h-5}H${r.x+30}" stroke="${RED}" stroke-width="${f*.3}" fill="none"/>`+txt(r.x+30,r.y+r.h-f*2,'תחילת ריצוף',f*.8,RED);
 for(const u of D.units)if(u.room-1===i){g+=unitPlan(u,f,false);const q=unitRect(u);if(u.type!=='upper')g+=txt(q[0]+q[2]/2,q[1]+q[3]/2-f*.3,UT[u.type],f*.8)+txt(q[0]+q[2]/2,q[1]+q[3]/2+f*.9,u.width+'×'+u.depth,f*.8)}
 for(const side of Object.keys(S)){const L=line(r,side),h=hz(side),into=-OUT[side],ax=h?'x':'y',out=(k)=>L.c+OUT[side]*(th[side]+f*k),ops=opensOn(i,side),marks=[L.a,L.a+L.len];
  for(const o of ops){const s=L.a+o.pos,w=wallAt(i,side,s+o.width/2).t,P=(u,v)=>h?`${u} ${L.c+v*into}`:`${L.c+v*into} ${u}`;
   g+=rect(strip(i,side,s,s+o.width,w),'#fff',`stroke="#111" stroke-width="${f*.12}"`)+(o.id[0]==='W'?`<path d="M${P(s,-w/2)}L${P(s+o.width,-w/2)}" stroke="#111" stroke-width="${f*.1}"/>`:'');
   g+=txt(h?s+o.width/2:L.c+OUT[side]*f*-1.2,h?L.c-OUT[side]*f*1.2:s+o.width/2,code(o)+' '+o.width+'/'+o.height,f*.75,RED,!h);marks.push(s,s+o.width)}
  const um=[];for(const u of D.units)if(u.room-1===i&&u.side===side)um.push(L.a+u.pos,L.a+u.pos+u.width);
  const pm=D.points.filter(q=>['cold','hot','drain'].includes(q.type)).map(q=>sideOf(q)).filter(w=>w&&w.i===i&&w.side===side).map(w=>w.along);
  let k=1.8;if(marks.length>2){d+=chain(ax,out(k),marks,f*.9);k+=2.3}if(um.length){d+=chain(ax,out(k),[L.a,L.a+L.len,...um],f*.9,'#333');k+=2.3}if(pm.length){d+=chain(ax,out(k),[L.a,L.a+L.len,...pm],f*.85,BLUE);k+=2.3}
  d+=chain(ax,out(k),[L.a-th[h?'left':'top'],L.a,L.a+L.len,L.a+L.len+th[h?'right':'bottom']],f)}
 const cx=r.x+r.w/2,cy=r.y+r.h/2,R=f*1.3;d+=chain('x',cy+f*7.5,[r.x,r.x+r.w],f)+chain('y',cx+f*8,[r.y,r.y+r.h],f);
 [[0,-1],[1,0],[0,1],[-1,0]].forEach(([a,b],k)=>{const x=cx+a*R*2,y=cy+b*R*2;d+=`<path d="M${x+a*R*1.7} ${y+b*R*1.7}L${x+b*R*.8+a*R*.6} ${y+a*R*.8+b*R*.6}L${x-b*R*.8+a*R*.6} ${y-a*R*.8+b*R*.6}Z" fill="#111"/><circle cx="${x}" cy="${y}" r="${R*.8}" fill="#fff" stroke="#111" stroke-width="${f*.1}"/>`+txt(x,y+f*.4,String(k+1),f,'#111',false,700)});
 const M=Object.fromEntries(Object.keys(S).map(s=>[s,th[s]+f*12]));
 return`<div class="scale" data-sc="${sc}"></div>`+svgAt(sc,[r.x-M.left,r.y-M.top,r.w+M.left+M.right,r.h+M.top+M.bottom],g+d,'plan')}
/* carpentry: front, interior, side section and top view of each cabinet */
function carpentry(){const g={};for(const u of D.units)if(['base','upper','tall','vanity'].includes(u.type))(g[[u.type,u.width,u.height,u.depth]]??=[]).push(u);return Object.values(g)}
function carpSheet(list,no){const u=list[0],w=u.width,h=u.height,d=u.depth,T=1.8,P=u.type==='base'||u.type==='tall'?10:0,C=u.type==='base'||u.type==='vanity'?3:0,n=Math.max(1,Math.round(w/55)),dw=w/n;
 const sc=[10,20,25].find(k=>(w+d+110)*10/k<=308&&(h*2+d+125)*10/k<=238)||50,f=sc*.23,ln=(a,q=.1,c='#111',e='')=>`<path d="${a}" stroke="${c}" stroke-width="${f*q}" fill="none" ${e}/>`,R=(x,y,a,b,fill='none',q=.12)=>rect([x,y,a,b],fill,`stroke="#111" stroke-width="${f*q}"`),dash=`stroke-dasharray="${f*.7} ${f*.4}"`,title=(x,y,t)=>txt(x,y,t,f*1.2,'#111',false,700);
 const H1=h-P,shelves=u.type==='tall'?4:u.type==='vanity'?1:u.type==='upper'?2:1;
 const body=(y,open)=>{let o=R(0,y,w,H1,'#fff',.18);if(C)o+=R(-2,y-C,w+4,C,'#bbb');if(P)o+=R(5,y+H1,w-10,P,'#ddd');
  for(let k=0;k<n;k++){const a=k*dw,left=k%2;if(open){o+=R(a,y,T,H1,'#d9c4a5',.08)+R(a+dw-T,y,T,H1,'#d9c4a5',.08)+R(a+T,y,dw-2*T,T,'#d9c4a5',.08)+R(a+T,y+H1-T,dw-2*T,T,'#d9c4a5',.08);for(let j=1;j<=shelves;j++)o+=R(a+T,y+H1*j/(shelves+1),dw-2*T,T,'#d9c4a5',.08);o+=txt(a+dw/2,y+H1-f*1.5,'תא '+(k+1),f*.9,'#555')}
   else o+=R(a+.3,y+.3,dw-.6,H1-.6)+ln(`M${left?a+dw-1:a+1} ${y+1}L${left?a+1:a+dw-1} ${y+H1/2}L${left?a+dw-1:a+1} ${y+H1-1}`,.07,'#777',dash)+ln(`M${left?a+4:a+dw-4} ${y+H1*.4}v${Math.min(15,H1*.2)}`,.25)}
  return o};
 const xm=Array.from({length:n+1},(_,k)=>k*dw),dims=y=>chain('x',y+H1+P+f*2,xm,f)+chain('x',y+H1+P+f*4.4,[0,w],f)+chain('y',-f*2,[y-C,y,y+H1,y+H1+P],f)+chain('y',-f*4.6,[y-C,y+H1+P],f);
 const y1=0,y2=h+f*11,y3=y2+h+f*11,sx=w+f*8;
 let o=body(y1,false)+dims(y1)+title(w/2,y1-f*3,'חזית')+body(y2,true)+dims(y2)+chain('y',w+f*2,Array.from({length:shelves+2},(_,j)=>y2+H1*j/(shelves+1)),f)+title(w/2,y2-f*3,'פנים (חלוקה מוצעת)');
 /* side section */
 o+=R(sx,0,d,H1,'#fff',.18)+R(sx,0,T,H1,'#d9c4a5',.08)+R(sx+d-T,0,T,H1,'#d9c4a5',.08)+R(sx,0,d,T,'#d9c4a5',.08)+R(sx,H1-T,d,T,'#d9c4a5',.08)+(C?R(sx,-C,d+2,C,'#bbb'):'')+(P?R(sx,H1,d-5,P,'#ddd'):'');
 for(let j=1;j<=shelves;j++)o+=R(sx+T,H1*j/(shelves+1),d-2*T-2,T,'#d9c4a5',.08);
 o+=chain('x',H1+P+f*2,[sx,sx+d],f)+chain('y',sx+d+f*2.4,[-C,0,H1,H1+P],f)+title(sx+d/2,-f*3,'חתך צד')+txt(sx-f*1.2,h/2,'קיר',f*.9,'#555',true);
 /* top view */
 o+=R(0,y3,w,d,'#fff',.18);for(let k=0;k<=n;k++)o+=R(Math.min(Math.max(k*dw-T/2,0),w-T),y3,T,d,'#d9c4a5',.08);o+=R(0,y3,w,T,'#d9c4a5',.08)+R(0,y3+d,w,T,'#d9c4a5',.08)+chain('x',y3+d+f*2.6,xm,f)+chain('y',-f*2,[y3,y3+d+T],f)+title(w/2,y3-f*2,'מבט על');
 const room=[...new Set(list.map(x=>D.rooms[x.room-1].name))].join(', ');
 const spec=tbl(['מאפיין','ערך'],[['סימון','C-'+no],['פריט',UT[u.type]],['חדר',room],['כמות',list.length],['רוחב / גובה / עומק',w+' / '+h+' / '+d],['גוף','לוח '+T*10+' מ״מ (הצעה)'],['חזיתות',n+' דלתות'],['מדפים בכל תא',shelves],['חומר, גוון ופרזול','לבחירת המזמין']]);
 return{sc,body:`<div class="scale" data-sc="${sc}"></div>`+svgAt(sc,[-f*7,-f*6,w+d+f*19,y3+d+f*11],o,'el'),side:'<h4>נתוני הפריט</h4>'+spec}}
/* typical construction details, schematic */
function details(){const f=1.3,T='#111',R=(x,y,w,h,fill)=>rect([x,y,w,h],fill,`stroke="${T}" stroke-width=".25"`),P=pats(3),
  lead=(items,x)=>items.map(([px,py,t],k)=>{const y=6+k*8;return`<path d="M${px} ${py}L${x-4} ${y}H${x}" fill="none" stroke="#666" stroke-width=".18"/><circle cx="${px}" cy="${py}" r=".6"/><text x="${x+1}" y="${y+f*.35}" font-size="${f*1.7}" direction="rtl" text-anchor="end">${t}</text>`}).join(''),
  box=(t,body)=>`<div><h3>${t}</h3><svg class="dr" viewBox="0 0 130 70" style="--w:150mm;--h:80.8mm" direction="rtl">${P}${body}</svg></div>`;
 const out=[];
 if(D.rooms.some(r=>tileOf(r).wet))out.push(box('פרט 1 – איטום רצפה וקיר בחדר רטוב',R(4,4,14,62,'url(#p-blk)')+R(4,52,62,14,'url(#p-conc)')+R(20,44,46,8,'url(#p-gyp)')+R(22,39,44,4,'#eee')+R(20,6,3,37,'#eee')+`<path d="M18 16V52H66" stroke="${BLUE}" stroke-width="1.4" fill="none"/>`+
  lead([[10,20,'קיר'],[18,26,'יריעת / ציפוי איטום, עולה על הקיר'],[21.5,32,'דבק וחיפוי קרמיקה'],[44,41,'אריח בשיפוע לניקוז'],[40,48,'מילוי / מדה'],[30,52,'איטום על תקרת הבטון'],[30,60,'תקרת בטון'],[19,49,'רולקה בפינה']],78)));
 out.push(box('פרט 2 – מחיצת גבס (חתך אופקי)',R(8,20,56,2.5,'#eee')+R(8,34.5,56,2.5,'#eee')+[10,34,58].map(x=>`<path d="M${x+4} 22.5h-4v12h4" stroke="${T}" stroke-width=".7" fill="none"/>`).join('')+`<path d="M15 29q4-6 8 0t8 0M39 29q4-6 8 0t8 0" stroke="#999" stroke-width=".5" fill="none"/>`+
  lead([[20,21,'לוח גבס (ירוק בחדר רטוב)'],[34,30,'ניצב פח מגולוון'],[47,27,'בידוד אקוסטי'],[30,36,'לוח גבס, שפכטל וצבע']],78)));
 out.push(box('פרט 3 – קיר בלוקים (חתך אופקי)',R(8,20,56,3,'#eee')+R(8,23,56,16,'url(#p-blk)')+R(8,39,56,3,'#eee')+[26,46].map(x=>`<path d="M${x} 23v16" stroke="${T}" stroke-width=".8"/>`).join('')+
  lead([[20,21.5,'טיח ושפכטל'],[36,30,'בלוק בנייה'],[46,34,'מישק מלט'],[30,40.5,'טיח ושפכטל']],78)));
 out.push(box('פרט 4 – חלון בקיר חוץ (חתך אנכי)',R(20,2,20,14,'url(#p-conc)')+R(20,54,20,14,'url(#p-ext)')+R(27,16,6,5,'#bbb')+R(27,49,6,5,'#bbb')+`<path d="M29 21V49M31 21V49" stroke="${BLUE}" stroke-width=".5"/>`+R(17,51,11,3,'#ddd')+R(32,53,13,2.5,'#999')+
  lead([[30,8,'משקוף בטון'],[30,18,'מסגרת אלומיניום, לפי יצרן'],[31,35,'זיגוג'],[20,52,'אדן פנימי'],[42,54,'אדן חוץ בשיפוע'],[27,53,'איטום היקפי'],[36,62,'קיר חוץ']],62)));
 return`<div class="pair details">${out.join('')}</div>`}
/* furniture and air-conditioning layouts: proposals only, placed clear of doors, openings and fixed units */
const hit=(a,b)=>a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
function wallBox(r,side,pos,w,d){return hz(side)?[r.x+pos,side==='top'?r.y:r.y+r.h-d,w,d]:[side==='left'?r.x:r.x+r.w-d,r.y+pos,d,w]}
function furniture(){const out=[];D.rooms.forEach((r,i)=>{if(tileOf(r).wet)return;const n=r.name,busy=D.units.filter(u=>u.room===i+1).map(unitRect);
  const doors=[],ops=[];for(const side of Object.keys(S))for(const o of opensOn(i,side)){const door=o.id[0]==='D';(door?doors:ops).push(wallBox(r,side,o.pos,o.width,door?o.width+10:5))}
  for(const u of D.units)if(u.room===i+1){const q=unitRect(u);busy.push([q[0]-60,q[1]-60,q[2]+120,q[3]+120])}
  const list=/שינה|הורים|ילד|ממ/.test(n)?[[/ילד|ממ/.test(n)?'מיטת יחיד':'מיטה זוגית',/ילד|ממ/.test(n)?90:160,200,'bed'],['ארון בגדים',150,60,'ward'],['שידה',90,45,'box']]:/סלון/.test(n)?[['ספה תלת מושבית',220,95,'sofa'],['מזנון',180,45,'box'],['שולחן אוכל',160,90,'table'],['כורסה',80,80,'arm']]:/עבודה|משרד/.test(n)?[['שולחן עבודה',140,70,'box'],['ספרייה',120,35,'box']]:[];
  for(const[t,w,d,k]of list){let done=false;
   if(k==='table')for(let y=r.h-d-40;y>=40&&!done;y-=10)for(let x=50;x<=r.w-w-50;x+=10){const q=[r.x+x,r.y+y,w,d],c=[q[0]-20,q[1]-40,w+40,d+80];if([...doors,...busy].some(b=>hit(c,b)))continue;out.push({i,t,w,d,k,q,side:'top',pos:x});busy.push(c);done=true;break}
   if(k==='table')continue;for(const strict of[true,false]){if(done||(!strict&&k==='ward'))break;for(const side of['top','left','right','bottom']){if(done)break;const len=hz(side)?r.w:r.h,across=hz(side)?r.h:r.w;if(w>len||d+60>across)continue;const gap=k==='table'?70:0;
      for(let p=0;p<=len-w;p+=10){const q=wallBox(r,side,p,w,d);if(gap){q[hz(side)?1:0]+=(side==='top'||side==='left')?gap:-gap}
        const c=k==='table'?[q[0]-45,q[1]-45,q[2]+90,q[3]+90]:q;if([...doors,...busy,...(strict?ops:[])].some(b=>hit(c,b)))continue;out.push({i,t,w,d,k,q,side,pos:p});busy.push(c);done=true;break}}}}
  /* pieces that belong beside another piece */
  for(const it of out.filter(x=>x.i===i&&(x.k==='sofa'||x.k==='bed'))){const add=(t,w,d,k,pos,off)=>{if(pos<0||pos+w>(hz(it.side)?r.w:r.h))return;const q=wallBox(r,it.side,pos,w,d),s=it.side==='top'||it.side==='left'?1:-1;q[hz(it.side)?1:0]+=s*off;if([...doors,...busy.filter(b=>b[2]<200||b[3]<200)].some(b=>hit(q,b)&&!hit(b,it.q))||out.some(x=>x!==it&&hit(q,x.q)))return;out.push({i,t,w,d,k,q,side:it.side,pos})};
   if(it.k==='sofa')add('שולחן קפה',100,55,'coffee',it.pos+(it.w-100)/2,it.d+35);else{add('שידת לילה',45,40,'night',it.pos-48,0);add('שידת לילה',45,40,'night',it.pos+it.w+3,0)}}});return out}
function acUnits(){const out=[];D.rooms.forEach((r,i)=>{if(tileOf(r).wet)return;const sides=Object.keys(S).sort((a,b)=>(segments(i,a).some(x=>x.j<0)?0:1)-(segments(i,b).some(x=>x.j<0)?0:1));
  for(const side of sides){const len=hz(side)?r.w:r.h,taken=[...opensOn(i,side).map(o=>[o.pos-10,o.pos+o.width+10]),...D.units.filter(u=>u.room===i+1&&u.side===side&&u.z+u.height>roomH(r)-60).map(u=>[u.pos,u.pos+u.width])];
    for(let p=20;p<=len-110;p+=10)if(!taken.some(([a,b])=>p<b&&p+90>a)){out.push({i,side,pos:p,q:wallBox(r,side,p,90,22),h:roomH(r)-45});return}}});return out}
function furnDraw(it,f,label=true){const[x,y,w,h]=it.q,st=`fill="#fff" stroke="#555" stroke-width="${f*.1}"`,thin=`fill="none" stroke="#777" stroke-width="${f*.06}"`,R=(a,b,c,d,e='',s=st)=>`<rect x="${a}" y="${b}" width="${c}" height="${d}" ${e} ${s}/>`,C=(a,b,r,s=thin)=>`<circle cx="${a}" cy="${b}" r="${r}" ${s}/>`;
 let g=it.k==='coffee'?R(x,y,w,h,'rx="22"'):R(x,y,w,h,it.k==='arm'?'rx="14"':'');
 /* local frame: u along the wall, v away from it */
 const L=(u,v,a,b,e='rx="6"')=>{let X=x+u,Y=y+v,W=a,H_=b;if(it.side==='bottom')Y=y+h-v-b;if(it.side==='left'){X=x+v;Y=y+u;W=b;H_=a}if(it.side==='right'){X=x+w-v-b;Y=y+u;W=b;H_=a}return R(X,Y,W,H_,e)};
 if(it.k==='bed'){const n=it.w>120?2:1;for(let k=0;k<n;k++)g+=L(8+k*(it.w/n),8,it.w/n-16,38,'rx="12"');g+=L(0,62,it.w,it.d-62,'')+L(0,62,it.w,28,'')}
 if(it.k==='sofa')g+=L(0,0,it.w,22)+L(0,22,20,it.d-22)+L(it.w-20,22,20,it.d-22)+[0,1,2].map(k=>L(20+k*(it.w-40)/3,22,(it.w-40)/3,it.d-26,'rx="10"')).join('');
 if(it.k==='arm')g+=L(0,0,it.w,20)+L(0,20,15,it.d-20)+L(it.w-15,20,15,it.d-20)+L(15,20,it.w-30,it.d-24,'rx="10"');
 if(it.k==='coffee')g+=C(x+w/2,y+h/2,9);
 if(it.k==='night')g+=C(x+w/2,y+h/2,13)+C(x+w/2,y+h/2,4);
 if(it.k==='ward')g+=`<path d="M${x} ${y}L${x+w} ${y+h}M${x+w} ${y}L${x} ${y+h}" ${thin}/>`;
 if(it.k==='box'&&it.t==='מזנון')g+=L((it.w-120)/2,8,120,7,'');
 if(it.k==='table'){const hzt=hz(it.side),chair=(a,b,dir)=>{const s=36,bx=dir==='l'?a:dir==='r'?a+s-7:a,by=dir==='t'?b:dir==='b'?b+s-7:b;return R(a,b,s,s,'rx="10"')+(dir==='t'||dir==='b'?R(bx,by,s,7,'rx="3"'):R(bx,by,7,s,'rx="3"'))};
  for(let k=0;k<3;k++)for(const e of[0,1])g+=hzt?chair(x+(k+.5)*w/3-18,e?y+h+4:y-40,e?'b':'t'):chair(e?x+w+4:x-40,y+(k+.5)*h/3-18,e?'r':'l')}
 return g+(label&&it.k!=='night'?txt(x+w/2,y+h/2,it.t,f*.8,'#111')+txt(x+w/2,y+h/2+f*1.1,it.w+'×'+it.d,f*.75,'#555'):'')}
/* finishes, fittings and bill of quantities */
const area=cm2=>(cm2/1e4).toFixed(1);
const wallNet=(i)=>{const r=D.rooms[i];return Math.max(0,2*(r.w+r.h)*roomH(r)-Object.keys(S).flatMap(s=>opensOn(i,s)).reduce((a,o)=>a+o.width*o.height,0))};
function finishes(){const rows=D.rooms.map((r,i)=>{const t=tileOf(r),low=roomH(r)<H();return[r.name,t.wet?'F2':'F1',t.wet?'W2':'W1',low?'C2':'C1',area(r.w*r.h),area(wallNet(i)),(roomH(r)/100).toFixed(2)]});
 return'<div><h3>טבלת גמרים לפי חדר</h3>'+tbl(['חדר','רצפה','קירות','תקרה','מ״ר רצפה','מ״ר קירות','גובה (מ׳)'],rows)+'<h3>מקרא קודי גמר</h3>'+tbl(['קוד','תיאור','לבחירת המזמין','אושר'],[['F1','גרניט פורצלן 80×80','דגם וגוון','☐'],['F2','אריח נגד החלקה 30×30','דגם וגוון','☐'],['W1','טיח / שפכטל וצבע','גוון וסוג צבע','☐'],['W2','חיפוי קרמיקה 20×20 לכל הגובה','דגם, גוון ורובה','☐'],['C1','תקרה קיימת, תיקונים וצבע','גוון','☐'],['C2','הנמכת גבס (ירוק בחדר רטוב) וצבע','גוון','☐']])+'</div>'}
function fittings(){const g={};for(const u of D.units){const k=[UT[u.type],D.rooms[u.room-1].name,u.width+'×'+u.depth+'×'+u.height].join('|');g[k]=(g[k]||0)+1}
 const rows=Object.entries(g).map(([k,n])=>{const[t,room,size]=k.split('|');return[t,room,size,n,'הוזן']});
 D.units.forEach(u=>{const room=D.rooms[u.room-1].name;if(!tileOf(D.rooms[u.room-1]).wet)return;for(const t of u.type==='vanity'?['מראה','ברז כיור','כיור מונח']:u.type==='wc'?['מיכל הדחה סמוי ולחצן']:u.type==='bath'?['ראש מקלחת','אינטרפוץ ומזלף']:[])rows.push([t,room,'לפי ספק',1,'הצעה'])});
 for(const x of furniture())rows.push([x.t,D.rooms[x.i].name,x.w+'×'+x.d,1,'הצעה']);
 for(const a of acUnits())rows.push(['מזגן עילי',D.rooms[a.i].name,'לפי חישוב תפוקה',1,'הצעה']);
 return rows.map((r,i)=>[i+1,...r,'☐'])}
function boq(){const n=t=>D.points.filter(q=>q.type===t).length,sum=a=>a.reduce((s,v)=>s+v,0),wet=D.rooms.map((r,i)=>({r,i,w:tileOf(r).wet}));
 const items=[['פירוק והריסה','הריסת קיר ופינוי','מ״ר',area(sum((D.demolish||[]).map(d=>d.len*H())))],['פירוק והריסה','פירוק ריצוף ופנלים','מ״ר',area(sum(D.rooms.map((r,i)=>stripOf(i).includes('floor')?r.w*r.h:0)))],['פירוק והריסה','פירוק חיפוי קרמיקה','מ״ר',area(sum(D.rooms.map((r,i)=>stripOf(i).includes('tiles')?wallNet(i):0)))],
  ['פירוק והריסה','פירוק כלים סניטריים (לפי חדר)','קומפ׳',D.rooms.filter((r,i)=>stripOf(i).includes('san')).length],['פירוק והריסה','פירוק מטבח קיים','קומפ׳',D.rooms.filter((r,i)=>stripOf(i).includes('kit')).length],['פירוק והריסה','פירוק דלתות וחלונות','יח׳',opsOut().length],
  ['בנייה','קיר חדש (בלוק / גבס)','מ״ר',area(sum(D.points.filter(q=>q.type==='build').map(q=>Math.hypot(q.x2-q.x,q.y2-q.y)*H())))],
  ['איטום','איטום רצפה וקירות בחדרים רטובים (עד 20 ס״מ)','מ״ר',area(sum(wet.filter(x=>x.w).map(({r})=>r.w*r.h+2*(r.w+r.h)*20)))],
  ['ריצוף','אריחי F1 כולל 10% פחת','מ״ר',area(sum(wet.filter(x=>!x.w).map(({r})=>r.w*r.h*1.1)))],['ריצוף','אריחי F2 נגד החלקה כולל 10% פחת','מ״ר',area(sum(wet.filter(x=>x.w).map(({r})=>r.w*r.h*1.1)))],
  ['חיפוי','קרמיקה W2 כולל 10% פחת','מ״ר',area(sum(wet.filter(x=>x.w).map(({i})=>wallNet(i)*1.1)))],['צבע','קירות W1','מ״ר',area(sum(wet.filter(x=>!x.w).map(({i})=>wallNet(i))))],
  ['תקרה','הנמכת גבס','מ״ר',area(sum(wet.filter(({r})=>roomH(r)<H()).map(({r})=>r.w*r.h)))],['ריצוף','פנלים','מ׳',(sum(wet.filter(x=>!x.w).map(({r,i})=>2*(r.w+r.h)-sum(Object.keys(S).flatMap(s=>opensOn(i,s)).filter(o=>o.sill===0).map(o=>o.width))))/100).toFixed(1)],
  ['חשמל','נקודת שקע','יח׳',n('sock')],['חשמל','נקודת מפסק','יח׳',n('sw')],['חשמל','נקודת תאורה','יח׳',n('light')],['חשמל','נקודת תקשורת','יח׳',n('com')],['אינסטלציה','נקודת מים (קרים / חמים)','יח׳',n('cold')+n('hot')],['אינסטלציה','נקודת ניקוז','יח׳',n('drain')],
  ['מיזוג','נקודת מזגן עילי כולל ניקוז (הצעה)','יח׳',acUnits().length],['אלומיניום','חלונות – לפי רשימה','יח׳',D.openings.filter(o=>o.id[0]==='W').length],['דלתות','דלתות – לפי רשימה','יח׳',D.openings.filter(o=>o.id[0]==='D').length],
  ['נגרות','ארונות מטבח (תחתונים ועליונים)','מ׳',(sum(D.units.filter(u=>u.type==='base'||u.type==='upper').map(u=>u.width))/100).toFixed(1)]];
 return items.filter(x=>+x[3]>0).map((x,i)=>[i+1,...x,' ',' '])}
/* what must be measured and approved before work starts */
function checklist(){const site=D.rooms.map((r,i)=>[r.name,'אורך '+r.w+' · רוחב '+r.h+' · גובה '+roomH(r)+' · אלכסון '+Math.round(Math.hypot(r.w,r.h)),' ','☐']);
 const appr=[['כל פריט המסומן "הצעה" (ריהוט, כלים, מזגנים, אריחים)','מזמין'],...((D.demolish||[]).length?[['הריסת קירות: לוודא שאינם נושאים','קונסטרוקטור']]:[]),['עומס, לוח חשמל והארקה','חשמלאי מוסמך'],['תפוקת מזגנים, מיקום מעבה וניקוז','טכנאי מיזוג'],['מיקום קולטנים ושיפועי ניקוז','אינסטלטור'],['פרטי איטום ובדיקת הצפה','יועץ / קבלן איטום'],['מידות נגרות אחרי חיפוי','נגר']];
 return'<div><h3>מדידות לאימות בשטח לפני ביצוע (ס״מ)</h3>'+tbl(['חדר','מידה בתוכנית (אלכסון מחושב לחדר ישר־זווית)','נמדד בשטח','תקין'],site)+'<h3>אישורים לפני תחילת עבודה</h3>'+tbl(['נושא','באחריות','חתימה ותאריך'],appr.map(a=>[...a,' ']))+'</div>'}
/* quantities for pricing: an estimate from the entered sizes */
function quantities(){const m=v=>(v/1e4).toFixed(1);let F=0,P=0,T=0;const rows=D.rooms.map((r,i)=>{const h=roomH(r),ops=Object.keys(S).flatMap(s=>opensOn(i,s)),wall=Math.max(0,2*(r.w+r.h)*h-ops.reduce((s,o)=>s+o.width*o.height,0)),wet=/רחצה|שירותים/.test(r.name);F+=r.w*r.h;if(wet)T+=wall;else P+=wall;
  return[r.name,m(r.w*r.h),wet?'—':m(wall),wet?m(wall):'—',((2*(r.w+r.h)-ops.filter(o=>o.sill===0).reduce((s,o)=>s+o.width,0))/100).toFixed(1)]});
 const count=t=>D.points.filter(q=>q.type===t).length,kit=D.units.filter(u=>u.type==='base').reduce((s,u)=>s+u.width,0),walls=D.points.filter(q=>q.type==='build').reduce((s,q)=>s+Math.hypot(q.x2-q.x,q.y2-q.y)*H(),0),dem=(D.demolish||[]).reduce((s,d)=>s+d.len*H(),0);
 return tbl(['חדר','רצפה מ״ר','צבע קירות מ״ר','חיפוי קירות מ״ר','היקף לפנלים מ׳'],[...rows,['סה״כ',m(F),m(P),m(T),'—']])
 +tbl(['פריט','כמות'],[['ריצוף כולל 10% פחת (מ״ר)',m(F*1.1)],['הריסה (מ״ר קיר)',m(dem)],['בנייה חדשה (מ״ר)',m(walls)],['שקעים',count('sock')],['מפסקים',count('sw')],['נקודות תאורה',count('light')],['נקודות מים',count('cold')+count('hot')],['נקודות ניקוז',count('drain')],['דלתות',D.openings.filter(o=>o.id[0]==='D').length],['חלונות',D.openings.filter(o=>o.id[0]==='W').length],['ארונות מטבח תחתונים (מ׳)',(kit/100).toFixed(1)]])
 +'<p>אומדן לתמחור בלבד. בחדרים רטובים חושב חיפוי לכל גובה הקיר. אינו כתב כמויות.</p>'}
function problems(){const p=[];if(!D.rooms.length)p.push('אין חדרים');if(!(H()>150))p.push('חסר גובה תקרה');
 D.rooms.forEach((r,i)=>{if(![r.x,r.y,r.w,r.h].every(num)||r.w<=0||r.h<=0)p.push('חדר '+(i+1)+': מידות לא תקינות')});
 for(const o of D.openings){const r=D.rooms[o.room-1];if(!r||o.id[0]!=='D'||o.swing==='out')continue;const q=wallBox(r,o.side,o.pos+2,o.width-4,o.width-4);if(D.units.some(u=>u.room===o.room&&u.type!=='upper'&&hit(q,unitRect(u))))p.push(o.id+': הדלת נפתחת לתוך ארון או כלי. לשנות צד ציר, כיוון פתיחה או מיקום')}
 D.openings.forEach(o=>{const r=D.rooms[o.room-1];if(!r||![o.pos,o.width,o.height,o.sill].every(num))p.push('פתח '+o.id+': נתון חסר');else if(o.pos<0||o.pos+o.width>line(r,o.side).len||o.sill+o.height>H())p.push('פתח '+o.id+': חורג מהקיר')});
 D.units.forEach((u,n)=>{const r=D.rooms[u.room-1];if(!r||![u.pos,u.width,u.depth,u.z,u.height].every(num))p.push('ריהוט '+(n+1)+': נתון חסר');else if(u.pos<0||u.pos+u.width>line(r,u.side).len||u.z+u.height>roomH(r))p.push('ריהוט '+(n+1)+': חורג מהקיר')});
 D.points.forEach((q,n)=>{if(![q.x,q.y].every(num)||(q.type==='build'&&![q.x2,q.y2].every(num)))p.push('פריט '+(n+1)+' בטבלה 3: חסר מיקום')});
 if(D.meta.cx===''||D.meta.cx==null||D.meta.cy===''||D.meta.cy==null)p.push('חסר מיקום לחתכים');return p}
/* ---------- sheets ---------- */
const tileOf=r=>/רחצה|שירותים|מרפסת/.test(r.name)?{wet:true,s:30,name:'ריצוף נגד החלקה'}:{wet:false,s:80,name:'גרניט פורצלן'};
const NOTES=['כל המידות בס״מ והמפלסים במטרים. ±0.00 = פני ריצוף מתוכנן.','אין למדוד מהשרטוט. בסתירה קובעת המידה הכתובה.','על הקבלן לאמת את כל המידות בשטח, ולדווח על כל אי התאמה לפני ביצוע והזמנה.','UK = תחתית פתח, OK = ראש פתח, h = גובה מהרצפה.','עובי וחומר הקירות כפי שהוזנו, ודורשים אימות.'];
const TRADE={demo:['ניתוק מים, חשמל וגז לפני תחילת הפירוק.','פירוק ופינוי כולל ריצוף, פנלים, משקופים וכלים סניטריים באזור העבודה.','אין להרוס בטון, עמוד, קורה או קיר נושא ללא אישור מהנדס.'],
 cons:['איטום חדרים רטובים לפי התקן, כולל בדיקת הצפה.','לתאם הכנות לתשתיות לפי תוכניות החשמל והאינסטלציה.','גמר קירות, צבע ומשקופים לפי בחירת המזמין.'],
 floor:['סוג, מידה וגוון אריח לבחירת המזמין. המידות בגיליון הן הצעה.','שיפוע לניקוז בחדרים רטובים ובמקלחת.','להזמין אריחים עם 10% פחת לפחות.'],
 ceil:['המספר ליד גוף תאורה הוא מעגל ההדלקה (לפי חדר).','סוג הגופים לבחירת המזמין. לתאם עם מיזוג אוויר לפני סגירת תקרה.'],
 elect:['ביצוע על ידי חשמלאי מוסמך, לפי חוק החשמל והתקנות.','המידות לאורך הקיר הן למרכז האביזר.'],
 inst:['המידה היא למרכז הניקוז. מים קרים וחמים 10 ס״מ מכל צד.','בדיקת לחץ ואטימות לפני כיסוי הצנרת.']};
const demoKey=()=>{const sw=(id,t)=>`<div class="k">${swatch(id)} ${t}</div>`;const all=[...new Set(D.rooms.flatMap((r,i)=>stripOf(i)))],work=[...all.map(k=>'פירוק ופינוי '+STRIP[k]),...(opsOut().some(o=>o.id[0]==='D')?['פירוק ופינוי דלתות ומשקופים']:[]),...(opsOut().some(o=>o.id[0]==='W')?['פירוק ופינוי חלונות על כל רכיביהם']:[])];
 return(all.includes('floor')?sw('demfloor','ריצוף לפירוק'):'')+(opsOut().length?sw('dem','דלת / חלון לפירוק'):'')+(work.length?'<h4>עבודות פירוק</h4><ul>'+work.map(w=>`<li>${w}</li>`).join('')+'</ul>':'')};
const wallKey=ms=>ms.length?'<h4>מקרא קירות</h4>'+ms.map(m=>`<div class="k">${swatch(m)} ${MAT[m]}</div>`).join(''):'';
const symKey=l=>l.length?'<h4>מקרא סימונים</h4>'+[...new Set(l.map(q=>q.type))].map(t=>`<div class="k"><svg viewBox="-13 -12 30 24" class="sw">${(SYM[t]||SYM.sock)(0,0,9)}</svg> ${PT[t]} × ${l.filter(q=>q.type===t).length}</div>`).join(''):'';
const tagKey='<div class="k"><svg viewBox="-20 -18 40 36" class="sw">'+tag(0,0,{id:'W',width:0,height:0,sill:0},12,false)+'</svg> אלומיניום – ראו רשימה</div><div class="k"><svg viewBox="-20 -18 40 36" class="sw">'+tag(0,0,{id:'D',width:0,height:0,sill:0},12,false)+'</svg> דלת – ראו רשימה</div>';
const usedMats=()=>[...new Set([...D.rooms.flatMap((r,i)=>Object.keys(S).flatMap(s=>segments(i,s).map(g=>g.m))),...D.points.filter(q=>q.type==='build').map(q=>q.mat)])];
const oldMats=()=>usedMats().filter(m=>!m.startsWith('new'));
/* door and window lists: one card per size */
function cards(kind){const g={};for(const o of D.openings.filter(o=>o.id[0]===kind))(g[[o.width,o.height,o.sill]]??=[]).push(o);return Object.values(g)}
function card(list){const o=list[0],al=o.id[0]==='W',W=o.width,H1=o.height,top=o.sill+H1,f=Math.max(W,top)/22;
 let g=`<rect x="0" y="${-top}" width="${W}" height="${H1}" fill="#fff" stroke="#111" stroke-width="${f*.3}"/><rect x="${f*.5}" y="${-top+f*.5}" width="${W-f}" height="${H1-f}" fill="${al?'#e3f0f6':'#f1e6d8'}" stroke="#111" stroke-width="${f*.1}"/>`;
 g+=al&&W>=100?`<path d="M${W/2} ${-top}v${H1}" stroke="#111" stroke-width="${f*.2}"/>`:al?'':`<circle cx="${W-f*1.6}" cy="-100" r="${f*.35}" fill="#111"/>`;
 g+=`<path d="M${-f*3} 0H${W+f*3}" stroke="#111" stroke-width="${f*.2}"/>`+chain('x',f*2,[0,W],f)+chain('y',-f*2,o.sill?[-top,-o.sill,0]:[-top,0],f);
 return`<div class="item"><h3>${list.map(code).join(', ')}</h3><svg viewBox="${-f*5} ${-top-f*2} ${W+f*8} ${top+f*6}">${g}</svg><table>${[['מידות',W+' × '+H1+(o.sill?' · UK '+o.sill:'')],['תיאור',al?'חלון אלומיניום, פתיחה לבחירה':'דלת, כיוון פתיחה לפי תוכנית'],['גמר','לבחירת המזמין'],al?['זכוכית','לפי יצרן ובכפוף לתקן']:['משקוף','לפי יצרן'],['הערה','לאמת מידות בשטח לפני הזמנה'],['כמות',list.length]].map(([a,b])=>`<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('')}</table></div>`}
function lightTable(){return'<h4>גופי תאורה</h4>'+tbl(['מעגל','חדר','כמות'],D.rooms.map((r,i)=>[i+1,r.name,D.points.filter(q=>q.type==='light'&&roomAt(q)===i).length]).filter(x=>x[2]))}
function floorTable(){return'<h4>מקרא ריצוף</h4>'+tbl(['חדר','אריח','מ״ר','כולל פחת'],D.rooms.map(r=>{const t=tileOf(r),a=r.w*r.h/1e4;return[r.name,t.s+'×'+t.s,a.toFixed(1),(a*1.1).toFixed(1)]}))}
function titleBlock(s,sc,date){const m=D.meta,bar=sc?`<div class="row"><svg style="width:${2000/sc}mm;height:3mm" viewBox="0 0 200 14" preserveAspectRatio="none"><path d="M0 2h200v10H0z" fill="#fff" stroke="#111"/><path d="M0 2h50v10H0zM100 2h50v10h-50z" fill="#111"/></svg><span>0–2 מ׳</span></div>`:'';
 return`<div class="tb"><div><b>${esc(m.office||'HedvaCAD')}</b><br>${esc([m.phone,m.mail].filter(Boolean).join(' · '))}</div>
 <div><span>שם התוכנית</span><br><b class="big">${esc(s.t)}</b></div><div><span>פרויקט</span> <b>${esc(m.proj||'ללא שם')}</b></div>
 <div class="row"><span>תאריך</span>${date}<span>עדכון</span>—</div><div class="row"><span>קנ״מ</span>${sc?'1:'+sc+' (A3, 100%)':'ללא'}<span>צפון</span>${esc(m.north||'לא נמסר')}</div>${bar}
 <div class="row"><span>☒ לעיון</span><span>☐ לאישור</span><span>☐ למכרז</span><span>☐ לביצוע</span></div>
 <table><tr><th>תפוצה</th><th>מזמין</th><th>קבלן</th><th>חשמל</th><th>אינסט׳</th><th>מיזוג</th><th>קונסט׳</th></tr><tr><td>תאריך</td><td></td><td></td><td></td><td></td><td></td><td></td></tr></table>
 <table><tr><th>מהדורה</th><th>תאריך</th><th>מהות העדכון</th></tr><tr><td>00</td><td>${date}</td><td>הפקה ראשונה</td></tr><tr><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td></tr></table>
 <div class="fine red">לתיאום ולתמחור בלבד, לא לביצוע עד לבדיקת איש מקצוע. נערך לפי מידות שמסר הלקוח, ללא מדידה בשטח.</div>
 <div class="row"><span>חתימת המזמין</span><span>________</span><span>בדק/ה</span><span>______</span></div>
 <div class="row"><b class="big">${s.id}</b><span>גיליון ${s.no} מתוך ${s.of}</span></div></div>`}
function makeSheets(){
 const date=new Date().toLocaleDateString('he-IL'),pts=ts=>D.points.filter(q=>ts.includes(q.type));
 const b=pts(['build']),el=pts(['sock','sw','com']),ce=pts(['light','sw']),w=pts(['cold','hot','drain']),list=[];
 const add=(id,t,body,side='',notes=[])=>list.push({id,t,body,side,notes});
 const dem=hasDemo(),walls=wallKey(usedMats()),img=shots3();
 add('EX_0','תוכנית מצב קיים',plan({mode:'exist'}),wallKey(oldMats())+tagKey);
 if(dem)add('DEMO_0','תוכנית הריסה',plan({mode:'demolish',cuts:true}),wallKey([...oldMats(),...((D.demolish||[]).length?['dem']:[])])+demoKey(),TRADE.demo);
 add('CONS_0','תוכנית בינוי',plan({pts:b,cuts:true}),walls+tagKey,TRADE.cons);
 add('FURN_0','תוכנית ריהוט (הצעה)',plan({mode:'furn'}),wallKey(usedMats()),['הריהוט הוא הצעה להמחשת העמדה ומעברים, אינו חלק מביצוע הקבלן.','לוודא מידות לפני רכישה.']);
 add('FF_0','תוכנית ריצוף',plan({mode:'floor'}),floorTable(),TRADE.floor);
 add('CEIL_0','תוכנית תקרה ומאור',plan({pts:ce,mode:'ceil'}),symKey(ce)+lightTable(),TRADE.ceil);
 add('ELECT_0','תוכנית חשמל ותקשורת',plan({pts:el,mode:'points'}),symKey(el),TRADE.elect);
 add('INST_0','תוכנית אינסטלציה',plan({pts:w,mode:'points'}),symKey(w),TRADE.inst);
 add('AC_0','תוכנית מיזוג אוויר (הצעה)',plan({mode:'ac'}),wallKey(usedMats()),['מיקום עקרוני. תפוקה, צנרת, מעבה וניקוז ייקבעו על ידי טכנאי מיזוג.','לתאם עם החשמלאי נקודה ייעודית לפני סגירת קירות.']);
 add('SEC_1','חתך א–א',section('x',+D.meta.cx),'',['עובי תקרה ורצפה לפי ההנחה שהוזנה – לאימות בשטח.']);
 add('SEC_2','חתך ב–ב',section('y',+D.meta.cy),'',['עובי תקרה ורצפה לפי ההנחה שהוזנה – לאימות בשטח.']);
 /* kitchen and bathroom: enlarged plan, then one large elevation per sheet */
 for(const[key,id,t]of[['bath','BATH','אמבטיה'],['kit','KIT','מטבח']]){const i=D.meta[key];if(i==null)continue;const r=D.rooms[i],sides=['top','right','bottom','left'];
  const kf=Math.max(r.w,r.h)/14,kp=n=>`<h4>מפתח חזיתות</h4><svg viewBox="${-kf*2} ${-kf*2} ${r.w+kf*4} ${r.h+kf*4}" style="width:100%;max-height:40mm"><rect width="${r.w}" height="${r.h}" fill="#fff" stroke="#111" stroke-width="${kf*.4}"/>${[[r.w/2,kf*1.6],[r.w-kf*1.6,r.h/2],[r.w/2,r.h-kf*1.6],[kf*1.6,r.h/2]].map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="${kf}" fill="${k+1===n?'#ffb489':'#fff'}" stroke="#111" stroke-width="${kf*.12}"/>`+txt(x,y+kf*.4,String(k+1),kf*1.2)).join('')}</svg>`;
  const area=s=>(line(r,s).len*roomH(r)-opensOn(i,s).reduce((a,o)=>a+o.width*o.height,0))/1e4,wet=tileOf(r).wet;
  const q=wet?'<h4>כמויות חיפוי וריצוף</h4>'+tbl(['אזור','מ״ר','כולל פחת'],[...sides.map((s,k)=>['חזית '+(k+1),area(s)]),['ריצוף',r.w*r.h/1e4]].map(([n,a])=>[n,a.toFixed(1),(a*1.1).toFixed(1)])):'';
  const note=['קו מקווקו = ארון עליון.','חיפוי, ארונות וכלים לבחירת המזמין. לאמת מידות לפני הזמנת נגרות.','המידות לקירות לפני חיפוי.'];
  add(id+'_0','תוכנית מוגדלת – '+r.name,roomPlan(i),q+symKey(D.points.filter(p=>['cold','hot','drain'].includes(p.type))),note);
  sides.forEach((s,k)=>{const sc=elevScale(i,s);add(id+'_'+(k+1),'פריסת '+t+' – חזית '+(k+1),`<div class="scale" data-sc="${sc}"></div><div class="pair">${elevation(i,s,sc,k+1)}</div>`,kp(k+1),note)})}
 for(const[kind,id,t]of[['W','ALUM','רשימת אלומיניום'],['D','DOOR','רשימת דלתות']]){const c=cards(kind);for(let k=0;k<c.length;k+=4)add(id+'_'+(k/4+1),t,`<div class="cards">${c.slice(k,k+4).map(card).join('')}</div>`)}
 carpentry().forEach((c,k)=>{const x=carpSheet(c,k+1);add('CRP_C-'+(k+1),'נגרות – '+UT[c[0].type],x.body,x.side,['המידות לתיאום בלבד. הנגר ימדוד בשטח אחרי חיפוי ויגיש תוכנית ייצור לאישור.'])});
 add('DET_1','פרטים טיפוסיים',details(),'',['פרטים עקרוניים, ללא קנה מידה. לביצוע לפי מפרט היועץ והיצרן.']);
 add('QTY','כמויות לתמחור',quantities());
 add('FIN_1','גמרים',finishes(),'',['הקודים מתייחסים לתוכניות ולכתב הכמויות.']);
 const fit_=fittings();for(let k=0;k<fit_.length;k+=22)add('FIX_'+(k/22+1),'רשימת ריהוט, כלים ואביזרים',tbl(['#','פריט','חדר','מידות','כמות','מקור','אושר'],fit_.slice(k,k+22)),'',['"הוזן" = לפי נתוני המזמין. "הצעה" = לאישור המזמין.']);
 add('BOQ_1','כתב כמויות לתמחור קבלן',tbl(['#','פרק','תיאור העבודה','יחידה','כמות','מחיר יחידה','סה״כ'],boq())+'<p>סה״כ לפני מע״מ: ______ &nbsp; מע״מ: ______ &nbsp; סה״כ: ______</p><p>הכמויות מחושבות מהמידות שהוזנו. הקבלן יאמת לפני מתן מחיר.</p>');
 add('CHK_1','בדיקות ואישורים לפני ביצוע',checklist());
 if(img.length)add('3D','הדמיה להמחשה',`<div class="shots">${img.map(u=>`<img src="${u}" alt="הדמיית תלת ממד">`).join('')}</div>`,'',['הריהוט הנייד והגוונים להמחשה בלבד.']);
 list.unshift({id:'COVER',t:'כריכה ורשימת גיליונות',body:'',side:'',notes:[]});
 list[0].body=`<div class="cover"><h1>${esc(D.meta.proj||'פרויקט')}</h1><h2>סט תוכניות לתיאום ולתמחור</h2>${img[0]?`<img src="${img[0]}" alt="">`:''}${tbl(['#','קוד','שם הגיליון'],list.map((x,k)=>[k+1,x.id,x.t]))}</div>`;
 $('out').innerHTML=list.map((s,k)=>{const sc=+(s.body.match(/data-sc="(\d+)"/)||[])[1]||0;s.no=k+1;s.of=list.length;
  return`<div class="sheet" data-name="${esc(s.id+' '+s.t)}"><div class="draw">${s.body}</div><aside>${s.side}${s.notes.length?'<h4>הערות לגיליון</h4><ul>'+s.notes.map(n=>`<li>${n}</li>`).join('')+'</ul>':''}<h4>הערות כלליות</h4><ul>${NOTES.map(n=>`<li>${n}</li>`).join('')}</ul>${titleBlock(s,sc,date)}</aside></div>`}).join('');
}
