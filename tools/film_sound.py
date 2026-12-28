"""Soundtrack for the film, all synthesised: python3 film_sound.py log.json out.wav seconds"""
import json,sys,numpy as np
J=json.load(open(sys.argv[1]));DUR=float(sys.argv[3]);SR=48000;N=int(DUR*SR);rg=np.random.default_rng(5)
cam=np.array(J['cam']);dry=np.zeros((N+SR*4,2));wet=np.zeros((N+SR*4,2));T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=None,hi=None,sl=2):
    n=len(x);F=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/SR)+1e-3;g=np.ones_like(f)
    if lo:g/=np.sqrt(1+(lo/f)**(2*sl))
    if hi:g/=np.sqrt(1+(f/hi)**(2*sl))
    return np.fft.irfft(F*g,n)
def noise(d,lo=None,hi=None):x=filt(rg.standard_normal(max(64,int(d*SR))),lo,hi);return x/(np.abs(x).max()+1e-9)
def put(x,t,g=1,p=None,rev=.3,pan=0):
    k=int(t*SR);att=1
    if p is not None:
        c=cam[min(len(cam)-1,max(0,int(t*30)))];d=np.array(p)-c[1:4];r=np.linalg.norm(d);yaw=c[4];side=(d[0]*np.cos(yaw)-d[2]*np.sin(yaw))/max(r,.3);pan=float(np.clip(side,-1,1))*.8;att=1.5/(1.5+max(0,r-1)*.42)
    if k<0:x=x[-k:];k=0
    x=x[:max(0,len(dry)-k)]
    if x.ndim==1:a=(pan+1)*np.pi/4;x=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
    dry[k:k+len(x)]+=x*g*att;wet[k:k+len(x)]+=x*g*rev*(att**.5)
MAT=dict(glass=([2130,3380,4910,6870],[.32,.22,.15,.1],4500),crystal=([2890,4350,6120],[1,.7,.45],6000),metal=([790,1690,2870,4290],[.55,.42,.3,.2],3500),ceramic=([1240,2690,4080],[.14,.1,.07],3000),wood=([185,402,735],[.09,.065,.045],1100),stone=([310,870],[.035,.025],1500),canvas=([88,163,240],[.2,.12,.09],600),paper=([],[],2300),fabric=([95],[.06],800),sofa=([62],[.13],420),rug=([70],[.06],380))
def hit(m,v):
    M,D,nf=MAT.get(m,MAT['stone']);t=T(.9);x=np.zeros_like(t);j=rg.uniform(.93,1.07)
    for i,(f,d) in enumerate(zip(M,D)):x+=np.sin(2*np.pi*f*j*rg.uniform(.99,1.01)*t)*np.exp(-t/d*3.2)/(1+i*.6)
    soft=m in('fabric','sofa','rug','paper');n=noise(.9,nf*.35,nf*1.7)*np.exp(-t/(.07 if soft else .012))
    return (x*.45+n*(.8 if soft else .6))*v
def shatter(v,cer=False,big=1.):
    d=1.5+big*.8;t=T(d);x=noise(d,1500 if cer else 2600,12000)*(np.exp(-t/.035)*1.0+np.exp(-t/.17)*.35);x+=noise(d,90,700)*np.exp(-t/.05)*.8
    for _ in range(int((30 if cer else 60)*big)):
        s=.004+rg.random()**2.0*(.55+.55*big);f=rg.uniform(900,4200) if cer else 2200+rg.random()**1.3*8000;dd=rg.uniform(.02,.07) if cer else rg.uniform(.04,.2);k=int(s*SR);tt=t[:len(t)-k];x[k:]+=np.sin(2*np.pi*f*tt)*np.exp(-tt/dd*2.5)*rg.uniform(.05,.22)*(1-s/(1.3*big+.4))
    return x*v
def boom(f0=95,f1=30,d=1.6):t=T(d);f=f1+(f0-f1)*np.exp(-t*7);return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.6/d*1.6))+noise(d,30,260)*np.exp(-t*9)*.7
def whoosh(d=.42):t=T(d);return noise(d,250,1500)*np.sin(np.pi*(t/d)**.7)**2
def saw(f):p=np.cumsum(f)/SR;return 2*(p%1)-1
def shriek(d,base=(740,784,831,1046,1109,1480),bend=.12,trem=11):
    t=T(d);o=np.zeros((len(t),2))
    for b in base:
        for s in(0,1):
            w=rg.uniform(.985,1.015);vb=1+.012*np.sin(2*np.pi*rg.uniform(5,8)*t+rg.uniform(0,6));f=b*w*vb*(1+bend*(1-np.exp(-t*5)));o[:,s]+=saw(f)*rg.uniform(.6,1)
    o=np.stack([filt(o[:,s],500,6500) for s in(0,1)],1);o*=(1-.35*(np.sin(2*np.pi*trem*t)>0))[:,None];return o/np.abs(o).max()
def scream(d):  # an inhuman throat: rough pitch through vowel resonances
    t=T(d);f=(520+380*np.exp(-((t-.18*d)/(.25*d))**2)-240*(t/d)**2)*(1+.05*np.sin(2*np.pi*31*t)+.03*filt(rg.standard_normal(len(t)),None,60)/.05*.15);s=saw(f)+.7*saw(f*.503)+noise(d,300,7000)*.9;y=sum(filt(s,a,b,3)*g for a,b,g in((750,1150,1),(1400,1900,.8),(2700,3500,.7),(3900,5200,.35)));y=np.tanh(y*2.4);return y*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.12)
def ph(x):return x/(np.abs(x).max()+1e-9)
ev=J['log'];at=lambda k:next((e['t'] for e in ev if e['type']==k),None);cnt=0;last={}
for e in ev:
    t,k,p=e['t'],e['type'],e.get('p')
    if t<0 or t>DUR:continue
    if k=='hit':
        if t-last.get(e['m'],-9)<.028:continue
        last[e['m']]=t;put(hit(e['m'],min(1.2,e['v'])),t,.50 if e['m'] in('glass','ceramic','crystal') else .8,p)
    elif k=='shatter':
        if t-last.get('sh',-9)<.02:cnt+=1
        else:cnt=0
        last['sh']=t
        if cnt<5:put(shatter(min(1.3,e['v']),e['m']=='ceramic'),t+cnt*.03*rg.random(),.95,p,.4)
    elif k=='step':put(noise(.2,70,320 if e['m']=='rug' else 900)*np.exp(-T(.2)/.03),t,.42*e['v'],pan=.15*(-1)**int(t*2.6))
    elif k=='whoosh':put(whoosh(),t,.40*e['v'],pan=.2)
    elif k=='grab':put(noise(.14,500,2600)*np.exp(-T(.14)/.03),t,.25,pan=.3)
    elif k=='click':
        for dt in(0,.05):put(noise(.03,1800,5000)*np.exp(-T(.03)/.004),t+dt,.7,p)
    elif k=='jump':put(whoosh(1.0),t,.7)
    elif k=='land':put(boom(110,38,.7),t,.95);put(noise(.3,60,700)*np.exp(-T(.3)/.04),t,.7)
    elif k=='kick':put(boom(170,55,.35),t,.9,p);put(whoosh(.5),t+.02,.6)
    elif k=='boom':
        put(shatter(1.3,False,2.3),t,1.25,p,.6);put(shatter(1,False,1.6),t+.05,.7,p,.6);put(boom(120,28,2.2),t,1.0,None,.5)
    elif k=='chime':
        tt=T(3);x=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*r)*g for f,r,g in((311,1.2,1),(842,1.6,.7),(1391,2,.6),(2230,2.6,.4),(3470,4,.3)));put(x*.35,t,.8*e['v'],p,.6)
    elif k in('creak','snap'):
        d=1.3 if k=='creak' else .5;tt=T(d);r=np.cumsum(np.interp(tt,[0,d*.5,d],[28,85,20])*(1+.5*rg.standard_normal(len(tt))*.2))/SR;im=np.diff(np.floor(r),prepend=0);x=filt(im,260,2100);put(ph(x)*np.sin(np.pi*tt/d)**.5,t,.75,p,.5)
        if k=='snap':
            for i in range(4):put(hit('metal',1.2)+hit('crystal',1),t+i*.07,.8,p,.6)
    elif k=='growl':
        d=2.6;tt=T(d);f=46+9*np.sin(2*np.pi*.7*tt);s=saw(f)*(1+.8*np.sin(2*np.pi*23*tt))+noise(d,60,500);x=filt(s,60,240)+.7*filt(s,420,700,3);put(np.tanh(ph(x)*2.5)*np.sin(np.pi*tt/d),t,.85,None,.6)
    elif k=='curtains':
        for i in range(3):put(noise(1.9,400+i*300,3800)*np.sin(np.pi*T(1.9)/1.9)**1.5,t+i*.12,.42,pan=(-.7,.7,0)[i])
        for i in range(34):put(hit('metal',.25),t+.1+i*.05+rg.random()*.02,.35,pan=rg.uniform(-.8,.8))
        put(boom(80,30,1.2),t+1.55,.9)
    elif k=='buzz':
        d=e['d'];tt=T(d);g=(np.sin(tt*61)+np.sin(tt*37.3)+np.sin(tt*13.1)>-.35)*1.;put(filt(np.sign(np.sin(2*np.pi*100*tt)),300,5000)*filt(g,None,300),t,.17,[.3,4.4,4.2],.4)
        for i in range(12):put(noise(.05,2500,9000)*np.exp(-T(.05)/.008),t+rg.random()*d,.35,[.3,4.4,4.2])
    elif k=='thud':put(boom(120,48,.6),t,.9*e['v'],p,.5);put(hit('wood',1)+hit('canvas',1.2),t,1.0*e['v'],p,.5)
    elif k=='ring':
        tt=T(1.8);j=rg.uniform(.9,1.1);x=sum(np.sin(2*np.pi*f*j*tt)*np.exp(-tt*r)*g for f,r,g in((214,2.5,1),(597,3,.9),(1168,4,.7),(1930,5,.6),(2890,7,.5)));x+=noise(1.8,1500,8000)*np.exp(-tt/.02)*2
        if t-last.get('ring',-9)>.03:last['ring']=t;put(ph(x),t,.75*e['v'],p,.5)
    elif k=='crash':
        put(boom(140,24,3),t,1.35,None,.7);put(shatter(1.3,False,2.6),t,1.1,p,.7);put(noise(1.2,80,3000)*np.exp(-T(1.2)/.12),t,1.,p,.7)
        for i in range(16):put(hit('metal',1),t+rg.random()**2*1.2,.6,p,.5)
    elif k=='scare':
        put(shriek(2.3),t,.85,None,.5);put(scream(1.5),t,.8,None,.6);put(boom(160,26,2.6),t,1.4,None,.5);put(noise(.5,60,6000)*np.exp(-T(.5)/.06),t,1.)
    elif k=='roll':
        d=2.6;tt=T(d);x=noise(d,50,260)*(1+.6*np.sin(2*np.pi*1.0*np.cumsum(1.75*(1-np.clip((tt-1)/1.3,0,1)**2))/SR/1.79*2))*np.interp(tt,[0,.15,1.1,2.3,2.6],[0,1,.9,.1,0]);put(x,t,.55,[1.6,.3,6.3],.3)
    elif k=='rise':
        d=1.67;tt=T(d);u=tt/d;x=np.stack([sum(np.sin(2*np.pi*np.cumsum(f*(1+.45*u**2)*w)/SR) for f in(196,207.6,277,293.7,392))for w in(1,1.007)],1)/5*u[:,None]**1.7;put(x,t,.75,None,.7);put(noise(d,200,3000)*u**3,t,.5)
    elif k=='lunge':put(scream(.75),t,1.25,None,.35);put(shriek(.75,(880,932,1245,1319,1760),.25),t,1.1,None,.3);put(boom(190,30,1.0),t,1.5);put(whoosh(.4),t,1.)
# ---- score
tt=np.arange(N)/SR;env=lambda pts:np.interp(tt,*zip(*pts))
def drone(fs,seed):
    o=np.zeros((N,2));r=np.random.default_rng(seed)
    for f in fs:
        for s in(0,1):o[:,s]+=saw(f*r.uniform(.995,1.005)*(1+.004*np.sin(2*np.pi*r.uniform(.1,.4)*tt+r.uniform(0,6))))
    return o/len(fs)
d1=drone((36.7,55,58.3,73.4),1);d1=np.stack([filt(d1[:,s],28,240) for s in(0,1)],1);g=env([(0,.5),(4,.55),(16,.75),(17.6,1),(25,1.25),(25.06,.0),(25.44,0),(25.5,1.2),(31.9,1.3),(33.5,.5),(35.2,.45),(39.3,.8),(39.42,1),(DUR-.35,1),(DUR-.3,0),(DUR,0)])
dry[:N]+=(d1+.55*np.tanh(np.stack([filt(d1[:,c],70,None) for c in(0,1)],1)*6)*.35)*g[:,None]*.36
cl=drone((233,247,261.6,277.2,415,440),2);cl=np.stack([filt(cl[:,s],180,1500) for s in(0,1)],1);g=env([(0,0),(17.5,0),(20.6,.35),(24.9,1.),(25.05,1.1),(25.06,0),(26,.55),(31.8,.95),(32,0),(DUR,0)])*(1+.35*np.sin(2*np.pi*6.5*tt));dry[:N]+=cl*g[:,None]*.33;wet[:N]+=cl*g[:,None]*.25
# wind of the pillow storm, circling the listener
g=env([(0,0),(25.9,0),(27,1),(31.7,1.15),(32.1,0),(DUR,0)]);w=filt(rg.standard_normal(N),180,1100);w/=np.abs(w).max();a=2*np.pi*.85*tt;w2=w*g*(1+.4*np.sin(a*1.0));dry[:N,0]+=w2*(1+.7*np.sin(a))*.75;dry[:N,1]+=w2*(1-.7*np.sin(a))*.75
# war drum through the rampage and the storm; heartbeat while everything floats
b=.0
def drum(t,g):put(boom(100,44,.55),t,g,None,.35)
t=4.6
while t<17.4:drum(t,.55);drum(t+.375,.28);drum(t+.5625,.36);t+=.75
t=26.0
while t<31.6:drum(t,.72);drum(t+.3,.42);drum(t+.45,.5);t+=.6
for t in np.arange(18.6,24.9,.95):drum(t,.6);drum(t+.22,.42)
for t in(33.9,35.0,36.1,37.1,37.9,38.5,38.95,39.25):drum(t,.6);drum(t+.17,.4)
# breathing in the dark, then a whisper of nothing
for t in(20.9,22.6,24.0):put(noise(1.0,500,2600)*np.sin(np.pi*T(1.0))**2,t,.20,pan=(-1)**int(t)*.75,rev=.6)
# rise into the first break
u=T(.53);put(noise(.53,300,7000)*(u/.53)**2.5,0,.6);put(filt(saw(200+900*(u/.53)**2),200,5000)*(u/.53)**2,0,.25)
# a broken music box while the ball rolls in (own little tune, out of tune on purpose)
s=at('roll') or 35.2
for i,n in enumerate((76,83,79,78,76,71,72,None,75)):
    if n is None:continue
    q=T(1.6);f=440*2**((n-69+rg.uniform(-.28,.28))/12);x=(np.sin(2*np.pi*f*q)+.45*np.sin(2*np.pi*f*2.76*q)*np.exp(-q*9)+.2*np.sin(2*np.pi*f*5.4*q)*np.exp(-q*20))*np.exp(-q*3.2);put(x,s-1.0+i*.42+.02*i*i*.35,.30,pan=.25*(-1)**i,rev=.8)
# ---- the room, then the master
L=int(2.4*SR);q=np.arange(L)/SR;out=dry[:N].copy()
for c in(0,1):
    ir=filt(rg.standard_normal(L)*np.exp(-q*3.4),120,5200);ir/=np.sqrt((ir**2).sum());M=len(wet)+L;out[:,c]+=np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir,M),M)[:N]*.9
k0=int(25.08*SR);k1=int(25.44*SR);r=np.ones(N);r[k0:k1]=.05;r=np.convolve(r,np.ones(600)/600,'same');out*=r[:,None]
end=int((DUR-.30)*SR);f=np.ones(N);f[end:]=np.exp(-np.arange(N-end)/SR*22);f[-480:]*=np.linspace(1,0,480);out*=f[:,None]
out=np.stack([filt(out[:,c],38,17000)-.50*filt(out[:,c],None,105,1)+.45*filt(out[:,c],1500,9000,1) for c in(0,1)],1)
# gentle ride of the level so quiet dread and loud chaos both sit well on a phone
e=np.sqrt(np.convolve((out**2).mean(1),np.ones(9600)/9600,'same'))+1e-4;gn=np.clip((e/.20)**-.20,.65,1.45);out*=gn[:,None];out=np.tanh(out*1.15)*.92
import wave
w=wave.open(sys.argv[2],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32000).astype('<i2').tobytes());w.close();print('rms',np.sqrt((out**2).mean()),'peak',np.abs(out).max())
for a in range(0,int(DUR),3):print(a,round(20*np.log10(np.sqrt((out[a*SR:(a+3)*SR]**2).mean())+1e-6),1),end=' | ')
