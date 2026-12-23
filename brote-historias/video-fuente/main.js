import * as T from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import G from './glyphs.json';
// ---------- util
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sg=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const eo=x=>1-Math.pow(1-x,3),ei=x=>x*x*x,eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ex=x=>x>=1?1:1-Math.pow(2,-10*x);
const spr=(t,w=14,d=7)=>t<=0?0:1-Math.exp(-d*t)*(Math.cos(w*t)+d/w*Math.sin(w*t));
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const ui=document.getElementById('ui');
const el=(html,p=ui)=>{const d=document.createElement('div');d.innerHTML=html.trim();const n=d.firstChild;p.appendChild(n);return n};
const X=px=>(px-540)/100,Y=py=>(960-py)/100;
const show=(n,v)=>{n.style.display=v?'':'none';return v};
const SELLO=(c1='#2E8B57',c2='#7FBF95',st='#0F6B45')=>`<svg viewBox="8 8 24 26"><path d="M20 31V20.5" stroke="${st}" stroke-width="2" stroke-linecap="round"/><path d="M20 23c-.6-5-4.4-7.8-9-7.2.1 4.6 3.9 7.6 9 7.2z" fill="${c1}"/><path d="M20 20.5c.6-4.6 4-7.4 8.6-7 0 4.4-3.6 7.3-8.6 7z" fill="${c2}"/></svg>`;
// ---------- titulares
const HL=[];
function hl(txt,a,b,o={}){const n=el(`<div class="hl" style="${o.css||''}"></div>`);const L=[];
 txt.split('|').forEach((ln,li)=>{if(li)n.appendChild(document.createElement('br'));ln.split(' ').forEach((w,wi)=>{if(wi)n.appendChild(document.createTextNode(' '));const s=document.createElement('span');s.className='w';
  const g=w.startsWith('*');if(g)w=w.slice(1);[...w].forEach(c=>{const i=document.createElement('i');i.textContent=c;if(g)i.style.color=o.col||'#0A6E3F';s.appendChild(i);L.push(i)});n.appendChild(s)})});HL.push({n,L,a,b});}
function drawHL(t){for(const h of HL){if(!show(h.n,t>h.a-.02&&t<h.b+.45))continue;h.L.forEach((i,k)=>{const p=t-h.a-k*.022,q=cl((t-h.b-k*.008)/.28),s=spr(p,11,8),v=cl(p/.22);
 const y=(1-s)*90-ei(q)*70,bl=(1-v)*14+q*12;i.style.transform=`translateY(${y}px) rotate(${(1-s)*9}deg)`;i.style.opacity=v*(1-q);i.style.filter=bl>.3?`blur(${bl}px)`:''})}}
hl('¿Planillas, PDFs|y turnos *sueltos?',-.5,1.95,{css:'top:230px;font-size:112px',col:'#F15A4A'});
hl('Reservan *solos.',5.7,9.2);hl('Cada consulta,|en *orden.',10.0,13.1,{css:'top:180px;font-size:116px'});
hl('Vos elegís.',14.2,16.75);hl('Brote *calcula.',16.95,19.5);hl('Con *tu *marca.',21.2,24.4);
// ---------- caos inicial
const C=[];const chaos=(x,y,r,w,html,cls='')=>{const n=el(`<div class="kc ${cls}" style="width:${w}px">${html}</div>`);C.push({n,x,y,r,k:C.length})};
const rows=[['Paciente','Kcal','Peso'],['Martina','1.850','68,0'],['Julián','2.300','81,4'],['Sofía','1.720','59,2'],['Pedro','#¡REF!','—']];
chaos(300,800,-9,470,`<table>${rows.map((r,i)=>`<tr>${r.map(c=>i?`<td style="${c[0]=='#'?'color:#d33;font-weight:700':''}">${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</table>`);
chaos(790,770,8,430,'¿Tenés turno el jueves?<small>08:12</small>','wa');
chaos(800,1330,-7,300,`<div style="padding:34px"><div style="background:#F15A4A;color:#fff;font:700 38px/1 Onest;padding:14px 18px;border-radius:12px;display:inline-block">PDF</div><div style="font:600 27px/1.3 Onest;margin-top:26px">plan_final_v3<br>(ahora sí).pdf</div>${'<div style="height:12px;border-radius:6px;background:#E9E7DE;margin-top:18px"></div>'.repeat(3)}</div>`);
chaos(290,1290,7,400,'¿Me pasás de nuevo el plan? 🙏<small>22:47</small>','wa');
chaos(560,1070,-3,330,`<div style="background:#FFE873;padding:38px 34px;font:400 52px/1.05 'Gochi Hand'">¡llamar a Martina x el turno!</div>`);
chaos(360,1600,-5,420,'Al final no puedo ir hoy 😅<small>09:58</small>','wa');
// ---------- teléfono: pantallas
const scr=el('<div id="scr"><div class="st"><span>9:41</span><span>100%</span></div><div class="isl"></div></div>');
const doc=`<div class="doc"><div class="av"><div style="width:84px">${SELLO()}</div></div><div><b>Lic. Laura Méndez</b><span>Lic. en Nutrición · ejemplo</span></div></div>`;
const hrs=['09:00','09:40','10:20','11:00','15:00','15:40','16:20','17:00','17:40'];
const p1=el(`<div class="pg">${doc}<div class="lbl">Tipo de consulta</div><div class="row"><span class="chip on">Primera consulta</span><span class="chip">Control</span></div>
<div class="lbl">Elegí el día</div><div class="row">${[['lun',21],['mar',22],['mié',23],['jue',24]].map((d,i)=>`<div class="day ${i==2?'on':''}">${d[0]}<b>${d[1]}</b></div>`).join('')}</div>
<div class="lbl" style="margin-top:52px">Elegí el horario</div><div class="row">${hrs.map((h,i)=>`<div class="hr ${i==0||i==5?'no':''}">${h}</div>`).join('')}</div><div class="btn" style="margin-top:66px">Reservar turno</div><div style="text-align:center;font:500 28px/1.5 var(--c);color:var(--suave);margin-top:44px">Te esperamos en Consultorio de ejemplo<br>Rosario</div></div>`,scr);
const hr=p1.querySelectorAll('.hr')[1],b1=p1.querySelector('.btn');
const p2=el(`<div class="pg" style="text-align:center">${doc}<div id="ok" style="width:230px;height:230px;border-radius:50%;background:var(--verde);margin:110px auto 50px;display:grid;place-items:center;box-shadow:10px 10px 0 var(--tinta)"><svg width="130" height="130" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path id="okp" d="M7 21l9 9 17-19" pathLength="1" stroke-dasharray="1"/></svg></div><div style="font:400 66px/1.1 var(--d)">¡Turno reservado!</div><div style="font:500 38px/1.4 var(--c);color:var(--suave);margin-top:26px">Miércoles 23 · 09:40 hs<br>Primera consulta</div><div class="btn" style="background:#25D366;margin-top:300px">Avisarle por WhatsApp</div></div>`,scr);
const SEC=[['Datos y obra social','Obra social de ejemplo'],['Motivo y objetivos','Ordenar horarios de comida'],['Historia del peso','68,0 kg · 164 cm'],['Antecedentes','Sin medicación'],['Laboratorio','Último: noviembre'],['Síntomas y descanso','Duerme 7 h'],['Hábitos','Almuerza en la oficina'],['Actividad física','Running · 3 veces'],['Recordatorio de 24 h','6 ingestas'],['Frecuencia de consumo','14 grupos'],['Alergias','Ninguna'],['Preferencias','Le gusta cocinar'],['Disposición al cambio','Lista para empezar']];
const p3=el(`<div class="pg"><div style="font:400 60px/1.05 var(--d);margin:14px 0 8px">Historia clínica</div><div style="font:500 30px/1 var(--c);color:var(--suave);margin-bottom:34px">Paciente de ejemplo · primera consulta</div><div style="position:absolute;left:44px;right:44px;top:290px;bottom:0;overflow:hidden"><div id="ls">${SEC.map((s,i)=>`<div class="sec"><div class="n">${i+1}<svg viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 21l6 6 12-13"/></svg></div><div>${s[0]}<small>${s[1]}</small></div></div>`).join('')}</div></div><div style="position:absolute;left:0;right:0;bottom:0;height:400px;background:linear-gradient(#F7F5EF00,#F7F5EF 26%)"></div><div class="btn" style="position:absolute;left:44px;right:44px;bottom:170px;background:var(--verde)">Pasar al plan →</div></div>`,scr);
const ls=p3.querySelector('#ls'),b3=p3.querySelector('.btn'),ck=[...p3.querySelectorAll('.n svg')];
const tap=el('<div class="tap"></div>',scr);
const wapp=el(`<div id="wapp"><div class="ic"><svg width="56" height="56" viewBox="0 0 40 40"><path d="M5 35l2.4-8A15 15 0 1 1 13 32.700z" fill="#fff"/></svg></div><div><b>Martina Gómez</b><p>¡Hola! Reservé un turno para el miércoles 23 a las 09:40 ✓✓</p></div></div>`);
const cnt=el('<div id="cnt"><b>0</b><span>secciones</span></div>');
// porciones (del plan de ejemplo del sitio)
const POR=[['Vegetales',2,'#3E9B5F',70,745],['Fruta',1,'#E0567A',700,700],['Carbohidratos',1,'#D79A2B',60,1510],['Proteínas',4,'#C4452F',650,1490],['Grasas saludables',1,'#8A8F2E',335,1625]].map(p=>({p,n:el(`<div class="por" style="left:${p[3]}px;top:${p[4]}px"><em style="background:${p[2]}">0</em>${p[0]}</div>`)}));
// ---------- hoja del plan
const sheet=el(`<div id="sheet"><div class="top"><div class="mk">${[SELLO(),`<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="13" fill="#F15A4A"/><path d="M20 10c1-5 5-6 8-6-1 4-4 6-8 6z" fill="#3E9B5F"/></svg>`,`<svg viewBox="0 0 40 40"><path d="M20 35C4 24 6 9 14 9c4 0 6 4 6 4s2-4 6-4c8 0 10 15-6 26z" fill="#3255A4"/></svg>`].join('')}</div><div><b></b><span>Lic. en Nutrición · tu matrícula</span></div></div>
<div style="position:absolute;left:44px;right:44px;top:905px"><h3>Bife en fetas con rúcula y papas al romero</h3><div style="height:22px"></div><div class="r"><span>Vegetales</span><b>2 porciones</b></div><div class="r"><span>Papas al horno</span><b>1 porción</b></div><div class="r"><span>Carne vacuna</span><b>4 porciones</b></div></div></div>`);
const mk=[...sheet.querySelectorAll('.mk svg')],sn=sheet.querySelector('.top b');
const PAL=[['#2D6A56','#D9764F','Lic. Laura Méndez'],['#B13424','#3E7D4F','Tu nombre acá'],['#24407F','#C77A12','Tu consultorio']];
const pl=el('<div id="pl"><img src="plato-bife.webp"></div>');
// ---------- bento
const ho=(p,i)=>`<div style="display:flex;gap:16px;align-items:center;margin-bottom:20px"><div class="bk" style="width:46px;height:46px;border-radius:50%;background:var(--verde);display:grid;place-items:center;flex:none"><svg width="30" viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M9 21l8 8 15-17"/></svg></div><div style="font:600 29px/1 Onest;white-space:nowrap">${p}</div></div>`;
const TL=[
 {r:[60,250,570,570],h:'<h4>Planes</h4>',bg:'#fff',k:'p'},
 {r:[650,250,370,570],bg:'#DFE8F6',h:`<h4>Turnos</h4><div style="position:absolute;left:32px;right:32px;top:120px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px">${Array(20).fill('<div class="dq" style="height:62px;border-radius:16px;background:#fff"></div>').join('')}</div>`},
 {r:[60,840,370,480],bg:'#D6EFD3',h:`<h4>Historia</h4><div style="position:absolute;left:34px;top:130px">${['Objetivos','Hábitos','Laboratorio','Actividad','Descanso'].map(ho).join('')}</div>`},
 {r:[450,840,570,480],bg:'#F9DCD6',h:`<h4>Informe</h4><svg style="position:absolute;left:0;top:90px" width="570" height="390" viewBox="0 0 570 390" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M40 330H530" stroke="#1D2152" stroke-opacity=".15" stroke-width="4"/><path class="g1" pathLength="1" stroke-dasharray="1" d="M50 280C130 270 170 235 250 215S390 150 515 85" stroke="#00A95C" stroke-width="15"/><path class="g2" pathLength="1" stroke-dasharray="1" d="M50 130C140 140 190 180 270 200S420 255 515 270" stroke="#F15A4A" stroke-width="15"/></svg><div style="position:absolute;right:34px;top:42px;font:700 27px/1.35 Onest;text-align:right"><span style="color:#0A6E3F">músculo ↑</span></div><div style="position:absolute;left:40px;top:172px;font:700 27px/1 Onest;color:#B13424">grasa ↓</div>`},
 {r:[60,1340,960,210],bg:'#FFD83D',h:'<div style="position:absolute;inset:0;display:grid;place-items:center;font:400 80px/1 Caprasimo">Todo en un solo lugar.</div>'}];
TL.forEach(o=>{o.n=el(`<div class="t"><div class="in" style="background:${o.bg}">${o.h}</div></div>`);o.i=o.n.firstChild});
const pl2=el('<img src="plato-bife.webp" style="position:absolute;width:570px;left:0;top:108px">',TL[0].i);
const dq=[...document.querySelectorAll('.dq')],bk=[...document.querySelectorAll('.bk')],g1=document.querySelector('.g1'),g2=document.querySelector('.g2');
const tag=el('<div id="tag"></div>');'Tu consultorio,|en un solo lugar.'.split('|').forEach((l,i)=>{if(i)tag.append(document.createElement('br'));l.split(' ').forEach((w,j)=>{if(j)tag.append(' ');const s=document.createElement('i');s.textContent=w;tag.append(s)})});
const cta=el('<div id="cta">Tu primer paciente, gratis</div>'),url=el('<div id="url">brotenutri.com</div>');
// ---------- 3D
const R=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(1080,1920,false);R.shadowMap.enabled=true;R.shadowMap.type=T.VSMShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.0;
const S=new T.Scene();S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.62;
const cam=new T.PerspectiveCamera(30,1080/1920,1,120);cam.position.z=9.6/Math.tan(Math.PI/12);
const L=new T.DirectionalLight(0xfff4e2,2.3);L.position.set(-6,12,16);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-9,right:9,top:11,bottom:-11,near:1,far:50});L.shadow.radius=7;L.shadow.blurSamples=16;L.shadow.bias=-.0006;L.shadow.normalBias=.03;S.add(L);
const mat=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.32,clearcoat:.8,clearcoatRoughness:.18,...o});
const mesh=(g,m,p)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;p&&p.add(x);return x};
const blob=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(29,33,82,.42)');g.addColorStop(.5,'rgba(29,33,82,.15)');g.addColorStop(1,'rgba(29,33,82,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(c)})();
const shadow=()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}));m.renderOrder=-1;S.add(m);return m};
const shapes=d=>new SVGLoader().parse(`<svg><path d="${d}"/></svg>`).paths.flatMap(p=>SVGLoader.createShapes(p));
const flip=g=>{const n=g.attributes.position.count;for(let i=0;i<n;i+=3)for(const a of [g.attributes.position,g.attributes.normal]){const q=[a.getX(i+1),a.getY(i+1),a.getZ(i+1)];a.setXYZ(i+1,a.getX(i+2),a.getY(i+2),a.getZ(i+2));a.setXYZ(i+2,...q)}};
const suave=(g,th)=>{const P=g.attributes.position,N=g.attributes.normal,M=new Map(),key=i=>`${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`,v=new T.Vector3();for(let i=0;i<P.count;i++){const k=key(i);v.fromBufferAttribute(N,i);(M.get(k)||M.set(k,[]).get(k)).push(v.clone())}
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(N,i);if(v.z>.9995){N.setXYZ(i,0,0,1);continue}const q=new T.Vector3();M.get(key(i)).forEach(n=>{if(n.dot(v)>th)q.add(n)});q.normalize();N.setXYZ(i,q.x,q.y,q.z)}};
// letras con morph desde esfera
const SZ=.031,W=Object.values(G).reduce((a,g)=>a+g.w,0)*SZ-.12;let cx=-W/2;const LT=[];
for(const c of 'Brote'){const g=new T.ExtrudeGeometry(shapes(G[c].d),{depth:9,bevelEnabled:true,bevelThickness:5,bevelSize:1.6,bevelOffset:-1.2,bevelSegments:7,curveSegments:16});
 g.scale(SZ,-SZ,SZ);flip(g);g.computeVertexNormals();suave(g,.86);
 g.computeBoundingBox();const b=g.boundingBox,ct=b.getCenter(new T.Vector3());g.translate(-ct.x,-ct.y,-ct.z);
 const m=mesh(g,mat(0x1D2152,{roughness:.25}),S);LT.push({m,g,P0:g.attributes.position.array.slice(),N0:g.attributes.normal.array.slice(),x:cx+ct.x,y:ct.y,sh:shadow()});cx+=G[c].w*SZ}
function morph(l,k){if(l.k===k)return;l.k=k;const P=l.g.attributes.position.array,N=l.g.attributes.normal.array,r=.42;
 for(let i=0;i<P.length;i+=3){const a=l.P0[i],b=l.P0[i+1],c=l.P0[i+2],n=1/(Math.hypot(a,b,c)||1);P[i]=mix(a*n*r,a,k);P[i+1]=mix(b*n*r,b,k);P[i+2]=mix(c*n*r,c,k);
  let x=mix(a*n,l.N0[i],cl(k)),y=mix(b*n,l.N0[i+1],cl(k)),z=mix(c*n+.35,l.N0[i+2],cl(k));const q=1/(Math.hypot(x,y,z)||1);N[i]=x*q;N[i+1]=y*q;N[i+2]=z*q}
 l.g.attributes.position.needsUpdate=l.g.attributes.normal.needsUpdate=true}
const bola=LT.map(l=>mesh(new T.SphereGeometry(.44,48,32),l.m.material,S));
const seed=mesh(new T.SphereGeometry(1,64,48),mat(0x159a5c,{roughness:.2}),S);const seedSh=shadow();
// sello con brote
function brote(){const g=new T.Group();const u=1.32/16.5;const disc=mesh(new T.CylinderGeometry(1.55,1.55,.3,96),mat(0xE3F0E3,{roughness:.5,clearcoat:.3}),g);disc.rotation.x=Math.PI/2;
 const ring=mesh(new T.TorusGeometry(1.42,.028,16,96),mat(0x9CC4AC),g);ring.position.z=.16;
 const k=new T.Group();k.scale.setScalar(u*1.18);k.position.set(0,-.02,.2);g.add(k);
 const sv=(x,y)=>[(x-20),-(y-22)];
 const stem=mesh(new T.CapsuleGeometry(1.05,10.5,8,20),mat(0x0F6B45),k);const sp=new T.Group();sp.position.set(0,-9,.8);k.add(sp);sp.add(stem);stem.position.y=5.25;
 const soil=mesh(new T.CapsuleGeometry(.8,9,8,16),mat(0xC9A97A,{roughness:.7}),k);soil.rotation.z=Math.PI/2;soil.position.set(0,-9.2,.6);
 const hoja=(d,ox,oy,c)=>{const e=new T.ExtrudeGeometry(shapes(d),{depth:.5,bevelEnabled:true,bevelThickness:.9,bevelSize:.7,bevelOffset:-.35,bevelSegments:8,curveSegments:28});e.translate(-ox,-oy,0);e.scale(1,-1,1);flip(e);e.computeVertexNormals();suave(e,.8);const m=mesh(e,mat(c,{side:T.DoubleSide,roughness:.28}),k);m.position.set(...sv(ox,oy),1.4);return m};
 const h1=hoja('M20 23c-.6-5-4.4-7.8-9-7.2.1 4.6 3.9 7.6 9 7.2z',20,23,0x2E8B57),h2=hoja('M20 20.5c.6-4.6 4-7.4 8.6-7 0 4.4-3.6 7.3-8.6 7z',20,20.5,0x7FBF95);
 g.crece=(a,b,c)=>{sp.scale.set(1,Math.max(a,.001),1);h1.scale.setScalar(Math.max(b,.001));h2.scale.setScalar(Math.max(c,.001));h1.rotation.z=(1-b)*-.9;h2.rotation.z=(1-c)*.9};g.crece(1,1,1);return g}
const sello=brote();S.add(sello);const selSh=shadow();
// teléfono
const rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
const ph=new T.Group();S.add(ph);const PW=6.1,PH=12.9;{const metal=mat(0x2b3170,{metalness:.75,roughness:.26});const ext=(w,h,r,d,b)=>{const e=new T.ExtrudeGeometry(rr(w,h,r),{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:8,curveSegments:24});e.translate(0,0,-d/2);return e};
 mesh(ext(PW,PH,1.0,.42,.14),metal,ph);const fr=mesh(ext(PW-.1,PH-.1,.96,.02,.01),new T.MeshStandardMaterial({color:0x050505,roughness:.2}),ph);fr.position.z=.355;
 const bk=mesh(ext(PW-.12,PH-.12,.95,.04,.02),mat(0x0A6E3F,{roughness:.38}),ph);bk.position.z=-.34;
 const isla=mesh(ext(2.5,2.6,.65,.14,.06),mat(0x0c7a47,{roughness:.25}),ph);isla.position.set(1.5,4.7,-.45);
 for(const [x,y] of [[2.05,5.25],[2.05,4.1],[.95,4.68]]){const c=mesh(new T.CylinderGeometry(.46,.46,.2,48),metal,ph);c.rotation.x=Math.PI/2;c.position.set(x,y,-.62);const v=mesh(new T.CylinderGeometry(.34,.34,.22,48),mat(0x07080f,{roughness:.05}),ph);v.rotation.x=Math.PI/2;v.position.set(x,y,-.635)}
 const lb=brote();lb.scale.setScalar(.85);lb.rotation.y=Math.PI;lb.position.set(0,-.3,-.42);ph.add(lb);
 for(const [y,h] of [[2.6,1.5],[.9,.9]]){const b=mesh(new T.CapsuleGeometry(.07,h,6,12),metal,ph);b.position.set(y>2?PW/2+.02:-PW/2-.02,y,0)}}
const phSh=shadow();
function homog(w,h,p){// rect -> 4 puntos (tl,tr,br,bl)
 const [a,b,c,d]=p,dx1=b.x-c.x,dx2=d.x-c.x,dx3=a.x-b.x+c.x-d.x,dy1=b.y-c.y,dy2=d.y-c.y,dy3=a.y-b.y+c.y-d.y,q=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/q,i=(dx1*dy3-dx3*dy1)/q;
 const A=b.x-a.x+g*b.x,B=d.x-a.x+i*d.x,D=b.y-a.y+g*b.y,E=d.y-a.y+i*d.y;return `matrix3d(${A/w},${D/w},0,${g/w},${B/h},${E/h},0,${i/h},0,0,1,0,${a.x},${a.y},0,1)`}
// plato
const dish=new T.Group();S.add(dish);const spin=new T.Group();dish.add(spin);
{const pr=[[0,0],[2.6,0],[3.0,.06],[3.45,.3],[3.95,.5],[4.1,.56],[4.1,.47],[3.95,.4],[3.4,.12],[2.9,-.14],[0,-.14]].map(p=>new T.Vector2(...p));
 const sp=new T.SplineCurve(pr.slice(0,6)).getPoints(60).concat(new T.SplineCurve(pr.slice(5)).getPoints(50));const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#F3EADB';x.fillRect(0,0,1024,1024);for(let i=0;i<420;i++){x.fillStyle=`rgba(150,105,60,${.12+rnd()*.4})`;x.beginPath();x.arc(rnd()*1024,rnd()*1024,.8+rnd()*2.4,0,7);x.fill()}
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;mesh(new T.LatheGeometry(sp,128),mat(0xffffff,{map:tx,side:T.DoubleSide,roughness:.42}),spin);const rim=mesh(new T.TorusGeometry(4.08,.055,16,160),mat(0xB5834F),spin);rim.rotation.x=Math.PI/2;rim.position.y=.52}
const FD=[];const food=(m,x,y,z,rx,ry,rz,t0)=>{const g=new T.Group();g.add(m);spin.add(g);FD.push({g,x,y,z,rx,ry,rz,t0,s:rnd()})};
const ctex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
{// rúcula
 const hj=new T.Shape();hj.moveTo(0,0);hj.bezierCurveTo(-.08,.3,-.05,.4,-.3,.5);hj.bezierCurveTo(-.42,.62,-.2,.72,-.14,.72);hj.bezierCurveTo(-.2,.9,-.55,.9,-.52,1.1);hj.bezierCurveTo(-.45,1.3,-.2,1.2,-.16,1.2);hj.bezierCurveTo(-.45,1.5,-.35,1.95,0,2.1);hj.bezierCurveTo(.35,1.95,.45,1.5,.16,1.2);hj.bezierCurveTo(.2,1.2,.45,1.3,.52,1.1);hj.bezierCurveTo(.55,.9,.2,.9,.14,.72);hj.bezierCurveTo(.2,.72,.42,.62,.3,.5);hj.bezierCurveTo(.05,.4,.08,.3,0,0);
 const cols=[0x3E8E3A,0x5BAA45,0x2F7A36,0x79BC55];
 for(let i=0;i<22;i++){const e=new T.ExtrudeGeometry(hj,{depth:.02,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3,curveSegments:10});e.translate(0,-1,0);const P=e.attributes.position,cu=.18+rnd()*.3;for(let j=0;j<P.count;j++){const x=P.getX(j),y=P.getY(j);P.setZ(j,P.getZ(j)-y*y*cu+x*x*.9+Math.sin(y*5+i)*.05)}e.deleteAttribute('uv');e.deleteAttribute('normal');const E=mergeVertices(e,.004);E.computeVertexNormals();
  const m=mesh(E,mat(cols[i%4],{side:T.DoubleSide,roughness:.45,clearcoat:.35}));m.rotation.x=-Math.PI/2;const a=rnd()*6.28,r=Math.sqrt(rnd())*1.25;food(m,-1.75+Math.cos(a)*r*.85,.38+i*.028,-.45+Math.sin(a)*r*1.25,(rnd()-.5)*.5,rnd()*6.28,(rnd()-.5)*.5,14.75+i*.028)}
 // tomates
 const tt=ctex(256,256,(x)=>{x.fillStyle='#D8351F';x.fillRect(0,0,256,256);x.fillStyle='#F0705A';x.beginPath();x.arc(128,128,108,0,7);x.fill();x.fillStyle='#E04A34';for(let i=0;i<3;i++){x.save();x.translate(128,128);x.rotate(i*2.094);x.beginPath();x.ellipse(0,-58,44,34,0,0,7);x.fill();x.fillStyle='#F7D98A';for(let k=0;k<6;k++){x.beginPath();x.ellipse(-26+k*10.5,-58+((k%2)*22-11),4,7,.4,0,7);x.fill()}x.fillStyle='#E04A34';x.restore()}});
 [[-2.5,.62,-1.3,.25],[-1.0,.7,-.9,-.2],[-2.45,.62,.55,.1],[-1.15,.66,.7,-.3],[-1.85,.86,-.35,.1]].forEach(([x,y,z,r],i)=>{const g=new T.Group();const h=mesh(new T.SphereGeometry(.52,40,24,0,6.283,Math.PI/2,Math.PI/2),mat(0xD62F1C,{roughness:.16}),g);h.scale.y=.85;const d=mesh(new T.CircleGeometry(.52,48),mat(0xffffff,{map:tt,roughness:.2}),g);d.rotation.x=-Math.PI/2;food(g,x,y+.12,z,r,i*1.3,-r*.8,15.35+i*.09)});
 // papas
 const pt=ctex(256,256,x=>{x.fillStyle='#EDAE3C';x.fillRect(0,0,256,256);for(let i=0;i<70;i++){x.fillStyle=`rgba(160,84,16,${rnd()*.5})`;x.beginPath();x.arc(rnd()*256,rnd()*256,4+rnd()*14,0,7);x.fill()}x.fillStyle='#4E7A32';for(let i=0;i<26;i++){x.save();x.translate(rnd()*256,rnd()*256);x.rotate(rnd()*6);x.fillRect(0,0,3,11);x.restore()}});
 [[-.9,2.35,.4],[-.15,2.6,1.3],[.7,2.45,.2],[1.4,2.1,2.2],[.1,1.75,2.7],[.95,1.55,.9],[-.45,1.5,1.8],[.45,2.05,.6]].forEach(([x,z,a],i)=>{const g=new T.Group();const s=mesh(new T.SphereGeometry(.5,36,24,0,Math.PI,0,Math.PI),mat(0xB06F22,{roughness:.55,clearcoat:.2}),g);const f=mesh(new T.CircleGeometry(.5,40),mat(0xF2D6A8,{map:pt,roughness:.6,clearcoat:.15}),g);f.rotation.y=Math.PI;s.scale.set(.82,1.7,1.05);f.scale.set(.82,1.7,1);const w=new T.Group();w.add(g);g.rotation.set(Math.PI/2,0,0);food(w,x,i==7?.82:.5,z,(i%2?.5:-.35),a,(i%3-1)*.55,15.85+i*.07)});
 // bife
 const bt=ctex(512,512,x=>{const g=x.createRadialGradient(256,256,40,256,256,250);g.addColorStop(0,'#D8575A');g.addColorStop(.62,'#CC5552');g.addColorStop(.84,'#A9604A');g.addColorStop(1,'#5E3420');x.fillStyle=g;x.fillRect(0,0,512,512);x.strokeStyle='rgba(255,215,200,.4)';for(let i=0;i<70;i++){x.lineWidth=1+rnd()*3;x.beginPath();const a=60+rnd()*390,b=70+rnd()*370;x.moveTo(a,b);x.quadraticCurveTo(a+rnd()*40-20,b+30,a+rnd()*50-25,b+30+rnd()*50);x.stroke()}});
 const bs=new T.Shape();bs.moveTo(-1.25,-.35);bs.bezierCurveTo(-1.3,.35,-.7,.72,.1,.66);bs.bezierCurveTo(.9,.62,1.35,.35,1.28,-.15);bs.bezierCurveTo(1.2,-.6,.5,-.62,-.1,-.62);bs.bezierCurveTo(-.7,-.64,-1.2,-.75,-1.25,-.35);
 for(let i=0;i<6;i++){const e=new T.ExtrudeGeometry(bs,{depth:.2,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:5,curveSegments:24});const uv=e.attributes.uv,P=e.attributes.position;for(let j=0;j<uv.count;j++)uv.setXY(j,P.getX(j)/2.75+.5,P.getY(j)/1.55+.5);
  const m=mesh(e,[mat(0xffffff,{map:bt,roughness:.35,clearcoat:.6}),mat(0x5A301C,{roughness:.6,clearcoat:.3})]);const w=new T.Group();w.add(m);m.rotation.set(-1.02,0,0);const q=new T.Group();q.add(w);w.rotation.y=-1.05;food(q,.15+i*.47,.78,-1.35+i*.24,0,0,0,16.35+i*.08)}}
const disSh=shadow();
// ---------- línea de tiempo
const WX=0;
function logo(t,t0,yw,ys,tOut){// t0: aparecen las 5 bolitas
 const a=t-t0,on=a>=0&&t<tOut+.5;const out=ei(sg(t,tOut,tOut+.4));
 LT.forEach((l,i)=>{l.m.visible=l.sh.visible=bola[i].visible=on;if(!on)return;{const q=1-cl(out*25),m=l.m.material;m.clearcoat=.8*q;m.specularIntensity=q;}const p=eo(cl(a/.34)),mk=a-.36-i*.075,k=mk<=0?0:spr(mk,12,7.5);morph(l,k);
  const bx=(i-2)*1.45,hop=Math.sin(cl(a/.36)*Math.PI)*.9*(1-Math.abs(i-2)*.12);
  l.m.position.set(mix(mix(0,bx,p),l.x,cl(k,0,1)),yw+mix(0,l.y-1.05,cl(k))+hop+out*13+Math.sin(t*2+i)*.03,out*2);{const B=bola[i];B.position.copy(l.m.position);B.visible=k<.6;l.m.visible=k>.02;B.scale.setScalar(Math.max(.01,(k<=0?eo(cl(a/.12)):1)-k*.9))}
  l.m.rotation.set(Math.sin(t*1.3+i*.6)*.05*(1-out)+out*.35,(1-cl(k))*-.6+Math.sin(t*1.1+i*.5)*.12,(1-cl(k))*.3);
  l.sh.position.set(l.m.position.x,yw-1.5,-1);l.sh.scale.set(1.9,.55,1);l.sh.material.opacity=.75*(1-out)});
 const s=a-.62,k=spr(s,11,6.5);sello.visible=selSh.visible=on&&s>0;if(!sello.visible)return;
 sello.scale.setScalar(Math.max(k*1.12,.001)*(1-out*.3));sello.position.set(0,ys+out*13,0);sello.rotation.set(0,(1-ex(cl(s/1.1)))*-5+Math.sin(t*1.2)*.16,0);
 sello.crece(eo(sg(s,.3,.6)),spr(s-.5,12,6),spr(s-.62,12,6));selSh.position.set(0,ys-1.95,-1.2);selSh.scale.set(2.6,.5,1);selSh.material.opacity=k*.5*(1-out)}
const tapAt=(t,ts,x,y)=>{const a=t-ts;if(a<-.35||a>.3)return 0;tap.style.left=x+'px';tap.style.top=y+'px';const pr=a<0?1:0;tap.style.transform=`scale(${a<0?mix(1.5,.85,eo(cl((a+.35)/.35))):mix(.85,1.6,eo(a/.3))})`;tap.style.opacity=a<0?cl((a+.35)/.2):1-a/.3;return 1};
const press=(n,t,ts)=>{const a=t-ts;n.style.transform=`scale(${1-.06*Math.max(0,1-Math.abs(a)/.12)})`};
window.seek=t=>{
 drawHL(t);
 // caos
 C.forEach(c=>{const s=spr(t+.3-c.k*.09,10,6.5),q=ei(sg(t,1.95+c.k*.03,2.4+c.k*.03));if(!show(c.n,t<2.65&&s>0))return;const a=t*1.6+c.k*2;const x=mix(c.x+Math.cos(a)*14,540,q),y=mix(c.y+Math.sin(a*1.2)*16+(1-s)*500,960,q);
  c.n.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) perspective(1400px) rotateY(${Math.sin(a)*13}deg) rotateX(${Math.cos(a)*9}deg) rotate(${c.r+Math.sin(a*.8)*3+q*220}deg) scale(${Math.max(.001,s*(1-q*.96))})`;c.n.style.left=c.n.style.top='0';c.n.style.zIndex=c.k});
 // semilla
 {const g=spr(t-2.18,13,7),e=sg(t,2.62,2.76);const v=t>2.18&&t<2.76;seed.visible=seedSh.visible=v;if(v){const sq=Math.sin(e*Math.PI/2);seed.position.set(0,0,0);seed.scale.set(g*.95*(1+sq*.9),g*1.05*(1-sq*.55),g*.9)
  ;seed.rotation.z=.2;seedSh.position.set(0,-1.6,-1);seedSh.scale.set(3,.7,1);seedSh.material.opacity=g}}
 if(t<6)logo(t,2.76,0,3.0,4.75);else logo(t,30.05,1.35,4.45,99);
 // teléfono
 {const v=t>4.8&&t<14.3;ph.visible=phSh.visible=v;let sv=false;if(v){const a=spr(t-4.85,5.2,4.6),fl=eio(sg(t,9.35,10.35)),zo=eio(sg(t,13.35,14.1));
  ph.position.set(Math.sin(t*.9)*.08,mix(-17,Y(1235),a)+Math.sin(t*1.5)*.07,Math.sin(fl*Math.PI)*-3);
  ph.rotation.set(mix(.5,.04,cl(a))+Math.sin(t*1.1)*.025,mix(-7.4,-.2,ex(cl((t-4.85)/1.35)))+fl*(Math.PI*2+.42)+Math.sin(t*.8)*.05,mix(.35,.018,cl(a))-fl*.036);ph.scale.setScalar(1+zo*.25);ph.position.y-=zo*2;
  phSh.position.set(0,ph.position.y-PH/2-.5,-3);phSh.scale.set(8,1.3,1);phSh.material.opacity=cl(a);
  ph.updateMatrixWorld();cam.updateMatrixWorld();const w=PW/2-.17,h=PH/2-.17,z=.39;const pt=[[-w,h],[w,h],[w,-h],[-w,-h]].map(([x,y])=>{const q=new T.Vector3(x,y,z).applyMatrix4(ph.matrixWorld).project(cam);return{x:(q.x+1)*540,y:(1-q.y)*960}});
  const n=new T.Vector3(0,0,1).transformDirection(ph.matrixWorld),d=cam.position.clone().sub(ph.position).normalize();sv=n.dot(d)>.06;if(sv)scr.style.transform=homog(800,1716,pt)}
  show(scr,sv);
  if(sv){const two=t>9.8;show(p3,two);show(p1,!two);show(p2,!two&&t>7.85);
   if(!two){const on=t>6.85;hr.style.background=on?'#2D6A56':'#fff';hr.style.color=on?'#fff':'';press(hr,t,6.85);press(b1,t,7.7);const k=ex(sg(t,7.85,8.3));p2.style.transform=`translateY(${(1-k)*100}%)`;const o=spr(t-8.0,13,7);p2.querySelector('#ok').style.transform=`scale(${Math.max(o,.001)})`;p2.querySelector('#okp').style.strokeDashoffset=1-eo(sg(t,8.1,8.4))}
   else{const pr=sg(t,10.5,12.75)*13;ls.style.transform=`translateY(${-eio(sg(t,10.9,12.8))*870}px)`;ck.forEach((c,i)=>{c.style.transform=`scale(${Math.max(0.001,spr(t-10.5-i*.17,14,8))})`});press(b3,t,13.35)}
   const B=(n)=>[n.offsetLeft+n.offsetWidth/2,n.offsetTop+n.offsetHeight/2];
   const any=!two?(tapAt(t,6.85,...B(hr))||tapAt(t,7.7,...B(b1))):tapAt(t,13.35,...B(b3));show(tap,any)}}
 {const a=spr(t-8.35,11,7),q=ei(sg(t,9.3,9.6));if(show(wapp,a>0&&q<1))wapp.style.transform=`translate(${q*900}px,${(1-a)*160}px) rotate(${-2+(1-a)*8}deg) scale(${mix(.5,1,a)})`,wapp.style.opacity=cl(a*2)}
 {const a=spr(t-10.45,11,7),q=ei(sg(t,13.0,13.25));if(show(cnt,a>0&&q<1)){cnt.style.transform=`scale(${Math.max(.001,a*(1-q))}) rotate(${8+(1-a)*-40}deg)`;cnt.firstChild.textContent=Math.min(13,Math.floor(sg(t,10.5,12.6)*13+.4))}}
 // fondo amarillo
 {const k=ei(sg(t,13.42,14.0)),q=eo(sg(t,20.55,21.2));const w=document.getElementById('wipe');show(w,k>0&&q<1);w.style.clipPath=`circle(${k*2000}px at 540px 1690px)`;w.style.opacity=1-q;w.style.zIndex=t<14?50:0;if(t>=14){ph.visible=phSh.visible=false;show(scr,false)}}
 // plato
 {const v=t>13.95&&t<20.75;dish.visible=disSh.visible=v;if(v){const a=spr(t-13.98,7,5.5),top=eio(sg(t,19.35,20.3));dish.position.set(0,Y(1130)+(1-a)*-14+Math.sin(t*1.4)*.05*(1-top),0);dish.rotation.x=mix(.88,Math.PI/2,top);dish.rotation.z=mix((1-cl(a))*.5,0,top);spin.rotation.y=mix(-.62+(t-14)*.075,0,eio(sg(t,18.7,20.3)));spin.position.y=mix(0,-.3,top);
  disSh.position.set(0,dish.position.y-2.6*(1-top)-.6,-4);disSh.scale.set(12,mix(6,11.5,top),1);disSh.material.opacity=.8*cl(a);
  FD.forEach(f=>{const p=t-f.t0;f.g.visible=p>0;if(p<=0)return;const T0=.3;let y;if(p<T0)y=9*(1-(p/T0)**2);else{const b=p-T0;y=b<.24?Math.sin(b/.24*Math.PI)*.35:0}const r=1-cl(p/T0);const sq=p>T0?Math.exp(-(p-T0)*14)*.28:0;f.g.position.set(f.x,f.y+y,f.z);f.g.rotation.set(f.rx+r*3,f.ry+r*2*f.s,f.rz+r*2);f.g.scale.set(1+sq,1-sq,1+sq)})}}
 POR.forEach((o,i)=>{const a=spr(t-17.15-i*.2,12,7),q=ei(sg(t,19.3+i*.03,19.6+i*.03));if(show(o.n,a>0&&q<1)){o.n.style.transform=`translateY(${Math.sin(t*2+i)*6}px) scale(${Math.max(.001,a*(1-q))}) rotate(${(i%2?2:-2)+(1-a)*10}deg)`;o.n.firstChild.textContent=Math.round(o.p[1]*sg(t,17.2+i*.2,17.7+i*.2))}});
 // hoja
 const s0=1080*4.12/3.84*1.0;{const f=sg(t,20.2,20.24),k=eio(sg(t,20.6,21.35)),sh=eio(sg(t,24.55,25.15));const on=t>20.2&&t<25.16;show(sheet,on&&t>20.55);show(pl,on);if(on){
  const A={x:540-s0*.4583,y:1130-s0*.813*.5125,w:s0},shX=100,shY=430,shW=880,shH=1330,B={x:shX+44,y:shY+224,w:792};const r=TL[0].r;const sc=mix(1,.6,sh);
  const w=mix(A.w,B.w,k),x=mix(A.x,B.x,k),y=mix(A.y,B.y,k);pl.style.width=w+'px';pl.style.height=w*.813+'px';const c=t<20.55?eio(sg(t,20.2,20.55))*430:mix(430,1100,eo(sg(t,20.55,20.95)));pl.style.clipPath=t<20.95?`circle(${c}px at 45.83% 51.25%)`:`inset(0 round ${20*k}px)`;pl.style.opacity=f;
  const tr=`translate(${mix(0,r[0]+r[2]/2-540,sh)}px,${mix((1-ex(sg(t,20.55,21.4)))*0,r[1]+r[3]/2-1095,sh)}px) scale(${mix(1,.42,sh)}) rotate(${Math.sin(t*1.3)*.8*k}deg)`;
  pl.style.left=x+'px';pl.style.top=y+'px';pl.style.transformOrigin=`${540-x}px ${1095-y}px`;pl.style.transform=tr;
  sheet.style.cssText+=`;left:${shX}px;top:${shY}px;width:${shW}px;height:${shH}px`;sheet.style.transformOrigin=`${540-shX}px ${1095-shY}px`;sheet.style.transform=tr+` scale(${mix(.86,1,spr(t-20.6,8,7))})`;sheet.style.opacity=sg(t,20.55,20.9);
  const ti=[-9,22.3,23.2];const i=t<22.3?0:t<23.2?1:2,p=PAL[i],b=t-ti[i];const pr=i?PAL[i-1]:p,m=eo(cl(b/.25));const lerp=(a,b)=>'#'+new T.Color(a).lerp(new T.Color(b),m).getHexString();sheet.style.setProperty('--m',lerp(pr[0],p[0]));sheet.style.setProperty('--a',lerp(pr[1],p[1]));
  mk.forEach((s,j)=>{s.style.transform=`scale(${j==i?Math.max(.001,i?spr(b,13,7):1):0}) rotate(${j==i&&i?(1-cl(b/.4))*-90:0}deg)`});const n=Math.ceil(cl(b/.45)*p[2].length);sn.textContent=i?p[2].slice(0,n)||' ':p[2]}}
 // bento → bolitas
 TL.forEach((o,i)=>{const a=spr(t-(i?24.95:25.0)-i*.1,9,7),k=eio(sg(t,29.3+i*.03,30.0)),on=t>24.95+(i?0:.1)&&t<30.05;if(!show(o.n,on&&a>0))return;const [x,y,w,h]=o.r;const O=[1,0,3,4,2],bx=540+(O.indexOf(i)-2)*145*1,by=Y(0)*0+960-135;
  const cw=mix(w,84,k),ch=mix(h,84,k),X0=mix(x+w/2,bx,k),Y0=mix(y+h/2,by,k)+Math.sin(k*Math.PI)*-60;o.n.style.cssText=`left:${X0-cw/2}px;top:${Y0-ch/2}px;width:${cw}px;height:${ch}px;border-radius:${mix(44,42,k)}px;background:#1D2152;transform:translateY(${(1-a)*(i?700:0)}px) scale(${i?mix(.8,1,a):mix(.85,1,a)}) rotate(${Math.sin(k*Math.PI)*(i%2?9:-9)}deg)`;o.i.style.opacity=1-sg(t,29.2,29.5);o.i.style.width=w+'px';o.i.style.height=h+'px'});
 pl2.style.transform=`scale(${1+(t-25)*.012})`;
 dq.forEach((d,i)=>{const a=(i*7)%20,k=spr(t-25.7-a*.13,13,8);const u=[2,5,6,8,11,13,14,16,18].includes(i);d.style.background=u&&k>.05?(i==13?'#FFD83D':'#3255A4'):'#fff';d.style.transform=`scale(${u&&k>0?mix(.6,1,k):1})`});
 bk.forEach((b,i)=>{b.style.transform=`scale(${Math.max(.001,spr(t-25.9-i*.28,13,7))})`});g1.style.strokeDashoffset=1-eio(sg(t,25.9,27.6));g2.style.strokeDashoffset=1-eio(sg(t,26.1,27.8));
 // cierre
 [...tag.querySelectorAll('i')].forEach((w,i)=>{const p=t-31.35-i*.07,s=spr(p,11,8),v=cl(p/.22);w.style.opacity=v;w.style.transform=`translateY(${(1-s)*50}px)`;w.style.filter=v<1?`blur(${(1-v)*10}px)`:''});show(tag,t>31.3);
 {const a=spr(t-32.1,11,6.5);if(show(cta,a>0))cta.style.transform=`scale(${a*(1+.025*Math.max(0,Math.sin((t-33)*Math.PI*2))*(t>33?1:0))})`;const b=spr(t-32.45,11,8);if(show(url,b>0))url.style.transform=`translateY(${(1-b)*60}px)`,url.style.opacity=cl(b)}
 R.render(S,cam);
};
window.ready=document.fonts.load('40px Caprasimo').then(()=>Promise.all([document.fonts.load('600 30px Onest'),document.fonts.load('700 30px Onest'),document.fonts.load('500 30px Onest'),document.fonts.load('40px "Gochi Hand"'),...[...document.images].map(i=>i.decode())])).then(()=>1);
