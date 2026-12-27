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
 return'<defs>'+p('ext','#d5d5d5',d('#222')+`<path d="M0 0L${f*.6} ${f*.6}" stroke="#222" stroke-width="${f*.05}"/>`)+p('blk','#fff',d('#222'))+p('gyp','#fff',dot('#333'))+p('conc','#333','')+p('newblk','#fbdcd3',d(RED))+p('newgyp','#fbdcd3',dot(RED))+p('dem','#ffd400','')+'</defs>'};
const swatch=m=>`<svg viewBox="0 0 48 20" class="sw">${pats(14)}<rect x="1" y="1" width="46" height="18" fill="url(#p-${m})" stroke="#111"/></svg>`;
/* ---------- drawings ---------- */
function bounds(){const xs=D.rooms.flatMap(r=>[r.x,r.x+r.w]),ys=D.rooms.flatMap(r=>[r.y,r.y+r.h]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
const RED='#c8371a',BLUE='#1456a0';
const txt=(x,y,s,f,c='#111',rot=false,w=400)=>`<text x="${x}" y="${y}" font-size="${f}" fill="${c}" font-weight="${w}" text-anchor="middle" stroke="#fff" stroke-width="${f*.28}" paint-order="stroke" direction="${/^[A-Z+±\-0-9]/.test(s)?'ltr':'rtl'}" ${rot?`transform="rotate(-90 ${x} ${y})"`:''}>${esc(s)}</text>`;
/* a chain of dimensions: horizontal (axis x) or vertical; at = position of the line; marks = coordinates along it */
function chain(axis,at,marks,f,c='#222'){const h=axis==='x',m=[...new Set(marks.map(v=>Math.round(v)))].sort((a,b)=>a-b);if(m.length<2)return'';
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
/* mode: exist | walls | demolish | floor | points | ceil | preview */
function plan({pts=[],mode='walls',cuts=false}={}){const[x0,y0,x1,y1]=outer();
 let sc=50,f,M,W,Hh;for(sc of[50,75,100,150,200]){f=sc*.24;M=f*9;W=x1-x0+M*2;Hh=y1-y0+M*2;if(W*10/sc<=305&&Hh*10/sc<=262)break}
 let g=pats(f),tags='';
 /* walls, then room interiors on top */
 D.rooms.forEach((r,i)=>{for(const side of Object.keys(S)){const L=line(r,side);for(const s of segments(i,side)){const e=s.j<0?s.t:0,a=s.a===L.a?s.a-e:s.a,b=s.b===L.a+L.len?s.b+e:s.b;g+=rect(strip(i,side,a,b,s.t),`url(#p-${s.m})`,`stroke="#111" stroke-width="${f*.14}"`)}}});
 g+=D.rooms.map(r=>rect([r.x,r.y,r.w,r.h],'#fff',`stroke="#111" stroke-width="${f*.1}"`)).join('');
 const demo=mode==='exist'?[]:D.demolish||[];
 for(const d of demo){const r=D.rooms[d.room];if(!r)continue;const L=line(r,d.side),a=L.a+d.from,b=a+d.len,t=wallAt(d.room,d.side,(a+b)/2).t,into=-OUT[d.side];
  if(mode==='demolish'){g+=rect(strip(d.room,d.side,a,b,t),'url(#p-dem)',`stroke="#111" stroke-width="${f*.14}" stroke-dasharray="${f*.5} ${f*.3}"`)+chain(hz(d.side)?'x':'y',L.c+into*f*2,[L.a,a,b,L.a+L.len],f,'#8a6d00')}
  else g+=rect(strip(d.room,d.side,a,b,t),'#fff')}
 /* openings */
 for(const o of D.openings){const r=D.rooms[o.room-1];if(!r)continue;const L=line(r,o.side),s=L.a+o.pos,h=hz(o.side),into=-OUT[o.side],t=wallAt(o.room-1,o.side,s+o.width/2).t;
  const P=(u,v)=>h?`${u} ${L.c+v*into}`:`${L.c+v*into} ${u}`,ln=(d,w=.1)=>`<path d="${d}" stroke="#111" stroke-width="${f*w}" fill="none"/>`;
  g+=rect(strip(o.room-1,o.side,s,s+o.width,t),'#fff')+ln(`M${P(s,0)}L${P(s,-t)}M${P(s+o.width,0)}L${P(s+o.width,-t)}`,.14);
  g+=o.id[0]==='W'?ln(`M${P(s,0)}L${P(s+o.width,0)}M${P(s,-t/2)}L${P(s+o.width,-t/2)}M${P(s,-t)}L${P(s+o.width,-t)}`)
   :ln(`M${P(s,0)}L${P(s,o.width)}`,.28)+`<path d="M${P(s,o.width)}Q${P(s+o.width,o.width)} ${P(s+o.width,0)}" stroke="#777" stroke-width="${f*.1}" fill="none" stroke-dasharray="${f*.5} ${f*.3}"/>`;
  if(mode==='walls'||mode==='demolish'||mode==='exist'){const mid=s+o.width/2,v=f*(h?(into>0?3.6:5.6):6.4)*into;tags+=h?tag(mid,L.c+v,o,f):tag(L.c+v,mid-f,o,f)}}
 /* rooms: name, area, level, clear dimensions */
 if(mode==='floor')D.rooms.forEach((r,i)=>{const t=tileOf(r),a=Math.min(r.w,r.h)*.12+8;let d='';for(let x=r.x+t.s;x<r.x+r.w;x+=t.s)d+=`M${x} ${r.y}v${r.h}`;for(let y=r.y+t.s;y<r.y+r.h;y+=t.s)d+=`M${r.x} ${y}h${r.w}`;
  g+=`<path d="${d}" stroke="${t.wet?'#5f8f9a':'#b0a089'}" stroke-width="${f*.08}" fill="none"/><path d="M${r.x+8} ${r.y+a}V${r.y+8}H${r.x+a}" stroke="${RED}" stroke-width="${f*.3}" fill="none"/>`+txt(r.x+f*5,r.y+f*2.2,'תחילת ריצוף',f*.8,RED)+txt(r.x+r.w*.52,r.y+r.h*.62+f*2.8,t.name+' '+t.s+'×'+t.s,f*.95,'#111')+chain('x',r.y+r.h*(r.w<260?.14:.9),[r.x,r.x+r.w],f)+chain('y',r.x+r.w*.86,[r.y,r.y+r.h],f)});
 D.rooms.forEach((r,i)=>{const cx=r.x+r.w*.52,cy=r.y+r.h*(mode==='ceil'?.4:.62);g+=txt(cx,cy,r.name,f*1.15,'#111',false,700);
  if(mode==='ceil'){g+=`<rect x="${cx-f*3}" y="${cy+f*.5}" width="${f*6}" height="${f*1.5}" rx="${f*.7}" fill="#fff" stroke="${BLUE}" stroke-width="${f*.1}"/>`+txt(cx,cy+f*1.6,'H=+'+(roomH(r)/100).toFixed(2),f,BLUE);if(roomH(r)<H())g+=rect([r.x+8,r.y+8,r.w-16,r.h-16],'none',`stroke="${BLUE}" stroke-width="${f*.2}" stroke-dasharray="${f} ${f*.6}"`)+txt(cx,cy+f*2.8,'הנמכה '+(H()-roomH(r))+' ס״מ',f,BLUE)}
  else g+=txt(cx,cy+f*1.4,'שטח '+(r.w*r.h/1e4).toFixed(2)+' מ״ר · ±0.00',f*.9,'#444');
  if(mode==='walls'||mode==='demolish'||mode==='exist')g+=chain('x',r.y+r.h*(r.w<260?.14:.8),[r.x,r.x+r.w],f)+chain('y',r.x+r.w*.3,[r.y,r.y+r.h],f);
  if(mode==='walls'||mode==='exist')for(const side of Object.keys(S)){const L=line(r,side),ops=opensOn(i,side);if(ops.length)g+=chain(hz(side)?'x':'y',L.c-OUT[side]*f*1.6,[L.a,L.a+L.len,...ops.flatMap(o=>[L.a+Math.max(0,o.pos),L.a+Math.min(L.len,o.pos+o.width)])],f*.9)}});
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
  else if(!WATER.includes(q.type)){g+=(SYM[q.type]||SYM.sock)(q.x,q.y,f*.62);if(num(q.z)&&q.type!=='light'&&mode==='points'){const w=sideOf(q),into=w?-OUT[w.side]:1,off=into*f*3.9;g+=w&&!hz(w.side)?txt(q.x+off,q.y+f*.3,'h='+q.z,f*.8,RED):txt(q.x,q.y+off+f*.3,'h='+q.z,f*.8,RED)}}
  else g+=SYM[q.type](q.x,q.y,f*.62)}
 for(const G of fixtures(pts)){const into=-OUT[G.w.side],h=hz(G.w.side);G.l.forEach((q,k)=>{const t=PT[q.type]+' h='+q.z,c=q.type==='cold'?BLUE:q.type==='hot'?RED:'#111';
  g+=h?txt(G.x,G.y+into*f*(3.7+k*.95)+f*.3,t,f*.8,c):txt(G.x+into*f*5.4,G.y+(k-1)*f*.95,t,f*.8,c)})}
 /* outside: openings, walls and rooms, overall */
 for(const side of Object.keys(S)){const h=hz(side),lo=h?x0:y0,hi=h?x1:y1,edge=side==='top'?y0:side==='bottom'?y1:side==='left'?x0:x1,o=OUT[side],walls=[lo,hi],ops=[];
  D.rooms.forEach((r,i)=>{const seg=segments(i,side).filter(s=>s.j<0);if(!seg.length)return;for(const s of seg)walls.push(s.a,s.b);const L=line(r,side);for(const p of D.openings)if(p.room-1===i&&p.side===side&&seg.some(s=>L.a+p.pos>=s.a&&L.a+p.pos<s.b))ops.push(L.a+p.pos,L.a+p.pos+p.width)});
  const ax=h?'x':'y';let k=2;if(ops.length){g+=chain(ax,edge+o*f*k,[lo,hi,...ops],f);k+=2.4}g+=chain(ax,edge+o*f*k,walls,f);g+=chain(ax,edge+o*f*(k+2.4),[lo,hi],f*1.1)}
 if(cuts){const cx=+D.meta.cx,cy=+D.meta.cy,mark=(x,y,t)=>`<circle cx="${x}" cy="${y}" r="${f}" fill="#fff" stroke="${BLUE}" stroke-width="${f*.15}"/>`+txt(x,y+f*.4,t,f*1.1,BLUE,false,700);
  g+=`<g stroke="${BLUE}" stroke-width="${f*.12}" stroke-dasharray="${f*2} ${f*.6} ${f*.4} ${f*.6}"><path d="M${cx} ${y0-M+f*2}V${y1+M-f*2}"/><path d="M${x0-M+f*2} ${cy}H${x1+M-f*2}"/></g>`+mark(cx,y0-M+f,'א')+mark(cx,y1+M-f,'א')+mark(x0-M+f,cy,'ב')+mark(x1+M-f,cy,'ב')}
 return`<div class="scale" data-sc="${sc}"></div>`+svgAt(sc,[x0-M,y0-M,W,Hh],g+tags,'plan')}
const tbl=(h,rows)=>'<div class="x"><table>'+[h,...rows].map((r,i)=>'<tr>'+r.map(c=>(i?'<td>':'<th>')+esc(c===''||c==null?'חסר':c)+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</table></div>';
/* level mark */
const level=(x,y,t,f)=>`<path d="M${x} ${y}l${-f*.5} ${-f*.8}h${f}zM${x-f*.5} ${y}h${f*5}" stroke="#111" stroke-width="${f*.08}" fill="none"/>`+txt(x+f*2.6,y-f*.25,t,f,'#111');
const lv=cm=>(cm?'+':'±')+(cm/100).toFixed(2);
/* section along a line: axis 'x' means the cut is at constant X */
function section(axis,c){const v=axis==='x',cut=D.rooms.map((r,i)=>({r,i})).filter(({r})=>v?c>r.x&&c<r.x+r.w:c>r.y&&c<r.y+r.h).sort((a,b)=>v?a.r.y-b.r.y:a.r.x-b.r.x);
 if(!cut.length)return'<p>קו החתך אינו עובר בחדר.</p>';
 const near=v?'top':'left',far=v?'bottom':'right',start=v?cut[0].r.y:cut[0].r.x,end=Math.max(...cut.map(({r})=>v?r.y+r.h:r.x+r.w))-start,h=H();
 const sc=fit(end+300,h+220,305,255),f=sc*.24;let g=pats(f),dims='';const xm=[],walls=[];
 const wall=(x,t,m)=>{g+=rect([x,0,t,h],`url(#p-${m})`,`stroke="#111" stroke-width="${f*.14}"`);walls.push(x,x+t)};
 cut.forEach(({r,i},k)=>{const s=(v?r.y:r.x)-start,l=v?r.h:r.w,rh=roomH(r),at=v?c:c,w0=wallAt(i,near,at),w1=wallAt(i,far,at);xm.push(s,s+l);
  if(!k||w0.j<0)wall(s-w0.t,w0.t,w0.m);wall(s+l,w1.t,w1.m);
  if(rh<h){g+=rect([s,0,l,h-rh],'#ddd',`stroke="#111" stroke-width="${f*.1}"`)+txt(s+l/2,(h-rh)/2+f*.4,'הנמכת תקרה',f*.9);dims+=chain('y',s+l-f*1.8,[0,h-rh,h],f)}else dims+=chain('y',s+l-f*1.8,[0,h],f);
  dims+=txt(s+l/2,h*.36,r.name,f*1.15,'#111',false,700)+level(s+l*.35,h,lv(0),f)+level(s+l*.35,h-rh+f*2,'תקרה '+lv(rh),f);
  for(const side of[near,far]){const L=line(r,side),along=(v?c-r.x:c-r.y);for(const o of opensOn(i,side))if(along>o.pos&&along<o.pos+o.width){const t=wallAt(i,side,c).t,px=(side===near?s-t:s+l),y=h-o.sill-o.height,in_=side===near?1:-1,lx=side===near?s+f*3.2:s+l-f*4.4;
   g+=rect([px,y,t,o.height],'#fff',`stroke="${RED}" stroke-width="${f*.14}"`)+`<path d="M${px+t/2} ${y}v${o.height}" stroke="${RED}" stroke-width="${f*.1}"/>`;
   dims+=chain('y',(side===near?s+f*1.4:s+l-f*3.6),[0,y,y+o.height,h],f*.9,RED)+txt(lx+f*2,y+o.height/2,code(o)+' '+uk(o),f*.9,RED,true)}}});
 const seen=[];for(const{r,i}of cut)for(const u of D.units){if(u.room-1!==i)continue;const L=line(r,u.side),fr=u.side==='bottom'||u.side==='right',p=hz(u.side)?L.a+u.pos:(fr?L.c-u.depth:L.c),q=hz(u.side)?(fr?L.c-u.depth:L.c):L.a+u.pos,dx=hz(u.side)?u.width:u.depth,dy=hz(u.side)?u.depth:u.width;
  if(!(v?c>p&&c<p+dx:c>q&&c<q+dy))continue;const x=(v?q:p)-start,w=v?dy:dx,y=h-u.z-u.height;g+=rect([x,y,w,u.height],'#eadbc8',`stroke="#111" stroke-width="${f*.14}"`)+txt(x+w/2,y+u.height/2,UT[u.type],f*.75);
  const k=seen.filter(s=>Math.abs(s-x)<f*4).length;seen.push(x);dims+=chain('x',y-f*.6,[x,x+w],f*.85)+chain('y',x+w+f*(1.2+k*2),[y,y+u.height,h],f*.85)}
 const lo=Math.min(...walls),hi=Math.max(...walls);
 /* slabs, drawn schematically */
 g+=rect([lo,-20,hi-lo,20],'url(#p-conc)')+rect([lo,h,hi-lo,20],'url(#p-conc)');
 return`<div class="scale" data-sc="${sc}"></div>`+svgAt(sc,[lo-f*7,-20-f*2,hi-lo+f*9,h+40+f*7],g+dims+chain('x',h+20+f*2,[...walls,...xm],f)+chain('x',h+20+f*4.4,[lo,hi],f*1.1)+chain('y',lo-f*3,[-20,0,h,h+20],f),'sec')}
/* elevation seen from inside the room; bottom and left walls are mirrored */
function elevation(i,side,sc,num){const keys=[],r=D.rooms[i],L=line(r,side),h=roomH(r),mir=side==='bottom'||side==='left',X=(p,w=0)=>mir?L.len-p-w:p,f=sc*.22;
 let g=rect([0,0,L.len,h],'#fff',`stroke="#111" stroke-width="${f*.2}"`),d='';const xm=[0,L.len],ym=[0,h],px=[0,L.len];
 if(tileOf(r).wet){let t='';for(let x=20;x<L.len;x+=20)t+=`M${x} 0v${h}`;for(let y=h-20;y>0;y-=20)t+=`M0 ${y}h${L.len}`;g+=`<path d="${t}" stroke="#c9d5d8" stroke-width="${f*.06}"/>`}
 const R=(x,y,w,hh,c,lines)=>rect([x,y,w,hh],'none',`stroke="${c}" stroke-width="${f*.14}"`)+lines.map((t,k)=>txt(x+w/2,y+f*(1.3+k*1.15),t,f*.85,c)).join('');
 for(const o of opensOn(i,side)){const x=X(o.pos,o.width),y=h-o.sill-o.height;g+=R(x,y,o.width,o.height,RED,[code(o)+' '+o.width+'/'+o.height,uk(o)]);xm.push(x,x+o.width);ym.push(y,y+o.height)}
 for(const u of D.units)if(u.room-1===i&&u.side===side){const x=X(u.pos,u.width),y=h-u.z-u.height;g+=R(x,y,u.width,u.height,'#111',[UT[u.type]]);xm.push(x,x+u.width);ym.push(y,y+u.height);
   if(['base','upper','tall'].includes(u.type))for(let k=1,n=Math.round(u.width/60);k<n;k++)g+=`<path d="M${x+u.width*k/n} ${y}v${u.height}" stroke="#999" stroke-width="${f*.1}"/>`}
 let n=0;for(const q of D.points)if(q.type!=='build'&&q.type!=='light'){const w=hz(side)?q.y:q.x,al=(hz(side)?q.x:q.y)-L.a;
  if(Math.abs(w-L.c)<=2&&al>=0&&al<=L.len){n++;const x=X(al),y=h-q.z;px.push(x);ym.push(y);g+=`<circle cx="${x}" cy="${y}" r="${f*.55}" fill="${['cold','drain'].includes(q.type)?BLUE:RED}"/><text x="${x}" y="${y+f*.28}" font-size="${f*.75}" fill="#fff" text-anchor="middle">${n}</text>`;keys.push(n+'. '+PT[q.type]+' h='+q.z)}}
 d+=chain('x',h+f*1.7,xm,f)+(n?chain('x',h+f*4,px,f*.9,RED):'')+chain('y',-f*1.5,ym,f)+chain('y',L.len+f*1.7,[0,h],f)+level(L.len+f*3,h,lv(0),f*.8)+level(L.len+f*3,0,lv(h),f*.8);
 return`<div><h3>חזית ${num} – קיר ${S[side]}</h3>`+svgAt(sc,[-f*3.8,-f*1.5,L.len+f*11.5,h+f*(n?7:5)],g+d,'el')+`<p>${esc(keys.join(' · '))}</p></div>`}
/* quantities for pricing: an estimate from the entered sizes */
function quantities(){const m=v=>(v/1e4).toFixed(1);let F=0,P=0,T=0;const rows=D.rooms.map((r,i)=>{const h=roomH(r),ops=Object.keys(S).flatMap(s=>opensOn(i,s)),wall=Math.max(0,2*(r.w+r.h)*h-ops.reduce((s,o)=>s+o.width*o.height,0)),wet=/רחצה|שירותים/.test(r.name);F+=r.w*r.h;if(wet)T+=wall;else P+=wall;
  return[r.name,m(r.w*r.h),wet?'—':m(wall),wet?m(wall):'—',((2*(r.w+r.h)-ops.filter(o=>o.sill===0).reduce((s,o)=>s+o.width,0))/100).toFixed(1)]});
 const count=t=>D.points.filter(q=>q.type===t).length,kit=D.units.filter(u=>u.type==='base').reduce((s,u)=>s+u.width,0),walls=D.points.filter(q=>q.type==='build').reduce((s,q)=>s+Math.hypot(q.x2-q.x,q.y2-q.y)*H(),0),dem=(D.demolish||[]).reduce((s,d)=>s+d.len*H(),0);
 return tbl(['חדר','רצפה מ״ר','צבע קירות מ״ר','חיפוי קירות מ״ר','היקף לפנלים מ׳'],[...rows,['סה״כ',m(F),m(P),m(T),'—']])
 +tbl(['פריט','כמות'],[['ריצוף כולל 10% פחת (מ״ר)',m(F*1.1)],['הריסה (מ״ר קיר)',m(dem)],['בנייה חדשה (מ״ר)',m(walls)],['שקעים',count('sock')],['מפסקים',count('sw')],['נקודות תאורה',count('light')],['נקודות מים',count('cold')+count('hot')],['נקודות ניקוז',count('drain')],['דלתות',D.openings.filter(o=>o.id[0]==='D').length],['חלונות',D.openings.filter(o=>o.id[0]==='W').length],['ארונות מטבח תחתונים (מ׳)',(kit/100).toFixed(1)]])
 +'<p>אומדן לתמחור בלבד. בחדרים רטובים חושב חיפוי לכל גובה הקיר. אינו כתב כמויות.</p>'}
function problems(){const p=[];if(!D.rooms.length)p.push('אין חדרים');if(!(H()>150))p.push('חסר גובה תקרה');
 D.rooms.forEach((r,i)=>{if(![r.x,r.y,r.w,r.h].every(num)||r.w<=0||r.h<=0)p.push('חדר '+(i+1)+': מידות לא תקינות')});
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
 const dem=(D.demolish||[]).length,walls=wallKey(usedMats()),img=shots3();
 add('EX_0','תוכנית מצב קיים',plan({mode:'exist'}),wallKey(oldMats())+tagKey);
 if(dem)add('DEMO_0','תוכנית הריסה',plan({mode:'demolish'}),wallKey([...oldMats(),'dem']),TRADE.demo);
 add('CONS_0','תוכנית בינוי',plan({pts:b,cuts:true}),walls+tagKey,TRADE.cons);
 add('FF_0','תוכנית ריצוף',plan({mode:'floor'}),floorTable(),TRADE.floor);
 add('CEIL_0','תוכנית תקרה ומאור',plan({pts:ce,mode:'ceil'}),symKey(ce)+lightTable(),TRADE.ceil);
 add('ELECT_0','תוכנית חשמל ותקשורת',plan({pts:el,mode:'points'}),symKey(el),TRADE.elect);
 add('INST_0','תוכנית אינסטלציה',plan({pts:w,mode:'points'}),symKey(w),TRADE.inst);
 add('SEC_1','חתך א–א',section('x',+D.meta.cx),'',['עובי התקרה והרצפה סכמטי.']);
 add('SEC_2','חתך ב–ב',section('y',+D.meta.cy),'',['עובי התקרה והרצפה סכמטי.']);
 /* elevations two per sheet at the largest scale that fits, with a key plan */
 for(const[key,id,t]of[['bath','BATH','פריסת אמבטיה'],['kit','KIT','פריסת מטבח']]){const i=D.meta[key];if(i==null)continue;const r=D.rooms[i],sides=['top','right','bottom','left'];
  const kf=Math.max(r.w,r.h)/14,kp=`<h4>מפתח חזיתות</h4><svg viewBox="${-kf*2} ${-kf*2} ${r.w+kf*4} ${r.h+kf*4}" style="width:100%;max-height:45mm"><rect width="${r.w}" height="${r.h}" fill="#fff" stroke="#111" stroke-width="${kf*.4}"/>${[[r.w/2,kf*1.6],[r.w-kf*1.6,r.h/2],[r.w/2,r.h-kf*1.6],[kf*1.6,r.h/2]].map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="${kf}" fill="#fff" stroke="#111" stroke-width="${kf*.12}"/>`+txt(x,y+kf*.4,String(k+1),kf*1.2)).join('')}</svg>`;
  for(const p of[0,1]){const two=sides.slice(p*2,p*2+2),ws=two.map(s=>line(r,s).len+170),hh=roomH(r)+90,
    sc=[20,25,50,75,100].find(k=>((ws[0]+ws[1])*10/k<=316&&hh*10/k<=240)||(Math.max(...ws)*10/k<=316&&hh*2*10/k<=262))||100,stack=(ws[0]+ws[1])*10/sc>316;
   add(id+'_'+(p+1),t+' – '+r.name,`<div class="scale" data-sc="${sc}"></div><div class="pair" style="${stack?'flex-direction:column;align-items:center':''}">${two.map((s,k)=>elevation(i,s,sc,p*2+k+1)).join('')}</div>`,kp,['חיפוי, ארונות וכלים לבחירת המזמין. לאמת מידות לפני הזמנת נגרות.'])}}
 for(const[kind,id,t]of[['W','ALUM','רשימת אלומיניום'],['D','DOOR','רשימת דלתות']]){const c=cards(kind);for(let k=0;k<c.length;k+=4)add(id+'_'+(k/4+1),t,`<div class="cards">${c.slice(k,k+4).map(card).join('')}</div>`)}
 add('QTY','כמויות לתמחור',quantities());
 if(img.length)add('3D','הדמיה להמחשה',`<div class="shots">${img.map(u=>`<img src="${u}" alt="הדמיית תלת ממד">`).join('')}</div>`,'',['הריהוט הנייד והגוונים להמחשה בלבד.']);
 list.unshift({id:'COVER',t:'כריכה ורשימת גיליונות',body:'',side:'',notes:[]});
 list[0].body=`<div class="cover"><h1>${esc(D.meta.proj||'פרויקט')}</h1><h2>סט תוכניות לתיאום ולתמחור</h2>${img[0]?`<img src="${img[0]}" alt="">`:''}${tbl(['#','קוד','שם הגיליון'],list.map((x,k)=>[k+1,x.id,x.t]))}</div>`;
 $('out').innerHTML=list.map((s,k)=>{const sc=+(s.body.match(/data-sc="(\d+)"/)||[])[1]||0;s.no=k+1;s.of=list.length;
  return`<div class="sheet"><div class="draw">${s.body}</div><aside>${s.side}${s.notes.length?'<h4>הערות לגיליון</h4><ul>'+s.notes.map(n=>`<li>${n}</li>`).join('')+'</ul>':''}<h4>הערות כלליות</h4><ul>${NOTES.map(n=>`<li>${n}</li>`).join('')}</ul>${titleBlock(s,sc,date)}</aside></div>`}).join('');
}
