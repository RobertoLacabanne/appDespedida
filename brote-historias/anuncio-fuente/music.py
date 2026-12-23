import numpy as np, mido, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
from scipy.io import wavfile
from pedalboard import Pedalboard,Reverb,Compressor,Limiter,HighpassFilter,LowpassFilter,HighShelfFilter,LowShelfFilter,PeakFilter,Distortion,Chorus,Gain,Delay
SR=48000;D=43.5;N=int(SR*D);rng=np.random.default_rng(11)
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
B=.5
def bt(b):return b*.5
T_=0
Ch={'D':(38,[62,66,69]),'A':(37,[61,64,69]),'Bm':(35,[62,66,71]),'G':(43,[62,67,71]),'Gb':(31,[59,62,67]),'DF':(42,[62,66,69]),'A7':(33,[61,64,67,69]),'Em':(40,[59,64,67])}

prog=[(0,'Bm'),(6,'D'),(10,'D'),(14,'G'),(18,'Bm'),(22,'G'),(26,'A'),(30,'D'),(34,'A'),(38,'Bm'),(42,'G'),(46,'D'),(50,'A'),(54,'Bm'),(56,'G'),(58,'D'),(60,'A'),(62,'G'),(64,'A7'),(66,'Bm'),(70,'G'),(72,'A7'),(74,'D'),(76,'Bm'),(78,'G'),(80,'A'),(83,'D')]
def ch(b):
    c='D'
    for x,n in prog:
        if b>=x-1e-6:c=n
    return Ch[c]
S={}  # stem -> [(t,dur,nota,vel)]
def nt(s,b,d,n,v,hum=.004):S.setdefault(s,[]).append((max(0,bt(b)+rng.normal(0,hum)),max(.04,bt(b+d)-bt(b)),int(n),int(np.clip(v+rng.normal(0,4),1,127))))
def at(s,t,d,n,v):S.setdefault(s,[]).append((t,d,int(n),int(v)))
MOT=[74,78,81,83,86]
def firma(t0,v=112):
    for j,n in enumerate(MOT):
        for s,o,dv in(('marimba',0,0),('glock',12,-26),('vibra',0,-22)):at(s,t0+.36+j*.075,.9,n+o,v+dv)
    for j,n in enumerate([86,90,93,98]):at('glock',t0+1.12+j*.05,1.2,n,72-j*5)

# gancho: reloj nervioso, tropiezo en el #REF y golpe en "No Excel"
for k in range(12):
    t=k*.125*(1 if k<8 else 1)
    if t<1.0:at('pizz',t,.12,[62,66,69,66,71,66,69,74][k%8],74+k*2)
for n in(58,59,64,65):at('metal',1.02,.35,n,88);at('trem',1.02,.5,n+12,70)
at('timbal',1.5,1,35,116)
for n in(47,54,59,62,66):at('metal',1.5,.3,n,104);at('cuerdas',1.5,.9,n+12,84)
for k in range(8):at('pizz',2.0+k*.125,.1,62+k*2,70+k*5)
firma(3.0);firma(39.52,118)
for t0 in(3.0,):
    for n in(38,50,57,62,66,69):at('cuerdas',t0,1.9,n,84)
    for n in(50,57,62,66):at('metal',t0,.42,n,90)
    at('timbal',t0,1.5,38,114)
def sec(b):return 0 if b<18 else 1 if b<30 else 2 if b<41 else 3 if b<66 else 4 if b<74 else 5
brk=lambda b:(36.9<=b<38)or(40<=b<41)or(65<=b<66)or(72.5<=b<74)
P=[];KB=[]
def dr(b,n,v,h=.003):P.append((max(0,bt(b)+rng.normal(0,h)),.1,n,int(v)))
b=10.0
while b<83:
    i=round((b-10)*4);e=i%16;q=sec(b);ba,cs=ch(b)
    if not brk(b):
        pat={0:0,3:2,6:1,8:0,10:2,13:1}
        if q!=4:
            if e in pat:nt('marimba',b,.4,cs[pat[e]%len(cs)]+12,(76 if q<3 else 62)+(10 if e%8==0 else 0))
            if q in(1,2) and i%2==0:nt('kalimba',b,.4,cs[(i//2)%len(cs)]+24,58)
            if q>=1 and e in(2,6,10,14,15):
                for z,n in enumerate(cs):at('guitarra',bt(b)+z*.009,.15,n,66+(8 if e in(6,14) else 0))
            bp={0:1,3:.6,6:.8,10:.75,13:.7}
            if e in bp:nt('bajo',b,.5,ba+(12 if e==13 and q in(3,5) else 0),104*bp[e]**.5,.002)
            if e%4==0 and(q!=0 or e%8==0):KB.append((bt(b),1. if e%8==0 else .88))
            if q in(3,5) and e==14:KB.append((bt(b),.5))
            if e in(4,12):
                dr(b,39,104 if q in(3,5) else 74)
                if q in(3,5):dr(b,40,58)
            dr(b,70,[62,30,46,34][e%4]*(1.1 if q in(3,5) else .85))
            if q>=1 and e%4==2:dr(b,46 if q in(3,5) else 42,58)
            if q in(3,5):
                dr(b,42,[30,1,60,20][e%4])
                if e%4==2:dr(b,54,60)
        else:
            if i%2==0:nt('arpa',b,.9,(cs+[c+12 for c in cs])[(i//2)%6]+12,72)
            if e==0:nt('bajo',b,3.4,ba,92)
            if e%4==0:dr(b,70,34)
            if e==8:dr(b,37,70)
    b+=.25
hook=[(0,81),(1,78),(1.5,81),(2,83),(3,81),(4,86),(5,83),(5.5,81),(6,78),(7,76),(7.5,78)]
def hk(b0,n,vv):
    for r_ in range(n):
        for x,m_ in hook:
            y=b0+r_*4+x/2;nt('marimba',y,.45,m_,vv);nt('glock',y,.45,m_+12,44);nt('silbo',y,.4,m_,58)
hk(18,1,72);hk(46,2,94);hk(74,1,96)
for x,d,n in((66.5,1.5,83),(68,1,81),(69.5,1.5,78),(71,1.4,83)):nt('vibra',x,d,n,84)
for k,(x,n) in enumerate(prog):
    z=prog[k+1][0] if k+1<len(prog) else 87
    if x<18:continue
    ba,cs=Ch[n];v=50 if x<38 else 82 if x<66 else 72 if x<74 else 88
    for m_ in cs+[ba+12]:nt('cuerdas',x,z-x,m_,v,0)
    if 42<=x<66 or x>=74:
        for m_ in cs:nt('coro',x,z-x,m_+12,58,0)
# un golpe de metales por cada marca (28 a 30,5 s, cada medio segundo)
for k in range(6):
    cs=ch(56+k)[1]
    for m_ in cs+[ch(56+k)[0]+12]:nt('metal',56+k,.28,m_,88+4*k,0)
for x in(41,46,50,74,75.5,76):
    for m_ in ch(x)[1]+[ch(x)[0]+12]:nt('metal',x,.3,m_,94,0)
T1=41.5
for n in(26,38,50,57,62,66,69,74):at('cuerdas',T1,1.7,n,92)
for n in(50,57,62,66,69):at('metal',T1,.5,n,98)
for j,n in enumerate([74,78,81,86,90,93,98]):at('arpa',T1+j*.035,1.8,n,88);at('glock',T1+j*.035,1.8,n,56)
at('timbal',T1,1.6,38,118)
def fill(b0,b1):
    n=int((b1-b0)*4)
    for k in range(n):dr(b0+k/4,[50,48,47,45,43,41][min(5,k*6//n)],70+45*k/n)
    for k in range(int((b1-b0)*8)):dr(b0+k/8,38,24+70*(k/((b1-b0)*8))**1.6)
fill(36.9,37.8);fill(65,65.9);fill(72.5,73.8)
for t0,v in((3.0,112),(20.5,116),(23.0,104),(37.0,124),(T1,122)):P.append((t0,.1,49,v))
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
for a,z in((8.5,8.95),(18.4,18.95),(36.2,36.93)):
    m=(T>=a)&(T<z);w[m]=((T[m]-a)/(z-a))**.7
mus=mus*(1-w)[:,None]+low*(w*1.15)[:,None]
# aire (silencio cortísimo) justo antes de cada impacto
gap=np.ones(len(w))
for z,l in((3.0,.12),(20.5,.09),(23.0,.05),(37.0,.12)):
    a=int((z-l)*SR);e=int(z*SR)-60;f=min(900,e-a);gap[a:a+f]=np.minimum(gap[a:a+f],np.linspace(1,.03,f));gap[a+f:e]=.03
mus*=gap[:,None]
np.save('au/mus2.npy',mus.astype(np.float32));np.save('au/gap2.npy',gap.astype(np.float32))
cr=A['bateria'];print('ok',{n:len(v) for n,v in S.items()},'pico',np.abs(mus).max())
