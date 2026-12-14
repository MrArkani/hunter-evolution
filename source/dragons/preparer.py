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
   cou=[(-.1,1.9,.93),(-.1,2.35,1.14),(-.05,2.8,1.15)],tete=lambda x,y,z:(z>.55 and 2.35<y<3.25 and -.6<x<.8) or (z>1.2 and y>2.0 and abs(x-.2)<1.0),
   zcou=.55,ycou=1.9,
   queue=[(-.07,1.2,-.85),(.35,.7,-1.6),(.85,.35,-2.05),(1.5,.8,-2.3),(1.5,1.35,-2.2)],
   estqueue=lambda x,y,z:z<-.9 and (z<-1.3 or y>.85),
   yp=1.2,patte=lambda x,y,z:abs(x+.1)<1.2 and z>-1.35),
 'wyvern':dict(sh=(.55,3.13),el=(1.31,3.79),cx=0,
   cou=[(0,2.9,1.7),(0,3.7,1.8),(0,4.45,1.9)],tete=lambda x,y,z:(y>4.3 and z>1.0) or (y>3.95 and z>2.15),
   zcou=.9,ycou=2.9,
   queue=[(-.1,1.5,.55),(-.05,.6,-.55),(.44,.33,-1.53),(1.1,.5,-2.08),(1.97,1.4,-2.6)],
   estqueue=lambda x,y,z:z<.45,
   yp=1.7,patte=lambda x,y,z:abs(x)<1.3 and z>.5),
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
    if n=='rouge':   # la tête et ses cornes ne font pas partie de l'aile droite
        for q in pts:
            x,y,z=q[0]
            if z>.55 and 2.1<y<3.2 and -.6<x<.8: q[1]='corps'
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
    W=[]
    for i,(p,l) in enumerate(pts):
        x,y,z=p;a,b,w=0,0,0
        if l!='corps':
            g=1 if l=='aileG' else 3;dx=abs(x-o['cx'])
            e=doux(o['el'][0]-.3,o['el'][0]+.3,dx)*(1-doux(o['el'][1]-.3,o['el'][1],y) if n=='rouge' else 1);f=doux(0,.45,D[i])
            W.append({0:1-f,g:f*(1-e),g+1:f*e});continue
        else:
            dq,s,L=lelong(p,o['queue'])
            if o['estqueue'](x,y,z) and dq<.75:
                u=s/L*3
                if u<.45:a,b,w=0,8,doux(0,.45,u)
                elif u<1.3:a,b,w=8,9,doux(.8,1.3,u)
                else:a,b,w=9,10,doux(1.7,2.3,u)
            elif o['tete'](x,y,z):a,b,w=7,7,0
            elif z>o['zcou'] and y>o['ycou']-.25 and abs(x-o['cx'])<1:
                c=o['cou']
                if y<c[1][1]-.15:a,b,w=0,5,doux(c[0][1]-.25,c[0][1]+.25,y)
                elif y<c[2][1]-.35:a,b,w=5,6,doux(c[1][1]-.15,c[1][1]+.15,y)
                else:a,b,w=6,7,doux(c[2][1]-.35,c[2][1],y)
            elif y<o['yp']+.15 and o['patte'](x,y,z):
                os_=12 if n=='rouge' and z>0 else 11
                a,b,w=0,os_,doux(0,.45,o['yp']+.15-y)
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
    U=d['uv'];print(n,N,len(I)//3,'uv',min(U),max(U),{k:sum(1 for r in rep if W[r][1]==k) for k in range(13)})
    buf=struct.pack('<II',N,len(I))
    buf+=struct.pack('<%dh'%(3*N),*[round(v*5000) for v in P])
    buf+=struct.pack('<%dH'%(2*N),*[round(max(0,min(1,v))*65535) for v in U])
    buf+=struct.pack('<%dH'%len(I),*I)
    buf+=bytes(v for r in rep for v in W[r])
    open(n+'.bin','wb').write(buf)
    C=[(.6,.6,.6),(1,.2,.2),(1,.7,.2),(.2,.4,1),(.2,.9,1),(1,1,.2),(.2,.8,.2),(1,.3,1),(.5,.1,.6),(.9,.9,.9),(.1,.1,.1),(.6,.4,.2),(0,.4,.3)]
    d['col']=[c for r in rep for c in [tuple(C[W[r][0]][j]*(1-W[r][2]/255)+C[W[r][1]][j]*W[r][2]/255 for j in range(3))] for c in c]
    json.dump(d,open(n+'_seg.json','w'))
