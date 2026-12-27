'use strict';
const TYPES=['סלון','מטבח','סלון ומטבח','חדר שינה','חדר רחצה','שירותים','ממ״ד','מסדרון','מרפסת'];
const PLACE={right:'מימין',left:'משמאל',bottom:'מתחת',top:'מעל'};
const STEPS=['הדירה','חדרים','דלתות וחלונות','מטבח ורחצה','חשמל ושינויים','הסט שלך'];
const fresh=()=>({step:0,name:'',ceil:'',tex:20,tin:10,slab:20,fl:10,mat:'blk',north:'',office:'',phone:'',mail:'',demolish:[],strip:{},rooms:[],ops:[],kit:{on:true,room:'',side:'top',pos:0,len:'',sink:''},bath:{on:true,room:'',side:'top',pos:0,showerSide:'bottom',showerLen:''},walls:[]});
let A=fresh();
try{const s=JSON.parse(localStorage.getItem('hc2'));if(s&&Array.isArray(s.rooms))A={...fresh(),...s}}catch(e){}
const save=()=>{try{localStorage.setItem('hc2',JSON.stringify(A))}catch(e){}};
const get=p=>p.split('.').reduce((o,k)=>o[k],A);
function set(p,v){const k=p.split('.'),l=k.pop();k.reduce((o,x)=>o[x],A)[l]=v}
const n=v=>v===''||v==null?NaN:+v;
/* ---------- answers -> drawing data ---------- */
function place(){const out=[];A.rooms.forEach((r,i)=>{const w=n(r.w),h=n(r.h);let x=0,y=0;const b=out[r.to];
 if(i&&b){const off=n(r.off)||0,g=/ממ/.test(r.type+A.rooms[r.to].type)?20:n(A.tin)||10;if(r.at==='right'){x=b.x+b.w+g;y=b.y+off}if(r.at==='left'){x=b.x-w-g;y=b.y+off}if(r.at==='bottom'){x=b.x+off;y=b.y+b.h+g}if(r.at==='top'){x=b.x+off;y=b.y-h-g}}
 out.push({name:r.type,x,y,w,h,ceil:r.ceil===''?'':+r.ceil})});return out}
const roomFor=(chosen,re)=>chosen!==''&&A.rooms[chosen]?+chosen:A.rooms.findIndex(r=>re.test(r.type));
function onWall(r,side,along,inset=0){const L=line(r,side),s=side==='top'||side==='left'?1:-1;return hz(side)?{x:L.a+along,y:L.c+s*inset}:{x:L.c+s*inset,y:L.a+along}}
function data(){const rooms=place(),d={rooms,openings:[],points:[],units:[],meta:{proj:A.name,ceil:n(A.ceil)||'',tex:n(A.tex)||20,tin:n(A.tin)||10,slab:n(A.slab)||20,fl:n(A.fl)||10,mat:A.mat,north:A.north,office:A.office,phone:A.phone,mail:A.mail},demolish:A.demolish.filter(w=>rooms[w.room]&&n(w.len)>0).map(w=>({room:+w.room,side:w.side,from:n(w.from)||0,len:+w.len,pos:n(w.from)||0,width:+w.len,sill:0,height:n(A.ceil),id:'X'}))};let dn=0,wn=0;
 for(const o of A.ops){const r=rooms[o.room];if(!r)continue;const len=hz(o.side)?r.w:r.h,width=n(o.width);
  d.openings.push({id:o.kind==='door'?'D'+(++dn):'W'+(++wn),room:o.room+1,side:o.side,pos:o.pos===''?Math.round((len-width)/2):+o.pos,width,height:n(o.height),sill:n(o.sill),remove:!!o.remove,hinge:o.hinge||'',swing:o.swing||'in'})}
 const P=(type,id,pt,z)=>d.points.push({type,id,x:Math.round(pt.x),y:Math.round(pt.y),x2:'',y2:'',z});
 const U=(type,i,side,pos,width,depth,z,height)=>d.units.push({type,room:i+1,side,pos,width,depth,z,height});
 const K=A.kit,ki=K.on?roomFor(K.room,/מטבח/):-1;
 if(ki>=0&&n(K.len)>0){const r=rooms[ki],pos=n(K.pos)||0,len=+K.len,sink=pos+(K.sink===''?len/2:+K.sink);d.meta.kit=ki;
  U('base',ki,K.side,pos,len,60,0,90);U('upper',ki,K.side,pos,len,35,150,75);
  [['cold','C1',-10,55],['hot','H1',10,55],['drain','N1',0,40]].forEach(([t,id,dx,z])=>P(t,id,onWall(r,K.side,sink+dx),z));
  P('sock','S-K1',onWall(r,K.side,pos+len*.2),110);P('sock','S-K2',onWall(r,K.side,pos+len*.8),110)}
 const B=A.bath,bi=B.on?roomFor(B.room,/רחצה/):-1;
 if(bi>=0){const r=rooms[bi],pos=n(B.pos)||0;d.meta.bath=bi;U('vanity',bi,B.side,pos,80,50,40,45);U('wc',bi,B.side,pos+100,40,65,0,42);
  [['cold','C2',30,60],['hot','H2',50,60],['drain','N2',40,45],['cold','C3',120,20],['drain','N3',120,0]].forEach(([t,id,dx,z])=>P(t,id,onWall(r,B.side,pos+dx),z));
  const sl=n(B.showerLen);if(sl>0){U('bath',bi,B.showerSide,0,sl,75,0,15);[['cold','C4',-10,110],['hot','H4',10,110],['drain','N4',0,0]].forEach(([t,id,dx,z])=>P(t,id,onWall(r,B.showerSide,sl/2+dx),z))}}
 let s=0,l=0,k=0;
 A.rooms.forEach((a,i)=>{const r=rooms[i],lights=n(a.lights)||0,socks=n(a.socks)||0;
  for(let j=0;j<lights;j++){const f=(j+.5)/lights;P('light','L'+(++l),r.w>=r.h?{x:r.x+r.w*f,y:r.y+r.h/2}:{x:r.x+r.w/2,y:r.y+r.h*f},n(a.ceil)||n(A.ceil))}
  /* sockets spread round the walls, skipping doors and windows */
  const free=[];for(const side of ['top','right','bottom','left']){const len=hz(side)?r.w:r.h;for(let t=30;t<=len-30;t+=10)if(!d.units.some(u=>u.room===i+1&&u.side===side&&t>u.pos-15&&t<u.pos+u.width+15)&&!d.openings.some(o=>o.room===i+1&&o.side===side&&t>o.pos-15&&t<o.pos+o.width+15))free.push([side,t])}
  for(let j=0;j<socks&&free.length;j++){const[side,t]=free[Math.floor((j+.5)*free.length/socks)];P('sock','S'+(++s),onWall(r,side,t),30)}
  const door=d.openings.find(o=>o.room===i+1&&o.id[0]==='D');
  if(door&&lights){const len=hz(door.side)?r.w:r.h,a2=door.pos+door.width+15;P('sw','K'+(++k),onWall(r,door.side,a2<len?a2:Math.max(10,door.pos-15)),110)}});
 A.walls.forEach((w,j)=>{const r=rooms[w.room];if(!r||!(n(w.len)>0))return;const at=n(w.at),from=n(w.from)||0,v=w.dir==='v';
  d.points.push({type:'build',id:'קיר '+(j+1),x:v?r.x+at:r.x+from,y:v?r.y+from:r.y+at,x2:v?r.x+at:r.x+from+ +w.len,y2:v?r.y+from+ +w.len:r.y+at,z:'',mat:w.mat||'newblk',t:n(w.t)||10})});
 d.demolish.forEach(x=>x.room1=x.room);
 d.strip=A.rooms.map((r,i)=>A.strip[i]||{});
 const first=rooms[0],kr=rooms[d.meta.kit]||first,br=rooms[d.meta.bath]||first;
 if(first){d.meta.cx=Math.round(kr.x+kr.w/2);d.meta.cy=Math.round(br.y+br.h/2)}
 return d}
/* ---------- checks per step ---------- */
function check(step){if(step===0&&!(n(A.ceil)>=200&&n(A.ceil)<=600))return'נא להזין גובה תקרה בין 200 ל־600 ס״מ.';
 if(step===0&&!(n(A.tex)>=5&&n(A.tex)<=60&&n(A.tin)>=5&&n(A.tin)<=40))return'נא להזין עובי קירות תקין.';
 if(step>=1){if(!A.rooms.length)return'נא להוסיף לפחות חדר אחד.';
  if(A.rooms.some(r=>!(n(r.w)>=60&&n(r.h)>=60)))return'נא להזין רוחב ואורך לכל חדר (לפחות 60 ס״מ).';
  if(A.rooms.some(r=>r.ceil!==''&&!(n(r.ceil)>=200&&n(r.ceil)<=n(A.ceil))))return'תקרה מונמכת צריכה להיות בין 200 לגובה התקרה.';
  const p=place();for(let i=0;i<p.length;i++)for(let j=0;j<i;j++){const a=p[i],b=p[j];if(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h)return`חדר ${i+1} עולה על חדר ${j+1}. נא לשנות את המיקום שלו.`}}
 if(step===2){D=data();for(const o of D.openings){const r=D.rooms[o.room-1];if(![o.width,o.height,o.sill].every(Number.isFinite)||o.width<=0||o.height<=0)return o.id+': חסרה מידה.';if(o.pos<0||o.pos+o.width>line(r,o.side).len||o.sill+o.height>n(A.ceil))return o.id+': חורג מהקיר.'}}
 if(step===3){if(A.kit.on&&roomFor(A.kit.room,/מטבח/)>=0){const r=place()[roomFor(A.kit.room,/מטבח/)],len=hz(A.kit.side)?r.w:r.h,l=n(A.kit.len);
    if(!(l>=60))return'נא להזין את אורך המטבח.';if((n(A.kit.pos)||0)+l>len)return'המטבח ארוך מהקיר.';if(A.kit.sink!==''&&!(n(A.kit.sink)>=0&&n(A.kit.sink)<=l))return'מיקום הכיור מחוץ למטבח.'}
  if(A.bath.on&&roomFor(A.bath.room,/רחצה/)>=0){const r=place()[roomFor(A.bath.room,/רחצה/)],len=hz(A.bath.side)?r.w:r.h;
    if((n(A.bath.pos)||0)+140>len)return'לכיור ולאסלה נדרשים 140 ס״מ. נא לבחור קיר ארוך יותר.';if(A.bath.showerSide===A.bath.side)return'המקלחת והכיור צריכים להיות על קירות שונים.';if(n(A.bath.showerLen)>(hz(A.bath.showerSide)?r.w:r.h))return'המקלחת ארוכה מהקיר.'}}
 if(step===4){const p=place();for(const w of A.demolish){const r=p[w.room];if(!r||!(n(w.len)>0))return'נא להשלים את אורך הקיר להריסה.';if((n(w.from)||0)+n(w.len)>(hz(w.side)?r.w:r.h))return'קטע ההריסה ארוך מהקיר.'}for(const w of A.walls){const r=p[w.room],v=w.dir==='v';if(!r||!(n(w.len)>0)||!(n(w.at)>=0))return'נא להשלים את פרטי הקיר החדש.';if(n(w.at)>(v?r.w:r.h)||(n(w.from)||0)+n(w.len)>(v?r.h:r.w))return'הקיר החדש חורג מהחדר.'}}
 return''}
/* ---------- screens ---------- */
const field=(label,path,ph='')=>`<label class="f"><span>${label}</span><input type="number" inputmode="decimal" data-p="${path}" value="${esc(get(path))}" placeholder="${ph}"></label>`;
const pick=(label,path,opts)=>`<label class="f"><span>${label}</span><select data-p="${path}">${Object.entries(opts).map(([v,t])=>`<option value="${v}"${String(get(path))===v?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const WALL={top:'עליון',bottom:'תחתון',right:'ימני',left:'שמאלי'};
const rname=i=>(i+1)+'. '+A.rooms[i].type;
const names=()=>Object.fromEntries(A.rooms.map((r,i)=>[i,rname(i)]));
const del=(list,i)=>`<button class="x-btn" data-del="${list}" data-i="${i}" aria-label="מחיקה">✕</button>`;
const tick=(label,path,on)=>`<label class="agree"><input type="checkbox" data-c="${path}"${on?' checked':''}> ${label}</label>`;
const stripUI=()=>`<h2>מה מפרקים?</h2><p class="hint">לסמן רק מה שקיים היום בדירה ויוצא.</p>`+A.rooms.map((r,i)=>`<div class="card"><b>${rname(i)}</b>`+Object.entries(STRIP).map(([k,t])=>tick(t,`strip.${i}.${k}`,A.strip[i]?.[k])).join('')+A.ops.map((o,j)=>o.room!==i?'':tick((o.kind==='door'?'דלת':'חלון')+' בקיר '+WALL[o.side]+' ('+o.width+'/'+o.height+')',`ops.${j}.remove`,o.remove)).join('')+'</div>').join('');
const screens=[
()=>`<h2>נתחיל בדירה</h2><label class="f"><span>שם הפרויקט (לא חובה)</span><input data-p="name" value="${esc(A.name)}"></label>${field('גובה תקרה (ס״מ)','ceil','למשל 270')}<div class="card"><b>קירות</b><p class="hint">לתקן לפי מדידה. ממ״ד מחושב בנפרד (30 חוץ, 20 פנים).</p><div class="g">${field('עובי קיר חיצוני','tex')}${field('עובי קיר פנימי','tin')}${field('עובי תקרת בטון','slab')}${field('מילוי וריצוף','fl')}${pick('חומר קיר פנימי','mat',{blk:'בלוקים',gyp:'גבס'})}${pick('צפון בתוכנית','north',{'':'לא ידוע','למעלה':'למעלה','למטה':'למטה','ימינה':'ימינה','שמאלה':'שמאלה'})}</div></div><details class="card"><summary>פרטי המשרד למסגרת הגיליון</summary><div class="g">${['office:שם המשרד','phone:טלפון','mail:דוא״ל'].map(x=>{const[k,l]=x.split(':');return`<label class="f"><span>${l}</span><input data-p="${k}" value="${esc(A[k])}"></label>`}).join('')}</div></details><button class="link" data-act="demo">לראות דוגמה מוכנה</button>`,
()=>`<h2>איזה חדרים יש?</h2><p class="hint">לוחצים להוספה. מידות פנים בס״מ.</p><div class="chips">${TYPES.map(t=>`<button data-act="room" data-v="${t}">+ ${t}</button>`).join('')}</div>`+A.rooms.map((r,i)=>`<div class="card"><div class="ch"><b>${rname(i)}</b>${i===A.rooms.length-1?del('rooms',i):''}</div><div class="g">${field('רוחב ↔',`rooms.${i}.w`)}${field('אורך ↕',`rooms.${i}.h`)}${i?pick('נמצא',`rooms.${i}.at`,PLACE)+pick('ביחס לחדר',`rooms.${i}.to`,Object.fromEntries(A.rooms.slice(0,i).map((_,j)=>[j,rname(j)]))):''}</div><details><summary>עוד</summary><div class="g">${i?field('הזזה לאורך הקיר',`rooms.${i}.off`,'0'):''}${field('תקרה מונמכת',`rooms.${i}.ceil`,'אין')}</div></details></div>`).join(''),
()=>`<h2>דלתות וחלונות</h2><p class="hint">המידות שמופיעות הן ברירת מחדל. נא לתקן לפי המציאות.</p>`+A.rooms.map((r,i)=>`<div class="card"><div class="ch"><b>${rname(i)}</b></div>`+A.ops.map((o,j)=>o.room!==i?'':`<div class="sub"><div class="ch"><span>${o.kind==='door'?'דלת':'חלון'}</span>${del('ops',j)}</div><div class="g">${pick('קיר',`ops.${j}.side`,WALL)}${field('רוחב',`ops.${j}.width`)}${o.kind==='door'?pick('ציר',`ops.${j}.hinge`,{'':'אוטומטי (ליד הפינה)',start:'שמאל / למעלה',end:'ימין / למטה'})+pick('נפתחת',`ops.${j}.swing`,{in:'פנימה לחדר',out:'החוצה'}):''}</div><details><summary>גובה ומיקום</summary><div class="g">${field('גובה',`ops.${j}.height`)}${field('סף מהרצפה',`ops.${j}.sill`)}${field('מרחק מהפינה (שמאל / מעלה)',`ops.${j}.pos`,'במרכז')}</div></details></div>`).join('')+`<div class="chips"><button data-act="door" data-v="${i}">+ דלת</button><button data-act="window" data-v="${i}">+ חלון</button></div></div>`).join(''),
()=>{const ki=roomFor(A.kit.room,/מטבח/),bi=roomFor(A.bath.room,/רחצה/);return`<h2>מטבח ואמבטיה</h2><div class="card">${ki<0?'<p>לא נוסף מטבח, ולכן לא תהיה פריסת מטבח.</p>':`<b>מטבח</b><div class="g">${pick('על איזה קיר','kit.side',WALL)}${field('אורך המטבח','kit.len')}${field('כיור: מרחק מתחילת המטבח','kit.sink','במרכז')}${field('תחילת המטבח מהפינה','kit.pos','0')}</div>`}</div><div class="card">${bi<0?'<p>לא נוסף חדר רחצה, ולכן לא תהיה פריסת אמבטיה.</p>':`<b>חדר רחצה</b><div class="g">${pick('קיר כיור ואסלה','bath.side',WALL)}${field('מרחק מהפינה','bath.pos','0')}${pick('קיר מקלחת / אמבטיה','bath.showerSide',WALL)}${field('אורך מקלחת / אמבטיה','bath.showerLen','אין')}</div>`}</div>`},
()=>`<h2>חשמל ושינויים</h2><p class="hint">נציע מיקומים אוטומטית.</p>`+A.rooms.map((r,i)=>`<div class="card"><b>${rname(i)}</b><div class="g">${field('שקעים',`rooms.${i}.socks`,'0')}${field('גופי תאורה',`rooms.${i}.lights`,'0')}</div></div>`).join('')+``+stripUI()+`<h2>קירות להריסה</h2>`+A.demolish.map((w,j)=>`<div class="card"><div class="ch"><b>הריסה ${j+1}</b>${del('demolish',j)}</div><div class="g">${pick('בחדר',`demolish.${j}.room`,names())}${pick('איזה קיר',`demolish.${j}.side`,WALL)}${field('מרחק מהפינה',`demolish.${j}.from`,'0')}${field('אורך להריסה',`demolish.${j}.len`)}</div></div>`).join('')+`<div class="chips"><button data-act="dem">+ הריסה</button></div><h2>קירות חדשים</h2>`+A.walls.map((w,j)=>`<div class="card"><div class="ch"><b>קיר ${j+1}</b>${del('walls',j)}</div><div class="g">${pick('בחדר',`walls.${j}.room`,names())}${pick('כיוון',`walls.${j}.dir`,{v:'אנכי ↕',h:'אופקי ↔'})}${field(w.dir==='v'?'מרחק מהקיר השמאלי':'מרחק מהקיר העליון',`walls.${j}.at`)}${field('אורך הקיר',`walls.${j}.len`)}${field('מתחיל במרחק',`walls.${j}.from`,'0')}${pick('חומר',`walls.${j}.mat`,{newblk:'בלוק',newgyp:'גבס'})}${field('עובי',`walls.${j}.t`)}</div></div>`).join('')+`<div class="chips"><button data-act="wall">+ קיר חדש</button></div>`,
()=>`<h2>כמעט מוכן</h2><label class="agree"><input type="checkbox" id="agree"> קראתי ואני מסכים/ה ל<a href="terms.html" target="_blank">תנאי השימוש</a> ול<a href="privacy.html" target="_blank">מדיניות הפרטיות</a>. ידוע לי שהסט <b>לתיאום ולתמחור, לא לביצוע</b>.</label><button class="p wide" data-act="make" id="make" disabled>הפקת הסט</button><button class="wide" data-act="print" id="print" hidden>שמירה כ־PDF / הדפסה</button><button class="wide" data-act="dxf" id="dxf" hidden>הורדת שרטוטים ל־AutoCAD (DXF)</button>`];
function preview(){const s=A.step;const ok=s>=1&&s<5&&!check(1);if(ok){D=data();$('mini').innerHTML=plan({pts:D.points.filter(q=>q.type==='build'||(s===4&&q.type!=='drain'&&q.type!=='hot'&&q.type!=='cold')),mode:s<3?'walls':'preview'})}else $('mini').innerHTML='';$('mini').hidden=!ok}
function render(){const s=A.step;$('bar').style.width=(s+1)/STEPS.length*100+'%';$('stepname').textContent=`${s+1}/${STEPS.length} · ${STEPS[s]}`;
 $('screen').innerHTML=screens[s]();$('back').hidden=!s;$('next').hidden=s===5;$('err').textContent='';$('out').innerHTML='';$('model').hidden=true;preview();save()}
const go=s=>{A.step=s;render();scrollTo(0,0)};
$('next').onclick=()=>{const e=check(A.step);if(e){$('err').textContent=e;return}go(A.step+1)};
$('back').onclick=()=>go(A.step-1);
$('reset').onclick=()=>{if(confirm('למחוק את כל הנתונים ולהתחיל מחדש?')){A=fresh();render()}};
document.addEventListener('change',e=>{const t=e.target;if(t.id==='agree'){$('make').disabled=!t.checked;if(!t.checked){$('out').innerHTML='';$('model').hidden=true;$('print').hidden=true;$('dxf').hidden=true}return}
 const c=t.dataset.c;if(c){const k=c.split('.');if(k[0]==='strip')(A.strip[k[1]]??={})[k[2]]=t.checked;else set(c,t.checked);save();preview();return}
 const p=t.dataset.p;if(!p)return;set(p,t.value);save();$('err').textContent='';if(/\.(dir|to)$/.test(p)&&p.startsWith('walls'))render();else preview()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{act,v,del:list,i}=b.dataset;
 if(list){const j=+i;A[list].splice(j,1);if(list==='rooms'){A.ops=A.ops.filter(o=>o.room!==j);A.walls=A.walls.filter(w=>+w.room!==j);A.demolish=A.demolish.filter(w=>+w.room!==j);A.strip=Object.fromEntries(Object.entries(A.strip).filter(([k])=>+k!==j).map(([k,v])=>[+k>j?k-1:k,v]));A.kit.room=A.bath.room=''}render()}
 if(act==='room'){const k=A.rooms.length,wet=/רחצה|שירותים/.test(v);A.rooms.push({type:v,w:'',h:'',at:'right',to:Math.max(0,k-1),off:'',ceil:'',socks:wet?1:4,lights:1});render()}
 if(act==='door'||act==='window'){const d=act==='door';A.ops.push({kind:act,hinge:'',swing:'in',room:+v,side:d?'bottom':'top',pos:'',width:d?80:120,height:d?210:120,sill:d?0:100});render()}
 if(act==='wall'){A.walls.push({room:0,dir:'v',at:'',len:'',from:'',mat:'newblk',t:10});render()}
 if(act==='dem'){A.demolish.push({room:0,side:'right',from:'',len:''});render()}
 if(act==='demo'){demo();go(5)}
 if(act==='print')print();
 if(act==='dxf')downloadDXF();
 if(act==='make'&&$('agree').checked){for(let s=0;s<5;s++){const err=check(s);if(err){go(s);$('err').textContent=err;return}}
  D=data();const err=problems();if(err.length){$('err').textContent=err.join(' · ');return}
  $('model').hidden=false;V.room=0;controls3();rooms3();makeSheets();$('print').hidden=false;$('dxf').hidden=false;$('model').scrollIntoView({behavior:'smooth'})}});
function demo(){const R=(type,w,h,at,to,ceil,socks,lights)=>({type,w,h,at,to,off:'',ceil,socks,lights});
 A={...fresh(),name:'דירת דוגמה',ceil:280,rooms:[R('סלון ומטבח',520,400,'right',0,'',6,2),R('חדר רחצה',200,240,'right',0,250,1,1),R('חדר שינה',320,300,'bottom',1,'',4,1)],
 ops:[['door',0,'bottom',40,90,210,0],['door',1,'left',70,80,210,0],['door',2,'left',20,80,210,0],['window',0,'left',120,160,130,90],['window',1,'right',60,80,60,160],['window',2,'right',80,140,120,100]].map(([kind,room,side,pos,width,height,sill])=>({kind,room,side,pos,width,height,sill}))};
 A.demolish=[{room:0,side:'right',from:350,len:50}];A.walls=[{room:2,dir:'v',at:230,len:110,from:0,mat:'newgyp',t:10}];
 A.strip={0:{floor:true,kit:true},1:{floor:true,tiles:true,san:true},2:{floor:true}};A.ops.forEach(o=>o.remove=true);
 A.kit.len=300;A.kit.pos=70;A.bath.showerLen=170}
init3();render();
