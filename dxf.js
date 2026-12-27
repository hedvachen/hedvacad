/* DXF (R12) export of the drawing sheets. Model space at real size, 1 unit = 1 cm.
   Walks the SVG drawings in painter order; opaque rectangles hide what was drawn before them, as on screen. */
'use strict';
const DXF_LAYERS={WALLS:7,HATCH:8,DIMS:1,NOTES:3,TEXT:7,LINES:7,SHEETS:5,DEMO:2};
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const app=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
function pathLines(d){const out=[],t=d.match(/[a-df-zA-DF-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g)||[];let i=0,c='',x=0,y=0,sx=0,sy=0,cur=null;
 const n=()=>+t[i++],to=(a,b)=>{if(!cur){cur=[[x,y]];out.push(cur)}cur.push([a,b]);x=a;y=b};
 while(i<t.length){if(/[a-z]/i.test(t[i]))c=t[i++];const r=c===c.toLowerCase(),X=()=>n()+(r?x:0),Y=()=>n()+(r?y:0),C=c.toUpperCase();
  if(C==='Z'){if(cur)to(sx,sy);x=sx;y=sy;cur=null;c='';if(i<t.length&&!/[a-z]/i.test(t[i]))break;continue}
  if(C==='M'){x=X();y=Y();sx=x;sy=y;cur=null;c=r?'l':'L'}
  else if(C==='L'){const a=X(),b=Y();to(a,b)}
  else if(C==='H')to(X(),y);else if(C==='V')to(x,Y());
  else if(C==='Q'){const x0=x,y0=y,a=X(),b=Y(),e=X(),f=Y();for(let k=1;k<=8;k++){const s=k/8,u=1-s;to(u*u*x0+2*u*s*a+s*s*e,u*u*y0+2*u*s*b+s*s*f)}}
  else if(C==='T'){const a=X(),b=Y();to(a,b)}
  else if(C==='C'){const x0=x,y0=y,a=X(),b=Y(),e=X(),f=Y(),g=X(),h=Y();for(let k=1;k<=10;k++){const s=k/10,u=1-s;to(u*u*u*x0+3*u*u*s*a+3*u*s*s*e+s*s*s*g,u*u*u*y0+3*u*u*s*b+3*u*s*s*f+s*s*s*h)}}
  else if(C==='S'){X();Y();const a=X(),b=Y();to(a,b)}
  else if(C==='A'){n();n();n();n();n();const a=X(),b=Y();to(a,b)}
  else break}
 return out}
/* remove the part of segment a-b that lies inside box [x0,y0,x1,y1] */
function cut(seg,box){const[x1,y1,x2,y2]=seg,[l,t,r,b]=box,dx=x2-x1,dy=y2-y1;let a=0,z=1;
 for(const[p,q]of[[-dx,x1-l],[dx,r-x1],[-dy,y1-t],[dy,b-y1]]){if(!p){if(q<0)return[seg]}else{const s=q/p;if(p<0){if(s>a)a=s}else if(s<z)z=s}}
 if(a>=z)return[seg];const at=s=>[x1+dx*s,y1+dy*s],out=[];if(a>1e-6)out.push([x1,y1,...at(a)]);if(z<1-1e-6)out.push([...at(z),x2,y2]);return out}
function collect(svg){const items=[];
 const walk=(el,m,inh)=>{for(const e of el.children){const tag=e.tagName.toLowerCase();if(tag==='defs'||tag==='pattern')continue;
  let M=m;const tr=e.transform&&e.transform.baseVal.consolidate();if(tr){const k=tr.matrix;M=mul(m,[k.a,k.b,k.c,k.d,k.e,k.f])}
  const at=a=>e.getAttribute(a),num=a=>+at(a)||0,st={stroke:at('stroke')??inh.stroke,fill:at('fill')??inh.fill,dir:at('direction')??inh.dir};
  if(tag==='g'||tag==='a'){walk(e,M,st);continue}
  const layer=st.stroke==='#b38f00'?'DEMO':st.stroke==='#b00000'||st.fill==='#b00000'?'DIMS':st.stroke==='#0a6b2a'||st.fill==='#0a6b2a'?'NOTES':'LINES';
  const seg=(p,q,l=layer)=>{const a=app(M,...p),b=app(M,...q);items.push({k:'L',l,s:[a[0],a[1],b[0],b[1]]})},poly=(pts,l)=>{for(let i=1;i<pts.length;i++)seg(pts[i-1],pts[i],l)};
  const stroked=st.stroke&&st.stroke!=='none';
  if(tag==='rect'){const x=num('x'),y=num('y'),w=num('width'),h=num('height');if(w<=0||h<=0)continue;const fill=st.fill,opaque=fill!=='none';
   const c=[app(M,x,y),app(M,x+w,y+h)],box=[Math.min(c[0][0],c[1][0]),Math.min(c[0][1],c[1][1]),Math.max(c[0][0],c[1][0]),Math.max(c[0][1],c[1][1])];
   if(opaque)items.push({k:'M',box});
   const pat=/url\(#p-(\w+)\)/.exec(fill||'');
   if(pat){const gap=pat[1]==='gyp'||pat[1]==='newgyp'?14:8,[l,t,r,b]=box;for(let s=l+t+gap;s<r+b;s+=gap){const a=Math.max(l,s-b),z=Math.min(r,s-t);if(z>a)items.push({k:'L',l:pat[1].startsWith('dem')?'DEMO':'HATCH',s:[a,s-a,z,s-z]})}}
   if(stroked||pat)poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],pat?(pat[1].startsWith('dem')?'DEMO':'WALLS'):layer)}
  else if(tag==='line'){if(stroked)seg([num('x1'),num('y1')],[num('x2'),num('y2')])}
  else if(tag==='path'){if(stroked||st.fill!=='none')for(const p of pathLines(at('d')||''))poly(p)}
  else if(tag==='polygon'||tag==='polyline'){const v=(at('points')||'').trim().split(/[\s,]+/).map(Number),p=[];for(let i=0;i+1<v.length;i+=2)p.push([v[i],v[i+1]]);if(tag==='polygon'&&p.length)p.push(p[0]);poly(p)}
  else if(tag==='circle'){const c=app(M,num('cx'),num('cy'));items.push({k:'C',l:layer,c,r:num('r')*Math.hypot(M[0],M[1])})}
  else if(tag==='ellipse'){const cx=num('cx'),cy=num('cy'),rx=num('rx'),ry=num('ry'),p=[];for(let i=0;i<=32;i++){const a=i*Math.PI/16;p.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}poly(p)}
  else if(tag==='text'){const s=e.textContent.trim();if(!s)continue;const rtl=st.dir!=='ltr',an=at('text-anchor')||'start',h=num('font-size')*.72*Math.hypot(M[0],M[1]);
   items.push({k:'T',l:layer==='LINES'?'TEXT':layer,p:app(M,num('x'),num('y')),h,s,a:-Math.atan2(M[1],M[0])*180/Math.PI,j:an==='middle'?1:(an==='start')===rtl?2:0})}}};
 walk(svg,[1,0,0,1,0,0],{stroke:null,fill:null,dir:svg.getAttribute('direction')||'rtl'});
 /* apply masking: walk backwards, clipping each line by the opaque boxes drawn after it */
 const boxes=[],out=[];for(let i=items.length-1;i>=0;i--){const it=items[i];
  if(it.k==='M'){const[l,t,r,b]=it.box;if(r-l>.2&&b-t>.2)boxes.push([l+.05,t+.05,r-.05,b-.05]);continue}
  if(it.k==='L'){let segs=[it.s];for(const bx of boxes){segs=segs.flatMap(s=>cut(s,bx));if(!segs.length)break}for(const s of segs)out.push({...it,s})}else out.push(it)}
 return out.reverse()}
/* file bytes are Windows-1255: Hebrew alef..tav = E0..FA plus a few symbols; anything else is written as \U+XXXX */
const CP={0x5f3:0xd7,0x5f4:0xd8,0xb0:0xb0,0xb1:0xb1,0xb2:0xb2,0xb7:0xb7,0xd7:0xaa,0x2013:0x96,0x2014:0x97};for(let u=0x5d0;u<=0x5ea;u++)CP[u]=u-0x5d0+0xe0;
const dxfText=s=>[...s.replace(/[\u200e\u200f]/g,'')].map(c=>{const u=c.charCodeAt(0);return u<127||CP[u]?c:'\\U+'+u.toString(16).toUpperCase().padStart(4,'0')}).join('');
const cp1255=s=>Uint8Array.from(s,c=>{const u=c.charCodeAt(0);return CP[u]||u});
/* sheets: [{name, svgs:[SVGElement]}] */
function buildDXF(sheets){const e=[],g=(...a)=>{for(let i=0;i<a.length;i+=2)e.push(a[i],typeof a[i+1]==='number'?+a[i+1].toFixed(3):a[i+1])};
 const text=(l,x,y,h,s,j=0,a=0)=>{g(0,'TEXT',8,l,10,x,20,y,30,0,40,h,1,dxfText(s),50,a,7,'HEB');if(j)g(72,j,11,x,21,y,31,0)};
 let Y=0;const ext={x:0,y:0};
 for(const sh of sheets){let X=0,H=0;text('SHEETS',0,Y+25,25,sh.name);
  for(const svg of sh.svgs){const[vx,vy,vw,vh]=svg.getAttribute('viewBox').split(/[\s,]+/).map(Number),ox=X-vx,oy=Y+vy;
   for(const it of collect(svg)){const x=v=>v+ox,y=v=>oy-v;
    if(it.k==='L')g(0,'LINE',8,it.l,10,x(it.s[0]),20,y(it.s[1]),30,0,11,x(it.s[2]),21,y(it.s[3]),31,0);
    else if(it.k==='C')g(0,'CIRCLE',8,it.l,10,x(it.c[0]),20,y(it.c[1]),30,0,40,it.r);
    else text(it.l,x(it.p[0]),y(it.p[1]),it.h,it.s,it.j,it.a)}
   X+=vw+150;H=Math.max(H,vh)}
  ext.x=Math.max(ext.x,X);Y-=H+200}
 const h=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$DWGCODEPAGE',3,'ANSI_1255',9,'$INSUNITS',70,5,9,'$EXTMIN',10,0,20,Math.round(Y),30,0,9,'$EXTMAX',10,Math.round(ext.x),20,100,30,0,0,'ENDSEC',
  0,'SECTION',2,'TABLES',0,'TABLE',2,'LTYPE',70,1,0,'LTYPE',2,'CONTINUOUS',70,0,3,'Solid line',72,65,73,0,40,0,0,'ENDTAB',
  0,'TABLE',2,'LAYER',70,Object.keys(DXF_LAYERS).length,...Object.entries(DXF_LAYERS).flatMap(([n,c])=>[0,'LAYER',2,n,70,0,62,c,6,'CONTINUOUS']),0,'ENDTAB',
  0,'TABLE',2,'STYLE',70,1,0,'STYLE',2,'HEB',70,0,40,0,41,1,50,0,71,0,42,2.5,3,'arial.ttf',4,'',0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES'];
 return[...h,...e,0,'ENDSEC',0,'EOF'].join('\r\n')+'\r\n'}
function downloadDXF(){const sheets=[...document.querySelectorAll('.sheet')].map(s=>({name:s.dataset.name||'',svgs:[...s.querySelectorAll('svg.dr')]})).filter(s=>s.svgs.length);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([cp1255(buildDXF(sheets))],{type:'application/dxf'}));a.download=((D.meta.proj||'project').replace(/[\\/:*?"<>|]/g,'')||'project')+'.dxf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
