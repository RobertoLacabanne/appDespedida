import numpy as np, subprocess, mido
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
from pedalboard import Pedalboard,Reverb,Compressor,HighpassFilter,Distortion
SR=48000;D=35.0;N=int(SR*D);L=N+SR*2;rng=np.random.default_rng(5)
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
# ===== 0–2,5 el caos: celular vibrando, avisos, tipeo, papeles
for t,p in((.0,.5),(.42,.5),(1.12,-.5),(1.5,-.5)):put(vibr(.26),t,.24,p,.05)
for t,f,p in((.05,1318,.5),(.52,1047,-.5),(1.02,1397,-.4),(1.42,1175,.55),(1.72,1480,0)):put(bell(f,.5),t,.17,p,.2);put(bell(f*1.26,.5),t+.09,.17,p,.2)
for k in range(17):put(tick(rng.uniform(1300,2100)),.1+k*.105+rng.uniform(-.02,.02),.13,rng.uniform(-.7,.7),.05)
for t in(.18,.8,1.35):put(grano(.3,60,1800,7500),t,.22,rng.uniform(-.6,.6),.08)
for k in range(6):put(pop(300+45*k),.02+k*.09,.16,(-1)**k*.5)
put(riser(.85,250,8000),1.78,.42,0,.25);put(whoosh(.7,300,3800,.85),1.92,.50,-.8,.2,.4);put(whoosh(.7,360,4200,.85),1.92,.42,.8,.2,-.4)
for k in range(6):put(grano(.12,22,1500,7000),1.98+k*.075,.26,(-1)**k*.6,.1)
t_=T(.3);put(nrm(np.sin(2*np.pi*np.cumsum(120+500*(t_/.3)**2)/SR)*np.sin(np.pi*t_/.3)**.6),2.42,.30,0,.2) # la semilla se infla
def logo(t0,g=1):
    hit('logo',t0);put(boom(46,1.6),t0,.95*g,0,.12);put(crash,t0,.26*g,0,.2);put(bp(nz(.2),900,5000)*np.exp(-T(.2)*38)*.4,t0,.8*g,0,.3)
    for k in range(5):
        put(pop(380+k*95),t0+.36+k*.075,.62*g,(k-2)*.3,.15);put(wood[k%2],t0+.36+k*.075,.42*g,(k-2)*.3,.15);hit('letra',t0+.36+k*.075)
    put(whoosh(.75,500,5200,.35),t0+.62,.26*g,-.6,.3,.6)           # el sello gira
    n=T(.5);put(nrm(np.sin(2*np.pi*np.cumsum(260+620*(n/.5)**1.5)/SR)*np.sin(np.pi*n/.5)),t0+.92,.13*g,0,.4) # crece el tallo
    for k,f in enumerate((1175,1480)):put(grano(.18,40,2500,9000),t0+1.13+k*.12,.24*g,(-.3,.3)[k],.2);put(bell(f*2,1.),t0+1.14+k*.12,.12*g,(-.3,.3)[k],.6)
put(revc(1.3),1.46,.30,0,.1);logo(2.76)
# ===== teléfono
put(whoosh(.6,350,3000,.5),4.62,.42,0,.2);put(whoosh(.45,260,2200,.5),4.93,.5,-.7,.2,.7);put(whoosh(.36,300,2600,.5),5.20,.4,.7,.2,-.5);put(whoosh(.4,300,1800,.45),5.46,.26,-.4,.2,.2)
put(thud(74,.4,.5),5.57,.62,0,.12);hit('telefono',5.57)
def toque(t):hit('toque',t);put(tap(),t-.004,.72,.05,.12)
toque(6.85);put(bell(1175,.35),6.88,.13,.05,.25);toque(7.70);put(whoosh(.35,500,3200,.5),7.80,.22,0,.15)
hit('reservado',8.02)
for k,f in enumerate((880,1174.7,1760)):put(bell(f,1.4),8.02+k*.075,.27,(-.2,0,.2)[k],.5)
put(thud(120),8.02,.35);put(vibr(.16),8.36,.2,.3,.05);put(pop(520),8.38,.34,.3,.15);put(bell(1568,.8),8.42,.19,.3,.4);put(bell(2093,.9),8.52,.19,.3,.4);hit('mensaje',8.38)
put(whoosh(.45,400,3500,.6),9.18,.32,.2,.2,.9);put(whoosh(1.0,240,3400,.5,1.6),9.35,.62,-.9,.25,.9);put(thud(80,.35),10.30,.42);hit('giro',10.30)
put(pop(460),10.47,.38,.5,.15)
for k in range(13):
    t=10.53+k*.17;f=880*2**([0,2,4,7,9,12,14,16,19,21,24,26,28][k]/12)*.75;put(tick(f*2),t,.26,.1,.1);put(bell(f,.35),t,.11+.004*k,.25,.3);hit('tilde',t)
for k in range(5):put(bell(1568*2**([0,4,7,12,16][k]/12),.9),12.72+k*.045,.10,.4,.6)
toque(13.35);put(riser(.62,220,9000),13.37,.62,0,.2);put(whoosh(.66,180,5200,.9),13.36,.6,0,.2);put(revc(.62),13.37,.38,0,.1)
# ===== el plato
hit('amarillo',14.0);put(boom(41,1.7,2.8),14.0,1.05,0,.12);put(crash,14.0,.30,0,.2)
cer=nrm(sum(a*np.sin(2*np.pi*f*T(.9))*np.exp(-T(.9)*c) for f,a,c in((620,1,9),(1490,.6,13),(2710,.4,19),(4300,.2,30)))+.5*bp(nz(.9),700,3000)*np.exp(-T(.9)*90))
put(cer,14.27,.42,0,.3);hit('plato',14.27)
put(whoosh(.45,900,5200,.7),14.72,.26,-.6,.2,-.2)
for k in range(22):
    if k%2==0:put(grano(.09,16,2200,8500),15.03+k*.028,.30,-.45+rng.uniform(-.2,.2),.12)
put(grano(.5,150,2500,9000,env=lambda x:(1-x)),15.05,.34,-.4,.15);hit('rucula',15.05)
for k in range(5):
    t=15.65+k*.09;n=T(.16);put(nrm(np.sin(2*np.pi*np.cumsum(520-260*n/.16+40*k)/SR)*np.exp(-n*30)+.5*bp(nz(.16),500,2400)*np.exp(-n*55)),t,.66,-.35,.12);hit('tomate',t)
for k in range(8):t=16.15+k*.07;put(conga[k%3],t,.36,-.05+.1*(k%2),.12);put(thud(150+9*k,.15),t,.28,0,.05);hit('papa',t)
for k in range(6):t=16.65+k*.08;put(thud(88+4*k,.25,.7),t,.52,.35,.1);put(grano(.06,12,400,2200),t,.3,.35,.05);hit('bife',t)
s=T(1.65);siz=(f1(nz(1.65),3500,'high')*.35+np.pad(grano(1.6,900,3000,11000),(0,SR))[:len(s)]*1.0)*np.minimum(1,s/.05)*np.exp(-s*1.7);put(nrm(siz),16.67,.30,.35,.12) # el bife chisporrotea
hit('calcula',17.15)
for k in range(5):
    t=17.16+k*.2;f=[587.3,740,880,987.8,1174.7][k];put(pop(360+60*k),t,.40,(-.6,.6,-.6,.5,0)[k],.15);put(bell(f*2,.8),t+.02,.15,(-.6,.6,-.6,.5,0)[k],.4)
    for j in range(5):put(tick(1700+110*j),t+.05+j*.045,.14,(-.6,.6,-.6,.5,0)[k],.05)
put(whoosh(1.15,220,4200,.72,1.6),19.32,.55,-.7,.3,.3);put(revc(1.2),19.36,.40,0,.1);put(riser(.95,300,7000,False),19.58,.30,0,.2)
put(chimes,20.18,.34,0,.4);hit('ilustracion',20.55);put(boom(52,1.1,1.6),20.55,.55,0,.15);put(grano(.35,90,1200,6500),20.72,.36,0,.15);put(thud(110),21.25,.32)
# ===== con tu marca: sello de goma + barrido + tipeo
def sellar(t):
    hit('marca',t);put(whoosh(.24,700,6000,.8),t-.2,.34,-.6,.15,.4);put(thud(98,.35,1.),t,.75,0,.15);put(wood[1],t,.38,0,.2);put(boom(58,.5,1.4),t,.35)
    for k in range(9):put(tick(1500+rng.uniform(-200,300)),t+.05+k*.05,.24,.15,.05)
    put(bell(1760,.9),t+.08,.13,.2,.5)
sellar(22.3);sellar(23.2);put(whoosh(.6,350,4200,.6),24.52,.48,.4,.2,-.5);put(riser(.6,250,6000,False),24.62,.34)
# ===== grilla
hit('grilla',25.24);put(boom(44,1.3,2.4),25.24,.85,0,.12);put(crash,25.24,.24,0,.2)
for k,(t,p) in enumerate(((25.17,.5),(25.27,-.5),(25.37,.4),(25.47,0))):put(whoosh(.24,500,3200,.7),t-.18,.20,p,.1);put(thud(118+22*k,.25),t,.44,p,.12);put(wood[k%2],t,.22,p,.15)
for k in range(9):put(tick(1900+60*k),25.72+[14,1,15,2,17,18,11,12,6][k]*.13,.36,.5,.12)
for k in range(5):put(bell(1174.7*2**([0,2,4,7,9][k]/12),.5),25.95+k*.28,.26,-.5,.3);put(tap(),25.95+k*.28,.4,-.5,.1)
n=T(1.7);put(nrm(np.sin(2*np.pi*np.cumsum(330*2**(n/1.7*1.6))/SR)*np.sin(np.pi*n/1.7)*(1+.3*np.sin(2*np.pi*11*n))),25.9,.15,.4,.5)
# ===== se comprime y vuelve el logo
put(riser(.92,180,9500),29.10,.75,0,.2);put(whoosh(.85,220,5600,.88,1.6),29.15,.6,-.9,.2,0);put(whoosh(.85,250,5000,.88,1.6),29.15,.5,.9,.2,0);put(revc(.9),29.12,.42)
for k in range(5):put(pop(620-60*k),29.55+k*.075,.28,(k-2)*.35,.1)
logo(30.05,1.05)
for k in range(5):put(tick(1500+80*k),31.36+k*.07,.12,0,.15)
hit('boton',32.13);put(pop(330,.22),32.12,.8,0,.15);put(tap(),32.12,.5,0,.1);put(boom(50,1.8,1.8),32.37,.62,0,.15);hit('cierre',32.37)
for t in(33.25,34.25):put(thud(120,.2),t,.16)
rv=Pedalboard([HighpassFilter(220),Reverb(room_size=.62,damping=.45,wet_level=1,dry_level=0,width=1)])(wet.T.astype(np.float32),SR).T
np.save('au/sfx.npy',(dry+rv*.9).astype(np.float32));import json;json.dump(R,open('au/hits.json','w'));print('sfx pico',np.abs(dry).max(),len(R))
