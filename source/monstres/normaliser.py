import json,numpy as np
from PIL import Image,ImageDraw
NOMS={'gray-wolf':'loup','spotted-hyena':'hyene','arctic-wolf':'loupblanc','golden-jackal':'chacal','cerberus-three-headed-dog':'cerbere',
'wild-boar':'sanglier','warthog':'phacochere','polar-bear':'ourspolaire','grizzly-bear':'grizzly','crocodile':'croco','komodo-dragon':'komodo',
'brown-tarantula':'tarentule','wolf-spider':'araigneeloup','giant-spider-monster':'araigneegeante','desert-scorpion':'scorpion','rhinoceros-beetle':'scarabee',
'armored-demon-lord':'demon','grim-reaper-character':'faucheur','ancient-egyptian-pharaoh':'pharaon','realistic-zombie-man':'zombie','zombie-woman-character':'zombiefemme','harpy-eagle':'harpie'}
out={}
for src,n in NOMS.items():
    d=json.load(open(f'st/{src}.json'))
    P=np.array(d['pos']).reshape(-1,3);U=np.array(d['uv']).reshape(-1,2);I=np.array(d['idx']).reshape(-1,3)
    if n=='komodo':
        c=P-P.mean(0);X=c[:,[0,2]];w,v=np.linalg.eigh(np.cov(X.T));a=v[:,-1]
        if a[1]<0:a=-a
        th=np.arctan2(a[0],a[1])
        # tete vers +z
        ca,sa=np.cos(th),np.sin(th);x,z=c[:,0].copy(),c[:,2].copy();P=c.copy();P[:,0]=ca*x-sa*z;P[:,2]=sa*x+ca*z
    if n=='cerbere':
        y0=P[:,1].min();H=P[:,1].max()-y0
        a=P[I];cote=np.max([np.linalg.norm(a[:,k]-a[:,(k+1)%3],axis=1) for k in range(3)],axis=0)
        garde=(a[:,:,1].mean(1)>y0+.085*H)&~((a[:,:,1].mean(1)<y0+.16*H)&(cote>.11*H))
        I=I[garde];u=np.unique(I);m=np.zeros(len(P),int);m[u]=np.arange(len(u));P=P[u];U=U[u];I=m[I]
    mn,mx=P.min(0),P.max(0);H=mx[1]-mn[1]
    P=(P-[(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2])/H
    np.savez(f'st/{n}.npz',P=P,U=U,I=I,src=src)
    # vues avec une grille
    S=900;R=max(np.abs(P[:,0]).max(),np.abs(P[:,2]).max(),.55)*1.04
    img=Image.new('RGB',(S*2,S),(150,165,185));D=ImageDraw.Draw(img)
    tex=np.array(Image.open(f'st/{src}.jpg').convert('RGB'));th_,tw=tex.shape[:2]
    cuv=U[I].mean(1);col=tex[np.clip((cuv[:,1]%1*th_).astype(int),0,th_-1),np.clip((cuv[:,0]%1*tw).astype(int),0,tw-1)]
    k=S/(2*R)
    # cote : z vers la droite, y vers le haut ; dessus : z vers la droite, x vers le bas
    for i,(ax,depth,offx) in enumerate([(1,0,0),(0,1,S)]):
        order=np.argsort(P[I,depth].mean(1))
        for t in order:
            q=P[I[t]]
            pts=[(offx+S/2+v[2]*k,(S-40-v[1]*k) if ax==1 else S/2+v[0]*k) for v in q]
            D.polygon(pts,fill=tuple(int(c) for c in col[t]))
        for g in np.arange(-3,3.01,.2):
            X=offx+S/2+g*k
            if offx<=X<offx+S: D.line([(X,0),(X,S)],fill=(90,100,120) if abs(g)>1e-6 else (255,0,0));D.text((X+2,S-12),f'{g:.1f}',fill='black')
            Y=(S-40-g*k) if ax==1 else S/2+g*k
            if 0<=Y<S: D.line([(offx,Y),(offx+S,Y)],fill=(90,100,120) if abs(g)>1e-6 else (255,0,0));D.text((offx+2,Y-11),f'{g:.1f}',fill='black')
    D.text((5,5),n,fill='black');D.line([(S,0),(S,S)],fill='black',width=3)
    img.save(f'st/g_{n}.png')
    out[n]=(len(P),len(I),(mx-mn)/H)
for n,v in out.items():print(n,v[0],v[1],v[2].round(2))
