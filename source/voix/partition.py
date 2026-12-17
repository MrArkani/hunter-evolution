"""L'Héritage de la météorite — partition originale, 35 mesures à tempo variable.
Dépendances : libfluidsynth, TimGM6mb, numpy, scipy et ffmpeg.
Le mix de validation est indépendant des fichiers publiés.
"""
from pathlib import Path
import numpy as np
from scipy import signal,ndimage
from scipy.io.wavfile import write
import ctypes as ct, json,subprocess
root=Path(__file__).parent
part=json.loads((root/'heritage.json').read_text())
sr=32000
N=round(sr*part['duree'])
rng=np.random.default_rng(5173)
def synth():
    lib=ct.CDLL('libfluidsynth.so.3')
    P=ct.c_void_p
    def fn(name,res,*args):
        f=getattr(lib,name)
        f.argtypes=list(args);f.restype=res
        return f
    I=ct.c_int;S=ct.c_char_p
    opt=fn('new_fluid_settings',P)()
    fn('fluid_settings_setnum',I,P,S,ct.c_double)(opt,b'synth.sample-rate',sr)
    fn('fluid_settings_setnum',I,P,S,ct.c_double)(opt,b'synth.gain',.4)
    fn('fluid_settings_setint',I,P,S,I)(opt,b'synth.chorus.active',0)
    sy=fn('new_fluid_synth',P,P)(opt)
    assert fn('fluid_synth_sfload',I,P,S,I)(sy,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
    prog=fn('fluid_synth_program_change',I,P,I,I)
    cc=fn('fluid_synth_cc',I,P,I,I,I)
    on=fn('fluid_synth_noteon',I,P,I,I,I)
    off=fn('fluid_synth_noteoff',I,P,I,I)
    render=fn('fluid_synth_write_float',I,P,I,P,I,I,P,I,I)
    # cordes, violoncelle, harpe, cor, chœur, timbales, piano, contrebasse, cloches
    for ch,(instrument,volume,pan) in enumerate([(49,78,43),(42,71,81),(46,88,34),(60,66,79),(52,56,66),(47,85,58),(0,80,74),(43,82,60),(14,56,52)]):
        prog(sy,ch,instrument);cc(sy,ch,7,volume);cc(sy,ch,10,pan);cc(sy,ch,91,57)
    events=[]
    def note(ch,key,start,dur,vel):
        events.extend([(int(start*sr),1,ch,key,vel),(int((start+dur)*sr),0,ch,key,0)])
    # Ré mineur, si bémol, fa, do. La quarte de l'appel revient à la devise.
    accords={'d':(38,53,57,62),'b':(34,53,58,62),'f':(29,53,57,60),'c':(36,52,55,60),'g':(31,50,55,58),'a':(33,52,57,61),'s':(33,52,57,62),'x':(32,51,56,62),'e':(39,51,55,58),'D':(38,54,57,62)}
    changes='d b f c d b g s a d b c d f b x d e x g s a b g d b f c d s a d b c D'.split()
    chant=[(57,62,65),(64,62,58),(60,65,69),(67,64,60),(57,62,65),(65,62,58),(55,58,57),(57,62,64),(61,57,52),(50,45,38),(53,58,62),(60,64,67),(69,65,62),(65,69,72),(70,69,65),(56,55,50),(50,53,52),(51,55,58),(56,51,50),(55,50,46),(52,57,62),(61,57,52),(58,57,53),(55,53,50),(57,62,65),(65,62,58),(60,65,69),(67,64,60),(65,64,62),(57,62,64),(61,57,52),(57,62,65),(65,62,58),(60,64,67),(69,66,62)]
    for i,(start,txt) in enumerate(part['plans']):
        end=part['plans'][i+1][0] if i<34 else part['duree']-1.6
        length=end-start
        bass,*triad=accords[changes[i]]
        guerre=i in range(24,29) or i in (4,13,14,33,34)
        noir=i in range(15,24) or 6<=i<=9
        force=62 if guerre else 39 if noir else 49
        if i not in (9,29):
            for j,key in enumerate(triad):
                note(0,key,start+j*.055,length-.18,force-j*4)
            note(7,bass,start,length*.96,force+6)
        if i in (2,4,5,12,14,21,24,26,28,30,31,32,33,34):
            for key in triad[1:]:note(4,key+12,start+.07,length*.9,force-8)
        if not noir and i!=29:
            for j,key in enumerate(chant[i]):
                note(3 if guerre else 1,key-(0 if guerre else 12),start+length*[0,.46,.74][j],length*[.435,.255,.24][j],force+6-j*4)
            for j in range(8):
                if j%2 and not guerre:continue
                note(2,triad[[0,1,2,1,0,2,1,2][j]]+(12 if j in (3,4,5) else 0),start+length*j/8,.66,50-j%3*6)
        if i in (0,1,5,10,12,17,20,23,29,30,31,32,33,34):
            for j,key in enumerate(chant[i]):
                note(6,key+12,start+j*length*.29,length*.33,54-j*5)
        if i in (0,12,17,30,34):note(8,triad[-1]+12,start,.9,42)
        if noir or guerre:
            for j in ([0,3,4,6] if guerre else [0,4]):
                note(5,38 if j!=3 else 45,start+j*length/8,.48,(79 if guerre else 54)-(12 if j else 0))
    y=np.zeros((N,2),dtype=np.float32);i=0
    for pos,action,ch,key,vel in sorted(events+[(N,0,0,60,0)]):
        pos=min(N,pos)
        if pos>i:render(sy,pos-i,y.ctypes.data,i*2,2,y.ctypes.data,i*2+1,2)
        if action:on(sy,ch,key,vel)
        else:off(sy,ch,key)
        i=pos
    return y
def filt(y,cut,kind='lowpass'):
    return signal.sosfilt(signal.butter(3,cut,btype=kind,fs=sr,output='sos'),y,axis=0).astype('f')
def rms(y):return np.sqrt(np.mean(y*y)+1e-14)
def norm(y):return y/rms(y)
def time(d):return np.arange(int(sr*d))/sr
def noise(t,h,l=35):return norm(filt(rng.normal(size=len(t)),[l,h],'bandpass'))
def sine(freq,t):return np.sin(2*np.pi*np.cumsum(np.broadcast_to(freq,t.shape))/sr)
def main():
    voix=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(root/'heritage.mp3'),'-ar',str(sr),'-ac','1','-f','f32le','-']),dtype='<f4')[:N]
    musique=synth()
    ir=filt(rng.normal(size=int(2*sr)),[150,4400],'bandpass')*np.exp(-time(2)/.36)
    ir[:int(.04*sr)]=0;ir*=.28/np.linalg.norm(ir)
    for k in range(2):musique[:,k]+=signal.fftconvolve(musique[:,k],ir)[:N]
    musique=filt(musique,44,'highpass')
    bruits=np.zeros_like(musique)
    def placer(start,y,niv,pan=0):
        i=int(start*sr);l=min(len(y),N-i);y=y[:l]*10**(niv/20)
        pan=np.clip(pan[:l] if np.ndim(pan) else pan,-1,1)
        bruits[i:i+l,0]+=y*np.sqrt(1-pan)
        bruits[i:i+l,1]+=y*np.sqrt(1+pan)
    def impact(s,niv):
        t=time(4.5)
        placer(s,(sine(44+104*np.exp(-t*9),t)*1.6+noise(t,175))*np.exp(-t*1.1)+noise(t,1800)*np.exp(-t*8),niv)
    def metal(s,niv):
        t=time(2.6)
        y=sum(np.sin(2*np.pi*f*t)*np.exp(-t*(2+j))*w for j,(f,w) in enumerate([(523,.72),(796,.48),(1283,.26),(2360,.15)]))
        placer(s,y+noise(t,5100)*np.exp(-55*t),niv,-.26)
    for s in [0,6,20,40,83,98,123,136]:
        t=time(10);placer(s,noise(t,490,80)*np.sin(np.pi*t/10)**2,-38,.25*np.sin(t))
    for s in [12.1,13.23,14.4,55.02,56.16,57.29,134.14,135.24]:metal(s,-29)
    for s in [11.58,54.45,133.55]:
        t=time(4);placer(s,noise(t,1400)*np.sin(np.pi*t/4)**2,-39,.12)
        for _ in range(18):
            q=time(.09);placer(s+rng.uniform(.06,3.8),noise(q,5900)*np.exp(-75*q),-37,rng.uniform(-.6,.6))
    # Trajectoire de droite à gauche, chute de la fréquence et choc au changement de plan.
    t=time(7.13);u=t/t[-1]
    y=noise(t,230,60)+noise(t,1650,450)*.41+.34*sine(950-665*u*u,t)+.7*sine(194-119*u,t)
    placer(28.32,y*u**2.25,-22,.75-1.18*u)
    impact(35.39,-22)
    for j in range(31):
        t=time(.49);placer(35.51+rng.random()*3.92,noise(t,rng.uniform(320,3800))*np.exp(-t*14),rng.uniform(-37,-28),rng.uniform(-.9,.9))
    for s in (41.9,45,99.9,109):
        for j in range(6):
            t=time(.32);placer(s+j*.419,noise(t,430)*np.exp(-14*t),-31,.25*(-1)**j)
    for s in (49.8,73.8,86.4,116.8,136.5):
        for j,f in enumerate((880,1318.51,1760,2217.46)):
            t=time(2.6);placer(s+.16*j,sine(f,t)*np.exp(-t*2.7),-37,j*.3-.46)
    for s in (64.63,81.1,96.5,104.53,119.48,140.38):impact(s,-29)
    t=time(3.12);placer(77.72,(sine(81+12*np.sin(t*11)-t*9,t)+noise(t,370,75))*np.sin(t*np.pi/3.12)**2,-32)
    # L'enveloppe de la parole atténue les deux pistes avant chaque syllabe.
    niveau=np.sqrt(np.maximum(0,ndimage.uniform_filter1d(voix.astype('d')**2,int(.105*sr))))
    presence=ndimage.maximum_filter1d(np.clip(niveau/.085,0,1),int(sr*.24))
    presence=ndimage.uniform_filter1d(presence,int(sr*.185))
    env=np.sqrt(np.maximum(0,ndimage.uniform_filter1d(np.mean(musique.astype('d')**2,axis=1),sr*2)))
    musique*=np.clip(rms(musique)/np.maximum(.0001,env),.49,1.66)[:,None]
    musique=norm(musique)*rms(voix)*.395*(1-.46*presence[:,None])
    bruits*=1-.47*presence[:,None]
    for nom,data in [('musique',musique),('effets',bruits),('voix',voix)]:
        print(nom,20*np.log10(rms(data)),np.max(np.abs(data)),flush=True)
    for start,end in [(28,41),(35.39,36.39),(131,143)]:
        sl=slice(int(sr*start),int(sr*end));print(start,[round(float(20*np.log10(rms(a[sl]))),1) for a in (voix,musique,bruits)])
    y=voix[:,None]+musique+bruits
    y[-sr:]*=np.linspace(1,0,sr)[:,None]
    peak=ndimage.maximum_filter1d(np.max(np.abs(y),axis=1),int(sr*.1))
    gain=np.minimum(1,.84/np.maximum(.01,peak))
    y*=ndimage.uniform_filter1d(gain,int(sr*.05))[:,None]
    write('/tmp/heritage-mix.wav',sr,y.astype('f'))
if __name__=='__main__':main()
