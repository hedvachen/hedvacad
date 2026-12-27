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
const RED='#c8371a',BLUE='#1456a0';
const txt=(x,y,s,f,c='#111',rot=false,w=400)=>`<text x="${x}" y="${y}" font-size="${f}" fill="${c}" font-weight="${w}" text-anchor="middle" stroke="#fff" stroke-width="${f*.28}" paint-order="stroke" ${rot?`transform="rotate(-90 ${x} ${y})"`:''}>${esc(s)}</text>`;
/* a chain of dimensions: horizontal (axis x) or vertical; at = position of the line; marks = coordinates along it */
function chain(axis,at,marks,f,c='#222'){const h=axis==='x',m=[...new Set(marks.map(v=>Math.round(v)))].sort((a,b)=>a-b);if(m.length<2)return'';
 const P=(u,v)=>h?`${u} ${v}`:`${v} ${u}`,k=f*.35;let g=`<path d="M${P(m[0],at)}L${P(m[m.length-1],at)}`+m.map(u=>`M${P(u-k,at+k)}L${P(u+k,at-k)}M${P(u,at-k*1.4)}L${P(u,at+k*1.4)}`).join('')+`" stroke="${c}" stroke-width="${f*.07}" fill="none"/>`;
 let low=false;for(let i=1;i<m.length;i++){const d=m[i]-m[i-1],mid=(m[i]+m[i-1])/2,small=d<String(d).length*f*.75;low=small&&!low;const off=low?f*1.05:-f*.3;
  g+=h?txt(mid,at+off,d,f,c):txt(at+off,mid,d,f,c,true)}return g}
/* the room side a wall-mounted point sits on */
function sideOf(q){for(let i=0;i<D.rooms.length;i++){const r=D.rooms[i];for(const side of Object.keys(S)){const L=line(r,side),across=hz(side)?q.y:q.x,along=hz(side)?q.x:q.y;
 if(Math.abs(across-L.c)<=2&&along>=L.a-1&&along<=L.a+L.len+1)return{i,side,along}}}return null}
const roomAt=q=>D.rooms.findIndex(r=>q.x>=r.x&&q.x<=r.x+r.w&&q.y>=r.y&&q.y<=r.y+r.h);
const SYM={sock:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s}" fill="#fff" stroke="${RED}" stroke-width="${s*.3}"/><path d="M${x-s*.45} ${y-s*.5}v${s}M${x+s*.45} ${y-s*.5}v${s}" stroke="${RED}" stroke-width="${s*.3}"/>`,
 sw:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s*.6}" fill="${RED}"/><path d="M${x} ${y}l${s*1.1} ${-s*1.1}h${s*.6}" stroke="${RED}" stroke-width="${s*.28}" fill="none"/>`,
 light:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s}" fill="#fff" stroke="${RED}" stroke-width="${s*.28}"/><path d="M${x-s*.7} ${y-s*.7}l${s*1.4} ${s*1.4}M${x+s*.7} ${y-s*.7}l${-s*1.4} ${s*1.4}" stroke="${RED}" stroke-width="${s*.28}"/>`,
 cold:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s*.8}" fill="${BLUE}"/>`,hot:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${s*.8}" fill="${RED}"/>`,
 drain:(x,y,s)=>`<rect x="${x-s*.8}" y="${y-s*.8}" width="${s*1.6}" height="${s*1.6}" fill="#fff" stroke="#111" stroke-width="${s*.3}"/>`,com:(x,y,s)=>`<path d="M${x} ${y-s}l${s} ${s*1.8}h${-s*2}z" fill="#fff" stroke="${RED}" stroke-width="${s*.3}"/>`};
/* mode: walls | points | lights | ceil */
const WATER=['cold','hot','drain'];
function fixtures(pts){const out=[];for(const q of pts){if(!WATER.includes(q.type))continue;const w=sideOf(q);if(!w)continue;let g=out.find(g=>g.w.i===w.i&&g.w.side===w.side&&Math.abs(g.w.along-w.along)<=30);if(!g)out.push(g={w,l:[]});g.l.push(q)}
 for(const g of out){const d=g.l.find(q=>q.type==='drain')||g.l[0];g.along=sideOf(d).along;g.x=d.x;g.y=d.y}return out}
function plan({pts=[],mode='walls',cuts=false}={}){const[x0,y0,x1,y1]=bounds(),span=Math.max(x1-x0,y1-y0),f=Math.max(12,span/54),M=f*7,a=x0-M,b=y0-M,W=x1-x0+M*2,Hh=y1-y0+M*2;
 const box=(r,st)=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#fff" ${st}/>`;
 let g=D.rooms.map(r=>box(r,'stroke="#222" stroke-width="20"')).join('')+D.rooms.map(r=>box(r,'')).join('');
 for(const o of D.openings){const r=D.rooms[o.room-1];if(!r)continue;const L=line(r,o.side),s=L.a+o.pos,h=hz(o.side),into=o.side==='top'||o.side==='left'?1:-1;
  const P=(u,v)=>h?`${u} ${L.c+v*into}`:`${L.c+v*into} ${u}`;
  g+=`<path d="M${P(s,-5)}L${P(s+o.width,-5)}" stroke="#fff" stroke-width="13"/>`;
  g+=o.id[0]==='W'?`<path d="M${P(s,0)}L${P(s+o.width,0)}M${P(s,-10)}L${P(s+o.width,-10)}M${P(s,-10)}L${P(s,0)}M${P(s+o.width,-10)}L${P(s+o.width,0)}" stroke="#222" stroke-width="2" fill="none"/>`
   :`<path d="M${P(s,0)}L${P(s,o.width)}" stroke="#222" stroke-width="4"/><path d="M${P(s,o.width)}Q${P(s+o.width,o.width)} ${P(s+o.width,0)}" stroke="#777" stroke-width="1.5" fill="none" stroke-dasharray="6 4"/>`;
  if(mode==='walls'){const mid=s+o.width/2,v=f*4.3*into;g+=h?txt(mid,L.c+v,o.id,f,RED,false,700):txt(L.c+v,mid,o.id,f,RED,false,700)}}
 D.rooms.forEach((r,i)=>{const cy=r.y+r.h*.6;g+=txt(r.x+r.w/2,cy,r.name,f*1.05,'#111',false,700);
  g+=txt(r.x+r.w/2,cy+f*1.3,mode==='ceil'?'תקרה '+roomH(r):(r.w*r.h/1e4).toFixed(1)+' מ״ר',f*.9,mode==='ceil'?BLUE:'#555');
  if(mode==='ceil'&&roomH(r)<H())g+=`<rect x="${r.x+8}" y="${r.y+8}" width="${r.w-16}" height="${r.h-16}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-dasharray="14 9"/>`;
  if(mode==='walls'){for(const side of Object.keys(S)){const L=line(r,side),ops=D.openings.filter(o=>o.room===i+1&&o.side===side),into=side==='top'||side==='left'?1:-1;
    if(ops.length||side==='top'||side==='left')g+=chain(hz(side)?'x':'y',L.c+into*f*1.9,[L.a,L.a+L.len,...ops.flatMap(o=>[L.a+o.pos,L.a+o.pos+o.width])],f)}}
  else if(mode==='ceil'){g+=chain('x',r.y+f*1.9,[r.x,r.x+r.w],f)+chain('y',r.x+f*1.9,[r.y,r.y+r.h],f)}});
 if(mode==='points'){const by={};const fx=fixtures(pts);for(const q of [...pts.filter(q=>!WATER.includes(q.type)),...fx]){const w=q.w||sideOf(q);if(!w||q.type==='build')continue;(by[w.i+w.side]??={...w,list:[]}).list.push(q.w?q.along:w.along)}
  for(const w of Object.values(by)){const r=D.rooms[w.i],L=line(r,w.side),into=w.side==='top'||w.side==='left'?1:-1;g+=chain(hz(w.side)?'x':'y',L.c+into*f*2.4,[L.a,L.a+L.len,...w.list],f*.85,RED)}}
 if(mode==='lights')D.rooms.forEach(r=>{const l=pts.filter(q=>q.type==='light'&&D.rooms[roomAt(q)]===r);if(!l.length)return;const row=r.w>=r.h;
  g+=chain('x',row?l[0].y-f*1.8:r.y+r.h*.24,[r.x,r.x+r.w,...l.map(q=>q.x)],f*.85,RED)+chain('y',row?r.x+r.w*.08+f:l[0].x-f*1.8,[r.y,r.y+r.h,...l.map(q=>q.y)],f*.85,RED)});
 for(const q of pts){if(q.type==='build'){const v=q.x===q.x2;g+=`<path d="M${q.x} ${q.y}L${q.x2} ${q.y2}" stroke="${BLUE}" stroke-width="10"/>`;const r=D.rooms[roomAt({x:(q.x+q.x2)/2,y:(q.y+q.y2)/2})];
    g+=chain(v?'y':'x',(v?q.x:q.y)+f*1.5,[v?q.y:q.x,v?q.y2:q.x2],f,BLUE);if(r)g+=chain(v?'x':'y',v?(q.y+q.y2)/2:(q.x+q.x2)/2,v?[r.x,q.x]:[r.y,q.y],f,BLUE);
    g+=txt(v?q.x-f*1.2:(q.x+q.x2)/2,v?(q.y+q.y2)/2+f*2:q.y-f,q.id,f,BLUE,false,700)}
  else{g+=(SYM[q.type]||SYM.sock)(q.x,q.y,f*.62);if(num(q.z)&&q.type!=='light'&&!WATER.includes(q.type)){const w=sideOf(q),into=w&&(w.side==='top'||w.side==='left')?1:-1,off=into*f*(q.type==='hot'?5.2:q.type==='drain'?6.1:q.type==='cold'?4.3:3.9);
    g+=w&&!hz(w.side)?txt(q.x+off,q.y+f*.3,'h'+q.z,f*.75,RED):txt(q.x,q.y+off+f*.3,'h'+q.z,f*.75,RED)}}}
 for(const G of fixtures(pts)){const into=G.w.side==='top'||G.w.side==='left'?1:-1,h=hz(G.w.side);G.l.forEach((q,k)=>{const t=PT[q.type]+' h'+q.z,c=q.type==='cold'?BLUE:q.type==='hot'?RED:'#111';
  g+=h?txt(G.x,G.y+into*f*(3.7+k*.9)+f*.3,t,f*.72,c):txt(G.x+into*f*5.4,G.y+(k-1)*f*.9,t,f*.72,c)})}
 g+=chain('x',y0-f*3.2,[x0,x1],f*1.15)+chain('y',x0-f*3.2,[y0,y1],f*1.15);
 if(cuts){const cx=+D.meta.cx,cy=+D.meta.cy;g+=`<g stroke="${BLUE}" stroke-width="2" stroke-dasharray="30 10 6 10"><path d="M${cx} ${y0-f*4.6}V${y1+f*2}"/><path d="M${x0-f*4.6} ${cy}H${x1+f*2}"/></g>`+txt(cx,y0-f*5,'א׳',f*1.2,BLUE,false,700)+txt(x0-f*5.4,cy,'ב׳',f*1.2,BLUE,false,700)}
 return`<svg class="plan" viewBox="${a} ${b} ${W} ${Hh}" direction="rtl">${g}</svg>`}
const tbl=(h,rows)=>'<div class="x"><table>'+[h,...rows].map((r,i)=>'<tr>'+r.map(c=>(i?'<td>':'<th>')+esc(c===''||c==null?'חסר':c)+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</table></div>';
const legend=l=>'<p class="legend">'+[...new Set(l.map(q=>q.type))].map(t=>`<span><svg viewBox="-12 -12 26 24">${(SYM[t]||SYM.sock)(0,0,9)}</svg> ${PT[t]} × ${l.filter(q=>q.type===t).length}</span>`).join('')+' <span>h = גובה מהרצפה (ס״מ)</span></p>';
/* section along a line: axis 'x' means the cut is at constant X */
function section(axis,c){const v=axis==='x',cut=D.rooms.map((r,i)=>({r,i})).filter(({r})=>v?c>r.x&&c<r.x+r.w:c>r.y&&c<r.y+r.h).sort((a,b)=>v?a.r.y-b.r.y:a.r.x-b.r.x);
 if(!cut.length)return'<p>קו החתך אינו עובר בחדר.</p>';
 const start=v?cut[0].r.y:cut[0].r.x,end=Math.max(...cut.map(({r})=>v?r.y+r.h:r.x+r.w))-start,h=H(),f=Math.max(12,end/55);let g='',dims='';const xm=[0,end],ym=[0,h];
 for(const{r,i}of cut){const s=(v?r.y:r.x)-start,l=v?r.h:r.w,rh=roomH(r);xm.push(s,s+l);
  g+=`<rect x="${s}" y="0" width="${l}" height="${h}" fill="#fff" stroke="#111" stroke-width="10"/>`;
  if(rh<h){g+=`<rect x="${s}" y="0" width="${l}" height="${h-rh}" fill="#ddd" stroke="#111" stroke-width="3"/>`;dims+=chain('y',s+l-f*1.5,[0,h-rh,h],f)}
  dims+=txt(s+l/2,h*.42,r.name,f*1.1,'#111',false,700);
  for(const side of v?['top','bottom']:['left','right']){const L=line(r,side),along=(v?c-r.x:c-r.y);for(const o of opensOn(i,side))if(along>o.pos&&along<o.pos+o.width){const px=L.c-start;
   g+=`<rect x="${px-9}" y="${h-o.sill-o.height}" width="18" height="${o.height}" fill="#fff" stroke="${RED}" stroke-width="3"/>`;dims+=chain('y',px+(side==='top'||side==='left'?f*2:-f*2),[0,h-o.sill-o.height,h-o.sill,h],f*.9,RED)}}}
 const seen=[];for(const{r,i}of cut)for(const u of D.units){if(u.room-1!==i)continue;const L=line(r,u.side),far=u.side==='bottom'||u.side==='right',p=hz(u.side)?L.a+u.pos:(far?L.c-u.depth:L.c),q=hz(u.side)?(far?L.c-u.depth:L.c):L.a+u.pos,dx=hz(u.side)?u.width:u.depth,dy=hz(u.side)?u.depth:u.width;
  if(!(v?c>p&&c<p+dx:c>q&&c<q+dy))continue;const x=(v?q:p)-start,w=v?dy:dx,y=h-u.z-u.height;g+=`<rect x="${x}" y="${y}" width="${w}" height="${u.height}" fill="#eadbc8" stroke="#111" stroke-width="2.5"/>`;
  const k=seen.filter(s=>Math.abs(s-x)<f*4).length;seen.push(x);dims+=chain('x',y-f*.6,[x,x+w],f*.85)+chain('y',x+w+f*(1.2+k*2),[y,y+u.height,h],f*.85)}
 g+=`<rect x="-10" y="${h}" width="${end+20}" height="14" fill="#555"/>`;
 return`<svg viewBox="${-f*5} ${-f*2} ${end+f*7} ${h+f*7}" direction="rtl">${g}${dims}${chain('x',h+f*2.8,xm,f)}${chain('y',-f*2.6,ym,f)}</svg>`}
/* elevation seen from inside the room; bottom and left walls are mirrored */
function elevation(i,side){const keys=[],r=D.rooms[i],L=line(r,side),h=roomH(r),mir=side==='bottom'||side==='left',X=(p,w=0)=>mir?L.len-p-w:p,f=Math.max(11,Math.max(L.len,h)/30);
 let g=`<rect width="${L.len}" height="${h}" fill="#fff" stroke="#111" stroke-width="4"/>`,d='';const xm=[0,L.len],ym=[0,h],px=[0,L.len];
 const R=(x,y,w,hh,c,t)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="none" stroke="${c}" stroke-width="2.5"/>`+txt(x+w/2,y+f*1.2,t,f*.85,c);
 for(const o of opensOn(i,side)){const x=X(o.pos,o.width),y=h-o.sill-o.height;g+=R(x,y,o.width,o.height,RED,o.id);xm.push(x,x+o.width);ym.push(y,y+o.height)}
 for(const u of D.units)if(u.room-1===i&&u.side===side){const x=X(u.pos,u.width),y=h-u.z-u.height;g+=R(x,y,u.width,u.height,'#111',UT[u.type]);xm.push(x,x+u.width);ym.push(y,y+u.height);
   if(['base','upper','tall'].includes(u.type))for(let k=1,n=Math.round(u.width/60);k<n;k++)g+=`<path d="M${x+u.width*k/n} ${y}v${u.height}" stroke="#999" stroke-width="1.5"/>`}
 let n=0;for(const q of D.points)if(q.type!=='build'&&q.type!=='light'){const w=hz(side)?q.y:q.x,al=(hz(side)?q.x:q.y)-L.a;
  if(Math.abs(w-L.c)<=2&&al>=0&&al<=L.len){n++;const x=X(al),y=h-q.z;px.push(x);ym.push(y);g+=`<circle cx="${x}" cy="${y}" r="${f*.55}" fill="${['cold','drain'].includes(q.type)?BLUE:RED}"/><text x="${x}" y="${y+f*.28}" font-size="${f*.75}" fill="#fff" text-anchor="middle">${n}</text>`;keys.push(n+'. '+PT[q.type])}}
 d+=chain('x',h+f*1.7,xm,f)+(n?chain('x',h+f*4,px,f*.9,RED):'')+chain('y',-f*1.5,ym,f)+chain('y',L.len+f*1.7,[0,h],f);
 return`<div><h3>קיר ${S[side]}</h3><svg viewBox="${-f*3.8} ${-f} ${L.len+f*7} ${h+f*(n?6.5:4)}" direction="rtl">${g}${d}</svg><p>${esc(keys.join(' · '))}</p></div>`}
/* quantities for pricing: an estimate from the entered sizes */
function quantities(){const m=v=>(v/1e4).toFixed(1);let F=0,P=0,T=0;const rows=D.rooms.map((r,i)=>{const h=roomH(r),ops=Object.keys(S).flatMap(s=>opensOn(i,s)),wall=Math.max(0,2*(r.w+r.h)*h-ops.reduce((s,o)=>s+o.width*o.height,0)),wet=/רחצה|שירותים/.test(r.name);F+=r.w*r.h;if(wet)T+=wall;else P+=wall;
  return[r.name,m(r.w*r.h),wet?'—':m(wall),wet?m(wall):'—',((2*(r.w+r.h)-ops.filter(o=>o.sill===0).reduce((s,o)=>s+o.width,0))/100).toFixed(1)]});
 const count=t=>D.points.filter(q=>q.type===t).length,kit=D.units.filter(u=>u.type==='base').reduce((s,u)=>s+u.width,0),walls=D.points.filter(q=>q.type==='build').reduce((s,q)=>s+Math.hypot(q.x2-q.x,q.y2-q.y)*H(),0);
 return tbl(['חדר','רצפה מ״ר','צבע קירות מ״ר','חיפוי קירות מ״ר','היקף לפנלים מ׳'],[...rows,['סה״כ',m(F),m(P),m(T),'—']])
 +tbl(['פריט','כמות'],[['ריצוף כולל 10% פחת (מ״ר)',m(F*1.1)],['בנייה חדשה (מ״ר)',m(walls)],['שקעים',count('sock')],['מפסקים',count('sw')],['נקודות תאורה',count('light')],['נקודות מים',count('cold')+count('hot')],['נקודות ניקוז',count('drain')],['דלתות',D.openings.filter(o=>o.id[0]==='D').length],['חלונות',D.openings.filter(o=>o.id[0]==='W').length],['ארונות מטבח תחתונים (מ׳)',(kit/100).toFixed(1)]])
 +'<p>אומדן לתמחור בלבד. בחדרים רטובים חושב חיפוי לכל גובה הקיר. אינו כתב כמויות.</p>'}
function problems(){const p=[];if(!D.rooms.length)p.push('אין חדרים');if(!(H()>150))p.push('חסר גובה תקרה');
 D.rooms.forEach((r,i)=>{if(![r.x,r.y,r.w,r.h].every(num)||r.w<=0||r.h<=0)p.push('חדר '+(i+1)+': מידות לא תקינות')});
 D.openings.forEach(o=>{const r=D.rooms[o.room-1];if(!r||![o.pos,o.width,o.height,o.sill].every(num))p.push('פתח '+o.id+': נתון חסר');else if(o.pos<0||o.pos+o.width>line(r,o.side).len||o.sill+o.height>H())p.push('פתח '+o.id+': חורג מהקיר')});
 D.units.forEach((u,n)=>{const r=D.rooms[u.room-1];if(!r||![u.pos,u.width,u.depth,u.z,u.height].every(num))p.push('ריהוט '+(n+1)+': נתון חסר');else if(u.pos<0||u.pos+u.width>line(r,u.side).len||u.z+u.height>roomH(r))p.push('ריהוט '+(n+1)+': חורג מהקיר')});
 D.points.forEach((q,n)=>{if(![q.x,q.y].every(num)||(q.type==='build'&&![q.x2,q.y2].every(num)))p.push('פריט '+(n+1)+' בטבלה 3: חסר מיקום')});
 if(D.meta.cx===''||D.meta.cx==null||D.meta.cy===''||D.meta.cy==null)p.push('חסר מיקום לחתכים');return p}
function makeSheets(){
 const date=new Date().toLocaleDateString('he-IL');
 const sheet=(n,t,body)=>`<div class="sheet"><b>${esc(D.meta.proj||'פרויקט')} | ${n} ${t} | ${date} | מידות בס״מ, אין למדוד מהשרטוט</b>${body}<div class="stamp">לתיאום ולתמחור בלבד, לא לביצוע. הוכן לפי מידות ובקשות שמסר הלקוח, ללא מדידה בשטח. לפני ביצוע נדרשים אימות מידות ובדיקת אנשי מקצוע מוסמכים. מיקומי שקעים, תאורה, מים וריהוט הם הצעה אוטומטית ולאישור.</div></div>`;
 const pts=ts=>D.points.filter(q=>ts.includes(q.type));
 const b=pts(['build']),el=pts(['sock','sw','com']),li=pts(['light']),w=pts(['cold','hot','drain']);
 let n=0;const S2=(t,body)=>sheet(String(++n).padStart(2,'0'),t,body);
 let out=S2('תוכנית בנייה ומידות',plan({pts:b,cuts:true})+tbl(['פתח','רוחב','גובה','סף'],D.openings.map(o=>[o.id,o.width,o.height,o.sill])))
 +S2('חשמל ותקשורת',plan({pts:el,mode:'points'})+legend(el))+S2('תאורה',plan({pts:li,mode:'lights'})+legend(li))
 +S2('אינסטלציה',plan({pts:w,mode:'points'})+legend(w)+'<p>המידה היא למרכז הניקוז. מים קרים וחמים במרחק 10 ס״מ מכל צד.</p>')+S2('תקרות',plan({mode:'ceil'}))
 +S2('חתך א׳',section('x',+D.meta.cx))+S2('חתך ב׳',section('y',+D.meta.cy));
 for(const[id,t]of[['bath','פריסת אמבטיה'],['kit','פריסת מטבח']]){const i=D.meta[id];if(i==null)continue;out+=S2(t+' – '+esc(D.rooms[i].name),`<div class="walls">${Object.keys(S).map(s=>elevation(i,s)).join('')}</div>`)}
 out+=S2('כמויות לתמחור',quantities());
 const img=shots3();if(img.length)out+=S2('הדמיה להמחשה',`<div class="shots">${img.map(u=>`<img src="${u}" alt="הדמיית תלת ממד">`).join('')}</div><p>הריהוט הנייד והגוונים להמחשה בלבד.</p>`);
 $('out').innerHTML=out;
}
