import numpy as np,mido,subprocess,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
from pedalboard import *
SR=48000;D=27.0;N=int(SR*D);rng=np.random.default_rng(3);SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
# ===== música original, 120 pulsos por minuto (0,5 s por negra), Re mayor
S={}
def at(s,t,d,n,v):S.setdefault(s,[]).append((max(0,t+rng.normal(0,.003)),d,int(n),int(np.clip(v+rng.normal(0,3),1,127))))
Ch={'D':(38,[62,66,69]),'G':(43,[62,67,71]),'A':(45,[61,64,69]),'Bm':(35,[62,66,71]),'Em':(40,[59,64,67]),'A7':(33,[61,64,67]),'Fm':(42,[61,66,69])}
prog=[(0,'D'),(1,'G'),(2,'A7'),(3,'Em'),(4,'A7'),(5,'D'),(6,'Bm'),(7,'G'),(8,'A'),(9,'D'),(10,'G'),(11,'A7'),(12,'D'),(14,'A7'),(16,'D'),(17,'G'),(18,'A'),(19,'Bm'),(20,'G'),(21,'A7'),(22.5,'D'),(23.5,'G'),(24.5,'A'),(25.5,'D')]
ch=lambda t:Ch[[n for x,n in prog if t>=x-1e-6][-1]]
# intro: celesta y pizzicato
mel0=[(0,74),(.25,78),(.5,81),(1,83),(1.25,81),(1.5,79),(2,76),(2.25,73),(2.5,69)]
for t,n in mel0:at('celesta',t+.02,.6,n,96);at('celesta',t+.02,.6,n+12,58)
for t in np.arange(0,2.5,.5):b,c=ch(t);at('pizz',t,.2,b+12,86);at('pizz',t+.25,.2,c[1],66);at('pizz',t+.25,.2,c[2],62)
# intriga (3,3-5): pizzicatos que suben y trémolo
for i,t in enumerate(np.arange(3.5,4.9,.25)):at('pizz',t,.2,[64,67,70,73,76,79][i%6],70+i*5)
for n in(57,61,64,67):at('trem',3.4,1.55,n,60)
# melodía principal (dos frases)
A=[(0,81),(.25,78),(.5,81),(.75,86),(1.0,85),(1.25,83),(1.5,83),(1.75,78)]
Bb=[(0,79),(.25,83),(.5,86),(.75,83),(1,81),(1.25,76),(1.5,85),(1.75,81)]
C=[(0,86),(.5,81),(.75,78),(1,83),(1.25,86),(1.5,91),(1.75,90)]
def frase(m,t0,v,ins=('glock','flauta')):
    for t,n in m:
        at('glock',t0+t,.5,n+12 if n<84 else n,v-14)
        for s in ins[1:]:at(s,t0+t,.24,n,v)
        at('celesta',t0+t,.4,n,v)
frase(A,5,88);frase(Bb,7,88);frase(A,9,94)
F1=[(0,83),(.25,81),(.5,78),(1,83),(1.25,86),(1.5,85),(2,86),(2.25,83),(2.5,79),(3,81),(3.25,85),(3.5,88)]
frase([(0,86),(.25,90),(.5,93),(.75,90),(1,91),(1.25,86),(1.5,83)],16,96);frase([(0,85),(.5,81),(.75,85),(1,86),(1.25,83),(1.5,78),(2,79),(2.25,83),(2.5,86)],18,90)
# el susto: pizzicatos sueltos, silencio y estirón cromático
for t,n in((13.5,66),(13.75,63)):at('pizz',t,.2,n,92)
for n in(63,66,69,72):at('pizz',14.0,.3,n,118);at('trem',14.0,1.0,n,70)
for i in range(16):at('pizz',15+i*.0615,.08,62+i,62+i*4);at('celesta',15+i*.0615,.1,74+i,56+i*4)
for i,n in enumerate([62,66,69,74,78,81,86,90,93]):at('arpa',15.82+i*.022,1.0,n,104)
frase([(0,86),(.5,81),(.75,86),(1,91),(1.25,90),(1.5,86),(2,88),(2.25,85),(2.5,81)],22.5,94)
for i,n in enumerate([74,78,81,86,90,93,98]):at('glock',25.5+i*.055,1.4,n,92-i*4);at('celesta',25.5+i*.055,1.4,n,96-i*4)
# acompañamiento
for t in np.arange(5,25.5,.25):
    if 11<=t<16 or 21.5<=t<22.5:continue
    b,c=ch(t);k=round(t*4)%4
    if k%2==0:at('bajo',t,.3,b if k==0 else b+7,104)
    else:
        for n in c:at('pizz',t,.16,n,76)
    at('marimba',t+.125,.2,c[round(t*8)%3]+12,58)
for t,d in((5,2),(7,2),(9,2),(12.5,.9),(16,1),(17,1),(18,1),(19,1),(20,1),(22.5,1),(23.5,1),(24.5,1),(25.5,1.5)):
    b,c=ch(t)
    for n in c+[c[0]+12]:at('cuerdas',t,d,n,70 if t<13 else 78)
# redoble y remate: estrella 11, OFF 12, 35% 12,5
for n in(57,61,64,67,73):at('trem',11.05,.9,n,84)
for i,t in enumerate(np.arange(11,12,.0625)):at('timbal',t,.1,45,50+i*4)
for t,v in((5,104),(12,118),(12.5,124),(16,122),(22.5,108),(25.5,112)):
    for n in(50,57,62,66,69,74):at('metal',t,.42 if t<13 else .7,n,v)
    at('timbal',t,1.2,38,118)
for i,n in enumerate([62,66,69,74,78,81,86,90]):at('arpa',4.62+i*.045,.8,n,96);at('arpa',22.1+i*.045,.8,n,92)
PR={'celesta':8,'glock':9,'pizz':45,'trem':44,'flauta':73,'bajo':32,'marimba':12,'cuerdas':48,'metal':61,'timbal':47,'arpa':46}
def midi(name,ev,prog,dr=False):
    mf=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000));c=9 if dr else 0;tr.append(mido.Message('program_change',channel=c,program=prog))
    E=[]
    for t,d,n,v in ev:E+= [(int(t*960),1,n,v),(int((t+d)*960),0,n,0)]
    E.sort();p=0
    for t,o,n,v in E:tr.append(mido.Message('note_on' if o else 'note_off',channel=c,note=n,velocity=v,time=t-p));p=t
    mf.save(f'au/{name}.mid');subprocess.run(['fluidsynth','-ni','-q','-g','.6','-R','0','-C','0','-r',str(SR),'-F',f'au/{name}.wav',SF,f'au/{name}.mid'],check=True,capture_output=True)
    x=wavfile.read(f'au/{name}.wav')[1].astype(float)/32768;y=np.zeros((N,2));k=min(N,len(x));y[:k]=x[:k];return y
G={'celesta':(.9,-.15,.35),'glock':(.42,.25,.45),'pizz':(.95,.2,.25),'trem':(.6,0,.35),'flauta':(.42,-.2,.3),'bajo':(1.0,0,.05),'marimba':(.42,.4,.25),'cuerdas':(.55,0,.35),'metal':(.75,0,.35),'timbal':(.95,0,.3),'arpa':(.9,-.3,.4)}
dry=np.zeros((N,2));wet=np.zeros((N,2))
for s,e in S.items():
    x=midi(s,e,PR[s]);g,p,r=G[s];x=x*g*np.array([1-max(0,p),1+min(0,p)]);dry+=x;wet+=x*r
# batería liviana (kit GM): bombo, escobilla, pandereta
dr=[]
for t in np.arange(5,25.5,.25):
    if 11<=t<16 or 21.5<=t<22.5:continue
    k=round(t*4)%4
    if k==0:dr.append((t,.1,36,96))
    if k==2:dr.append((t,.1,39,62));dr.append((t,.1,38,58))
    dr.append((t+.125,.1,54,44))
for t in(5,12.5,16,22.5,25.5):dr.append((t,1.5,49,100))
x=midi('bat',dr,0,True);dry+=x*.8;wet+=x*.12
# cascabeles sintetizados: muchos cascabelitos inarmónicos
def casc(v):
    d=.22;t=np.arange(int(SR*d))/SR;o=np.zeros_like(t)
    for _ in range(9):
        i=int(rng.uniform(0,.03)*SR);f=rng.uniform(4200,9800);q=np.sin(2*np.pi*f*t+rng.uniform(0,6))*np.exp(-t*rng.uniform(20,42));o[i:]+=q[:len(o)-i]
    return o*v/9
B=np.zeros((N,2))
def pb_(x,t,g=1,p=0):
    i=int(t*SR);x=x[:N-i];B[i:i+len(x)]+=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.4
for t in np.arange(0,26.4,.25):
    if 2.75<=t<5 or 11.9<t<16:continue
    pb_(casc(1),t,(.62 if round(t*4)%2==0 else .34)*(1 if t<25.5 else (26.6-t)),.35)
rv=Pedalboard([Reverb(room_size=.62,damping=.35,wet_level=1,dry_level=0,width=1)])
mus=dry+B*.5+rv((wet+B*.12).T.astype(np.float32),SR).T*.8
# ===== efectos
T=lambda d:np.arange(int(SR*d))/SR
nz=lambda d:rng.standard_normal(int(SR*d))
f1=lambda x,a,k:sosfilt(butter(2,a,k,fs=SR,output='sos'),x)
nrm=lambda x:x/(np.abs(x).max()+1e-9)
sf=np.zeros((N,2));hits=[]
def put(n,x,t,g=1,p=0):
    i=int(t*SR);x=np.asarray(x)[:N-i];sf[i:i+len(x)]+=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.4;hits.append((n,t))
def whoosh(d,a,b,pk=.6):
    t=T(d);k=t/d;w=nz(d);n=10;o=np.zeros_like(t);fr=a*(b/a)**(np.arange(n)/(n-1))
    for j,f in enumerate(fr):o+=f1(w,[f*.75,f*1.3],'band')*np.exp(-((np.minimum(k/pk,1)*(n-1)-j)/1.1)**2)
    return nrm(o*np.where(k<pk,(k/pk)**2,((1-k)/(1-pk))**1.6))
def boom(f=46,d=1.1):t=T(d);return nrm(np.tanh(2*np.sin(2*np.pi*(f*t+(1-np.exp(-t*26))*4)))*np.exp(-t*4)+f1(nz(d),[200,2500],'band')*np.exp(-t*55)*.6)
def thud(f=95,d=.3):t=T(d);return nrm(np.sin(2*np.pi*(f*t+(1-np.exp(-t*50))*.8))*np.exp(-t*19)+.4*f1(nz(d),1200,'low')*np.exp(-t*36))
def boing(a,b,d=.3):t=T(d);return nrm(np.sin(2*np.pi*np.cumsum(a+(b-a)*(1-np.exp(-t*12))+22*np.sin(2*np.pi*17*t)*np.exp(-t*8))/SR)*np.exp(-t*11)*np.minimum(1,t/.006))
def bell(f,d=1.2):t=T(d);return nrm(sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*c) for r,a,c in((1,1,4.5),(2.01,.45,7),(3.02,.25,11),(5.4,.12,20)))*np.minimum(1,t/.002))
def pop(f=520):t=T(.14);return nrm(np.sin(2*np.pi*np.cumsum(f*(1+1.4*np.minimum(1,t/.05)))/SR)*np.exp(-t*34))
def papel(d,n):
    o=np.zeros(int(d*SR)+2000)
    for u in rng.random(n)**1.6:
        l=int(rng.integers(120,700));i=int(u*d*SR);o[i:i+l]+=f1(nz(l/SR+.01)[:l],[2500,9500],'band')*np.exp(-np.arange(l)/(l*.3))*(1-u)
    return nrm(o)
put('brillo',papel(.6,30),.02,.12);put('saludo',boing(480,760,.22),.35,.2,.2)
put('caida',whoosh(.5,2600,300,.95),2.5,.34);put('regalo',boom(50),3,.75);put('susto',boing(420,980,.34),3.04,.34,-.2)
for i,t in enumerate((4,4.25,4.5,4.62,4.74,4.86)):put('golpe',thud(120+i*9,.18),t,.4+i*.04,.1)
put('tapa',boom(56),5,.85);put('tapa2',pop(300),5,.6);put('papelitos',papel(1.8,170),5.02,.3);put('crece',whoosh(1.5,250,5200,.8),5.05,.34);put('cae',thud(100),5.65,.32,-.5)
for i in range(16):put('hojas',papel(.09,6),5.15+i*.09,.16,rng.uniform(-.7,.7))
for i,n in enumerate(range(12)):put('luces',bell(1568*2**([0,2,4,7,9,12][i%6]/12),.5),6.25+i*.05,.09,-.6+i*.1)
for i,(t,f) in enumerate(((7,1174.7),(8,1480),(9,1760),(10,2349.3))):put('vuela',whoosh(.34,500,3200,.9),t-.34,.2,[.4,-.4,.3,-.3][i]);put('adorno',bell(f),t,.5,[.4,-.4,.3,-.3][i]);put('rotulo',pop(560+i*60),t+.09,.24,[.4,-.4,.3,-.3][i])
put('estrella cae',whoosh(.45,6000,900,.95),10.55,.3)
for i,n in enumerate((0,4,7,12,16,19)):put('estrella',bell(1174.7*2**(n/12),1.5),11+i*.03,.3)
put('sube',whoosh(.95,200,7000,.97),11.03,.42);put('salto',boing(380,1100,.4),11.72,.3)
put('OFF',boom(44,1.3),12,.95);put('35',boom(40,1.6),12.5,1.1);put('festejo',papel(2,240),12.5,.36);put('aterriza',thud(140,.2),12.47,.3)
put('mira',boing(520,360,.25),13.45,.22);put('shock',boing(500,1500,.45),14,.55);put('shock2',thud(120,.25),14,.6);put('globo35',pop(640),14.04,.34)
_t=T(.9);put('tiembla',nrm(np.sin(2*np.pi*(150+60*_t)*_t)*(.5+.5*np.sign(np.sin(2*np.pi*22*_t)))*_t+.25*papel(.9,120)[:len(_t)]*_t),14.12,.22)
_t=T(1.0);put('estirón',nrm(np.sin(2*np.pi*np.cumsum(260*2**(2.3*_t)*(1+.012*np.sin(2*np.pi*9*_t)))/SR)*np.minimum(1,_t/.03)*np.minimum(1,(1.0-_t)/.03)),15,.3);put('estirón2',whoosh(1.0,250,6500,.96),14.99,.3)
for i in range(9):put('cruje',pop(300+i*70),15.08+i*.1,.12,rng.uniform(-.3,.3))
put('FLOR',boom(46,1.3),16,.85);put('petalos',papel(1.6,190),16.01,.32)
for i,n in enumerate((0,4,7,12,16,19,24)):put('florece',bell(1174.7*2**(n/12),1.6),16+i*.035,.26)
for i in range(15):put('florcitas',pop(520+i*45),16.12+i*.045,.15,rng.uniform(-.7,.7))
put('fecha',pop(480),17.95,.3)
for t in(16.35,16.95,18.6,19.6):put('brinco',boing(430,720,.18),t,.12)
put('se aleja',whoosh(1.6,300,3000,.55),20.9,.36);put('globo',thud(70,.5),22.5,.6)
put('logo',pop(440),22.52,.3);put('codigo',pop(600),23,.4);put('codigo2',bell(1760,1.4),23.02,.32);put('datos',pop(520),24,.26)
sfr=sf+Pedalboard([Reverb(room_size=.5,wet_level=1,dry_level=0)])(sf.T.astype(np.float32),SR).T*.13
# ===== mezcla
rms=lambda x:np.sqrt((x**2).mean());mus*=.13/rms(mus);sfr*=.42/np.abs(sfr).max()*1.15
env=np.convolve(np.abs(sfr).max(1),np.ones(1500)/1500,'same');mix=mus*(1-.42*np.clip(env/.2,0,1))[:,None]+sfr
mix=Pedalboard([HighpassFilter(32),PeakFilter(330,-1.5,.9),HighShelfFilter(9000,1.5),Compressor(-15,1.7,20,150)])(mix.T.astype(np.float32),SR).T
f=int(.5*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]
from scipy.ndimage import minimum_filter1d,uniform_filter1d
def lim(x,c=10**(-1.8/20)):
    g=np.minimum(1,c/np.maximum(np.abs(x).max(1),1e-9));return x*uniform_filter1d(minimum_filter1d(g,1440),720)[:,None]
def L(x):
    wavfile.write('nav.wav',SR,x.astype(np.float32));q=subprocess.run(['ffmpeg','-hide_banner','-i','nav.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1];return [float(l.split()[1]) for l in q.splitlines() if l.strip().startswith(('I:','LRA:','Peak:'))]
g=1
for _ in range(6):
    o=lim(mix*g);m=L(o)
    if abs(m[0]+14)<.15:break
    g*=10**((-14-m[0])/20)
print('LUFS/LRA/pico',m)
db=lambda x,a,b:20*np.log10(rms(x[int(a*SR):int(b*SR)])+1e-9)
print('nivel por s',' '.join(f'{db(o,a,a+1):.0f}' for a in range(27)));print('efecto-música',{n:round(db(sfr,t,t+.09)-db(mus,t,t+.09)) for n,t in hits if n!='hojas'})
