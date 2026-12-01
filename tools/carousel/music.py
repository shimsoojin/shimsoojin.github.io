import tinysoundfont, numpy as np, sys, wave
SR=44100; BPM=120; BEAT=60/BPM; BAR=4*BEAT
SF="gu/GeneralUser-GS.sf2"
CH={"C":(48,[64,67,71,74],[76,79,83,86]),"Am":(45,[60,64,67,71],[72,76,79,83]),"Dm":(50,[65,69,72,76],[77,81,84,88]),"G":(43,[65,69,71,76],[77,81,83,88])}
def render(chords, seconds, out):
    # chords: list of (name, beats)
    s=tinysoundfont.Synth(samplerate=SR, gain=-3); sf=s.sfload(SF)
    s.program_select(0,sf,0,4)    # EP
    s.program_select(1,sf,0,33)   # finger bass
    s.program_select(2,sf,0,9)    # glock
    s.program_select(3,sf,0,89)   # warm pad
    s.program_select(9,sf,128,0,True)
    ev=[]  # (time, fn, args)
    def note(t,ch,k,v,d): ev.append((t,'on',ch,k,v)); ev.append((t+d,'off',ch,k,0))
    t=0.0
    for name,beats in chords:
        root,ep,mel=CH[name]; dur=beats*BEAT
        note(t,3,root+12,38,dur*0.98)
        for k in ep[:3]: note(t,3,k,30,dur*0.98)
        # EP: offbeat funky stabs
        b=0.0
        while b<beats-1e-6:
            for off,vel,ln in ((0.5,62,0.35),(1.5,58,0.3),(1.75,52,0.2)):
                if b+off<beats: 
                    for k in ep: note(t+(b+off)*BEAT,0,k,vel,ln*BEAT)
            b+=2
        # bass: root, octave, 5th syncopated
        pat=[(0,0,96,0.45),(0.75,12,78,0.2),(1.5,7,84,0.4),(2.5,0,90,0.35),(3.25,12,76,0.2),(3.5,7,80,0.35)]
        b=0.0
        while b<beats-1e-6:
            for off,iv,vel,ln in pat:
                if b+off<beats: note(t+(b+off)*BEAT,1,root+iv-12 if root>47 else root+iv,vel,ln*BEAT)
            b+=4
        # glock motif: chord tones only
        motif=[(0,0),(0.5,1),(1,2),(2.5,1),(3,3)]
        for off,idx in motif:
            if off<beats: note(t+off*BEAT,2,mel[idx],48 if off else 56,0.45*BEAT)
        t+=dur
    total=t
    # drums across total
    nb=int(round(total/BEAT*4))  # 16ths
    for i in range(nb):
        tt=i*BEAT/4 + (0.018 if i%2 else 0)  # light swing
        q=i%16
        if q in (0,8,10): note(tt,9,36,110 if q!=10 else 80,0.1)
        if q in (4,12): note(tt,9,39,92,0.1); note(tt,9,38,40,0.1)
        if q%2==0: note(tt,9,42,62 if q%4==0 else 46,0.05)
        else: note(tt,9,42,30,0.04)
        if q==14: note(tt,9,46,48,0.12)
        note(tt,9,70,26 if q%2 else 34,0.05)  # maracas/shaker
    ev.sort(key=lambda e:e[0])
    n=int(seconds*SR); buf=np.zeros((n,2),np.float32); pos=0
    # loop-friendly: render total length, note-offs flushed
    for e in ev+[(seconds,'end',0,0,0)]:
        tgt=min(n,int(e[0]*SR))
        if tgt>pos:
            m=s.generate(tgt-pos); a=np.frombuffer(m,dtype=np.float32).reshape(-1,2); buf[pos:pos+len(a)]=a; pos=tgt
        if e[1]=='on': s.noteon(e[2],e[3],e[4])
        elif e[1]=='off': s.noteoff(e[2],e[3])
    # tail: render 2 more sec of decay and overlap-add to start for seamless loop
    m=s.generate(int(1.5*SR)); tail=np.frombuffer(m,dtype=np.float32).reshape(-1,2)
    buf[:len(tail)]+=tail*np.linspace(1,0,len(tail))[:,None]*0.0  # (no wrap: drums restart cleanly)
    # warmth: lowpass + tanh
    from scipy.signal import butter,lfilter
    bb,aa=butter(2,7500/(SR/2)); buf=lfilter(bb,aa,buf,axis=0)
    buf=np.tanh(buf*1.4)/np.tanh(1.4)
    # tiny fades at edges to avoid clicks
    f=int(0.012*SR); buf[:f]*=np.linspace(0,1,f)[:,None]; buf[-f:]*=np.linspace(1,0,f)[:,None]
    pk=np.abs(buf).max(); buf=buf/pk*0.85
    pcm=(buf*32767).astype(np.int16)
    with wave.open(out,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(out,total)
# cover 8s: at 112bpm bar=2.143s; 4 bars=8.57s -> use chords to fill 8s: C(4) Am(4) Dm(4) G(3)=15 beats=8.04s
render([("C",4),("Am",4),("Dm",4),("G",4)],8.0,"m8.wav")
# 6s = 11.2 beats: C(4) Am(3) Dm(2) G(2.2->2)
render([("C",4),("Am",4),("Dm",2),("G",2)],6.0,"m6.wav")
