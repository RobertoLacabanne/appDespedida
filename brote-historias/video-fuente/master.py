import numpy as np,json,subprocess
from scipy.io import wavfile
from scipy.signal import resample_poly,stft
from pedalboard import *
SR=48000;N=SR*35
m=np.load('au/mus.npy').astype(float);s=np.load('au/sfx.npy').astype(float)
MG,SG=.215,.47
# arco dinámico por escena
pts=[(0,.62),(2.3,.9),(2.76,1.12),(4.6,.85),(5.1,.74),(9.4,.78),(10.2,.84),(13.3,.86),(13.95,.5),(14.0,1.12),(19.4,1.0),(20.5,.55),(20.56,.74),(24.4,.78),(25.2,.72),(25.24,1.18),(29.1,1.15),(30.0,.6),(30.05,1.2),(31.6,.9),(32.3,.95),(32.37,1.2),(35,1.0)]
arc=np.interp(np.arange(len(m))/SR,*zip(*pts));m=m*arc[:,None]
# la música cede ante los efectos importantes
e=np.abs(s).max(1);k=int(.012*SR);e=np.convolve(e,np.ones(k)/k,'same')
from scipy.signal import lfilter
r=np.exp(-1/(.14*SR));y=np.empty_like(e);v=0.
for i,x in enumerate(e):
    v=x if x>v else v*r+x*(1-r);y[i]=v
duck=1-.5*np.clip(y/.6,0,1)**1.1
mix=m*MG*duck[:,None]+s*SG
pb=Pedalboard([HighpassFilter(28),LowShelfFilter(90,1.0),PeakFilter(320,-1.8,.9),PeakFilter(3200,1.2,.8),HighShelfFilter(9000,2.2),Compressor(-14,1.6,28,160)])
o=pb(mix.T.astype(np.float32),SR).T[:N]
# graves en mono
lo=Pedalboard([LowpassFilter(120)])(o.T,SR).T;o=o-lo+lo.mean(1,keepdims=True)
o[-int(.55*SR):]*=np.linspace(1,0,int(.55*SR))[:,None]**1.3
def limit(x,c):  # limitador con anticipación (5 ms) y relajación suave
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    up=np.abs(np.stack([resample_poly(x[:,k],4,1) for k in(0,1)],1)).max(1);pk=up[:len(x)*4].reshape(-1,4).max(1)
    g=np.minimum(1,c/np.maximum(pk,1e-9));w=int(.005*SR);g=minimum_filter1d(g,2*w+1);r=np.exp(-1/(.07*SR));q=1.;h=np.empty_like(g)
    for i,z in enumerate(g):
        q=z if z<q else q*r+z*(1-r);h[i]=q
    return x*uniform_filter1d(h,w)[:,None],h
def lufs(x):
    wavfile.write('au/t.wav',SR,x.astype(np.float32));q=subprocess.run(['ffmpeg','-hide_banner','-i','au/t.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1]
    return [float(l.split()[1]) for l in q.splitlines() if l.strip().startswith(('I:','LRA:','Peak:'))]
o0=o;g=1.
for _ in range(5):
    o,h=limit(o0*g,10**(-1.6/20));I=lufs(o)[0]
    if abs(I+14)<.15:break
    g*=10**((-14-I)/20)
print('reducción máx/promedio dB',round(20*np.log10(h.min()),1),round(20*np.log10(h).mean(),2),'pico/prom',round(20*np.log10(np.abs(o).max()/np.sqrt((o**2).mean())),1))
print('LUFS/LRA/TP',lufs(o));wavfile.write('mm2.wav',SR,(o*32767).astype(np.int16))
# --- control
f,t,Z=stft(o.mean(1),SR,nperseg=2048,noverlap=1536);A=np.abs(Z)**2;d=t[1]
for lo_,hi in((20,120),(120,500),(500,2000),(2000,6000),(6000,14000)):
    q=A[(f>=lo_)&(f<hi)].sum(0);print(f'{lo_:5}-{hi:<6}',' '.join(f'{10*np.log10(q[int(a/d):int((a+2.5)/d)].mean()+1e-12):4.0f}' for a in np.arange(0,35,2.5)))
mr=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)
print('sfx-mus dB',' '.join(f'{mr(s*SG,a,a+2.5)-mr(m*duck[:,None],a,a+2.5):4.0f}' for a in np.arange(0,35,2.5)))
print('corr L/R',np.corrcoef(o.T)[0,1].round(2))

# audibilidad: mejor banda (tercios amplios) efecto vs música en los 90 ms posteriores
mu=(m*duck[:,None]).mean(1)*MG/1;sx=s.mean(1)*SG
ed=[60,120,250,500,1000,2000,4000,8000,15000];out={}
def bands(x,a):
    z=np.abs(np.fft.rfft(x[a:a+4320]*np.hanning(4320)))**2;f=np.fft.rfftfreq(4320,1/SR);return np.array([z[(f>=p)&(f<q)].sum() for p,q in zip(ed,ed[1:])])
for n,T in json.load(open('au/hits.json')):
    a=int((T-.01)*SR);r=10*np.log10((bands(sx,a)+1e-9)/(bands(mu,a)+1e-9));lv=20*np.log10(np.abs(s[a:a+4320]).max()*SG+1e-9);out.setdefault(n,[]).append((round(r.max()),ed[r.argmax()],round(lv)))
for n,v in out.items():print(f'{n:12} peor {min(v)}  mejor {max(v)}  n={len(v)}')
