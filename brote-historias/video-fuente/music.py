import numpy as np, mido, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
from scipy.io import wavfile
from pedalboard import Pedalboard,Reverb,Compressor,Limiter,HighpassFilter,LowpassFilter,HighShelfFilter,LowShelfFilter,PeakFilter,Distortion,Chorus,Gain,Delay
SR=48000;D=35.0;N=int(SR*D);rng=np.random.default_rng(11)
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
B=11.24/24
def bt(b):  # pulso -> segundos: 0=logo 2.76 · 24=amarillo 14.00 · 38=hoja 20.56 · 48=grilla 25.24 · 58=logo final 30.05
    if b<=48:return 2.76+b*B
    if b<=58:return 25.24+(b-48)*.481
    return 30.05+(b-58)*B
# ---------- armonía (por pulso)
Ch={'D':(38,[62,66,69]),'A':(37,[61,64,69]),'Bm':(35,[62,66,71]),'G':(43,[62,67,71]),'Gb':(31,[59,62,67]),'DF':(42,[62,66,69]),'A7':(33,[61,64,67,69]),'Em':(40,[59,64,67])}
prog=[(0,'D'),(4,'D'),(8,'A'),(12,'Bm'),(16,'G'),(20,'Em'),(22,'A7'),(24,'D'),(28,'A'),(32,'Bm'),(36,'G'),(37,'A7'),(38,'G'),(42,'DF'),(46,'A7'),(48,'G'),(50,'A'),(52,'Bm'),(54,'DF'),(56,'G'),(57,'A7'),(58,'D'),(60,'G'),(61,'A7'),(62.95,'D')]
def ch(b):
    c='D'
    for x,n in prog:
        if b>=x-1e-6:c=n
    return Ch[c]
S={}  # stem -> [(t,dur,nota,vel)]
def nt(s,b,d,n,v,hum=.004):S.setdefault(s,[]).append((max(0,bt(b)+rng.normal(0,hum)),max(.04,bt(b+d)-bt(b)),int(n),int(np.clip(v+rng.normal(0,4),1,127))))
def at(s,t,d,n,v):S.setdefault(s,[]).append((t,d,int(n),int(v)))
# ---------- 0–2,5: nervio (pizzicato y contrabajo, cada vez más apretado)
ts=0.0;k=0;g=.30
while ts<2.2:
    at('pizz',ts,.2,[62,63,69,68,74,75][k%6]+(12 if k%4==3 else 0),62+k*3)
    if k%2==0:at('cbajo',ts,.25,[38,39][(k//2)%2],84)
    ts+=g;g=max(.105,g*.90);k+=1
for j,n in enumerate([61,64,67,70]):at('trem',.05,2.3,n,46)
# ---------- firma sonora de 5 notas: B-r-o-t-e
MOT=[74,78,81,83,86]
def firma(t0,v=112):
    for j,n in enumerate(MOT):
        for s,o,dv in(('marimba',0,0),('glock',12,-26),('vibra',0,-22)):at(s,t0+.36+j*.075,.9,n+o,v+dv)
    for j,n in enumerate([86,90,93,98]):at('glock',t0+1.12+j*.05,1.2,n,72-j*5)
firma(2.76);firma(30.05,120)
for t0 in(2.76,30.05):
    for n in(38,50,57,62,66,69):at('cuerdas',t0,2.0,n,84)
    for n in(50,57,62,66):at('metal',t0,.42,n,88)
    at('timbal',t0,1.5,38,112)
# ---------- groove
hook=[(0,81),(1,78),(1.5,81),(2,83),(3,81),(4,86),(5,83),(5.5,81),(6,78),(7,76),(7.5,78)] # 8 corcheas x 2 (en corcheas/2)
b=5.0
while b<58:
    brk=(22.6<=b<24)or(36.4<=b<38)or(56.2<=b<58);i=round(b*4);e=i%16;sec=0 if b<14 else 1 if b<24 else 2 if b<38 else 3 if b<48 else 4
    ba,cs=ch(b)
    # marimba arpegiada (16avos sincopados)
    pat={0:0,3:2,6:1,8:0,10:2,13:1}
    if e in pat and not brk:nt('marimba',b,.4,cs[pat[e]%len(cs)]+12,(74 if sec<2 else 66)+(10 if e%8==0 else 0))
    if sec>=1 and sec!=3 and i%2==0 and not brk:nt('kalimba',b,.4,cs[(i//2)%len(cs)]+24,58)
    # guitarra a contratiempo
    if sec>=1 and e in(2,6,10,14,15) and not brk and sec!=3:
        for q,n in enumerate(cs):at('guitarra',bt(b)+q*.009,.16,n,66+(8 if e in(6,14) else 0))
    # bajo
    if not brk:
        bp={0:1,3:.6,6:.8,10:.75,13:.7} if sec!=3 else {0:1,10:.7}
        if e in bp:nt('bajo',b,.55 if sec!=3 else 1.6,ba+(12 if e==13 and sec in(2,4) else 0),104*bp[e]**.5,.002)
    b+=.25
def hk(b0,bars,oct=0,vv=92):
    for r in range(bars):
        for x,n in hook:
            y=b0+r*4+x/2
            if y<b0+bars*4:
                nt('marimba',y,.5,n+oct,vv);nt('glock',y,.5,n+12+oct,46);nt('silbo',y,.42,n+oct,60)
hk(10,1,0,80);hk(24,3);hk(48,2)
for x,n in((56,83),(56.5,86),(57,88),(57.5,85)):nt('marimba',x,.4,n,92);nt('glock',x,.4,n+12,50)
# plan con tu marca: respiro lírico (arpa, vibráfono, cuerdas largas)
for j in range(12):at('arpa',20.50+j*.03,1.5,[62,64,67,69,71,74,76,79,81,83,86,91][j],60+j*3)
for x in np.arange(38.5,46,.5):
    ba,cs=ch(x);nt('arpa',x,.9,(cs+[c+12 for c in cs])[int(x*2)%6]+12,70);
for x,d,n in((39,1.5,83),(40.5,1,81),(42,1.5,78),(43.5,1,81),(45,1,83),(46,2,85)):nt('vibra',x,d,n,78)
# cuerdas y coro
for k,(x,n) in enumerate(prog):
    z=prog[k+1][0] if k+1<len(prog) else 66
    if x<8:continue
    ba,cs=Ch[n];v=50 if x<24 else 82 if x<38 else 70 if x<48 else 88
    for m in cs+[ba+12]:nt('cuerdas',x,z-x,m,v,0)
    if 24<=x<38 or 48<=x:
        for m in cs:nt('coro',x,z-x,m+12,58,0)
# golpes de metal en los cambios grandes
for x,c in((24,'D'),(25.5,'D'),(28,'A'),(32,'Bm'),(48,'G'),(49.5,'G'),(50,'A'),(52,'Bm'),(54,'DF')):
    for m in Ch[c][1]+[Ch[c][0]+12]:nt('metal',x,.3,m,92,0)
# final: botón de cierre con el sitio web
for x in np.arange(58.5,62.9,.5):
    ba,cs=ch(x);nt('marimba',x,.4,cs[int(x*2)%len(cs)]+12,70);
    if x%1==0:nt('bajo',x,.8,ba,96)
T1=bt(62.95) # 32.37
for n in(26,38,50,57,62,66,69,74):at('cuerdas',T1,2.2,n,92)
for n in(50,57,62,66,69):at('metal',T1,.5,n,96)
for j,n in enumerate([74,78,81,86,90,93,98]):at('arpa',T1+j*.035,2,n,88);at('glock',T1+j*.035,2,n,56)
at('timbal',T1,1.6,38,118)
for j,n in enumerate(MOT):at('marimba',33.32+j*.09,.8,n+(0),74-j*3);at('glock',33.32+j*.09,1.2,n+12,42)
# ---------- percusión muestreada
P=[]
def dr(b,n,v,h=.003):P.append((max(0,bt(b)+rng.normal(0,h)),.1,n,int(v)))
KB=[]
b=5.0
while b<62.9:
    i=round(b*4);e=i%16;sec=0 if b<14 else 1 if b<24 else 2 if b<38 else 3 if b<48 else 4 if b<58 else 5
    brk=(22.6<=b<24)or(36.4<=b<38)or(56.2<=b<58)
    if not brk:
        four=e%4==0
        if sec in(0,1,2,4) and four or sec==3 and e in(0,10) or sec==5 and e%8==0:KB.append((bt(b),1. if e%8==0 else .88))
        if sec in(2,4) and e==14:KB.append((bt(b),.5))
        if sec in(1,2,4) and e in(4,12):dr(b,39,104);dr(b,40,58)
        if sec==0 and e in(4,12) or sec==3 and e==8:dr(b,37,88)
        dr(b,70,[62,30,46,34][e%4]*(1.1 if sec in(2,4) else .8))
        if sec in(2,4):
            dr(b,42,[30,0,64,22][e%4] or 1)
            if e%4==2:dr(b,46,56);dr(b,54,62)
        if sec==1 and e%4==2:dr(b,42,56)
    b+=.25
def fill(b0,b1):
    n=int((b1-b0)*4)
    for k in range(n):dr(b0+k/4,[50,48,47,45,43,41][min(5,k*6//n)],70+45*k/n);
    for k in range(int((b1-b0)*8)):dr(b0+k/8,38,24+70*(k/((b1-b0)*8))**1.6)
fill(22.75,23.85);fill(36.5,37.75);fill(46.9,47.9);fill(56.5,57.7)
for t0,v in((2.76,108),(14.0,120),(20.56,84),(25.24,120),(30.05,124),(T1,122)):P.append((t0,.1,49,v));
P.append((14.0,.1,57,100));P.append((25.24,.1,57,96))
S['bateria']=P
PRG=dict(pizz=45,cbajo=43,trem=44,marimba=12,glock=9,vibra=11,cuerdas=48,metal=61,timbal=47,kalimba=108,guitarra=25,bajo=33,silbo=78,arpa=46,coro=52,bateria=0)
def rend(kv):
    n,ev=kv;mf=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=480000))
    c=9 if n=='bateria' else 0;tr.append(mido.Message('program_change',channel=c,program=PRG[n]));L=[]
    for t,d,m,v in ev:L+=[(t,1,m,max(1,min(127,v))),(t+d,0,m,0)]
    L.sort(key=lambda x:(x[0],x[1]));last=0
    for t,o,m,v in L:
        k=round(t*1000);tr.append(mido.Message('note_on' if o else 'note_off',channel=c,note=m,velocity=v,time=k-last));last=k
    mf.save(f'au/{n}.mid');subprocess.run(['fluidsynth','-ni','-q','-g','.5','-R','0','-C','0','-r',str(SR),'-F',f'au/{n}.wav',SF,f'au/{n}.mid'],check=True,capture_output=True)
    x=wavfile.read(f'au/{n}.wav')[1].astype(np.float32)/32768;o=np.zeros((N+SR*2,2),np.float32);l=min(len(o),len(x));o[:l]=x[:l];return n,o
with ThreadPoolExecutor(4) as ex:A=dict(ex.map(rend,S.items()))
fx=lambda x,*p:Pedalboard(list(p))(x.T,SR).T
db=lambda g:10**(g/20)
def norm(x,target):  # iguala por sonoridad de las partes activas
    e=np.sqrt(np.convolve((x**2).mean(1),np.ones(4800)/4800,'same'));a=e[e>e.max()*.12];return x*db(target)/(np.sqrt((a**2).mean())+1e-9)
hp,lp=HighpassFilter,LowpassFilter
C=dict(
 marimba=(-20,[hp(170),PeakFilter(2600,3,1),Delay(.351,.18,.13),Reverb(.35,.5,.16,.9)]),kalimba=(-29,[hp(400),Reverb(.4,.5,.22,.8)]),
 glock=(-31,[hp(900),Reverb(.6,.4,.32,.68)]),vibra=(-27,[hp(250),Chorus(.8,.2),Reverb(.6,.5,.3,.7)]),
 guitarra=(-26.5,[hp(260),HighShelfFilter(5000,4),Compressor(-26,3,4,80),Reverb(.25,.5,.1,.9)]),
 bajo=(-19,[hp(36),Distortion(6),lp(1800),Compressor(-22,4,8,90)]),
 cuerdas=(-26,[hp(150),HighShelfFilter(4000,3),Reverb(.7,.4,.25,.75)]),coro=(-33,[hp(300),Reverb(.8,.4,.35,.65)]),
 metal=(-23,[hp(140),HighShelfFilter(3500,5),Compressor(-22,3,3,90),Reverb(.5,.4,.2,.8)]),silbo=(-31,[hp(500),Reverb(.6,.5,.28,.7)]),
 arpa=(-25,[hp(180),HighShelfFilter(4000,3),Reverb(.65,.4,.28,.72)]),timbal=(-19,[Reverb(.6,.5,.18,.85)]),
 pizz=(-20,[hp(150),HighShelfFilter(3000,3),Reverb(.3,.5,.15,.9)]),cbajo=(-22,[Reverb(.3,.5,.1,.9)]),trem=(-28,[hp(200),Reverb(.5,.4,.2,.8)]),
 bateria=(-19,[hp(90),HighShelfFilter(7000,3),Compressor(-20,3,6,70),Reverb(.22,.6,.08,.94)]))
PAN=dict(kalimba=.45,guitarra=-.5,glock=.25,vibra=-.25,arpa=.3,silbo=.1,pizz=-.2)
def pan(x,p):
    m=x.mean(1);s=x*.45;s[:,0]+=m*.6*np.cos((p+1)*np.pi/4)*1.3;s[:,1]+=m*.6*np.sin((p+1)*np.pi/4)*1.3;return s
# bombo propio en capas
tt=np.arange(int(.38*SR))/SR;kk=np.sin(2*np.pi*(46*tt+(1-np.exp(-tt*42))*3.3))*np.exp(-tt*9.5);kk=np.tanh(kk*2.2)*.8;ck=sosfilt(butter(2,[1800,6000],'band',fs=SR,output='sos'),rng.standard_normal(len(tt)))*np.exp(-tt*320);kk+=ck*.5
K=np.zeros(N+SR*2);side=np.ones(N+SR*2);du=int(.26*SR);cur=1-.62*np.exp(-np.linspace(0,5,du))
for t,v in KB:
    i=int(t*SR);K[i:i+len(kk)]+=kk*v;side[i:i+du]=np.minimum(side[i:i+du],1-(1-cur)*v)
mus=np.zeros((N+SR*2,2))
for n,x in A.items():
    g,p=C[n];y=fx(norm(x,g),*p)
    if n in PAN:y=pan(y,PAN[n])
    if n in('bajo','cuerdas','coro','guitarra','kalimba'):y=y*side[:,None]
    mus+=y
mus+=K[:,None]*.34
# automatización de filtro: el tema "se va bajo el agua" antes de cada golpe
low=np.stack([sosfilt(butter(4,420,'low',fs=SR,output='sos'),mus[:,k]) for k in(0,1)],1)
w=np.zeros(N+SR*2);T=np.arange(len(w))/SR
for a,z in((13.30,13.93),(19.50,20.50),(29.15,29.97)):
    m=(T>=a)&(T<z);w[m]=((T[m]-a)/(z-a))**.7
mus=mus*(1-w)[:,None]+low*(w*1.15)[:,None]
# aire (silencio cortísimo) justo antes de cada impacto
gap=np.ones(len(w))
for z,l in((2.76,.13),(14.0,.07),(25.24,.05),(30.05,.10)):
    a=int((z-l)*SR);e=int(z*SR)-60;f=min(900,e-a);gap[a:a+f]=np.minimum(gap[a:a+f],np.linspace(1,.03,f));gap[a+f:e]=.03
mus*=gap[:,None]
np.save('au/mus.npy',mus.astype(np.float32));np.save('au/gap.npy',gap.astype(np.float32))
cr=A['bateria'];print('ok',{n:len(v) for n,v in S.items()},'pico',np.abs(mus).max())
