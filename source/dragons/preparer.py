# Découpe les ailes, pose les os et écrit les .bin du jeu (après convertir.mjs).
import json
# polygones en pixels de la vue de face (600 px)
V={'rouge':(2.75,0,1.806),'wyvern':(3.285,0,2.745)}
W={'rouge':{'aileG':[(197,285),(170,360),(130,345),(90,370),(70,355),(10,305),(35,180),(122,85),(158,100),(195,185),(232,270),(220,300)],
            'aileD':[(318,295),(332,255),(348,125),(372,85),(445,85),(540,238),(560,305),(568,380),(530,350),(500,305),(472,368),(440,325),(385,318),(345,328)]},
   'wyvern':{'aileG':[(248,262),(232,195),(180,190),(105,225),(55,300),(35,420),(60,545),(125,572),(163,520),(178,440),(222,385),(240,335),(258,295)]}}
W['wyvern']['aileD']=[(600-u,v) for u,v in W['wyvern']['aileG']]
def dedans(p,q):
    x,y=p;c=False
    for i in range(len(q)):
        a,b=q[i],q[i-1]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:c=not c
    return c
C={'corps':(.6,.6,.6),'aileG':(1,.2,.2),'aileD':(.2,.4,1)}
for n in V:
    d=json.load(open(n+'.json'));P=d['pos'];S,cx,cy=V[n];k=600/(2*S)
    lab=[]
    zmin,zmax={'rouge':(-9,.95),'wyvern':(-1.4,9)}[n]
    for i in range(len(P)//3):
        u=300+(P[3*i]-cx)*k;v=300-(P[3*i+1]-cy)*k
        lab.append(next((l for l,q in W[n].items() if dedans((u,v),q) and zmin<P[3*i+2]<zmax),'corps'))
    if n=='rouge':
        import math
        c,si=math.cos(.52),math.sin(.52)
        for i in range(len(lab)):
            x,z=P[3*i],P[3*i+2];P[3*i]=x*c+z*si;P[3*i+2]=-x*si+z*c
    d['lab']=lab;d['col']=[c for l in lab for c in C[l]]
    json.dump(d,open(n+'_seg.json','w'))

import math,struct,heapq,json
O={
 'rouge':dict(sh=(.47,1.95),el=(.97,3.45),cx=-.1,
   cou=[(-.1,1.9,.93),(-.1,2.35,1.14),(-.05,2.8,1.15)],tete=lambda x,y,z:(z>.55 and 2.35<y<3.25 and -.6<x<1.45) or (z>.95 and 1.95<y<3.25 and -.6<x<1.45),
   zcou=.55,ycou=1.9,
   queue=[(-.07,1.2,-.85),(.35,.7,-1.6),(.85,.35,-2.05),(1.5,.8,-2.3),(1.5,1.35,-2.2)],
   estqueue=lambda x,y,z:z<-.9 and (z<-1.3 or y>.85),
   yp=1.2,ky=.65,patte=lambda x,y,z:abs(x+.1)<1.2 and z>-1.35),
 'wyvern':dict(sh=(.55,3.13),el=(1.31,3.79),cx=0,
   cou=[(0,2.9,1.7),(0,3.7,1.8),(0,4.45,1.9)],tete=lambda x,y,z:(y>4.3 and z>1.0) or (y>3.95 and z>2.15),
   zcou=.9,ycou=2.9,
   queue=[(-.1,1.5,.55),(-.05,.6,-.55),(.44,.33,-1.53),(1.1,.5,-2.08),(1.97,1.4,-2.6)],
   estqueue=lambda x,y,z:z<.45,
   yp=1.7,ky=.95,patte=lambda x,y,z:abs(x)<1.3 and z>.5),
}
def doux(a,b,v):
    t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)
def lelong(p,L):
    best=(1e9,0);s=0
    for a,b in zip(L,L[1:]):
        ab=[b[i]-a[i] for i in range(3)];n=sum(c*c for c in ab)
        t=max(0,min(1,sum((p[i]-a[i])*ab[i] for i in range(3))/n))
        d=math.dist(p,[a[i]+ab[i]*t for i in range(3)])
        if d<best[0]:best=(d,s+t*math.sqrt(n))
        s+=math.sqrt(n)
    return best[0],best[1],s
for n,o in O.items():
    d=json.load(open(n+'_seg.json'));P=d['pos'];I=d['idx'];lab=d['lab'];N=len(lab)
    pts=[];key={};rep=[]
    for i in range(N):
        k=tuple(round(P[3*i+j],3) for j in range(3))
        if k not in key:key[k]=len(pts);pts.append([k,lab[i]])
        rep.append(key[k])
    # le milieu du dos reste au corps
    for q in pts:
        x,y,z=q[0]
        if q[1]!='corps' and abs(x-o['cx'])<o['sh'][0]*.85 and y<o['sh'][1]+.6: q[1]='corps'
    if n=='rouge':   # les griffes du haut des ailes restent sur les ailes (et non sur la tête)
        for q in pts:
            x,y,z=q[0]
            if y>3.25: q[1]='aileD' if x>-.1 else 'aileG'
    if n=='rouge':   # la tête et ses cornes ne font pas partie de l'aile droite
        for q in pts:
            x,y,z=q[0]
            if (z>.55 and 2.1<y<3.2 and -.6<x<.8) or (z>.95 and 1.95<y<3.25 and -.6<x<1.45): q[1]='corps'
    adj=[{} for _ in pts]
    for t in range(0,len(I),3):
        a,b,c=(rep[I[t+j]] for j in range(3))
        for u,v in((a,b),(b,c),(c,a)):
            if u!=v:adj[u][v]=adj[v][u]=math.dist(pts[u][0],pts[v][0])
    # morceaux détachés du corps principal : ils suivront le point principal le plus proche
    def composantes(garde):
        vu=set();res=[]
        for i in range(len(pts)):
            if i in vu or not garde(i):continue
            vu.add(i);pile=[i];c=[]
            while pile:
                u=pile.pop();c.append(u)
                for v in adj[u]:
                    if v not in vu and garde(v):vu.add(v);pile.append(v)
            res.append(c)
        return sorted(res,key=len,reverse=True)
    morceaux=composantes(lambda i:True)
    print('morceaux',[len(c) for c in morceaux[:6]],len(morceaux))
    # chaque aile est d'un seul tenant
    for l in('aileG','aileD'):
        for c in composantes(lambda i:pts[i][1]==l)[1:]:
            for i in c:pts[i][1]='corps'
    D=[1e9]*len(pts);h=[(0,i) for i,q in enumerate(pts) if q[1]=='corps']
    for _,i in h:D[i]=0
    heapq.heapify(h)
    while h:
        x,u=heapq.heappop(h)
        if x>D[u]:continue
        for v,w in adj[u].items():
            if x+w<D[v]:D[v]=x+w;heapq.heappush(h,(x+w,v))
    cx=o['cx'];EPAULE={};POIGNET={};LOIN={}
    for side,l in((-1,'aileG'),(1,'aileD')):
        EPAULE[side]=o['sh'];POIGNET[side]=o['el']
        dxs=sorted(abs(p[0]-cx) for p,l_ in pts if l_==l);LOIN[side]=dxs[int(len(dxs)*.99)]
    W=[];jambes={}
    for i,(p,l) in enumerate(pts):
        x,y,z=p;a,b,w=0,0,0
        if l!='corps':
            g=1 if l=='aileG' else 5;side=-1 if l=='aileG' else 1
            sh,wr,far=EPAULE[side],POIGNET[side],LOIN[side];dx=abs(x-o['cx'])
            if dx<=wr[0]:
                ab=(wr[0]-sh[0],wr[1]-sh[1])
                t=max(0,min(1,((dx-sh[0])*ab[0]+(y-sh[1])*ab[1])/(ab[0]**2+ab[1]**2)));u=2*t
                u+=doux(wr[0]-.3,wr[0],dx)*(2-u)
            else:u=2+2*min(1,(dx-wr[0])/(far-wr[0]))
            f=doux(0,.45,D[i]);q={0:1-f}
            k=min(3,int(u))
            e=[doux(.65,1.35,u),doux(1.65,2.35,u),doux(2.65,3.35,u)]
            parts=[1-e[0],e[0]*(1-e[1]),e[0]*e[1]*(1-e[2]),e[0]*e[1]*e[2]]
            for j in range(4):
                if parts[j]>0:q[g+j]=f*parts[j]
            W.append(q);continue
        else:
            dq,s,L=lelong(p,o['queue'])
            if o['estqueue'](x,y,z) and dq<.75:
                u=s/L*3
                if u<.45:a,b,w=0,12,doux(0,.45,u)
                elif u<1.3:a,b,w=12,13,doux(.8,1.3,u)
                else:a,b,w=13,14,doux(1.7,2.3,u)
            elif o['tete'](x,y,z):a,b,w=11,11,0
            elif z>o['zcou'] and y>o['ycou']-.25 and abs(x-o['cx'])<1 and (n!='rouge' or y<3.25):
                c=o['cou']
                if y<c[1][1]-.3:a,b,w=0,9,doux(c[0][1]-.45,c[0][1]+.4,y)
                elif y<c[2][1]-.35:a,b,w=9,10,doux(c[1][1]-.3,c[1][1]+.25,y)
                else:a,b,w=10,11,doux(c[2][1]-.35,c[2][1],y)
            elif y<o['yp']+.15 and o['patte'](x,y,z) and not(abs(x-o['cx'])<.22 and y>.55):
                # une jambe = une cuisse et un bas de patte ; arrière G, arrière D, avant G, avant D
                jambe=(2 if n=='rouge' and z>0 else 0)+(1 if x>o['cx'] else 0);os_=15+2*jambe
                g_=doux(0,.3,o['ky']+.15-y);f=doux(0,.35,o['yp']+.15-y)
                W.append({0:1-f,os_:f*(1-g_),os_+1:f*g_});jambes.setdefault(jambe,[]).append((x,y,z));continue
        q={a:1-w};q[b]=q.get(b,0)+w;W.append(q)
    principal=morceaux[0]
    for c in morceaux[1:]:
        m=[sum(pts[i][0][j] for i in c)/len(c) for j in range(3)]
        k=min(principal,key=lambda i:math.dist(pts[i][0],m))
        for i in c:W[i]=dict(W[k])
    for _ in range(8):
        X=[]
        for i in range(len(pts)):
            q={k:v*.5 for k,v in W[i].items()};n_=len(adj[i])
            for v in adj[i]:
                for k,x in W[v].items():q[k]=q.get(k,0)+x*.5/n_
            X.append(q)
        W=X
    for i,q in enumerate(W):
        t=sorted(q.items(),key=lambda kv:-kv[1])[:2]
        if len(t)<2:t.append((t[0][0],0))
        W[i]=(t[0][0],t[1][0],round(t[1][1]/max(1e-9,t[0][1]+t[1][1])*255))
    if n=='rouge':
        # le modèle regarde de côté : on redresse la tête dans la forme elle-même, en répartissant la rotation
        # sur le haut du cou (la tordre avec les os vrillait les écailles)
        x0,z0=-.07,1.0;fixe={}
        for i,(p,l) in enumerate(pts):
            x,y,z=p
            tete_=W[i][0]==11 and W[i][2]<128 or W[i][1]==11 and W[i][2]>=128
            if l!='corps' or y<2.0 or z<.3 or abs(x-x0)>1.7 or y>3.7: fixe[i]=0.
            elif tete_ and (y>2.75 or x>.3): fixe[i]=1.
        t=[fixe.get(i,1. if pts[i][0][1]>2.6 else 0.) for i in range(len(pts))]
        for _ in range(600):
            for i in range(len(pts)):
                if i not in fixe and adj[i]: t[i]=sum(t[v] for v in adj[i])/len(adj[i])
        for i in range(N):
            a_=-1.40*t[rep[i]];c_,s_=math.cos(a_),math.sin(a_);x,z=P[3*i]-x0,P[3*i+2]-z0
            P[3*i]=x0+x*c_+z*s_;P[3*i+2]=z0-x*s_+z*c_
    U=d['uv'];print(n,N,len(I)//3,'uv',min(U),max(U),{k:sum(1 for r in rep if W[r][1]==k) for k in range(23)})
    buf=struct.pack('<II',N,len(I))
    buf+=struct.pack('<%dh'%(3*N),*[round(v*5000) for v in P])
    buf+=struct.pack('<%dH'%(2*N),*[round(max(0,min(1,v))*65535) for v in U])
    buf+=struct.pack('<%dH'%len(I),*I)
    buf+=bytes(v for r in rep for v in W[r])
    open(n+'.bin','wb').write(buf)
    import numpy as np
    rig={}
    for side,l,g in((-1,'aileG',1),(1,'aileD',5)):
        V=np.array([p for p,l_ in pts if l_==l]);n_=np.linalg.svd(V-V.mean(0))[2][2]
        def prof(x,y):
            near=V[(abs(V[:,0]-x)<.2)&(abs(V[:,1]-y)<.2)]
            return float(np.median(near[:,2])) if len(near) else float(V[:,2].mean())
        sx,sy=cx+side*o['sh'][0],o['sh'][1];wx,wy=cx+side*o['el'][0],o['el'][1]
        far=V[np.argsort(-abs(V[:,0]-cx))[:max(8,len(V)//40)]].mean(0)
        P0=np.array([sx,sy,prof(sx,sy)]);P2=np.array([wx,wy,prof(wx,wy)]);J_=[P0,(P0+P2)/2,P2,(P2+far)/2,far]
        segs=[]
        for k in range(4):
            d_=J_[k+1]-J_[k];d_/=np.linalg.norm(d_)
            S=np.array([pts[i][0] for i in range(len(pts)) if pts[i][1]==l and (W[i][0]==g+k)])
            m_=(S.mean(0) if len(S) else V.mean(0))-(J_[k]+J_[k+1])/2
            c=np.cross(n_,d_);c/=np.linalg.norm(c)
            if k==3:
                if np.dot(c,segs[2][1])<0:c=-c
            elif np.dot(c,m_)<0:c=-c
            segs.append([[round(float(v),3) for v in d_],[round(float(v),3) for v in c]])
        rig[side]={'os':[[round(float(v),3) for v in q] for q in J_[:4]],'seg':segs}
        print(n,l,rig[side])
    pattes=[]
    for j in sorted(jambes):
        V=np.array(jambes[j]);art=[]
        for h in(o['yp']-.05,o['ky']):
            S=V[abs(V[:,1]-h)<.15];art.append([round(float(v),3) for v in S.mean(0)])
        pattes.append(art)
    print(n,'pattes',pattes)
    json.dump({'ailes':[rig[-1],rig[1]],'pattes':pattes},open(n+'.ailes.json','w'),separators=(',',':'))
    C=[(.6,.6,.6)]+[(.5,.5,.5)]*6+[(1,0,0),(1,.6,0),(1,1,0),(0,1,0),(0,1,1),(0,.4,1),(.6,0,1),(1,0,1),(.5,.1,.1),(.1,.5,.1),(.1,.1,.5),(.9,.9,.9),(.3,.3,.3),(0,0,0),(.6,.4,.2),(0,.4,.3)]
    d['col']=[c for r in rep for c in [tuple(C[W[r][0]][j]*(1-W[r][2]/255)+C[W[r][1]][j]*W[r][2]/255 for j in range(3))] for c in c]
    json.dump(d,open(n+'_seg.json','w'))
