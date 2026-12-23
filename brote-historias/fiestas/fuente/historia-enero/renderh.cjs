const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const FPS=60,D=23,TOT=FPS*D,W=4;(async()=>{const t0=Date.now();let done=0;
await Promise.all([...Array(W)].map(async(_,k)=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/hist.html');await p.evaluate(()=>window.ready);const c=await p.context().newCDPSession(p);
const a=Math.round(TOT*k/W),z=Math.round(TOT*(k+1)/W);const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','10','-pix_fmt','yuv420p','-threads','1',`hs${k}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=a;i<z;i++){await p.evaluate(t=>cuadro(t),i/FPS);const s=await c.send('Page.captureScreenshot',{format:'jpeg',quality:96});if(!ff.stdin.write(Buffer.from(s.data,'base64')))await new Promise(r=>ff.stdin.once('drain',r));if(++done%60==0)fs.writeFileSync('progh.txt',`${done}/${TOT} ${((Date.now()-t0)/1000)|0}s`)}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()}));console.log('ok',(Date.now()-t0)/1000)})()
