// historia animada: recorre la escena del corto con otro ritmo, otra cámara y textos propios
const D=14;
const MT=[[0,3.35],[2,5],[3.4,6.5],[5,11],[6,12],[6.5,12.5],[7.1,13.3],[7.5,14],[8,15],[8.5,16],[9.5,17],[14,21.5]];
const tau=t=>{let i=0;while(i<MT.length-2&&t>MT[i+1][0])i++;const[a,b]=[MT[i],MT[i+1]];return a[1]+(b[1]-a[1])*Math.min(1,(t-a[0])/(b[0]-a[0]))};
const KC=[[0,19.5,1.7,1.1,.05],[1.8,18,1.8,1.0,-.03],[2.7,25,3.6,1.6,-.1],[3.6,29,4.9,1.7,-.08],[5.1,30,5.2,1.5,.08],[6.0,31,3.1,1.4,.03],[7,30,2.55,1.2,-.02],[8.5,30.5,2.6,1.2,.02],[9.5,39,3.62,1.5,-.04],[14,38.4,3.58,1.4,.03]];
const io=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,cl=x=>Math.min(1,Math.max(0,x)),sp=t=>t<=0?0:1-Math.exp(-7*t)*(Math.cos(13*t)+7/13*Math.sin(13*t));
const cam=t=>{let i=0;while(i<KC.length-2&&t>KC[i+1][0])i++;const a=KC[i],b=KC[i+1],k=io(cl((t-a[0])/(b[0]-a[0])));return a.map((v,j)=>v+(b[j]-v)*k).slice(0)};
const css=document.createElement('style');css.textContent=`#ui{display:none}#tx>*{position:absolute;left:0;right:0;text-align:center}.T{font:400 128px/1.04 Caprasimo;letter-spacing:-.015em}.T i{display:inline-block;font-style:normal}
.q{display:inline-block;border:5px solid #1D2152;border-radius:99px;box-shadow:9px 9px 0 #1D2152;color:#1D2152;white-space:nowrap}`;document.head.append(css);
const tx=document.createElement('div');tx.id='tx';document.body.append(tx);
const TX=[];const add=(y,h,a,b,cls='')=>{const n=document.createElement('div');n.style.top=y+'px';n.className=cls;n.innerHTML=h;tx.append(n);TX.push({n,a,b,w:cls?[...n.querySelectorAll('i')]:[n.firstElementChild]})};
const W=s=>s.split(' ').map(w=>w=='|'?'<br>':`<i>${w}</i>`).join(' ');
add(262,W('Nutri, abrí | tu regalo.'),-1,1.75,'T');
add(1312,'<span class="q" style="background:#fff;font:700 56px/1 Onest;padding:26px 48px">en tu primer mes</span>',7.0,99);
add(272,W('Aprovechá a trabajar | todo enero con'),9.35,99,'T');TX[TX.length-1].n.style.fontSize='88px';
add(1446,'<span class="q" style="background:#FFD83D;font:700 54px/1 Onest;padding:28px 50px">Código <b style="font:400 62px/1 Caprasimo">FIESTAS</b></span>',10.1,99);
add(1600,'<span style="display:inline-block;font:700 46px/1 Onest">Hasta el 2 de enero</span>',10.5,99);
window.DUR=D;
window.cuadro=t=>{window.CAM=cam(t);window.ESTK=1-cl((t-9)/.35);seek(tau(t));TX.forEach(o=>{const on=t>=o.a&&t<o.b+.3;o.n.style.display=on?'':'none';if(on)o.w.forEach((w,i)=>{const k=sp(t-o.a-i*.09),q=cl((t-o.b-i*.03)/.22);w.style.transform=o.w.length>1?`translateY(${(1-k)*100-q*60}px) rotate(${(1-k)*7}deg)`:`scale(${k})`;w.style.opacity=cl((t-o.a-i*.09)*9)*(1-q)})})};
