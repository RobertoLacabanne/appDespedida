import numpy as np, subprocess, mido
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
from pedalboard import Pedalboard,Reverb,Compressor,HighpassFilter,Distortion
SR=48000;D=43.5;N=int(SR*D);L=N+SR*2;rng=np.random.default_rng(5)
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
dry=np.zeros((L,2));wet=np.zeros((L,2))
T=lambda d:np.arange(int(SR*d))/SR
nz=lambda d:rng.standard_normal(int(SR*d))
def f1(x,a,k,o=2):return sosfilt(butter(o,a,k,fs=SR,output='sos'),x)
bp=lambda x,a,b,o=2:f1(x,[a,b],'band',o)
nrm=lambda x:x/(np.abs(x).max()+1e-9)
def put(x,t,g=1,p=0,r=.15,p2=None):
    """g ganancia · p paneo (p->p2 si se mueve) · r envío a reverb"""
    i=int(t*SR);x=np.asarray(x)[:L-i];q=np.full(len(x),p) if p2 is None else np.linspace(p,p2,len(x))
    y=np.stack([x*np.cos((q+1)*np.pi/4),x*np.sin((q+1)*np.pi/4)],1)*g*1.3;dry[i:i+len(x)]+=y;wet[i:i+len(x)]+=y*r
def svf(x,fc,q=1.2):  # pasabanda con frecuencia variable
    lo=bd=0.;o=np.empty(len(x));f=2*np.sin(np.pi*np.minimum(fc,SR/7)/SR)
    for i in range(len(x)):
        lo+=f[i]*bd;hi=x[i]-lo-bd/q;bd+=f[i]*hi;o[i]=bd
    return o
def whoosh(d,f0,f1_,pk=.55,q=1.3,air=.35):
    t=T(d);k=t/d;fc=np.where(k<pk,f0*(f1_/f0)**(k/pk),f1_*(f0*1.4/f1_)**((k-pk)/(1-pk)));e=np.where(k<pk,(k/pk)**2.4,((1-k)/(1-pk))**1.8)
    return nrm(svf(nz(d),fc,q)*e)+air*nrm(f1(nz(d),5000,'high'))*e**2
def boom(f=44,d=1.3,drv=2.2):
    t=T(d);x=np.tanh(np.sin(2*np.pi*(f*t+(1-np.exp(-t*26))*4.2))*drv)*np.exp(-t*3.6);tr=bp(nz(d),200,2600)*np.exp(-t*60)*.7;tail=f1(nz(d),260,'low')*np.exp(-t*6)*1.6;return nrm(x+tr+tail)
def riser(d,a=200,b=7000,tono=True):
    t=T(d);k=t/d;x=nrm(svf(nz(d),a*(b/a)**k,2.2))*k**2
    if tono:
        ph=2*np.pi*np.cumsum(146.8*2**(k*2))/SR;x+=.35*(np.sin(ph)+.5*np.sin(1.5*ph)+.3*np.sign(np.sin(2*ph))*.4)*k**1.6*(1+.4*np.sin(2*np.pi*np.cumsum(6+18*k)/SR))
    return nrm(x)
def pop(f=420,d=.16):
    t=T(d);x=np.sin(2*np.pi*np.cumsum(f*(1+1.5*np.exp(-t*-0)*np.minimum(1,t/.05)))/SR)*np.exp(-t*34);return nrm(x+.35*bp(nz(d),1500,6000)*np.exp(-t*400))
def tap():
    t=T(.14);return nrm(np.sin(2*np.pi*170*t)*np.exp(-t*55)+.6*bp(nz(.14),1800,5200)*np.exp(-t*380)+.35*np.sin(2*np.pi*2350*t)*np.exp(-t*150))
def tick(f=2200):
    t=T(.05);return nrm(np.sin(2*np.pi*f*t)*np.exp(-t*170)+.5*bp(nz(.05),3000,9000)*np.exp(-t*500))
def bell(f,d=1.1):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*c) for r,a,c in((1,1,5),(2,.45,8),(3.01,.22,13),(5.4,.1,24)))*np.minimum(1,t/.002)
def thud(f=90,d=.3,w=.35):
    t=T(d);return nrm(np.sin(2*np.pi*(f*t+(1-np.exp(-t*50))*.8))*np.exp(-t*19)+w*f1(nz(d),1100,'low')*np.exp(-t*34))
def grano(d,n,a,b,dec=900,env=None):
    o=np.zeros(int(d*SR)+3000);
    for x in np.sort(rng.random(n)):
        l=int(rng.integers(150,900));g=bp(nz(l/SR+.001)[:l],a*rng.uniform(.8,1.2),b*rng.uniform(.8,1.1))*np.exp(-np.arange(l)/(l*.28));i=int(x*d*SR);o[i:i+l]+=g*rng.uniform(.3,1)*(env(x) if env else 1)
    return nrm(o)
def vibr(d=.34):
    t=T(d);return nrm(np.tanh(3*np.sin(2*np.pi*158*t))*(.6+.4*np.sign(np.sin(2*np.pi*27*t)))*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.02)+.12*bp(nz(d),700,2500))
def gm(ev,bank9=True,prog=0,d=3):
    mf=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=480000));c=9 if bank9 else 0;tr.append(mido.Message('program_change',channel=c,program=prog))
    for k,(m,v) in enumerate(ev):tr.append(mido.Message('note_on',channel=c,note=m,velocity=v,time=0))
    tr.append(mido.Message('note_off',channel=c,note=ev[0][0],velocity=0,time=int(d*1000)));mf.save('au/x.mid');subprocess.run(['fluidsynth','-ni','-q','-g','.7','-R','0','-C','0','-r',str(SR),'-F','au/x.wav',SF,'au/x.mid'],check=True,capture_output=True);x=wavfile.read('au/x.wav')[1].mean(1)/32768;x=x[:int(d*SR)];i=np.argmax(np.abs(x)>.004);return nrm(x[i:])
crash=gm([(49,120)]);wood=[gm([(m,115)],d=.4) for m in(76,77)];conga=[gm([(m,115)],d=.6) for m in(62,63,64)];chimes=gm([(84,110)],d=2.4) 
def revc(d):x=crash[:int(d*SR)][::-1].copy();return x*np.linspace(0,1,len(x))**1.5
R=[] # registro para verificar sincronía
def hit(n,t):R.append((n,t))
cer=nrm(sum(a*np.sin(2*np.pi*f*T(.9))*np.exp(-T(.9)*c) for f,a,c in((620,1,9),(1490,.6,13),(2710,.4,19),(4300,.2,30)))+.5*bp(nz(.9),700,3000)*np.exp(-T(.9)*90))
def toque(t,g=.8):hit('toque',t);put(tap(),t-.004,g,.1,.12)
def golpe(t,g=1,f=44):hit('golpe',t);put(boom(f,1.4,2.4),t,g,0,.12);put(crash,t,.25*g,0,.2)
def latigo(t,p,g=.42,f=3400):put(whoosh(.5,300,f,.55),t-.27,g,-p,.2,p);put(thud(86,.2,.5),t+.1,.26,p*.4,.08)
# gancho
for k in range(16):put(tick(1300+rng.uniform(-150,500)),.02+k*.0625,.34,rng.uniform(-.2,.2),.05)
n=T(.42);err=nrm(np.tanh(4*np.sin(2*np.pi*196*n))+np.tanh(4*np.sin(2*np.pi*208*n)))*np.minimum(1,(.42-n)/.05);put(err*.8,1.02,.40,0,.1);hit('error',1.02)
for k in range(12):put(tick(700+40*k),1.08+k*.06,.2,rng.uniform(-.8,.8),.1)
put(whoosh(.24,600,5200,.85),1.28,.4,-.3,.1,.1);golpe(1.5,.85,48);put(thud(105,.35,1.),1.5,.7)
put(riser(.5,300,9000),2.48,.5,0,.2);put(whoosh(.48,300,5000,.9),2.5,.55,-.7,.2,.2);put(revc(.9),2.08,.3)
# marca
golpe(3.0,1,45);put(pop(300,.22),3.02,.5)
for k in range(5):put(pop(420+80*k),3.4+k*.075,.3,(k-2)*.3)
for k in(3.58,3.67,3.85,3.94):put(tick(1500),k,.2)
# turnos
latigo(5.0,.8);toque(6.35,.7);put(whoosh(.35,500,3600,.6),6.42,.28,-.8,.1,0);put(thud(130),6.68,.4);put(pop(520),7.02,.45,.2)
for f,d in((1568,0),(2093,.1)):put(bell(f,.9),7.06+d,.25,.3,.4)
hit('mensaje',7.02);put(vibr(.16),7.0,.22,.2,.05);toque(7.98)
for k,f in enumerate((1175,1480)):put(bell(f,.6),8.04+k*.07,.2,.4,.3)
# historia clinica
latigo(9.0,.2,.5,2600)
for k in range(24):put(tick(1500+rng.uniform(-300,400)),9.6+k*.063,.24,rng.uniform(-.3,.3),.05)
for k,t in enumerate((11.22,11.47,11.72)):toque(t,.55);put(bell(880*2**([0,4,7][k]/12),.5),t+.02,.22,(-.4,.3,-.3)[k],.3);put(pop(420+70*k),t+.02,.3)
toque(12.65);put(whoosh(.6,260,3600,.6),12.75,.5,.6,.2,-.2);put(thud(95,.3),13.08,.5)
for k in range(3):put(whoosh(.4,600,4200,.6),13.08+k*.17,.24,-.4,.2,.4);put(thud(140+20*k),13.6+k*.17,.42);put(bell(1175*2**([0,4,7][k]/12),.8),13.66+k*.17,.25,.2,.4);hit('ficha',13.6+k*.17)
# calculo
latigo(15.0,.8)
for k in range(5):put(pop(340+50*k),15.55+k*.07,.26,(k-2)*.3)
toque(16.15,.5)
for k in range(15):put(tick(2300-70*k),16.62+k*.055,.40,.4-.05*k,.05)
n=T(1.3);put(nrm(np.sin(2*np.pi*np.cumsum(620*2**(-n/1.3*1.2))/SR)*np.sin(np.pi*n/1.3)**.7),16.35,.12,.3,.3,-.3)
for t in(16.85,17.0,17.18):put(wood[0],t,.5,.1,.15)
put(thud(100,.3),17.72,.45);put(pop(460),17.92,.45,.4);put(bell(1760,.8),17.95,.18,.4,.4);hit('porciones',17.92)
# sin tacc
latigo(19.0,-.2,.5,2800)
for k in range(24):put(pop(300+18*k,.1),19.4+k*.018,.16,(k%5-2)*.3,.05)
toque(20.48,.95);golpe(20.5,.85,50)
for k in range(15):put(whoosh(.22,700,3500+100*k,.3),20.52+k*.035,.20,(k%5-2)*.4,.1,(k%5-2)*.5);put(pop(700-25*k,.1),20.52+k*.035,.26,(k%5-2)*.4)
for k in range(9):put(wood[k%2],21.7+k*.02,.26,(k%3-1)*.4)
for k in range(3):put(bell(1175*2**([0,4,7][k]/12),1),21.78+k*.06,.2,0,.5)
hit('quedan',21.7)
# platos
latigo(23.0,.8,.55);put(boom(46,1,1.8),23.0,.6);put(cer,23.32,.42,0,.3);hit('plato',23.32)
put(grano(.4,80,2200,8500,env=lambda x:1-x),23.42,.26,-.3)
toque(24.95);put(whoosh(.5,400,5200,.6),25.0,.48,-.4,.2,.4);put(cer,25.4,.34,.1,.4);put(chimes,25.2,.2,0,.4)
# marca propia: un sello por cambio
latigo(27.0,.2,.5,2600)
for k in range(6):
    t=28+k*.5;put(thud(98+6*k,.32,1.),t,.75,0,.12);put(wood[k%2],t,.38,(-.3,.3)[k%2],.15);put(whoosh(.2,700,5200,.8),t-.18,.26,(-.6,.6)[k%2],.1);hit('sello',t)
put(whoosh(.6,350,4600,.7),30.72,.55,-.5,.2,.4);put(pop(500),31.12,.5,.2);put(bell(1568,.9),31.62,.2,.3,.4);put(bell(2093,.9),31.70,.2,.3,.4);put(pop(620),31.97,.45,-.3);put(vibr(.16),31.95,.2,-.3,.05);hit('enviado',31.12)
# control
latigo(33.0,.8,.45,2400);put(boom(40,1.6,1.6),33.0,.55)
for k in range(2):
    put(whoosh(.35,300,3000,.6),34.42+k*.4,.35,(-.8,.8)[k],.2,(-.3,.3)[k]);put(thud(92+20*k,.3),34.72+k*.4,.6,(-.3,.3)[k])
    for j in range(8):put(tick(1500+(80 if k else -60)*j),34.8+k*.4+j*.05,.26,(-.3,.3)[k],.05)
    hit('dato',34.72+k*.4)
put(pop(480),35.74,.45);put(bell(1480,1),35.8,.16,0,.5)
put(riser(.85,200,9500),36.05,.6,0,.2);put(revc(.9),36.05,.4)
# cierre
golpe(37.0,1.05,42)
put(thud(110,.3),37.75,.45)
for k in range(4):put(thud(125+20*k,.2),39.22+k*.12,.42,(-.4,.4)[k%2]);put(wood[k%2],39.22+k*.12,.3,(-.4,.4)[k%2]);hit('herramienta',39.22+k*.12)
for k in range(5):put(pop(420+80*k),39.9+k*.075,.25,(k-2)*.3)
put(pop(320,.22),40.42,.8);hit('boton',40.42);toque(41.02,.95);put(boom(48,1.8,1.9),41.5,.7);hit('cierre',41.5)
rv=Pedalboard([HighpassFilter(220),Reverb(room_size=.62,damping=.45,wet_level=1,dry_level=0,width=1)])(wet.T.astype(np.float32),SR).T
np.save('au/sfx2.npy',(dry+rv*.9).astype(np.float32));import json;json.dump(R,open('au/hits2.json','w'))
