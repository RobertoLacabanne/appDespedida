import * as T from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import G from './glyphs.json';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),mix=(a,b,k)=>a+(b-a)*k,out=x=>1-(1-x)**4,io=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
const sp=(t,w=13,z=7)=>t<=0?0:1-Math.exp(-z*t)*(Math.cos(w*t)+z/w*Math.sin(w*t));
let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const ui=document.getElementById('ui'),el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return ui.appendChild(d.firstChild)};
const R=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(1080,1920,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;
const S=new T.Scene();S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;S.environmentIntensity=.6;
const cam=new T.PerspectiveCamera(30,1080/1920,.5,160);
const L=new T.DirectionalLight(0xfff0d8,2.5);L.position.set(-8,16,14);L.target.position.set(0,3.5,0);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-9,right:9,top:10,bottom:-9,near:1,far:50});L.shadow.radius=5;L.shadow.bias=-.0005;L.shadow.normalBias=.04;S.add(L,L.target);
const glow=new T.PointLight(0xffdc70,0,14,1.6);glow.position.set(0,3,1.5);S.add(glow);
const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.34,clearcoat:.7,clearcoatRoughness:.2,...o});
const ms=(g,m,p,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;q.position.set(x,y,z);p.add(q);return q};
const gr=(p=S)=>{const g=new T.Group();p.add(g);return g};
// ---- suelo del globo
const GC=4.5,GR=7.2;const nieve=M(0xffffff,{roughness:.85,clearcoat:0});
{const th=Math.acos(-GC/6.95);const c=ms(new T.SphereGeometry(6.95,64,24,0,Math.PI*2,th,Math.PI-th),nieve,S,0,GC,0);c.castShadow=false;const r=6.95*Math.sin(th);const d=ms(new T.SphereGeometry(r,72,20,0,Math.PI*2,0,Math.PI/2),nieve,S,0,-.32,0);d.scale.y=.06;d.castShadow=false;
 for(const[x,z,s]of[[-3.7,-1.9,1.1],[3.6,-2.3,1.3],[4.1,.4,.7],[-4.2,.7,.6]]){const m=ms(new T.SphereGeometry(s,32,20),nieve,S,x,-.12,z);m.scale.y=.42}}
// ---- hoja
const leafS=new T.Shape();leafS.moveTo(0,0);leafS.bezierCurveTo(.42,.12,.46,.62,0,1.12);leafS.bezierCurveTo(-.46,.62,-.42,.12,0,0);
const leafG=(()=>{let g=new T.SphereGeometry(1,28,20);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=(p.getY(i)+1)/2,w=.4*Math.pow(Math.sin(Math.PI*Math.pow(v,.8)),.85)||0,q=Math.hypot(p.getX(i),p.getZ(i))||1;p.setXYZ(i,p.getX(i)/q*w,v*1.14,p.getZ(i)/q*w*.2)}}const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)+Math.abs(x)*.38-y*y*.16)}g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);g.computeVertexNormals();return g})();
// ---- Brotito
const B=gr(),cu=gr(B),vd=M(0x2FC476,{roughness:.42}),neg=M(0x1D2152,{roughness:.1}),bl=new T.MeshBasicMaterial({color:0xffffff});
{const b=ms(new T.SphereGeometry(1,64,48),vd,cu,0,1,0);b.scale.set(1.02,.96,.96)}
const ojos=[-1,1].map(s=>{const g=gr(cu);g.position.set(s*.36,1.16,.84);g.rotation.y=s*.34;ms(new T.SphereGeometry(.2,32,24),neg,g).scale.set(.86,1.12,.5);const a=ms(new T.SphereGeometry(.066,16,12),bl,g,-.055,.085,.1);a.castShadow=false;ms(new T.SphereGeometry(.032,12,8),bl,g,.06,-.07,.105).castShadow=false;return g});
[-1,1].forEach(s=>{const c=ms(new T.SphereGeometry(.15,24,16),new T.MeshStandardMaterial({color:0xF47C6B,roughness:.8}),cu,s*.62,.86,.74);c.scale.set(1,.68,.3);c.rotation.y=s*.62;c.castShadow=false});
const boca=ms(new T.TorusGeometry(.13,.036,12,28,Math.PI),neg,cu,0,.93,.955);boca.rotation.z=Math.PI;const boca2=ms(new T.SphereGeometry(.13,24,16),M(0xB13424),cu,0,.86,.92);boca2.scale.set(1,1,.35);
const buf=M(0xFFD83D,{roughness:.8,clearcoat:0});{const s=ms(new T.TorusGeometry(.86,.15,18,60),buf,cu,0,.46,0);s.rotation.x=Math.PI/2;s.scale.set(1.02,.98,1.1)}
const cola=gr(cu);cola.position.set(.42,.44,.86);ms(new RoundedBoxGeometry(.3,.72,.13,4,.05),buf,cola,0,-.3,.04);for(let i=0;i<2;i++)ms(new RoundedBoxGeometry(.31,.08,.14,3,.03),M(0xF15A4A,{roughness:.8,clearcoat:0}),cola,0,-.42-i*.15,.045);
const braz=[-1,1].map(s=>{const g=gr(cu);g.position.set(s*.9,.88,.12);const m=ms(new T.CapsuleGeometry(.14,.32,8,16),vd,g,0,-.2,0);return g});
[-1,1].forEach(s=>{const p=ms(new T.SphereGeometry(.24,24,16),M(0x0A6E3F),cu,s*.4,.1,.22);p.scale.set(1,.6,1.35)});
const cop=gr(cu);cop.position.y=1.9;const tallo=ms((()=>{const g=new T.CylinderGeometry(.06,.085,1,14);g.translate(0,.5,0);return g})(),M(0x0A6E3F),cop,0,-.07,0);const ram=[-1,1].map(s=>{const l=ms(leafG,M(0x2FC476),cop,0,0,0);l.rotation.z=-s*1.15;return l});const hj=[-1,1].map(s=>{const l=ms(leafG,M(s<0?0x159a5c:0x8FDC9F),cop,0,.36,0);l.rotation.z=-s*.95;l.scale.setScalar(.92);return l});
// ---- flores
const petG=(()=>{const g=new T.SphereGeometry(1,20,14);g.scale(.27,.46,.09);g.translate(0,.5,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)+y*y*.22)}g.computeVertexNormals();return g})();
const pMa=M(0xFFA9BC,{roughness:.55}),pMb=M(0xffffff,{roughness:.55}),cMa=M(0xFFD83D,{roughness:.6});
const flor=(p,m)=>{const g=gr(p);g.userData.p=[...Array(8)].map((_,i)=>{const h=gr(g);h.rotation.z=i*Math.PI/4;return ms(petG,m,h)});const c=ms(new T.SphereGeometry(.25,24,16),cMa,g,0,0,.06);c.scale.z=.6;return g};
const abre=(g,k)=>g.userData.p.forEach((q,i)=>{q.rotation.x=mix(1.35,0,k);q.scale.setScalar(mix(.45,1,k))});
const FL=flor(cop,pMa);FL.rotation.x=.12;
const feliz=[-1,1].map(s=>{const m=ms(new T.TorusGeometry(.16,.045,12,28,Math.PI),neg,cu,s*.36,1.13,.9);m.rotation.y=s*.34;m.castShadow=false;return m});
// ---- regalo
const caj=gr();caj.position.set(0,0,-1.9);const caC=M(0xFFFFFF,{roughness:.5}),cin=M(0x3255A4);ms(new RoundedBoxGeometry(2.6,1.9,2.6,5,.09),caC,caj,0,.95,0);ms(new RoundedBoxGeometry(.5,1.93,2.66,3,.05),cin,caj,0,.95,0);ms(new RoundedBoxGeometry(2.66,1.93,.5,3,.05),cin,caj,0,.95,0);
const tapa=gr();ms(new RoundedBoxGeometry(2.86,.5,2.86,5,.09),caC,tapa);ms(new RoundedBoxGeometry(.52,.54,2.92,3,.05),cin,tapa);ms(new RoundedBoxGeometry(2.92,.54,.52,3,.05),cin,tapa);[-1,1].forEach(s=>{const m=ms(new T.TorusGeometry(.42,.13,14,36),cin,tapa,s*.42,.56,0);m.scale.y=.72;m.rotation.z=s*.35});ms(new T.SphereGeometry(.2,20,16),cin,tapa,0,.42,0);
// ---- árbol de hojas
const arb=gr();arb.position.copy(caj.position);const tr=ms(new T.CylinderGeometry(.2,.32,8,20),M(0x8A5A2B,{clearcoat:0,roughness:.8}),arb,0,4,0);tr.geometry.translate(0,0,0);
const HO=[];const NT=10;for(let k=0;k<NT;k++){const u=k/(NT-1),n=Math.round(mix(19,6,u)),r=mix(2.5,.22,u),y=mix(2.35,8.3,u);for(let i=0;i<n;i++)HO.push({k,a:(i+(k%2)*.5)/n*Math.PI*2+rnd()*.12,r,y:y+rnd()*.14,s:mix(1.32,.82,u)*(1+rnd()*.12),c:rnd()})}
const hoM=new T.InstancedMesh(leafG,M(0xffffff,{roughness:.45,side:T.DoubleSide}),HO.length);hoM.castShadow=hoM.receiveShadow=true;hoM.frustumCulled=false;arb.add(hoM);const cs=[0x0A6E3F,0x13864e,0x1f9d5e,0x0f7a47].map(c=>new T.Color(c));HO.forEach((h,i)=>hoM.setColorAt(i,cs[Math.floor(h.c*4)]));
const O=new T.Object3D(),q1=new T.Quaternion(),q2=new T.Quaternion(),EY=new T.Vector3(0,1,0),EX=new T.Vector3(1,0,0);
// luces del árbol
const LU=[];const luG=new T.SphereGeometry(.1,14,10),luM=[0xFFF1A8,0xFFD83D,0xFFFFFF].map(c=>new T.MeshBasicMaterial({color:c}));for(let i=0;i<46;i++){const u=i/45,a=u*Math.PI*9,r=mix(3.05,.5,u),y=mix(2.0,8.5,u);const m=ms(luG,luM[i%3],arb,Math.sin(a)*r,y,Math.cos(a)*r);m.castShadow=false;LU.push(m)}
// adornos = las 4 herramientas
const AD=[['Turnos',0x3255A4,1.75,3.05,2.75],['Historia clínica',0xFFD83D,-1.5,4.25,2.4],['Planes',0xF15A4A,1.05,5.55,1.95],['Informes',0xffffff,-.75,6.85,1.5]].map(([n,c,x,y,z],i)=>{const g=gr(arb);g.position.set(x,y,z);const e=gr(g);ms(new T.SphereGeometry(.56,48,32),M(c,{roughness:.12,clearcoat:1}),e,0,-.56,0);ms(new T.CylinderGeometry(.13,.15,.16,18),M(0xE9B84A,{metalness:.8,roughness:.25}),e,0,.05,0);const l=el(`<div class="l">${n}</div>`);return{g,e,l,t:7+i,x,y,z}});
// estrella
const est=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.44:.95;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelThickness:.16,bevelSize:.12,bevelSegments:6});g.translate(0,0,-.08);const m=ms(g,M(0xFFD83D,{roughness:.2,emissive:0xffb400,emissiveIntensity:.35}),arb);return m})();
// ---- flores del árbol
const FA=[...Array(15)].map((_,i)=>{const u=(i+.5)/15,y=mix(2.7,8.2,u),rr=mix(3.15,.75,u),a=[-.95,.75,-.2,1.15,-.6,.35][i%6]*.95;const g=flor(arb,i%2?pMb:pMa);g.position.set(Math.sin(a)*rr,y,Math.cos(a)*rr);g.rotation.y=a*.7;g.rotation.x=-.25;return{g,t:16.08+Math.abs(y-5)*.09+rnd()*.12,s:mix(.62,.42,u)}});
// ---- 35% OFF
const pal=(txt,W,c)=>{const g=gr();let x=0;const it=[...txt].map(ch=>{const sh=new SVGLoader().parse(`<svg><path d="${G[ch].d}"/></svg>`).paths.flatMap(p=>SVGLoader.createShapes(p));const e=new T.ExtrudeGeometry(sh,{depth:16,bevelEnabled:true,bevelThickness:5,bevelSize:2,bevelOffset:-1,bevelSegments:6,curveSegments:14});e.scale(1,-1,1);const n=e.attributes.position.count;for(let i=0;i<n;i+=3)for(const a of[e.attributes.position,e.attributes.uv]){if(!a)continue;const k=a.itemSize,A=a.array,i1=(i+1)*k,i2=(i+2)*k;for(let j=0;j<k;j++){const t=A[i1+j];A[i1+j]=A[i2+j];A[i2+j]=t}}e.computeVertexNormals();const o={e,x};x+=G[ch].w-3;return o});
 const s=W/x;g.userData.L=it.map(o=>{o.e.computeBoundingBox();const b=o.e.boundingBox,cx=(b.min.x+b.max.x)/2;o.e.translate(-cx,-b.min.y,0);o.e.scale(s,s,s);const m=ms(o.e,M(c,{roughness:.22}),g,(o.x+cx-x/2)*s,0,0);m.userData.h=o.e.boundingBox.max.y;return m});g.userData.h=Math.max(...g.userData.L.map(m=>m.userData.h));return g};
const pOFF=pal('OFF',5.3,0x24307a),p35=pal('35%',5.7,0xFFD83D);
// ---- papel picado que nieva y ráfagas
const PN=260,pp=[...Array(PN)].map((_,i)=>({a:rnd()*6.28,r:Math.sqrt(rnd())*5.6,y:rnd()*10,v:.5+rnd()*.7,w:rnd()*6,s:.6+rnd()*.7}));const pM=new T.InstancedMesh(new T.PlaneGeometry(.13,.17),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7}),PN);pM.frustumCulled=false;S.add(pM);const pc=[0xffffff,0xffffff,0xFFD83D,0xBFE8C9,0xffffff,0x9DB7EC].map(c=>new T.Color(c));pp.forEach((p,i)=>pM.setColorAt(i,pc[i%6]));
const BU=[[5.0,0,2,-1.9,90,7.5],[11.0,0,9.6,-1.9,50,4],[12.5,0,3.5,2.4,110,7],[16,.1,7.4,2.6,90,5.5]],bN=BU.reduce((a,b)=>a+b[4],0),bM=new T.InstancedMesh(new T.PlaneGeometry(.2,.27),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6}),bN);bM.frustumCulled=false;S.add(bM);const bb=[];BU.forEach(b=>{for(let i=0;i<b[4];i++){const a=rnd()*6.28,e=.25+rnd()*1.1,v=b[5]*(.5+rnd()*.7);bb.push({b,vx:Math.cos(a)*Math.cos(e)*v*.62,vy:Math.sin(e)*v*1.25,vz:Math.sin(a)*Math.cos(e)*v*.5,w:rnd()*9})}});const bc=[0xFFD83D,0xffffff,0x3255A4,0x2FC476,0xFFB8AC].map(c=>new T.Color(c));bb.forEach((_,i)=>bM.setColorAt(i,bc[i%5]));
// ---- globo de vidrio y base
const vid=new T.Mesh(new T.SphereGeometry(GR,96,64),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:1}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float o;varying vec3 n,v;void main(){float f=1.-abs(dot(n,v));float r=pow(f,3.2)*.75;float a=smoothstep(.93,.985,dot(normalize(n),normalize(vec3(-.52,.55,.66))));float b=smoothstep(.975,.995,dot(normalize(n),normalize(vec3(.6,-.25,.75))))*.5;float c=clamp(r+a*.34+b*.35+.045,0.,1.);gl_FragColor=vec4(vec3(1.),c*o);}'}));vid.position.y=GC;vid.renderOrder=9;S.add(vid);
const bas=gr();ms(new T.CylinderGeometry(5.0,5.5,1.0,72),M(0x0A6E3F),bas,0,-1.75,0);ms(new T.TorusGeometry(5.12,.2,20,90),M(0xFFD83D,{roughness:.25}),bas,0,-1.25,0).rotation.x=Math.PI/2;ms(new T.CylinderGeometry(5.5,6.1,2.3,72),M(0x0A6E3F),bas,0,-3.3,0);ms(new T.CylinderGeometry(6.4,6.5,.5,72),M(0x085A34),bas,0,-4.6,0);
const mesa=new T.Mesh(new T.PlaneGeometry(120,60),new T.ShadowMaterial({opacity:.22}));mesa.rotation.x=-Math.PI/2;mesa.position.y=-4.86;mesa.receiveShadow=true;S.add(mesa);
const som=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,40,128,128,128);g.addColorStop(0,'rgba(110,20,14,.55)');g.addColorStop(1,'rgba(110,20,14,0)');x.fillStyle=g;x.fillRect(0,0,256,256);const m=new T.Mesh(new T.PlaneGeometry(22,16),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=-4.84;S.add(m);return m})();
// ---- textos
const HL=[];const H=(txt,a,b,css='')=>{const n=el(`<div class="h" style="${css}">${txt.split(' ').map(w=>w=='|'?'<br>':`<i>${w}</i>`).join(' ')}</div>`);HL.push({n,a,b,w:[...n.querySelectorAll('i')]})};
H('Nutris: llegó | el regalo.',-1,2.7);H('¿Qué trae?',3.35,4.85);H('Todo tu | consultorio.',6.5,10.3);const gl=el('<div class="p k" style="top:215px;background:#fff;letter-spacing:.035em;font:400 120px/1 var(--d);padding:26px 56px 34px">¡¿35%?!<svg style="position:absolute;left:50%;margin-left:-34px;bottom:-54px" width="68" height="58" viewBox="0 0 68 58"><path d="M4 0L34 52L64 0" fill="#fff" stroke="#1D2152" stroke-width="5" stroke-linejoin="round"/><path d="M0 0H68" stroke="#fff" stroke-width="8"/></svg></div>');H('Felices fiestas.',22.1,99,'top:235px;font-size:122px');
const fe=el('<div class="p k" style="top:215px;background:#fff;font:700 45px/1 var(--c);padding:30px 44px">Del 23 de diciembre al 2 de enero</div>'),
 lo=el('<div class="p" style="top:1140px"><img src="brote-logo.png" style="width:330px;display:block;background:#fff;border-radius:99px;padding:14px 34px"></div>'),
 co=el('<div class="p k" style="top:1330px;background:var(--am);font:700 56px/1 var(--c);padding:34px 60px">Código <b style="font:400 64px/1 var(--d)">FIESTAS</b></div>'),
 ur=el('<div class="p" style="top:1490px;text-align:center;font:700 50px/1.35 var(--c)">35% OFF hasta el 2 de enero<br>brotenutri.com</div>');
const pop=(n,t,a,b=99)=>{const k=sp(t-a,13,7);n.style.transform=`translateX(-50%) scale(${t<a?0:k*(1-P(t,b,.2))})`;n.style.opacity=t<a||t>b+.2?0:1};
const TP=pOFF.userData.h+p35.userData.h-.03;
// ---- cámara: [t, dist, mirarY, alto, giro]
const KC=[[0,12.2,1.95,.35,-.05],[2.35,11.4,1.9,.3,.03],[3.3,18.5,2.9,1.3,.05],[4.9,18,2.7,1.1,-.05],[6.7,29.5,5.9,2.0,-.1],[10.3,29,5.9,1.6,.12],[11.4,31,5.75,1.5,.06],[12.85,31,5.75,1.5,.04],[13.55,14.5,TP+1.25,.7,-.05],[15.0,13.2,TP+1.25,.5,.04],[15.85,20.5,TP+1.95,.6,.02],[16.9,20.5,TP+1.8,.8,-.05],[17.9,31,5.75,1.4,-.03],[20.8,30,5.7,1.3,.03],[22.6,67,1.3,3.2,0],[27,66,1.3,2.8,.03]];
const kc=t=>{let i=0;while(i<KC.length-2&&t>KC[i+1][0])i++;const a=KC[i],b=KC[i+1],k=io(P(t,a[0],b[0]-a[0]));return a.map((v,j)=>mix(v,b[j],k))};
const v3=new T.Vector3();const imp=(t,a,A=.2)=>t<a?0:A*Math.exp(-(t-a)*8)*Math.sin((t-a)*42);
window.DUR=27;
window.seek=t=>{
 // Brotito
 const h35=pOFF.userData.h+.02,top=h35+p35.userData.h-.24;
 const salto=(a,d,h)=>{const k=P(t,a,d);return k>0&&k<1?4*h*k*(1-k):0};
 let x=0,y=0,z=1.7,s=1,ry=0,sq=0;
 const m1=io(P(t,3.02,.55));const m3=io(P(t,5.05,.6));x=mix(mix(0,-1.25,m1),-2.45,m3);z=mix(mix(1.7,1.1,m1),2.9,m3);y+=salto(3.02,.55,1.5);
 ry=mix(0,1.0,io(P(t,3.6,.3)))*(1-io(P(t,5.05,.3)));
 y+=salto(5.05,.6,1.3)+[7,8,9,10,11].reduce((a,q)=>a+salto(q+.02,.42,.55),0);
 const m2=io(P(t,11.7,.75));if(t>11.7){x=mix(-2.45,.1,m2);z=mix(2.9,2.45,m2);y=mix(0,top,out(P(t,11.7,.6)))+salto(11.7,.75,3.2);s=mix(1,.82,m2)}
 if(t>13){y=top+[16.35,16.95,18.6,19.6,22.6,23.6,24.6,25.6].reduce((a,q)=>a+salto(q,.5,.8),0)}
 [3.57,5.65,12.45,14,16.02,16.85,17.45,19.1,20.1].forEach(q=>sq+=imp(t,q,.22));sq+=.018*Math.sin(t*5.2);
 [3.02,5.05,11.7].forEach(q=>{const k=P(t,q-.16,.16);if(k<1)sq+=.16*k});
 B.position.set(x,y,z);B.scale.set(s*(1+sq*.7),s*(1-sq),s*(1+sq*.7));cu.rotation.y=ry+.08*Math.sin(t*1.7);cu.rotation.z=.05*Math.sin(t*2.6);cu.position.x=0;
 const par=[.9,1.05,2.2,4.3,7.6,10.4,13.72,13.88,20.4,23.2,25.2].reduce((a,q)=>Math.min(a,Math.abs(t-q)/.07),1);const sor=t>2.75&&t<5?1.18:1;ojos.forEach(o=>o.scale.set(1,Math.max(.08,cl(par))*sor,1));
 const fel=t<2.6?0:t<5?.0:1;const ab=Math.max(P(t,2.8,.12)*(1-P(t,3.9,.2))*.75,P(t,5.0,.15));boca2.scale.set(.75+ab*.35,Math.max(.01,ab),.35);boca2.visible=ab>.03;boca.visible=ab<.5;
 const sal=t<2.4?1:0,ar=t>=5?1:0;braz[0].rotation.z=mix(-.35,-2.35-.25*Math.sin(t*13),ar);braz[1].rotation.z=sal?mix(.35,2.5+.38*Math.sin(t*12),out(P(t,.25,.3))*(1-P(t,2.1,.3))):mix(.35,2.35+.25*Math.sin(t*13+1),ar);
 hj.forEach((l,i)=>{l.rotation.z=(i?-.95:.95)+.1*Math.sin(t*4+i)+sq*.9});cola.rotation.z=.1*Math.sin(t*3.4);cola.rotation.x=-.1-sq*.5;
 // === el estirón: mira, shock, tiembla, crece y florece
 {const mira=io(P(t,13.45,.2))*(1-P(t,13.92,.08)),sh=P(t,14,.07)*(1-P(t,15.9,.2)),tem=P(t,14.35,.65)*(1-P(t,15.95,.1)),cre=P(t,15,.06),ab2=sp(t-16,11,5);
 cu.rotation.x=mira*.62;if(t>13.2&&t<16){cu.rotation.y=ry-.04;cu.rotation.z=0}
 cu.position.x=tem*.045*Math.sin(t*95);cu.rotation.z+=tem*.03*Math.sin(t*81);
 const gua=P(t,15,.9),est2=t<15?-.1*P(t,14.6,.4):t<16?2.25*(1-Math.pow(1-gua,2.2))+.06*Math.sin(t*60)*gua:mix(2.25,.55,io(P(t,16.55,.6)))+imp(t,16,.35),fat=1+P(t,14.6,.4)*(1-cre)*.5;
 tallo.scale.set(fat,.5+est2,fat);const pt=.43+est2;cop.rotation.z=t>15&&t<17.4?.1*Math.sin(t*9)*P(t,15.3,.5):.05*Math.sin(t*3);
 hj.forEach((l,i)=>{const e=mix(1,.2,sp(P(t,14,.3)*.3,14,7)*(t<15?1:1-P(t,15,.35)));l.position.y=t>15?mix(.36,.36+est2*.42,P(t,15,.2)):.36;if(t>14&&t<16.1)l.rotation.z=(i?-1:1)*.95*e+tem*.05*Math.sin(t*88+i)});
 ram.forEach((l,i)=>{const k=sp(t-15.35-i*.14,12,6)*(1-P(t,16.6,.5));l.scale.setScalar(Math.max(.001,k*.55));l.position.y=.36+est2*(i?.72:.62)});
 FL.position.y=pt;const bro=sp(t-15.25,9,5);FL.visible=t>15.2;FL.scale.setScalar(Math.max(.001,(t<16?.55*bro+.12*P(t,15.6,.4):mix(.67,1.12,ab2))));abre(FL,t<16?.04*Math.sin(t*50)*P(t,15.6,.4):ab2);FL.rotation.z=t>16?.6*(1-Math.exp(-(t-16)*2))*2+.06*Math.sin(t*4):0;
 const gr1=1+sh*(.42+.05*Math.sin(t*40))*(1-P(t,15.8,.2));const fe2=t>16.05&&t<18.3;ojos.forEach(o=>{o.visible=!fe2;if(t>13.95)o.scale.x*=gr1,o.scale.y*=gr1});feliz.forEach(m=>m.visible=fe2);
 if(t>13.4&&t<13.98){boca2.visible=false;boca.visible=true}if(t>14&&t<16){boca2.visible=true;boca.visible=false;boca2.scale.set(1.0,1.25+.1*Math.sin(t*50)*tem,.35)}
 const br=t>13.3&&t<16?1:0;if(br){const v=mix(.35,2.75+.12*Math.sin(t*70)*tem,sp(t-14,16,8));braz[0].rotation.z=-v;braz[1].rotation.z=v}
 FA.forEach(f=>{const k=sp(t-f.t,11,6);f.g.visible=t>f.t;f.g.scale.setScalar(Math.max(.001,k*f.s));abre(f.g,Math.min(1.1,k));f.g.rotation.z=.12*Math.sin(t*2+f.t*30)})}
 // regalo
 const cy=t<3?mix(13,0,P(t,2.5,.5)**2):0,cq=imp(t,3,.3)+[4,4.25,4.5,4.62,4.74,4.86].reduce((a,q)=>a+imp(t,q,.12),0);caj.visible=t>2.4;caj.position.y=cy;caj.scale.set(1+cq*.5,1-cq,1+cq*.5);caj.rotation.z=[4,4.5].reduce((a,q)=>a+imp(t,q,.09),0);
 const f=Math.max(0,t-5);tapa.visible=t>2.4&&f<1.6;tapa.position.set(-1.9+1.9+f*3.4,cy+(1.98)*(1-cq)+f*13-f*f*9.5,-1.9-f*1.2);tapa.rotation.set(-f*3,0,-f*5+caj.rotation.z);tapa.scale.setScalar(1);
 glow.intensity=t<5?0:26*Math.exp(-(t-5)*2)+(t>11?14:4)+(t>12?6*Math.sin(t*6)**2:0);
 // árbol
 arb.visible=t>5;const gt=t-5.05;tr.scale.set(1,Math.max(.001,P(t,5.15,1.6)*.93),1);tr.position.y=4*tr.scale.y+.3;
 const vi=.02*Math.sin(t*2)+imp(t,11,.03)+imp(t,12,.05)+imp(t,12.5,.05);arb.rotation.z=vi;
 HO.forEach((h,i)=>{const k=sp(gt-h.k*.13-h.c*.08,11,6);const r=h.r*Math.min(1,k);O.position.set(Math.sin(h.a)*r*.55,mix(1.6,h.y,out(P(gt,h.k*.11,.55))),Math.cos(h.a)*r*.55);q1.setFromAxisAngle(EY,h.a);q2.setFromAxisAngle(EX,2.2+.05*Math.sin(t*2.4+h.c*9+h.k));O.quaternion.copy(q1).multiply(q2);O.scale.setScalar(Math.max(.0001,k*h.s*(h.r*.34+1)));O.updateMatrix();hoM.setMatrixAt(i,O.matrix)});hoM.instanceMatrix.needsUpdate=true;
 LU.forEach((l,i)=>{const k=sp(t-6.2-i*.012,14,8);l.scale.setScalar(Math.max(.001,k*(.75+.45*Math.sin(t*5+i*2.1))))});
 AD.forEach((a,i)=>{const k=sp(t-a.t+.12,12,6),d=P(t,a.t-.35,.35);a.g.visible=t>a.t-.35;const w=d*d;a.g.position.set(mix(0,a.x,w),mix(1.5,a.y,out(d))+(1-d)*Math.sin(d*3.1)*2,mix(1,a.z,w));a.g.scale.setScalar(Math.max(.001,.4+.6*Math.min(1.15,k)));a.e.rotation.z=imp(t,a.t,.5)*1.2+.07*Math.sin(t*2.6+i)});
 const es=P(t,10.55,.45);est.visible=t>10.55;est.position.set(0,mix(16,9.75,es*es)+imp(t,11,.25),0);est.rotation.y=(1-es)*9+.35*Math.sin(t*1.8);est.scale.setScalar(Math.max(.001,(window.ESTK??1)*(1+imp(t,11,.4)+.04*Math.sin(t*6))));est.material.emissiveIntensity=.25+.9*Math.exp(-Math.max(0,t-11)*3)*(t>11?1:0);
 // 35% OFF
 [[pOFF,12,0],[p35,12.5,h35]].forEach(([g,a,y0])=>{g.visible=t>a-.42;g.position.set(0,0,2.35);g.userData.L.forEach((m,i)=>{const q=P(t,a-.4+i*.05,.4);const b=a+i*.05;m.position.y=y0+mix(15,0,q*q);const u=imp(t,b,.24);m.scale.set(1+u*.5,1-u,1);m.rotation.z=imp(t,b,.08)*(i-1)})});
 // papeles
 pp.forEach((p,i)=>{const yy=((p.y-t*p.v)%10+10)%10,lim=Math.sqrt(Math.max(0,45-(yy-GC)**2)),r=Math.min(p.r,lim);O.position.set(Math.cos(p.a+t*.13)*r,yy+.05,Math.sin(p.a+t*.13)*r);O.rotation.set(t*p.w*.5+i,t*1.3+i,p.w);O.scale.setScalar(window.LIMPIO&&yy>7.3?.0001:p.s);O.updateMatrix();pM.setMatrixAt(i,O.matrix)});pM.instanceMatrix.needsUpdate=true;
 bb.forEach((p,i)=>{const u=t-p.b[0];if(u<0||u>2.6){O.scale.setScalar(.0001)}else{const e=(1-Math.exp(-1.6*u))/1.6;O.position.set(p.b[1]+p.vx*e*1.5,Math.max(.06,p.b[2]+p.vy*e*1.5-2.6*u*u),p.b[3]+p.vz*e*1.5);const d=Math.hypot(O.position.x,O.position.y-GC,O.position.z);if(d>6.9){O.position.y-=GC;O.position.multiplyScalar(6.9/d);O.position.y+=GC}O.rotation.set(u*p.w,u*p.w*.7+i,i);O.scale.setScalar(1-P(u,2,.6)+.0001)}O.updateMatrix();bM.setMatrixAt(i,O.matrix)});bM.instanceMatrix.needsUpdate=true;
 // cámara
 const[,d,ly,al,gi]=window.CAM||kc(t);const sh=[[3,.16],[12,.2],[12.5,.24],[16,.12]].reduce((a,[q,A])=>a+imp(t,q,A),0);cam.position.set(Math.sin(gi)*d,ly+al+sh,Math.cos(gi)*d);cam.lookAt(0,ly+sh*.6,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 const far=t>16.8;bas.visible=mesa.visible=som.visible=true;vid.material.uniforms.o.value=1;
 R.render(S,cam);
 // rótulos de los adornos
 AD.forEach((a,i)=>{const k=sp(t-a.t-.08,13,7)*(1-P(t,11.55+i*.04,.15));a.l.style.opacity=t>a.t+.08&&t<11.9?1:0;a.g.updateWorldMatrix(true,false);v3.set(0,-.56,.5).applyMatrix4(a.g.matrixWorld).project(cam);const px=(v3.x+1)*540,py=(1-v3.y)*960;const lado=i%2?-1:1;const w=a.l.offsetWidth;let lx=lado<0?px-w*.5-40:px-w*.5+60;lx=cl(lx,40,1040-w);a.l.style.transform=`translate(${lx}px,${py+66}px) scale(${k}) rotate(${lado*-3}deg)`});
 HL.forEach(h=>{const on=t>=h.a&&t<h.b+.35;h.n.style.display=on?'':'none';if(on)h.w.forEach((w,i)=>{const k=sp(t-h.a-i*.09,12,7),q=P(t,h.b+i*.03,.22);w.style.transform=`translateY(${(1-k)*100-q*60}px) rotate(${(1-k)*7}deg)`;w.style.opacity=cl((t-h.a-i*.09)*9)*(1-q)})});
 pop(gl,t,14.03,15.0);pop(fe,t,17.95,20.8);pop(lo,t,22.5);pop(co,t,23);pop(ur,t,24);if(t>25){co.style.transform=`translateX(-50%) scale(${1+.03*Math.sin((t-25)*Math.PI*2)})`}
};
window.ready=Promise.all([document.fonts.load('400 40px Caprasimo'),document.fonts.load('700 40px Onest'),...[...document.images].map(i=>i.decode())]).then(()=>seek(0));
