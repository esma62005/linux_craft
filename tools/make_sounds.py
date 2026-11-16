"""Generates all LinuxCraft music and sound effects as WAV files (needs numpy). Output: frontend/assets/sounds/"""
import numpy as np, wave, os
SR=22050
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','frontend','assets','sounds')
rng=np.random.default_rng(7); _=None
def add(b,i,s): np.add.at(b,(i+np.arange(len(s)))%len(b),s)
def tone(b,f,t,d,ty='square',v=.08,to=None):
    n=int(d*SR); x=np.arange(n)/SR; fr=f*((to/f)**(x/d)) if to else np.full(n,float(f)); ph=2*np.pi*np.cumsum(fr)/SR
    w={'square':np.sign(np.sin(ph)),'sine':np.sin(ph),'triangle':2/np.pi*np.arcsin(np.sin(ph)),'sawtooth':2*((ph/2/np.pi)%1)-1}[ty]
    add(b,int(t*SR),w*v*((1e-4/v)**(x/d)))
def nz(b,t,d,v=.1,f=2000,ty='bandpass'):
    n=int(d*SR); x=np.arange(n)/SR; X=np.fft.rfft(rng.uniform(-1,1,n)); q=np.fft.rfftfreq(n,1/SR)
    m={'lowpass':q<f,'highpass':q>f,'bandpass':(q>f/1.5)&(q<f*1.5)}[ty]
    add(b,int(t*SR),np.fft.irfft(X*m,n)*v*((1e-4/v)**(x/d))*2)
def save(path,b,peak):
    b=b/max(1e-9,np.abs(b).max())*peak; os.makedirs(os.path.dirname(path),exist_ok=True)
    with wave.open(path,'wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype('<i2').tobytes())
def run(b,ev):
    for e in ev: (tone(b,*e[1:]) if e[0]=='t' else nz(b,*e[1:]))
# events: ('t',freq,start,dur,wave,vol[,glide_to])  ('n',start,dur,vol,filter_freq,filter_type)
SF={'click':[('t',520,0,.06,'square',.05)],'hover':[('t',300,0,.04,'triangle',.03)],
'start':[('t',f,i*.07,.25,'triangle',.07) for i,f in enumerate([392,523,659,784,1047])],'key':[('n',0,.03,.08,3500,'highpass')],
'proc':[('t',600+i*250,t,.04,'square',.03) for i,t in enumerate([0,.05,.1])],'ok':[('t',880,0,.08,'square',.05),('t',1320,.08,.12,'square',.05)],
'err':[('t',110,0,.3,'sawtooth',.09)],'find':[('t',f,i*.06,.2,'sine',.07) for i,f in enumerate([1047,1319,1568])],
'unlock':[('t',f,i*.05,.2,'square',.04) for i,f in enumerate([784,1175,1568,2093])],
'secret':[('n',0,.8,.2,220,'lowpass'),('t',80,0,.8,'sawtooth',.06,40)]+[('t',f,.8+i*.09,.35,'sine',.07) for i,f in enumerate([1568,2093,2637])],
'roar':[('t',180,0,.9,'sawtooth',.12,50),('n',0,.9,.12,300,'lowpass')],'hit':[('n',0,.15,.2,800,'lowpass'),('t',160,0,.2,'sine',.15,50)],
'warn':[('t',220,t,.15,'sawtooth',.08) for t in (0,.18,.36)],'beat':[('t',60,0,.12,'sine',.2),('t',55,.18,.12,'sine',.15)],
'win':[('t',f,i*.12,.3,'triangle',.08) for i,f in enumerate([523,659,784,1047,784,1047,1319])],
'fire':[x for t in (0,.4,.8,1.2) for x in (('n',t,.35,.15,3000,'bandpass'),('t',900,t,.3,'sine',.04,200))],
'boom':[('t',70,0,1.4,'sine',.3,30),('n',0,1.2,.15,400,'lowpass')]}
for k,ev in SF.items():
    L=max(e[2]+e[3] if e[0]=='t' else e[1]+e[2] for e in ev)+.1; b=np.zeros(int(L*SR)); run(b,ev); save(f'{OUT}/sfx/{k}.wav',b,.85)
TH={'menu':dict(bpm=76,root=57,sc=[0,2,4,7,9],lead=[4,_,2,_,3,_,1,_,4,_,5,_,3,_,2,_],bass=[0,_,_,_,_,_,_,_,3,_,_,_,_,_,_,_],w='triangle',amb=400),
'village':dict(bpm=100,root=60,sc=[0,2,4,7,9],lead=[0,2,4,2,3,2,1,_,0,2,4,5,4,2,3,_],bass=[0,_,_,_,2,_,_,_,3,_,_,_,2,_,_,_],w='triangle',amb=500),
'term':dict(bpm=110,root=45,sc=[0,3,5,7,10],lead=[_,_,4,_,_,2,_,_,4,_,_,5,_,3,_,_],bass=[0,_,0,_,0,_,0,0,3,_,3,_,2,_,2,_],w='square',bw='sawtooth',dr=1),
'mystery':dict(bpm=60,root=48,sc=[0,2,3,7,8],lead=[_,_,_,_,4,_,_,_,_,_,_,_,2,_,_,_],bass=[0]+[_]*15,w='sine',amb=200),
'tower':dict(bpm=84,root=55,sc=[0,2,3,5,7],lead=[0,_,2,_,4,_,3,_,2,_,1,_,0,_,_,_],bass=[0,_,_,_,_,_,_,_,3,_,_,_,_,_,_,_],w='triangle'),
'boss':dict(bpm=118,root=41,sc=[0,1,3,5,7],lead=[0,_,0,2,_,0,3,_,0,_,0,4,_,3,2,_],bass=[0,_,0,_,0,_,0,_,1,_,1,_,2,_,2,_],w='sawtooth',bw='square',dr=2),
'victory':dict(bpm=120,root=60,sc=[0,2,4,7,9],lead=[0,2,4,7,4,7,9,7,9,_,7,_,10,11,12,_],bass=[0,_,_,_,3,_,_,_,4,_,_,_,0,_,_,_],w='triangle')}
hz=lambda m:440*2**((m-69)/12)
for k,T in TH.items():
    st=30/T['bpm']; b=np.zeros(int(32*st*SR)); deg=lambda i:T['root']+T['sc'][i%5]+12*(i//5)
    for n in range(32):
        t=n*st; l=T['lead'][n%16]; s=T['bass'][n%16]
        if l is not None: tone(b,hz(deg(l)+12),t,.35,T['w'],.035)
        if s is not None: tone(b,hz(deg(s)-12),t,.4,T.get('bw','sine'),.06)
        d=T.get('dr',0)
        if d:
            if n%4==0: tone(b,120,t,.15,'sine',.16,40)
            if n%4==2: nz(b,t,.06,.05,6000,'highpass')
            if d>1 and n%2: nz(b,t,.03,.03,8000,'highpass')
        if T.get('amb') and n%16==0: nz(b,t,1.5,.02,T['amb'],'lowpass')
        if k=='village' and rng.random()<.2: tone(b,2200+rng.random()*1200,t,.08,'sine',.03,3200)
    save(f'{OUT}/music/{k}.wav',b,.9)
print('sounds done')
