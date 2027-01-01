"""Porta la partenza delle buche alla distanza del cartellino, dove la linea della mappa comincia troppo avanti o da un tee non disegnato.
python3 golf/strumenti/sposta_tee.py   (dopo esporta_osm.py; si può ripetere: le buche già a posto non cambiano)
Prima cerca un tee vero disegnato dietro la partenza; se non c'è arretra lungo la linea, solo su terreno libero."""
import json,math,os,re
from shapely import affinity
from shapely.geometry import Polygon,Point
QUI=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
# metri dai tee gialli dei cartellini (siti dei circoli)
METRI=dict(arzaga=[300,146,526,375,360,330,135,470,338,318,477,290,203,482,336,385,130,359],chervo=[370,475,375,366,175,380,366,140,460,390,155,381,445,135,440,340,343,335])
KK=('fairway','green','tee','bunker','water','forest','path')
pol=lambda L:[Polygon(*(lambda r:(r[0],r[1:]))([list(zip(q[::2],q[1::2])) for q in s])).buffer(0) for s in L if len(s[0])>5]
lung=lambda l:sum(math.dist(a,b) for a,b in zip(l,l[1:]))
for K,M in METRI.items():
    p=f'{QUI}/geo_{K}.js';t=open(p).read();i=t.index('export default ')+15;G=json.loads(t[i:].rstrip().rstrip(';'));ril=G['rilievo'];fatte=0
    def quota(x,y):
        a,c=(x-ril['x'])/ril['p'],(y-ril['y'])/ril['p'];i,j=int(a),int(c);f,g=a-i,c-j;q=lambda i,j:ril['z'][j*ril['nx']+i];return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g
    for h,m,mp in zip(G['buche'],M,G['mappa']['buche']):
        l=h['line'];L=lung(l);manca=m-L
        if manca<12:continue
        a=l[1];n=math.hypot(*a);ux,uy=a[0]/n,a[1]/n;best=None
        for q in pol(h['tee']):
            c=q.centroid;s=c.x*ux+c.y*uy;w=abs(c.x*uy-c.y*ux)
            if s<-8 and w<14:
                e=abs(lung([[c.x,c.y],*l[1:]])-m)
                if e<manca-6 and(best is None or e<best[0]):best=(e,c.x,c.y,'tee vero')
        if not best:
            for d in range(int(min(manca,50)),7,-2):
                x,y=-ux*d,-uy*d;q=Point(x,y)
                if all(g.distance(q)>(14 if k=='green' else 7) for k in KK if k not in('tee','fairway') for g in pol(h[k])):best=(manca-d,x,y,'arretrato');break
        if not best:print(K,h['n'],'resta a',round(L),'cartellino',m);continue
        _,sx,sy,come=best
        if come=='arretrato':
            # via il tee inventato di prima (cerchio di 4 m sulla partenza), dentro quello nuovo
            h['tee']=[s for s in h['tee'] if not(abs(pol([s])[0].area-45)<6 and pol([s])[0].centroid.distance(Point(0,0))<2)];h['tee'].append([[round(v,1) for xy in Point(sx,sy).buffer(4,8).exterior.coords[:-1] for v in xy]])
        ox,oy,an=h['o'];A=math.radians(an);mx,my=ox+sx*math.cos(A)+sy*math.sin(A),oy-sx*math.sin(A)+sy*math.cos(A)
        g=l[-1];d=math.degrees(math.atan2(g[0]-sx,g[1]-sy));R=math.radians(d);C,S=math.cos(R),math.sin(R);f=lambda x,y:(round((x-sx)*C-(y-sy)*S,1),round((x-sx)*S+(y-sy)*C,1))
        for k in KK:h[k]=[[[v for j in range(0,len(r),2) for v in f(r[j],r[j+1])] for r in s] for s in h[k]]
        h['trees']=[list(f(*q)) for q in h['trees']];h['line']=[[0.0,0.0]]+[list(f(*q)) for q in l[1:]]
        assert abs(h['line'][-1][0])<.2
        h['o']=[round(mx,1),round(my,1),round(an+d,2)];h['nord']=round(an+d);h['m']=h['gioco']=round(lung(h['line']));mp[0]=[round(mx),round(my)];h['dz']=round(quota(*mp[-1])-quota(mx,my),1);fatte+=1
        print(K,h['n'],f'{round(L)} -> {h["m"]} m, cartellino {m},',come)
    if fatte:open(p,'w').write(t[:i]+json.dumps(G,separators=(',',':'),ensure_ascii=False)+';\n')
