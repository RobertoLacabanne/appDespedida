const {chromium}=require('playwright');
const P='position:absolute;left:0;right:0;text-align:center;',pill='display:inline-block;border:5px solid #1D2152;border-radius:99px;box-shadow:9px 9px 0 #1D2152;color:#1D2152;';
const cod=(y,s='')=>`<div style="${P}top:${y}px"><span style="${pill}background:#FFD83D;font:700 54px/1 Onest;padding:30px 54px">Código <b style="font:400 62px/1 Caprasimo">FIESTAS</b></span></div>`;
const tit=(y,h,s)=>`<div style="${P}top:${y}px;font:400 ${s}px/1.04 Caprasimo;letter-spacing:-.015em">${h}</div>`,sub=(y,h,s=46)=>`<div style="${P}top:${y}px;font:700 ${s}px/1.3 Onest">${h}</div>`;
const fec=(y,h,s=44)=>`<div style="${P}top:${y}px"><span style="${pill}background:#fff;font:700 ${s}px/1 Onest;padding:22px 38px">${h}</span></div>`;
const A=[
['historia-1-lanzamiento',18.85,[0,41,4.3,1.4,-.03],1920,tit(215,'Regalo de fiestas',112)+cod(1398)+fec(1553,'Del 23 de diciembre al 2 de enero')],
['historia-2-anio-nuevo',18.85,[0,41,5.2,1.4,.05],1920,tit(205,'Empezá el año<br>en orden.',116)+cod(1478)+fec(1633,'Hasta el 2 de enero')],
['historia-3-ultimo-dia',18.85,[0,41,4.3,1.4,-.03],1920,tit(205,'¡Último día!',140)+cod(1398)+fec(1553,'Termina hoy, 2 de enero')],
['feed-4x5',18.85,[0,45,1.35,1.4,-.03],1350,tit(62,'Regalo de fiestas',108)+cod(1090)+fec(1232,'Del 23/12 al 2/1 · brotenutri.com',38)],
];
(async()=>{await Promise.all(A.map(async([n,t,c,h,html])=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+__dirname+'/stat.html');await p.evaluate(()=>window.ready);await p.evaluate(([t,c,h])=>{window.CAM=c;seek(t);document.getElementById('ui').innerHTML='<div style="position:absolute;inset:0">'+h+'</div>'},[t,c,html]);await p.screenshot({path:n+'.png',clip:{x:0,y:0,width:1080,height:h}});await b.close()}))})()
