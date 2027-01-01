# Toits réels : LiDAR HD de l'IGN (hauteurs, maille 50 cm) -> profil de toit de chaque bâtiment ; matériaux, étages et dates BD TOPO -> type de façade
import shapely.affinity,gzip,struct,json,math,random,numpy as np,shapely,time
from shapely.geometry import Polygon,shape,Point
from shapely.strtree import STRtree
t0=time.time();random.seed(591);OX,OY=704494,7059999
b=gzip.decompress(open('data/ville8-v11.bin','rb').read());n=struct.unpack('<I',b[:4])[0];D=json.loads(b[4:4+n])
Z=np.zeros((17000,10000),np.float32)   # [-2600..5900] x [-3200..1800]
for i,x in enumerate(range(-3200,1800,500)):
    for j,y in enumerate(range(-2600,5900,500)):Z[j*1000:j*1000+1000,i*1000:i*1000+1000]=np.load(f'data/lidar/{x}_{y}.npy')/100
j=json.load(open('data/ign8/batiment.json'));F=j['features'] if isinstance(j,dict) else j
BG=[];BP=[]
for f in F:
    g=shapely.force_2d(shape(f['geometry']));g=shapely.affinity.translate(g,-OX,-OY) if g.bounds[0]>1e5 else g
    BG.append(g);BP.append(f['properties'])
T=STRtree(BG);print('chargé',round(time.time()-t0),BG[0].bounds)
def zone(x,y):
    if y>1340 or x<-1760 or y<-1560:return 'banlieue'
    if x<-900 and y>-150:return 'cita'
    if x>560 and -330<y<700 and x<1330:return 'eura'
    if x>430 and -1000<y<-160 and x<1330:return 'sauveur'
    if abs(x-30)<560 and 130<y<960:return 'vieux'
    if abs(x-20)<520 and -760<y<=130:return 'centre'
    if x>1100:return 'fives'
    if y>850:return 'nord'
    if y<-900 and x<900:return 'wazem'
    return 'vauban'
def dp(P,e):
    if len(P)<3:return P
    a,c=P[0],P[-1];m=0;k=0
    for i in range(1,len(P)-1):
        t=(P[i][0]-a[0])/((c[0]-a[0]) or 1);d=abs(P[i][1]-(a[1]+(c[1]-a[1])*t))
        if d>m:m,k=d,i
    return dp(P[:k+1],e)[:-1]+dp(P[k:],e) if m>e else [a,c]
def profil(v,z,d0,d1):
    k=np.floor((v-d0)/.5).astype(int);P=[];res=0;o=np.argsort(k);k2=k[o];z2=z[o];u,s=np.unique(k2,return_index=True);e=np.r_[s[1:],len(z2)]
    for a,i,f in zip(u,s,e):
        q=z2[i:f];m=float(np.median(q));P.append((d0+a*.5+.25,m,f-i));res+=float(np.abs(q-m).sum())
    return P,res/len(z)
S=dict(plat=0,pente=0,vieux=0,complexe=0);H_=[];typ={}
for q in D['bats']:
    p=np.array(q[5],float);g=Polygon(p);A=g.area;c=g.centroid;H0=q[1]
    bt=None
    for k in T.query(c if g.contains(c) else g.representative_point(),predicate='within'):bt=BP[k]
    bt=bt or {};an=int(bt['date_d_apparition'][:4]) if bt.get('date_d_apparition') else 0;mu=(bt.get('materiaux_des_murs') or '00').zfill(2);to=(bt.get('materiaux_de_la_toiture') or '00').zfill(2);et=int(bt.get('nombre_d_etages') or 0)
    a=p[1]-p[0];L=math.hypot(*a) or 1;ux,uy=a/L;prof=None
    gi=g.buffer(-.7)
    if gi.area<4:gi=g.buffer(-.35)
    if gi.area>2 and H0<28:
        x0,y0,x1,y1=gi.bounds;xs=np.arange(math.floor(x0*2)/2+.25,x1,.5);ys=np.arange(math.floor(y0*2)/2+.25,y1,.5)
        if len(xs) and len(ys):
            X,Y=np.meshgrid(xs,ys);m=shapely.contains_xy(gi,X,Y);X=X[m];Y=Y[m]
            if len(X)>=6:
                z=Z[((Y+2600)*2).astype(int).clip(0,16999),((X+3200)*2).astype(int).clip(0,9999)]
                if np.median(z)>2.1:
                    z=np.minimum(z,np.percentile(z,98));R=g.minimum_rotated_rectangle.exterior.coords;r=(R[1][0]-R[0][0],R[1][1]-R[0][1]);l=math.hypot(*r) or 1
                    best=None
                    for wx,wy,pen in((-uy,ux,0),(ux,uy,.06),(r[0]/l,r[1]/l,.1),(-r[1]/l,r[0]/l,.1)):
                        v=(X-p[0][0])*wx+(Y-p[0][1])*wy;pv=(p[:,0]-p[0][0])*wx+(p[:,1]-p[0][1])*wy;P,res=profil(v,z,pv.min(),pv.max())
                        if best is None or res+pen<best[0]:best=(res+pen,wx,wy,P,pv)
                    res,wx,wy,P,pv=best;zm=float(np.median(z));v0,v1=float(pv.min()),float(pv.max())
                    vals=[a[1] for a in P]
                    if max(vals)-min(vals)<.75 or H0>26:prof=(wx,wy,[(v0,zm),(v1,zm)],0);S['plat']+=1
                    else:
                        # décrochements francs (corps plus haut derrière) : on coupe, chaque morceau garde son profil
                        Q=[(a[0],a[1]) for a in P];R_=[[Q[0]]]
                        for i in range(1,len(Q)):
                            g1=abs(Q[i][1]-Q[i-1][1]);g2=abs(Q[min(i+1,len(Q)-1)][1]-Q[i-1][1])
                            if (g1>1.5 or g2>2.6 and g1>.9) and len(R_)<5:R_.append([])
                            R_[-1].append(Q[i])
                        # morceaux trop courts : rattachés au plus proche en hauteur
                        i=0
                        while len(R_)>1 and i<len(R_):
                            if len(R_[i])<3:
                                k=i-1 if i and (i==len(R_)-1 or abs(R_[i-1][-1][1]-R_[i][0][1])<abs(R_[i+1][0][1]-R_[i][-1][1])) else i+1
                                zz=R_[k][-1][1] if k<i else R_[k][0][1];m=[(a,zz) for a,_ in R_[i]];R_[k]=R_[k]+m if k<i else m+R_[k];R_.pop(i);i=0
                            else:i+=1
                        cu=[v0]+[(R_[i][-1][0]+R_[i+1][0][0])/2 for i in range(len(R_)-1)]+[v1];K=[]
                        for i,q_ in enumerate(R_):
                            s0=(q_[1][1]-q_[0][1])/.5 if len(q_)>1 else 0;s1=(q_[-1][1]-q_[-2][1])/.5 if len(q_)>1 else 0
                            c0,c1=cu[i]+(.05 if i else 0),cu[i+1]-(.05 if i<len(R_)-1 else 0)
                            q_=[(c0,q_[0][1]-max(-1,min(1.2,s0))*max(0,q_[0][0]-c0))]+[w for w in q_ if c0<w[0]<c1]+[(c1,q_[-1][1]+max(-1.2,min(1,s1))*max(0,c1-q_[-1][0]))]
                            e=.38
                            while True:
                                k_=dp(q_,e)
                                if len(k_)<=(5 if c1-c0<25 else 8) or e>2:break
                                e*=1.25
                            K+=k_
                        prof=(wx,wy,[(a,max(2.2,z_)) for a,z_ in K],1);S['pente' if res<.9 else 'complexe']+=1
    if prof is None:
        S['vieux']+=1;v=(p[:,0]-p[0][0])*-uy+(p[:,1]-p[0][1])*ux;v0,v1=float(v.min()),float(v.max());d=v1-v0;h=min(d*.42,4.2)
        prof=(-uy,ux,[(v0,H0),(v1,H0)],0) if A>300 or H0<4.2 or H0>26 or q[0] in(5,6,7) else (-uy,ux,[(v0,H0),((v0+v1)/2,H0+h),(v1,H0)],1)
    wx,wy,K,pe=prof;f=lambda v:float(np.interp(v,[a[0] for a in K],[a[1] for a in K]))
    va=0.;vb=(p[1][0]-p[0][0])*wx+(p[1][1]-p[0][1])*wy
    H=min(f(va),f(vb)) if pe else K[0][1]
    if pe and H>max(a[1] for a in K)-.4:H=min(a[1] for a in K) # mur de rue sous le faîtage
    H=max(2.4,H) if H0<28 else H0
    H_.append(H-H0);q[1]=round(H,1)
    q[6]=[round(wx,4),round(wy,4),[round(w,2) for a in K for w in(a[0],a[1]-q[1])] if pe else [],pe]
    # type de façade
    zn=zone(c.x,c.y);br='4' in mu;rd=random.random();us=bt.get('usage_1') or '';na=bt.get('nature') or '';fl=q[2]
    if H>27:t=8 if zn=='eura' or rd<.3 else 6
    elif na.startswith('Industriel') or us in('Industriel','Agricole') or A>1400 and H<11 and not et:t=9
    elif us=='Commercial et services' and A>700 and(an>1960 or not an):t=8 if an>1985 or zn=='eura' and rd<.7 else 9 if H<9 else 6
    elif H>19 and A>260 and(not an or an>1940):t=7 if an>1985 or rd<.35 else 6
    elif an>=1985 or zn=='eura' and not an:t=7
    elif an>=1950 and(H>9.5 or A>350):t=6
    elif an>=1946 or zn=='banlieue' and not an and A<220 and H<7 and rd<.5:t=10
    elif A>700 and H>7 and br and us!='Résidentiel':t=11
    elif zn=='vieux' and H>6:t=3 if br and rd<.72 or rd<.5 else 4 if rd<.8 else 5
    elif zn=='centre' and H>7:t=3 if rd<.28 else 4 if rd<.62 else 1 if rd<.8 else 5
    elif 1919<=an<1946:t=2 if br or rd<.6 else 5
    elif H>10.5:t=4 if rd<.4 and not br or rd<.28 else 1
    elif zn in('vauban','nord') and H>7:t=1 if rd<.62 else 5 if rd<.78 else 0
    elif not br and mu!='00' and rd<.7:t=5
    elif not an and rd<.22:t=2
    else:t=0 if H<9 or rd<.75 else 1
    if t==9 and zn in('vieux','centre','vauban','wazem','nord','sauveur') and H>4.5 and A<3000:t=11 if rd<.6 or A>900 else 1
    if A<45 and H<4.5 and fl==0:t=12   # remise, garage
    typ[t]=typ.get(t,0)+1;del q[8:]
    if len(q)<8:q.append('6e6660')
    q.append([t,int(to[0]),int(mu[0]),et,an,round(H0,1)])
print(S,'écart de hauteur médian',np.percentile(H_,[2,10,50,90,98]).round(1),sorted(typ.items()),round(time.time()-t0))
# profils en dents de scie (deux ailes mélangées) : ouverture puis fermeture sur 2,5 m
def dents(k):
    Z_=k[1::2];r=0;ref=Z_[0];sens=0;lo=hi=Z_[0]
    for z in Z_:
        lo=min(lo,z);hi=max(hi,z)
        if sens>=0 and hi-z>1.2:r+=1;sens=-1;lo=z;hi=z
        elif sens<=0 and z-lo>1.2:r+=1;sens=1;lo=z;hi=z
    return r
nd=0
for q in D['bats']:
    k=(q[6] or [0,0,[]])[2]
    if len(k)<12 or dents(k)<4:continue
    v=np.arange(k[0],k[-2]+.25,.25);z=np.interp(v,k[0::2],k[1::2]);w=5
    def mo(z,f):p=np.pad(z,w,mode='edge');return f(np.lib.stride_tricks.sliding_window_view(p,2*w+1),axis=1)
    z=mo(mo(z,np.min),np.max);z=mo(mo(z,np.max),np.min)
    P=dp(list(zip(v.tolist(),z.tolist())),.3);q[6][2]=[round(t,2) for p in P for t in p];nd+=1
print('dents de scie corrigées',nd)
h=json.dumps(D,separators=(',',':'),ensure_ascii=False).encode();h+=b' '*((-len(h)-4)%8)
o=gzip.compress(struct.pack('<I',len(h))+h+b[4+n:],9);open('data/ville8.bin','wb').write(o);print(len(o))
