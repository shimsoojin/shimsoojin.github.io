import tinysoundfont, numpy as np, wave
from scipy.signal import butter, lfilter, fftconvolve
SR=44100; BPM=86; B=60/BPM; BAR=4*B; TOTAL=14.4
s=tinysoundfont.Synth(samplerate=SR, gain=-4); sf=s.sfload("gu/GeneralUser-GS.sf2")
for ch,prog in ((0,4),(1,33),(2,10),(3,89),(4,11)): s.program_select(ch,sf,0,prog)
s.program_select(9,sf,128,0,True)
ev=[]
def note(t,ch,k,v,d): ev.append((t,1,ch,k,v)); ev.append((t+d,0,ch,k,0))
# root, EP voicing (chord tones only), melody tones
CH=[(48,[52,55,59,62],[72,76,79,74]),   # Cmaj9: E G B D
    (45,[55,60,64,59],[72,76,69,71]),   # Am9: G C E B
    (50,[53,57,60,64],[74,77,81,72]),   # Dm9: F A C E
    (43,[53,57,59,64],[74,71,79,77])]   # G13: F A B E
for i,(r,ep,mel) in enumerate(CH):
    t=i*BAR
    note(t,3,r+12,34,BAR); [note(t,3,k,26,BAR) for k in ep[:3]]
    for st,ln,v in ((0,1.4,60),(1.5,0.4,44),(2,1.4,56),(3.5,0.4,42)):
        for j,k in enumerate(ep): note(t+st*B+j*0.012,0,k,v,ln*B)
    for st,iv,v,ln in ((0,0,92,1.2),(1.75,0,70,0.25),(2,7,84,0.9),(3,12,74,0.45),(3.5,7,70,0.4)):
        note(t+st*B,1,r+iv-12 if r>=48 else r+iv,v,ln*B)
    for st,idx in ((0.5,0),(1.5,1),(2.5,2),(3.25,3)):
        note(t+st*B,2,mel[idx],40,0.6*B)
# final chord
tf=4*BAR
note(tf,3,60,40,TOTAL-tf); [note(tf,3,k,32,TOTAL-tf) for k in (64,67,71)]
for j,k in enumerate([52,55,59,62,64]): note(tf+j*0.03,0,k,70,TOTAL-tf)
note(tf,1,36,92,2.5)
for j,k in enumerate([86,83,79,76,74,72]): note(tf+0.25+j*0.17,2,k,42,1.6)
# drums bars 1-4, swing 16ths
for i in range(16*4):
    t=i*B/4+(0.045 if i%2 else 0); q=i%16; bar=i//16
    if q in (0,7,10): note(t,9,36,105 if q==0 else 82,0.1)
    if q in (4,12): note(t,9,38,58,0.1); note(t,9,37,52,0.1)
    if q%2==0: note(t,9,42,52 if q%4==0 else 38,0.05)
    if bar==3 and q>=12: note(t,9,38,40+(q-12)*12,0.08)   # fill
note(tf,9,49,44,1.0); note(tf,9,36,100,0.1)
# scene pings (chord tones)
for t,k in ((3.4,76),(6.9,77),(10.4,79)): note(t,4,k,52,0.9)
ev.sort(key=lambda e:(e[0],e[1]))
n=int((TOTAL+0.05)*SR); buf=np.zeros((n,2),np.float32); pos=0
for e in ev+[(TOTAL+0.05,2,0,0,0)]:
    tgt=min(n,int(e[0]*SR))
    if tgt>pos:
        a=np.frombuffer(s.generate(tgt-pos),dtype=np.float32).reshape(-1,2); buf[pos:pos+len(a)]=a; pos=tgt
    if e[1]==1: s.noteon(e[2],e[3],e[4])
    elif e[1]==0: s.noteoff(e[2],e[3])
buf=buf[:int(TOTAL*SR)]
rng=np.random.default_rng(3)
L=int(1.6*SR); ir=rng.standard_normal((L,2))*np.exp(-np.linspace(0,7,L))[:,None]; ir[0]=0
wet=fftconvolve(buf,ir,axes=0)[:len(buf)]; wet/=np.abs(wet).max()+1e-9
buf=buf/ (np.abs(buf).max()+1e-9)
mix=buf*0.82+wet*0.2
bb,aa=butter(2,6500/(SR/2)); mix=lfilter(bb,aa,mix,axis=0)
cr=np.zeros_like(mix); idx=rng.integers(0,len(mix),int(TOTAL*14)); cr[idx]=rng.uniform(-1,1,(len(idx),2))*0.05
cr+=rng.standard_normal(mix.shape)*0.0025; bh,ah=butter(1,1500/(SR/2),'high'); mix+=lfilter(bh,ah,cr,axis=0)
mix=np.tanh(mix*1.3)/np.tanh(1.3)
f=int(1.5*SR); mix[-f:]*=(0.5+0.5*np.cos(np.linspace(0,np.pi,f)))[:,None]
mix[:300]*=np.linspace(0,1,300)[:,None]
mix=mix/np.abs(mix).max()*0.89
with wave.open("music.wav","wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes())
print("ok",len(mix)/SR)
